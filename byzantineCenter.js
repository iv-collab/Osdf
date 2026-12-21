// The citizen's court faces +Z. The central arcade and the sheepfold keep
// their places when the timber market is enlarged into the imperial manor.
export function byzantineCenter(k,level=1){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,rand,smoke,LO,WO,RU,PA,BL,SL,TH,ST,team,arch,pennant,hanging,stairs,cypress,hay,
  TI,CI,PL,BR,bouquet,oval,fence}=k
 const {PI,sin,cos,abs}=Math,T=2*PI,sides=[-1,1]
 const upper=level>=2,royal=level>=3,crown=level>=4
 const white='#fff1cc',ivory='#ffefd7',ochre='#e4ac65',cream=upper?'#ffebc5':'#ffd797',chalk='#f2d6a5',sun='#ffe269',gold='#ecaa32',slate='#344358',ink='#291d23',
  wood='#825032',oak='#ad6a32',dark='#4c322a',iron='#463c3b',brass='#ce8e3f',brick='#c9663e',blue='#163b6b',teal='#2b8891',soil='#9d754a',
  shingle=royal?'#28868b':upper?'#57758f':'#658080',trim=royal?gold:chalk,course=royal?gold:brick
 const line=(a,b,w=.055,c=dark,t=BL)=>beam(a,b,w,c,w,t)
 const point=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
 const H=2.558,top=H+(upper?2.081:0)
 function mosaic(x,y,z,w,h,ornate=royal){
  box(x,y,z,w,h,.064,team,BL,.69,1.14)
  for(const a of [y,y+h-.032])box(x,a,z+.024,w,.036,.053,trim)
  if(ornate){
   const n=Math.max(1,Math.round(w/(1.633*h))),span=w/n
   for(let i=0;i<n;i++){
    const Q=(u,v,r=0)=>[x-w*.5+(i+u)*span,y+h*v,z+.037+r]
    face(i%2?white:gold,Q(.059,.5),Q(.5,.126),Q(.941,.5),Q(.5,.874))
    face(i%2?teal:blue,Q(.241,.5,.006),Q(.5,.278,.006),Q(.759,.5,.006),Q(.5,.721,.006))
   }
  }
 }
 // Genuine openings: faces on each side of the arch, the underside of
 // every voussoir and the spandrels above, with no plane across the void.
 function colonnade(w,h,n,deep,balcony=false,gate=false){
  const step=w/n,t=gate?.323:.184,r=(step-t)*.5
  const Y=h-r-(gate?.424:.332)
  for(let i=0;i<=n;i++){
   const x=-w/2+i*step
   const m=gate?t+.21:t+.063
   if(gate||!i||i===n){
    box(x,0,0,m,Y,deep,cream,ST)
    for(const a of [0,Y-.125])box(x,a,0,m+.084,.136,deep+.096,trim,ST)
    if(gate)for(const y of [.29,Y-.284])box(x,y,0,m+.046,.092,deep+.036,course)
   }else{
    box(x,0,0,t+.114,.18,deep+.089,ivory,ST)
    tube(x,.174,0,t*.685,.098,t*.535,trim,PL,9)
    tube(x,.265,0,t*.538,Y-.504,t*.478,white,PL,9)
    tube(x,Y-.24,0,t*.493,.073,t*.658,gold,BL,9)
    tube(x,Y-.169,0,t*.656,.077,t*.92,cream,ST,8)
    box(x,Y-.096,0,t+.184,.099,deep+.147,white)
   }
  }
  for(let i=0;i<n;i++){
   const x=-w*.5+(i+.5)*step,N=gate?13:11
   for(let j=0;j<N;j++){
    const a=PI*j/N,b=PI*(j+1)/N
    const q=(ang,R,z)=>[x+R*cos(ang),Y+R*sin(ang),z]
    const over=ang=>[x+step*.5*cos(ang),h,deep*.5]
    const F=deep*.5,R=r+(gate?.16:.083)
    face(chalk,q(a,r,-F),q(a,r,F),q(b,r,F),q(b,r,-F),ST,.484,.811)
    for(const d of sides){
     const u=d*F
     face(cream,q(a,r,u),q(b,r,u),[over(b)[0],h,u],[over(a)[0],h,u],PL,.81,1)
     const A=a+.009,B=b-.009,cap=R+(j*2+1===N?.067:0)
     face(j%2?(royal?gold:brick):white,q(A,r,u+d*.019),q(A,cap,u+d*.019),q(B,cap,u+d*.019),q(B,r,u+d*.019),ST,.844,1.155)
     face(team,q(a,R+.024,u+d*.033),q(a,R+.077,u+d*.033),q(b,R+.077,u+d*.033),q(b,R+.024,u+d*.033))
    }
   }
   for(const d of sides){
    const s=d*step*.5
    face(cream,[x+d*r,Y,deep*.5],[x+s,Y,deep*.5],[x+s,h,deep*.5],null,PL)
    face(cream,[x+d*r,Y,-deep*.5],[x+s,Y,-deep*.5],[x+s,h,-deep*.5],null,PL)
   }
   if(balcony){
    box(x,.386,.033,step,.066,.132,gold)
    for(let b=1;b<7;b++)tube(x-step*.5+b*step/7,.014,.026,.057,.363,.04,white,PL,6)
   }
  }
  box(0,h-.107,0,w+t+.12,.121,deep+.186,ivory,ST)
  mosaic(0,h-.222,deep*.5+.064,w+t,.182,upper)
 }
 // Lead-capped tile ridges and a sweep of darker half-round courses.
 // Split the roof into offset lengths to preserve the texture's texel size.
 function roof(x,y,z,w,d,r,round=!upper){
  const A=w*.5+.192,D=d*.5+.177,row=round?8:4
  local(x,y,z,0,()=>{
   const p=(u,v,q=0)=>[u,r*(round?sin(v*PI*.5):v)+q,D*(round?cos(v*PI*.5):1-v)]
   box(0,-.181,0,2*A-.141,.149,2*D-.139,trim,ST)
   box(0,-.06,0,2*A,.109,2*D,royal?gold:dark)
   for(const side of sides)local(0,0,0,side===1?0:PI,()=>{
    const N=Math.ceil(A/.97)
    for(let j=0;j<row;j++)for(let i=0;i<N;i++){
     const a=j/row,b=(j+1)/row,U=(i/N*2-1)*A,V=((i+1)/N*2-1)*A
     face(shingle,p(U,a),p(V,a),p(V,b),p(U,b),SL,.712+rand()*.134,1.296)
     if(j&&j%2===0)line(p(U,a,.011),p(V,a,.011),.033,royal?'#8fc5ad':'#92a7a5')
    }
    const Np=Math.ceil(w/.388)
    for(let j=0;j<=Np;j++){
     const X=(j/Np-.5)*(w-.044)
     box(X,-.187,D-.032,.121,.109,.137,white,PL)
    }
    for(const s of sides)for(let j=0;j<(round?8:1);j++){
     const a=round?j/8:0,b=round?(j+1)/8:1,X=s*(A-.056)
     const q=v=>[X,p(X,v)[1],p(X,v)[2]]
     const f=v=>[X,-.016,p(X,v)[2]]
     face(cream,f(a),f(b),q(b),q(a),PL)
     line(p(s*A,a,.032),p(s*A,b,.032),.099,trim)
     line(q(a),q(b),.106,course)
    }
   })
   box(0,r-.021,0,w+.542,.114,.161,royal?gold:shingle,SL)
   for(const d of sides){
    tube(A*d,r+.051,0,.089,royal?.271:.11,.026,trim,BL,8)
    if(royal)oval(A*d,r+.325,0,.062,.074,.062,sun,6,3)
   }
  })
 }
 function gallery(x,z,w,d,n,height,a=0){
  local(x,0,z,a,()=>{
   const y=.239,D=d*.5
   box(0,-.537,0,w+.239,y+.537,d+.295,'#b1916e',ST)
   box(0,y,-.294,w,height-y,d-.588,cream,upper?ST:PL)
   for(const s of sides){
    local(s*w*.5,0,-.307,s*PI*.5,()=>{
     const W=d-.563
     for(const u of upper?[.692,H+.452]:[.692]){
      for(let j=0;j<2;j++)arch((j-.5)*W*.487,u,0,.379,.891,white,'#322837')
      if(royal)box(0,u+1.031,0,W,.072,.077,brick,BR)
     }
     mosaic(0,H-.283,.017,W,.196)
     if(upper)mosaic(0,height-.41,.019,W,.258)
    })
   }
   local(0,0,-D,PI,()=>{
    for(let b=0;b<n;b++){
     const X=(b+.5-n*.5)*w/n
     for(const Y of upper?[.652,H+.428]:[.652]){
      for(const q of sides)arch(X+.242*q,Y,0,.298,.911,white,'#322837')
     }
    }
    mosaic(0,H-.364,.026,w,.243)
    if(upper)mosaic(0,height-.381,.026,w,.251)
    for(const s of sides)box(s*(w/2-.117),.206,0,.239,height-.22,.22,white,ST)
   })
   for(const b of upper?[0,1]:[0]){
    const Y=b?H+.06:y,h=b?height-H-.06:H-y
    for(let j=0;j<n;j++){
     const X=(j+.5-n*.5)*w/n
     if(!b)arch(X,Y+.029,D-.586,.942,1.87,ochre,dark,true)
     else for(const s of sides)arch(X+s*.263,Y+.29,D-.586,.327,1.064,ivory,'#322837')
    }
    if(b)box(0,H-.047,D*.5,w+.382,.129,D+.177,white,ST)
    local(0,Y,D-.054,0,()=>colonnade(w,h,n,.228,b===1))
   }
   roof(0,height,0,w,d,upper?.866:1.074)
  })
 }
 // A polygonal drum and two different gilding patterns. The ribs and
 // overlapping scales follow a meridian so they catch the low western sun.
 function dome(x,y,z,R,H,grand){
  local(x,y,z,0,()=>{
   const base=grand?1.342:.807,N=grand?16:10
   tube(0,0,0,R*.954,base,R*.954,cream,ST,N)
   tube(0,base-.29,0,R,.201,R,team,PL,N)
   tube(0,base-.09,0,R*1.058,.096,R*1.046,gold,BL,N)
   for(let j=0;j<N;j++)local(0,0,0,(j+.5)*T/N,()=>{
    const A=R*.954*cos(PI/N)
    if(grand){
     arch(0,.224,A,.221,.724,ivory,'#322837')
     box(-.281,.013,A-.034,.102,1.083,.112,white,ST)
     disc(0,base-.188,A+.077,.058,gold,8)
    }else{
     box(0,.182,A,.172,.266,.067,blue)
     disc(0,.448,A+.036,.085,blue)
    }
   })
   const rings=grand?9:5
   function V(a,t,v=0){
    const phi=1.547*t
    return point(a,R*cos(phi)*(1+.059*sin(T*t))+v,base+H*sin(phi))
   }
   for(let i=0;i<rings;i++){
    const u=i/rings,v=(i+1)/rings,teeth=N*2
    for(let j=0;j<teeth;j++){
     const a=T*(j+(i%2)*.5)/teeth,b=a+T/teeth
     const c=grand?['#ffbf35','#ffdb62','#f5bd42','#e99b1c','#ffd048'][(j*19+i)%5]:j%3?'#329291':'#54a39d'
     face(c,V(a,u),V(b,u),V(b,v),V(a,v),grand?BL:CI,.668,1.32)
    }
    for(let j=0;j<N;j++){
     const a=T*j/N
     line(V(a,u,.014),V(a,v,.014),grand?.049:.035,j%3?gold:sun)
    }
   }
   tube(0,base+H-.093,0,R*.171,.125,R*.067,gold,BL,12)
   oval(0,base+H+.089,0,.089,.092,.089,sun,8,4)
   if(grand){
    box(0,base+H+.141,0,.061,.783,.078,gold)
    box(0,base+H+.607,0,.467,.078,.073,sun)
    for(const s of sides)box(s*.235,base+H+.555,0,.037,.178,.085,gold)
    oval(0,base+H+.967,0,.061,.086,.061,gold,7,3)
   }else tube(0,base+H+.147,0,.068,.294,0,gold,BL,7)
  })
 }
 function brazier(x,y,z){
  tube(x,y,z,.127,.267,.079,iron,BL,8)
  tube(x,y+.242,z,.08,.134,.192,brass,BL,8)
  tube(x,y+.374,z,.198,.064,.196,iron,BL,8)
  animated('lamp',x,y+.428,z,()=>{
   tube(0,0,0,.137,.41,0,'#ff912a',BL,6)
   for(let j=0;j<4;j++)tube(.083*sin(j*1.64),0,.083*cos(j*1.64),.072,.243,0,'#fff093',BL,6)
  })
 }
 function wall(x,z,w,a){
  local(x,0,z,a,()=>{
   const h=royal?.872:.678
   box(0,-.242,0,w,h+.242,.286,cream,ST)
   box(0,h-.151,0,w,.091,.312,team)
   box(0,h-.063,0,w,.129,.367,chalk,ST)
   box(0,h+.062,0,w,.047,.398,course)
   const n=Math.ceil(w/2.112)
   for(let j=0;j<=n;j++){
    const X=w*((j/n)-.5)
    box(X,.076,0,.327,h+.044,.412,white,ST)
    box(X,h+.121,0,.391,.078,.469,trim)
    if(royal)tube(X,h+.198,0,.214,.127,0,teal,SL,4,.785)
   }
  })
 }
 // A covered postern across the gate at the east end of the guild hall.
 function gatehouse(){
  const h=upper?2.611:2.331,H=h+(upper?1.227:0)
  local(4.052,0,-.469,PI*.5,()=>{
   colonnade(1.891,h,1,1.778,false,true)
   for(const s of sides)local(s*1.019,0,0,s*PI*.5,()=>{
    box(0,h-1.024,0,1.774,1.025,.388,cream,ST)
    mosaic(0,h-.291,.237,1.769,.221)
    arch(0,.334,.231,.659,1.328,ivory,'#322837')
   })
   box(0,h,0,2.567,.208,2.008,white,ST)
   if(upper){
    box(0,h+.163,0,2.34,H-h-.151,1.853,cream,ST)
    for(let i=0;i<4;i++)local(0,h,0,i*PI*.5,()=>{
     const D=i%2?1.171:.928,W=i%2?1.865:2.361
     for(const s of sides)arch(s*W*.148,.29,D,.271,.566,white,'#322837')
     mosaic(0,.952,D+.028,W,.197)
    })
   }
   roof(0,H+.193,0,2.386,1.873,.738)
   if(crown)dome(0,H+.538,0,.858,.665,false)
   else pennant(0,H+.919,0,1.598)
   for(const s of sides)hanging(s*1.011,h-.082,1.014,.422,1.042)
  })
 }
 function lampPost(s){
  const x=s*1.012,z=4.394,h=royal?1.785:1.425
  box(x,0,z,.537,h,.594,cream,ST)
  for(const a of [.119,h-.175,h])box(x,a,z,.601,.095,.647,a===h?white:course,ST)
  box(x,h-.324,z,.571,.135,.623,team)
  brazier(x,h+.083,z)
 }
 function amphora(x,z,H,C,y=.058){
  local(x,y,z,0,()=>{
   const A=.284*H
   tube(0,0,0,A*.385,H*.083,A*.426,C,PL,9)
   tube(0,H*.083,0,A*.412,H*.492,A,C,PL,9)
   tube(0,H*.575,0,A,H*.223,A*.468,C,PL,9)
   tube(0,H*.789,0,A*.466,H*.176,A*.408,C,PL,9)
   tube(0,H*.956,0,A*.565,H*.061,A*.527,ochre,PL,9)
   tube(0,H*1.018,0,A*.411,.008,A*.411,dark,BL,9)
   for(const s of sides){
    line([s*.086*H,.889*H,0],[s*.304*H,.867*H,0],.047,C)
    line([s*.304*H,.867*H,0],[s*.24*H,.647*H,0],.044,C)
   }
   for(const t of [.504,.572])tube(0,t*H,0,A*(t+.44),.029,A*(t+.46),white,BL,9)
  })
 }
 function drape(x,y,z,w,d,a,C){
  local(x,y,z,a,()=>{
   for(const s of sides){
    box(w*.46*s,-y,0,.074,y+.145,.081,dark,WO)
    box(w*.46*s,-y,d,.073,y-.334,.079,oak,WO)
    tube(w*.46*s,-.339,d,.057,.127,0,gold,BL,6)
   }
   box(0,-.519,d,w,.072,.077,dark)
   const N=9
   for(let i=0;i<N;i++){
    const q=(j,t)=>[w*((i+j)/N-.5),-.471*t-.217*sin(PI*t)+.023*sin(PI*j),t*(d+.074)]
    const c=i%2?ivory:C
    for(let j=0;j<5;j++)for(const u of [0,.5])face(c,q(u,j/5),q(u+.5,j/5),q(u+.5,(j+1)/5),q(u,(j+1)/5),PL,.938,1.131)
    const p=(j,h)=>[q(j,1)[0],-.469-h,d+.079]
    face(c,p(0,0),p(1,0),p(1,.144),p(0,.144))
    face(c,p(0,.144),p(1,.144),p(.5,.223),null)
    face(gold,p(0,.084),p(1,.084),[p(1,.107)[0],-.578,d+.084],[p(0,.107)[0],-.578,d+.084])
   }
  })
 }
 function cart(){
  local(3.627,0,2.299,-.252,()=>{
   const r=.515
   for(const s of sides)local(s*.736,.578,0,s*PI*.5,()=>{
    const P=(a,b,Y=0)=>[b*sin(a),b*cos(a),Y]
    for(let j=0;j<16;j++){
     const a=j*PI/8,b=a+PI/8
     line(P(a,r),P(b,r),.076,iron)
     line(P(a,r-.041),P(b,r-.041),.08,oak)
     if(j%2===0)line(P(a,0),P(a,r-.069),.054,wood)
    }
    disc(0,0,.073,.114,wood,12);disc(0,0,.081,.065,brass,10)
   })
   box(0,.516,0,1.636,.124,.133,dark)
   box(0,.612,0,1.255,.148,1.779,oak,WO)
   for(const s of sides){
    for(const y of [.812,.974,1.136]){
     box(.591*s,y,0,.084,.144,1.784,oak,WO)
     box(0,y,.846*s,1.224,.144,.082,wood,WO)
    }
    for(const z of [-.808,.808,0])box(s*.645,.619,z,.077,.63,.091,dark,WO)
    line([s*.356,.611,.217],[s*.429,.132,2.011],.083,wood,WO)
   }
   local(0,.702,0,0,()=>{
    for(const s of sides)for(const d of sides)barrel(s*.276,d*.376,.665)
    barrel(0,0,.536)
   })
  })
 }
 // The shoulders stay planted while heads dip from a neck joint. Each animal
 // has its own phase in the building animation clock.
 function ewe(x,z,d,paint){
  local(x,0,z,0,()=>{
   const fleece=paint?'#eee0bc':white
   for(const a of sides)for(const b of sides){
    const X=a*.166,Z=b*.294
    line([X,.181,Z],[X,.437,Z+.033*a],.09,ivory)
    line([X,.061,Z],[X,.211,Z],.081,dark)
    oval(X,.45,Z,.114,.169,.152,fleece,5,3)
   }
   oval(0,.518,0,.307,.294,.512,fleece,10,5)
   for(let j=0;j<14;j++){
    const a=2.431*j,v=-.337+.055*j
    oval(.217*sin(a),.552+.154*cos(a),v,.122,.125,.132,j%2?white:fleece,5,3)
   }
   oval(0,.463,-.476*d,.09,.158,.087,fleece,5,3)
   animated('graze',0,.57,.388*d,()=>{
    local(0,0,0,d>0?0:PI,()=>{
     oval(0,.02,.157,.181,.206,.253,fleece,8,4,.081)
     oval(0,-.076,.267,.151,.172,.181,ink,8,4,.32)
     for(const a of sides){
      oval(a*.178,.027,.218,.088,.048,.103,dark,5,3,.18)
      oval(a*.111,-.037,.389,.022,.021,.022,ivory,5,3)
      oval(a*.114,-.037,.403,.016,.018,.016,iron,5,3)
     }
     box(0,-.148,.424,.141,.067,.041,'#745046')
    })
   })
  })
 }
 function hen(x,z,d,c){
  local(x,0,z,d,()=>{
   for(const a of sides)line([a*.048,.053,0],[a*.063,.227,.028],.026,gold)
   oval(0,.258,0,.129,.114,.206,c,7,4,.066)
   for(const a of sides){
    oval(a*.092,.264,-.041,.062,.078,.147,c,6,3,.257)
    oval(a*.061,.338,-.171,.051,.056,.134,c===ivory?ivory:teal,6,3,.762)
   }
   animated('peck',0,.246,.087,()=>{
    local(0,0,0,d,()=>{
     oval(0,.062,.068,.096,.159,.119,c,7,4,-.342)
     oval(0,.163,.114,.089,.092,.097,c,7,4)
     oval(0,.244,.082,.038,.06,.085,'#db3a20',6,3)
     oval(0,.151,.229,.032,.024,.062,gold,5,3)
     for(const s of sides)oval(s*.073,.181,.161,.015,.017,.016,ink,4,3)
    })
   })
  })
 }
 function pavement(){
  box(0,-.47,-.103,9.966,.52,9.229,royal?'#e7d6b7':'#d7b986',royal?PA:RU)
  for(const s of sides)box(s*1.173,.052,1.678,.11,.015,5.576,royal?team:chalk)
  if(royal){
   const N=32
   for(let i=0;i<N;i++){
    const a=T*i/N,b=T*(i+1)/N
    const q=(r,t)=>[r*sin(t),.066,1.53+r*cos(t)]
    face(i%2?teal:team,q(.972,a),q(.972,b),q(.822,b),q(.822,a))
    face(i%2?cream:gold,q(.823,a),q(.823,b),q(.705,b),q(.705,a))
    face(i%2?blue:brick,q(.701,a),q(.701,b),q(.123,a),null)
    face(i%2?blue:gold,q(.701,b),q(.123,b),q(.123,a),null)
   }
   tube(0,.063,1.53,.145,.012,.145,gold,BL,12)
  }else{
   for(let i=0;i<11;i++)for(let j=0;j<4;j++){
    const x=(j-1.5)*.527,z=4.02-.457*i
    box(x,.042,z,.508,.024,.454,rand()<.4?chalk:'#cbb285',PA)
   }
  }
  for(const s of sides){
   wall(s*3.011,4.27,3.737,0)
   wall(s*4.881,2.411,3.714,PI*.5)
   lampPost(s)
  }
  stairs(0,4.532,.076,1.963,.626,3)
  for(const s of sides){
   for(let i=0;i<3;i++)bouquet((1.68+1.41*i)*s,.032,4.514,!!i)
   bouquet(s*4.996,.023,1.231)
  }
 }
 pavement()
 // Two long ranges and an axial triple loggia step out toward the square.
 for(const s of sides)gallery(s*3.638,-3.186,2.399,2.894,2,top)
 gallery(0,-2.841,4.531,3.808,3,top+.363)
 stairs(0,-.798,.235,4.872,.581,3,ivory)
 gallery(-3.708,-.349,2.348,2.195,2,top,PI*.5)
 gatehouse()
 // The roofline and the ruler's insignia signal upgrades across the map.
 for(const s of sides){
  hanging(s*2.235,top+.186,-.756,.441,upper?1.269:.934)
  hanging(s*4.691,top-.209,-1.558,.351,1.024)
  if(royal)hanging(s*2.334,H-.202,-.748,.372,.97)
 }
 if(crown){
  dome(0,top+.814,-2.81,1.577,1.404,true)
  for(const s of sides)dome(s*3.59,top+.406,-3.173,.908,.78,false)
 }else{
  pennant(0,top+(upper?1.237:1.425),-2.839,upper?1.975:1.672)
  if(royal)for(const s of sides)dome(s*3.631,top+.383,-3.181,.833,.671,false)
 }
 if(royal||crown)pennant(-3.664,top+.832,-.451,1.618)
 // Vent and smoke over the west kitchen.
 box(-4.487,top-.043,-3.635,.363,1.349,.385,ochre,BR)
 box(-4.487,top+1.253,-3.635,.482,.149,.49,white)
 tube(-4.487,top+1.402,-3.635,.089,.081,.114,dark,BL,8)
 smoke(-4.487,top+1.492,-3.635,.64)
 // Shade the lambing yard and the ceramics stall.
 drape(-3.66,1.981,.935,2.273,1.089,0,team)
 drape(2.899,2.023,-1.621,1.264,1.214,0,upper?team:brick)
 fence(-2.346,.94,-2.346,2.751,.568,wood)
 fence(-2.347,2.745,-2.589,2.745,.563,wood)
 hay(-4.409,1.519,.558);hay(-4.333,2.05,.427)
 ewe(-3.068,1.973,1,true);ewe(-4.041,3.152,-1,false)
 cart()
 barrel(2.212,3.61,.71)
 crate(1.671,3.493,.442)
 for(let j=0;j<5;j++)amphora(2.402+.391*(j%3),-.793+.411*(j%2),.553+rand()*.253,j%3?brick:ochre)
 amphora(-1.697,.672,.797,brick)
 amphora(-1.921,1.079,.51,ochre)
 hen(-1.788,2.418,.486,ivory)
 hen(1.564,1.18,-.942,'#ce5825')
 hen(1.917,2.508,.234,ivory)
 cypress(-4.426,0,3.827,upper?2.708:1.963,.377)
 cypress(4.543,0,3.849,2.067,.309)
 if(upper)for(const d of sides){
  cypress(d*4.966,0,-1.837,royal?3.381:2.592,.311)
  bouquet(d*4.935,.018,-2.343)
 }
}
