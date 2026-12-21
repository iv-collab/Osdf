// Exercise normal 10 Hz ticks, not just the contact and targeting helpers.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,warrior,B,dist,strike,postUnit}'+
  '\nexport {advanceWall,haltWall} from "./shield-march.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,attach,saveData,formWall,spawn,destroy,warrior,B,dist,strike,postUnit,advanceWall,haltWall,warcry}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const guard=warrior(1,4),bow=warrior(1,2)
function until(s,condition,n=100){
 for(let j=0;j<n&&!condition();j++)step(s)
 assert.ok(condition(),'Expected event within '+n/10+' seconds')
}
function company(face=1,withMira=false){
 const s=attach(JSON.parse(initial))
 const group=Array.from({length:withMira?7:8},(_,j)=>spawn(s,s.players[0],j<6?guard:bow,117+j%6,18+Math.floor(j/6)))
 if(withMira)group.push(Object.assign(s.index.get(s.heroIds[2]),{x:118,z:19}))
 const formed=formWall(s,group,{face}, {x:120,z:15})
 assert.equal(formed.count,group.length,formed.note)
 until(s,()=>group.every(u=>u.wallTier===2))
 const front=group.filter(u=>u.wallFront),reserve=group.filter(u=>!u.wallFront&&u.range<=4),archers=group.filter(u=>u.range>4)
 assert.ok(front.length&&reserve.length&&archers.length===2)
 return {s,group,front,reserve,archers}
}
function enemy(s,x,z){
 // No incoming orders or early deaths to obscure who can strike.
 return Object.assign(spawn(s,s.players[1],guard,x,z),{task:'hold',atk:0,hp:2000,max:2000})
}
const shots=(s,archers)=>s.fx.filter(a=>a.pending&&a.ranged&&archers.some(u=>u.id===a.source))
const positions=group=>group.map(u=>[u.x,u.z,u.angle])

test('Only front shields make contact. Reserves cannot retaliate through the line or chase',()=>{
 const {s,group,front,reserve,archers}=company(3)
 const a=front[0],v=enemy(s,a.x+.9,a.z),before=positions(group)
 assert.ok(reserve.some(r=>dist(r,v)<=r.range+r.r+v.r),'Test includes a reserve within striking distance')
 for(const r of reserve){
  strike(s,v,r,1)
  r.enemy=v.id // A saved retaliation order from an earlier version.
 }
 const hit=new Set(),fired=new Set()
 for(let n=0;n<32;n++){
  step(s)
  for(const shot of s.fx)if(shot.end===v.id)(shot.melee?hit:fired).add(shot.source)
  assert.ok(reserve.every(r=>!r.windTarget&&!r.enemy))
 }
 assert.ok(hit.size&&[...hit].every(id=>front.some(r=>r.id===id)))
 assert.deepEqual(fired,new Set(archers.map(u=>u.id)))
 assert.ok(v.hp<v.max)
 v.x=a.x-.85 // Still in reach but behind the ordered eastward bearing.
 for(let n=0;n<12;n++)step(s)
 assert.ok(front.every(r=>!r.enemy&&!r.windTarget))
 v.x=a.x+30
 for(let n=0;n<15;n++)step(s)
 assert.deepEqual(positions(group),before)
 assert.ok(group.every(u=>u.task==='brace'&&!u.enemy&&!u.windTarget))
})

test('Advancing archers fire in step. Contact stops the ranks for melee and they advance again when clear',()=>{
 const {s,group,front,reserve,archers}=company()
 const a=front[1],v=enemy(s,a.x,a.z-9),start=a.z
 assert.equal(advanceWall(s,group).count,group.length)
 until(s,()=>shots(s,archers).some(f=>f.end===v.id),25)
 assert.ok(a.z<start&&group.every(u=>u.wallMarch&&u.oldZ>u.z&&u.z===u.goal.z))
 assert.ok(!front.some(u=>u.windTarget))
 until(s,()=>s.fx.some(f=>f.end===v.id&&f.melee),65)
 assert.ok(group.every(u=>!u.wallMarch&&u.wallAtSlot))
 const contact=positions(group)
 let fired=false
 for(let j=0;j<20;j++){
  step(s)
  if(shots(s,archers).some(f=>f.end===v.id))fired=true
  assert.ok(reserve.every(u=>!u.enemy&&!u.windTarget))
 }
 assert.ok(fired&&v.hp<v.max)
 assert.deepEqual(positions(group),contact)
 const stop=a.z
 destroy(s,v)
 until(s,()=>a.wallMarch&&a.z<stop,8)
 assert.equal(haltWall(s,group).count,group.length)
 const held=positions(group)
 for(let n=0;n<10;n++)step(s)
 assert.deepEqual(positions(group),held)
})

test('After a front casualty the promoted reserve can attack and rear archers keep their role',()=>{
 const {s,group,front,reserve,archers}=company()
 destroy(s,front[1])
 const survivors=group.filter(u=>u.hp>0)
 until(s,()=>survivors.every(u=>u.wallAtSlot&&u.wallTier===1))
 const next=reserve.find(u=>u.wallFront)
 assert.ok(next)
 assert.ok(archers.every(u=>u.wallPose==='support'&&!u.wallFront))
 const v=enemy(s,next.x,next.z-1)
 until(s,()=>s.fx.some(a=>a.melee&&a.source===next.id&&a.end===v.id),25)
 assert.ok(v.hp<v.max)
})

test('Support skips screened or hidden foes, fires on exposed defenders and cancels arrows if a target boards',()=>{
 const {s,front,archers}=company(1,true)
 const mira=s.index.get(s.heroIds[2])
 const a=front[1]
 const wall=Object.assign(spawn(s,s.players[1],B[44],a.x,a.z-3),{span:6,angle:0})
 s.nav=null
 const screened=enemy(s,a.x,a.z-6)
 enemy(s,a.x+4,a.z).hidden=true
 enemy(s,a.x-4,a.z).embarked=3
 for(let j=0;j<20;j++)step(s)
 assert.ok(archers.every(u=>!u.enemy&&!u.windTarget))
 assert.match(warcry(s,mira),/needs an enemy/)
 assert.equal(screened.hp,screened.max)
 const exposed=spawn(s,s.players[1],bow,a.x,a.z-4)
 assert.ok(postUnit(s,exposed,wall,true))
 assert.equal(warcry(s,mira),undefined)
 assert.deepEqual(mira.volleyTargets,[exposed.id])
 until(s,()=>shots(s,archers).some(f=>!f.hero&&f.end===exposed.id),25)
 assert.ok(!front.some(u=>u.enemy))
 // Load while the missile is in flight so it must retain the targeting rule.
 const copy=attach(JSON.parse(saveData(s))),target=copy.index.get(exposed.id)
 const shot=copy.fx.find(f=>f.pending&&!f.hero&&f.end===target.id),hp=target.hp
 assert.ok(shot.braced)
 target.embarked=7;target.hidden=true
 step(copy)
 assert.ok(!shot.pending)
 assert.equal(target.hp,hp)
})
