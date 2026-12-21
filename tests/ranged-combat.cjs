// Run from the game directory with node --test tests/ranged-combat.cjs
// Test-only exports allow exact release/impact checks without changing the game API.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,attack,resolveShots,unitTick,warrior,worker,by,items,B,walk,dist}'+
  '\nexport * from "./combat.js"\nexport {rangedBonuses,rangedSkill} from "./ranged.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {
 start,step,saveData,attach,spawn,order,modern,fee,unqueue,warcry,attack,resolveShots,unitTick,
 warrior,worker,by,items,B,walk,dist,protection,matchup,counter,attackTiming,reachOf,
 rangedBonuses,rangedSkill,useRanged,trainRanged
}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}
const initial=saveData(start({...cfg}))
const fixture=()=>attach(JSON.parse(initial))
const reload=s=>attach(JSON.parse(saveData(s)))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' differs from '+b)
function wait(s,check,n=120){
 for(let j=0;j<n&&!check();j++)step(s)
 assert.ok(check(),'Expected action within '+n/10+' seconds')
}
// Use the empty northern plain, away from settlement and leader bonuses.
function place(s,i,team=0,z=15,x=126){
 const u=spawn(s,s.players[team],i,x,z)
 u.era=i.e||1
 return u
}
const shooter=(s,era,team=0)=>place(s,warrior(era,2),team)
const target=(s,i=warrior(1,3),z=23)=>place(s,i,1,z)
function release(s,u,v){
 const hp=v.hp,p=s.players[u.team]
 order(s,[u],v)
 attack(s,p,u,.1)
 assert.equal(u.windTarget,v.id)
 assert.ok(u.releaseAt>s.time)
 s.time=u.releaseAt
 s.tick=Math.round(10*s.time)
 attack(s,p,u,.1)
 assert.equal(v.hp,hp)
 const a=s.fx.find(t=>t.pending&&t.source===u.id)
 assert.equal(a?.end,v.id)
 return a
}
function land(s,shot){
 s.time=Math.round(10*(shot.t+shot.duration))/10
 s.tick=Math.round(10*s.time)
 resolveShots(s)
 assert.equal(shot.pending,false)
}

test('Scoped and combined casts skip dead, hidden, embarked, stale and non-ranged units',()=>{
 const s=fixture(),all=Array.from({length:8},(_,k)=>shooter(s,k+1))
 const skip=[target(s,warrior(1,2)),place(s,worker),place(s,warrior(1,3)),place(s,B[0]),
  place(s,by('ships','Longship')),place(s,by('machines','Ballista')),{...all[0]}]
 for(const status of [{dead:true},{hp:0},{hidden:true},{embarked:5},{up:5}]){
  skip.push(Object.assign(shooter(s,1),status))
 }
 const mixed=[...skip,...all,...all]
 assert.equal(useRanged(s,mixed,3).count,1)
 assert.ok(all[2].aimReady>0)
 assert.equal(useRanged(s,mixed).count,7)
 assert.ok(skip.every(u=>!u.aimReady))
 assert.equal(useRanged(s,mixed).count,0)
 const saved=reload(s)
 for(const u of all){
  const v=saved.index.get(u.id),skill=rangedSkill(items[v.def],v)
  assert.equal(v.aimEra,v.era)
  assert.equal(v.aimUntil,skill.time)
  assert.equal(v.aimReady,skill.cd)
  saved.time=v.aimUntil
  assert.ok(!rangedBonuses(items[v.def],v,saved.time).active)
  saved.time=v.aimReady-.1
  assert.equal(useRanged(saved,[v]).count,0)
  saved.time=v.aimReady
  assert.equal(useRanged(saved,[v]).count,1)
  assert.equal(v.aimReady,2*skill.cd)
 }
})

