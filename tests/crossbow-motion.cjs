const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:'export {character} from "./units.js";export {items} from "./world.js";export {attackPhase} from "./attack-motion.js"'},
 platform:'node',bundle:true,format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {character,items,attackPhase}=mod.exports
const types=[45,130,140,159,609]
function rig(id,mounted=false){
 const i=items[id]
 const model=character(mounted?{...i,rideOverride:true}:i,i.e||3,'France','#5172c3',1,null,false,0)
 const bone=k=>model.getObjectByName(k)
 function pose(f,state='attack'){
  model.userData.tick(0,state,f)
  model.updateMatrixWorld(true)
 }
 const at=(k,x=0,y=0,z=0)=>bone(k).localToWorld(model.position.clone().set(x,y,z))
 const capture=()=>model.children[0].skeleton.bones.flatMap(b=>b.matrixWorld.toArray())
 return {bone,pose,at,capture}
}
const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b)

test('Crossbowmen shoulder a level stock by release, recoil and return to waist height at the next attack',()=>{
 const clock={attackAt:2,releaseAt:2.56,delay:1.88,range:20}
 for(const id of types){
  const {pose,at,bone}=rig(id)
  pose(0,'idle')
  const carry=at('stock')
  assert.ok(carry.y>.9&&carry.y<1.17)
  assert.ok(at('stock',0,0,.54).x-carry.x>.32)
  pose(attackPhase(clock,2.559,false,false))
  const ready=at('stock')
  assert.ok(ready.y>carry.y+.25)
  assert.ok(at('stock',0,0,1).z-ready.z>.99)
  assert.ok(at('hand-1').distanceTo(at('stock',-.043,-.044,-.277))<.005)
  close(bone('shaft').scale.x,1)
  pose(attackPhase(clock,2.56,false,false))
  assert.ok(ready.distanceTo(at('stock'))<.001)
  assert.ok(bone('shaft').scale.x<.001)
  pose(.03)
  assert.ok(at('stock').z<ready.z-.025)
  assert.ok(bone('nock').position.z>.09)
  pose(attackPhase(clock,3.88,false,false))
  assert.ok(at('stock').distanceTo(carry)<.05)
  close(bone('shaft').scale.x,1)
 }
})
test('During spanning both feet stay planted, the stirrup approaches the forward boot and the hand draws the string',()=>{
 for(const id of types){
  const {pose,at,bone}=rig(id)
  pose(1)
  const head=at('head'),front=at('foot1'),back=at('foot-1')
  let previous=-Infinity
  for(const f of [.156,.17,.19,.207,.22]){
   pose(f)
   assert.ok(front.distanceTo(at('foot1'))<.002)
   assert.ok(back.distanceTo(at('foot-1'))<.002)
   const stirrup=at('stock',0,.032,.536)
   assert.ok(stirrup.y>.045&&stirrup.y<.122)
   assert.ok(front.distanceTo(stirrup)<.24)
   assert.ok(at('head').y<head.y-.30)
   const z=bone('nock').position.z
   assert.ok(at('hand-1').distanceTo(at('stock',-.062,.105,z))<.016)
   assert.ok(at('hand-1').y>previous)
   previous=at('hand-1').y
  }
  pose(.24)
  close(bone('nock').position.z,-.29)
  assert.ok(bone('shaft').scale.x<.001)
 }
})
test('Folding prods preserve both cord lengths and the bolt moves from the belt into the rail',()=>{
 for(const id of types){
  const {pose,at,bone}=rig(id)
  const L=[140,609].includes(id)?.541:.476
  for(let n=0;n<=100;n++){
   pose(n/250)
   for(const s of [-1,1]){
    const tip=at('limb'+s,s*.6*L,.0078,-.1596)
    close(tip.distanceTo(at('nock')),Math.hypot(L,.015,.008))
   }
  }
  pose(.29)
  assert.ok(at('hand-1').x<-.29)
  assert.ok(at('shaft').distanceTo(at('nock'))>.23)
  pose(.319)
  close(bone('shaft').scale.x,1)
  assert.ok(at('shaft').distanceTo(at('hand-1'))<.1)
  pose(.36)
  close(at('shaft').distanceTo(at('nock')),0)
  close(bone('shaft').quaternion.w,1)
 }
})
test('Repeated poses are deterministic across reload, movement, wall watch and climb, including other ranged rigs',()=>{
 for(const id of [45,140,609,47,121,185]){
  const {pose,capture}=rig(id)
  for(const next of ['climb','idle','walk','watch','attack']){
   pose(.58,next)
   const expected=capture()
   for(const f of [.167,.309,.332,.005]){
    pose(f)
    pose(.58,next)
    const actual=capture()
    for(let i=0;i<actual.length;i++)close(actual[i],expected[i])
   }
  }
 }
 const mounted=rig(45,true)
 for(const f of [0,.16,.22,.33,.6,1]){
  mounted.pose(f)
  assert.ok(mounted.capture().every(Number.isFinite))
 }
})
