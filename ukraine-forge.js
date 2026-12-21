// The open yard faces local +Z, matching the gate and unit exits. The still
// geometry is batched with the masonry. Fire, flues and moving machinery
// use the same weather and workshop animation channels as the other towns.
export function ukrainianForge(key,era,kit){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,rand,smoke,WO,RU,PA,BL,TH,ST,PL,BR,
  team,arch,pennant,stairs,windowAt,bouquet,chimney,paving,oval,glazing}=kit
 const {PI,sin,cos}=Math,ends=[-1,1]
 const barracks=key==='barracks',foundry=key==='arsenal'
 const painted=era>=5,banded=era>=6,industrial=era>=7,electric=era>=8
 const white='#fff2d6',chaff='#e8b54c',straw='#efc463',wheat='#f1d384',umber='#553326'
 const oak='#985b33',ash='#ba834f',pitch='#352629',brick='#bf583d',red='#b22e27',blue='#256b87'
 const shale='#807970',stone='#c3ae93',silver='#adbdc5',iron='#394049',gold='#ffd46c',brass='#cf903f'
 const rod=(a,b,w,c=umber,d=w)=>beam(a,b,w,c,d,WO)

 // Shallow, chamfered plinth with a stone curb. The doors stay clear of
 // the corners and no square yard projects into the next building lot.
 function yard(X,Z,cut){
  const ring=[[X-cut,Z],[-X+cut,Z],[-X,Z-cut],[-X,-Z+cut],[-X+cut,-Z],[X-cut,-Z],[X,-Z+cut],[X,Z-cut]]
  const vertex=(i,y)=>[ring[i%8][0],y,ring[i%8][1]]
  for(let i=0;i<8;i++){
   const a=vertex(i,.049),b=vertex(i+1,.049)
   face(shale,vertex(i,-.75),vertex(i+1,-.75),b,a,RU,.61,1)
   face(barracks?'#c5a573':'#ad9676',a,b,[0,.049,0],null,PA,.78,1.09)
   beam(a,b,.12,banded?stone:shale,.103,RU)
  }
 }

 // Stepped sheaves, stitched hip seams and a thick rolled crest give the
 // straw a rounded, irregular edge that reads against the white limewash.
 function thatch(x,y,z,W,D,H){
  local(x,y,z,0,()=>{
   const L=W*.51,size=W/3.43
   box(0,-.153*size,0,2*W,.178*size,2*D,umber,WO)
   for(const s of ends){
    const sheet=(a,b,u,v,t)=>{
     const q=(j,l,h=0)=>[j*(W-(W-L)*l),H*l+h,s*D*(1-l)]
     const k=(j,l,h=0)=>[s*(W-(W-L)*l),H*l+h,j*D*(1-l)]
     const Q=t?k:q,c=[straw,wheat,chaff,'#da9f40'][Math.floor(rand()*4)]
     const A=Q(a,u),B=Q(b,u),C=Q(b,v),E=Q(a,v)
     const bump=(.079+.042*rand())*size,G=Q(a,u,bump),F=Q(b,u,bump)
     face('#a66929',A,B,F,G,TH)
     face(c,G,F,C,v===1&&t?null:E,TH,.89,1.11)
     face('#ae722e',G,E,A,null,TH)
    }
    const rows=W>2?4:3
    for(const t of [0,1]){
     const n=t?Math.ceil(D*6.6):Math.ceil(W*6.6)
     for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const a=i*2/n-1,b=(i+1)*2/n-1
      sheet(a,b,j/rows,(j+1)/rows,t)
     }
    }
    for(const d of ends){
     const a=[d*W,.08*size,s*D],b=[d*L,H+.08*size,0]
     beam(a,b,.167*size,'#ce8f3a',.169*size,TH)
     for(let i=1;i<5;i++){
      const pos=t=>a.map((v,k)=>v+(b[k]-v)*t)
      beam(pos(i*.192),pos(i*.192+.027),.187*size,wheat,.19*size,TH)
     }
    }
   }
   box(0,H-.046*size,0,2.12*L,.26*size,.29*size,'#bd7731',TH)
   for(let j=-5;j<=5;j++)for(const d of ends){
    const X=j*.202*L
    rod([X,H+.24*size,0],[X,H-.087*size,d*.273*size],.067*size,ash)
   }
  })
 }

 function pickets(x,z,w,h,angle=0){
  local(x,0,z,angle,()=>{
   const n=Math.ceil(w/.235)
   for(const y of [.27,.75])box(0,y*h,-.054,w+.1,.098,.079,umber,WO)
   for(let j=0;j<n;j++){
    const a=w*((j+.5)/n-.5),b=h*(.92+.094*rand()),r=.378*w/n
    const c=j%3?oak:ash
    box(a,.036,0,2*r,b-.036,.087,c,WO)
    for(const s of ends)face(c,[a+s*r,b,.044*s],[a-s*r,b,.044*s],[a,b+.142,.044*s],null,WO)
    for(const s of ends)face(ash,[a+s*r,b,-.044],[a+s*r,b,.045],[a,b+.142,.045],[a,b+.142,-.044],WO)
   }
   for(const s of ends){
    const X=s*w/2
    box(X,.014,0,.131,h+.125,.13,umber,WO)
    tube(X,h+.139,0,.098,.194,0,banded?iron:ash,BL,4,PI/4)
   }
  })
 }
 function shield(x,y,z,r,c){
  disc(x,y,z,r,pitch,16)
  disc(x,y,z+.016,r*.944,brass,16)
  disc(x,y,z+.027,r*.831,c,16)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   const pt=(d,l=0)=>[x+r*d*sin(a+l),y+r*d*cos(a+l),z+.035]
   face(i%2?white:gold,pt(.784),pt(.457,-.233),pt(.181),pt(.457,.233))
   disc(...pt(.888),r*.046,iron,5)
  }
  oval(x,y,z+.05,r*.228,r*.228,r*.172,gold,9,4)
 }
 function rack(){
  for(const s of ends){
   box(s*.978,.048,0,.119,1.35,.118,umber,WO)
   box(s*.978,.047,0,.21,.128,.556,oak,WO)
   rod([s*.978,.174,.213],[s*.978,.72,0],.086)
  }
  for(const y of [.207,1.081])box(0,y,0,2.13,.132,.122,oak,WO)
  for(let i=0;i<7;i++){
   const x=(i-3)*.255,h=1.799+.144*(i%3)
   tube(x,.15,.082,.038,h,.029,ash,WO,5)
   tube(x,h+.027,.082,.048,.155,.044,brass,BL,6)
   const tip=[x,h+.561,.082],base=[x,h+.125,.082]
   for(const s of ends)face(s>0?silver:white,base,[x+s*.092,h+.248,.082],tip,[x,h+.248,.166])
   if(i%2)face(i===3?red:team,[x,h+.116,.081],[x+.373,h+.058,.104],[x+.559,h-.108,.112],[x,h-.092,.082])
  }
  for(const s of [-1,0,1])shield(s*.631,.649,.199,.351,s?red:team)
 }
 function sash(x,y,z,w,h){
  box(x,y,z,w+.095,h+.095,.117,umber,WO)
  glazing(x,y+.046,z+.065,w,h,electric||x<0)
  for(const s of ends){
   const X=x+s*.776*w
   box(X,y+.021,z,w*.359,h+.046,.098,blue,WO)
   for(const l of [.19,.76])box(X,y+h*l,z+.06,w*.357,.049,.043,white)
  }
  box(x,y,z+.084,.052,h+.088,.044,white)
  box(x,y+h*.58,z+.084,w,.052,.044,white)
  box(x,y-.025,z+.054,w+.179,.091,.214,ash,WO)
  box(x,y+h+.063,z+.054,w+.18,.098,.182,painted?blue:umber,WO)
 }
 function cottage(){
  yard(3.92,3.54,.437)
  const Z=-.784
  box(0,.039,Z,6.42,.489,3.664,shale,RU)
  box(0,.42,Z,6.49,.133,3.731,stone,ST)
  box(0,.53,Z,6.192,2.033,3.413,white,PL,.9,1.11)
  for(const y of [.547,2.191])box(0,y,Z,6.23,.113,3.463,painted?blue:oak)
  box(0,2.316,Z,6.35,.237,3.533,umber,WO)
  for(const s of ends){
   sash(2.052*s,.991,.948,.788,.878)
   local(s*3.108,0,Z,s*PI/2,()=>sash(0,1.01,0,.904,.879))
   local(0,0,Z-1.715,PI,()=>sash(s*1.562,1.009,0,.876,.879))
   for(const d of ends){
    const X=s*3.061,A=Z+d*1.675
    box(X,.53,A,.109,1.854,.104,white)
    if(banded)for(let k=0;k<6;k++)box(X,.56+.258*k,A,k%2?.2:.368,.227,k%2?.368:.205,stone,ST)
   }
  }
  thatch(0,2.529,Z,3.453,2.118,1.699)
  chimney(-1.707,3.423,-1.7,1.326+(industrial?.31:0))
  // Deep-set plank doors and covered porch with carved red-and-blue verge.
  stairs(0,1.878,.498,2.089,.827,4,stone)
  box(0,.062,1.469,2.488,.433,1.05,shale,RU)
  box(0,.475,1.469,2.566,.096,1.123,ash,WO)
  box(0,.549,.993,1.605,1.78,.179,pitch,WO)
  for(let i=0;i<8;i++)box((i-3.5)*.177,.572,1.093,.165,1.679,.081,i%2?oak:ash,WO)
  for(const s of ends){
   for(const y of [.828,1.942])box(s*.406,y,1.144,.654,.092,.032,iron)
   disc(s*.136,1.365,1.164,.077,brass,8)
   box(s*1.053,.464,1.848,.186,1.862,.176,oak,WO)
   for(const y of [.577,1.889,2.071])box(s*1.053,y,1.848,.245,.097,.238,banded?brass:ash)
   rod([s*1.057,1.722,1.843],[s*.562,2.293,1.843],.104)
   rod([s*1.057,1.654,1.838],[s*1.057,2.266,1.274],.099)
   face('#804d2b',[s*1.367,2.29,2.154],[s*1.367,2.29,.201],[0,3.322,.201],[0,3.322,2.154],WO)
   rod([s*1.374,2.304,2.168],[0,3.347,2.168],.148,ash)
   beam([s*1.374,2.304,2.252],[0,3.347,2.252],.038,white)
   for(let j=1;j<=6;j++){
    const t=j/7,X=1.367*s*t
    rod([X,3.352-1.032*t,.247],[X,3.352-1.032*t,2.18],.057,j%2?oak:ash)
   }
  }
  box(0,2.178,1.884,2.696,.158,.33,umber,WO)
  face(blue,[-1.28,2.295,2.072],[1.28,2.295,2.072],[0,3.312,2.072],null,WO)
  shield(0,2.608,2.122,.329,team)
  if(painted)for(let i=-5;i<=5;i++){
   const X=.226*i
   face(i%2?white:red,[X-.094,2.25,2.062],[X,2.316,2.062],[X+.094,2.25,2.062],[X,2.181,2.062])
  }
  pennant(1.591,4.316,Z,1.382+Math.max(0,era-4)*.087)
  for(const s of ends){
   pickets(s*1.998,3.439,1.898,.662)
   pickets(s*3.806,1.484,2.041,.72,s*PI/2)
  }
  local(-2.506,0,2.046,.298,rack)
  local(2.411,0,1.752,-.337,()=>{
   for(const s of ends){
    box(s*.679,.067,0,.159,1.083,.174,umber,WO)
    beam([s*.731,.179,-.338],[s*.731,.183,.344],.142,ash)
   }
   box(0,.9,0,1.649,.125,.116,oak,WO)
   for(let j=-1;j<2;j++)shield(j*.535,.844,.119,.306,j?blue:red)
  })
  paving(0,2.839,1.65,.91)
  barrel(3.34,1.114,.786)
  bouquet(-1.358,.058,1.655)
  if(industrial)for(const s of ends)lamp(s*1.056,1.602,2.004)
 }
 function lamp(x,y,z){
  box(x,y-.05,z,.224,.059,.224,iron)
  box(x,y+.24,z,.251,.067,.251,iron)
  tube(x,y+.302,z,.175,.136,0,brass,BL,4,PI/4)
  animated('lamp',x,y,z,()=>box(0,0,0,.16,.253,.16,'#ffde84'))
 }
 function flue(x,z,H){
  box(x,.04,z,1.139,1.236,1.178,shale,RU)
  box(x,1.17,z,1.252,.189,1.256,stone,ST)
  box(x,1.35,z,1.067,1.951,1.119,brick,BR)
  box(x,3.221,z,1.109,.167,1.157,stone,ST)
  // Separate brick courses on the shaft keep the mortar lines level.
  for(let i=0;i<2;i++){
   const h=(H-3.314)/2
   box(x,3.314+h*i,z,.893,h+.002,.892,i?'#b14935':brick,BR)
  }
  for(const [w,h,c] of [[1.067,H-.161,brick],[1.118,H-.094,stone],[1.031,H+.04,brick],[.79,H+.16,pitch]])
   box(x,h,z,w,.135,w,c,c===brick?BR:ST)
  for(const s of ends){
   box(x+.433*s,H+.174,z,.18,.207,1.048,brick,BR)
   box(x,H+.174,z+.433*s,.684,.207,.18,brick,BR)
  }
  if(banded)for(const y of [H-.387,H-1.566,4.07])box(x,y,z,.949,.085,.947,iron)
  if(industrial)for(let j=0;j<9;j++)box(x,3.788+j*.243,z+.467,.263,.045,.089,iron)
  smoke(x,H+.406,z,foundry?.922:.786)
 }
 function furnace(x,z){
  local(x,0,z,0,()=>{
   box(0,.039,-.294,1.775,2.218,1.565,'#916957',BR)
   box(0,.026,.713,1.816,.508,.755,shale,RU)
   box(0,.493,.703,1.879,.132,.934,iron)
   arch(0,.606,.509,1.206,1.311,stone,pitch,false,false)
   box(0,.633,.839,1.336,.08,.54,'#de5022',RU)
   for(const s of ends)box(.807*s,.557,.668,.226,1.211,.398,shale,RU)
   box(0,2.072,-.137,1.947,.257,1.783,stone,ST)
   box(0,2.312,-.318,1.612,.192,1.396,brick,BR)
   box(0,2.49,-.449,1.138,.781,1.143,'#883c2c',BR)
   animated('lamp',0,.679,.744,()=>{
    for(let i=0;i<9;i++){
     const x=(i-4)*.123,h=(.79-.81*x*x)*(.55+.73*rand())
     tube(x,.003,0,.184,h,0,i%2?'#ff8b18':'#e94415',BL,6)
     tube(x,.028,.132,.142,h*.574,0,'#ffd43f',BL,6)
     if(i%2)oval(x+.059,h+.045,.082,.021,.036,.023,'#ffb541',5,3)
    }
    for(let j=0;j<12;j++)oval(rand()-.51,.046+rand()*.122,.293,.059,.066,.056,'#ffab21',5,3)
   })
   for(const s of ends)box(0,.766+.156*s,1.061,1.202,.037,.063,iron)
  })
 }
 function anvil(x,z){
  local(x,0,z,-.112,()=>{
   tube(0,.042,0,.476,.708,.422,oak,WO,10)
   for(const y of [.169,.593])tube(0,y,0,.489,.097,.482,iron,BL,10)
   box(0,.734,0,.692,.108,.504,iron)
   box(0,.836,0,.391,.266,.342,iron)
   box(0,1.057,0,.912,.168,.417,'#606770')
   box(0,1.199,0,.971,.061,.428,silver)
   for(const s of ends)face(iron,[.423,1.075,.193*s],[.458,1.245,.194*s],[.899,1.244,0],null)
   face(silver,[.453,1.246,-.194],[.453,1.246,.194],[.899,1.246,0],null)
   rod([-.284,1.319,-.111],[-.508,1.32,.619],.079,ash)
   box(-.304,1.249,-.113,.326,.168,.137,iron)
  })
 }
 function wheel(r){
  const pt=(i,d,z=0)=>[r*d*cos(i*PI/10),r*d*sin(i*PI/10),z*r]
  for(let i=0;i<20;i++){
   rod(pt(i,.907),pt(i+1,.907),.137*r,i%3?oak:ash,.169*r)
   beam(pt(i,.998),pt(i+1,.998),.067*r,iron,.203*r)
   if(i%2)rod(pt(i,.102),pt(i,.891),.073*r,ash)
  }
  for(const s of ends){
   disc(0,0,s*.081*r,r*.223,umber,12)
   disc(0,0,s*.101*r,r*.158,brass,12)
   disc(0,0,s*.113*r,r*.073,iron,8)
  }
 }
 function gun(){
  // Oak carriage with a pair of iron-bound wheels and brass trunnions.
  local(.493,0,2.688,.938,()=>{
   for(const d of ends){
    rod([d*.224,.167,-1.749],[d*.366,.778,.407],.219,oak,.293)
    box(d*.348,.623,-.012,.21,.401,.903,ash,WO)
    for(const z of [-.333,.279])box(d*.344,.657,z,.233,.389,.072,iron)
    local(d*.652,.762,0,d*PI/2,()=>wheel(.684))
   }
   box(0,.668,0,1.59,.18,.175,umber,WO)
   box(0,.118,-1.669,.698,.19,.334,iron)
   // Revolved muzzle mouldings and a recessed black bore.
   const profile=[[-1.137,.087],[-1.011,.125],[-.927,.095],[-.831,.339],[-.678,.357],[-.623,.309],
    [.09,.278],[.146,.311],[.226,.303],[.284,.271],[1.062,.204],[1.193,.253],[1.291,.258],[1.291,.143],[.929,.143]]
   const p=(a,z,r)=>[r*cos(a),1.054+z*.149+r*sin(a),z-r*.149*sin(a)]
   for(let i=0;i<14;i++){
    const a=PI*i/7,b=PI*(i+1)/7
    for(let j=1;j<profile.length;j++){
     const A=profile[j-1],B=profile[j],c=j===14?'#242429':[4,7,9,12,13].includes(j)?gold:brass
     face(c,p(a,...A),p(b,...A),p(b,...B),p(a,...B),BL,.74,1)
    }
    face(pitch,p(a,.93,.144),p(b,.93,.144),p(0,.93,0),null)
   }
   if(electric)for(const s of ends)rod([.166*s,1.301,-.38],[.166*s,1.363,-.081],.057,brass)
  })
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)for(let k=0;k<3-j;k++){
   oval(2.777+.295*(i+j*.5),.223+.241*j,1.946+.295*(k+j*.5),.149,.149,.149,iron,8,4)
  }
 }
 function office(){
  local(-2.797,.043,2.048,.052,()=>{
   box(0,0,0,1.89,.31,1.726,shale,RU)
   box(0,.298,0,1.834,1.213,1.677,white,PL)
   box(0,.313,0,1.882,.098,1.697,blue)
   box(-.417,.315,.85,.61,1.113,.095,oak,WO)
   box(-.417,1.403,.873,.716,.083,.176,umber,WO)
   disc(-.238,.814,.909,.05,brass)
   windowAt(.426,.715,.851,.498,.479)
   local(.92,0,0,PI/2,()=>sash(0,.677,0,.552,.491))
   thatch(0,1.548,0,1.116,1.013,.917)
   if(industrial)lamp(-.03,1.075,.981)
  })
  pickets(-2.239,3.782,1.788,.577)
  bouquet(-1.586,.039,3.119)
 }
 function workshop(){
  const X=foundry?3.519:2.79,D=foundry?2.104:1.817,Z=-1.047
  const F=Z+D,B=Z-D,Y=foundry?3.279:2.811,H=foundry?1.587:1.431
  if(foundry)yard(4.115,3.918,.991)
  else yard(3.622,3.396,.362)
  box(0,.044,Z,2*X,.35,2*D,shale,RU)
  box(0,.316,Z,2*X+.177,.162,2*D+.21,stone,PA)
  box(0,.451,B+.181,2*X,Y-.45,.361,foundry?stone:white,foundry?ST:PL)
  for(const s of ends){
   box(X*s,.418,Z,.494,Y-.45,2*D,foundry?stone:industrial?brick:oak,foundry?ST:industrial?BR:WO)
   const x=(X-.155)*s
   box(x,.048,F,.598,.506,.681,shale,RU)
   box(x,.53,F,.411,Y-.575,.481,foundry?stone:oak,foundry?ST:WO)
   for(const l of [.563,Y-.389])box(x,l,F,.58,.181,.613,foundry?white:ash,foundry?ST:WO)
   for(const d of ends){
    const t=Z+d*1.173
    local(s*(X+.25),0,t,s*PI/2,()=>arch(0,1.159,.006,.681,1.238,white))
    local(s*(X*.57),0,B,PI,()=>sash(0,1.156,0,.862,.934))
   }
   face(white,[X*s,Y,B],[X*s,Y,F],[X*s,Y+H,Z],null,PL)
   local(s*(X+.003),0,Z,s*PI/2,()=>{
    for(const d of ends)rod([D*d, Y,.021],[0,Y+H,.021],.162)
    box(0,Y,0,.175,H,.161,oak,WO)
   })
   rod([x,Y-1.044,F+.013],[(X-1.016)*s,Y-.211,F+.013],.178)
   if(foundry||s<0)flue((X-.208)*s,Z,Y+H+(foundry?1.543:.943)+.152*Math.max(0,era-5))
   if(foundry||s<0)furnace(s*(X-1.595),F-1.081)
   if(banded)lamp(x,Y-1.35,F+.317)
   if(electric)lamp(s*1.043,Y-.659,F+.136)
  }
  box(0,Y-.281,F,2*X+.198,.316,.428,umber,WO)
  box(0,Y-.186,F+.214,2*X+.214,.073,.063,banded?brass:ash)
  // Split broad timber boards and straps on both slopes of the high roof.
  const W=X+.354,n=foundry?25:19
  for(const s of ends){
   const pt=(x,t,h=0)=>[x,Y+(1-t)*H+h,Z+s*t*(D+.282)]
   const planks=['#64402c','#734d34','#633c28','#895339','#7b4931']
   for(let i=0;i<n;i++){
    const x=(i*2/n-1)*W,x2=x+2*W/n
    face(umber,pt(x,1),pt(x2,1),pt(x2,0),pt(x,0),WO)
    for(let j=0;j<2;j++){
     const a=j*.5,b=a+.499
     face(planks[(3*i+j)%5],pt(x+.014,b,.067),pt(x2-.014,b,.067),pt(x2-.014,a,.012),pt(x+.014,a,.012),WO,.8,1.181)
     face(umber,pt(x,b,.067),pt(x2,b,.067),pt(x2,b),pt(x,b),WO)
    }
   }
   rod(pt(-W,1,-.064),pt(W,1,-.064),.143)
   for(let j=-4;j<=4;j++){
    const x=j*W*.248
    rod(pt(x,0,.064),pt(x,1,.064),.102,umber)
    beam(pt(x,0,.126),pt(x,1,.126),.059,foundry||banded?brass:ash,.043)
   }
   for(const t of [.043,.958])beam(pt(-W,t,.118),pt(W,t,.118),.069,foundry||banded?gold:ash)
  }
  box(0,Y+H+.046,Z,W*2+.201,.181,.223,industrial?iron:ash,WO)
  if(industrial){
   box(0,Y+H-.206,Z,2.567,.682,.662,pitch)
   for(const s of ends)for(let j=-6;j<=6;j++)box(j*.194,Y+H+.102,Z+.339*s,.065,.331,.059,ash,WO)
   box(0,Y+H+.426,Z,2.809,.162,.927,iron)
   box(0,Y+H+.58,Z,2.724,.057,.816,brass)
  }
  pennant(0,Y+H+(industrial?.61:.18),Z,1.176)
  shield(0,Y-.174,F+.274,.348,team)
  const wheelX=foundry?2.824:1.764
  box(wheelX,.306,F+.199,.27,1.297,.254,oak,WO)
  box(wheelX,1.112,F+.396,.147,.147,.688,iron)
  animated('wheel',wheelX,1.186,F+.587,()=>wheel(foundry?.777:.824))
  stairs(0,F+.105,.458,foundry?2.348:2.794,.662,3,stone)
  if(foundry){
   // Pouring pot suspended from a twin chain below the lintel.
   for(const d of ends)beam([.428*d,Y-.217,F-.503],[.307*d,1.388,F-.503],.044,iron)
   tube(0,.929,F-.498,.223,.519,.372,iron,BL,12)
   tube(0,1.406,F-.498,.397,.079,.397,brass,BL,12)
   animated('lamp',0,1.48,F-.498,()=>tube(0,0,0,.344,.033,.326,'#ff7b12',BL,12))
   office()
   gun()
   pickets(3.48,2.94,1.414,.587,.661)
  }else{
   anvil(-.537,2.236)
   box(1.198,.476,Z+.406,1.824,.626,.753,umber,WO)
   box(1.198,1.079,Z+.406,1.953,.129,.888,ash,WO)
   for(let i=0;i<5;i++)box(.603+i*.284,1.207,Z+.435,.195,.181,.61,silver)
   // The tub stays low so the moving bellows wheel is visible.
   tube(2.498,.061,2.567,.389,.587,.51,oak,WO,10)
   tube(2.498,.624,2.567,.53,.069,.535,iron,BL,10)
   tube(2.498,.69,2.567,.462,.035,.465,'#46778a',BL,10)
   tube(2.498,.168,2.567,.426,.067,.441,iron,BL,10)
   beam([2.641,.677,2.538],[3.173,1.094,2.805],.087,iron)
   if(painted)for(let i=0;i<4;i++){
    box(1.383,.053+.081*i,2.716,.746,.079,.231,iron)
    box(1.383,.111+.081*i,2.716,.699,.027,.194,silver)
   }
   pickets(-2.331,3.191,1.609,.578)
   crate(-2.44,2.16,.714)
   barrel(-1.813,2.738,.839)
   barrel(-2.712,1.422,.73)
   paving(.663,1.812,.942,1.728)
  }
 }
 if(barracks)cottage()
 else workshop()
}
