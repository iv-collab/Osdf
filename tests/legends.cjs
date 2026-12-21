// Run with "node --test tests/legends.cjs" after npm ci. Bundle in memory so
// the tests use the same JSON imports and module graph as the offline game.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:[
  'sim','world','glory','gear-bonus','smith','stock','treasure','combat','nav','group-training','talents'
 ].map(name=>'export * from "./'+name+'.js"').join('\n')},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {
 start,step,saveData,attach,items,armsShop,canPack,order,dist,inReach,walk,attackTiming,
 mint,autoFit,transact,gainXP,packLevel,bagSize,recoverLoot,sample,catalogue,gearWeight,
 loadImpact,legendAura,packStats,orderTrade,askPrice,sellPrice
}=mod.exports

const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:0,era:1,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0}
const initial=saveData(start({...cfg}))
function fixture(data=initial){
 const s=attach(JSON.parse(data)),p=s.players[0]
 const b=s.things.find(v=>v.team===0&&v.def===armsShop.id)
 const u=s.things.find(v=>v.team===0&&canPack(v)&&items[v.def].role==='archer'&&!v.hero)
 return {s,p,u,b}
}
const piece=(s,key)=>Object.assign(mint(s,key),sample(key,s))
const carried=u=>[...u.bag,...Object.values(u.worn)]
const ids=u=>carried(u).map(t=>t.id).sort((a,b)=>a-b)
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' differs from '+b)
function run(s,n){for(let i=0;i<n;i++)step(s)}

test('Auto-fit replaces weaker gear even at capacity, keeps ties and ignores locked gear and potions',()=>{
 const {s,p,u}=fixture(),vault=structuredClone(p.vault),gold=p.stock.gold
 const old=piece(s,'pugio'),best=piece(s,'gladius'),same=piece(s,'gladius')
 u.worn.weapon=old
 u.bag=[piece(s,'hatchet'),piece(s,'starfang'),best,same]
 while(u.bag.length<bagSize(u))u.bag.push(piece(s,'lifevial'))
 const before=ids(u)
 assert.equal(autoFit(u),1)
 assert.equal(u.worn.weapon,best)
 assert.ok(u.bag.includes(old))
 assert.equal(autoFit(u),0)
 assert.deepEqual(ids(u),before)
 assert.deepEqual(p.vault,vault)
 assert.equal(p.stock.gold,gold)
 const worker=s.things.find(v=>v.team===0&&canPack(v)&&items[v.def].civ)
 worker.bag=[piece(s,'gladius'),piece(s,'hatchet')]
 autoFit(worker)
 assert.equal(worker.worn.weapon.key,'hatchet')
})

test('Automatic choices follow loot, level, vault withdrawals and saves',()=>{
 const {s,p,u}=fixture()
 u.bag=[];u.autoEquip=true
 const sword=piece(s,'gladius'),sabre=piece(s,'sabre')
 const corpse={kind:'corpse',spoils:[sword,sabre]}
 recoverLoot(s,p,u,corpse)
 assert.equal(u.worn.weapon,sword)
 assert.deepEqual(u.bag,[sabre])
 assert.deepEqual(corpse.spoils,[])
 const resumed=fixture(saveData(s)),v=resumed.u
 assert.equal(v.autoEquip,true)
 assert.equal(gainXP(v,30),true)
 assert.equal(packLevel(v),2)
 assert.equal(v.worn.weapon.id,sabre.id)
 assert.equal(v.bag[0].id,sword.id)
 const mail=resumed.p.vault.find(t=>t.key==='mail')
 assert.equal(transact(resumed.s,resumed.p,v,'take',mail.id),'')
 assert.equal(v.worn.chest.id,mail.id)
 v.autoEquip=false
 recoverLoot(resumed.s,resumed.p,v,{kind:'corpse',spoils:[piece(resumed.s,'galea')]})
 assert.ok(!v.worn.head)
})

