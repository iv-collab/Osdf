const {test}=require('node:test')
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const T=require('three')
const bundle=require('esbuild').buildSync({
 stdin:{resolveDir:resolve(__dirname,'..'),contents:`
  export {items} from './world.js'
  export {schoolPose} from './riverMotion.js'
  export {shoals} from './shoals.js'
  export {riverLife} from './waterlife.js'
 `},platform:'node',bundle:true,external:['three'],format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',bundle.outputFiles[0].text)(mod,require)
const {items,schoolPose,shoals,riverLife}=mod.exports
const map={size:80,seed:218,biome:'alpine',river:z=>40+6*Math.sin(.28*z),half:()=>9,bridges:[],
 wet(x,z){return Math.abs(x-this.river(z))<9}}
const node={id:774,species:'fish',r:1.55,amount:250,max:250,x:map.river(45)+6.55,z:45,side:1}

test('A school follows tight bends without swimming ashore or jumping through ice',()=>{
 let breached=false
 for(let j=0;j<9;j++)for(let k=0;k<200;k++){
  const p=schoolPose(node,j,k*.08,false,null,map)
  assert.ok(Number.isFinite(p.az)&&map.wet(p.px,p.pz))
  if(p.breaching){assert.equal(j,0);breached=true}
  const q=schoolPose(node,j,k*.08,true,null,map)
  assert.equal(q.height,0)
  assert.ok(Math.hypot(q.px-node.x,q.pz-node.z)<.56)
 }
 assert.ok(breached)
})

test('A real Three.js wake trails a moving vessel, settles at rest and vanishes on freeze',()=>{
 const scene=new T.Scene(),u={id:7,kind:'u',hp:50,angle:0,def:items.find(v=>v.ship).id,
  x:40,z:40,action:'walk',oldX:40,oldZ:39.6}
 const s={things:[u],map,w:{wind:.4,rain:0,winter:false},wild:[]}
 const m=new T.Group(),o=new T.Group(),objects=new Map([[7,{m,o}]])
 let rigTime=1
 m.userData.tick=t=>{rigTime=t}
 const shoal=shoals(scene,s),banks=riverLife(scene,map,false)
 const draw=t=>{
  o.position.set(u.x,.02,u.z)
  banks.tick(t,s.w,u,12)
  shoal.tick(t,u,12,1,objects)
  return scene.getObjectByName('Fishing tackle & wakes').geometry.drawRange.count
 }
 assert.ok(draw(0)>0)
 u.action='idle'
 for(let i=1;i<=38;i++)draw(i*.1)
 assert.equal(draw(4),0)
 u.action='walk';u.z+=.42
 assert.ok(draw(4.1)>0)
 s.w.winter=true
 assert.equal(draw(4.2),0)
 assert.equal(rigTime,0)
 assert.equal(scene.getObjectByName('Current ripples').visible,false)
 s.wild.push(node)
 draw(4.3)
 assert.equal(scene.getObjectByName('River trout').count,2)
 s.w.winter=false
 draw(4.4)
 assert.ok(scene.getObjectByName('River trout').count>2)
 assert.equal(scene.getObjectByName('Current ripples').visible,true)
 assert.equal(node.amount,250)
 banks.dispose();shoal.dispose()
 assert.equal(scene.children.length,0)
})
