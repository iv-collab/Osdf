// Run from the game directory with node --test tests/shield-combat.cjs
// Keep test-only spawning, impact and projectile helpers out of the game bundle.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,attack,strike,launch,resolveShots,warrior,worker,by,dist,wallGuard}'+
  '\nexport {mint} from "./treasure.js"\nexport {planWall} from "./shield-wall.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {
 start,step,attach,saveData,order,spawn,destroy,attack,strike,launch,resolveShots,
 warrior,worker,by,mint,dist,formWall,breakWall,planWall,wallGuard
}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}
const initial=saveData(start({...cfg}))
const fixture=()=>attach(JSON.parse(initial))
const north={face:1,style:'legion',tier:0}
// An open stretch of the northern plain away from settlement auras.
const point={x:120,z:15}
const guard=warrior(1,4),bow=warrior(1,2)
const troop=(s,def=guard,team=0,x=point.x,z=point.z)=>spawn(s,s.players[team],def,x,z)
function company(s,n,archers=0){
 return Array.from({length:n+archers},(_,j)=>troop(s,j<n?guard:bow,0,117+j%6,18+Math.floor(j/6)))
}
function wait(s,check,n=180){
 for(let j=0;j<n&&!check();j++)step(s)
 assert.ok(check(),'Expected formation or hit within '+n/10+' seconds')
}
function brace(s,group,tier,draft=north){
 const result=formWall(s,group,draft,point)
 assert.equal(result.count,group.length,result.note)
 assert.ok(group.every(u=>u.task==='brace'&&u.wallOrder))
 wait(s,()=>group.every(u=>u.wallTier===tier))
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' differs from '+b)
function checkBonuses(w,tier){
 const [pMin,pMax,dMin,dMax]=[[0,0,0,0],[20,30,5,8],[35,45,9,11],[50,60,12,15]][tier]
 assert.equal(w.tier,tier)
 assert.ok(w.protection>=pMin&&w.protection<=pMax,'Protection '+w.protection+' at tier '+tier)
 assert.ok(w.damage>=dMin&&w.damage<=dMax,'Damage '+w.damage+' at tier '+tier)
}

test('Shield counts set tier limits. More archers cannot replace missing shields.',()=>{
 const s=fixture()
 for(const style of ['round','kite','legion']){
  for(const [n,tier] of [[1,0],[2,1],[5,1],[6,2],[11,2],[12,3],[24,3]]){
   const group=company(s,n,3),w=planWall(group,{...north,style})
   assert.equal(w.maxTier,tier)
   checkBonuses(w,tier)
   if(!tier)continue
   assert.equal(w.slots.length,group.length)
   assert.equal(new Set(w.slots.map(t=>t.unit)).size,group.length)
   assert.equal(new Set(w.slots.map(t=>t.x+' '+t.z)).size,group.length)
   assert.ok(w.slots.every(t=>Number.isFinite(t.x+t.z)&&group.includes(t.unit)))
   assert.equal(w.slots.filter(t=>t.pose==='support').length,3)
   const poses=new Set(w.slots.map(t=>t.pose))
   assert.ok(poses.has('front'))
   assert.equal(poses.has('roof'),tier>=2)
   assert.equal(poses.has('left'),tier===3)
   assert.equal(poses.has('right'),tier===3)
  }
 }
 const group=company(s,12)
 for(const tier of [1,2,3])checkBonuses(planWall(group,{...north,tier}),tier)
})

test('Only eligible infantry count, including carried shields once equipped',()=>{
 const s=fixture(),[a,b,c]=company(s,1,2)
 const excluded=[troop(s,worker),troop(s,warrior(2,4)),troop(s,by('ships','Longship')),troop(s,by('machines','Ram'))]
 for(const key of ['post','up','embarked','hidden'])excluded.push(Object.assign(troop(s),{[key]:1}))
 excluded.push(Object.assign(troop(s),{hp:0}))
 const group=[a,b,c,...excluded]
 b.bag.push(mint(s,'scutum'))
 assert.equal(planWall(group,north).maxTier,0)
 b.worn.offhand=b.bag.pop()
 const w=planWall(group,north)
 assert.equal(w.maxTier,1)
 assert.deepEqual(new Set(w.slots.map(t=>t.unit.id)),new Set([a.id,b.id,c.id]))
 assert.equal(w.slots.find(t=>t.unit===c).pose,'support')
})

test('Front, roof, flanks and rear arcs follow the ordered facing for every member',()=>{
 for(const [tier,n] of [[1,2],[2,6],[3,12]]){
  const s=fixture(),group=company(s,n,1)
  const draft={...north,face:[0,1,6,3][tier]}
  brace(s,group,tier,draft)
  const w=planWall(group,draft)
  for(const v of group){
   assert.equal(v.wallProtection,w.protection)
   assert.equal(v.wallDamage,w.damage)
   assert.equal(v.wallStyle,draft.style)
   for(const degrees of [0,44,-44,45,-45,46,-46,90,-90,134,-134,135,-135,136,-136,180]){
    const a=((draft.face-1)*45+degrees)*Math.PI/180
    const u={x:v.x+Math.sin(a),z:v.z-Math.cos(a)}
    const front=Math.abs(degrees)<=45,rear=Math.abs(degrees)>=135
    const direct=front||(!rear&&tier===3)
    const guard=w.protection/100
    close(wallGuard(v,u),direct?guard:0)
    close(wallGuard(v,u,{...u,ranged:true,bullet:true}),direct?guard:0)
    close(wallGuard(v,u,{...u,ranged:true}),!rear&&tier>=2?guard:0)
   }
  }
 }
})

