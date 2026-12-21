import {elements} from './elements.js'
import {Vector3} from 'three'

const {sin,cos}=Math
const white=[2.6,2.4,2.2]
const caches=new WeakMap(),ends=new WeakMap(),tmp=new Vector3()
const rigs={
 'Alder spear':[0,1.175,0,.72],
 Hand:[1.257,-.169,.005,.12],
 Kopis:[-.066,-.03,.69,.19],
 'Yew bow':[0,.47,-.02,.08],
 'Sunburst mace':[0,1.016,0,.68],
 bow:[0,.48,-.10,.08],
 stock:[.19,.065,.51,.28],
 sling:[.36,.66,.28,.8],
 'hand-1':[0,.08,.03,.1]
}
// Each hero rig has a dedicated blade joint. Troops share a skinned mesh
// so measure its tool in bind space once for all soldiers of the same kind.
function socket(model){
 if(caches.has(model))return caches.get(model)
 let bone,axis
 for(const name of ['Alder spear','Kopis','Yew bow','Sunburst mace','Hand','tool','bow','stock','sling','hand-1']){
  bone=model.getObjectByName(name)
  if(!bone)continue
  axis=rigs[name]
  if(name==='tool'){
   model.traverse(o=>{
    if(!o.isSkinnedMesh)return
    const id=o.skeleton.bones.indexOf(bone)
    if(id<0)return
    const geo=o.geometry
    if(ends.has(geo)){axis=ends.get(geo);return}
    const {position,skinIndex}=geo.attributes,inv=o.skeleton.boneInverses[id]
    for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===id){
     tmp.fromBufferAttribute(position,i).applyMatrix4(inv)
     if(!axis||axis[1]<tmp.y)axis=[tmp.x,tmp.y,tmp.z,tmp.y>1.18?.8:.33]
    }
    ends.set(geo,axis)
   })
  }
  if(axis)break
 }
 const tip=axis?{bone,end:new Vector3(...axis),base:axis[3]}:null
 caches.set(model,tip)
 return tip
}
export function edgeAura(model,u,t,w,shine,haze){
 const pt=socket(model)
 if(!pt)return
 const {bone,end,base}=pt
 bone.updateWorldMatrix(true,false)
 const clock=t+u.id*7.51,pulse=sin(clock*6)*.08
 const glow=w.conversion,charge=u.windTarget?.38:.12
 const {light}=elements[w.element],flame=w.element==='fire',ice=w.element==='frost'
 const n=6+Math.round(glow*8)
 for(let i=0;i<n;i++){
  const a=i/(n-1),k=base+(1-base)*a
  const p=tmp.copy(end).multiplyScalar(k)
  if(bone.name==='Hand')p.y=-.017+.035*sin(Math.PI*k)-k**6*.152
  p.applyMatrix4(bone.matrixWorld)
  const r=(.074+.062*glow+charge*.19)*(1-.13*cos(a*6.28))
  const f=(.19+pulse+glow*.14+charge*.55)*(.79-.21*cos(a*6.28))
  shine(p.x,p.y,p.z,r,r*1.04,0,light,f)
  if(i===n-3)shine(p.x,p.y,p.z,r*.59,r*.59,0,white,.6)
  if(i%3)continue
  const q=(clock*(1.71+glow*.3)+i*.371)%1,angle=i*4.15+clock*3
  const X=p.x+.13*q*sin(angle),Y=p.y+q*(flame?.39:ice?-.26:.18),Z=p.z+.13*q*cos(angle)
  if(flame)haze(X,Y,Z,r*.7,r*(1.22-q*.6),.2*sin(angle),light,f*(1-q),angle)
  if(w.element==='storm'){
   const v=.07*sin(i+t*72)
   shine(p.x+v,p.y-v,p.z,.12,.021,angle*13,light,f)
  }
  shine(X,Y,Z,.027,.049,angle,light,(1-q)*f)
 }
}

// Burst shape and travel distinguish effects even when colours are similar.
export function impactAura(shot,hit,end,age,shine,haze){
 const {element,conversion:c}=shot,{x,z,seed}=hit
 const light=elements[element].light,t=age/.54,fade=1-t,force=.49+c*.51
 const drain=element==='drain'||element==='blood'
 const radius=(.65+age)*force
 shine(x,end,z,radius*1.3,radius,0,light,fade*fade)
 if(age<.14)shine(x,end,z,radius*.98,.068,-.16,white,1-age/.14)
 for(let i=0;i<6+c*8;i++){
  const a=seed+2.4*i,stagger=(i%4)*.06,q=Math.max(0,t-stagger)
  const ring=(drain?1-q:q)*force,angle=a+(drain?5*q:0)
  const X=x+ring*sin(angle),Z=z+ring*cos(angle)
  const Y=end+q*((i%5)*.24-.12)-(element==='frost'?.64*q*q:0)
  if(element==='storm'){
   for(let j=0;j<4;j++){
    const f=j*.25+.1,k=f*ring,bolt=.1*sin(a*7+j*3+t*36)
    shine(x+k*sin(a),end+(Y-end)*f+bolt,z+k*cos(a),.139,.043,bolt*7,light,fade)
   }
  }else if(element==='poison'||element==='fire'){
   const r=.16+q*.17
   haze(X,Y+q*.52,Z,r,r*1.32,a,light,.59*fade,i*.138)
  }else if(element==='spirit'){
   shine(X,Y,Z,.04,.47,q*.1,light,.74*fade)
  }
  shine(X,Y,Z,.061,element==='frost'?.26:.103,angle,light,fade)
 }
}
