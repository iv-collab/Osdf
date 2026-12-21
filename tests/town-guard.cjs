// Run with node --test tests/town-guard.cjs. Use actual world generation,
// detection, movement, projectiles, upkeep and saves, including negative teams.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,strike,warrior,worker,items,B,by,dist,isWall,clearance,hostile,canFight}'+
  '\nexport {tradeOffers} from "./independent.js"'+
  '\nexport {ledgerPage} from "./city-ledger.js"'+
  '\nexport {boroughPanel} from "./borough.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {
 start,step,saveData,attach,spawn,destroy,strike,warrior,worker,items,B,by,dist,
 isWall,clearance,hostile,canFight,tradeOffers,order,contract,ledgerPage,boroughPanel
}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}
const initial=saveData(start({...cfg}))
const fixture=()=>attach(JSON.parse(initial))
const reload=s=>attach(JSON.parse(saveData(s)))
const locals=(s,t)=>s.things.filter(v=>v.hp>0&&v.team===t.id&&!v.hired)
const guards=(s,t)=>locals(s,t).filter(v=>v.kind==='u'&&!items[v.def].civ)
const mobile=(s,t)=>guards(s,t).filter(v=>!v.post&&!v.fall&&!items[v.def].siege)
const offset=(t,v)=>Math.max(Math.abs(v.x-t.x)-t.width/2,Math.abs(v.z-t.z)-t.depth/2)
const front=(t,d)=>({x:t.x+t.axis*(t.width/2+1.05+d),z:t.z})
// The north approach is dry land even on the compact map.
const northWall=(s,t)=>locals(s,t).filter(isWall).sort((a,b)=>
 a.z-b.z||Math.abs(a.x-t.x)-Math.abs(b.x-t.x))[0]
const north=(wall,d)=>({x:wall.x,z:wall.z-1.05-d})
function place(s,t,i,d,team=0){
 const {x,z}=typeof d==='number'?front(t,d):d,v=spawn(s,s.players[team],i,x,z)
 return Object.assign(v,{hp:50000,max:50000,task:'hold'})
}
function advance(s,n,check){
 for(let j=0;j<n;j++){
  step(s)
  check?.()
 }
}
function until(s,success,n,reason){
 for(let j=0;j<n&&!success();j++)step(s)
 assert.ok(success(),reason+' at '+s.time+' seconds')
}

test('Both free cities reinforce every wall and post twelve separate ranged defenders',()=>{
 const kinds=new Set()
 for(const [mapScale,foes,era] of [[1,3,1],[1,1,2],[2,1,4],[2,1,8]]){
  const s=start({...cfg,mapScale,foes,era,defences:'citadel'})
  assert.equal(s.towns.length,2)
  for(const t of s.towns){
   const walls=locals(s,t).filter(isWall)
   if(mapScale>1)assert.ok(walls.some(b=>b.id===t.innerGate))
   for(const b of walls){
    kinds.add(b.def)
    assert.equal(b.max,+items[b.def].m.HP*2)
    assert.equal(b.hp,b.max)
   }
   assert.equal(s.index.get(t.keepId).hp,t.wood?3600:5400)
   const watch=guards(s,t).filter(u=>u.post)
   assert.equal(watch.length,12)
   assert.equal(new Set(watch.map(u=>u.post)).size,12)
   assert.equal(t.plots.filter(q=>q.sentry).length,12)
   assert.equal(watch.filter(u=>items[u.def].civic==='arbalist').length,6)
   for(const u of watch){
    assert.ok(u.sentry&&u.phase==='watch'&&u.sentryHome===u.post&&u.post===u.wallAt)
    assert.ok(u.lift>1&&u.range>4&&!items[u.def].siege)
    assert.ok(walls.some(b=>b.id===u.post))
   }
   const a=boroughPanel(s,t)
   assert.ok(a.guards<=a.limit&&t.pop<=t.cap&&t.cap<=100)
   assert.equal(a.guards,guards(s,t).length)
   assert.equal(a.demand,a.population*.062+a.guards*.028)
   assert.match(ledgerPage(s,t),/Sentries on watch · 12/)
  }
  // Only test the named nations, as other random rivals may have a wall bonus.
  for(const b of s.things.filter(v=>(v.team===0||v.team===1)&&isWall(v)))assert.equal(b.max,+items[b.def].m.HP)
 }
 for(const id of [43,44,45,50,51,56])assert.ok(kinds.has(B[id].id))
})

