// Run from the game directory with node --test tests/auto-loot.cjs.
// Use genuine casualties, gear and save files. Expose spawning and destruction
// in memory only, so the public simulation API need not include test helpers.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,warrior,worker,items,by,dist}\nexport * from "./treasure.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {
 start,step,saveData,attach,spawn,destroy,warrior,worker,items,by,dist,order,
 autoCollect,mint,bagSize,burnHoard,dropItem,recoverLoot
}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',
 rival:'Egypt',foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const fixture=()=>attach(JSON.parse(initial))
const reload=s=>attach(JSON.parse(saveData(s)))
// An empty stretch of the northern plain.
const field={x:126,z:15}
const place=(s,i=warrior(1,3),dx=0,dz=0,team=0)=>spawn(s,s.players[team],i,field.x+dx,field.z+dz)
function fallen(s,team=1,dx=0,dz=0){
 const v=place(s,warrior(1,3),dx,dz,team)
 destroy(s,v)
 assert.equal(v.kind,'corpse')
 assert.ok(v.spoils.length&&v.loot>0)
 return v
}
function fill(s,u,space=0){
 while(u.bag.length<bagSize(u)-space)u.bag.push(mint(s,'tonic'))
}
function hoard(s,dx=0){
 const clan={id:-3,banner:'Raven',era:3,hallId:999991}
 const ruin={...field,x:field.x+dx,team:clan.id,kind:'ruin',burn:1,id:clan.hallId}
 return burnHoard(s,clan,ruin)
}

test('Soldiers and heroes collect to exactly three metres, measured radially',()=>{
 for(const hero of [false,true]){
  const s=fixture(),v=fallen(s),u=hero?s.index.get(s.heroId):place(s)
  assert.equal(!!u.hero,hero)
  u.x=v.x+2.4;u.z=v.z+1.81
  const loot=structuredClone(v.spoils),before=u.bag.length
  assert.ok(dist(v,u)>3)
  autoCollect(s)
  assert.deepEqual(v.spoils,loot)
  u.z=v.z+1.8
  assert.ok(Math.abs(dist(v,u)-3)<1e-10)
  autoCollect(s)
  assert.deepEqual(u.bag.slice(before),loot)
  assert.equal(v.spoils.length,0)
 }
})

test('Mounted archers salvage either side’s gear during real combat without losing their target',()=>{
 const s=fixture(),u=place(s,by('warriors','Horse archer')),target=place(s,warrior(1,3),0,8,1)
 const ally=fallen(s,0,-2.5),enemy=fallen(s,1,2.5)
 assert.ok(u.riding)
 const ids=[...ally.spoils,...enemy.spoils].map(t=>t.id).sort()
 assert.ok(ids.length<=bagSize(u))
 order(s,[u],target)
 step(s);step(s)
 assert.deepEqual(u.bag.map(t=>t.id).sort(),ids)
 assert.equal(u.task,'attack')
 assert.equal(u.target,target.id)
 assert.equal(u.windTarget,target.id)
 assert.ok(!ally.loot&&!enemy.loot)
 assert.ok(!ally.gone&&!enemy.gone,'Recovery must leave corpses for burial')
})

test('An opt-out follows its soldier through a save and leaves movement orders untouched',()=>{
 const s=fixture(),u=place(s),body=fallen(s,1,1.8)
 order(s,[u],{x:u.x-10,z:u.z-1},true)
 u.autoCollect=false
 const saved=reload(s),soldier=saved.index.get(u.id),v=saved.index.get(body.id)
 assert.equal(soldier.autoCollect,false)
 autoCollect(saved)
 assert.deepEqual(v.spoils,body.spoils)
 assert.deepEqual(soldier.bag,[])
 const goal=structuredClone(soldier.goal)
 soldier.autoCollect=true
 autoCollect(saved)
 assert.equal(soldier.task,'march')
 assert.deepEqual(soldier.goal,goal)
 assert.deepEqual(soldier.bag,body.spoils)
})

test('Only active player fighters on the field are candidates',()=>{
 const s=fixture(),v=fallen(s),p=s.players[0],itemsBefore=structuredClone(v.spoils)
 const excluded=[place(s,worker),place(s,by('machines','Onager')),place(s,by('ships','Longship')),
  place(s,warrior(1,3),0,0,1),Object.assign(s.things.find(u=>u.royal&&u.team===0),field)]
 for(const state of [{dead:true},{hp:0},{hidden:true},{embarked:9},{lift:1.5},{post:8},
    {fall:.3},{wallAt:11},{up:4},{autoCollect:false}]){
  excluded.push(Object.assign(place(s),state))
 }
 const stale=place(s)
 s.index.delete(stale.id)
 const money=p.stock.gold
 autoCollect(s)
 assert.equal(p.stock.gold,money)
 assert.deepEqual(v.spoils,itemsBefore)
 const u=place(s,warrior(1,3),2)
 autoCollect(s)
 assert.deepEqual(u.bag,itemsBefore)
})

