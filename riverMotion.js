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
export function schoolPose(n,j,t,ice,food){
 const phase=n.id*2.399963,period=3.55+.41*sin(n.id)
 const h=(t+.98*n.id)%period
 const rate=j===0?1.52:1.04+.17*sin(phase+j*7.1)
 const orbit=t*rate+phase+(j<4?j*1.562:(j-4)*2+1.14)
 const o=.35*sin(phase+t*.72),s=sin(o),c=cos(o)
 const r=ice?.414:min(1.56,n.r||1.55)*.71
 const rx=r*(j<4?.765:.43),rz=r*(j<4?.965:.49)
 const x=cos(orbit)*rx,z=sin(orbit)*rz,dx=-sin(orbit)*rx,dz=cos(orbit)*rz
 let px=x*c-z*s,pz=x*s+z*c,az=atan2(dx*c-dz*s,dz*c+dx*s)
 const breaching=!ice&&j===0&&h<.72
 const age=breaching?h/.72:0,flick=sin(PI*age)
 // A smaller trout peels away from the school to sip insects or strike at
 // a float. Use a short dart and a longer recovery toward the next orbit.
 const tick=(t*.245+n.id*.283+j*.17)%1
 const gulp=!ice&&j===1?ease(tick*9)*(1-ease((tick-.116)*6)):0
 const strike=j===2&&food?food.bite:0,feed=max(gulp,strike)
 if(feed>0){
  const u=(strike?food.x-n.x:.18)-px,v=(strike?food.z-n.z:-.14)-pz
  const delta=atan2(u,v)-az
  az+=atan2(sin(delta),cos(delta))*feed
  px+=u*.76*feed;pz+=v*.76*feed
 }
 const size=(j===0?.875:.589+.14*sin(j*22+phase))*(ice?.66:1)
 const height=breaching?4*age*(1-age)*(.74+.174*sin(phase)):feed*.068
 const roll=breaching?flick*.412:.116*sin(orbit*3)
 const pitch=breaching?1.15*(1-2*age)*ease(min(age,1-age)*8):feed*.53
 const stripe=.5+.5*sin(t*4.85+phase*1.42+j*2.12)
 const level=breaching?1.05:1.13+.7*stripe
 return {px:n.x+px,pz:n.z+pz,az,height,roll,pitch,feed,flick,level,size,breaching,age,h,orbit,rx,rz}
}
