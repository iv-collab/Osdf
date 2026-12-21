// Run with node --test tests/shield-kit.cjs after npm ci.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:[
  'shield-kit','shield-wall','world','sim','vikings','group-training','treasure','supply'
 ].map(name=>'export * from "./'+name+'.js"').join('\n')},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {items,start,step,saveData,attach,armySelection,fitSelection,wares,supplyEquip,
 VIKING_ROLES,shieldKit,planWall,wallNames}=mod.exports
const unit=(def,props={})=>({kind:'u',def,hp:100,atk:parseFloat(items[def].m.Attack)||0,
 era:items[def].e||1,gear:0,team:0,...props})
const kit=(shield,heavy,weapon)=>({shield,heavy,weapon})
const pike=kit(true,true,'spear'),sword=kit(true,true,'blade'),support=kit(false,false,'other')
const fresh=(nation='France')=>start({mapScale:1,seed:574,defences:'citadel',realm:'city',front:0,nation,
 rival:'Egypt',foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0})

test('Eligibility follows live field state, including mounting and dismounting',()=>{
 assert.equal(shieldKit(),null)
 for(const override of [{kind:'corpse'},{kind:'b'},{hp:0},{hp:-2},{dead:true},{atk:0},
  {post:17},{wallAt:17},{lift:.1},{up:{}},{fall:{}},{hidden:true},{embarked:9},
  {riding:true},{def:99999}]){
  assert.equal(shieldKit(unit(49,override)),null,JSON.stringify(override))
 }
 for(const def of [29,30,31,32,33,34,35,36,80,82,83,87,98,102,123,124,134,144,157]){
  assert.equal(shieldKit(unit(def,{riding:false,atk:10,worn:{offhand:{key:'scutum'}}})),null,items[def].n)
 }
 assert.equal(shieldKit(unit(56)),null)
 assert.deepEqual(shieldKit(unit(56,{riding:false,horseHp:100})),pike)
 assert.deepEqual(shieldKit(unit(44,{riding:false})),support)
 assert.deepEqual(shieldKit(unit(49,{kills:100,team:1})),pike)
})

test('Base equipment follows the actual foot soldier, royal, hero and city rigs',()=>{
 for(const [def,expected,props] of [
  [43,support],[49,pike],[51,pike],[52,kit(false,false,'spear')],[55,sword],
  [62,support],[63,kit(false,false,'blade')],[127,sword],[165,sword,{royal:true,royalStyle:'obsidian'}],
  [595,pike],[596,kit(false,false,'blade')],[597,support],[598,sword],
  [599,support],[600,support,{riding:false}],[608,kit(false,false,'spear')],
  [609,support],[610,pike,{riding:false}],[611,pike,{riding:false}],[613,pike],
  [49,support,{era:7}],[575,support],[38,kit(true,false,'blade')],[38,sword,{gear:2}]
 ])assert.deepEqual(shieldKit(Object.freeze(unit(def,props))),expected,items[def].n)
})

test('Viking roles override borrowed unit definitions',()=>{
 for(const [key,expected] of Object.entries({
  shield:sword,hird:sword,carl:sword,bondi:pike,maiden:pike,axe:kit(true,false,'blade'),
  berserk:kit(false,false,'blade'),skane:support,bow:support,knight:kit(true,false,'spear'),
  volur:null,villager:null,ship:null,drakkar:null,demo:null,knarr:null
 })){
  const spec=VIKING_ROLES[key]
  assert.deepEqual(shieldKit(unit(spec.def,{viking:key,atk:spec.atk,riding:false})),expected,key)
 }
})

test('Bag items do not count until equipped. Every shield and weapon uses its own family',()=>{
 const u=unit(43,{bag:[{key:'pike'},{key:'bastion'}],worn:{}})
 assert.deepEqual(shieldKit(u),support)
 for(const [key,d] of Object.entries(wares)){
  if(d.slot==='offhand'){
   u.worn={offhand:{key}}
   const big=['scutum','pavise','thornkite','bastion','wardcross','owlshield','aegis'].includes(key)
   assert.deepEqual(shieldKit(u),kit(true,big,'other'),key)
  }
  if(d.slot==='weapon'){
   const other=['bow','warbow','nightbloom','arbalest','staff','thorn','hammer','bellhammer','mace',
    'greatmaul','tools','flail','warpick']
   const spears=['pike','pilum','hasta','frostspine','halberd']
   u.worn={weapon:{key},offhand:{key:'buckler'}}
   assert.deepEqual(shieldKit(u),kit(true,false,spears.includes(key)?'spear':other.includes(key)?'other':'blade'),key)
  }
 }
 u.worn={offhand:{key:'helm'},weapon:{key:'invalid'}}
 assert.deepEqual(shieldKit(u),support)
})

test('Workshop issues count until superseded by a personal shield or weapon',()=>{
 const p={id:0,supply:{stock:{largeShields:1,smallShields:1,spears:1,sidearms:1},off:{},equipped:0}}
 const a=unit(62),b=unit(62)
 supplyEquip({},p,a)
 supplyEquip({},p,b)
 assert.deepEqual(shieldKit(a),sword)
 assert.deepEqual(shieldKit(b),kit(true,false,'spear'))
 a.worn={weapon:{key:'warbow'},offhand:{key:'buckler'}}
 assert.deepEqual(shieldKit(a),kit(true,false,'other'))
 b.worn={weapon:{key:'gladius'},offhand:{key:'pavise'}}
 assert.deepEqual(shieldKit(b),sword)
})

test('Auto-fit brings the French and Viking starter armies to seven shields and persists on reload',()=>{
 for(const nation of ['France','Vikings']){
  const s=fresh(nation),p=s.players[0]
  const army=armySelection(s,p,false)
  const count=group=>group.filter(u=>shieldKit(u)?.shield).length
  assert.equal(army.length,9)
  assert.equal(count(army),nation==='France'?5:4)
  assert.equal(count(armySelection(s,p)),count(army))
  assert.equal(wallNames[planWall(army,{tier:0}).tier],'Line')
  const before=saveData(s)
  army.forEach(shieldKit)
  assert.equal(saveData(s),before)
  assert.equal(fitSelection(s,p,army,true).improved,9)
  step(s)
  assert.equal(count(army),7)
  assert.equal(army.filter(u=>shieldKit(u)?.heavy).length,nation==='France'?5:4)
  const plan=planWall(armySelection(s,p),{tier:0})
  assert.equal(wallNames[plan.tier],'Canopy')
  assert.equal(plan.shields,7)
  assert.equal(plan.support,2)
  assert.equal(plan.spears,nation==='France'?4:2)
  assert.equal(plan.blades,nation==='France'?1:3)
  assert.deepEqual(plan.slots.map(v=>v.pose),['front','front','front','front','roof','roof','roof','support','support'])
  assert.ok(plan.slots.every(v=>army.includes(v.unit)))
  const restored=attach(JSON.parse(saveData(s)))
  assert.deepEqual(army.map(u=>shieldKit(restored.index.get(u.id))),army.map(shieldKit))
  assert.equal(planWall(armySelection(restored,restored.players[0]),{tier:0}).tier,plan.tier)
 }
})
