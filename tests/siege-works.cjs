// node --test tests/siege-works.cjs
// Test the command and actual simulator together, including save data in
// mid-flight. Only expose fixture creation helpers in this in-memory bundle.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,B,items,worker}'+
  '\nexport {isBatterySite,batteryOptions,fitBattery} from "./siege-works.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,destroy,B,items,worker,isBatterySite,batteryOptions,fitBattery}=mod.exports
const initial=saveData(start({mapScale:2,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:5,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0,strongholdCount:1,strongholdHP:'random'}))
const reload=s=>attach(JSON.parse(s?saveData(s):initial))
function fixture(type=44,complete=true){
 const s=reload(),p=s.players[0]
 for(const key in p.stock)p.stock[key]=10000
 // A quiet test frontage, beyond the starting manor, armies and keeps.
 const b=Object.assign(spawn(s,p,B[type],42,240),{angle:0,span:5.6})
 const workshop=complete?spawn(s,p,B[29],52,238):null
 return {s,p,b,workshop}
}
const quote=({s,p,b},key)=>batteryOptions(s,p,b).find(a=>a.key===key)
function fit(ctx,key){
 const {s,p,b}=ctx,q=quote(ctx,key)
 assert.ok(q&&q.name&&q.detail&&q.cost,'Missing option '+key)
 assert.equal(q.reason,'',key+' locked: '+q.reason)
 const expected={...p.stock}
 for(const [resource,n] of Object.entries(q.cost))expected[resource]-=n
 const result=fitBattery(s,p,b,key)
 assert.equal(result.ok,true,result.note)
 assert.ok(result.note)
 assert.deepEqual(p.stock,expected,'The deducted cost must match the displayed price')
}
function reject({s,p,b},key){
 const stock={...p.stock},before=JSON.stringify(b)
 const result=fitBattery(s,p,b,key)
 assert.equal(result.ok,false,'Unexpectedly accepted '+key)
 assert.ok(result.note)
 assert.deepEqual(p.stock,stock)
 assert.equal(JSON.stringify(b),before,'A failed order must not alter the defence')
}
function advance(s,n){
 for(let i=0;i<n;i++)step(s)
}
function until(s,success,n,reason){
 for(let i=0;i<n&&!success();i++)step(s)
 assert.ok(success(),reason+' at '+s.time+' seconds')
}
function target({s,b},distance,team=1,across=0){
 const u=spawn(s,s.players[team],worker,b.x+across,b.z-distance)
 return Object.assign(u,{task:'hold',atk:0,hp:50000,max:50000})
}
const shots=(s,b)=>s.fx.filter(a=>a.pending&&a.source===b.id)

