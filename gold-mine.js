import * as T from 'three'

const {sin,cos,PI}=Math,tau=2*PI,sides=[-1,1]
const tar=0x39251e,oak=0x7d492a,fir=0x9c5e33,sap=0xcf9151,iron=0x3f424b,steel=0x8c9199
const slate=[0x566071,0x697684,0x414c5a,0x798692,0x596573]
const ore=[0xffbf14,0xffd535,0xfa9b0a,0xffe270,0xffc42b]
const vec=(x,y,z)=>new T.Vector3(x,y,z)

// Build flat-shaded batches once, sharing geometry and materials on clone.
// Each plank, nail and rock face contributes vertices, never its own draw.
function batch(){
 const vertices=[],colors=[],rgb=new T.Color()
 function vertex(p,l){
  vertices.push(p.x,p.y,p.z)
  colors.push(rgb.r*l,rgb.g*l,rgb.b*l)
 }
 function face(c,a,b,d,e=null,lo=1,hi=lo){
  rgb.setHex(c)
  vertex(a,lo);vertex(b,lo);vertex(d,hi)
  if(e){vertex(a,lo);vertex(d,hi);vertex(e,hi)}
 }
 function beam(a,b,w,h,c,cut=c){
  const axis=b.clone().sub(a).normalize()
  const u=vec(0,1,0)
  if(Math.abs(axis.y)>.96)u.set(0,0,-1)
  u.cross(axis).normalize().multiplyScalar(w*.5)
  const v=axis.clone().cross(u).normalize().multiplyScalar(h*.5)
  const point=(p,i,j)=>p.clone().addScaledVector(u,i).addScaledVector(v,j)
  const A=point(a,-1,-1),B=point(a,1,-1),C=point(a,1,1),D=point(a,-1,1)
  const E=point(b,-1,-1),F=point(b,1,-1),G=point(b,1,1),H=point(b,-1,1)
  face(c,A,B,F,E,.64,.78);face(c,B,C,G,F,.93,1.08)
  face(c,C,D,H,G,1.09,1.17);face(c,D,A,E,H,.79,1)
  face(cut,A,D,C,B,.68,1.16);face(cut,E,F,G,H,.76,1.22)
 }
 function box(x,y,z,w,h,d,c,cut=c){beam(vec(x,y,z-d*.5),vec(x,y,z+d*.5),w,h,c,cut)}
 function mesh(name,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const m=new T.Mesh(g,material)
  m.castShadow=m.receiveShadow=true
  m.name=name
  return m
 }
 return {face,beam,box,mesh}
}

