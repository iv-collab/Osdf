// The open end of the drill lane faces +Z, the same side as the rally point.
// All dimensions are local to the barracks plot. The building renderer fits
// the outermost eave or paving stone to the standard military footprint.
export function westBarracks(nation,era,kit){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,arch,pennant,hanging,
  oval,crest,glazing,chimney,clockFace,team,ST,BR,PA,WO,PL,SL,TI,BL,RU}=kit
 const {PI,sin,cos}=Math,sides=[-1,1]
 const english=nation==='England',alpine=nation==='Germany / Austria',french=!english&&!alpine
 const raised=era>=4
 const limestone='#fff0cd',chalk='#fff6df',ashlar='#d6c6ab',foot='#9c8872'
 const wall=english?'#c86b4a':alpine?'#f0bd73':'#f6eddc',stone=english?BR:alpine?PL:ST
 const oak='#a25d30',honey='#cb8746',wood=english?'#4b3027':'#6b3924',iron='#363239',black='#241c20'
 const gold='#ffd06a',copper='#d98c4c',green='#429989',trim=english?wood:alpine?'#37756b':'#287675'
 const roof=english?'#566c82':alpine?'#c44927':'#9c3932'
 const ridge=english?'#81929b':alpine?'#eb7946':'#ce6844',eaves=english?'#77899b':alpine?'#b84829':'#de913b'
 const J=PI/2,beamWood=(a,b,w,c=wood)=>beam(a,b,w,c,w,WO)

 // Worn stone margins around a lane wide enough to leave the training
 // post and the weapons bench on the shoulders of the road.
 function yard(){
  const corners=[[-3.9,2.52],[-3.9,-2.61],[-3.2,-3.39],[3.14,-3.39],
   [3.9,-2.61],[3.9,2.43],[3.12,3.54],[-3.01,3.54]]
  for(let i=0;i<8;i++){
   const [x,z]=corners[i],[X,Z]=corners[(i+1)%8]
   const a=[x,.044,z],b=[X,.044,Z]
   face(foot,[x,-.67,z],[X,-.67,Z],b,a,RU,.54,.91)
   face('#c89f69',a,b,[0,.044,0],null,PL,.73,1.08)
   beam(a,b,.094,foot,.074,ST)
  }
  for(const s of sides){
   box(s*.851,.048,1.36,.098,.029,4.35,ashlar,ST)
   box(s*.692,.048,1.36,.171,.025,4.35,foot,PA)
  }
  for(let i=0;i<3;i++)box(0,.039,-.093+i*1.45,1.22,.029,1.45,i===1?'#e1c49b':'#d8bd95',PA)
  box(1.088,.05,-.36,5.1,.042,.75,foot,PA)
  box(-1.073,.049,.696,.43,.031,1.54,ashlar,PA)
 }
 function sash(x,y,z,w,h,lit=false){
  box(x,y,z,w+.063,h,.071,black)
  glazing(x,y,z+.04,w,h,lit)
  for(const s of sides)box(x+s*(w*.5+.024),y,z+.051,.075,h,.093,english?wood:limestone)
  box(x,y-.093,z+.035,w+.247,.096,.236,ashlar,ST)
  box(x,y+h,z+.029,w+.235,.089,.148,english?wood:limestone,ST)
  box(x,y,z+.066,.042,h,.06,trim)
  box(x,y+h*.63,z+.066,w,.042,.06,trim)
  if(alpine)for(const s of sides){
   box(x+s*w*.87,y,z+.02,w*.426,h,.071,trim,WO)
   for(const v of [.2,.76])box(x+s*w*.87,y+h*v,z+.068,w*.412,.043,.039,green)
  }
 }
 // Pitch, eave thickness and bargeboards stay visible at steep RTS angles.
 function dormer(x,y,z,w,h,d){
  local(x,y,z,0,()=>{
   const r=w/2,k=h*.567
   box(0,0,-.5*d,w,k,d,wall,stone)
   face(limestone,[-r,k,.006],[r,k,.006],[0,h,.006],null,ST)
   box(0,-.047,.015,w+.134,.078,.147,trim,WO)
   const W=.616*w
   box(0,.057,.013,W,k-.088,.049,black)
   for(let j=0;j<3;j++)box(0,.074+j*(k-.097)/3,.052,W,.036,.038,trim)
   for(const s of sides){
    const a=[s*(r+.069),k-.041,.102],b=[0,h+.033,.102]
    face(roof,a,[a[0],a[1],-d], [0,b[1],-d],b,SL)
    beamWood(a,b,.072,english?wood:copper)
    box(s*(r-.019),0,.017,.066,k,.104,trim,WO)
   }
  })
 }
 function hip(w,d,y,h,r,paint,metal){
  const A=(i,j)=>[i*w,y,j*d],B=i=>[i*r,y+h,0]
  box(0,y-.123,0,w*2,.124,d*2,wood,WO)
  for(const s of sides){
   const a=A(-s,s),b=A(s,s),c=B(s),v=B(-s)
   face(paint,a,b,c,r?v:null,metal?SL:TI,.79,1.19)
   face(paint,b,A(s,-s),c,null,metal?SL:TI,.75,1.12)
   for(const e of [a,b])beam(e,B(Math.sign(e[0])),.08,metal?copper:ridge)
   box(0,y-.08,s*d,2*w+.018,.079,.047,copper)
   box(s*w,y-.08,0,.048,.079,2*d,copper)
  }
  if(r)box(0,y+h-.032,0,r*2+.113,.105,.122,ridge)
 }

 // Each stall has an actual opening. The upper wedges continue around
 // the soffit, with a second skin on the inside of the hayloft.
 function bay(x,i){
  local(x,0,-.66,0,()=>{
   const r=.639,Y=1.253,R=.77,h=2.257,N=11
   const v=(a,d,z)=>[d*cos(a),Y+d*sin(a),z]
   for(let j=0;j<N;j++){
    const a=PI*j/N,b=PI*(j+1)/N,k=R+(j===5?.092:0)
    for(const z of [-.241,0]){
     face(wall,v(a,r,z),v(b,r,z),[r*cos(b),h,z],[r*cos(a),h,z],stone,.66,.97)
    }
    face(foot,v(a,r,0),v(a,r,-.241),v(b,r,-.241),v(b,r,0),ST,.68)
    const depth=j===5?.119:.058
    const A=v(a+.008,r,depth),B=v(a+.008,k,depth),C=v(b-.008,k,depth),D=v(b-.008,r,depth)
    face(j===5?chalk:j%2?limestone:ashlar,A,B,C,D,ST,.84,1.11)
    face(ashlar,A,D,v(b,r,-.01),v(a,r,-.01),ST,.83)
    face(ashlar,B,C,v(b,k,-.01),v(a,k,-.01),ST)
   }
   for(const s of sides){
    box(s*.739,.068,-.12,.2,h-.068,.24,wall,stone)
    box(s*.743,.071,-.059,.173,Y-.079,.243,ashlar,ST)
    box(s*.739,1.171,-.057,.208,.123,.325,limestone,ST)
    box(s*.721,.085,-.073,.204,.245,.35,foot,RU)
   }
   // The centre bay has been swung open against the dividing wall.
   const open=i===0,w=1.202
   local(open?-.612:0,.085,open?-.136:-.084,open?1.42:0,()=>{
    const X=open?w*.5:0
    box(X,0,0,w,.735,.105,oak,WO)
    for(let j=0;j<7;j++)box(X+(j-3)*w/7,.038,.057,.157,.665,.038,j%2?honey:oak,WO)
    for(const y of [.026,.642])box(X,y,.092,w,.079,.065,wood,WO)
    beamWood([X-.531,.112,.103],[X+.517,.637,.103],.072)
    box(X,.719,0,w+.022,.087,.235,trim,WO)
    for(const y of [.164,.524]){
     box(X-.462,y,.109,.266,.045,.042,iron)
     disc(X-.411,y+.022,.135,.022,gold,6)
    }
    box(X+.536,.512,.123,.096,.214,.031,iron)
    disc(X+.536,.608,.149,.032,gold,8)
   })
   for(const s of sides)beamWood([s*.714,1.91,.013],[s*.714,2.192,.357],.091)
   if(!open){
    box(0,.918,-1.207,1.191,.984,.094,'#4e3429',WO)
    for(const s of sides)beamWood([s*.512,1.778,-1.141],[0,.944,-1.141],.07,oak)
   }else{
    crate(.27,-1.166,.513,.086)
    barrel(-.231,-1.392,.706)
   }
  })
 }
 function stalls(){
  const x=1.12,w=5.04,z=-1.944,b=-3.202
  box(x,-.068,z,w,.16,2.512,'#8e7458',PA)
  box(x,.076,b,w,3.123,.152,wall,stone)
  box(x,.098,b+.083,w,2.084,.055,'#3f2a28',WO)
  for(let i=-1;i<=1;i++)bay(x+i*1.678,i)
  for(let i=0;i<4;i++){
   const a=x+(i-1.5)*1.679
   box(a,.068,z,.144,2.159,2.35,i===3?wall:wood,i===3?stone:WO)
   box(a,1.933,-.524,.147,.419,.233,trim,WO)
   beamWood([a,2.261,-.269],[a,3.177,-3.29],.128)
  }
  for(const s of sides)face(wall,[x+s*2.589,2.18,b],[x+s*2.589,2.18,-.658],[x+s*2.589,3.178,b],null,stone)
  box(x,2.161,-.568,w+.16,.215,.328,trim,WO)
  box(x,2.184,-.385,w+.207,.067,.042,team)
  const sheet=(a,t,h=0)=>[x+a*2.728,2.289+1.013*t+h,-.235-3.153*t]
  for(const s of sides)beam(sheet(s,0),sheet(s,1),.104,english?wood:copper)
  for(let i=0;i<2;i++){
   face(eaves,sheet(i-1,0),sheet(i,0),sheet(i,1),sheet(i-1,1),english?SL:TI,.922,1.153)
   box(x,2.243+i*1.016,-.234-i*3.149,5.533,.09,.143,copper)
  }
  for(let i=-1;i<=1;i++){
   const X=x+i*1.674
   dormer(X,2.613,-1.29,.741,.753,1.063)
   local(X,0,b-.077,PI,()=>sash(0,1.32,0,.48,.756))
  }
  for(const i of [-1,1])local(3.711,0,z+i*.608,J,()=>sash(0,1.19,0,.329,.609))
 }
 function wing(){
  // Longitudinal ridge of the upper guardhouse, perpendicular to the stalls.
  local(-2.427,0,-1.031,J,()=>{
   const y=english?3.13:alpine?2.894:3.298,rise=english?1.229:alpine?1.016:1.425
   box(0,.05,0,4.36,.48,2.305,foot,RU)
   box(0,.46,0,4.325,.136,2.29,ashlar,ST)
   box(0,.583,0,4.251,y-.59,2.126,wall,stone,.83,1.093)
   if(english)box(0,1.899,0,4.352,y-1.93,2.226,limestone,PL)
   for(const s of sides)local(0,0,s*(english?1.114:1.066),s===1?0:PI,()=>{
    box(0,1.898,0,4.347,.113,.171,english?wood:ashlar,WO)
    for(let j=-1;j<=1;j++){
     const x=1.326*j
     sash(x,2.192,.013,.444,.611,j===0)
     if(english){
      box(x-.619,1.954,.026,.097,y-1.939,.087,wood,WO)
      beamWood([x+.309,2.885,.033],[x+.604,2.074,.033],.066)
     }
     if(s<0)arch(x,.762,-.024,.401,.859,ashlar)
    }
    if(s>0)arch(-1.228,.092,-.008,.929,1.693,limestone,wood,true)
   })
   for(const s of sides)local(s*2.131,0,0,s*J,()=>{
    if(s>0)arch(0,.644,.001,.581,1.018,limestone)
    sash(0,2.183,english?.047:0,.661,.62)
    for(const d of sides)box(d*1.009,.584,.016,.18,y-.583,.143,english?wood:ashlar,ST)
   })
   box(0,y-.311,0,4.393,.156,2.292,trim,WO)
   box(0,y-.234,0,4.437,.072,2.335,team)
   hip(2.397,1.318,y,rise,alpine?1.953:1.587,roof,english)
   for(const x of [-.642,.687])dormer(x,y+.365,.991,.649,.737,.721)
   chimney(1.371,y+.555,-.436,1.271)
   if(english||raised)chimney(-.865,y+.552,-.408,1.433)
  })
 }
 function battlements(y,w){
  box(0,y-.229,0,w,.226,w,ashlar,ST)
  box(0,y-.011,0,w-.147,.033,w-.147,wood,WO)
  for(let i=0;i<4;i++)local(0,y,0,i*J,()=>{
   const r=(w-.239)/2
   box(0,0,r,w,.178,.227,wall,stone)
   for(let j=0;j<3;j++){
    const x=r*(j*2/3-1)
    box(x,.159,r,.305,.247,.229,wall,stone)
    box(x,.403,r,.336,.067,.267,limestone,ST)
   }
  })
 }
 function turret(){
  local(-2.526,0,2.079,0,()=>{
   const h=3.423+(raised?.329:0)
   if(english){
    box(0,.039,0,2.134,.413,2.147,foot,RU)
    box(0,.427,0,1.953,h-.46,1.941,wall,BR)
    for(const s of sides)for(const d of sides)box(s*.914,.444,d*.914,.194,h-.437,.189,ashlar,ST)
    for(const y of [.408,1.971,h-.419])box(0,y,0,2.101,.113,2.11,limestone,ST)
    for(const s of [-1,0,1])local(0,0,0,s*J,()=>{
     for(const a of sides)sash(a*.319,2.27,.974,.298,.593)
    })
    battlements(h,2.216)
    pennant(-.6,h,.526,1.787)
   }else{
    const N=16,slope=-PI/N
    const ring=(y,rise,r,R,c,t=ST)=>tube(0,y,0,r,rise,R,c,t,N,slope)
    ring(.043,.58,1.239,1.127,foot,RU)
    ring(.518,.169,1.21,1.131,ashlar)
    ring(.637,h-.638,1.086,.979,wall,stone)
    ring(1.967,.117,1.111,1.071,limestone)
    ring(h-.408,.168,1.023,1.129,ashlar)
    ring(h-.241,.133,1.132,1.132,team,PL)
    ring(h-.108,.114,1.157,1.214,trim,WO)
    for(let i=0;i<6;i++)local(0,0,0,(i-1)*PI/4,()=>{
     arch(0,2.207,.979,.306,.684,limestone)
     if(i!==1&&i!==5)box(0,1.107,1.039,.111,.497,.032,black)
    })
    // Flared course above the gutter then steep fish-scale tiles, with
    // rolled seams meeting the same rings all the way round the cone.
    const top=alpine?green:roof,H=alpine?1.388:1.886
    ring(h,.204,1.281,1.014,top,SL)
    ring(h+.202,H,.998,.069,top,SL)
    for(let j=0;j<8;j++){
     const a=j*PI/4+slope,P=(r,y)=>[sin(a)*r,h+y,cos(a)*r]
     beam(P(1.288,.018),P(1.017,.229),.04,copper)
     beam(P(1.017,.229),P(.077,H+.221),.036,alpine?trim:ridge)
    }
    ring(h+H+.176,.142,.112,.12,gold,BL)
    if(french)pennant(0,h+H+.25,0,1.261)
    else tube(0,h+H+.319,0,.094,.395,0,gold,BL,8)
   }
   hanging(0,1.948,1.077,.639,.985)
  })
 }
 function bellHouse(y){
  // The raised cap sits on an open belfry. Behind the posts a flared
  // bronze bell, lip and clapper can be seen from all four directions.
  hip(1.149,1.146,y,.549,0,eaves,false)
  const Y=y+.334
  box(0,Y,0,.969,.13,.966,limestone,ST)
  for(const s of sides)for(const d of sides)box(s*.362,Y+.106,d*.362,.106,.875,.111,wood,WO)
  tube(0,Y+.297,0,.312,.466,.145,copper,BL,10)
  tube(0,Y+.246,0,.344,.076,.294,gold,BL,10)
  tube(0,Y+.177,0,.063,.13,.072,iron,BL,7)
  const H=Y+.934
  box(0,H-.046,0,1.054,.129,1.051,limestone,ST)
  const crown=[[.078,.753],[.18,.482],[.378,.627],[.576,.593],[.903,.138],[1.27,.023]]
  for(let j=1;j<crown.length;j++){
   const [a,r]=crown[j-1],[b,R]=crown[j]
   tube(0,H+a,0,r,b-a,R,j===1||j===5?copper:green,BL,10)
  }
  oval(0,H+1.237,0,.103,.106,.103,gold,8,4)
 }
 function gateTower(){
  local(2.826,0,1.671,0,()=>{
   const h=(english?3.826:alpine?3.253:3.629)+(raised?.386:0)
   box(0,.041,0,2.095,.568,2.103,foot,RU)
   box(0,.561,0,2.037,.123,2.053,ashlar,ST)
   box(0,.67,0,1.874,h-.707,1.875,wall,stone)
   for(const s of sides)for(const d of sides){
    box(s*.897,.64,d*.891,.163,h-.731,.163,limestone,ST)
    if(raised)for(let i=0;i<6;i++)box(s*.88,.728+i*.437,d*.88,.237,.192,.228,ashlar,ST)
   }
   box(0,1.838,0,1.996,.153,1.996,team)
   box(0,1.998,0,2.031,.083,2.017,limestone,ST)
   for(let i=0;i<4;i++)local(0,0,0,i*J,()=>{
    if(!i&&raised)clockFace(0,2.727,.958,.477)
    else if(!i)hanging(0,h-.406,.981,.752,1.026)
    else for(const s of sides)arch(s*.349,2.264,.917,.303,.77,limestone)
    if(i===3)arch(0,.092,.936,.974,1.58,limestone,oak,true)
    else if(i!==2)sash(0,.843,.942,.431,.641)
    for(const s of sides)box(s*.568,h-.507,.944,.148,.288,.218,english?wood:ashlar,ST)
   })
   box(0,h-.299,0,2.078,.136,2.09,limestone,ST)
   box(0,h-.176,0,2.135,.121,2.141,trim,WO)
   if(alpine){
    bellHouse(h)
    pennant(-.948,h-.066,.927,1.642)
   }else{
    hip(1.169,1.169,h,english?1.257:.791,english?.242:0,english?roof:eaves,english)
    if(french){
     box(0,h+.763,0,.214,.173,.212,copper)
     oval(0,h+.927,0,.118,.115,.118,gold,8,4)
    }else if(raised)dormer(0,h+.324,.916,.704,.739,.692)
   }
  })
  // A low rear wall connects the tower to the end of the stable.
  box(3.564,.039,.036,.351,1.102,1.687,wall,stone)
  box(3.564,1.108,.036,.454,.136,1.724,ashlar,ST)
 }
 function sack(x,z,h){
  oval(x,.044+h*.43,z,h*.345,h*.453,h*.342,'#e6c390',7,4,.063)
  tube(x,.043+h*.842,z,.048,.118,.114,'#f9d79c',WO,6)
  tube(x,.03+h*.846,z,.083,.052,.082,wood,BL,6)
 }
 function yardGear(){
  // Split-plank bench and stacked provisions below the western windows.
  local(-1.033,0,.019,J,()=>{
   for(const s of sides){
    box(s*.423,.056,0,.096,.399,.35,wood,WO)
    box(0,.441,s*.099,1.274,.077,.188,honey,WO)
   }
   box(0,.198,0,.988,.086,.093,oak,WO)
  })
  for(const [x,z,h] of [[3.011,-.023,.664],[2.491,.223,.488],[3.131,.401,.552]])sack(x,z,h)
  crate(1.333,.027,.559)
  // Pike rest with polished spearheads and painted heater shields.
  local(2.216,0,3.012,-.094,()=>{
   for(const s of sides){
    box(s*.761,.053,0,.122,.977,.135,wood,WO)
    box(s*.761,.051,0,.129,.124,.554,oak,WO)
   }
   for(const y of [.168,.912])box(0,y,-.021,1.658,.113,.108,oak,WO)
   for(let j=-2;j<=2;j++){
    const x=j*.276,h=1.902-.166*Math.abs(j)
    tube(x,.109,-.106,.037,h,.037,honey,WO,5)
    tube(x,h-.014,-.106,.063,.155,.065,iron,BL,6)
    tube(x,h+.121,-.106,.106,.304,0,'#c7d7e2',BL,5)
   }
   for(const s of sides)local(s*.384,.674,.085,s*.164,()=>{
    const shield=(r,c,z)=>{
     const p=(a,b)=>[r*a,r*b,z]
     face(c,p(-.858,-.343),p(.858,-.343),p(1,1.04),p(-1,1.04),PL)
     face(c,p(-.858,-.343),p(.858,-.343),p(0,-1.288),null,PL)
    }
    shield(.327,gold,0);shield(.279,team,.012);crest(0,0,.025,.574,.622)
   })
  })
  // Keep the pivot away from the rally lane, including the moving arm.
  if(raised){
   const x=1.453,z=1.434
   tube(x,.072,z,.25,.264,.18,foot,RU,8)
   tube(x,.314,z,.093,1.032,.079,wood,WO,8)
   animated('quintain',x,1.296,z,()=>{
    box(0,0,0,1.178,.123,.119,oak,WO)
    for(let j=3;j>0;j--)disc(-.47,.061,.084-j*.007,j*.094,j%2?team:chalk,14)
    box(.472,-.357,0,.051,.367,.052,wood)
    oval(.483,-.492,0,.135,.189,.128,'#d7a862',7,3)
   })
  }
 }
 yard()
 wing()
 stalls()
 turret()
 gateTower()
 yardGear()
}
