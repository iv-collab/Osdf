// Run with node --test tests/clan-districts.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,spawnViking,destroy,B,dist,norseTick,tribes}'+
  '\nexport {sites} from "./vikingMuster.js"'+
  '\nexport {clanDistricts} from "./clan-districts.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,saveData,attach,spawn,spawnViking,destroy,B,dist,norseTick,tribes,weather,sites,clanDistricts}=mod.exports
const cfg={mapScale:2,seed:669,defences:'none',realm:'city',front:0,nation:'Vikings',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:1}
const original=saveData(start(cfg))
const fresh=()=>attach(JSON.parse(original))
const own=(s,p=s.vikings)=>s.things.filter(v=>v.team===p.id&&v.hp>0)
const buildings=(s,p)=>own(s,p).filter(b=>b.kind==='b')
const clock=(s,dt)=>{s.tick+=10*dt;s.time=s.tick/10;s.w=weather(s.time,s.cfg)}
// Isolate district spending from the other production queues. Use real
// residents and the same completed-buildings filter as manageClan.
function settle(s,count){
 const p=s.vikings,h=s.index.get(p.hallId)
 for(let i=0;i<count;i++)spawnViking(s,p,'villager',h.x+7+i%6,h.z+7+Math.floor(i/6),spawn)
 p.pop=own(s).filter(u=>u.kind==='u').length
}
function work(s,dt=1){
 clock(s,dt)
 const p=s.vikings,group=own(s).filter(u=>!u.site)
 return clanDistricts(s,p,{own:group,workers:group.filter(u=>u.viking==='villager'),
  halls:group.filter(h=>h.viking==='hall'),capital:s.index.get(p.hallId)},spawn,sites,dt)
}

test('A workshop spends only surplus wood, survives reload and earns income only when finished',()=>{
 let s=fresh()
 settle(s,8)
 const wood=B[10].fee.wood
 s.vikings.stock.wood=wood+119
 assert.equal(work(s),undefined)
 assert.equal(s.vikings.stock.wood,wood+119)
 s.vikings.stock.wood++
 const project=work(s,12)
 assert.equal(project.def,B[10].id)
 assert.equal(project.site,.01)
 assert.equal(s.vikings.stock.wood,120)
 work(s,2)
 const progress=project.site
 s=attach(JSON.parse(saveData(s)))
 const p=s.vikings,b=s.index.get(project.id)
 assert.equal(p.norse.districtId,b.id)
 assert.equal(b.site,progress)
 b.hp-=15
 work(s,b.duration-2)
 assert.equal(b.site,0)
 assert.ok(Math.abs(b.max-b.hp-15)<1e-6,'completed buildings retain combat damage')
 assert.equal(p.stock.wood,120)
 work(s)
 const earned=p.stock.wood
 assert.ok(earned>120)
 destroy(s,b)
 work(s)
 assert.equal(p.stock.wood,earned)
})

test('Landmarks are full price, lose their effects on destruction and never repeat their initial muster',()=>{
 const s=fresh(),p=s.vikings
 settle(s,24)
 for(const k of Object.keys(p.stock))p.stock[k]=5000
 const a=work(s)
 assert.equal(a.clanSite,'baugr')
 const cost=sites.find(v=>v.key==='baugr').cost
 assert.equal(p.stock.wood,5000-cost.wood)
 assert.equal(p.stock.gold,5000-cost.gold)
 assert.equal(p.stock.stone,5000+24*.11-cost.stone)
 assert.equal(p.norse.baugr,false)
 work(s,a.duration)
 const b=work(s,4)
 assert.equal(p.norse.baugr,true)
 assert.equal(b.clanSite,'konungr')
 work(s,b.duration)
 work(s)
 assert.equal(p.norse.callPending,1+buildings(s).filter(v=>v.viking==='hall').length)
 p.norse.callPending=0
 destroy(s,b)
 const c=work(s,4)
 assert.equal(c.clanSite,'konungr')
 assert.notEqual(c.id,b.id)
 assert.equal(p.norse.konungr,false)
 work(s,c.duration)
 work(s)
 assert.equal(p.norse.konungr,true)
 assert.equal(p.norse.callPending,0)
})

