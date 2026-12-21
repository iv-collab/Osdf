const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:require('node:path').resolve(__dirname,'..'),contents:`
  export {engineModel,engineMount} from './engine-model.js'
  export {B} from './world.js'
  export {Vector3} from 'three'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
Function('module','require',outputFiles[0].text)(mod,require)
const {B,engineModel,engineMount,Vector3}=mod.exports
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' differs from '+b)
function radius(model){
 model.updateMatrixWorld(true)
 const point=new Vector3()
 let radius=0
 for(const mesh of model.children){
  const pos=mesh.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld)
   radius=Math.max(radius,Math.hypot(point.x,point.z))
  }
 }
 return radius
}

test('Wall tower springald tracks its target and recoils within the patrol ring',()=>{
 const tower={def:B[51].id,angle:.61,batteryYaw:1.88,batteryAt:8}
 const model=engineModel(tower,'#2359ac')
 try{
  const {rail,pivot,cord,payload}=Object.fromEntries(model.children.map(mesh=>[mesh.name,mesh]))
  const mount=engineMount(tower)
  near(model.position.y+rail.position.y+.034,mount.y+mount.h)
  near(pivot.rotation.y,tower.batteryYaw-tower.angle)
  assert.ok(payload.visible&&radius(model)<.90)
  tower.batteryYaw=-.48
  model.userData.tick(8.1,.2,0,0,tower)
  near(rail.rotation.y,tower.batteryYaw-tower.angle)
  assert.ok(!payload.visible&&cord.scale.z<.1&&radius(model)<.90)
  assert.ok(rail.position.x*Math.sin(rail.rotation.y)+rail.position.z*Math.cos(rail.rotation.y)<-.1)
  model.userData.tick(9.8,.2,0,0,tower)
  assert.ok(payload.visible&&cord.scale.z===1)
  near(rail.position.z,0)
 }finally{model.userData.dispose()}
})

test('Installed weapons replace the compact tower bow and removing them restores it',()=>{
 const tower={def:B[51].id,angle:0,bastion:true}
 const models=[null,'ballista','oil','firepot',null].map(emplacement=>engineModel({...tower,emplacement},'#2359ac'))
 try{
  const [springald,ballista,oil,firepot,restored]=models
  assert.ok(radius(springald)<radius(ballista)*.9)
  assert.ok(oil.getObjectByName('kettle')&&firepot.getObjectByName('arm'))
  assert.equal(springald.getObjectByName('rail').geometry,restored.getObjectByName('rail').geometry)
  assert.ok(!firepot.getObjectByName('rail')&&!oil.getObjectByName('rail'))
 }finally{for(const model of models)model.userData.dispose()}
})
