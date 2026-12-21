// Run node --test tests/defender-loot.cjs. Use actual world generation,
// paths, ownership, combat, cached possessions and save/load boundaries.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,warrior,worker,items,dist,recoverLoot}'+
  '\nexport {mint,bagSize,dropItem,groundBag} from "./treasure.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,destroy,warrior,worker,items,dist,recoverLoot,mint,bagSize,dropItem,groundBag}=mod.exports
const cfg={mapScale:2,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:5,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0,strongholdCount:1,strongholdHP:'random'}
const initial=saveData(start({...cfg}))
const restore=s=>attach(JSON.parse(s?saveData(s):initial))
const crew=(s,p)=>s.things.filter(u=>u.team===p.id&&u.kind==='u'&&u.hp>0)
const runs=(s,p)=>crew(s,p).filter(u=>u.lootRun)
function advance(s,n){for(let i=0;i<n;i++)step(s)}
function until(s,success,n,reason){
 for(let i=0;i<n&&!success();i++)step(s)
 assert.ok(success(),reason+' at '+s.time+' seconds')
}
function intruder(s,p,d=7){
 const x=p.stronghold?p.x:p.x+p.axis*(p.width/2+1.05+d)
 const z=p.stronghold?p.z+5.4+d:p.z
 const u=spawn(s,s.players[1],warrior(3,3),x,z)
 return Object.assign(u,{task:'hold',hp:1,atk:0.01})
}
function load(s,u,n=1){
 const t=mint(s,'immortalRose',3)
 t.readyAt=88;t.origin='Shrine of testing'
 u.bag=[t]
 while(u.bag.length<n)u.bag.push(mint(s,'tonic'))
 return t
}
const ids=items=>items.map(t=>t.id).sort((a,b)=>a-b)
function comparePile(actual,expected){
 const sort=list=>list.slice().sort((a,b)=>a.id-b.id)
 assert.deepEqual(sort(actual),sort(expected))
}
for(const label of ['Independent city','Stronghold'])test(label+' guards walk to a kill, save en route, return, then release the whole cache once',()=>{
 const s=restore(),home=label==='Stronghold'?s.strongholds[0]:s.towns[0]
 const victim=intruder(s,home),relic=load(s,victim)
 until(s,()=>victim.dead,100,'defenders did not kill a local attacker')
 assert.ok(!home.warChest)
 const stolen=structuredClone(victim.spoils),gold=victim.loot,materials=structuredClone(victim.reagents)
 assert.ok(stolen.some(t=>t.id===relic.id))
 until(s,()=>runs(s,home).length,35,'no patrol after combat')
 const guard=runs(s,home)[0]
 assert.ok(!guard.rampart&&!guard.post&&!guard.sentry&&!guard.hired&&!items[guard.def].civ)
 assert.equal(guard.lootRun.target,victim.id)
 assert.ok(guard.action==='walk'&&dist(guard,victim)>1.3)
 const loaded=restore(s),p=loaded.players[home.id],u=loaded.index.get(guard.id),body=loaded.index.get(victim.id)
 until(loaded,()=>u.lootRun?.cargo,400,'no physical pickup')
 assert.ok(dist(u,body)<=1.3)
 assert.ok(!body.spoils.length&&!body.loot&&!body.reagents)
 assert.deepEqual(u.lootRun.cargo.spoils,stolen)
 assert.ok(!p.warChest)
 const saved=restore(loaded),c=saved.players[p.id],keep=saved.index.get(c.keepId)
 until(saved,()=>c.warChest,700,'no return to keep')
 assert.ok(dist(keep,saved.index.get(u.id))<=keep.r+1.4+1e-8)
 comparePile(c.warChest.spoils,stolen)
 assert.equal(c.warChest.loot,gold)
 assert.deepEqual(c.warChest.reagents,materials)
 advance(saved,10)
 assert.equal(runs(saved,c).length,0)
 const final=restore(saved),h=final.players[c.id],attacker=spawn(final,final.players[0],worker,keep.x,keep.z+9)
 destroy(final,final.index.get(keep.id),attacker)
 assert.ok(!h.warChest&&!h.lootWatch)
 const bag=final.drops.find(v=>v.reclaimed)
 assert.ok(bag&&bag.hoard&&bag.team===0)
 assert.equal(final.drops.filter(v=>v.reclaimed).length,1)
 const captured=bag.spoils.filter(t=>ids(stolen).includes(t.id))
 comparePile(captured,stolen)
 const again=restore(final),cache=again.index.get(bag.id),player=again.players[0],looter=again.index.get(attacker.id)
 looter.x=cache.x;looter.z=cache.z
 const before=player.stock.gold+player.court.purse,dust=player.forge.dust
 assert.ok(recoverLoot(again,player,looter,cache))
 assert.equal(recoverLoot(again,player,looter,cache),'')
 comparePile(looter.bag.filter(t=>ids(stolen).includes(t.id)),stolen)
 assert.equal(player.stock.gold+player.court.purse,before+gold)
 assert.equal(player.forge.dust,dust+materials.dust)
 assert.equal(again.index.has(cache.id),false)
})

