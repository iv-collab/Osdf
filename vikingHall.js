// North shore outposts share the town timber atlas. A single static batch
// contains the structure, carved fittings, timbers and shields. Cloth,
// torchlight and drifting smoke are the only independently moving meshes.
export function vikingHall(type,kit,attachment='',stones=0){
 const {face,local,box,tube,disc,beam,animated,barrel,crate,rand,smoke,LO,WO,RU,PA,BL,SL}=kit
 const {sin,cos,PI}=Math,tau=PI*2
 const ends=[-1,1],pitch='#362525',iron='#3d4149',ash='#a39882',logs='#be8050',oak='#955230',fir='#653729'
 const madder='#c73527',rust='#982317',linen='#fbe2ab',brass='#e6ac58',blue='#215764',amber='#ffb939'
 const rod=(a,b,w,shade=fir)=>beam(a,b,w,shade,w,WO)

 // Curved painted planks, iron band and raised bronze boss. Wedges of
 // contrasting paint are inset to keep the circular design legible at zoom.
 function shield(x,y,z,r,field=madder,n=0){
  const at=(u,h,l)=>[x+r*u,y+r*h,z+r*l]
  disc(x,y,z,r,pitch,18)
  disc(x,y,z+.014,r*.957,brass,18)
  disc(x,y,z+.018,r*.883,iron,18)
  const p=(j,d=.818,b=.089)=>at(d*cos(j*PI/8),d*sin(j*PI/8),b)
  for(let j=0;j<16;j++){
   const k=(j+n)%16
   face(k%8<4?field:linen,at(0,0,.092),p(j),p(j+1),null)
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4
   disc(x+r*.724*cos(a),y+r*.724*sin(a),z+.098*r,r*.041,iron,5)
  }
  disc(x,y,z+.109*r,r*.332,pitch,12)
  disc(x,y,z+.13*r,r*.272,brass,12)
  for(let j=0;j<10;j++)face(j<5?'#b8c2bb':iron,p(j*1.6,.215,.132),p((j+1)*1.6,.215,.132),at(0,0,.32),null)
 }

 // A flame is emissive in all lighting conditions. The bright centre
 // revolves inside the outer tongues and the weather shader takes the smoke.
 function hearth(x,y,z,r,plume){
  tube(x,y-.33*r,z,r*.62,r*.34,r,iron,BL,10)
  tube(x,y-.12*r,z,1.08*r,r*.135,r*1.08,brass,BL,12)
  animated('lamp',x,y,z,()=>{
   tube(0,0,0,r*.91,r*.26,r*.75,'#fe6a13',BL,10)
   for(let j=0;j<6;j++){
    const a=j*tau/6,h=r*(1.01+.66*rand()),x=.57*r*cos(a),z=.57*r*sin(a)
    tube(x,.14*r,z,.38*r,h,0,j%2?'#ff7b12':'#ffa316',BL,5)
   }
   tube(0,.15*r,0,r*.61,r*2.08,0,'#ffe085',BL,7)
   tube(.12*r,r*.58,0,r*.33,r*1.19,0,'#fff6b8',BL,6)
  })
  if(plume)smoke(x,y+r*.97,z,plume)
 }
 function standard(x,y,z,h){
  tube(x,y,z,.045,h,.033,pitch,WO,7)
  tube(x,y+h,z,.097,.241,0,brass,BL,6)
  for(let k=0;k<2;k++)tube(x,y+h-.75*k,z,.074,.061,.074,brass,BL,7)
  // Two-tailed field, sewn bands and central golden lozenge.
  animated('flag',x,y+h-.03,z,()=>{
   const p=(u,v)=>[u*1.72,-.814*v,0]
   for(let j=0;j<16;j++){
    const a=j/16,b=a+.0625
    const stripe=(y,Y,h,H,c)=>face(c,p(a,y),p(b,Y),p(b,H),p(a,h),BL)
    const diamond=t=>.31*Math.max(0,1-Math.abs(t-.34)/.17)
    const notch=t=>.45*Math.max(0,(t-.67)/.33)
    const l=diamond(a),r=diamond(b)
    stripe(0,0,.067,.067,brass)
    stripe(.067,.067,.5-l-notch(a),.5-r-notch(b),madder)
    if(l+r)stripe(.5-l,.5-r,.5+l,.5+r,linen)
    stripe(.5+l+notch(a),.5+r+notch(b),.933,.933,madder)
    stripe(.933,.933,1,1,brass)
   }
  })
 }

 // Weather-bleached pine shingles and split ridge poles. Keep the much
 // more formal slate roofs of the Saga landmarks separate from this kit.
 const tar='#3c3430',pine='#84624a',oldPine='#76685a',rope='#c69862'
 function plankRoof(D,small,p){
  const wood=['#858176','#605d55','#736c61','#605c58','#766554','#686461','#827769']
  const rows=small?3:5,columns=small?11:25
  const eaves=small?.14:.19
  for(const s of ends){
   for(let i=0;i<columns;i++){
    const a=D*(2*i/columns-1),b=D*(2*(i+1)/columns-1)
    // The thin dark underlay stays visible in the seams, even after snow.
    for(let k=0;k<rows;k++){
     const l=k/rows,r=l+1/rows
     const c=wood[(i*3+k*4+i*k)%wood.length]
     const lap=r+.015*sin(i*7.9+3*k)
     face(tar,p(s,r,a),p(s,r,b),p(s,l,b),p(s,l,a),WO)
     const A=p(s,lap,a+.007,.054),B=p(s,lap,b-.007,.054)
     face(c,A,B,p(s,l,b-.007,.017),p(s,l,a+.007,.017),WO,1.25,.78)
     face(tar,A,B,p(s,lap,b-.007),p(s,lap,a+.007),WO)
    }
   }
   for(let i=0;i<8;i++){
    const a=D*(i/4-1),b=a+D/4
    rod(p(s,1,a,-.087),p(s,1,b,-.087),eaves,tar)
    if(s>0)rod(p(s,0,a,.052),p(s,0,b,.052),eaves,pine)
   }
   for(const z of small?[0]:[-3.048,1.083,3.048]){
    rod(p(s,.995,z,-.11),p(s,0,z,-.12),eaves,pine)
    // Short paired poles break up the skyline between the larger beasts.
    rod(p(s,.128,z,.064),p(s,-.139,z,.064),small?.084:.137,tar)
    if(!small)rod(p(s,-.095,z,.064),p(s,-.112,z,.064),.151,rope)
   }
   if(small)continue

   // Three woven covers are pinned over the peak. The sag of each stripe
   // and the folds down the length follow the same surface at every seam.
   for(const panel of [-1,0,1]){
    const stitch=(i,row,extra=0)=>{
     const t=i/8,v=row/7
     const z=panel*2.15+(t-.5)*(1.43-.39*v)+.06*v*sin(panel*6+v*5)
     const sag=.07*v*sin(PI*t),fold=.048*cos(4*PI*t+2*v)
     const u=v*(panel?.692:.796)+sag+extra
     return p(s,u,z,.145+fold+.055*(1-v))
    }
    for(let i=0;i<8;i++){
     for(let j=0;j<7;j++){
      const c=j%2?'#ffedcd':'#cf382f'
      const shade=i===0||i===7?.64:1
      face(c,stitch(i,j+1),stitch(i+1,j+1),stitch(i+1,j),stitch(i,j),kit.TH,1.38*shade,1.09*shade)
     }
     face(rust,stitch(i,7),stitch(i+1,7),stitch(i+.5,7,.013+.021*(i%2)),null)
    }
    // Taut ropes run from each corner to pegs beyond the eaves.
    for(const i of [0,8]){
     const a=stitch(i,7),z=a[2]+(i-4)*.059
     rod(a,p(s,1.014,z,.056),.033,rope)
     rod(p(s,1.014,z,.064),p(s,1.014,z,-.19),.064,pine)
    }
   }
  }
 }

 // The ridge and eaves rise at the ends like the stem of a ship. Overhung
 // slate courses alternate with painted bands, copper bindings and stave
 // rafters. The cross braces continue past the ridge into paired beast heads.
 function roof(W,D,Y,H,small=false,tones){
  const count=small?5:9,runs=small?4:7
  const bend=tones?.19:.075
  const p=(sg,u,z,lift=0)=>[sg*W*u,Y+H*(1-u-bend*u*(1-u))+.218*(small?.52:1)*(z/D)**4+lift,z]
  if(!tones)plankRoof(D,small,p)
  else for(const s of ends){
   for(let i=0;i<count;i++){
    const a=D*(2*i/count-1),b=D*(2*(i+1)/count-1),c=tones[i%2]
    for(let k=0;k<runs;k++){
     const l=k/runs,r=(k+1)/runs
     const A=p(s,r,a,.015),B=p(s,r,b,.015),C=p(s,l,b,.002),E=p(s,l,a,.002)
     face(c,A,B,C,E,SL,.91,1.3)
     face(pitch,A,B,p(s,r,b,-.023),p(s,r,a,-.023),WO,.86,.54)
    }
    const a1=p(s,1,a,-.105),b1=p(s,1,b,-.105)
    rod(a1,b1,.187,pitch)
    beam(p(s,1.03,a,-.033),p(s,1.03,b,-.033),.072,brass,.065)
    if(i>0){
     for(let k=0;k<3;k++){
      const A=p(s,k/3,a,.04),B=p(s,(k+1)/3,a,.04)
      rod(A,B,small?.048:.072,pitch)
      if(!small)beam(p(s,k/3,a,.09),p(s,(k+1)/3,a,.09),.031,brass)
     }
    }
    rod(p(s,0,a,.027),p(s,0,b,.027),.147,brass)
    rod(p(s,1,a,-.15),p(s,0,a,-.16),.144,oak)
   }
  }
  for(const d of ends)local(0,0,0,d<0?PI:0,()=>{
   const lift=small?.113:.218
   const post=(s,u,y=0,z=.01)=>[s*u*W,Y+H*(1-u-bend*u*(1-u))+lift+y,D+z]
   const sill=tones||small?Y:2.426,trim=tones?brass:rope
   const span=tones||small?W*.88:W*.807
   face(tones?logs:oldPine,[-span,sill,D-.087],[span,sill,D-.087],[0,Y+H+lift,D-.087],null,WO)
   box(0,sill-.09,D-.024,tones||small?W*1.79:W*1.655,.15,.158,pitch,WO)
   box(0,sill+.09,D+.037,W*1.47,.051,.056,trim)
   box(0,sill,D,.173,Y+H-sill,.141,fir,WO)
   for(const s of ends){
    for(let j=1;j<=4;j++){
     const q=.145*j
     box(s*q*W,sill,D,.082,H*(1-q-bend*q*(1-q))+.035+Y-sill,.074,fir,WO)
    }
    rod([0,sill+.085,D+.07],post(s,.49,-.13,.062),.102,pitch)
    const thickness=small?.117:.203
    for(let k=0;k<4;k++){
     const a=k*.25,b=(k+1)*.25
     rod(post(s,a),post(s,b),thickness,fir)
     beam(post(s,a,.018,thickness*.56),post(s,b,.018,thickness*.56),thickness*.32,trim,.034)
    }
    const h=H+Y+lift,f=small?.57:1
    const knot=(x,y,z=0)=>[s*x*f,h+y*f,D+z*f]
    rod(knot(-.33,-.43),knot(.52,.56),.198*f,pitch)
    rod(knot(.51,.505),knot(.51,.833),.192*f,fir)
    rod(knot(.51,.781),knot(.855,.696),.195*f,oak)
    rod(knot(.67,.756),knot(.81,.914),.097*f,brass)
    beam(knot(-.288,-.373,.117),knot(.51,.519,.117),.044*f,brass,.032)
    disc(.502*f*s,h+.752*f,D+.109*f,.061*f,brass,9)
    disc(.502*f*s,h+.752*f,D+.114*f,.029*f,pitch,7)
    for(let j=0;j<4;j++){
     const t=.51+j*.1
     const a=post(s,t,.015,.154),b=post(s,t+.035,-.076,.154),c=post(s,t+.07,.016,.154)
     face(brass,a,b,c,null)
    }
   }
   shield(0,sill+.395*(Y+H-sill),D+.172,small?.261:.512,blue,2)
  })
 }
 function watch(){
  // An open, splayed trestle carries the fighting stage. The front bay
  // is free of cross-bracing for the ladder through the hatch.
  tube(0,-.69,0,2.025,.842,1.911,'#867965',RU,12)
  for(let j=0;j<4;j++)local(0,0,0,j*PI/2,()=>{
   box(1.19,.079,1.19,.535,.378,.535,ash,RU)
   rod([1.197,.371,1.197],[.962,3.456,.962],.283,pine)
   if(j)for(const d of ends)rod([d*1.139,.619,1.21],[-d*.965,3.23,1.027],.158,oldPine)
   for(const x of ends)rod([x*1.012,2.368,1.059],[x*1.264,3.253,1.395],.162,tar)
   for(const y of [.498,.597,3.03,3.121]){
    const t=y<1?1.184:.98
    box(t,y,t,.335,.072,.335,rope,WO)
   }
   box(0,.554,1.171,2.449,.173,.176,tar,WO)
   box(0,3.188,1.288,2.87,.196,.201,pine,WO)
   box(0,3.572,1.301,2.807,.126,.184,tar,WO)
   for(let i=-5;i<=5;i++)box(i*.244,3.494,1.299,.234,.717,.102,i%2?pine:oldPine,WO)
   box(0,4.189,1.301,2.795,.135,.18,tar,WO)
   box(1.025,3.445,1.025,.222,2.541,.222,pine,WO)
   rod([1.013,4.985,1.017],[.407,5.646,1.023],.127,pine)
   rod([-1.013,4.985,1.017],[-.407,5.646,1.023],.127,pine)
   for(const y of [4.041,5.388])box(1.025,y,1.025,.266,.112,.266,rope,WO)
   box(0,5.578,1.064,2.877,.182,.193,tar,WO)
   shield(0,3.891,1.377,.467,j%2?blue:madder,2*j)
  })
  for(let i=0;i<12;i++){
   const split=i>3&&i<8
   box((i-5.5)*.232,3.366,split?-.431:0,.225,.153,split?1.909:2.771,i%2?oldPine:pine,WO)
  }
  for(const x of ends){
   rod([x*.369,.136,1.636],[x*.369,3.578,.697],.106,pine)
   rod([x*.935,3.694,1.331],[x*.935,4.426,1.634],.108,tar)
   hearth(x*.935,4.473,1.634,.215,x>0?.265:0)
  }
  for(let i=0;i<10;i++)box(0,.365+i*.326,1.577-i*.089,.835,.082,.084,logs,WO)
  roof(1.495,1.501,5.624,1.372,true)
  standard(-.56,6.192,-.45,1.934)
 }
 if(type==='ship')return drakkar(kit,shield,stones,...attachment.split('/'))
 if(type==='tower'){watch();return}
 // A different raised stave marks each Saga. The cut faces stand clear of
 // the capitals' curtain wall and line the path to the country gate.
 const {team,ST,turret,hip,arch,parapet,pennant,hanging,windowAt,stairs,cypress,hay}=kit
 const marks=[
  [[0,0,0,1],[0,1,.59,.78],[.59,.78,0,.51],[0,.51,.61,.29],[.61,.29,0,0]],
  [[-.36,0,-.36,1],[-.36,.71,.63,1],[-.36,.386,.524,.696]],
  [[-.56,0,-.56,1],[.56,0,.56,1],[-.56,.36,.56,.67]],
  [[0,0,0,1],[0,.58,-.59,.91],[0,.58,.59,.91]],
  [[-.51,.02,-.51,1],[-.51,1,.57,.677],[.57,.677,-.51,.384],[-.51,.384,.561,0]],
  [[-.61,.96,-.41,.2],[-.41,.2,0,0],[0,0,.41,.2],[.41,.2,.61,.96]],
  [[-.54,0,-.54,1],[-.54,1,.561,.861],[.561,.861,.561,.22],[.561,.22,-.54,0]]
 ]
 const jade='#73ffde',basalt='#46555d'
 function cutStone(x,z,H,theta,n,magic){
  local(x,0,z,theta,()=>{
   const r=magic?.473:.377
   tube(0,-.197,0,r*1.35,.431,r*1.165,'#857564',RU,8)
   tube(0,.201,0,r,H-.557,r*.919,basalt,RU,7)
   tube(0,H-.357,0,r*.926,.285,r*.412,'#89908a',RU,7)
   for(const y of [.253,H-.508]){
    tube(0,y,0,r*1.035,.112,r*1.035,brass,BL,8)
    tube(0,y+.105,0,r*.989,.054,r*.99,iron,BL,8)
   }
   for(const side of [0,PI])local(0,0,0,side,()=>{
    box(0,.422,.94*r,r*1.49,H-.969,.088,'#283238')
    for(const s of ends)box(.72*r*s,.44,.965*r,.033,H-1.008,.104,brass)
    const p=(u,v)=>[u*r,.617+v*(H-1.33),r+.049]
    for(const [a,b,c,d] of marks[n%7])beam(p(a,b),p(c,d),r*.147,magic?jade:'#ffdb74')
    disc(0,H-.263,r*.87,.071,magic?jade:brass,6)
   })
  })
 }
 function pillars(capital){
  for(let i=0;i<Math.min(7,stones);i++){
   const a=(i%2?-1:1)*(.396+Math.floor(i/2)*.279)
   cutStone(sin(a)*(capital?5.485:5.139),cos(a)*(capital?5.157:5.139),
    2.441+.17*(i%3),a,i,false)
  }
 }
 if(type==='stones'){pillars(true);return}
 function grove(){
  tube(0,-.873,0,4.528,.911,4.227,'#735e46',RU,32)
  tube(0,.018,0,4.27,.1,4.14,'#53663e',RU,32)
  for(const [r,h,c] of [[2.677,.142,basalt],[2.538,.166,brass],[2.467,.193,'#88918c'],[1.762,.214,basalt],[1.582,.241,'#839688']])tube(0,.084,0,r,h,r,c,PA,28)
  for(let i=0;i<7;i++){
   const a=.736+i*(tau-1.472)/6
   cutStone(3.128*sin(a),3.128*cos(a),2.003+1.414*(1-cos(a))*.5,a,i,true)
  }
  for(const s of ends){
   tube(s*1.83,.133,1.75,.315,.77,.226,basalt,RU,8)
   hearth(s*1.83,.96,1.75,.267,.218)
   const x=s*2.694,z=-1.884
   // Two old ash trees. Forks rise above the rune ring, with leaf clusters
   // in separate sun and shade colours and hanging offerings at their tips.
   rod([x,.142,z],[x+.418*s,2.378,z],.421,fir)
   for(let j=0;j<4;j++)rod([x,.77,z],[x+.65*sin(1.57*j),.164,z+.65*cos(1.57*j)],.222,fir)
   for(let i=0;i<5;i++){
    const a=PI*.4*i,L=1.19
    const px=x-.42*s+sin(a)*L,pz=z+cos(a)*L,Y=3.92+.83*rand()
    rod([x+.401*s,2.21,z],[px,Y,pz],.15,oak)
    for(let j=0;j<13;j++){
     const q=j*2.4,r=Math.sqrt(j/14)*.897,y=Y+.06-.543*r+rand()*.271
     const X=px+r*sin(q),Z=pz+r*cos(q)
     tube(X,y,Z,.14,.416,.514,j%2?'#49724d':'#315540',BL,6)
     tube(X,y+.414,Z,.518,.489,.025,r<.442?'#aab73e':'#71a043',BL,6)
     for(let leaf=0;leaf<18;leaf++){
      const a=leaf*2.39,l=.13+.39*rand(),q=y+.94-l+.106*rand()
      const shell=(u,v)=>[X+sin(a)*u+cos(a)*v,q-.69*(u-l),Z+cos(a)*u-sin(a)*v]
      face(leaf%3?'#89ae54':'#c3c558',shell(l-.17,0),shell(l,-.106),shell(l+.193,0),shell(l,.106))
     }
    }
    if(i===0||i===2){
     rod([px,Y,pz],[px,Y-1.04,pz],.023,brass)
     tube(px,Y-1.113,pz,.044,.186,.098,brass)
     tube(px,Y-1.19,pz,.089,.081,.052,redDye)
    }
   }
  }
  for(let i=0;i<28;i++){
   const a=i*tau/28,r=3.847
   local(sin(a)*r,.106,cos(a)*r,a,()=>{
    if(i===0||i===1||i===27){box(0,0,0,.781,.109,.887,ash,PA);return}
    for(let j=0;j<6;j++){
     const h=.193+rand()*.353
     tube(rand()*.81-.405,.011,rand()*.437-.222,.203,h,.012,j%2?'#436248':'#85944c',BL,5)
    }
   })
   if(i%2===0)local(0,.28,0,a,()=>box(0,0,2.19,.084,.093,.37,brass))
  }
  for(const [r,y,c] of [[1.06,.32,basalt],[.92,.493,brass],[.847,.562,iron],[.594,.754,'#594432'],[.754,1.01,brass],[.665,1.098,'#176460']])tube(0,y,0,r,.182,r*.924,c,RU,10)
  animated('rune',0,2.1,0,()=>{
   tube(0,-.741,0,0,.657,.468,'#228e87',BL,6)
   tube(0,-.084,0,.468,.815,0,'#3fd6b4',BL,6)
   for(let j=0;j<6;j++)local(0,0,0,j*PI/3,()=>{
    beam([0,-.749,0],[0,-.084,.482],.033,j%2?jade:brass)
    beam([0,-.084,.482],[0,.735,0],.033,j%2?jade:brass)
   })
   for(let i=0;i<32;i++){
    const p=a=>[.912*sin(a),.341*cos(a),.815*cos(a)]
    beam(p(i*PI/16),p((i+1)*PI/16),.046,brass)
   }
  })
  animated('embers',0,0,0,()=>{
   for(let i=0;i<52;i++){
    const a=i*2.4,r=.521+1.8*rand()
    tube(r*sin(a),.822+rand()*2.57,r*cos(a),.014+.033*rand(),.113,0,i%3?jade:brass,BL,4)
   }
  })
 }
 const redDye=team==='#864a2e'?madder:team
 if(type==='grove'){grove();return}

 // The longhouse's stave gable recurs on royal and sacred structures, but
 // changes material, size, number of tiers and proportion for each landmark.
 function landmark(){
  const bronze='#b9722b',cream='#e6d3ac',red='#a43e2a',copper='#29736d',charcoal='#323943'
  const fort=type==='baugr',castle=type==='valdemar'||type==='rikets',high=type==='rikets'
  const cathedral=type==='cathedral',golden=type==='gullinn',stave=type==='stave'
  const h=fort?.122:.326
  const cliff=fort?5.36:castle?5.29:4.97
  tube(0,-.716,0,cliff,.719+h,cliff-.114,'#857667',RU,24)
  tube(0,h,0,cliff-.09,.073,cliff-.13,fort?logs:cream,PA,24)
  stairs(0,3.98,h+.04,2.079,1.173,4,ash)
  function nave(x,y,z,w,d,H,c,stone=false){
   local(x,y,z,0,()=>{
    box(0,0,0,w,H,d,c,stone?ST:LO)
    for(const dy of [.088,H-.17])box(0,dy,0,w+.162,.149,d+.153,stone?cream:pitch,stone?ST:WO)
    for(const s of ends){
     for(const q of ends)box(.48*w*s,0,.49*d*q,.208,H,.203,stone?cream:fir,stone?ST:WO)
     local(s*w*.5,0,0,s*PI/2,()=>{
      const count=Math.floor(d*.738)
      for(let j=0;j<count;j++){
       const a=((j+.5)/count-.5)*d
       if(stone)arch(a,H*.469,.012,.357,.413*H,cream)
       else{
        windowAt(a,H*.395,.025,.364,.416*H)
        box(a+.46,H*.041,.076,.091,H*.927,.123,pitch,WO)
        shield(a,H*.36,.137,.262,j%2?madder:team)
       }
      }
     })
    }
    arch(0,.062,d*.5+.023,1.219,Math.min(2.048,H*.854),stone?cream:logs,pitch,true)
    for(const s of ends)hanging(s*w*.318,H*.862,d*.5+.114,.431,H*.592)
   })
  }
  if(fort){
   // A ring of sharpened logs, two covered watches and an open drill yard.
   for(let j=0;j<68;j++){
    const a=.317+(tau-.634)*j/67,H=1.621+.146*(j%3)
    const X=sin(a)*4.91,Z=cos(a)*4.91
    tube(X,.09,Z,.201,H,.194,j%3?oak:logs,WO,7)
    tube(X,H+.089,Z,.193,.405,0,j%8?logs:brass,WO,7)
    if(j%4===0)local(X,0,Z,a,()=>shield(0,1.283,.209,.322,j%8?team:madder,2))
    if(j)for(const y of [.584,1.422])rod([X,y,Z],[sin(a-.089)*4.91,y,cos(a-.089)*4.91],.129,pitch)
   }
   for(const s of ends){
    turret(2.039*s,3.581,1.432,3.196,charcoal,true,logs,LO)
    shield(2.039*s,2.873,4.35,.394,madder)
    for(let i=0;i<3;i++){
     const x=s*2.995,z=i*.731+.024
     rod([x,.212,z],[x,1.941,z],.086,pitch)
     shield(x,1.249,z+.091,.419,i%2?red:team)
    }
   }
   box(0,2.461,4.262,3.026,.374,.39,pitch,WO)
   for(let i=-1;i<=1;i++)shield(i*.629,2.646,4.483,.302,i?team:linen)
   nave(0,.183,-1.827,4.391,3.591,2.113,logs)
   local(0,0,-1.827,0,()=>roof(2.427,2.031,2.26,2.197,false,[charcoal,team]))
   standard(2.857,.237,-1.517,4.262)
   return
  }
  if(castle){
   const rock=high?'#9998a1':'#dfcdb1',cap=high?'#446579':'#b53822'
   for(let j=0;j<4;j++)local(0,0,0,j*PI/2,()=>{
    box(0,.321,2.883,6.113,2.148,.529,rock,ST)
    for(const y of [.448,2.287])box(0,y,2.883,6.171,.167,.729,cream,ST)
    for(let t=-4;t<=4;t++){
     box(t*.647,2.44,2.883,.367,.431,.594,rock,ST)
     box(t*.647,1.422,3.16,.093,.436,.033,pitch)
    }
    if(!j)arch(0,.398,3.192,1.383,1.976,cream,pitch,true)
    else hanging(0,2.432,3.26,.741,1.523)
   })
   for(const s of ends)for(const d of ends){
    turret(s*2.817,d*2.793,high?1.764:1.518,high?4.085:(d<0?4.938:3.64),high&&d>0?'crenels':cap,d>0,rock,ST,!high||d<0)
    if(d===1){
     cutStone(s*1.72,4.049,1.816,.219*s,s===1?6:1,false)
     hearth(s*1.72,1.841,4.049,.239,0)
    }
   }
   nave(0,0,-.52,3.491,3.412,high?5.673:4.296,rock,true)
   if(high){
    parapet(0,5.668,-.52,3.585,3.59,cream,ST)
    turret(0,-.568,2.137,6.411,cap,true,rock,ST)
    for(let j=0;j<4;j++)local(0,0,-.52,j*PI/2,()=>{
     arch(0,3.582,1.749,.451,1.023,cream)
     box(0,5.252,1.777,3.517,.151,.093,team)
    })
   }else{
    hip(0,4.218,-.52,3.578,3.687,2.144,cap,.647)
    pennant(0,6.27,-.52,1.86)
   }
   return
  }
  if(cathedral){
   nave(0,.326,-.756,4.362,5.762,3.66,'#b45941',true)
   local(0,0,-.756,0,()=>roof(2.396,3.161,3.957,2.649,false,[copper,'#39736c']))
   for(const s of ends){
    turret(s*1.606,2.226,1.609,5.347,copper,false,'#bc6348',ST)
    arch(s*1.606,3.282,3.05,.683,1.706,cream)
    box(1.606*s,6.713,2.226,.099,1.086,.092,brass)
    box(1.606*s,7.239,2.226,.631,.094,.094,brass)
    cypress(2.886*s,.383,2.177,2.217,.402)
   }
   box(0,.34,2.462,1.964,3.276,1.822,cream,ST)
   arch(0,.419,3.376,1.256,2.064,cream,pitch,true)
   disc(0,3.193,3.411,.618,brass,18);disc(0,3.193,3.426,.56,'#244458',18)
   for(let i=0;i<12;i++){
    const a=i*PI/6
    disc(.389*sin(a),3.193+.389*cos(a),3.439,.088,i%2?redDye:linen)
    rod([0,3.193,3.456],[.572*sin(a),3.193+.572*cos(a),3.456],.036,brass)
   }
   hip(0,3.663,2.511,1.933,1.818,.837,copper,.27)
   return
  }
  if(golden||stave){
   const gilded=golden?[brass,'#ffcb64']:['#364449','#253438']
   for(const s of ends){
    cutStone(s*2.528,3.176,2.246,s*.492,s<0?3:6,golden)
    hearth(s*2.528,2.307,3.176,.224,0)
    if(golden)cypress(s*3.579,.383,-.133,3.436,.477)
    else{
     nave(s*2.512,.343,0,1.338,3.181,2.638,oak)
     hip(s*2.512,2.841,0,1.634,3.534,1.04,charcoal,.104,bronze)
    }
   }
   nave(0,.331,-.094,4.49,5.476,2.194,oak)
   hip(0,2.482,-.094,5.026,5.636,1.566,gilded[0],.351,bronze)
   nave(0,3.164,-.258,2.847,3.805,1.786,logs)
   local(0,0,-.258,0,()=>roof(1.821,2.218,4.861,1.574,true,gilded))
   local(0,0,2.878,0,()=>roof(1.517,.723,2.085,1.297,true,gilded))
   if(stave){
    turret(0,-.333,1.342,6.817,charcoal,false,logs,LO)
    box(0,7.788,-.333,.113,1.211,.113,brass)
    box(0,8.48,-.333,.716,.117,.117,brass)
   }else{
    for(let i=0;i<7;i++)tube(0,6.431+i*.172,-.27,.385-.047*i,.202,.355-.047*i,brass,BL,8)
    animated('embers',0,0,0,()=>{
     for(let i=0;i<43;i++)tube(3.441*sin(i*2.45),.762+rand()*2.58,3.441*cos(i*2.45),.037,.126,0,brass,BL,5)
    })
   }
   return
  }
  // The king's hall faces long feast tables with individual drinking cups.
  nave(0,.303,-1.094,4.897,4.887,2.474,logs)
  local(0,0,-1.094,0,()=>roof(2.77,2.858,2.738,3.077,false,[red,charcoal]))
  for(const s of ends){
   turret(s*3.212,-.712,1.53,3.068,charcoal,true,oak,LO)
   const x=s*1.874
   for(const z of [1.971,3.312])box(x,.339,z,.522,.636,.126,pitch,WO)
   for(const q of ends)box(x+.57*q,.377,2.563,.233,.264,1.667,oak,WO)
   box(x,.918,2.563,.73,.11,1.731,logs,WO)
   for(let j=0;j<4;j++){
    tube(x,1.02,1.981+j*.398,.072,.191,.107,brass)
    for(const q of ends)tube(x+q*.219,1.031,1.981+j*.398,.119,.042,.148,linen)
   }
   standard(s*2.918,.341,2.27,3.429)
   tube(s*1.339,.313,3.972,.248,.747,.203,iron)
   hearth(s*1.339,1.071,3.972,.269,.211)
  }
  box(0,.41,2.777,1.281,.027,2.837,madder)
  for(const x of ends)box(.535*x,.439,2.777,.036,.018,2.837,brass)
 }
 if(type!=='hall')return landmark()

 if(stones)pillars(false)
 // The longhouse sits on a low ring of glacial stone. A guard walk and
 // split-log palisade shelter the store yard but leave the front gate open.
 tube(0,-1.19,0,5.78,1.207,5.43,'#877357',RU,31)
 tube(0,.01,0,5.42,.066,5.34,'#ac8455',PA,31)
 for(let j=0;j<39;j++){
  const a=j*tau/39
  local(sin(a)*5.438,-.218,cos(a)*5.438,a,()=>{
   box(0,0,0,.81,.288+rand()*.16,.423,j%3?ash:'#735f4a',RU)
  })
 }
 // A double row of wattle rails is lashed to the inner face of the stakes.
 const cut=.359,N=81
 for(let j=0;j<=N;j++){
  const a=cut+(tau-2*cut)*j/N,gate=j===0||j===N,post=gate||j%9===0
  const w=gate?.201:post?.174:.15
  const H=gate?2.54:.79+(1-cos(a))*.45+rand()*.21+(post?.303:0)
  const log=post?tar:j%3===0?pine:j%3===1?'#94806a':'#745543'
  const x=sin(a)*5.228,z=cos(a)*5.228
  tube(x,.058,z,w,H,w*.944,log,WO,6)
  tube(x,H+.056,z,w*.94,post?.346:.232,0,post?pine:oldPine,WO,6)
  if(post)for(const y of [H-.36,H-.093])tube(x,y,z,w*1.049,.087,w*1.049,iron,BL,8)
  if(!j)continue
  const b=a-(tau-2*cut)/N
  for(const y of [.24,.643])rod([sin(a)*5.377,y,cos(a)*5.377],[sin(b)*5.377,y,cos(b)*5.377],.087,pitch)
 }
 for(const s of ends){
  const a=s*cut
  local(sin(a)*5.228,0,cos(a)*5.228,a,()=>{
   shield(0,1.62,.232,.428,s<0?blue:madder,2)
   for(let j=0;j<2;j++)box(0,1.018+.099*j,.18,.312,.046,.025,brass)
  })
 }
 // Slightly offset heavy plinth and mossy thresholds.
 const mid=-.5
 box(0,.022,mid,4.59,.41,6.27,ash,RU)
 box(0,.368,mid,4.682,.156,6.342,pitch,WO)
 box(0,.492,mid,4.35,1.766,6.13,pine,LO,.61)
 for(const y of [.474,1.921,2.117])box(0,y,mid,4.54,.132,6.274,fir,WO)
 for(const s of ends)local(0,0,mid,s*PI/2,()=>{
  // Bowed braces support the sag of the long eaves.
  for(let j=-2;j<=2;j++){
   const x=j*1.486
   rod([x,.129,2.896],[x,1.31,2.433],.202,pitch)
   rod([x,.147,2.75],[x,1.936,2.274],.219,fir)
   box(x,.19,2.802,.326,.219,.38,ash,RU)
   box(x,.586,2.217,.203,1.766,.161,oak,WO)
   box(x,1.784,2.25,.25,.103,.219,brass)
  }
  for(const j of [-1.5,-.5,.5,1.5]){
   const x=j*1.477
   box(x,.813,2.184,.856,.862,.062,pitch,WO)
   box(x,.92,2.236,.703,.657,.049,amber)
   for(const k of [-.5,0,.5])box(x+k*.576,.889,2.269,.059,.742,.04,iron)
   box(x,1.252,2.271,.739,.064,.043,iron)
   box(x,.815,2.276,.91,.093,.149,oak)
   shield(x,1.434,2.465,.347,j<0?madder:blue,j>0?2:0)
  }
 })
 for(const s of ends)local(0,0,mid+s*3.07,s<0?PI:0,()=>{
  for(const x of ends){
   box(x*2.013,.115,0,.32,2.194,.392,fir,WO)
   rod([x*2.308,.452,.364],[x*1.648,2.291,.363],.175,oak)
   shield(x*1.556,1.326,.29,.41,x>0?madder:blue,x>0?2:0)
   box(x*1.346,.572,.113,.11,1.677,.21,pitch,WO)
  }
  box(0,.505,.096,2.184,1.91,.191,pitch,WO)
  for(let i=0;i<8;i++){
   const x=(i-3.5)*.212
   box(x,.536,.219,.193,1.713,.093,i%2?oak:'#bd793c',WO,.45,1.03)
  }
  for(const d of ends){
   box(.959*d,.426,.321,.196,1.993,.244,oak,WO)
   for(const y of [.684,1.84]){
    box(d*.524,y,.266,.799,.113,.06,iron)
    for(let i=0;i<3;i++)disc(d*(.234+i*.25),y+.053,.304,.028,brass,6)
   }
   disc(d*.185,1.267,.32,.102,pitch,10)
   disc(d*.185,1.267,.33,.072,brass,10)
   if(s>0){
    rod([d*.968,1.151,.41],[d*1.065,1.942,.574],.103,pitch)
    hearth(d*1.065,1.942,.574,.157,0)
    // Carved lozenges at the foot of the doorposts.
    for(let i=0;i<4;i++){
     const tip=t=>[d*.959+.073*sin(t*PI/2),1.012+.289*cos(t*PI/2),.449]
     rod(tip(i),tip(i+1),.027,rope)
    }
    disc(.959*d,1.012,.464,.039,brass,6)
   }
  }
  box(0,2.218,.239,2.462,.197,.409,pitch,WO)
  for(let k=-4;k<=4;k++){
   const x=k*.24
   beam([x-.094,2.252,.448],[x,2.366,.448],.032,brass)
   beam([x+.094,2.252,.448],[x,2.366,.448],.032,brass)
  }
 })
 // Roof vent in the central bay. Black iron louvers protect the hearth
 // from rain while letting the smoke drift across the ridge.
 local(0,0,mid,0,()=>roof(2.758,3.54,1.649,3.823))
 box(0,4.962,-1.567,.76,.875,.617,pitch,LO)
 for(const y of [5.632,5.769])box(0,y,-1.567,.888,.08,.712,pine,WO)
 for(const x of ends)for(const z of ends)box(.331*x,5.778,-1.567+.253*z,.096,.337,.096,oak,WO)
 for(const x of ends){
  beam([0,6.286,-1.567],[x*.548,5.978,-1.567],.778,oldPine,.131,WO)
  rod([x*.548,5.957,-1.961],[x*.548,5.957,-1.174],.118,tar)
 }
 smoke(0,6.285,-1.567,.913)

 // Front steps, a stacked firewood rack and a stone-ringed cooking hearth.
 for(let i=0;i<4;i++){
  const z=2.82+i*.342
  box(0,.075,z,2.048+.073*i,.427-.095*i,.369,oak,WO)
  box(0,.429-.095*i,z+.174,2.141+.073*i,.067,.16,fir,WO)
 }
 for(const x of ends)for(let k=0;k<4;k++)box(x*.559,.069,4.096+k*.366,1.032,.04,.312,k===1?ash:'#baab98',PA)
 local(-3.149,0,2.244,0,()=>{
  for(let k=0;k<11;k++){
   const a=k*tau/11
   local(.738*sin(a),.066,.738*cos(a),a,()=>box(0,0,0,.392,.263+rand()*.136,.256,k%2?ash:'#625748',RU))
  }
  tube(0,.088,0,.661,.19,.602,pitch,RU,11)
  for(let k=0;k<5;k++){
   const a=k*PI/5
   rod([.602*sin(a),.289,.602*cos(a)],[-.602*sin(a),.289,-.602*cos(a)],.133,'#734021')
  }
  hearth(0,.426,0,.436,.49)
 })
 standard(-4.344,.092,-.483,3.577)
 function production(kind){
  // The working yard takes the place of the firewood rack. A separate
  // roofline or tool is visible above the palisade from any overhead view.
  if(kind==='smith'){
   box(3.618,.087,.372,1.66,.416,2.994,ash,RU)
   box(3.618,.492,-.28,1.353,1.066,1.325,basalt,RU)
   tube(3.56,1.543,-.27,.741,.586,.431,'#836454',RU,8)
   tube(3.56,2.085,-.27,.443,1.008,.351,basalt,ST,8)
   for(const y of [2.068,2.786,3.051])tube(3.56,y,-.27,.48,.127,.48,iron,BL,8)
   tube(3.56,3.175,-.27,.321,.011,.321,pitch,BL,8)
   smoke(3.56,3.203,-.27,.762)
   box(3.621,.461,.972,1.226,.651,1.24,basalt,RU)
   hearth(3.63,1.125,1.29,.389,.262)
   for(const s of ends){
    box(3.619+s*.531,1.088,.633,.175,.776,.678,ash,RU)
    box(3.619+s*.531,1.619,.716,.217,.092,.818,iron)
   }
   box(3.619,1.823,.642,1.353,.117,.679,pitch)
   // Bellows, a banded stump and the tapered horn of a smith's anvil.
   for(let k=0;k<4;k++){
    const r=k%2?.334:.293
    tube(3.591,.51,-1.341,r,.107,r+.045,k%2?tar:pine,WO,8)
   }
   rod([3.591,.713,-1.351],[3.57,1.163,-.887],.133,iron)
   rod([3.591,.904,-1.334],[3.591,.987,-2.059],.094,pine)
   tube(3.465,.102,2.254,.34,.708,.321,pine,WO,8)
   for(const y of [.356,.683])tube(3.465,y,2.254,.347,.077,.347,iron,BL,8)
   box(3.465,.794,2.254,.521,.098,.403,iron)
   box(3.465,.862,2.254,.283,.345,.328,iron)
   box(3.465,1.121,2.254,.617,.13,.336,'#99a1aa')
   const horn=[4.157,1.236,2.254]
   for(const z of ends){
    face(iron,[3.762,1.099,2.254+z*.149],[3.762,1.247,2.254+z*.149],horn,null)
   }
   face('#bcc6cf',[3.762,1.247,2.105],[3.762,1.247,2.403],horn,null)
   return
  }
  if(kind==='loom'){
   box(3.658,.05,.403,1.468,.135,3.968,'#6f8942',RU)
   // Upright loom, toothed comb, warp lines, dyed patterned weft and spindles.
   local(3.638,0,.033,1.038,()=>{
    for(const s of ends){
     box(s*.973,.107,0,.173,2.657,.195,pitch,WO)
     rod([s*.973,.132,.468],[s*.973,1.286,0],.1,oak)
     tube(s*.973,2.747,0,.124,.216,0,brass)
    }
    for(const y of [.507,1.211,2.603])box(0,y,0,2.274,.137,.172,oak,WO)
    for(let i=0;i<20;i++)box(i*.078-.738,.51,.099,.022,2.142,.022,linen)
    for(let i=0;i<8;i++){
     box(0,.51+i*.183,.142,1.638,.185,.049,i%2?linen:'#1e7989')
     for(let j=-2;j<=2;j++)disc(.292*j,.597+i*.183,.178,.076,i%2?madder:brass,4)
    }
   })
   for(const z of [-1.297,1.617]){
    for(const i of [-1,1])for(const j of ends)box(3.61+.185*i,.136,z+.172*j,.088,.348,.096,pitch)
    tube(3.61,.337,z,.271,.211,.427,'#ccb997',BL,8)
    tube(3.61,.536,z,.427,.246,.281,linen,BL,8)
    tube(3.776,.463,z+.318,.156,.23,.139,pitch,BL,7)
   }
   return
  }
  if(kind==='bees'){
   for(let j=0;j<4;j++){
    const x=3.65+.169*sin(j*4),z=1.647-j*1.082,h=.612+.211*(j%2)
    tube(x,.068,z,.104,h,.123,pitch,WO,7)
    tube(x,h,z,.48,.093,.48,oak,WO,9)
    for(let i=0;i<8;i++){
     const r=.431*Math.sqrt(1-(i/8)**2)
     tube(x,h+.087+.108*i,z,r+.023,.113,r-.017,i%2?'#e1a12f':'#ffc456',BL,12)
    }
    tube(x,h+.974,z,.167,.154,0,brass,BL,8)
    disc(x,h+.31,z+.439,.094,pitch)
   }
   animated('swarm',3.65,1.95,.093,()=>{
    for(let i=0;i<17;i++)box(.704*sin(i*4.32),.187*cos(2*i),1.68*cos(i*7),.059,.059,.059,i%3?brass:iron)
   })
   for(const x of [3.118,4.369])for(let i=0;i<12;i++){
    const z=1.967-i*.348,h=.282+.317*rand()
    tube(x,.121,z,.163,h,.042,'#729243',BL,5)
    tube(x,h+.072,z,.041,.117,.109,i%2?'#bf85da':'#eff8bc',BL,5)
   }
   return
  }
  // Wheat and bundled straw behind split oak rails.
  box(3.66,.032,.107,1.606,.131,4.791,'#75503d',RU)
  for(const s of ends){
   for(const y of [.443,.801])box(3.66+s*.801,y,.107,.081,.094,4.74,oak,WO)
   for(let j=-2;j<=2;j++)box(3.66+s*.801,.097,j*1.145,.096,.902,.114,oak,WO)
  }
  for(let j=0;j<18;j++)for(let i=0;i<6;i++){
   const x=3.027+.255*i+.093*rand(),z=-2.109+.244*j+.074*rand(),h=.842+.562*rand()
   tube(x,.141,z,.105,h,.086,i%2?'#e2a235':'#cd8f27',BL,4)
   tube(x,h+.135,z,.131,.302,0,i%3?'#ffe177':'#ffb742',BL,5)
  }
  for(const s of ends)hay(3.423+s*.347,2.83,.412)
 }
 if(attachment)production(attachment)
 else {
 for(let j=0;j<3;j++){
  for(let i=0;i<4-j;i++){
   const x=3.401+.194*j+.382*i
   rod([x,.263+j*.35,-1.043],[x,.263+j*.35,.536],.338,j%2?oak:fir)
   disc(x,.263+j*.35,.543,.133,logs,8)
  }
 }
 barrel(3.41,1.373,.947);barrel(4.137,1.53,.779)
 crate(3.417,2.16,.684,.107);crate(3.327,2.122,.485,.816)
 }
 if(attachment==='farm')return
 // A short spear stand and spare painted shields by the gate.
 for(const d of ends)box(2.906+d*.731,.093,3.113,.112,1.283,.11,fir,WO)
 box(2.906,.866,3.119,1.667,.103,.12,oak)
 for(let i=0;i<5;i++){
  const x=2.384+i*.269,h=1.643+rand()*.547
  tube(x,.095,3.186,.035,h,.032,oak,WO,6)
  tube(x,.061+h,3.186,.082,.298,0,'#a4b7c8',BL,5)
 }
 shield(2.559,.671,3.276,.462,blue,1)
 shield(3.313,.61,3.318,.461,madder,3)
}

