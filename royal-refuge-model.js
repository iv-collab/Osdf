// A compact donjon with a slate hall behind the wall walk. The threshold
// and the stair run along +Z, matching the ruler's arrival and exit point.
export function royalRefugeModel({
 face,local,box,tube,disc,beam,arch,glazing,hip,pennant,hanging,
 team,ST,RU,WO,BL,PA
},occupied){
 const limestone='#e3d6c1',ash='#b29f8b',cream='#fff0ce',foot='#897b71'
 const slate='#475e79',copper='#b97042',gold='#ffd26a',bronze='#a76c2b'
 const oak='#98512a',iron='#3e3540',shadow='#302731',sides=[-1,1]
 const half=1.94
 function crown(x,y,z){
  // A small enamelled shield with a three-point crown above the arch.
  const p=(u,v,d=0)=>[x+u,y+v,z+d]
  box(x,y-.147,z-.072,.48,.322,.142,bronze)
  for(const [w,d,c] of [[.395,0,bronze],[.363,.012,gold],[.326,.024,team]]){
   face(c,p(-w,-.42*w,d),p(w,-.42*w,d),p(w,.83*w,d),p(-w,.83*w,d))
   face(c,p(-w,-.42*w,d),p(0,-1.03*w,d),p(w,-.42*w,d),null)
  }
  for(const side of sides){
   face(gold,p(0,-.076,.042),p(side*.17,-.076,.042),p(side*.232,.155,.042),p(0,-.014,.042))
   disc(x+side*.226,y+.15,z+.049,.028,cream,6)
  }
  face(cream,p(-.123,-.071,.046),p(.123,-.071,.046),p(0,.224,.046),null)
  disc(x,y+.213,z+.048,.033,gold,6)
  box(x,y-.142,z+.041,.362,.048,.025,gold)
 }
 function threshold(){
  const sill=.52,spring=1.72,r=.549
  for(let j=0;j<4;j++){
   const y=sill*(1-j/4),z=2.119+j*.214
   box(0,-.13,z,1.58,y+.13,.217,j%2?limestone:ash,ST)
   box(0,y-.045,z+.089,1.62,.052,.059,cream)
   if(occupied){
    box(0,y-.136,z+.013,.85,.153,.223,team)
    for(const side of sides)box(side*.36,y-.137,z+.013,.034,.157,.226,gold)
   }
  }
  // Twin oak leaves and a two-centred arch of dressed stones.
  box(0,sill,2.004,1.138,spring-sill,.098,oak,WO)
  for(const side of sides){
   for(let j=0;j<5;j++)box(side*.653,sill+j*.24,2.024,.207,.235,.207,j%2?limestone:cream,ST)
   box(side*.66,sill,2.022,.287,.112,.235,ash,ST)
   box(side*.66,spring-.097,2.022,.286,.116,.235,cream,ST)
   const pt=(t,w,l,d)=>[side*w*(1-t*t),spring+l*(1.31*t-.31*t*t),d]
   for(let j=0;j<6;j++){
    const a=j/6,b=(j+1)/6
    face(oak,pt(a,r,.801,2.054),pt(b,r,.801,2.054),[0,spring,2.054],null,WO)
    face(j%2?cream:limestone,pt(a,r,.801,2.125),pt(a,.753,1.017,2.125),
     pt(b,.753,1.017,2.125),pt(b,r,.801,2.125),ST)
    face(ash,pt(a,r,.801,2.042),pt(a,r,.801,2.125),pt(b,r,.801,2.125),pt(b,r,.801,2.042))
    face(ash,pt(a,.753,1.017,1.925),pt(a,.753,1.017,2.125),pt(b,.753,1.017,2.125),pt(b,.753,1.017,1.925))
    beam(pt(a,.768,1.035,2.124),pt(b,.768,1.035,2.124),.047,cream)
   }
   for(const y of [.751,1.577]){
    box(side*.321,y,2.064,.449,.076,.033,iron)
    for(const k of [.137,.466])disc(side*k,y+.038,2.083,.021,gold,6)
   }
   disc(side*.128,1.208,2.079,.066,gold,10)
   disc(side*.128,1.206,2.083,.035,shadow,8)
  }
  box(0,sill,2.063,.03,1.999,.026,shadow)
  crown(0,3.126,2.077)
 }
 function turret(sx,sz){
  const h=sz>0?4.16:4.44,N=16,step=Math.PI/4
  const course=(y,r,height,R,color,t=BL)=>tube(0,y,0,r,height,R,color,t,N,-step/4)
  local(sx*half,0,sz*half,0,()=>{
   course(-.23,.86,.679,.836,foot,RU)
   course(.44,.846,.193,.716,ash,ST)
   course(.623,.751,.092,.742,cream)
   course(.711,.719,h-1.153,.701,limestone,ST)
   course(2.013,.746,.079,.745,cream)
   course(h-.51,.729,.102,.755,ash)
   course(h-.412,.746,.198,.859,limestone,ST)
   course(h-.221,.856,.087,.87,team)
   course(h-.134,.861,.069,.877,gold)
   course(h-.065,.876,.189,.873,cream,ST)
   course(h+.124,.787,.018,.787,'#946144',WO)
   for(let j=0;j<8;j++)local(0,0,0,j*step,()=>{
    box(0,h+.106,.759,.359,.281,.209,limestone,ST)
    box(0,h+.381,.759,.387,.057,.225,cream)
    box(0,h-.579,.735,.146,.204,.14,ash,ST)
    // Omit loop holes on the two wall junctions and inside corners.
    if(Math.sin(j*step)*sx<-.01||Math.cos(j*step)*sz<-.01)return
    for(const y of [1.129,h-1.54]){
     box(0,y,.702,.076,.488,.032,shadow)
     box(0,y+.275,.705,.246,.059,.034,shadow)
     box(0,y-.058,.709,.21,.062,.083,cream)
    }
   })
   if(occupied)local(-sx*.201,0,0,sz>0?0:Math.PI,()=>{
    box(0,h-.232,.794,.143,.097,.204,bronze)
    hanging(0,h-.211,.873,.71,1.526)
    box(0,h-.191,.902,.841,.047,.085,gold)
   })
   if(sx>0&&sz>0){
    course(h+.124,.166,.151,.126,bronze)
    pennant(0,h+.262,0,1.566)
   }
  })
 }
 box(0,-.243,0,4.104,.674,4.104,foot,RU)
 box(0,.425,0,4.064,.116,4.064,cream,ST)
 box(0,.54,0,3.921,3.029,3.921,limestone,ST)
 box(0,3.534,0,4.067,.169,4.067,ash,ST)
 box(0,3.702,0,4.193,.156,4.193,cream,ST)
 box(0,3.858,0,4.071,.068,4.071,foot,PA)
 for(let side=0;side<4;side++)local(0,0,0,side*Math.PI/2,()=>{
  box(0,3.866,1.947,2.391,.232,.262,limestone,ST)
  for(let j=-2;j<=2;j++){
   const x=j*.487
   box(x,4.084,1.947,.289,.264,.269,limestone,ST)
   box(x,4.346,1.947,.305,.053,.296,cream)
   box(x,3.409,1.974,.148,.209,.183,ash,ST)
   box(x,3.569,2.018,.216,.119,.14,cream,ST)
  }
  if(side===0)return threshold()
  for(const s of sides){
   arch(s*.47,2.372,1.966,.433,.899,cream,shadow,false,false)
   glazing(s*.47,2.372,2.027,.417,.668,occupied)
   box(s*.47,2.308,2.015,.616,.069,.162,cream,ST)
   box(s*.47,2.37,2.034,.035,.798,.027,bronze)
   box(s*.47,1.028,1.958,.113,.629,.058,shadow)
   box(s*.47,1.382,1.966,.312,.062,.051,shadow)
  }
 })
 // Leave the central roof below the pennant. A copper ridge and two
 // gilded finials mark the hall from the overhead camera.
 hip(0,3.979,0,2.866,2.62,1.335,slate,.46,copper,.111)
 for(const s of sides){
  tube(s*.726,5.237,0,.074,.254,.052,bronze,BL,8)
  tube(s*.726,5.482,0,.081,.203,0,gold,BL,8)
  for(const t of sides)turret(s,t)
 }
}
