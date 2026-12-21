import * as T from 'three'
import {folkModel} from './folk-model.js'
import {drawFolk} from './folk-canvas.js'
import {dress} from './worn.js'
import {folkJob} from './folk-profile.js'

const jobs={build:'build',heal:'heal',harvest:'food',wood:'wood',mine:'stone',loot:'loot',attack:'attack'}
export function fittingRoom(box,p){
 const canvas=document.createElement('canvas'),scene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.1,24)
 const anchor=new T.Vector3()
 box.appendChild(canvas)
 let renderer,model,frame,last=0,turn=-.28,grab=null,zoom=false,still=false,pose='idle',clock=.074
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(context){
  renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const key=new T.DirectionalLight('#fff0d6',2.52),rim=new T.DirectionalLight('#b7e7ff',3.65),fill=new T.HemisphereLight('#e4f6ff','#ffd5bf',1.71)
  key.position.set(-5.3,7.3,7);rim.position.set(1,3,-6)
  scene.add(key,rim,fill)
 }
 function render(){
  if(!model||!canvas.width||!canvas.height)return
  model.userData.tick(clock,pose)
  if(!renderer){drawFolk(canvas,model,turn,zoom);return}
  const aspect=canvas.width/canvas.height
  const raised=['wood','attack','mine','build'].includes(pose)
  const half=zoom?Math.max(.275,.228/aspect)*model.scale.y:Math.max(1.055,.66/aspect,raised?1.13*model.scale.y:0)
  if(zoom)model.userData.rig.head.localToWorld(anchor.set(0,.098,.012))
  else anchor.set(0,raised?1.05*model.scale.y:.966,0)
  Object.assign(eye,{top:half,bottom:-half,left:-half*aspect,right:half*aspect})
  eye.position.set(Math.sin(turn)*6,zoom?.18:.405,Math.cos(turn)*6).add(anchor)
  eye.lookAt(anchor);eye.updateProjectionMatrix();renderer.render(scene,eye)
 }
 function resize(){
  const w=Math.max(2,box.clientWidth),h=Math.max(2,box.clientHeight)
  const k=Math.min(renderer?2:1.5,(renderer?1580:684)/Math.max(w,h))
  if(renderer)renderer.setSize(Math.round(w*k),Math.round(h*k),false)
  else {canvas.width=Math.round(w*k);canvas.height=Math.round(h*k)}
  render()
 }
 const obs=new ResizeObserver(resize);obs.observe(box)
 function loop(t){
  frame=requestAnimationFrame(loop)
  if(document.hidden||still||t-last<(renderer?24:72))return
  clock+=Math.min(.11,(t-last)*.001);last=t;render()
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);grab={x:e.clientX,turn}}
 canvas.onpointermove=e=>{if(grab){turn=grab.turn-(e.clientX-grab.x)*.012;render()}}
 canvas.onlostpointercapture=()=>grab=null
 function release(){if(model){scene.remove(model);model.userData.dispose?.()}}
 resize();frame=requestAnimationFrame(loop)
 return {
  set(u,action){
   release();pose=action
   let job=jobs[pose]||folkJob(u)
   if(pose==='carry'&&['build','attack','idle','heal'].includes(job))job='wood'
   model=folkModel(u,p,0,job)
   dress(model,u,true)
   scene.add(model);render()
  },
  height(h){model.scale.setScalar(h/1.69);render()},
  rotate(d){turn+=d;render()},
  pause(v){still=v},closeup(v){zoom=v;render()},
  dispose(){cancelAnimationFrame(frame);obs.disconnect();release();renderer?.dispose();renderer?.forceContextLoss()}
 }
}
// Render the roster from the same head mesh as the live unit.
export function likeness(canvas,u,p){
 const m=folkModel(u,p,1)
 try{m.userData.tick(.25,'idle');drawFolk(canvas,m,-.22,true)}finally{m.userData.dispose?.()}
}
