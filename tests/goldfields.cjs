const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const api=require('esbuild').buildSync({stdin:{resolveDir:require('node:path').resolve(__dirname,'..'),contents:`
 export {start,step,order,attach,saveData} from './sim.js'
 export {spawnNodes,geography,worker} from './world.js'
 export * from './goldfields.js'
 export {mineSites,workings} from './mine-scene.js'
 export {Scene,Vector3} from 'three'
`},bundle:true,platform:'node',write:false})
Function('module','require',api.outputFiles[0].text)(mod,require)
const {start,step,order,attach,saveData,worker,geography,spawnNodes,mineSites,workings,
 Scene,Vector3,atSite,nextHand,nextSite,digging,siteRate,oreShare,isMine}=mod.exports
const cfg={mapScale:2,seed:597,defences:'none',realm:'city',front:0,nation:'Ukraine',
 rival:'Egypt',foes:0,era:6,biome:'valley',level:1,mode:'free',volcanoCount:0,
 vikingCount:0,strongholdCount:0}

test('Both ores fit the dry ground, clear one another and preserve plot centres on all map sizes',()=>{
 for(const [mapScale,biome] of [[1,'weald'],[2,'alpine'],[3,'delta'],[5,'crag'],[10,'steppe']]){
  const map=geography({...cfg,layout:2,waterLayout:2,mapScale,biome}),nodes=spawnNodes(map)
  const sites=mineSites({map,nodes})
  assert.equal(sites.length,nodes.filter(isMine).length)
  assert.ok(sites.length>=2)
  for(const {node,matrix} of sites){
   const {x,z,r}=node,e=matrix.elements,size=Math.hypot(e[0],e[2])*1.02
   assert.equal(e[12],x)
   assert.equal(e[14],z)
   assert.ok(size<=r)
   assert.ok(e.every(Number.isFinite))
   const lip=new Vector3(0,0,.82).applyMatrix4(matrix)
   assert.ok(Math.abs(lip.y-map.height(lip.x,lip.z))<.02)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    assert.ok(!map.wet(x+size*Math.sin(a),z+size*Math.cos(a)))
   }
   for(const v of sites)if(v.node!==node)
    assert.ok(size+v.matrix.elements[5]*1.02<=Math.hypot(v.node.x-x,v.node.z-z))
  }
 }
})
test('Assign a fresh worker, show live extraction only on site, and keep the active order on reload',()=>{
 for(const type of ['gold','iron']){
  const s=start(cfg),home=s.map.bases[0],n=s.nodes.find(v=>v.type===type&&v.amount>0&&Math.hypot(v.x-home.x,v.z-home.z)<22)
  const crew=s.things.filter(v=>v.team===0&&v.def===worker.id).slice(0,2)
  for(let j=0;j<2;j++){
   const u=crew[j]
   u.x=n.x+(j?1:-1)*(n.r+.29);u.z=n.z
   order(s,[u],n)
   assert.ok(atSite(u,n))
   if(j===0)assert.equal(nextHand(crew,n),crew[1])
  }
  assert.equal(nextHand(crew,n),undefined)
  assert.equal(digging(s).has(n.id),false)
  for(let j=0;j<4;j++)step(s)
  assert.ok(digging(s).has(n.id))
  assert.ok(Math.abs(siteRate(n,s.time)-.5)<1e-6)
  assert.ok(oreShare(n)>0&&oreShare(n)<1)
  const copy=attach(JSON.parse(saveData(s)))
  const saved=copy.index.get(n.id)
  assert.equal(oreShare(n),oreShare(saved))
  assert.ok(atSite(copy.index.get(crew[0].id),saved))
  assert.equal(siteRate(saved,copy.time),0)
  step(copy)
  assert.ok(siteRate(saved,copy.time)>0)
  order(s,crew,{x:home.x,z:home.z})
  for(let j=0;j<5;j++)step(s)
  assert.equal(siteRate(n,s.time),0)
  assert.equal(digging(s).has(n.id),false)
 }
})
test('Mine search wraps and skips exhausted shafts and incompatible resources',()=>{
 const nodes=['iron','gold','iron','stone','iron'].map((type,id)=>({type,id,amount:id===2?0:16}))
 assert.equal(nextSite({nodes},nodes[0]),nodes[4])
 assert.equal(nextSite({nodes},nodes[4]),nodes[0])
 assert.equal(nextSite({nodes},nodes[1]),undefined)
 assert.equal(nextHand([{id:1,task:'drop',harvest:4,hp:3}],nodes[4]),undefined)
})
test('Cart motion stays inside each working, freezes with game time and stops on exhaustion',()=>{
 for(const fast of [true,false])for(const type of ['iron','gold']){
  const n={kind:'node',type,id:1,r:2,x:12,z:12,amount:250,max:500}
  const scene=new Scene(),worker={target:1,task:'gather',action:'work',job:type,hp:2}
  const s={time:0,things:[worker],nodes:[n],map:{height:()=>.85,size:144}}
  const layer=workings(scene,s,fast)
  function pose(t){
   s.time=t;layer.tick(t,n,16,null,true);scene.updateMatrixWorld(true)
   const result=[]
   scene.traverse(m=>{
    if(!m.geometry)return
    result.push(...m.matrixWorld.elements)
    const points=m.geometry.attributes.position,v=new Vector3()
    for(let i=0;i<points.count;i++){
     v.fromBufferAttribute(points,i).applyMatrix4(m.matrixWorld)
     assert.ok(Math.hypot(v.x-n.x,v.z-n.z)<=n.r)
     assert.ok(Number.isFinite(v.y))
    }
   })
   return result
  }
  const first=pose(0)
  assert.deepEqual(pose(0),first)
  assert.notDeepEqual(pose(.91),first)
  for(let t=1;t<=4;t+=.25)pose(t)
  n.amount=0;layer.tick(5,n,16,null,true)
  assert.ok(scene.children.every(m=>!m.visible))
  layer.dispose();assert.equal(scene.children.length,0)
 }
})
