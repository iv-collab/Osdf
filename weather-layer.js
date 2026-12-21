// The same transparent weather pass runs above WebGL or the software map,
// below markers, orders, health bars and the interface. All lengths are CSS
// pixels here, so high-DPI canvases keep the same apparent scale.
import {windPressure} from './grove-wind.js'
const {cos,sin,min,max,PI,sqrt,floor,round}=Math,tau=PI*2
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const wrap=(x,w)=>x-w*floor(x/w)
function gen(seed){
 let x=seed|0
 return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)
}
function canvas(w,h){
 const image=document.createElement('canvas')
 image.width=w;image.height=h
 return image.getContext('2d')
}
// A constant draw budget per device tier, independent of total map size.
// Reduce density very gradually on big displays to leave the battlefield
// readable. High resolution adds depth in the foreground layers.
export function weatherBudget(w,h,weather,{low,phone,cinema4K}={}){
 const area=clamp(w*h/(1280*720),.32,9)**.66
 const {rain,snow,kind}=weather
 const cap=low?phone?440:730:phone?940:cinema4K?4000:3000
 const density=rain?1170*rain:snow?810*snow:kind==='Fog'?0:
  kind==='Wind'?90:kind==='Drought'?78:28
 return min(cap,round(density*area*(low?.64:1)))
}
// Reusable wisps made of several frequencies of continuous value noise.
// Soft, irregular edges prevent seams across overlapping clouds.
function fogPatch(warm){
 const w=256,h=112,g=canvas(w,h),pic=g.createImageData(w,h)
 const R=gen(3124),noise=new Float32Array(128*64)
 for(let i=0;i<noise.length;i++)noise[i]=R()
 function sample(x,y){
  const u=floor(x),v=floor(y),i=u+128*v
  let a=x-u,b=y-v
  a*=a*(3-2*a);b*=b*(3-2*b)
  return (noise[i]*(1-a)+noise[i+1]*a)*(1-b)+(noise[i+128]*(1-a)+noise[i+129]*a)*b
 }
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h
  const billow=.54*sample(6*u,2*v)+.26*sample(14*u,5*v)+.14*sample(34*u,15*v)+.06*sample(88*u,41*v)
  const edge=max(0,1-(u*2-1)**2-(v*2-1)**2)
  const opacity=clamp((billow-.22)*1.9)*edge**1.4
  pic.data[k++]=warm?242:218
  pic.data[k++]=warm?202:231
  pic.data[k++]=warm?148:239
  pic.data[k++]=round(255*opacity)
 }
 g.putImageData(pic,0,0)
 return g.canvas
}
function mote(type){
 const g=canvas(32,32)
 const halo=g.createRadialGradient(16,16,0,16,16,16)
 halo.addColorStop(0,type==='snow'?'#ffffff':'#fff8cd')
 halo.addColorStop(.24,type==='snow'?'#f8fdffef':'#ffeba0c0')
 halo.addColorStop(.6,type==='snow'?'#edf8ff64':'#ffd89323')
 halo.addColorStop(1,'#fafbff00')
 g.fillStyle=halo;g.fillRect(0,0,32,32)
 return g.canvas
}
function leafSprite(warm){
 const g=canvas(48,28)
 g.fillStyle=warm?'#b75118':'#dd8b19'
 g.beginPath();g.moveTo(6,15);g.quadraticCurveTo(22,-6,45,11);g.quadraticCurveTo(31,32,6,15);g.fill()
 g.fillStyle=warm?'#ed8931':'#ffd35d'
 g.beginPath();g.moveTo(6,15);g.quadraticCurveTo(22,-6,45,11);g.lineTo(6,15);g.fill()
 g.strokeStyle='#7b3a19';g.lineWidth=1.5
 g.beginPath();g.moveTo(0,16);g.lineTo(37,12);g.stroke()
 return g.canvas
}
// At close range, drops striking solid ground briefly send out arcs and
// two flecks. Their centres stay in world space while the camera moves.
function impacts(ctx,s,t,f,scale,w,h,project,amount,low){
 if(scale<11||!project)return
 const step=scale>52?1.7:3.3,st=max(.35,sin(f.tilt))
 const reach=min(low?4:8,Math.ceil(.54*Math.hypot(w,h/st)/(step*scale)))
 const x0=floor(f.x/step),z0=floor(f.z/step),opacity=clamp((scale-11)/13)*amount
 ctx.lineWidth=clamp(scale*.018,.75,1.8)
 ctx.strokeStyle='#def1ff'
 const size=s.map.size
 for(let iz=z0-reach;iz<=z0+reach;iz++)for(let ix=x0-reach;ix<=x0+reach;ix++){
  const hash=Math.imul(73856093,ix)^Math.imul(19349663,iz)
  const clock=t*1.41+(hash&255)/256,phase=clock-floor(clock)
  if(phase>.29)continue
  const key=Math.imul(hash+floor(clock),1597334677)
  const x=step*(ix+(key&1023)/1024),z=step*(iz+((key>>>16)&1023)/1024)
  if(x<=0||z<=0||x>=size||z>=size)continue
  const q=project(x,z,.035)
  if(q.x<0||q.y<0||q.x>w||q.y>h||s.map.wet(x,z))continue
  const age=phase/.29,r=clamp(scale*.107,2.4,11),radius=r*(.14+age)
  ctx.globalAlpha=opacity*.54*(1-age)
  ctx.beginPath();ctx.ellipse(q.x,q.y,radius,radius*st,0,.2,5.62)
  if(!low&&age<.67){
   const rise=r*(.31+sin(age*4.68)*.83)
   ctx.moveTo(q.x-radius,q.y-rise);ctx.lineTo(q.x-radius-.5,q.y-rise-r*.19)
   ctx.moveTo(q.x+radius,q.y-rise*.7);ctx.lineTo(q.x+radius+.4,q.y-rise*.86)
  }
  ctx.stroke()
 }
}
// Each buffer belongs to one game view. No renderer resources, timers or
// references to game units survive when the view is discarded.
export function weatherLayer(s,options={}){
 const {low,canvas:software}=options
 const R=gen((s.map.seed||0)^0x87a5d),particles=[],clouds=[]
 let snow,pollen,leaves,fog,dust,last
 // Seed positions and depths once, including when a denser front moves in.
 function particle(){
  return {x:R(),y:R(),depth:R(),bias:R(),shift:R()*tau}
 }
 function veil(ctx,w,h,weather,move,t){
  const {kind,flash,rain}=weather
  const mist=kind==='Fog',whiteout=kind==='Blizzard',dry=kind==='Drought',windy=kind==='Wind'
  const warm=dry||windy
  const banks=mist?9:whiteout?6:rain?4:dry?5:windy?3:0
  if(!banks&&kind!=='Snow')return
  const tint=warm?'#c88032':mist?'#d5e0e8':rain?'#193655':'#c6def7'
  const strength=mist?(software?.25:.14):dry?.087:windy?.03:rain?(.063+(software?.12:.055)*rain):whiteout?.13:.052
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,tint+'ff');g.addColorStop(.62,tint+'59');g.addColorStop(1,tint+'88')
  ctx.globalAlpha=strength;ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  if(banks){
   const patch=warm?(dust??=fogPatch(true)):(fog??=fogPatch(false))
   const count=low?Math.ceil(banks*.67):banks
   while(clouds.length<count)clouds.push(particle())
   const pressure=move.pressure
   for(let j=0;j<count;j++){
    const a=clouds[j],near=.48+.79*a.depth
    const width=w*(.73+.61*a.bias),height=h*(.18+.53*a.depth)*(windy?.44:1)
    const speed=(mist?12:whiteout?86:dry?36:windy?122:45)*pressure*near
    a.x=wrap(a.x+((speed*move.east*move.dt-move.panX*.42)*near)/(w+width),1)
    a.y=wrap(a.y+((speed*move.south*move.dt-move.panY*.42)*near)/(h+height),1)
    const x=(w+width)*a.x-width*.5,y=(h+height)*a.y-height*.5+height*.09*sin(t*.4+a.shift)
    ctx.globalAlpha=(mist?.49:whiteout?.41:rain?.22*rain:dry?.29:.21)*(.88+.12*sin(t*.76+a.shift))
    ctx.save();ctx.translate(x,y)
    ctx.rotate(.095*sin(a.shift)+.027*sin(.29*t+a.shift)+move.south*.24)
    ctx.drawImage(patch,-width*.5,-height*.5,width,height)
    ctx.restore()
   }
  }
  // Light the storm from one side on the existing simulation flash. Avoid
  // a second full-screen flash on top of the WebGL lightning exposure.
  if(rain&&flash>.005){
   const g=ctx.createRadialGradient(w*.69,-h*.15,0,w*.69,-h*.15,max(w,h))
   g.addColorStop(0,'#e1efff');g.addColorStop(1,'#9ccfff00')
   ctx.globalAlpha=flash*(software?.48:.23);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  }
 }
 return function paint(ctx,t,f,scale,w,h,photo,project){
  const weather=s.w,{kind,rain,wind,snow:flakes}=weather
  const count=weatherBudget(w,h,weather,options)
  const c=cos(f.angle),sn=sin(f.angle),st=max(.17,sin(f.tilt)),ct=max(.29,cos(f.tilt))
  const dt=last?clamp(t-last.t,0,.18):0
  const dx=last?f.x-last.x:0,dz=last?f.z-last.z:0
  const turn=last?sin(f.angle-last.yaw):0
  const panX=(dx*c-dz*sn)*scale,panY=(dx*sn+dz*c)*st*scale
  const pressure=wind*(.26+.78*windPressure(f.x,f.z,t))
  const move={dt,panX,panY,east:c,south:sn*st,pressure}
  last={x:f.x,z:f.z,t,yaw:f.angle}
  const flurry=kind==='Blizzard',autumn=kind==='Wind',dusty=kind==='Drought'
  const size=clamp(.65*sqrt(min(2.4,scale/30))+.35*sqrt(min(w,h)/720),.64,1.94)
  ctx.save()
  veil(ctx,w,h,weather,move,t)
  if(rain&&!photo)impacts(ctx,s,t,f,scale,w,h,project,rain,low)
  while(particles.length<count)particles.push(particle())
  // Three to five paths batch all rain streaks by optical depth. For snow
  // the depth controls flake blur, drift and parallax independently.
  const groups=low?3:5
  const pad=26*size,W=w+2*pad,H=h+2*pad
  if(flakes)snow??=mote('snow')
  else if(autumn)leaves??=[leafSprite(true),leafSprite(false)]
  else if(!rain&&count)pollen??=mote('pollen')
  for(let layer=0;layer<groups&&count;layer++){
   const k=(layer+.5)/groups,depth=.46+.83*k
   const velocity=size*depth
   const speed=rain?271:flurry?274:flakes?94:autumn?182:dusty?104:47
   const gravity=(rain?975:flakes?128:autumn?73:dusty?8:-11)*ct
   // Only the foreground needs individual blurred flakes. Distant
   // crystals are round, short trails oriented by their actual velocity.
   const crystals=flakes&&layer<groups-1
   if(rain||crystals){
    ctx.globalAlpha=rain?.22+.31*k:.38+.37*k
    ctx.strokeStyle=rain?'#d9edff':'#f1f8ff'
    ctx.lineWidth=rain?(.63+.8*k)*size:1.97*velocity
    ctx.lineCap='round'
    ctx.beginPath()
   }
   for(let i=layer;i<count;i+=groups){
    const a=particles[i],x=a.x*W-pad-w*.5,y=a.y*H-pad-h*.5
    // Approximate the ground point below the particle for the same
    // travelling pressure front as the trees, grasses and shore reeds.
    const u=x/scale,v=y/(st*scale)
    if(dt||turn||panX||panY||a.gust===undefined)
     a.gust=windPressure(f.x+u*c+v*sn,f.z-u*sn+v*c,t)
    const gust=a.gust
    const air=speed*wind*(.42+.69*gust)
    const sway=rain?0:(flakes?27:18)*sin(t*(1.4+a.bias)+a.shift)
    const factor=(.82+.37*a.bias)*velocity
    const vx=(air*c+sway)*factor,vy=(gravity+air*sn*st+(rain?0:12*cos(t*2.7+a.shift)))*factor
    const parallax=photo?depth:.77+.26*a.depth
    a.x=wrap(a.x+(vx*dt-(panX+y*turn/st)*parallax)/W,1)
    a.y=wrap(a.y+(vy*dt-(panY-x*turn*st)*parallax)/H,1)
    const px=a.x*W-pad,py=a.y*H-pad
    if(rain||crystals){
     const length=rain?.019+.009*k:flurry?.014:.007
     ctx.moveTo(px,py);ctx.lineTo(px-vx*length,py-vy*length)
    }else if(autumn){
     const spin=t*(2.2+1.6*a.bias)+a.shift,r=velocity*(4.4+3.1*a.bias)
     ctx.globalAlpha=.56+.32*k
     ctx.save();ctx.translate(px,py);ctx.rotate(spin*.77)
     const thick=r*(.16+.42*Math.abs(cos(spin*1.62)))
     ctx.drawImage(leaves[i%2],-r,-thick,r*2,thick*2)
     ctx.restore()
    }else{
     const r=velocity*(flakes?2.36+1.57*a.depth:1.75+1.84*a.bias)
     ctx.globalAlpha=flakes?.46+.46*k:(dusty?.55:.72)*(.73+.24*sin(t*1.6+a.shift))
     ctx.drawImage(flakes?snow:pollen,px-r,py-r,2*r,2*r)
    }
   }
   if(rain||crystals)ctx.stroke()
  }
  ctx.restore()
 }
}
