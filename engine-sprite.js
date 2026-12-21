import {Vector3} from 'three'
import {engineModel} from './engine-model.js'
const {cos,sin,PI,round,floor,max}=Math

// Guns are rasterised in metres at the same camera angle as their host. A
// moving arm must not turn its tower, nor can it simply paint over a parapet.
export function batteryLayer(raster){
 const models=new Map(),frames=new Map(),silhouettes=new WeakMap()
 let memory=0,serial=0
 function obtain(key,b,color){
  let root=models.get(key)
  if(root)models.delete(key)
  else{
   root=engineModel(b,color)
   if(models.size>=20){
    const first=models.keys().next().value
    models.get(first).userData.dispose?.()
    models.delete(first)
   }
  }
  models.set(key,root)
  return root
 }
 function pose(s,b,host,scale){
  const color=s.players[b.team].color,ammo=b.ammo||'iron'
  const angle=b.angle||0,age=Number.isFinite(b.batteryAt)?s.time-b.batteryAt:Infinity
  const shot=age>=0&&age<1.9?floor(age*14):-1
  const facing=Number.isFinite(b.batteryYaw)?round((b.batteryYaw-angle)*72/PI):null
  const id=[b.def,b.era,b.keep,b.bastion,b.emplacement,ammo,b.span,b.r,b.townScale,color].join('/')
  const ppm=scale<28?46:scale<58?64:80
  if(!silhouettes.has(host))silhouettes.set(host,++serial)
  const stamp=[id,silhouettes.get(host),angle,ppm,facing,shot].join('/')
  const cached=frames.get(stamp)
  if(cached){
   frames.delete(stamp)
   frames.set(stamp,cached)
   return cached
  }
  const model=obtain(id,b,color)
  const now=shot<0?0:(shot+.5)/14
  const state={...b,batteryAt:shot<0?-100:0,batteryYaw:facing===null?undefined:angle+facing*PI/72}
  model.userData.tick?.(now,s.w.wind,s.w.winter?.85:0,s.w.rain,state)
  const raw=raster(model,host.yaw,host.tilt,ppm,angle,true,true,0,s.w.winter,false,false,null,true)
  if(!raw)return
  const result=bake(raw,host,ppm)
  if(ammo!=='iron'||b.emplacement==='oil'){
   const oil=b.emplacement==='oil',bolt=b.emplacement==='ballista'
   const source=model.getObjectByName(oil?'kettle':'payload')
   if(source?.visible&&source.geometry){
    // Glow the arrowhead or the exposed liquid, clear of the wooden shaft.
    const pos=oil?new Vector3(0,.15,0):bolt?new Vector3(0,.029,.748):new Vector3(0,.272,-.744)
    pos.applyMatrix4(source.matrixWorld)
    const {x,y,z}=pos,ca=cos(host.yaw),sa=sin(host.yaw),ct=cos(host.tilt),st=sin(host.tilt)
    const v=x*sa+z*ca,u=x*ca-z*sa,h=v*st-y*ct
    const inFront=(v*ct+y*st+(oil?.095:.21))*512
    if(occluder(host,u,h)<inFront&&occluder(result,u,h)<inFront)result.light={x:u,y:h}
   }
  }
  memory+=result.cost
  while(memory>1500000&&frames.size){
   const key=frames.keys().next().value
   memory-=frames.get(key).cost
   frames.delete(key)
  }
  frames.set(stamp,result)
  return result
 }
 pose.clear=()=>{
  for(const root of models.values())root.userData.dispose?.()
  models.clear()
  frames.clear()
  memory=0
 }
 return pose
}

function occluder(host,u,h){
 const i=round((u-host.x)*host.ppm),j=round((h-host.y)*host.ppm)
 if(i<0||j<0||i>=host.img.width||j>=host.img.height)return -32768
 return host.depth[j*host.img.width+i]
}

function bake(raw,host,ppm){
 const {pixels,depth,x,y}=raw,{width:w,height:h}=pixels
 const rgba=new Uint32Array(pixels.data.buffer)
 const img=document.createElement('canvas')
 img.width=w
 img.height=h
 // Preserve depth after clipping. The infantry mask uses it to place
 // archers correctly on the near and far sides of the swivel.
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const p=j*w+i
  if(depth[p]===-32768)continue
  const screen=occluder(host,x+i/ppm,y+j/ppm)
  if(depth[p]<screen-5){
   depth[p]=-32768
   rgba[p]=0
  }
 }
 img.getContext('2d').putImageData(pixels,0,0)
 return {img,depth,ppm,x,y,w:w/ppm,h:h/ppm,cost:w*h}
}

export function paintBattery(ctx,el,scale,t,effects){
 const {engine,q,v}=el
 ctx.drawImage(engine.img,q.x+engine.x*scale,q.y+engine.y*scale,engine.w*scale,engine.h*scale)
 if(!effects||!engine.light)return
 const x=q.x+engine.light.x*scale,y=q.y+engine.light.y*scale
 const cold=v.ammo==='frost'&&v.emplacement!=='oil'
 const r=max(1.5,scale*((v.emplacement==='oil'?.53:.29)+.03*sin(t*9.3+v.id)+.017*cos(t*16.1)))
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 const halo=ctx.createRadialGradient(x,y,.01,x,y,r)
 halo.addColorStop(0,cold?'#c5f8ffae':'#ffb33aab')
 halo.addColorStop(.42,cold?'#51dcfe55':'#ff6c1754')
 halo.addColorStop(1,cold?'#3559c100':'#f6390000')
 ctx.fillStyle=halo
 ctx.fillRect(x-r,y-r,2*r,2*r)
 if(scale>20){
  ctx.fillStyle=cold?'#99edff':'#ffb158'
  for(let i=0;i<5;i++){
   const age=(t*(cold?.72:1.6)+i*.381+v.id*.72)%1
   const x0=sin(i*4.4+t*4.2)*r*(.15+.37*age)
   ctx.globalAlpha=1-age
   ctx.fillRect(x+x0,y-age*r*(cold?.82:1.55),r*.087,r*.133)
  }
 }
 ctx.restore()
}
