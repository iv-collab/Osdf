import {clamp} from './world.js'

// Use the same rotation, vertical projection and limiting dimension as view.js.
// The fit is in screen space, including roof heights and a lower HUD reserve.
export function fitLots(lots,angle,tilt,width,height,handheld,limit,minimum=12){
 const pixels=Math.min(width/1.26,height),wide=width>height
 const bottom=handheld?(wide?.215:.234):.219,top=handheld?(wide?.145:.139):.128
 const availW=width*(wide&&handheld?.77:wide?.79:.922),availH=height*(1-top-bottom)
 let left=Infinity,right=-Infinity,near=-Infinity,far=Infinity
 const c=Math.cos(angle),s=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt)
 for(const {x,z,r,h,lift=0} of lots){
  const u=c*x-s*z, v=st*(s*x+c*z)-ct*lift
  left=Math.min(left,u-r);right=Math.max(right,u+r)
  far=Math.min(far,v-st*r-ct*h);near=Math.max(near,v+st*r)
 }
 const zoom=clamp(pixels*Math.max((right-left+2.6)/availW,(near-far+2.6)/availH),minimum,limit)
 const u=(left+right)*.5,v=((near+far)*.5+(bottom-top)*.5*height*zoom/pixels)/st
 return {x:c*u+s*v,z:c*v-s*u,angle,tilt,zoom}
}
export function reachFor(mapSize,width,height,handheld){
 // Keep the map's shorter edge visible on ultrawide displays and phones.
 // The tactical map remains the whole-world view on very large maps.
 const pixels=Math.min(width/1.26,height)
 const limit=handheld?124:155
 return clamp((mapSize+18)*pixels/Math.max(width,height),70,limit)
}

// A close-up starts on the clear side of a building or a formation.
// Score once on entry, leaving subsequent manual orbits under player control.
export function openAngle(s,target,focus,aim,width,height){
 const {angle,tilt,zoom}=focus
 const distance=zoom*height/(2*Math.min(width/1.26,height)*Math.tan(21*Math.PI/180))
 const length=distance*Math.cos(tilt),rise=distance*Math.sin(tilt)
 const feet=Math.max(.02,s.map.land(target.x,target.z))+aim
 const nearby=[]
 function add(v,r,h,weight){
   const x=v.x-target.x,z=v.z-target.z
   if(Math.abs(x)>length+r||Math.abs(z)>length+r||x*x+z*z>(length+r)**2)return
   nearby.push({x,z,r,top:Math.max(.02,s.map.land(v.x,v.z))+(v.lift||0)+h-feet,weight})
 }
 for(const v of s.things){
   if(v===target)continue
   if(v.kind==='b')add(v,Math.max(v.r*.97,(v.span||0)*.5)+.28,Math.max(v.r*1.43,4),8)
   else if(v.kind==='u')add(v,Math.max(.36,v.r||0),1.55,1.1)
 }
 for(const n of s.nodes)if(n.amount>0&&n.type!=='wood')add(n,n.r,1.25,2.4)
 let best=angle,penalty=Infinity
 for(let j=0;j<20;j++){
   const shift=(j%2?1:-1)*Math.ceil(j/2)*Math.PI*.1
   const a=angle+shift,c=Math.cos(a),q=Math.sin(a)
   let p=Math.abs(shift)*.58
   for(const v of nearby){
     const t=q*v.x+c*v.z
     if(t<=0||t>length+v.r||v.top+.18<rise*Math.max(0,t-v.r)/length)continue
     const edge=Math.abs(c*v.x-q*v.z)-v.r
     if(edge<.4)p+=v.weight*clamp(.65-edge,0,1.75)
   }
   if(p<penalty){best=a;penalty=p}
   if(!p)break
 }
 return best
}