test('Only equipped mass slows real movement and attack cycles. Preview replaces the matching slot.',()=>{
 function measure(key){
  const {s,p,u,b}=fixture(),from={x:u.x,z:u.z}
  u.packXP=880
  u.bag.push(piece(s,'plate'))
  if(key)u.worn.weapon=piece(s,key)
  const impact=loadImpact(u),cycle=attackTiming(u,s.time).cycle
  walk(s,p,u,b,.1)
  return {impact,cycle,distance:dist(u,from),u}
 }
 const bare=measure(),light=measure('pugio'),heavy=measure('greatmaul')
 assert.deepEqual(bare.impact,{kg:0,move:1,cycle:1})
 assert.ok(bare.distance>light.distance&&light.distance>heavy.distance)
 assert.ok(bare.cycle<light.cycle&&light.cycle<heavy.cycle)
 close(heavy.distance/bare.distance,heavy.impact.move)
 close(heavy.cycle/bare.cycle,heavy.impact.cycle)
 assert.deepEqual(loadImpact(light.u,sample('greatmaul')),heavy.impact)
 const plate=sample('plate')
 const combined=loadImpact(light.u,plate)
 close(combined.kg,light.impact.kg+gearWeight(plate))
 assert.ok(combined.move<light.impact.move&&combined.cycle>light.impact.cycle)
 assert.deepEqual(loadImpact(light.u),light.impact)
})

test('Every legend has a reproducible 10–45% roll, with both aura types across seeds',()=>{
 const keys=Object.keys(catalogue).filter(k=>catalogue[k].legendary)
 assert.ok(keys.length>=5)
 for(const key of keys){
  const seen=new Set()
  for(let seed=0;seed<500;seed++){
   const s={cfg:{seed}},t=sample(key,s),{kind,power}=t.aura
   assert.deepEqual(sample(key,s),t)
   assert.ok(kind==='attack'||kind==='guard')
   assert.ok(Number.isInteger(power)&&power>=10&&power<=45)
   seen.add(kind+power)
  }
  assert.equal(seen.size,72)
 }
 assert.ok(!sample('gladius').aura)
})

test('Strongest allied damage and protection within 5 m, including self. No stacking or lingering.',()=>{
 const {s,u}=fixture()
 const allies=s.things.filter(v=>v!==u&&canPack(v)&&v.team===u.team)
 const [a,g,enemy]=allies
 function give(v,kind,power,dx,dz){
  v.worn={weapon:{...sample('starfang',s),aura:{kind,power}}}
  v.x=u.x+dx;v.z=u.z+dz
 }
 give(u,'attack',11,0,0)
 give(a,'attack',37,3,4)
 give(g,'guard',45,0,5)
 give(enemy,'attack',45,1,1);enemy.team=1
 assert.deepEqual(legendAura(s,u),{attack:.37,guard:.45})
 a.z+=.01
 assert.deepEqual(legendAura(s,u),{attack:.11,guard:.45})
 g.hp=0
 assert.deepEqual(legendAura(s,u),{attack:.11,guard:0})
 delete u.worn.weapon
 assert.deepEqual(legendAura(s,u),{attack:0,guard:0})
})

test('Auras change actual melee damage on the attacking and defending teams',()=>{
 const battle=saveData(start({...cfg,mode:'conquest',foes:1}))
 function damage(kind){
  const s=attach(JSON.parse(battle))
  const troops=s.things.filter(canPack)
  const striker=troops.find(v=>v.team===0&&items[v.def].title==='Legionary')
  const target=troops.find(v=>v.team===1&&items[v.def].civ)
  const bearer=troops.find(v=>v!==target&&v.team===(kind==='guard'?1:0)&&items[v.def].civ)
  const hp=target.hp
  Object.assign(target,{x:66,z:44,task:'idle',armor:0})
  Object.assign(striker,{x:67,z:44})
  Object.assign(bearer,{x:66,z:42,task:'idle'})
  if(kind)bearer.worn={weapon:{...sample('starfang',s),aura:{kind,power:25}}}
  order(s,[striker],target)
  run(s,5)
  return hp-target.hp
 }
 const raw=damage()
 assert.ok(raw>0)
 close(damage('attack'),raw*1.25)
 close(damage('guard'),raw*.75)
})

test('Potions consume once, respect levels, replace temporary bonuses and expire on game time',()=>{
 const {s,p,u}=fixture()
 const [heal,wind,ward,rage]=u.bag=['lifevial','windvial','wardvial','ragevial'].map(k=>piece(s,k))
 const use=t=>transact(s,p,u,'use',t.id)
 assert.ok(use(heal))
 assert.ok(use(rage))
 assert.equal(u.bag.length,4)
 u.hp=1;u.sick=30
 assert.equal(use(heal),'')
 assert.equal(u.hp,1+Math.ceil(u.max*.7))
 assert.ok(!u.sick)
 assert.ok(use(heal))
 gainXP(u,70)
 assert.equal(use(wind),'')
 close(packStats(u,s.time).speed,.25)
 assert.equal(use(ward),'')
 close(packStats(u,s.time).speed,0)
 close(packStats(u,s.time).guard,.2)
 assert.equal(use(rage),'')
 close(packStats(u,s.time).guard,0)
 const resumed=fixture(saveData(s)).u
 close(packStats(resumed,s.time+89.9).attack,.25)
 close(packStats(resumed,s.time+90).attack,0)
 assert.deepEqual(u.bag,[])
})

