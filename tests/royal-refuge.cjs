const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const source=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:source+
  '\nexport {spawn,at,B,dist,alive,canFight,destroy,strike,launch,invoke,royalGlory,economy,warrior}\n'+
  'export {royalRefuge} from "./world.js"\nexport {unitFood,foodBudget} from "./food.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,dist,at,B,alive,canFight,destroy,strike,launch,invoke,
 royalGlory,royalRefuge,unitFood,foodBudget,sendRuler,releaseRuler,shelterOf,order,cancelOrders,
 warrior,placeReason,build}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'kingdom',front:0,nation:'France',rival:'Egypt',
 foes:1,era:4,biome:'valley',level:1,mode:'regicide',volcanoCount:0,vikingCount:0,strongholdCount:0}
const game=saveData(start({...cfg}))
function fixture(angle=0){
 const s=attach(JSON.parse(game)),p=s.players[0],king=alive(s,p)
 const base=s.map.bases[0]
 let b
 for(let z=base.z-26;z<base.z+27&&!b;z+=2)for(let x=base.x-18;x<base.x+22&&!b;x+=2){
  if(placeReason(s,p,royalRefuge,x,z,angle))continue
  b=build(s,p,royalRefuge,x,z,angle)
 }
 assert.equal(b?.kind,'b',String(b))
 assert.match(sendRuler(s,p,b),/finished/)
 b.site=0;b.hp=b.max
 return {s,p,b,king}
}
function arrive(s,u,b){
 for(let i=0;i<450&&u.task==='refuge';i++)step(s)
 assert.equal(u.refuge,b.id,'Ruler did not enter. '+JSON.stringify([u.x,u.z,u.task,b.x,b.z,u.door,s.logs[0]]))
 assert.equal(u.hidden,true)
 assert.equal(b.sheltering,u.id)
 assert.equal(shelterOf(s,s.players[u.team]),b)
}
test('Royal refuge requires the living ruler, a completed friendly castle and an actual journey',()=>{
 const {s,p,b,king}=fixture(Math.PI/4)
 assert.match(sendRuler(s,s.players[1],b),/own/)
 assert.match(sendRuler(s,p,{...b}),/own/)
 assert.match(sendRuler(s,p,s.things.find(t=>t.def===B[0].id)),/own/)
 const hp=king.hp,origin={...king}
 order(s,[king],b)
 assert.equal(king.task,'refuge')
 assert.equal(king.target,b.id)
 step(s)
 assert(!king.hidden&&!b.sheltering)
 assert(dist(king,origin)>0&&dist(king,origin)<.7)
 assert(canFight(s,alive(s,s.players[1]),king))
 assert.equal(cancelOrders(s,[king]).count,1)
 assert.equal(king.task,'idle')
 assert.equal(sendRuler(s,p,b),undefined)
 order(s,[king],{x:origin.x+3,z:origin.z})
 assert.equal(king.task,'walk')
 assert.equal(sendRuler(s,p,b),undefined)
 step(s)
 const restored=attach(JSON.parse(saveData(s)))
 const unit=restored.index.get(king.id),fort=restored.index.get(b.id)
 arrive(restored,unit,fort)
 assert.equal(unit.hp,hp)
 assert.equal(unit.x,fort.x)
 assert.equal(unit.z,fort.z)
 assert.equal(unit.task,'idle')
 assert.equal(restored.paths.has(unit.id),false)
})
test('Sheltered rulers retain health, food demand and Glory, cannot cast or be hit, and leave by the steps',()=>{
 const {s,p,king,b}=fixture(Math.PI/2),rival=alive(s,s.players[1])
 const rate=unitFood(king,p),glory=royalGlory(s,p)
 assert(glory>0)
 Object.assign(king,at(b,0,3.5))
 king.hp-=20
 const hp=king.hp
 const pending=launch(s,rival,king,100)
 Object.assign(king,{aimBurnNext:s.time+1,aimBurnUntil:s.time+4,aimBurnSource:rival.id,aimBurnTeam:rival.team})
 assert.equal(sendRuler(s,p,b),undefined)
 arrive(s,king,b)
 assert.equal(king.aimBurnNext,undefined)
 assert(!pending.pending)
 assert.equal(royalGlory(s,p),glory)
 assert.equal(unitFood(king,p),rate)
 assert.match(invoke(s,p,king,'aegis'),/Select/)
 assert.equal(canFight(s,rival,king),false)
 assert.equal(canFight(s,king,rival),false)
 assert.equal(canFight(s,rival,b),true)
 strike(s,rival,king,1e6)
 order(s,[king],rival)
 step(s)
 assert.equal(king.hp,hp)
 assert.equal(king.task,'idle')
 assert.equal(king.x,b.x)
 assert.match(releaseRuler(s,s.players[1],b),/No ruler/)
 assert.match(sendRuler(s,p,b),/already/)
 assert.equal(releaseRuler(s,p,b),undefined)
 assert(!king.hidden&&!king.refuge&&!b.sheltering)
 assert.equal(shelterOf(s,p),null)
 assert(Math.abs(king.x-b.x-3.5)<1e-6)
 assert.equal(king.hp,hp)
 assert(canFight(s,rival,king))
 assert.equal(invoke(s,p,king,'aegis'),undefined)
})
test('A destroyed shelter exposes its occupant and the next attack can end Regicide',()=>{
 const {s,p,b,king}=fixture()
 sendRuler(s,p,b)
 arrive(s,king,b)
 const loaded=attach(JSON.parse(saveData(s))),q=loaded.players[0]
 const refuge=loaded.index.get(b.id),u=alive(loaded,q)
 assert.equal(shelterOf(loaded,q),refuge)
 const foe=spawn(loaded,loaded.players[1],warrior(4,3),refuge.x+1,refuge.z+5)
 strike(loaded,foe,refuge,1e6)
 assert.equal(refuge.kind,'ruin')
 assert(!u.hidden&&!u.refuge&&!refuge.sheltering)
 assert(!loaded.result)
 assert(dist(u,refuge)>=3)
 assert(!loaded.map.wet(u.x,u.z))
 assert(canFight(loaded,foe,u))
 strike(loaded,foe,u,1e6)
 assert.equal(u.kind,'corpse')
 assert.equal(loaded.result.win,false)
})
test('Destroyed destinations cancel walks, missing refuge saves never trap the ruler',()=>{
 const {s,p,b,king}=fixture()
 assert.equal(sendRuler(s,p,b),undefined)
 destroy(s,b)
 step(s)
 assert(!king.hidden&&!king.refuge)
 assert.equal(king.task,'idle')
 Object.assign(king,{refuge:b.id,hidden:true})
 const loaded=attach(JSON.parse(saveData(s)))
 assert(!alive(loaded,loaded.players[0]).hidden)
 assert.equal(shelterOf(loaded,loaded.players[0]),null)
})
test('The lethal starvation option applies even inside a Royal refuge',()=>{
 for(const lethal of [false,true]){
  const {s,p,b,king}=fixture()
  sendRuler(s,p,b)
  arrive(s,king,b)
  s.cfg.starveLeaders=lethal
  king.hp=king.max*.004
  p.stock.food=-1
  foodBudget(s,p,-1,p.food,true,destroy,()=>{})
  assert.equal(!!s.result,lethal)
  assert.equal(!!b.sheltering,!lethal)
  if(lethal)assert.equal(king.kind,'corpse')
  else assert(king.hp>0)
 }
})
test('A locked castle gate blocks a journey to an outside refuge and interrupts an existing journey',()=>{
 const s=start({...cfg,defences:'citadel'}),p=s.players[0],king=alive(s,p)
 const base=s.map.bases[0],gates=s.things.filter(v=>v.team===0&&v.def===B[45].id)
 const fort=spawn(s,p,royalRefuge,base.x,base.z+28)
 Object.assign(fort,{angle:0,plotVersion:1})
 assert.equal(gates.length,4)
 for(const gate of gates)gate.locked=true
 assert.match(sendRuler(s,p,fort),/route/)
 assert(!king.hidden)
 for(const gate of gates)gate.locked=false
 assert.equal(sendRuler(s,p,fort),undefined)
 step(s)
 for(const gate of gates)gate.locked=true
 step(s)
 assert.equal(king.task,'idle')
 assert(!king.hidden)
 for(const gate of gates)gate.locked=false
 assert.equal(sendRuler(s,p,fort),undefined)
 arrive(s,king,fort)
})