test('Only defensive buildings, castles and fortified manors accept a battery',()=>{
 const ctx=fixture(),{s,p,b}=ctx
 for(const i of [42,43,44,45,46,47,48,49,50,51,56].map(k=>B[k]).concat(items.filter(i=>i.s==='castles'))){
  assert.ok(isBatterySite({...b,def:i.id}),i.title)
 }
 const manor=s.things.find(v=>v.team===p.id&&v.def===B[0].id)
 assert.ok(!isBatterySite(manor))
 assert.ok(isBatterySite({...manor,keep:true}))
 for(const invalid of [ctx.workshop,manor,target(ctx,5,0),s.index.get(s.strongholds[0].keepId),s.index.get(s.villages[0].marketId)]){
  assert.ok(!isBatterySite(invalid))
  reject({...ctx,b:invalid},'ballista')
 }
})
test('Only the live owner may fit a completed defence, and failed orders cost nothing',()=>{
 const ctx=fixture(),{s,p,b}=ctx
 reject({...ctx,p:s.players[1]},'ballista')
 reject({...ctx,p:{...p}},'ballista')
 reject({...ctx,b:{...b}},'ballista')
 reject(ctx,'unknown')
 b.site=.5
 reject(ctx,'ballista')
 b.site=0
 const q=quote(ctx,'ballista')
 const [resource,n]=Object.entries(q.cost).find(([,cost])=>cost>0)
 p.stock[resource]=n-1
 assert.ok(quote(ctx,'ballista').reason)
 reject(ctx,'ballista')
 p.stock[resource]=n
 fit(ctx,'ballista')
 assert.equal(p.stock[resource],0)
 p.stock[resource]=n
 reject(ctx,'ballista')
 destroy(s,b)
 reject(ctx,'firepot')
})
test('A workshop must belong to the owner and be finished. Its loss locks refits but leaves the weapon firing',()=>{
 const ctx=fixture(44,false),{s,p,b}=ctx
 spawn(s,s.players[1],B[29],63,230)
 const workshop=spawn(s,p,B[29],52,238)
 workshop.site=.999
 assert.ok(quote(ctx,'ballista').reason)
 reject(ctx,'ballista')
 workshop.site=0
 fit(ctx,'ballista')
 destroy(s,workshop)
 assert.ok(quote(ctx,'frost').reason)
 reject(ctx,'frost')
 reject(ctx,'firepot')
 const victim=target(ctx,12)
 until(s,()=>victim.hp<victim.max,60,'An installed weapon stopped working')
 fit(ctx,'dismantle')
 assert.ok(!b.emplacement)
})
test('A newly blocked bastion footprint is rejected at confirmation without replacing the mounted weapon',()=>{
 const ctx=fixture(),{s,p,b}=ctx
 fit(ctx,'ballista')
 assert.equal(quote(ctx,'bastion').reason,'')
 const house=spawn(s,p,B[1],b.x,b.z)
 // This house clears the existing wall but not the wider tower.
 house.z+=house.r+1.8
 assert.ok(quote(ctx,'bastion').reason)
 reject(ctx,'bastion')
 destroy(s,house)
 fit(ctx,'bastion')
 assert.equal(b.emplacement,'ballista')
})
for(const type of [44,51]){
 test(B[type].title+' gains one permanent bastion without erasing prior damage',()=>{
  const ctx=fixture(type),{s,b}=ctx
  b.hp-=351
  const {id,max,hp,span,angle}=b
  fit(ctx,'bastion')
  assert.equal(b.def,B[51].id)
  assert.ok(b.bastion)
  assert.deepEqual([b.id,b.max,b.hp,b.span,b.angle],[id,max+1400,hp+1400,span,angle])
  reject(ctx,'bastion')
  const copy=reload(s),saved=copy.index.get(id)
  assert.ok(saved.bastion&&saved.def===B[51].id)
  assert.equal(saved.max-saved.hp,351)
  reject({s:copy,p:copy.players[0],b:saved},'bastion')
 })
}
test('Mounts replace one another, reset the ammunition and dismantle without leaving a firing wall',()=>{
 const ctx=fixture(),{s,b}=ctx
 reject(ctx,'frost')
 fit(ctx,'ballista')
 assert.equal(b.emplacement,'ballista')
 assert.equal(b.ammo,'iron')
 fit(ctx,'frost')
 assert.equal(b.ammo,'frost')
 reject(ctx,'frost')
 fit(ctx,'firepot')
 assert.equal(b.emplacement,'firepot')
 assert.equal(b.ammo,'fire')
 fit(ctx,'iron')
 assert.equal(b.ammo,'iron')
 fit(ctx,'oil')
 assert.equal(b.emplacement,'oil')
 assert.equal(b.ammo,'fire')
 reject(ctx,'frost')
 fit(ctx,'dismantle')
 assert.ok(!b.emplacement)
 const visitor=target(ctx,2)
 advance(s,60)
 assert.equal(visitor.hp,visitor.max)
 assert.equal(shots(s,b).length,0)
})
test('A ballista fires only at enemies and the pending frost bolt survives a mid-flight save',()=>{
 const ctx=fixture(),{s,b}=ctx
 fit(ctx,'ballista')
 fit(ctx,'frost')
 const friend=target(ctx,2,0),neutral=target(ctx,4,s.towns[0].id)
 const hidden=Object.assign(target(ctx,6),{hidden:true})
 const boarded=Object.assign(target(ctx,7),{embarked:b.id})
 advance(s,15)
 assert.equal(shots(s,b).length,0)
 const enemy=target(ctx,12)
 until(s,()=>shots(s,b).length>0,36,'No frost bolt')
 const [bolt]=shots(s,b)
 assert.equal(bolt.battery,'ballista')
 assert.equal(bolt.end,enemy.id)
 assert.ok(bolt.ballista&&bolt.slow)
 // The next load must not rewrite a projectile already on its way.
 fit(ctx,'iron')
 const copy=reload(s),saved=copy.index.get(b.id),victim=copy.index.get(enemy.id)
 assert.equal(saved.emplacement,'ballista')
 assert.equal(saved.ammo,'iron')
 assert.equal(shots(copy,saved).length,1)
 until(copy,()=>victim.hp<victim.max,12,'Saved missile never hit')
 assert.ok(victim.pinnedUntil>=copy.time+2.9)
 assert.ok(!victim.aimBurnUntil)
 assert.equal(shots(copy,saved).length,0,'Changing ammunition cannot bypass the reload time')
 for(const u of [friend,neutral,hidden,boarded])assert.equal(copy.index.get(u.id).hp,u.max)
})
test('Switching to fire burns on impact and continues to damage between ballista shots',()=>{
 const ctx=fixture(),{s,b}=ctx
 fit(ctx,'ballista')
 fit(ctx,'fire')
 const victim=target(ctx,11)
 until(s,()=>victim.hp<victim.max,40,'No fire hit')
 assert.equal(victim.aimBurnSource,b.id)
 assert.ok(victim.aimBurnUntil>=s.time+3.9)
 const first=victim.hp
 advance(s,9)
 assert.equal(victim.hp,first)
 step(s)
 assert.ok(victim.hp<first,'The first burning tick should land after a full second')
})
test('A mangonel splashes nearby enemies but spares friends at the point of impact',()=>{
 const ctx=fixture(),{s,b}=ctx
 fit(ctx,'firepot')
 const victim=target(ctx,10),second=target(ctx,10,1,1.3),friend=target(ctx,10,0,-.8)
 const hidden=Object.assign(target(ctx,10,1,.6),{hidden:true})
 const aboard=Object.assign(target(ctx,10,1,.9),{embarked:b.id})
 until(s,()=>shots(s,b).length>0,56,'No mangonel shot')
 const [shot]=shots(s,b)
 assert.equal(shot.battery,'firepot')
 assert.ok(shot.heavy&&shot.splash)
 until(s,()=>victim.hp<victim.max,20,'Mangonel failed to hit')
 assert.ok(second.hp<second.max)
 assert.ok(victim.aimBurnUntil>s.time&&second.aimBurnUntil>s.time)
 for(const u of [friend,hidden,aboard]){
  assert.equal(u.hp,u.max)
  assert.ok(!u.aimBurnUntil)
 }
})
test('Hot oil covers at most six close enemies, igniting and slowing them without hitting nearby friends',()=>{
 const ctx=fixture(),{s,b}=ctx
 fit(ctx,'oil')
 const friend=target(ctx,2,0),far=target(ctx,7)
 const crowd=Array.from({length:7},(_,i)=>target(ctx,2.1,1,(i-3)*.82))
 until(s,()=>shots(s,b).length>0,60,'No oil volley')
 const volley=shots(s,b)
 assert.equal(volley.length,6)
 assert.equal(new Set(volley.map(a=>a.end)).size,6)
 assert.ok(volley.every(a=>a.battery==='oil'&&a.oil))
 advance(s,8)
 const hit=crowd.filter(u=>u.hp<u.max)
 assert.equal(hit.length,6)
 assert.ok(hit.every(u=>u.pinnedUntil>s.time&&u.aimBurnUntil>s.time))
 for(const u of [friend,far])assert.equal(u.hp,u.max)
})
test('Iron bolts do double damage against siege engines and never hit a captured target',()=>{
 const ctx=fixture(),{s,b}=ctx
 fit(ctx,'ballista')
 target(ctx,5)
 const ram=spawn(s,s.players[1],items.find(i=>i.s==='machines'&&i.n==='Ram'),b.x,b.z-10)
 ram.task='hold'
 until(s,()=>shots(s,b).length>0,36,'No siege shot')
 const [bolt]=shots(s,b)
 assert.equal(bolt.end,ram.id)
 assert.equal(bolt.hitPower,132)
 const hp=ram.hp
 ram.team=0
 advance(s,12)
 assert.equal(ram.hp,hp)
 assert.ok(!bolt.pending)
})
test('A tower fires its own arrows while its mounted mangonel reloads',()=>{
 const ctx=fixture(46),{s,b}=ctx
 fit(ctx,'firepot')
 const victim=target(ctx,10)
 until(s,()=>shots(s,b).some(a=>a.battery==='firepot'),10,'No mounted weapon')
 until(s,()=>shots(s,b).some(a=>!a.battery&&a.end===victim.id),25,'Base tower was disarmed')
})
test('A watchtower fires at exactly 17 m from its fractional footprint',()=>{
 const ctx=fixture(49),{s,b}=ctx
 fit(ctx,'ballista')
 const victim=target(ctx,b.r+17.01)
 advance(s,8)
 assert.equal(victim.hp,victim.max)
 victim.z=b.z-(b.r+17)
 until(s,()=>shots(s,b).some(a=>a.battery==='ballista'),8,'Exact perimeter range was rounded out')
})
for(const [key,range,ticks] of [['ballista',17,28],['firepot',13,45],['oil',3,50]]){
 test(key+' respects the wall edge, advertised range and reload interval',()=>{
  const ctx=fixture(),{s,b}=ctx
  fit(ctx,key)
  // The firing line is the front face, 1.2 m from this wall's centre line.
  const u=target(ctx,1.2+range+.01)
  advance(s,15)
  assert.equal(u.hp,u.max)
  assert.ok(!shots(s,b).length)
  u.z=b.z-(1.2+range)
  until(s,()=>shots(s,b).length>0,ticks+4,'Did not fire inside range')
  const [first]=shots(s,b)
  assert.equal(first.battery,key)
  for(let n=1;n<ticks;n++){
   step(s)
   assert.ok(!shots(s,b).some(a=>a.t>first.t),'Fired before reload finished')
  }
  until(s,()=>shots(s,b).some(a=>a.t>first.t),2,'Did not resume firing')
 })
}

