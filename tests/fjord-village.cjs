const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const source=require('node:fs').readFileSync(root+'/sim.js','utf8')
const result=require('esbuild').buildSync({stdin:{resolveDir:root,contents:source+
 '\nexport {spawn,dist,tribes,destroy,items,B,complete,recount,economy,trainingRate}'+
 '\nexport {fjordStyle,homePlots} from "./fjord.js"'+
 '\nexport {buildingIndex} from "./buildings-book.js"'+
 '\nexport {ukrainianSites} from "./world.js"'+
 '\nexport {ukrainianPlans,ukrainianKey} from "./ukraine.js"'+
 '\nexport {ravenGuide} from "./raven.js"'},
 bundle:true,platform:'node',write:false})
const mod={exports:{}}
Function('module','require',result.outputFiles[0].text)(mod,require)
const {start,saveData,attach,spawn,destroy,dist,tribes,items,B,complete,recount,economy,trainingRate,
 build,choices,produce,eligible,buildingIndex,ukrainianSites,ukrainianPlans,ukrainianKey,lineage,
 fjordStyle,homePlots,ravenGuide}=mod.exports
const cfg={mapScale:2,seed:669,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:4,strongholdCount:0}
const reload=s=>attach(JSON.parse(saveData(s)))
const homes=s=>s.things.filter(v=>v.clanHome&&v.hp>0)
test('Coastal homes face the Longhouse, keep the approach open and preserve their terrain on reload',()=>{
 for(const [seed,mapScale,biome] of [[669,2,'valley'],[574,1,'delta'],[442,3,'steppe']]){
  const s=start({...cfg,seed,mapScale,biome})
  assert.ok(homes(s).length>=4)
  for(const p of tribes(s)){
   const all=homes(s).filter(u=>u.team===p.id)
   assert.ok(all.length<=4)
   assert.equal(p.homesteads.length,all.length)
   for(const u of all){
    assert.equal(u.townScale,homePlots[u.clanHome].scale)
    assert.equal(fjordStyle(u),'fjord-'+u.clanHome)
    assert.equal(u.def,B[1].id)
    assert.ok(!u.clanSite&&!u.norse&&!u.atk)
    assert.ok(dist(u,p)<=16.01&&!s.map.wet(u.x,u.z))
    assert.ok(Math.abs((p.x-u.x)/dist(u,p)-Math.sin(u.angle))<1e-6)
    for(const v of s.things)if(v!==u&&v.kind==='b'&&v.hp>0)assert.ok(dist(u,v)>=u.r+v.r,'building overlap')
    for(const v of s.nodes)if(v.amount>0)assert.ok(dist(u,v)>=u.r+v.r,'resource overlap')
   }
  }
  const gone=homes(s)[0],y=s.map.land(gone.x,gone.z)
  destroy(s,gone)
  const copy=reload(s)
  assert.equal(copy.map.land(gone.x,gone.z),y)
  const identity=b=>[b.id,b.team,b.x,b.z,b.r,b.hp,fjordStyle(b)]
  assert.deepEqual(homes(copy).map(identity),homes(s).map(identity))
 }
})
test('Legacy Viking districts change appearance without spawning new homes or overwriting other cultures',()=>{
 const s=start({...cfg,vikingCount:1}),p=s.vikings
 s.things=s.things.filter(v=>!v.clanHome)
 delete p.homesteads
 const b=spawn(s,p,B[4],p.x+12,p.z+10)
 b.clanSite='market'
 const copy=reload(s)
 assert.equal(homes(copy).length,0)
 assert.equal(fjordStyle(copy.index.get(b.id)),'fjord-market')
 assert.equal(fjordStyle({...b,team:0}),undefined)
 assert.equal(fjordStyle({...b,clanSite:'cathedral'}),undefined)
 assert.equal(homes(start({...cfg,vikingCount:0})).length,0)
})
test('Village report names each dwelling and focuses living patrol members',()=>{
 const s=start({...cfg,seed:597,vikingCount:1}),p=s.vikings
 const u=spawn(s,p,items.find(i=>i.s==='warriors'),p.x,p.z)
 u.clanPatrol=7
 p.patrols=[{id:7,mode:'roam',ids:[-88,u.id]}]
 const html=ravenGuide(s,p)
 assert.match(html,/Patrol 7 · Roaming/)
 assert.ok(html.includes('rvfocus-'+u.id))
 for(const b of homes(s))assert.ok(html.includes(b.nickname))
})
const [rada,foundry,cathedral]=ukrainianSites
function realm(){
 const s=start({...cfg,vikingCount:0,foes:0,mapScale:1,seed:574,era:4,nation:'Rus',mode:'free'}),p=s.players[0]
 s.nodes=[];s.sites=[];s.things=s.things.filter(v=>v.kind==='u'&&v.team===0)
 for(const k in p.stock)p.stock[k]=10000
 s.cfg.buildingRules=1
 return {s,p}
}
test('Rus succession opens Ukrainian plans only, with distinct era and construction requirements',()=>{
 const {s,p}=realm()
 assert.deepEqual(ukrainianSites.map(i=>i.id),[615,616,617])
 assert.equal(ukrainianKey(B[0],p.nation),undefined)
 assert.ok(ukrainianSites.every(i=>!eligible(p,i)))
 lineage(s,p,'Ukraine')
 assert.equal(ukrainianPlans.length,11)
 assert.equal(ukrainianKey(B[0],p.nation),'manor')
 assert.equal(ukrainianKey(B[35],p.nation),'church')
 for(const [i,req,needs] of [[rada,5,[4]],[foundry,5,[31,29]],[cathedral,6,[35]]]){
  p.era=req-1
  assert.ok(!eligible({nation:'Russia'},i))
  const row=buildingIndex(s,p).catalog.find(v=>v.i===i)
  assert.equal(row.era,req)
  assert.match(row.lock,/Requires Era/)
  assert.match(build(s,p,i,22,20),/Requires Era/)
  p.era=req
  for(const j of needs){
   assert.equal(build(s,p,i,22,20),'Complete '+B[j].title+' first')
   spawn(s,p,B[j],55,55)
  }
  const before=p.stock.wood,b=build(s,p,i,22,20)
  assert.ok(b.site,String(b))
  assert.equal(p.stock.wood,before-i.fee.wood)
  assert.equal(reload(s).index.get(b.id).def,i.id)
  s.things=s.things.filter(v=>v!==b)
 }
})
test('Completed Ukrainian sites award income and train only their own roster at the documented rate',()=>{
 const {s,p}=realm()
 lineage(s,p,'Ukraine')
 p.era=5
 const a=spawn(s,p,rada,22,20),b=spawn(s,p,foundry,38,20)
 assert.deepEqual(choices(p,a).map(i=>i.n),['Cossack rider'])
 assert.deepEqual(choices(p,b).map(i=>i.n),['Bombard'])
 assert.equal(trainingRate(s,p,a),1.25)
 assert.equal(trainingRate(s,p,b),1.25)
 p.era=b.era=6
 assert.deepEqual(choices(p,b).map(i=>i.n),['Bombard','Field cannon','Mortar'])
 const c=spawn(s,p,cathedral,22,36)
 assert.ok(choices(p,c).some(i=>i.role==='religious'))
 assert.ok(choices(p,c).some(i=>i.s==='ntechs'))
 assert.ok(choices(p,c).every(i=>i.role==='religious'||i.s==='ntechs'))
 const measure=()=>{recount(s);economy(s,p,false);return p.inc}
 a.site=c.site=.5
 const before=measure()
 complete(s,p,a);complete(s,p,c)
 const after=measure()
 assert.ok(Math.abs(after.faith-before.faith-2)<1e-7)
 assert.ok(Math.abs(after.influence-before.influence-.3)<1e-7)
 p.cap=120
 assert.equal(produce(s,b,choices(p,b)[1]),undefined)
 assert.equal(reload(s).index.get(b.id).queue[0].def,b.queue[0].def)
 a.hp=c.hp=0
 const gone=measure()
 assert.equal(gone.faith,before.faith)
 assert.equal(gone.influence,before.influence)
})
