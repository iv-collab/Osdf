import {elements} from "./elements.js"
import * as T from "three"
import {canPack} from "./treasure.js"

const slots=["weapon","head","chest","offhand","feet","hands","ring","neck","back","stone"]
export function outfitKey(u){
 if(!u.worn)return ""
 let tag=""
 for(const slot of slots){
   const i=u.worn[slot]
   if(i)tag+=slot+"."+i.key+"."+i.quality+"."+i.plus+"."+(i.element||"")+"/"
 }
 return tag
}

const dark=0x291913,leather=0x75391e,hide=0xb36733,piping=0xe6a45f,oldGold=0xb57832,gold=0xffd66f,shine=0xffeda0
const facets={crystal:0xc781ff,ruby:0xff3855,frost:0x42ebff,
 leafband:0x45d887,emberband:0xff5634,moonband:0x5ca7ff,kingsband:0xcf7aff,
 feltcap:0x8abcac,nasalhelm:0xc19251,greathelm:0x739ab8,goldhelm:0xf94f45,
 wraps:0xe7d2ab,bracers:0xbd884b,gauntlets:0xc7d6de,sandals:0xb58655,hideboots:0x94603c,greaves:0xc7d6de}
const fabric={quilt:0xc19647,scalecoat:0x718493,plate:0x93a4b7,surcoat:0x295a9d,
 wraps:0xbca682,bracers:0x794229,gauntlets:0x65768a,sandals:0x694327,hideboots:0x593528,greaves:0x647893}
const tint=x=>elements[x?.element]?.color||facets[x?.key]||[0xd0d8df,0x65ded4,0xc799ff,0xffbb4a][x?.quality]||gold
const metal=x=>x?.plus>0?gold:x?.quality>=2?0xe9b560:0xb1c3da
const cloth=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x242121,shininess:22})
// A single geometry per articulated joint. All colours are baked into
// vertices so the software sprite renderer sees the very same fittings.
export function casting(){
 const vertices=[],colors=[]
 function triangle(c,a,b,d,shade=1){
  vertices.push(...a,...b,...d)
  const {r,g,b:B}=new T.Color(c)
  for(let i=0;i<3;i++)colors.push(r*shade,g*shade,B*shade)
 }
 function patch(c,a,b,d,e,v){triangle(c,a,b,d,v);triangle(c,a,d,e,v)}
 function band(c,rows,n=12){
  const at=([y,w,h,x=0,z=0],j)=>{
   const a=j*6.28318530718/n
   return [x+w*Math.sin(a),y,z+h*Math.cos(a)]
  }
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   for(let j=0;j<n;j++)patch(c,at(a,j),at(a,j+1),at(b,j+1),at(b,j))
  }
 }
 function stud(x,y,z,r,c,h=1,n=8){
  const v=i=>[x+r*Math.sin(6.28318530718*i/n),y+h*r*Math.cos(6.28318530718*i/n),z]
  for(let j=0;j<n;j++)triangle(c,[x,y,z+r*.69],v(j+1),v(j),j===0?1.52:j===3?.67:1)
 }
 function line(c,x,y,u,v,z,w){
  const d=.5*w/Math.hypot(u-x,v-y),dx=(y-v)*d,dy=(u-x)*d
  patch(c,[x-dx,y-dy,z],[u-dx,v-dy,z],[u+dx,v+dy,z],[x+dx,y+dy,z])
 }
 function bake(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 return {band,stud,patch,triangle,line,bake}
}

