// Run with node --test tests/ranged.cjs after npm ci.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:[
  'world','ranged','vikings'
 ].map(name=>'export * from "./'+name+'.js"').join('\n')},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {items,cost,warrior,VIKING_ROLES,balanceRanged,rangedFamily,rangedSkill,rangedOrder,
 rangedBonuses,rangedCounter,rangedPriority,rangedMatchup}=mod.exports
const families={
 bow:[43,44,46,74,80,129,141,149,152,155,162,181,184,597,618],
 crossbow:[45,130,140,159,609],sling:[185],gun:[47,48,79,119,120,134],
 rifle:[121,573,574,575,576,580,581,582]
}
const all=Object.values(families).flat()
const soldier=(def,props={})=>({def,kind:'u',hp:100,era:items[def].req,
 atk:parseFloat(items[def].m.Attack),range:parseFloat(items[def].m.Range),...props})
const start=113.5

test('Roster includes all weapon families, regional and city troops and Mira only among the heroes',()=>{
 assert.equal(rangedFamily(),null)
 for(const i of items){
  const expected=Object.keys(families).find(f=>families[f].includes(i.id))||null
  assert.equal(rangedFamily(i),expected,i.n)
  if(!expected){
   assert.equal(rangedSkill(i),null,i.n)
   assert.equal(rangedBonuses(i,{},0),null,i.n)
   assert.equal(rangedOrder(i,{kind:'u',hp:100,def:i.id,range:20,atk:3},0),null,i.n)
  }else{
   const u=soldier(i.id,{riding:true,gear:3,kills:100})
   assert.equal(rangedFamily(i,u),expected,i.n)
   assert.equal(rangedSkill(i).era,i.req,i.n)
   assert.ok(rangedOrder(i,u,start),i.n)
  }
 }
 for(const [key,v] of Object.entries(VIKING_ROLES)){
  const u=soldier(v.def,{viking:key,atk:v.atk,range:v.range})
  const family=key==='bow'?'bow':key==='skane'?'crossbow':null
  assert.equal(rangedFamily(v.unit,u),family,key)
  assert.equal(!!rangedOrder(v.unit,u,start),!!family,key)
 }
})

test('Training and codex costs, combat cycles and payloads stay synchronized without changing IDs',()=>{
 const copy=structuredClone(items)
 balanceRanged(copy)
 for(const i of copy){
  const id=i.id
  if(!all.includes(id)||id===597){
   assert.deepEqual(i,items[id],i.n)
   continue
  }
  assert.equal(i.n,items[id].n)
  const q=rangedBonuses(i,soldier(id),0)
  assert.ok(q.wind>0&&q.wind<q.cycle&&q.cycle<=2.4,i.n)
  assert.equal(parseFloat(i.m.Attack.split('/')[1]),q.cycle,i.n)
  assert.ok(parseFloat(i.m.Attack)>0,i.n)
  assert.deepEqual(cost(i.m.Cost),i.fee,i.n)
  assert.equal(i.seconds,Math.round(parseFloat(i.m.Train)*.28),i.n)
  assert.ok(Object.values(i.fee).every(x=>Number.isInteger(x)&&x>0))
  if(i.role==='mercenary')assert.deepEqual(Object.keys(i.fee),['gold'])
  else if(rangedFamily(i)==='crossbow')assert.ok(i.fee.wood&&i.fee.iron)
  else if(['gun','rifle'].includes(rangedFamily(i)))assert.ok(i.fee.gold&&i.fee.iron)
 }
 assert.deepEqual(copy[43].fee,{food:40,wood:30})
 assert.deepEqual(copy[185].fee,{food:35,stone:10})
 // Keep the original aggregate price per tier while changing what is needed.
 const totals=[70,144,101,121,145,174,206,216]
 let damagePerSecond=0
 for(let era=1;era<=8;era++){
  const i=copy[warrior(era,2).id]
  assert.equal(Object.values(i.fee).reduce((a,b)=>a+b),totals[era-1])
  const power=parseFloat(i.m.Attack)/rangedBonuses(i,undefined,0).cycle
  assert.ok(power>damagePerSecond,i.n)
  damagePerSecond=power
 }
 const once=structuredClone(copy)
 balanceRanged(copy)
 assert.deepEqual(copy,once)
})

