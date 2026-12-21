// Run from the game directory with node --test tests/repair-orders.cjs.
// Use the actual build, fire, dispatch and save paths without publishing a build.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:['world','sim','repair-orders']
  .map(name=>'export * from "./'+name+'.js"').join('\n')},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {
 start,step,saveData,attach,items,worker,B,armsShop,fee,dist,order,modern,build,cancelOrders,
 repairPlan,repairOrder,repairWorkers,repairWorker
}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'citadel',realm:'city',front:0,nation:'France',
 rival:'Egypt',foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const reload=s=>attach(JSON.parse(saveData(s)))
const fixture=()=>attach(JSON.parse(initial))
const house=s=>s.things.find(v=>v.team===0&&v.def===B[1].id&&v.hp>0)
const builder=s=>s.things.find(v=>v.team===0&&items[v.def].title==='Builder')
const assigned=(s,b)=>s.things.filter(v=>v.hp>0&&v.team===0&&v.target===b.id)
function wait(s,check,n=400){
 for(let j=0;j<n&&!check();j++)step(s)
 assert.ok(check(),'Expected work within '+n/10+' seconds')
}
function raze(s,b){
 // Stone gates cannot burn. Put the final siege impact in flight, as in a save.
 if(b.def===B[45].id){
  const source=s.things.find(v=>v.team===1&&v.kind==='b'&&v.atk>0)
  b.hp=15
  s.fx.push({source:source.id,end:b.id,team:source.team,victimTeam:b.team,x:source.x,z:source.z,
   ranged:true,heavy:true,battery:'firepot',siegePayload:true,t:s.time,duration:.1,hitPower:48,pending:true})
 }else Object.assign(b,{hp:.001,burn:.8,burnUntil:s.time+5,nextSpark:s.time+10})
 step(s)
 assert.equal(b.kind,'ruin')
 assert.ok(b.dead)
 return b
}

test('Chosen villagers repair the selected building, charge wood as they work, then resume harvesting',()=>{
 const s=fixture(),p=s.players[0],b=house(s),wood=p.stock.wood
 b.hp-=180
 const pick=repairWorkers(s,b),hand=pick.find(u=>u.def===worker.id&&u.task==='gather')
 const resource=hand.target,second=builder(s),plan=repairPlan(s,b)
 assert.ok(!pick[0].task||pick[0].task==='idle')
 assert.equal(plan.kind,'repair')
 assert.deepEqual(plan.cost,{wood:5})
 assert.equal(plan.issue,'')
 const result=repairOrder(s,b,[hand,hand,second,s.index.get(s.heroId)])
 assert.equal(result.count,2)
 assert.equal(result.target,b)
 assert.equal(p.stock.wood,wood)
 assert.deepEqual(new Set(assigned(s,b)),new Set([hand,second]))
 assert.equal(hand.resume,resource)
 repairOrder(s,b,[hand])
 assert.equal(hand.resume,resource)
 wait(s,()=>b.hp===b.max&&!assigned(s,b).length)
 assert.equal(hand.task,'gather')
 assert.equal(hand.target,resource)
 assert.equal(repairOrder(s,b,[hand]).count,0)
})

test('Fire dispatch still works without wood. Repairs begin only as timber becomes available',()=>{
 const s=fixture(),p=s.players[0],b=house(s),u=builder(s)
 b.hp-=360
 p.stock.wood=0
 assert.ok(repairPlan(s,b).issue)
 assert.equal(repairOrder(s,b,[u]).count,0)
 Object.assign(b,{burn:.18,burnUntil:10,nextSpark:8})
 assert.equal(repairPlan(s,b).kind,'douse')
 assert.equal(repairOrder(s,b,[u]).count,1)
 wait(s,()=>b.burn===0)
 assert.ok(b.hp<b.max&&b.damp>s.time)
 const hp=b.hp
 p.stock.wood=20
 assert.equal(repairOrder(s,b,[u]).count,1)
 wait(s,()=>b.hp===b.max)
 assert.ok(p.stock.wood<20&&p.stock.wood>=0&&b.hp>hp)
})

test('The Arms Exchange receives a real repair instead of a shopping visit',()=>{
 const s=fixture(),shop=s.things.find(b=>b.team===0&&b.def===armsShop.id),u=builder(s)
 shop.hp-=60
 assert.equal(repairOrder(s,shop,[u]).count,1)
 assert.equal(u.task,'build')
 wait(s,()=>shop.hp===shop.max)
 assert.ok(!u.tradeOrder)
})