test('A discovered coffer gives its advertised weapon once, including across reload',()=>{
 const {s,u}=fixture(),site=s.sites.find(v=>v.coffer)
 assert.ok(site&&!site.coffer.seen&&!site.coffer.taken)
 const key=site.coffer.key
 Object.assign(u,{x:site.x+7,z:site.z,autoEquip:true,packXP:880})
 step(s)
 assert.ok(site.coffer.seen&&!site.coffer.taken)
 u.x=site.x+4
 step(s)
 assert.ok(site.coffer.taken)
 assert.equal(u.worn.weapon.key,key)
 assert.deepEqual(u.worn.weapon.aura,sample(key,s).aura)
 const loaded=fixture(saveData(s))
 step(loaded.s)
 assert.equal(carried(loaded.u).filter(t=>t.key===key).length,1)
})

// Start half a metre outside trade range on any town plan. The walk takes
// less than one second, before the first passive treasury income at tick 10.
function queue({s,p,u,b},mode,id){
 Object.assign(u,{x:b.x+b.r+u.r+2.75,z:b.z})
 const gold=p.stock.gold,before=ids(u)
 assert.ok(!inReach(s,p,u,b))
 assert.ok(transact(s,p,u,mode,id),'Old remote checkout must be unavailable')
 const result=orderTrade(s,p,u,{mode,id})
 assert.ok(result.pending,result.error)
 assert.equal(result.shop,b)
 step(s)
 assert.ok(u.tradeOrder)
 assert.ok(!inReach(s,p,u,b))
 assert.equal(p.stock.gold,gold)
 assert.deepEqual(ids(u),before)
}
function arrive({s,u}){
 while(u.tradeOrder&&s.tick<9)step(s)
 assert.ok(!u.tradeOrder,'Visit did not settle')
}

test('Remote purchase walks after reload, spends once at the counter and auto-equips',()=>{
 const f=fixture(),key='starfang'
 f.u.packXP=880;f.u.autoEquip=true;f.p.stock.gold=5000
 const price=askPrice(f.u,key,f.p)
 queue(f,'buy',key)
 const g=fixture(saveData(f.s))
 assert.ok(g.u.tradeOrder)
 arrive(g)
 const {s,p,u,b}=g
 assert.ok(inReach(s,p,u,b))
 assert.equal(p.stock.gold,5000-price)
 assert.equal(u.worn.weapon.key,key)
 assert.deepEqual(u.worn.weapon.aura,sample(key,s).aura)
 run(s,25)
 assert.equal(carried(u).filter(t=>t.key===key).length,1)
 assert.ok(!s.shopArrivals?.length)
})

test('A sale reserves the exact item from auto-fit and pays on arrival',()=>{
 const f=fixture(),{s,p,u}=f,t=u.bag[0],expected=p.stock.gold+sellPrice(u,t)
 queue(f,'sell',t.id)
 autoFit(u)
 assert.ok(u.bag.includes(t))
 arrive(f)
 assert.ok(!ids(u).includes(t.id))
 assert.equal(p.stock.gold,expected)
 assert.ok(!orderTrade(s,p,u,{mode:'buy',id:'boots'}).error)
 assert.ok(u.bag.some(t=>t.key==='boots'))
})

test('Changed conditions, movement or stop cancel a trade without taking gold or items',()=>{
 for(const failure of ['gold','full','shop','stop','move','moved item']){
  const f=fixture(),{s,p,u,b}=f
  const selling=failure==='moved item'
  queue(f,selling?'sell':'buy',selling?u.bag[0].id:'gladius')
  if(failure==='gold')p.stock.gold=0
  if(failure==='full')while(u.bag.length<bagSize(u))u.bag.push(mint(s,'tonic'))
  if(failure==='shop')b.hp=0
  if(failure==='stop')order(s,[u],null)
  if(failure==='move')order(s,[u],{x:u.x,z:u.z+6})
  if(selling)p.vault.push(u.bag.pop())
  const gold=p.stock.gold,before=ids(u),vault=structuredClone(p.vault)
  run(s,8)
  assert.ok(!u.tradeOrder,failure)
  assert.equal(p.stock.gold,gold,failure)
  assert.deepEqual(ids(u),before,failure)
  assert.deepEqual(p.vault,vault,failure)
 }
})

