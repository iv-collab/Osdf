const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {economy,recount,spawn,warrior,worker,items,B,by,destroy,fitShip}\nexport * from "./food.js"\nexport {embark} from "./longships.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,items,groupFood,unitFood,foodClass,economy,recount,spawn,B,by,worker,warrior,fitShip,embark,order,protectedLeader,limitHealth}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:0,era:1,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0}))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' differs from '+b)
function fixture(short=false){
 const s=attach(JSON.parse(initial)),p=s.players[0],units=s.things.filter(u=>u.kind==='u'&&!u.team)
 const u=units.find(v=>v.def===warrior(1,2).id),hero=units.find(v=>v.hero),king=units.find(v=>v.royal)
 if(short){
  p.stock.food=0
  s.things=s.things.filter(b=>b.team!==0||b.def!==B[7].id)
  for(const v of units)order(s,[v],null)
  recount(s)
  economy(s,p,false)
 }
 return {s,p,u,hero,king,units}
}

test('Field demand replaces resident upkeep, scales with skill, kills, mounting and ration policy, and never charges neutral armies',()=>{
 const {s,p,u,units,king,hero}=fixture()
 near(unitFood(units.find(v=>v.def===worker.id),p),.09)
 near(unitFood(u,p),.12)
 near(unitFood(king,p),.19)
 near(unitFood(hero,p),.19)
 near(p.food.unitDemand,units.reduce((a,v)=>a+unitFood(v,p),0))
 near(p.food.demand,p.food.unitDemand+p.food.bedDemand)
 near(p.food.net,p.food.gross-p.food.demand)
 assert.ok(p.food.net>0)
 const food=p.stock.food
 economy(s,p)
 near(p.stock.food-food,p.food.net)
 Object.assign(u,{kills:5,packXP:30,riding:true,hired:true})
 near(unitFood(u,p),.19*1.15)
 p.court.ration=0
 near(unitFood(u,p),.19*1.15*.6)
 p.court.ration=2
 near(unitFood(u,p),.19*1.15*1.5)
 const ship=spawn(s,p,by('ships','Longship'),120,12)
 near(unitFood(ship,p),.18*1.5)
 const ram=spawn(s,p,items.find(i=>i.siege),120,16)
 assert.equal(foodClass(ram),'Siege crew')
 near(unitFood(ram,p),.16*1.5)
 near(unitFood({...u,kind:'corpse'},p),0)
})
test('Stock pays once per game second, with no damage at exact balance. Medics cannot heal through a deficit. Recovery restores healing',()=>{
 const {s,p,u,units}=fixture(true)
 const medic=units.find(v=>items[v.def].title==='Medic')
 Object.assign(medic,{x:u.x+1,z:u.z})
 assert.ok(p.food.net<0)
 p.stock.food=-p.food.net
 for(let j=0;j<10;j++)step(s)
 near(p.stock.food,0)
 assert.equal(p.food.starving,false)
 for(let j=0;j<29;j++)step(s)
 near(u.hp,u.max*.99)
 assert.equal(p.food.seconds,2)
 assert.equal(p.stock.food,0)
 assert.equal(s.logs.filter(l=>l.msg.startsWith('Food exhausted')).length,1)
 const restored=attach(JSON.parse(saveData(s))),v=restored.index.get(u.id),q=restored.players[0]
 assert.equal(q.food.seconds,2)
 near(v.hp,u.hp)
 step(restored)
 near(v.hp,v.max*.985)
 q.stock.food=30
 for(let j=0;j<10;j++)step(restored)
 assert.equal(q.food.starving,false)
 assert.equal(q.food.seconds,0)
 assert.ok(v.hp>v.max*.985)
 assert.equal(v.foodLimit,undefined)
 assert.equal(restored.logs.filter(l=>l.msg.startsWith('Food restored')).length,1)
})
test('At 200 unpaid seconds soldiers die without kill credit, with 1 HP survival for heroes and ruler unless expressly disabled',()=>{
 for(const lethal of [false,true]){
  const {s,p,u,hero,king,units}=fixture(true)
  if(lethal)s.cfg.starveLeaders=true
  assert.equal(protectedLeader(s,hero),!lethal)
  for(let n=0;n<199;n++){
   p.court.approval=80
   economy(s,p)
   u.hp=u.max
   limitHealth(u)
  }
  near(u.hp,u.max*.005)
  assert.equal(p.lost,0)
  economy(s,p)
  assert.equal(u.kind,'corpse')
  assert.equal(p.kills,0)
  assert.equal(p.food.lost,p.lost)
  assert.equal(p.lost,units.filter(v=>lethal||!v.hero&&!v.royal).length)
  for(const v of [hero,king])near(v.hp,lethal?0:1)
 }
})
test('Boarded soldiers pay once. Passenger starvation releases the berth, drops gear and preserves ship health fraction',()=>{
 const {s,p,u}=fixture(true)
 const ship=spawn(s,p,by('ships','Longship'),u.x,u.z)
 ship.viking='ship';fitShip(s,p,ship)
 const cost=unitFood(ship,p)+unitFood(u,p)
 assert.equal(embark(s,ship,[u]),'')
 near(groupFood(ship,p),cost)
 const gear=u.bag[0].id
 u.hp=u.max*.005
 economy(s,p)
 assert.equal(ship.onboard,0)
 near(ship.hp/ship.max,.995)
 assert.equal(s.index.get(u.id).kind,'corpse')
 assert.ok(u.spoils.some(t=>t.id===gear))
 assert.equal(p.food.lost,1)
})
test('Physical deliveries replenish an empty store and a legacy save forecasts demand without charging it',()=>{
 const {s,p,units}=fixture(true)
 const w=units.find(v=>v.def===worker.id),depot=s.things.find(b=>!b.team&&b.def===B[0].id)
 Object.assign(w,{x:depot.x+depot.r+.5,z:depot.z,task:'drop',job:'food',pack:16,target:depot.id})
 delete p.food
 const restored=attach(JSON.parse(saveData(s))),q=restored.players[0]
 assert.equal(q.stock.food,0)
 assert.ok(q.food.demand>0)
 step(restored)
 near(q.stock.food,16)
 for(let j=0;j<9;j++)step(restored)
 near(q.stock.food,16+q.food.net)
 assert.equal(q.food.starving,false)
})
