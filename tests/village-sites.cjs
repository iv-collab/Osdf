// Run from the game directory with node --test tests/village-sites.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:'export * from "./sim.js";export {dist} from "./world.js";export {villageSite} from "./village-sites.js"'},
 platform:'node',bundle:true,format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,saveData,attach,dist,villageSite}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:1,strongholdCount:1}
function check(s){
 const m=s.map
 assert.equal(s.villages.length,s.strongholds.length)
 for(const c of s.strongholds){
  const villages=s.villages.filter(v=>v.castleId===c.id)
  assert.equal(villages.length,1)
  const [v]=villages,market=s.index.get(v.marketId)
  assert.ok(v.name&&market?.village&&market.kind==='b')
  assert.equal(dist(v,market),0)
  assert.ok(v.scale>=.65&&v.scale<=1)
  assert.ok(dist(v,c)>=20&&dist(v,c)<=30)
  assert.ok((v.x-m.river(v.z))*(c.x-m.river(c.z))>0)
  const r=market.r
  assert.ok(Math.abs(r-5.3*v.scale)<1e-6)
  assert.ok(Math.min(v.x,v.z,m.size-v.x,m.size-v.z)>r)
  for(let k=0;k<64;k++){
   const a=k*Math.PI/32,x=v.x+r*Math.cos(a),z=v.z+r*Math.sin(a)
   assert.ok(!m.wet(x,z)&&!m.bridge(x,z))
  }
  for(const [a,b,width] of m.routes){
   const dx=b.x-a.x,dz=b.z-a.z
   const t=Math.max(0,Math.min(1,((v.x-a.x)*dx+(v.z-a.z)*dz)/(dx*dx+dz*dz||1)))
   assert.ok(Math.hypot(v.x-a.x-t*dx,v.z-a.z-t*dz)>r+width)
  }
  for(const b of s.things)if(b.kind==='b'&&b.hp>0&&b!==market)assert.ok(dist(v,b)>r+b.r)
  for(const t of s.towns)assert.ok(Math.hypot(Math.max(0,Math.abs(t.x-v.x)-t.width/2),Math.max(0,Math.abs(t.z-v.z)-t.depth/2))>r)
  for(const a of m.volcanoes)assert.ok(dist(v,a)>r+a.r)
  for(const a of s.sites)assert.ok(dist(v,a)>r+a.r)
  for(const a of s.nodes)if(a.amount>0)assert.ok(dist(v,a)>r+a.r)
 }
}

test('small map villages fit without consuming a resource or changing a worker’s deposit',()=>{
 const s=start({...cfg}),plain=start({...cfg,strongholdCount:0})
 assert.equal(s.map.mapScale,1)
 check(s)
 assert.equal(plain.villages.length,0)
 assert.equal(plain.nodes.length,s.nodes.length)
 for(const v of plain.nodes){
  const a=s.index.get(v.id)
  assert.deepEqual([a.amount,a.type],[v.amount,v.type])
 }
 for(const u of plain.things.filter(v=>v.task==='gather')){
  assert.equal(s.index.get(u.id).target,u.target)
  assert.equal(dist(s.index.get(u.target),plain.index.get(u.target)),0)
 }
})

test('crowded citadels and river bends each allow one village per keep, with stable IDs on reload',()=>{
 for(const [seed,biome,mapScale,volcanoCount] of [[1087,'amber',2,0],[1429,'delta',3,4]]){
  const s=start({...cfg,seed,biome,mapScale,volcanoCount,era:8,defences:'citadel',foes:3,vikingCount:4,strongholdCount:4})
  assert.equal(s.map.mapScale,mapScale)
  assert.equal(s.strongholds.length,4)
  check(s)
  const restored=attach(JSON.parse(saveData(s)))
  check(restored)
  assert.deepEqual(restored.villages.map(v=>[v.id,v.x,v.z,v.marketId,v.castleId]),s.villages.map(v=>[v.id,v.x,v.z,v.marketId,v.castleId]))
 }
})

test('a blocked site fails cleanly and never moves reserved supplies',()=>{
 const map={size:144,routes:[],bases:[],bridges:[],river:()=>72,half:()=>6,dry:()=>true}
 const v={id:1,x:42,z:52,r:1,amount:50,type:'wood'}
 const s={cfg,map,nodes:[v],wild:[],sites:[],roads:[],towns:[],things:[{kind:'b',x:42,z:72,r:34,hp:100,target:1}]}
 const initial=JSON.stringify(s)
 assert.equal(villageSite(s,{id:-101,x:42,z:72}),null)
 assert.equal(JSON.stringify(s),initial)
})
