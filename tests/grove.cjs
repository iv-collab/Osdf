// Run with node --test tests/grove.cjs after npm ci.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:`
  export {tree,vegetationMaterial} from './terrain.js'
  export {windPressure,windGLSL} from './grove-wind.js'
  export {coverDetail} from './meadow.js'
  export {treeMotion} from './canopy2d.js'
  export {rand} from './world.js'
  export {ShaderLib} from 'three'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {tree,vegetationMaterial,rand,windPressure,windGLSL,coverDetail,treeMotion,ShaderLib}=mod.exports

test('Gust envelope travels east continuously, including late in the match and in Canvas',()=>{
 const v={x:831.7,z:1141.2,id:893},w={wind:.85,season:'Spring',rain:0,snow:0}
 for(let i=0;i<100;i++){
   const time=7312.8+.13*i,p=windPressure(v.x,v.z,time)
   assert.ok(p>=.16-1e-8&&p<=1.54+1e-8)
   assert.ok(Math.abs(windPressure(v.x+3.6,v.z,time+1)-p)<1e-8)
   assert.equal(treeMotion(v,w,time,1,0).k,w.wind*p)
   const next=treeMotion(v,{...w,wind:.851},time,1,0)
   assert.ok(Math.abs(next.x-treeMotion(v,w,time,1,0).x)<.001)
   assert.equal(next.drop,true)
   assert.equal(treeMotion(v,{...w,winter:true},time,1,0).drop,false)
 }
})

test('All far leaf anchors exist on both denser tree models',()=>{
 function canopy(geo){
   const {position,flora}=geo.attributes,points=new Set()
   for(let j=0;j<position.count;j++){
     const part=Math.floor(flora.getY(j))
     if(part===2||part>=6)points.add([position.getX(j),position.getY(j),position.getZ(j),flora.getX(j),flora.getY(j)].join('/'))
   }
   geo.dispose()
   return points
 }
 for(const species of ['oak','pine','birch','cherry']){
  for(const form of [0,1,2]){
   const [far,mobile,full]=['far',true,false].map(t=>canopy(tree(rand(2384),species,t,form)))
   assert.ok(far.size>40&&far.size<mobile.size&&mobile.size<full.size)
   for(const anchor of far)assert.ok(mobile.has(anchor)&&full.has(anchor),species+' '+anchor)
  }
 }
})

test('Zoom and lens distance progressively thin fine grass, sooner on mobile',()=>{
 const focus={x:12,z:12}
 for(const fast of [true,false]){
   let previous=1
   for(let i=0;i<120;i++){
    const current=coverDetail(12+i,12,focus,12,fast)
    assert.ok(current<=previous&&current>=0)
    previous=current
   }
   assert.equal(previous,0)
   assert.equal(coverDetail(12,12,focus,10,fast),1)
   assert.equal(coverDetail(12,12,focus,88,fast),0)
   assert.equal(coverDetail(100,45,{...focus,pano:{position:{x:100,z:45}}},88,fast),1)
 }
 assert.ok(coverDetail(56,12,focus,10,true)<coverDetail(56,12,focus,10,false))
})

test('Visible and shadow passes use the same bend and shedding code in game and book views',()=>{
 for(const terrain of [true,false]){
   const mat=vegetationMaterial(terrain?{uSplat:{value:null}}:{},null)
   for(const [material,source] of [[mat,ShaderLib.lambert],[mat.userData.depth,ShaderLib.depth]]){
     const shader={...source,uniforms:{}}
     material.onBeforeCompile(shader)
     assert.ok(shader.vertexShader.includes(windGLSL))
     assert.ok(shader.vertexShader.includes('windPressure(part==4.?spot.xz:root.xz,uTime)'))
     assert.equal(shader.vertexShader.includes('#define LAND_FOLIAGE'),terrain)
     assert.ok(shader.fragmentShader.includes('fract(vLeaf) < .43*uSnow'))
   }
   mat.dispose()
 }
})