test('A wall tower tracks the ram, fires one springald bolt per cycle and persists the reload',()=>{
 const ctx=fixture(51,false),{s,b}=ctx
 target(ctx,5)
 const ram=spawn(s,s.players[1],items.find(i=>i.s==='machines'&&i.n==='Ram'),b.x,b.z-13)
 Object.assign(ram,{task:'hold',atk:0,hp:50000,max:50000})
 until(s,()=>b.springTarget===ram.id,5,'No springald aim')
 assert.equal(shots(s,b).length,0)
 const copy=reload(s),tower=copy.index.get(b.id)
 until(copy,()=>shots(copy,tower).length,6,'No bolt after save')
 const [bolt]=shots(copy,tower)
 assert.equal(bolt.battery,'springald')
 assert.equal(bolt.hitPower,60)
 assert.equal(bolt.end,ram.id)
 assert.ok(Math.abs(bolt.y-4.38)<.001)
 const live=reload(copy),def=live.index.get(b.id)
 advance(live,38)
 assert.ok(live.index.get(ram.id).hp<50000)
 assert.equal(shots(live,def).length,0)
 advance(live,1)
 assert.equal(shots(live,def).length,1)
 assert.equal(shots(live,def)[0].battery,'springald')
})
test('Springald never hits a target that leaves before release, and trades places with the fitted engine',()=>{
 const ctx=fixture(51),{s,b}=ctx
 const victim=target(ctx,11)
 until(s,()=>b.springTarget===victim.id,5,'No springald aim')
 victim.z-=30
 advance(s,8)
 assert.equal(shots(s,b).length,0)
 assert.equal(b.springTarget,undefined)
 victim.z+=30
 fit(ctx,'ballista')
 until(s,()=>shots(s,b).length,9,'No replacement')
 assert.equal(shots(s,b).length,1)
 assert.ok(shots(s,b).every(a=>a.battery==='ballista'))
 fit(ctx,'dismantle')
 advance(s,15)
 assert.equal(shots(s,b).length,0)
 until(s,()=>shots(s,b).length,26,'No automatic springald after dismantling')
 assert.equal(shots(s,b)[0].battery,'springald')
})
test('Tower springald has a naval bonus and respects friendly ships',()=>{
 const ctx=fixture(51,false),{s,b}=ctx
 const ship=items.find(i=>i.s==='ships')
 const friendly=spawn(s,s.players[0],ship,b.x,b.z-6)
 const other=spawn(s,s.players[1],ship,b.x,b.z-13)
 for(const v of [friendly,other])Object.assign(v,{task:'hold',atk:0})
 until(s,()=>shots(s,b).length,8,'Ship ignored')
 assert.equal(shots(s,b)[0].end,other.id)
 assert.equal(shots(s,b)[0].hitPower,110)
})
