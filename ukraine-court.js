// The Rada meets in a timber hall. The early manor shares its joinery,
// while the later Hetman's residence is a limewashed masonry court.
export function ukrainianCourt(key,era,kit){
 const {face,local,box,tube,disc,beam,animated,arch,stairs,bouquet,cypress,
        chimney,glazing,clockFace,oval,WO,LO,PL,SL,TI,ST,RU,BL}=kit
 const {PI:pi,sin,cos}=Math, sides=[-1,1]
 const rada=key==='council',palace=!rada&&era>=5
 const plaster='#fff5df',ivory='#ffefd0',sand='#ceb897',stone='#ab9783'
 const timber='#693924',oak='#ac6437',honey='#df9850',ink='#302428'
 const green='#267559',copper='#67b78e',gold='#ffd25c',brass='#bd7934'
 const russet='#b74f29',blue='#1169dd',yellow='#ffda25'
 const roof=palace?green:rada?'#78402d':russet

 // Both fields share their seam and deform together in the cloth shader.
 function standard(x,y,z,h){
  tube(x,y,z,.044,h,.027,timber,BL,7)
  tube(x,y+h,z,.081,.19,0,gold,BL,7)
  animated('flag',x,y+h-.035,z,()=>{
   const p=(u,v)=>[u*h*.69,h*(.028*sin(6*u)-.062*u-.22*v),0]
   for(let i=0;i<16;i++){
    const a=i/16,b=(i+1)/16
    face(blue,p(a,1),p(b,1),p(b,0),p(a,0),PL,1,1.3)
    face(yellow,p(a,2),p(b,2),p(b,1),p(a,1),PL,.95,1.26)
   }
  })
 }

 function arms(x,y,z,r){
  const pt=(a,b,t=0)=>[x+a*r,y+b*r,z+t]
  for(const s of sides){
   for(const [t,c] of [[1,gold],[.91,blue]]){
    const P=(u,v)=>pt(s*u*t,v*t,t===1?0:.009)
    face(c,P(0,-1),P(.81,-.43),P(.81,.88),P(0,.88))
   }
   const stem=[[0,-.7],[.3,-.24],[.18,.27],[.51,.59],[.51,-.29],[0,-.29]]
   for(let i=1;i<stem.length;i++){
    const p=j=>pt(s*stem[j][0],stem[j][1],.029)
    beam(p(i-1),p(i),.035,gold,.099*r)
   }
  }
  face(gold,pt(0,.71,.041),pt(.104,.4,.041),pt(0,-.71,.041),pt(-.104,.4,.041))
 }

 // Standing seams follow the break of slope from eave to ridge. Each
 // half of a hipped end uses the same profile as the long roof sheets.
 function cap(x,y,z,w,d,h,ridge,paint=roof){
  const W=w/2,D=d/2,shingle=palace?SL:TI
  const rim=palace?copper:timber
  box(x,y-.132,z,w,.135,d,palace?'#356c58':timber,WO)
  box(x,y-.051,z,w+.035,.058,d+.035,palace?copper:honey)
  for(const s of sides){
   const p=(k,t,side=false)=>{
    const a=W*(1-t)+ridge*t,b=D*(1-t)
    return [x+s*a*(side?1:k),y+h*(t===.27?.19:t),z+s*b*(side?-k:1)]
   }
   for(const side of [false,true]){
    const v=(k,t)=>p(k,t,side)
    face(paint,v(-1,0),v(1,0),v(1,.27),v(-1,.27),shingle,.84,1.1)
    face(paint,v(-1,.27),v(1,.27),v(1,1),side?null:v(-1,1),shingle,.84,1.22)
    beam(v(-1,.27),v(1,.27),.059,rim)
    const n=palace?Math.ceil((side?d:w)/.55):1
    for(let i=0;i<n;i++){
     const a=2*i/n-1,r=i?.026:.072
     beam(v(a,0),v(a,.27),r,rim)
     beam(v(a,.27),v(a,1),r,rim)
    }
   }
  }
  box(x,y+h-.037,z,ridge*2+.15,.107,.116,rim)
 }
 function spire(x,y,z,r,h){
  const column=[[1,0],[.74,.095],[.48,.29],[.43,.44],[.28,.53],[.19,.57],[.21,.66],[0,.91]]
  for(let i=1;i<column.length;i++){
   const [b,u]=column[i-1],[t,v]=column[i]
   tube(x,y+h*u,z,r*b,h*(v-u),r*t,i===5?gold:green,SL,8,pi/8)
   for(let j=0;j<8;j++){
    const p=(R,Y,m)=>{
     const a=(j+.5)*pi/4+m
     return [x+r*R*sin(a),y+h*Y,z+r*R*cos(a)]
    }
    face(copper,p(b,u,-.019),p(b,u,.019),p(t,v,.019),t?p(t,v,-.019):null)
   }
  }
  oval(x,y+h*.89,z,.094,.115,.094,gold,7,3)
  tube(x,y+h*.89,z,.039,h*.2,0,brass,BL,6)
 }
 function lantern(x,y,z){
  local(x,y,z,0,()=>{
   box(0,-.52,0,1.38,2.42,1.38,plaster,PL)
   for(const t of [.72,1.79])box(0,t,0,1.57,.14,1.57,sand,ST)
   for(let i=0;i<4;i++)local(0,0,0,i*pi/2,()=>{
    for(const s of sides){
     box(s*.618,.79,.69,.113,1.07,.108,palace?ivory:timber,WO)
     box(s*.618,1.68,.7,.172,.12,.166,palace?sand:honey)
    }
    clockFace(0,1.307,.707,.417)
   })
   box(0,1.937,0,1.61,.062,1.61,gold)
   spire(0,2,0,1.24,2.1)
  })
 }
 function entry(z,y){
  arch(0,y,z,1.26,1.88,palace?ivory:honey,timber,true)
  for(const s of sides){
   for(const h of [.28,.95]){
    const p=(x,Y)=>[s*(.312+x),y+h+Y,z+.104]
    face(oak,p(-.218,.182),p(0,-.047),p(.218,.182),p(0,.414),WO,.64,1.3)
    disc(.312*s,y+h+.182,z+.111,.072,brass,8)
   }
   box(s*.699,y,z+.08,.094,1.25,.126,palace?sand:oak,WO)
  }
 }
 function landing(z,w){
  box(0,-.31,z-.57,w+.52,1,1.22,stone,RU)
  box(0,.61,z-.57,w+.68,.126,1.32,palace?ivory:oak,palace?ST:WO)
  stairs(0,z,.723,w,1.52,6,palace?sand:stone)
  for(const s of sides){
   const x=s*(w/2+.033)
   for(let i=0;i<6;i++)box(x,-.088,z+(i+.5)*1.52/6,.237,1.01-i*.117,.274,stone,ST)
   beam([x,.945,z],[x,.271,z+1.543],.26,palace?ivory:oak,.135)
   for(const [d,h] of [[-.011,1.174],[1.489,.489]]){
    box(x,-.11,z+d,.362,h+.115,.37,palace?sand:timber,palace?ST:WO)
    box(x,h,z+d,.429,.113,.43,palace?ivory:honey)
    if(palace)oval(x,h+.248,z+d,.132,.179,.132,brass,7,4)
   }
  }
 }
 function sash(x,y,z,w,h,lit,formal=false){
  const trim=palace?ivory:timber
  box(x,y,z,w,h,.072,ink)
  glazing(x,y,z+.041,w,h,lit)
  for(const s of sides)box(x+s*(w/2+.033),y,z+.048,.084,h,.113,trim)
  box(x,y,z+.058,.035,h,.036,palace?ivory:honey)
  box(x,y+h*.63,z+.057,w,.039,.037,palace?ivory:honey)
  for(const a of [-.087,h])box(x,y+a,z+.057,w+.247,.089,.2,trim)
  if(formal){
   face(sand,[x-w*.68,y+h+.09,z+.114],[x+w*.68,y+h+.09,z+.114],[x,y+h+.292,z+.114],null,PL)
   for(const s of sides)beam([x+s*w*.72,y+h+.078,z+.156],[x,y+h+.29,z+.156],.128,ivory,.072)
   box(x,y-.238,z+.038,w+.064,.134,.04,sand,PL)
  }else if(!palace)for(const s of sides){
   box(x+s*w*.78,y,z+.025,w*.345,h,.076,'#356355',WO)
   for(const a of [.123,.8])box(x+s*w*.78,y+h*a,z+.079,w*.35,.055,.052,'#7f9977')
  }
 }
 function joinery(x,z,h){
  box(x,.65,z,.183,h-.65,.186,timber,WO)
  for(const y of [.72,h-.265]){
   box(x,y,z,.265,.182,.264,oak,WO)
   box(x,y+.159,z,.278,.043,.278,honey)
  }
  for(const s of sides)beam([x,h-.534,z],[x+s*.441,h-.061,z],.112,timber,.116,WO)
  disc(x,h-.272,z+.145,.072,gold,7)
 }
 function hall(){
  const X=rada?3.92:4.83,back=rada?-2.56:-2.92,front=1.1
  const depth=front-back,Z=(front+back)/2,width=2*X
  box(0,-.496,Z,width+.27,1.123,depth+.277,stone,RU)
  box(0,.569,Z,width+.283,.156,depth+.277,sand,ST)
  box(0,.715,Z,width,2.284,depth,plaster,PL,.67)
  for(let i=0;i<4;i++)local(0,0,Z,i*pi/2,()=>{
   const r=i%2?depth/2:X,z=i%2?X:depth/2
   for(const y of [.698,2.735])box(0,y,z,2*r+.168,.123,.16,timber,WO)
   for(const s of sides){
    box(s*(r-.06),.703,z,.181,2.28,.157,oak,WO)
    if(i%2)sash(s*.834,1.245,z,.581,.952,i===3)
    else{
     for(let k=0;k<2;k++)sash(s*(r-(.748+1.336*k)),1.214,z,.573,.995,k===1)
     box(s*(r-1.42),.678,z,.115,2.177,.131,timber,WO)
    }
   }
   if(i===2){
    entry(z,.728)
    stairs(0,z+.133,.736,1.586,1.221,5,stone)
    if(!rada)for(const s of sides)sash(s*1.72,1.214,z,.573,.995,s===1)
   }
  })
  entry(front,.735)
  const span=rada?3.75:3.206
  box(0,.253,1.6,span*2+.36,.49,1.19,oak,LO)
  box(0,.68,1.64,span*2+.406,.08,1.218,honey,WO)
  for(let i=-3;i<=3;i++)if(i!==0)joinery(i*span/3,2.063,2.89)
  for(const s of sides){
   for(const y of [.799,1.297])box(s*span*.667,y,2.11,span*.67,.096,.134,oak,WO)
   for(let j=1;j<=7;j++){
    const x=s*span*(1/3+j/12)
    box(x,.888,2.11,.07,.421,.067,timber)
    box(x,.987,2.109,.12,.167,.093,honey)
   }
   bouquet(s*(span-.51),.751,1.9)
   beam([s*.674,2.864,2.067],[s*1.6,2.078,2.065],.127,oak,.126,WO)
  }
  box(0,2.736,1.64,span*2+.47,.169,1.42,timber,WO)
  landing(2.191,rada?2.16:1.946)
  cap(0,2.983,Z,width+.926,depth+.89,1.979,X-1.19)
  // The lean-to runs into the main roof so the gallery stays dry.
  const A=span+.332
  face(roof,[-A,2.838,2.472],[A,2.838,2.472],[A,3.54,.56],[-A,3.54,.56],TI,.8,1.2)
  box(0,2.736,2.446,A*2,.115,.126,timber,WO)
  for(const s of sides){
   beam([s*A,2.844,2.471],[s*A,3.54,.56],.129,oak)
   for(let i=1;i<=5;i++)box(s*i*A/5,2.673,2.391,.095,.113,.291,honey)
  }
  // Carved tympanum of the council porch.
  const L=rada?1.83:1.46,peak=rada?4.681:4.283
  box(0,2.801,1.772,2*L,.27,1.266,oak,LO)
  face(plaster,[-L,3.06,2.403],[L,3.06,2.403],[0,peak,2.403],null,PL)
  for(const s of sides){
   const a=[s*(L+.195),2.93,2.64],b=[0,peak+.102,2.64]
   face(roof,a,[a[0],a[1],-.365],[0,b[1],-.365],b,TI,.92,1.19)
   beam(a,b,.203,timber,.154,WO)
   beam([s*(L+.216),2.901,2.757],[0,peak+.079,2.757],.053,honey,.054)
   beam([s*.74,3.074,2.463],[s*.74,peak-.639,2.464],.12,timber)
   beam([s*.722,3.442,2.475],[s*1.11,3.077,2.475],.065,oak)
  }
  box(0,3.033,2.457,L*2+.204,.122,.163,timber,WO)
  arms(0,rada?3.683:3.531,2.489,rada?.533:.426)
  chimney(X-1.227,3.563,Z-.652,1.71)
  if(rada){
   lantern(0,4.095,Z-.092)
   for(const s of sides)standard(s*(span-.226),2.77,2.307,1.665)
  }else{
   standard(0,4.91,Z,2.127)
   for(const s of sides){
    const x=s*3.896
    bouquet(x,.082,1.526)
    cypress(x+s*.508,.023,1.427,1.674,.28)
   }
  }
 }
 // Extrude the curved Cossack Baroque frontispiece as a shallow wall.
 // A projecting cornice follows every change of curvature and step.
 function pediment(z,y,width,height,crest){
  const half=width/2
  const outline=[[0,1],[.12,.984],[.23,.915],[.32,.793],[.36,.71],[.49,.71],
   [.49,.577],[.507,.486],[.566,.373],[.657,.307],[.77,.259],[.87,.246],[.87,.159],[1,.159]]
  for(const s of sides){
   for(let j=1;j<outline.length;j++){
    const [a,u]=outline[j-1],[b,v]=outline[j]
    const pt=(k,t,d=0,dy=0)=>[s*half*k,y+t*height+dy,z+d]
    if(a!==b){
     face(plaster,pt(a,0),pt(b,0),pt(b,v),pt(a,u),PL,.87,1.14)
     face(plaster,pt(a,0,-.268),pt(b,0,-.268),pt(b,v,-.268),pt(a,u,-.268),PL)
    }
    face(sand,pt(a,u),pt(b,v),pt(b,v,-.268),pt(a,u,-.268),ST)
    beam(pt(a,u,-.121),pt(b,v,-.121),.368,ivory,.093)
    beam(pt(a,u,-.121,.069),pt(b,v,-.121,.069),.405,green,.061)
   }
   for(const [x,h] of [[.958,.157],[.438,.71]]){
    box(s*half*x,y-.063,z-.133,.123,height*h+.12,.391,ivory)
    box(s*half*x,y+height*h+.034,z-.122,.21,.091,.368,sand)
    tube(s*half*x,y+height*h+.119,z-.122,.105,.27,.005,brass,BL,7)
   }
   const x=s*half*.677
   disc(x,y+height*.142,z+.03,.143,sand,12)
   disc(x,y+height*.142,z+.043,.09,ivory,11)
  }
  if(crest)arms(0,y+.444*height,z+.096,height*.364)
  else{
   disc(0,y+.438*height,z+.011,.327,sand,16)
   disc(0,y+.438*height,z+.031,.232,ink,16)
   box(0,y+.438*height-.232,z+.051,.041,.464,.043,ivory)
   box(0,y+.438*height,z+.051,.464,.041,.043,ivory)
  }
 }
 function column(x,z,h){
  box(x,.66,z,.312,.227,.332,ivory,ST)
  tube(x,.881,z,.132,h-.959,.11,ivory,PL,10)
  tube(x,h-.16,z,.117,.127,.188,sand,PL,10)
  box(x,h-.044,z,.379,.114,.379,ivory)
  box(x,h+.027,z,.13,.932,.354,plaster,PL)
 }
 // Open gallery with recessed doors, lit soffits and a full-depth vault.
 function vault(x,y,z,r){
  const n=14
  const v=(i,k,d=0)=>[x+k*cos(i*pi/n),y+k*sin(i*pi/n),z+d]
  for(let i=0;i<n;i++){
   const k=i===7||i===6?r+.162:r+.114
   const a=v(i,r),b=v(i+1,r)
   face(sand,a,b,v(i+1,r,-.392),v(i,r,-.392),PL,.53,.82)
   face(plaster,a,b,[b[0],3.274,z],[a[0],3.274,z],PL)
   face(ivory,v(i,r,.047),v(i,k,.047),v(i+1,k,.047),v(i+1,r,.047),ST,.94,1.17)
  }
 }
 function residence(){
  const late=era>=7
  box(0,-.52,-.567,10.06,1.126,4.633,stone,RU)
  box(0,.543,-.567,10.17,.146,4.72,sand,ST)
  box(0,.684,-.567,9.82,3.027,4.396,plaster,PL,.73)
  for(let i=0;i<4;i++)local(0,0,-.567,i*pi/2,()=>{
   const r=i%2?2.198:4.91,z=i%2?4.91:2.198
   box(0,.722,z,r*2+.135,.114,.197,ivory)
   box(0,3.302,z,r*2+.175,.162,.183,sand,ST)
   box(0,3.458,z,r*2+.28,.166,.289,ivory,ST)
   for(const s of sides){
    const xs=i%2?[.07,r-.122]:[1.965,3.392,4.77]
    for(const x of xs){
     box(s*x,.714,z,.176,2.831,.202,ivory,PL)
     for(const a of [.779,3.121])box(s*x,a,z+.02,.283,.178,.275,sand,ST)
    }
    for(const x of i%2?[1.038]:[2.688,4.077])sash(s*x,1.26,z,.62,1.47,(i===2)===(s>0),true)
   }
   if(i%2&&late){
    box(0,.71,z,.375,2.84,.281,ivory,PL)
    disc(0,2.156,z+.162,.14,brass,10)
   }
  })
  cap(0,3.742,-.567,11.021,5.641,1.61,3.38)
  // Forward bay projects over the arcade. A lower roof remains visible
  // on either side under the raised central pavilion.
  box(0,-.27,-1.254,3.914,1.028,4.598,stone,ST)
  box(0,.698,-1.256,3.765,3.872,4.577,plaster,PL)
  box(0,3.268,-.488,3.785,1.289,6.115,plaster,PL)
  box(0,4.33,-.488,3.949,.167,6.255,sand,ST)
  box(0,4.471,-.488,4.19,.176,6.377,ivory,ST)
  local(0,0,-.488,pi/2,()=>cap(0,4.721,0,6.638,4.426,1.566,2.31))
  entry(1.63,.744)
  for(const s of sides){
   arch(1.324*s,1.053,1.633,.482,1.237,ivory)
   column(.851*s,2.439,2.32)
   column(1.782*s,2.439,2.32)
   vault(1.31*s,2.335,2.609,.448)
   box(1.781*s,2.33,2.383,.263,.939,.439,ivory,PL)
   for(const x of [1.764,.864]){
    box(x*s,3.25,2.592,.197,1.101,.29,ivory,PL)
    box(x*s,4.174,2.596,.298,.137,.329,sand,ST)
   }
   arch(1.306*s,3.521,2.592,.305,.626,sand)
   cypress(s*4.429,0,2.111,2.07,.344)
   box(3.38*s,-.41,2.169,1.044,.562,.995,stone,RU)
   box(3.38*s,.137,2.169,1.104,.097,1.076,ivory,ST)
   bouquet(s*3.377,.234,2.171)
  }
  vault(0,2.335,2.609,.819)
  box(0,3.26,2.576,3.863,.139,.337,ivory,ST)
  sash(0,3.554,2.59,.898,.566,true)
  landing(2.824,3.252)
  pediment(2.842,4.573,4.09,1.825,true)
  local(0,0,-.448,pi,()=>{
   entry(3.098,.731)
   stairs(0,3.16,.736,1.674,1.056,4,sand)
   for(const s of sides){
    arch(s*1.285,1.292,3.101,.419,1.362,ivory)
    box(1.784*s,.621,3.104,.155,3.758,.177,ivory)
   }
   box(0,3.215,3.152,3.884,.198,.25,ivory)
   sash(0,3.569,3.113,.867,.615,false)
   pediment(3.346,4.604,3.74,1.505,false)
  })
  if(era===8)lantern(-3.646,4.614,-.567)
  else if(era>=6)chimney(-3.546,4.062,-1.453,1.476)
  chimney(3.494,4.062,-1.453,1.476)
  if(late)for(const s of sides){
   // Slim gilded pinnacles over the ridge ends.
   tube(0,6.27,-.488+s*2.176,.122,.163,.074,gold,BL,8)
   tube(0,6.423,-.488+s*2.176,.072,.272,.008,brass,BL,8)
  }
  standard(0,6.287,-.488,1.894)
 }
 if(palace)residence()
 else hall()
}
