// Three linked log chambers and an open belfry for the parish. The larger
// cathedral has a cross-shaped plan, five domes and a separate bell tower.
// Only the bells move. The roofs and their raised seams share the town atlas.
export function ukrainianChurch(key,era,kit){
 const {local,face,box,tube,disc,beam,animated,arch,stairs,cypress,fence,glazing,WO,LO,ST,SL,PL,BL,RU,PA}=kit
 const {sin,cos,PI}=Math,tau=2*PI,sides=[-1,1]
 const white='#fff6df',ivory='#eeddbc',limestone='#c1ab89',basalt='#837b74',ink='#213039'
 const emerald='#22845f',jade='#45936d',verdigris='#135342',turquoise='#59b4b1'
 const wood='#a66b3c',oak='#78472d',tar='#422e27',honey='#d59c5f',bronze='#a6692e',gold='#ffca55'
 const ring=(x,y,z,r,h,c,t=BL,R=r)=>tube(x,y,z,r,h,R,c,t,8,PI/8)
 const octagon=cos(PI/8)
 function around(n,run){
  for(let i=0;i<n;i++)local(0,0,0,i*tau/n,()=>run(i))
 }
 function bell(x,y,z,r){
  box(x,y,z,2.52*r,.24*r,.39*r,oak,WO)
  animated('porchBell',x,y,z,()=>{
   tube(0,-.52*r,0,.49*r,.52*r,.21*r,bronze,BL,12)
   tube(0,-1.23*r,0,.73*r,.74*r,.49*r,'#cb8e43',BL,12)
   tube(0,-1.47*r,0,r,.262*r,.73*r,bronze,BL,12)
   tube(0,-1.49*r,0,r,.083*r,r,gold,BL,12)
   tube(0,-1.72*r,0,.17*r,.31*r,.135*r,tar,BL,8)
  })
 }
 function cross(y,h,color=gold){
  const w=h*.079
  box(0,y,0,w,h,w,color)
  for(const [a,b] of [[.675,.638],[.869,.344]]){
   box(0,y+a*h,0,b*h,w,w,color)
   for(const s of sides)box(s*b*h*.5,y+a*h-w*.39,0,w,w*1.78,w,color)
  }
  beam([-.184*h,y+.421*h,0],[.184*h,y+.292*h,0],w,color)
  tube(0,y-.108*h,0,w,.124*h,w*1.61,bronze,BL,8)
  tube(0,y,0,w*1.61,.12*h,w,color,BL,8)
 }
 // The profile swells above the cornice, pulls in near the crown and
 // flares gently at the base of the lantern. Raised ribs follow that curve.
 function cupola(y,r,h,gilt,N=16){
  const tiers=[[0,.94],[.076,1.016],[.278,.972],[.454,.838],[.592,.593],[.71,.343],[.854,.207],[.935,.205],[1,.264]]
  const point=(k,a,lift=0)=>{
   const [u,v]=tiers[k]
   return [(r*v+lift)*sin(a),y+u*h,(r*v+lift)*cos(a)]
  }
  const q=[.69,.99,1.55,1.23,.86,.61,.79,.92,1.13]
  for(let j=0;j<N;j++){
   const a=tau*j/N,b=tau*(j+1)/N
   const c=gilt?(j%3?'#ffc244':'#fdb73d'):j%3?emerald:jade
   for(let k=1;k<tiers.length;k++){
    const l=k-1
    face(c,point(l,a),point(l,b),point(k,b),point(k,a),BL,q[l],q[k])
    if(!(j%2))face(gilt?'#ffe593':'#64b791',point(l,a-.018,.008),point(l,a+.018,.008),point(k,a+.018,.008),point(k,a-.018,.008))
   }
  }
  tube(0,y-.037,0,r*1.027,.091,r*.999,gilt?bronze:verdigris,BL,N)
  tube(0,y+h-.035,0,.292*r,.074,.285*r,gold,BL,N)
 }
 function crown(y,r,h,gilt,height){
  cupola(y,r,h,gilt,r>1?24:16)
  const base=y+h
  tube(0,base,0,r*.191,r*.236,r*.158,bronze,BL,8)
  cupola(base+.196*r,r*.255,r*.395,true,10)
  cross(base+.608*r,height)
 }
 if(key==='church')return parish()
 if(key==='cathedral')return cathedral()

 function parish(){
  const late=era>=6,middle=era>=3
  const shakes=late?'#406c66':middle?'#606260':'#796a58'
  const trim=late?gold:middle?honey:wood
  // A low boundary and narrow entry lane leave a clear view of the log
  // joinery even on a compact lot.
  box(0,-.74,0,7.27,.818,9.43,basalt,RU)
  box(0,.066,0,7.31,.043,9.448,'#83924f',PL)
  box(0,.11,0,4.608,.063,8.084,'#af9e82',PA)
  for(const s of sides){
   fence(s*3.411,-4.438,s*3.411,4.491,.74,oak)
   fence(s*3.411,4.491,s*1.167,4.491,.69,oak)
   cypress(s*2.961,.097,-3.527,2.643,.381)
   cypress(s*2.948,.097,-2.324,1.915,.282)
   cypress(s*2.523,.097,3.588,1.467,.311)
  }
  // An outward kick on each shingle course breaks the roof into tiers.
  function skirt(y,w,d,h,topW,topD){
   const bands=[[0,0],[.172,.306],[1,1]]
   for(let side=0;side<4;side++)local(0,0,0,side*PI/2,()=>{
    const pt=(s,i)=>{
     const [a,b]=bands[i],u=w+(topW-w)*b,v=d+(topD-d)*b
     return [s*(side%2?v:u),y+h*a,side%2?u:v]
    }
    for(let i=1;i<3;i++){
     const A=pt(-1,i-1),B=pt(1,i-1),C=pt(1,i),D=pt(-1,i)
     face(shakes,A,B,C,D,SL,.84,1.26)
     beam(A,D,.072,late?jade:wood)
    }
    beam(pt(-1,0),pt(1,0),.105,tar,.147,WO)
    beam(pt(-1,1),pt(1,1),.056,oak)
   })
  }
  function frame(z,w,d,h){
   box(0,.153,z,2*w+.211,.341,2*d+.177,basalt,RU)
   box(0,.483,z,2*w,h-.483,2*d,wood,LO,.71,1.18)
   for(const y of [.48,h-.147])box(0,y,z,w*2+.219,.145,d*2+.2,tar,WO)
   for(const s of sides)for(const e of sides){
    box(s*(w-.027),.433,z+e*d,.176,h-.437,.172,oak,WO)
    for(let j=0;j<7;j++){
     const b=j%2?.419:.172
     box(s*w,.585+.193*j,z+e*d,b,.147,.582-b,honey,WO)
    }
   }
   for(const s of sides)local(0,0,z,s*PI/2,()=>{
    for(const n of sides){
     const x=n*d*.452
     box(x,.951,w+.023,.581,.917,.076,tar,WO)
     glazing(x,1.019,w+.067,.421,.737,s===n)
     box(x,1.007,w+.077,.043,.746,.028,honey)
     box(x,1.403,w+.077,.479,.054,.032,honey)
     box(x,.938,w+.089,.697,.083,.167,trim,WO)
     for(const i of sides)box(x+i*.329,.988,w+.101,.127,.768,.041,oak,WO)
    }
   })
  }
  // Sanctuary and nave, each with its own upper roof and lantern.
  frame(-3.158,1.286,.944,2.213)
  local(0,0,-3.19,0,()=>{
   skirt(2.139,1.607,1.263,1.286,.35,.301)
   if(middle){
    ring(0,3.384,0,.317,.32,oak,WO)
    cupola(3.684,.451,.619,late)
    cross(4.326,.571,trim)
   }else cross(3.45,.709,honey)
  })
  frame(-.726,1.864,1.556,2.63)
  local(0,0,-.726,0,()=>{
   skirt(2.459,2.374,1.859,1.154,1.353,1.216)
   box(0,3.51,0,2.685,.851,2.434,wood,LO)
   around(4,j=>{
    const d=j%2?1.342:1.217
    for(const x of [-.658,0,.658]){
     box(x,3.635,d,.366,.552,.082,tar,WO)
     glazing(x,3.657,d+.046,.298,.492,j===1)
     box(x,3.635,d+.048,.044,.539,.038,trim)
    }
   })
   skirt(4.228,1.669,1.488,1.482,.454,.417)
   ring(0,5.63,0,.492,.48,oak,WO)
   ring(0,6.016,0,.519,.102,trim)
   cupola(6.102,.635,.831,late)
   cross(6.953,.708,middle?gold:honey)
  })
  // Front belfry. The bell hangs in clear air below the flared cap.
  frame(1.966,1.447,1.186,2.407)
  local(0,0,1.966,0,()=>{
   skirt(2.324,1.894,1.411,.753,1.129,.996)
   box(0,3.027,0,2.24,1.478,1.987,wood,LO)
   around(4,j=>{
    const d=j%2?1.128:1.004
    for(const s of sides){
     box(s*.877,3.042,d,.128,1.429,.15,oak,WO)
     beam([s*.833,3.104,d],[0,4.452,d],.108,tar,.102,WO)
    }
    box(0,3.179,d,.14,1.281,.119,oak,WO)
   })
   skirt(4.397,1.497,1.387,.53,1.096,1.096)
   box(0,4.864,0,2.223,.191,2.223,tar,WO)
   around(4,()=>{
    box(.917,4.959,.917,.197,1.717,.197,wood,WO)
    for(const s of sides){
     beam([s*.921,5.938,.917],[s*.368,6.553,.917],.117,oak,.114,WO)
     if(late){
      box(.917*s,5.845,.917,.252,.078,.252,trim)
      beam([s*.903,5.649,.917],[s*.208,6.517,.917],.074,honey,.074,WO)
     }
    }
    box(0,6.43,.918,2.143,.161,.267,tar,WO)
    box(0,5.169,1.008,2.147,.091,.121,trim,WO)
    for(let i=-3;i<=3;i++)box(i*.245,5.027,1.011,.095,.189,.089,wood,WO)
   })
   bell(0,6.398,0,.631)
   skirt(6.572,1.489,1.489,1.195,.584,.584)
   if(middle){
    ring(0,7.752,0,.604,.52,oak,WO)
    if(late)around(8,()=>box(0,7.806,.562,.169,.294,.063,honey,WO))
    ring(0,8.166,0,.65,.128,trim)
    cupola(8.239,.709,.952,late)
    cross(9.212,.932)
   }else{
    skirt(7.715,.713,.713,1.21,.087,.087)
    cross(8.906,.873,honey)
   }
  })
  arch(0,.501,3.145,1.098,1.744,honey,oak,true)
  stairs(0,3.237,.49,1.648,1.424,4,wood)
  for(const s of sides){
   box(.94*s,.139,3.808,.139,2.032,.139,oak,WO)
   beam([s*.943,1.559,3.811],[s*.418,2.107,3.811],.114,wood,.105,WO)
   box(.94*s,.138,3.807,.239,.323,.239,basalt,RU)
   for(let j=0;j<2;j++)box(.94*s,1.361+.137*j,3.809,.166,.074,.164,trim,WO)
  }
  local(0,0,3.742,0,()=>skirt(2.101,1.195,.524,.445,.118,.292))
 }
 function cathedral(){
  // Leave the southwest corner of the paved court for the free-standing
  // belfry. The portal and rear apse share the long axis of the nave.
  box(0,-.719,0,9.546,.851,8.118,basalt,RU)
  box(0,.098,0,9.592,.083,8.154,'#c7bca9',PA)
  for(const z of [-3.517,-2.324,-1.103,.064])cypress(-4.046,.163,z,1.987,.333)
  for(const x of [-1.824,3.719])cypress(x,.164,3.108,2.104,.358)
  local(.859,0,-.439,0,()=>{
   box(0,.157,0,5.997,.441,5.997,basalt,RU)
   box(0,.548,0,5.941,.226,5.941,limestone,ST)
   box(0,.714,0,5.776,2.717,5.776,ivory,PL)
   box(0,3.263,0,5.957,.238,5.957,white,ST)
   box(0,3.482,0,6.013,.11,6.013,verdigris)
   // Each arm ends with a raised, scalloped parapet. Folded seams on
   // the four pitched copper roofs catch the light beside the pilasters.
   around(4,j=>{
    const front=!j
    box(0,.17,3.043,2.64,.52,.849,limestone,ST)
    box(0,.652,3.043,2.517,2.764,.797,white,PL)
    box(0,3.293,3.043,2.756,.218,.915,limestone,ST)
    if(front){
     stairs(0,3.446,.64,2.138,1.075,4,limestone)
     arch(0,.619,3.447,1.198,2.236,ivory,oak,true)
    }else{
     for(const s of sides)arch(s*.477,1.128,3.448,.532,1.835,limestone,ink)
    }
    for(const s of sides){
     box(s*1.126,.297,3.507,.359,.631,.367,limestone,ST)
     box(s*1.127,.911,3.478,.253,2.239,.274,ivory,PL)
     box(s*1.127,3.051,3.501,.382,.183,.342,white,PL)
     arch(s*2.013,1.069,2.891,.636,1.824,white,ink)
     // Stepped pier against each corner bay.
     for(let k=0;k<3;k++){
      const d=.529-k*.113
      box(s*2.697,.273+k*.986,2.896,.337,.995,d,k?white:limestone,ST)
      box(s*2.697,1.154+k*.986,2.896,.389,.137,d+.064,ivory)
     }
     const roof=(u,v)=>[s*u*1.382,4.627-u*1.139,v]
     face(emerald,roof(1,3.418),roof(1,.771),roof(0,.771),roof(0,3.418),PL,.87,1.41)
     for(let k=0;k<6;k++){
      const v=1.394+k*.392
      beam(roof(0,v),roof(1,v),.044,jade)
     }
    }
    pediment()
   })
   for(const s of sides)for(const d of sides)local(s*2.046,0,d*2.046,0,()=>{
    lantern(3.55,.843,1.246,false)
    crown(4.849,.912,1.432,false,.747)
   })
   ring(0,3.519,0,1.943,1.074,ivory,PL,1.747)
   lantern(4.494,1.627,2.081,true)
   crown(6.628,1.756,2.556,true,1.172)
  })
  local(-3.493,0,1.882,0,belfry)
 }

 function pediment(){
  const profile=[[-1.387,3.628],[-1.218,3.978],[-.96,3.946],[-.862,4.254],[-.622,4.416],[-.562,4.657],[-.338,4.924],[0,5.021]]
  for(const s of sides){
   for(let j=1;j<profile.length;j++){
    const [x,y]=profile[j-1],[u,v]=profile[j],z=3.518
    const a=[s*x,y,z],b=[s*u,v,z]
    face(white,[s*x,3.482,z],[s*u,3.482,z],b,a,PL,.85,1.33)
    face(white,a,b,[s*u,v,z-.221],[s*x,y,z-.221],PL)
    beam(a,b,.129,limestone,.111)
    beam([s*x,y+.076,z],[s*u,v+.076,z],.146,white,.071)
   }
  }
  box(0,3.48,3.493,2.817,.123,.211,white)
  for(const s of sides){
   disc(s*.868,3.842,3.536,.151,limestone,14)
   disc(s*.868,3.842,3.541,.093,white,12)
  }
  disc(0,4.189,3.546,.481,limestone,24)
  disc(0,4.189,3.552,.418,white,24)
  disc(0,4.189,3.561,.361,verdigris,24)
  star(0,4.189,3.579,.337)
 }
 function star(x,y,z,r){
  const pt=(j,q)=>[x+r*q*sin(j*PI/8),y+r*q*cos(j*PI/8),z]
  for(let i=0;i<8;i++)face(gold,pt(2*i-1,.389),pt(2*i,1),pt(2*i+1,.389),[x,y,z+.031])
 }

 function lantern(y,r,h,central){
  ring(0,y-.057,0,r*1.113,.169,limestone,ST)
  ring(0,y+.094,0,r,h-.164,white,PL)
  ring(0,y+h-.277,0,r*1.037,.142,ivory,PL,r*1.086)
  ring(0,y+h-.141,0,r*1.117,.111,white,PL)
  ring(0,y+h-.032,0,r*1.131,.064,central?bronze:verdigris)
  around(8,()=>{
   const w=r*(central?.359:.412),d=r*octagon
   arch(0,y+h*.176,d+.006,w,.574*h,limestone,ink)
   if(central){
    const t=y+h*.176
    for(const s of sides)box(s*w*.246,t,d+.074,.031,.913,.031,ivory)
    box(0,t+.494,d+.074,w,.041,.046,ivory)
    box(r*.371,y+.094,d,.149,h-.319,.147,ivory,PL)
    box(r*.371,y+h-.415,d,.239,.129,.232,limestone)
   }
  })
 }

 function belfry(){
  ring(0,.154,0,1.326,.372,basalt,RU)
  ring(0,.489,0,1.274,.174,ivory,ST)
  for(const [y,h,r] of [[.622,2.639,1.182],[3.254,2.059,.987],[5.298,1.864,.82]]){
   const open=y>5,d=r*octagon,w=r*.727
   if(!open)ring(0,y,0,r,h,turquoise,PL)
   ring(0,y,0,r*1.088,.178,white,PL)
   ring(0,y+h-.341,0,r*.998,.175,ivory,PL,r*1.113)
   ring(0,y+h-.166,0,r*1.133,.118,white,PL)
   ring(0,y+h-.052,0,r*1.14,.093,emerald,PL,r*.924)
   around(8,i=>{
    if(open){
     box(w*.507,y+.097,d,.16,h-.393,.186,turquoise,PL)
     for(const s of sides)beam([s*.27,y+h-.695,d],[0,y+h-.296,d],.084,white)
    }else if(y<1&&!(i%4)){
     arch(0,y+.066,d+.006,.694,1.966,white,oak,true)
     stairs(0,d+.066,y+.066,.919,.947,4,limestone)
    }else{
     arch(0,y+h*.271,d+.011,w*.541,h*.447,white,ink)
     disc(0,y+.366,d+.047,.178,ivory,12)
     star(0,y+.366,d+.067,.139)
    }
    box(.403*r,y+.132,d+.053,.107,h-.411,.106,white,PL)
    box(.403*r,y+.156,d+.053,.153,.151,.147,ivory,ST)
    box(.403*r,y+h-.488,d+.053,.173,.172,.143,white,PL)
   })
  }
  bell(0,6.784,0,.544)
  ring(0,7.144,0,.836,.252,white,PL,.699)
  crown(7.355,.884,1.613,true,.973)
 }
}
