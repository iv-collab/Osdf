const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,items,dist,B,foot,warrior,norseTick,unitTick,vikingTick,canFight,provoke}'+
  '\nexport {clanLevy,clanPopulation} from "./clan-growth.js"'+
  '\nexport {clanTreaty} from "./viking-peace.js"'+
  '\nexport {accessCell} from "./nav.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,spawn,step,saveData,attach,norseTick,unitTick,vikingTick,order,items,foot,dist,B,warrior,
 weather,clanLevy,clanPopulation,canFight,provoke,clanTreaty,accessCell,destroy}=mod.exports
const cfg={mapScale:1,seed:669,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:1}
const save=state=>attach(JSON.parse(saveData(state)))
const guards=s=>s.things.filter(u=>u.team===s.vikings.id&&u.viking&&u.resident&&foot(u)&&!u.wave)
const party=(s,g=s.vikings.patrols[0])=>g.ids.map(id=>s.index.get(id))
function grow(s,n){
 for(let t=0;t<n;t++){
  s.tick+=10;s.time=s.tick/10;s.w=weather(s.time,s.cfg)
  norseTick(s,s.vikings,1,spawn)
 }
 return s
}
const base=saveData(grow(start({...cfg}),190))
const fresh=()=>attach(JSON.parse(base))
// Exercise the full game at dispatch. For longer trips, run the same 10 Hz
// unit movement and Viking AI without generating unrelated orders or battles.
function run(s,seconds,full=false){
 for(let j=0;j<seconds*10;j++){
  if(full){step(s);continue}
  s.tick++;s.time=s.tick/10;s.w=weather(s.time,s.cfg)
  if(s.tick%10===0)vikingTick(s,spawn,order,()=>{})
  for(const g of s.vikings.patrols||[])for(const u of party(s,g))unitTick(s,u,s.vikings,items[u.def],.1)
 }
}

test('Existing infantry walk beyond the river, regroup and return to watch duty across saves',()=>{
 const s=fresh(),p=s.vikings,n=guards(s).length
 const origins=new Map(guards(s).map(u=>[u.id,{x:u.x,z:u.z}]))
 assert.ok(n>=4)
 run(s,1,true)
 assert.equal(p.patrols.length,1)
 const g=p.patrols[0],file=party(s)
 assert.ok(file.length>=2&&file.length<=4)
 assert.ok(guards(s).filter(u=>!u.clanPatrol).length>=2)
 assert.equal(guards(s).length,n)
 for(const u of file){
  assert.ok(origins.has(u.id))
  assert.equal(u.clanPatrol,g.id)
  assert.ok(dist(u,origins.get(u.id))<.6)
  assert.equal(canFight(s,u,s.index.get(s.heroId)),false)
 }
 run(s,4,true)
 assert.ok(file.every(u=>dist(u,origins.get(u.id))>3))
 const copy=save(s),crew=party(copy),route=copy.vikings.patrols[0]
 assert.deepEqual(route,g)
 const bank=u=>Math.sign(u.x-copy.map.river(u.z))
 const seen=new Set(),legs=new Set()
 let back=false
 for(let j=0;j<170&&copy.vikings.patrols.includes(route);j++){
  const prev=crew.map(u=>({x:u.x,z:u.z}))
  run(copy,1)
  for(const [k,u] of crew.entries()){
   assert.ok(dist(u,prev[k])<5,'walked instead of changing position instantly')
   if(bank(u)!==bank(p)&&!copy.map.wet(u.x,u.z))seen.add(u.id)
  }
  if(route.mode==='roam')legs.add(route.legs)
  if(route.mode==='return')back=true
 }
 assert.equal(seen.size,crew.length)
 assert.ok(legs.size>=2&&back)
 assert.ok(crew.every(u=>!u.clanPatrol&&u.resident&&u.task==='hold'&&dist(u,p)<=14))
})

