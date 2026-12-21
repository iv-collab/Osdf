// Run with node --test tests/ranged-bow.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+`
  export {B,items,warrior,nations,spawn,attack,resolveShots,rangedBow,rangedFamily,rangedSkill,reachOf,foot}
  export {postUnit,unpost} from './walls.js'
  export {autoFit,mint} from './treasure.js'
  export {supplyOrder} from './supply.js'
  export {foodClass,unitFood} from './food.js'
  export {rangedPanel} from './ranged-panel.js'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {B,items,nations,warrior,start,saveData,attach,spawn,order,choices,produce,unqueue,
 trainRanged,step,attack,resolveShots,rangedBow:bow,rangedFamily,rangedSkill,reachOf,foot,
 foodClass,unitFood,supplyOrder,postUnit,unpost,formWall,autoFit,mint,rangedPanel,useRanged}=mod.exports
const saved=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:2,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const fixture=()=>attach(JSON.parse(saved))

test('France and England get an Era II foot option without displacing horse archers',()=>{
 const s=fixture(),p=s.players[0],range=spawn(s,p,B[27],120,16)
 assert.equal(bow.id,618)
 assert.equal(items[617].ukraineKey,'cathedral')
 assert.equal(warrior(2,2).id,44)
 assert.equal(rangedFamily(bow),'bow')
 for(const realm of nations){
  p.nation=realm
  const allowed=['France','England'].includes(realm)
  assert.equal(choices(p,range).includes(bow),allowed,realm)
  assert.equal(rangedPanel(s,p,[],2,bow).includes('rangeVariant-618'),allowed,realm)
  if(!allowed){
   assert.equal(trainRanged(s,p,2,range,bow).count,0)
   assert.ok(produce(s,range,bow))
  }
 }
 p.nation='England'
 assert.match(rangedPanel(s,p,[],2),/<h2>Horse archer<\/h2>/)
 assert.match(rangedPanel(s,p,[],2,bow),/<h2>Ranged Bow II<\/h2>/)
 assert.doesNotMatch(rangedPanel(s,p,[],3,bow),/rangeVariant-/)
 assert.ok(choices(p,range).includes(warrior(2,2)))
 for(const def of [B[0],B[26],B[28],B[47],B[53]])assert.ok(!choices(p,{...range,def:def.id}).includes(bow))
 p.era=1
 assert.ok(produce(s,range,bow))
 p.era=2
 range.era=1
 assert.ok(!choices(p,range).includes(bow))
 assert.ok(produce(s,range,bow))
 assert.equal(trainRanged(s,p,1,range,bow).count,0)
 assert.equal(trainRanged(s,p,2,range,{...bow}).count,0)
 assert.equal(range.queue.length,0)
})

test('Range charges, refunds, reserves one place and trains an equipped foot soldier after saves',()=>{
 const s=fixture(),p=s.players[0]
 p.era=4
 const b=spawn(s,p,B[27],121,17),price={food:60,wood:35,iron:12}
 const before={...p.stock},queued=p.queued
 assert.deepEqual(bow.fee,price)
 assert.equal(trainRanged(s,p,2,b,bow).count,1)
 assert.equal(b.queue[0].def,bow.id)
 assert.equal(p.queued,queued+1)
 for(const [k,n] of Object.entries(price))assert.equal(p.stock[k],before[k]-n)
 unqueue(s,b)
 assert.deepEqual(p.stock,before)
 assert.equal(p.queued,queued)
 p.stock.iron=0
 assert.ok(produce(s,b,bow))
 p.stock.iron=before.iron
 supplyOrder(s,p,'exports')
 Object.assign(p.supply.stock,{warbows:1,mail:1,helmets:1,largeShields:1})
 assert.equal(produce(s,b,bow),undefined)
 const copy=attach(JSON.parse(saveData(s)))
 for(let i=0;i<100&&copy.index.get(b.id).queue.length;i++)step(copy)
 const u=copy.things.find(v=>v.def===bow.id&&v.team===0)
 assert.ok(foot(u))
 assert.equal(u.era,2)
 assert.equal(u.atk,12*1.1)
 assert.equal(u.armor,3)
 assert.equal(u.supplyKit.length,3)
 assert.equal(copy.players[0].supply.stock.largeShields,1)
 assert.equal(foodClass(u),'Infantry')
 assert.equal(unitFood(u),.12)
 const item=mint(copy,'bow')
 u.bag.push(item)
 assert.equal(autoFit(u),1)
 assert.equal(u.worn.weapon.id,item.id)
 assert.equal(rangedSkill(bow,u).name,'Fire Arrows')
})

