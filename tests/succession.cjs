const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(root+'/sim.js','utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {B,by,spawn,alive,recount,economy,deposit,destroy,advisor,incomeFactor,recordVacancy,settleVillages,supplyTick,musterTick}'+
  '\nexport {connectVillage,captureVillage} from "./villages.js"'+
  '\nexport {forecast} from "./realm.js"'+
  '\nexport {courtPage} from "./court.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,saveData,attach,sign,B,by,spawn,alive,recount,economy,deposit,destroy,advisor,incomeFactor,recordVacancy,
 settleVillages,supplyTick,musterTick,connectVillage,captureVillage,forecast,courtPage}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'kingdom',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0,strongholdCount:0}
const game=(overrides={})=>start({...cfg,...overrides})
const restore=s=>attach(JSON.parse(saveData(s)))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' differs from '+b)

test('City, kingdom and Regicide rulers start with 700 HP. Old wounded rulers keep earned bonuses and the damage fraction once',()=>{
 for(const mode of ['conquest','regicide'])for(const realm of ['city','kingdom']){
  const s=game({mode,realm})
  for(const p of s.players){
   const u=alive(s,p)
   assert.equal(u.hp,700)
   assert.equal(u.max,700)
   delete p.court.rulerBase
   const base=mode==='regicide'?600:420
   if(p.id)p.mods.health=.12
   u.max=p.id?Math.round(base*1.12):base*1.05
   u.hp=u.max*.37
  }
  const upgraded=restore(restore(s))
  for(const p of upgraded.players){
   const u=alive(upgraded,p)
   near(u.max,p.id?784:735)
   near(u.hp/u.max,.37)
   assert.equal(incomeFactor(p),1)
  }
  if(mode==='regicide'){
   destroy(upgraded,alive(upgraded,upgraded.players[0]))
   assert.equal(upgraded.result.win,false)
   assert.equal(upgraded.players[0].court.incomeLoss,0)
  }
 }
})

test('All 16 losses occur across seeds, persist per vacancy, and leave the match RNG untouched',()=>{
 const s=game(),p=s.players[0],rolls=new Set(),seed=s.seed
 for(let n=0;n<512;n++){
  s.cfg.seed=n
  delete p.court.incomeLoss
  const loss=recordVacancy(s,p)
  assert.ok(Number.isInteger(loss)&&loss>=20&&loss<=35)
  rolls.add(loss)
  s.cfg.seed=n+500
  assert.equal(recordVacancy(s,p),loss)
 }
 assert.equal(rolls.size,16)
 assert.equal(s.seed,seed)
})

test('Only the fallen ruler’s realm loses gross income and personal taxes. Stores, wages and rations stay intact. Succession restores output',()=>{
 const s=game(),[p,rival]=s.players
 const guard=s.things.find(v=>v.team===0&&v.kind==='u'&&!v.royal&&!v.hero&&v.atk>0)
 guard.guard=true
 for(const i of [B[66],B[67],B[68],by('buildings','Courthouse')])spawn(s,p,i,50,45)
 p.court.cheeseUntil=s.time+10
 p.court.tax=2
 recount(s)
 economy(s,p,false)
 const before=forecast(s,p),rates={...p.inc},stock={...p.stock},gross=p.food.gross,purse=p.court.purse
 assert.ok(before.tax>0&&before.wages>0&&p.counts.Courthouse)
 destroy(s,alive(s,p))
 const stats=forecast(s,p),loss=stats.incomeLoss,factor=(100-loss)/100
 assert.ok(loss>=20&&loss<=35)
 assert.equal(rival.court.incomeLoss,0)
 assert.deepEqual(p.stock,stock)
 assert.equal(p.court.purse,purse)
 assert.equal(stats.wages,before.wages)
 near(stats.tax,before.tax*factor)
 near(p.food.gross,gross*factor)
 near(p.inc.food,gross*factor-stats.demand)
 for(const k in rates)if(k!=='food')near(p.inc[k],rates[k]*factor)
 assert.match(s.logs[0].msg,new RegExp('−'+loss+'%'))
 assert.match(courtPage(s,p,'city'),new RegExp('Taxes and income −'+loss+'%'))
 economy(s,p,true)
 near(p.court.purse,purse+before.tax*factor-before.wages)
 for(const k in rates)near(p.stock[k]-stock[k],p.inc[k])
 const r=restore(s),q=r.players[0]
 assert.equal(q.court.incomeLoss,loss)
 assert.equal(alive(r,q),null)
 const legacy=JSON.parse(saveData(s))
 delete legacy.players[0].court.incomeLoss
 delete legacy.players[0].court.rulerBase
 const old=attach(legacy)
 assert.equal(old.players[0].court.incomeLoss,loss)
 assert.equal(alive(old,old.players[0]),null)
 const gold=q.stock.gold
 assert.equal(sign(r,q,'heir'),undefined)
 assert.equal(alive(r,q).hp,700)
 assert.equal(q.court.incomeLoss,0)
 near(q.stock.gold,gold-90)
 near(forecast(r,q).tax,before.tax)
 near(q.food.gross,gross)
 near(q.inc.gold,rates.gold)
})

