const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const result=require('esbuild').buildSync({stdin:{
 resolveDir:require('node:path').resolve(__dirname,'..'),
 contents:['world','sim','plots','foundations','walls','roads','lot-sizes']
  .map(k=>'export * from "./'+k+'.js"').join('\n')
},bundle:true,platform:'node',write:false})
Function('module','require',result.outputFiles[0].text)(mod,require)
const {B,items,plotFor,existingPlot,pointGap,corners,snapPoint,plotGap,tooClose,nearestLot,
 start,attach,saveData,placeReason,build,cancelFoundation,terrainIssue,foundationIssue,roadPlan,
 isWall,wallPlot,obstruction,fieldsNear,maps,touchesNode,rowLots,step}=mod.exports
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)
const config={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:0,era:1,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0,strongholdCount:0}
const initial=saveData(start({...config}))
function vacant(){
 const s=attach(JSON.parse(initial))
 // Leave the actual crew, treasury and build checks in place.
 s.nodes=[];s.sites=[];s.things=s.things.filter(v=>v.kind==='u'&&v.team===0)
 return s
}
const house=(x,z,a=0)=>plotFor(B[1],x,z,a)
const diagonal=Math.PI/4

test('Snapping is stable through repeated turns and free mode restores the pointer',()=>{
 const raw={x:11.2,z:23.7}
 let t=raw
 for(let k=0;k<=16;k++){
  const a=k*diagonal
  t=snapPoint(B[3],t,a)
  if(k%2){assert.equal(t.x,11);assert.equal(t.z,24)}
  else for(const corner of corners(plotFor(B[3],t.x,t.z,a))){
   near(corner.x,Math.round(corner.x));near(corner.z,Math.round(corner.z))
  }
 }
 const free=snapPoint(B[3],t,0,false)
 near(free.x,raw.x);near(free.z,raw.z)
 assert.equal(snapPoint(B[44],raw),raw)
})
test('Separating axes catch crossed edges, diagonal separation and exact one-metre infill',()=>{
 const a=house(10,10)
 near(plotGap(a,house(15.6,15.8)),1)
 assert.equal(tooClose(a,house(15.6,15.8)),false)
 assert.equal(tooClose(a,house(15.6,15.79)),true)
 near(plotGap(a,house(10,13.5+Math.sqrt(12.5),diagonal)),1)
 const bar={x:1,z:4,w:14,d:2,angle:diagonal},cross={...bar,angle:-diagonal}
 assert.ok(corners(bar).every(p=>pointGap(cross,p)>1))
 assert.ok(plotGap(bar,cross)<0)
 assert.equal(tooClose(bar,cross),true)
 const block=Array.from({length:16},(_,k)=>house(2.5+k%4*6,2.5+Math.floor(k/4)*6))
 for(const [k,q] of block.entries())for(const r of block.slice(0,k))assert.ok(!tooClose(q,r))
})
test('Fit searches the nearest grid ring in the chosen orientation and can fail without a payment',()=>{
 const a=house(22.5,20.5)
 const valid=(x,z)=>!tooClose(a,house(x,z))
 const target=nearestLot(B[1],a,0,valid)
 near(Math.hypot(target.x-a.x,target.z-a.z),6)
 assert.equal(nearestLot(B[1],a,0,()=>false),undefined)
})
test('Reservations, payment and cancellation are atomic even across save and resume',()=>{
 const s=vacant(),p=s.players[0],stock=p.stock.wood
 const first=build(s,p,B[1],22.5,20.5)
 assert.ok(first.site)
 assert.equal(stock-p.stock.wood,50)
 assert.ok(!placeReason(s,p,B[1],28.5,20.5))
 assert.match(placeReason(s,p,B[1],28.5,20.5,diagonal),/building/)
 assert.match(build(s,p,B[1],28.5,20.5,diagonal),/building/)
 assert.match(build(s,p,B[1],NaN,20.5),/site/)
 assert.equal(stock-p.stock.wood,50)
 const loaded=attach(JSON.parse(saveData(s))),owner=loaded.players[0],b=loaded.index.get(first.id)
 assert.ok(existingPlot(loaded,b))
 assert.equal(cancelFoundation(loaded,owner,first),false)
 assert.equal(cancelFoundation(loaded,owner,b),true)
 assert.equal(cancelFoundation(loaded,owner,b),false)
 assert.equal(owner.stock.wood,stock-50+37)
 assert.ok(!placeReason(loaded,owner,B[1],22.5,20.5))
 assert.ok(!loaded.things.some(u=>u.target===b.id))
 assert.ok(build(loaded,owner,B[1],22.5,20.5).site)
})
test('Shore curves, volcanic cores, bridges, resources and all four map edges use the full lot',()=>{
 const m={size:100,river:z=>50-Math.max(0,4-Math.abs(20-z)*4),half:()=>2,bridges:[50]}
 assert.match(terrainIssue(m,B[1],house(42,20)),/water/)
 assert.match(terrainIssue(m,B[1],house(42,50)),/bridge/)
 assert.equal(terrainIssue(m,B[30],plotFor(B[30],46,75)),undefined)
 assert.match(terrainIssue(m,B[30],plotFor(B[30],46,50)),/bridge/)
 for(const [x,z] of [[3,20],[97,20],[20,3],[20,97]])assert.match(terrainIssue(m,B[1],house(x,z,diagonal)),/Outside/)
 m.volcanoes=[{x:22,z:22,core:1}]
 assert.match(terrainIssue(m,B[1],house(20,20)),/crater/)
 const s=vacant(),p=s.players[0]
 const ore={x:23.5,z:20,type:'iron',r:.4,amount:50}
 s.nodes.push(ore)
 assert.match(build(s,p,B[1],20,20,diagonal),/resources/)
 assert.equal(ore.amount,50)
 ore.type='wood'
 assert.ok(!placeReason(s,p,B[1],20,20,diagonal))
 assert.equal(ore.amount,50)
 assert.ok(build(s,p,B[1],20,20,diagonal).site)
 assert.equal(ore.amount,0)
})
test('Road, wall and building reservations work in either construction order',()=>{
 const s=vacant(),p=s.players[0],q=house(20,20,diagonal)
 const a={x:23.8,z:12},b={x:23.8,z:27}
 const wall={x:25,z:20,angle:Math.PI/2,def:B[44].id,team:0,span:6,kind:'b',hp:100}
 assert.ok(!roadPlan(s,p,'earth',a,b).issue)
 s.roads=[{a,b,width:1.55}]
 assert.match(foundationIssue(s,B[1],q),/road/)
 s.roads=[];s.things.push(wall)
 assert.match(foundationIssue(s,B[1],q),/wall/)
 s.things.pop()
 assert.ok(build(s,p,B[1],20,20,diagonal).site)
 assert.match(roadPlan(s,p,'earth',a,b).issue,/building/)
 assert.match(obstruction(s,p,wall),/Blocked/)
})
test('The AI uses rotated infill candidates, with the same grid and checks as manual lots',()=>{
 const s=attach(JSON.parse(initial)),p=s.players[0]
 const lots=rowLots(s,s.things,B[3],s.map.bases[0])
 assert.ok(lots.some(q=>q.angle===Math.PI/2))
 assert.ok(lots.every((q,k)=>!k||lots[k-1].distance<=q.distance))
 const q=lots.find(a=>!placeReason(s,p,B[3],a.x,a.z,a.angle))
 assert.ok(q)
 assert.ok(build(s,p,B[3],q.x,q.z,q.angle).site)
})
const sweep=process.env.EMPIRE_SCENARIOS==='1'
test('Starting towns preserve the mill bonus, lanes, deposits and fortress setbacks',ctx=>{
 let matches=0,total=0,rebuilds=0
 const plans=sweep?Object.keys(maps):['valley','alpine']
 for(const biome of plans)for(const defences of sweep?['citadel','stone','none']:['citadel'])
 for(const era of sweep?[1,8]:[8])for(const nation of ['France','Vikings']){
  const s=start({...config,mode:'conquest',biome,defences,era,nation,foes:3,seed:574+matches++*7})
  assert.equal(s.map.size,144)
  const lots=s.things.filter(b=>existingPlot(s,b)),walls=s.things.filter(isWall)
  for(const [k,b] of lots.entries()){
   const t=existingPlot(s,b)
   assert.ok(!terrainIssue(s.map,items[b.def],t))
   if(b.def===B[7].id)assert.ok(fieldsNear(s,b,B[8]).length)
   for(const v of lots.slice(0,k))assert.ok(!tooClose(t,existingPlot(s,v)))
   for(const w of walls)assert.ok(!tooClose(t,wallPlot(w)))
   assert.ok(!s.nodes.some(n=>n.amount>0&&touchesNode(t,n)))
   assert.ok(!s.things.some(v=>v.team===b.team&&v.kind==='u'&&!v.post&&pointGap(t,v)<.2))
  }
  // A relocated deposit must leave every starting wall rebuildable.
  for(const w of walls)if(w.original&&w.team>=0){
   const {x,z,angle,span,def,team}=w,part={x,z,angle,span,def}
   s.things.push({...part,team,kind:'ruin',hp:0,dead:true})
   const issue=obstruction(s,s.players[team],part,w)
   s.things.pop()
   assert.ok(!issue,biome+' · '+defences+' · '+issue)
   rebuilds++
  }
  total+=lots.length
 }
 ctx.diagnostic(matches*4+' starting towns, '+total+' lots, '+rebuilds+' wall rebuilds')
})
