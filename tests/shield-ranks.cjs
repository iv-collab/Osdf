const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,warrior,dist,updateWalls}'+
  '\nexport {advanceWall} from "./shield-march.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,attach,saveData,formWall,breakWall,spawn,destroy,warrior,dist,updateWalls,advanceWall}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const guard=warrior(1,4),bow=warrior(1,2)
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' differs from '+b)
function company(face=1,n=12,bows=4,armed=false,tier=0){
 const s=attach(JSON.parse(initial))
 const group=Array.from({length:n+bows},(_,j)=>{
  const u=spawn(s,s.players[0],j<n?guard:bow,117+j%6,18+Math.floor(j/6))
  if(armed&&j>=n)u.worn={offhand:{key:'scutum'},weapon:{key:'pike'}}
  return u
 })
 const formed=formWall(s,group,{face,tier},{x:120,z:15})
 assert.equal(formed.count,group.length,formed.note)
 const w=s.shieldWalls[0]
 // Start each casualty test in a fully braced formation. Replacements
 // must then move under the ordinary simulation rules.
 for(const u of group){u.x=u.goal.x;u.z=u.goal.z;u.wallAtSlot=true}
 updateWalls(s)
 assert.equal(w.ready,group.length)
 return {s,w,group}
}
const coords=units=>units.map(u=>[u.id,u.x,u.z])
const depth=(u,w)=>{
 const a=(w.face-1)*Math.PI/4
 return (u.goal.z-w.z)*Math.cos(a)-(u.goal.x-w.x)*Math.sin(a)
}
function checkCentre(units,w){
 const depths=units.map(u=>depth(u,w))
 close(Math.min(...depths),w.frontZ)
 close(Math.max(...depths),-w.frontZ)
 assert.equal(new Set(units.map(u=>u.goal.x+','+u.goal.z)).size,units.length)
 assert.deepEqual(new Set(w.ids),new Set(units.map(u=>u.id)))
}

test('Each fallen file is filled from directly behind without shifting the other front soldiers',()=>{
 for(let face=1;face<=8;face++){
  const {s,w,group}=company(face)
  const front=group.filter(u=>u.wallFront)
  assert.equal(front.length,4)
  const fallen=front[(face-1)%4],destination={...fallen.goal}
  const survivors=group.filter(u=>u!==fallen)
  const waiting=survivors.filter(u=>!u.wallFront).sort((a,b)=>dist(a,fallen)-dist(b,fallen))
  const next=waiting[0]
  close(dist(next,fallen),.94)
  const before=coords(survivors)
  destroy(s,fallen)
  updateWalls(s)
  assert.deepEqual(coords(survivors),before)
  assert.equal(next.wallFront,true)
  assert.equal(next.wallAtSlot,false)
  assert.ok(!next.wallTier)
  close(dist(next.goal,destination),0)
  assert.ok(w.ready<survivors.length)
  for(const u of front)if(u!==fallen)assert.ok(u.wallFront&&u.wallAtSlot&&u.wallTier)
  assert.equal(survivors.filter(u=>u.wallFront).length,4)
  checkCentre(survivors,w)
 }
})
test('Losing a whole rank while marching keeps the leading edge fixed and resumes after closing the gaps',()=>{
 const {s,w,group}=company(2)
 advanceWall(s,group)
 step(s)
 const fallen=group.filter(u=>u.wallFront)
 const survivors=group.filter(u=>!u.wallFront)
 const files=fallen.map(u=>({...u.goal}))
 const before=coords(survivors)
 for(const u of fallen)destroy(s,u)
 updateWalls(s)
 assert.deepEqual(coords(survivors),before)
 const promoted=survivors.filter(u=>u.wallFront)
 assert.equal(promoted.length,4)
 for(const u of promoted){
  assert.ok(files.some(v=>dist(v,u.goal)<1e-7))
  close(dist(u,u.goal),.94)
 }
 checkCentre(survivors,w)
 step(s)
 assert.equal(w.marchState,'forming')
 assert.ok(promoted.every(u=>dist(u,u.goal)>.3))
 const saved=attach(JSON.parse(saveData(s))),wall=saved.shieldWalls[0]
 for(let j=0;j<40&&wall.marchState!=='march';j++)step(saved)
 assert.equal(wall.marchState,'march')
 assert.equal(wall.ready,survivors.length)
 for(const u of promoted)assert.ok(saved.index.get(u.id).wallFront)
 const members=wall.ids.map(id=>saved.index.get(id))
 assert.equal(breakWall(saved,members).count,members.length)
 assert.ok(members.every(u=>!('wallFront'in u||'wallTravel'in u||'wallMarch'in u||'wallOrder'in u)))
})
test('Armoured bows stay behind the melee line, including in Line mode and after casualties',()=>{
 const {s,w,group}=company(1,4,5,true,1)
 const shots=group.filter(u=>u.range>4)
 assert.equal(shots.length,5)
 assert.equal(group.filter(u=>u.wallFront).length,4)
 for(const u of shots){
  assert.equal(u.wallFront,false)
  assert.equal(u.wallPose,'support')
  assert.ok(depth(u,w)>w.frontZ)
 }
 const lost=group.find(u=>u.wallFront)
 destroy(s,lost)
 updateWalls(s)
 assert.equal(group.filter(u=>u.wallFront).length,3)
 for(const u of shots)assert.ok(!u.wallFront&&depth(u,w)>w.frontZ)
})
test('Line formations deeper than one rank only flag physical front members as melee',()=>{
 const {s,w,group}=company(3,18,0,false,1)
 assert.equal(group.filter(u=>u.wallFront).length,9)
 for(const u of group)assert.equal(u.wallFront,Math.abs(depth(u,w)-w.frontZ)<1e-7)
 const departed=group.find(u=>u.wallFront)
 departed.riding=true
 updateWalls(s)
 assert.ok(!departed.wallOrder&&!departed.wallFront)
 assert.equal(group.filter(u=>u.wallFront).length,9)
})
test('An old order without rank metadata restores in place and retains protection',()=>{
 const {s,w,group}=company(7)
 const before=coords(group)
 delete w.frontZ;delete w.frontWidth;delete w.rankWidth
 w.signature=w.signature.split(',').map(k=>k.slice(0,k.lastIndexOf('/'))).join(',')
 for(const u of group)delete u.wallFront
 const saved=attach(JSON.parse(saveData(s)))
 updateWalls(saved)
 const restored=group.map(u=>saved.index.get(u.id))
 assert.deepEqual(coords(restored),before)
 assert.equal(saved.shieldWalls[0].ready,group.length)
 assert.equal(restored.filter(u=>u.wallFront).length,4)
 assert.ok(restored.every(u=>u.wallTier===3))
})
