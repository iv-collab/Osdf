// Run with node --test tests/field-bags.cjs after npm ci.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:[
  'sim','world','stones','stock','treasure'
 ].map(name=>'export * from "./'+name+'.js"').join('\n')},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,order,squadOrder,dist,mint,sample,bagSize,transact,activeCarrier,
 activeStone,awaken,dropItem,transferItem,recoverLoot,isGroundDrop,pickupRange}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'citadel',realm:'city',front:0,nation:'France',
 rival:'Egypt',foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
function fixture(data=initial){
 const s=attach(JSON.parse(data)),p=s.players[0]
 const [u,v,w,x]=s.things.filter(t=>t.team===0&&t.kind==='u'&&t.def===49)
 const worker=s.things.find(t=>t.team===0&&t.kind==='u'&&t.def===29)
 return {s,p,u,v,w,x,worker}
}
function fill(s,u,space=0){
 while(u.bag.length<bagSize(u)-space)u.bag.push(mint(s,'tonic'))
}
function legend(s){
 return Object.assign(mint(s,'starfang'),sample('starfang',s),{
  plus:2,traits:[{key:'speed',value:6}],attempts:{reforge:1},origin:'Sunken shrine'
 })
}
function ids(s){
 const possessions=s.things.flatMap(u=>[...u.bag||[],...Object.values(u.worn||{}),...u.spoils||[]])
 return [...possessions,...s.players[0].vault,...s.drops.flatMap(d=>d.spoils)].map(t=>t.id).sort((a,b)=>a-b)
}
function run(s,n){for(let i=0;i<n;i++)step(s)}

test('Give and full-bag swap move the actual item and preserve every improvement',()=>{
 const {s,p,u,v,worker}=fixture()
 const sword=legend(s)
 u.bag.push(sword)
 fill(s,u);fill(s,v)
 const expected=ids(s),copy=structuredClone(sword),other=v.bag.at(-1)
 const before=saveData(s)
 assert.match(transferItem(s,p,u,sword.id,v),/full/i)
 assert.ok(transferItem(s,p,u,sword.id,v,10000000))
 assert.equal(saveData(s),before)
 assert.equal(transferItem(s,p,u,sword.id,v,other.id),'')
 assert.equal(v.bag.at(-1),sword)
 assert.ok(u.bag.includes(other))
 assert.deepEqual(sword,copy)
 assert.equal(transferItem(s,p,v,sword.id,worker),'')
 assert.equal(worker.bag.at(-1),sword)
 assert.deepEqual(ids(s),expected)
 const loaded=fixture(saveData(s))
 assert.deepEqual(loaded.worker.bag.at(-1),copy)
 assert.deepEqual(ids(loaded.s),expected)
})

test('Dead, hidden, embarked, posted, hostile or stale units cannot change ownership',()=>{
 const {s,p,u,v}=fixture()
 const id=u.bag[0].id,back=v.bag[0].id
 const rejected=(from,to,player=p)=>{
  const before=saveData(s)
  assert.ok(transferItem(s,player,from,id,to))
  assert.ok(transferItem(s,player,from,id,to,back))
  assert.equal(saveData(s),before)
 }
 rejected(u,u)
 rejected({...u},v)
 rejected(u,{...v})
 rejected(u,v,{...p})
 for(const [key,value] of Object.entries({hp:0,team:1,dead:true,embarked:22,hidden:true,
  fall:.4,post:11,up:2,wallAt:11,lift:.3,kind:'corpse'})){
  for(const who of [u,v]){
   const old=who[key]
   who[key]=value
   assert.equal(activeCarrier(s,p,who),false,key)
   assert.ok(dropItem(s,p,who,who.bag[0].id))
   rejected(u,v)
   who[key]=old
  }
 }
 p.dead=true
 rejected(u,v)
 p.dead=false
 s.result={won:true}
 rejected(u,v)
 assert.ok(dropItem(s,p,u,id))
 assert.equal(s.drops.length,0)
})

test('Only owned bag items can move. Both sides of a swap respect pending sales',()=>{
 const {s,p,u,v}=fixture()
 const t=mint(s,'boots'),id=u.bag[0].id,other=v.bag[0].id
 u.worn.feet=t
 for(const bad of [other,t.id,p.vault[0].id,String(id),undefined,null,-1]){
  assert.ok(dropItem(s,p,u,bad))
  assert.ok(transferItem(s,p,u,bad,v))
 }
 for(const owner of [u,v]){
  const item=owner.bag[0]
  owner.tradeOrder={id:item.id,sellId:item.id,mode:'sell',where:'bag'}
  const before=saveData(s)
  assert.ok(dropItem(s,p,owner,item.id))
  assert.ok(transferItem(s,p,u,id,v,other))
  assert.equal(saveData(s),before)
  delete owner.tradeOrder
 }
 v.autoEquip=true
 assert.equal(transferItem(s,p,u,id,v),'')
 assert.equal(v.worn.offhand.key,'shield')
 assert.equal(v.bag.length,1)
})

