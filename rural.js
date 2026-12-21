// Early cottages and the small yards around the settlement share the town's
// atlas, vertex colours and shadow pass. Distances are local building metres.
export function rural({item,era,nation,local,face,box,tube,disc,beam,barrel,crate,hay,bouquet,chimney,windowAt,crest,paving,team,rand,east,slav,norway}){
 if(era>6||item.s!=='buildings')return false
 const n=item.n,pi=Math.PI,WO=3,TH=6,PL=0,RU=10,LO=8,BL=11
 const timber='#745238',bark='#503524',pale='#b58750',grain='#e3b864',brass='#dcaa5b',iron='#41464b'
 // Draw two narrow cross planes instead of twelve triangles per twig.
 function twig(a,b,r,c,shade=.76){
  let [x,y,z]=a,[X,Y,Z]=b
  const dx=X-x,dy=Y-y,dz=Z-z,l=Math.hypot(dx,dz)||1
  const s=r*dz/l,t=-r*dx/l,u=r*dy/l
  if(!dx&&!dz){
   face(c,[x-r,y,z],[x+r,y,z],[X+r,Y,Z],[X-r,Y,Z],WO,shade,1)
   face(c,[x,y,z-r],[x,y,z+r],[X,Y,Z+r],[X,Y,Z-r],WO,shade,1)
  }else{
   face(c,[x-s,y,z-t],[x+s,y,z+t],[X+s,Y,Z+t],[X-s,Y,Z-t],WO,shade,1)
   const R=r/(1+Math.abs(u))
   face(c,[x,y-R,z],[x,y+R,z],[X,Y+R,Z],[X,Y-R,Z],WO,shade,1)
  }
 }
 // Alternate willow stems in front of and behind the oak uprights.
 function hurdles(x,z,X,Z,h=.76){
  const len=Math.hypot(X-x,Z-z),k=Math.max(2,Math.round(len/.38))
  local(x,0,z,Math.atan2(z-Z,X-x),()=>{
   let last=[]
   for(let j=0;j<=k;j++){
    const a=len*j/k,top=h+.02+rand()*.16,t=(rand()-.5)*.064
    if(!j||j===k||j%4===0)box(a,-.08,0,.088,top+.08,.094,timber,WO)
    else twig([a,-.06,0],[a+t,top,0],.035,pale)
    for(let i=0;i<5;i++){
     const y=h*(.12+i*.187)+.018*rand(),zz=(i+j)%2?.041:-.041,B=[a+t*y,y,zz]
     if(j)twig(last[i],B,.052,i%2?timber:'#b68956',.54)
     last[i]=B
    }
   }
  })
 }
 function tub(x,z,r,fruit=false,y=.081){
  const h=r*1.1
  tube(x,y,z,r*.72,h,r,pale,WO,10)
  for(const a of [.13,.82])tube(x,y+h*a,z,r*(.77+.28*a),h*.085,r*(.78+.28*a),fruit?'#784c24':iron,BL,10)
  tube(x,y+h,z,r*.89,.01,r*.87,fruit?'#71401d':'#51787c',BL,10)
  if(fruit)for(let i=0;i<7;i++){
   let c=i%3?'#db7429':'#c5bf49',X=x+r*.55*Math.sin(i*pi/3),Z=z+r*.55*Math.cos(i*pi/3)
   if(i===6){X=x;Z=z}
   tube(X,y+h,Z,r*.202,r*(i===6?.47:.28),r*.25,c,PL,6)
  }
  else {
   for(let s of [-1,1])box(x+s*r,y+h-.08,z,.068,.142,.08,iron)
   beam([x-r,y+h+.038,z],[x+r,y+h+.038,z],.05,timber)
  }
 }
 function sacks(x,z,H=.72){
  for(const [a,b,r] of [[-.24,.08,1],[.22,.14,.82],[0,-.25,1.12]]){
   const X=x+a,Z=z+b,k=H*r
   tube(X,.072,Z,.186,k*.43,.267,'#cab588',PL,7)
   tube(X,.072+k*.43,Z,.267,k*.421,.069,'#e1c89d',PL,7)
   tube(X,.072+k*.85,Z,.08,.046,.09,bark,WO,7)
   tube(X,.118+k*.85,Z,.071,.091,.119,'#f3d9a8',PL,7)
  }
 }
 function wheel(x,y,z,r){
  const pt=(i,R)=>[x+R*Math.cos(i*pi/7),y+R*Math.sin(i*pi/7),z]
  for(let i=0;i<14;i++){
   face(bark,pt(i,r),pt(i+1,r),pt(i+1,r*.739),pt(i,r*.739),WO,.68,1)
   const a=pt(i,r),b=pt(i+1,r)
   face(iron,a,b,[b[0],b[1],z-.081],[a[0],a[1],z-.081],BL)
   if(i%2===0)twig([x,y,z],pt(i,r*.839),.027,pale)
  }
  disc(x,y,z+.012,r*.248,iron,8)
  disc(x,y,z+.027,r*.122,brass,6)
 }
 function stack(x,z,N){
  local(x,0,z,.06,()=>{
   for(let j=0;j<3;j++)for(let i=0;i<N-j;i++){
    let X=(i-(N-j-1)*.5)*.195,H=.185+j*.168,Z=.275+.07*rand()
    box(X,H-.093,0,.189,.19,Z*2,bark,WO)
    disc(X,H,Z+.005,.089,i%2?'#b88958':'#d6a768',6)
   }
  })
 }
 // A half-hip roof. Each overlapping course has a dark cut edge, with
 // loose reeds and a raised ridge secured by pairs of hazel spars.
 function thatch(x,z,y,W,D,H,mini=false){
  const roof=mini?'#b29462':norway?'#968060':era===3?'#ad936c':'#bea275'
  const over=mini?.069:.166,K=mini?2:4
  local(x,y,z,0,()=>{
   const p=(s,a,v,drop=0)=>[s*(W*(1-.23*v)),H*v-.144*H*v*(1-v)-drop,a*D*(1-v)]
   for(let side of [-1,1]){
    for(let j=0;j<K;j++){
     let v=j/K,l=(j+1)/K,d=(1-v)*over
     let A=p(-1,side,v),B=p(1,side,v),C=p(1,side,l,d*.39),E=p(-1,side,l,d*.39)
     face(roof,A,B,C,E,TH,1.02,.72)
     face(roof,A,B,p(1,side,v,j?d*.66:over),p(-1,side,v,j?d*.66:over),TH,.65,.42)
     face(roof,p(side,-1,v),p(side,1,v),p(side,1,l,d*.39),p(side,-1,l,d*.39),TH,.98,.69)
     face(roof,p(side,-1,v),p(side,1,v),p(side,1,v,over),p(side,-1,v,over),TH,.68,.39)
     for(let q=0;q<(mini?8:28);q++){
      const a=rand()*2-1,w=.011+rand()*.015,o=p(a,side,v),r=p(a*.997,side,v+rand()*.17)
      r[2]+=side*.026
      face(q%3?'#897044':'#ded0a7',[o[0]-w,o[1]-.02,o[2]+side*.023],[o[0]+w,o[1]-rand()*.072,o[2]+side*.023],r,null,TH,.62,.94)
     }
    }
    beam([side*W,-over*.48,D],[side*W*.77,H,0],over*.63,roof,over*.85,TH)
    beam([side*W,-over*.48,-D],[side*W*.77,H,0],over*.63,roof,over*.85,TH)
   }
   box(0,H-over*.45,0,W*1.65,over,over*1.68,'#cfb37f',TH)
   const N=mini?2:8
   for(let i=0;i<=N;i++)for(let v of [-1,1]){
    const a=(i/N-.5)*1.48*W
    beam([a+.03,H* .68,v*D*.324],[a,H+.13,-v*.077],mini?.029:.045,timber)
   }
  })
 }
 function shelter(x,z,w,d,h){
  local(x,0,z,0,()=>{
   for(let a of [-1,1]){
    for(let b of [-1,1])box(a*(w*.5-.09),-.086,b*(d*.5-.09),.104,h+.087,.105,timber,WO)
    box(a*(w*.5-.09),h-.122,0,.111,.14,d,timber,WO)
    box(0,h-.151,a*(d*.5-.089),w,.135,.113,bark,WO)
    beam([a*(w*.5-.09),h-.482,d*.5-.089],[a*(w*.5-.381),h-.141,d*.5-.089],.088,timber)
   }
   box(0,.01,-d*.5+.045,w-.19,h-.12,.086,timber,WO)
   thatch(0,0,h+.053,w*.5+.16,d*.5+.138,d*.458,true)
  })
 }
 if(n==='House (plot)'&&!east&&(era===1||era===3)){
  const logs=slav||norway
  const plaster=logs?'#b98450':era===1?'#e7d2a6':'#f1deb3',frame=logs?'#53381e':'#61402c'
  local(-.4,0,-.784,0,()=>{
   box(0,-.399,0,4.4,.74,3.246,'#ac9476',RU)
   box(0,.267,0,4.21,2.18,3.05,plaster,logs?LO:PL,.69,1)
   for(let a of [-1,1]){
    local(0,0,1.538*a,a===1?0:pi,()=>{
     for(let y of [.311,2.263])box(0,y,0,4.377,.146,.169,frame,WO)
     for(let s of [-1,1]){
      for(let v of [.55,2.014])box(s*v,.321,.006,.136,2.034,.159,frame,WO)
      windowAt(s*1.253,.95,.012,.544,.667,true)
      beam([s*2,.4,.06],[s*1.54,.898,.06],.08,frame)
      beam([s*2,2.22,.06],[s*1.533,1.767,.06],.08,frame)
     }
     if(a===1){
      box(0,.158,.043,.953,1.942,.054,'#92643d',WO)
      box(0,2.081,.031,1.301,.132,.178,timber,WO)
      for(let y of [.461,1.575])box(-.161,y,.082,.67,.084,.044,iron)
      disc(.287,1.067,.131,.055,brass,8)
      for(let j=0;j<2;j++)box(0,-.072,.232+j*.286,1.172,.28-j*.083,.306,'#b4a387',RU)
      box(.614,1.913,.12,.07,.07,.4,bark)
      box(.614,1.602,.27,.15,.235,.141,'#ffb637')
      for(let Y of [1.579,1.823])box(.614,Y,.27,.22,.059,.213,iron)
      box(-.573,1.59,.094,.36,.48,.06,team)
      crest(-.573,1.836,.131,.238,.32)
     }else windowAt(0,.921,.031,.52,.62)
    })
    local(a*2.119,0,0,a*pi*.5,()=>{
     box(0,.324,0,3.091,.122,.179,frame,WO)
     windowAt(0,.962,.012,.45,.65,true)
     for(let s of [-1,1])beam([s*1.374,.4,.036],[s*.462,2.246,.036],.106,frame)
    })
   }
   box(0,2.25,0,4.72,.142,3.512,bark,WO)
   thatch(0,0,2.425,2.499,1.927,2.27)
   chimney(.974,2.658,-.464,2.306)
  })
  // Gate, outside kitchen and a short garden framed by woven willow.
  hurdles(-2.87,-1.85,-2.87,2.44)
  hurdles(-2.87,2.44,-1.149,2.58)
  hurdles(2.76,-1.959,2.76,2.466)
  hurdles(2.76,2.466,.445,2.586)
  shelter(1.862,1.576,1.357,1.164,1.355)
  stack(1.886,1.569,5)
  tub(.689,1.814,.346)
  tub(-1.442,1.676,.28,true)
  bouquet(-2.329,.087,1.369)
  bouquet(-1.993,.087,1.898,false)
  paving(-.395,1.462,.901,1.251)
  barrel(2.232,.105,.824)
  local(-2.586,0,-.08,-pi/2,()=>wheel(0,.477,.121,.46))
  return true
 }
 if(n==='House (plot)'){
  hurdles(-2.74,.976,-2.74,2.272)
  hurdles(-2.74,2.272,-1.228,2.677)
  tub(.796,2.271,.272)
 }
 if(n==='Farm field'){
  // Keep the walk-in corner clear of the standing crop and the haystacks.
  shelter(3.127,2.096,1.068,1.41,1.425)
  tub(3.205,2.496,.29)
  box(3.18,.081,1.782,.65,.398,.49,pale,WO)
  box(3.18,.48,1.782,.59,.056,.442,grain,TH)
 }
 if(n==='Sheep farm'){
  box(1.999,.064,2.212,1.61,.417,.542,timber,WO)
  box(1.999,.482,2.212,1.47,.012,.42,'#71969c')
  tub(-2.569,2.102,.347)
 }
 if(n==='Mill'){
  sacks(1.593,1.934,.659)
  tub(-2.271,.466,.342)
 }
 if(/^(Lumber camp|Woodcutter's lodge|Sawpit)$/.test(n)){
  shelter(2.458,-.871,1.272,2.243,1.672)
  stack(2.462,-.409,5)
  stack(2.444,-1.274,5)
  tub(.32,1.821,.3)
 }
 if(/^(Storehouse|Granary|Bakery|Malthouse)$/.test(n)){
  sacks(.525,1.813,.677)
  tub(-1.323,2.135,.286,true)
 }
 if(/^(Forge|Bloomery)/.test(n))tub(-2.268,1.849,.366)
 if(/^(Brewery|Tavern)/.test(n))tub(1.591,2.151,.321,true)
 if(n==='Mine'){
  // A low cart aligned to the ore rails below the headframe.
  local(.52,0,2.125,0,()=>{
   for(let a of [-1,1])local(a*.599,0,0,a*pi*.5,()=>{
    for(let s of [-1,1])wheel(s*.353,.473,.042,.244)
    box(0,.54,0,1.14,.466,.086,pale,WO)
    for(let s of [-1,1])box(s*.397,.52,.034,.054,.511,.054,iron)
    box(0,.92,0,1.19,.084,.098,iron)
   })
   for(const a of [-1,1])box(0,.523,a*.51,1.17,.47,.084,timber,WO)
   box(0,.736,0,1.098,.041,1.024,bark)
   for(let j=0;j<12;j++){
    const x=(j%4-1.5)*.24,z=(Math.floor(j/4)-1)*.32
    tube(x,.761,z,.19,.248+rand()*.21,.122,j%3===0?'#ab7e4b':'#6e7175',RU,5,j)
   }
  })
 }
 if(n==='Fishing hut'||n==='Dock'){
  // Spare oar, mooring cable and the day's catch on a slatted drying frame.
  const X=2.028
  for(let j=0;j<4;j++)tube(X,.38+j*.046,3.376,.337,.044,.342,pale,TH,12)
  tube(X,.569,3.376,.215,.008,.214,bark,WO,10)
  tube(X,.581,3.376,.112,.006,.117,pale,WO,9)
  beam([1.52,.411,1.196],[1.624,.411,3.619],.063,pale)
  box(1.622,.389,3.254,.168,.06,.639,timber,WO)
  if(n==='Fishing hut')local(2.118,0,2.138,pi*.49,()=>{
   for(let a of [-1,1])box(a*.739,.37,0,.086,1.461,.091,timber,WO)
   box(0,1.658,0,1.813,.094,.084,pale,WO)
   for(let j=0;j<5;j++){
    const x=(j-2)*.272,Z=j*.01,H=1.42-.122*rand()
    twig([x,H,Z],[x,1.728,Z],.015,timber)
    const tint=j%2?'#aba895':'#8caaac'
    face(tint,[x-.113,H+.071,Z],[x+.113,H+.093,Z],[x,H-.064,Z],null,PL,.6,1)
    tube(x,H-.446,Z,.129,.406,.045,tint,PL,7)
    tube(x,H-.565,Z,.044,.126,.127,'#d7d0b8',PL,7)
    disc(x-.045,H-.431,Z+.13,.023,iron,5)
   }
  })
  else {
   local(0,.327,0,0,()=>barrel(2.104,1.876,.912))
   crate(2.106,2.718,.565,.382)
  }
 }
 return false
}
