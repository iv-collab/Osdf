// Run from the game directory with node --test tests/lifespan.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:[
  'sim','world','lifespan','longships','treasure'
 ].map(name=>'export * from "./'+name+'.js"').join('\n')},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {
 start,step,saveData,attach,items,ages,immortal,due,advanceService,all,by,mint,
 placeReason,build,worker,warrior,modern,fitShip,embark,CREW_HP,roster,recallHero,produce,choices,sign,B
}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:0,era:1,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0}
const initial=saveData(start({...cfg}))
const fixture=()=>attach(JSON.parse(initial))
const ownSoldiers=s=>s.things.filter(u=>u.team===0&&ages(u))
function wait(s,check){
 for(let j=0;j<800&&!check();j++)step(s)
 assert.ok(check(),'Expected task to finish within 80 simulation seconds')
}
function construct(s,i){
 const p=s.players[0],home=s.map.bases[0]
 const builders=s.things.filter(u=>u.team===0&&u.def===worker.id&&u.hp>0)
 Object.assign(p.stock,{stone:5000,wood:5000,gold:5000})
 for(let r=9;r<38;r+=2)for(let k=0;k<40;k++){
  const x=home.x+r*Math.cos(k*Math.PI/20),z=home.z+r*Math.sin(k*Math.PI/20)
  if(placeReason(s,p,i,x,z))continue
  const b=build(s,p,i,x,z,0,builders)
  assert.ok(b.site)
  wait(s,()=>!b.site)
  return b
 }
 assert.fail('No spot for '+i.n)
}

function monument(s){return construct(s,all('monuments').find(i=>i.e===s.players[0].era))}

test('Soldiers serve two eras. Civilian, support, sovereign and machine roles are exempt',()=>{
 const unit=(i,data={})=>({kind:'u',hp:100,def:i.id,...data})
 for(const i of [warrior(1,2),warrior(1,3),by('newunits','Hussar'),...roster])
  assert.equal(ages(unit(i)),true,i.n)
 for(const i of [worker,by('civilians','Medic'),by('newunits','Drummer'),
  by('newunits','Sovereign'),by('machines','Ram'),by('ships','Longship')])
  assert.equal(ages(unit(i)),false,i.n)
 assert.ok(!ages(unit(warrior(1,3),{royal:true})))
 const troop=(id,data)=>unit(warrior(1,3),{id,team:0,...data})
 const old=troop(1,{guard:true,service:1,enemy:6}),newHire=troop(2,{hired:true})
 const rival=troop(3,{team:1,service:2,windTarget:1,target:1,enemy:1,task:'attack'})
 const dead=troop(4,{hp:0,service:1})
 const s={things:[old,newHire,rival,dead],paths:new Map([[1,{}],[3,{}]])},p={id:0}
 assert.equal(due(s,p),1)
 assert.equal(advanceService(s,p,(scene,v)=>{assert.equal(v,old);v.hp=0;v.kind='corpse'}),1)
 assert.deepEqual(s.things.map(u=>u.service),[2,1,2,1])
 assert.equal(old.enemy,0)
 assert.equal(rival.task,'idle');assert.equal(rival.windTarget,0);assert.equal(rival.target,0)
 assert.equal(s.paths.size,0)
 assert.equal(due(s,p),1)
})

test('Real monuments, modernization, saves, loot, and permanent stone transferred to the vault',()=>{
 let s=fixture(),p=s.players[0]
 const troops=ownSoldiers(s)
 assert.equal(due(s,p),0)
 const protectedId=troops.find(v=>v.hero).id
 const ordinary=troops.find(v=>!v.hero)
 const item=ordinary.bag[0].id
 const stone=mint(s,'immortal',3)
 s.index.get(protectedId).bag.push(stone)
 monument(s)
 assert.equal(p.era,2)
 assert.equal(due(s,p),troops.length-1)
 assert.ok(troops.every(v=>v.service===1&&v.hp>0))
 assert.equal(modern(s,ordinary),undefined)
 wait(s,()=>ordinary.era===2)
 assert.equal(ordinary.service,1)
 s=attach(JSON.parse(saveData(s)));p=s.players[0]
 const captain=s.index.get(protectedId),lost=p.lost
 assert.equal(due(s,p),troops.length-1)
 monument(s)
 assert.equal(p.era,3)
 assert.equal(p.lost-lost,troops.length-1)
 const corpse=s.index.get(ordinary.id)
 assert.equal(corpse.kind,'corpse')
 assert.ok(corpse.spoils.some(t=>t.id===item))
 assert.equal(captain.service,2);assert.ok(immortal(captain))
 assert.equal(due(s,p),0)
 assert.ok(s.things.filter(v=>v.team===0&&(v.royal||v.def===worker.id)).every(v=>v.hp>0&&v.service==null))
 const location=captain.bag.findIndex(t=>t.id===stone.id)
 assert.ok(location>=0);p.vault.push(...captain.bag.splice(location,1))
 assert.equal(due(s,p),1)
 // Keep the seat of government current so the third advance is safe.
 const manor=s.things.find(v=>v.team===0&&items[v.def].title==='Manor')
 modern(s,manor);wait(s,()=>manor.era===3)
 monument(s);assert.equal(p.era,4)
 assert.equal(captain.kind,'corpse')
 assert.ok(p.vault.some(t=>t.id===stone.id))
})

