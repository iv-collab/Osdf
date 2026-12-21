// Ukrainian farmsteads for the Rus succession. All yards face +Z and sit
// inside the game's existing house, granary, market and windmill plots.
export function ukrainianFarm(key,era,kit){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,rand,smoke,LO,WO,RU,BL,TH,PL,TI,BR,
  glazing,oval,bouquet,paving,hay}=kit
 const {sin,cos,PI}=Math,ends=[-1,1]
 const white=era>=4,late=era>=7
 const lime=white?'#fff9e9':'#c79460',wall=white?PL:LO,stone='#776e64',cream='#fff0c1'
 const wood='#88512b',oak='#b8793c',pine='#d39a55',brown='#52332b',steel='#3c3b39',gold='#ecb34b'
 const trim=late?'#287580':era>=5?'#b44529':'#c78634',red='#bc4829',azure='#3d7c94'
 const rod=(a,b,w,c=wood)=>beam(a,b,w,c,w,WO)
 const cut=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,stone,RU)
 function lozenge(x,y,z,w,h,c=cream){
  face(c,[x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z])
 }

 // Individual tied sheaves overlap in steps. Dark cut ends catch the
 // shadow under each lip and a bound ridge closes the two hipped ends.
 function straw(x,y,z,w,d,h,rows=3){
  local(x,y,z,0,()=>{
   const X=w*.5,Z=d*.5,r=Math.max(.12,X-Z*.84)
   const corn=['#dfad54','#e8b652','#f2bf66','#f0c16a','#d39e47']
   const point=(side,t,k,lip=0,rise=0)=>{
    const a=side*PI/2,u=X+(r-X)*t+lip,v=Z*(1-t)+lip
    const l=side%2?v:u,b=side%2?u:v
    return [l*k*cos(a)+b*sin(a),h*t+rise+.042*k*k*(1-t),b*cos(a)-l*k*sin(a)]
   }
   for(let j=0;j<rows;j++){
    const a=j/rows,b=(j+1)/rows
    for(let s=0;s<4;s++){
     const n=Math.max(2,Math.round((s%2?Z*(1-a):X+(r-X)*a)*4.41))
     for(let i=0;i<n;i++){
      const u=2*i/n-1,v=2*(i+1)/n-1
      const lip=j?.131:.049,fall=.11
      const A=point(s,a,u,lip),B=point(s,a,v,lip)
      const C=point(s,b,v,0,.033),D=point(s,b,u,0,.033)
      const L=point(s,a,u,lip,-fall),R=point(s,a,v,lip,-fall)
      face(corn[Math.floor(rand()*corn.length)],A,B,C,s%2&&j===rows-1?null:D,TH,1.15,.85)
      face('#bc823b',L,R,B,A,TH,.62,.94)
      face(brown,L,point(s,a,u,-.171,-fall),point(s,a,v,-.171,-fall),R,TH,.61,.46)
     }
    }
   }
   box(0,h-.039,0,2*r+.27,.181,.253,'#c08333',TH)
   const ties=Math.max(2,Math.ceil(r*3.1))
   for(let i=0;i<=ties;i++)box((2*i/ties-1)*r,h-.073,0,.062,.243,.317,wood,WO)
   for(const s of ends){
    const x=s*(r+.048)
    rod([x,h-.13,0],[x+s*.094,h+.394,0],.118,brown)
    tube(x+s*.092,h+.36,0,.098,.15,0,white?gold:pine,BL,6)
   }
  })
 }

 function cottage(x,z,w,d,h,timber=false){
  cut(x,-.29,z,w+.14,.614,d+.14)
  box(x,.264,z,w,h-.254,d,timber?oak:lime,timber?LO:wall,.84,1.29)
  box(x,h-.202,z,w+.151,.197,d+.151,brown,WO)
  box(x,h-.256,z,w+.052,.066,d+.052,trim,WO)
  for(const s of ends)for(const t of ends){
   const X=x+s*(w*.5-.093),Z=z+t*(d*.5-.097)
   if(timber||!white)box(X,.224,Z,.291,h-.38,.291,wood,WO)
   else for(let j=0;j<7;j++){
    const height=(h-.511)/7
    box(X,.304+j*height,Z,j%2?.387:.312,height-.012,j%2?.312:.387,'#fffae9',PL,.94,1.1)
   }
  }
 }

 function shutter(x,y,z,w=.63,h=.793){
  const front=z+.064
  box(x,y,z,w,h,.104,brown,WO)
  glazing(x,y,front,w,h,x>0||!white)
  for(const s of ends){
   const X=x+s*w*.739
   box(X,y,z+.065,w*.417,h,.108,trim,WO)
   lozenge(X,y+h*.51,z+.127,w*.149,h*.249)
   for(const k of [.088,.899])box(X,y+h*k,z+.122,w*.439,h*.061,.038,oak,WO)
   box(x+s*w*.48,y,front,w*.071,h,.057,pine)
  }
  box(x,y,front,.042,h,.043,brown)
  box(x,y+h*.51,front,w,.042,.044,brown)
  box(x,y-.061,z+.061,w*1.889,.077,.211,oak,WO)
  box(x,y+h,z+.062,w*1.438,.069,.152,white?trim:wood,WO)
  if(late)for(let i=-1;i<=1;i++)lozenge(x+i*.209,y+h+.036,z+.146,.041,.034)
 }

 function door(x,y,z,w=1.069,h=1.897,double=false){
  local(x,y,z,0,()=>{
   box(0,0,.026,w+.139,h+.036,.123,brown,WO)
   const n=double?10:6
   for(let i=0;i<n;i++)box(((i+.5)/n-.5)*w,0,.092,w/n-.013,h-.029,.066,i%2?wood:'#a26234',WO)
   for(const s of ends){
    box(s*(w+.088)*.5,0,.109,.106,h,.14,white?oak:brown,WO)
    if(double)box(s*.035,0,.117,.052,h,.052,brown,WO)
   }
   for(let y of [h*.22,h*.77]){
    for(const s of double?ends:[-1]){
     box(s*w*.34,y,.141,w*.299,.063,.034,steel)
     lozenge(s*w*.192,y+.032,.163,.061,.094,steel)
    }
    for(let j=0;j<n;j++)disc(((j+.5)/n-.5)*w,y+.033,.168,.026,steel,6)
   }
   const a=double?.112:w*.334
   disc(a,h*.467,.172,.074,steel,9)
   disc(a,h*.467,.178,.033,gold,8)
   box(0,h,.121,w+.327,.102,.164,white?trim:brown,WO)
  })
 }

 // The ridge of the small canopy runs toward the doorway.
 function porch(x,y,z,w,d,clay=false){
  local(x,y,z,0,()=>{
   for(const s of ends){
    const a=s*w*.5
    face(clay?red:oak,[a,0,s>0?d:0],[a,0,s>0?0:d],[0,.342,s>0?0:d],[0,.342,s>0?d:0],clay?TI:WO)
    rod([a,0,d],[0,.342,d],.111,brown)
    rod([a,0,0],[a,0,d],.107,brown)
    rod([a*.841,-y+.086,d*.78],[a*.841,.016,d*.78],.105,oak)
    rod([a*.841,-.464,d*.78],[a*.348,.16,d*.78],.086,wood)
   }
   rod([0,.342,0],[0,.342,d+.054],.086,clay?red:pine)
  })
 }

 function paling(x1,z1,x2,z2){
  const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),n=Math.ceil(len/.249)
  local(x1,0,z1,Math.atan2(-dz,dx),()=>{
   for(let j=0;j<=n;j++){
    const x=len*j/n,h=j===0||j===n?.873:.69+rand()*.134
    box(x,-.139,0,.113,h+.139,.117,j%3?wood:oak,WO)
    tube(x,h,0,.082,.119,0,pine,WO,4,PI*.25)
   }
   for(let y of [.218,.56])box(.5*len,y,.067,len+.071,.082,.066,oak,WO)
  })
 }

 function well(x,z){
  local(x,0,z,.17,()=>{
   tube(0,-.116,0,.529,.709,.478,stone,RU,9)
   tube(0,.577,0,.523,.11,.52,oak,WO,9)
   tube(0,.676,0,.387,.019,.387,'#243436',BL,9)
   for(const s of ends){
    box(s*.487,.169,0,.092,1.343,.118,wood,WO)
    rod([s*.487,.947,0],[s*.487,.437,s*.321],.074,brown)
   }
   rod([-.659,1.373,0],[.674,1.373,0],.101,brown)
   rod([.668,1.376,0],[.668,1.515,.257],.079,oak)
   animated('wellBucket',0,1.368,0,()=>{
    rod([0,0,0],[0,-.334,0],.027,cream)
    tube(0,-.569,0,.114,.263,.165,wood,WO,8)
    tube(0,-.376,0,.159,.035,.16,steel,BL,8)
   })
  })
 }

 function khata(){
  cottage(0,-.78,4.23,2.528,2.513)
  straw(0,2.543,-.78,4.931,3.319,1.631)
  for(const s of ends){
   shutter(s*1.367,.849,.498)
   local(s*2.114,0,-.78,s*PI*.5,()=>shutter(0,.783,0,.665,.881))
   local(s*1.094,0,-2.059,PI,()=>shutter(0,.831,0))
   paling(s*.738,2.37,s*2.365,2.37)
   paling(s*2.364,2.287,s*2.364,.906)
  }
  door(0,.278,.486)
  porch(0,2.237,.531,1.595,.839,late)
  for(let i=0;i<2;i++)box(0,-.06,.821+i*.387,1.489,.338-i*.139,.432,wood,WO)
  paving(0,1.674,1.024,.826)
  box(-1.213,3.33,-.74,.337,1.376,.409,lime,white?PL:BR)
  box(-1.213,4.652,-.74,.431,.135,.501,late?red:stone,BR)
  box(-1.213,4.78,-.74,.281,.036,.298,brown)
  smoke(-1.213,4.818,-.74,.719)
  well(-1.535,1.477)
  local(1.626,0,1.571,-.228,()=>{
   for(const s of ends)for(const t of ends)box(s*.422,-.124,t*.365,.084,1.216,.084,wood,WO)
   box(0,.029,-.355,.884,.993,.064,oak,WO)
   hay(0,0,.403)
   straw(0,1.041,0,1.321,1.164,.544,1)
  })
  bouquet(-.844,.039,1.974)
  bouquet(.8,.039,2.068)
 }

 function granary(){
  cottage(0,-.619,5.668,3.319,3.567,true)
  straw(0,3.601,-.619,6.419,4.137,2.139)
  door(0,.387,1.067,1.878,2.057,true)
  for(const s of ends){
   for(const t of ends){
    const x=s*2.589,z=-.619+t*1.553
    cut(x,-.211,z,.719,.728,.683)
    box(x,.419,z,.62,.155,.613,pine,WO)
   }
   for(let j=0;j<2;j++)box(s*(1.191+j*1.47),.39,1.079,.145,3.091,.167,brown,WO)
   rod([s*1.275,.461,1.089],[s*2.544,2.344,1.089],.116,wood)
   local(s*2.835,0,-.619,s*PI*.5,()=>{
    box(0,.392,0,3.404,.174,.172,wood,WO)
    for(const k of ends)rod([0,.374,0],[k*1.479,2.358,0],.148,brown)
    shutter(0,2.302,.074,.834,.661)
   })
  }
  box(0,2.52,1.077,5.716,.707,.092,lime,wall)
  for(let j=-2;j<=2;j++){
   const x=j*1.058
   box(x,2.632,1.173,.769,.461,.097,brown)
   for(let i=0;i<4;i++)box(x,2.639+.116*i,1.231,.787,.068,.14,i%2?oak:pine,WO)
  }
  for(let i=0;i<3;i++)box(0,-.161,1.437+.364*i,2.19,.556-.129*i,.413,oak,WO)
  for(const s of ends)rod([s*.986,.742,1.432],[s*.986,.314,2.413],.083,wood)
  hay(-1.911,1.993,.734)
  hay(-2.741,1.769,.489)
  barrel(1.661,1.648,.916)
  barrel(2.347,1.637,.812)
  crate(2.097,2.37,.64)
 }

 function stall(x,z,shade,produce){
  local(x,0,z,0,()=>{
   for(const s of ends)for(const t of ends)box(.951*s,-.141,.879*t,.103,2.381,.103,wood,WO)
   for(const s of ends){
    const p=(u,v)=>[1.117*u,2.872-.693*v-.117*sin(v*PI),s*v*1.051]
    for(let i=0;i<7;i++){
     const a=s*(i/3.5-1),b=s*((i+1)/3.5-1)
     const c=i%2?cream:shade
     for(let j=0;j<3;j++)face(c,p(a,(j+1)/3),p(b,(j+1)/3),p(b,j/3),p(a,j/3),PL)
     const A=p(a,1),B=p(b,1)
     face(c,A,[A[0],2.038,A[2]],[B[0],2.038,B[2]],B,PL)
     face(c,[A[0],2.04,A[2]],[.5*(A[0]+B[0]),1.939,A[2]],[B[0],2.04,B[2]])
    }
    rod(p(-1,1),p(1,1),.072,wood)
   }
   for(const s of ends){
    rod([s*.951,2.202,-.879],[s*.951,2.859,0],.081,brown)
    rod([s*.951,2.202,.879],[s*.951,2.859,0],.081,brown)
   }
   rod([-1.218,2.87,0],[1.218,2.87,0],.081,pine)
   box(0,.037,.573,1.938,.793,.674,wood,WO)
   box(0,.816,.573,2.043,.116,.843,pine,WO)
   if(produce){
    for(let j=-1;j<=1;j++){
     const x=.632*j
     box(x,.932,.603,.609,.133,.733,oak,WO)
     for(let i=-1;i<2;i++)for(let n=-1;n<2;n++)
      oval(x+i*.182,1.101+rand()*.064,.581+n*.203,.098,.109,.106,['#74a24d','#e69d27','#c4371e'][j+1],5,2)
    }
   }else{
    for(let j=-2;j<=2;j++){
     const x=j*.312,h=.339+rand()*.266,c=j%2?'#b76037':'#e2a35a'
     tube(x,.916,.593,.096,h*.63,.158,c,PL,7)
     tube(x,.916+h*.63,.593,.158,h*.37,.067,c,PL,7)
     tube(x,.907+h,.593,.094,.079,.094,c,PL,7)
    }
   }
  })
 }

 function market(){
  cottage(0,-1.517,5.215,1.963,2.678)
  straw(0,2.679,-1.517,6.044,2.821,1.562)
  door(0,.279,-.519,1.217)
  for(const s of ends)shutter(s*1.649,.913,-.515)
  stall(-1.874,1.467,red,true)
  stall(1.874,1.467,azure,false)
  paving(0,.079,1.359,2.953)
  box(0,0,-.372,1.559,.263,.479,wood,WO)
  // Suspended balance. Use the same wind/working state as other markets.
  rod([0,2.667,-.618],[0,2.667,.186],.086,brown)
  animated('scales',0,2.603,.147,()=>{
   rod([-.692,0,0],[.692,0,0],.057,gold)
   for(const s of ends){
    for(const t of ends)rod([s*.536,0,0],[s*.536+t*.198,-.392,0],.025,brown)
    tube(s*.536,-.506,0,.113,.124,.244,gold,BL,8)
   }
  })
  bouquet(-.746,.038,.15)
  bouquet(.8,.038,.124)
  crate(-2.445,-.097,.597)
  barrel(2.335,-.03,.86)
 }

 function mill(){
  // Slender conical tower with a low bakehouse to one side. The entire
  // swept rotor stays in front of the porch, dormers and wood galleries.
  const radius=y=>1.722-y*.093
  cut(0,-.183,0,2.394,.371,2.394)
  tube(0,-.318,0,1.814,.982,1.719,stone,RU,16)
  tube(0,.569,0,radius(.569),5.752,radius(6.321),lime,wall,16)
  for(const y of [.644,2.651,5.836,6.135]){
   const r=radius(y)+.109
   tube(0,y,0,r,.134,r,white&&y<3?cream:wood,WO,16)
  }
  for(let j=0;j<12;j++)local(0,0,0,j*PI/6,()=>{
   rod([0,5.522,radius(5.522)-.028],[0,6.218,1.522],.123,wood)
   if(j===0||j%3===0)shutter(0,3.481,radius(3.481),.542,.769)
   if(j%3===1)box(0,5.126,radius(5.126)-.057,.288,.539,.095,brown,WO)
  })
  for(let j=0;j<6;j++){
   const y=6.218+j*.237,r=1.617-j*.233
   tube(0,y,0,r,.265,r-.289,j%2?'#d85d38':red,TI,16)
   tube(0,y-.045,0,r,.061,r,brown,WO,16)
  }
  tube(0,7.598,0,.298,.365,0,late?trim:red,BL,12)
  tube(0,7.716,0,.049,.551,.042,steel,BL,8)
  lozenge(.184,8.122,0,.204,.099,gold)
  door(0,.192,1.672,1.076,1.764)
  porch(0,2.068,1.595,1.438,.452,true)
  box(0,-.18,1.813,1.271,.371,.431,wood,WO)
  for(const s of ends){
   const x=s*2.139
   cottage(x,-.499,1.832,2.13,s>0?2.287:1.829)
   straw(x,s>0?2.295:1.842,-.499,2.319,2.604,.966,2)
   shutter(x,.681,.579,.522,.739)
  }
  barrel(-2.39,1.35,.777)
  hay(2.529,1.423,.556)
  rod([0,4.896,.889],[0,4.896,2.293],.319,brown)
  animated('mill',0,4.896,2.286,()=>{
   for(let j=0;j<4;j++){
    const a=j*PI*.5
    const p=(x,y,z=0)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z]
    rod(p(0,0),p(0,3.785),.159,brown)
    rod(p(.769,.863),p(.769,3.659),.082,oak)
    for(let k=0;k<12;k++){
     const y=.854+k*.252
     beam(p(-.092,y,.021),p(.84,y,.021),.066,k%2?pine:oak,.144,WO)
    }
    rod(p(.361,.807,-.03),p(.361,3.686,-.03),.077,wood)
    for(const y of [.946,3.622])rod(p(-.11,y,.064),p(.838,y,.064),.086,late?azure:red)
    rod(p(0,1.129),p(0,0,.164),.047,steel)
   }
   for(let j=0;j<3;j++)disc(0,0,.119+j*.038,.324-j*.087,[oak,steel,gold][j],14)
  })
 }

 if(key==='khata')khata()
 if(key==='granary')granary()
 if(key==='market')market()
 if(key==='mill')mill()
}
