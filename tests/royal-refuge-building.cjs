const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const result=require('esbuild').buildSync({stdin:{
 resolveDir:require('node:path').resolve(__dirname,'..'),
 contents:['world','sim','plots','lot-sizes','scale','buildings-book','building-rules']
  .map(k=>'export * from "./'+k+'.js"').join('\n')
},bundle:true,platform:'node',write:false})
Function('module','require',result.outputFiles[0].text)(mod,require)
const {B,items,armsShop,dorian,roster,royalRefuge,nations,lotSize,buildingScale,existingPlot,
 start,attach,saveData,placeReason,build,buildingIndex,buildingBook,eligible}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:0,era:1,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0,strongholdCount:0}))
function vacant(){
 const s=attach(JSON.parse(initial)),p=s.players[0]
 s.nodes=[];s.sites=[];s.things=s.things.filter(v=>v.kind==='u'&&v.team===0)
 for(const k in p.stock)p.stock[k]=10000
 s.cfg.buildingRules=1
 return {s,p}
}
const listing=(s,p)=>buildingIndex(s,p).catalog.find(v=>v.i===royalRefuge)

test('Royal refuge follows the historic city, exchange and hero IDs and leaves ordinary castles in Era III',()=>{
 assert.equal(B[66].id,603)
 assert.equal(B[71],armsShop)
 assert.equal(items[612],armsShop)
 assert.equal(items[613],dorian)
 assert.equal(roster[3],dorian)
 assert.equal(B[72],royalRefuge)
 assert.equal(items[614],royalRefuge)
 assert.equal(B[47].req,3)
 assert.equal(royalRefuge.k,'Defence')
 for(const nation of nations)assert.equal(eligible({nation},royalRefuge),true,nation)
})
test('The Fortifications guide and direct placement both lock the refuge through Era III',()=>{
 const {s,p}=vacant(),initialStock={...p.stock},before=s.things.length
 for(p.era=1;p.era<=3;p.era++){
  const entry=listing(s,p)
  assert.equal(entry.group[0],'walls')
  assert.equal(entry.era,4)
  assert.equal(entry.lock,'Requires Era IV')
  assert.match(build(s,p,royalRefuge,22,20),/Requires Era 4/)
 }
 p.era=3
 const button=/data-act="place-614" disabled/
 assert.match(buildingBook(s,p,'walls',royalRefuge.id),button)
 assert.deepEqual(p.stock,initialStock)
 assert.equal(s.things.length,before)
 for(p.era=4;p.era<=8;p.era++){
  assert.equal(listing(s,p).lock,'')
  assert.ok(!placeReason(s,p,royalRefuge,22,20))
 }
 p.era=4
 const html=buildingBook(s,p,'walls',royalRefuge.id)
 assert.match(html,/data-act="place-614"/)
 assert.doesNotMatch(html,button)
})
test('The refuge pays for a six metre square lot, preserving its lane and bearing on reload',()=>{
 const {s,p}=vacant()
 p.era=4
 assert.deepEqual(lotSize(royalRefuge),{w:6,d:6,scale:1})
 assert.equal(royalRefuge.radius*buildingScale(royalRefuge),3.6)
 const price={wood:100,stone:300,gold:75}
 assert.deepEqual(listing(s,p).price,price)
 p.stock.stone=299
 assert.match(build(s,p,royalRefuge,22,20),/Need 1 stone/)
 p.stock.stone=10000
 const b=build(s,p,royalRefuge,22,20,Math.PI/2)
 assert.ok(b.site)
 assert.equal(b.max,3500)
 assert.equal(b.duration,25)
 assert.equal(b.r,3.2)
 assert.deepEqual(b.foundationPaid,price)
 for(const k in price)assert.equal(p.stock[k],10000-price[k])
 const saved=attach(JSON.parse(saveData(s))),owner=saved.players[0],site=saved.index.get(b.id)
 assert.equal(items[site.def],royalRefuge)
 assert.deepEqual(existingPlot(saved,site),{x:22,z:20,w:6,d:6,angle:Math.PI/2})
 assert.equal(listing(saved,owner).building,1)
 assert.match(placeReason(saved,owner,B[1],28.49,20),/building/)
 assert.ok(!placeReason(saved,owner,B[1],28.5,20))
})