test('Passenger deaths update crew, hull and world loot without duplicating records',()=>{
 let s=fixture(),p=s.players[0]
 const [a,b]=ownSoldiers(s)
 const sailor=structuredClone(a)
 Object.assign(sailor,{viking:'ship',id:++s.id,def:by('ships','Longship').id,hp:240,max:480})
 s.things.push(sailor);s.index.set(sailor.id,sailor);fitShip(s,p,sailor)
 b.bag.push(mint(s,'immortal',3))
 a.service=b.service=1
 const gear=a.bag[0].id
 b.x=a.x;b.z=a.z
 assert.equal(embark(s,sailor,[a,b]),'')
 assert.equal(sailor.onboard,2)
 assert.equal(sailor.max,480+2*CREW_HP)
 assert.equal(due(s,p),1)
 s=attach(JSON.parse(saveData(s)));p=s.players[0]
 const ship=s.index.get(sailor.id)
 ship.z=s.map.bridges[0]+8;ship.x=s.map.river(ship.z)
 assert.ok(s.map.wet(ship.x,ship.z))
 assert.equal(due(s,p),1)
 monument(s)
 assert.equal(ship.gunners,1);assert.equal(ship.onboard,1);assert.equal(ship.cargoPop,1)
 assert.equal(ship.max,480+CREW_HP);assert.equal(ship.hp,ship.max/2)
 assert.equal(ship.cargo[0].id,b.id);assert.equal(ship.cargo[0].service,2)
 assert.equal(ship.cargo[0].embarked,ship.id)
 assert.ok(!s.index.has(b.id))
 const body=s.index.get(a.id)
 assert.equal(body.kind,'corpse');assert.ok(!body.embarked)
 assert.ok(!s.map.wet(body.x,body.z))
 assert.ok(body.spoils.some(t=>t.id===gear))
 assert.equal(s.things.filter(v=>v.id===a.id).length,1)
})

test('Hired troops, riders, household guards, and all four heroes expire. Recalled heroes start fresh.',()=>{
 const s=start({...cfg,era:2}),p=s.players[0]
 const hall=construct(s,B[65])
 p.stock.gold=10000
 assert.equal(recallHero(s,p,hall,3),undefined)
 p.court.purse=200
 assert.equal(sign(s,p,'hire'),undefined)
 const post=construct(s,B[5])
 const hire=by('newunits','Sahel guard archer')
 assert.ok(choices(p,post).includes(hire))
 assert.equal(produce(s,post,hire),undefined)
 wait(s,()=>!post.queue.length)
 const soldiers=ownSoldiers(s)
 assert.ok(soldiers.some(v=>v.guard))
 assert.ok(soldiers.some(v=>v.def===hire.id))
 assert.ok(soldiers.some(v=>items[v.def].horse))
 assert.equal(soldiers.filter(v=>v.hero).length,4)
 monument(s)
 assert.equal(due(s,p),soldiers.length)
 monument(s)
 for(const u of soldiers){
  assert.equal(u.kind,'corpse')
  assert.equal(u.task,'idle');assert.equal(u.target,0);assert.equal(u.enemy,0)
 }
 p.stock.gold=10000
 for(let slot=0;slot<roster.length;slot++){
  const id=s.heroIds[slot]
  assert.equal(recallHero(s,p,hall,slot),undefined)
  const fresh=s.index.get(s.heroIds[slot])
  assert.notEqual(fresh.id,id)
  assert.ok(fresh.hp>0&&fresh.hero&&ages(fresh))
  assert.equal(fresh.service??0,0)
 }
 assert.equal(due(s,p),0)
})

test('A posted archer keeps the same stone across advances. Expired archers release their wall slots.',()=>{
 const s=start({...cfg,defences:'stone'}),p=s.players[0]
 const crew=ownSoldiers(s).filter(u=>u.post)
 assert.ok(crew.length>=2)
 const [first,...rest]=crew,stone=mint(s,'immortal',3)
 first.bag.push(stone)
 for(const u of crew)u.service=1
 assert.equal(due(s,p),rest.length)
 monument(s)
 assert.ok(first.post&&first.service===2)
 for(const u of rest){
  assert.equal(u.kind,'corpse')
  assert.ok(!u.wallAt&&!u.post&&!u.target&&!u.goal)
 }
 monument(s)
 assert.ok(first.post&&first.service===3)
 assert.ok(first.bag.includes(stone))
})

test('Units recruited in each of the eight eras age by their own realm’s advances, even without an initialized bag',()=>{
 const soldiers=all('warriors').map(i=>({id:i.id,kind:'u',hp:50,team:1,def:i.id}))
 const s={things:soldiers},p={id:1}
 assert.ok(soldiers.length>=40&&soldiers.every(ages))
 const destroy=(_,u)=>{u.kind='corpse';u.hp=0}
 assert.equal(advanceService(s,{id:0},destroy),0)
 assert.ok(soldiers.every(v=>v.service==null))
 assert.equal(advanceService(s,p,destroy),0)
 assert.equal(due(s,p),soldiers.length)
 assert.equal(advanceService(s,p,destroy),soldiers.length)
 assert.equal(due(s,p),0)
})
