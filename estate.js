// The same plot grows up around the yard and grain beds over five eras.
// Sails are ornamental machinery. Production still checks for a separate mill.
export function estate(level,g){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,arch,paving,hay,windowAt,hanging,bouquet,rand,team}=g
 const {sin,cos,PI}=Math,PL=0,ST=1,WO=3,TI=4,TH=6,PA=7,RU=10,BL=11
 const lime='#fff1cc',tuff='#dfc395',honey='#c9a776',iron='#404049',umber='#75432b',oak='#b4773d',red='#cb5b37',sun='#ef9255'
 const max=level===5
 const ground=.071
 box(0,-.415,0,7.672,.48,6.061,'#c7a16b',RU)
 for(let s of [-1,1]){
  box(s*3.746,.054,0,.179,.209,6.021,honey,ST)
  box(s*2.293,.054,2.921,2.948,.212,.191,honey,ST)
  for(let z of [-2.856,.026,2.856])box(s*3.731,.041,z,.23,.327,.233,tuff,ST)
 }
 box(0,.054,-2.898,7.47,.206,.186,honey,ST)
 // Amphorae with pierced handles and dark open necks.
 function amphora(x,y,z,s,c){
  const ring=(r,k,R,h,t)=>tube(x,y+k*s,z,r*s,h*s,R*s,t,BL,8)
  ring(.119,0,.236,.297,c);ring(.236,.297,.096,.183,c)
  ring(.098,.48,.083,.086,c);ring(.109,.566,.124,.04,sun);ring(.086,.608,.088,.004,umber)
  for(let a of [-1,1]){
   const X=x+a*s*.224
   beam([x+a*.079*s,y+.541*s,z],[X,y+.565*s,z],.035*s,c)
   beam([X,y+.565*s,z],[x+a*.21*s,y+.336*s,z],.042*s,c)
  }
 }
 function sacks(x,z,size){
  const s=size
  tube(x,.064,z,.213*s,.416*s,.25*s,'#edc68a',PL,7)
  tube(x,.064+.416*s,z,.25*s,.174*s,.112*s,'#f1d39f',PL,7)
  tube(x,.064+.59*s,z,.106*s,.052*s,.128*s,umber,BL,7)
  tube(x,.064+.642*s,z,.111*s,.087*s,.141*s,lime,PL,7)
 }
 function roof(x,y,z,w,d,h){
  const W=w/2+.143,D=d/2+.126
  local(x,y,z,0,()=>{
   box(0,-.095,0,W*2,.101,D*2,umber,WO)
   for(let s of [-1,1]){
    face(red,[-s*W,0,s*D],[s*W,0,s*D],[s*W,h,0],[-s*W,h,0],TI,.99,1.12)
    face(tuff,[s*(W-.154),0,s*(D-.117)],[s*(W-.154),0,-s*(D-.117)],[s*(W-.154),h,0],null,ST,1,.69)
    box(0,-.052,D*s,W*2,.067,.077,sun)
    const n=Math.ceil(w/.241)
    for(let i=0;i<=n;i++){
     const a=W*(i*2/n-1)
     beam([a,.018,s*(D+.016)],[a,h+.014,0],.066,i%3?sun:'#ce6735',.054,TI)
    }
    for(let a of [-1,1])beam([a*W,0,D*s],[a*W,h,0],.093,umber)
   }
   box(0,h,0,2*W+.074,.087,.134,sun,TI)
  })
 }
 function stairs(x,y,z,length){
  for(let i of [-1,1])beam([x+.224*i,y,z],[x+.224*i,y+length,z-.52],.075,umber,.069,WO)
  for(let k=1;k<=8;k++)box(x,y+length*k/9,z-.52*k/9,.489,.051,.056,oak)
 }
 function barn(x,z,w,d,h,flat){
  box(x,-.05,z,w+.117,.433,d+.116,honey,RU)
  box(x,.366,z,w,h-.366,d,lime,ST,.859,1.06)
  box(x,h-.202,z,w+.091,.106,d+.093,tuff,ST)
  for(let s of [-1,1]){
   for(let b of [-1,1]){
    const u=x+s*(w/2-.117),v=z+b*(d/2-.125)
    for(let i=0;i<5;i++)box(u,.378+i*.231,v,i%2?.262:.334,.214,i%2?.37:.261,tuff,ST)
   }
   for(let u=-2;u<=2;u++)box(x+u*w*.198,h-.188,z+d*.521*s,.127,.106,.267,umber,WO)
  }
  if(flat){
   box(x,h-.041,z,w+.147,.139,d+.158,tuff,PA)
   box(x,h+.097,z-d/2,w,.161,.147,lime,ST)
   for(let s of [-1,1])box(x+w*s*.497,h+.097,z,.147,.165,d,lime,ST)
  }else roof(x,h,z,w,d,.697)
 }
 function cart(){
  local(-2.379,.064,1.711,.157,()=>{
   box(0,.283,0,.135,.121,1.38,iron)
   box(0,.405,0,1.618,.087,.831,oak,WO)
   for(let s of [-1,1]){
    const z=s*.44
    for(let y of [.498,.681]){
     box(0,y,z,1.702,.127,.075,oak,WO)
     box(.817*s,y,0,.072,.126,.836,oak,WO)
    }
    for(let a of [-1,1])box(.706*a,.409,z,.088,.521,.092,umber,WO)
    beam([.164,.314,.298*s],[1.566,.032,.343*s],.076,umber)
    local(-.077,.396,.668*s,s===1?0:PI,()=>{
     const P=(j,r,Z=0)=>[cos(j*PI/6)*r,sin(j*PI/6)*r,Z]
     for(let j=0;j<12;j++){
      face(umber,P(j,.384),P(j+1,.384),P(j+1,.313),P(j,.313),WO)
      face(iron,P(j,.386,-.075),P(j+1,.386,-.075),P(j+1,.386),P(j,.386))
      if(j%2===0)beam([0,0,-.023],P(j,.36,-.022),.038,oak)
     }
     disc(0,0,.013,.105,umber,8);disc(0,0,.017,.052,sun,7)
    })
   }
   for(let j=-1;j<=1;j++){
    box(j*.477,.478,0,.454,.434+rand()*.194,.711,'#dfaf42',TH)
    box(j*.477,.892,0,.04,.204,.722,'#ad7a32')
   }
  })
 }
 function well(){
  local(-.192,0,.91,0,()=>{
   tube(0,ground,0,.549,.519,.539,tuff,ST,11)
   tube(0,.589,0,.591,.128,.597,lime,ST,11)
   tube(0,.717,0,.47,.008,.47,'#274f59',BL,11)
   for(let s of [-1,1]){
    box(.49*s,.706,0,.1,1.32,.1,umber,WO)
    beam([.492*s,1.55,0],[.492*s,1.89,.32*s],.067,oak)
   }
   box(0,1.491,0,1.311,.088,.116,oak)
   box(.637,1.283,0,.085,.261,.067,iron)
   box(.718,1.263,0,.221,.067,.066,oak)
   for(let j=-2;j<=2;j++)box(j*.047,1.444,0,.042,.177,.169,'#e1ba76')
   box(0,.992,.053,.025,.482,.024,oak)
   animated('wellBucket',0,.985,.057,()=>{
    tube(0,-.211,0,.091,.198,.142,umber,WO,8)
    tube(0,-.047,0,.136,.026,.148,iron,BL,8)
    tube(0,-.015,0,.122,.01,.122,'#405f73',BL,8)
    for(let s of [-1,1])beam([0,.019,0],[s*.118,-.048,0],.014,iron)
   })
   roof(0,1.996,0,1.166,.831,.337)
  })
 }
 function tower(){
  const X=.269,Z=-1.582,Y=max?4.959:3.573,r=max?2.379:1.829
  if(max){
   tube(X,.047,Z,1.105,5.458,.78,lime,ST,16)
   for(let y of [.103,2.32,4.14,5.377]){
    const w=1.177-y*.056
    tube(X,y,Z,w,.136,w,tuff,ST,16)
   }
   tube(X,5.389,Z,.922,.144,1.081,umber,WO,16)
   tube(X,5.531,Z,1.167,1.202,.147,red,TI,16)
   for(let j=0;j<16;j++){
    const a=PI*j/8
    beam([X+1.156*sin(a),5.562,Z+1.156*cos(a)],[X+.147*sin(a),6.743,Z+.147*cos(a)],.064,sun)
    box(X+.951*sin(a),5.227,Z+.951*cos(a),.092,.235,.087,umber)
    local(X,0,Z,a,()=>{
     const d=1.301,w=d*Math.tan(PI/16)
     box(0,2.489,1.128,w*2,.087,.427,oak,WO)
     beam([0,2.112,.951],[0,2.516,1.276],.067,umber)
     box(w,2.56,d,.046,.362,.048,umber)
     box(0,2.875,d,w*2,.048,.045,oak)
    })
   }
   tube(X,6.725,Z,.166,.294,.022,'#e9b65a',BL,9)
   tube(X,5.054,Z,.888,.133,.883,team,BL,16)
   tube(X,5.17,Z,.893,.046,.895,sun,BL,16)
   for(let j=0;j<7;j++)local(X,0,Z,j*PI*2/7,()=>arch(0,3.124,.935,.323,.751,tuff))
   arch(X,.165,Z+1.031,.798,1.906,tuff,umber,true)
  }else{
   barn(X,Z,1.898,1.946,4.231,false)
   arch(X,.158,Z+1.007,.793,1.874,tuff,umber,true)
   for(let a of [-1,1])local(X,0,Z,a*PI*.5,()=>windowAt(0,2.811,.955,.49,.739,true))
   windowAt(X,2.616,Z+1.009,.425,.506)
  }
  beam([X,Y,Z+.677],[X,Y,-.121],.228,umber)
  animated('mill',X,Y,-.105,()=>{
   for(let j=0;j<4;j++){
    const a=j*PI*.5
    const V=(x,y,z=0)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z]
    beam(V(0,0),V(0,r),.115,umber,.101,WO)
    beam(V(.417,r*.306),V(.417,r*.988),.063,oak,.059,WO)
    for(let k=0;k<8;k++){
     const y=r*(.321+.083*k)
     beam(V(0,y,.041),V(.456,y,.041),.049,oak,.054,WO)
     if(max||k>4)for(let l=0;l<3;l++){
      const pt=(t,u)=>V(.056+.114*t,u,-.029*sin(t*PI/3))
      face(k===7?team:'#ffe1a4',pt(l,y),pt(l+1,y),pt(l+1,y+.082*r),pt(l,y+.082*r),PL,.88,1.18)
     }
    }
   }
   disc(0,0,.079,.218,umber,9);disc(0,0,.096,.125,'#efaf4e',9)
  })
 }
 // Keep the entry path clear of the cart shafts, balcony and well.
 barn(-2.237,-1.485,2.423,2.044,2.209,level<4)
 barn(-2.894,-.172,1.226,1.332,1.976,true)
 windowAt(-2.899,.793,.518,.467,.639,true)
 local(-3.45,0,-1.449,-PI/2,()=>windowAt(0,.85,0,.432,.635,true))
 arch(-1.691,.117,-.445,.794,1.794,tuff,umber,true)
 paving(-1.647,-.297,.864,.988)
 stairs(-3.157,.068,1.013,2.303)
 amphora(-2.727,2.076,.22,.751,red)
 if(level<4){
  amphora(-2.182,2.308,-1.027,.864,red)
  amphora(-2.68,2.308,-.911,.669,sun)
  crate(-1.654,-1.782,.633,2.308)
 }else{
  barn(2.455,-1.586,1.859,1.926,2.301,false)
  windowAt(2.451,.921,-.592,.638,.626,true)
  local(3.393,0,-1.55,PI/2,()=>windowAt(0,.759,.012,.51,.655,true))
  hanging(1.776,2.013,-.536,.366,.693)
  sacks(2.941,-.413,.72)
  barrel(1.871,-.423,.614)
  well()
 }
 if(level>=3)tower()
 else{
  for(let j=0;j<2;j++)hay(.128+j*1.066,-1.895,.699)
  hay(.536,-.856,.546)
  if(level===2){
   for(let s of [-1,1]){
    const x=.21+s*1.019
    for(let z of [-2.461,-.601]){
     box(x,.049,z,.109,1.669,.11,umber,WO)
     beam([x,1.247,z],[x-.344*s,1.638,z],.086,oak)
    }
    box(x,1.524,-1.54,.114,.133,1.977,umber,WO)
   }
   roof(.21,1.716,-1.537,2.239,1.897,.455)
  }
 }
 if(level<4){
  hay(2.898,-2.083,.676)
  crate(2.073,-1.86,.761);crate(3.021,-.846,.618)
  barrel(1.488,-1.021,.76)
  sacks(2.267,-1.393,.847)
 }
 barrel(-3.309,2.362,.701)
 barrel(.298,2.29,.819);barrel(-.263,2.454,.598)
 sacks(.396,1.823,.875)
 bouquet(-2.187,.08,.374)
 cart()
 amphora(.802,.08,.437,.93,red)
 amphora(.669,ground,-.011,.685,sun)
 if(level<4){barrel(-.252,.364,.857);crate(-.321,1.151,.544)}
 // Small side-by-side beds share one grain material, so the wind moves
 // individual seed heads while harvest and winter only change mesh height.
 const rows=level===1?6:9
 for(let j=0;j<rows;j++){
  const x=1.225+2.274*j/(rows-1)
  box(x,.059,1.276,1.787/rows,.103,2.976,'#84552c',RU)
 }
 for(let z of [-.22,2.762]){
  box(2.337,.131,z,2.571,.109,.089,umber,WO)
  for(let x of [1.09,2.287,3.574])box(x,.069,z,.107,.319,.095,oak)
 }
 animated('grain',0,.142,0,()=>{
  for(let j=0;j<rows;j++){
   const x=1.225+2.274*j/(rows-1)
   for(let k=0;k<13;k++){
    const z=-.058+.222*k,l=level===1
    const h=(l?.163:.49)+rand()*.122
    const C=l?'#9caa4a':'#e7b733'
    if(!l)box(x,0,z,.214,h,.232,C,TH,.401,.831)
    for(let i=0;i<8;i++){
     const a=x+(rand()-.5)*.212,b=z+(rand()-.5)*.216,H=h+rand()*(l?.112:.271)
     const c=l?'#acc05c':i%3?'#ffe477':'#e8ac25'
     face(c,[a-.052,l?0:h-.09,b-.025],[a+.041,l?0:h-.09,b+.023],[a+.053,H,b+.021],null,BL,.58,1.08)
     if(!l&&i%3===0){
      const U=a+.058,R=H+.107
      face(i%2?'#f9d463':'#d29b35',[a,H-.047,b],[U-.052,R-.059,b+.017],[U+.011,R,b+.021],[U+.044,R-.082,b-.008],BL,.63,1.24)
     }
     if(i%2===0)face(c,[a+.055,l?0:h-.08,b-.041],[a-.032,l?0:h-.08,b+.042],[a-.017,H+.022,b+.043],null,BL,.63,1.07)
    }
   }
  }
 })
}