test('An AI death reduces its deposits until it can afford a successor. Another unit’s death does not start a vacancy',()=>{
 const s=game({realm:'city'}),p=s.players[1]
 destroy(s,s.things.find(v=>v.team===1&&v.kind==='u'&&!v.royal))
 assert.equal(p.court.incomeLoss,0)
 destroy(s,alive(s,p))
 const factor=incomeFactor(p)
 assert.ok(factor>=.65&&factor<=.80)
 p.stock.gold=0
 advisor(s,p)
 assert.equal(alive(s,p),null)
 for(const k of ['gold','food','wood','iron','stone']){
  const before=p.stock[k]
  deposit(s,p,k,20,k==='food'?'fish':null)
  near(p.stock[k]-before,20*factor)
 }
 p.stock.gold=90
 advisor(s,p)
 assert.equal(alive(s,p).max,700)
 assert.equal(p.stock.gold,0)
 deposit(s,p,'gold',20)
 assert.equal(p.stock.gold,20)
})

test('Village payments, capture tribute and workshop output use the reduced yield exactly once',()=>{
 const s=game({strongholdCount:1}),p=s.players[0],v=s.villages[0],c=s.players[v.castleId]
 destroy(s,alive(s,p))
 const factor=incomeFactor(p),gold=p.stock.gold,food=p.stock.food,base={...p.inc}
 assert.equal(connectVillage(s,p,v).ok,true)
 near(p.inc.gold-base.gold,factor)
 s.tick+=10;settleVillages(s)
 near(p.stock.gold-gold,factor)
 Object.assign(c,{ruined:true,dead:true,victor:p.id})
 captureVillage(s,c)
 near(p.inc.gold-base.gold,factor)
 near(p.inc.food-base.food,10*factor)
 s.tick+=10;settleVillages(s);settleVillages(s)
 near(p.stock.gold-gold,2*factor)
 near(p.stock.food-food,10*factor)
 supplyTick(s,p)
 p.supply.stock.wheatBread=10
 p.supply.tradeTime=7;p.supply.mealTime=5
 supplyTick(s,p)
 assert.equal(p.supply.served,1)
 assert.equal(p.supply.sold,1)
 near(p.stock.food-food,13*factor)
 near(p.stock.gold-gold,4*factor)
})

test('Norse feasts and cathedral tithes pay the vacancy rate, with timers unchanged',()=>{
 const s=game({nation:'Vikings'}),p=s.players[0]
 const feast=spawn(s,p,B[4],40,40),church=spawn(s,p,B[4],41,40)
 Object.assign(feast,{norse:'konungr',dedicated:true,feastAt:0})
 Object.assign(church,{norse:'cathedral',dedicated:true,titheAt:0,parish:1000})
 const count=s.things.filter(v=>v.team===p.id&&(v.norse==='hall'||v.viking==='hall')).length
 assert.ok(count)
 destroy(s,alive(s,p))
 const factor=incomeFactor(p),{food,gold}=p.stock
 musterTick(s,.1)
 near(p.stock.food-food,(10+5*count)*factor)
 near(p.stock.gold-gold,12.5*count*factor)
 assert.equal(feast.feastAt,60)
 assert.equal(church.titheAt,30)
})
