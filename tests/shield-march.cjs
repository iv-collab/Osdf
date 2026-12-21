// Exercise normal 10 Hz ticks, not just the movement helpers.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,warrior,dist,walk,B}'+
  '\nexport {advanceWall,haltWall} from "./shield-march.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,attach,saveData,formWall,order,spawn,warrior,dist,walk,B,advanceWall,haltWall}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const guard=warrior(1,4),bow=warrior(1,2)
function until(s,condition,n=100){
 for(let j=0;j<n&&!condition();j++)step(s)
 assert.ok(condition(),'Expected event within '+n/10+' seconds')
}
function company(face=1){
 const s=attach(JSON.parse(initial))
 const group=Array.from({length:8},(_,j)=>spawn(s,s.players[0],j<6?guard:bow,117+j%6,18+Math.floor(j/6)))
 const formed=formWall(s,group,{face}, {x:120,z:15})
 assert.equal(formed.count,group.length,formed.note)
 until(s,()=>group.every(u=>u.wallTier===2))
 return {s,group,w:s.shieldWalls[0]}
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' differs from '+b)
const coords=group=>group.map(u=>[u.x,u.z,u.angle])

test('Any member can march the whole wall at 80% of the slowest walking speed in all eight directions',()=>{
 for(let face=1;face<=8;face++){
  const {s,group,w}=company(face),before=coords(group)
  const bow=group.at(-1),start={x:bow.x,z:bow.z}
  bow.spd=1.5
  const solo={...bow,id:-100}
  walk(s,s.players[0],solo,{x:solo.x,z:solo.z-3},.1)
  const expected=.8*dist(start,solo)
  assert.ok(expected>0&&expected<.17)
  assert.equal(advanceWall(s,[bow,bow]).count,group.length)
  step(s)
  assert.equal(w.marchState,'march')
  close(w.travel,expected)
  const angle=(face-1)*Math.PI/4
  group.forEach((u,j)=>{
   const [x,z,facing]=before[j]
   close(u.oldX,x);close(u.oldZ,z)
   close(u.x-x,expected*Math.sin(angle));close(u.z-z,-expected*Math.cos(angle))
   close(u.wallTravel,expected)
   assert.ok(u.wallMarch&&u.wallAtSlot&&u.wallProtection&&u.angle===facing)
  })
  const after=coords(group)
  assert.equal(haltWall(s,[group[0]]).count,group.length)
  for(let n=0;n<6;n++)step(s)
  assert.deepEqual(coords(group),after)
  assert.equal(w.marchState,'hold')
  assert.ok(group.every(u=>u.task==='brace'&&!u.wallMarch&&u.wallTier===2))
 }
})

test('Formation order, pace and stride survive a save. Stale unit references cannot command the new game',()=>{
 const {s,group,w}=company(2)
 advanceWall(s,group)
 for(let n=0;n<8;n++)step(s)
 const copy=attach(JSON.parse(saveData(s))),other=copy.shieldWalls[0]
 assert.equal(other.advance,true)
 assert.equal(haltWall(copy,group).count,0)
 const restored=group.map(u=>copy.index.get(u.id))
 for(let n=0;n<12;n++){step(s);step(copy)}
 assert.equal(other.travel,w.travel)
 assert.deepEqual(coords(restored),coords(group))
 assert.ok(restored.every(u=>u.wallTravel===w.travel))
 order(copy,[restored[0]],{x:110,z:14})
 assert.ok(!restored[0].wallOrder&&!restored[0].wallMarch&&!restored[0].wallTravel)
 assert.equal(haltWall(copy,[restored[0]]).count,0)
})

test('The edge of the map halts all ranks without losing guard',()=>{
 const {s,group,w}=company()
 advanceWall(s,group)
 until(s,()=>w.marchState==='blocked',240)
 assert.ok(!w.advance&&w.travel>3)
 const atEdge=coords(group)
 assert.ok(group.every(u=>u.z>=.6&&u.task==='brace'&&u.wallProtection))
 for(let n=0;n<6;n++)step(s)
 assert.deepEqual(coords(group),atEdge)
 assert.ok(!group.some(u=>u.wallMarch))
})

test('The order waits for the last recruit to reach the assigned position before moving the leading edge',()=>{
 const {s,group,w}=company(),rear=group.at(-1),front=group.find(u=>u.wallFront)
 const before=coords([front])
 rear.z+=1.4
 rear.wallAtSlot=false
 advanceWall(s,[front])
 step(s)
 assert.equal(w.marchState,'forming')
 assert.deepEqual(coords([front]),before)
 assert.ok(group.every(u=>!u.wallMarch))
 until(s,()=>w.marchState==='march')
 assert.ok(group.every(u=>u.wallMarch&&u.wallAtSlot))
})

test('A wall across one file stops the whole company. After the breach it can advance again',()=>{
 const {s,group,w}=company()
 const section=Object.assign(spawn(s,s.players[1],B[44],w.x+3.1,w.z-6),{span:5.6,angle:0})
 s.nav=null
 const before=coords(group)
 advanceWall(s,group)
 until(s,()=>w.marchState==='blocked')
 assert.ok(w.travel>1&&w.travel<6)
 group.forEach((u,j)=>close(before[j][1]-u.z,w.travel))
 section.hp=0;s.nav=null
 advanceWall(s,group)
 until(s,()=>w.travel>7)
 assert.ok(group.every(u=>u.wallMarch&&u.wallAtSlot))
})

test('A slight displacement inside the cover radius does not stall the march',()=>{
 const {s,group,w}=company()
 group.at(-1).x+=.15
 advanceWall(s,group)
 until(s,()=>w.marchState==='march',10)
 assert.ok(group.every(u=>u.wallAtSlot&&u.goal.x===u.x&&u.goal.z===u.z))
})