test('The city watch keeps paid replacements and missing sentries distinct across loads',()=>{
 const old=fixture(),city=old.towns[1],victim=guards(old,city).find(u=>u.sentry)
 const home=victim.sentryHome
 destroy(old,victim)
 const s=reload(old),t=s.towns[1]
 const replacements=()=>guards(s,t).filter(u=>u.sentryHome===home)
 assert.equal(replacements().length,0)
 assert.equal(t.borough.vacancies,1)
 advance(s,30)
 assert.equal(replacements().length,0)
 until(s,()=>replacements().some(u=>u.phase==='watch'&&u.post===home),600,'The city should refill the lost post')
 assert.equal(replacements().length,1)
 assert.equal(t.borough.vacancies,0)
 const saved=reload(s)
 assert.equal(guards(saved,saved.towns[1]).filter(u=>u.sentry).length,12)
})

test('Loading a legacy watch preserves damage and does not create free sentries',()=>{
 let s=fixture(),t=s.towns[0]
 const lost=guards(s,t).filter(u=>u.post).slice(4)
 s.things=s.things.filter(u=>!lost.includes(u))
 for(const u of lost)delete t.plots.find(q=>q.id===u.post).sentry
 const gate=s.index.get(t.frontGate),max=+items[gate.def].m.HP
 gate.max=max;gate.hp=max/2
 for(let j=0;j<2;j++){
  s=reload(s);t=s.towns[0]
  assert.equal(guards(s,t).filter(u=>u.post).length,4)
  assert.equal(s.index.get(t.frontGate).max,max)
  assert.equal(s.index.get(t.frontGate).hp,max/2)
 }
})

test('A 10 m incursion allows local defence without declaring war on traders or the whole team',()=>{
 const s=fixture(),t=s.towns[0],p=s.players[0],wall=northWall(s,t),guard=guards(s,t)[0]
 const civilian=place(s,t,worker,north(wall,3)),v=place(s,t,warrior(1,3),north(wall,10.1))
 assert.ok(clearance(wall,v)>10)
 advance(s,12)
 assert.ok(!t.alert&&!canFight(s,guard,v))
 Object.assign(v,north(wall,10))
 assert.ok(Math.abs(clearance(wall,v)-10)<1e-8)
 advance(s,12)
 assert.ok(t.alert&&t.intruders.includes(v.id))
 assert.ok(canFight(s,guard,v)&&canFight(s,v,guard))
 assert.ok(!canFight(s,guard,civilian)&&!t.intruders.includes(civilian.id))
 assert.ok(!hostile(s,p.id,t.id)&&!hostile(s,t.id,p.id))
 assert.ok(tradeOffers(s,p,t).some(q=>!q.lock))
 assert.equal(civilian.hp,civilian.max)
 Object.assign(v,north(wall,22))
 advance(s,22)
 assert.ok(!t.alert&&!canFight(s,guard,v))
 assert.ok(t.lastCombat>0&&t.lastCombat<s.time)
})

test('Unattended siege equipment and rival soldiers trigger the watch, hidden passengers do not',()=>{
 const s=fixture(),t=s.towns[1]
 const ram=place(s,t,by('machines','Ram'),7)
 const ladder=place(s,t,by('machines','Ladder'),5)
 const rival=place(s,t,warrior(1,3),8,1)
 const hidden=Object.assign(place(s,t,warrior(1,2),3),{hidden:true})
 const boarded=Object.assign(place(s,t,warrior(1,3),3),{embarked:ram.id})
 advance(s,11)
 for(const v of [ram,ladder,rival])assert.ok(t.intruders.includes(v.id),items[v.def].title)
 for(const v of [hidden,boarded])assert.ok(!t.intruders.includes(v.id))
 assert.deepEqual(t.hostile,[])
})

for(const [k,name] of ['Timber','Stone'].entries()){
 test(name+' town fires from the ramparts and the onager while the gates stay defended',()=>{
  const s=fixture(),t=s.towns[k],victim=place(s,t,warrior(1,3),6)
  let bow=false,siege=false
  const defenders=guards(s,t)
  assert.ok(defenders.some(u=>u.post)&&defenders.some(u=>items[u.def].siege))
  advance(s,100,()=>{
   for(const g of mobile(s,t))assert.ok(offset(t,g)<=0,'Guard outside an intact town at '+s.time)
   for(const shot of s.fx){
    if(shot.end!==victim.id||shot.team!==t.id||!shot.ranged)continue
    const u=s.index.get(shot.source)
    if(u?.post&&u.lift>1&&shot.family)bow=true
    if(shot.heavy&&items[u.def].siege)siege=true
   }
  })
  assert.ok(!t.breached&&t.alert)
  assert.ok(bow,'A posted archer must fire')
  assert.ok(siege,'The garrison catapult must fire')
  assert.ok(victim.hp<victim.max)
  const saved=reload(s),town=saved.towns[k],target=saved.index.get(victim.id)
  advance(saved,25)
  assert.ok(town.alert&&town.intruders.includes(target.id))
  assert.ok(target.hp<victim.hp)
 })
}