test('The closest bag fills first, then the next. Leftovers, gold and forge materials survive reload once',()=>{
 const s=fixture(),p=s.players[0]
 const far=place(s,warrior(1,3),2.7),near=place(s,warrior(1,2),1.1),v=fallen(s)
 fill(s,near,1);fill(s,far,1)
 const gear=structuredClone(v.spoils),gold=p.stock.gold,purse=p.court.purse,share=Math.floor(v.loot/4)
 const forge=structuredClone(p.forge),total=v.loot
 assert.ok(v.reagents.dust&&gear.length>2)
 for(const [key,n] of Object.entries(v.reagents))forge[key]=(forge[key]||0)+n
 autoCollect(s)
 assert.deepEqual(near.bag.at(-1),gear[0])
 assert.deepEqual(far.bag.at(-1),gear[1])
 for(const u of [near,far])assert.equal(u.bag.length,bagSize(u))
 assert.deepEqual(v.spoils,gear.slice(2))
 assert.ok(!v.loot&&!v.reagents)
 const saved=reload(s),q=saved.players[0],body=saved.index.get(v.id)
 autoCollect(saved)
 assert.deepEqual(body.spoils,gear.slice(2))
 const next=place(saved)
 autoCollect(saved)
 assert.deepEqual(next.bag,gear.slice(2))
 const xp=next.packXP
 autoCollect(saved)
 recoverLoot(saved,q,next,body)
 assert.equal(next.packXP,xp)
 assert.deepEqual(next.bag,gear.slice(2))
 assert.equal(q.stock.gold,gold+total-share)
 assert.equal(q.court.purse,purse+share)
 assert.deepEqual(q.forge,forge)
 assert.equal(body.spoils.length,0)
})

test('Viking hoards are collected at 3 m, with overflow preserved and no duplicate rewards',()=>{
 const s=fixture(),p=s.players[0],cache=hoard(s,3),u=place(s)
 const loot=structuredClone(cache.spoils),money=p.stock.gold,xp=u.packXP
 fill(s,u,1)
 autoCollect(s)
 assert.deepEqual(u.bag.at(-1),loot[0])
 assert.deepEqual(cache.spoils,loot.slice(1))
 assert.equal(s.index.get(cache.id),cache)
 assert.equal(u.packXP,xp)
 const saved=reload(s),v=place(saved)
 autoCollect(saved)
 assert.deepEqual(v.bag,loot.slice(1))
 assert.ok(!saved.index.has(cache.id))
 assert.equal(saved.drops.length,0)
 const again=reload(saved)
 autoCollect(again)
 assert.deepEqual(again.index.get(v.id).bag,loot.slice(1))
 assert.equal(again.players[0].stock.gold,money)
 assert.equal(again.drops.length,0)
})

test('A deliberate field drop stays put beside a hoard until ordered pickup, even after saving',()=>{
 const s=fixture(),p=s.players[0],u=place(s),v=place(s,warrior(1,3),.5)
 const item=mint(s,'immortal',3),cache=hoard(s)
 u.bag.push(item)
 assert.equal(dropItem(s,p,u,item.id),'')
 const bag=s.drops.find(d=>!d.hoard)
 assert.ok(bag&&bag!==cache)
 const saved=reload(s),collector=saved.index.get(v.id)
 for(let i=0;i<8;i++)step(saved)
 assert.equal(saved.drops.length,1)
 assert.deepEqual(saved.drops[0].spoils,[item])
 assert.ok(!saved.index.has(cache.id))
 order(saved,[collector],saved.drops[0])
 step(saved)
 assert.deepEqual(collector.bag,[item])
 assert.equal(saved.drops.length,0)
 assert.ok(!saved.index.has(bag.id))
})

test('A full carrier cannot block another, and automatic equipment still uses the recovered gear',()=>{
 const s=fixture(),u=place(s),v=place(s,warrior(1,3),2),body=fallen(s)
 fill(s,u)
 v.autoEquip=true
 const before=structuredClone(u.bag),loot=structuredClone(body.spoils)
 autoCollect(s)
 assert.deepEqual(u.bag,before)
 assert.ok(v.worn.weapon)
 const byId=(a,b)=>a.id-b.id
 assert.deepEqual([...v.bag,...Object.values(v.worn)].sort(byId),loot.sort(byId))
 assert.equal(body.spoils.length,0)
})