test('A patrol can engage an exposed enemy together, honours a treaty and recalls a survivor',()=>{
 const s=fresh(),p=s.vikings
 run(s,14)
 const g=p.patrols[0],crew=party(s),u=crew[0]
 assert.ok(dist(u,p)>20)
 const foe=spawn(s,s.players[0],warrior(3,3),u.x,u.z)
 foe.task='hold'
 run(s,1)
 assert.equal(g.mode,'roam')
 provoke(s,p,0)
 run(s,1)
 assert.equal(g.mode,'fight')
 assert.ok(crew.every(v=>v.task==='attack'&&v.target===foe.id))
 s.players[0].era=4;s.players[0].stock.gold=1000
 assert.ok(clanTreaty(s,p).ok)
 const hp=foe.hp
 run(s,2,true)
 assert.equal(foe.hp,hp)
 assert.ok(crew.every(v=>!canFight(s,v,foe)&&v.target!==foe.id&&v.windTarget!==foe.id))
 assert.equal(g.mode,'roam')
 destroy(s,crew[1])
 run(s,1)
 assert.equal(g.mode,'return')
 assert.ok(!crew[1].clanPatrol)
 run(s,40)
 assert.ok(!u.clanPatrol&&dist(u,p)<=14)
})

test('Distinct capped patrols keep their IDs through winter levy and skip a blocked destination',()=>{
 const s=grow(fresh(),260),p=s.vikings
 p.nextRaid=s.time+120
 const count=clanPopulation(s,p),seed=s.seed
 run(s,58)
 assert.equal(p.patrols.length,2)
 const ids=p.patrols.flatMap(g=>g.ids)
 assert.equal(new Set(ids).size,ids.length)
 assert.ok(p.patrols.every(g=>g.ids.length>=2&&g.ids.length<=4))
 assert.equal(clanPopulation(s,p),count)
 assert.equal(s.seed,seed)
 const plan=clanLevy(s,p,ids.map(id=>s.index.get(id).viking))
 assert.ok(plan.every(slot=>!ids.includes(slot.person?.id)))
 const g=p.patrols[1],before={x:g.x,z:g.z}
 spawn(s,p,B[52],g.x,g.z)
 s.nav=null
 assert.equal(accessCell(s,p.id,g.x,g.z),0)
 run(s,1)
 assert.ok(dist(g,before)>5)
 assert.equal(accessCell(s,p.id,g.x,g.z),accessCell(s,p.id,party(s,g)[0].x,party(s,g)[0].z))
 p.nextRaid=s.time+1
 run(s,1)
 assert.ok(s.things.some(v=>v.wave&&v.team===p.id))
 assert.ok(ids.every(id=>!s.index.get(id)?.wave))
 destroy(s,s.index.get(p.hallId))
 assert.equal(p.patrols.length,0)
 assert.ok(ids.every(id=>!s.index.get(id)?.clanPatrol))
})

test('A world-scale route is reproducible and samples reachable ground in different sectors',()=>{
 const s=grow(start({...cfg,mapScale:10}),190),p=s.vikings
 const copy=save(s)
 for(const state of [s,copy])vikingTick(state,spawn,order,()=>{})
 const g=p.patrols[0],n=s.map.size
 assert.deepEqual(copy.vikings.patrols,p.patrols)
 assert.ok(dist(p,g)>.5*n)
 const visited=new Set()
 // Mark each goal obstructed, as if by new construction. No unit moves
 // here, so all destinations must be reachable from the original camp.
 for(let j=0;j<6;j++){
  const leader=party(s,g)[0]
  assert.equal(g.mode,'roam')
  assert.ok(!s.map.wet(g.x,g.z))
  const zone=accessCell(s,p.id,g.x,g.z)
  assert.ok(zone&&zone===accessCell(s,p.id,leader.x,leader.z))
  visited.add([Math.floor(3*g.x/n),Math.floor(3*g.z/n)].join(','))
  spawn(s,p,B[52],g.x,g.z)
  s.nav=null
  vikingTick(s,spawn,order,()=>{})
 }
 assert.ok(visited.size>=5)
})
