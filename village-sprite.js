import {Group} from 'three'
import {villageModel} from './village-model.js'
const {cos,sin,PI,floor,round,min,max}=Math

// Keep the scenery still while the mill turns, bell swings and people walk.
// Each moving object is rendered in its own tight rectangle, then tested
// against the same physical depth as the roofs, fences and units on the map.
export function villageLayer(raster){
 const cache=new Map()
 function build(u,s,yaw,tilt,ppm,color,k){
  const root=villageModel(color,k),parts=[],details=[]
  const owner=u.angle||0
  root.userData.tick?.(0,s.w.wind,s.w.winter?.85:0,s.w.rain,u)
  root.userData.contact=true
  for(const item of [...root.children]){
   if(item.name==='smoke'){
    const {x,y,z}=item.position
    details.push(['smoke',x*k,y*k,z*k])
    continue
   }
   const walker=item.name.startsWith('settler')
   if(!walker&&!['mill','porchBell','wellBucket'].includes(item.name))continue
   if(item.name==='mill'){
    const {x,y,z}=item.position
    root.userData.spriteBounds=[]
    for(const a of [-1.45,1.45])for(const b of [-1.45,1.45])root.userData.spriteBounds.push([(x+a)*k,(y+b)*k,z*k])
   }
   const rig=new Group()
   rig.scale.copy(root.scale)
   rig.add(item)
   parts.push({rig,item,walker})
  }
  const pic=raster(root,yaw,tilt,ppm,owner,false,false,0,s.w.winter,true)
  if(!pic)return
  Object.assign(pic,{yaw,tilt,k,details})
  const pose=workshop(pic,parts,root,r=>raster(r,yaw,tilt,ppm,owner,false,true,0,false,false,false,null,true))
  return {pic,pose,dispose:()=>root.userData.dispose?.()}
 }
 function sprite(s,u,cam,time,scale,effects){
  const k=u.villageScale||1,color=u.livery||s.players[u.team].color
  const sector=round((cam.angle-(u.angle||0))*48/PI),pitch=round(cam.tilt*24)
  const ppm=scale<24?32:scale<49?48:72
  const key=[u.id,k,color,sector,pitch,ppm,s.w.winter].join('/')
  let entry=cache.get(key)
  if(!entry){
   entry=build(u,s,sector*PI/48,pitch/24,ppm,color,k)
   if(!entry)return
   if(cache.size>=6){
    const first=cache.keys().next().value
    cache.get(first).dispose()
    cache.delete(first)
   }
  }else cache.delete(key)
  cache.set(key,entry)
  entry.pose(s,u,time,effects)
  return entry.pic
 }
 sprite.clear=()=>{
  for(const value of cache.values())value.dispose()
  cache.clear()
 }
 return sprite
}

function workshop(pic,parts,root,draw){
 const {img,depth,ppm,yaw,tilt,k}=pic
 const ctx=img.getContext('2d'),w=img.width,h=img.height
 const image=ctx.getImageData(0,0,w,h),pixels=new Uint32Array(image.data.buffer)
 const sa=sin(yaw),ca=cos(yaw),st=sin(tilt),ct=cos(tilt)
 // Screen-space sun occlusion under eaves, between timber braces and below carts.
 const reach=.41*ca-1.01*sa
 const steps=[.08,.17,.32,.61,1.12,2.1,3.8].map(t=>({
  dx:round(-k*t*(ca*1.01+sa*.41)*ppm),dy:round(k*t*(reach*st-ct)*ppm),
  slope:512*k*(t*(reach*ct+st)+.055)
 }))
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,d=depth[i]
  if(d===-32768)continue
  let occ=0
  for(const step of steps){
   const u=x+step.dx,v=y+step.dy
   if(u<0||u>=w||v<0||v>=h)break
   const gap=depth[v*w+u]-d-step.slope
   if(gap>0&&gap<1150&&++occ>=3)break
  }
  if(!occ)continue
  const a=i*4
  image.data[a]*=1-.107*occ
  image.data[a+1]*=1-.097*occ
  image.data[a+2]*=1-.075*occ
 }
 const still=pixels.slice(),stone=depth.slice()
 let stamp=-1
 // Elliptical foot shadows only touch the footpath beneath each walker.
 function shadow(person){
  const {x,y,z}=person.position
  const b=x*sa+z*ca
  const cx=(k*(x*ca-z*sa)-pic.x)*ppm
  const cy=(k*(b*st-y*ct)-pic.y)*ppm
  const front=(b*ct+y*st)*k*512
  const rx=max(2,.18*k*ppm),ry=max(1,rx*st)
  for(let j=max(0,floor(cy-ry));j<=min(h-1,cy+ry);j++)for(let i=max(0,floor(cx-rx));i<=min(w-1,cx+rx);i++){
   const p=j*w+i
   if(stone[p]===-32768||stone[p]>front+512*k*.23)continue
   const f=((i-cx)/rx)**2+((j-cy)/ry)**2
   if(f>=1)continue
   const a=p*4,s=.47+.53*f
   image.data[a]*=s;image.data[a+1]*=s;image.data[a+2]*=s
  }
 }
 function paint(rig){
  const frame=draw(rig)
  if(!frame)return
  const {width,height,data}=frame.pixels,rgba=new Uint32Array(data.buffer)
  const x0=round((frame.x-pic.x)*ppm),y0=round((frame.y-pic.y)*ppm)
  const x1=min(width,w-x0),y1=min(height,h-y0)
  for(let j=max(0,-y0);j<y1;j++)for(let i=max(0,-x0);i<x1;i++){
   const p=i+width*j,at=x0+i+(y0+j)*w
   if(frame.depth[p]<=depth[at])continue
   depth[at]=frame.depth[p]
   pixels[at]=rgba[p]
  }
 }
 return (s,u,time,effects)=>{
  const frame=effects?floor(time*(ppm<40?8:15)):0
  if(frame===stamp)return
  stamp=frame
  root.userData.tick?.(effects?time:0,s.w.wind,s.w.winter?.85:0,s.w.rain,u)
  pixels.set(still)
  depth.set(stone)
  for(const part of parts)if(part.walker)shadow(part.item)
  for(const part of parts)paint(part.rig)
  ctx.putImageData(image,0,0)
 }
}