// The unadorned satchel shell is independent of wearer, team and animation.
const satchels=[]
function satchel(detail){
 const k=detail?1:0
 if(satchels[k])return satchels[k]
 const {patch,triangle,stud,line,bake}=casting()
 const corners=[[-.117,.091],[-.124,-.054],[-.106,-.092],[-.064,-.111],[.066,-.111],[.108,-.093],[.124,-.061],[.117,.091]]
 const edge=(j,z,f=1)=>[corners[j][0]*f,corners[j][1]*f,z]
 for(let j=0;j<8;j++){
  const t=(j+1)%8
  patch(j===7?hide:dark,edge(j,-.067),edge(t,-.067),edge(t,.041),edge(j,.041))
  patch(j===7?piping:leather,edge(j,.041),edge(t,.041),edge(t,.062,.92),edge(j,.062,.92))
  triangle(0x904321,edge(j,.062,.92),edge(t,.062,.92),[0,0,.065],j%2?.91:1)
  triangle(leather,edge(t,-.067),edge(j,-.067),[0,0,-.071])
 }
 for(const s of [-1,1]){
  const x=s*.066
  // The turned-over belt loops attach the case to the waist, leaving
  // the shoulders and weapon arm free.
  patch(leather,[x-.02,.088,-.054],[x+.02,.088,-.054],[x+.018,.161,-.075],[x-.018,.161,-.075])
  patch(dark,[x-.018,.161,-.075],[x+.018,.161,-.075],[x+.018,.149,-.107],[x-.018,.149,-.107])
  stud(x,.119,-.057,.011,gold,1,6)
  patch(hide,[0,.104,-.055],[s*.12,.092,-.055],[s*.12,.083,.061],[0,.098,.07])
  patch(0xbe6c31,[0,.098,.07],[s*.12,.083,.061],[s*.12,.003,.068],[0,-.044,.076])
  line(dark,0,-.046,s*.12,.001,.076,.01)
  line(piping,0,-.035,s*.115,.01,.078,.005)
  stud(s*.095,.036,.073,.009,gold,1,6)
  if(detail){
   for(let j=0;j<6;j++){
    const t=.037+.012*j
    line(shine,t*s,-.027+.407*t,(t+.006)*s,-.025+.407*t,.079,.0016)
   }
   for(let j=0;j<5;j++){
    const t=(j+.16)*.2
    line(piping,s*(.092-.027*t),-.047-.044*t,s*(.092-.027*(t+.11)),-.047-.044*(t+.11),.067,.0028)
   }
   line(oldGold,s*.051,-.079,s*.092,-.027,.067,.008)
   line(0x83461e,s*.021,.017,s*.073,.034,.079,.006)
   line(0x83461e,s*.021,.017,s*.07,.068,.079,.006)
   line(shine,s*.032,.031,s*.068,.069,.08,.002)
   stud(s*.051,.036,.081,.0065,gold,1,4)
  }
 }
 patch(0x4a2013,[-.021,.096,.073],[.021,.096,.073],[.02,-.078,.081],[-.02,-.078,.081])
 line(0x864423,0,.091,0,-.075,.082,.031)
 stud(0,.067,.084,.007,gold)
 stud(0,.009,.085,.039,dark,1,4)
 stud(0,.009,.088,.034,gold,1,4)
 stud(0,.009,.098,.021,oldGold,1,4)
 if(detail){
  for(const s of [-1,1])line(oldGold,s*.023,-.067,s*.023,-.044,.087,.007)
  for(const y of [-.067,-.044])line(gold,-.025,y,.025,y,.089,.006)
  line(shine,0,-.069,0,-.05,.091,.005)
 }
 return satchels[k]=bake()
}

