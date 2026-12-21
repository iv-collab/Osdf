// Exercise the settlement, raid and save paths without playing thousands of
// unrelated AI and particle frames. The last test uses real 10 Hz steps.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,items,B,dist,norseTick,norseCap,tribes,spawnViking,vikingTick}'+
  '\nexport {sites as royalDistricts} from "./vikingMuster.js"'+
  '\nexport {norsePanel} from "./vikingCiv.js"'+
  '\nexport {recruitClan} from "./clan-units.js"'+
  '\nexport {CLAN_CAP,clanPopulation} from "./clan-growth.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {
 start,step,saveData,attach,spawn,order,destroy,items,B,dist,norseTick,norseCap,tribes,spawnViking,
 vikingTick,CLAN_CAP,clanPopulation,weather
}=mod.exports
const cfg={mapScale:2,seed:669,defences:'none',realm:'city',front:0,nation:'Vikings',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:1}
const own=(s,p)=>s.things.filter(v=>v.team===p.id&&v.hp>0)
const resume=s=>attach(JSON.parse(saveData(s)))
const grow=(s,duration)=>{
 const clans=tribes(s)
 for(let j=0;j<duration;j++){
  s.tick+=10;s.time=s.tick/10;s.w=weather(s.time,s.cfg)
  for(const p of clans){
   norseTick(s,p,1,spawn)
   assert.ok(p.pop<=100)
  }
 }
}
const raid=(s,t)=>{
 s.time=t;s.tick=t*10;s.w=weather(t,s.cfg)
 vikingTick(s,spawn,order,()=>{})
}
test('Independent villages accrue seven recruits per ten cycles across seasons and saves',()=>{
 const s=start({...cfg}),p=s.vikings
 // Isolate recurring sources from new landmarks, attachment perks and costs.
 for(const k of Object.keys(p.stock))p.stock[k]=10000
 p.norse.buildAt=p.norse.districtAt=p.norse.studyAt=1000
 const {norsePanel}=mod.exports
 assert.equal(norsePanel(s,p).seconds,18)
 grow(s,17)
 assert.equal(norsePanel(s,p).villagers,0)
 assert.equal(norsePanel(s,p).seconds,1)
 grow(s,1)
 assert.equal(norsePanel(s,p).villagers,1)
 grow(s,102)
 assert.equal(norsePanel(s,p).villagers,7) // 10 × 12 s
 assert.equal(p.norse.recruit,0)
 grow(s,15) // season change must not round progress away
 const saved=resume(s)
 grow(saved,15)
 assert.equal(saved.vikings.norse.trained,7) // 10 × 15 s
 assert.equal(saved.vikings.norse.drill,0)
})

test('Independent Sacred Groves retain fractional cycles and cannot stockpile blocked recruits',()=>{
 const s=start({...cfg}),p=s.vikings
 p.norse.villagers=false
 const b=spawn(s,p,B[41],p.x+15,p.z+10)
 b.viking='grove'
 const warriors=()=>own(s,p).filter(u=>u.viking==='berserk').length
 grow(s,599)
 assert.equal(warriors(),6)
 grow(s,1)
 assert.equal(warriors(),7) // 10 × 60 s
 const dry=s.map.dry
 s.map.dry=()=>false
 grow(s,180)
 assert.equal(warriors(),7)
 assert.equal(b.growth,60)
 s.map.dry=dry
 grow(s,2)
 assert.equal(warriors(),8)
 assert.equal(b.growth,.7)
})

test('Player and rival Norse workers and groves retain the original rate',()=>{
 const s=start({...cfg,rival:'Vikings'})
 const {norsePanel}=mod.exports
 for(const p of s.players){
  const home=s.map.bases[p.id]
  const grove=spawn(s,p,B[41],home.x+15,home.z+10)
  grove.viking='grove'
  p.cap=200
  const initial=norsePanel(s,p).villagers
  const warriors=()=>own(s,p).filter(u=>u.viking==='berserk').length
  const before=warriors()
  assert.equal(norsePanel(s,p).seconds,12)
  for(let j=0;j<60;j++)norseTick(s,p,1,spawn)
  assert.equal(norsePanel(s,p).villagers,initial+5)
  assert.equal(warriors(),before+1)
 }
})

