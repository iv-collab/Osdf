import {releaseLag} from './attack-motion.js'
import {elements} from './elements.js'
import {items,clamp} from './world.js'
import {unitScale,horseScale} from './scale.js'
const {cos,sin,hypot,min,max,sqrt}=Math
const noise=k=>{const x=sin(k*11.291+47.31)*3859.57;return x-Math.floor(x)}
const marks=new WeakMap()
// Preserve the wall or rampart underneath the archer. Only the part
// above the deck follows the scaled model. Record the launch height
// once so a dismount during flight cannot pull a released arrow down.
function attachment(u,y){
 if(!u||u.kind!=='u'&&u.kind!=='corpse')return y
 const lift=u.lift||0,i=items[u.def]
 if(!i||i.ship)return y
 const raised=i.i==='elephant'?1.46:i.i==='camel'?1.13:0
 return lift+(y-lift+raised)*unitScale(i,u)
}

// Cache the offset from a moving target, then freeze it on impact. The
// target can disappear before the sparks settle or a spent shaft falls.
export function contact(s,a,t=s.time){
 let hit=marks.get(a)
 if(hit){
  if(hit.flying){
   const v=s.index.get(a.end)
   const b=v?.action==='walk'?clamp(1-10*(t-s.time),0,1):0
   hit.x=a.tx+hit.ox+((v?.oldX??a.tx)-a.tx)*b
   hit.z=a.tz+hit.oz+((v?.oldZ??a.tz)-a.tz)*b
   hit.ty=attachment(v,a.ty??1)+hit.oy
   hit.flying=!!a.pending
  }
  return hit
 }
 const v=s.index.get(a.end),attacker=s.index.get(a.source),target=items[v?.def],source=items[attacker?.def]
 const seed=a.t*3+a.x*5.7+a.z*.61+(a.source||0)*.021
 const dx=a.tx-a.x,dz=a.tz-a.z,d=max(.01,hypot(dx,dz)),nx=dx/d,nz=dz/d
 const arrow=a.ranged&&a.family!=='sling'&&!a.heavy&&!a.axe&&!a.spear&&!a.bullet
 const built=v?.kind==='b'||v?.kind==='ruin'
 const ship=target?.ship
 const material=ship||target?.siege||built&&/Palisade|Wood|Farm|Lumber|Fence|Dock|House/i.test(target?.title)?'wood':
   built?'stone':(v?.armor||v?.riding||v?.shieldUntil>s.time||v?.atk&&!target?.civ)?'iron':'cloth'
 const scatter=(noise(seed)-.5)*(built?.68:ship?.84:arrow?.4:.18)
 const base=attachment(v,a.ty??1),origin=attacker?attachment(attacker,a.y??1.4):
  a.source==null&&a.y>=1.4?a.y-1.4*(1-horseScale):a.y??1.4
 let x=a.tx-scatter*nz,z=a.tz+scatter*nx,ty=base+(noise(seed+1)-.5)*(a.ranged?.27:.1)
 if(v){
  // The target centre may be several metres beyond the near face.
  const inset=min(d*.7,built?(v.span?1.12:.84*v.r):ship?.98:v.r*.79*(target?unitScale(target,v):1))
  x-=nx*inset;z-=nz*inset
 }
 // Lead the point out from the bow or raised stock. Shorten this
 // offset at point blank range. Towers use their own launch positions.
 const family=a.hero?'bow':a.family
 const hand=arrow&&(family==='bow'||family==='crossbow')
 const advance=hand?min(hypot(x-a.x,z-a.z)*.29,family==='crossbow'?.75:.67):0
 const across=advance&&!attacker?.riding&&!a.hero?(family==='bow'?-.094:-.081):0
 const sx=a.x+nx*advance+nz*across,sz=a.z+nz*advance-nx*across
 const lag=hand?releaseLag(a.source,family):0
 const reach=hypot(x-sx,z-sz),height=a.bullet?0:a.heavy?clamp(.27*reach,1.9,6.6):
  clamp((a.family==='crossbow'?.07:a.spear?.074:a.axe?.101:.135)*reach,.37,4.2)*(.89+.22*noise(seed+7))
 const ground=!ship&&!built&&!(v?.lift>.1)&&!s.map.wet(x,z)
 const spent=arrow&&!a.flaming&&ground&&noise(seed+17)<.42
 const push=/spear|pike|lance/i.test(source?.title)||source?.role==='spear'
 hit={x,z,ty,origin,sx,sz,lag,flying:!!a.pending,ox:x-a.tx,oz:z-a.tz,oy:ty-base,seed,material,arrow,spent,nx,nz,height,reach,push,sign:noise(seed+4)<.5?-1:1}
 marks.set(a,hit)
 return hit
}

