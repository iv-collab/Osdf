const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const sim=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:sim+
  '\nexport {spawn,destroy,warrior,dist}\nexport * from "./treasure.js"'+
  '\nexport {fallStronghold} from "./stronghold-fall.js"'+
  '\nexport {initStrongholds} from "./stronghold-sites.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,saveData,attach,spawn,destroy,warrior,dist,initStrongholds,fallStronghold,recruitGuards,wares,mint,
 autoCollect,bagSize}=mod.exports
const cfg={mapScale:2,seed:669,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0,strongholdCount:1}
const initial=start({...cfg})
initStrongholds(initial,spawn)
const snapshot=saveData(initial)
function fixture(){
 const s=attach(JSON.parse(snapshot))
 initStrongholds(s,spawn)
 const [p]=s.strongholds,keep=s.index.get(p.keepId),guards=p.garrison.map(id=>s.index.get(id))
 const attacker=spawn(s,s.players[0],warrior(1,3),p.x,p.z+7)
 keep.hp=0;keep.kind='ruin'
 return {s,p,keep,guards,attacker}
}
test('A full army inherits the surviving garrison in place, retaining gear, talents and health',()=>{
 const {s,p,keep,guards,attacker}=fixture()
 s.players[0].cap=0
 const hero=s.index.get(p.heroId),archers=guards.filter(u=>u.rampart)
 const lost=archers.pop()
 destroy(s,lost)
 const roster=s.heroIds.slice()
 hero.hp-=271;hero.bag.push(mint(s,'immortalRose',3));hero.ward=s.time+10
 const personal=u=>[u.hp,u.max,u.atk,u.kills,u.packXP,u.talents,u.focusSkill,u.nickname,u.livery,u.worn,u.bag,u.ward]
 const before=structuredClone(guards.map(personal))
 for(const u of guards)if(u!==lost){
  Object.assign(u,{task:'attack',enemy:attacker.id,windTarget:attacker.id,target:attacker.id,path:[1,2],trail:[3]})
  s.paths.set(u.id,[1,2])
 }
 Object.assign(attacker,{task:'attack',enemy:hero.id,windTarget:hero.id,target:keep.id,volleyTargets:[hero.id,keep.id,1234567]})
 s.fx.push({source:attacker.id,end:hero.id,pending:true},{source:hero.id,end:attacker.id,pending:true},{source:999999,end:999998,pending:true})
 const out=fallStronghold(s,p,keep,attacker)
 assert.equal(out.count,0)
 assert.ok(p.ruined&&!p.dead)
 assert.ok(!recruitGuards(s,s.players[1],p).ok)
 assert.ok(recruitGuards(s,s.players[0],p).ok)
 assert.ok(!recruitGuards(s,s.players[0],p).ok)
 assert.equal(p.recruited,guards.length-1)
 assert.equal(s.villages[0].capture,undefined)
 assert.equal(p.dead,true)
 assert.equal(lost.team,p.id)
 assert.equal(lost.kind,'corpse')
 assert.ok(hero.hero&&hero.epic)
 assert.deepEqual(s.heroIds,roster)
 assert.deepEqual(guards.map(personal),before)
 assert.deepEqual(s.fx.slice(-3).map(v=>v.pending),[false,false,true])
 assert.deepEqual(attacker.volleyTargets,[1234567])
 assert.ok(!attacker.enemy&&!attacker.target&&!attacker.windTarget)
 for(const u of guards)if(u!==lost){
  assert.equal(s.index.get(u.id),u)
  assert.equal(u.team,0)
  assert.equal(u.task,'idle')
  assert.ok(!u.path&&!u.station&&!u.rampart&&!u.trail&&!u.target&&!u.windTarget&&!u.enemy&&!s.paths.has(u.id))
 }
 for(const u of archers){
  assert.ok(!s.map.wet(u.x,u.z)&&dist(u,keep)>keep.r)
  assert.equal(u.oldX,u.x);assert.equal(u.oldZ,u.z)
  for(const v of guards)if(v!==u&&v!==lost)assert.ok(dist(u,v)>=u.r+v.r)
 }
})

