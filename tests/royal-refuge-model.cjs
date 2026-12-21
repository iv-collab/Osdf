const {test}=require('node:test')
const assert=require('node:assert/strict')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:require('node:path').resolve(__dirname,'..'),contents:`
  export {royalRefuge,nations} from './world.js'
  export {lotSize} from './lot-sizes.js'
  export {buildingScale} from './scale.js'
  export {building} from './buildings.js'
  export {Box3,Raycaster,Vector3} from 'three'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {royalRefuge,nations,lotSize,buildingScale,building,Box3,Raycaster,Vector3}=mod.exports
const lot=lotSize(royalRefuge)
function model(nation,occupied){
 const g=building(royalRefuge,4,nation,undefined,0,'','',0,'',false,occupied)
 g.scale.multiplyScalar(royalRefuge.radius*buildingScale(royalRefuge)*lot.scale)
 g.updateMatrixWorld(true)
 return g
}
test('A sheltered ruler changes the banners without resizing the towers or shifting the right flag',()=>{
 for(const nation of nations){
  const plain=model(nation,false),shelter=model(nation,true),empty=model(nation,false)
  const stone=g=>g.getObjectByName('masonry').geometry
  assert.equal(stone(plain),stone(empty))
  assert.notEqual(stone(plain),stone(shelter))
  assert.deepEqual(plain.scale,shelter.scale,nation)
  for(const g of [plain,shelter]){
   const flags=g.children.filter(m=>m.name==='flag')
   assert.equal(flags.length,1)
   assert.ok(flags[0].position.x>0)
   const box=new Box3().setFromObject(g.getObjectByName('masonry'),true)
   assert.ok(Math.max(-box.min.x,box.max.x)<=lot.w/2&&Math.max(-box.min.z,box.max.z)<=lot.d/2)
   assert.ok(box.max.y>5.6&&box.max.y<6.2)
   g.userData.dispose()
  }
  empty.userData.dispose()
 }
})

test('Both variants have four round corner towers and a stairway ascending from local +Z',()=>{
 for(const occupied of [false,true]){
  const castle=model('France',occupied)
  const mesh=castle.getObjectByName('masonry')
  const ray=new Raycaster(new Vector3(0,10,0),new Vector3(0,-1,0))
  function height(x,z,start=10){
   ray.ray.origin.set(x,start,z)
   return ray.intersectObject(mesh)[0].point.y
  }
  for(const x of [-1.94,1.94])for(const z of [-1.94,1.94])assert.ok(height(x+.27,z)>4)
  let y=0
  for(const step of [2.74,2.53,2.32,2.11]){
   // Probe below the projecting arch stones over the top step.
   const tread=height(0,step,.85)
   assert.ok(tread-y>.1&&tread-y<.17)
   y=tread
  }
  castle.userData.dispose()
 }
})
