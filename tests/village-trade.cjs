// node --test tests/village-trade.cjs
// Run the actual match and fixed-step economy. Compare a linked game with
// its unlinked twin so ordinary taxes, gathering and capture rewards cancel.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,warrior,canFight,hostile,provoke,strike}'+
  '\nexport {connectVillage} from "./villages.js"'+
  '\nexport {strongholdPanel} from "./stronghold-panel.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,warrior,canFight,hostile,provoke,strike,order,connectVillage,recruitGuards,strongholdPanel}=mod.exports
const cfg={mapScale:2,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0,strongholdCount:3,strongholdHP:'random'}
const initial=saveData(start({...cfg}))
const restore=s=>attach(JSON.parse(s?saveData(s):initial))
function connect(s,n=0,team=0){
 const p=s.players[team],v=s.villages[n],stock={...p.stock}
 const result=connectVillage(s,p,v)
 assert.equal(result.ok,true,result.note)
 assert.ok(result.note)
 assert.deepEqual(p.stock,stock,'Opening a link is free and does not advance its first instalment')
 assert.ok(v.links[team]&&typeof v.links[team]==='object')
}
function check(s,base,team,starts){
 const p=s.players[team],other=base.players[team]
 const expected=starts.reduce((total,t)=>total+Math.floor((s.tick-t)/10),0)
 const paid=p.stock.gold-other.stock.gold,rate=p.inc.gold-other.inc.gold
 assert.equal(s.tick,base.tick)
 assert.ok(Math.abs(paid-expected)<1e-7,'Player '+team+' at tick '+s.tick+' received '+paid+' instead of '+expected)
 assert.ok(Math.abs(rate-starts.length)<1e-7,'Player '+team+' at tick '+s.tick+' shows '+rate+' additional gold/s')
}
test('An empty Epoch I treasury opens a trade link without buying the castle or affecting another market',()=>{
 const s=restore(),p=s.players[0],v=s.villages[0],c=s.players[v.castleId]
 assert.equal(s.players[v.id],v)
 assert.ok(c.stronghold&&v.castleId===c.id)
 const market=s.index.get(v.marketId)
 assert.ok(market.village&&market.team===v.id)
 p.stock.gold=0
 connect(s)
 assert.ok(!s.villages[1].links[0]&&!v.links[1])
 assert.ok(hostile(s,c.id,p.id),'Free trade must not grant the castle’s loyalty')
 assert.notEqual(c.patron,p.id)
})
test('Payments start ten ticks after connecting and survive duplicates and saves on both sides of a payout',()=>{
 let s=restore(),base=restore()
 for(let n=1;n<=39;n++){
  step(s);step(base)
  if(n===7)connect(s)
  if(n===13||n===17||n===26){
   s=restore(s);base=restore(base)
   const v=s.villages[0]
   assert.equal(s.players[v.id],v)
   assert.ok(v.links[0])
   assert.equal(connectVillage(s,s.players[0],v).ok,false)
  }
  check(s,base,0,n<7?[]:[7])
  check(s,base,1,[])
 }
})
test('Staggered links stack by market, independently of ordinary gold multipliers and taxes',()=>{
 const s=restore(),base=restore(),starts=[0,4,7]
 for(const match of [s,base])match.players[0].mods.gold=.5
 for(let n=0;n<=32;n++){
  if(n){step(s);step(base)}
  if(starts.includes(n))connect(s,starts.indexOf(n))
  check(s,base,0,starts.filter(t=>t<=n))
 }
})
test('Two active realms may trade independently with the same market',()=>{
 const s=restore(),base=restore()
 connect(s)
 for(let n=1;n<=26;n++){
  step(s);step(base)
  if(n===6)connect(s,0,1)
  check(s,base,0,[0])
  check(s,base,1,n<6?[]:[6])
 }
})
test('Only real, active matches, players and villages may establish a link',()=>{
 const s=restore(),[p,rival]=s.players,v=s.villages[0]
 const stock={...p.stock}
 for(const [who,market] of [[{...p},v],[p,{...v}],[p,s.strongholds[0]],[p,s.towns[0]],[s.strongholds[0],v],[v,v]]){
  assert.equal(connectVillage(s,who,market).ok,false)
 }
 rival.dead=true
 assert.equal(connectVillage(s,rival,v).ok,false)
 s.result={win:true}
 assert.equal(connectVillage(s,p,v).ok,false)
 assert.deepEqual(p.stock,stock)
 assert.ok(!v.links[p.id]&&!v.links[rival.id])
})
test('A market remains neutral before and after linking, even under attack orders and provocation',()=>{
 const s=restore(),v=s.villages[0],m=s.index.get(v.marketId),hp=m.hp
 const guard=spawn(s,s.players[0],warrior(1,3),v.x+2,v.z)
 for(const linked of [false,true]){
  if(linked)connect(s)
  assert.ok(provoke(s,v,0))
  assert.ok(provoke(s,v.id,1))
  for(const id of [0,1,v.castleId,s.towns[0].id]){
   assert.ok(!hostile(s,id,v.id)&&!hostile(s,v.id,id))
  }
  assert.ok(!canFight(s,guard,m)&&!canFight(s,m,guard))
  order(s,[guard],m)
  assert.notEqual(guard.task,'attack')
  strike(s,guard,m,m.hp*2)
  for(let j=0;j<12;j++)step(s)
  assert.equal(m.hp,hp)
  assert.equal(m.kind,'b')
  assert.ok(!s.fx.some(a=>a.pending&&(a.source===m.id||a.end===m.id)))
  assert.ok(!guard.omen)
 }
})
test('Recruiting survivors leaves the market, payment schedule and credit intact after reload',()=>{
 let s=restore(),base=restore()
 connect(s)
 for(let n=1;n<=32;n++){
  if(n===7)for(const match of [s,base]){
   const village=match.villages[0],castle=match.players[village.castleId],keep=match.index.get(castle.keepId)
   const attacker=spawn(match,match.players[0],warrior(1,3),keep.x+7,keep.z)
   strike(match,attacker,keep,keep.hp*3)
   assert.ok(castle.ruined&&!castle.dead)
   assert.ok(recruitGuards(match,match.players[0],castle).ok)
   assert.ok(castle.dead&&!village.capture)
  }
  if(n===9){s=restore(s);base=restore(base)}
  step(s);step(base)
  check(s,base,0,[0])
 }
 const v=s.villages[0],market=s.index.get(v.marketId)
 assert.ok(s.players[v.castleId].dead&&market.hp>0&&v.links[0])
 assert.ok(!hostile(s,v.id,0))
})

