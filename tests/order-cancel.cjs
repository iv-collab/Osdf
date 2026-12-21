const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,warrior,strike}\nexport * from "./treasure.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,warrior,order,cancelOrders,squadOrder,modern,strike}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',
 rival:'Egypt',foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const fixture=()=>attach(JSON.parse(initial))
const reload=s=>attach(JSON.parse(saveData(s)))
// An empty stretch of the northern plain.
const field={x:126,z:15}
const place=(s,i=warrior(1,3),dx=0,dz=0,team=0)=>spawn(s,s.players[team],i,field.x+dx,field.z+dz)
test('Stop interrupts only the addressed units, survives saves, and accepts fresh orders',()=>{
 const s=fixture(),u=place(s),v=place(s,undefined,4),other=place(s,undefined,9,1,1)
 order(s,[u,v],{x:100,z:18})
 s.paths.set(u.id,[{x:110,z:18}])
 const old={...u}
 assert.equal(cancelOrders(s,[u,u,other,old,null]).count,1)
 assert.equal(u.task,'idle');assert.equal(u.goal,null)
 assert.equal(s.paths.has(u.id),false)
 assert.equal(v.task,'walk')
 const a=reload(s),w=a.index.get(u.id)
 assert.ok(w.stoodDown)
 order(a,[w],{x:100,z:19})
 assert.ok(!w.stoodDown);assert.equal(w.task,'walk')
 assert.equal(squadOrder(a,[w,a.index.get(v.id)],'stop').count,2)
})
test('Stop clears pending arrows, counter visits and party jobs without shortening recovery',()=>{
 const s=fixture(),u=place(s,warrior(1,2)),e=place(s,undefined,4,0,1)
 order(s,[u],e)
 Object.assign(u,{windTarget:e.id,volleyTargets:[e.id],cd:3,tradeOrder:{},detail:2})
 s.counterOrders=[{buyer:u.id},{buyer:e.id}];s.shopArrivals=[{buyer:u.id}]
 cancelOrders(s,[u])
 assert.equal(u.windTarget,0);assert.equal(u.volleyTargets,null)
 assert.equal(u.tradeOrder,undefined);assert.equal(u.detail,undefined)
 assert.equal(u.cd,3);assert.equal(s.counterOrders.length,1);assert.equal(s.shopArrivals.length,0)
 delete s.counterOrders
 strike(s,e,u,1)
 for(let i=0;i<8;i++)step(s)
 assert.ok(u.hp>0&&u.stoodDown);assert.equal(u.enemy,0)
 order(s,[u],e)
 assert.ok(!u.stoodDown);assert.equal(u.task,'attack')
})
test('Stop refunds an interrupted personal upgrade once, at its original price',()=>{
 const s=fixture(),u=place(s),p=s.players[0]
 p.era=2;p.stock.gold=800;p.stock.iron=800
 modern(s,u)
 assert.ok(u.up&&p.stock.gold<800)
 p.era=4
 cancelOrders(s,[u]);cancelOrders(s,[u])
 assert.equal(u.up,0);assert.equal(u.era,1)
 assert.equal(p.stock.gold,800);assert.equal(p.stock.iron,800)
})
