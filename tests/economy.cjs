const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {B,worker,warrior,by,spawn,recount,research,economy,supplyTick,fitShip,CREW_HP}'+
  '\nexport {embark} from "./longships.js"'+
  '\nexport {forecast} from "./realm.js"'+
  '\nexport {supplyPanel,supplyOrder} from "./supply.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {B,worker,warrior,by,spawn,recount,research,economy,supplyTick,fitShip,CREW_HP,embark,forecast,supplyPanel,supplyOrder,
 start,attach,saveData,step,weather,produce,unqueue,fee,sign}=mod.exports
const config={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:0,era:1,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0,strongholdCount:0}
const initial=saveData(start({...config}))
const restore=s=>attach(JSON.parse(s?saveData(s):initial))
const site=(s,n)=>s.things.find(v=>v.team===0&&v.def===B[n].id&&v.hp>0)
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' differs from '+b)

test('Only an active current trainer can issue or refund an order. Research is exclusive across buildings and saves',()=>{
 let s=restore(),p=s.players[0],mill=site(s,8)
 const tech=by('upgrades','Sharper sickles'),other=spawn(s,p,B[8],106,18)
 const original={...p.stock}
 for(const [b,i] of [[site(s,7),tech],[mill,worker],[mill,by('upgrades','Heavy plough')],[{...mill},tech]]){
  assert.ok(produce(s,b,i))
  assert.deepEqual(p.stock,original)
 }
 assert.equal(produce(s,mill,tech),undefined)
 const price=fee(p,tech)
 for(const [key,n] of Object.entries(price))near(p.stock[key],original[key]-n)
 const paid={...p.stock}
 unqueue(s,{...mill})
 assert.equal(mill.queue.length,1)
 assert.ok(produce(s,other,tech))
 assert.deepEqual(p.stock,paid)
 // Refunding a paid contract uses the original quote even after a discount.
 p.mods.scholar=.2
 unqueue(s,mill);unqueue(s,mill)
 assert.deepEqual(p.stock,original)
 delete p.mods.scholar
 assert.equal(produce(s,mill,tech),undefined)
 step(s)
 s=restore(s);p=s.players[0];mill=site(s,8)
 assert.ok(produce(s,s.index.get(other.id),tech))
 for(let i=1;i<tech.seconds*10-1;i++)step(s)
 assert.equal(mill.queue.length,1)
 step(s)
 assert.deepEqual(p.tech,[tech.id])
 near(p.mods.food,.14)
 const after={...p.stock}
 assert.match(produce(s,mill,tech),/Already researched/)
 assert.deepEqual(p.stock,after)
 assert.equal(mill.queue.length,0)
})

test('Workshop batches meet the quoted rain deadline and reserve space for the entire output before consuming flour',()=>{
 let s=restore(),p=s.players[0]
 s.cfg.mode='conquest';s.w=weather(56,s.cfg)
 assert.equal(sign(s,p,'plantPotato'),undefined)
 supplyOrder(s,p,'exports');supplyOrder(s,p,'meals')
 const recipe=k=>supplyPanel(s,p).recipes.find(v=>v.key===k)
 const pass=n=>{for(let i=0;i<n;i++)supplyTick(s,p)}
 assert.equal(recipe('potatoes').seconds,20)
 pass(19)
 assert.equal(recipe('potatoes').status,'1s')
 assert.equal(p.supply.stock.potatoes,0)
 pass(1)
 assert.equal(p.supply.stock.potatoes,1)
 assert.equal(recipe('potatoes').progress,0)
 // One free space cannot accommodate a two-loaf batch.
 const store=p.supply.stock
 store.wheatFlour=1;store.wheatBread=11
 pass(10)
 assert.equal(recipe('wheatOven').status,'Storage full')
 assert.equal(store.wheatFlour,1)
 store.wheatBread--
 pass(9)
 assert.equal(store.wheatFlour,1)
 pass(1)
 assert.equal(store.wheatBread,12)
 assert.equal(store.wheatFlour,0)
})

test('Upgrades use additive modifiers, preserve damage, include passengers and exclude fixed gunner HP',()=>{
 let s=restore(),p=s.players[0]
 const i=warrior(3,3),ship=spawn(s,p,by('ships','Longship'),111,15)
 ship.viking='ship';fitShip(s,p,ship)
 const hull=ship.max,house=site(s,1),base=house.max
 const land=spawn(s,p,i,110,15),passenger=spawn(s,p,i,110,14),health=land.max
 assert.equal(embark(s,ship,[passenger]),'')
 assert.equal(ship.gunners,1)
 for(const u of [house,land,passenger,ship])u.hp=u.max*.6
 for(const name of ['Conditioning drill','Medicine school'])research(s,p,by('upgrades',name))
 near(land.max,Math.round(health*1.24));near(passenger.max,land.max)
 near(ship.max,hull+CREW_HP)
 for(const name of ['Reinforced hulls','Shipwrights','Arrow slits','Cannon emplacement'])research(s,p,by('upgrades',name))
 near(ship.max,Math.round(hull*1.32)+CREW_HP)
 near(house.max,base*1.2)
 near(land.max,spawn(s,p,i,108,14).max)
 near(ship.max-CREW_HP,spawn(s,p,by('ships','Longship'),110,14).max)
 for(const u of [house,land,passenger,ship])near(u.hp/u.max,.6)
 s=restore(s)
 near(s.index.get(ship.id).max,ship.max)
 near(s.index.get(ship.id).cargo[0].max,passenger.max)
})

