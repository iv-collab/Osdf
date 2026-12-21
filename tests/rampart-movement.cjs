const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,warrior,B,dist}\nexport * from "./walls.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,warrior,B,dist,order,at,ladder,postUnit,wallCapacity,
 slotPos,manWall,garrison,adjustPosts,cancelOrders,join}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',
 rival:'Egypt',foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const fixture=()=>attach(JSON.parse(initial))
const reload=s=>attach(JSON.parse(saveData(s)))
const point={x:120,z:16}
const archer=(s,p=point)=>spawn(s,s.players[0],warrior(1,2),p.x,p.z)
function wall(s,def=44,p=point,angle=0,weapon='',bastion=false,span=5.6){
 const w=spawn(s,s.players[0],B[def],p.x,p.z)
 return Object.assign(w,{angle,span,emplacement:weapon,bastion})
}
function until(s,check,ticks=180){
 for(let j=0;j<ticks&&!check();j++)step(s)
 assert.ok(check(),'Order unfinished at '+s.time)
}
function seats(s,w,n){
 const a=garrison(s,w)
 assert.equal(a.length,n)
 assert.equal(new Set(a.map(u=>u.slot)).size,n)
 assert.ok(a.every(u=>u.slot>=0&&u.slot<wallCapacity(w)))
}
test('upgrading a wall under three defenders creates six distinct seats, never seven',()=>{
 const s=fixture(),w=wall(s),troops=Array.from({length:7},()=>archer(s,ladder(w)))
 assert.equal(wallCapacity(w),3)
 for(const u of troops.slice(0,3))assert.ok(postUnit(s,u,w,true))
 assert.equal(postUnit(s,troops[3],w),false)
 w.emplacement='ballista'
 adjustPosts(s,w)
 assert.equal(dist(troops[0],at(w,0,.61)),0)
 Object.assign(w,{def:B[51].id,bastion:true})
 adjustPosts(s,w)
 assert.equal(wallCapacity(w),6)
 assert.equal(manWall(s,[...troops.slice(3),troops[4]],w),3)
 seats(s,w,6)
 assert.ok(!troops[6].post)
 until(s,()=>troops.slice(0,6).every(u=>u.phase==='watch'))
 for(const u of garrison(s,w))assert.ok(Math.abs(dist(u,w)-1.48)<.02)
 for(let j=0;j<80;j++){
  step(s)
  for(const u of garrison(s,w)){
   assert.ok(dist(u,w)>1.4&&dist(u,w)<1.53)
   for(const v of garrison(s,w))if(u!==v)assert.ok(dist(u,v)>.9)
  }
 }
})

test('cross an angled chain of armed gates, bastions and ordinary towers in both directions, including after reload',()=>{
 let s=fixture()
 const a=.39,first=wall(s,44,{x:108,z:20},a,'oil')
 const sections=[first,wall(s,45,at(first,5.6),a,'ballista'),wall(s,51,at(first,11.2),a,'oil',true),
  wall(s,51,at(first,16.8),a,'firepot'),wall(s,44,at(first,22.4),a,'ballista')]
 assert.equal(join(s,first).length,sections.length)
 let u=archer(s)
 postUnit(s,u,first,true)
 for(const destination of [sections.at(-1),first]){
  order(s,[u],s.index.get(destination.id))
  const visited=new Set()
  for(let j=0;j<200&&u.phase!=='watch';j++){
   const prev={x:u.x,z:u.z}
   step(s)
   assert.ok(dist(u,prev)<.55)
   assert.ok(u.lift>2)
   visited.add(u.wallAt)
   for(const b of sections){
    const engine=b.def===B[51].id?b:at(b,0,-.55)
    assert.ok(dist(engine,u)>1.07,'Walked through a weapon on '+b.id)
   }
   if(j===22){s=reload(s);u=s.index.get(u.id)}
  }
  assert.equal(visited.size,sections.length)
  assert.equal(u.phase,'watch')
  assert.equal(u.wallAt,destination.id)
  assert.equal(dist(u,slotPos(destination,u.slot))<.01,true)
  assert.equal(u.route,null)
 }
})

test('moving an order during a crossing starts at the current wall and cancels the old seat',()=>{
 const s=fixture(),a=wall(s),b=wall(s,44,at(a,5.6)),c=wall(s,44,at(a,11.2))
 const u=archer(s)
 postUnit(s,u,a,true)
 order(s,[u],c)
 until(s,()=>u.wallAt===b.id&&dist(u,b)<.5)
 b.emplacement='firepot'
 adjustPosts(s,b)
 assert.ok(dist(u,at(b,0,-.55))>1.07)
 assert.equal(u.post,c.id)
 order(s,[u],a)
 assert.equal(u.post,a.id)
 seats(s,c,0)
 seats(s,a,1)
 until(s,()=>u.phase==='watch')
 assert.equal(u.wallAt,a.id)
 assert.equal(u.route,null)
})

test('Stop releases a reserved destination, descends the actual ladder and leaves no stale orders',()=>{
 const s=fixture(),a=wall(s),b=wall(s,51,at(a,5.6),0,'oil',true),c=wall(s,44,at(a,11.2))
 const u=archer(s)
 postUnit(s,u,a,true)
 order(s,[u],c)
 until(s,()=>u.wallAt===b.id)
 cancelOrders(s,[u])
 for(const w of [a,b,c])seats(s,w,0)
 assert.equal(u.post,b.id)
 assert.equal(u.slot,null)
 until(s,()=>!u.post)
 assert.ok(dist(u,ladder(b))<.04)
 assert.ok(!u.wallAt&&!u.lift&&!u.route&&!u.after&&!u.target&&!u.goal)
})

test('a garrison cannot reserve a post beyond a missing or hostile segment',()=>{
 const s=fixture(),a=wall(s),b=wall(s,44,at(a,5.6)),c=wall(s,44,at(a,11.2)),u=archer(s)
 postUnit(s,u,a,true)
 b.team=1
 assert.equal(postUnit(s,u,c),false)
 b.team=0;b.hp=0
 assert.equal(postUnit(s,u,c),false)
 seats(s,a,1)
 seats(s,c,0)
})

test('six archers reach a rotated bastion from the ground and all can stand down',()=>{
 const s=fixture(),w=wall(s,51,point,.85,'ballista',true)
 const troops=Array.from({length:6},(_,i)=>archer(s,at(w,1.25*(i-2.5),6)))
 assert.equal(postUnit(s,{...troops[0]},w),false)
 assert.equal(postUnit(s,troops[0],{...w}),false)
 order(s,troops,w)
 seats(s,w,6)
 until(s,()=>troops.every(u=>u.phase==='watch'),285)
 const q=at(w,0,6)
 order(s,troops,q)
 seats(s,w,0)
 until(s,()=>troops.every(u=>!u.post),285)
 for(const u of troops)assert.ok(!u.wallAt&&!u.lift&&!u.route&&!u.after&&u.slot===null)
})
