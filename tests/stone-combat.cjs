// Exercise actual orders, impact events and saved missile payloads.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,attack,launch,resolveShots,reachOf,postUnit,unitTick,canFight,rangedTarget,items,warrior,by,B,at,clearance}'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,spawn,saveData,attach,attack,launch,resolveShots,reachOf,postUnit,order,
 unitTick,canFight,rangedTarget,items,warrior,by,B,at,clearance}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}
const initial=saveData(start({...cfg}))
const fixture=()=>attach(JSON.parse(initial))
const reload=s=>attach(JSON.parse(saveData(s)))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' differs from '+b)
const place=(s,i,team=0,z=16,x=120)=>spawn(s,s.players[team],i,x,z)
const wall=(s,index=44,x=120)=>Object.assign(place(s,B[index],1,22,x),{angle:0,span:6})
const tick=(s,u)=>unitTick(s,u,s.players[u.team],items[u.def],.1)
function land(s){
 s.time+=2
 resolveShots(s)
}
function release(s,u,v){
 const strike=()=>attack(s,s.players[u.team],u,.1)
 order(s,[u],v)
 strike()
 assert.equal(u.windTarget,v.id)
 s.time=u.releaseAt
 strike()
 return s.fx.find(f=>f.source===u.id)
}

test('Finished stone rejects ordinary shots, including a projectile already in flight at completion',()=>{
 for(const index of [44,45,51]){
  const s=fixture(),u=place(s,warrior(2,2)),w=wall(s,index)
  u.gem='Fire'
  order(s,[u],w)
  tick(s,u)
  assert.equal(u.task,'idle')
  assert.ok(!u.windTarget&&!u.aimReady)
  assert.match(s.logs[0].msg,/Stone blocks/)
  assert.equal(rangedTarget(s,s.players[0],u,canFight),null)
  w.site=.99
  const shot=release(s,u,w)
  assert.ok(shot.pending)
  w.site=0
  land(s)
  assert.equal(w.hp,w.max)
  assert.ok(!w.burn)
  Object.assign(w,{burn:1,burnUntil:s.time+5})
  tick(s,w)
  assert.ok(!w.burn)
  assert.equal(w.hp,w.max)
 }
 const s=fixture(),u=place(s,warrior(2,2)),wood=wall(s,43)
 u.gem='Fire'
 release(s,u,wood)
 land(s)
 assert.ok(wood.burn>0&&wood.hp<wood.max)
})

test('Infantry chip masonry, rams hit hard and incendiary siege cannot start a wall fire',()=>{
 function damage(i,k,gem=''){
  const s=fixture(),u=place(s,i,0,19.5),w=wall(s,k)
  u.gem=gem
  const shot=release(s,u,w)
  land(s)
  if(k===44||k===45)assert.ok(!w.burn)
  return shot.hitPower
 }
 const sword=warrior(1,1),ram=by('machines','Ram')
 close(damage(sword,44),damage(sword,43)*.25)
 close(damage(sword,44,'Fire'),damage(sword,44))
 close(damage(ram,44),parseFloat(ram.m.Attack)*2.25*1.55)
 assert.ok(damage(ram,45)>damage(ram,44))
 assert.ok(damage(by('machines','Onager'),44,'Fire')>100)
 assert.ok(damage(warrior(7,5),44)>50)
})

