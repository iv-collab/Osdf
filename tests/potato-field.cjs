const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:`
  export {building} from './buildings.js'
  export {B} from './world.js'
  export {buildingScale} from './scale.js'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {building,B,buildingScale}=mod.exports
const plantedAt=138.5
function plot(era=1){
 const field=building(B[7],era,'France',undefined,0,'','',0,'potato')
 const {farmer,plants,tick}=field.userData
 const at=(t,winter=false)=>tick(t+plantedAt,.64,winter?.89:0,0,{plantedAt},winter)
 const part=name=>farmer.getObjectByName(name)
 const mature=()=>plants.children.filter(m=>m.visible&&m.scale.x>.85)
 return {field,farmer,plants,at,part,mature}
}

test('Only planted fields replace the grain model, including era V, at the same map scale',()=>{
 const first=plot()
 for(const era of [1,5,8]){
  const ordinary=building(B[7],era)
  assert.ok(!ordinary.userData.farmer)
  const {field,farmer,plants}=plot(era)
  assert.equal(field.children.filter(m=>m.name==='lamp').length,2)
  assert.equal(plants.children.length,24)
  assert.equal(new Set(plants.children.map(m=>m.position.x)).size,6)
  assert.equal(new Set(plants.children.map(m=>m.position.z)).size,4)
  assert.ok(Math.abs(field.scale.x*B[7].radius*buildingScale(B[7])-1)<1e-6)
  assert.notEqual(farmer,first.farmer)
  assert.equal(plants.children[0].geometry,first.plants.children[0].geometry)
  field.traverse(m=>{
   if(m.isMesh)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite),m.name)
  })
 }
})

test('Each harvest bends, lifts a potato, fills the crate and steps to the next plant',()=>{
 const {farmer,at,part,mature}=plot()
 at(0)
 const row=mature()
 assert.equal(row.length,4)
 for(let i=0;i<4;i++){
  const t=i*2.4
  at(t)
  assert.ok(Math.abs(farmer.position.z-row[i].position.z)<.5)
  assert.ok(!part('gathered'+i).visible)
  at(t+.48)
  assert.ok(part('bodice').rotation.x>1)
  assert.ok(part('tuber').visible)
  const h=part('tuber').position.y
  at(t+1)
  assert.ok(!row[i].visible)
  assert.ok(part('tuber').position.y>h+.28)
  at(t+1.32)
  assert.ok(part('bodice').rotation.x<.1)
  assert.ok(!part('tuber').visible)
  assert.ok(part('gathered'+i).visible)
 }
 assert.equal(mature().length,0)
 const end=farmer.position.clone()
 at(10.3)
 assert.ok(farmer.position.distanceTo(end)>1)
 assert.ok(part('gathered3').visible)
 at(12)
 assert.equal(mature().length,4)
 assert.ok(!part('gathered3').visible)
 assert.notEqual(mature()[0],row[0])
})

test('Six ridges regrow deterministically from the planting clock without cross-field effects',()=>{
 const {at,mature,farmer}=plot(),other=plot()
 at(0)
 const home=farmer.position.clone(),rows=new Set()
 for(let i=0;i<6;i++){
  at(12*i)
  assert.equal(mature().length,4)
  for(const bush of mature()){
   assert.ok(Math.abs(bush.position.x-farmer.position.x)<.6)
   rows.add(bush.position.x)
  }
  at(12*i+8.8)
  assert.ok(other.farmer.position.equals(home))
 }
 assert.equal(rows.size,6)
 at(72)
 assert.ok(farmer.position.equals(home))
 assert.equal(mature().length,4)
 at(54.1)
 other.at(54.1)
 assert.ok(farmer.position.equals(other.farmer.position))
})

test('Winter and work in progress suppress both picker and shoots until the field is ready',()=>{
 const {field,at,farmer,plants}=plot()
 at(7,true)
 assert.ok(!farmer.visible&&!plants.visible)
 at(8)
 assert.ok(farmer.visible&&plants.visible)
 field.userData.scaffold(.5)
 at(10)
 assert.ok(!farmer.visible&&!plants.visible)
 field.userData.scaffold(1)
 at(11)
 assert.ok(farmer.visible&&plants.visible)
 field.userData.dispose()
})
