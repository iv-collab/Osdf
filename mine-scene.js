import {Matrix4} from 'three'
import {isMine,digging,oreShare} from './goldfields.js'
import {goldMine,animateMine} from './gold-mine.js'
import {ironMine,animateIron} from './iron-mine.js'

// The server's radius remains the limit for picking, harvesting and
// foundations. Give adjacent outcrops their share of a narrow plot.
export function mineSites(s){
 const sites=s.nodes.filter(n=>isMine(n)&&n.amount>0)
 const cells=new Map(),cell=(x,z)=>Math.floor(x/6)+Math.floor(z/6)*4096
 for(const n of s.nodes){
  if(n.amount<=0)continue
  const i=cell(n.x,n.z)
  if(!cells.has(i))cells.set(i,[])
  cells.get(i).push(n)
 }
 const {map}=s
 return sites.map(node=>{
  const {x,z,r,type,id}=node,k=cell(x,z)
  let span=Math.min(.966*r,x,z,map.size-x,map.size-z)
  // Prefer one of several southerly entrances that faces open land.
  const neighbors=[]
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   for(const v of cells.get(k+dx+4096*dz)||[]){
    if(v===node)continue
    const d=Math.hypot(v.x-x,v.z-z)
    if(d>r+v.r+2)continue
    span=Math.min(span,.975*d*r/(r+v.r))
    neighbors.push(v)
   }
  }
  span=Math.max(.56*r,span)
  const tilt=.49*Math.sin(id*7.31+x*.51-z*.22)
  let angle=tilt,best=-Infinity
  const h=map.height(x,z)
  for(const a of [tilt,-.7,.7,0]){
   const u=x+Math.sin(a)*span,w=z+Math.cos(a)*span
   let score=-.2*Math.abs(a-tilt)-.3*Math.abs(map.height(u,w)-h)
   for(const v of neighbors)score-=Math.max(0,v.r+1.15-Math.hypot(u-v.x,w-v.z))
   if(score>best){angle=a;best=score}
  }
  // Sample the grade along the two local axes. Match the forward rail
  // to the actual lip of the slope and keep all support posts upright.
  const c=Math.cos(angle)*span,b=Math.sin(angle)*span
  const at=(u,v)=>map.height(x+c*u+b*v,z-b*u+c*v)
  const cross=(at(.72,0)-at(-.72,0))/1.44
  const rise=(at(0,.82)-h)/.82
  const matrix=new Matrix4().set(c,0,b,x, cross,span,rise,h+.013, -b,0,c,z, 0,0,0,1)
  return {node,matrix,h,phase:((id*71)%97)*.079,animate:type==='gold'?animateMine:animateIron}
 })
}

export function workings(scene,s,fast){
 const sites=mineSites(s),active=new Set(),prefabs=new Map()
 let lastTick=-1
 function tick(time,focus,range,inspect,effects){
  if(lastTick!==s.time){lastTick=s.time;digging(s,active)}
  for(const site of sites){
   const {node:n,matrix,h,phase}=site
   const near=n.amount>0&&(inspect?inspect.visible(n.x,h+n.r*.5,n.z,2*n.r):
    Math.abs(focus.x-n.x)<range+8&&Math.abs(focus.z-n.z)<range+8)
   if(!near){
    if(site.root)site.root.visible=false
    continue
   }
   if(!site.root){
    if(!prefabs.has(n.type))prefabs.set(n.type,(n.type==='gold'?goldMine:ironMine)(fast))
    const root=site.root=prefabs.get(n.type).clone()
    root.matrixAutoUpdate=false
    root.matrix.copy(matrix)
    root.matrixWorldNeedsUpdate=true
    scene.add(root)
   }
   site.root.visible=true
   site.animate(site.root,time+phase,active.has(n.id),oreShare(n),effects)
  }
 }
 function dispose(){
  for(const v of sites)if(v.root)scene.remove(v.root)
  const materials=new Set()
  for(const root of prefabs.values())root.traverse(m=>{
   m.geometry?.dispose()
   if(m.material)materials.add(m.material)
  })
  for(const mat of materials)mat.dispose()
  prefabs.clear()
 }
 return {tick,dispose}
}