test('Stone effects stop when given, swapped or dropped. Hand-offs cannot reset a cooldown',()=>{
 const {s,p,u,v}=fixture()
 const a=mint(s,'immortal',3),b=mint(s,'immortalFrost',3)
 u.bag.push(a);v.bag.push(b)
 assert.ok(!awaken(s,u,a))
 assert.ok(!awaken(s,v,b))
 assert.equal(transferItem(s,p,u,a.id,v,b.id),'')
 assert.equal(u.stoneCast,undefined)
 assert.equal(v.stoneCast,undefined)
 assert.equal(transferItem(s,p,u,b.id,v),'')
 assert.equal(transferItem(s,p,v,a.id,u),'')
 assert.equal(activeStone(u,s.time),null)
 assert.ok(awaken(s,u,a))
 s.time=61
 assert.ok(!awaken(s,u,a))
 assert.equal(transact(s,p,u,'drop',a.id),'')
 assert.equal(u.stoneCast,undefined)
 assert.ok(recoverLoot(s,p,v,s.drops[0]))
 assert.ok(v.bag.includes(a))
 assert.equal(a.readyAt,121)
 assert.ok(awaken(s,v,a))
 assert.equal(v.stoneReady,60)
})

test('A drop coalesces at the feet, survives reload and is not a corpse, XP or money source',()=>{
 const {s,p,u}=fixture()
 const gold=structuredClone(p.stock),forge=structuredClone(p.forge),xp=u.packXP,lost=p.lost
 const startId=s.id,seed=s.seed,nextTreasure=s.nextTreasure,held=ids(s),t=u.bag[0]
 for(let i=0;i<20;i++){
  assert.equal(dropItem(s,p,u,t.id),'')
  const stack=s.drops[0]
  assert.ok(isGroundDrop(stack))
  assert.equal(dist(stack,u),0)
  assert.equal(stack.spoils[0],t)
  assert.ok(!s.things.includes(stack))
  assert.equal(s.index.get(stack.id),stack)
  assert.ok(dropItem(s,p,u,t.id))
  assert.ok(recoverLoot(s,p,u,stack))
  assert.equal(recoverLoot(s,p,u,stack),'')
  assert.ok(stack.gone)
  assert.equal(s.index.has(stack.id),false)
  assert.equal(s.drops.length,0)
 }
 assert.equal(s.id,startId)
 assert.equal(s.nextTreasure,nextTreasure)
 assert.equal(s.seed,seed)
 assert.equal(p.lost,lost)
 assert.equal(u.packXP,xp)
 assert.deepEqual(p.stock,gold)
 assert.deepEqual(p.forge,forge)
 assert.deepEqual(ids(s),held)
 const sword=legend(s)
 u.bag.push(sword)
 const before=ids(s)
 assert.equal(dropItem(s,p,u,t.id),'')
 assert.equal(dropItem(s,p,u,sword.id),'')
 assert.equal(s.drops.length,1)
 const loaded=fixture(saveData(s)),drop=loaded.s.drops[0]
 assert.deepEqual(drop.spoils,[t,sword])
 assert.equal(loaded.s.index.get(drop.id),drop)
 assert.deepEqual(ids(loaded.s),before)
 assert.equal(recoverLoot(loaded.s,loaded.p,loaded.u,s.drops[0]),'')
 assert.equal(recoverLoot(loaded.s,loaded.p,u,drop),'')
 assert.ok(recoverLoot(loaded.s,loaded.p,loaded.u,drop))
 assert.deepEqual(ids(loaded.s),before)
})

test('Distance, ownership and capacity are checked again at pickup. Partial piles remain selectable',()=>{
 const {s,p,u,v,x}=fixture()
 const a=u.bag[0],b=mint(s,'crystal')
 u.bag.push(b)
 fill(s,v,1)
 const before=ids(s)
 assert.equal(dropItem(s,p,u,a.id),'')
 assert.equal(dropItem(s,p,u,b.id),'')
 const drop=s.drops[0]
 assert.ok(dist(x,drop)>pickupRange)
 assert.equal(recoverLoot(s,p,x,drop),'')
 v.team=1
 assert.equal(recoverLoot(s,p,v,drop),'')
 assert.equal(recoverLoot(s,s.players[1],v,drop),'')
 v.team=0
 assert.ok(recoverLoot(s,p,v,drop))
 assert.equal(v.bag.at(-1),a)
 assert.deepEqual(drop.spoils,[b])
 assert.match(recoverLoot(s,p,v,drop),/full/i)
 assert.equal(s.index.get(drop.id),drop)
 assert.ok(recoverLoot(s,p,u,drop))
 assert.deepEqual(ids(s),before)
})

test('A worker walking to a dropped item resumes after saving, without burial rewards',()=>{
 const {s,p,u,worker}=fixture()
 worker.x=u.x;worker.z=u.z+2.1
 const t=legend(s)
 u.bag.push(t)
 assert.equal(dropItem(s,p,u,t.id),'')
 order(s,[worker],s.drops[0])
 assert.equal(worker.task,'loot')
 step(s)
 assert.ok(s.drops.length)
 const loaded=fixture(saveData(s)),faith=loaded.p.stock.faith
 run(loaded.s,7)
 assert.ok(loaded.worker.bag.some(item=>item.id===t.id))
 assert.equal(loaded.s.drops.length,0)
 assert.equal(loaded.worker.task,'idle')
 assert.equal(loaded.p.stock.faith,faith)
})