// Standardised equipment uses one mesh per shield pattern per detail level.
// The face is painted in local XY so the field and the portrait renderer can
// both draw the same rim, boss and heraldry without a texture dependency.
const iron=0x465269,silver=0xb9cddd,ivory=0xffefcd,black=0x192132
const patterns={
 buckler:[.23,.23,hide,iron],sunwheel:[.33,.33,0xb72322,oldGold],
 ravenwall:[.35,.35,ivory,iron],tideboard:[.33,.33,0x2353a2,silver],
 owlshield:[.38,.38,0xc2833a,gold],thornkite:[.31,.48,0x16604c,oldGold],
 wardcross:[.31,.38,0x8d9eb4,iron],pavise:[.31,.53,0x96542b,iron],
 bastion:[.34,.57,0x7d90a6,silver]
}
const shields=new Map()
function shieldMesh(key,detail){
 const tag=key+Number(detail)
 if(shields.has(tag))return shields.get(tag)
 const [w,h,face,rim]=patterns[key],b=casting(),tau=2*Math.PI
 const tower=key==='pavise'||key==='bastion',round=w===h,wood=key==='buckler'||key==='pavise'
 const count=detail?40:20
 const edge=round?Array.from({length:count},(_,i)=>{
   const a=tau*i/count,x=Math.sin(a),y=Math.cos(a)
   return [key==='owlshield'&&Math.abs(y)<.31?x*(.79+.68*Math.abs(y)):x,y]
 }):tower?[[0,1],[.88,.96],[1,.84],[.93,-.9],[.76,-1],[-.76,-1],[-.93,-.9],[-1,.84],[-.88,.96]]:
   [[0,1],[.94,.83],[1,.57],[.86,-.16],[.58,-.59],[0,-1],[-.58,-.59],[-.86,-.16],[-1,.57],[-.94,.83]]
 const at=(x,y,z=.003)=>[x*w,y*h,z]
 const line=(c,x,y,u,v,size,z=.005)=>b.line(c,x*w,y*h,u*w,v*h,z,size*w)
 for(let i=0;i<edge.length;i++){
   const [x,y]=edge[i],[X,Y]=edge[(i+1)%edge.length]
   const a=(r,z)=>at(r*x,r*y,z),d=(r,z)=>at(r*X,r*Y,z)
   b.triangle(leather,at(0,0,-.047),a(1,-.047),d(1,-.047))
   b.patch(rim,a(1,-.047),a(1,0),d(1,0),d(1,-.047),.57)
   b.patch(rim,a(1,0),a(.96,.01),d(.96,.01),d(1,0),1.2)
   b.patch(rim,a(.96,.01),a(.88,0),d(.88,0),d(.96,.01))
   b.triangle(face,at(0,0,0),d(.88,0),a(.88,0),.94+.08*y+.05*x)
   if(detail){
    b.patch(dark,a(.88,0),a(.86,.001),d(.86,.001),d(.88,0))
    if(!round||i%2===0)b.stud(...a(.927,.011),.008,rim===iron?silver:shine,1,5)
   }
 }
 if(wood||detail&&round){
   for(let j=-3;j<=3;j++){
    const x=j*.232,l=tower?.8:Math.sqrt(.72-x*x)
    line(wood?dark:face,x,-l,x,l,.018,.0014)
    if(wood&&detail)line(piping,x+.025,-l*.92,x+.025,l*.92,.012,.0016)
   }
 }
 if(key==='tideboard'||key==='sunwheel'){
   const sun=key==='sunwheel'
   for(let i=0;i<8;i++){
    const point=(a,r)=>at(Math.sin(a)*r,Math.cos(a)*r)
    const a=tau*i/8
    if(sun)b.triangle(gold,point(a-.36,.15),point(a+.3,.83),point(a+.42,.36))
    else{
     b.patch(ivory,point(a-.11,.22),point(a-.05,.6),point(a+.05,.6),point(a+.11,.22))
     b.triangle(ivory,point(a,.83),point(a+.28,.5),point(a-.28,.5))
    }
   }
 }else if(key==='ravenwall'){
   for(const s of [-1,1]){
    b.triangle(black,at(0,-.27),at(s*.72,.37),at(0,.22))
    b.triangle(black,at(0,-.08),at(s*.26,-.64),at(0,-.52))
    for(let i=0;i<3;i++)line(black,s*.29,i*.1-.13,s*(.57+i*.09),i*.15-.24,.075)
   }
   b.stud(0,.39*h,.006,.067,black,1.18)
   b.triangle(black,at(.12,.53),at(.37,.4),at(.1,.36))
   b.stud(.024,.44*h,.047,.012,gold)
 }else if(key==='owlshield'){
   for(const s of [-1,1]){
    const x=s*w*.29
    b.stud(x,.14*h,.01,.088,black,1.1,10)
    b.stud(x,.14*h,.042,.062,ivory,1,10)
    b.stud(x,.14*h,.061,.045,black)
    b.stud(x-.011,.14*h+.017,.087,.009,gold)
    b.triangle(black,at(0,.31),at(s*.58,.64),at(s*.48,.29))
    for(let i=0;i<3;i++)line(black,s*.06,-.34-i*.12,s*(.49-i*.096),-.15-i*.15,.051)
   }
   b.triangle(dark,at(-.11,.05),at(.11,.05),at(0,-.22))
 }else if(key==='thornkite'){
   line(gold,0,-.68,0,.68,.054)
   for(const s of [-1,1])for(let i=0;i<4;i++){
    const y=-.54+.283*i,x=s*(.25+.124*i)
    b.triangle(gold,at(0,y),at(x,y+.24),at(x*.66,y+.02))
    line(ivory,0,y,x,y+.24,.016)
   }
 }else if(key==='wardcross'||wood){
   const trim=key==='wardcross'?0x87192a:iron
   line(trim,0,-.8,0,.85,.155)
   line(trim,-.78,.11,.78,.11,.155)
   if(!wood){
    line(gold,0,-.79,0,.83,.03,.008)
    line(gold,-.78,.11,.78,.11,.03,.008)
   }
 }else if(key==='bastion'){
   for(const side of [-1,1]){
    const y=side*.385
    b.patch(black,at(-.65,y),at(0,y+.38),at(.65,y),at(0,y-.38))
    b.patch(iron,at(-.45,y,.007),at(0,y+.27,.007),at(.45,y,.007),at(0,y-.27,.007))
    b.stud(0,y*h,.01,.047,gold,1.15,4)
   }
 }
 if(key!=='owlshield'&&key!=='ravenwall'){
   const r=w*(key==='thornkite'?.16:.26)
   b.stud(0,0,.01,r*1.21,dark,1,12)
   b.stud(0,0,.033,r*1.08,rim===iron?gold:silver,1,12)
   b.stud(0,0,.054,r*.89,key==='pavise'?oldGold:iron,1,12)
 }
 // Reinforcing straps on the back carry the grip out to the fist.
 for(const s of [-1,1]){
  const y=s*.114
  const edge=round?Math.sqrt(w*w-y*y)*.88:w*.68
  b.line(dark,-edge,y,edge,y,-.049,.043)
  b.line(silver,-edge,y-.019,edge,y-.019,-.05,.006)
  b.patch(iron,[-.024,y,-.047],[.024,y,-.047],[.024,y,-.148],[-.024,y,-.148])
 }
 b.band(dark,[[-.115,.021,.021,0,-.139],[.115,.021,.021,0,-.139]],6)
 const geometry=b.bake()
 shields.set(tag,geometry)
 return geometry
}

