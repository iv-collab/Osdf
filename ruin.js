import * as T from 'three'

const {sin,cos,PI}=Math, up=new T.Vector3(0,1,0), V=(x,y,z)=>new T.Vector3(x,y,z)
const sat=n=>Math.min(1,Math.max(0,n))
let char,block,rock,users=0
// Fractured charcoal fibres along the long axis of each beam.
function charcoal(){
 let width=96,height=128,bytes=new Uint8Array(4*width*height),seed=71
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let y=0,p=0;y<height;y++)for(let x=0;x<width;x++){
  const fibre=x+sin(y*.074+x*.09)*.75,split=sin(fibre*.66)+.22*cos(.3*y+fibre*.131)
  const ash=192+21*sin(fibre*.29)+13*cos(fibre*.89)+45*noise()-(split>.925?79:0)-(noise()<.055?69:0)
  bytes[p++]=bytes[p++]=bytes[p++]=Math.min(255,ash);bytes[p++]=255
 }
 const tex=new T.DataTexture(bytes,width,height)
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}

export function ruinModel(u,i,low=false){
 let seed=((u.id||1)*5137+477)>>>0
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const jitter=()=>r()*2-1,root=new T.Group()
 root.name='Burnt foundations'
 root.scale.setScalar(Math.max(1,u.r||i.radius||3.5))
 const farm=!!u.site||/^(Farm field|Horse pasture|Sacred site|Burial ground|Burning pit|Fountain Square|Jousting Yard)$/i.test(i.n)
 const keep=['castles','monuments'].includes(i.s)||/castle|temple|stone keep|star fort|lighthouse|cathedral|tower$|power station/i.test(i.n)
 const wooden=u.timber||u.viking==='hall'||/lumber|sawpit|hut|woodcutter|camp|hitching/i.test(i.n)
 const scale=root.scale.x,gravity=9.81/scale
 const boxes=[],stones=[],embers=[],fall=[]
 const brick=()=>new T.Color(keep?0x97918a:0x817566).multiplyScalar(.34+.68*r())
 const soot=()=>new T.Color(0x482f23).multiplyScalar(.43+.95*r())
 const rot=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
 function box(p,s,c,q=rot(0,0,0),group=boxes){
  const k=group.length
  group.push({p,s,c,q})
  return k
 }
 function beam(a,b,w,c,at=0,d=w){
  const e=b.clone().sub(a),len=e.length()
  const p=a.clone().lerp(b,.5),q=new T.Quaternion().setFromUnitVectors(up,e.normalize())
  let k=box(p,V(w,len,d),c,q)
  if(!at)return
  // Each member turns as one rigid piece. The feet of the posts stay
  // attached to the sill until the assembly folds into the hearth.
  const dir=len>1?jitter()*.25:Math.atan2(-p.z,-p.x)+jitter()*.57
  const to=new T.Quaternion().setFromUnitVectors(up,V(cos(dir),r()*.14,sin(dir)).normalize())
  const fixed=a.y<.14
  const end=V(p.x*(len>1?.21:.57),.086+r()*.105,p.z*(len>1?.44:.58))
  const duration=Math.sqrt(2*Math.max(.06,p.y-end.y)/gravity)*(fixed?1.37:1)
  fall.push({k,p,q,s:boxes[k].s,at,to,end,fixed:fixed?a:null,duration})
 }
 // Release tile courses, cracked masonry and planks from rest at their true
 // heights. Positions use metres, not frame counts. A finite rebound loses
 // most of its energy on the first strike, then friction arrests the slide.
 function release(p,s,c,q,at,dx,dz,wood){
  const k=box(p,s,c,q)
  const end=V(p.x+dx,.04+s.y*.51+r()*.115,p.z+dz)
  const vy=(.14+r()*.36)/scale,drop=Math.max(.02,p.y-end.y)
  const speed=Math.sqrt(vy*vy+2*gravity*drop),duration=(vy+speed)/gravity
  const rebound=speed*(wood?.19:.106)*(.68+.49*r())
  const to=rot(jitter()*.18,jitter()*2.2,jitter()*.14)
  fall.push({k,p,s,c,q,at,end,to,duration,vy,rebound})
 }
 function shed(eaves){
  const columns=low?4:7,courses=low?2:4
  const depth=.49/courses,slope=Math.atan2(1.09-eaves,.49)
  const pitch=depth/Math.cos(slope),width=1.22/columns
  for(const sign of [-1,1])for(let row=0;row<courses;row++)for(let j=0;j<columns;j++){
   if(r()<.11+sat(u.scorch||0)*.26)continue
   const x=(j-(columns-1)*.5)*width,z=sign*(row+.5)*depth
   const y=1.123-Math.abs(z)*Math.tan(slope)
   const start=.068+.17*r()+.45*Math.abs(x)+.15*row
   const color=new T.Color(wooden?0x90603a:keep?0x867974:0xb65a31).multiplyScalar((.54+.62*r())*(1-.59*sat(u.scorch||0)))
   release(V(x,y,z),V(width*.985,.032,pitch*.991),color,rot(sign*slope,0,0),
    start,jitter()*.23+x*.32,sign*(.09+.38*r()),wooden)
  }
 }
 function scatter(n){
  for(let k=0;k<n;k++){
   let x=jitter()*.64,z=jitter()*.54,v=(.022+.082*r()**2)*(keep?1.18:1)
   box(V(x,.024+v*r(),z),V(v*1.35,v*.8,v),r()<.4?brick():soot(),rot(2*r(),4*r(),r()),stones)
  }
  for(let k=0;k<n*.66;k++){
   const l=.014+r()**3*.04
   box(V(.57*jitter(),.035+.058*r(),.49*jitter()),V(l,.004+l*.35,l*(1+r())),r()<.2?0xffb551:0xf0430a,rot(jitter(),r()*5,0),embers)
  }
 }
 // A roughly edged, sunken bed of ash remains after the hot core cools.
 for(let k=0;k<14;k++){
  const a=k*PI/7
  box(V(.32*cos(a),-.021,.248*sin(a)),V(.53+r()*.12,.07,.45+r()*.085),0x372d29,rot(jitter()*.018,jitter()*.42,0))
 }
 if(farm){
  for(let j=0;j<9;j++){
   const z=j*.11-.44
   beam(V(-.58,.043,z),V(.58,.042,z+jitter()*.03),.037,soot(),0,.07)
  }
  for(const z of [-.49,.49])for(let x=-.59;x<=.6;x+=.29){
   beam(V(x,0,z),V(x+jitter()*.033,.09+r()*.18,z),.024,soot())
  }
  scatter(43)
 }else{
  // Broken, staggered stretches of masonry, with the highest courses
  // flanking the missing portions of the walls.
  for(let edge=0;edge<4;edge++){
   const along=edge%2===0,sign=edge<2?1:-1,n=along?9:6,H=keep?.099:.067,W=along?.132:.14
   for(let j=0;j<n;j++){
    const courses=keep?1+Math.floor(6*(Math.abs(2*j/(n-1)-1)**2)+r()*2.5):1+Math.floor(1.3*r())
    for(let k=0;k<courses;k++){
     if(k&&r()<.055)break
     const m=(j-(n-1)/2+(k%2)*.24)*W
     let p=along?V(m,H*(k+.41),sign*.455):V(sign*.55,H*(k+.41),m)
     box(p,V(.095,H*.98,W*.963),brick(),rot(.06*jitter(),(along?PI/2:0)+.034*jitter(),.027*jitter()))
    }
   }
  }
  // Standing mullions, sill and diagonal braces. Five pairs of rafters
  // produce gaps large enough to expose the burning interior from above.
  const eaves=keep?.63:.563,phase=.38+.25*r()
  shed(eaves)
  const post=keep?.059:.044
  for(const s of [-1,1]){
   const z=.454*s
   beam(V(-.576,eaves,z),V(.576,eaves,z),post,soot(),phase+.78+.65*r())
   for(let j=0;j<=4;j++){
    const x=(j-2)*.273
    if(!keep||!j||j===4){
     beam(V(x,.048,z),V(x,eaves+.01,z),post,soot(),phase+1.32+.85*r())
     if(!j||j===4)beam(V(x,eaves-.237,z),V(x-Math.sign(x)*.21,eaves,z),.027,soot(),phase+.94+.58*r())
    }
    if(keep&&(j===0||j===4)||r()<.07)continue
    beam(V(x,eaves-.041,z*1.087),V(x,1.091,-s*.015),.043,soot(),phase+.25*jitter()+.49)
    if(r()<.6){
     const y=eaves+.217
     beam(V(x,y,z*.57),V(x+.142,y+.022,z*.53),.017,0x71412b,phase+r()*.65,.071)
    }
   }
  }
  if(!keep){
   beam(V(-.57,1.094,0),V(.57,1.094,0),.054,soot(),phase+.47)
   for(let x of [-.545,0,.545])beam(V(x,eaves,-.46),V(x,eaves,.46),.038,soot(),phase+1.03+r())
  }
  // Shattered flue and partially standing jamb on the leeward side.
  for(let k=0,n=keep?12:8;k<n;k++){
   const q=rot(0,.045*jitter(),k===n-1?.14:0),p=V(.36,.044+k*.078,-.28),s=V(.14,.075,.153)
   if(k<4)box(p,s,brick(),q)
   else release(p,s,k<n-2?brick():0x433d39,q,1.95-k*.046,(.11+.42*k/n),-.11+jitter()*.25,false)
  }
  for(let k=0;k<19;k++){
   const x=jitter()*.457,z=jitter()*.37,l=.11+.22*r()
   beam(V(x,.058,z),V(x*.76+l*jitter(),.086+.096*r(),z*.87+l*jitter()),.031,soot(),0,.062)
  }
  scatter(low?38:keep?114:82)
 }
 // The blackened planks split along short, glowing seams.
 for(let k=0;k<(farm?7:22);k++){
  const a=r()*PI,p=V(.51*jitter(),.058+.044*r(),.401*jitter())
  const q=rot(jitter()*.06,a,jitter()*.05),span=.053+.15*r()
  box(p,V(span,.026,.032),0x241815,q)
  box(p.clone().add(V(0,.014,0)),V(span*.8,.005,.009),k%3?0xff6419:0xff9f22,q,embers)
 }
 char??=charcoal();users++
 const ash=new T.MeshLambertMaterial({map:char})
 const heat=new T.MeshBasicMaterial({toneMapped:false})
 const M=new T.Matrix4(),batch=(geometry,list,mat)=>{
  const mesh=new T.InstancedMesh(geometry,mat,list.length)
  list.forEach(({p,q,s,c},j)=>{
   mesh.setMatrixAt(j,M.compose(p,q,s))
   mesh.setColorAt(j,c?.isColor?c:new T.Color(c))
  })
  mesh.castShadow=mesh.receiveShadow=mat===ash
  mesh.boundingSphere=new T.Sphere(V(0,.48,0),1.22)
  root.add(mesh);return mesh
 }
 block??=new T.BoxGeometry();rock??=new T.IcosahedronGeometry(1,0)
 const frame=batch(block,boxes,ash)
 batch(rock,stones,ash)
 const glow=batch(rock,embers,heat)
 frame.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const q=new T.Quaternion(),p=V(0,0,0),last=new Float64Array(fall.length)
 let settled=false,lastAge=0
 root.userData.tick=age=>{
  const t=Math.max(0,age||0)
  glow.visible=t<15
  heat.color.setScalar(sat((15-t)/10)**1.4*(1.12+.17*sin(t*9)+.09*sin(17*t)))
  if(settled&&t>=lastAge)return
  lastAge=t
  let changed=false
  settled=true
  for(let j=0;j<fall.length;j++){
   const a=fall[j],age=Math.max(0,t-a.at),k=sat(age/a.duration)
   const rest=a.rebound?2*a.rebound/gravity:0
   const elapsed=Math.min(age,a.duration+rest)
   if(elapsed<a.duration+rest)settled=false
   if(elapsed===last[j])continue
   last[j]=elapsed
   const f=k*k
   if(a.rebound){
    const b=Math.max(0,elapsed-a.duration),slide=1-(1-b/rest)**2,progress=.91*k+.09*slide
    q.slerpQuaternions(a.q,a.to,progress)
    p.lerpVectors(a.p,a.end,progress)
    p.y=k<1?a.p.y+a.vy*age-.5*gravity*age*age:a.end.y+b*(a.rebound-.5*gravity*b)
    const floor=a.s.x*Math.abs(q.x*q.y+q.w*q.z)+a.s.y*Math.abs(.5-q.x*q.x-q.z*q.z)+a.s.z*Math.abs(q.y*q.z-q.x*q.w)
    p.y=Math.max(floor+.018,p.y)
   }else if(a.fixed){
    q.slerpQuaternions(a.q,a.to,f)
    p.set(0,a.s.y*.5,0).applyQuaternion(q).add(a.fixed)
   }else{
    q.slerpQuaternions(a.q,a.to,f)
    p.lerpVectors(a.p,a.end,f)
    const v=p.y-Math.abs(1-2*(q.x*q.x+q.z*q.z))*a.s.y*.5
    if(v<.034)p.y+=.034-v
   }
   frame.setMatrixAt(a.k,M.compose(p,q,a.s));changed=true
  }
  if(changed)frame.instanceMatrix.needsUpdate=true
 }
 let released=false
 root.userData.dispose=()=>{
  if(released)return
  released=true
  for(const mesh of root.children)mesh.dispose()
  ash.dispose();heat.dispose()
  if(--users===0){block.dispose();rock.dispose();char.dispose();block=rock=char=null}
 }
 return root
}