test('A patrol on hold cannot be retired to fill a specialist vacancy at the cap',()=>{
 const s={time:30,index:new Map()}
 const p={id:-3,nation:'Vikings',pop:100,era:1,mods:{},norse:{drill:15,trained:3},
  stock:{food:500,wood:500,gold:500,iron:500}}
 const def=items.find(i=>i.title==='Isles levy spearman').id
 const soldier={kind:'u',id:1,def,viking:'bondi',task:'hold',resident:true,hp:330,max:330}
 const patrol={...soldier,id:2,clanPatrol:1}
 const g={capital:{},workers:[{}],own:[soldier,patrol]}
 const recruit=()=>{p.pop++;return true}
 mod.exports.recruitClan(s,p,g,1,recruit)
 assert.equal(p.norse.trained,3)
 assert.equal(patrol.hp,330)
 delete patrol.clanPatrol
 s.time+=30
 mod.exports.recruitClan(s,p,g,1,recruit)
 assert.equal(p.norse.trained,4)
 assert.equal(p.pop,100)
 assert.ok(patrol.gone)
})

test('An independent clan grows to 100 real units, with paid Longhouses and defenses',()=>{
 const s=start({...cfg,vikingCount:4})
 assert.equal(CLAN_CAP,100)
 assert.equal(tribes(s).length,4)
 assert.equal(norseCap(s.players[0],250),200)
 assert.equal(norseCap(s.vikings,250),100)
 const initial=tribes(s).map(p=>own(s,p).length)
 grow(s,120)
 for(const p of tribes(s))assert.ok(p.pop>1&&p.pop<50)
 grow(s,1350)
 for(const [j,p] of tribes(s).entries()){
  const all=own(s,p),units=all.filter(v=>v.kind==='u'),plots=all.filter(v=>v.kind==='b')
  assert.equal(p.pop,100,p.banner)
  assert.equal(units.length,100)
  assert.equal(clanPopulation(s,p),100)
  assert.ok(units.some(v=>v.viking==='villager'))
  assert.ok(units.some(v=>v.task==='hold'&&v.atk>0))
  assert.ok(plots.length>initial[j])
  assert.ok(plots.filter(v=>v.viking==='hall').length>1)
  assert.ok(plots.filter(v=>v.viking==='tower'&&v.range>0).length>2)
  assert.ok(plots.some(v=>v.def===B[43].id&&v.span))
  assert.ok(Object.values(p.stock).every(v=>Number.isFinite(v)&&v>=0))
  for(const b of plots){
   assert.ok(!s.map.wet(b.x,b.z))
   for(const v of plots)if(v!==b)assert.ok(dist(b,v)>=v.r+b.r)
  }
 }
})

test('Growth and recruitment persist on reload and respect housing and material losses',()=>{
 let s=start({...cfg})
 grow(s,396)
 const saved=resume(s)
 grow(s,121);grow(saved,121)
 assert.deepEqual(saved.vikings.norse,s.vikings.norse)
 assert.deepEqual(saved.vikings.stock,s.vikings.stock)
 const roster=(s)=>own(s,s.vikings).map(v=>[v.id,v.def,v.viking,v.x,v.z])
 assert.deepEqual(roster(saved),roster(s))
 grow(s,900)
 const p=s.vikings
 // Isolate the paid levy from free Grove cycles and the two landmark grants.
 p.norse.berserkers=false
 p.norse.riketsGuard=p.norse.callPending=0
 const fallen=own(s,p).find(v=>v.kind==='u'&&!items[v.def].civ)
 destroy(s,fallen)
 p.stock={gold:0,wood:0,food:0,iron:0,stone:0,faith:0,influence:0}
 grow(s,1)
 assert.equal(p.pop,99)
 grow(s,180)
 assert.equal(p.pop,100)
 const district=own(s,p).find(v=>v.viking==='hall'&&v.id!==p.hallId)
 destroy(s,district);assert.equal(p.dead,false)
 destroy(s,s.index.get(p.hallId));assert.equal(p.dead,true)
 grow(s,200)
 assert.equal(clanPopulation(s,p),0)
})

