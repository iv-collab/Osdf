const {test}=require('node:test')
const assert=require('node:assert/strict')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:require('node:path').resolve(__dirname,'..'),contents:`
  export {B,worker} from './world.js'
  export {lotSize} from './lot-sizes.js'
  export {buildingScale} from './scale.js'
  export {building} from './buildings.js'
  export {engineModel,engineMount} from './engine-model.js'
  export {batteryTick} from './siege-works.js'
  export {Box3,Raycaster,Vector3} from 'three'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {B,worker,lotSize,buildingScale,building,engineModel,engineMount,batteryTick,Box3,Raycaster,Vector3}=mod.exports
const towers=[B[42],B[46],B[49]],reach=1.035
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' differs from '+b)

test('The western lookout flag is anchored in timber below its copper roof',()=>{
 const tower=building(B[42],3,'France')
 tower.scale.setScalar(1)
 tower.updateMatrixWorld(true)
 const {x,z}=tower.getObjectByName('flag').position
 const ray=new Raycaster(new Vector3(x,6.14,z),new Vector3(0,-1,0))
 const bearing=ray.intersectObject(tower.getObjectByName('masonry'))[0]
 assert.ok(bearing&&bearing.point.y>=6.12,'Flag must reach the topmost timber ring')
 tower.userData.dispose()
})

test('Freestanding towers put a clear gun gallery under the bearing at both map scales',()=>{
 for(const i of towers)for(const nation of ['France','Egypt','Vikings','Rus']){
  const build=armed=>building(i,3,nation,undefined,0,'','',0,'',armed)
  const plain=build(false),lot=lotSize(i)
  const socket=engineMount({def:i.id,emplacement:'ballista'})
  assert.ok(plain.getObjectByName('flag').position.x>0)
  assert.equal(plain.userData.gunDeck,undefined)
  for(const size of [i.radius*buildingScale(i)*lot.scale,i.radius]){
   const tower=build(true)
   tower.scale.multiplyScalar(size)
   tower.scale.y=tower.userData.gunDeck
   tower.updateMatrixWorld(true)
   const mesh=tower.getObjectByName('masonry')
   const flag=tower.getObjectByName('flag').getWorldPosition(new Vector3())
   assert.ok(flag.x>0&&Math.hypot(flag.x,flag.z)>reach)
   const box=new Box3().setFromObject(mesh,true)
   assert.ok(Math.max(-box.min.x,box.max.x)<=lot.w/2&&Math.max(-box.min.z,box.max.z)<=lot.d/2)
   assert.notEqual(mesh.geometry,plain.getObjectByName('masonry').geometry)
   const ray=new Raycaster(new Vector3(0,20,0),new Vector3(0,-1,0))
   near(ray.intersectObject(mesh)[0].point.y,socket.y)
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12
    ray.ray.origin.set(reach*Math.cos(a),20,reach*Math.sin(a))
    // Narrow gaps between planks reveal the subfloor immediately beneath.
    const hit=ray.intersectObject(mesh)[0]
    assert.ok(hit&&hit.point.y<=socket.y+1e-6&&hit.point.y>=socket.y-.11,i.n+' '+nation)
   }
   tower.userData.dispose()
  }
  const restored=build(false)
  assert.equal(restored.getObjectByName('masonry').geometry,plain.getObjectByName('masonry').geometry)
  restored.userData.dispose()
  plain.userData.dispose()
 }
})

test('Mounted weapons fire from the actual rooftop and stay inside their bearing clearance while moving',()=>{
 const v={id:2,kind:'u',hp:100,team:1,x:9,z:8,def:worker.id}
 const s={time:2,players:[{},{}],things:[v]}
 const point=new Vector3()
 for(const i of towers)for(const emplacement of ['ballista','firepot','oil']){
  const b={id:1,def:i.id,x:6,z:7,angle:.61,r:i.radius,kind:'b',hp:100,team:0,emplacement}
  const model=engineModel(b,'#2359ac'),mount=engineMount(b)
  try{
   const shots=[]
   batteryTick(s,b,()=>true,(_s,_b,_v,_d,shot)=>shots.push(shot))
   assert.equal(shots.length,1)
   assert.deepEqual(model.position.toArray(),[0,mount.y,0])
   const shot=shots[0]
   near(shot.x,b.x)
   near(shot.z,b.z)
   near(shot.y,model.position.y+mount.h)
   for(const t of [0,.1,.48,1.2,2.4]){
    model.userData.tick(s.time+t,.2,0,0,b)
    model.updateMatrixWorld(true)
    let radius=0
    for(const part of model.children)if(part.visible){
     const pos=part.geometry.attributes.position
     for(let j=0;j<pos.count;j++){
      point.fromBufferAttribute(pos,j).applyMatrix4(part.matrixWorld)
      radius=Math.max(radius,Math.hypot(point.x,point.z))
     }
    }
    assert.ok(radius>0&&radius<reach,emplacement+' swept '+radius+' m')
   }
  }finally{model.userData.dispose()}
 }
})

test('Castle and keep batteries still use their external gantries',()=>{
 for(const b of [{def:B[47].id},{def:B[48].id},{def:B[0].id,keep:true}]){
  const socket=engineMount(b)
  assert.ok(socket.x>4)
  near(socket.y,3.25)
 }
})
