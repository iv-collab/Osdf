import {royalModel} from './glory.js'
// Orthographic compatibility path. Poses are rasterised from the field models
// once per view sector, then shared by all nearby animals of the same kind.
import {animal} from './wildlife.js'
import {character} from './units.js'
import {items} from './world.js'
import {castPose,schoolPose} from './riverMotion.js'
const {cos,sin,PI,floor,round,min,max,hypot}=Math,tau=PI*2
const bank=new Map(),rigs=new Map()
let texels=0
function cached(key,draw){
 let p=bank.get(key)
 if(p){bank.delete(key);bank.set(key,p);return p}
 p=draw()
 if(!p)return
 p.size=p.img.width*p.img.height*(p.pixels?3:2)
 while(bank.size&&(texels+p.size>2400000||bank.size>=176)){
  const oldest=bank.keys().next().value
  texels-=bank.get(oldest).size;bank.delete(oldest)
 }
 bank.set(key,p);texels+=p.size
 return p
}
const sector=(a,n)=>((round(a*n/tau)%n)+n)%n
const fract=v=>v-floor(v)
function hoof(v,f,t,draw){
 const gait=v.action==='walk'||v.action==='run',cycle=v.action==='run'?.52:.86
 const alt=v.id&1,id=v.species+alt
 const phase=gait?floor(fract(t/cycle+v.id*.417)*8):v.action==='harvest'?0:floor(fract(t*.467+v.id*.138)*8)
 const yaw=sector(f.angle-(v.angle||0),18),pitch=round(f.tilt*9)
 return cached([v.species,alt,yaw,pitch,v.action,phase].join('/'),()=>{
  // Four poses in memory, irrespective of how many herds enter the view.
  if(!rigs.has(id))rigs.set(id,animal(v.species,alt,false))
  const rig=rigs.get(id)
  rig.userData.tick(gait?phase*cycle/8:phase*.27,v.action)
  const p=draw(rig,yaw*tau/18,pitch/9,78,v.angle||0)
  if(!p)return
  const can=document.createElement('canvas')
  can.width=p.img.width;can.height=p.img.height
  const g=can.getContext('2d')
  g.drawImage(p.img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#1b1b19';g.fillRect(0,0,can.width,can.height)
  p.shade=can
  return p
 })
}
export function addWild(draws,s,project,scale,focus,time,blend=1,renderAsset,nearby){
 for(const v of s.wild||[]){
  if(v.hidden||v.gone||v.amount<=0||nearby&&!nearby(v))continue
  const x=v.x+((v.oldX??v.x)-v.x)*(1-blend),z=v.z+((v.oldZ??v.z)-v.z)*(1-blend)
  const q=project(x,z),fish=v.species==='fish',reach=scale*(fish?2.45:2.55)
  if(q.x< -reach||q.y< -reach||q.x>innerWidth+reach||q.y>innerHeight+reach)continue
  const art=fish?null:hoof(v,focus,time,renderAsset)
  // Keep fish below boats and bridges when projected at shallow angles.
  draws.push({v,q,r:scale*v.r,y:fish?-Infinity:q.y,art,lift:0})
 }
}
function oval(g,x,y,w,h,fill){
 g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=fill;g.fill()
}
function thread(g,x,y,u,v,col,size){
 g.strokeStyle=col;g.lineWidth=size;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function ring(g,x,y,r,k,t,width){
 if(t<0||t>=1)return
 g.save();g.translate(x,y);g.scale(1,max(.27,k))
 g.globalAlpha*=.8*(1-t);g.strokeStyle='#e2ffff';g.lineWidth=width
 g.beginPath();g.ellipse(0,0,r*(.14+t),r*(.11+t)*.87,0,.2,2.7);g.stroke()
 g.beginPath();g.arc(0,0,r*(.14+t),PI,5.96);g.stroke()
 g.restore()
}
// Curved bodies are built around a flexing caudal peduncle. Fish are drawn
// from above inside the school and side-on when leaping or caught.
function trout(g,x,y,a,size,tail,side=false){
 g.save();g.translate(x,y);g.rotate(a);g.scale(size,size)
 g.fillStyle=side?'#bb5636':'#924932'
 g.beginPath();g.moveTo(-.22,tail*.22);g.lineTo(-.52,tail-.129)
 g.lineTo(-.48,tail);g.lineTo(-.52,tail+.148);g.closePath();g.fill()
 const f=g.createLinearGradient(0,-.16,0,.16)
 f.addColorStop(0,'#1c373b');f.addColorStop(.28,'#416461')
 f.addColorStop(.56,side?'#de8c73':'#8fa799');f.addColorStop(.85,side?'#eff8e4':'#e4e6d6');f.addColorStop(1,'#93b7af')
 g.fillStyle=f;g.beginPath();g.moveTo(.52,-.033)
 g.bezierCurveTo(.36,-.16,-.04,-.263,-.38,tail*.56-.04)
 g.lineTo(-.4,tail*.56+.038)
 g.bezierCurveTo(-.06,.124,.31,.25,.52,-.033);g.fill()
 thread(g,.31,.046,-.2,tail*.17,'#e78a72',.029)
 g.fillStyle='#d87545';g.beginPath()
 g.moveTo(.14,.08);g.lineTo(-.005,.217);g.lineTo(.013,.072);g.fill()
 oval(g,.378,-.031,.04,.04,'#111f24')
 if(size>0){
  g.beginPath();g.ellipse(.31,-.006,.108,.107,.04,1.98,4.27)
  g.lineWidth=.014;g.strokeStyle='#6d4b39';g.stroke()
  g.beginPath();g.moveTo(-.019,-.113);g.lineTo(-.152,-.211)
  g.lineTo(-.173,-.084);g.fillStyle='#426159';g.fill()
  for(let j=0;j<12;j++){
   const k=j*.041-.213,h=-.079+.026*sin(j*2.39)+.24*tail*(.3-k)
   oval(g,k,h,.008+.005*(j%2),.012,'#213b46')
  }
  for(const z of [-1,1])thread(g,-.307,tail*.45,-.494,tail+.108*z,'#f1bc72',.014)
  oval(g,.39,-.047,.015,.015,'#fffed3')
 }
 g.restore()
}
function school(g,s,n,f,t,scale){
 const st=max(.23,sin(f.tilt)),ct=cos(f.tilt)
 const white=max(.014,.83/scale),cold=s.w.winter
 const R=n.r||1.55,count=max(2,min(6,Math.ceil(5*n.amount/(n.max||n.amount))+1))
 if(cold){
  oval(g,0,0,R*.64,R*.64*st,'#fffdf4')
  oval(g,0,-.024,R*.59,R*.59*st,'#729798')
  oval(g,0,.018,R*.54,R*.54*st,'#214960')
 }
 const scaleFish=cold?.8:1,ca=cos(f.angle),sa=sin(f.angle)
 let food
 if(!cold)for(const u of s.things){
  if(u.target!==n.id||u.kind!=='u'||u.task!=='gather'||u.action!=='work'||items[u.def].ship)continue
  const {bite}=castPose(catchPhase(u,t)),a=u.id*2.399
  if(bite>0){food={x:n.x+.308*cos(a),z:n.z+.243*sin(a),bite};break}
 }
 for(let j=0;j<(scale<7?min(3,count):count);j++){
  const p=schoolPose(n,j,t,cold,food,s.map)
  const dx=p.px-n.x,dz=p.pz-n.z,x=dx*ca-dz*sa,y=(dx*sa+dz*ca)*st
  const h=p.az-f.angle,u=sin(h),w=cos(h)*st,heading=Math.atan2(w, u)
  const size=p.size*scaleFish,bend=(cold?.065:.13)*sin((cold?3:11)*t+j*1.7)
  const skipY=y-p.height*ct
  g.save();g.globalAlpha=.34
  oval(g,x+.032,y+.04,size*.39,size*.16*st,'#0e2931')
  g.globalAlpha=p.breaching?1:cold?.69:.75+.15*cos(t*2.7+j)
  trout(g,x,skipY,heading-p.pitch*.56*(u<0?-1:1),size,bend,p.breaching)
  g.restore()
  if(cold)continue
  if(!p.breaching&&j<4&&scale>=9){
   for(const k of [-1,1]){
    g.beginPath();g.moveTo(x+size*.24*u,y+size*.24*w)
    g.quadraticCurveTo(x-.16*size*u+k*.13*cos(h),y-.16*size*w-k*.13*u*st,
     x-.52*size*u+k*.16*cos(h),y-.52*size*w-k*.16*u*st)
    g.lineWidth=white*.85;g.strokeStyle='#cbfaf775';g.stroke()
   }
  }
  if(p.feed>.1)ring(g,x+.35*size*u,y+.35*size*w,.32,st,.79*p.feed,white)
  if(j===0&&p.h<1.91)for(const start of [0,.72]){
   const age=(p.h-start)/(start?1.18:.88)
   if(age<0||age>1)continue
   const hit=schoolPose(n,0,t-p.h+start,false,null,s.map)
   const left=hit.px-n.x,up=hit.pz-n.z
   const qx=left*ca-up*sa,qy=(left*sa+up*ca)*st
   ring(g,qx,qy,start?1.1:.63,st,age,white)
   if(start&&age<.7)ring(g,qx,qy,.89,st,age*.71,white*.83)
   if(age<.51)for(let k=-3;k<=3;k++){
    const sx=age*k*.32,sy=(.24+.12*cos(k*8))*sin(PI*age/.51)
    oval(g,qx+sx,qy-sy*ct,white*.96,white*1.65,'#d7f0ee')
   }
  }
 }

}
export function paintWild(ctx,el,s,scale,focus,time){
 const {v,q,art}=el
 ctx.save();ctx.translate(q.x,q.y);ctx.scale(scale,scale)
 if(v.species==='fish')school(ctx,s,v,focus,time,scale)
 else if(art){
  const k=v.species==='deer'?.69:.58
  oval(ctx,0,0,k,k*.45*sin(focus.tilt),'#1823153e')
  ctx.save();ctx.transform(1,0,-.685,.55,0,0);ctx.globalAlpha=.26
  ctx.drawImage(art.shade,art.x,art.y,art.w,art.h);ctx.restore()
  ctx.drawImage(art.img,art.x,art.y,art.w,art.h)
 }
 ctx.restore()
}
function shoal(s,u){
 if(u.kind!=='u'||u.action!=='work'||u.task!=='gather')return
 const n=s.index.get(u.target)
 if(n?.species==='fish'&&n.amount>0)return n
}
const catchPhase=(v,t)=>fract(t/(items[v.def].ship?3.3:2.27)+v.id*.177)

// Track the hand actually gripping the pole in screen space, including the
// pitch of the camera. The axe normally in this hand is stowed when angling.
export function fishingSprite(s,v,f,time,draw){
 if(!shoal(s,v)||items[v.def].ship)return
 const p=s.players[v.team],yaw=sector(f.angle-v.angle,24),pitch=round(f.tilt*9)
 const {thrust,haul,hook}=castPose(catchPhase(v,time))
 const frame=round((haul+.67*hook-.36*thrust)*5)
 return cached(['angler',v.def,v.era,p.nation,v.livery||p.color,v.gear,v.gem,v.female,v.royalStyle,yaw,pitch,frame].join('/'),()=>{
  const rig=character(royalModel(items[v.def],v),v.era,p.nation,v.livery||p.color,v.gear,v.gem,v.female)
  rig.userData.tick(.25,'idle',0)
  const hand=rig.getObjectByName('hand-1'),arm=rig.getObjectByName('arm-1')
  rig.getObjectByName('tool')?.scale.setScalar(.0001)
  if(arm)arm.rotation.x=-.31-.092*frame
  const body=rig.getObjectByName('body');if(body)body.rotation.x=-.024*frame
  const a=yaw*tau/24,b=pitch/9
  const sprite=draw(rig,a,b,55,v.angle,false,true)
  if(sprite&&hand){
   const m=hand.matrixWorld.elements
   sprite.grip=[m[12]*cos(a)-m[14]*sin(a),(m[12]*sin(a)+m[14]*cos(a))*sin(b)-m[13]*cos(b)]
  }
  rig.userData.dispose?.()
  return sprite
 })
}
export function fishWork(g,el,s,project,scale,f,time){
 const {v,pic,q}=el,n=shoal(s,v)
 if(!n)return
 const boat=items[v.def].ship,point=project(n.x,n.z)
 const d=max(.05,hypot(n.x-v.x,n.z-v.z)),az=v.id*2.399
 const a=Math.atan2(n.x-v.x,n.z-v.z)-f.angle
 const st=sin(f.tilt),ct=cos(f.tilt),phase=catchPhase(v,time)
 const {throwLine,thrust,haul:lift,pull,hook,bite,tension}=castPose(phase)
 const hitX=.308*cos(az),hitZ=.243*sin(az)
 const u=sin(a),w=cos(a)*st
 const dx=(point.x-q.x)/scale+hitX*cos(f.angle)-hitZ*sin(f.angle)
 const dy=(point.y-q.y)/scale+(hitX*sin(f.angle)+hitZ*cos(f.angle))*st
 const px=max(.011,.85/scale)
 g.save();g.translate(q.x,q.y);g.scale(scale,scale);g.lineCap='round'
 const [x,y]=boat?[u*.8,w*.8-.78*ct]:pic?.grip||[.32*u-.3*cos(a),.32*w-ct]
 const cast=1-throwLine*(1-pull)
 const pole=min(2.26,max(1.48,d*.67))
 const elevation=.53+1.23*(1-throwLine)+.76*lift+.41*hook-.069*bite+.036*sin(time*6.2)
 const len=pole*cos(elevation),flex=.174+.18*thrust+.21*lift+.39*hook+.097*bite
 const tx=x+len*u,ty=y+len*w-(pole*sin(elevation)-flex)*ct
 const bx=dx+(x+.4*u-dx)*cast,by=dy+(y+.4*w-dy)*cast-(.35*sin(PI*pull)+1.72*thrust-.087*bite)*ct+.033*sin(14*time)
 if(!s.w.winter)ring(g,dx,dy,.55,st,fract(phase-.19),px*1.35)
 if(bite>0)ring(g,dx,dy,.26,st,.67*bite,px*1.15)
 if(boat){
  const k=.48
  thread(g,x,y,bx,by,'#84552a',max(px,.067))
  g.lineWidth=px*1.4;g.strokeStyle='#e3d19e'
  g.beginPath();g.ellipse(bx,by,k,k*st,0,0,tau);g.stroke()
  const depth=ct*(.28+lift*.28)
  for(let i=0;i<10;i++){
   const h=i*tau/10
   thread(g,bx+k*cos(h),by+k*st*sin(h),bx+.14*u,by+depth,'#ded1ab95',px)
  }
  if(lift>.18)trout(g,bx,by+depth*.45,-.3,.46,.072*sin(time*18),true)
 }else{
  const args=[x,y,tx,ty],sx=(x+tx)*.5,sy=(y+ty)*.5-.5*flex*ct
  for(const [color,size] of [['#483321',.052],['#d69d4c',.026]]){
   g.beginPath();g.moveTo(args[0],args[1]);g.quadraticCurveTo(sx,sy,args[2],args[3])
   g.lineWidth=max(px,size);g.strokeStyle=color;g.stroke()
  }
  for(let j=1;j<7;j++){
   const t=j/7,xx=x+(tx-x)*t,yy=y+(ty-y)*t-t*(1-t)*flex*ct
   oval(g,xx,yy,.028,.027,'#512d18')
  }
  const slack=(1-.9*tension)*(.15+.3*thrust)
  g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo((tx+bx)*.5+slack*.45,(ty+by)*.5+slack,bx,by)
  g.lineWidth=px;g.strokeStyle='#eeeadd';g.stroke()
  if(phase>.689&&phase<.938)trout(g,bx,by+.23,PI*(-.5+.048*sin(time*22)),.56,.117*sin(time*21),true)
 }
 oval(g,bx,by,.051,.088,'#fff6d5');oval(g,bx,by-.038,.054,.058,'#e8441b')
 g.restore()
}