// Waist height, hip offset, chest level and breastplate depth are local
// to the corresponding skin bone or hero assembly, irrespective of rider.
const cuts={
 body:[0,.16,.222,.241],
 'Scale coat':[.077,.129,.367,.216],
 'Forester’s jack':[.073,.126,.369,.181],
 'Ember harness':[.043,.152,.398,.226],
 'Bell cuirass':[.025,.137,.4,.21],
 'Gorget and cuirass':[.122,.13,.348,.227]
}
export function dress(model,u,detail=false){
 if(!canPack(u)||model.userData.fieldKit)return model
 let torso
 const fittings=[]
 model.traverse(b=>{
  if(Object.hasOwn(cuts,b.name))torso=b
  if(b.isGroup||b.isBone)fittings.push(b)
 })
 if(!torso)return model
 const folk=model.userData.folkBody
 const [belt,hip,heart,depth]=folk?[0,folk.hip,.205,folk.depth]:cuts[torso.name],generic=torso.name==='body'
 const worn=u.worn||{},owned=[],attachments=[]
 const fit=(parent,geometry,name,shared=false)=>{
  const mesh=new T.Mesh(geometry,cloth)
  mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=false
  parent.add(mesh);attachments.push(mesh)
  if(!shared)owned.push(geometry)
  return mesh
 }
 const mounted=!!u.riding,shieldKey=worn.offhand?.key
 if((detail||!u.wallPose||u.wallPose==='support')&&Object.hasOwn(patterns,shieldKey)){
  const grip=fittings.find(b=>['buckler','Shield','Lambda aspis'].includes(b.name))
  const shield=shieldMesh(shieldKey,detail)
  if(grip){
   if(grip.isBone){
    // The original shield is rigidly skinned to just this one joint.
    // Collapse those vertices to the hand on this skeleton only. Keep the
    // animated joint itself at full scale for the new mesh and guard effects.
    const skin=model.children.find(m=>m.isSkinnedMesh)?.skeleton
    const j=skin?.bones.indexOf(grip)
    if(j>=0)skin.boneInverses[j]=new T.Matrix4().makeScale(0,0,0)
   }else{
    for(const child of grip.children)if(child.isMesh)child.visible=false
   }
   const mesh=fit(grip,shield,'Equipped shield',true)
   // Aveline's hand is near the top of her long shield.
   if(grip.name==='Shield')mesh.position.y=.276-patterns[shieldKey][1]*.43
   mesh.position.z=grip.isBone?.152:.057
  }else{
   // Archers, workers and two-handed fighters sling their shields, keeping
   // both hands free to draw the bow, carry loads or use a tool.
   const cape=fittings.find(b=>b.parent===torso&&['Mantle','Wolf pelt','cape','drape'].includes(b.name))
   const mesh=fit(cape||torso,shield,'Slung shield',true)
   const quiver=fittings.some(b=>b.name==='Quiver')
   const fur=cape?.name==='Wolf pelt'
   mesh.scale.setScalar(folk||mounted?.78:.86)
   if(cape&&mounted&&!generic){
    // A rider's mantle flares almost horizontally over the saddle.
    mesh.position.set(quiver?-.087:0,-.254,fur?-.593:quiver?-.639:-.535)
    mesh.rotation.set(fur?.827:.966,Math.PI,quiver?-.33:.122)
   }else if(cape){
    // Pivot with the fabric and sit just beyond the deepest pleats.
    const gap=folk?.119:generic?.236:fur?.365:quiver?.374:.277
    mesh.position.set(quiver?-.087:0,folk?-.236:-.297,-gap)
    mesh.rotation.set(folk?.215:.325,Math.PI,quiver?-.33:.122)
   }else{
    const pack=!folk&&u.era>=7&&!mounted,bow=fittings.some(b=>b.name==='bow')
    mesh.position.set(0,.14,pack?-.421:bow?-.386:-depth-.067)
    mesh.rotation.set(pack||bow?.032:.16,Math.PI,.122)
   }
  }
 }
 if(!folk){
 const pouch=fit(torso,satchel(detail),'Field satchel',true)
 pouch.position.set(hip,belt-(mounted?.073:.123),generic?.196:.172)
 pouch.rotation.set(-.093,.486,-.057)
 if(!generic||mounted)pouch.scale.setScalar(mounted?.76:.84)
 if(worn.stone||worn.ring||worn.weapon||worn.offhand){
  const b=casting()
  if(worn.stone)b.stud(0,.009,.113,.02,tint(worn.stone),1.03)
  if(worn.ring){
   b.stud(.091,.037,.081,.022,metal(worn.ring),1.01,10)
   b.stud(.091,.037,.091,.014,tint(worn.ring),1,6)
  }
  if(worn.offhand){
   b.stud(-.091,.037,.081,.022,metal(worn.offhand),1.08,6)
   b.stud(-.091,.037,.09,.014,tint(worn.offhand),1.08,6)
  }
  if(worn.weapon){
   const rim=metal(worn.weapon)
   for(const a of [-1,1]){
    b.line(rim,.036*a,.072,.08*a,.058,.081,.01)
    b.line(tint(worn.weapon),.032*a,.065,.07*a,.053,.082,.006)
   }
  }
  fit(pouch,b.bake(),'Case fittings')
 }
 }
 if(worn.neck||worn.stone||worn.back||worn.chest){
  const b=casting(),pin=worn.neck||worn.stone
  if(worn.chest){
   const key=worn.chest.key,c=fabric[key]
   const y=heart-.101,r=folk?folk.chest+.009:generic?.254:.203,d=folk?folk.depth+.013:generic?.194:.173
   for(let i=0;i<3;i++){
    const a=y+.034*i,R=r+.006*i,D=d+.008*i
    b.band(c||(i===1?0x536079:0x374458),[[a,R,D],[a+.04,R-.012,D-.01]])
    b.band(key==='quilt'?leather:metal(worn.chest),[[a-.003,R+.002,D+.002],[a+.009,R+.003,D+.003]])
    if(key==='scalecoat')for(let j=-4;j<=4;j++){
     const t=(j+i%2*.5)*.216
     b.stud(R*Math.sin(t),a+.017,D*Math.cos(t),.024,j%2?silver:0x7d919e,.85,6)
    }
   }
  }
  for(const s of [-1,1]){
   const x=(generic?.187:.159)*s,y=heart+(generic?.101:.135)
   if(worn.back){
    b.stud(x,y,.147,.05,metal(worn.back),1,10)
    b.stud(x,y,.175,.035,0x4e1f32,1,8)
    b.stud(x,y,.187,.021,tint(worn.back),1.08,4)
   }
   if(pin){
    const chain=metal(pin),n=detail?12:5
    for(let i=1;i<=n;i++){
     const a=i/n
     b.stud(x*a,heart+.009+(y-heart)*a*a,depth+.019-(depth-.134)*a*a,detail?.009:.016,i%2?chain:oldGold,1,5)
    }
   }
  }
  if(pin){
   const r=worn.neck?.068:.049
   b.stud(0,heart,depth+.019,r,dark,1.22,4)
   b.stud(0,heart,depth+.024,r*.888,metal(pin),1.22,4)
   b.stud(0,heart,depth+.046,r*.634,tint(worn.stone||pin),1.22,6)
   if(detail)b.stud(-r*.21,heart+r*.31,depth+.067,.006,0xffffff)
  }
  fit(torso,b.bake(),'Cuirass and chain')
 }
 if(worn.head){
  const head=fittings.find(b=>b.parent===torso&&/^(head|Hood and braid|Ostap)|helm/i.test(b.name))
  if(head){
   const b=casting(),r=folk?.123:generic?.186:head.name==='Ostap'?.117:.149,y=folk?.16:generic?.24:.194
   const key=worn.head.key
   b.band(key==='feltcap'?0x365764:metal(worn.head),[[y,r,r],[y+.028,r-.001,r-.002]],18)
   if(key==='goldhelm')for(const s of [-1,1])for(let i=0;i<3;i++){
    const X=s*r,Z=.039-i*.033,base=[X*.9,y,Z],tip=[X*(1.71-i*.18),y+.104+i*.03,Z-.085]
    const ridge=[X*1.18,y+.044,Z+.006]
    b.triangle(i===1?oldGold:gold,base,tip,ridge)
    b.triangle(shine,ridge,tip,[X*.92,y+.028,Z+.009])
   }
   b.stud(0,y+.016,r+.006,.028,gold,1.32,4)
   b.stud(0,y+.016,r+.02,.016,tint(worn.head),1.26,4)
   fit(head,b.bake(),'Helm band')
  }
 }
 const bowArm=fittings.find(j=>j.name==='Archer’s bracer')
 for(const joint of fittings){
  const boot=worn.feet&&/^(shin-?1|Boot|Greaves?)$/.test(joint.name)
  const elite=joint.name==='Pauldrons'
  const glove=elite||/^(elbow-?1|Vambrace|Archer’s bracer)$/.test(joint.name)
  if(!boot&&!glove)continue
  let side=Math.sign(joint.parent.position.x)
  if(generic)side=joint.name.endsWith('-1')?-1:1
  else if(elite)side=Math.sign(joint.position.x)
  else if(joint.name==='Archer’s bracer')side=joint===bowArm?-1:1
  const piece=boot?worn.feet:(worn.hands||(side>0?worn.offhand||worn.ring:worn.weapon))
  if(!piece)continue
  const distal=joint.children.find(b=>/^(hand-?1|foot-?1|Hand|Gauntlet|Ankle pivot|Sandals)$/.test(b.name))
  const axis=distal?.position.clone()||new T.Vector3(boot&&generic?.024*side:0,-.318,boot&&generic?-.084:0)
  const offset=new T.Vector3()
  // The royal guard's forearm is part of the shoulder mesh. Match its
  // stance-specific elbow and grip anchors from elite.js.
  if(elite){
   const raised=side<0&&!mounted
   if(raised)offset.set(-.156,-.144,.139)
   else offset.set(side*.071,-.261,.062)
   if(side<0)axis.copy(joint.getObjectByName('Sunburst mace')?.position||axis)
   else if(mounted)axis.set(-.155,-.295,.32)
   else axis.set(.083,-.583,.106)
   axis.sub(offset)
  }
  const r=folk?(boot?.071:.054):boot?(joint.name==='Greave'?.111:generic?.098:.09):(generic?.082:.073)
  const b=casting()
  const shell=fabric[piece.key],wide=piece.key==='greaves'||piece.key==='gauntlets'
  const R=wide?r*1.13:r,L=wide?.092:.06,trim=shell&&!wide?leather:metal(piece)
  if(piece!==worn.ring){
   b.band(shell||0x3e4c64,[[-L-.004,R,R],[L-.007,R*.89,R*.89]])
   for(const y of [-L,L-.016])b.band(trim,[[y,R+.003,R+.003],[y+.014,R+.002,R+.002]])
   b.band(tint(piece),[[0,R,R],[.012,R,R]])
  }
  if(!boot&&side>0&&worn.ring){
   b.band(metal(worn.ring),[[.026,R+.005,R+.005],[.04,R+.005,R+.005]])
   b.stud(0,.033,R+.006,.021,tint(worn.ring),1.06,6)
  }
  const band=fit(joint,b.bake(),boot?'Greave trim':'Wrist guard')
  band.position.copy(axis).multiplyScalar(boot?.52:.64).add(offset)
  band.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
 }
 // Each rig owns the bespoke meshes. Geometry on the source rig, common
 // material and the reusable shell and shield meshes remain unmodified.
 const release=model.userData.dispose
 model.userData.fieldKit=true
 model.userData.dispose=()=>{
  for(const m of attachments)m.removeFromParent()
  for(const g of owned)g.dispose()
  release?.()
 }
 return model
}
