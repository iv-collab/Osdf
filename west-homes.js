// The public facade always faces +Z. Eaves, carving and courtyard props
// use the shared weathered masonry atlas and a single opaque batch.
export function westHomes(key,nation,era,kit){
 const {face,local,box,tube,disc,beam,barrel,crate,rand,smoke,oval,glazing,arch,stairs,bouquet,clockFace,crest,
  SL,TI,PL,BR,PA,ST,TH,WO,RU,BL,CI}=kit
 const {PI,sin,cos}=Math,ends=[-1,1]
 const town=era>=4,alpine=nation==='Germany / Austria',english=nation==='England'
 const timber=english?'#49302a':alpine?'#773922':'#65402e',oak='#b46d3b',walnut='#733924',bark='#372629'
 const wall=alpine?'#ffcd76':english?'#fff5d8':'#ffe6b8',lime='#fff1d3',stone='#d2bc9e',brick='#bc5737'
 const gold='#ffc35a',iron='#34303a',slate='#637896',tile='#d85430',green='#266654',blue='#346490',red='#b6352c'
 const stain=alpine?green:english?red:blue
 const roof=alpine?tile:town?slate:english?'#cf9442':'#9a583a',texture=alpine?TI:town?SL:english?TH:WO
 const bar=(a,b,w=.105,c=timber)=>beam(a,b,w,c,w,WO)
 const lozenge=(x,y,z,w,h,c)=>face(c,[x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z])
 function spire(x,y,z,h){
  tube(x,y,z,.066,h*.84,.034,iron,BL,6)
  tube(x,y+h*.45,z,.094,.115,.076,gold,BL,6)
  tube(x,y+h*.78,z,.075,h*.33,0,gold,BL,6)
 }
 function stack(x,y,z,h){
  box(x,y,z,.47,h,.48,brick,BR)
  box(x,y+h-.23,z,.51,.069,.51,wall,ST)
  box(x,y+h-.092,z,.591,.154,.581,brick,BR)
  for(const s of ends){
   tube(x+s*.128,y+h+.056,z,.114,.245,.094,brick,BR,7)
   tube(x+s*.128,y+h+.285,z,.12,.064,.125,oak,BL,7)
   tube(x+s*.128,y+h+.349,z,.081,.013,.081,bark,BL,7)
  }
  smoke(x,y+h+.37,z,.67)
 }
 // A steep roof on a narrow bay. The two gable faces are inset from
 // the bargeboards, with a timber fascia below the projecting ridge.
 function pitched(x,y,z,w,d,h,ornate=true,over=.203){
  local(x,y,z,0,()=>{
   const X=w/2+over,Z=d/2+over
   for(const s of ends){
    const l=s*X
    face(roof,[l,0,s*Z],[l,0,-s*Z],[0,h,-s*Z],[0,h,s*Z],texture,.87,1.31)
    box(l,-.104,0,.123,.119,2*Z,timber,WO)
    local(0,0,s*d/2,s>0?0:PI,()=>{
     face(wall,[-X,0,0],[X,0,0],[0,h,0],null,PL,1.05,.78)
     box(0,-.071,.041,2*X,.159,.129,timber,WO)
     box(0,0,.018,.12,h,.126,timber,WO)
     for(const m of ends){
      bar([m*X,-.038,over],[0,h-.031,over],.139)
      bar([m*X,.022,over+.051],[0,h+.029,over+.051],.047,alpine?lime:oak)
      if(!ornate)continue
      bar([m*X*.72,.029,.035],[0,h*.653,.035],.088)
      box(m*X*.416,.055,.041,.087,h*.487,.098,timber,WO)
      if(alpine)for(let k=1;k<7;k++){
       const t=k/7
       lozenge(m*X*t,h*(1-t)-.103,over+.077,.059,.096,lime)
      }
     }
     if(ornate){
      box(0,.27*h,.031,X*1.41,.084,.093,timber,WO)
      disc(0,.42*h,.093,.162,oak,8);disc(0,.42*h,.099,.108,stain,8)
      lozenge(0,.42*h,.104,.062,.092,gold)
     }
    })
   }
   box(0,h-.061,0,.159,.145,2*Z+.107,alpine?brick:town?'#425467':oak,WO)
   if(ornate&&!alpine)spire(0,h,Z-.019,.426)
  })
 }
 function skylight(x,y,z,w=.91){
  local(x,y,z,0,()=>{
   box(0,0,-.46,w,.74,.92,wall,PL)
   pane(0,.067,.031,.45,.56)
   pitched(0,.756,-.46,w,.92,.623,false,.09)
  })
 }
 function pane(x,y,z,w,h,shutters=false){
  box(x,y,z,w,h,.101,iron)
  glazing(x,y,z+.053,w,h,rand()<.37)
  for(const s of [-1,0,1])box(x+s*w*.49,y,z+.067,s?.068:.046,h,.059,timber)
  box(x,y+h*.57,z+.064,w,.047,.061,timber)
  box(x,y-.07,z+.017,w+.185,.087,.194,oak,WO)
  box(x,y+h-.005,z+.018,w+.127,.075,.133,timber,WO)
  if(shutters)for(const s of ends){
   const X=x+s*w*.737
   box(X,y,z+.039,w*.364,h,.089,stain,WO)
   for(const t of [.135,.806])box(X,y+t*h,z+.092,w*.374,.044,.026,iron)
   lozenge(X,y+h*.51,z+.093,.068,.117,lime)
  }
 }
 // Projecting floor ends rest on paired diagonal knees. A panel spans
 // one window bay, including the lighter rails above and below it.
 function panel(x,y,z,w,h,shutters=false){
  local(x,y,z,0,()=>{
   for(const m of ends){
    const X=m*w*.5
    box(X,0,.007,.123,h,.134,timber,WO)
    bar([X,.048,.013],[X*.57,h*.333,.013],.104)
    if(town)bar([X,h-.049,.015],[X*.536,h*.761,.015],.089)
   }
   pane(0,h*.254,.017,Math.min(w*(shutters?.388:.497),.769),h*.545,shutters)
   if(town){
    box(0,h*.169,.026,w,.081,.079,timber,WO)
    box(0,h*.833,.026,w,.094,.094,timber,WO)
   }
  })
 }
 function floor(x,y,z,w,d,h,n,shutters=false){
  local(x,y,z,0,()=>{
   box(0,0,0,w,h,d,wall,PL,1.07,1.26)
   box(0,-.115,0,w+.147,.186,d+.163,timber,WO)
   box(0,-.129,0,w+.156,.046,d+.175,oak)
   box(0,h-.157,0,w+.178,.171,d+.169,timber,WO)
   for(let j=0;j<4;j++)local(0,0,0,j*PI*.5,()=>{
    const N=j%2?Math.max(1,Math.floor(d/1.39)):n,W=j%2?d:w,Z=(j%2?w:d)*.5
    for(let i=0;i<N;i++)panel(((i+.5)/N-.5)*W,.057,Z+.018,W/N,h-.19,shutters&&j===0)
    for(let i=0;i<=N;i++){
     const a=W*(i/N-.5)
     box(a,-.231,Z-.126,.146,.151,.557,oak,WO)
     bar([a,-.536,Z-.192],[a,-.17,Z+.073],.096)
    }
   })
  })
 }
 function balcony(x,y,z,w){
  local(x,y,z,0,()=>{
   box(0,-.127,.354,w,.135,.782,walnut,WO)
   for(const m of [-1,0,1])bar([m*w*.42,-.57,.026],[m*w*.42,-.09,.671],.133)
   for(let j=-1;j<2;j++)local(j*w*.49,0,j?.383:.719,j*PI/2,()=>{
    const W=j?.748:w,n=Math.round(W/.232)
    for(let i=0;i<n;i++){
     const X=W*((i+.5)/n-.5)
     box(X,0,0,.123,.619,.101,oak,WO)
     lozenge(X,.31,.053,.138,.193,walnut)
     lozenge(X,.31,.058,.049,.077,lime)
    }
    for(const a of [0,.552])box(0,a,0,W,.127,.146,walnut,WO)
   })
   for(const m of ends){
    const a=m*w*.241
    box(a,.394,.813,.823,.216,.224,walnut,WO)
    for(let i=-2;i<=2;i++){
     const X=a+i*.151
     lozenge(X,.604,.947,.129,.19,green)
     disc(X,.714+rand()*.101,.952,.085,i%2?lime:'#ed4333',6)
    }
   }
  })
 }
 function hen(x,z,a,c,peck){
  local(x,.064,z,a,()=>{
   for(const s of ends)box(.061*s,0,0,.024,.169,.029,gold)
   oval(0,.235,0,.151,.151,.205,c,7,3,peck?.317:-.32)
   for(const s of ends){
    face(walnut,[0,.21,-.117],[s*.131,.421,-.337],[s*.047,.474,-.187],null)
    lozenge(.164*s,.229,.017,.068,.075,oak)
   }
   const y=peck?.169:.421
   oval(0,y,.19,.096,.117,.103,c,6,3)
   tube(0,y+.082,.189,.067,.076,.036,red,BL,6)
   face(gold,[-.053,y,.249],[.052,y,.249],[0,y-.06,.381],null)
  })
 }
 function yard(front){
  box(0,-.37,0,5.4,.418,5.4,'#c7a779',PA)
  for(const m of ends){
   local(m*1.66,0,2.489,0,()=>rails(1.63))
   local(m*2.479,0,(front+2.493)/2,m*PI/2,()=>rails(2.493-front))
  }
  function rails(w){
   const n=Math.ceil(w/.249)
   for(let i=0;i<=n;i++){
    const X=(i/n-.5)*w,H=i===0||i===n?.752:.591+rand()*.068
    box(X,.009,0,.127,H,.091,i%3?oak:timber,WO)
    face(oak,[X-.064,H,-.045],[X+.064,H,-.045],[X,H+.103,0],null)
   }
   for(const a of [.205,.439])box(0,a,.063,w,.084,.068,timber,WO)
  }
  box(0,.05,1.985,1.17,.029,1.314,stone,RU)
  hen(1.155,1.739,-1.23,lime,false);hen(1.891,2.009,2.61,'#bf6128',true)
  barrel(-1.972,1.299,.685);bouquet(-1.228,.071,1.826)
 }
 function house(){
  const y=2.401,z=-.779,w=4.163,d=2.778,front=z+d*.5
  yard(front)
  box(0,-.19,z,w+.116,.682,d+.102,brick,BR)
  box(0,.455,z,w,y-.455,d,wall,PL,1,1.29)
  box(0,.461,z,w+.142,.106,d+.14,stone,ST)
  arch(0,.247,front+.038,.937,1.879,stone,walnut,true)
  stairs(0,front+.035,.261,1.387,.564,2)
  for(const s of ends){
   local(0,0,z+s*d/2,s>0?0:PI,()=>{
    for(const m of ends){
     const x=m*(w*.5-.087)
     box(x,.497,.021,.156,y-.5,.144,timber,WO)
     bar([x,.531,.014],[m*1.598,1.009,.014],.134)
     box(m*.729,.487,.004,.119,y-.442,.111,timber,WO)
     pane(m*1.348,.968,.035,.561,.853,true)
    }
    box(0,y-.139,.013,w,.142,.133,timber,WO)
    if(s<0)pane(0,1.021,.031,.706,.762)
   })
   local(w*.5*s,0,z,s*PI/2,()=>{
    panel(0,.545,.013,1.876,1.817)
    box(0,2.211,0,d,.173,.147,timber,WO)
   })
  }
  const top=town?4.258:y
  if(alpine){
   if(town){
    floor(0,2.46,z,4.36,3.019,1.79,3,true)
    balcony(0,2.586,.737,4.174)
   }
   pitched(0,top,z,4.416,3.05,1.394,true,.324)
   stack(-1.397,top+.318,-1.352,1.372)
  }else if(english){
   // A narrow jettied street wing beside a lower, recessed cottage.
   if(town)floor(-.916,2.466,-.639,2.467,3.201,1.804,1,true)
   const Y=town?3.367:y
   if(town)floor(1.224,2.463,z,1.751,2.93,.954,1)
   local(1.191,Y,z,PI/2,()=>pitched(0,0,0,2.958,1.906,1.483,false,.142))
   pitched(-.916,top,-.639,2.528,3.198,town?1.771:1.591,town,.157)
   stack(.864,Y+.428,-1.537,town?1.652:1.381)
  }else{
   if(town)floor(0,2.456,z,4.456,3.027,1.809,3,true)
   local(0,top,z,PI/2,()=>pitched(0,0,0,3.021,4.498,1.779,town,.179))
   for(const s of ends)if(town||s>0)skylight(s*.895,top+.261,.731)
   stack(-1.816,top+.972,-1.034,1.407)
   if(town)stack(1.876,top+.859,-1.324,1.161)
  }
 }
 // Striped, scalloped awnings are sewn over the lower rail. The trader
 // counters sit underneath, leaving a clear path through the central bay.
 function stall(x,z,cloth,fruit){
  local(x,0,z,0,()=>{
   box(0,.064,.396,1.677,.76,.892,oak,WO)
   for(const y of [.107,.695,.883])box(0,y,.401,1.739,.099,.928,timber,WO)
   for(const s of [-1,0,1])box(s*.779,.104,.836,.09,.718,.068,walnut)
   for(let j=0;j<3;j++){
    const X=(j-1)*.517
    box(X,.938,.413,.493,.182,.651,oak,WO)
    if(fruit)for(let k=0;k<6;k++){
     const a=k%2
     oval(X+(a-.5)*.212,1.149,.222+Math.floor(k/2)*.198,.117,.127,.104,[red,'#98b344',gold][j],5,2)
    }
    else for(const s of ends){
     if(j===0)tube(X,1.126+(s+1)*.057,.394,.217,.108,.216,gold,BL,8)
     else oval(X+s*.117,1.167,.413,.122,.136,.284,j===1?'#e09539':'#e9b55b',6,3)
    }
   }
   for(const m of ends){
    bar([m*.914,.075,.922],[m*.914,2.053,.922],.093,oak)
    bar([m*.914,1.588,.922],[m*.914,2.189,.341],.067)
   }
   box(0,1.936,1.066,2.03,.078,.079,timber,WO)
   for(let i=0;i<7;i++){
    const X=(i-3)*.286,c=i%2?lime:cloth
    const point=(u,t)=>[X+u,2.457-.437*t-.112*sin(t*PI)+.028*cos(21*u),-.13+1.316*t]
    for(let j=0;j<3;j++)for(const a of [-.143,0]){
     face(c,point(a,j/3),point(a,(j+1)/3),point(a+.143,(j+1)/3),point(a+.143,j/3),PL,1.07,1.31)
    }
    const a=point(-.143,1),b=point(.143,1),l=[X-.143,1.861,1.192],r=[X+.143,1.861,1.192]
    face(c,l,r,b,a,PL);face(c,l,[X,1.789,1.194],r,null)
   }
  })
 }
 function arcade(){
  box(0,-.339,0,7.4,.399,6.1,'#c7af8c',PA)
  box(0,.051,-.835,6.667,.099,3.575,stone,ST)
  box(0,.102,-1.882,6.349,2.499,1.18,wall,PL)
  box(0,.091,-1.948,6.423,.481,1.11,brick,BR)
  box(0,2.489,-.755,6.662,.185,3.728,timber,WO)
  for(let j=0;j<=3;j++){
   const X=(j-1.5)*2.097
   box(X,.052,.784,.365,.382,.387,stone,ST)
   box(X,.362,.784,.221,2.189,.237,timber,WO)
   box(X,2.116,.784,.307,.157,.312,oak,WO)
   box(X,.187,-2.371,.236,2.401,.261,timber,WO)
   for(const m of ends)if(j+m>=0&&j+m<=3)bar([X,1.853,.777],[X+m*.653,2.487,.777],.151)
   bar([X,1.89,.811],[X,2.492,.112],.14)
   if(j===3)continue
   const x=X+1.043
   if(alpine||!english&&town){
    // Through arches with a genuine curved soffit under the gallery.
    const N=12
    for(let k=0;k<N;k++){
     const A=k*PI/N,B=(k+1)*PI/N
     const p=(a,r,z)=>[x+r*cos(a),1.661+.851*r*sin(a),z]
     const q=a=>[x+1.049*cos(a),2.521,.957]
     face(stone,p(A,1.049,.957),q(A),q(B),p(B,1.049,.957),ST)
     face(stone,p(A,.913,.974),p(A,1.052,.974),p(B,1.052,.974),p(B,.913,.974),ST,k%2?.86:1.04)
     face(stone,p(A,.913,.974),p(B,.913,.974),p(B,.913,.581),p(A,.913,.581),ST,.54)
    }
   }
   pane(x,.974,-2.483,.817,.94)
   if(j===1)arch(x,.176,-1.269,1.216,1.971,stone,walnut,true)
   else pane(x,.923,-1.231,.875,.986)
  }
  stall(-2.093,.762,stain,true)
  stall(2.093,.762,alpine?red:english?'#37805f':'#c44c32',false)
  for(const s of ends){
   barrel(3.287*s,.256,.796)
   barrel(3.24*s,-.376,.626)
   crate(3.248*s,-1.072,.593)
  }
 }
 function englishExchange(){
  if(town)floor(0,2.68,-.68,6.655,3.727,1.849,3,true)
  const Y=town?4.493:2.665
  for(let i=-1;i<=1;i++){
   const X=2.257*i
   const rise=i?1.624:1.991
   pitched(X,Y,-.679,2.067,3.744,rise,true,.096)
   if(town){
    for(const s of ends){
     const x=X+s*.754
     box(x,2.734,1.224,.099,1.696,.084,timber,WO)
     bar([x,3.54,1.224],[X+s*1.01,4.217,1.224],.083)
    }
   }
  }
  // Twin suspension straps, carved fruit and hand-painted leaf.
  box(-1.131,2.483,1.503,.111,.134,1.159,timber,WO)
  bar([-1.131,2.957,1.222],[-1.131,2.578,1.867],.074,iron)
  box(-1.131,2.464,1.885,.766,.09,.099,walnut,WO)
  for(const s of ends)box(-1.131+s*.174,2.091,1.895,.034,.384,.039,iron)
  local(-1.131,1.932,1.902,-.175,()=>{
   box(0,-.328,0,.736,.656,.134,timber,WO)
   box(0,-.298,.062,.676,.596,.039,gold)
   box(0,-.269,.087,.618,.539,.022,green)
   for(const s of ends)disc(s*.061,-.044,.106,.133,'#ff5532',9)
   bar([0,.021,.113],[.059,.197,.121],.038,walnut)
   lozenge(-.067,.142,.118,.112,.059,'#bdda51')
  })
  // A freestanding market cross leaves both flanking stalls accessible.
  local(.222,.043,2.239,0,()=>{
   for(let i=0;i<3;i++)tube(0,i*.131,0,.636-i*.121,.136,.633-i*.121,stone,ST,8,PI/8)
   tube(0,.357,0,.186,1.427,.124,stone,ST,8)
   tube(0,1.733,0,.162,.183,.246,lime,ST,8)
   box(0,1.89,0,.174,.829,.189,stone,ST)
   box(0,2.299,0,.691,.143,.181,stone,ST)
   disc(0,2.369,.115,.122,gold,8)
  })
 }
 function frenchExchange(){
  const y=town?4.38:2.638
  if(town)floor(0,2.678,-.689,6.67,3.673,1.769,3,true)
  // Wide hipped pavilion with copper arrises and an open bell lantern.
  local(0,y,-.691,0,()=>{
   const X=3.538,Z=2.035,H=1.896,R=1.869
   box(0,-.083,0,X*2,.104,Z*2,timber,WO)
   for(const s of ends)local(0,0,0,s===1?0:PI,()=>{
    const a=[-X,0,Z],b=[X,0,Z],c=[R,H,0],d=[-R,H,0]
    face(roof,a,b,c,d,texture,.81,1.26)
    face(roof,b,[X,0,-Z],c,null,texture,.779,1.213)
    bar(a,d,.085,oak);bar(b,c,.085,oak)
    box(0,-.048,Z,X*2,.098,.079,oak)
   })
   box(0,H-.046,0,2*R,.116,.147,oak)
   for(const s of ends){
    skylight(1.412*s,.373,1.707,1.088)
    spire(s*R,H,0,.618)
   }
   if(!town)return
   tube(0,H-.262,0,.769,.346,.659,stone,ST,8)
   tube(0,H+.071,0,.741,.137,.739,walnut,WO,8)
   for(let i=0;i<8;i++){
    const a=i*PI/4
    box(.591*sin(a),H+.174,.591*cos(a),.089,.784,.089,walnut,WO)
   }
   tube(0,H+.288,0,.312,.424,.147,gold,BL,10)
   tube(0,H+.903,0,.874,.227,.612,green,SL,8)
   tube(0,H+1.13,0,.612,.929,.036,'#3e6775',SL,8)
   for(let i=0;i<8;i++){
    const a=i*PI/4
    bar([.621*sin(a),H+1.117,.621*cos(a)],[0,H+2.113,0],.039,oak)
   }
   spire(0,H+2.034,0,.746)
  })
  box(0,1.938,1.217,.756,.753,.127,blue,WO)
  crest(0,2.321,1.291,.854,.902)
  for(const m of ends)bouquet(m*.618,.05,1.477)
 }
 function alpineExchange(){
  const y=town?4.524:2.641
  if(town){
   floor(-.94,2.655,-.683,4.826,3.649,1.884,2,true)
   balcony(-.926,2.817,1.176,4.44)
  }
  local(-.938,y,-.68,PI/2,()=>pitched(0,0,0,3.66,4.812,1.749,true,.217))
  if(town)for(const m of ends)skylight(-.962+m*1.057,y+.363,1.004,1.143)
  local(2.371,0,-.651,0,()=>{
   const Y=town?5.759:4.149
   box(0,2.599,0,1.979,Y-2.599,3.681,'#ffb55e',PL)
   for(const m of ends){
    for(const s of ends)box(.906*s,2.633,m*1.805,.221,Y-2.663,.224,lime,ST)
    local(0,0,m*1.87,m>0?0:PI,()=>{
     clockFace(0,Y-.821,.031,.553)
     if(town)pane(0,2.977,0,.725,.833,true)
    })
   }
   box(0,Y-.125,0,2.114,.146,3.878,lime,ST)
   box(0,Y,0,2.2,.126,3.956,walnut,WO)
   pitched(0,Y+.134,0,1.976,3.678,1.177,false,.172)
   if(!town)return
   // Stepped copper onion crown on an octagonal bell drum.
   tube(0,Y+.781,.592,.687,.936,.637,stone,ST,8,PI/8)
   tube(0,Y+1.658,.592,.713,.139,.713,oak,WO,8,PI/8)
   let r=.534,h=1.792
   for(const [w,H] of [[.817,.276],[.773,.369],[.277,.441],[.081,.508]]){
    tube(0,Y+h,.592,r,H,w,'#39847a',CI,12)
    r=w;h+=H
   }
   spire(0,Y+h,.592,.568)
  })
  crate(-.616,2.092,.571);barrel(.518,1.934,.693)
 }
 if(key==='house')house()
 else{
  arcade()
  if(alpine)alpineExchange()
  else if(english)englishExchange()
  else frenchExchange()
 }
}
