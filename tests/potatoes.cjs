const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {economy,recount,spawn,B,supplyTick}\nexport {survey} from "./settlement.js"\nexport {supplyPanel,supplyOrder} from "./supply.js"\nexport {courtPage} from "./court.js"\nexport {goodIcon} from "./goods-art.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,saveData,attach,fieldInfo,survey,sign,economy,weather,recount,spawn,B,supplyTick,supplyPanel,supplyOrder,courtPage,goodIcon}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:0,era:1,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0,strongholdCount:0}))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' differs from '+b)
function fixture(){
 const s=attach(JSON.parse(initial)),p=s.players[0],farm=s.things.find(b=>b.team===0&&b.def===B[7].id)
 const clock=time=>{s.time=time;s.tick=Math.round(10*time);s.w=weather(time,s.cfg)}
 clock(7)
 return {s,p,farm,clock}
}
const recipe=(s,p,k)=>supplyPanel(s,p).recipes.find(v=>v.key===k)

test('Planting changes the selected farm only, charges once and keeps ordinary yield and hunger accounting',()=>{
 const {s,p,farm}=fixture(),wood=p.stock.wood
 const other=spawn(s,p,B[7],farm.x-6,farm.z+5)
 recount(s);economy(s,p,false)
 const before={...p.food},stock=p.stock.food,menu=survey(s,p)
 assert.equal(menu.grain,2)
 assert.equal(sign(s,p,'plantPotato',other),undefined)
 assert.equal(other.crop,'potato')
 assert.equal(other.plantedAt,7)
 assert.match(fieldInfo(s,other),/^Potatoes/)
 assert.equal(farm.crop,undefined)
 assert.equal(p.stock.wood,wood-15)
 assert.equal(p.stock.food,stock)
 assert.ok(sign(s,p,'plantPotato',other))
 assert.equal(p.stock.wood,wood-15)
 near(p.food.net,before.net)
 near(p.food.demand,before.demand)
 const after=survey(s,p)
 assert.equal(after.grain,1)
 assert.equal(after.potatoes,1)
 assert.equal(after.variety,menu.variety+3)
 assert.ok(after.foodTypes.includes('Potatoes'))
 assert.equal(sign(s,p,'plantPotato'),undefined)
 assert.equal(survey(s,p).grain,0)
 const page=courtPage(s,p,'settlement')
 assert.match(page,/Potatoes 2/)
 assert.match(page,/decree-plantPotato" disabled/)
 assert.ok(goodIcon('potatoes').includes('<svg'))
})

test('Selection cannot retarget another farm on stale identity, construction, capture, upgrade, winter or insufficient wood',()=>{
 const {s,p,farm,clock}=fixture(),wood=p.stock.wood
 const other=spawn(s,p,B[7],farm.x-6,farm.z+5)
 assert.ok(sign(s,p,'plantPotato',{...farm}))
 for(const [key,value] of [['site',true],['team',1],['up',1],['hp',0]]){
  const before=farm[key]
  farm[key]=value
  assert.ok(sign(s,p,'plantPotato',farm))
  farm[key]=before
 }
 clock(420)
 assert.match(sign(s,p,'plantPotato',farm),/spring/)
 assert.equal(p.stock.wood,wood)
 clock(541)
 p.stock.wood=14
 assert.match(sign(s,p,'plantPotato'),/wood/)
 assert.equal(p.stock.wood,14)
 assert.equal(farm.crop,undefined)
 assert.equal(other.crop,undefined)
})

test('Only planted potato plots supply potato lots. One farm cannot also yield grain, and meals can consume its potatoes',()=>{
 const {s,p}=fixture()
 s.cfg.mode='conquest'
 assert.equal(recipe(s,p,'potatoes').active,false)
 assert.equal(sign(s,p,'plantPotato'),undefined)
 for(const k of ['wheat','rye','wheatGrain','ryeGrain','barley','flax'])assert.equal(recipe(s,p,k).active,false,k)
 assert.equal(recipe(s,p,'potatoes').seconds,24)
 // Keep potatoes as the only serving choice at the kitchen.
 for(const row of supplyPanel(s,p).recipes)if(row.group==='Food'&&row.key!=='potatoes')supplyOrder(s,p,row.key)
 supplyOrder(s,p,'meals')
 for(let j=0;j<24;j++)supplyTick(s,p)
 assert.equal(p.supply.stock.wheat,0)
 assert.equal(p.supply.stock.potatoes,1)
 const food=p.stock.food
 supplyOrder(s,p,'meals')
 for(let j=0;j<6;j++)supplyTick(s,p)
 assert.equal(p.supply.stock.potatoes,0)
 assert.equal(p.stock.food,food+3)
})

test('The granary retains potato variety in winter while harvests stop, then loses the reserve when food runs out',()=>{
 const {s,p,farm,clock}=fixture()
 spawn(s,p,B[3],farm.x-6,farm.z+5)
 clock(404)
 assert.equal(sign(s,p,'plantPotato'),undefined)
 economy(s,p)
 const growing=p.food.gross
 clock(405)
 economy(s,p,false)
 assert.ok(p.food.gross<growing)
 assert.match(fieldInfo(s,farm),/Fallow/)
 assert.ok(survey(s,p).foodTypes.includes('Potatoes'))
 assert.equal(recipe(s,p,'potatoes').status,'Winter')
 for(let j=0;j<24;j++)supplyTick(s,p)
 assert.equal(p.supply.stock.potatoes,0)
 clock(539)
 p.stock.food=0
 economy(s,p)
 assert.equal(p.food.starving,true)
 assert.equal(survey(s,p).foodTypes.includes('Potatoes'),false)
 clock(540)
 assert.equal(recipe(s,p,'potatoes').active,true)
 assert.ok(survey(s,p).foodTypes.includes('Potatoes'))
})

test('Legacy inventory keys and crop defaults survive upgrade. Saving preserves sow time, work progress and actual stores',()=>{
 const {s,p,farm}=fixture()
 supplyTick(s,p)
 delete p.supply.stock.potatoes
 p.supply.stock.pears=7
 const game=attach(JSON.parse(saveData(s))),owner=game.players[0]
 assert.match(fieldInfo(game,game.index.get(farm.id)),/^Grain/)
 assert.equal(sign(game,owner,'plantPotato'),undefined)
 supplyOrder(game,owner,'meals')
 supplyOrder(game,owner,'exports')
 for(let j=0;j<6;j++)supplyTick(game,owner)
 const resumed=attach(JSON.parse(saveData(game))),q=resumed.players[0],plot=resumed.index.get(farm.id)
 assert.equal(plot.crop,'potato')
 assert.equal(plot.plantedAt,game.time)
 assert.equal(recipe(resumed,q,'potatoes').progress,.5)
 for(let j=0;j<6;j++)supplyTick(resumed,q)
 assert.equal(q.supply.stock.potatoes,1)
 assert.equal(q.supply.stock.pears,7)
 assert.equal(q.stock.food,owner.stock.food)
})
