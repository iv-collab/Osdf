const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,warrior,worker,B,armsShop}\nexport {postUnit} from "./walls.js"\nexport {visitShop,orderTrade,inReach,tradeShop,askPrice} from "./smith.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,warrior,worker,B,armsShop,postUnit,visitShop,orderTrade,inReach,tradeShop,askPrice,cancelOrders}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',
 rival:'Egypt',foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const reload=s=>attach(JSON.parse(saveData(s)))
function fixture({posted=false,civilian=false}={}){
 const s=attach(JSON.parse(initial)),p=s.players[0]
 p.stock.gold=1000
 const u=spawn(s,p,civilian?worker:warrior(1,2),120,16)
 const shop=spawn(s,p,armsShop,120,28)
 if(posted){
  const w=Object.assign(spawn(s,p,B[44],120,16),{angle:0,span:5.6,emplacement:'ballista'})
  assert.ok(postUnit(s,u,w,true))
 }
 return {s,p,u,shop}
}
function until(s,check,n=185){
 for(let j=0;j<n&&!check();j++)step(s)
 assert.ok(check(),'Order unfinished at '+s.time)
}
const buy=(s,p,u,id='boots')=>orderTrade(s,p,u,{mode:'buy',id})
const boots=u=>[...u.bag,...Object.values(u.worn)].filter(t=>t.key==='boots').length

test('Trade walks to the nearest finished owned Exchange and opens it once, including a worker visiting a damaged shop',()=>{
 for(const args of [{},{civilian:true},{posted:true}]){
  const {s,p,u,shop}=fixture(args)
  const site=spawn(s,p,armsShop,125,16)
  site.site=.3
  const enemy=spawn(s,s.players[1],armsShop,115,16)
  shop.hp--
  assert.equal(tradeShop(s,p,u),shop)
  assert.ok(visitShop(s,p,u,enemy).error)
  assert.ok(visitShop(s,p,u,site).error)
  assert.equal(visitShop(s,p,u).shop,shop)
  assert.ok(visitShop(s,p,u).pending)
  if(args.posted)assert.ok(u.after.shopVisit)
  until(s,()=>s.shopArrivals?.length)
  assert.ok(inReach(s,p,u,shop))
  assert.deepEqual(s.shopArrivals,[{buyer:u.id,shop:shop.id}])
  assert.ok(visitShop(s,p,u).here)
  assert.equal(s.shopArrivals.length,0)
  assert.ok(!s.lastTrade)
 }
})
test('Buy while en route uses the same visit and charges once after leaving a rampart and reloading',()=>{
 const f=fixture({posted:true})
 const initialBoots=boots(f.u),price=askPrice(f.u,'boots',f.p)
 assert.ok(visitShop(f.s,f.p,f.u).pending)
 assert.ok(buy(f.s,f.p,f.u).pending)
 step(f.s)
 assert.equal(f.p.stock.gold,1000)
 const s=reload(f.s),p=s.players[0],u=s.index.get(f.u.id)
 const baseline=reload(f.s)
 const control=baseline.index.get(u.id)
 delete control.tradeOrder
 delete control.after.tradeOrder
 assert.ok(buy(s,p,u).pending)
 assert.ok(visitShop(s,p,u).pending)
 assert.ok(buy(s,p,u,'gladius').error)
 assert.equal(u.tradeOrder.id,'boots')
 until(s,()=>!!s.lastTrade)
 assert.ok(inReach(s,p,u,s.index.get(f.shop.id)))
 assert.ok(!u.post&&!u.tradeOrder)
 assert.equal(boots(u),initialBoots+1)
 assert.match(s.lastTrade.report,/Bought|Equipped/)
 for(let i=0;i<20;i++)step(s)
 while(baseline.tick<s.tick)step(baseline)
 assert.ok(Math.abs(baseline.players[0].stock.gold-p.stock.gold-price)<1e-8)
 assert.equal(boots(u),initialBoots+1)
 assert.ok(!s.shopArrivals?.length)
})
test('Stop or loss of the Exchange while descending cannot redirect a shopping trip into combat',()=>{
 for(const mode of ['stop','capture','site','destroy'])for(const send of [buy,visitShop]){
  const {s,p,u,shop}=fixture({posted:true})
  const initialBoots=boots(u)
  assert.ok(send(s,p,u).pending)
  step(s)
  assert.ok(u.post)
  if(mode==='stop')cancelOrders(s,[u])
  if(mode==='capture')shop.team=1
  if(mode==='site')shop.site=.7
  if(mode==='destroy')shop.hp=0
  until(s,()=>!u.after)
  assert.ok(!u.tradeOrder)
  assert.notEqual(u.task,'attack')
  assert.notEqual(u.target,shop.id)
  assert.ok(!s.shopArrivals?.length&&!s.lastTrade)
  assert.equal(boots(u),initialBoots)
 }
})
test('Trade and Buy reject dead, upgrading, embarked, foreign or stale visitors without changing their orders',()=>{
 for(const fields of [{hp:0},{up:1},{embarked:40},{team:1},{hidden:true},null]){
  const {s,p,u}=fixture()
  if(fields)Object.assign(u,fields)
  else s.index.delete(u.id)
  const before=structuredClone(u)
  assert.ok(visitShop(s,p,u).error)
  assert.ok(buy(s,p,u).error)
  assert.deepEqual(u,before)
  assert.equal(p.stock.gold,1000)
 }
})
