// Distinct plots share the settlement's colour and are stable through save
// and reload. The same geometry is rasterized by the compatibility renderer.
const trades=new Set(['House','Market','Tavern','Brewery','Granary','Farm','Lumber camp','Woodcutter','Forge','Barracks','Temple','Storehouse','Hitching post','Woodcutter’s lodge'])
export function districtStyle(u,item){
 if(u.cityMedic)return u.timber?'burgh-w0':'burgh-s0'
 if(u.townKeep)return u.timber?'timber':'stone'
 if(!u.town||item.civic||!trades.has(item.title))return ''
 const plot=Number.isInteger(u.plot)?u.plot:Math.abs(Math.floor(u.x*7+u.z*3))
 return 'burgh-'+(u.timber?'w':'s')+(item.title==='Farm'?u.vineyard?1:0:item.title==='House'?plot%6:0)
}

// A narrow burgage plot is built from its front door outwards. Upper rooms
// project over the shop and each course of slate follows the swept eaves.
export function burgh(item,code,k){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,rand,smoke,LO,WO,RU,PA,BL,SL,TH,ST,team,arch,turret,hip,parapet,pennant,hanging,windowAt,stairs,cypress,hay,
  TI,CI,PL,BR,bouquet,fence,oval,clockFace,fleche}=k
 const {PI,sin,cos,sqrt}=Math,T=2*PI,sides=[-1,1]
 const wood=code[0]==='w',id=Number(code[1])||0,trade=item.title
 for(let j=0;j<id*7;j++)rand()
 const timber='#513027',sienna='#8b492a',wattle='#a66836',honey='#d6a165',brass='#e5b459',copper='#508886',iron='#36313a',hollow='#251c20',
  brick='#ad5536',flagstone='#a59479',cream='#fff0cd',white='#ffefd7',slate='#607d96',coal='#485867',plum='#713146',madder='#cb3725'
 const tints=wood?['#ffe4b2','#f1b675','#ffc779','#ffdeb5','#d98752','#ffedcf']:['#ffe8b7','#d6e0cb','#f9d79c','#ffead4','#cb9f87','#eae4c7']
 const clays=wood?['#bb5a2c',slate,'#c27540','#666160','#d88345','#54888e']:[slate,'#44748b',coal,'#49647c','#ae582e','#8296aa']
 const lime=tints[id],tile=clays[id],stone=wood?'#ba9b79':'#cfbca3'
 const line=(a,b,w=.086,c=timber)=>beam(a,b,w,c,w,WO)
 const slab=(x,z,w,d,c=flagstone,t=PA)=>box(x,-.38,z,w,.43,d,c,t)
 const peak=(u,H)=>H*(1-u-.127*u*(1-u))
 function ridge(x,y,z,w,d,h,c=tile,paint=lime,small=false){
  const W=w*.5,D=d*.5,A=W+(small?.081:.188),B=D+(small?.091:.196)
  local(x,y,z,0,()=>{
   for(const s of sides){
    const Q=(u,v,dy=0)=>[s*u*A,peak(u,h)+dy,v]
    const long=Math.ceil(B/1.26),high=Math.ceil(h/1.88)
    for(let i=0;i<long;i++)for(let j=0;j<high;j++){
     const a=j/high,b=(j+1)/high,m=B*(2*i/long-1)*s,n=B*(2*(i+1)/long-1)*s
     face(c,Q(b,n),Q(b,m),Q(a,m),Q(a,n),SL,.878+rand()*.125,1.108)
    }
    line(Q(1,-B,-.039),Q(1,B,-.039),small?.083:.126,timber)
    if(!small){
     line(Q(1,-B,.025),Q(1,B,.025),.046,copper)
     for(let i=0;i<=Math.ceil(d*1.654);i++){
      const Z=(i/Math.ceil(d*1.654)-.5)*d
      line([s*W,-.214,Z],Q(.985,Z,-.044),.081,sienna)
     }
    }
   }
   for(const side of sides)local(0,0,0,side===1?0:PI,()=>{
    face(paint,[-W,-.031,D],[W,-.031,D],[0,h,D],null,PL,.77,1.08)
    box(0,-.116,D,w+.072,.14,.121,timber,WO)
    box(0,-.036,D,.105,h-.019,.095,timber,WO)
    for(const s of sides){
     const q=(u,v,depth=B)=>[s*u*A,peak(u,h)+v,depth]
     for(let j=0;j<3;j++){
      const l=j/3,r=l+.333333
      line(q(l,.003),q(r,.003),small?.077:.129,timber)
      line(q(l,.013,B+.065),q(r,.013,B+.065),.035,honey)
     }
     if(!small){
      for(const u of [.31,.57])box(s*W*u,0,D,.082,h*(1-u),.106,timber,WO)
      line([s*W*.916,.028,D+.025],[s*W*.29,h*.524,D+.025],.084,timber)
     }
    }
    if(!small){
     box(0,h*.516,D+.056,W*.954,.08,.113,sienna,WO)
     if(w>2.42){
      windowAt(0,.134,D+.084,.563,h*.308,false)
      disc(0,h*.68,D+.111,.132,timber,12);disc(0,h*.68,D+.125,.087,brass,8)
     }else box(0,.233,D+.067,.19,.319,.048,hollow)
    }else if(w>.66)windowAt(0,.008,D+.082,.29,.315,false)
   })
   box(0,h-.065,0,small?.096:.166,small?.097:.142,2*B+.132,c,SL)
   if(!small)for(const d of sides)tube(0,h-.055,d*B,.087,.243,.028,brass,BL,7)
  })
 }
 function chimney(x,z,y,h,smoother=true){
  box(x,y,z,.439,h,.462,wood?brick:'#b48365',BR)
  for(const a of [.36,.796,.958])box(x,y+h*a,z,.508,.074,.531,stone,ST)
  box(x,y+h,z,.543,.081,.557,cream,ST)
  for(const d of sides){
   tube(x+.125*d,y+h+.072,z,.102,.202,.094,sienna,BL,7)
   tube(x+.125*d,y+h+.273,z,.109,.043,.115,timber,BL,7)
   tube(x+.125*d,y+h+.312,z,.079,.011,.078,hollow,BL,7)
  }
  if(smoother)smoke(x,y+h+.33,z,.591)
 }
 function flowers(x,y,z,w,sun=madder){
  box(x,y,z,w,.168,.184,sienna,WO)
  box(x,y+.13,z,w+.038,.044,.208,timber)
  for(let i=0;i<Math.ceil(w*9);i++){
   const X=x+rand()*w-w*.5,Y=y+.168+.13*rand(),Z=z+rand()*.122-.052
   face(i%2?'#68953b':'#3e642b',[X,y+.097,Z],[X-.06,Y,Z+.152],[X+.031,Y+.088,Z+.037],[X+.112,Y,Z+.041])
   tube(X,Y,Z+.032,.068,.083,.045,i%4?sun:cream,BL,5)
  }
 }
 function linden(x,z,H,autumn=false){
  const r=H*.21
  local(x,0,z,0,()=>{
   tube(0,0,0,.118,H*.673,.052,timber,WO,6)
   for(let j=0;j<6;j++){
    const a=2.4*j,R=j===0?0:r*.588,X=R*sin(a),Z=R*cos(a),Y=H*(j===0?.81:.612)+rand()*.224
    line([0,H*.39,0],[X,Y,Z],.081,sienna)
    oval(X,Y,Z,r*.63,r*.682,r*.61,autumn?'#bb7b26':'#527638',6,4)
    for(let i=0;i<30;i++){
     const h=i/15-1,b=2.403*i,R=r*sqrt(1-h*h)*(.62+rand()*.12)
     const point=(u,v)=>[X+(R+v)*sin(b)+u*cos(b),Y+h*r*.668+v,Z+(R+v)*cos(b)-u*sin(b)]
     const leaf=(autumn?['#d39b2f','#f4bd4a','#c06c21']:['#94ac39','#628f42','#7eac40'])[i%3]
     face(leaf,point(0,-.136),point(-.164,.029),point(0,.143),point(.17,0),PL,.344+.21*h,1.11+.45*h)
    }
   }
  })
 }
 function wall(x,z,X,Z,rail=wood,h=.676){
  const L=Math.hypot(X-x,Z-z)
  local(x,0,z,Math.atan2(z-Z,X-x),()=>{
   if(rail){
    for(let i=0;i<=Math.round(L/.251);i++){
     const X=i*L/Math.round(L/.251),H=h*(.875+rand()*.131)
     box(X,.047,0,.177,H,.073,wattle,WO)
     face(honey,[X-.088,H+.038,.039],[X+.088,H+.038,.039],[X,H+.157,.039],null)
    }
    for(const y of [.232,h-.123])box(L*.5,y,-.066,L+.081,.098,.101,timber,WO)
   }else{
    box(L*.5,.014,0,L,h,.174,stone,RU)
    box(L*.5,h,0,L+.103,.058,.222,cream,ST)
   }
   for(let i=0;i<=Math.ceil(L/1.418);i++){
    const a=L*i/Math.ceil(L/1.418)
    box(a,-.087,0,.206,h+.255,.208,rail?sienna:stone,rail?WO:ST)
    box(a,h+.152,0,.243,.084,.257,rail?timber:cream)
   }
  })
 }
 // Small awnings have stitched edging and scalloped hems. All goods are
 // part of the static batch, including bowls of apples and linen bolts.
 function booth(x,z,dir,w,dy=0,tint=madder,goods=0){
  local(x,dy,z,dir,()=>{
   const Y=1.784
   for(const s of sides){
    box(s*w*.433,.01,.46,.075,Y,.079,sienna,WO)
    box(s*w*.433,.01,-.482,.071,Y+.466,.072,timber,WO)
    line([s*w*.433,Y-.461,.461],[s*w*.433,Y+.222,-.301],.06,wattle)
   }
   box(0,Y-.059,.517,w+.06,.106,.114,sienna,WO)
   box(0,Y+.34,-.465,w+.06,.086,.091,sienna)
   const n=w>1.91?9:7,L=w/n
   for(let i=0;i<n;i++){
    const x=-w/2+i*L,c=i%2?white:tint
    const q=(a,t)=>[x+a*L,Y+.472-.436*t-.146*sin(t*PI)+.028*sin(PI*a),-.491+1.141*t]
    for(let j=0;j<5;j++)for(const a of [0,.5])face(c,q(a,j/5),q(a+.5,j/5),q(a+.5,(j+1)/5),q(a,(j+1)/5),PL,.938,1.18)
    face(c,q(0,1),q(1,1),[x+L,Y-.109,.647],[x,Y-.109,.647],PL)
    face(c,[x,Y-.107,.647],[x+L,Y-.107,.647],[x+L*.5,Y-.204,.647],null)
    box(x+L*.5,Y-.061,.654,L,.027,.014,i%2?tint:brass)
   }
   box(0,.098,.282,w*.924,.594,.584,sienna,LO)
   box(0,.642,.286,w*.97,.083,.694,wattle,WO)
   for(const j of [-1,0,1]){
    const b=w*.296*j
    box(b,.71,.286,w*.275,.078,.571,honey,WO)
    for(let i=0;i<6;i++)oval(b+(i%3-1)*w*.084,.801,.175+.195*(i%2),w*.047,.098,.084,['#d44321','#7cac31','#e5ac31','#886095'][(j+1+goods)%4],5,3)
   }
  })
 }
 function timberRoom(w,d,y,h,paint,stories,frontDoor){
  const jet=stories?.106:0,W=w/2+jet,D=d/2+jet
  box(0,y,0,W*2,h,D*2,paint,stories?PL:ST)
  for(let turn=0;turn<4;turn++)local(0,y,0,turn*PI/2,()=>{
   const N=turn%2?D:W,Z=turn%2?W:D,door=turn===0&&frontDoor
   for(const a of [0,h-.119])box(0,a,Z,N*2+.127,.128,.136,timber,WO)
   for(const s of sides){
    box(s*(N-.032),.043,Z,.12,h-.048,.134,timber,WO)
    if(stories){
     box(s*N*.296,.055,Z,.079,h-.111,.101,sienna,WO)
     line([s*N*.327,.101,Z+.037],[s*N*.804,h*.574,Z+.037],.078,sienna)
     line([s*N*.968,.101,Z+.041],[s*N*.664,h*.535,Z+.041],.079,sienna)
    }
   }
   if(stories){
    for(let i=0;i<5;i++){
     const x=-N*.924+N*.462*i
     box(x,-.109,Z-.074,.116,.153,.351,timber,WO)
     line([x,-.316,Z-.182],[x,-.11,Z+.048],.092,wattle)
    }
    box(0,h*.38,Z,2*N,.089,.092,sienna,WO)
   }
   if(door){
    arch(0,.039,Z+.082,.932,h-.115,stone,timber,true)
    for(const s of sides){
     if(N>1.3)windowAt(s*N*.666,.449,Z+.069,.378,.639,false)
     else line([s*N*.864,.171,Z+.026],[s*.531,h-.122,Z+.026])
    }
    return
   }
   const count=N>2?3:N>1.21?2:1,ww=count===1?.489:.505
   for(let j=0;j<count;j++){
    const X=(j-(count-1)*.5)*N*1.83/count,H=stories?h*.405:.413
    windowAt(X,H,Z+.073,ww,h*.402,false)
    if(stories){
     for(const s of sides)box(X+s*ww*.734,H,Z+.119,ww*.294,.397*h,.043,turn%2?sienna:team,WO)
     if(!turn||turn===1&&j===0)flowers(X,H-.16,Z+.185,ww+.171,j%2?'#f0b523':madder)
    }
   }
  })
 }
 function home(x,z,a,w,d,floors,c,paint=lime,chim=true){
  local(x,0,z,a,()=>{
   const H=2.042+(floors-1)*1.554,peak=w*.643
   box(0,.042,0,w+.12,.296,d+.126,flagstone,RU)
   timberRoom(w,d,.22,1.824,stone,0,true)
   for(let i=1;i<floors;i++)timberRoom(w,d,2.042+(i-1)*1.554,1.554,paint,i,false)
   ridge(0,H,0,w+.215,d+.212,peak,c,paint)
   if(chim)chimney(-w*.229,-d*.22,H+.175,peak*.754+.85,id!==2)
   if(w>2.66)for(const s of sides)local(0,0,0,s*PI/2,()=>{
    if(s===-1&&id===4)return
    const n=d>3.487?2:1
    for(let i=0;i<n;i++){
     const x=(i-(n-1)*.5)*d*.438
     box(x,H+.021,w*.389,.88,peak*.348,.871,paint,PL)
     box(x,H,w*.389+.478,.982,.078,.147,sienna,WO)
     ridge(x,H+peak*.339,w*.389,.914,.984,.643,c,paint,true)
     windowAt(x,H+.078,w*.389+.477,.386,peak*.213,false)
    }
   })
   for(const d0 of sides){
    const j=d0*.476
    box(j,.043,d*.5+.329,.079,.157,.486,timber,WO)
   }
   box(0,.054,d*.5+.337,.941,.103,.525,flagstone,RU)
  })
 }
 function house(){
  slab(0,0,4.745,4.711,'#a8a06a',RU)
  slab(0,1.653,1.208,1.669,'#c7af84',PA)
  const plots=[
   [0,-.619,0,3.291,3.168,2],
   [-.072,-.476,PI*.5,3.263,3.584,2],
   [-.48,-.51,0,2.652,3.25,2],
   [-.551,-.491,0,2.487,3.121,3],
   [.044,-.664,PI*.5,2.895,3.766,2],
   [-.863,-.662,0,2.006,2.979,2]
  ]
  home(...plots[id],tile)
  if(id===2||id===3||id===5){
   const f=id===5
   home(1.233,f?-.387:-.455,0,f?1.946:1.319,f?3.556:2.616,f?2:1,f?clays[2]:tile,tints[(id+3)%6],false)
  }
  if(id===1||id===4){
   local(0,0,0,PI*1.5,()=>wall(-1.83,2.326,1.86,2.326))
   slab(1.28,1.808,2.026,.976,flagstone)
   if(id===4)booth(-.271,1.477,.016,1.824,.039,madder,2)
   else{
    box(-.306,.135,1.53,1.677,.224,1.262,timber,WO)
    ridge(-.306,1.616,1.528,1.744,1.067,.863,tile,lime,true)
    for(const s of sides)box(-.306+.749*s,.075,2.023,.128,1.663,.142,sienna,WO)
   }
  }
  if(id!==1)wall(-2.256,-2.047,-2.256,2.321)
  wall(2.255,-1.69,2.255,2.325)
  for(const s of sides)wall(2.266*s,2.307,.691*s,2.307)
  for(const s of sides)flowers(s*1.511,.046,2.063,1.34,s<0?madder:'#ffc337')
  if(id%3===0)linden(1.763,1.527,2.694,id===3)
  else cypress(-1.85,.083,1.481,2.157,.421)
  barrel(-1.073,1.562,.766)
  if(id!==4)bouquet(.794,.065,1.236)
  if(id===2||id===5)crate(1.186,1.673,.517,.077)
  if(id===0||id===3){
   // A clothesline tied from a side joist to the garden post.
   box(-2.164,.127,2.147,.068,1.764,.065,sienna)
   line([-2.164,1.874,2.147],[-.702,2.098,1.218],.024,honey)
   for(let j=0;j<4;j++){
    const X=-2.127+j*.31,Y=1.884+j*.047,Z=2.12-j*.197
    face([madder,white,team,white][j],[X,Y,Z],[X+.241,Y+.037,Z-.151],[X+.257,Y-.288,Z-.071],[X+.038,Y-.343,Z+.095],PL)
   }
  }
 }
 function square(){
  slab(0,0,7.035,5.747,'#d0b592')
  for(const s of sides)for(const d of sides){
   const x=s*2.003,z=1.424*d
   booth(x,z,-s*(d>0?.34:.188),2.771,.061,d<0&&s<0?team:madder,Number(s>0))
   if(d<0){
    cypress(3.127*s,.078,-2.305,2.2,.396)
    crate(x-.695*s,-2.278,.553,.067)
    barrel(x+s*.612,-2.218,.734)
   }else{
    bouquet(s*3.072,.075,2.469)
    barrel(s*1.361,2.226,.596)
   }
  }
  // The ropes cross high above the central aisle. Each short pennant
  // follows the sag of the cord rather than hanging in a straight line.
  for(const x of [-.564,.564])for(const z of [-2.594,2.594]){
   box(x,.034,z,.091,3.119,.094,timber,WO)
   tube(x,3.111,z,.133,.261,0,brass)
  }
  for(const s of sides){
   const q=t=>[s*(.563+.053*sin(PI*t)),3.089-.473*sin(PI*t),5.18*t-2.59]
   for(let j=0;j<13;j++){
    const a=q(j/13),b=q((j+1)/13),c=q((j+.5)/13)
    beam(a,b,.027,honey)
    face(j%2?madder:j%3?white:team,a,b,[c[0]+.09,c[1]-.397,c[2]],null)
   }
  }
  for(const x of sides)for(const z of [-.387,.262])crate(x*3.043,z,.518,.064)
  pennant(-.569,3.136,-2.549,1.021)
 }
 function church(){
  const pale='#f5dfb9',roof=wood?'#7b4635':'#3e5b72',masonry=wood?'#d8b484':'#d7c6ad'
  slab(0,0,7.467,8.118,'#baa580')
  box(0,.039,-.594,5.074,.34,6.544,flagstone,RU)
  box(0,.374,-.594,3.682,4.528,6.185,masonry,ST)
  ridge(0,4.869,-.594,3.792,6.279,2.875,roof,masonry)
  for(const s of sides){
   box(s*2.347,.273,-.526,1.306,2.526,6.238,masonry,ST)
   const top=(t,z)=>[s*(1.696+1.549*t),3.976-1.189*t,z]
   for(let j=0;j<3;j++){
    const a=3.123-(j*2.241),b=a-2.241
    face(roof,top(1,a),top(1,b),top(0,b),top(0,a),SL)
    line(top(1,a),top(1,b),.158,timber)
   }
   for(let j=0;j<4;j++)local(s*2.987,.071,-2.729+j*1.472,s*PI/2,()=>{
    arch(0,.822,.043,.561,1.535,pale)
    box(.631,0,.134,.316,2.657,.369,stone,ST)
    for(const dy of [.142,1.196,2.472])box(.631,dy,.124,.402,.163,.416,pale,ST)
    arch(0,3.918,-1.093,.393,.829,pale)
   })
   turret(s*2.247,2.526,1.211,3.733,roof,false,masonry,ST,true)
   cypress(s*3.13,.052,3.125,2.727,.479)
   cypress(s*3.314,.052,-3.285,3.847,.481)
   flowers(s*2.141,.089,3.465,1.191,madder)
  }
  box(0,.183,2.393,2.377,7.148,2.482,masonry,ST)
  for(const y of [.341,3.291,5.178,6.925,7.324]){
   box(0,y,2.393,2.688,.166,2.778,stone,ST)
   box(0,y+.142,2.393,2.736,.089,2.834,pale,ST)
  }
  for(const s of sides)for(const d of sides){
   const x=s*1.081,z=2.393+d*1.162
   box(x,.082,z,.315,7.256,.295,pale,ST)
   fleche(x,7.478,z,.232,1.194,roof)
  }
  for(let turn=0;turn<4;turn++)local(0,0,2.393,turn*PI/2,()=>{
   for(const s of sides)arch(s*.374,5.647,1.277,.42,1.075,pale,hollow)
   if(turn!==2)clockFace(0,4.389,1.308,.654)
  })
  arch(0,.378,3.657,1.436,2.421,pale,timber,true)
  for(const s of sides){
   hanging(s*.961,2.854,3.853,.351,1.294)
   line([s*.948,2.513,3.782],[0,3.367,3.782],.134,stone)
  }
  stairs(0,3.833,.397,2.155,.976,5,pale)
  fleche(0,7.502,2.393,1.327,3.678,roof,8)
  box(0,10.951,2.393,.087,.954,.091,brass)
  box(0,11.507,2.393,.672,.092,.09,brass)
 }
 function field(){
  slab(0,0,7.453,6.042,'#8e734e',RU)
  for(const s of sides){
   fence(-3.593,2.893*s,3.593,2.893*s,.723,sienna)
   fence(3.617*s,-2.89,3.617*s,2.856,.752,sienna)
  }
  if(id){
   for(let row=0;row<6;row++){
    const X=-2.938+row*1.147
    box(X,.058,0,.642,.129,5.573,'#6a482b',RU)
    for(const z of [-2.471,0,2.481])box(X,.071,z,.116,1.331,.117,sienna,WO)
    for(const y of [.674,1.076])box(X,y,0,.059,.067,5.039,honey)
    for(let i=0;i<17;i++){
     const x=X+rand()*.125,z=-2.373+.293*i,h=.228+rand()*.242
     if(i%3===0)line([x,.057,z],[x+.09,1.077,z],.085,sienna)
     oval(x,.921,z,.379,h,.311,i%2?'#669134':'#547736',5,3)
     for(const s of sides){
      tube(x+.239*s,.514,z,.069,.235,.141,plum,BL,5)
      for(let j=0;j<5;j++){
       const q=z+rand()*.291,y=.88+rand()*.406,x0=x+s*(rand()*.284)
       face(j%2?'#95bb41':'#6d9d3c',[x0,y,q],[x0+s*.081,y+.021,q+.157],[x0+s*.3,y+.114,q],[x0,y+.13,q-.211])
      }
     }
    }
   }
   barrel(3.024,2.427,.884)
   return
  }
  for(let row=0;row<12;row++){
   const x=-3.172+.571*row
   box(x,.064,0,.487,.069,5.472,'#64452c',RU)
   for(let j=0;j<28;j++){
    const z=-2.479+.187*j
    if(row<3&&j>19)continue
    for(let m=0;m<3;m++){
     const u=x-.224+rand()*.413,h=.716+rand()*.412
     const P=(d,y)=>[u+d+y*y*.06,y,z+.087*sin(y*PI)]
     const C=row%3?'#da952b':'#e9b642'
     face(C,P(-.072,.09),P(.077,.09),P(.063,h),P(-.061,h),TH,.492,1.246)
     face('#ffdb69',P(-.08,h-.143),P(.062,h-.107),P(.082,h+.072),P(0,h+.153),BL,.783,1.162)
    }
   }
  }
  hay(-2.659,1.983,.643);hay(-1.872,2.213,.437)
 }
 function work(){
  const smith=trade==='Forge',logs=trade==='Lumber camp'||trade==='Woodcutter'
  const beer=trade==='Brewery'||trade==='Tavern',guard=trade==='Barracks',barn=trade==='Granary'||trade==='Storehouse'
  if(trade==='Hitching post'){
   slab(0,0,3.648,2.029)
   for(const x of [-1.25,1.25])box(x,.038,.169,.177,1.271,.172,timber,WO)
   box(0,1.128,.169,2.911,.142,.169,wattle,WO);hay(1.217,-.346,.559)
   linden(-1.321,-.173,2.395);return
  }
  slab(0,0,6.469,5.698,'#b4a07d')
  for(const s of sides){
   wall(3.092*s,-2.626,3.092*s,2.629,logs||wood)
   wall(3.092*s,2.621,1.034*s,2.621,logs||wood)
  }
  home(0,-.974,PI*.5,2.958,4.944,logs?1:2,smith?coal:barn?'#b2522a':guard?'#657d92':wood?'#bb572f':'#48708f',lime,!logs&&!smith)
  // Braced street gable on the long side of the workshop.
  const h=logs?1.934:3.495
  box(0,h-.097,.741,1.929,.92,.939,lime,PL)
  ridge(0,h+.751,.549,2.05,1.494,1.36,guard?coal:tile,lime)
  windowAt(0,h+.066,1.249,.493,.528)
  box(0,.132,.634,1.747,h-.219,.358,stone,ST)
  arch(0,.097,.823,1.034,1.742,cream,timber,true)
  if(!logs)hanging(0,h-.16,.912,.601,.941)
  if(beer){
   booth(1.742,1.26,.094,1.983,.071,madder,3)
   const brew=trade==='Brewery'
   for(let j=0;j<3;j++)barrel(-2.323+j*.551,2.1-.159*(j%2),brew?1.006:.683)
   if(brew){
    for(let j=0;j<2;j++){
     const x=-1.876+j*1.033
     tube(x,.112,1.209,.481,1.164,.517,sienna,WO,10)
     tube(x,1.276,1.209,.533,.453,.227,'#bf6839',BL,10)
     tube(x,1.713,1.209,.177,.428,.12,copper)
    }
   }else{
    box(-1.778,.612,1.319,1.547,.123,.635,honey,WO)
    for(const s of sides)box(-1.778+s*.608,.013,1.319,.113,.653,.421,timber,WO)
    for(let k=0;k<4;k++)tube(-2.23+k*.299,.741,1.32,.062,.141,.079,brass,BL,7)
   }
  }else if(logs){
   for(let k=0;k<4;k++)for(let j=0;j<5-k;j++){
    const x=-2.754+k*.178+j*.348,y=.254+k*.316
    line([x,y,.729],[x,y,2.416],.326,sienna)
    disc(x,y,2.421,.152,honey,10);disc(x,y,2.431,.079,wattle,9)
   }
   linden(2.414,1.817,3.239,wood)
   tube(1.386,.071,1.618,.47,.713,.394,timber,LO,10)
   tube(1.386,.781,1.618,.402,.037,.399,honey,WO,10)
   line([1.414,.796,1.615],[1.921,1.551,1.604],.061,wattle)
   box(1.521,.855,1.615,.307,.157,.111,iron)
  }else if(smith){
   for(const x of [1.357,2.534])box(x,.097,2.144,.139,2.094,.139,timber,WO)
   hip(1.912,2.158,1.419,1.66,1.516,.478,slate,.516)
   box(1.965,.083,1.323,1.194,.749,1.201,flagstone,RU)
   tube(1.965,.827,1.323,.558,.132,.472,iron)
   animated('lamp',1.965,.955,1.323,()=>{
    for(let i=0;i<8;i++)tube(.215*sin(i*2.4),0,.211*cos(2.4*i),.145,.424+.211*sin(i*6.92),0,i%3?'#ff8b16':'#ffe977')
   })
   chimney(2.232,.979,1.156,3.485)
   box(-1.672,.092,1.539,.787,.881,.68,sienna,LO)
   box(-1.672,.912,1.539,.806,.331,.552,iron)
   box(-1.672,1.247,1.539,1.234,.137,.582,'#647586')
   crate(-2.397,1.121,.673);barrel(-2.302,1.908,.789)
  }else if(guard){
   for(const s of sides){
    box(s*1.847,.791,1.311,1.672,.136,.128,sienna,WO)
    for(let j=-2;j<=2;j++){
     const x=s*1.847+.306*j,H=2.023+.45*rand()
     tube(x,.07,1.33,.047,H,.035,honey,WO,5)
     tube(x,H+.056,1.33,.092,.236,0,'#98a8b7',BL,5)
     if(j%2){
      disc(x,.821,1.444,.342,brass,14);disc(x,.821,1.452,.299,team,14);disc(x,.821,1.461,.113,iron,10)
     }
    }
    pennant(s*2.819,.14,2.393,3.664)
   }
  }else{
   booth(-1.927,1.337,0,1.983,.08,team,2)
   hay(1.599,1.601,.863)
   barrel(2.373,1.992,.632)
   crate(2.424,.864,.652)
   for(let i=0;i<4;i++)oval(1.214+i*.391,.317,2.208,.216,.239,.21,'#e1bd80')
  }
  bouquet(.758,.042,1.39)
  cypress(-2.77,.035,-2.034,3.98,.478)
  if(!smith&&!logs)linden(2.663,-2.171,3.655,wood)
 }
 // White ceramic inlay follows both pitched, slightly swept copper roof
 // planes so the clinic reads from either approach, even at strategy zoom.
 function infirmary(){
  const sea='#15766f',jade='#0d594f',linen='#fff9de',W=1.84,D=1.88,H=3.596,P=2.39
  slab(0,0,4.954,4.897,'#bdae8a')
  slab(0,1.96,1.57,1.252,'#d7c3a2')
  local(0,0,-.389,0,()=>{
   box(0,.026,0,2*W+.1,.305,2*D+.11,flagstone,RU)
   timberRoom(2*W,2*D,.22,1.824,stone,0,true)
   timberRoom(2*W,2*D,2.042,1.554,linen,1,false)
   ridge(0,H,0,2*W+.215,2*D+.212,P,sea,linen)
   for(const s of sides){
    const Q=(u,z,dy=.04)=>[s*u*(W+.2955),H+peak(u,P)+dy,z*s]
    for(let i=1;i<12;i++){
     const a=i/12
     line(Q(a,-2.16,.007),Q(a,2.16,.007),.023,jade)
    }
    function inlay(u,v,z,w,c,h){
     const n=Math.ceil((v-u)*10)
     for(let i=0;i<n;i++){
      const a=u+(v-u)*i/n,b=u+(v-u)*(i+1)/n
      face(c,Q(b,w,h),Q(b,z,h),Q(a,z,h),Q(a,w,h),PL,1,1.16)
     }
    }
    for(const rim of [true,false]){
     const e=rim?.042:0,c=rim?brass:linen,h=rim?.039:.053
     inlay(.16-e,.86+e,-.35-3*e,.35+3*e,c,h)
     inlay(.398-e,.622+e,-1.13-3*e,1.13+3*e,c,h+.003)
    }
    local(0,0,0,s===1?0:PI,()=>{
     disc(0,4.44,2.1,.574,brass,18)
     disc(0,4.44,2.12,.496,jade,18)
     box(0,4.04,2.142,.254,.8,.049,linen)
     box(0,4.308,2.143,.8,.264,.05,linen)
    })
   }
   chimney(-.651,-1.706,H+.41,1.928)
   pennant(0,5.914,-1.565,1.681)
  })
  // Tiled treatment porch, paired medicine chests and tiered herb beds.
  for(const s of sides){
   box(s*.818,.057,2.253,.134,1.99,.138,timber,WO)
   box(s*.818,.031,2.253,.214,.31,.215,stone,ST)
   box(s*1.912,.023,1.993,1.284,.384,.83,timber,WO)
   for(let j=0;j<3;j++)flowers(s*1.912,.365+.055*j,2.278-j*.247,1.161,['#d89b2f','#ddd1ff','#965bb5'][j])
   wall(s*2.412,-2.077,s*2.412,1.45,true,.524)
  }
  hip(0,1.987,1.971,2.233,1.208,.538,sea,.484)
  cypress(2.209,.057,-1.685,3.966,.49)
  cypress(-2.217,.057,-1.914,3.482,.393)
  barrel(-2.181,.937,.62)
  crate(2.212,.749,.596)
 }
 if(trade==='Infirmary')infirmary()
 else if(trade==='House')house()
 else if(trade==='Market')square()
 else if(trade==='Temple')church()
 else if(trade==='Farm')field()
 else work()
}