test('An absent Exchange, invalid item and siege order cannot send a shopper',()=>{
 const {s,p,u,b}=fixture()
 const buy=id=>orderTrade(s,p,u,{mode:'buy',id})
 assert.ok(buy('unknown').error)
 assert.ok(buy('catapult').error)
 b.site=.5
 assert.ok(buy('gladius').error)
 assert.ok(!u.tradeOrder)
})

test('Competing visitors cannot spend the same treasury balance twice',()=>{
 const {s,p,u}=fixture()
 const v=s.things.find(w=>w.team===u.team&&w!==u&&w.def===u.def)
 const price=askPrice(u,'gladius',p)
 p.stock.gold=price
 const baseline=fixture(saveData(s))
 for(const buyer of [u,v])assert.ok(orderTrade(s,p,buyer,{mode:'buy',id:'gladius'}).pending)
 run(s,20);run(baseline.s,20)
 assert.equal([...carried(u),...carried(v)].filter(t=>t.key==='gladius').length,1)
 close(p.stock.gold,baseline.p.stock.gold-price)
 assert.ok(!u.tradeOrder&&!v.tradeOrder)
})

// Start a real two-team match, let a builder finish a hall, then replay
// its save so each attempt gets exactly the same population and map.
const {B,dorian,roster,elites,build,placeReason,recallHero,choices,produce,warcry,underBanner}=mod.exports
const hallType=B[65],dorianSlot=3
function hallFixture(){
 if(!hallFixture.data){
  const s=start({...cfg,era:2,foes:1,mode:'conquest'}),p=s.players[0]
  const hall=build(s,p,hallType,13.6,104)
  assert.ok(hall.site,'Expected a new Hall of Glory construction site')
  for(let n=0;hall.site&&n<400;n++)step(s)
  assert.ok(hall.hp>0&&!hall.site)
  p.stock.gold=9000
  hallFixture.data=saveData(s)
 }
 const {s,p}=fixture(hallFixture.data)
 const hall=s.things.find(v=>v.team===0&&v.def===hallType.id)
 return {s,p,hall}
}
function withDorian(){
 const {s,p,hall}=hallFixture()
 assert.equal(recallHero(s,p,hall,dorianSlot),undefined)
 return {s,p,hall,hero:s.index.get(s.heroIds[dorianSlot])}
}
const livingDorians=s=>s.things.filter(v=>v.def===dorian.id&&v.hp>0)

test('Only three free heroes per side. Legacy saves keep their original heroes and fallen slots.',()=>{
 const {s}=fixture()
 const active=state=>state.heroIds.map(id=>state.index.get(id)?.def)
 const expected=roster.slice(0,3).map(h=>h.id)
 assert.equal(roster[dorianSlot],dorian)
 assert.equal(dorian.id,armsShop.id+1,'Keep all earlier save indices intact')
 assert.deepEqual(active(s),expected)
 const old=JSON.parse(initial)
 old.things=old.things.filter(v=>!old.heroIds.slice(1).includes(v.id))
 delete old.heroIds
 const migrated=attach(old)
 assert.deepEqual(active(migrated),expected)
 assert.equal(migrated.heroIds[0],s.heroId)
 assert.deepEqual(livingDorians(migrated),[])
 const battle=hallFixture().s
 assert.equal(battle.players[1].heroIds.length,3)
 assert.deepEqual(livingDorians(battle),[])
 const lost=JSON.parse(saveData(battle))
 const id=lost.heroIds[1]
 lost.things=lost.things.filter(v=>v.id!==id)
 const restored=attach(lost),p=restored.players[0],gold=p.stock.gold
 assert.equal(restored.heroIds[1],id)
 assert.ok(!restored.index.has(id))
 assert.equal(recallHero(restored,p,restored.things.find(v=>v.def===hallType.id),1),undefined)
 assert.equal(p.stock.gold,gold-180)
 assert.equal(restored.index.get(restored.heroIds[1]).def,roster[1].id)
 assert.deepEqual(livingDorians(restored),[])
})

