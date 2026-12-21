// Run with node --test tests/marching.cjs after npm ci.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents: `
  export {character} from './units.js'
  export {items} from './world.js'
  export {Vector3} from 'three'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {character,items,Vector3}=mod.exports
const soldier=(id,seed=0)=>character(items[id],items[id].req,'France','#aa242d',0,null,false,seed)
const pos=(m,name)=>m.getObjectByName(name).getWorldPosition(new Vector3())
const period=2*Math.PI/11.85
const stride=(m,c,speed,walk=1)=>m.userData.tick(2,'walk',c,c*period,{}, {speed,walk})
const near=(x,y)=>assert.ok(Math.abs(x-y)<.0001,x+' should be near '+y)

test('Support foot is planted over a range of speeds while the other clears the ground',()=>{
 for(const id of [49,52,74]){
  const m=soldier(id)
  for(const speed of [1.32,2.85,3.8])for(const s of [-1,1]){
   const start=s<0?.5:0
   let planted
   for(const p of [.1,.15,.2,.26]){
    const c=p+start
    stride(m,c,speed)
    const foot=pos(m,'foot'+s)
    // Undo the view's distance-to-locomotion conversion.
    const z=foot.z+2.85*c*period
    near(foot.y,.115)
    near(z,planted??z)
    planted=z
    assert.ok(pos(m,'foot'+(-s)).y>.18)
    assert.ok(pos(m,'waist').x*s>0)
   }
  }
 }
})

test('Infantry counter-swing their arms and move from a march to a bent-knee run',()=>{
 const m=soldier(49)
 for(const speed of [1.32,3.8]){
  stride(m,0,speed)
  const foot=pos(m,'foot1'),guard=pos(m,'hand1'),weapon=pos(m,'hand-1')
  stride(m,.5,speed)
  assert.ok(foot.z-pos(m,'foot1').z>.43)
  assert.ok(pos(m,'hand1').z-guard.z>.09)
  assert.ok(weapon.z-pos(m,'hand-1').z>.17)
 }
 stride(m,.69,1.32)
 const walkKnee=pos(m,'shin1'),walkLean=m.getObjectByName('body').rotation.x
 stride(m,.69,3.8)
 assert.ok(pos(m,'shin1').y-walkKnee.y>.13)
 assert.ok(m.getObjectByName('body').rotation.x-walkLean>.1)
})

test('A stalled order settles both feet, and gait variation preserves the same distance scale',()=>{
 const m=soldier(52),other=soldier(52,1.9)
 stride(m,.2,3.8)
 stride(other,.2,3.8)
 assert.ok(pos(m,'foot1').distanceTo(pos(other,'foot1'))>.1)
 for(const speed of [0,2.85])for(const c of [0,.24,.64,.78]){
  stride(m,c,speed,speed?0:1)
  for(const s of [-1,1]){
   const foot=pos(m,'foot'+s)
   near(foot.y,.115)
   near(foot.z,-s*.052)
  }
 }
 const bones=['waist','head','hand1','hand-1','shin1','shin-1']
 const rest=bones.map(name=>pos(m,name))
 m.userData.tick(2,'idle',0,0)
 bones.forEach((name,j)=>near(pos(m,name).distanceTo(rest[j]),0))
 // The initial phase differs by soldier. Check local velocity during
 // flat support without assuming a specific cadence or starting foot.
 let contacts=0
 for(let j=0;j<90;j++){
  const p=j/90
  stride(other,p,3.8)
  const at=pos(other,'foot1')
  stride(other,p+.01,3.8)
  const next=pos(other,'foot1')
  if(Math.abs(at.y-.115)>1e-7||Math.abs(next.y-.115)>1e-7)continue
  near(at.z-next.z,.01*2.85*period)
  contacts++
 }
 assert.ok(contacts>10)
})

test('Archer holds the draw, releases at the wrap, follows through and nocks the next arrow',()=>{
 const m=soldier(74),tick=phase=>m.userData.tick(2,'attack',phase)
 tick(.97)
 const drawing=pos(m,'hand-1'),holding=pos(m,'hand1')
 assert.ok(drawing.distanceTo(pos(m,'nock'))<.01)
 assert.ok(drawing.distanceTo(holding)>.6)
 near(m.getObjectByName('shaft').scale.x,1)
 tick(0)
 assert.ok(drawing.distanceTo(pos(m,'hand-1'))<.01)
 assert.ok(m.getObjectByName('shaft').scale.x<.001)
 tick(.065)
 assert.ok(pos(m,'hand-1').distanceTo(pos(m,'nock'))>.4)
 assert.ok(pos(m,'hand-1').z<drawing.z-.06)
 assert.ok(pos(m,'hand1').distanceTo(holding)<.075)
 tick(.45)
 near(m.getObjectByName('shaft').scale.x,1)
 assert.ok(pos(m,'hand-1').distanceTo(pos(m,'nock'))<.02)
})
