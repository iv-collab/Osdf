// The three military orders use the infantry skeleton and its mail, cloth,
// leather and metal atlas. All pieces are baked into the soldier's one mesh.
import {Color} from 'three'
const sides=[-1,1],{sin,cos,PI}=Math
const flax=0xfffae6,shade=0xd3cbb6,mail=0x9ca9b9,deep=0x25212b,bronze=0xad733c,brass=0xe6b861
const hide=0x502e20,strap=0x78462a,iron=0x455366,steel=0x909fb1,silver=0xd3dce6,black=0x14151c
const tone=(c,k)=>new Color(c).multiplyScalar(k)
export function orderKit(k,style){
 if(!['templeKnight','crestedKnight','hoodedBrother'].includes(style))return
 k.order=style
 k.hood=style==='hoodedBrother'
 k.crest=style==='crestedKnight'
 k.spear=k.shield=k.bow=k.gun=k.cross=k.roman=k.service=k.horn=false
 k.noble=k.heavy=true
 k.cloth=k.hood?0x292a30:flax
 k.crossDye=k.hood?flax:k.crest?0x16171f:0xb61221
 k.metal=k.gear>=2?0xa9bbc9:steel
 k.trim=k.gear===3?0xffdd85:k.gear===2?silver:k.crest?iron:bronze
}
// Sew each arm in two halves. Project onto the folds of both the surcoat
// and the mantle so the emblem moves with the fabric under the embroidery.
function badge(b,k,point){
 const w=k.hood?.49:k.crest?.39:.35
 for(let j=0;j<4;j++)for(const s of sides){
  const at=(u,v)=>{
   const a=j*PI/2,t=s*v*(.1+w*u*u)
   return point(cos(a)*u+sin(a)*t,sin(a)*u-cos(a)*t)
  }
  for(const [a,d] of [[.06,.39],[.39,.7],[.7,1]]){
   const notch=k.hood&&d===1?.79:d
   b.panel(k.crossDye,[at(a,0),at(a,1),at(d,1),at(notch,0)])
  }
 }
 if(!k.hood)b.panel(k.crossDye,[point(-.125,-.125),point(.125,-.125),point(.125,.125),point(-.125,.125)])
}
export function orderCoat(b,k){
 const {panel,box,egg,rod,shell}=b,{cloth,color,hood,mount}=k
 const hem=mount?.75:.496
 b.finishAs(7)
 shell(mail,[[hem,.254,.194],[hem+.054,.251,.186],[.813,.215,.162],[.956,.20,.153]],32,9,.038,!mount)
 b.finishAs(1)
 shell(iron,[[hem-.006,.255,.198],[hem+.014,.258,.196]],32,9,.039,!mount)
 b.finishAs(0)
 // The split flaps follow their respective thighs through a stride.
 for(const s of sides){
  const at=(u,v)=>{
   const x=(.197+.026*v)*u+.028*v*v
   return [s*x,.954-(.953-hem-.035)*v+.043*v*u*u,.165+.085*v-.076*u*u+.013*cos(3*u*PI),v===1&&!mount?'leg'+s:null]
  }
  for(let j=0;j<8;j++){
   const band=(a,d,c)=>panel(c,[at(j/8,a),at(j/8,d),at((j+1)/8,d),at((j+1)/8,a)])
   band(0,.914,j===7?color:j%3===0?tone(cloth,.79):cloth)
   band(.914,.94,k.trim)
   band(.94,1,color)
  }
 }
 b.pivot('body','waist',0,.954,0)
 b.finishAs(7)
 shell(mail,[[.942,.192,.147],[1.235,.263,.173],[1.34,.213,.157],[1.415,.14,.123]],26)
 b.finishAs(0)
 shell(cloth,[[.942,.206,.158],[1.041,.217,.167],[1.173,.252,.189],[1.247,.271,.185],[1.316,.267,.163],[1.365,.174,.149],[1.388,.122,.114]],30,9,.029)
 // Raised front panel, edged in the player's livery.
 const front=(x,t,offset=0)=>[x*(.17+.057*t),.945+.39*t,.183+.029*sin(PI*t)-.059*x*x+.005*cos(8*x)+offset]
 for(let j=-7;j<7;j++){
  const a=j/7,d=(j+1)/7
  for(const [t,h] of [[0,.5],[.5,1]])panel(j===-7||j===6?color:cloth,[front(a,t),front(d,t),front(d,h),front(a,h)])
 }
 badge(b,k,(x,y)=>front(.675*x,.499+.34*y,.012))
 b.finishAs(3)
 shell(hide,[[.916,.22,.209],[.962,.224,.205],[.995,.219,.202]],24)
 for(const y of [.921,.984])shell(strap,[[y,.224,.212],[y+.008,.224,.212]],24)
 b.finishAs(1)
 box(brass,0,.957,.213,.096,.073,.021)
 box(hide,0,.957,.226,.069,.049,.01)
 box(brass,.019,.957,.234,.058,.009,.009)
 for(const s of sides){
  for(const t of [.4,.75,1.08])egg(brass,.223*s*sin(t),.953,.213*cos(t),.016,.016,.018,null,5)
  if(k.gear>0)egg(k.trim,.117*s,.955,.187,.035,.035,.024,null,6)
 }
 b.finishAs(3)
 box(hide,.201,.879,.11,.109,.13,.087,[0,.53,.06])
 box(strap,.213,.902,.135,.119,.052,.059,[0,.53,.06])
 egg(brass,.229,.889,.163,.019,.019,.019,null,5)
 // Baldric and empty, iron-shod scabbard at the left hip.
 const sc=t=>[.223+.068*t,.953-.504*t,.054-.472*t]
 rod(hide,sc(0),sc(1),.037,.018,7)
 for(const t of [0,.117,.949])rod(k.trim,sc(t),sc(t+.056),.042-.019*t,.041-.022*t,8)
 b.finishAs(7)
 shell(mail,[[1.319,.215,.16],[1.357,.166,.149],[1.414,.144,.139],[1.466,.149,.147]],24,7,.028)
 b.finishAs(0)
 egg(cloth,0,1.326,-.098,.666,.186,.344,null,16)
 for(const s of sides){
  const pt=(t,u)=>[s*(.121+.212*t),1.308+.066*sin(t*PI)+u*.042,.146-.13*t+u*.021]
  for(let i=0;i<6;i++)panel(tone(cloth,.84),[pt(i/6,-1),pt(i/6,1),pt((i+1)/6,1),pt((i+1)/6,-1)])
  b.finishAs(1)
  egg(k.trim,.168*s,1.308,.159,.087,.088,.035,null,10)
  egg(({Fire:0xe32b20,Ice:0x50cbee,Power:0xac64fc})[k.gem]||color,.168*s,1.308,.18,.056,.055,.021,null,8)
  b.finishAs(0)
 }
 // Upper folds come from the shoulder. The lower section takes a delayed
 // turn and lift from the train bone as the figure runs or lunges.
 b.pivot('cape','body',0,1.332,-.143)
 const low=mount?.855:.171
 b.pivot('train','cape',0,low+.196,-.342)
 b.use('cape')
 const drape=(x,t,offset=0)=>[x*(.302+.099*t),1.352+(low-1.352)*t+.038*cos(x*PI*2.7)*t*t,
  -.218-.287*(1.352-low)*t+.112*x*x+(.019+.023*t)*cos(5*PI*x)-offset,t>=.78?'train':'cape']
 for(let j=-16;j<16;j++){
  const a=j/16,d=(j+1)/16
  const band=(u,v,c)=>panel(c,[drape(a,u),drape(d,u),drape(d,v),drape(a,v)])
  const c=j===-16||j===15?color:j%6===0?tone(cloth,.77):cloth
  band(0,.38,c);band(.38,.78,c);band(.78,.927,c)
  band(.927,.945,k.trim);band(.945,1,color)
 }
 badge(b,k,(x,y)=>drape(.63*x,.396-.266*y,.028))
 b.finishAs(-1)
}
export function orderSleeve(b,k,s,shoulder,elbow){
 const {rod,egg}=b
 const at=t=>shoulder.map((v,i)=>v+(elbow[i]-v)*t)
 b.finishAs(7)
 rod(mail,shoulder,elbow,.116,.092,12)
 b.finishAs(0)
 egg(k.cloth,...shoulder,.245,.224,.246,null,11)
 rod(k.cloth,at(.045),at(.771),.124,.113,14)
 rod(k.color,at(.56),at(.72),.125,.124,14)
 rod(k.cloth,at(.719),at(.78),.118,.116,14)
 b.finishAs(1)
 rod(k.trim,at(.53),at(.569),.126,.125,14)
 for(const angle of [0,.6,1.2]){
  const [x,y,z]=at(.634)
  egg(brass,x+s*.119*sin(angle),y+.034*sin(angle),z+.12*cos(angle),.014,.014,.014,null,5)
 }
 b.finishAs(-1)
}
function wings(b,k){
 const {rod,panel,egg}=b
 for(const s of sides){
  const p=(u,v,d=0)=>[s*u,v,d]
  const core=[[.139,1.636,.054],[.215,1.691,.058],[.271,1.766,.055],[.301,1.859,.047],[.302,1.963,.038],[.267,2.053,.023],[.202,2.129,.003]]
  for(let j=0;j<6;j++){
   const [x,y,w]=core[j],[u,v,r]=core[j+1]
   const a=p(x,y,-.021),q=p(u,v,-.021)
   rod(j%2?0x222632:0x181b24,a,q,w,r,9)
   egg(black,...a,w*2,w*2,w*2,null,9)
   if(j===0||j===2||j===4)rod(k.gear?brass:silver,a,p(x+.16*(u-x),y+.16*(v-y),-.021),w+.004,w+.003,10)
   // Each feather has a raised midrib, a swept tip and a silver barb.
   const span=.082+.077*sin((j+.2)*.57)
   const left=p(x,y,-.008),right=p(u,v,-.008),tip=p(x+span,y+.116,-.097)
   const ridge=p((x+u)*.5+.055,y+.059,.008)
   panel(0x191c25,[left,tip,ridge])
   panel(iron,[ridge,tip,right])
   panel(black,[left,ridge,right])
   rod(j===0?brass:steel,ridge,tip,.008,.002,5)
  }
  egg(k.trim,...p(.151,1.633),.046,.102,.107,null,9)
 }
}
function greatHelm(b,k){
 const {shell,rod,egg,panel,tube}=b
 b.finishAs(1)
 const stripe=k.crest?0x292c33:brass
 shell(k.metal,[[1.382,.144,.159,0,.024],[1.411,.152,.172,0,.024],[1.529,.161,.175,0,.018],[1.63,.163,.164,0,.012],[1.702,.155,.152,0,.006],[1.727,.138,.134,0,.006],[1.734,.003,.003,0,.006]],28)
 for(const [y,r,d] of [[1.398,.155,.18],[1.665,.165,.161],[1.703,.158,.155]]){
  shell(y===1.665?k.trim:iron,[[y-.008,r,d,0,y<1.5?.023:.009],[y+.009,r+.001,d+.002,0,y<1.5?.023:.009]],28)
  for(let j=0;j<13;j++){
   const a=j*2*PI/13
   egg(silver,(r+.001)*sin(a),y,(d+.002)*cos(a)+(y<1.5?.023:.009),.013,.014,.013,null,5)
  }
 }
 // Narrow eye slits between bent reinforcing bands. Vent holes follow
 // the curve of the cheeks, with a bright edge below each perforation.
 for(const s of sides){
  const plate=(a,y,offset=0)=>[s*.17*sin(a),y,.017+.181*cos(a)+offset]
  for(const [y,d,c] of [[1.53,.022,stripe],[1.552,.026,black],[1.578,.023,stripe]]){
   for(let j=0;j<5;j++){
    const a=j*.216,q=a+.216
    panel(c,[plate(a,y),plate(q,y),plate(q,y+d),plate(a,y+d)])
   }
  }
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const a=.227+.199*i+.045*(j%2),y=1.439+.031*j
   egg(iron,...plate(a,y-.003,.001),.016,.014,.016,null,6)
   egg(black,...plate(a,y,.004),.013,.013,.012,null,6)
  }
  for(const a of [.185,.56,.903])egg(silver,...plate(a,1.591,.005),.011,.012,.011,null,5)
 }
 const points=[[1.389,.205],[1.557,.207],[1.677,.179],[1.713,.166],[1.739,.132],[1.741,-.1]]
 for(let j=0;j<points.length-1;j++){
  const [y,z]=points[j],[v,w]=points[j+1]
  const at=(s,t,u)=>[.019*s,t,u]
  panel(stripe,[at(-1,y,z),at(1,y,z),at(1,v,w),at(-1,v,w)])
  for(const s of sides)rod(iron,at(s,y,z),at(s,v,w),.003,.003,4)
 }
 for(const [y,z] of points.slice(0,4))egg(silver,0,y,z,.014,.014,.012,null,6)
 if(k.crest)wings(b,k)
 b.finishAs(-1)
}
function hoodedHead(b,k){
 const {egg,shell,panel,rod}=b
 const skin=0xd49361,hair=0x5e3826
 b.finishAs(3)
 shell(skin,[[1.391,.058,.068,0,.074],[1.427,.105,.099,0,.05],[1.475,.122,.125,0,.034],[1.524,.128,.116,0,.029],[1.585,.129,.135,0,.022],[1.628,.112,.111,0,.017],[1.663,.006,.007]],22)
 for(const s of sides){
  const at=(x,y,z)=>[x*s,y,z],turn=[0,.334*s,.08*s]
  egg(0x733e27,...at(.049,1.515,.138),.064,.031,.018,turn,9)
  egg(0xefd2a5,...at(.048,1.514,.146),.047,.015,.013,turn,8)
  egg(0x26231f,...at(.047,1.515,.153),.016,.016,.009,turn,7)
  egg(flax,...at(.045,1.518,.157),.005,.005,.004,null,5)
  rod(hair,at(.014,1.529,.154),at(.077,1.542,.137),.01,.012,6)
  rod(hair,at(.077,1.542,.137),at(.101,1.529,.112),.012,.003,6)
  panel(skin,[at(0,1.545,.151),at(0,1.469,.19),at(.027,1.463,.16)])
  egg(0xb87443,...at(.016,1.466,.164),.027,.017,.024,null,7)
 }
 egg(0x46221b,0,1.424,.169,.094,.013,.012,null,7)
 shell(hair,[[1.306,.011,.033,0,.149],[1.341,.069,.056,0,.125],[1.39,.104,.081,0,.093],[1.418,.116,.094,0,.069]],18,7,.073)
 for(const s of sides){
  for(let j=0;j<6;j++){
   const x=j*.021,c=j%2===0?0x704126:0x492c21
   rod(c,[x*s,1.406+.064*(j/5)**2,.16-.06*(j/5)**2],[x*.65*s,1.305+.067*(j/5)**2,.168-.026*(j/5)**2],.02,.005,7)
  }
  rod(hair,[0,1.447,.163],[.067*s,1.431,.154],.015,.019,7)
  rod(hair,[.067*s,1.431,.154],[.093*s,1.397,.124],.019,.005,7)
 }
 // Open-front cowl. Each row moves the seam towards the face and folds
 // the hood over the brow, leaving an uninterrupted opening for the eyes.
 b.finishAs(0)
 const rows=[
  [1.357,.211,.195,.133,-.024],[1.413,.173,.172,.12,-.019],[1.504,.166,.201,.105,-.003],
  [1.551,.165,.209,.098,.003],[1.601,.157,.211,.06,.003],[1.634,.144,.186,.001,-.002],
  [1.68,.112,.138,0,-.013],[1.714,.053,.085,0,-.032],[1.73,.001,.003,0,-.044]]
 for(const s of sides){
  const at=(i,t)=>{
   const [y,w,d,r,z]=rows[i],a=Math.asin(r/w)*(1-t)+PI*t
   return [s*w*sin(a),y-.014*Math.sin(a),z+d*cos(a)]
  }
  for(let i=0;i<rows.length-1;i++){
   for(let j=0;j<12;j++){
    const a=j/12,t=(j+1)/12
    panel(j%4===0?0x21222a:0x302f38,[at(i,a),at(i,t),at(i+1,t),at(i+1,a)])
   }
   if(i<5)rod(0x494647,at(i,0),at(i+1,0),.013,.014,7)
  }
 }
 b.finishAs(-1)
}
export function orderHead(b,k){
 if(k.hood)hoodedHead(b,k)
 else greatHelm(b,k)
}