test('Hall construction and recruitment locks charge nothing. There is no ordinary training shortcut.',()=>{
 assert.equal(hallType.title,'Hall of Glory')
 assert.equal(hallType.req,2)
 const early=fixture()
 assert.match(placeReason(early.s,early.p,hallType,13.6,104),/Era 2/)
 for(const issue of ['era','absent','wrong building','stale hall','wrong team','unfinished','upgrading',
  'destroyed','defeated','ended','stale player','rival','gold','population','queued','no land']){
  const {s,p,hall}=hallFixture()
  let building=hall,player=p
  if(issue==='era')p.era=1
  if(issue==='absent')building=null
  if(issue==='wrong building')building=s.things.find(v=>v.def===armsShop.id)
  if(issue==='stale hall')building={...hall}
  if(issue==='wrong team')hall.team=1
  if(issue==='unfinished')hall.site=.1
  if(issue==='upgrading')hall.up=10
  if(issue==='destroyed')hall.hp=0
  if(issue==='defeated')p.dead=true
  if(issue==='ended')s.result={winner:0}
  if(issue==='stale player')player={...p}
  if(issue==='rival'){player=s.players[1];hall.team=1;player.stock.gold=9000}
  if(issue==='gold')p.stock.gold=4499
  if(issue==='population')p.cap=p.pop+1
  if(issue==='queued'){p.cap=p.pop+2;p.queued=1}
  if(issue==='no land')s.map.dry=()=>false
  const gold=player.stock.gold,pop=player.pop
  assert.ok(recallHero(s,player,building,dorianSlot),issue)
  assert.equal(player.stock.gold,gold,issue)
  assert.equal(player.pop,pop,issue)
  assert.deepEqual(livingDorians(s),[],issue)
  assert.equal(s.heroIds[dorianSlot],undefined,issue)
 }
 const {s,p,hall}=hallFixture()
 assert.ok(elites.every(i=>choices(p,hall).includes(i)))
 assert.ok(!choices(p,hall).includes(dorian))
 assert.ok(produce(s,hall,dorian))
 assert.equal(hall.queue.length,0)
 assert.equal(p.stock.gold,9000)
})

test('Dorian costs exactly 4,500 gold and two population and deploys once on clear ground beside the hall',()=>{
 const {s,p,hall}=hallFixture()
 const pop=p.pop,previous=[...s.heroIds]
 p.stock.gold=4500;p.cap=pop+2
 assert.equal(recallHero(s,p,hall,dorianSlot),undefined)
 const h=s.index.get(s.heroIds[dorianSlot])
 assert.deepEqual(livingDorians(s),[h])
 assert.deepEqual(s.heroIds.slice(0,3),previous)
 assert.equal(h.team,0)
 assert.ok(h.hero&&canPack(h))
 assert.equal(h.max,650)
 assert.equal(h.hp,h.max)
 assert.equal(h.atk,49)
 assert.equal(packLevel(h),5)
 assert.equal(p.pop,pop+2)
 assert.equal(p.stock.gold,0)
 assert.ok(dist(h,hall)>hall.r+h.r&&dist(h,hall)<hall.r+h.r+2)
 assert.ok(s.map.dry(h.x,h.z,h.r))
 for(const v of s.things)if(v!==h&&v.hp>0)assert.ok(dist(h,v)>=v.r+h.r)
 for(const v of s.nodes)if(v.amount>0)assert.ok(dist(h,v)>=v.r+h.r)
 p.stock.gold=9000
 assert.ok(recallHero(s,p,hall,dorianSlot))
 assert.equal(p.stock.gold,9000)
 const restored=fixture(saveData(s))
 assert.deepEqual(restored.s.heroIds,s.heroIds)
 assert.equal(restored.p.pop,pop+2)
 assert.deepEqual(livingDorians(restored.s).map(v=>v.id),[h.id])
})

test('Dorian can fall in combat and only be recalled for 1,800 gold, even after reloading',()=>{
 const {s,hall,hero}=withDorian()
 const enemy=s.things.find(v=>v.team===1&&items[v.def].role==='spear')
 Object.assign(hero,{x:66,z:44,hp:1,task:'hold',cd:10})
 Object.assign(enemy,{x:67,z:44,cd:0})
 order(s,[enemy],hero)
 run(s,5)
 assert.equal(hero.kind,'corpse')
 assert.ok(warcry(s,hero))
 const {s:r,p}=fixture(saveData(s)),b=r.index.get(hall.id)
 assert.deepEqual(livingDorians(r),[])
 const pop=p.pop
 p.stock.gold=1799
 assert.ok(recallHero(r,p,b,dorianSlot))
 assert.equal(p.stock.gold,1799)
 p.stock.gold=1800
 assert.equal(recallHero(r,p,b,dorianSlot),undefined)
 assert.equal(p.stock.gold,0)
 assert.equal(p.pop,pop+2)
 const revived=r.index.get(r.heroIds[dorianSlot])
 assert.notEqual(revived.id,hero.id)
 assert.equal(revived.hp,revived.max)
 assert.deepEqual(livingDorians(r),[revived])
})