test('Foreign, stale or unavailable builders and targets cannot trigger automatic worker selection',()=>{
 const s=fixture(),u=builder(s),b=raze(s,house(s)),p=s.players[0]
 const foreign=s.things.find(v=>v.team===1&&v.def===worker.id)
 const other=s.things.find(v=>v.team===1&&v.kind==='b')
 other.hp-=30
 for(const state of [{dead:true},{hp:0},{hidden:true},{embarked:9},{lift:1.5},{post:8},{fall:.3},{wallAt:11},{up:4}]){
  const before=structuredClone(u)
  Object.assign(u,state)
  assert.ok(!repairWorker(s,u))
  assert.ok(!repairWorkers(s,b).includes(u))
  assert.equal(repairOrder(s,b,[u]).count,0)
  for(const key of Object.keys(state))delete u[key]
  Object.assign(u,before)
 }
 const before=saveData(s)
 for(const target of [other,{...b},undefined,foreign,u])assert.equal(repairOrder(s,target,[u]).count,0)
 assert.equal(repairOrder(s,b,[{...u},foreign,s.index.get(s.heroId)]).count,0)
 assert.equal(repairOrder(s,b,[]).count,0)
 assert.equal(saveData(s),before)
 p.stock.wood=0
 assert.ok(repairPlan(s,b).issue)
 assert.equal(repairOrder(s,b,[u]).count,0)
 assert.equal(s.index.get(b.id),b)
})

test('A destroyed house becomes one paid foundation in its original plot and survives reloading',()=>{
 const s=fixture(),p=s.players[0],old=raze(s,house(s)),u=builder(s)
 const cost=fee(p,items[old.def]),wood=p.stock.wood
 const plan=repairPlan(s,old)
 assert.equal(plan.kind,'rebuild')
 assert.deepEqual(plan.cost,cost)
 assert.equal(plan.issue,'')
 const {count,target:b}=repairOrder(s,old,[u])
 assert.equal(count,1)
 assert.ok(b.site>0&&b.id!==old.id)
 assert.equal(u.target,b.id)
 assert.equal(p.stock.wood,wood-cost.wood)
 assert.ok(old.gone&&!s.index.has(old.id))
 for(const k of ['x','z','angle','def'])assert.equal(b[k],old[k])
 assert.equal(repairOrder(s,old,[u]).count,0)
 assert.equal(p.stock.wood,wood-cost.wood)
 const saved=reload(s),site=saved.index.get(b.id)
 assert.ok(!saved.index.has(old.id))
 assert.equal(repairOrder(saved,b,[u]).count,0)
 assert.equal(repairPlan(saved,site).kind,'finish')
 assert.equal(saved.index.get(u.id).target,site.id)
 wait(saved,()=>!site.site)
 assert.equal(site.hp,site.max)
 assert.equal(saved.things.filter(v=>v.kind==='b'&&dist(v,old)<.1).length,1)
})

test('A rebuilt citadel gate preserves span, angle, neighbours and its front-gate link',()=>{
 const s=fixture(),p=s.players[0],old=raze(s,s.index.get(p.frontGate))
 const stone=p.stock.stone,cost=fee(p,items[old.def])
 const hand=builder(s),plan=repairPlan(s,old)
 assert.equal(plan.issue,'')
 const {count,target:b}=repairOrder(s,old,[hand])
 assert.equal(count,1)
 for(const k of ['x','z','span','angle','def','original'])assert.equal(b[k],old[k])
 assert.equal(p.frontGate,b.id)
 assert.equal(p.stock.stone,stone-cost.stone)
 assert.equal(repairOrder(s,old,[hand]).count,0)
 wait(s,()=>!b.site)
 assert.equal(b.hp,b.max)
})