test('Upgrading an archer ends the previous active bonus but preserves its cooldown',()=>{
 const s=fixture(),p=s.players[0]
 const u=s.things.find(v=>v.team===0&&v.def===warrior(1,2).id)
 assert.equal(useRanged(s,[u],1).count,1)
 const ready=u.aimReady
 p.era=2
 assert.equal(modern(s,u),undefined)
 wait(s,()=>u.era===2)
 assert.equal(u.def,warrior(2,2).id)
 assert.ok(!rangedBonuses(items[u.def],u,s.time).active)
 assert.equal(u.aimReady,ready)
 assert.equal(useRanged(s,[u],2).count,0)
})

test('Bow, sling, crossbow, musket and rifle counters change actual projectile damage',()=>{
 const light=warrior(1,1),heavy=warrior(1,4)
 for(const [weapon,quarry,factor] of [
  [warrior(1,2),light,1.65],[by('newunits','Hellenic slinger'),light,1.35],
  [warrior(3,2),heavy,1.55],[warrior(5,2),heavy,1.35],[warrior(8,2),warrior(1,2),1.25]
 ]){
  const s=fixture(),u=place(s,weapon),v=target(s,quarry),hp=v.hp
  assert.equal(counter(u)[1],factor)
  assert.equal(matchup(u,v),factor)
  const shot=release(s,u,v)
  land(s,shot)
  close(hp-v.hp,Math.max(2,u.atk*factor-.62*protection(v,true)))
 }
})

test('Active power and armour penetration apply once at release, even across a save',()=>{
 for(const [era,power,pierce] of [[1,1.15,0],[3,1.12,.7],[5,1.2,0],[7,1,.55],[8,1.35,0]]){
  const s=fixture(),u=shooter(s,era),v=target(s),hp=v.hp
  const armour=protection(v,true)
  assert.ok(armour>0)
  assert.equal(useRanged(s,[u]).count,1)
  const a=release(s,u,v)
  const saved=reload(s),shot=saved.fx.find(f=>f.source===u.id&&f.pending)
  assert.equal(shot.hitPower,a.hitPower)
  land(saved,shot)
  close(hp-saved.index.get(v.id).hp,u.atk*power-.62*armour*(1-pierce))
  resolveShots(saved)
  close(hp-saved.index.get(v.id).hp,u.atk*power-.62*armour*(1-pierce))
 }
})

test('Range bonuses affect real hold-position attacks and expire exactly on time',()=>{
 for(const [era,boost] of [[1,1.20],[4,1.15],[7,1.25],[8,1.15]]){
  const s=fixture(),p=s.players[0],u=shooter(s,era)
  const reach=()=>reachOf(u,p,s.w,0,s.time)
  const base=reach(),v=target(s,warrior(1,3),u.z+base+1.5)
  u.task='hold';u.enemy=v.id
  attack(s,p,u,.1)
  assert.ok(!u.windTarget)
  assert.equal(useRanged(s,[u]).count,1)
  close(reach(),base*boost)
  u.enemy=v.id
  attack(s,p,u,.1)
  assert.equal(u.windTarget,v.id)
  s.time=u.aimUntil
  close(reach(),base)
 }
})

test('A posted archer can extend reach from the rampart and keep an explicit mark',()=>{
 const s=start({...cfg,defences:'stone'})
 const u=s.things.find(t=>t.team===0&&t.post&&t.phase==='watch')
 const p=s.players[0],base=reachOf(u,p,s.w,0,s.time)
 const distant=place(s,warrior(1,3),1,u.z-base-1.6,u.x)
 const tick=()=>unitTick(s,u,p,items[u.def],.1)
 tick()
 assert.ok(!u.windTarget)
 assert.equal(useRanged(s,[u],1).count,1)
 tick()
 assert.equal(u.windTarget,distant.id)
 const near=place(s,warrior(1,1),1,u.z-6,u.x)
 order(s,[u],distant)
 tick()
 assert.ok(near.hp>0)
 assert.equal(u.mark,distant.id)
 assert.equal(u.enemy,distant.id)
 assert.equal(u.phase,'watch')
})