const advance=(s,n)=>{for(let j=0;j<n;j++)step(s)}
const besieger=(s,c,team=0)=>Object.assign(spawn(s,s.players[team],warrior(1,3),c.x+7,c.z),{hp:50000,max:50000,task:'hold'})
function slay(s,attacker,target){
 strike(s,attacker,target,100000)
 assert.ok(target.dead&&target.hp===0)
}
test('Capture needs the keep and every defender, including the last hero, even when the ruin has faded',()=>{
 let s=restore(),v=s.villages[0],c=s.players[v.castleId]
 connect(s)
 connect(s,0,1)
 connect(s,1)
 const soldier=besieger(s,c),gate=s.index.get(c.keepId)
 slay(s,soldier,gate)
 for(const id of c.garrison)if(id!==c.heroId)slay(s,soldier,s.index.get(id))
 assert.ok(!v.capture&&v.links[0]&&v.links[1])
 assert.deepEqual(c.garrison,[c.heroId])
 soldier.x=s.map.bases[0].x
 soldier.z=s.map.bases[0].z
 // Skip past the normal decay period for ruins. The defenders remain.
 s.time=39.9;s.tick=399
 step(s)
 assert.ok(!s.index.has(gate.id))
 s=restore(s);v=s.villages[0];c=s.players[v.castleId]
 assert.ok(!v.capture&&c.ruined&&!c.dead&&c.victor===0&&v.links[0]&&v.links[1])
 const [owner,rival]=s.players,inc=[{...owner.inc},{...rival.inc}]
 slay(s,besieger(s,c,1),s.index.get(c.heroId))
 assert.ok(c.dead&&v.capture.team===0&&v.capture.since===s.tick)
 assert.equal(owner.inc.food,inc[0].food+10)
 assert.equal(owner.food.net,owner.inc.food)
 assert.equal(owner.inc.gold,inc[0].gold)
 assert.equal(rival.inc.gold,inc[1].gold-1)
 assert.deepEqual(v.links,{})
 assert.ok(s.villages[1].links[0],'Other markets have their own route schedules')
 assert.ok(!connectVillage(s,owner,v).ok&&!connectVillage(s,rival,v).ok)
 assert.ok(!recruitGuards(s,owner,c).ok)
 assert.equal(s.index.get(v.marketId).livery,owner.color)
 assert.equal(v.color,owner.color)
 assert.ok(!hostile(s,0,v.id)&&!hostile(s,1,v.id))
})
test('Defeating all troops first gives nothing until the keep falls, then pays exactly 10 food and 1 gold/s without a trade link',()=>{
 let s=restore()
 const v=s.villages[0],c=s.players[v.castleId],attacker=besieger(s,c,1)
 for(const id of c.garrison)slay(s,attacker,s.index.get(id))
 assert.ok(!c.dead&&!c.ruined&&!v.capture)
 s.players[1].mods.food=.8;s.players[1].mods.gold=.4
 advance(s,4)
 assert.ok(!v.capture)
 slay(s,attacker,s.index.get(c.keepId))
 assert.deepEqual(v.capture,{team:1,since:4,paid:0})
 // A twin without this one income isolates ordinary gathering and taxes.
 s=restore(s)
 let baseline=restore(s)
 delete baseline.villages[0].capture
 baseline=restore(baseline)
 for(let tick=1;tick<=34;tick++){
  step(s);step(baseline)
  if([5,10,19,21].includes(tick)){s=restore(s);baseline=restore(baseline)}
  assert.equal(s.villages[0].capture.paid,Math.floor(tick/10))
  for(const [resource,rate] of [['food',10],['gold',1]]){
   const [player,bare]=[s.players[1],baseline.players[1]]
   assert.ok(Math.abs((player.stock[resource]-bare.stock[resource])-rate*Math.floor(tick/10))<1e-6)
   assert.ok(Math.abs((player.inc[resource]-bare.inc[resource])-rate)<1e-6)
   assert.equal(s.players[0].stock[resource],baseline.players[0].stock[resource])
  }
 }
})
test('A linked market stops paying old traders and starts one production clock on capture',()=>{
 let s=restore()
 connect(s)
 connect(s,0,1)
 const v=s.villages[0],c=s.players[v.castleId]
 advance(s,7)
 const attacker=besieger(s,c)
 slay(s,attacker,s.index.get(c.keepId))
 for(const id of c.garrison)slay(s,attacker,s.index.get(id))
 assert.equal(v.capture.team,0)
 assert.deepEqual(v.links,{})
 let base=restore(s)
 delete base.villages[0].capture
 base=restore(base)
 for(let n=1;n<=24;n++){
  step(s);step(base)
  if(n===6){s=restore(s);base=restore(base)}
  check(s,base,0,[7])
  check(s,base,1,[])
  assert.ok(Math.abs(s.players[0].stock.food-base.players[0].stock.food-10*Math.floor(n/10))<1e-6)
 }
})
test('Old saves with already recruited guards never award a village retroactively',()=>{
 let s=restore()
 const v=s.villages[0],c=s.players[v.castleId]
 connect(s)
 slay(s,besieger(s,c),s.index.get(c.keepId))
 assert.ok(recruitGuards(s,s.players[0],c).ok)
 delete c.recruited;delete c.ruined;delete c.victor
 s=restore(s)
 advance(s,10)
 assert.ok(s.strongholds[0].dead&&!s.villages[0].capture)
 assert.equal(s.villages[0].links[0].paid,1)
})
test('The war chest counts delivered spoils separately from patrols, then gives way to the survivor choice',()=>{
 const s=restore(),p=s.players[0],c=s.strongholds[0],show=(confirm=false)=>strongholdPanel(s,p,c,confirm)
 assert.match(show(),/War chest<\/b> · 0 items/)
 c.warChest={spoils:[{},{}],loot:13,reagents:{flame:1,dust:2}}
 s.index.get(c.garrison[8]).lootRun={home:c.id,target:555}
 s.index.get(c.garrison[9]).lootRun={home:c.id,target:0,cargo:{spoils:[{}]}}
 assert.match(show(),/War chest<\/b> · 2 items · 13 gold · 3 materials/)
 assert.match(show(),/1 guard searching · 1 item in transit/)
 slay(s,besieger(s,c),s.index.get(c.keepId))
 assert.doesNotMatch(show(),/War chest|shPledge|shEnlist/)
 assert.match(show(),/Recruit survivors/)
 assert.match(show(true),/permanently give up capture/)
 assert.match(show(true),/shEnlist/)
 assert.doesNotMatch(strongholdPanel(s,s.players[1],c),/shRecruit/)
 assert.ok(recruitGuards(s,p,c).ok)
 assert.match(show(),/Survivors recruited/)
 assert.doesNotMatch(show(),/shRecruit|shEnlist/)
})
test('Each keep treats one soldier at exactly 1 HP per second, keeping the patient across saves and later injuries',()=>{
 let s=restore()
 const first=s.strongholds[0],second=s.strongholds[1]
 const [bow,hero,other]=[first.garrison[0],first.heroId,second.garrison[0]]
 const get=id=>s.index.get(id)
 const hurt=(id,hp)=>{get(id).hp=get(id).max-hp}
 const missing=id=>get(id).max-get(id).hp
 const panel=()=>strongholdPanel(s,s.players[0],s.strongholds[0])
 assert.match(panel(),/Medic<\/b> · 1 HP\/s · Ready/)
 hurt(bow,2.5);hurt(other,15)
 advance(s,8)
 assert.equal(missing(bow),2.5)
 assert.equal(first.patient,bow)
 assert.ok(panel().includes('Treating '+get(bow).nickname))
 hurt(hero,500)
 s=restore(s)
 step(s)
 assert.equal(missing(bow),2.5)
 step(s)
 assert.equal(missing(bow),1.5)
 assert.equal(missing(hero),500)
 assert.equal(missing(other),14)
 assert.ok(get(bow).treatedUntil>s.time)
 advance(s,10)
 assert.equal(missing(bow),.5)
 assert.equal(missing(hero),500)
 s=restore(s)
 advance(s,10)
 assert.equal(missing(bow),0)
 assert.equal(missing(hero),500)
 assert.equal(missing(other),12)
 advance(s,9)
 assert.equal(missing(hero),500)
 assert.equal(s.strongholds[0].patient,hero)
 step(s)
 assert.equal(missing(hero),499)
 assert.equal(missing(other),11)
})
test('Keep treatment releases a dead guard and stops entirely when the keep is lost',()=>{
 const s=restore(),c=s.strongholds[0],keep=s.index.get(c.keepId)
 const [bow,second]=c.garrison.map(id=>s.index.get(id))
 bow.hp-=12;second.hp-=6
 advance(s,9)
 assert.equal(c.patient,bow.id)
 const attacker=besieger(s,c)
 slay(s,attacker,bow)
 assert.equal(c.patient,undefined)
 advance(s,9)
 assert.equal(second.hp,second.max-6)
 step(s)
 assert.equal(second.hp,second.max-5)
 slay(s,attacker,keep)
 assert.ok(!c.patient&&!c.treatAt)
 assert.ok(c.ruined&&!c.dead)
 assert.doesNotMatch(strongholdPanel(s,s.players[0],c),/Medic/)
 advance(s,20)
 assert.equal(second.hp,second.max-5)
 assert.equal(bow.hp,0)
})