test('A unique epic cache persists through reload and shares the existing Auto-loot and capacity rules',()=>{
 const {s,p,keep,attacker,guards}=fixture()
 for(const u of guards)u.autoCollect=false
 const {hoard}=fallStronghold(s,p,keep,attacker)
 assert.equal(hoard.team,0)
 assert.equal(s.index.get(hoard.id),hoard)
 assert.ok(hoard.spoils.every(t=>t.quality===3))
 assert.ok(hoard.spoils.some(t=>wares[t.key].legendary&&t.aura?.power>=10))
 assert.ok(hoard.spoils.some(t=>t.origin.startsWith('Artifact')))
 assert.ok(hoard.spoils.some(t=>wares[t.key].permanent))
 const ids=hoard.spoils.map(t=>t.id)
 assert.equal(new Set(ids).size,ids.length)
 assert.equal(fallStronghold(s,p,keep,attacker),undefined)
 assert.deepEqual(s.drops.filter(b=>b.hoard),[hoard])
 attacker.x=hoard.x;attacker.z=hoard.z
 while(attacker.bag.length<bagSize(attacker)-1)attacker.bag.push(mint(s,'tonic'))
 autoCollect(s)
 assert.equal(attacker.bag.at(-1).id,ids[0])
 assert.equal(hoard.spoils.length,ids.length-1)
 const restored=attach(JSON.parse(saveData(s)))
 initStrongholds(restored,spawn)
 const drop=restored.index.get(hoard.id)
 assert.deepEqual(drop.spoils,hoard.spoils)
 assert.ok(restored.strongholds[0].ruined&&!restored.strongholds[0].dead)
 assert.equal(restored.index.get(guards[0].id).team,p.id)
 assert.ok(recruitGuards(restored,restored.players[0],restored.strongholds[0]).ok)
 assert.equal(restored.index.get(guards[0].id).team,0)
 const next=spawn(restored,restored.players[0],warrior(1,3),drop.x,drop.z)
 autoCollect(restored)
 assert.deepEqual(next.bag.map(t=>t.id),ids.slice(1))
 assert.equal(restored.index.has(drop.id),false)
})

test('Only the credited realm receives survivors and a disaster cannot award the human player a free army',()=>{
 for(const credit of [null,{team:-3},{team:1}]){
  const {s,p,keep,guards}=fixture()
  const result=fallStronghold(s,p,keep,credit)
  if(credit?.team===1){
   assert.ok(!recruitGuards(s,s.players[0],p).ok)
   assert.ok(recruitGuards(s,s.players[1],p).ok)
   assert.ok(guards.every(u=>u.team===1))
   assert.equal(result.hoard.team,1)
  }else{
   assert.equal(result.count,0)
   assert.ok(guards.every(u=>u.team===p.id))
   assert.equal(result.hoard.team,0)
   assert.ok(result.hoard.spoils.some(t=>wares[t.key].legendary))
  }
  assert.equal(s.drops.length,1)
 }
})

test('A destroyed, empty keep drops one cache even if no commander or guards survive',()=>{
 const {s,p,keep,guards,attacker}=fixture()
 keep.hp=1
 assert.equal(fallStronghold(s,p,keep,attacker),undefined)
 keep.hp=0
 assert.equal(fallStronghold(s,p,{...keep},attacker),undefined)
 assert.equal(fallStronghold(s,{...p},keep,attacker),undefined)
 assert.ok(!p.dead&&!keep.looted&&!s.drops.length)
 for(const u of guards)destroy(s,u)
 const {count,hoard}=fallStronghold(s,p,keep,null)
 assert.equal(count,0)
 assert.ok(guards.every(v=>v.hp===0&&v.team===p.id))
 assert.equal(s.drops.length,1)
 assert.equal(s.index.get(hoard.id),hoard)
 assert.equal(fallStronghold(s,p,keep,attacker),undefined)
})

test('A keep with no linked village still awards surviving troops directly',()=>{
 const {s,p,keep,guards,attacker}=fixture()
 s.villages=[]
 const out=fallStronghold(s,p,keep,attacker)
 assert.equal(out.count,guards.length)
 assert.ok(p.dead&&guards.every(u=>u.team===0))
})