test('A group Loot sweep splits one stack between carriers, leaving no stale targets',()=>{
 const {s,p,u,v,w}=fixture()
 const a=u.bag[0],b=legend(s)
 u.bag.push(b)
 fill(s,v,1);fill(s,w,1)
 const before=ids(s)
 assert.equal(dropItem(s,p,u,a.id),'')
 assert.equal(dropItem(s,p,u,b.id),'')
 const plan=squadOrder(s,[v,w],'loot',u)
 assert.equal(plan.count,2)
 assert.match(plan.note,/site/)
 step(s)
 const loaded=fixture(saveData(s))
 run(loaded.s,16)
 assert.equal(loaded.s.drops.length,0)
 assert.equal(loaded.s.parties.length,0)
 assert.equal(loaded.v.task,'idle')
 assert.equal(loaded.w.task,'idle')
 assert.deepEqual(ids(loaded.s),before)
 const lifted=carrier=>carrier.bag.filter(t=>t.id===a.id||t.id===b.id)
 assert.equal(lifted(loaded.v).length,1)
 assert.equal(lifted(loaded.w).length,1)
})

test('Vault drops go straight to the displayed carrier, even with no free bag slots',()=>{
 const {s,p,u,v}=fixture()
 const sword=legend(s),stone=Object.assign(mint(s,'immortalRose',3),{readyAt:75})
 p.vault.push(sword,stone)
 fill(s,u)
 fill(s,v,1)
 const expected=ids(s),held=structuredClone(u.bag),copy=structuredClone(sword)
 assert.equal(transact(s,p,u,'dropVault',sword.id),'')
 assert.equal(transact(s,p,u,'dropVault',stone.id),'')
 assert.ok(transact(s,p,u,'dropVault',stone.id))
 assert.deepEqual(u.bag,held)
 assert.equal(s.drops.length,1)
 const pile=s.drops[0]
 assert.equal(dist(pile,u),0)
 assert.equal(pile.spoils[0],sword)
 assert.equal(pile.spoils[1],stone)
 assert.match(recoverLoot(s,p,u,pile),/full/i)
 assert.equal(recoverLoot(s,p,v,pile,true),'')
 assert.deepEqual(ids(s),expected)
 const loaded=fixture(saveData(s)),drop=loaded.s.drops[0]
 assert.deepEqual(drop.spoils,[copy,stone])
 assert.equal(loaded.s.index.get(drop.id),drop)
 assert.match(recoverLoot(loaded.s,loaded.p,loaded.v,drop),/1 left/)
 assert.deepEqual(loaded.v.bag.at(-1),copy)
 assert.deepEqual(drop.spoils,[stone])
 assert.deepEqual(ids(loaded.s),expected)
})

test('Vault drop revalidates the shared item, place, owner and pending sales on confirmation',()=>{
 const {s,p,u,v}=fixture(),id=p.vault[0].id
 const reject=(carrier=u,item=id,player=p)=>{
  const before=saveData(s)
  assert.ok(transact(s,player,carrier,'dropVault',item))
  assert.equal(saveData(s),before)
 }
 reject({...u})
 reject(u,id,{...p})
 for(const bad of [String(id),null,-1,u.bag[0].id,v.bag[0].id])reject(u,bad)
 for(const [key,value] of Object.entries({hp:0,team:1,embarked:1,post:2,up:3,x:NaN,z:Infinity})){
  const prev=u[key]
  u[key]=value
  reject()
  u[key]=prev
 }
 for(const seller of [u,v]){
  seller.tradeOrder={id,sellId:id,mode:'sell',where:'vault'}
  reject()
  delete seller.tradeOrder
 }
 assert.equal(s.drops.length,0)
 assert.equal(transact(s,p,u,'dropVault',id),'')
 reject()
 assert.equal(s.drops.length,1)
})

test('Vault gear is ignored by auto-loot, joins personal drops and can be retrieved by another worker',()=>{
 const {s,p,u,v,worker}=fixture(),sword=legend(s),t=u.bag[0]
 p.vault.push(sword)
 u.autoCollect=v.autoCollect=true
 const before=ids(s)
 assert.equal(dropItem(s,p,u,t.id),'')
 assert.equal(transact(s,p,u,'dropVault',sword.id),'')
 run(s,20)
 assert.equal(s.drops.length,1)
 assert.deepEqual(s.drops[0].spoils,[t,sword])
 worker.x=u.x;worker.z=u.z+2.1
 order(s,[worker],s.drops[0])
 assert.equal(worker.task,'loot')
 step(s)
 const loaded=fixture(saveData(s))
 run(loaded.s,15)
 assert.equal(loaded.s.drops.length,0)
 assert.equal(loaded.worker.task,'idle')
 assert.deepEqual(loaded.worker.bag.slice(-2),[t,sword])
 assert.deepEqual(ids(loaded.s),before)
})