test('The bow uses rear shield ranks, ramparts, English reach and flaming projectile impact',()=>{
 const s=fixture(),p=s.players[0]
 const u=spawn(s,p,bow,121,15)
 const guards=[119,120,122,123].map(x=>spawn(s,p,warrior(1,4),x,15))
 assert.equal(formWall(s,[...guards,u],{face:1,style:'legion',tier:0},{x:120,z:15}).count,5)
 assert.equal(u.goal.pose,'support')
 assert.equal(u.wallFront,false)
 const archer=spawn(s,p,bow,115,16),wall=spawn(s,p,B[44],115,14)
 const calm={wind:0,rain:0,kind:'Sun'}
 const range=reachOf(archer,p,calm,0)
 assert.ok(postUnit(s,archer,wall,true))
 assert.equal(reachOf(archer,p,calm,0),range+3)
 assert.equal(useRanged(s,[archer],2).count,1)
 assert.equal(useRanged(s,[archer],2).count,0)
 unpost(archer)
 p.nation='England'
 assert.equal(reachOf(archer,p,calm,0),range)
 assert.equal(range,reachOf(spawn(s,p,items[74],118,20),p,calm,0)+5)
 assert.equal(archer.atk,10*1.20)
 assert.match(rangedPanel(s,p,[],2,bow),/26\.7 m/)
 assert.match(rangedPanel(s,p,[],2,bow),/\+20% damage/)
 const target=spawn(s,s.players[1],warrior(1,1),archer.x,archer.z+8),hp=target.hp
 order(s,[archer],target)
 attack(s,p,archer,.1)
 s.time=archer.releaseAt
 s.tick=Math.round(10*s.time)
 attack(s,p,archer,.1)
 const shot=s.fx.find(v=>v.source===archer.id&&v.pending)
 assert.equal(shot.family,'bow')
 assert.equal(shot.fire,4)
 assert.equal(target.hp,hp)
 s.time=shot.t+shot.duration
 resolveShots(s)
 assert.ok(target.hp<hp)
 assert.ok(target.aimBurnUntil>s.time)
})

test('A live Ranged Bow II shot at the edge of its extra reach applies +20% before armour',()=>{
 for(const realm of ['England','France']){
  const s=fixture(),p=s.players[0]
  p.nation=realm
  Object.assign(s.w,{kind:'Sun',wind:0,rain:0})
  const u=spawn(s,p,bow,121,15),target=spawn(s,s.players[1],warrior(1,2),121,15)
  const hp=target.hp,reach=reachOf(u,p,s.w,0)
  assert.equal(reach.toFixed(1),'26.7')
  target.z+=reach+u.r+target.r+.001
  u.task='hold'
  u.enemy=target.id
  attack(s,p,u,.1)
  assert.ok(!u.windTarget)
  target.z-=.002
  order(s,[u],target)
  attack(s,p,u,.1)
  assert.equal(u.windTarget,target.id)
  s.time=u.releaseAt
  s.tick=Math.round(10*s.time)
  attack(s,p,u,.1)
  const shot=s.fx.find(v=>v.source===u.id&&v.pending)
  const damage=10*1.20-.62 // Neutral counter matchup and one point of ranged armour.
  assert.equal(shot.family,'bow')
  assert.ok(Math.abs(shot.hitPower-damage)<1e-8)
  assert.equal(target.hp,hp)
  s.time=shot.t+shot.duration
  resolveShots(s)
  assert.ok(Math.abs(target.hp-(hp-damage))<1e-8)
 }
})