test('Reserved slots and ladders grant neither reach nor cover, and cover follows the crossing at impact',()=>{
 const s=fixture(),u=place(s,warrior(1,2)),v=place(s,warrior(1,2),1,26)
 const w=wall(s,44),wood=wall(s,43,126)
 const range=()=>reachOf(v,s.players[1],s.w,0,s.time),base=range()
 const incoming=()=>launch(s,u,v,8)
 const damage=()=>{
  const hp=v.hp
  land(s)
  return hp-v.hp
 }
 assert.ok(postUnit(s,v,w))
 close(range(),base)
 incoming();close(damage(),8)
 v.phase='rise';v.lift=1.5
 close(range(),base)
 incoming();close(damage(),8)
 for(let j=0;j<40&&v.phase!=='watch';j++)tick(s,v)
 assert.equal(v.phase,'watch')
 close(range(),base+3)
 order(s,[v],wood)
 assert.equal(v.post,wood.id)
 assert.equal(v.wallAt,w.id)
 incoming();close(damage(),6)
 incoming()
 for(let j=0;j<40&&v.wallAt!==wood.id;j++)tick(s,v)
 assert.equal(v.wallAt,wood.id)
 close(damage(),6.8)
 order(s,[v],{x:126,z:32})
 for(let j=0;j<40&&v.phase!=='down';j++)tick(s,v)
 assert.equal(v.phase,'down')
 close(range(),base)
 incoming();close(damage(),8)
})

test('Stone cover reduces arrows by 25% and siege splash by 50% once per target after reloading',()=>{
 for(const [weapon,shot,mult] of [[warrior(1,2),{},.75],[by('machines','Onager'),{},.5],
  [B[51],{ballista:true,battery:'ballista'},.5],[B[51],{heavy:true,battery:'firepot'},.5]]){
  const s=fixture(),u=place(s,weapon),w=wall(s,51)
  const a=place(s,warrior(1,2),1),b=place(s,warrior(1,2),1)
  assert.ok(postUnit(s,a,w,true)&&postUnit(s,b,w,true))
  const friend=place(s,warrior(1,2),0,a.z,a.x)
  launch(s,u,a,20,{...shot,splash:true})
  const copy=reload(s)
  land(copy)
  resolveShots(copy)
  close(a.hp-copy.index.get(a.id).hp,20*mult)
  close(b.hp-copy.index.get(b.id).hp,20*.46*mult)
  close(friend.hp,copy.index.get(friend.id).hp)
 }
})

test('A blocked AI archer switches to a defender and retains its deeper objective',()=>{
 const s=fixture(),u=place(s,warrior(1,2),1),w=wall(s,45),d=place(s,warrior(1,2),0)
 w.team=0
 assert.ok(postUnit(s,d,w,true))
 const target=place(s,B[0],0,45)
 order(s,[u],target)
 u.enemy=w.id
 s.tick+=5-(s.tick+u.id)%5
 tick(s,u)
 assert.equal(u.enemy,d.id)
 assert.equal(u.target,target.id)
 tick(s,u)
 assert.equal(u.windTarget,d.id)
})

test('Era I rams reach a citadel gate from outside, open a gap and march through it',()=>{
 const s=start({...cfg,defences:'citadel'})
 const gate=s.index.get(s.players[1].frontGate)
 const ram=by('machines','Ram'),rams=[]
 for(let k=-1;k<=1;k++){
  const q=at(gate,k*2.15,-7)
  const u=place(s,ram,0,q.z,q.x)
  rams.push(u)
  order(s,[u],gate)
 }
 const health=gate.hp
 let contact=false
 for(let j=0;j<300&&gate.hp>0;j++){
  step(s)
  if(!contact&&gate.hp<health){
   contact=true
   assert.ok(rams.some(u=>clearance(gate,u)<=u.r+u.range+.01))
  }
 }
 assert.ok(contact)
 assert.equal(gate.kind,'ruin')
 // Send the healthiest ram through while the others draw defensive fire.
 // The first attacker can be badly wounded before the gate falls.
 const survivor=rams.filter(u=>u.hp>0).sort((a,b)=>b.hp-a.hp)[0]
 assert.ok(survivor)
 assert.ok(rams.some(u=>u.hp<u.max),'The citadel must defend the gate')
 const inside=at(gate,0,4)
 order(s,[survivor],inside)
 for(let j=0;j<120&&Math.hypot(survivor.x-inside.x,survivor.z-inside.z)>1;j++)step(s)
 assert.ok(survivor.hp>0,'A living ram must cross the breach')
 assert.ok(Math.hypot(survivor.x-inside.x,survivor.z-inside.z)<=1)
})