// A narrow clinker hull with strakes that run up into the stem and stern.
// The planking, shields and rigging stay in one opaque batch.
function drakkar(k,shield,crew,role,gunners,spears){
 const axe=role==='drakkar',fish=role==='knarr',demo=role==='demo'
 const {face,local,box,tube,disc,beam,animated,WO,team,barrel,BL}=k
 const {sin,cos,PI,abs}=Math,sides=[-1,1]
 const pitch='#331d18',oak='#984d2a',pine='#d89452',brass='#efb050',iron='#39333d',rope='#d4a967',linen=axe?'#edb746':'#fff4cf',red=axe?'#1e2d38':fish?'#307985':demo?'#57231b':'#c11a22'
 const width=t=>.045+.791*(1-abs(t)**2.14)**.81
 const sheer=t=>.63+.744*t**4
 const p=(s,t,h=1,r=1)=>[s*width(t)*r,(sheer(t)+.24)*h-.24,t*(3.23-(1-h)*.788*t**4)]
 for(const s of sides){
  const bands=[[-.03,.33,pitch],[.27,.68,'#642f1c'],[.46,.82,'#a85c2c'],[.63,.93,'#844220'],[.78,.989,'#ab6931'],[.86,1.016,pitch],[.934,1.026,red],[.97,1.058,brass],[1,1.016,pitch]]
  for(let j=0;j<20;j++){
   const a=j/10-1,b=(j+1)/10-1
   const q=(t,i)=>p(s,t,bands[i][0],bands[i][1])
   for(let i=1;i<bands.length;i++)face(bands[i][2],q(a,i-1),q(b,i-1),q(b,i),q(a,i),WO,.7,1.17)
   face('#985934',p(s,a,.57,.84),p(s,b,.57,.84),p(s,b,.57,0),p(s,a,.57,0),WO)
   face(pine,p(s,a,.57,.84),p(s,b,.57,.84),p(s,b,1),p(s,a,1),WO)
   beam(p(s,a),p(s,b),.047,pitch)
   if(j%2===0)beam(p(s,a,.57,.82),p(s,a,1,.95),.038,pitch)
  }
  for(let i=-4;i<=4;i++){
   if(fish&&i%3||demo&&i%2)continue
   const t=i*.157,z=t*3.23
   local(s*(width(t)+.056),sheer(t)+.037,z,s*PI/2+t*.447*s,()=>{
    shield(0,0,0,.248,i%2?team:red,(i+4)%4)
   })
   beam([s*.07,.246,z],[s*width(t)*.84,sheer(t)-.188,z],.085,pine,.124)
  }
  // Bank pivots share the same x coordinate so all blades enter together.
  animated(s===1?'starboard':'port',s*.79,.317,0,()=>{
   for(let i=-4;i<=4;i++){
    const z=i*.501-.21
    const a=u=>[s*u,-.325*u,z-.226*u]
    beam(a(-.55),a(1.05),.042,oak)
    beam(a(.91),a(1.347),.124,pine,.051)
    beam(a(1.292),a(1.355),.125,brass,.053)
   }
  })
 }
 // Curled stern. The prow has brass cheek plates and a carved, antlered head.
 const R=(a,b,r,c)=>{beam([0,...a],[0,...b],r,c,r,WO)}
 const spiral=t=>[1.346+(1-cos(t))*.311,-3.228-sin(t)*(.246-.024*t)]
 for(let i=0;i<14;i++)R(spiral(i*.385),spiral((i+1)*.385),.168-.006*i,i%3?oak:brass)
 const prow=[[.66,2.911],[1.381,3.257],[1.696,3.248],[1.964,3.113],[2.233,3.19],[2.233,3.408],[2.159,3.707]]
 for(let i=1;i<prow.length;i++){
  R(prow[i-1],prow[i],i===5?.289:.191,i===6?brass:oak)
  for(const s of sides)beam([.098*s,...prow[i-1]],[.098*s,...prow[i]],.052,brass)
 }
 R([2.058,3.326],[1.989,3.671],.074,pine)
 for(const s of sides)local(0,0,0,s*PI/2,()=>{
  disc(-s*3.318,2.267,.154,.064,brass);disc(-s*3.317,2.263,.16,.04,pitch)
  beam([-s*3.157,2.31,.064],[-s*2.983,2.514,.136],.075,brass)
  face(linen,[-s*3.559,2.091,.084],[-s*3.622,2.103,.084],[-s*3.615,1.993,.084],null)
 })
 tube(0,.01,0,.094,4.676,.051,pitch,WO,9)
 for(const y of [.44,1.51,4.06,4.47])tube(0,y,0,.093,.069,.093,brass)
 for(const s of sides){
  for(const a of [-.54,-.22,.21])beam([0,4.136,0],p(s,a),.022,pitch)
  beam([0,4.47,0],[0,1.32,s*3.207],.025,rope)
  beam([1.727*s,1.668,.257-.39*s],[s*.727,.645,-1.229],.019,rope)
 }
 const S=(u,v,l=0)=>[(u-.5)*3.613*(1-.076*v),-2.523*v+.082*sin(PI*u)*v,
  .52*sin(v*PI)+.061*sin(u*PI)+.089*sin(6*PI*u)*v*(1-v)+(.5-u)*.794+l]
 animated('sail',0,4.165,.213,()=>{
  beam(S(-.053,0),S(1.053,0),.089,oak)
  for(let j=0;j<9;j++){
   const a=j/9,b=(j+1)/9
   for(let i=0;i<12;i++){
    const c=i/12,d=(i+1)/12
    face(j%2?linen:red,S(a,c),S(a,d),S(b,d),S(b,c),undefined,.95+.11*sin(c*8))
    if(j===0||j===8)beam(S(j/8,c),S(j/8,d),.024,rope)
   }
   for(const c of [0,1])beam(S(a,c),S(b,c),.025,brass)
   beam(S(a,-.034),S(a,.034),.047,rope)
  }
  // Bronze-rimmed black rondel bearing a painted ivory raven.
  const Q=(u,v,h=0)=>S(.5+.182*u,.486+.244*v,h+.072+.172*(1-v*v))
  for(let i=0;i<28;i++){
   const F=(i,r,h=0)=>Q(cos(i*PI/14)*r,sin(i*PI/14)*r,h)
   face(brass,Q(0,0),F(i,1),F(i+1,1),null)
   face('#18333c',Q(0,0,.036),F(i,.894,.036),F(i+1,.894,.036),null)
  }
  for(const s of sides){
   for(let j=0;j<3;j++)face(linen,Q(0,-.045,.164),Q(s*(.732-j*.091),-.492+j*.247,.131),Q(.258*s,.134+j*.051,.147),null)
   face(linen,Q(0,-.31,.163),Q(.216*s,.59,.133),Q(.021*s,.483,.159),null)
  }
  face(linen,Q(-.144,-.338,.18),Q(.14,-.342,.18),Q(.333,-.206,.18),Q(-.142,-.071,.18))
 })
 animated('flag',0,4.636,0,()=>{
  face(team,[0,0,0],[.64,0,0],[.872,-.156,0],[0,-.291,0])
  face(brass,[.028,-.149,0],[.292,-.044,0],[.541,-.15,0],[.292,-.241,0])
 })
 // The two bowmen keep a clear shot forward. Each passenger adds another
 // helmet, tunic, bow and arrow on a thwart, alternating sides from the bow.
 if(demo){
  for(const z of [-1.479,-.658,.631,1.552])for(const x of [-.314,.314])barrel(x,z,.873)
  animated('lamp',0,.988,1.55,()=>{
   for(let i=0;i<7;i++)tube(.352*sin(i*7),0,.211*cos(i*7),.173,.533+.31*cos(i),0,i%2?'#ff8e1e':'#ffce65')
  })
  return
 }
 if(fish||axe){
  animated('net',.765,.814,.259,()=>{
   const p=(a,b)=>[.704*b,-.697*b-.126*sin(a*PI),-1.11+1.972*a+.09*sin(PI*b)]
   for(let i=0;i<=9;i++){
    const u=i/9
    for(let j=0;j<4;j++){
     beam(p(u,j*.25),p(u,(j+1)*.25),.018,rope)
     beam(p(j*.25,u),p((j+1)*.25,u),.018,rope)
    }
    const [x,y,z]=p(u,1)
    tube(x,y,z,.047,.097,.051,i%2?oak:brass)
   }
  })
  if(fish)for(const z of [-1.67,-.787,1.34])barrel(-.248,z,.835)
 }
 const seats=axe?[[0,2.359],[0,-2.36],[-.37,1.57],[.37,1.57],[-.37,-1.64],[.37,-1.64]]:[[0,2.359],[0,-2.36]]
 for(let j=0;j<crew;j++)seats.push([(j%2?-.365:.365),1.814-.692*Math.floor(j/2)])
 const armed=axe?seats:seats.filter((_,i)=>i===0||i>1&&i<=+gunners+1)
 animated('archers',0,.33,0,()=>{
  seats.forEach(([x,z],i)=>{
   tube(x,.057,z,.137,.343,.179,i<2?red:team,WO,7)
   tube(x,.39,z,.142,.144,.103,pitch,undefined,7)
   tube(x,.465,z,.106,.184,.119,'#d58d60',undefined,7)
   tube(x,.568,z,.139,.129,.054,fish||(!axe&&i>1+Number(gunners))?oak:iron,undefined,8)
   tube(x,.572,z,.146,.039,.146,brass,undefined,8)
   tube(x,.694,z,.049,.042,0,brass)
   beam([x-.123,.432,z],[x-.125,.458,z+.292],.083,team)
   beam([x+.124,.424,z],[x-.089,.502,z+.094],.07,team)
  })
 })
 if(fish)return
 if(axe){
  animated('bows',0,0,0,()=>{
   for(const [x,z] of armed){
    if(spears){
     beam([x-.132,.459,z+.091],[x-.132,1.666,z+.427],.038,pine)
     tube(x-.132,1.651,z+.427,.079,.226,0,'#e1e6e9',BL,6)
     continue
    }
    beam([x-.132,.707,z+.213],[x-.132,1.24,z+.276],.049,pine)
    box(x-.121,1.181,z+.293,.154,.081,.104,iron)
    face('#c4d4e4',[x-.12,1.21,z+.3],[x-.269,1.308,z+.31],[x-.316,1.072,z+.31],[x-.121,1.14,z+.298])
   }
  })
  return
 }
 animated('bows',0,0,0,()=>{
  for(const [x,z] of armed)for(const d of sides){
   beam([x-.124,.803,z+.355],[x-.124,.803+d*.286,z+.238],.037,brass)
   beam([x-.124,.803+d*.286,z+.238],[x-.124,.83,z+.068],.011,linen)
  }
 })
 animated('arrows',0,0,0,()=>{
  for(const [x,z] of armed){
   beam([x-.102,.818,z+.035],[x-.102,.943,z+.758],.023,linen)
   beam([x-.102,.941,z+.702],[x-.102,.958,z+.795],.048,iron)
  }
 })
}
