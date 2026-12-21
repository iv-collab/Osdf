import {clamp} from './world.js'

// Read the persistent HUD edges only on explicit fits or a layout change.
// Banners and transient notifications must never make the camera pulse.
export function battleArea(hud,width,height,handheld){
 const rect=selector=>hud.querySelector(selector)?.getBoundingClientRect()
 const head=rect(handheld?'.pTop':'.timeHUD'),foot=rect(handheld?'.pFoot':'.commandline')
 const gap=Math.min(width,height)*.015
 const top=Math.max(head?.bottom||0,rect('.thawClock:not([hidden])')?.bottom||0)+gap
 const bottom=foot?.height?height-foot.top+gap:gap
 const edge=width*(handheld?.03:.055)
 let left=edge,right=edge
 // In landscape the open objectives panel can cover a sizeable part
 // of the field, particularly with the Special command bar.
 if(handheld&&width>height){
  const panel=rect('.missions:not(.folded)')
  if(panel?.height)left=Math.max(left,Math.min(width*.32,panel.right+gap))
  const lenses=rect('.pLenses')
  if(lenses?.width){
   if(lenses.left>width/2)right=Math.max(right,width-lenses.left+gap)
   else left=Math.max(left,lenses.right+gap)
  }
 }
 return {left,right,top,bottom}
}

// A null heading requests the settlement view. Use a shallower angle
// on short screens to preserve detail without clipping the front wall.
// A selection keeps the player's current heading.
export function fitMap(lots,w,h,handheld,limit,area,heading){
 const room=h-area.top-area.bottom,town=heading==null
 const cityTilt=w<h?.76:clamp(.61+(room/h-.6)*.85,.42,.725)
 const angle=town?(room<300&&w>h?-.18:-.268):heading
 return fitLots(lots,angle,town?cityTilt:.711,w,h,handheld,limit,town?27:9,area)
}

// Match view.js's world-to-screen transform. Reserve extra world space
// for selection rings, unit markers and small movements while animating.
export function fitLots(lots,angle,tilt,width,height,handheld,limit,minimum=12,area){
 const pixels=Math.min(width/1.26,height),wide=width>height
 const edge=width*(wide&&handheld?.115:wide?.105:.039)
 const pad=area||{left:edge,right:edge,top:height*(handheld?(wide?.145:.139):.128),bottom:height*(handheld?(wide?.215:.234):.219)}
 const availW=Math.max(1,width-pad.left-pad.right),availH=Math.max(1,height-pad.top-pad.bottom)
 let left=Infinity,right=-Infinity,near=-Infinity,far=Infinity
 const c=Math.cos(angle),s=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt)
 for(const {x,z,r,h,lift=0} of lots){
  const u=c*x-s*z, v=st*(s*x+c*z)-ct*lift
  left=Math.min(left,u-r);right=Math.max(right,u+r)
  far=Math.min(far,v-st*r-ct*h);near=Math.max(near,v+st*r)
 }
 const gutter=area?1.7:2.6
 const zoom=clamp(pixels*Math.max((right-left+gutter)/availW,(near-far+gutter)/availH),minimum,limit)
 const u=(left+right)*.5+(pad.right-pad.left)*.5*zoom/pixels
 const v=((near+far)*.5+(pad.bottom-pad.top)*.5*zoom/pixels)/st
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
