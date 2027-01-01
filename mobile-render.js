// Only the world buffer changes size. Touch coordinates and HUD stay in CSS pixels.
export function adaptiveScale(){
 let scale=1,previous=0,start=0,count=0,fast=0
 return (now,target)=>{
  const delta=now-previous
  previous=now
  if(!start||delta<=0||delta>500){
   start=now;count=fast=0
   return scale
  }
  count++
  if(now-start<1600)return scale
  const mean=(now-start)/count
  start=now;count=0
  if(mean>target*1.22){
   scale=Math.max(.6,scale-.1)
   fast=0
  }else if(mean<=target*1.06){
   if(++fast>=3){scale=Math.min(1,scale+.05);fast=0}
  }else fast=0
  return scale
 }
}
export function frameGoal(prefs){
 return prefs.frameRate==='60'?60:prefs.frameRate==='30'?30:prefs.quality==='low'?30:60
}
export function mobileRatio(w,h,dpr,mode){
 const pixels=mode==='sharp'?3200000:mode==='battery'?950000:2100000
 return Math.min(dpr,mode==='sharp'?3:2.25,Math.sqrt(pixels/(w*h)),3072/Math.max(w,h))
}