test('All unclaimed corpses within 15 m of a wall are swept in repeated, capacity-limited trips',()=>{
 const s=restore(),p=s.strongholds[0],keep=s.index.get(p.keepId)
 const a=intruder(s,p,15),b=intruder(s,p,14),far=intruder(s,p,15.01),trigger=intruder(s,p)
 load(s,a,30)
 for(const v of [a,b,far])destroy(s,v)
 advance(s,1)
 assert.equal(p.lootWatch,undefined)
 destroy(s,trigger,keep)
 const expected=structuredClone([...a.spoils,...b.spoils,...trigger.spoils]),untouched=structuredClone(far.spoils)
 const user=s.players[0],worker1=spawn(s,user,worker,b.x,b.z)
 worker1.bag=[mint(s,'boots')]
 const own=worker1.bag[0]
 assert.equal(dropItem(s,user,worker1,own.id),'')
 const trophy=groundBag(s,0,b)
 trophy.hoard='Another claim'
 trophy.spoils.push(mint(s,'ruby'))
 let full=false,progress=false
 for(let i=0;i<750&&p.warChest?.spoils.length!==expected.length;i++){
  step(s)
  const claimed=new Set()
  for(const u of runs(s,p)){
   const job=u.lootRun
   if(job.target){
    assert.ok(!claimed.has(job.target))
    claimed.add(job.target)
   }
   if(job.cargo){
    assert.ok(job.cargo.spoils.length<=bagSize(u))
    if(job.cargo.spoils.length===bagSize(u))full=true
   }
  }
  if(p.warChest&&a.spoils.length)progress=true
 }
 assert.ok(full&&progress)
 comparePile(p.warChest.spoils,expected)
 assert.deepEqual(far.spoils,untouched)
 assert.equal(s.drops.length,2)
 assert.equal(s.drops[0].spoils[0],own)
 assert.equal(trophy.spoils.length,1)
})

test('Combat takes priority and a keep falling during the return preserves held cargo',()=>{
 const s=restore(),p=s.strongholds[0],keep=s.index.get(p.keepId),v=intruder(s,p)
 const threat=intruder(s,p,5)
 threat.hp=threat.max=40000
 destroy(s,v,keep)
 const stolen=structuredClone(v.spoils)
 advance(s,40)
 assert.equal(runs(s,p).length,0)
 threat.z=p.z+30
 until(s,()=>runs(s,p).some(u=>u.lootRun.cargo),100,'no patrol after withdrawal')
 const courier=runs(s,p).find(u=>u.lootRun.cargo)
 threat.z=p.z+10
 advance(s,12)
 assert.ok(courier.lootRun.paused&&!p.warChest)
 destroy(s,keep,s.index.get(s.heroId))
 assert.ok(!courier.lootRun&&!p.warChest&&!p.lootWatch)
 const bag=s.drops.find(d=>d.reclaimed)
 comparePile(bag.spoils.filter(t=>ids(stolen).includes(t.id)),stolen)
 advance(s,30)
 assert.equal(s.drops.filter(d=>d.reclaimed).length,1)
 assert.equal(runs(s,p).length,0)
})

test('A competing retrieval wins at the corpse without copying a single item',()=>{
 const s=restore(),p=s.strongholds[0],v=intruder(s,p,9),keep=s.index.get(p.keepId)
 destroy(s,v,keep)
 until(s,()=>runs(s,p).length,40,'no patrol')
 const first=structuredClone(v.spoils)
 const worker1=spawn(s,s.players[0],worker,v.x,v.z+1)
 assert.ok(recoverLoot(s,s.players[0],worker1,v))
 worker1.z=p.z+32
 advance(s,100)
 assert.ok(!p.warChest&&!p.lootWatch)
 comparePile(worker1.bag,first)
 assert.equal(v.spoils.length,0)
})

test('A killed courier leaves its collected items on the field even when the keep also falls',()=>{
 const s=restore(),p=s.strongholds[0],v=intruder(s,p,9),keep=s.index.get(p.keepId)
 destroy(s,v,keep)
 const first=structuredClone(v.spoils)
 until(s,()=>runs(s,p).some(u=>u.lootRun.cargo),100,'no patrol')
 const u=runs(s,p).find(u=>u.lootRun.cargo)
 destroy(s,u)
 destroy(s,keep)
 assert.ok(!u.lootRun)
 const loaded=restore(s)
 comparePile(loaded.drops.flatMap(d=>d.spoils).filter(t=>ids(first).includes(t.id)),first)
})

test('An active recovery protects overflow from normal corpse cleanup and faction removal',()=>{
 const s=restore(),p=s.strongholds[0],v=intruder(s,p,8),keep=s.index.get(p.keepId)
 load(s,v,26)
 destroy(s,v,keep)
 const expected=structuredClone(v.spoils)
 until(s,()=>runs(s,p).some(u=>u.lootRun.cargo),100,'no initial patrol')
 assert.ok(v.spoils.length)
 v.at=s.time-166
 advance(s,12)
 assert.ok(s.things.includes(v)&&s.index.get(v.id)===v)
 s.players[1].dead=true
 advance(s,12)
 const saved=restore(s),home=saved.players[p.id]
 until(saved,()=>home.warChest?.spoils.length===expected.length,300,'lost the remaining equipment')
 comparePile(home.warChest.spoils,expected)
})

test('City patrols measure from the gate face, respect prior claims and do not send a full guard',()=>{
 const s=restore(),p=s.towns[0],keep=s.index.get(p.keepId)
 const edge=intruder(s,p,15),far=intruder(s,p,15.01),first=intruder(s,p,11)
 for(const v of [edge,far])destroy(s,v)
 destroy(s,first,keep)
 const collector=spawn(s,s.players[0],worker,first.x+p.axis*5,first.z)
 collector.task='loot';collector.target=first.id
 const guards=crew(s,p).filter(u=>u.atk>0&&!u.sentry&&!u.post&&!items[u.def].civ&&!items[u.def].siege)
 const free=guards.pop()
 for(const u of guards)load(s,u,bagSize(u))
 until(s,()=>runs(s,p).length,35,'no unclaimed patrol at the exact limit')
 assert.equal(runs(s,p)[0],free)
 assert.equal(free.lootRun.target,edge.id)
 assert.ok(far.spoils.length)
})