test('Rolling Volley shortens real wind-up and recovery without speeding up Mira’s special volley',()=>{
 const s=fixture(),u=shooter(s,6),v=target(s)
 const before=attackTiming(u,s.time)
 assert.equal(useRanged(s,[u]).count,1)
 const after=attackTiming(u,s.time)
 close(after.wind,before.wind*.7)
 close(after.cycle,before.cycle*.7)
 release(s,u,v)
 close(u.delay,after.cycle)
 close(u.releaseAt-u.attackAt,Math.round(after.wind*10)/10)
 const mira=s.index.get(s.heroIds[2])
 Object.assign(mira,{x:123,z:15,era:6})
 assert.equal(useRanged(s,[mira]).count,1)
 assert.equal(warcry(s,mira),undefined)
 close(mira.releaseAt-mira.attackAt,.5)
 wait(s,()=>s.fx.some(a=>a.hero&&a.source===mira.id),18)
 const shot=s.fx.find(t=>t.hero&&t.source===mira.id)
 close(shot.hitPower,40)
})

test('Incendiary skills ignite buildings and damage a unit once per second across a save',()=>{
 for(const [era,seconds] of [[2,4],[5,6]]){
  const s=fixture(),u=shooter(s,era),v=target(s)
  assert.equal(useRanged(s,[u]).count,1)
  land(s,release(s,u,v))
  close(v.aimBurnUntil-s.time,seconds)
  assert.equal(v.aimBurnSource,u.id)
  // Stop further direct attacks while running normal simulation ticks.
  order(s,[u,v],null);u.atk=v.atk=0
  const saved=reload(s),q=saved.index.get(v.id)
  for(let j=0;j<10*seconds+5;j++)step(saved)
  close(v.hp-q.hp,2*seconds)
  const town=fixture(),archer=shooter(town,era),house=target(town,B[1])
  useRanged(town,[archer])
  land(town,release(town,archer,house))
  assert.ok(house.burn>0)
 }
})

test('A second Fire Arrow refreshes the burn without stacking damage',()=>{
 const s=fixture(),u=shooter(s,2),w=shooter(s,2),v=target(s)
 assert.equal(useRanged(s,[u,w]).count,2)
 land(s,release(s,u,v))
 const first=v.aimBurnUntil
 land(s,release(s,w,v))
 assert.ok(v.aimBurnUntil>first)
 assert.equal(v.aimBurnSource,w.id)
 const hp=v.hp
 for(const t of [u,w,v]){order(s,[t],null);t.atk=0}
 for(let j=0;j<45;j++)step(s)
 close(hp-v.hp,8)
})

test('Pinning Shot reduces movement for three seconds and then releases the target',()=>{
 const s=fixture(),u=shooter(s,4),v=target(s)
 assert.equal(useRanged(s,[u]).count,1)
 land(s,release(s,u,v))
 close(v.pinnedUntil-s.time,3)
 function distance(time){
  const from={x:v.x,z:v.z}
  s.time=time
  walk(s,s.players[1],v,{x:v.x+3,z:v.z},.1)
  const d=dist(from,v)
  Object.assign(v,from)
  return d
 }
 const slowed=distance(s.time),normal=distance(v.pinnedUntil)
 assert.ok(normal>0)
 close(slowed,normal*.65)
})

test('Automatic targeting considers counters and reach, while manual orders win',()=>{
 for(const mode of ['counter','range','manual','overkill']){
  const s=fixture(),u=shooter(s,1)
  const near=target(s,warrior(1,3),mode==='range'?u.z+u.range:21)
  const preferred=target(s,warrior(1,1),mode==='range'?u.z+u.range+2:22)
  u.task='hold'
  if(mode==='manual')order(s,[u],near)
  if(mode==='overkill'){
   const other=shooter(s,1)
   preferred.hp=1
   release(s,other,preferred)
  }
  // Align this single unit scan with the 5-tick hold interval. Do not let
  // the other archer's pending arrow land before we inspect its target.
  s.tick+=5-(s.tick+u.id)%5
  unitTick(s,u,s.players[0],items[u.def],.1)
  assert.equal(u.windTarget,mode==='counter'?preferred.id:near.id,mode)
 }
})

