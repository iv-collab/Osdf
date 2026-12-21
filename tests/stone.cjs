// Run with node --test tests/stone.cjs after npm ci.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:[
  'sim','world','smith','stock','treasure','stones','gear-bonus','lifespan'
 ].map(name=>'export * from "./'+name+'.js"').join('\n')},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {
 start,step,saveData,attach,items,armsShop,canPack,order,inReach,mint,bagSize,
 transact,autoFit,wares,traits,sale,salvageMats,plan,commit,askPrice,purchaseCost,
 sellPrice,orderTrade,methods
}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',
 rival:'Egypt',foes:0,era:1,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0}))
const buy={mode:'buy',id:'immortal'}
const cost={gold:1000,food:1000}
const funds=p=>({gold:p.stock.gold,food:p.stock.food})
const stones=u=>u.bag.filter(t=>t.key===buy.id)
function fixture(data=initial){
 const s=attach(JSON.parse(data)),p=s.players[0]
 if(data===initial)Object.assign(p.stock,cost)
 const b=s.things.find(v=>v.team===0&&v.def===armsShop.id)
 const visitors=s.things.filter(v=>v.team===0&&canPack(v))
 const u=visitors.find(v=>items[v.def].role==='archer'&&!v.hero)
 const worker=visitors.find(v=>items[v.def].civ)
 return {s,p,u,b,worker}
}
function counter(u,b){u.x=b.x+4;u.z=b.z}
function dispatch({s,p,u,b}){
 // Keep this transaction within one income tick regardless of the initial layout.
 Object.assign(u,{x:b.x+b.r+u.r+2.75,z:b.z})
 assert.ok(!inReach(s,p,u,b))
 assert.ok(orderTrade(s,p,u,buy).pending)
 step(s)
 assert.ok(u.tradeOrder)
 assert.deepEqual(funds(p),cost)
 assert.equal(stones(u).length,0)
}
// This archer can reach the Exchange before the first income tick.
function settle({s,u}){
 while(s.tick<9)step(s)
 assert.ok(!u.tradeOrder)
}

test('Immortal Stone costs exactly 1000 of each resource at every discount tier',()=>{
 const {s,p,u,b,worker}=fixture()
 assert.equal(wares.immortal.slot,'relic')
 assert.equal(wares.immortal.permanent,true)
 assert.equal(wares.immortal.level,1)
 for(const visitor of [worker,u,{...u,hero:true},{...u,royal:true}]){
  assert.equal(askPrice(visitor,buy.id,p),1000)
  assert.deepEqual(purchaseCost(visitor,buy.id,p),cost)
 }
 counter(u,b)
 const preview=plan(s,p,u,b,buy)
 assert.ok(!preview.error)
 assert.deepEqual(preview.cost,cost)
 assert.deepEqual(funds(p),cost)
 assert.equal(stones(u).length,0)
 const forge={...p.forge}
 const result=commit(s,p,u,b,buy)
 assert.ok(!result.error,result.error)
 assert.deepEqual(stones(u),[result.item])
 assert.deepEqual(funds(p),{gold:0,food:0})
 assert.deepEqual(p.forge,forge)
 assert.ok(commit(s,p,u,b,buy).error)
 assert.equal(stones(u).length,1)
})

test('Shortage of either resource blocks dispatch and direct checkout without charging',()=>{
 for(const resource of ['food','gold']){
  const {s,p,u,b}=fixture()
  p.stock[resource]--
  const before=funds(p)
  assert.ok(orderTrade(s,p,u,buy).error.includes(resource))
  assert.ok(!u.tradeOrder)
  counter(u,b)
  assert.ok(plan(s,p,u,b,buy).error.includes(resource))
  assert.ok(commit(s,p,u,b,buy).error.includes(resource))
  assert.deepEqual(funds(p),before)
  assert.equal(stones(u).length,0)
 }
})

test('A saved order charges both costs once on arrival and keeps the stone in the bag',()=>{
 const f=fixture()
 f.u.autoEquip=true
 dispatch(f)
 const loaded=fixture(saveData(f.s))
 const {s,p,u,b}=loaded
 assert.ok(u.tradeOrder)
 settle(loaded)
 assert.ok(inReach(s,p,u,b))
 assert.deepEqual(funds(p),{gold:0,food:0})
 assert.equal(stones(u).length,1)
 assert.equal(u.worn.relic,undefined)
 assert.ok(!s.shopArrivals?.length)
})

test('An order rechecks both balances, room and shop at arrival and can be cancelled',()=>{
 for(const cause of ['food','gold','full','closed','stop']){
  const f=fixture(),{s,p,u,b}=f
  dispatch(f)
  if(cause==='food'||cause==='gold')p.stock[cause]--
  if(cause==='full')while(u.bag.length<bagSize(u))u.bag.push(mint(s,'tonic'))
  if(cause==='closed')b.hp=0
  if(cause==='stop')order(s,[u],null)
  const before=funds(p)
  settle(f)
  assert.deepEqual(funds(p),before,cause)
  assert.equal(stones(u).length,0,cause)
 }
})

