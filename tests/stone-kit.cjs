const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const result=require('esbuild').buildSync({stdin:{
 resolveDir:require('node:path').resolve(__dirname,'..'),
 contents:['world','sim','stone-kit','walls','construction-rate','repair-orders','siege-works']
  .map(k=>'export * from "./'+k+'.js"').join('\n')
},bundle:true,platform:'node',write:false})
Function('module','require',result.outputFiles[0].text)(mod,require)
const {B,start,step,fee,planFort,kitPlan,wallPlot,saveData,attach,items,isReady,join,ends,repairPlan,
 lineBuild,cancelFoundation,constructionRate,batteryOptions,adjustPosts,garrison}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'stone',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:0,era:2,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0,strongholdCount:0}))
const reload=s=>attach(JSON.parse(saveData(s)))
function fixture(){
 const s=attach(JSON.parse(initial)),p=s.players[0]
 p.stock.stone=1000
 const b=s.things.find(v=>v.team===0&&v.def===B[44].id)
 const crew=s.things.filter(v=>v.team===0&&items[v.def].civ)
 return {s,p,b,crew}
}
const quote=(s,p,i,point,hit)=>planFort(s,p,i,null,point,0,false,fee(p,i),fee(p,B[44]),hit)
function begin(s,p,b,i,crew){
 const plan=quote(s,p,i,b)
 assert.equal(plan.refit,b.id)
 assert.equal(plan.issue,'')
 const jobs=lineBuild(s,p,i,plan,crew)
 assert.ok(Array.isArray(jobs),String(jobs))
 assert.equal(jobs[0],b)
 assert.equal(b.def,B[44].id)
 assert.equal(isReady(b),true)
 assert.ok(b.wallWork)
 return plan
}
test('An in-place gate keeps the same deck, mounted battery, damage fraction and roster through a save',()=>{
 let {s,p,b,crew}=fixture()
 const links=join(s,b).length,staff=garrison(s,b).map(u=>u.id),tips=ends(b),id=b.id
 assert.ok(staff.length)
 b.emplacement='ballista';b.ammo='iron';b.hp=b.max*.8;adjustPosts(s,b)
 const plan=begin(s,p,b,B[45],crew)
 assert.deepEqual(plan.cost,{stone:50})
 assert.equal(repairPlan(s,b).kind,'finish')
 assert.ok(constructionRate(s,b).assigned)
 assert.equal(join(s,b).length,links)
 assert.equal(batteryOptions(s,p,b).some(q=>q.key==='bastion'),false)
 assert.equal(p.stock.stone,950)
 assert.equal(typeof lineBuild(s,p,B[45],plan),'string')
 assert.equal(p.stock.stone,950)
 for(let j=0;j<600&&b.wallWork.progress<.15;j++)step(s)
 assert.ok(b.wallWork.progress>=.15)
 s=reload(s);b=s.index.get(id);p=s.players[0]
 for(let j=0;j<700&&b.wallWork;j++)step(s)
 assert.equal(b.def,B[45].id)
 assert.equal(b.wallWork,undefined)
 assert.deepEqual(ends(b),tips)
 assert.equal(join(s,b).length,links)
 assert.equal(b.emplacement,'ballista')
 assert.equal(b.ammo,'iron')
 assert.ok(Math.abs(b.hp/b.max-.8)<1e-6)
 for(const soldier of staff)assert.equal(s.index.get(soldier).post,id)
 assert.equal(typeof lineBuild(s,p,B[45],plan),'string')
 assert.equal(cancelFoundation(s,p,b),false)
})
test('Cancelling works frees tower clearance and repays only the paid upgrade once',()=>{
 const {s,p,b,crew}=fixture()
 s.nodes=[];s.sites=[]
 const old=b.hp
 const plan=begin(s,p,b,B[51],crew)
 assert.deepEqual(plan.cost,{stone:250})
 assert.equal(wallPlot(b).d,3.9)
 assert.equal(p.stock.stone,750)
 b.hp-=135
 assert.equal(cancelFoundation(s,p,b),true)
 assert.equal(cancelFoundation(s,p,b),false)
 assert.equal(p.stock.stone,937)
 assert.equal(b.hp,old-135)
 assert.ok(isReady(b))
 assert.equal(wallPlot(b).d,2.4)
 assert.ok(!crew.some(u=>u.target===b.id&&u.task==='build'))
})
test('A wall tower reserves the wider plot, starts firing only after completion and seats guards',()=>{
 const {s,p,b,crew}=fixture()
 s.nodes=[];s.sites=[]
 begin(s,p,b,B[51],crew)
 assert.equal(b.atk,0)
 const id=b.id
 for(let j=0;j<800&&b.wallWork;j++)step(s)
 assert.equal(b.def,B[51].id)
 assert.equal(b.id,id)
 assert.ok(b.atk>0)
 assert.equal(wallPlot(b).d,3.9)
 assert.equal(garrison(s,b).length,2)
})
test('No ghost charge or replacement on a blocked, hostile, stale or fabricated plan',()=>{
 const {s,p,b,crew}=fixture()
 const i=B[45],q=kitPlan(s,p,i,b,fee(p,i))
 for(const change of [{refit:-1},{parts:[{...q.parts[0],x:b.x+1}]},{parts:[]},{refit:null}]){
  assert.equal(typeof lineBuild(s,p,i,{...q,...change},crew),'string')
 }
 b.team=1
 assert.equal(typeof lineBuild(s,p,i,q,crew),'string')
 b.team=0;p.stock.stone=49
 assert.equal(typeof lineBuild(s,p,i,{...q,cost:{stone:0}},crew),'string')
 assert.equal(p.stock.stone,49)
 assert.equal(b.wallWork,undefined)
 p.stock.stone=1000
 const field=quote(s,p,i,{x:10,z:40})
 assert.match(field.issue,/stone wall/)
 assert.equal(typeof lineBuild(s,p,i,{...field,issue:''},crew),'string')
 assert.equal(p.stock.stone,1000)
})
test('Extending an open joint bills for both the stone section and the kit',()=>{
 const {s,p,crew}=fixture()
 s.nodes=[];s.sites=[]
 const tower=s.things.find(v=>v.team===0&&v.def===B[51].id)
 const tip=ends(tower).sort((a,b)=>a.z-b.z)[0]
 const plan=quote(s,p,B[45],tip)
 assert.ok(!plan.refit)
 assert.equal(plan.issue,'')
 assert.deepEqual(plan.cost,{stone:75})
 const jobs=lineBuild(s,p,B[45],plan,crew)
 assert.ok(Array.isArray(jobs),String(jobs))
 assert.equal(p.stock.stone,925)
 assert.equal(jobs[0].duration,B[45].seconds+B[44].seconds)
 assert.equal(cancelFoundation(s,p,jobs[0]),true)
 assert.equal(p.stock.stone,981)
})