test('A second threat diverts mobile defenders to a flank without drawing them outside',()=>{
 const s=fixture(),t=s.towns[0]
 const a=place(s,t,warrior(1,3),6),b=place(s,t,warrior(1,3),6)
 Object.assign(b,{x:t.x,z:t.z-t.depth/2-5})
 advance(s,230,()=>{
  for(const g of mobile(s,t))assert.ok(offset(t,g)<=0,'Guard outside an intact town at '+s.time)
 })
 assert.ok(t.alert&&t.intruders.includes(a.id)&&t.intruders.includes(b.id))
 const watch=mobile(s,t)
 assert.ok(watch.some(g=>dist(g,a)<17),'Front defence')
 assert.ok(watch.some(g=>dist(g,b)<16),'Flank defence')
})

test('A breach permits a bounded sortie, then survivors retire to their castle',()=>{
 const s=fixture(),t=s.towns[0],gate=s.index.get(t.frontGate),castle=s.index.get(t.keepId)
 const raider=place(s,t,warrior(1,3),5)
 order(s,[raider],gate)
 assert.ok(hostile(s,raider.team,t.id))
 strike(s,raider,gate,gate.hp*3)
 assert.equal(gate.kind,'ruin')
 raider.task='hold';raider.target=0
 let engaged=false
 advance(s,160,()=>{
  for(const u of mobile(s,t)){
   assert.ok(offset(t,u)<=20)
   if(offset(t,u)>1&&u.action==='attack'&&dist(u,raider)<5)engaged=true
  }
 })
 assert.ok(t.alert&&t.breached)
 assert.ok(engaged,'At least one defender should pass through the breach to fight')
 const sortie=mobile(s,t).filter(g=>offset(t,g)>1)
 assert.ok(sortie.length)
 // A tracked intruder can be pursued past the normal warning line.
 const wall=northWall(s,t)
 Object.assign(raider,north(wall,20))
 advance(s,8)
 assert.ok(t.alert&&t.intruders.includes(raider.id))
 Object.assign(raider,north(wall,20.1))
 advance(s,8)
 assert.ok(!t.alert&&!t.intruders.includes(raider.id))
 advance(s,420,()=>{
  for(const u of mobile(s,t))assert.ok(offset(t,u)<=20,'Pursuit exceeded 20 m')
 })
 assert.ok(!t.alert&&hostile(s,raider.team,t.id),'Persistent war without a nearby threat')
 assert.ok(mobile(s,t).every(u=>offset(t,u)<0))
 assert.ok(sortie.every(u=>dist(u,castle)<19),'Returning troops should regroup at the keep')
})

test('A distant catapult only triggers an alert when it attacks the settlement',()=>{
 const s=fixture(),t=s.towns[0],wall=northWall(s,t),gun=place(s,t,by('machines','Onager'),north(wall,12))
 advance(s,12)
 assert.ok(!t.alert&&clearance(wall,gun)>10)
 order(s,[gun],wall)
 advance(s,25)
 assert.ok(t.alert&&t.intruders.includes(gun.id))
 assert.ok(wall.hp<wall.max)
 // Hold would let the engine keep firing at nearby defenders after war.
 order(s,[gun],north(wall,22))
 advance(s,20)
 assert.ok(clearance(wall,gun)>10)
 assert.ok(!t.alert)
})

test('An independent company keeps its paid mission separate from the local response',()=>{
 const s=fixture(),t=s.towns[0],p=s.players[0]
 p.stock.gold=10000
 assert.ok(!contract(s,p,t,s.players[1]))
 const squad=t.contract.ids.map(id=>s.index.get(id))
 assert.equal(squad.length,30)
 const v=place(s,t,warrior(1,3),4)
 advance(s,40)
 assert.ok(t.alert&&t.intruders.includes(v.id))
 assert.equal(t.contract.target,1)
 assert.equal(t.contract.count,30)
 assert.ok(squad.every(g=>g.hired&&!g.watchTarget&&!canFight(s,g,v)&&g.target!==v.id))
})