// Quadratic horizontal drag leaves the total flight time unchanged. The
// nose follows the tangent to the vertical arc on the climb and the dive.
export function flight(a,hit,k){
 const drag=a.bullet?0:a.heavy?.048:.105
 const t=k+drag*k*(1-k)
 const rise=4*hit.height*k*(1-k)
 const pitch=4*hit.height*(1-2*k)/(1+drag*(1-2*k))
 const glint=max(0,1-14*Math.abs(k-.23-.41*noise(hit.seed+6)))
 return {t,rise,pitch,glint}
}

// The clock starts at the model's trigger pull. End it at the original
// impact time, including in paused, accelerated and reloaded battles.
export function flightFraction(a,h,time){
 return (time-(a.t+h.lag))/(a.duration-h.lag)
}

// Sample the actual parabola in a short time window behind the fletching.
// Age is continuous, so even a short shot leaves a shrinking trace after
// the shaft lands. The tail never goes through the shooter or the target.
export const wakeSteps=10
export function arrowWake(a,h,k,sample){
 if(!h.arrow||k<=0||h.reach<.35)return
 const bolt=a.family==='crossbow'
 const span=min(.8,(bolt?.124:.146)/(a.duration-h.lag),(bolt?5.15:4.7)/h.reach)
 const back=min(.24,(bolt?.34:.46)/h.reach)
 const start=max(0,k-span),end=min(1,k-back)
 if(end<=start)return
 const opacity=(a.element||a.flaming ? .46 : 1)*min(1,(end-start)*h.reach/.6)
 for(let j=0;j<=wakeSteps;j++){
  const u=start+(end-start)*j/wakeSteps
  const p=flight(a,h,u)
  const fresh=clamp(1-(k-u-back)/(span-back),0,1)
  const width=(bolt?.107:.095)*(1+.74*(1-fresh))
  const strength=opacity*fresh**1.22*min(1,u*h.reach*2)
  sample(j,p,width,strength)
 }
}

export function paintWake(ctx,a,h,k,q,v,scale,ct){
 const dx=v.x-q.x,dy=v.y-q.y
 let last
 arrowWake(a,h,k,(j,p,w,alpha)=>{
  const x=q.x+dx*p.t,y=q.y+dy*p.t-scale*ct*p.rise
  if(j){
   // Two overlapping strokes keep the mist legible at map zoom and the
   // centre fine at close range. At 2D game zoom the view is orthographic.
   ctx.globalAlpha=alpha*.26;ctx.lineWidth=max(2,w*scale*1.63)
   ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(x,y);ctx.stroke()
   ctx.globalAlpha=alpha*.56;ctx.lineWidth=max(1,w*scale*.49);ctx.stroke()
  }else{
   ctx.save();ctx.strokeStyle=a.family==='crossbow'?'#f2faff':'#fff8df'
   ctx.lineCap='round'
  }
  last={x,y}
 })
 if(last)ctx.restore()
}

// Some arrow shafts deflect off an armoured target. They fall under
// gravity, quiver briefly, then sink as the visual debris expires.
export function deflect(h,age){
 const duration=sqrt(max(.05,h.ty)/4.905)
 const a=min(duration,age),after=max(0,age-duration)
 const th=.84*h.sign+.11*cos(h.seed),dx=h.nx*cos(th)-h.nz*sin(th),dz=h.nz*cos(th)+h.nx*sin(th)
 const x=h.x-dx*a*1.35,z=h.z-dz*a*1.35
 const y=max(0,h.ty-4.905*a*a)
 const slope=.31+1.01*(a/duration)+.17*sin(after*59)*Math.exp(-after*12)
 return {x,z,y,dx,dz,slope,length:clamp((3.45-age)*3,0,1)}
}

// Short, tapered weapon paths around the point of contact. A polearm
// drives forward. A blade sweeps across the target and drops on recovery.
export function edge(h,phase){
 const r=clamp(h.reach,.57,1.36),turn=h.push?0:h.sign*phase
 const across=sin(turn)*r,forward=(h.push?min(.06,phase*.69):cos(turn)-1)*r
 return {x:h.x+h.nx*forward-h.nz*across,z:h.z+h.nz*forward+h.nx*across,y:h.ty-(h.push?.046:.49)*phase}
}

