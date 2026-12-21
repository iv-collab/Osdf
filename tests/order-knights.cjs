// Run with node --test tests/order-knights.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+`
  export {B,items,worker,warrior,nations,spawn,attack,destroy,unitTick,orderKnights}
  export {counter,matchup,protection} from './combat.js'
  export {shieldKit} from './shield-kit.js'
  export {supplyOrder} from './supply.js'
  export {unitFood} from './food.js'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {B,items,nations,worker,warrior,start,saveData,attach,spawn,order,choices,produce,unqueue,
 unitTick,attack,destroy,orderKnights,counter,matchup,protection,shieldKit,supplyOrder,unitFood}=mod.exports
const [temple,crested,brother]=orderKnights
const saved=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:3,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const fixture=()=>attach(JSON.parse(saved))

test('Order troops append after Ranged Bow II and require one of three kingdoms and an Era III Barracks',()=>{
 const s=fixture(),p=s.players[0],b=spawn(s,p,B[26],121,15)
 assert.equal(items[618].artKey,'rangedBow')
 assert.deepEqual(orderKnights.map(i=>i.id),[619,620,621])
 assert.deepEqual(orderKnights.map(i=>i.artKey),['templeKnight','crestedKnight','hoodedBrother'])
 for(const kingdom of nations){
  p.nation=kingdom
  const allowed=['France','England','Germany / Austria'].includes(kingdom)
  for(const i of orderKnights){
   assert.equal(choices(p,b).includes(i),allowed,kingdom)
   if(!allowed)assert.ok(produce(s,b,i))
  }
 }
 p.nation='Germany / Austria'
 for(const i of orderKnights){
  for(const other of [B[0],B[27],B[28],B[47],B[53]])assert.ok(!choices(p,{...b,def:other.id}).includes(i))
  p.era=2
  assert.ok(produce(s,b,i))
  p.era=4
  b.era=2
  assert.ok(produce(s,b,i))
  b.era=4
  assert.ok(choices(p,b).includes(i))
  assert.ok(produce(s,b,{...i}))
 }
 assert.equal(b.queue.length,0)
})

test('All orders reserve population, refund fees and train with food, equipment and inventory after saving',()=>{
 const s=fixture(),p=s.players[0],b=spawn(s,p,B[26],121,15)
 const before={...p.stock},queued=p.queued
 assert.deepEqual(orderKnights.map(i=>i.seconds),[10,9,7])
 assert.deepEqual(orderKnights.map(i=>i.pop),[2,2,1])
 assert.deepEqual(orderKnights.map(i=>i.fee),[
  {food:92,iron:45,gold:35},{food:88,iron:36,gold:40},{food:60,iron:16,gold:24}
 ])
 for(const i of orderKnights){
  assert.equal(produce(s,b,i),undefined)
  assert.equal(p.queued,queued+i.pop)
  for(const [k,n] of Object.entries(i.fee))assert.equal(p.stock[k],before[k]-n)
  unqueue(s,b)
  assert.deepEqual(p.stock,before)
  assert.equal(p.queued,queued)
 }
 supplyOrder(s,p,'exports')
 Object.assign(p.supply.stock,{sidearms:3,mail:3,helmets:3,largeShields:3})
 for(const i of orderKnights)assert.equal(produce(s,b,i),undefined)
 const copy=attach(JSON.parse(saveData(s))),trainer=copy.index.get(b.id),court=copy.players[0]
 for(let j=0;j<300&&trainer.queue.length;j++)unitTick(copy,trainer,court,B[26],.1)
 assert.equal(trainer.queue.length,0)
 for(const i of orderKnights){
  const u=copy.things.find(v=>v.def===i.id&&v.team===0)
  assert.equal(u.riding,false)
  assert.equal(u.atk,parseFloat(i.m.Attack)*1.1)
  assert.equal(u.armor,parseFloat(i.m['Armour (melee / ranged)'])+3)
  assert.equal(u.supplyKit.length,4)
  assert.deepEqual(shieldKit(u),{shield:true,heavy:true,weapon:'blade'})
  assert.equal(unitFood(u),.12)
  assert.deepEqual(u.bag,[])
 }
})

test('Temple armour, Crested anti-cavalry attacks and Hooded mobility have distinct combat roles',()=>{
 const s=fixture(),p=s.players[0],q=s.players[1]
 const [tank,striker,scout]=orderKnights.map((i,n)=>spawn(s,p,i,121+n,15))
 assert.deepEqual([tank.hp,protection(tank,false),protection(tank,true)],[275,10,12])
 assert.ok(scout.spd>striker.spd&&striker.spd>tank.spd)
 for(const u of [tank,striker,scout])assert.deepEqual(shieldKit(u),{shield:false,heavy:false,weapon:'blade'})
 const horse=spawn(s,q,warrior(2,4),122,17)
 assert.deepEqual(counter(striker),['Anti-cavalry',1.65])
 assert.equal(matchup(striker,horse),1.65)
 assert.equal(matchup(tank,horse),1)
 assert.equal(matchup(striker,tank),1)
 order(s,[striker],horse)
 attack(s,p,striker,.1)
 s.time=striker.releaseAt
 attack(s,p,striker,.1)
 const swing=s.fx.find(v=>v.source===striker.id&&v.melee)
 assert.ok(Math.abs(swing.hitPower-(27*1.65-horse.armor*.62))<1e-8)
})

test('Hooded Brother heals on soldier kills only, respecting full health and the starvation cap',()=>{
 const s=fixture(),p=s.players[0],q=s.players[1]
 const soldier=()=>spawn(s,q,warrior(3,1),121,17)
 const u=spawn(s,p,brother,121,15),v=soldier()
 u.hp=90
 v.hp=1
 order(s,[u],v)
 attack(s,p,u,.1)
 s.time=u.releaseAt
 attack(s,p,u,.1)
 assert.equal(v.kind,'corpse')
 assert.equal(u.hp,102)
 destroy(s,v,u)
 destroy(s,spawn(s,q,worker,122,16),u)
 destroy(s,spawn(s,q,B[1],126,23),u)
 assert.equal(u.hp,102)
 u.hp=u.max-1
 destroy(s,soldier(),u)
 assert.equal(u.hp,u.max)
 u.kills=4 // Promotion on the next kill must still honour the food limit.
 u.foodLimit=.5
 u.hp=u.max*.5-1
 destroy(s,soldier(),u)
 assert.equal(u.hp,u.max*.5)
})
