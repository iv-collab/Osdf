// One piece of painted leatherwork for both map renderers. Only the gemstone
// changes with loot quality, so the four variants can be shared by every pile.
import * as T from 'three'
import {casting} from './worn.js'
export const sackHeight=.61,sackRadius=.32
const gems=[0xffe6bc,0x33dfff,0xc96bff,0xff920d]
const {sin,cos,PI}=Math,tau=2*PI
const leather=0x9e4724,hide=0xd27d3a,hem=0x602213,shadow=0x2a1815,
 gold=0xffd065,sun=0xfff0a8,brass=0xb56d24
const meshPaint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:27,specular:0x352923})
const variants=[]
export function dropTier(v){
 let q=0
 for(const item of v.spoils)if(item.quality>q)q=item.quality
 return Math.min(q,3)
}
function sculpt(tier){
 const {triangle,patch,band,stud,bake}=casting()
 // Bunched side panels gather at the cord and splay into a turned lip.
 const rows=[
  [-.01,.176,0],[.041,.27,.005],[.121,.306,.009],[.223,.299,.013],
  [.325,.241,.021],[.419,.144,.018],[.46,.104,.007],[.509,.121,.011],
  [.576,.178,.028],[.593,.174,.027],[.589,.137,.025],[.527,.084,.013],[.505,0,0]
 ]
 const N=32
 function edge(j,i,extra=0){
  const [y,base,pleat]=rows[j],t=i*tau/N
  const w=base+pleat*(cos(t*8+j*.08)+.32*sin(t*5))+extra
  return [sin(t)*w+.019*sin(y*5),y+(j>7&&j<12?.016*sin(5*t):0),w*.858*cos(t)]
 }
 const fabric=[shadow,hem,leather,hide,hide,leather,hem,leather,hide,gold,hem,shadow]
 for(let j=0;j<rows.length-1;j++){
  for(let i=0;i<N;i++){
   const tone=.95+.16*Math.cos((i+.5)*tau/4)
   const main=(i===7||i===8||i===23||i===24)&&j<5?hem:fabric[j]
   patch(main,edge(j,i),edge(j,i+1),edge(j+1,i+1),edge(j+1,i),tone)
  }
 }
 // Outlines and hand-sewn welts around the belly.
 for(const j of [1,4])for(let i=0;i<N;i++){
  const a=edge(j,i,.004),b=edge(j,i+.66,.004)
  patch(0xffc46a,a,b,[b[0],b[1]+.01,b[2]],[a[0],a[1]+.01,a[2]])
 }
 for(let i=0;i<2;i++){
  const y=.43+.038*i,w=.173-i*.02
  band(brass,[[y,w-.023,.123,.012],[y+.021,w,.144,.012],[y+.043,w-.022,.121,.012]],20)
  band(gold,[[y+.01,w-.008,.136,.012],[y+.022,w+.003,.148,.012]],20)
 }
 // Drape two heavy knotted ends of the drawstring over the shoulder.
 for(let i=0;i<2;i++){
  const side=i===0?1:-1,z=side*.035
  const points=[[.134,.461,z],[.194,.47,.064+z],[.244,.413,.094+z],[.275,.329,.123+z],[.306,.254-.042*i,.147+z]]
  band(gold,points.map(([x,y,d])=>[y,.014,.014,x,d]),7)
  const [x,y,d]=points.at(-1)
  band(brass,[[y+.011,.019,.019,x,d],[y-.026,.026,.026,x,d],[y-.05,.019,.019,x,d]],8)
 }
 for(const s of [-1,1]){
  const medallion=(x,y,z)=>[x*s+.018,.228+y,z*s]
  for(let i=0;i<4;i++){
   const ring=(j,w,z)=>medallion(w*sin(j*PI/2),w*1.22*cos(j*PI/2),z)
   const oct=(w,z)=>ring(i,w,z),next=(w,z)=>ring(i+1,w,z)
   patch(hem,oct(.167,.157),oct(.155,.272),next(.155,.272),next(.167,.157))
   for(const [w,z,u,d,c] of [[.155,.272,.139,.286,brass],[.139,.286,.118,.292,gold],[.118,.292,.093,.29,shadow]]){
    patch(c,oct(w,z),next(w,z),next(u,d),oct(u,d))
   }
   triangle(gems[tier],next(.094,.291),oct(.094,.291),medallion(-.016,.01,.332),[1.37,.68,.46,1.88][i])
   stud(...oct(.128,.291),.011,sun,1,6)
  }
  triangle(0xfffaeb,medallion(-.068,.022,.308),medallion(-.011,.095,.303),medallion(-.023,.037,.322))
 }
 return bake()
}
const shape=tier=>variants[tier]??=sculpt(tier)
export function bagModel(tier){
 const m=new T.Mesh(shape(tier),meshPaint)
 m.name='Dropped satchel';m.castShadow=m.receiveShadow=true
 return m
}
// Pooled separately from soldiers and remains. Ground drops have no unit
// definition, owner animation, fall pose, death clock or disease radius.
export function bagLayer(scene,ground){
 const pool=[]
 return function update(drops,f,range){
  let n=0
  for(const v of drops||[]){
   if(v.gone||!v.spoils?.length||Math.abs(v.x-f.x)>range||Math.abs(v.z-f.z)>range)continue
   const tier=dropTier(v)
   if(n===pool.length){
    const m=bagModel(tier)
    pool.push(m);scene.add(m)
   }
   const m=pool[n++]
   m.visible=true
   m.geometry=shape(tier)
   m.position.set(v.x,ground(v.x,v.z),v.z)
  }
  while(n<pool.length)pool[n++].visible=false
 }
}