// Screen-space effects share world-space contact positions with WebGL.
// Store only recent effects because the simulation discards a projectile
// immediately upon dealing damage.
export function canvasImpacts(){
 const seen=new WeakSet(),active=[]
 return (ctx,s,t,project,scale,ct)=>{
  for(const a of s.fx)if(!a.water&&!seen.has(a)){
   seen.add(a);active.push({a})
  }
  if(active.length>280)active.splice(0,active.length-280)
  ctx.save()
  for(let i=active.length-1;i>=0;i--){
   const {a}=active[i],h=contact(s,a,t),age=t-a.t-(a.ranged?a.duration:0)
   if(age>(h.spent?3.45:.52)){active.splice(i,1);continue}
   if(age<0)continue
   const p=project(h.x,h.z,h.ty)
   if(p.x<-100||p.x>innerWidth+100||p.y<-100||p.y>innerHeight+100)continue
   if(h.arrow&&age<.15)paintWake(ctx,a,h,flightFraction(a,h,t),project(h.sx,h.sz,h.origin),p,scale,ct)
   if(h.spent&&scale>8){
    const u=deflect(h,age),q=project(u.x,u.z,u.y)
    const length=.83*horseScale*u.length/hypot(1,u.slope)
    const v=project(u.x-u.dx*length,u.z-u.dz*length,u.y+length*u.slope)
    ctx.globalAlpha=.89*u.length;ctx.lineWidth=clamp(scale*.032,.71,2.1)
    ctx.strokeStyle='#4b2d16';ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(v.x,v.y);ctx.stroke()
    ctx.strokeStyle='#edd8a8';ctx.lineWidth*=1.7;ctx.beginPath();ctx.moveTo(v.x,v.y);ctx.lineTo(v.x*.79+q.x*.21,v.y*.79+q.y*.21);ctx.stroke()
   }
   if(age>.42)continue
   const color=elements[a.element]?.color
   if(color){
    const radius=max(4,scale*(.29+age*1.33)*(.71+a.conversion))
    const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius)
    glow.addColorStop(0,'#ffffff');glow.addColorStop(.31,color);glow.addColorStop(1,color+'00')
    ctx.globalAlpha=.87*(1-age/.42);ctx.fillStyle=glow
    ctx.fillRect(p.x-radius,p.y-radius,2*radius,2*radius)
   }
   if(!a.ranged&&!a.heavy&&age<.183){
    const reach=age*3.1
    ctx.beginPath()
    for(let k=0;k<=9;k++){
     const v=edge(h,reach-(9-k)*.084),q=project(v.x,v.z,v.y)
     ctx.lineTo(q.x,q.y)
    }
    ctx.lineWidth=clamp(scale*.064,.68,2.4);ctx.strokeStyle=color||'#c1e1f7'
    ctx.globalAlpha=.56*(1-age/.183);ctx.stroke()
   }
   const metal=h.material==='iron'||a.heavy||a.flaming
   const tint=color||(metal?'#ffcd72':h.material==='wood'?'#dca06c':'#d7cdb5')
   ctx.lineWidth=clamp(.037*scale,.81,2.1)
   const rays=color?7+Math.round(a.conversion*6):metal?7:h.material==='cloth'?2:5
   for(let j=0;j<rays;j++){
    const seed=h.seed+j*1.38,angle=seed*6.283
    const l=1-age/(.13+.29*noise(seed))
    if(l<=0)continue
    const r=(.061+age*(1.55+noise(seed+7)*2.41))*(a.heavy?1.84:1)
    const x=sin(angle)*r,z=cos(angle)*r,y=age*(noise(seed-9)*3.1-5.3*age)
    const u=project(h.x+x,h.z+z,h.ty+y),v=project(h.x+x*.72,h.z+z*.72,h.ty+y*.79)
    ctx.strokeStyle=metal&&j%2?'#ffefcc':tint;ctx.globalAlpha=l
    ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(v.x,v.y);ctx.stroke()
   }
   if(metal&&age<.12){
    const r=max(1.3,scale*(.088+(a.heavy?.48:.12)*(1-age/.12)))
    ctx.fillStyle='#ffefb8';ctx.globalAlpha=(1-age/.12)*.78
    ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.44,.2,0,Math.PI*2);ctx.fill()
   }
  }
  ctx.restore()
 }
}
