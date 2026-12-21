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
  '\nexport {connectVillage} from "./villages.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,warrior,canFight,hostile,provoke,strike,order,connectVillage}=mod.exports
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
test('Conquering a nearby castle leaves the market, payment schedule and credit intact after reload',()=>{
 let s=restore(),base=restore()
 connect(s)
 for(let n=1;n<=32;n++){
  if(n===7)for(const match of [s,base]){
   const village=match.villages[0],castle=match.players[village.castleId],keep=match.index.get(castle.keepId)
   const attacker=spawn(match,match.players[0],warrior(1,3),keep.x+7,keep.z)
   strike(match,attacker,keep,keep.hp*3)
   assert.ok(castle.dead)
  }
  if(n===9){s=restore(s);base=restore(base)}
  step(s);step(base)
  check(s,base,0,[0])
 }
 const v=s.villages[0],market=s.index.get(v.marketId)
 assert.ok(s.players[v.castleId].dead&&market.hp>0&&v.links[0])
 assert.ok(!hostile(s,v.id,0))
})