test('In-flight arrows and bullets keep their original direction through a save',()=>{
 for(const [tier,n,bullet] of [[1,2,false],[1,2,true],[2,6,false],[3,12,true]]){
  const s=fixture(),group=company(s,n)
  brace(s,group,tier)
  const v=group.find(t=>t.wallPose==='front'),u=troop(s,bow,1,v.x,v.z-8)
  const p=v.wallProtection/100
  for(const front of [true,false]){
   const dz=front?-8:8
   u.z=v.z+dz
   const shot=launch(s,u,v,30,{bullet})
   u.z=v.z-dz
   const saved=attach(JSON.parse(saveData(s)))
   const target=saved.index.get(v.id)
   const hp=target.hp
   assert.equal(saved.fx.length,1)
   saved.time+=shot.duration
   resolveShots(saved)
   close(hp-target.hp,30*(front&&(bullet||tier>=2)?1-p:1))
   assert.ok(!saved.fx[0].pending)
   s.fx.length=0
  }
 }
})

test('A released arrow keeps the damage of its formation even after the archer leaves',()=>{
 const s=fixture(),group=company(s,6,1)
 brace(s,group,2)
 const archer=group.find(u=>u.wallPose==='support')
 const target=troop(s,guard,1,archer.x,archer.z-7)
 const boost=archer.wallDamage/100
 const shot=launch(s,archer,target,20)
 order(s,[archer],null)
 assert.ok(!archer.wallDamage)
 const saved=attach(JSON.parse(saveData(s)))
 const v=saved.index.get(target.id)
 saved.time+=shot.duration
 resolveShots(saved)
 close(target.hp-v.hp,20*(1+boost))
})

test('A mixed rank of spears and blades protects adjacent support units',()=>{
 const s=fixture(),group=company(s,2,1)
 const w=planWall(group,north)
 const bearer=group[0]
 bearer.worn.weapon=mint(s,'pike')
 const mixed=planWall(group,north)
 assert.equal(mixed.blades,1);assert.equal(mixed.spears,1)
 assert.ok(mixed.protection>w.protection)
 assert.ok(mixed.damage>=w.damage)
 const support=group[2]
 support.x=132
 assert.equal(formWall(s,group,north,point).count,3)
 wait(s,()=>group[0].wallTier===1&&group[1].wallTier===1)
 assert.ok(dist(support,support.goal)>1)
 assert.ok(!support.wallTier&&!support.wallDamage&&!support.wallProtection)
 wait(s,()=>support.wallTier===1)
 assert.equal(support.wallPose,'support')
 assert.equal(support.wallDamage,mixed.damage)
 assert.equal(support.wallProtection,mixed.protection)
 support.x+=3
 step(s)
 assert.ok(!support.wallTier&&!support.wallDamage&&!support.wallProtection)
})

test('Battle damage matches preview for melee, arrows and support attacks',()=>{
 for(const [tier,n] of [[1,2],[2,6],[3,12]]){
  const s=fixture(),group=company(s,n,1)
  brace(s,group,tier)
  const front=group.find(u=>u.wallPose==='front'),support=group.find(u=>u.wallPose==='support')
  const target=troop(s,guard,1,front.x,front.z-1.6)
  // Strip unrelated armour from the target and use the real wind-up and release.
  target.armor=0
  for(const u of [front,support]){
   const hp=target.hp
   u.enemy=target.id
   attack(s,s.players[0],u,.1)
   assert.equal(u.windTarget,target.id)
   s.time=u.releaseAt
   attack(s,s.players[0],u,.1)
   if(u===support){
    const shot=s.fx.find(a=>a.pending&&a.source===u.id)
    assert.ok(shot)
    s.time+=shot.duration;resolveShots(s)
   }
   close(hp-target.hp,u.atk*(1+u.wallDamage/100))
  }
  for(const [dx,dz,blocked] of [[0,-1,true],[1,0,tier===3],[0,1,false]]){
   const hp=front.hp
   Object.assign(target,{x:front.x+dx,z:front.z+dz})
   strike(s,target,front,10)
   close(hp-front.hp,10*(1-(blocked?front.wallProtection/100:0)))
  }
 }
})

