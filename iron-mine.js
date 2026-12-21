import * as T from 'three'
import {mineBatch} from './gold-mine.js'

const {sin,cos,PI}=Math,tau=2*PI,sides=[-1,1]
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const rock=[0x566879,0x758697,0x596f81,0x8597a5,0x425968]
const oxide=[0x772d20,0xb04625,0xc75a2d,0x682f26,0xdb7c46]
const plank=[0x864127,0x91482d,0xaa5935,0x9b472b,0x733820]
const coal=0x1b2024,beamEnd=0xc97948,tar=0x482519,wood=0x72381f,iron=0x384454,steel=0x8496a7

// The face is cut into a bank of hematite. The timber wing walls slope
// outwards to keep the run of the skip clear even on a small map.
export function ironMine(fast=false){
 const root=new T.Group()
 root.name='Iron mine'
 const hill=mineBatch(),vein=mineBatch(),tub=mineBatch(),wheels=mineBatch()
 const {box,beam}=hill
 const matte=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92})
 const metal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.4,metalness:.27})
 let seed=381
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function stone(out,x,y,z,w,h,d,c,ore=false,bank=true){
  // Embed the foot of every shard in the main slope. At the wings
  // the cut follows the outside of the wall, leaving its boards visible.
  const point=(u,v,t)=>{
   if(bank&&t>.08)u=Math.sign(x)*Math.max(Math.abs(u),.254+.37*t)
   if(bank&&Math.abs(u)<.28)t=Math.min(-.072,t)
   return vec(u,v,t)
  }
  const n=fast?5:7,start=random()*tau
  const shoulder=[],edge=[],lip=[]
  const apex=point(x+(random()-.5)*.49*w,y+h,z+(random()-.5)*.39*d)
  for(let i=0;i<n;i++){
   const a=start+tau*i/n,r=.82+random()*.18
   const u=sin(a)*r*w,v=cos(a)*r*d
   const inset=bank&&y>0?.747:1
   edge.push(point((x+u*.78)*inset,bank&&y>0?Math.max(-.034,y-h*.52):y,(z+v*.78)*inset))
   shoulder.push(point(x+u,y+h*(.37+random()*.21),z+v))
   lip.push(point(x+u*.63,y+h*(.76+random()*.16),z+v*.68))
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,shade=.85+.27*random()
   const tint=ore?oxide[(i+c)%oxide.length]:c
   if(fast&&(!bank||y<=0))out.face(tint,edge[i],edge[j],lip[j],lip[i],.4,1.21*shade)
   else{
    out.face(tint,edge[i],edge[j],shoulder[j],shoulder[i],.34,.83*shade)
    out.face(tint,shoulder[i],shoulder[j],lip[j],lip[i],.86*shade,1.19*shade)
   }
   out.face(tint,lip[i],lip[j],apex,null,1.2*shade,1.48)
  }
 }
 // Raised apron and a bank of worn, blue-grey boulders. Avoid specks
 // behind the portal that could show through the central passage.
 // Scraped mud, clear of the track and wide enough under the wings.
 hill.face(0x5c4235,vec(-.543,.009,.792),vec(.543,.009,.792),vec(.345,.009,-.058),vec(-.345,.009,-.058),1.08,.46)
 box(0,-.082,.855,.461,.172,.177,0x5c4235)
 const bank=[
  [-.085,-.447,.495,.938,.394],[.36,-.478,.385,.802,.327],
  [-.507,-.343,.356,.736,.393],[.564,-.139,.356,.716,.38],
  [-.643,.017,.32,.671,.36],[.68,.125,.294,.533,.327],
  [-.638,.322,.259,.474,.298],[.661,.385,.194,.36,.25],
  [-.575,.556,.181,.254,.215],[.582,.562,.173,.235,.19],
  [.028,-.785,.341,.38,.213],[-.319,-.662,.279,.467,.245]
 ]
 for(const [x,z,w,h,d] of bank)stone(hill,x,-.18,z,w,h+.18,d,rock[Math.floor(random()*4)])
 // Size tapers towards the foot. The exposed seam follows the shoulder
 // of the bank instead of drawing an upright vein outside its silhouette.
 for(let i=0;i<bank.length;i++){
  const [x,z,w,h,d]=bank[i]
  for(let j=0;j<(fast?3:7);j++){
   const a=j*2.399+i*1.12,r=j===0?.12:.61+.14*random()
   const cx=x+w*r*sin(a),cz=z+d*r*cos(a)
   const size=Math.min(.99-Math.hypot(cx,cz),w*(.31+.25*random()))
   if(size<.04||cz>-.05&&Math.abs(cx)-size<.32+cz*.26)continue
   const seam=(i+j)%3===0,py=h*(1-r*r*.41)-size*1.29
   stone(seam?vein:hill,cx,py,cz,size,(seam?1.64:1.86)*size,size,seam?i:rock[(j+i)%5],seam)
  }
 }
 for(const s of sides){
  for(const [x,z,y,w] of [[.515,.03,.53,.144],[.667,.261,.385,.14],[.703,.416,.206,.11],[.511,-.45,.627,.116],[.312,-.598,.68,.136],[.461,-.213,.653,.128]]){
   stone(vein,x*s,y,z,w,w*1.74,w,2,true)
  }
 }
 for(let i=0;i<(fast?14:38);i++){
  const t=.71+i*(tau-1.42)/(fast?14:38),r=.819+.085*random()
  const w=Math.min(1-r,.036+.095*random()),ore=i%5===1
  stone(ore?vein:hill,sin(t)*r,-.025,cos(t)*r,w,w*1.62,w,ore?3:rock[i%5],ore)
 }

 box(0,.29,-.044,.664,.697,.067,0x100e13)
 box(0,.67,.085,.777,.15,.32,tar)
 for(const s of sides){
  box(s*.329,.286,.07,.092,.657,.291,tar)
  box(s*.322,.289,.214,.094,.681,.095,wood,beamEnd)
  beam(vec(s*.302,.43,.251),vec(s*.183,.575,.252),.043,.051,wood)
  // Two splayed retaining walls, fitted with stepped boards and iron nails.
  const at=(t,y,v=0)=>vec(s*(.313+.216*t-v),y,.205+.581*t)
  const crest=t=>.627-.456*t, boards=fast?5:10
  for(let i=0;i<boards;i++){
   const t=i/boards,j=(i+.985)/boards
   hill.face(plank[(i+(s===1?2:0))%5],at(t,-.129),at(j,-.129),at(j,crest(j)),at(t,crest(t)),.45,1.19)
   if(!fast){
    const u=t+.052
    beam(at(u,.002,.003),at(u,crest(u)*.86,.003),.003,.003,beamEnd)
   }
  }
  for(const t of [.135,.563,1]){
   beam(at(t,-.071,.013),at(t,crest(t)+.005,.013),.045,.056,wood,beamEnd)
   if(!fast)beam(at(t,crest(t)-.076,.039),at(t,crest(t)-.076,.051),.016,.016,steel)
  }
  beam(at(0,.635),at(1,.181),.093,.048,0xa44a25,beamEnd)
  beam(at(0,.042,.016),at(1,.042,.016),.031,.047,tar)
 }
 // Iron-bound canopy. The shed roof rises behind the protecting lintel.
 box(0,.654,.222,.772,.154,.068,0xa85431,beamEnd)
 box(0,.576,.259,.77,.033,.026,tar)
 for(const s of sides){
  beam(vec(s*.33,.696,.281),vec(s*.33,.853,-.199),.08,.071,wood,beamEnd)
  box(s*.334,.648,.258,.069,.17,.025,iron)
  if(!fast)for(const y of [.603,.703])box(s*.334,y,.277,.021,.022,.021,steel)
 }
 const n=fast?7:13
 for(let j=0;j<n;j++){
  const x=.926*((j+.5)/n-.5),y=.744+random()*.007
  beam(vec(x,.912,-.213),vec(x,y,.334),.921/n,.039,plank[j%5],beamEnd)
  if(!fast){
   for(const z of [-.155,.271])box(x,.873-.302*z,z,.011,.015,.013,iron)
   const q=x+random()*.043-.021
   beam(vec(q,.917,-.167),vec(q,.76,.318),.005,.004,wood)
  }
 }
 for(const s of sides)beam(vec(s*.352,.765,.343),vec(s*.352,.936,-.217),.031,.014,iron,steel)
 // Vent pipe with a mushroom cap, just above the roof.
 box(-.263,1.019,-.088,.044,.319,.044,iron)
 for(const y of [.919,1.127])box(-.263,y,-.088,.062,.025,.062,steel)
 box(-.263,1.186,-.088,.086,.022,.086,coal)
 // Iron rails run on timber sleepers from the tunnel to the ore bin.
 for(let i=0;i<8;i++)box(0,-.022,.025+.124*i,.461,.111,.069,i%2?wood:tar)
 for(const s of sides){
  box(s*.15,.051,.451,.04,.034,.984,iron)
  if(!fast)box(s*.15,.067,.451,.039,.01,.984,steel)
 }

 // Tapered steel tub with rolled lips, reinforcing bands, four wheels
 // and a removable load. Its origin lies at the centre of the axles.
 wheels.box(0,.036,0,.303,.058,.326,iron)
 tub.box(0,.07,0,.244,.017,.242,coal)
 const rim=(s,t)=>vec(.176*s,.248,.18*t),foot=(s,t)=>vec(.128*s,.053,.128*t)
 for(const s of sides){
  tub.face(steel,foot(s,-1),foot(s,1),rim(s,1),rim(s,-1),.43,1.1)
  tub.face(0x697584,foot(-1,s),foot(1,s),rim(1,s),rim(-1,s),.43,1.21)
  tub.beam(rim(-1,s),rim(1,s),.023,.022,0xacb7bf)
  tub.beam(rim(s,-1),rim(s,1),.023,.022,0xacb7bf)
  wheels.box(0,.008,s*.099,.366,.022,.023,coal)
  for(const t of sides)tub.beam(foot(s,t),rim(s,t),.021,.02,iron)
  tub.beam(foot(0,s),rim(0,s),.026,.018,iron)
 }
 const count=fast?6:11
 for(const s of sides)for(const t of sides){
  const p=(j,v)=>vec(s*.152+v,.065*sin(tau*j/count),.099*t+.065*cos(tau*j/count))
  for(let i=0;i<count;i++){
   wheels.face(coal,p(i,-.018),p(i,.018),p(i+1,.018),p(i+1,-.018))
   wheels.face(steel,p(i,s*.018),p(i+1,s*.018),vec(s*.17,0,.099*t))
  }
  wheels.box(s*.181,0,.099*t,.028,.026,.026,iron)
 }
 const load=mineBatch()
 for(let j=0;j<(fast?5:15);j++){
  const t=j*2.399,r=.032*Math.sqrt(j)
  const ore=j%3!==1
  stone(load,sin(t)*r,-.033-r*.41,cos(t)*r,.062,.122,.061,ore?j:rock[j%5],ore,false)
 }
 const cart=wheels.mesh('Axles',metal),bin=tub.mesh('Iron skip',metal)
 bin.add(load.mesh('Hematite',matte))
 cart.add(bin)
 root.add(hill.mesh('Iron adit',matte),vein.mesh('Exposed iron',matte),cart)
 animateIron(root,0,false,1,true)
 return root
}

