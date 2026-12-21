// Run with node --test tests/city-season.cjs. Use actual world generation,
// guard rosters, weather, upkeep, construction and saved negative teams.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,destroy,upkeep,items,B}'+
  '\nexport {townMarkets} from "./independent.js"'+
  '\nexport {rebuildCity} from "./city-rebuild.js"'+
  '\nexport {ledgerPage} from "./city-ledger.js"'+
  '\nexport {boroughPanel} from "./borough.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,saveData,attach,spawn,destroy,upkeep,items,B,townMarkets,rebuildCity,boroughPanel,weather,ledgerPage}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}
const initial=saveData(start({...cfg}))
const fixture=()=>attach(JSON.parse(initial))
const reload=s=>attach(JSON.parse(saveData(s)))
const locals=(s,t)=>s.things.filter(v=>v.hp>0&&v.team===t.id&&!v.hired)
const guards=(s,t)=>locals(s,t).filter(v=>v.kind==='u'&&!items[v.def].civ)
const mobile=(s,t)=>guards(s,t).filter(v=>!v.post&&!v.fall&&!items[v.def].siege)
function at(s,time){
 s.time=time;s.tick=Math.round(10*time);s.w=weather(time,s.cfg)
 townMarkets(s,spawn)
}
test('An infirmary treats only its home soldiers, once in each real season, even across a save',()=>{
 let s=fixture(),t=s.towns[0]
 const b=s.index.get(t.infirmaryId)
 assert.ok(b.cityMedic&&b.def===B[34].id)
 const [u,v,hired,away]=mobile(s,t)
 const gun=guards(s,t).find(v=>items[v.def].siege),civ=locals(s,t).find(v=>v.occupation)
 hired.hired=true;away.x=t.x+t.width
 const excluded=[gun,civ,hired,away]
 for(const a of [u,v,...excluded])a.hp-=28
 v.sick=100;v.exposure={until:100}
 t.alert=true
 at(s,5)
 assert.equal(u.hp,u.max-28)
 t.alert=false;t.lastCombat=5
 at(s,7)
 assert.ok(!t.round)
 at(s,8)
 assert.equal(u.hp,u.max)
 assert.equal(v.hp,v.max)
 assert.equal(v.sick,0)
 assert.equal(v.exposure,null)
 assert.equal(t.round.count,2)
 assert.equal(s.towns[1]?.round,undefined)
 for(const a of excluded)assert.equal(a.hp,a.max-28)
 u.hp-=13
 s=reload(s);t=s.towns[0]
 const soldier=s.index.get(u.id)
 at(s,52);at(s,94);at(s,134)
 assert.equal(soldier.hp,u.max-13)
 at(s,135)
 assert.equal(soldier.hp,u.max)
 assert.equal(t.round.count,1)
 assert.match(boroughPanel(s,t).infirmary,/1 treated/)
 // The residential infirmary must not additionally heal 5 HP per second.
 soldier.hp-=19;soldier.x=b.x;soldier.z=b.z
 for(const x of locals(s,t))if(x.def===B[70].id)x.site=.1
 upkeep(s)
 assert.equal(soldier.hp,soldier.max-19)
})
test('Legacy occupied house gets a clinic without moving or repairing it. Lost clinic needs a complete rebuild',()=>{
 let s=fixture(),t=s.towns[0],b=s.index.get(t.infirmaryId)
 const {id,x,z,r}=b,q=t.plots.find(q=>q.id===id)
 for(const v of [q,b]){delete v.cityMedic;v.def=B[1].id}
 delete q.gateKey;delete t.infirmaryId;delete t.borough.season
 b.hp=b.max/2;s.time=273
 s=reload(s);t=s.towns[0];b=s.index.get(id)
 assert.deepEqual([b.id,b.x,b.z,b.r,b.hp/b.max],[id,x,z,r,.5])
 assert.equal(b.def,B[34].id)
 assert.equal(t.infirmaryId,id)
 assert.equal(locals(s,t).filter(u=>u.cityMedic).length,1)
 at(s,274)
 assert.equal(t.muster,undefined)
 const u=mobile(s,t)[0]
 u.hp-=46
 destroy(s,b)
 s=reload(s);t=s.towns[0]
 at(s,277)
 assert.equal(s.index.get(u.id).hp,u.max-46)
 assert.equal(locals(s,t).filter(v=>v.cityMedic).length,0)
 for(const a of locals(s,t))if(a.kind==='u'&&!a.post&&Math.hypot(a.x-x,a.z-z)<r+1)a.x=t.x
 rebuildCity(s,t,spawn)
 const fresh=s.index.get(t.infirmaryId)
 assert.ok(fresh.cityMedic&&fresh.site&&fresh.id!==id)
 at(s,278)
 assert.ok(!t.round)
 rebuildCity(s,t,spawn,500)
 at(s,279)
 assert.equal(s.index.get(u.id).hp,u.max)
})
test('The seasonal intake is seeded, staggered by weather offset and resumes only in peace',()=>{
 let s=fixture()
 s.cfg.front=94
 const n=s.towns.map(t=>guards(s,t).length)
 at(s,40)
 s.towns[0].alert=true
 const compare=reload(s)
 at(s,41);at(compare,41)
 assert.equal(s.towns[0].muster,undefined)
 assert.deepEqual(s.towns[1].muster,compare.towns[1].muster)
 s.towns[0].alert=false
 at(s,47)
 for(const [j,t] of s.towns.entries()){
  const m=t.muster
  assert.ok(m.joined>=2&&m.joined<=7)
  assert.equal(guards(s,t).length,n[j]+m.joined)
  const recruits=guards(s,t).slice(-m.joined)
  assert.ok(recruits.every(a=>a.station&&a.patrol&&items[a.def].civic))
  for(const a of recruits)for(const b of guards(s,t))if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=a.r+b.r-1e-8)
 }
 const counts=s.towns.map(t=>guards(s,t).length)
 s=reload(s)
 for(let i=48;i<176;i++)at(s,i)
 assert.deepEqual(s.towns.map(t=>guards(s,t).length),counts)
 at(s,176)
 for(const [j,t] of s.towns.entries())assert.ok(guards(s,t).length>=counts[j]+2)
})
test('A full watch is bounded. Only recorded guard deaths allow additional paid replacements',()=>{
 const s=fixture(),t=s.towns[0],n=guards(s,t).length
 for(let i=0;i<80;i++)at(s,i)
 assert.equal(guards(s,t).length,n)
 destroy(s,mobile(s,t)[0])
 assert.equal(t.borough.vacancies,1)
 for(let i=80;i<112;i++)at(s,i)
 assert.equal(guards(s,t).length,n)
 assert.equal(t.borough.vacancies,0)
 const roles=new Set()
 for(let j=1;j<=32;j++){
  at(s,135*j)
  for(const a of t.muster.order)roles.add(a)
  assert.ok(t.pop<=t.cap&&t.cap<=100)
 }
 assert.equal(roles.size,4)
 assert.ok(t.muster.full)
 const last=guards(s,t).length
 destroy(s,s.index.get(t.keepId))
 at(s,135*33)
 assert.equal(t.muster.season,32)
 assert.equal(guards(s,t).length,last)
})
test('The city watch reports supplies separately from incoming spoils',()=>{
 const s=fixture(),t=s.towns[0],[a,b]=mobile(s,t)
 t.warChest={spoils:[{},{}],loot:41,reagents:{dust:2,shard:1}}
 a.lootRun={target:0,cargo:{spoils:[{}]}}
 b.lootRun={target:234}
 const panel=ledgerPage(s,t)
 assert.match(panel,/War chest · 2 items · 41 gold · 3 materials · 1 in transit · 1 searching/)
 assert.match(panel,/Ready for the wounded/)
 assert.match(panel,/Next intake at season change/)
})