export function goldMine(fast=false){
 const root=new T.Group()
 root.name='Gold mine'
 const body=batch(),veins=batch(),cart=batch(),load=fast?cart:batch()
 const {beam,box,face}=body
 const matter=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89})
 const metal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.32,metalness:.18})
 let seed=127
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // A sheared, chipped shoulder on the boulders catches a thin strip of
 // sunlight. The smaller fractures follow the actual planes of each face.
 function chunk(out,x,y,z,w,h,d,c,gold=false,seam=false){
  const n=fast?5:gold?6:8,ang=rnd()*tau
  const dx=(rnd()-.5)*.49*w,dz=(rnd()-.5)*.41*d
  const bottom=[],shoulder=[],cap=[]
  for(let j=0;j<n;j++){
   const a=ang+j*tau/n,t=.826+rnd()*.205
   const u=sin(a)*w*t,v=cos(a)*d*t,k=.52+.26*rnd()
   bottom.push(vec(x+u,y,z+v))
   shoulder.push(vec(x+dx+.893*u,y+h*(.593+.228*rnd()),z+dz+.921*v))
   cap.push(vec(x+dx+k*u,y+h*(.88+.113*rnd()),z+dz+k*v))
  }
  const crown=vec(x+dx,y+h,z+dz)
  for(let j=0;j<n;j++){
   const k=(j+1)%n,A=bottom[j],B=bottom[k],C=shoulder[k],D=shoulder[j],E=cap[k],F=cap[j]
   const paint=gold?ore[(j+c)%ore.length]:c
   const sun=.83+rnd()*.443
   if(fast){
    out.face(paint,A,B,E,F,gold?.62:.33,1.06*sun)
   }else{
    out.face(paint,A,B,C,D,gold?.65:.29,.891*sun)
    out.face(paint,D,C,E,F,.82*sun,gold?1.58:1.174)
   }
   out.face(paint,F,E,crown,null,gold?1.32:1.12*sun,gold?1.79:1.31)
   if(seam&&!fast&&j%3===0){
    // Quartz vein across two facets with a fork just below the shoulder.
    const a=F.clone().lerp(E,.17),b=F.clone().lerp(C,.352),e=D.clone().lerp(C,.768)
    const f=A.clone().lerp(C,.695),q=B.clone().lerp(C,.406)
    for(const [u,v] of [[a,b],[b,e],[e,f],[f,q]])veins.beam(u,v,.021,.022,0xffc736)
   }
  }
 }
 // The taller stones surround an open cleft. Leave the haul road clear.
 const rocks=[
  [-.164,-.362,.497,1.094,.461],[.332,-.415,.45,.902,.446],
  [-.574,-.184,.366,.852,.442],[.598,-.072,.348,.743,.47],
  [.027,-.051,.502,.857,.349],[-.528,.215,.287,.615,.329],
  [.538,.238,.313,.549,.342],[-.718,.327,.216,.361,.244],
  [.687,.417,.212,.281,.245],[-.486,.553,.211,.284,.227],
  [.45,.574,.175,.235,.201],[.018,-.762,.369,.439,.213]
 ]
 for(let j=0;j<rocks.length;j++){
  const [x,z,w,y,d]=rocks[j]
  chunk(body,x,-.18,z,w,y+.18,d,slate[j%5],false,j<8)
 }
 // Uneven ground blocks under the rails and a rim of fallen scree.
 chunk(body,0,-.179,.408,.512,.204,.553,0x695447)
 for(let i=0;i<(fast?10:43);i++){
  const a=.39+rnd()*(tau-.78),r=.748+.17*rnd(),w=.028+rnd()*.081
  chunk(body,r*sin(a),-.023,r*cos(a),w,w*(.91+.546*rnd()),w*.834,slate[i%5])
 }
 // Distinct pockets of metal along the broken strata stay readable even
 // when the whole deposit is only a few dozen pixels wide.
 seed=97
 const pockets=[
  [-.251,1.011,-.315,.138],[.085,.942,-.371,.136],[.397,.824,-.458,.149],
  [-.554,.772,-.054,.129],[.631,.656,-.041,.131],[.024,.805,.081,.087],
  [-.498,.519,.338,.123],[.531,.471,.314,.11],[-.741,.249,.408,.098],
  [.691,.209,.437,.103],[.445,.171,.599,.084],[-.49,.182,.641,.079],
  [-.693,.537,-.303,.128],[.061,.355,-.764,.125]
 ]
 for(const [x,y,z,r] of pockets){
  for(let j=0;j<(fast?1:4);j++){
   const a=j*2.39+x*11,u=j?r*1.04:0,s=j?r*(.37+.117*j):r
   chunk(veins,x+u*sin(a),y-.041*j,z+u*cos(a),s,s*(1.15+.373*rnd()),s*.86,j,true)
  }
 }
 // Recessed portal, deep black at the face and warmer around the supports.
 box(0,.307,.297,.673,.661,.037,0x120e13)
 for(const s of sides){
  beam(vec(.303*s,.285,.28),vec(.371*s,.285,.492),.044,.57,tar)
  beam(vec(s*.374,-.049,.463),vec(s*.317,.627,.438),.109,.143,fir,sap)
  beam(vec(s*.311,.336,.523),vec(s*.139,.598,.506),.074,.069,oak,sap)
  box(s*.364,.078,.466,.137,.107,.174,iron)
  if(!fast){
   for(let j=0;j<4;j++){
    const a=j*.025-.037
    beam(vec(s*(.367+a),.165,.529),vec(s*(.34+a),.49-.05*(j%3),.523),.007,.009,j%2?oak:sap)
   }
   box(s*.334,.46,.463,.139,.032,.144,iron)
  }
 }
 beam(vec(-.523,.614,.449),vec(.506,.632,.449),.178,.134,oak,sap)
 // A projecting canopy of individually split planks, iron straps and pegs.
 const count=fast?6:10
 for(let j=0;j<count;j++){
  const dx=1.026/count,x=(j+.5)*dx-.513,z=.553+.041*rnd()
  const y=.688+.011*j/count+.011*rnd()
  beam(vec(x,.836,.123),vec(x,y,z),dx*.978,.048,[0xa36839,0xb47c4c,0x90542c,0xc0864b][j%4],sap)
  if(!fast)for(let k=0;k<2;k++){
   const a=x+(k?-.023:.012),t=.19+.26*rnd()
   beam(vec(a,.861-(.836-y)*(t-.123)/(z-.123),t),vec(a,y+.024,z-.027),.005,.008,k?sap:oak)
  }
 }
 for(const s of sides){
  const x=s*.357
  beam(vec(x,.814,.279),vec(x,.728,.566),.051,.021,iron)
  box(x,.624,.548,.056,.073,.028,iron)
  if(!fast){
   box(x,.631,.565,.028,.023,.019,steel)
   box(x,.761,.499,.024,.021,.029,steel)
   box(x,.814,.331,.024,.021,.029,steel)
  }
 }
 // Sleepers have a deep skirt for the sampled slope under a node.
 for(let i=0;i<6;i++)box(0,-.011,.353+i*.117,.526,.104,.073,i%2?oak:fir,sap)
 for(const s of sides){
  box(s*.184,.056,.65,.046,.039,.675,iron,steel)
  if(!fast){
   box(s*.184,.074,.65,.031,.011,.675,steel)
   for(let i=0;i<6;i++)box(s*.233,.047,.353+i*.117,.022,.017,.024,iron)
  }
 }
 // Hooded oil lantern on the right post.
 box(.344,.49,.589,.025,.173,.027,tar)
 for(const y of [.368,.483])box(.342,y,.598,.108,.021,.095,iron)
 if(fast)box(.342,.426,.598,.079,.098,.067,0xffbe39)
 else for(const s of sides)box(.342+s*.042,.425,.631,.009,.112,.011,tar)

 // Coordinates of the wagon are relative to its axle. Its ore and wheel
 // sets get their own pivots on the full model, with just one draw on low.
 cart.box(0,.033,0,.298,.061,.291,tar)
 for(const s of sides){
  for(let k=0;k<3;k++){
   const d=.29+k*.024,y=.092+.051*k,color=k%2?fir:sap
   cart.box(0,y,s*d*.451,d,.047,.031,color)
   cart.box(s*d*.445,y,0,.036,.047,d,color)
  }
  for(const a of sides)cart.beam(vec(s*.134,.064,a*.142),vec(s*.156,.225,a*.176),.028,.028,iron)
  cart.box(0,.227,.162*s,.358,.02,.031,oak,sap)
 }
 cart.box(0,0,0,.442,.039,.037,iron)
 const wheel=fast?cart:batch(),n=fast?8:14
 for(const s of sides){
  const p=(a,r,t=0)=>vec(s*(.184+t),r*cos(a),r*sin(a))
  for(let j=0;j<n;j++){
   const a=j*tau/n,b=(j+1)*tau/n
   wheel.face(iron,p(a,.099,-.021),p(a,.099,.021),p(b,.099,.021),p(b,.099,-.021))
   wheel.face(sap,p(a,.099,.021),p(b,.099,.021),p(b,.076,.021),p(a,.076,.021))
   if(j%2===0)wheel.beam(p(a,0),p(a,.087),.019,.015,fir)
  }
  wheel.box(s*.204,0,0,.049,.048,.048,steel)
 }
 for(let i=0;i<(fast?4:13);i++){
  const a=i*2.392,r=.026*Math.sqrt(i*1.77)
  chunk(load,r*cos(a),.21-r*.447,r*sin(a),.059,.086,.055,i%5,true)
 }
 const wagon=cart.mesh('Haul cart',matter)
 root.add(body.mesh('Cut slate and portal',matter),veins.mesh('Gold seam',metal),wagon)
 if(!fast){
  wagon.add(wheel.mesh('Spoked wheels',matter),load.mesh('Ore load',metal))
  const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const light=batch(),glint=batch()
  light.box(0,0,0,.082,.107,.069,0xffc24a)
  const wick=light.mesh('Lantern',glow)
  wick.position.set(.342,.426,.598)
  wick.castShadow=wick.receiveShadow=false
  const point=j=>{
   const a=j*PI/4,r=j%2?.024:.103
   return vec(r*cos(a),.741*r*sin(a),-.67*r*sin(a))
  }
  for(let j=0;j<8;j++)glint.face(0xfffbbe,point(j),point(j+1),vec(0,0,0))
  const flash=glint.mesh('Ore glint',glow)
  flash.castShadow=flash.receiveShadow=false
  root.add(wick,flash)
 }
 animateMine(root,0,false,1,true)
 return root
}

// Read pivots directly from the clone, so duplicate mines can be worked
// independently without closures, mutable shared buffers or frame deltas.
export function animateMine(root,time,working,fraction,effects){
 const ore=root.children[1],cart=root.children[2]
 const hasOre=fraction>0,active=working&&hasOre
 ore.visible=hasOre
 const travel=active?.5-.5*cos(time*2.27):hasOre?1:.17
 cart.position.set(0,.178+(active?.003*sin(time*31):0),.518+.257*travel)
 if(!cart.children.length)return
 cart.children[0].rotation.x=travel*2.596
 const load=cart.children[1]
 load.visible=hasOre
 load.scale.y=.736+.264*fraction
 const lamp=root.children[3],star=root.children[4]
 lamp.visible=hasOre
 lamp.scale.y=effects?1+.047*sin(time*7.6):1
 const phase=time%(active?1.37:3.26)
 star.visible=effects&&hasOre&&phase<.51
 if(star.visible){
  star.position.set(-.247,1.179,-.238)
  star.rotation.z=phase*1.95
  star.scale.setScalar(sin(phase*PI/.51))
 }
}

export {batch as mineBatch}