// The car pulls out loaded, tips at the rail head, and rolls back empty.
// All motion is a pure function of the game clock so pause freezes it.
export function animateIron(root,time,working,fraction,effects){
 const ore=root.children[1],cart=root.children[2],bin=cart.children[0],load=bin.children[0]
 const active=working&&fraction>0
 const phase=active?(time%3.8)/3.8:.47
 const travel=phase<.44?.5-.5*cos(PI*phase/.44):phase<.58?1:phase<.96?.5+.5*cos(PI*(phase-.58)/.38):0
 cart.position.set(0,.137+(active&&effects?.003*sin(time*27):0),.19+.473*travel)
 // The tub hinges at its leading lip, without shifting the axles.
 const angle=active&&phase>.438&&phase<.585?.774*sin((phase-.438)*PI/.147)**2:0
 bin.rotation.x=angle
 bin.position.set(0,.06*(1-cos(angle))+.127*sin(angle),.127*(1-cos(angle))-.06*sin(angle))
 const fill=phase<.49?1:phase<.58?1-(phase-.49)/.09:phase>.96?(phase-.96)/.04:0
 ore.visible=fraction>0
 load.visible=ore.visible&&fill>0
 load.position.y=.095+fill*(.108+.027*fraction)
 load.scale.y=.61+.39*fill
}