test('Quiet crews pay to rebuild the gate and market, pause under siege and resume from a save',()=>{
 const world=fixture(),town=world.towns[0]
 const gate=world.index.get(town.frontGate),market=world.index.get(town.marketId)
 const raider=place(world,town,warrior(1,3),5)
 order(world,[raider],gate)
 for(const target of [gate,market]){
  strike(world,raider,target,target.hp*3)
  assert.equal(target.kind,'ruin')
 }
 raider.task='hold';raider.target=0
 advance(world,40)
 assert.ok(town.alert&&town.breached)
 assert.equal(town.frontGate,gate.id)
 assert.equal(town.marketId,market.id)
 const wood=town.stock.wood,playerWood=world.players[0].stock.wood
 destroy(world,raider)
 advance(world,25)
 assert.ok(!town.alert&&town.breached)
 assert.equal(town.frontGate,gate.id)
 assert.equal(town.marketId,market.id)
 until(world,()=>town.frontGate!==gate.id&&town.marketId!==market.id,20,'Gate and market foundations')
 assert.equal(town.stock.wood,wood-items[gate.def].fee.wood-items[market.def].fee.wood)
 assert.ok(world.players[0].stock.wood>=playerWood)
 advance(world,13)
 const s=reload(world),t=s.towns[0],g=s.index.get(t.frontGate),m=s.index.get(t.marketId)
 assert.ok(g.site>0&&g.site<1&&m.site>0&&m.site<1&&t.breached)
 assert.ok(tradeOffers(s,s.players[1],t).every(q=>q.lock))
 const before=[g.site,m.site]
 const intruder=place(s,t,warrior(1,3),7)
 advance(s,52)
 assert.ok(t.alert&&t.breached)
 assert.deepEqual([g.site,m.site],before)
 destroy(s,intruder)
 until(s,()=>!g.site&&!m.site&&!t.breached,230,'Both sites completed')
 assert.ok(tradeOffers(s,s.players[1],t).some(q=>!q.lock))
 for(const [old,b] of [[gate,g],[market,m]]){
  assert.equal(b.hp,b.max)
  assert.equal(b.max,old.max)
  for(const key of ['def','x','z','angle','r','span'])assert.equal(b[key],old[key])
  assert.equal(locals(s,t).filter(u=>u.kind==='b'&&dist(u,b)<.01).length,1)
  assert.equal(t.plots.filter(q=>q.id===b.id).length,1)
 }
})

test('A fallen sentry clears a ruined wall, returns after repair, and a lost catapult is replaced',()=>{
 const s=fixture(),t=s.towns[0],sentry=guards(s,t).find(u=>u.sentryHome)
 const wall=s.index.get(sentry.post),plot=t.plots.find(q=>q.id===wall.id)
 const gun=guards(s,t).find(u=>items[u.def].siege),v=place(s,t,warrior(1,3),3)
 order(s,[v],wall)
 strike(s,v,wall,wall.hp*3)
 destroy(s,gun,v)
 destroy(s,v)
 assert.ok(!sentry.post&&sentry.hp>0)
 advance(s,18)
 assert.ok(!guards(s,t).some(u=>items[u.def].siege))
 until(s,()=>plot.id!==wall.id&&!t.breached&&sentry.post===plot.id&&sentry.phase==='watch',320,
  'The fallen sentry should clear the site and remount the new wall')
 assert.equal(sentry.sentryHome,plot.id)
 assert.ok(sentry.lift>1)
 const guns=guards(s,t).filter(u=>items[u.def].siege)
 assert.equal(guns.length,1)
 assert.ok(guns[0].id!==gun.id&&guns[0].def===gun.def)
 assert.ok(t.stock.wood<2800-items[gun.def].fee.wood)
})

test('A city without materials waits, repairs damage once funded and never resurrects a fallen keep',()=>{
 const s=fixture(),t=s.towns[0],castle=s.index.get(t.keepId),gate=s.index.get(t.frontGate)
 const v=place(s,t,warrior(1,3),5)
 order(s,[v],gate)
 strike(s,v,gate,gate.hp*3)
 strike(s,v,castle,castle.hp*.25)
 destroy(s,v)
 const damaged=castle.hp
 t.stock.wood=0;t.stock.stone=0
 advance(s,60)
 assert.equal(t.frontGate,gate.id)
 assert.equal(castle.hp,damaged)
 t.stock.wood=500;t.stock.stone=500
 until(s,()=>castle.hp===castle.max&&t.frontGate!==gate.id,120,'Funded castle repairs')
 assert.ok(t.stock.stone<500)
 const attacker=place(s,t,warrior(1,3),2)
 strike(s,attacker,s.index.get(t.frontGate),100000)
 strike(s,attacker,castle,100000)
 destroy(s,attacker)
 assert.ok(t.dead)
 const saved=reload(s),lost=saved.towns[0]
 advance(saved,140)
 assert.ok(lost.dead&&!saved.index.get(lost.keepId)?.hp&&!saved.index.get(lost.frontGate)?.hp)
 assert.ok(!locals(saved,lost).some(b=>b.townKeep))
 assert.ok(tradeOffers(saved,saved.players[1],lost).every(q=>q.lock))
})