test('Building over rubble blocks another rebuild. Paid sites can be reassigned without buying twice',()=>{
 const s=fixture(),p=s.players[0],old=raze(s,house(s)),u=builder(s)
 const site=build(s,p,B[1],old.x,old.z,old.angle,[u])
 assert.ok(site.site)
 order(s,[u],null)
 const stock=structuredClone(p.stock)
 assert.ok(repairPlan(s,old).issue)
 assert.equal(repairOrder(s,old,[u]).count,0)
 const plan=repairPlan(s,site)
 assert.equal(plan.kind,'finish')
 assert.deepEqual(plan.cost,{})
 const chosen=repairWorkers(s,site).find(v=>v!==u)
 assert.equal(repairOrder(s,site,[chosen]).count,1)
 assert.deepEqual(p.stock,stock)
 assert.deepEqual(assigned(s,site),[chosen])
 wait(s,()=>!site.site)
})

test('An upgrade already paid for accepts chosen assistants without a second fee',()=>{
 const s=fixture(),p=s.players[0],b=house(s)
 p.era=2
 assert.equal(modern(s,b),undefined)
 const stock=structuredClone(p.stock)
 const u=repairWorkers(s,b).find(v=>v.target!==b.id)
 assert.equal(repairPlan(s,b).kind,'upgrade')
 assert.equal(repairOrder(s,b,[u]).count,1)
 assert.equal(u.task,'upgradeSite')
 assert.deepEqual(p.stock,stock)
 wait(s,()=>b.era===2)
})

test('Explicitly staffed construction waits after the chosen crew stops and resumes on command',()=>{
 const s=fixture(),old=raze(s,house(s)),u=builder(s)
 const b=repairOrder(s,old,[u]).target
 assert.ok(b.site&&b.chosenCrew)
 assert.equal(cancelOrders(s,[u]).count,1)
 const progress=b.site
 const saved=reload(s),site=saved.index.get(b.id)
 for(let j=0;j<40;j++)step(saved)
 assert.equal(assigned(saved,site).length,0)
 assert.equal(site.site,progress)
 const stopped=saved.index.get(u.id)
 assert.ok(stopped.stoodDown)
 const crew=[stopped,repairWorkers(saved,site).find(v=>v!==stopped)]
 assert.equal(repairOrder(saved,site,crew).count,2)
 assert.ok(!stopped.stoodDown)
 wait(saved,()=>!site.site)
})

test('Extinguished ruins remain selectable long enough to choose a crew',()=>{
 const s=fixture(),old=raze(s,house(s))
 for(let i=0;i<420;i++)step(s)
 assert.equal(s.index.get(old.id),old)
 assert.equal(repairOrder(s,old,[builder(s)]).count,1)
})

test('Destruction of the last manor ends repair authority instead of restoring a defeated realm',()=>{
 const s=fixture(),u=builder(s),p=s.players[0]
 const manor=s.things.find(v=>v.team===0&&v.def===B[0].id)
 raze(s,manor)
 assert.ok(p.dead&&s.result)
 assert.ok(repairPlan(s,manor).issue)
 const before=saveData(s)
 assert.equal(repairOrder(s,manor,[u]).count,0)
 assert.equal(saveData(s),before)
})

test('Completed era monuments and the final wonder cannot award their benefits twice',()=>{
 for(const era of [1,8]){
  const s=fixture(),p=s.players[0],home=s.map.bases[0],u=builder(s)
  const monument=items.find(i=>i.s==='monuments'&&i.e===era)
  p.era=era
  for(const key in p.stock)p.stock[key]=10000
  let b
  for(let r=9;!b&&r<38;r+=2)for(let k=0;k<40;k++){
   const x=home.x+r*Math.cos(k*Math.PI/20),z=home.z+r*Math.sin(k*Math.PI/20)
   if(mod.exports.placeReason(s,p,monument,x,z))continue
   b=build(s,p,monument,x,z,0,[u])
   break
  }
  assert.ok(b?.site)
  // Start one tick from completion to use genuine advancement and rewards.
  b.site=.9999
  u.x=b.x+b.r+.45;u.z=b.z
  wait(s,()=>!b.site,60)
  assert.equal(p.era,Math.min(8,era+1))
  assert.deepEqual(p.landmarks,[monument.id])
  b.hp-=30
  assert.equal(repairOrder(s,b,[u]).count,1)
  wait(s,()=>b.hp===b.max)
  assert.deepEqual(p.landmarks,[monument.id])
  raze(s,b)
  assert.ok(repairPlan(s,b).issue)
  const before=saveData(s)
  assert.equal(repairOrder(s,b,[u]).count,0)
  assert.equal(saveData(s),before)
 }
})
