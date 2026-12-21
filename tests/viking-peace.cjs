const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,ignite,warrior,items,canFight,hostile,order as command,provoke,resolveShots,recoverLoot,mintTest}'+
  '\nimport {mint as mintTest} from "./treasure.js"\nexport * from "./viking-peace.js"\nexport {YEAR} from "./caldera.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,destroy,ignite,warrior,canFight,hostile,command,provoke,resolveShots,recoverLoot,
 clanTreaty,treatyStatus,YEAR,mintTest}=mod.exports
const original=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:4,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:2}))
const restore=(s)=>attach(JSON.parse(s?saveData(s):original))
const pass=(s,t)=>{s.tick=Math.round(10*t)-1;step(s)}
const sign=(s,gold=1000)=>{
 s.players[0].stock.gold=gold
 assert.equal(clanTreaty(s,s.vikings).ok,true)
}
test('Viking peace requires Epoch IV, 1,000 treasury gold and the selected living clan',()=>{
 const s=restore(),clan=s.vikings,p=s.players[0]
 p.era=3;p.stock.gold=1000
 assert.equal(treatyStatus(s,clan).available,false)
 assert.equal(clanTreaty(s,clan).ok,false)
 p.era=4;p.stock.gold=999
 assert.equal(clanTreaty(s,clan).ok,false)
 assert.equal(clanTreaty(s,s.towns[0]).ok,false)
 assert.equal(clanTreaty(s,{...clan}).ok,false)
 assert.equal(p.stock.gold,999)
 const before=clan.stock.gold
 sign(s,2000)
 assert.equal(clan.stock.gold,before+1000)
 assert.equal(clanTreaty(s,clan).ok,false)
 assert.equal(p.stock.gold,1000)
 assert.equal(clan.treaty.auto,false)
 assert.equal(treatyStatus(s,clan).remaining,YEAR/4)
 assert.equal(treatyStatus(s,clan.others[0]).active,false)
})
test('Peace immediately stops combat and missiles, leaving other opponents and clans at war',()=>{
 const s=restore(),c=s.vikings,d=c.others[0],player=s.players[0]
 const hall=s.index.get(c.hallId),unit=s.index.get(s.heroId)
 c.active=d.active=true
 command(s,[unit],hall)
 assert.equal(unit.task,'attack')
 const a={pending:true,end:unit.id,source:hall.id,team:c.id,victimTeam:0,t:0,duration:.5,hitPower:99}
 s.fx.push(a)
 c.pendingVoyage={target:0,wave:1}
 sign(s)
 assert.ok(!a.pending&&!c.pendingVoyage)
 assert.equal(unit.task,'idle')
 assert.equal(canFight(s,hall,unit),false)
 assert.equal(canFight(s,unit,hall),false)
 assert.equal(hostile(s,c.id,1),true)
 assert.equal(hostile(s,0,d.id),true)
 assert.ok(provoke(s,c,0))
 command(s,[unit],hall)
 assert.equal(unit.task,'idle')
 const hp=unit.hp
 s.time=1;resolveShots(s)
 assert.equal(unit.hp,hp)
 assert.equal(player.stock.gold,0)
})
test('One season starts upon payment and optional renewals charge exactly once across saves',()=>{
 const s=restore()
 pass(s,42.3)
 sign(s,3000)
 const c=s.vikings
 const ends=c.treaty.until
 assert.equal(ends,42.3+YEAR/4)
 assert.equal(clanTreaty(s,c,true).ok,true)
 const copy=restore(s),clan=copy.vikings
 pass(copy,ends-.1)
 assert.equal(copy.players[0].stock.gold,2000)
 pass(copy,ends)
 assert.equal(copy.players[0].stock.gold,1000)
 assert.equal(clan.treaty.until,ends+YEAR/4)
 step(copy)
 assert.equal(copy.players[0].stock.gold,1000)
 const insufficient=restore(copy)
 insufficient.players[0].stock.gold=999
 pass(insufficient,clan.treaty.until)
 assert.equal(insufficient.vikings.treaty,undefined)
 assert.equal(insufficient.players[0].stock.gold,999)
 assert.equal(clanTreaty(copy,clan,true).ok,true)
 pass(copy,clan.treaty.until)
 assert.equal(clan.treaty,undefined)
 assert.equal(copy.players[0].stock.gold,1000)
})
test('Winter raid skips a protected player and attacks a rival',()=>{
 const s=restore(),c=s.vikings
 pass(s,c.nextRaid-.8)
 sign(s)
 pass(s,c.nextRaid)
 assert.equal(c.target,1)
 assert.ok(s.things.some(v=>v.team===c.id&&v.wave&&v.raidTarget===1))
 assert.ok(!hostile(s,0,c.id))
})
test('Burning capital leaves a single recoverable weapon, artifact, stone and crystal cache after clan defeat',()=>{
 const s=restore(),c=s.vikings,h=s.index.get(c.hallId)
 const archer=spawn(s,s.players[0],warrior(4,2),h.x,h.z)
 archer.bag=Array.from({length:11},()=>mintTest(s,'crystal'))
 archer.autoEquip=false
 ignite(s,h,1,18)
 h.hp=.001
 step(s)
 assert.ok(c.dead)
 const drop=s.drops.find(v=>v.hoard)
 assert.equal(drop.spoils.length,4)
 assert.ok(drop.spoils.some(v=>v.aura&&v.element&&v.quality===3))
 assert.ok(drop.spoils.some(v=>v.origin.startsWith('Artifact')))
 assert.ok(drop.spoils.some(v=>v.key.startsWith('immortal')))
 destroy(s,h,archer)
 assert.equal(s.drops.filter(v=>v.hoard).length,1)
 recoverLoot(s,s.players[0],archer,drop)
 assert.equal(drop.spoils.length,3)
 const copy=restore(s),u=copy.index.get(archer.id),v=copy.index.get(drop.id)
 assert.deepEqual(v.spoils,drop.spoils)
 u.bag.splice(0,3)
 recoverLoot(copy,copy.players[0],u,v)
 assert.ok(!copy.index.has(drop.id))
 assert.equal(u.bag.length,12)
 assert.equal(new Set(u.bag.map(t=>t.id)).size,12)
})
test('Only completed burning Viking buildings drop clan treasure and the roll persists',()=>{
 const s=restore(),clan=s.vikings
 destroy(s,s.index.get(clan.towers[0].id))
 assert.equal(s.drops.length,0)
 const copy=restore(s)
 for(const state of [s,copy]){
  const h=state.index.get(clan.towers[1].id)
  ignite(state,h,1,15);destroy(state,h)
  assert.ok(state.drops[0].spoils.length>0)
 }
 assert.deepEqual(s.drops,copy.drops)
})
