const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {B,worker,by,spawn,warrior,complete}\nexport * from "./construction-rate.js"\nexport {supplyPanel} from "./supply.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,order,spawn,B,worker,by,warrior,constructionRate,supplyPanel,joinConstruction,settleConstruction,
 cancelOrders,constructionWorker}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'kingdom',front:0,nation:'France',rival:'Egypt',
 foes:0,era:1,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0,strongholdCount:0}))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' differs from '+b)
function fixture(n,expert=false){
 const s=attach(JSON.parse(initial)),p=s.players[0]
 const b=spawn(s,p,B[1],112,18)
 Object.assign(b,{site:.2,duration:20,chosenCrew:true,hp:b.max*.32})
 const group=Array.from({length:n},(_,j)=>{
  const a=j*2*Math.PI/n
  return spawn(s,p,j===0&&expert?by('civilians','Builder'):worker,b.x+(b.r+.3)*Math.sin(a),b.z+(b.r+.3)*Math.cos(a))
 })
 order(s,group,b)
 return {s,p,b,group}
}
const run=(s,n)=>{for(let j=0;j<n;j++)step(s)}

test('Only arrived workers contribute. Equal hands finish the same remaining work in 3T/(n+2)',()=>{
 for(const n of [1,2,4,10]){
  const {s,b,group}=fixture(n)
  assert.deepEqual(constructionRate(s,b),{assigned:n,builders:0,rate:0,seconds:null})
  const ticks=160*3/(n+2)
  step(s)
  const hud=constructionRate(s,b)
  assert.equal(hud.builders,n)
  near(hud.rate,(n+2)/60)
  near(hud.seconds,ticks/10-.1)
  near(b.site,.2+.1*hud.rate)
  run(s,ticks-2)
  assert.ok(b.site>0)
  step(s)
  assert.equal(b.site,0)
  assert.equal(b.hp,b.max)
  assert.equal(constructionRate(s,b),null)
  assert.ok(group.every(u=>u.task==='idle'))
  near(group.reduce((sum,u)=>sum+u.packXP,0),.8*15)
 }
})

test('Joining, walking away and stopping immediately update progress and the read-only ETA',()=>{
 const {s,p,b,group:[a,v]}=fixture(2)
 const x=v.x;v.x+=20
 supplyPanel(s,p);p.supply.stock.planks=3
 constructionRate(s,b)
 assert.equal(p.supply.stock.planks,3)
 step(s)
 assert.equal(constructionRate(s,b).builders,1)
 assert.equal(constructionRate(s,b).assigned,2)
 near(b.site,.2+.1*1.2/20)
 v.x=x
 step(s)
 assert.equal(constructionRate(s,b).builders,2)
 order(s,[a],null)
 assert.equal(constructionRate(s,b).builders,1)
 const before=b.site
 step(s)
 near(b.site-before,.1*1.2/20)
 order(s,[v],null)
 const paused=b.site
 run(s,12)
 near(b.site,paused)
 assert.deepEqual(constructionRate(s,b),{assigned:0,builders:0,rate:0,seconds:null})
 assert.equal(p.supply.stock.planks,2)
})

test('Mixed crew keeps one full specialist and one third per assistant in either entity order, with court and trade bonuses',()=>{
 for(const reverse of [false,true]){
  const {s,p,b}=fixture(4,true)
  if(reverse)s.things.reverse()
  p.trades={mason:1}
  p.court.works=2
  step(s)
  const speed=(1.45+3/3)*1.15*1.6/20
  near(b.site,.2+speed*.1)
  const hud=constructionRate(s,b)
  near(hud.rate,speed)
  near(hud.seconds,1.9+(.8/speed-2)*1.6)
  assert.equal(hud.builders,4)
 }
})

test('Simultaneous foundations share the last material in site order, without charging the late crew',()=>{
 for(const reverse of [false,true]){
  const {s,p,b}=fixture(2)
  supplyPanel(s,p)
  p.supply.stock.planks=1
  const second=spawn(s,p,B[1],120,18)
  Object.assign(second,{site:.2,duration:20,chosenCrew:true,hp:second.max*.32})
  const hand=spawn(s,p,worker,second.x+second.r+.3,second.z)
  order(s,[hand],second)
  if(reverse)s.things.reverse()
  run(s,2)
  assert.equal(p.supply.stock.planks,0)
  assert.equal(p.supply.sites,1)
  near(b.site,.2+.2*1.2*4/3/20)
  near(second.site,.2+.2/20)
 }
})

test('Automatic staffing respects Stop and ignores non-builders targeting a foundation',()=>{
 const {s,p,b,group:[u]}=fixture(1)
 delete b.chosenCrew
 cancelOrders(s,s.things.filter(v=>constructionWorker(s,p,v)))
 const decoy=spawn(s,p,B[1],120,18)
 decoy.target=b.id
 run(s,10)
 assert.equal(b.site,.2)
 assert.equal(constructionRate(s,b).assigned,0)
 assert.ok(u.stoodDown)
 order(s,[u],null)
 run(s,10)
 assert.equal(constructionRate(s,b).builders,1)
 near(b.site,.205)
})

test('Save and load retain a single delivery, resume all harvesters and clamp experience to actual work on completion',()=>{
 const {s,p,b,group}=fixture(3)
 supplyPanel(s,p)
 p.supply.stock.tiles=2
 for(const u of group)u.resume=s.nodes.find(v=>v.type==='wood'&&v.amount>0).id
 step(s)
 const saved=attach(JSON.parse(saveData(s))),site=saved.index.get(b.id),q=saved.players[0]
 assert.deepEqual(constructionRate(saved,site),constructionRate(s,b))
 assert.equal(site.supplyRate,1.2)
 const hands=group.map(u=>saved.index.get(u.id))
 const xp=hands.map(u=>u.packXP)
 site.site=.9999
 step(saved)
 for(const [j,u] of hands.entries()){
  near(u.packXP-xp[j],.0001*15/3)
  assert.equal(u.task,'gather')
  assert.equal(u.job,'wood')
 }
 assert.equal(q.supply.stock.tiles,1)
 assert.equal(q.supply.sites,1)
 assert.equal(saved.logs.filter(a=>a.msg==='House completed').length,1)
})

test('A dead, interrupted, distant or otherwise unavailable worker cannot reserve supplies or gain XP',()=>{
 const {s,p,b,group:[u]}=fixture(1)
 const original={...u,action:'work'}
 for(const state of [{hp:0},{hidden:true},{post:2},{embarked:1},{dead:true},{up:4},{fall:1},{wallAt:1},{stoodDown:true},
  {team:1},{enemy:1},{action:'walk'},{task:'idle'},{x:133},{def:warrior(1,3).id},{def:by('ships','Longship').id}]){
  Object.assign(u,original,state)
  joinConstruction(s,b,u)
  settleConstruction(s,.1,assert.fail,assert.fail,assert.fail)
  assert.equal(b.site,.2)
  assert.equal(b.supplyRate,undefined)
  assert.equal(constructionRate(s,b).builders,0)
  for(const key of Object.keys(state))delete u[key]
 }
 Object.assign(u,original)
 joinConstruction(s,b,u);joinConstruction(s,b,u)
 settleConstruction(s,.1,()=>{},assert.fail,assert.fail)
 near(b.site,.205)
 const independent=spawn(s,p,B[1],120,16)
 Object.assign(independent,{team:-1,town:true,site:.01,duration:8})
 joinConstruction(s,independent,u)
 settleConstruction(s,.1,assert.fail,assert.fail,assert.fail)
 assert.equal(constructionRate(s,independent),null)
 assert.equal(independent.site,.01)
})