test('A capped winter raid uses the real garrison, ships and passengers share the cap',()=>{
 const s=start({...cfg})
 grow(s,1410)
 const p=s.vikings
 assert.equal(p.pop,100)
 const before=new Set(own(s,p).filter(v=>v.resident).map(v=>v.id))
 p.nextRaid=1485
 raid(s,1485)
 const wave=own(s,p).filter(v=>v.wave===1)
 assert.ok(wave.length>=5)
 assert.ok(wave.every(v=>before.has(v.id)&&!v.resident))
 assert.equal(clanPopulation(s,p),100)
 raid(s,1620)
 assert.equal(clanPopulation(s,p),100)
 assert.ok(!own(s,p).some(v=>v.viking==='ship'&&v.wave))
 destroy(s,wave[0])
 p.pendingVoyage={target:0,wave:1}
 raid(s,1621)
 const boat=own(s,p).find(v=>v.viking==='ship'&&v.wave)
 assert.ok(boat)
 assert.equal(boat.cargo.length,3)
 assert.equal(own(s,p).filter(v=>v.kind==='u').length,97)
 assert.equal(clanPopulation(s,p),100)
 const other=resume(s)
 assert.equal(other.vikings.pop,100)
 assert.equal(clanPopulation(other,other.vikings),100)
 grow(other,20)
 assert.equal(other.vikings.pop,100)
})

test('Normal simulation initializes older clans and leaves free-build settlements alone',()=>{
 const s=start({...cfg,mapScale:1})
 delete s.vikings.norse
 s.vikings.cap=200
 const restored=resume(s)
 for(let i=0;i<180;i++)step(restored)
 assert.equal(restored.vikings.cap,100)
 assert.ok(restored.vikings.pop>=2)
 const free=start({...cfg,mode:'free'})
 assert.equal(tribes(free).length,0)
})

test('An equipped clan recruits the full muster, studies and keeps troop tiers across reloads',()=>{
 const s=start({...cfg}),p=s.vikings
 // Isolate recruitment from the lot finder on crowded maps. Provide all
 // training stations and a usable dock, but no soldiers or research.
 for(const k of Object.keys(p.stock))p.stock[k]+=12500
 p.era=4
 const {royalDistricts,norsePanel}=mod.exports
 for(const [j,k] of [4,26,27,28,29,31,32,35,39,41].entries())spawn(s,p,B[k],30+j*13,60)
 const z=100,bank=s.map.river(z)+s.map.half(z)
 spawn(s,p,B[30],bank+2,z).berth={x:bank-3,z}
 for(const [j,a] of royalDistricts.entries())if(a.key!=='hall'){
  spawn(s,p,a.item,30+j*13,75).norse=a.key
 }
 grow(s,910)
 const units=own(s,p).filter(u=>u.kind==='u')
 const roster=new Set(units.map(u=>u.clanRole||u.viking))
 for(const role of ['villager','bondi','berserk','hird','bow','skane','maiden','volur','knight',
  'ship','knarr','drakkar','demo','shield','axe','carl','scout','horseman','monk','gunner',
  'ram','mangonel','springald','trebuchet','bombard','warship','tradeShip','trader']){
  assert.ok(roster.has(role),'Required '+role)
 }
 assert.equal(p.pop,100)
 for(const u of units.filter(u=>items[u.def].ship))assert.ok(s.map.wet(u.x,u.z))
 assert.ok(own(s,p).some(u=>u.viking==='grove'))
 const panel=norsePanel(s,p)
 assert.equal(panel.techs.length,20)
 assert.ok(panel.techs.every(t=>t.done))
 for(const key of ['village','forester','temple','trade'])assert.ok(p.norse.done[key],key)
 const veteran=units.find(u=>u.viking==='bondi')
 assert.equal(veteran.clanTier,3)
 assert.equal(Object.values(p.norse.tiers).reduce((a,b)=>a+b,0),13)
 assert.ok(veteran.hardened&&veteran.staveBlessing)
 const restored=resume(s)
 grow(restored,20)
 const survivor=restored.index.get(veteran.id)
 assert.equal(survivor.max,veteran.max)
 assert.equal(survivor.atk,veteran.atk)
 assert.equal(survivor.clanTier,veteran.clanTier)
 assert.equal(restored.vikings.pop,100)
 for(let i=0;i<30;i++)step(restored)
 assert.equal(clanPopulation(restored,restored.vikings),100)
})
