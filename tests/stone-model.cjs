// Probe the meshes seen by WebGL and the software renderer in world metres.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const root=require('node:path').resolve(__dirname,'..')
const source=buildSync({
 stdin:{resolveDir:root,contents:`
  export {B} from './world.js'
  export {deckHeight,ladder,width} from './walls.js'
  export {fortModel,damageMerlon} from './fortmodel.js'
  export {Raycaster,Vector3} from 'three'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
}).outputFiles[0].text
const mod={exports:{}}
Function('module','require',source)(mod,require)
const {B,deckHeight,ladder,width,fortModel,damageMerlon,Raycaster,Vector3}=mod.exports
const make=(k,span,bastion=false,armed=false)=>fortModel(B[k],span===4?1:4,span===4?'Egypt':'France','#2359ac',span,bastion,armed)
const probe=(model,x,y,z,vertical=false)=>new Raycaster(new Vector3(x,y,z),vertical?new Vector3(0,-1,0):new Vector3(0,0,-1)).intersectObject(model)[0]

test('Stone walk, gate, tower and bastion have a continuous clear path at the posted troop height',()=>{
 for(const span of [4,5.6,6.6])for(const [k,bastion] of [[44,false],[45,false],[51,false],[51,true]]){
  const piece={def:B[k].id,angle:0,x:0,z:0,span,bastion},h=deckHeight(B[k])
  const model=make(k,span,bastion,true)
  try{
   assert.equal(model.children.length,k===45?2:1)
   for(let j=0;j<=10;j++)for(const z of [-.61,0,.61]){
    const x=(span-.06)*(j/10-.5)
    const hit=probe(model,x,h+1.6,z,true)
    assert.ok(hit&&Math.abs(hit.point.y-h)<.005,[B[k].n,span,x,z,hit?.point.y].join(' '))
   }
   if(k!==51){
    const access=ladder(piece)
    assert.equal(width(piece),1.2)
    const rung=probe(model,access.x,h-.09,access.z)
    assert.ok(rung&&rung.distance<.48,[k,span,rung?.distance].join(" "))
    const positions=model.children[0].geometry.attributes.position
    for(const side of [-1,1]){
     let edge=0
     for(let i=0;i<positions.count;i++)if(positions.getY(i)===h)edge=Math.max(edge,side*positions.getZ(i))
     assert.ok(Math.abs(edge-width(piece))<.001)
    }
   }
  }finally{model.userData.dispose()}
 }
})

test('Short and ordinary gates keep the ladder out of the passage and raise the recessed grille',()=>{
 for(const span of [4,5.6]){
  const gate=make(45,span)
  try{
   for(const open of [0,1]){
    gate.userData.tick(2,.6,0,0,open)
    gate.updateMatrixWorld(true)
    for(const x of [-1.17,0,1.17]){
     const hit=probe(gate,x,1.104,3)
     if(open)assert.equal(hit,undefined)
     else{
      assert.equal(hit?.object.name,'portcullis')
      assert.ok(hit.point.z> -1)
     }
    }
   }
  }finally{gate.userData.dispose()}
 }
})

test('Chipped battlements stay above the walk and leave neighbouring copies of the mesh intact',()=>{
 for(const k of [44,45,51]){
  const a=make(k,5.6),b=make(k,5.6)
  try{
   const mesh=a.children[0],copy=b.children[0]
   assert.equal(mesh.geometry,copy.geometry)
   const {position,sail}=mesh.geometry.attributes
   const damaged=[.33,.66,.99].map(value=>{
    let count=0
    const p=new Vector3()
    for(let i=0;i<position.count;i++){
     p.fromBufferAttribute(position,i)
     damageMerlon(p,sail.getX(i),value)
     if(p.y!==position.getY(i)){
      assert.ok(p.y>=deckHeight(B[k])+.269&&p.y<position.getY(i))
      count++
     }
    }
    return count
   })
   assert.ok(damaged[0]>0&&damaged[1]>damaged[0]&&damaged[2]>damaged[1])
   const bind=mat=>{
    const shader={uniforms:{},vertexShader:'',fragmentShader:''}
    mat.onBeforeCompile(shader)
    return shader.uniforms.uHurt
   }
   const visible=bind(mesh.material),shadow=bind(mesh.customDepthMaterial),other=bind(copy.material)
   a.userData.tick(0,0,0,0,0,.9)
   assert.equal(visible.value,.9)
   assert.equal(shadow.value,.9)
   assert.equal(other.value,0)
   a.userData.tick(0)
   assert.equal(visible.value,0)
  }finally{a.userData.dispose();b.userData.dispose()}
 }
})

test('Tower flags fly on the right rim above the weapon and out of the walking lane',()=>{
 for(const span of [4,5.6])for(const bastion of [false,true]){
  const model=make(51,span,bastion,true)
  try{
   const {position,sail}=model.children[0].geometry.attributes
   const deck=deckHeight(B[51])
   let cloth=0,parapet=0
   for(let j=0;j<sail.count;j++){
    const x=position.getX(j),y=position.getY(j),z=position.getZ(j)
    if(sail.getX(j)>0){
     cloth++
     assert.ok(x>1.3&&y>deck+1.5&&z<-.85,'from the ladder the standard belongs to the right of the roof')
    }
    if(sail.getX(j)<-3&&y>deck+.75&&Math.abs(z)>.75)parapet++
   }
   assert.ok(cloth>100&&parapet>30,'both pennant and raised battlements are present')
  }finally{model.userData.dispose()}
 }
})