test('Multiple stones can pass from worker to soldier through the vault and never sell or equip',()=>{
 const {s,p,u,b,worker}=fixture()
 counter(worker,b)
 p.stock.gold=p.stock.food=2000
 for(let i=0;i<2;i++)assert.ok(!commit(s,p,worker,b,buy).error)
 const [t,extra]=stones(worker)
 assert.notEqual(t.id,extra.id)
 assert.equal(sale(t),0)
 assert.equal(sellPrice(worker,t),0)
 assert.deepEqual(traits(t),[])
 assert.deepEqual(salvageMats(t),{})
 const sell={mode:'sell',id:t.id}
 const block=()=>{
  assert.ok(orderTrade(s,p,u,sell).error)
  assert.ok(!u.tradeOrder)
  assert.ok(commit(s,p,worker,b,sell).error)
  assert.ok(commit(s,p,worker,b,{mode:'equip',id:t.id}).error)
  for(const method of Object.keys(methods)){
   assert.ok(commit(s,p,worker,b,{mode:'craft',method,id:t.id}).error)
  }
  for(const verb of ['sell','equip','temper','salvage','use']){
   assert.ok(transact(s,p,worker,verb,t.id))
  }
  assert.deepEqual(funds(p),{gold:0,food:0})
 }
 block()
 assert.equal(transact(s,p,worker,'store',t.id),'')
 assert.deepEqual(stones(worker),[extra])
 block()
 u.autoEquip=true
 assert.equal(transact(s,p,u,'take',t.id),'')
 autoFit(u)
 assert.deepEqual(stones(u),[t])
 assert.equal(u.worn.relic,undefined)
 assert.ok(!p.vault.includes(t))
 assert.ok(orderTrade(s,p,u,sell).error)
 assert.ok(!u.tradeOrder)
 assert.deepEqual(stones(fixture(saveData(s)).u).map(v=>v.id),[t.id])
})

const {grantStone,awaken,activeStone,immortal,stoneWait,packStats,advanceService,carriedStones}=mod.exports
test('Every type prevents age death and retains its cast and cooldown across saves and vault transfers',()=>{
 for(const key of ['immortal','immortalFrost','immortalRose']){
  const {s,p,u,b,worker}=fixture()
  counter(u,b)
  assert.deepEqual(purchaseCost(u,key,p),cost)
  const {item}=commit(s,p,u,b,{mode:'buy',id:key})
  assert.equal(item.key,key)
  assert.deepEqual(funds(p),{gold:0,food:0})
  assert.equal(grantStone(s,p,u,key),'bag')
  assert.equal(carriedStones(u).length,1)
  assert.ok(immortal(u))
  u.service=8
  advanceService(s,p,()=>assert.fail('The bearer cannot die of old age'))
  assert.equal(u.service,9)
  if(key==='immortalRose')assert.ok(awaken(s,u,item))
  u.hp=1
  assert.ok(awaken(s,worker,item))
  assert.ok(awaken(s,u,{...item}))
  assert.equal(awaken(s,u,item),undefined)
  assert.equal(stoneWait(s,u,item),60)
  assert.ok(awaken(s,u,u.bag.at(-1)))
  const stats=packStats(u,s.time,s)
  if(key==='immortal')assert.ok(Math.abs(stats.attack-.35)<1e-8)
  if(key==='immortalFrost')assert.ok(Math.abs(stats.guard-.35)<1e-8)
  if(key==='immortalRose')assert.equal(u.hp,1+Math.ceil(.35*u.max))
  const g=fixture(saveData(s))
  assert.equal(activeStone(g.u,g.s.time),key)
  assert.equal(activeStone(g.u,g.s.time+12),null)
  assert.equal(stoneWait(g.s,g.u,g.u.bag.find(t=>t.id===item.id)),60)
  assert.equal(transact(s,p,u,'store',item.id),'')
  assert.equal(activeStone(u,s.time),null)
  assert.equal(transact(s,p,worker,'take',item.id),'')
  assert.ok(awaken(s,worker,item))
  s.time+=60;worker.hp=1
  assert.equal(awaken(s,worker,item),undefined)
 }
})
test('Bloodfire and Rimeward affect strikes. Only aging immunity is permanent',()=>{
 const battle=saveData(start({...JSON.parse(initial).cfg,mode:'conquest',foes:1}))
 function hit(key,expired=false){
  const s=attach(JSON.parse(battle)),defense=key==='immortalFrost'
  const a=s.things.find(v=>v.team===Number(defense)&&items[v.def].role==='spear')
  const b=s.things.find(v=>v.team===Number(!defense)&&canPack(v)&&items[v.def].civ)
  const u=defense?b:a
  Object.assign(a,{x:67,z:44});Object.assign(b,{x:66,z:44,task:'idle',armor:0})
  const hp=b.hp
  if(key){
   grantStone(s,s.players[0],u,key)
   assert.ok(!awaken(s,u,u.bag.at(-1)))
  }
  if(expired){s.time=12;s.tick=120}
  order(s,[a],b)
  for(let n=0;n<5;n++)step(s)
  return hp-b.hp
 }
 for(const [key,factor] of [['immortal',1.35],['immortalFrost',.65]]){
  const ordinary=hit(key,true)
  assert.ok(ordinary>0)
  assert.ok(Math.abs(hit(key)-ordinary*factor)<1e-6)
 }
})
