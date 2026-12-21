// The clan's smaller plots use the same local +Z entry and atlas as its hall.
// Keep the eaves as the widest points. buildings.js fits them to the map lot.
export function fjordHouse(kind,kit){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,rand,smoke,LO,WO,RU,BL,TH,team,hay}=kit
 const {sin,cos,PI}=Math,ends=[-1,1]
 const tar='#3f302c',fir='#725042',ash='#a9825c',pine='#bb9269',rope='#dcaf73'
 const iron='#3c4248',steel='#bfc9c7',rust='#982317',red='#c73527',linen='#fbe2ab',brass='#e6ac58'
 const moss=['#72704c','#72624c','#928756','#736f54','#807950']
 const shakes=['#947660','#817365','#78665a','#69594a','#8e7c68','#847161']
 const pick=colors=>colors[Math.floor(rand()*colors.length)]
 const log=(a,b,w,c=fir)=>beam(a,b,w,c,w,WO)
 const stake=(x,z,h,w=.15,c=fir)=>box(x,-.22,z,w,h+.22,w,c,WO)
 const band=(x,y,z,w,c=rope)=>box(x,y,z,w,.071,w,c)

 // Quartered shields on gables and weapon stands. The rim and the domed
 // boss have their own silhouette, even in the overhead view.
 function shield(x,y,z,r,field=red){
  disc(x,y,z,r,tar,16)
  disc(x,y,z+.012,r*.955,brass,16)
  const p=(j,d,t)=>[x+cos(j*PI/8)*d*r,y+sin(j*PI/8)*d*r,z+t*r+.022]
  for(let j=0;j<16;j++){
   face(j%8<4?field:linen,p(0,0,0),p(j,.884,0),p(j+1,.884,0))
   face(j<7?steel:iron,p(j,.263,.015),p(j+1,.263,.015),p(0,0,.26))
  }
 }

 // Coursed split shingles. A dark exposed cut edge separates the courses.
 // Signs are chosen to keep the roof normals facing up in both renderers.
 function courses(p,rows,n,s){
  for(let i=0;i<rows;i++){
   const a=i/rows,b=(i+1)/rows
   for(let j=0;j<n;j++){
    const u=s*(1-2*j/n),v=s*(1-2*(j+1)/n),h=.053+rand()*.04
    const l=p(b,u,h),r=p(b,v,h)
    face(pick(kind==='cot'?moss:shakes),l,r,p(a,v),p(a,u),kind==='cot'?TH:WO,1.14,.72)
    face(tar,l,p(b,u,-.012),p(b,v,-.012),r,WO)
   }
  }
 }

 // Warped wool held down by a spar at each edge, with broad contrasting
 // weft stripes and a woven border at each end.
 function cloth(p,s,n){
  const at=(t,u)=>p(t,u,.169+.03*cos(u*PI*3.5)+.032*sin(t*PI*2))
  for(let j=0;j<8;j++){
   const u=s*(1-j/4),v=u-s/4
   for(let k=0;k<n;k++){
    const a=k/n,b=(k+1)/n
    const c=j===0||j===7?rust:k%2?linen:kind==='cot'?team:red
    face(c,at(b,u),at(b,v),at(a,v),at(a,u),TH,1.08,.96)
   }
   for(const t of [0,1])log(at(t,u),at(t,v),.06,rope)
  }
 }

 // Oak rack with stockfish suspended tail-up in the sea air.
 function dryingRack(x,z){
  local(x,0,z,-.11,()=>{
   for(const s of ends){
    for(const j of ends)log([s*.74,-.08,j*.33],[s*.74,1.71,-j*.057],.098)
    band(s*.74,1.48,0,.16)
   }
   log([-.98,1.48,0],[.98,1.48,0],.1,ash)
   for(let j=-2;j<=2;j++){
    const x=j*.249,y=.62+rand()*.27
    log([x,1.54,0],[x,1.19,0],.026,rope)
    const p=(u,v)=>[x+u,v,.046]
    face(linen,p(0,y),p(.088,y+.2),p(0,1.22),p(-.088,y+.18),TH,.73,1)
    face(steel,p(0,1.18),p(.08,1.33),p(-.08,1.33))
   }
  })
 }

 function weapons(x,z,n){
  local(x,0,z,.08,()=>{
   const r=.48*n
   for(const s of ends){
    stake(s*r,0,1.48,.13,ash)
    band(s*r,1.31,0,.161)
    box(s*r,.02,0,.19,.156,.77,fir,WO)
   }
   for(const y of [.23,1.17])box(0,y,0,r*2+.18,.135,.119,fir,WO)
   for(let j=1;j<3*n;j++){
    const u=-r+j*.32,h=1.94+rand()*.54
    log([u,.12,.19],[u,h,.04],.055,pine)
    tube(u,h-.05,.04,.083,.32,0,steel,BL,4)
   }
   for(let j=0;j<n;j++)shield(-r+.48+j*.96,.808,.29,.45,j%2?team:red)
  })
 }

 function cabin(){
  const cot=kind==='cot',shed=kind==='shed',lodge=kind==='lodge',war=kind==='barracks'
  const w=war?2.63:shed?2.04:2.22,d=war?2.91:shed?2.02:2.57
  const peak=war?4.44:lodge?4.01:shed?3.11:3.74,eave=war?1.32:lodge?.98:shed?.53:.29
  const wall=w*.85,front=d-.39
  local(0,0,shed?-.58:war?-.53:0,0,()=>{
   box(0,-.27,0,wall*2,.53,front*2,'#897a67',RU)
   box(0,.17,0,wall*2,eave-.07,front*2,ash,LO)
   for(const s of ends){
    const p=(t,u,h=0)=>[s*w*t,eave+(1-t)*(peak-eave)+.08*u*u-.14*sin(t*PI)+h,u*d]
    courses(p,6,9,s)
    if(!shed){
     // The dyed covers leave the planking visible along the eaves.
     const reach=cot?.503:lodge?.64:.84,width=war?.84:lodge?.42:.62
     cloth((t,u,h)=>p(t*reach,u*width,h),s,war?7:cot?3:5)
    }
    log(p(1,-1),p(1,1),.177,tar)
    log(p(.957,-1,.081),p(.957,1,.081),.062,ash)
    for(const u of [-1,0,1]){
     const z=u*d+s*.06
     // Crossed gable rafters are lashed together beyond the ridge.
     log([s*w*1.013,eave+.09,z],[-s*w*.169,peak+.73,z],.15,tar)
     log([-s*w*.117,peak+.56,z],[-s*w*.145,peak+.65,z],.17,pine)
    }
    if(lodge||war){
     for(let j=-1;j<=1;j++){
      const z=front*j*.79
      log([s*(wall+.24),-.11,z],[s*(wall-.16),1.58,z],.154)
     }
    }
    local(0,0,s*front,s<0?PI:0,()=>{
     face(ash,[-wall,eave,0],[wall,eave,0],[0,peak-.15,0],null,WO,.78,.39)
     for(const side of ends){
      log([side*wall,eave,.054],[0,peak-.15,.054],.13)
      stake(side*wall,0,eave+.14)
     }
     box(0,2.1,.063,1.64,.16,.15,fir,WO)
     shield(0,2.49,.18,shed?.23:war?.52:.375,war?team:lodge?rust:red)
    })
   }
   log([0,peak+.117,-d-.31],[0,peak+.117,d+.31],.214,ash)
   for(const s of ends)band(0,peak+.086,s*(d+.199),.254)
   // A shadowed plank door and two steps remain human-sized on small plots.
   box(0,.2,front+.082,1.29,1.93,.128,'#211b1a')
   for(let i=-2;i<3;i++)box(.19*i,.23,front+.148,.18,1.808,.037,i%2?fir:'#694536',WO)
   for(const s of ends){
    stake(s*.64,front+.191,2.09,.176,pine)
    band(s*.64,1.89,front+.191,.194,rust)
    box(0,1.1+s*.558,front+.172,.98,.088,.035,iron)
   }
   disc(.311,1.04,front+.214,.072,brass)
   box(0,-.13,front+.42,1.64,.25,.71,ash,WO)
   box(0,.106,front+.253,1.52,.118,.41,pine,WO)
   if(lodge||war){
    // Raised, slotted smoke hood above the central hearth.
    box(0,peak-.04,-.787,.596,.48,.8,tar,WO)
    for(const s of ends){
     box(s*.294,peak+.195,-.787,.041,.174,.67,'#241918')
     log([s*.371,peak+.401,-1.34],[s*.371,peak+.401,-.24],.106,pine)
    }
    box(0,peak+.45,-.787,.951,.105,1.19,fir,WO)
    smoke(0,peak+.545,-.787,.93)
   }
   if(cot){
    for(let i=0;i<3;i++)for(let j=i;j<3;j++){
     const x=-1.882+j*.303-i*.151,y=.196+i*.289
     log([x,y,front+.099],[x,y,front+.761],.267,fir)
     disc(x,y,front+.77,.117,pine,8)
    }
   }else if(shed)dryingRack(1.263,front+1.12)
   else if(war)weapons(-1.419,front+1.19,2)
   else barrel(-1.223,front+.461,lodge?.89:.679)
   if(war||shed)crate(war?1.27:-1.19,front+.624,.708)
   else if(!lodge)shield(1.018,.876,front+.195,.398,team)
   else hay(1.35,front+.518,.49)
  })
 }

 function lumber(){
  // Freshly sawn ends against the darker bark of the timber stack.
  for(let i=0;i<4;i++){
   for(let j=0;j<4-i;j++){
    const x=-1.988+(j+i*.5)*.479,y=.282+i*.42,z=1.89+rand()*.21
    log([x,y,-1.89],[x,y,z],.421,j%2?tar:fir)
    disc(x,y,z+.01,.215,pine,9)
    disc(x,y,z+.016,.159,ash,9)
    disc(x,y,z+.021,.113,rope,9)
   }
  }
  for(const x of [-2.32,-.22])stake(x,1.29,1.11,.144,ash)
  tube(1.47,-.15,2.053,.445,.758,.39,fir,WO,10)
  tube(1.47,.608,2.053,.39,.02,.39,rope,BL,10)
  log([1.44,.732,2.051],[.854,1.767,2.051],.093,pine)
  log([1.61,.841,2.051],[1.16,.602,2.051],.221,iron)
  crate(1.83,-.82,.748)
 }

 function quarry(){
  const mine=kind==='mine'
  for(let j=0;j<9;j++){
   const x=-2+j%3*.716,z=.13+Math.floor(j/3)*.769,h=.4+rand()*.48
   const c=mine?pick(['#675c51','#4d5254','#6e4840']):pick(['#a69b84','#837565','#706656'])
   tube(x,-.17,z,.477,h,.432,c,RU,6)
   tube(x,h-.17,z,.432,.21,.241,c,RU,6)
   if(mine)tube(x,h+.01,z,.172,.143,.098,steel,BL,5)
  }
  // Braced hoist with a swinging gravel bucket.
  const x=1.65,z=1.59
  stake(x,z,3.737,.27)
  for(const s of ends)log([x+s*.694,0,z],[x,1.41,z],.15,ash)
  log([x,2.045,z],[x,3.39,z+1.156],.165)
  log([x,3.443,z-.637],[x,3.443,z+1.706],.198,ash)
  band(x,3.524,z,.309)
  animated('wellBucket',x,3.452,z+1.422,()=>{
   log([0,0,0],[0,-1.493,0],.052,rope)
   for(const s of ends)log([0,-1.489,0],[s*.38,-1.974,0],.034,iron)
   tube(0,-2.62,0,.269,.682,.399,pine,WO,9)
   for(const h of [0,.5])tube(0,h-2.561,0,.305+h*.19,.074,.32+h*.19,iron,BL,9)
  })
 }

 function forge(){
  const x=-1.154,z=1.79
  tube(x,-.27,z,1.013,1.38,.796,'#796c61',RU,8)
  tube(x,1.08,z,.79,.124,.827,tar,RU,8)
  animated('lamp',x,1.15,z,()=>{
   tube(0,0,0,.6,.129,.582,'#e44411',BL,9)
   for(let i=0;i<8;i++){
    const a=PI*i/4
    tube(.293*cos(a),.108,.293*sin(a),.186,.27+.61*rand(),0,i%3?'#ff8b20':'#ffe292',BL,5)
   }
  })
  smoke(x,1.634,z,.88)
  box(1.19,-.19,2.044,.857,.823,.72,ash,WO)
  box(1.19,.61,2.044,.58,.365,.391,iron)
  box(1.19,.959,2.044,1.099,.19,.562,iron)
  box(1.19,1.137,2.044,1.093,.052,.553,steel)
  barrel(1.831,-.811,.879)
 }

 function market(){
  box(0,.098,1.747,3.04,.692,.815,fir,WO)
  box(0,.78,1.747,3.199,.128,.939,ash,WO)
  for(const j of [-1,0,1]){
   const x=j*1.017
   box(x,.88,1.747,.951,.166,.79,pine,WO)
   for(let i=0;i<6;i++)tube(x+(i%3-1)*.269,1.037,1.61+Math.floor(i/3)*.265,.137,.134+rand()*.094,.098,[red,'#e7b237','#93ab4c'][j+1],BL,6)
  }
  crate(-2.082,1.718,.682)
  barrel(2.011,1.78,.803)
  dryingRack(-.778,-.279)
  for(let j=-1;j<2;j++)crate(.79+j*.683,-1.49,.633)
 }

 function yard(){
  switch(kind){
   case 'lumber':return lumber()
   case 'mine':case 'quarry':return quarry()
   case 'forge':return forge()
   case 'market':return market()
   case 'armoury':
    weapons(0,2.1,3)
    crate(-1.51,-.883,.79)
    return
   case 'archery':
    crate(.29,-.593,.718)
    barrel(-.707,-.551,.864)
    for(const s of ends){
     const x=s*1.338,z=s>0?1.438:2.156
     for(const side of ends)log([x+side*.539,0,z],[x,1.886,z],.145,ash)
     log([x,.07,z-.788],[x,1.776,z],.134)
     for(let i=0;i<5;i++)disc(x,1.303,z+.171+i*.017,.711-.143*i,[tar,linen,red,linen,red][i],18)
     log([x+.081,1.3,z+.24],[x-.154,1.417,z+1.006],.044,tar)
    }
    return
   case 'stable':
    for(const s of ends){
     for(const z of [1.328,2.543])stake(s*2.087,z,1.171)
     for(const y of [.433,.942])box(s*2.087,y,1.271,.112,.129,2.792,ash,WO)
    }
    for(const y of [.433,.942])box(0,y,2.543,4.333,.129,.112,ash,WO)
    box(0,.08,-1.546,4.217,.526,.665,fir,WO)
    box(0,.61,-1.546,4.186,.071,.603,rope,TH)
    hay(1.437,1.523,.632)
    hay(.64,1.819,.421)
    return
   case 'siege':
    // A cart on the trestles, with a second axle under the rafters.
    log([-1.14,.797,2.4],[1.14,.797,2.4],.155,tar)
    for(const s of ends){
     stake(s*.841,.541,.828,.15)
     box(s*.818,.731,1.586,.162,.213,2.436,ash,WO)
     log([s*.94,.824,1.69],[s*1.46,2.233,1.69],.141,pine)
    }
    for(let i=0;i<4;i++)box(0,.939,.621+i*.45,2.221,.103,.415,fir,WO)
    for(const x of [-.968,.968]){
     const at=(a,r)=>[x+sin(a)*r,.78+cos(a)*r,2.416]
     for(let i=0;i<12;i++){
      const a=i*PI/6
      log(at(a,.728),at(a+PI/6,.728),.135,pine)
      if(i%2===0)log(at(a,0),at(a,.728),.098,ash)
     }
     disc(x,.78,2.531,.178,iron)
    }
    log([-1.96,.687,-1.1],[1.96,.687,-1.1],.232,fir)
    for(const s of ends)stake(s*1.52,-1.1,.727,.198)
  }
 }

 // Open workshops have a log windbreak on the seaward side. The two
 // service aisles and the working yard face the village lane.
 function workshop(){
  const trade=kind==='market',stable=kind==='stable',mine=kind==='mine'
  const w=stable?3.14:mine?2.45:2.93,depth=mine?2.94:2.67,top=stable?3.79:mine?3.44:3.231
  const p=(t,u,h=0)=>[w*u,top-(top-1.434)*t+.107*u*u+h,.59-(depth+.59)*t]
  courses(p,5,11,1)
  box(0,-.213,-depth+.22,2*w-.61,1.806,.173,ash,LO)
  for(const s of ends){
   const x=s*(w-.359)
   stake(x,.262,top,.218)
   stake(x,-depth+.227,1.727,.212)
   log([x,.986,.262],[x,2.694,-1.051],.147,ash)
   log([x,top-1.161,.262],[x*.65,top-.179,.262],.159,ash)
   log(p(0,s,.028),p(1,s,.028),.174)
   for(const t of [.29,.644])log(p(t,s,.089),p(t,0,.089),.094,tar)
   band(x,top-.356,.262,.248)
  }
  box(0,top-.222,.299,2*w-.16,.192,.197,tar,WO)
  if(trade||stable){
   const front=trade?2.951:1.021
   const awning=(t,u,h=0)=>[w*.813*u,top-.861*t-.188*sin(PI*t)+.079*u*u+h,.311+(front-.311)*t]
   if(trade)cloth(awning,-1,5)
   else courses(awning,3,9,-1)
   for(const s of ends){
    stake(s*w*.813,front,top-.438,.134)
    log(awning(0,s,.128),awning(1,s,.128),.122)
    band(s*w*.813,top-.682,front,.181)
   }
   box(0,top-.842,front,1.73*w,.111,.115,ash,WO)
  }else if(kind==='archery'||kind==='armoury'){
   cloth((t,u,h)=>p(t*.826,u*.631,h),1,5)
   shield(0,top-.279,.539,.478,team)
  }
  // Split-plank apron beneath the work surfaces.
  for(let i=0;i<8;i++){
   box(0,-.139,-depth+.554+i*.311,2*w-.745,.172,.303,pick([fir,ash,tar]),WO)
  }
  yard()
 }

 if(['hut','lodge','shed','cot','barracks'].includes(kind))cabin()
 else workshop()
}
