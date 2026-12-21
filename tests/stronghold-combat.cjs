// node --test tests/stronghold-combat.cjs
// Exercise the real world, fixed-step combat, treaties, missiles and save format.
// Expose the simulator's internal spawn helper only in this test bundle.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,worker,warrior,by,canFight,hostile,strike,YEAR}'+
  '\nexport {pledge,loyalty} from "./stronghold.js"'+
  '\nexport {clanTreaty} from "./viking-peace.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,worker,warrior,by,canFight,hostile,strike,order,YEAR,pledge,loyalty,clanTreaty}=mod.exports
const cfg={mapScale:2,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:5,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0,strongholdCount:1,strongholdHP:'random'}
const initial=saveData(start({...cfg}))
const restore=s=>attach(JSON.parse(s?saveData(s):initial))
const defenders=(s,c)=>s.things.filter(u=>u.kind==='u'&&u.team===c.id&&u.hp>0)
const pending=(s,c,u)=>s.fx.filter(a=>a.pending&&a.team===c.id&&a.end===u.id)
function advance(s,n,check){
 for(let i=0;i<n;i++){step(s);check?.()}
}
function until(s,success,n,reason){
 for(let i=0;i<n&&!success();i++)step(s)
 assert.ok(success(),reason+' at '+s.time+' seconds')
}
// Distances are measured between the unit centre and the nearest point of
// the square keep. A 6-8-10 triangle also exercises both axes at a corner.
function place(s,c,team,offset,def=worker){
 const [dx,dz]=offset
 const u=spawn(s,s.players[team],def,c.x+dx,c.z+dz)
 return Object.assign(u,{hp:50000,max:50000,task:'hold'})
}
function pay(s,c,p=s.players[0]){
 p.stock.gold=1000
 const result=pledge(s,p,c)
 assert.equal(result.ok,true,result.note)
 assert.equal(p.stock.gold,0)
 assert.equal(c.patron,p.id)
 assert.equal(loyalty(s,c),YEAR)
}
test('Zero through four independent keeps have separate teams, defenders and selected health',()=>{
 for(const [count,hp] of [25000,25000,37500,50000,'random'].entries()){
  const s=start({...cfg,strongholdCount:count,strongholdHP:hp,foes:3,vikingCount:1})
  assert.equal(s.strongholds.length,count)
  assert.equal(s.players.length,4)
  assert.equal(new Set(s.strongholds.map(c=>c.id)).size,count)
  for(const [n,c] of s.strongholds.entries()){
   assert.equal(c.id,-101-n)
   assert.equal(s.players[c.id],c)
   assert.ok(c.stronghold&&!c.dead&&c.name)
   assert.ok(Number.isInteger(c.style)&&c.style>=0&&c.style<=3)
   const keep=s.index.get(c.keepId)
   assert.ok(keep.stronghold&&keep.kind==='b'&&keep.team===c.id)
   assert.deepEqual([keep.x,keep.z],[c.x,c.z])
   assert.equal(keep.hp,keep.max)
   if(hp==='random')assert.ok(keep.max>=25000&&keep.max<=50000)
   else assert.equal(keep.max,hp)
   const troops=defenders(s,c)
   assert.ok(troops.some(u=>u.rampart>0))
   assert.ok(troops.every(u=>u.station&&u.nickname&&u.livery))
   assert.equal(loyalty(s,c),0)
  }
  advance(s,3)
  const copy=restore(s)
  assert.equal(copy.strongholds.length,count)
  for(const c of copy.strongholds){
   assert.equal(copy.players[c.id],c)
   assert.equal(copy.index.get(c.keepId).hp,s.index.get(c.keepId).hp)
   assert.deepEqual(defenders(copy,c).map(v=>v.id),defenders(s,c).map(v=>v.id))
  }
 }
})
for(const [label,outside,edge,team,def] of [
 ['a worker at a straight wall',[15.41,0],[15.4,0],0,worker],
 ['a rival worker at the corner',[11.41,13.4],[11.4,13.4],1,worker],
 ['an unarmed siege ladder',[-15.41,0],[-15.4,0],0,by('machines','Ladder')]
]){
 test('A free keep engages '+label+' only within 10 metres',()=>{
  const s=restore(),c=s.strongholds[0],keep=s.index.get(c.keepId)
  const u=place(s,c,team,outside,def)
  assert.ok(hostile(s,c.id,team)&&hostile(s,team,c.id))
  advance(s,22,()=>assert.equal(pending(s,c,u).length,0))
  assert.equal(u.hp,u.max)
  u.x=c.x+edge[0];u.z=c.z+edge[1]
  assert.ok(canFight(s,keep,u))
  until(s,()=>pending(s,c,u).length,35,'No volley at exactly 10 m')
  until(s,()=>u.hp<u.max,22,'Volley failed to hit')
  u.x=c.x+outside[0];u.z=c.z+outside[1]
  advance(s,20)
  const hp=u.hp
  advance(s,20,()=>assert.equal(pending(s,c,u).length,0))
  assert.equal(u.hp,hp)
 })
}
test('Rampart defenders fire and the keep responds at close quarters, ignoring hidden or embarked visitors',()=>{
 const s=restore(),c=s.strongholds[0],keep=s.index.get(c.keepId)
 const hidden=Object.assign(place(s,c,0,[6,0]),{hidden:true})
 const boarded=Object.assign(place(s,c,0,[6,1]),{embarked:keep.id})
 advance(s,20)
 assert.equal(hidden.hp,hidden.max)
 assert.equal(boarded.hp,boarded.max)
 const target=place(s,c,0,[6.2,-1])
 let bow=false,bolt=false,oil=false,burning=false
 const troops=defenders(s,c)
 advance(s,50,()=>{
  for(const a of pending(s,c,target)){
   const source=s.index.get(a.source)
   if(source.rampart>0&&source.action==='attack')bow=true
   if(source===keep&&a.ballista&&a.t===keep.boltAt)bolt=true
   if(source===keep&&a.oil&&a.t===keep.oilAt)oil=true
  }
  if(target.pinnedUntil>s.time&&target.aimBurnSource===keep.id)burning=true
 })
 assert.ok(bow,'A rampart shooter should release a missile')
 assert.ok(bolt&&oil,'The keep should use both bolts and oil')
 assert.ok(target.hp<target.max)
 assert.equal(hidden.hp,hidden.max)
 assert.equal(boarded.hp,boarded.max)
 for(const u of troops.filter(u=>u.rampart)){
  assert.equal(u.x,u.station.x)
  assert.equal(u.z,u.station.z)
 }
 assert.ok(burning,'Oil should slow and burn')
})
test('Ground wardens meet an incursion, disengage at the boundary and return to individual stations',()=>{
 const s=restore(),c=s.strongholds[0],attacker=place(s,c,0,[0,15.2],warrior(5,3))
 const troops=defenders(s,c).filter(u=>!u.rampart)
 const offset=u=>Math.hypot(u.x-u.station.x,u.z-u.station.z)
 assert.ok(troops.some(u=>u.hero)&&troops.some(u=>!u.hero))
 until(s,()=>troops.every(u=>offset(u)>2&&u.action==='attack'),55,'No coordinated defence')
 attacker.z=c.z+16.5
 until(s,()=>troops.every(u=>offset(u)<.5&&u.action==='watch'),60,'Guards never resumed their posts')
 assert.equal(pending(s,c,attacker).length,0)
 assert.ok(!c.intruders.length)
})
test('Pledges require Epoch V and 1,000 treasury gold, with no second payment or hostile takeover',()=>{
 const s=restore(),c=s.strongholds[0],[p,rival]=s.players
 p.era=4;p.stock.gold=2000
 assert.equal(pledge(s,p,c).ok,false)
 assert.equal(p.stock.gold,2000)
 p.era=5;p.stock.gold=999
 assert.equal(pledge(s,p,c).ok,false)
 assert.equal(p.stock.gold,999)
 assert.equal(loyalty(s,c),0)
 pay(s,c)
 for(const bidder of [p,rival]){
  bidder.stock.gold=2000
  assert.equal(pledge(s,bidder,c).ok,false)
  assert.equal(bidder.stock.gold,2000)
  assert.equal(c.patron,p.id)
  assert.equal(loyalty(s,c),YEAR)
 }
})
test('Signing during a real volley cancels its pending hit, including after loading a save',()=>{
 const s=restore(),c=s.strongholds[0],u=place(s,c,0,[14,0])
 until(s,()=>pending(s,c,u).length,30,'No projectile to interrupt')
 const copy=restore(s),castle=copy.strongholds[0],keep=copy.index.get(c.keepId),visitor=copy.index.get(u.id)
 assert.ok(pending(copy,castle,visitor).length)
 pay(copy,castle)
 assert.equal(pending(copy,castle,visitor).length,0)
 assert.ok(!canFight(copy,keep,visitor)&&!canFight(copy,visitor,keep))
 const signed=restore(copy),paid=signed.strongholds[0],friendly=signed.index.get(visitor.id)
 const rival=place(signed,paid,1,[-12,0])
 advance(signed,40)
 assert.equal(friendly.hp,visitor.hp)
 assert.ok(rival.hp<rival.max)
 assert.equal(paid.patron,0)
 assert.equal(loyalty(signed,paid),YEAR-4)
})
test('A pledge also stops incoming shots and clears the patron’s attack order',()=>{
 const s=restore(),c=s.strongholds[0],keep=s.index.get(c.keepId)
 const shooter=place(s,c,0,[-10,0],warrior(5,2))
 order(s,[shooter],keep)
 assert.equal(shooter.task,'attack')
 const incoming=()=>s.fx.some(a=>a.pending&&a.source===shooter.id&&a.end===keep.id)
 until(s,incoming,40,'No shot released against an independent keep')
 const before=keep.hp
 pay(s,c)
 assert.ok(!incoming())
 assert.notEqual(shooter.task,'attack')
 order(s,[shooter],keep)
 assert.notEqual(shooter.task,'attack')
 advance(s,30)
 assert.equal(keep.hp,before)
 assert.equal(c.patron,0)
})
test('A pledge obeys neutral and enemy relationships, stays local, and leaves other keeps independent',()=>{
 const s=start({...cfg,foes:3,strongholdCount:2,vikingCount:1})
 const [c,other]=s.strongholds,keep=s.index.get(c.keepId),clan=s.vikings
 clan.active=true
 pay(s,c)
 assert.ok(hostile(s,c.id,clan.id))
 s.players[0].stock.gold=1000
 assert.ok(clanTreaty(s,clan).ok)
 const guest=place(s,c,clan.id,[11,0])
 const foe=place(s,c,3,[-10,0])
 const far=place(s,c,1,[17,0])
 const neutral=place(s,c,s.towns[0].id,[0,-11])
 assert.ok(!canFight(s,keep,guest)&&!canFight(s,keep,neutral))
 assert.ok(canFight(s,keep,foe))
 assert.ok(hostile(s,other.id,0))
 advance(s,35)
 assert.equal(guest.hp,guest.max)
 assert.equal(neutral.hp,neutral.max)
 assert.equal(far.hp,far.max)
 assert.ok(foe.hp<foe.max)
})
test('Exactly one game year after payment the former patron is vulnerable and a rival can pledge',()=>{
 const s=restore(),c=s.strongholds[0]
 advance(s,37)
 pay(s,c)
 const end=s.time+YEAR
 const copy=restore(s),fort=copy.strongholds[0]
 copy.tick=Math.round(10*end)-2
 step(copy)
 assert.ok(loyalty(copy,fort)>0)
 assert.ok(!hostile(copy,fort.id,0))
 step(copy)
 assert.equal(copy.time,end)
 assert.equal(loyalty(copy,fort),0)
 assert.ok(hostile(copy,fort.id,0))
 const visitor=place(copy,fort,0,[12,0])
 until(copy,()=>visitor.hp<visitor.max,36,'Former patron remained protected')
 pay(copy,fort,copy.players[1])
 assert.ok(hostile(copy,fort.id,0)&&!hostile(copy,fort.id,1))
})
test('A destroyed keep cannot be bought or resurrected by saving',()=>{
 const s=restore(),c=s.strongholds[0],keep=s.index.get(c.keepId)
 const attacker=place(s,c,0,[7,0],warrior(5,3))
 strike(s,attacker,keep,keep.hp*3)
 advance(s,2)
 assert.ok(c.ruined&&!c.dead)
 assert.equal(keep.kind,'ruin')
 const copy=restore(s),fallen=copy.strongholds[0]
 assert.ok(fallen.ruined&&!fallen.dead)
 assert.equal(defenders(copy,fallen).length,11)
 assert.ok(defenders(copy,fallen).every(u=>!u.rampart&&u.lift===0))
 const visitor=copy.index.get(attacker.id),before=visitor.hp
 until(copy,()=>visitor.hp<before,40,'Garrison stopped fighting when the keep fell')
 assert.ok(!pending(copy,fallen,visitor).some(a=>a.source===keep.id),'The keep cannot fire after destruction')
 copy.players[0].stock.gold=2000
 assert.equal(pledge(copy,copy.players[0],fallen).ok,false)
 assert.equal(copy.players[0].stock.gold,2000)
})
test('A pledge preserves the attack and flying arrows of a third-party besieger',()=>{
 const s=restore(),c=s.strongholds[0],keep=s.index.get(c.keepId)
 const rival=place(s,c,1,[-10,0],warrior(5,2))
 order(s,[rival],keep)
 const incoming=()=>s.fx.some(a=>a.pending&&a.source===rival.id&&a.end===keep.id)
 until(s,incoming,40,'No enemy arrow')
 const before=keep.hp
 pay(s,c)
 assert.ok(incoming())
 assert.equal(rival.task,'attack')
 until(s,()=>keep.hp<before,15,'The existing enemy arrow was cancelled')
})
test('Melee troops make contact at both the front wall and a projecting corner',()=>{
 for(const offset of [[0,13],[-10,10]]){
  const s=restore(),c=s.strongholds[0],keep=s.index.get(c.keepId)
  for(const u of defenders(s,c))u.hp=0
  const v=place(s,c,0,offset,warrior(5,1))
  assert.ok(v.range<=4)
  order(s,[v],keep)
  until(s,()=>keep.hp<keep.max,110,'Melee could not reach the wall')
 }
})