test('Dorian’s banner follows the hero at 8 m. Dawn Guard only heals and empowers eligible units at cast time.',()=>{
 const {s,hall,hero:h}=withDorian()
 const [edge,outside,hidden,boat,fallen,full]=s.things.filter(v=>v!==h&&v.team===0&&canPack(v))
 const enemy=s.things.find(v=>v.team===1&&canPack(v))
 Object.assign(h,{x:60,z:40,hp:100})
 for(const u of [edge,outside,hidden,boat,fallen,full,enemy,hall])Object.assign(u,{x:60,z:42,hp:1})
 edge.x=68;edge.z=40
 outside.x=68.001;outside.z=40
 hidden.hidden=true;boat.embarked=true;fallen.hp=0;full.hp=full.max-1
 const excluded=[outside,hidden,boat,fallen,enemy,hall]
 for(const u of excluded)assert.ok(!underBanner(s,u))
 assert.ok(underBanner(s,h)&&underBanner(s,edge))
 close(packStats(edge,s.time,s).guard,.15)
 assert.ok(warcry(s,{...h}),'Stale hero reference')
 for(const field of ['hidden','embarked']){
  h[field]=true
  assert.ok(!underBanner(s,edge))
  assert.ok(warcry(s,h))
  delete h[field]
 }
 assert.equal(h.callAt,undefined)
 assert.equal(warcry(s,h),undefined)
 assert.equal(h.hp,100+Math.ceil(h.max*.25))
 assert.equal(edge.hp,1+Math.ceil(edge.max*.25))
 assert.equal(full.hp,full.max)
 for(const u of excluded){
  assert.equal(u.hp,u===fallen?0:1)
  assert.ok(!u.dawnUntil)
 }
 const time=s.time
 assert.equal(h.callAt,time+60)
 assert.equal(edge.dawnUntil,time+12)
 h.x=76.001
 assert.ok(!underBanner(s,edge))
 assert.ok(underBanner(s,outside))
 close(packStats(edge,time+11.9,s).attack,.3)
 close(packStats(outside,time+1,s).attack,0)
 close(packStats(edge,time+12,s).attack,0)
 const {s:r}=fixture(saveData(s)),restored=r.index.get(h.id)
 assert.equal(r.index.get(edge.id).dawnUntil,time+12)
 assert.equal(restored.callAt,time+60)
 r.time=time+59.9
 assert.ok(warcry(r,restored))
 r.time=time+60
 assert.equal(warcry(r,restored),undefined)
 assert.equal(restored.callAt,time+120)
 restored.hp=0
 assert.ok(!underBanner(r,r.index.get(outside.id)))
})

test('Dorian changes combat damage by 15% defensively and 30% offensively',()=>{
 function hit(team,distance,activate){
  const {s,hero}=withDorian()
  const striker=s.things.find(v=>v.team===team&&items[v.def].role==='spear')
  const target=s.things.find(v=>v.team===1-team&&canPack(v)&&items[v.def].civ)
  Object.assign(striker,{x:67,z:44,cd:0})
  Object.assign(target,{x:66,z:44,task:'idle',armor:0,hp:target.max})
  Object.assign(hero,{x:team?target.x:striker.x,z:44-distance,task:'hold',cd:10})
  if(activate)assert.equal(warcry(s,hero),undefined)
  const hp=target.hp
  order(s,[striker],target)
  run(s,5)
  return hp-target.hp
 }
 const outgoing=hit(0,8,false),incoming=hit(1,8.01,false)
 assert.ok(outgoing>0&&incoming>0)
 close(hit(1,8,false),incoming*.85)
 close(hit(0,8,true),outgoing*1.3)
 close(hit(0,8.01,true),outgoing)
})

const {invest,royalGlory,invoke,aegis,sign}=mod.exports
const reign=saveData(start({...cfg,realm:'kingdom',mode:'conquest',foes:1}))

