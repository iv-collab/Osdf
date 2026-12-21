const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:require('node:path').resolve(__dirname,'..'),contents:`
  export {B} from './world.js'
  export * from './stone-preview.js'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
Function('module','require',outputFiles[0].text)(mod,require)
const {B,previewBay,previewKey,stoneGhost}=mod.exports
const player={era:4,nation:'France',color:'#2457ad'}
function plan(k,span,before){
 const s={players:[player],index:new Map([[94,before]])}
 const line={parts:[{def:B[k].id,x:11,z:13,angle:.5,span}],refit:before&&94}
 return previewBay(s,line)
}

test('Stone upgrade ghosts retain a circular tower, normal gate passage and the correct loaded weapon',()=>{
 const tower=plan(51,4)
 const prior={era:2,emplacement:'firepot',batteryYaw:1.75,ammo:'frost'}
 const refit=plan(51,4,prior),gate=plan(45,7.9,prior)
 assert.notEqual(previewKey(tower),previewKey(refit))
 assert.notEqual(previewKey(tower),previewKey(plan(51,7.9)))
 assert.equal(refit.era,2)
 assert.equal(refit.ammo,'frost')
 for(const sample of [tower,refit,gate]){
  const ghost=stoneGhost(sample,player)
  try{
   ghost.userData.layout([sample],sample,()=>1,3,.4,0,0)
   const part=ghost.children[0]
   assert.equal(part.scale.x,1)
   const [wall,weapon]=part.children
   assert.equal(weapon.position.z,sample===gate?-.55:0)
   if(sample===gate)assert.ok(wall.getObjectByName('portcullis').position.y>2.6)
   if(sample===tower)assert.ok(weapon.getObjectByName('rail'))
   else{
    assert.ok(weapon.getObjectByName('arm'))
    assert.equal(weapon.getObjectByName('pivot').rotation.y,1.25)
   }
  }finally{ghost.userData.dispose()}
 }
})

test('Successive curtain spans keep a shared mesh. Closing a tower ghost frees both assemblies once.',()=>{
 const a=plan(44,4),b=plan(44,6)
 assert.equal(previewKey(a),previewKey(b))
 const line=stoneGhost(a,player)
 try{
  line.userData.layout([a,a],a,()=>0,0,0,0,0)
  assert.equal(line.children[1].getObjectByName('rampart').geometry,line.children[0].getObjectByName('rampart').geometry)
  line.userData.layout([b],b,()=>0,0,0,0,0)
  assert.equal(line.children[1].visible,false)
  assert.equal(line.children[0].scale.x,6/5.6)
 }finally{line.userData.dispose()}
 const tower=stoneGhost(plan(51,5.6),player)
 let count=0
 for(const child of tower.children[0].children){
  child.children[0].material.addEventListener('dispose',()=>count++)
 }
 tower.userData.dispose();tower.userData.dispose()
 assert.equal(count,2)
})