test('An AI shooter uses a ready skill only when starting an attack within reach',()=>{
 const s=fixture(),u=shooter(s,1,1),v=place(s,warrior(1,3),0,40)
 order(s,[u],v)
 attack(s,s.players[1],u,.1)
 assert.ok(!u.aimReady&&!u.windTarget)
 v.z=u.z+7
 u.cd=1
 attack(s,s.players[1],u,.1)
 assert.ok(!u.aimReady&&!u.windTarget)
 u.cd=0
 attack(s,s.players[1],u,.1)
 assert.equal(u.windTarget,v.id)
 assert.equal(u.aimEra,1)
 assert.equal(u.aimReady,s.time+26)
})

test('The trainer honours building preference, queue load, costs and population limits',()=>{
 const s=fixture(),p=s.players[0],bow=warrior(1,2)
 const a=s.things.find(v=>v.team===0&&v.def===B[26].id),b=place(s,B[26])
 const before={...p.stock},cost=fee(p,bow)
 assert.equal(trainRanged(s,p,2).count,0)
 assert.equal(trainRanged(s,p,1,b).count,1)
 assert.equal(a.queue.length,0)
 assert.equal(b.queue[0].def,bow.id)
 for(const [key,n] of Object.entries(cost))assert.equal(p.stock[key],before[key]-n)
 assert.equal(trainRanged(s,p,1).count,1)
 assert.equal(a.queue[0].def,bow.id)
 assert.equal(trainRanged(s,p,1,b).count,1)
 assert.equal(b.queue.length,2)
 unqueue(s,b);unqueue(s,b);unqueue(s,a)
 assert.deepEqual(p.stock,before)
 p.cap=p.pop+p.queued
 assert.equal(trainRanged(s,p,1).count,0)
 assert.deepEqual(p.stock,before)
 p.cap+=10
 p.stock.food=0
 assert.equal(trainRanged(s,p,1).count,0)
 assert.equal(a.queue.length+b.queue.length,0)
})

test('Archery ranges queue and refund the correct soldier for each era',()=>{
 const s=fixture(),p=s.players[0],range=place(s,B[27])
 const initialStock={...p.stock},queued=p.queued
 for(let era=1;era<=8;era++){
  range.era=p.era=era
  const i=warrior(era,2)
  const result=trainRanged(s,p,era,range)
  assert.equal(result.count,1,result.note)
  assert.equal(range.queue.length,1)
  const q=range.queue[0]
  assert.equal(q.def,i.id)
  assert.equal(q.duration,i.seconds)
  assert.deepEqual(q.cost,fee(p,i))
  assert.equal(p.queued,queued+i.pop)
  unqueue(s,range)
  assert.equal(p.queued,queued)
  assert.deepEqual(p.stock,initialStock)
 }
})

test('A later realm needs a matching older facility to train an earlier archer',()=>{
 const s=fixture(),p=s.players[0],a=s.things.find(v=>v.team===0&&v.def===B[26].id)
 p.era=3
 a.era=3
 assert.equal(trainRanged(s,p,1).count,0)
 const old=place(s,B[26])
 assert.equal(old.era,1)
 assert.equal(trainRanged(s,p,1).count,1)
 assert.equal(old.queue[0].def,warrior(1,2).id)
 const last=s.id
 wait(s,()=>!old.queue.length)
 const archer=s.things.find(u=>u.id>last&&u.def===warrior(1,2).id&&u.team===0)
 assert.ok(archer)
 assert.equal(archer.era,1)
 assert.equal(useRanged(s,[archer],1).count,1)
 assert.equal(archer.aimEra,1)
})