test('Glory ranges from 10 to 30%, persists, ends on death and renews on succession',()=>{
 const {s,p}=fixture(reign)
 const rolls=new Set()
 const ruler=s.index.get(p.court.lord)
 for(let seed=1;seed<500;seed++){
  s.cfg.seed=seed
  delete p.court.gloryLord
  invest(s,p)
  const roll=p.court.glory
  assert.ok(Number.isInteger(roll)&&roll>=10&&roll<=30)
  rolls.add(roll)
  close(royalGlory(s,p),roll/100)
 }
 assert.equal(rolls.size,21)
 const value=p.court.glory
 const old=JSON.parse(saveData(s))
 delete old.players[0].court.glory
 delete old.players[0].court.gloryLord
 assert.equal(attach(old).players[0].court.glory,value)
 assert.equal(fixture(saveData(s)).p.court.glory,value)
 ruler.hp=0
 assert.equal(royalGlory(s,p),0)
 assert.ok(invoke(s,p,ruler,'aegis'))
 assert.ok(!sign(s,p,'heir'))
 assert.notEqual(p.court.lord,ruler.id)
 assert.equal(p.court.gloryLord,p.court.lord)
 assert.ok(royalGlory(s,p)>0)
 assert.ok(invoke(s,p,ruler,'lion'))
})
test('Only a crowned ruler can cast royal powers. Lion’s Call applies once to nearby allies',()=>{
 const {s,p,u}=fixture()
 const k=s.index.get(p.court.lord)
 assert.equal(royalGlory(s,p),0)
 assert.ok(invoke(s,p,k,'lion'))
 assert.ok(invoke(s,p,k,'aegis'))
 p.court.approval=90;p.stock.influence=100;p.counts.House=15
 assert.ok(!sign(s,p,'crown'))
 assert.ok(royalGlory(s,p)>0)
 assert.ok(invoke(s,p,u,'aegis'))
 const [far,other]=s.heroIds.map(id=>s.index.get(id))
 Object.assign(k,{x:40,z:40})
 Object.assign(far,{x:52.01,z:40,hp:1})
 Object.assign(u,{x:52,z:40,hp:1})
 Object.assign(other,{x:41,z:40,hp:1,team:1})
 const hp=k.hp
 assert.ok(!invoke(s,p,k,'lion'))
 assert.equal(u.hp,1+Math.ceil(.3*u.max))
 assert.equal(k.hp,hp)
 assert.equal(other.hp,1)
 assert.equal(far.hp,1)
 close(packStats(u,s.time).speed,.35)
 assert.ok(invoke(s,p,k,'lion'))
 const after=fixture(saveData(s))
 assert.ok(invoke(after.s,after.p,after.s.index.get(k.id),'lion'))
 s.time+=10
 close(packStats(u,s.time).speed,0)
 s.time+=35
 assert.ok(!invoke(s,p,k,'lion'))
})
test('Glory modifies hits across the map. Sun Aegis expires after 6 seconds and refreshes after 150',()=>{
 function hit(outgoing,incoming,time=-1){
  const {s,p}=fixture(reign),q=s.players[1]
  const a=s.things.find(v=>v.team===0&&items[v.def].title==='Legionary')
  const b=s.things.find(v=>v.team===1&&canPack(v)&&items[v.def].civ)
  p.court.crown=!!outgoing;q.court.crown=!!incoming
  if(outgoing)p.court.glory=outgoing
  if(incoming)q.court.glory=incoming
  Object.assign(a,{x:67,z:44})
  Object.assign(b,{x:66,z:44,task:'idle',armor:0})
  const start=b.hp
  if(time>=0){
   const king=s.index.get(q.court.lord)
   assert.ok(!invoke(s,q,king,'aegis'))
   s.time=time;s.tick=time*10
   assert.equal(aegis(s,q),time<6)
   if(time<150)assert.ok(invoke(s,q,king,'aegis'))
   else assert.ok(!invoke(s,q,king,'aegis'))
  }
  order(s,[a],b);run(s,5)
  return start-b.hp
 }
 const raw=hit(0,0)
 assert.ok(raw>0)
 close(hit(30,0),raw*1.3)
 close(hit(0,10),raw*.9)
 close(hit(25,20),raw)
 close(hit(25,20,0),0)
 close(hit(25,20,6),raw)
 close(hit(25,20,150),0)
})

