const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn}\nexport {initStrongholds} from "./stronghold-sites.js"'+
  '\nexport {dist,B,rank} from "./world.js"\nexport {packLevel} from "./treasure.js"\nexport {pointsSpent} from "./talents.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,saveData,attach,spawn,initStrongholds,dist,B,rank,packLevel,pointsSpent}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}
function play(extra={}){
 const s=start({...cfg,...extra})
 initStrongholds(s,spawn)
 return s
}

test('legacy saves and explicit zero have no independent strongholds',()=>{
 const s=play()
 assert.deepEqual(s.strongholds,[])
 const old=JSON.parse(saveData(s))
 delete old.strongholds
 const restored=attach(old)
 initStrongholds(restored,spawn)
 assert.deepEqual(restored.strongholds,[])
 assert.deepEqual(play({strongholdCount:0}).strongholds,[])
})

test('automatic count, fixed style, castle health and layout are deterministic',()=>{
 const settings={strongholdCount:'auto',strongholdHP:38491,strongholdStyle:1,mapScale:2}
 const a=play(settings),b=play(settings)
 assert.equal(a.strongholds.length,2)
 assert.deepEqual(a.strongholds,b.strongholds)
 assert.equal(a.strongholds[0].name,'Ironmere')
 for(const p of a.strongholds){
  const keep=a.index.get(p.keepId)
  assert.equal(keep.style,1)
  assert.equal(keep.hp,38491)
  assert.equal(keep.max,keep.hp)
 }
})

test('four independent castles avoid existing cities, resources, roads, dangers and water',()=>{
 const s=play({strongholdCount:4,mapScale:3,biome:'alpine',era:8,foes:3,vikingCount:4,volcanoCount:3,defences:'citadel'})
 assert.equal(s.players.length,4)
 assert.equal(s.strongholds.length,4)
 assert.equal(new Set(s.strongholds.map(p=>p.style)).size,4)
 assert.equal(new Set(s.strongholds.map(p=>s.index.get(p.heroId).nickname)).size,4)
 for(const [j,p] of s.strongholds.entries()){
  assert.equal(p.id,-101-j)
  assert.equal(s.players[p.id],p)
  assert.ok(!p.town&&p.stronghold)
  const keep=s.index.get(p.keepId)
  assert.ok(keep.stronghold&&keep.hp>=25000&&keep.hp<=50000)
  assert.equal(keep.def,B[47].id)
  assert.equal(keep.angle,0)
  assert.equal(keep.r,6.2)
  assert.equal(s.things.filter(v=>v.team===p.id&&v.kind==='b').length,1)
  for(const dx of [-6.2,0,6.2])for(const dz of [-6.2,0,6.2]){
   assert.ok(!s.map.wet(p.x+dx,p.z+dz)&&!s.map.bridge(p.x+dx,p.z+dz))
   assert.equal(s.map.land(p.x+dx,p.z+dz),s.map.land(p.x,p.z))
  }
  assert.ok(s.map.bases.every(a=>dist(a,p)>=26))
  assert.ok(s.map.volcanoes.every(a=>dist(a,p)>a.r+10))
  assert.ok(s.towns.every(t=>Math.abs(p.x-t.x)>t.width/2+6||Math.abs(p.z-t.z)>t.depth/2+6))
  assert.ok(s.things.every(v=>v.team===p.id||v.hp<=0||dist(v,p)>6.2+v.r))
  assert.ok(s.nodes.every(v=>v.amount<=0||dist(v,p)>6.2+v.r))
  for(const [a,b,w] of s.map.routes){
   const dx=b.x-a.x,dz=b.z-a.z,t=Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)))
   assert.ok(Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz)>6.2+w)
  }
 }
})

test('rampart positions, veteran ranks, epic gear, and transferred troops persist without respawns',()=>{
 const s=play({mapScale:2,strongholdCount:1}),[p]=s.strongholds
 const units=p.garrison.map(id=>s.index.get(id)),archers=units.filter(v=>v.rampart)
 assert.equal(archers.length,6)
 const occupied=new Set()
 for(const v of archers){
  const dx=Math.round(v.x-p.x),dz=Math.round(v.z-p.z)
  occupied.add(dx+','+dz)
  assert.ok(Math.abs(dx)===4&&[-4,0,4].includes(dz))
  assert.equal(v.lift,dz===-4?7:dz===4?6:4.5)
  assert.equal(v.rampart,v.lift)
  assert.ok(!v.post)
 }
 assert.equal(occupied.size,6)
 assert.equal(units.filter(u=>u.veteran&&rank(u)===4).length,4)
 assert.equal(units.filter(u=>u.hero&&u.epic&&rank(u)===5).length,1)
 const ids=new Set()
 for(const u of units){
  assert.ok(u.nickname&&u.livery&&u.worn.weapon&&u.focusSkill)
  assert.ok(pointsSpent(u)>0&&pointsSpent(u)<=packLevel(u)*2)
  assert.equal(dist(u,u.station),0)
  for(const v of Object.values(u.worn)){assert.ok(!ids.has(v.id));ids.add(v.id)}
 }
 const hero=s.index.get(p.heroId)
 hero.team=0;delete hero.station
 p.dead=true
 archers[0].hp=0;archers[0].dead=true
 const t=attach(JSON.parse(saveData(s)))
 initStrongholds(t,spawn)
 assert.equal(t.players[p.id],t.strongholds[0])
 assert.equal(t.players[p.id].dead,true)
 assert.equal(t.things.length,s.things.length)
 assert.equal(t.index.get(archers[0].id).hp,0)
 const survivor=t.index.get(hero.id)
 assert.equal(survivor.team,0)
 assert.ok(!survivor.station)
 assert.deepEqual(survivor.worn,hero.worn)
 assert.deepEqual(survivor.talents,hero.talents)
})

test('a compact automatic site keeps all deposits, supply levels and assigned worker targets',()=>{
 const s=play({mapScale:1,strongholdCount:'auto',vikingCount:1})
 assert.equal(s.map.mapScale,1)
 assert.equal(s.strongholds.length,1)
 const baseline=play({mapScale:1,strongholdCount:0,vikingCount:1})
 assert.equal(s.nodes.length,baseline.nodes.length)
 const keep=s.strongholds[0]
 for(const v of baseline.nodes){
  const n=s.index.get(v.id)
  assert.equal(n.amount,v.amount)
  assert.equal(n.type,v.type)
  if(n.amount>0)assert.ok(dist(n,keep)>6.2+n.r)
 }
 for(const v of baseline.things.filter(v=>v.task==='gather')){
  const w=s.index.get(v.id)
  assert.equal(w.target,v.target)
  assert.equal(dist(s.index.get(w.target),baseline.index.get(v.target)),0)
 }
 assert.equal(s.seed,baseline.seed)
})