test('Readiness excludes noncombatants, dead and unavailable units but permits active sentries',()=>{
 const i=items[43]
 for(const props of [{kind:'b'},{def:44},{hp:0},{hp:-1},{dead:true},{gone:true},{hidden:true},
  {atk:0},{range:4},{embarked:33},{onboard:5},{occupation:true},{up:5},{fall:true},
  {post:8,phase:'approach'},{post:8,phase:'rise'},{post:8,phase:'down'},{viking:'maiden'}]){
  assert.equal(rangedOrder(i,soldier(43,props),start),null,JSON.stringify(props))
 }
 const watch=soldier(43,{post:8,wallAt:8,phase:'watch',lift:5})
 assert.ok(rangedOrder(i,watch,start))
 assert.equal(rangedOrder(i,watch,NaN),null)
})

test('Eight distinct drills apply to all families, expire in simulation time and never stack',()=>{
 const expected=[
  {damage:1.15,reach:1.2},{fire:4},{pierce:.7,damage:1.12},{slow:3,reach:1.15},
  {damage:1.2,fire:6},{pace:.7},{reach:1.25,pierce:.55},{damage:1.35,reach:1.15}
 ]
 const names=new Set()
 for(const def of all)for(let era=1;era<=8;era++){
  const i=items[def],u=Object.freeze(soldier(def,{era})),d=rangedSkill(i,u)
  const before=rangedBonuses(i,u,start)
  names.add(d.name)
  assert.equal(d.era,era)
  assert.ok(d.info&&d.icon&&d.cd>d.time&&d.time>0)
  const patch=rangedOrder(i,u,start)
  assert.deepEqual(patch,{aimEra:era,aimUntil:start+d.time,aimReady:start+d.cd})
  const saved=JSON.parse(JSON.stringify({...u,...patch}))
  const {pace=1,...effect}=expected[era-1]
  const bonus={...before,active:true,cycle:before.cycle*pace,wind:before.wind*pace,...effect}
  assert.deepEqual(rangedBonuses(i,saved,start),bonus)
  assert.deepEqual(rangedBonuses(i,saved,saved.aimUntil-.1),bonus)
  assert.equal(rangedOrder(i,saved,start),null)
  assert.deepEqual(rangedBonuses(i,saved,saved.aimUntil),before)
  assert.equal(rangedOrder(i,saved,saved.aimReady-.1),null)
  assert.ok(rangedOrder(i,saved,saved.aimReady))
 }
 assert.equal(names.size,8)
})

test('Modernization removes the old drill but keeps its cooldown. Old saves use the unit era.',()=>{
 const old=soldier(74,{era:undefined})
 const cast={...old,...rangedOrder(items[74],old,start)}
 assert.equal(cast.aimEra,3)
 assert.equal(rangedBonuses(items[74],cast,start).pierce,.7)
 cast.era=4
 assert.equal(rangedBonuses(items[74],cast,start+1).active,false)
 assert.equal(rangedOrder(items[74],cast,start+1),null)
 assert.equal(rangedOrder(items[74],cast,cast.aimReady).aimEra,4)
})

test('AI favours the same units that receive counter damage, excluding buildings, ships and workers',()=>{
 const cases=[
  ['bow',1.65,{'role':'light-inf'}],['sling',1.35,{role:'light-inf'}],
  ['gun',1.35,{role:'heavy-inf'}],['crossbow',1.55,{role:'heavy-cav'}],
  ['rifle',1.25,items[597]]
 ]
 for(const [family,mult,j] of cases){
  const target={kind:'u',armor:0}
  assert.equal(rangedCounter(family)[1],mult)
  assert.equal(rangedMatchup(family,j,target),mult)
  assert.ok(rangedPriority(family,j,target)>0)
  for(const [i,v] of [[j,{kind:'b',armor:10}],[{...j,ship:true},target],
   [{...j,civ:true},target],[{...j,siege:true},target],[items[49],target]]){
   assert.equal(rangedMatchup(family,i,v),1)
   assert.equal(rangedPriority(family,i,v),0)
  }
 }
 assert.equal(rangedMatchup('crossbow',items[49],{kind:'u',armor:5}),1.55)
 assert.equal(rangedMatchup('crossbow',items[49],{kind:'u',armor:4}),1)
})