const {armySelection,trainSelection,fitSelection,pointsLeft,royalPlateId,royalModel}=mod.exports
test('Whole army includes wall defenders and excludes civilians, hidden troops, rulers and enemies',()=>{
 const {s,p,u}=fixture(reign)
 const field=armySelection(s,p,false)
 assert.ok(field.includes(u)&&field.some(v=>v.hero))
 assert.ok(!field.some(v=>v.royal||items[v.def].civ||v.team!==p.id))
 u.post=17
 assert.ok(!armySelection(s,p,false).includes(u))
 assert.ok(armySelection(s,p).includes(u))
 for(const flag of ['embarked','hidden','dead']){
  u[flag]=true
  assert.ok(!armySelection(s,p).includes(u))
  delete u[flag]
 }
 u.hp=0
 assert.ok(!armySelection(s,p).includes(u))
})
test('Train all uses individual eligibility even when the first soldier has no points',()=>{
 const {s,p}=fixture(reign)
 const [a,b,c,dead,traitor]=armySelection(s,p).filter(canPack)
 const stale={...b}
 const group=[a,b,c,dead,traitor,stale,b]
 dead.hp=0;traitor.team=1
 a.packXP=b.packXP=c.packXP=0
 a.talents={wall:2};b.talents={};c.talents={trail:1}
 assert.deepEqual(trainSelection(s,p,group,'edge'),{total:3,eligible:2,upgraded:0})
 assert.equal(pointsLeft(b),2)
 assert.equal(trainSelection(s,p,group,'fury',true).upgraded,0)
 assert.equal(trainSelection(s,p,group,'edge',true).upgraded,2)
 assert.equal(trainSelection(s,p,group,'fury',true).upgraded,1)
 assert.equal(b.focusSkill,'fury')
 assert.equal(trainSelection(s,p,group,'edge',true).upgraded,0)
 assert.equal(trainSelection(s,p,group,'invalid',true).upgraded,0)
 for(const u of [a,dead,traitor,stale])assert.equal(u.talents?.edge,undefined)
 const restored=fixture(saveData(s)).s.index.get(b.id)
 assert.equal(restored.talents.edge,1)
 assert.equal(restored.focusSkill,'fury')
 assert.equal(pointsLeft(restored),0)
})
test('Auto-fit all respects each bag, reserved sales, stones, orders, stock and loot preferences',()=>{
 const {s,p}=fixture(reign)
 const [a,b,c,d]=armySelection(s,p).filter(canPack)
 const vault=structuredClone(p.vault),stock=structuredClone(p.stock)
 a.bag=[piece(s,'gladius'),mint(s,'helm'),mint(s,'immortal')]
 b.bag=[mint(s,'shield'),piece(s,'pugio')]
 a.worn={};b.worn={}
 const reserved=b.bag[1]
 b.tradeOrder={mode:'sell',sellId:reserved.id}
 const possessions=[a,b,c,d].map(ids)
 a.task='walk';b.task='visit';d.team=1
 const group=[a,a,b,d]
 const fitted=fitSelection(s,p,group)
 assert.equal(fitted.total,2)
 assert.equal(fitted.improved,2)
 assert.equal(fitted.slots,3)
 assert.equal(a.bag[0].key,'immortal')
 assert.equal(b.bag[0],reserved)
 assert.equal(a.task,'walk')
 assert.equal(b.task,'visit')
 assert.equal(fitSelection(s,p,group,true).slots,0)
 assert.ok(a.autoEquip&&b.autoEquip&&!c.autoEquip&&!d.autoEquip)
 assert.deepEqual([a,b,c,d].map(ids),possessions)
 assert.deepEqual(p.stock,stock)
 assert.deepEqual(p.vault,vault)
 const saved=fixture(saveData(s)).s.index.get(a.id)
 assert.equal(saved.autoEquip,true)
 assert.equal(saved.worn.weapon.key,'gladius')
 fitSelection(s,p,group,false)
 assert.ok(!a.autoEquip&&!b.autoEquip)
 assert.equal(a.worn.weapon.key,'gladius')
})
test('Royal armour is stable per reign, supports manual styles and never changes Glory or simulation rolls',()=>{
 const {s,p}=fixture(reign)
 const ruler=s.index.get(p.court.lord),glory=p.court.glory,seed=s.seed
 const styles=new Set()
 for(let n=0;n<100;n++){
  s.cfg.seed=n
  delete ruler.royalStyle
  invest(s,p)
  styles.add(ruler.royalStyle)
 }
 assert.deepEqual(styles,new Set(['obsidian','crown']))
 for(const choice of styles){
  s.cfg.royalStyle=choice
  delete ruler.royalStyle
  invest(s,p)
  assert.equal(ruler.royalStyle,choice)
  assert.equal(p.court.glory,glory)
  assert.equal(s.seed,seed)
  const def=items[ruler.def],model=royalModel(def,ruler)
  assert.equal(model.royalStyle==='obsidian',choice==='obsidian')
  assert.equal(def.royalStyle,undefined)
  ruler.female=false
  assert.equal(royalPlateId(ruler),choice==='obsidian'?'obsidianKing':'king')
  ruler.female=true
  assert.equal(royalPlateId(ruler),choice==='obsidian'?'obsidianQueen':'queen')
  s.cfg.royalStyle='random'
  assert.equal(fixture(saveData(s)).s.index.get(ruler.id).royalStyle,choice)
 }
 s.cfg.royalStyle='obsidian'
 ruler.hp=0
 assert.ok(!sign(s,p,'heir'))
 assert.equal(s.index.get(p.court.lord).royalStyle,'obsidian')
})
