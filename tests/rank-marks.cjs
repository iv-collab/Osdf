// Run with node --test tests/rank-marks.cjs from the game directory.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:[
  'world','vikings','battle-ranks'
 ].map(name=>'export * from "./'+name+'.js"').join('\n')},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {rankBadge,rankHint,canRank,rankSteps,rank,ranks,roster,warrior,by,worker,VIKING_ROLES}=mod.exports
const soldier=(i,attrs)=>({def:i.id,kind:'u',hp:30,kills:0,...attrs})

test('All five promotions use combat kills, independently of equipment XP',()=>{
 assert.deepEqual(rankSteps,[0,5,15,35,70,120])
 const troop=soldier(warrior(1,1),{packXP:880})
 for(let tier=0;tier<rankSteps.length;tier++){
  troop.kills=rankSteps[tier]
  assert.equal(rank(troop),tier)
  const hint=rankHint(troop)
  assert.ok(hint.startsWith(ranks[tier].n+' · '+tier+'/5 chevrons · '))
  if(tier===5)assert.ok(hint.endsWith('Maximum rank'))
  else{
   const next=rankSteps[tier+1]
   assert.ok(hint.endsWith((next-troop.kills)+' kills to '+ranks[tier+1].n))
   troop.kills=next-1
   assert.equal(rank(troop),tier)
   assert.ok(rankHint(troop).endsWith('1 kill to '+ranks[tier+1].n))
  }
 }
 troop.kills=200
 assert.equal(rankHint(troop),'Hero · 5/5 chevrons · Maximum rank')
})

test('Named heroes start with one gold star. Selected badges keep empty sockets and readable titles.',()=>{
 for(const def of [warrior(3,3),...roster]){
  const hero=roster.includes(def)
  for(const [tier,kills] of rankSteps.entries()){
   const u=soldier(def,{kills,hero}),svg=rankBadge(u),hint=rankHint(u)
   assert.ok(svg.includes('role="img" aria-label="'+hint+'"'))
   assert.ok(svg.includes('<title>'+hint+'</title>'))
   assert.equal((svg.match(/<g /g)||[]).length,hero?6:5)
   assert.equal((svg.match(/fill="(?:#ffd04c|#c2ebff)"/g)||[]).length,hero?tier+1:tier)
   if(hero)assert.ok(hint.includes((tier+1)+'/6 stars'))
  }
 }
})

test('Combat roles include horsemen, ramparts and Norse infantry. Hidden units and crowns have no badge.',()=>{
 for(const i of [warrior(2,4),by('unique','War elephant'),by('newunits','Mounted sergeant')]){
  assert.ok(canRank(soldier(i,{riding:true})))
 }
 for(const [viking,role] of Object.entries(VIKING_ROLES)){
  const combat=!['volur','villager','ship','drakkar','knarr','demo'].includes(viking)
  assert.equal(canRank(soldier(role.unit,{viking,atk:role.atk})),combat,viking)
 }
 const u=soldier(warrior(1,2),{post:8})
 assert.ok(canRank(u))
 for(const v of [null,{},...[worker,by('machines','Ram'),by('ships','Longship'),by('newunits','Sovereign')].map(i=>soldier(i)),
   ...[{hp:0},{hidden:true},{dead:true},{embarked:9},{royal:true},{kind:'b'},{kind:'corpse'}].map(extra=>({...u,...extra}))]){
  assert.equal(canRank(v),false)
  assert.equal(rankHint(v),'')
  assert.equal(rankBadge(v),'')
 }
})
