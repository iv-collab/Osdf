// The same material atlas, surface weathering and batching as the town kit.
// Dimensions are in workshop metres. The builder scales each finished footprint
// to the actual plot before its foundations are blended into the terrain.
export function cityBuilding(kind,k){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,rand,smoke,WO,RU,PA,SL,ST,team,arch,hip,pennant,hanging,windowAt,stairs,cypress,hay,PL,TI,BR,bouquet,chimney}=k
 const {sin,cos,PI}=Math,tau=PI*2,sides=[-1,1]
 const cream='#ffe9bf',stone='#dec99f',edge='#fff4d8',slate='#536286',teal='#347f81',sand='#d2a566',terracotta='#bd4835',wood='#8e4a2d',oak='#bc7741',dark='#462e2a',ink='#291b23',brass='#d08a31',gold='#ffd46c',steel='#506178',red='#b53030'
 function pad(w,d,pave=PA,col=stone){
  box(0,-.416,0,w,.455,d,col,pave)
  for(const s of sides){
   box(s*(w-.14)/2,.035,0,.145,.09,d,cream,ST)
   box(0,.035,s*(d-.14)/2,w,.09,.145,cream,ST)
  }
 }
 function column(x,y,z,h,r=.136){
  tube(x,y,z,r*1.52,.23,r*1.46,stone,ST,8)
  tube(x,y+.22,z,r,h-.38,r*.89,cream,ST,10)
  tube(x,y+h-.24,z,r,.14,r*1.46,cream,ST,10)
  box(x,y+h-.12,z,r*3.1,.12,r*3.1,stone)
  for(const v of [.225,h-.29])tube(x,y+v,z,r*1.14,.058,r*1.14,brass)
 }
 function canopy(x,y,z,w,d,dye){
  for(let j=0;j<9;j++){
   const a=x-w/2+j*w/9,b=a+w/9,col=j%2?edge:dye
   face(col,[a,y,z],[b,y,z],[b,y-.433,z+d],[a,y-.433,z+d],PL)
   face(col,[a,y-.428,z+d],[b,y-.428,z+d],[(a+b)/2,y-.674,z+d],null,PL)
  }
  for(const s of sides)tube(x+s*(w/2-.042),.061,z+d,.047,y-.391,.043,oak)
 }
 function clock(x,y,z,r){
  disc(x,y,z,r,brass,24);disc(x,y,z+.014,r*.866,ink,24)
  for(let j=0;j<12;j++){
   const a=j*PI/6
   disc(x+r*.71*sin(a),y+r*.71*cos(a),z+.025,j%3?r*.052:r*.081,edge,5)
  }
  for(const [name,sz] of [['minute',.76],['hour',.49]]){
   animated(name,x,y,z+(name==='minute'?.072:.054),()=>{
    box(0,-r*.15,0,r*.078,r*sz,.018,gold)
    disc(0,r*(sz-.16),.013,r*.081,gold,6)
   })
  }
  disc(x,y,z+.11,.063,brass)
 }
 function bench(x,y,z,w){
  for(const v of [-1,0,1])box(x,y+.33,z+v*.132,w,.072,.118,oak,WO)
  for(const s of sides)box(x+s*.36*w,y,z,.135,.35,.37,stone,ST)
 }
 function wheel(x,y,z,r){
  animated('pressWheel',x,y,z,()=>{
   const p=(a,d=r)=>[0,d*cos(a),d*sin(a)]
   for(let j=0;j<24;j++){
    const a=j*tau/24,f=a+tau/24
    beam(p(a),p(f),.183,wood,.126,WO)
    if(!(j%3))beam([0,0,0],p(a),.106,oak,.083)
    beam(p(a,r+.052),p(a,r+.127),.202,steel,.071)
    box(.092,p(a)[1]-.023,p(a)[2],.03,.046,.048,brass)
   }
   beam([-.32,0,0],[.151,0,0],.234,dark)
   beam([.147,0,0],[.18,0,0],.17,gold)
  })
 }
 function exchange(){
  // Open loggia, stone counting rooms, clock and freestanding balance.
  pad(6.7,5.55)
  box(0,.04,-.48,5.86,.34,4.11,stone,ST)
  stairs(0,1.58,.385,2.52,1.058,4)
  box(0,.31,-.896,5.53,4.125,2.79,cream,PL)
  box(0,2.822,-.57,5.79,1.528,3.725,'#c36143',BR)
  box(0,2.809,-.57,5.98,.166,3.911,stone,ST)
  box(0,4.225,-.57,6.03,.225,3.91,cream,ST)
  hip(0,4.478,-.57,5.88,3.83,1.321,teal,.53,stone)
  for(let i=-2;i<=2;i++){
   const x=i*1.093
   arch(x,.386,.522,.861,2.242,stone,i===0?wood:ink,!i)
   arch(x,3.118,1.326,.62,.929,cream,'#222c39')
   windowAt(x,3.162,1.361,.397,.646)
   for(const s of sides)box(x+s*.396,2.966,1.318,.09,1.248,.104,stone)
  }
  for(const s of sides){
   for(const v of [.565,1.668,2.732])column(s*v,.373,1.335,2.461)
   for(let j=0;j<3;j++)local(s*2.9,0,-1.69+j*1.1,s*PI/2,()=>{
    arch(0,3.134,0,.556,.896,cream)
    windowAt(0,3.165,.021,.373,.621)
    arch(0,.415,-.114,.677,2.192)
   })
   hanging(s*2.656,4.357,1.465,.413,1.31)
   bouquet(s*1.655,.076,2.11)
  }
  // Instrument above the roofline, visible from every street.
  local(0,.999,-.57,0,()=>{
   box(0,3.49,0,1.53,2.24,1.53,stone,ST)
   box(0,5.641,0,1.769,.163,1.769,cream,ST)
   for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>{
    if(i===0)clock(0,5.129,.771,.531)
    else hanging(0,5.578,.796,.764,.72)
    column(.563,5.8,.567,.856,.087)
   })
   tube(0,6.023,0,.26,.417,.114,brass)
   hip(0,6.677,0,1.54,1.54,.81,teal,0,cream)
   tube(0,7.435,0,.112,.415,0,gold)
  })
  canopy(-2.39,2.756,1.587,1.59,.881,team)
  crate(-2.73,2.092,.547);barrel(-2.074,2.161,.625)
  box(2.396,.061,2.019,1.316,.585,.654,wood,WO)
  box(2.396,.622,2.019,1.38,.126,.759,oak,WO)
  tube(2.396,.746,2.06,.049,1.203,.048,steel)
  animated('scales',2.396,1.857,2.06,()=>{
   box(0,0,0,1.241,.066,.076,brass)
   for(const s of sides){
    const x=s*.502
    tube(x,-.659,0,.101,.116,.255,gold)
    for(let i=0;i<3;i++)beam([x,0,0],[x+.233*sin(i*tau/3),-.551,.233*cos(i*tau/3)],.018,steel)
   }
  })
 }
 function guild(){
  // Two stepped gables flanking the wheel-driven grinding shed.
  pad(5.83,5.03)
  box(-.463,.025,-.55,3.972,4.03,3.373,'#c57855',BR)
  for(const h of [.043,2.554,3.882])box(-.463,h,-.55,4.115,.168,3.483,stone,ST)
  for(const x of [-1.46,.537]){
   local(x,0,-.55,PI/2,()=>hip(0,4.113,0,3.45,1.82,1.361,slate,.945,stone,.127))
   for(let j=0;j<5;j++){
    const w=2.055-.369*j,h=3.939+j*.326
    box(x,h,1.15,w,.323,.187,terracotta,BR)
    for(const s of sides)box(x+s*(w/2-.093),h+.292,1.15,.269,.079,.257,cream,ST)
   }
   disc(x,4.498,1.253,.293,stone,14);disc(x,4.498,1.258,.23,ink,14)
   for(let j=-1;j<=1;j++)windowAt(x+.54*j,2.861,1.162,.373,.739)
   arch(x,.09,1.177,1.25,2.235,cream,wood,true)
   hanging(x,3.935,1.223,.35,.51)
  }
  for(const s of sides)for(let j=0;j<3;j++)local(-.463+s*1.985,0,.57-j*1.086,s*PI/2,()=>windowAt(0,2.834,0,.44,.726,true))
  box(2.015,.041,-.389,.948,1.304,2.972,stone,ST)
  hip(2,1.348,-.329,1,3.04,.411,slate,.4,oak)
  wheel(2.606,1.121,-.21,.926)
  for(const x of [-.61,1.271])chimney(x,3.505,-1.617,2.486)
  box(-1.51,.045,2.064,1.894,.669,.697,oak,WO)
  for(const i of [-1,0,1]){
   const x=-1.52+i*.486
   box(x,.715,2.053,.384,.132,.401,i?steel:brass)
   beam([x-.135,.866,2.041],[x+.316,.884,2.21],.063,wood)
   box(x-.148,.869,2.037,.156,.121,.217,steel)
  }
  barrel(1.46,2.068,.77);crate(2.114,1.896,.65);crate(2.188,1.89,.44,.696)
  pennant(-1.47,5.497,1.119,1.152)
 }
 function cider(){
  pad(5.825,4.995,RU,'#b19166')
  box(-.691,.038,-.83,3.638,3.323,2.66,cream,PL)
  box(-.691,.041,-.83,3.696,.527,2.731,stone,ST)
  for(const j of [0,1,2,3,4]){
   const x=-2.446+j*.88
   box(x,.125,.53,.157,3.139,.185,wood,WO)
   if(j<4)beam([x,2.639,.564],[x+.841,3.261,.564],.109,wood)
  }
  hip(-.691,3.411,-.83,3.73,2.719,1.291,'#e5b35b',.631,wood)
  chimney(-1.929,3.235,-.241,1.473)
  arch(-1.09,.092,.638,1.051,2.515,stone,wood,true)
  windowAt(-2.03,1.21,.651,.407,.592,true)
  canopy(-.83,3.159,.55,3.339,.926,team)
  for(const s of sides)local(-.691+s*1.808,0,-.84,s*PI/2,()=>{
   windowAt(0,1.259,.04,.606,1.196,true)
   box(0,2.993,.057,2.686,.149,.12,wood,WO)
  })
  // Screw press with iron hoops and a slatted basket.
  const X=.676,Z=1.618
  tube(X,.049,Z,.71,.263,.69,dark,WO,14)
  for(let i=0;i<16;i++){
   const a=i*tau/16
   local(X,.302,Z,a,()=>box(0,0,.504,.187,.624,.086,i%2?oak:wood,WO))
  }
  for(const y of [.365,.762])tube(X,y,Z,.563,.073,.561,steel)
  tube(X,.868,Z,.478,.139,.472,oak,WO,14)
  tube(X,1.004,Z,.078,1.396,.08,steel)
  for(let j=0;j<12;j++)tube(X,1.02+j*.112,Z,.128,.045,.099,oak)
  for(const s of sides)box(X+s*.69,.144,Z,.142,1.927,.192,wood,WO)
  box(X,1.838,Z,1.76,.224,.258,oak,WO)
  beam([X-.545,2.329,Z-.22],[X+.545,2.329,Z+.22],.093,wood)
  barrel(-2.301,1.74,.94);barrel(-1.605,1.864,.72)
  for(const [x,z] of [[-1.024,2.057],[1.818,1.571]]){
   crate(x,z,.616)
   for(let j=0;j<16;j++)tube(x+.233*sin(j*2.4),.668+rand()*.082,z+.195*cos(j*2.4),.09,.115,.049,j%3?red:'#f5ba31',PL,6)
  }
  for(const [x,z] of [[1.946,-1.551],[2.198,.053]]){
   tube(x,.063,z,.126,1.956,.069,wood,WO,7)
   for(let j=0;j<8;j++){
    const a=j*2.399,u=x+.406*cos(a),v=z+.413*sin(a),y=1.431+rand()*.809
    beam([x,1.023,z],[u,y+.19,v],.056,oak)
    tube(u,y,v,.156,.332,.419,'#486630',PL,7)
    tube(u,y+.319,v,.417,.396,.13,j%2?'#78963d':'#95ac49',PL,7)
    tube(u+.383*cos(a),y+.32,v+.385*sin(a),.096,.144,.069,red,PL,6)
   }
  }
 }
 function joust(){
  pad(9.061,6.135,RU,sand)
  // Painted sand race with timber tilt barrier and spectators’ balcony.
  for(const z of [-.23,1.81])box(0,.049,z,8.52,.022,.131,'#e5bf74',RU)
  for(const z of [.762,2.824,-2.899]){
   for(let j=-4;j<=4;j++){
    const x=j*1.044,h=z===.762?.82:1.074
    box(x,.093,z,.126,h,.126,oak,WO)
    tube(x,.045+h,z,.124,.2,0,gold,PL,5)
    if(j<4)for(const y of [.331,.722])box(x+.522,y,z,1.06,.08,.102,cream,WO)
    if(z>2&&j%2)hanging(x,.86,z+.079,.435,.514)
   }
  }
  box(0,.086,-1.784,4.954,.761,1.92,stone,ST)
  for(let j=0;j<3;j++){
   const y=.83+j*.266,z=-1.203-.488*j
   box(0,y,z,4.975,.266,.51,wood,WO)
   box(0,y+.254,z,5.017,.082,.532,oak,WO)
  }
  for(let j=-3;j<=3;j++){
   for(const z of [-.711,-2.687])column(j*.793,.759,z,2.238,.078)
   if(j%2)hanging(j*.793,1.141,-.639,.477,.695)
  }
  for(const y of [1.046,1.378,2.747])box(0,y,-.693,4.99,.094,.116,wood,WO)
  hip(0,2.951,-1.704,5.01,2.16,1.131,slate,.64,cream)
  pennant(-1.704,4.053,-1.704,1.278);pennant(1.704,4.053,-1.704,1.278)
  for(const s of sides){
   const x=s*3.539,z=-1.751
   tube(x,.07,z,.928,1.224,.892,cream,PL,12)
   const p=(j,r,y)=>[x+r*sin(j*PI/6),y,z+r*cos(j*PI/6)]
   for(let j=0;j<12;j++){
    const color=j%2?edge:team
    face(color,p(j,1.018,1.248),p(j+1,1.018,1.248),[x,2.607,z],null,PL)
    face(color,p(j,1.018,1.248),p(j+1,1.018,1.248),p(j+.5,1.049,.976),null,PL)
   }
   box(x,.05,z+.872,.58,1.04,.142,dark)
   tube(x,2.55,z,.096,.313,0,gold)
   hay(x-.527*s,-.584,.424)
   pennant(s*4.169,.101,2.817,1.931)
  }
  // Weighted practice dummy with a turning shield and sandbag.
  tube(.102,.058,.761,.092,1.626,.09,wood,WO)
  animated('quintain',.102,1.654,.761,()=>{
   box(0,0,0,1.751,.128,.125,oak,WO)
   for(let i=0;i<4;i++)disc(-.681,.094,.067+i*.008,.369-i*.098,i%2?red:edge,16)
   beam([.719,0,0],[.719,-.518,0],.024,dark)
   tube(.719,-.651,0,.089,.15,.142,wood)
   tube(.719,-.506,0,.142,.08,.049,wood)
   tube(0,.121,0,.093,.233,0,gold,PL,6)
  })
 }
 function fountain(){
  // Crossed paths meet a pair of fluted basins. Each spout follows a
  // ballistic arc from the lip of the upper bowl into the pool below.
  const rock='#b5b3aa',blue='#389897',sky='#91f4eb'
  const ring=(r,y,h,c,tex=ST,n=16)=>tube(0,y,0,r,h,r,c,tex,n,PI/n)
  ring(3.479,-.35,.418,stone,PA,8)
  ring(2.571,.056,.104,cream,ST,8)
  ring(2.366,.152,.113,rock)
  ring(2.139,.25,.304,stone)
  ring(2.191,.534,.142,cream)
  ring(2.003,.669,.024,blue,PL,28)
  ring(.76,.684,.182,rock)
  ring(.565,.86,.162,edge)
  tube(0,1,0,.421,.719,.301,stone,ST,14)
  for(let j=0;j<12;j++){
   const a=j*PI/6
   tube(.388*sin(a),1,.388*cos(a),.067,.651,.044,edge,ST,7)
  }
  ring(.43,1.53,.217,brass)
  tube(0,1.694,0,.371,.36,1.068,stone,ST,16)
  ring(1.153,2.019,.136,cream)
  ring(1.044,2.147,.022,'#3fbcc2',PL,24)
  ring(.338,2.157,.266,brass)
  // Bronze heron, head tilted over the water, raised feathers on the wings.
  for(const s of sides)beam([.12*s,2.331,.007],[.095*s,2.961,.033],.066,brass)
  tube(0,2.763,0,.136,.296,.336,brass,PL,9)
  tube(0,3.051,0,.336,.258,.081,gold,PL,9)
  beam([0,2.995,.12],[0,3.522,.493],.176,brass)
  beam([0,3.447,.461],[0,3.927,.283],.153,gold)
  tube(0,3.88,.356,.181,.177,.142,gold,PL,8)
  beam([0,3.991,.426],[0,3.839,.948],.084,brass,.115)
  for(const s of sides){
   for(let j=0;j<9;j++){
    const q=(n,h,w)=>[s*w,h,-.052-n*.062]
    const y=4.074-j*.085
    face(j%2?gold:brass,q(j,2.986,.172),q(j,y-.245,.663),q(j,y,1.014-j*.041),q(j,3.152,.379))
   }
   tube(s*.119,3.962,.444,.028,.05,.024,ink)
  }
  animated('cityWater',0,.681,0,()=>{
   for(let j=0;j<8;j++){
    const a=PI*j/4,u=sin(a),v=cos(a)
    const p=t=>[(1.031+.579*t)*u,1.502+.23*t-1.742*t*t,(1.031+.579*t)*v]
    for(let i=0;i<9;i++)beam(p(i/9),p((i+1)/9),.041,i%2?sky:'#60cbd0',.049)
    for(let i=0;i<6;i++)tube(u*1.613+.155*sin(i),.024,v*1.613+.155*cos(i),.046,.055+rand()*.125,.009,sky,PL,5)
   }
  })
  for(let j=0;j<4;j++)local(0,0,0,j*PI/2,()=>{
   bench(0,.064,2.777,1.674)
   tube(1.847,.067,2.136,.393,.251,.391,stone,ST,8)
   cypress(1.847,.283,2.136,1.42,.253)
   bouquet(-1.539,.079,2.399)
  })
 }
 ;({exchange,guild,cider,joust,fountain})[kind]()
}