test('Save and load retain the order in transit and at the destination. Braced soldiers do not chase.',()=>{
 let s=fixture(),group=company(s,6)
 const draft={face:1,tier:2,style:'kite'}
 const reload=()=>{
  s=attach(JSON.parse(saveData(s)))
  group=group.map(u=>s.index.get(u.id))
 }
 assert.equal(formWall(s,group,draft,point).count,group.length)
 step(s)
 assert.ok(group.every(u=>u.wallOrder&&!u.wallProtection))
 reload()
 wait(s,()=>group.every(u=>u.wallTier===2))
 const coords=group.map(u=>[u.x,u.z,u.wallOrder,u.wallPose])
 reload()
 assert.ok(group.every(u=>u.wallStyle==='kite'&&u.wallTier===2))
 const a=group.find(v=>v.wallPose==='front')
 const enemy=troop(s,guard,1,a.x,a.z-1.4)
 enemy.task='hold'
 wait(s,()=>enemy.hp<enemy.max,20)
 enemy.z-=5
 for(let j=0;j<20;j++)step(s)
 assert.deepEqual(group.map(u=>[u.x,u.z,u.wallOrder,u.wallPose]),coords)
 assert.ok(group.every(u=>u.task==='brace'&&!u.enemy&&!u.windTarget))
})

test('Losses reform the ranks and remove bonuses from survivors below the minimum',()=>{
 const s=fixture(),group=company(s,12,1)
 brace(s,group,3)
 for(const [losses,tier] of [[1,2],[6,1],[4,0]]){
  const fallen=group.splice(0,losses)
  for(const u of fallen)destroy(s,u)
  step(s)
  assert.ok(fallen.every(u=>!u.wallOrder&&!u.wallTier))
  wait(s,()=>group.every(u=>(u.wallTier||0)===tier))
  assert.ok(group.every(u=>tier?u.wallProtection===planWall(group,north).protection:!u.wallOrder&&!u.wallDamage))
 }
 assert.equal(s.shieldWalls.length,0)
})

test('Unequipping a shield updates the company, then disbands it below two shields',()=>{
 const s=fixture(),group=company(s,1,5)
 for(const u of group.slice(1))u.worn.offhand=mint(s,'buckler')
 brace(s,group,2)
 delete group[1].worn.offhand
 wait(s,()=>group.every(u=>u.wallTier===1))
 assert.equal(group[1].wallPose,'support')
 for(const u of group.slice(2))delete u.worn.offhand
 step(s)
 assert.equal(s.shieldWalls.length,0)
 assert.ok(group.every(u=>u.task==='idle'&&!u.wallTier&&!u.wallOrder))
})

test('The starting company can rally inside its citadel and reform across the river',()=>{
 const s=start({...cfg,defences:'citadel'})
 const group=s.things.filter(u=>u.kind==='u'&&u.team===0&&!u.post&&
  (u.def===warrior(1,3).id||u.def===bow.id))
 assert.equal(group.length,6)
 const draft={face:3,style:'round',tier:0}
 assert.equal(formWall(s,group,draft).count,group.length)
 wait(s,()=>group.every(u=>u.wallTier===1))
 assert.ok(group.every(u=>u.x<s.map.river(u.z)))
 // Keep the crossing outside Stonehaven’s 10 m sentry perimeter.
 const position={x:82,z:78}
 assert.equal(formWall(s,group,draft,position).count,group.length)
 assert.ok(group.every(u=>!u.wallProtection))
 wait(s,()=>group.every(u=>u.wallTier===1),420)
 assert.equal(group.filter(u=>u.wallPose==='support').length,2)
 for(const u of group){
  assert.ok(u.x>s.map.river(u.z)&&dist(u,position)<2)
  assert.equal(u.wallStyle,'round')
  close(dist(u,u.goal),0)
  close(u.angle,Math.PI/2)
 }
})

test('A move, stop or explicit release cancels formation orders and pending bonuses',()=>{
 for(const action of ['move','stop','release']){
  const s=fixture(),group=company(s,6,1)
  brace(s,group,2)
  if(action==='release')assert.equal(breakWall(s,group).count,group.length)
  else order(s,group,action==='move'?{x:119,z:22}:null)
  for(const u of group){
   assert.ok(!u.wallOrder&&!u.wallTier&&!u.wallPose&&!u.wallDamage&&!u.wallProtection)
   assert.equal(u.task,action==='move'?'walk':'idle')
  }
  step(s)
  assert.equal(s.shieldWalls.length,0)
 }
 const s=fixture(),group=company(s,2)
 assert.equal(formWall(s,group,{...north,tier:2},point).count,0)
 assert.equal(formWall(s,group,north,{x:-1,z:-1}).count,0)
 assert.equal(formWall(s,group,north,point).count,2)
 order(s,group,null)
 for(let j=0;j<30;j++)step(s)
 assert.ok(group.every(u=>!u.wallOrder&&!u.wallTier&&u.task==='idle'))
})

test('Open melee awards the rear bonus only for hits from behind',()=>{
 const hit=angle=>{
  const s=fixture(),u=troop(s),v=troop(s,guard,1,u.x,u.z-1.6)
  v.angle=angle
  const hp=v.hp
  u.enemy=v.id
  attack(s,s.players[0],u,.1)
  s.time=u.releaseAt
  attack(s,s.players[0],u,.1)
  const effect=s.fx.find(a=>a.melee&&a.source===u.id)
  assert.equal(effect.flank,angle===Math.PI)
  return hp-v.hp
 }
 close(hit(Math.PI),1.15*hit(0))
})
