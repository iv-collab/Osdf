import * as T from 'three'
import {rand} from './world.js'
import {sitePlan} from './relic-ground.js'

const {cos,sin,PI}=Math,tau=PI*2
const tint=(hex,value=1)=>new T.Color(hex).multiplyScalar(value)
const plus=([x,y,z],i,j,k)=>[x+i,y+j,z+k]
// Small connected debris fans suggest the direction a wall collapsed.
// No debris participates in navigation or consumes a gameplay random number.
export function verge(site,map,rootY,shrine,lod,texture){
 const [rx,rz]=sitePlan[site.form]||[2,2]
 const R=rand(site.seed^0xf312f51),turn=site.angle||0,c=cos(turn),s=sin(turn)
 const h=(x,z)=>map.land(site.x+x*c+z*s,site.z+z*c-x*s)-rootY
 const arid=map.biome==='oasis'||map.biome==='steppe'
 const grass=arid?[0x87904a,0xbda354,0x899843]:[0x4f742a,0x6d913d,0x94a63e]
 const flowers=site.element==='poison'?[0xf4de5c,0xa48ad7,0xf5ebd6]:site.element==='frost'?[0xc8dfff,0xfbf9e3,0x839ce2]:[0xc73313,0xffd351,0xffad43]
 const rock=shrine?[0xc6aa8a,0x8e7662,0xa38972]:[0x897a67,0x70665a,0x968977]
 const pick=pool=>pool[Math.floor(R()*pool.length)]
 const position=[],color=[]
 function tri(a,b,c,ac,bc=ac,cc=ac){
   position.push(...a,...b,...c)
   color.push(ac.r,ac.g,ac.b,bc.r,bc.g,bc.b,cc.r,cc.g,cc.b)
 }
 function slab(x,z,r,d,y,raise,shade,tilt,edges,lichen=false){
   const cap=[x+.09*r,y+raise,z+.12*d],ca=cos(tilt),sa=sin(tilt)
   const top=tint(shade,1.05),mid=tint(shade,.85),base=tint(shade,.31)
   const rim=[],wall=[],toe=[],paved=edges===4
   for(let i=0;i<edges;i++){
     const a=tau*(i+(paved?.036:.085)*R())/edges
     const u=r*cos(a)*(.81+.24*R()),v=d*sin(a)*(.86+.21*R())
     const dx=u*ca-v*sa,dz=u*sa+v*ca,k=paved?.90:.76
     rim.push([x+k*dx,y+raise*(.82+.14*R()),z+k*dz])
     wall.push([x+dx,y+raise*(.51+.13*R()),z+dz])
     toe.push([x+.95*dx,y-.10,z+.95*dz])
   }
   for(let i=0;i<edges;i++){
     const j=(i+1)%edges,tip=lichen&&R()<.43?tint(shade).lerp(tint(arid?0x8e8f4b:0x708343),.51):top
     tri(cap,rim[j],rim[i],top,tip,tip)
     tri(rim[i],rim[j],wall[j],tip,tip,mid)
     tri(rim[i],wall[j],wall[i],tip,mid,mid)
     tri(wall[i],wall[j],toe[j],mid,mid,base)
     tri(wall[i],toe[j],toe[i],mid,base,base)
   }
 }
 function cluster(x,z,size,bloom){
   const p=[x,h(x,z)-.045,z],tone=pick(grass),flower=tint(pick(flowers),1.3)
   const base=tint(tone,.23),crease=tint(tone,.78),tip=tint(tone,1.55)
   const a0=tau*R(),length=size*(.81+.35*R())
   // Successively steeper whorls of folded, lancet-shaped leaves.
   for(let j=0;j<(lod?6:14);j++){
     const a=a0+2.4*j,u=cos(a),v=sin(a)
     const m=length*(1.15-.045*j)*(.73+.59*R()),w=m*(.045+.07*R())
     const basePt=plus(p,u*m*.105,0,v*m*.105)
     const t=.4+.048*j,leaf=plus(p,u*m*(1.24-t),m*t,v*m*(1.24-t))
     const creasePt=plus(p,u*m*.27,m*(.13+t*.55),v*m*.27)
     const left=plus(creasePt,-v*w,.022,u*w),right=plus(creasePt,v*w,.022,-u*w)
     tri(basePt,right,creasePt,base,tip,crease)
     tri(basePt,creasePt,left,base,crease,tip)
     tri(creasePt,right,leaf,crease,tip,tip)
     tri(creasePt,leaf,left,crease,tip,tip)
   }
   if(!bloom||lod)return
   for(let k=0;k<4;k++){
     const stalk=plus(p,(R()-.5)*size,size*(.72+.65*R()),(R()-.5)*size)
     tri(p,plus(p,.012,0,.009),stalk,base,base,crease)
     for(let j=0;j<5;j++){
       const a=tau*j/5,r=.036+.028*R()
       tri(stalk,plus(stalk,r*cos(a+.51),r*(R()-.17),r*sin(a+.51)),
         plus(stalk,r*cos(a-.51),r*(R()-.17),r*sin(a-.51)),tint(0xffcd46),flower,flower)
     }
   }
 }
 // The built footings are horizontal. Hide narrow gaps on uneven slopes
 // with a course of worn, differentially buried stones below the plinth.
 if(shrine){
   for(const side of [-1,1])for(let i=-2;i<=2;i++){
     const x=side*1.65,z=i*.77,y=Math.min(-.24,h(x,z)-.16)
     slab(x,z,.58,.73,y,.04-y,pick(rock),.19*R(),6,true)
     const u=i*.79,v=side*1.58,w=Math.min(-.18,h(u,v)-.11)
     slab(u,v,.75,.49,w,-.03-w,pick(rock),-.08*R(),6,true)
   }
 }
 // Loose stepping stones are progressively swallowed by the verge.
 if(shrine||site.form==='gate')for(let j=0;j<(lod?2:5);j++){
   for(let k=-1;k<=1;k++){
    if(R()<.035+j*.13)continue
    const x=k*.66+.18*(R()-.5),z=rz+.3+j*.47+.19*(R()-.5)
    slab(x,z,.46,.32,h(x,z)-.024-.006*j,.088+R()*.064,pick(rock),PI*.21+.21*R(),4,true)
   }
 }
 for(let i=0;i<(lod?4:9);i++){
   const a=.47+(tau-.94)*(i+.8*R())/(lod?4:9),extra=R()**2*.88
   const x=(rx+extra+.29)*sin(a),z=(rz+extra+.21)*cos(a)
   const size=.21+.33*R()
   for(let j=0;j<(lod?2:8);j++){
    const u=x+(R()-.5)*1.48,v=z+(R()-.5)*1.48
    const r=j?size*(.15+.41*R()):size
    slab(u,v,r,r*(.5+.64*R()),h(u,v)-.023,r*(.26+.73*R()),pick(rock),R()*tau,j?5:7,!j)
   }
   const bush=.31+.44*R()
   for(let j=0;j<(lod?1:4);j++)cluster(x+R()*1.04-.52,z+R()*1.32-.66,bush*(1-.18*j),j===1||j===3&&!arid)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.computeVertexNormals()
 // Borrow the model's stone grain. An oblique projection keeps the
 // sides of broken stones readable as well as their sunlit tops.
 if(texture){
   const uv=new Float32Array(position.length*2/3)
   for(let i=0,k=0;i<position.length;i+=3){
     uv[k++]=position[i]+position[i+1]*.73
     uv[k++]=position[i+2]+position[i+1]*.41
   }
   geo.setAttribute('uv',new T.BufferAttribute(uv,2))
 }
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:texture})
 const mesh=new T.Mesh(geo,material)
 mesh.name='Old stone and wildflowers'
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
