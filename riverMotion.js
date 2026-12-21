// The same cast, feeding and breaching cycle is sampled by both renderers.
// These phases are cosmetic. Fish amounts and gathering use simulation time.
const {sin,cos,PI,max,min,atan2}=Math
function ease(t){t=max(0,min(1,t));return t*t*(3-2*t)}
export function castPose(f){
 const throwLine=ease(f/.21),thrust=sin(PI*throwLine)
 const bite=ease((f-.486)/.079)*(1-ease((f-.61)/.065))
 const pull=ease((f-.637)/.277)
 const haul=pull*(1-ease((f-.918)/.082))
 const hook=ease((f-.568)/.061)*(1-ease((f-.653)/.165))
 return {throwLine,thrust,haul,pull,hook,bite,tension:max(hook,haul,bite*.57)}
}
export function schoolPose(n,j,t,ice,food,map){
 const phase=n.id*2.399963,period=6.9+1.23*sin(n.id)
 const h=(t+.98*n.id)%period
 // Follow the lead trout through the bend, each rank trailing by a
 // fraction of a stroke. Fish turn into the flow even while drifting.
 const row=Math.ceil(j/2),lag=t-row*.58
 const river=map?.river&&map?.half,side=n.side||1
 const speed=ice?.64:n.lake?.75:map?.biome==='alpine'?1.04:.91
 const orbit=lag*speed+phase+.22*sin(lag*1.12+phase)+(ice?j*PI:0)
 const r=ice?.33:min(1.56,n.r||1.55)
 const lane=ice||!j?0:(j%2?1:-1)*(.33+.059*sin(j*3.13+phase+.87*t))
 const rx=r*(ice?.76:.53)+lane,rz=r*(ice?.64:.91)+lane
 const bend=river&&!ice?(map.river(n.z+.65)-map.river(n.z-.65))/1.3:0
 const o=atan2(-bend,1)+.14*sin(phase+t*.72),s=sin(o),c=cos(o)
 const x=cos(orbit)*rx+.083*r*sin(j*2.2+lag*1.83),z=sin(orbit)*rz
 const dx=-sin(orbit)*rx,dz=cos(orbit)*rz-(ice||n.lake?0:.19)
 let px=x*c-z*s,pz=x*s+z*c,az=atan2(dx*c-dz*s,dz*c+dx*s)
 if(river&&!ice){
  const bank=map.river(n.z+pz),limit=max(.05,map.half(n.z+pz)-.71)
  // Hold a little further out on steep, meandering banks.
  px=max(-limit,min(limit,n.x+px-.19*side-bank))+bank-n.x
 }
 const breaching=!ice&&j===0&&h<.72
 const age=breaching?h/.72:0,flick=sin(PI*age)
 // A smaller trout peels away from the school to sip insects or strike at
 // a float. Use a short dart and a longer recovery toward the next orbit.
 const tick=(t*.245+n.id*.283+j*.17)%1
 const gulp=!ice&&j===1?ease(tick*9)*(1-ease((tick-.116)*6)):0
 const strike=!ice&&j===2&&food?food.bite:0,feed=max(gulp,strike)
 if(feed>0){
  const u=(strike?food.x-n.x:.18)-px,v=(strike?food.z-n.z:-.14)-pz
  const delta=atan2(u,v)-az
  az+=atan2(sin(delta),cos(delta))*feed
  px+=u*.76*feed;pz+=v*.76*feed
 }
 const size=(j===0?.79:.512+.111*sin(j*22+phase))*(ice?.65:1)
 const height=breaching?4*age*(1-age)*(.63+.092*sin(phase)):feed*.068
 const roll=breaching?flick*.412:.116*sin(orbit*3)
 const pitch=breaching?1.15*(1-2*age)*ease(min(age,1-age)*8):feed*.53
 const stripe=.5+.5*sin(t*2.85+phase*1.42+j*2.12)
 const level=breaching?1.05:.95+.56*stripe
 return {px:n.x+px,pz:n.z+pz,az,height,roll,pitch,feed,flick,level,size,breaching,age,h,orbit,rx,rz}
}
