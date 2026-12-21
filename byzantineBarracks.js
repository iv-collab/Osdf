// The three arcades are open, with individually laid soffits, piers and
// mosaic floors. Their shadows fall into the yard from any camera bearing.
export function byzantineBarracks(k,level){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,rand,team,
  arch,pennant,oval,ST,BR,PA,WO,PL,TI,BL,RU}=k
 const {PI,sin,cos}=Math,T=2*PI,sides=[-1,1]
 const dusty=level===1,painted=level>=3,royal=level===4
 const wall=dusty?'#c08860':level===2?'#e7d0ac':'#f1deb6',blocks=dusty?BR:ST
 const ashlar=dusty?'#d9b786':'#fff0cc',base=dusty?'#aa714b':'#c3ab8d'
 const tile=['','#d79b45','#c75a2d','#c75730','#b9492c'][level]
 const lip=dusty?'#efba60':'#ed8651',rust='#a3402c',carmine='#842c24',brass='#efb14d',sun='#ffe079'
 const iron='#343741',char='#291f23',dark='#5e3827',oak='#996038',rope='#dac094',sand='#d6ac75'
 const courtY=.079,floor=.22,eave=2.64+.083*level,sideHeight=eave+(royal?1.39:0),backHeight=eave+(royal?1.67:0)
 const w=9.71,wingX=3.91,gateX=2.84
 const rect=(x,y,z,a,b,c)=>face(c,[x,y,z],[x+a,y,z],[x+a,y,z-b],[x,y,z-b],PL)
 function mosaic(x,z,cols,rows,step,y=floor+.006){
  const A=x-cols*step/2,B=z+rows*step/2
  rect(A,y,B,step*cols,step*rows,dusty?'#e0b681':'#ffe6b5')
  for(let i=0;i<cols;i++)for(let j=i%2;j<rows;j+=2){
   rect(A+i*step+.005,y+.003,B-j*step-.005,step-.01,step-.01,dusty?'#c98651':painted?'#c4613e':'#d58448')
  }
 }
 // Round, dished shield with an iron liner, gilded rim and four enamel rays.
 function shield(x,y,z,r,field=team){
  const pt=(a,t,D=.057)=>[x+r*t*cos(a),y+r*t*sin(a),z+D]
  disc(x,y,z,r,iron,16)
  for(let j=0;j<16;j++){
   const a=j*T/16,b=(j+1)*T/16
   face(brass,pt(a,1,0),pt(b,1,0),pt(b,.857,.024),pt(a,.857,.024))
   face(field,pt(a,.857,.024),pt(b,.857,.024),[x,y,z+.095],null,PL,.76,1.15)
   if(!(j%4))face(sun,pt(a-.31,.19,.09),pt(a,.78,.045),pt(a+.31,.19,.09),null)
  }
  oval(x,y,z+.093,.198*r,.198*r,.15*r,brass,8,3)
 }
 function standard(x,y,z,width,height){
  box(x,y,z,width+.18,.05,.067,dark)
  for(const s of sides)oval(x+s*(width*.5+.09),y+.025,z,.057,.057,.059,brass,6,3)
  // Suspended from a transverse pole. The top seam is the pivot.
  animated('labarum',x,y,z,()=>{
   const p=(u,v)=>[u*width,(Math.abs(u)*.21-1)*height*v,.05*sin(14*u+.7*v)+.026*v]
   for(let j=0;j<12;j++){
    const a=j/12-.5,b=(j+1)/12-.5
    face(!j||j===11?brass:team,p(a,0),p(a,.956),p(b,.956),p(b,0),PL,1.1,.87)
    face(sun,p(a,.956),p(a,1),p(b,1),p(b,.956))
   }
   for(let i=0;i<8;i++){
    const a=i*PI/4,v=(r,d)=>[width*r*sin(a+d),height*(-.404+r*cos(a+d)*.57),.086]
    face(sun,v(.058,-.6),v(i%2?.224:.326,0),v(.058,.6),null)
   }
   disc(0,-height*.404,.09,width*.081,brass,9)
  })
 }
 function torch(x,y,z){
  box(x,y-.07,z-.13,.105,.112,.29,iron)
  tube(x,y-.235,z,.055,.412,.082,dark,WO,7)
  tube(x,y+.117,z,.068,.14,.167,iron,BL,8)
  tube(x,y+.23,z,.178,.043,.149,brass,BL,8)
  animated('lamp',x,y+.264,z,()=>{
   tube(0,0,0,.108,.13,.116,'#ff912a',BL,6)
   tube(0,.13,0,.116,.306,0,'#ff6020',BL,6)
   tube(.026,.015,.04,.088,.251,0,'#ffef7a',BL,6)
   tube(-.069,0,-.076,.042,.342,0,'#ffc251',BL,5)
  })
 }
 // A continuous course of lozenges under the eaves is laid into the wall,
 // rather than repeated blocks, to keep the silhouette cheap at map scale.
 function trim(n,y,z,W){
  const d=W/n,pt=(x,v)=>[x,y+v,z+.004]
  face(carmine,pt(-W/2,0),pt(W/2,0),pt(W/2,.153),pt(-W/2,.153),BR)
  for(let j=0;j<n;j++){
   const x=(j+.5)*d-W*.5
   face(ashlar,[x-d*.434,y+.075,z+.009],[x,y+.009,z+.009],[x+d*.434,y+.075,z+.009],[x,y+.144,z+.009])
  }
 }
 function hip(W,D,y,H){
  // Separate end hips and fired clay ridge caps retain the orange tiles
  // even when late-era European structures have switched to slate.
  const X=W/2+.18,Z=D/2+.18,R=X-.74*Z
  box(0,y-.109,0,X*2,.115,Z*2,dark,WO)
  box(0,y-.054,0,X*2+.024,.06,Z*2+.024,lip,PL)
  for(const s of sides){
   const a=[-s*X,y,s*Z],b=[s*X,y,s*Z],c=[s*R,y+H,0],d=[-s*R,y+H,0]
   // Split each roof into atlas-length runs. The first and last
   // course taper to the hips while the middle tiles keep their width.
   const count=Math.ceil(X*2/2.75)
   for(let j=0;j<count;j++){
    const u=s*X*(2*j/count-1),v=s*X*(2*(j+1)/count-1)
    face(tile,[u,y,s*Z],[v,y,s*Z],j===count-1?c:[v,y+H,0],j===0?d:[u,y+H,0],TI,.87,1.28)
   }
   face(tile,b,[s*X,y,-s*Z],c,null,TI,.82,1.14)
   beam(a,d,.099,lip);beam(b,c,.099,lip)
   for(let j=0;j<Math.ceil(X*6);j++){
    const x=(2*j+1)*X/Math.ceil(6*X)-X
    face(lip,[x-.057,y+.004,s*(Z+.015)],[x+.057,y+.004,s*(Z+.015)],[x+.046,y+.049,s*(Z-.052)],[x-.046,y+.049,s*(Z-.052)])
   }
  }
  box(0,y+H-.069,0,2*R+.18,.142,.139,lip,PL)
  if(royal)for(const s of sides){
   tube(s*R,y+H-.04,0,.084,.162,.083,brass,BL,7)
   tube(s*R,y+H+.12,0,.095,.152,0,sun,BL,7)
  }
 }
 function gallery(N,width,y,h,depth=.268,high=false){
  const t=width/N,pier=high?.083:.117,R=t/2-pier
  const mantle=h-R-(high?.48:.565),F=depth*.5
  for(let i=0;i<=N;i++){
   const x=i*t-width/2
   box(x,y,0,pier*2.39,mantle,depth+.029,wall,blocks)
   for(const a of [y,y+mantle-.102])box(x,a,0,pier*3.23,.115,depth+.131,ashlar,ST)
   if(!high&&painted)box(x,y+.182,0,pier*2.52,.083,depth+.048,rust,BR)
   if(i===N)continue
   const c=x+t/2,Y=y+mantle
   const pt=(a,r,z)=>[c+cos(a)*r,Y+sin(a)*r,z]
   for(let j=0;j<9;j++){
    const a=j*PI/9,b=(j+1)*PI/9,color=painted&&j%2?rust:ashlar
    const radius=R+(j===4?.164:.11)
    face(base,pt(a,R,-F),pt(b,R,-F),pt(b,R,F),pt(a,R,F),ST,.68,.91)
    for(const s of sides){
     const A=pt(a,R,s*F),B=pt(b,R,s*F)
     face(wall,A,B,[B[0],y+h,B[2]],[A[0],y+h,A[2]],blocks)
     face(color,pt(a+.01,R-.006,s*(F+.012)),pt(b-.01,R-.006,s*(F+.012)),pt(b-.01,radius,s*(F+.012)),pt(a+.01,radius,s*(F+.012)),ST,.83,1.09)
    }
   }
   if(high){
    box(c,y,0,t,.279,.113,base,ST)
    box(c,y+.21,0,t,.09,.187,ashlar,PL)
   }
  }
 }
 function turret(x){
  const h=2.76+level*.243,a=1.896,b=a+.168
  local(x,0,3.015,0,()=>{
   box(0,-.31,0,a+.13,.633,a+.13,base,RU)
   box(0,.255,0,a,h-.24,a,wall,blocks)
   box(0,.323,0,a+.08,.121,a+.08,ashlar,ST)
   if(painted)for(const t of royal?[.61,.76,h-.92,h-.773]:[.644,h-.778])box(0,t,0,a+.035,.08,a+.035,rust,BR)
   box(0,h-.355,0,b-.06,.106,b-.06,ashlar,ST)
   box(0,h-.254,0,b,.283,b,base,ST)
   box(0,h,0,b+.088,.111,b+.088,ashlar,ST)
   box(0,h+.112,0,b-.14,.008,b-.14,dark,PA)
   for(const s of sides){
    box(s*(b-.197)*.5,h+.111,0,.199,.114,b,base,ST)
    box(0,h+.111,s*(b-.197)*.5,b-.398,.114,.199,base,ST)
   }
   for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>{
    const z=a*.5
    if(i===0){
     standard(0,h-.44,z+.103,.97,1.66)
     for(const j of sides)torch(j*.764,h-1.11,z+.253)
    }else{
     for(const j of sides){
      const y=h-1.31
      box(j*.416,y,z,.114,.463,.029,char)
      box(j*.416,y-.046,z,.206,.07,.057,base)
     }
     shield(0,1.225,z+.034,.404,painted?team:carmine)
    }
    if(royal)trim(9,h-.23,b*.5,b)
    for(let j=-1;j<2;j++){
     const x=j*.638-.31
     box(x,h+.164,b*.5-.092,.329,.437,.272,wall,blocks)
     box(x,h+.593,b*.5-.092,.37,.06,.298,ashlar)
     box(x,h-.471,z,.165,.161,.129,base,ST)
    }
   })
   pennant(0,h+.11,0,1.452+.114*level)
  })
 }
 // Open-front U, two tower gates and a clear route to the training court.
 box(0,-.369,-.12,10.03,.449,8.52,sand,PL,.69,.97)
 // Worn parade-ground sand. A course of individually cut paving traces
 // the approach, with footprints showing around the practice circle.
 for(let i=0;i<200;i++){
  const x=(rand()-.5)*9.7,z=rand()*5.48-1.534,r=.012+rand()*.044
  face(i%5?'#ca9961':'#edc389',[x-r,.085,z],[x+r,.085,z+.017],[x+r*.41,.085,z-r],null)
 }
 for(let i=0;i<24;i++){
  const x=(i-11.5)*.417
  box(x,-.245,4.083,.41,.329,.187,base,ST)
 }
 for(const s of sides)for(let i=0;i<14;i++){
  const z=(i-6.5)*.397+1.228
  box(s*4.956,-.25,z,.17,.344,.385,base,ST)
 }
 box(0,-.02,-3.19,w,.24,2.214,base,PA)
 mosaic(0,-3.17,30,6,.304)
 for(const s of sides){
  box(s*wingX,-.083,-.403,1.954,.302,3.64,base,PA)
  mosaic(s*wingX,-.432,6,11,.306)
 }
 // Each arm ends in a shallow arcaded porch and a shield display.
 const armD=3.62
 for(const s of sides){
  const x=s*wingX
  box(x+s*.839,floor,-.436,.23,sideHeight-floor,armD,wall,blocks)
  box(x,floor,-2.083,1.847,eave-floor,.205,wall,blocks)
  local(x,floor,-1.964,0,()=>arch(0,0,0,.947,1.937,ashlar,dark,true))
  local(x-s*.878,0,-.434,-s*PI/2,()=>gallery(3,3.52,floor,eave-floor,.244))
  local(x,0,1.312,0,()=>gallery(1,1.734,floor,eave-floor))
  local(x+s*.959,0,-.429,s*PI/2,()=>{
   for(let j=-1;j<=1;j++){
    arch(j*1.12,.812,0,.449,.984,ashlar,'#322837')
    if(painted)shield(j*1.12,2.052,.083,.176)
   }
  })
  if(royal){
   box(x,eave-.089,-.446,1.944,.252,3.72,ashlar,ST)
   box(x,eave+.045,-.416,1.634,1.176,3.39,wall,blocks)
   for(const t of sides)local(x+t*.821,0,-.415,t*PI/2,()=>{
    for(let j=-1;j<=1;j++)arch(j*1.12,eave+.26,0,.417,.81,ashlar,'#392c2b')
    trim(13,sideHeight-.289,0,3.395)
   })
   local(x,0,1.307,0,()=>{
    for(const t of sides)arch(t*.361,eave+.26,0,.351,.806,ashlar,'#392c2b')
    trim(7,sideHeight-.29,.028,1.672)
   })
  }
  for(const Y of royal?[eave,sideHeight]:[eave]){
   box(x,Y-.227,-.428,2.036,.141,3.807,ashlar,ST)
   if(painted)box(x,Y-.327,-.428,2.015,.084,3.787,rust,BR)
  }
  local(x,0,-.427,PI/2,()=>hip(3.686,1.944,sideHeight,.861))
  turret(s*gateX)
 }
 box(0,floor,-4.142,w,backHeight-floor,.224,wall,blocks)
 for(const s of sides){
  box(s*4.729,floor,-3.176,.214,backHeight-floor,2.089,wall,blocks)
  box(s*3.83,floor,-2.152,2.012,backHeight-floor,.236,wall,blocks)
  local(s*4.84,0,-3.164,s*PI/2,()=>arch(0,.73,0,.558,1.18,ashlar,'#392c2b'))
 }
 local(0,0,-2.187,0,()=>gallery(5,5.86,floor,eave-floor))
 for(let i=-2;i<=2;i++){
  const x=i*1.177
  if(i===0)arch(0,floor,-4.014,.966,1.966,ashlar,dark,true)
  else shield(x,1.215,-3.998,.384,i%2?team:carmine)
 }
 local(0,0,-4.273,PI,()=>{
  for(let j=-3;j<=3;j++)arch(j*1.26,.621,0,.483,1.168,ashlar,'#322837')
  if(royal)for(let j=-3;j<=3;j++)arch(j*1.26,eave+.287,0,.499,.839,ashlar,'#392c2b')
 })
 if(royal){
  box(0,eave-.227,-3.195,w+.066,.25,2.41,base,ST)
  box(0,eave-.052,-3.197,w+.082,.137,2.42,ashlar,ST)
  local(0,0,-2.108,0,()=>gallery(7,5.808,eave+.074,backHeight-eave-.108,.204,true))
  box(0,eave+.255,-3.166,w+.029,.096,2.263,rust,BR)
  mosaic(0,-3.17,30,6,.304,eave+.358)
  for(const s of sides){
   local(0,0,-3.162+s*1.112,s===1?0:PI,()=>trim(37,backHeight-.432,.051,w))
  }
 }
 box(0,backHeight-.205,-3.169,w+.057,.122,2.35,ashlar,ST)
 if(painted)box(0,backHeight-.292,-3.171,w+.05,.084,2.32,rust,BR)
 local(0,0,-3.163,0,()=>hip(w,2.285,backHeight,1.078))
 if(painted)pennant(0,backHeight+1.065,-3.163,1.475)
 // Mosaic path, sparring ring, and two wooden racks of practice weapons.
 mosaic(0,2.977,8,6,.385,courtY+.012)
 box(0,.083,-1.948,5.912,.073,.254,ashlar,ST)
 for(const s of sides){
  box(s*2.827,.083,-.421,.187,.071,3.338,ashlar,ST)
  const x=s*2.237
  local(x,0,-.425,-s*.392,()=>{
   for(const t of sides){
    box(t*.418,.078,0,.105,1.034,.137,dark,WO)
    box(t*.418,.078,0,.146,.114,.625,oak,WO)
   }
   box(0,.853,0,1.02,.108,.119,oak,WO)
   for(let i=-1;i<=1;i++){
    const u=i*.241
    beam([u,.12,.19],[u,1.62,-.09],.05,dark)
    tube(u,1.583,-.099,.074,.228,0,iron,BL,4)
   }
   shield(-.14,.706,.227,.303,team)
   shield(.271,.447,.253,.254,carmine)
  })
  if(!dusty){
   // The first refit equips the yard with leather archery butts. Place
   // the staves clear of the archway so the flagstones remain visible.
   local(s*2.04,0,1.164,-s*.52,()=>{
    for(const t of sides)beam([t*.282,.073,.131],[t*.137,1.212,-.056],.067,dark)
    beam([0,.081,-.434],[0,1.061,0],.061,oak)
    for(const [j,color] of [dark,rope,rust,ashlar,rust].entries())disc(0,.92,j*.013,.372-j*.079,color,12)
    if(painted){
     beam([.12,.976,.049],[.315,1.047,.488],.021,dark)
     beam([.276,1.038,.419],[.317,1.048,.49],.036,ashlar)
    }
   })
  }
  if(s<0){barrel(-4.306,1.829,.701);barrel(-4.274,2.451,.547)}else{crate(4.022,1.922,.676);crate(4.466,2.51,.49)}
 }
 for(let j=0;j<28;j++){
  const a=T*j/28,b=a+T/28,p=(t,r)=>[r*cos(t),courtY+.013,r*sin(t)+.274]
  face(j%2?rope:'#b88149',p(a,1.345),p(b,1.345),p(b,1.258),p(a,1.258),PL)
 }
}