test('Embarked workers keep their bed, ration and tax status through a save',()=>{
 let s=restore(),p=s.players[0]
 const ship=spawn(s,p,by('ships','Longship'),111,15)
 ship.viking='ship';fitShip(s,p,ship)
 const passenger=spawn(s,p,worker,110,15)
 spawn(s,p,B[1],111,26)
 recount(s)
 const before=forecast(s,p),pop=p.pop
 assert.ok(before.bedDemand>0)
 assert.equal(embark(s,ship,[passenger]),'')
 for(let j=0;j<2;j++){
  const after=forecast(s,p)
  assert.equal(p.pop,pop)
  for(const key of ['residents','tax','unitDemand','bedDemand','demand'])near(after[key],before[key])
  s=restore(s);p=s.players[0]
 }
})

test('No houses means no fuel charge or loyalty change. New houses start their own winter heating interval',()=>{
 const s=restore(),p=s.players[0]
 s.things=s.things.filter(v=>v.team||v.def!==B[1].id)
 recount(s);s.w=weather(405,s.cfg)
 const loyalty=p.court.approval
 supplyOrder(s,p,'kindling')
 assert.equal(supplyPanel(s,p).fuelDemand,0)
 for(let n=0;n<42;n++)supplyTick(s,p)
 assert.equal(p.supply.stock.firewood,2)
 near(p.court.approval,loyalty)
 spawn(s,p,B[1],112,25);recount(s)
 near(supplyPanel(s,p).fuelDemand,1/12)
 for(let n=0;n<11;n++)supplyTick(s,p)
 assert.equal(p.supply.stock.firewood,2)
 supplyTick(s,p)
 assert.equal(p.supply.stock.firewood,1)
 near(p.court.approval,loyalty+1)
})

test('Two economic years balance food, treasury, taxes, meals and exports through a midwinter save',()=>{
 // Exercise each one-second settlement explicitly, without world deliveries
 // or combat loot obscuring the source of the changes in each balance.
 let s=restore(),p=s.players[0]
 const initial={...p.stock},purse=p.court.purse
 let food=initial.food,gold=initial.gold,personal=purse,seenWinter=0
 for(let t=1;t<=1080;t++){
  s.time=t;s.tick=t*10;s.w=weather(t,s.cfg)
  recount(s)
  supplyTick(s,p)
  const {tax,wages}=forecast(s,p)
  personal+=tax-wages
  economy(s,p)
  food+=p.food.net;gold+=p.inc.gold
  for(const value of Object.values(p.stock))assert.ok(Number.isFinite(value)&&value>=0)
  near(p.food.net,p.food.gross-p.food.demand)
  near(p.stock.food,food+p.supply.served*3)
  near(p.stock.gold,gold+p.supply.sold*2)
  near(p.court.purse,personal)
  if(s.w.winter){seenWinter++;assert.ok(p.food.net<0)}
  if(t===482){
   const before=JSON.stringify([p.stock,p.supply,p.court])
   s=restore(s);p=s.players[0]
   assert.equal(JSON.stringify([p.stock,p.supply,p.court]),before)
  }
 }
 assert.equal(seenWinter,270)
 assert.ok(p.supply.served>100&&p.supply.sold>100)
 assert.equal(p.food.lost,0)
 const city=p.stock.gold
 assert.equal(sign(s,p,'gift'),undefined)
 near(p.stock.gold,city+40)
 near(p.court.purse,personal-40)
})

// Optional slower audit. Run the entire game, including navigation, weather,
// worker deliveries, AI spending, casualties and other non-ledger events.
if(process.env.EMPIRE_SCENARIOS==='1'){
 const scenarios={
  city:{},
  industry:{nation:'Germany / Austria',era:8,front:405,biome:'crag',realm:'kingdom'},
  norse:{nation:'Vikings',defences:'citadel',biome:'alpine',realm:'kingdom'},
  conquest:{mode:'conquest',foes:1,defences:'citadel'}
 }
 for(const [name,settings] of Object.entries(scenarios))test('Full simulation · '+name,ctx=>{
  const s=start({...config,...settings}),short=s.players.map(()=>0)
  for(let n=0;n<10800&&!s.result;n++){
   step(s)
   assert.equal(s.tick,n+1)
   for(const p of s.players){
    for(const v of Object.values(p.stock))assert.ok(Number.isFinite(v)&&v>=0)
    if(s.tick%10===0&&p.food.starving)short[p.id]++
   }
  }
  if(!settings.foes)assert.equal(s.tick,10800)
  for(const p of s.players)ctx.diagnostic(JSON.stringify({name,nation:p.nation,time:s.time,
   food:p.stock.food.toFixed(2),gold:p.stock.gold.toFixed(2),population:p.pop,
   meals:p.supply.served,exports:p.supply.sold,short:short[p.id],hungerDeaths:p.food.lost,winner:s.result?.winner}))
 })
}