test('A landlocked, obstructed camp keeps its treasury and paid districts cannot be restored for free',()=>{
 const s=fresh(),p=s.vikings
 settle(s,20)
 p.stock.wood=1500
 const b=work(s)
 const paid=p.stock.wood
 assert.ok(paid<1500&&b.site)
 destroy(s,b)
 const before=buildings(s).length
 // Remove every legal foundation and berth without moving the base.
 s.map.dry=()=>false
 s.map.wet=()=>true
 for(let j=0;j<3;j++)work(s,55)
 assert.equal(p.stock.wood,paid)
 assert.equal(buildings(s).length,before)
 assert.ok(!p.norse.districtId)
 assert.equal(p.norse.docks,0)
})

test('An unfunded coastal start raises the complete Norse district through the real settlement tick',()=>{
 const s=fresh(),p=s.vikings
 assert.equal(p.stock.wood,0)
 for(let j=0;j<2100;j++){
  clock(s,1);norseTick(s,p,1,spawn)
  assert.ok(p.pop<=100&&Object.values(p.stock).every(v=>Number.isFinite(v)&&v>=0))
 }
 assert.equal(p.era,4)
 assert.equal(p.pop,100)
 const all=buildings(s),rows=all.filter(v=>v.clanSite&&!v.site)
 const byKey=new Map(rows.map(v=>[v.clanSite,v]))
 assert.equal(byKey.size,rows.length,'one building per district')
 for(const k of ['lumber','market','quarry','archery','barracks','farm','dock','stable','mine','sanctum','siege',
  'monastery','mill','forge','armoury','gate','university','outpost','town','keep'])assert.ok(byKey.has(k),k)
 for(const a of sites.filter(v=>v.key!=='hall')){
  const b=byKey.get(a.key)
  assert.ok(b&&p.norse[a.key],a.key)
  assert.equal(b.def,a.item.id)
  assert.equal(b.nickname,a.name)
  assert.equal(b.hp,b.max)
 }
 assert.equal(byKey.get('valdemar').atk,24)
 assert.equal(byKey.get('rikets').atk,31)
 assert.ok(all.some(b=>b.def===B[43].id&&b.danevirke))
 const dock=byKey.get('dock')
 assert.ok(s.map.wet(dock.berth.x,dock.berth.z))
 assert.equal(p.norse.docks,1)
 for(const b of rows){
  assert.ok(!s.map.wet(b.x,b.z))
  assert.ok(Math.min(b.x,b.z,s.map.size-b.x,s.map.size-b.z)>b.r)
  for(const v of all)if(b!==v)assert.ok(dist(b,v)>=b.r+v.r)
 }
 destroy(s,byKey.get('town'))
 assert.ok(!p.dead,'the extra Town Centre does not replace the clan capital')
 assert.equal(s.result,null)
})

test('Four compact settlements respect terrain and existing villages even after a windfall',()=>{
 const s=start({...cfg,mapScale:1,vikingCount:4})
 for(const p of tribes(s))for(const k of Object.keys(p.stock))p.stock[k]=25000
 for(let j=0;j<850;j++){
  clock(s,1)
  for(const p of tribes(s))norseTick(s,p,1,spawn)
 }
 const all=s.things.filter(b=>b.kind==='b'&&b.hp>0)
 const plots=all.filter(b=>b.clanSite)
 assert.ok(plots.length)
 for(const b of plots){
  assert.ok(Math.min(b.x,b.z,s.map.size-b.x,s.map.size-b.z)>b.r)
  assert.ok(!s.map.wet(b.x,b.z))
  for(const v of all)if(b!==v)assert.ok(dist(b,v)>=b.r+v.r)
 }
})
