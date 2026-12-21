import {Vector3} from 'three'
import {rasterFolk} from './fallback.js'

// Keep the buffers with the portrait, never with the character or saved game.
// The zoomed crop clips triangles before shading so the portrait of a face
// costs no more pixels than the full figure. An unusually large retina canvas
// gets a bounded intermediate buffer and is composited at its requested size.
const views=new WeakMap()
function viewport(canvas){
 const {width:w,height:h}=canvas
 let v=views.get(canvas)
 if(v&&v.w===w&&v.h===h)return v
 const k=Math.min(1,1600/Math.sqrt(w*h))
 const target=k===1?canvas:document.createElement('canvas')
 if(k<1){
  target.width=Math.max(1,Math.floor(w*k))
  target.height=Math.max(1,Math.floor(h*k))
 }
 const {width,height}=target,ctx=target.getContext('2d',{alpha:true,willReadFrequently:true})
 v={width,height,w,h,ctx,image:ctx.createImageData(width,height),depth:new Float32Array(width*height)}
 views.set(canvas,v)
 return v
}
const anchor=new Vector3()
export function drawFolk(canvas,model,yaw=0,faceCloseUp=false){
 if(!canvas.width||!canvas.height)return
 const v=viewport(canvas),tilt=faceCloseUp?.042:.077
 const head=faceCloseUp&&model.getObjectByName('head')
 let ppm
 if(head){
  // Track the chin joint through stride, crouching and lifting.
  head.localToWorld(anchor.set(0,.084,.012))
  ppm=Math.min(v.width/.392,v.height/.456)/model.scale.y
 }else{
  anchor.set(0,.961,0)
  ppm=Math.min(v.width/1.29,v.height/2.085)
 }
 const {x,y,z}=anchor,sa=Math.sin(yaw),ca=Math.cos(yaw)
 v.x=ppm*(x*ca-z*sa)-v.width/2
 v.y=ppm*((x*sa+z*ca)*Math.sin(tilt)-y*Math.cos(tilt))-v.height/2
 rasterFolk(model,yaw,tilt,ppm,v)
 if(v.ctx.canvas!==canvas){
  const dst=canvas.getContext('2d')
  dst.clearRect(0,0,v.w,v.h)
  dst.drawImage(v.ctx.canvas,0,0,v.w,v.h)
 }
}
