import {building} from './buildings.js'

const pi=Math.PI,sin=Math.sin,cos=Math.cos,sides=[-1,1]
// Bridge dimensions and pivots, in the same metres as the garrison.
const pivotY=.228,pivotZ=5.015,span=2.06,eyeX=1.043,eyeY=.265,eyeZ=1.88
const pulleyY=3.155,pitch=.132,linkCount=26
const palettes=[
 // coursed ashlar, dressed corners, weathered base, highlights, roof copper
 ['#d7c6a9','#f8eaca','#948575','#ffdc90','#67797b'],
 ['#bec5c9','#efece0','#818990','#eeb671','#697983'],
 ['#bab7b0','#ece8db','#827e7c','#fddc84','#71747a'],
 ['#66626d','#d5c9b0','#453f49','#fbb349','#66505a']
]
export function strongholdModel(style=0,color='#235db6'){
 const id=style&3
 const model=building({s:'strongholds',n:'Stronghold '+id,draw:kit=>citadel(kit,id)},4,['France','Germany','Persia','Vikings'][id],color)
 const animate=model.userData.tick
 const west=model.getObjectByName('westDoor'),east=model.getObjectByName('eastDoor')
 const thrower=model.getObjectByName('windlass')
 const beacon=model.getObjectByName('beacon')
 const bridge=id===2?drawbridgeRig(model):null
 const lamps=model.children.filter(v=>v.name==='lamp')
 const pots=model.children.filter(v=>v.name==='westPot'||v.name==='eastPot')
 model.userData.tick=(time,wind=.55,snow=0,rain=0,u)=>{
  animate(time,wind,snow,rain,u)
  const open=Math.min(1,Math.max(0,u?.open||0))
  if(bridge)bridge(open)
  beacon.rotation.z=-wind*(.19+.108*cos(time*6.41))
  beacon.scale.y=(1-.21*rain)*(1+.12*sin(time*13)+.061*cos(time*18.77))
  west.rotation.y=1.59*open
  east.rotation.y=-west.rotation.y
  const shot=time-(u?.boltAt??-10),pour=time-(u?.oilAt??-10)
  const recoil=shot>=0&&shot<.69?Math.sin(shot*pi/.69)*Math.exp(-shot*5):0
  const pourAngle=pour>=0&&pour<1.46?Math.sin(pour*pi/1.46)**2:0
  thrower.rotation.y=shot>=0&&shot<3.41&&Number.isFinite(u?.boltYaw)?u.boltYaw:.27*sin(time*.482+id)
  thrower.rotation.x=-(u?.action==='attack'?.148:.082)-recoil*.147
  thrower.position.z=4-recoil*.427
  for(let j=0;j<lamps.length;j++){
   pots[j].rotation.x=1.35*pourAngle
   const flame=lamps[j]
   flame.rotation.z=-wind*(.124+.066*cos(time*6+j))
   flame.rotation.x=.114*sin(time*4.344+j)+1.35*pourAngle
   flame.scale.y*=1+.16*sin(time*11+j)+.48*pourAngle
   flame.position.z=5.066+.084*sin(pots[j].rotation.x)
  }
 }
 return model
}
function drawbridgeRig(model){
 const deck=model.getObjectByName('drawbridge')
 const chains=['westChain','eastChain'].map(key=>model.getObjectByName(key))
 // A pair pays out together. Keep the chain buffer local to this castle
 // so a siege at another Whitecross cannot change this one's mechanism.
 const original=chains[0].geometry,links=original.clone()
 const points=links.attributes.position,perLink=points.count/linkCount
 links.computeBoundingSphere()
 for(const chain of chains)chain.geometry=links
 const dispose=model.userData.dispose
 model.userData.dispose=()=>{links.dispose();dispose?.()}
 let last=-1,shown=linkCount
 function move(open){
  if(open===last)return
  last=open
  const f=Math.min(1,open/.68),a=-pi*.5*(1-f*f*(3-2*f))
  deck.rotation.x=a
  const down=pulleyY-pivotY-eyeY*cos(a)+eyeZ*sin(a),out=eyeZ*cos(a)+eyeY*sin(a)
  const length=Math.hypot(down,out),n=Math.min(linkCount,Math.round(length/pitch))
  if(shown!==n){
   // Collapse the wound links into the sheave in the software raster too.
   const offset=perLink*3*Math.min(n,shown)
   if(n<shown)points.array.fill(0,offset)
   else points.array.set(original.attributes.position.array.subarray(offset,perLink*3*n),offset)
   points.needsUpdate=true
   links.setDrawRange(0,perLink*n)
   shown=n
  }
  for(const chain of chains){
   chain.rotation.x=Math.atan2(down,out)
   chain.scale.z=length/(n*pitch)
  }
 }
 move(.68)
 return move
}
function citadel(g,style){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,rand,smoke,WO,RU,PA,BL,ST,team,arch,pennant,hanging,glazing,crest}=g
 const [ashlar,trim,base,brass,cap]=palettes[style]
 const iron='#34333a',dark='#21191b',oak='#895027',cut='#c98f55',ochre='#a7672e'
 // All of the static details, including the gate arch and its inner soffit,
 // are batched with the walls. Only independently moving parts need a mesh.
 const joint=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,trim,ST,.74,1.08)
 function hoistChain(){
  // Interlocked oval links with a bevel catching light on alternating
  // faces. Each link has the same vertex count for the windlass.
  for(let j=0;j<linkCount;j++){
   const tilt=.54+(j%2)*pi/2,cs=cos(tilt),sn=sin(tilt)
   function at(i,r,d){
    const a=pi*.2*i,u=(.042+r)*sin(a)
    return [cs*u-sn*d,sn*u+cs*d,pitch*(j+.5)+(.086+r)*cos(a)]
   }
   for(let i=0;i<10;i++){
    const a=at(i,.013,0),b=at(i+1,.013,0),c=at(i+1,-.013,0),d=at(i,-.013,0)
    for(const dir of sides){
     const u=at(i,0,.015*dir),v=at(i+1,0,.015*dir)
     face(dir<0?'#889099':'#50515b',a,b,v,u,BL,.77,1.05)
     face(iron,u,v,c,d)
    }
   }
  }
 }
 function timberBridge(){
  // The sill runs out to the axle. A stone sleeper takes the weight of
  // the outer end when lowered, clear of the wardens at the gate.
  box(0,-.139,4.528,2.351,.55,.909,base,ST)
  joint(0,.348,4.526,2.353,.079,.883)
  box(0,-.36,6.926,2.348,.529,.29,base,RU)
  joint(0,.167,6.926,2.385,.072,.296)
  beam([-1.326,pivotY,pivotZ],[1.326,pivotY,pivotZ],.145,iron)
  for(const s of sides){
   const x=s*eyeX
   box(s*1.215,.034,pivotZ-.085,.194,.319,.344,iron)
   disc(s*1.223,pivotY,pivotZ+.097,.075,brass,10)
   // A through-wall shaft, a brass cheek plate and a slotted throat
   // conceal the upper run as the chain feeds into the gatehouse.
   box(x,pulleyY-.24,4.818,.262,.438,.335,base,ST)
   box(x,pulleyY-.224,4.987,.126,.284,.026,dark)
   for(const k of sides){
    box(x+k*.101,pulleyY-.16,4.945,.041,.273,.238,iron)
    disc(x+k*.101,pulleyY+.055,5.067,.03,brass,6)
   }
   beam([x-.135,pulleyY,pivotZ],[x+.135,pulleyY,pivotZ],.099,brass)
   animated(s<0?'westChain':'eastChain',x,pulleyY,pivotZ,hoistChain)
  }
  animated('drawbridge',0,pivotY,pivotZ,()=>{
   const step=span/13
   for(let j=0;j<13;j++){
    const z=(j+.5)*step
    box(0,.107,z,2.253,.092,step-.008,[oak,ochre,'#ac6b38','#915526'][j%4],WO)
    box(0,.194,z-step*.448,2.21,.009,.009,cut)
    for(const s of sides)tube(s*.777,.197,z,.021,.015,.017,iron,BL,6)
   }
   for(const s of sides){
    const x=eyeX*s
    box(s*.851,.03,span/2,.132,.093,span,oak,WO)
    box(x,.073,span/2,.136,.143,span,iron)
    for(let i=0;i<7;i++)tube(x,.211,.075+i*.314,.029,.022,.021,brass,BL,7)
    beam([s*.848,.063,.133],[-s*.848,.063,span-.133],.116,ochre,.071,WO)
    // Double eye plates and a transverse pin at the moving chain end.
    for(const k of sides)box(x+k*.061,.21,eyeZ,.032,.109,.131,iron)
    beam([x-.085,eyeY,eyeZ],[x+.085,eyeY,eyeZ],.048,brass)
   }
   for(const z of [.124,span-.124]){
    box(0,.011,z,2.237,.038,.139,iron)
    box(0,.199,z,2.206,.023,.082,iron)
    for(let i=-4;i<=4;i++)tube(i*.238,.218,z,.022,.014,.017,brass,BL,6)
   }
   // The underside faces attackers when raised.
   box(0,.012,span*.5,.663,.061,.803,'#813338',BL)
   box(0,.001,span*.5,.102,.017,.687,trim)
   box(0,.001,span*.558,.56,.017,.097,trim)
  })
 }
 function walkwayKit(){
  // Spare ash spears on the inner lip of the western parapet. The nearest
  // sentry occupies z=0. Leave the tread behind him and tower doors open.
  local(-4.146,4.5,1.76,pi/2,()=>{
   for(const s of sides){
    const x=.502*s
    box(x,0,0,.11,.08,.473,oak,WO)
    box(x,.069,-.064,.081,.876,.083,oak,WO)
    beam([x,.049,.204],[x,.364,-.053],.047,cut,.048,WO)
    box(x,.881,-.063,.093,.092,.097,iron)
   }
   for(const y of [.093,.789]){
    box(0,y,-.021,1.129,.098,.061,ochre,WO)
    for(const s of sides)disc(s*.502,y+.047,.024,.024,brass,7)
   }
   for(let j=-2;j<=2;j++){
    const x=j*.191,h=1.169+.127*cos(j*2.7+style)
    beam([x,.023,.155],[x,h,.011],.037,j%2?oak:cut,.038,WO)
    box(x,.797,.042,.083,.045,.089,iron)
    tube(x,h-.087,.014,.036,.136,.028,iron,BL,8)
    tube(x,h+.013,.014,.039,.029,.037,brass,BL,8)
    const foot=[x,h+.044,.014],tip=[x,h+.352,.014]
    for(let k=0;k<4;k++){
     const at=i=>[x+.061*cos(i*pi/2),h+.134,.014+.036*sin(i*pi/2)]
     face(k%2?'#9cabb2':'#dfedee',foot,at(k),at(k+1),null)
     face(k%2?'#e1e9ed':'#758899',at(k),tip,at(k+1),null)
    }
   }
  })
  // A three-legged, riveted fire basket and stacked billets. The flame
  // uses the workshop's luminous material and shares its animated clock.
  const X=4.041,Z=1.69
  local(X,4.5,Z,0,()=>{
   for(let k=0;k<3;k++)local(0,0,0,k*2*pi/3,()=>{
    box(0,0,.244,.114,.055,.137,iron)
    beam([0,.021,.244],[0,.417,.108],.068,iron)
   })
   tube(0,.32,0,.143,.071,.168,brass,BL,12)
   tube(0,.388,0,.18,.114,.234,iron,BL,12)
   tube(0,.502,0,.224,.117,.26,'#a63614',BL,12)
   for(let i=0;i<12;i++)local(0,0,0,i*pi/6,()=>{
    beam([0,.424,.202],[0,.764,.328],.045,iron,.04)
    disc(0,.729,.349,.017,brass,6)
    if(i%2)beam([0,.61,-.098],[0,.691,.235],.057,'#512622')
   })
   tube(0,.682,0,.318,.053,.333,iron,BL,12)
   tube(0,.734,0,.299,.014,.306,'#ee6326',BL,12)
  })
  animated('beacon',X,5.246,Z,()=>{
   for(let k=0;k<11;k++){
    const a=k*2.4,r=k%2?.181:.119
    tube(r*cos(a),0,r*sin(a),.089,.227+.235*(1+sin(a*1.49))*.5,0,k%2?'#ff7719':'#ffb32a',BL,5)
   }
   tube(0,0,0,.133,.523,0,'#ffec92',BL,7)
   for(let i=0;i<5;i++)tube(.123*sin(i*3),.433+i*.069,.134*cos(i*2),.016,.053,0,'#ffe473',BL,4)
  })
  smoke(X,5.561,Z,.294)
 }
 function loop(x,y,z,h,lit=false){
  const pt=(s,t,d=0)=>[x+s,y+t*h,z+d]
  for(const s of sides){
   face(base,pt(s*.21,0,.066),pt(s*.071,.136,.013),pt(s*.071,.883,.013),pt(s*.21,1,.066),ST,.54,.91)
   box(x+s*.225,y,z+.04,.07,h,.092,trim,ST)
  }
  face(trim,pt(-.21,0,.066),pt(.21,0,.066),pt(.071,.136,.013),pt(-.071,.136,.013),ST)
  face(base,pt(-.21,1,.066),pt(.21,1,.066),pt(.071,.883,.013),pt(-.071,.883,.013),ST,.57)
  face(dark,pt(-.073,.126,.014),pt(.073,.126,.014),pt(.073,.89,.014),pt(-.073,.89,.014))
  if(lit)glazing(x,y+.13*h,z+.015,.132,h*.73,true)
  joint(x,y-.05,z+.031,.6,.069,.17)
  joint(x,y+h-.024,z+.033,.58,.094,.145)
 }
 function merlon(x,y,z,w){
  const h=style===3?.73:.56
  box(x,y,z,w,h,.304,ashlar,ST,.76,.98)
  if(style===1||style===2){
   for(const s of sides)joint(x+s*w*.338,y+h,z,w*.324,.092,.32)
   box(x,y+h-.035,z,w+.035,.046,.342,cap)
  }else joint(x,y+h,z,w+.053,.1,.326)
  if(style===3){
   const a=[x-w*.5,y+h+.1,z+.133],b=[x+w*.5,y+h+.1,z+.133]
   const top=[x,y+h+.31,z]
   face(brass,a,b,top,null)
   face(base,b,a.map((v,i)=>i===2?v-.266:v),top,null)
  }
 }
 function tower(X,Z){
  const rear=Z<0,H=rear?7:6,C=cos(pi/8)
  const course=(y,h,a,b,c,map=ST)=>tube(0,y,0,a/C,h,b/C,c,map,8,pi/8)
  local(X,0,Z,0,()=>{
   course(-.55,.91,1.4,1.4,base,RU)
   course(.35,.8,1.385,1.145,base)
   course(1.13,.14,1.22,1.17,trim)
   const top=H-.62,N=rear?3:2,R=1.12
   for(let j=0;j<N;j++){
    const y=1.26+(top-1.26)*j/N,h=(top-1.26)/N
    course(y,h,R,R,ashlar)
    course(y+h-.14,.09,1.154,1.154,trim)
    course(y+h-.05,.05,1.141,1.124,base)
   }
   course(top,.217,1.135,1.286,base)
   course(H-.405,.239,1.339,1.339,ashlar)
   course(H-.176,.129,1.38,1.38,trim)
   course(H-.052,.052,1.345,1.345,cap,PA)
   // Each octagonal face receives a different embrasure, doorway or crest.
   for(let j=0;j<8;j++)local(0,0,0,j*pi/4,()=>{
    const doorway=(X<0?j===2:j===6)||(rear?j===0:j===4)
    if(doorway){
     arch(0,4.502,R,.712,rear?1.527:.999,trim,oak,true)
    }else{
     loop(0,H-1.984,R,.864,j===7||j===3)
     if(j%2)loop(0,1.94,R,1.04,rand()<.26)
     else if(!j||j===4)hanging(0,3.682,R+.041,.735,1.798)
     else loop(0,2.01,R,.91)
    }
    for(const s of sides){
     box(s*.32,H-.848,1.189,.163,.456,.208,base,ST)
     joint(s*.32,H-.693,1.252,.218,.221,.199)
    }
    box(0,H,1.191,.991,.333,.341,ashlar,ST)
    merlon(0,H+.315,1.199,.566)
    if(j%2===0)box(0,H-.369,1.348,.42,.127,.039,team)
   })
   if(rear)pennant(0,H+.655,-.864,1.505)
  })
 }
  // Ironwatch has square gate towers and a roofed rear donjon. Its outer
 // corners, flags and shooting platforms share the same stations in metres.
 function gateTower(X){
  local(X,0,4,0,()=>{
   box(0,-.55,0,2.8,1.118,2.8,base,RU)
   box(0,.558,0,2.613,.628,2.613,ashlar,ST)
   joint(0,1.168,0,2.683,.165,2.683)
   box(0,1.301,0,2.328,2.067,2.328,ashlar,ST)
   box(0,3.349,0,2.328,2.108,2.328,ashlar,ST)
   joint(0,3.375,0,2.397,.107,2.397)
   box(0,5.457,0,2.571,.343,2.571,base,ST)
   joint(0,5.755,0,2.8,.169,2.8)
   box(0,5.924,0,2.742,.076,2.742,cap,PA)
   for(let j=0;j<4;j++)local(0,0,0,j*pi/2,()=>{
    const inner=j===2||j===(X<0?1:3)
    if(inner)arch(0,4.504,1.167,.66,1.018,trim,oak,true)
    else{
     for(let i=0;i<9;i++){
      const y=1.36+i*.442
      box(1.057,y,1.111,.326,.403,.206,trim,ST)
      box(1.111,y,1.032,.201,.41,.327,trim,ST)
     }
     for(const s of sides){
      loop(s*.634,1.953,1.167,.89,s*X<0)
      loop(s*.525,4.325,1.167,.763)
     }
     hanging(0,3.658,1.192,.715,1.568)
    }
    for(let i=-2;i<=2;i++){
     const x=.486*i
     box(x,5.184,1.228,.18,.393,.193,base,ST)
     joint(x,5.407,1.284,.234,.295,.185)
    }
    box(0,6,1.177,2.703,.352,.324,ashlar,ST)
    for(let i=0;i<3;i++)merlon(-1.136+i*.757,6.331,1.177,.481)
   })
  })
 }
 function ironwatch(){
  const Z=-3.62,tile='#c8512c'
  local(0,0,Z,0,()=>{
   box(0,-.54,0,3.6,3.188,2.634,base,RU)
   box(0,2.646,0,3.57,2.49,2.592,ashlar,ST)
   box(0,5.102,0,3.57,2.253,2.592,ashlar,ST)
   joint(0,6.132,0,3.719,.136,2.715)
   box(0,7.355,0,3.897,1.583,2.93,ashlar,ST)
   joint(0,7.328,0,4.04,.201,3.024)
   joint(0,8.813,0,4.06,.146,3.044)
   box(0,8.959,0,4.073,.179,3.032,oak,WO)
   for(let i=0;i<4;i++)local(0,0,0,i*pi/2,()=>{
    const side=i%2,r=side?1.785:1.296,R=side?1.949:1.468
    const n=side?3:4
    for(let j=-n;j<=n;j++){
     const x=j*.422
     box(x,7.026,r+.09,.148,.326,.194,base,ST)
     joint(x,7.148,r+.169,.195,.242,.212)
     box(x,8.958,R+.04,.121,.156,.246,cut,WO)
    }
    for(let j=1-n;j<n;j++){
     const x=j*.501
     arch(x,7.704,R,.307,.881,trim,'#322837')
     joint(x,7.601,R+.1,.422,.091,.221)
    }
    for(const s of sides)loop(s*(n-1)*.434,6.409,r,.446)
    if(i>0)for(let y of [5.218,3.172])for(const s of sides)loop(s*.768,y,r,.712)
   })
   // Corbelled oriel windows with a tiled eyebrow and timber sills.
   for(const s of sides){
    const x=s*1.41
    box(x,6.809,1.47,.485,1.091,.452,ashlar,ST)
    arch(x,7.038,1.707,.31,.641,trim,'#322837')
    joint(x,6.79,1.503,.547,.153,.56)
    beam([x,6.321,1.32],[x,6.827,1.718],.168,base,.17,ST)
    g.hip(x,7.982,1.507,.593,.57,.417,tile,.23,oak,.037)
   }
   g.hip(0,9.186,0,4.123,3.112,2.298,tile,.413,oak,.154)
   for(const s of sides){
    tube(s*.944,11.43,0,.068,.418,.041,iron,BL,8)
    tube(s*.944,11.78,0,.098,.178,0,brass,BL,8)
   }
   // The lower red roof shelters the timber gallery along the courtyard.
   arch(0,.063,1.317,1.096,2.088,trim,oak,true)
   arch(0,4.514,1.297,.889,1.535,trim,oak,true)
   for(const s of sides){
    loop(s*1.242,1.342,1.324,.983,true)
    loop(s*1.014,4.859,1.308,.923,true)
   }
   for(let j=0;j<7;j++)box(0,4.381,1.382+j*.15,3.986,.118,.145,j%2?oak:cut,WO)
   for(let j=-2;j<=2;j++){
    const x=j*.874
    box(x,4.444,2.266,.106,1.799,.109,oak,WO)
    beam([x,3.414,1.337],[x,4.312,2.29],.131,oak,.131,WO)
    box(x,4.225,1.849,.168,.172,1.216,oak,WO)
    box(x,4.184,2.421,.194,.237,.081,iron)
    disc(x,4.288,2.468,.048,brass,6)
    for(const s of sides)beam([x,5.594,2.284],[x+s*.277,6.079,2.284],.079,cut)
   }
   box(0,5.183,2.272,3.923,.106,.114,cut,WO)
   box(0,4.589,2.272,3.922,.094,.084,oak,WO)
   for(let j=-10;j<=10;j++)box(j*.176,4.629,2.271,.045,.564,.052,oak)
   box(0,6.02,2.287,4.195,.172,.181,oak,WO)
   const roof=(x,y)=>[x,6.18+y*.557,2.616-y*1.277]
   face(tile,roof(-2.082,0),roof(2.082,0),roof(2.082,1),roof(-2.082,1),g.TI,.88,1.2)
   for(let j=-11;j<=11;j++)beam(roof(.188*j,0),roof(.188*j,1),.048,'#ed8047',.041)
   for(let j=0;j<6;j++)beam(roof(-2.1,j/6),roof(2.1,j/6),.036,'#9b422b',.041)
   for(const s of sides)hanging(s*1.228,5.174,2.362,.582,1.007)
  })
 }
 function chevrons(x,y,z,w,h){
  const red='#bd1729',white='#ffefcf'
  box(x,y,z,1.32*w,.061,.084,oak,WO)
  for(const s of sides){
   const p=(u,v)=>[x+.5*s*w*u,y-h*(v+.15*(1-u)),z+.042*(1-u)]
   const cloth=(a,b,c)=>face(c,p(0,a),p(1,a),p(1,b),p(0,b),BL,.88,1.19)
   face(red,[x,y,z+.042],p(1,0),p(0,0),null)
   cloth(0,.248,red);cloth(.248,.377,white);cloth(.377,.534,red)
   cloth(.534,.663,white);cloth(.663,1,red)
   disc(x+s*.561*w,y+.03,z+.053,.063,brass,7)
  }
 }
 function roundTower(X,Z){
  const H=Z<0?7:6
  local(X,0,Z,0,()=>{
   const belt=(y,h,r,R,c,t=ST)=>tube(0,y,0,r,h,R,c,t,32,pi/32)
   belt(-.56,.958,1.4,1.4,base,RU)
   belt(.398,.737,1.39,1.148,base)
   belt(1.134,.099,1.227,1.206,trim)
   belt(1.232,1.872,1.155,1.155,ashlar)
   belt(3.1,H-3.937,1.155,1.155,ashlar)
   for(const y of [1.32,3.073,H-1.144]){
    belt(y,.09,1.18,1.18,trim)
    belt(y+.09,.052,1.194,1.174,base)
   }
   belt(H-.841,.49,1.149,1.302,base)
   belt(H-.386,.089,1.356,1.391,trim)
   belt(H-.298,.205,1.363,1.363,ashlar)
   belt(H-.094,.094,1.389,1.389,trim,PA)
   // Open up the walkway inside the crenellated parapet.
   for(let j=0;j<16;j++)local(0,0,0,j*pi/8,()=>{
    box(0,H-.782,1.213,.162,.462,.119,base,ST)
    joint(0,H-.611,1.264,.226,.196,.134)
    joint(0,H-.481,1.294,.282,.142,.144)
    if(j%2===0){
     const inner=(j===(X<0?4:12)||j===(Z<0?0:8))
     if(inner)arch(0,4.489,1.154,.653,Z>0?1.113:1.482,trim,oak,true)
     else{
      for(const y of [2.116,H-1.97]){
       box(0,y-.417,1.166,.098,.892,.038,dark)
       box(0,y+.024,1.153,.546,.102,.069,dark)
       for(const s of sides){
        box(s*.08,y-.399,1.166,.041,.86,.036,trim,ST)
        box(0,y+.073+s*.064,1.156,.583,.032,.066,base,ST)
       }
       joint(0,y-.46,1.161,.311,.074,.098)
       joint(0,y+.464,1.161,.31,.069,.089)
      }
     }
    }
   })
   for(let j=0;j<12;j++)local(0,0,0,j*pi/6,()=>{
    box(0,H,1.203,.659,.342,.304,ashlar,ST)
    box(0,H+.339,1.206,.379,.593,.307,ashlar,ST)
    joint(0,H+.926,1.204,.41,.068,.321)
   })
   if(Z<0)pennant(0,H+.655,-.864,1.505)
   else chevrons(0,4.552,1.204,1.044,2.411)
  })
 }
 function slateHall(){
  const z=-3.403,Y=6.074,W=2.155,D=1.309
  box(0,4.49,z,3.871,1.585,2.044,ashlar,ST)
  for(const s of sides){
   const Z=z+s*D
   face(trim,[-W,Y,Z],[W,Y,Z],[0,Y+1.236,Z],null,ST)
   face('#52657b',[s*W,Y,z-D],[s*W,Y,z+D],[0,Y+1.236,z+D],[0,Y+1.236,z-D],g.SL,.8,1.15)
   box(s*W,Y-.061,z,.126,.159,2*D,oak,WO)
   for(const k of sides)beam([s*W,Y,z+k*D],[0,Y+1.236,z+k*D],.128,oak,.127,WO)
   for(let j=0;j<8;j++){
    const x=s*W*(1-j/8)
    box(x,Y+.1545*j,z,.037,.063,2*D,'#435268')
   }
   for(let j=-1;j<2;j++)arch(s*(1.121+j*.384),4.948,z+1.027,.223,.702,trim,'#322837')
  }
  box(0,Y+1.214,z,.16,.173,2*D+.173,base,ST)
  arch(0,4.494,z+1.027,.654,1.296,trim,oak,true)
  disc(0,Y+.445,z+D+.014,.252,iron,14)
  disc(0,Y+.445,z+D+.025,.192,team,14)
  crest(0,Y+.445,z+D+.046,.374,.39)
 }
 function lancets(y,z){
  for(const j of [-1,0,1]){
   const X=.424*j
   arch(X,y,z,.292,.782,trim,'#322837')
   for(let r=0;r<4;r++){
    const k=y+.067+r*.131
    beam([X-.126,k,z+.079],[X+.126,k+.127,z+.079],.014,iron)
    beam([X+.126,k,z+.079],[X-.126,k+.127,z+.079],.014,iron)
   }
  }
  joint(0,y-.111,z+.032,1.593,.124,.236)
  joint(0,y+.806,z+.032,1.568,.146,.213)
 }
 function spireTower(X,Z){
  const rear=Z<0,H=rear?7:6
  local(X,0,Z,0,()=>{
   box(0,-.565,0,2.797,1.107,2.797,base,RU)
   joint(0,.542,0,2.688,.168,2.688)
   for(let j=0;j<3;j++)box(0,.701+j*(H-1.106)/3,0,2.266,(H-1.106)/3,2.266,ashlar,ST)
   joint(0,H-.412,0,2.697,.147,2.697)
   box(0,H-.266,0,2.738,.182,2.738,base,ST)
   joint(0,H-.084,0,2.772,.084,2.772)
   for(let j=0;j<4;j++)local(0,0,0,j*pi/2,()=>{
    const inner=j===(rear?0:2)||j===(X<0?1:3)
    const n=rear?15:12,step=(H-.967)/n
    box(1.072,.66,1.072,.359,H-1.042,.359,base,ST)
    for(let i=0;i<n;i++){
     const a=i%2?.365:.274,b=i%2?.274:.365
     joint(1.32-a*.5,.702+i*step,1.32-b*.5,a,step-.018,b)
    }
    if(inner)arch(0,4.496,1.138,.766,rear?1.623:1.073,trim,oak,true)
    else{
     for(let y of [1.67,H-1.998])lancets(y,1.145)
     for(const s of sides){
      box(.851*s,.682,1.141,.186,H-1.126,.21,base,ST)
      for(let y of [.802,2.821,H-1.051])joint(.851*s,y,1.159,.294,.237,.305)
     }
     joint(0,3.122,1.163,2.058,.132,.215)
     if(rear)hanging(0,4.412,1.187,.897,.936)
    }
    box(0,H,1.197,2.698,.354,.303,base,ST)
    for(let k=0;k<3;k++){
     const x=-1.118+k*.755
     box(x,H+.315,1.199,.483,.642,.312,ashlar,ST)
     joint(x,H+.957,1.2,.531,.114,.344)
    }
   })
   if(rear)pennant(0,H+.916,-.864,1.505)
  })
 }
 function timberDeck(){
  const z=-2.244
  for(const s of sides){
   box(s*1.73,.029,z+.891,.244,4.342,.244,ashlar,ST)
   box(s*1.73,.023,z+.891,.446,.423,.446,base,RU)
   for(const k of sides)beam([s*1.727,3.231,z+.894],[s*1.727+.607*k,4.25,z+.894],.127,oak,.139,WO)
  }
  for(const x of [-1.732,0,1.732])box(x,4.13,z,.172,.291,2.759,oak,WO)
  box(0,4.234,z+1.074,4.649,.204,.21,cut,WO)
  for(let j=0;j<12;j++)box(0,4.418,z-1.07+j*.202,4.698,.082,.193,j%3?oak:cut,WO)
  for(let j=-6;j<=6;j++)box(j*.362,4.491,z+1.06,.079,.762,.093,oak,WO)
  box(0,5.252,z+1.06,4.617,.097,.113,cut,WO)
  hanging(0,5.243,z+1.151,1.01,1.423)
  for(const s of sides)lancetsAt(s)
  function lancetsAt(s){local(s*1.392,0,-3.308,0,()=>lancets(2.121,0))}
 }
 function curtain(front){
  function segment(x,w){
   box(x,-.57,0,w,.966,1.799,base,RU)
   box(x,.386,0,w,.541,1.624,base,ST)
   joint(x,.91,0,w,.145,1.626)
   box(x,1.052,0,w,1.656,1.359,ashlar,ST)
   box(x,2.707,0,w,1.409,1.359,ashlar,ST)
   box(x,2.639,0,w,.088,1.411,trim,ST)
  }
  if(front)for(const s of sides)segment(2.07*s,1.74)
  else{
   segment(0,5.88)
   for(let j=-2;j<=2;j++)loop(j*1.091,2.945,.684,.758,j%2===0)
   for(const s of sides){
    const x=s*1.49
    box(x,.2,.77,.41,3.723,.32,base,RU)
    joint(x,1.112,.753,.547,.198,.451)
    joint(x,2.537,.753,.53,.149,.434)
    box(x,.007,.841,.663,.613,.525,base,ST)
    loop(2.127*s,1.485,.684,.787)
   }
   hanging(0,3.117,.761,.868,1.439)
  }
  box(0,4.063,0,5.883,.277,1.623,base,ST)
  joint(0,4.334,0,5.877,.098,1.719)
  box(0,4.432,0,5.88,.068,1.624,cap,PA)
  for(let n=-5;n<=5;n++){
   const x=n*.512
   box(x,3.783,.776,.192,.301,.214,base,ST)
   joint(x,3.969,.819,.222,.193,.273)
  }
  for(const s of sides){
   box(s*1.439,4.5,.635,2.897,.335,.325,ashlar,ST)
   for(let n=0;n<3;n++)merlon(s*(.513+n*.895),4.821,.637,.48)
  }
  if(!front)merlon(0,4.821,.637,.362)
 }
 for(let q=0;q<4;q++)local(4*sin(q*pi/2),0,4*cos(q*pi/2),q*pi/2,()=>curtain(!q))
 for(const x of sides)for(const z of sides){
  if(style===1&&z===1)gateTower(x*4)
  else if(style===2)roundTower(x*4,z*4)
  else if(style===3)spireTower(x*4,z*4)
  else tower(x*4,z*4)
 }
 if(style===1)ironwatch()
 if(style===2)slateHall()
 if(style===3)timberDeck()
 walkwayKit()

 // Coat the paving with a radial inlaid sunburst surrounded by staggered flags.
 box(0,-.466,0,7.194,.468,7.194,base,PA)
 for(let row=-4;row<=4;row++)for(let col=-3;col<=3;col++){
  const x=.922*col+(row%2)*.274,z=.761*row
  box(x,.002,z,.905,.054+rand()*.009,.741,rand()>.42?trim:ashlar,PA,.74,.91)
 }
 for(const [r,y,c] of [[1.651,.063,base],[1.554,.073,trim],[1.47,.083,cap],[1.389,.093,ashlar],[.569,.108,brass],[.469,.118,team]])
  tube(0,y,0,r,.011,r,c,BL,32)
 for(let j=0;j<16;j++){
  const at=(k,r)=>[r*sin((j+k)*pi/8),.112,r*cos((j+k)*pi/8)]
  face(j%2?cap:team,at(-.52,.535),at(0,j%2?.998:1.352),at(.52,.535),null)
  face(brass,at(0,.543),at(0,j%2?.998:1.352),at(.28,.54),null)
 }
 for(const s of sides){
  const X=2.697*s
  for(let k=0;k<18;k++){
   const y=.25*(k+1),z=2.538-k*.307
   if(style===1){
    box(X,y-.096,z,1.094,.096,.313,k%2?oak:cut,WO)
    if(k%3===0)for(const a of sides)box(X+a*.432,.03,z,.128,y-.057,.126,oak,WO)
    if(k<12){
     const x=X+s*.605
     tube(x,4.491,z,.093,.554,.098,oak,WO,6)
     tube(x,5.042,z,.098,.238,0,cut,WO,6)
    }
   }else{
    box(X,.018,z,1.013,y-.061,.308,base,ST)
    joint(X,y-.043,z+.012,1.081,.043,.346)
   }
  }
  if(style===1)for(const a of sides)beam([X+a*.43,.104,2.562],[X+a*.43,4.338,-2.729],.141,oak,.153,WO)
  for(let k of [0,4,8,12,17])box(X-s*.496,.25*(k+1),2.538-k*.307,.084,.646,.085,oak,WO)
  beam([X-s*.496,.892,2.591],[X-s*.496,5.176,-2.748],.091,cut,.095,WO)
  box(X,4.305,-3.142,1.136,.195,.676,trim,ST)
  if(style<3&&style!==1)for(const y of [1.01,2.72])arch(s*1.637,y,-3.301,.662,1.144,trim,dark,false,false)
  barrel(1.397*s,style===1?-1.877:-2.888,.859)
  crate(1.784*s,style===1?-1.584:-2.524,.46)
 }
 // A true arch with a dark soffit, individually cut voussoirs and a
 // keystone proud of the ring. Both oak leaves swing into the courtyard.
 const gothic=style===2,square=style===3,Y=square?3.093:gothic?1.948:2.074,R=1.2
 const archRise=x=>Math.sqrt(Math.max(0,R*R-(R-x)**2+(gothic?.936*x:0)))
 const crestHeight=gothic?3.817:3.62
 if(square){
  box(0,Y,4,2.4,1.031,1.362,ashlar,ST)
  joint(0,Y-.058,4.76,3.046,.278,.372)
  joint(0,Y+.225,4.766,3.211,.107,.416)
  const shield=(w,z,c)=>{
   const p=(u,v)=>[u*w,3.692+v*w,z]
   face(c,p(-1,.892),p(1,.892),p(.837,-.428),p(-.837,-.428))
   face(c,p(-.837,-.428),p(.837,-.428),p(0,-1.288),null)
  }
  shield(.31,4.905,brass);shield(.245,4.92,team)
  crest(0,3.686,4.951,.401,.464)
 }else{
 for(let j=0;j<18;j++){
  const a=j*pi/18,b=(j+1)*pi/18
  const p=(t,r,z)=>[cos(t)*r,Y+r/R*archRise(R-R*Math.abs(cos(t))),z]
  const u=p(a,R,4.683),v=p(b,R,4.683)
  for(const z of [4.681,3.319]){
   face(ashlar,p(a,R,z),p(b,R,z),[v[0],4.067,z],[u[0],4.067,z],ST,.81,.94)
   const d=z>4?.249:-.105
   face(trim,p(a+.005,R,z+d),p(a+.005,R+.272,z+d),p(b-.005,R+.272,z+d),p(b-.005,R,z+d),ST,.68+rand()*.36)
   face(base,p(a,R+.272,z+d),p(b,R+.272,z+d),p(b,R+.272,z),p(a,R+.272,z),ST)
  }
  face(base,p(a,R,3.211),p(b,R,3.211),p(b,R,4.938),p(a,R,4.938),ST,.56,.81)
 }
  const apex=Y+archRise(R)
  box(0,apex,4,2.4,4.12-apex,1.34,ashlar,ST)
  joint(0,apex-.012,4.91,.413,.427,.146)
  disc(0,crestHeight,5.003,.335,iron,12)
  disc(0,crestHeight,5.015,.299,brass,12)
  disc(0,crestHeight,5.022,.244,team,12)
  crest(0,crestHeight,5.057,.469,.476)
 }
 const threshold=square?.613:gothic?.427:.028
 if(threshold>.1){
  const n=square?5:4
  if(gothic)timberBridge()
  else for(let k=0;k<n;k++){
   const h=threshold*(1-k/n)
   box(0,-.139,4.324+k*.225,2.318,.134+h,.241,ashlar,ST)
   joint(0,h-.039,4.351+k*.225,2.353,.04,.254)
  }
  box(0,-.134,3.837,2.312,.133+threshold,.778,base,PA)
  for(let k=0;k<4;k++)box(0,0,3.32-k*.201,2.31,threshold*(1-k*.25),.219,ashlar,ST)
 }
 for(const s of sides){
  for(let i=0;i<6;i++)joint(s*1.352,i*Y/6,4.721,.321,Y/6-.014,.444)
  joint(1.357*s,Y-.12,4.72,.492,.201,.507)
  box(s*1.167,.04,3.421,.106,2.241,.226,iron)
  animated(s<0?'westDoor':'eastDoor',s*1.189,threshold,3.421,()=>{
   for(let j=0;j<7;j++){
    const x=(j+.5)*.167,h=Y+(square?0:archRise(x))-threshold-.01
    box(-s*x,0,0,.165,h,.151,j%2?oak:ochre,WO)
    box(-s*(x-.077),0,.077,.014,h,.016,cut)
   }
   for(const y of [.331,1.701,2.136]){
    box(-s*.582,y,.09,1.128,.128,.073,iron)
    for(const a of [.15,.51,.981])disc(-s*a,y+.062,.134,.034,brass,6)
    box(0,y-.059,0,.142,.263,.251,iron)
   }
   box(-s*.952,.936,.078,.219,.307,.083,iron)
   disc(-s*.952,1.136,.135,.071,brass,9)
   disc(-s*.952,1.046,.152,.093,brass,10)
   disc(-s*.952,1.046,.155,.069,dark,10)
  })
  // Tipping bronze oil pots turn on two wrought pins above the entrance.
  const X=1.99*s
  for(const j of sides){
   const x=X+j*.302
   beam([x,1.519,4.668],[x,2.081,5.112],.074,iron)
   box(x,2.063,4.907,.089,.092,.606,iron)
   box(x,2.154,5.062,.083,.162,.083,iron)
   disc(x,2.278,5.111,.055,brass,8)
  }
  animated(s<0?'westPot':'eastPot',X,2.243,5.066,()=>{
   tube(0,-.183,0,.157,.228,.296,iron,BL,12)
   tube(0,-.069,0,.241,.043,.267,brass,BL,12)
   tube(0,.042,0,.308,.038,.303,brass,BL,12)
   tube(0,.076,0,.266,.009,.265,'#df4a12',BL,12)
  })
  animated('lamp',X,2.324,5.066,()=>{
   for(let j=0;j<6;j++){
    const a=pi*j/3
    tube(.135*sin(a),0,.135*cos(a),.105,.143+rand()*.253,0,j%2?'#ff7719':'#ffc532',BL,5)
   }
   tube(0,.012,0,.145,.468,0,'#ffec9e',BL,6)
  })
  smoke(X,2.711,5.066,.354)
  if(style===2)loop(X,3.01,4.688,.76,true)
  else hanging(X,4.051,4.709,.719,1.253)
 }
 // Turntable with two torsion skeins, iron bracing and a fletched bolt.
 tube(0,4.5,4,.637,.179,.584,base,ST,12)
 tube(0,4.679,4,.547,.103,.524,iron,BL,12)
 tube(0,4.782,4,.418,.308,.31,oak,WO,10)
 animated('windlass',0,5.09,4,()=>{
  box(0,0,0,.327,.25,1.788,oak,WO)
  for(const y of [.035,.49]){
   box(0,y,.411,1.815,.088,.255,oak,WO)
   for(const s of sides)box(s*.739,y-.021,.411,.233,.132,.289,iron)
  }
  for(const s of sides){
   box(s*.117,.241,0,.052,.082,1.792,cut,WO)
   beam([s*.714,.067,.411],[s*.17,.062,-.687],.091,oak,.102,WO)
   tube(s*.726,.139,.41,.098,.347,.098,brass,BL,8)
   tube(s*.726,.599,.41,.068,.084,.067,iron,BL,8)
   beam([s*.726,.321,.411],[s*.978,.342,-.14],.09,cut,.106,WO)
   beam([s*.978,.342,-.14],[0,.318,-.732],.017,brass)
  }
  box(0,.306,.086,.057,.058,1.64,cut)
  for(let j=0;j<4;j++)local(0,.335,0,0,()=>{
   const p=(k)=>[.097*sin(k*pi/2),.097*cos(k*pi/2),.881]
   face('#c3cdd5',p(j),p(j+1),[0,0,1.208],null,BL,.69,1.16)
   face(trim,[0,0,-.684],[0,0,-.328],[.111*sin(j*pi/2),.111*cos(j*pi/2),-.637],null)
  })
 })
}
