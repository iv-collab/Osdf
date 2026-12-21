const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:`
  export {daylight} from './daylight.js'
  export {lightPass} from './lightPass.js'
  export * as T from 'three'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {daylight,lightPass,T}=mod.exports
const dry={season:'Summer',snow:0,rain:0,kind:'Clear'}
function setup(mode='ultra'){
 const scene=new T.Scene(),sky=new T.HemisphereLight(),sun=new T.DirectionalLight()
 const renderer={shadowMap:{enabled:true}}
 const low=mode==='low',high=mode==='ultra'||mode==='cinematic'
 scene.background=new T.Color()
 scene.fog=new T.Fog(0)
 scene.add(sun,sun.target,sky)
 sun.shadow.mapSize.setScalar(low?1024:high?4096:2048)
 const update=daylight(sun,sky,scene,low,high,mode==='cinematic')
 const frame={x:34,z:28,angle:.47,tilt:.72}
 const camera=new T.OrthographicCamera(-12,12,8,-8,.1,410)
 function light(t=0,w=dry){
  const {angle,tilt,x,z}=frame
  const depth=130
  camera.position.set(x+Math.sin(angle)*Math.cos(tilt)*depth,.95+Math.sin(tilt)*depth,z+Math.cos(angle)*Math.cos(tilt)*depth)
  camera.lookAt(x,.95,z)
  camera.updateMatrixWorld()
  const span=Math.hypot(camera.right,camera.top/Math.sin(tilt))+3
  const result=update(t,frame,w,0,span,camera,depth)
  scene.updateMatrixWorld()
  sun.shadow.updateMatrices(sun)
  return result
 }
 return {scene,sky,sun,renderer,camera,frame,update,light}
}

test('Shadow coverage follows the visible ground at different sun angles, aspect ratios and strategy camera rotations',()=>{
 const {camera,frame,sun,light}=setup()
 for(const t of [0,42,87,114])for(const tilt of [.43,.91,1.31])for(const angle of [0,.5,1.23,4.14]){
  Object.assign(frame,{angle,tilt})
  camera.right=tilt>.8?7:32
  camera.left=-camera.right
  camera.updateProjectionMatrix()
  light(t)
  const {right,top}=camera
  for(const x of [-right,right])for(const z of [-top,top]){
   const point=new T.Vector3(x,0,z/Math.sin(tilt)).applyAxisAngle(new T.Vector3(0,1,0),angle)
   point.x+=frame.x
   point.z+=frame.z
   point.applyMatrix4(sun.shadow.matrix)
   for(const v of point.toArray())assert.ok(v>=0&&v<=1,'Ground projection is covered by the light')
  }
 }
 camera.left=-2;camera.right=2;camera.top=2;camera.bottom=-2
 light()
 assert.ok(sun.shadow.camera.right<10&&sun.shadow.camera.top<12)
 assert.ok(sun.shadow.normalBias<.01)
})

test('Stationary sun snaps in both texel axes and responds to weather and perspective inspection',()=>{
 const {scene,sun,frame,update,light}=setup()
 light(0)
 const uv=new T.Vector3(34,0,28)
 const before=uv.clone().applyMatrix4(sun.shadow.matrix)
 frame.x+=.372
 frame.z-=.093
 light(0)
 const d=uv.clone().applyMatrix4(sun.shadow.matrix).sub(before)
 for(const n of [d.x,d.y]){
  const offset=n*sun.shadow.mapSize.x
  assert.ok(Math.abs(offset-Math.round(offset))<1e-8)
 }
 const intensity=sun.intensity
 const lens=new T.PerspectiveCamera(42,1.77,.25,1200)
 const weather=update(0,frame,{...dry,season:'Winter',kind:'Blizzard',snow:1},0,24,lens,9)
 assert.ok(sun.intensity<intensity)
 assert.ok(weather.haze>.8&&sun.shadow.intensity<.75)
 assert.ok(scene.fog.far>scene.fog.near)
 assert.ok(Math.abs(weather.source.length()-1)<1e-6)
})

test('Quality-specific filters coexist with original material hooks and do not affect shared gallery or mobile shaders',()=>{
 const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
 const original=T.ShaderChunk.lights_fragment_begin
 mesh.receiveShadow=true
 mesh.material.onBeforeCompile=shader=>{shader.uniforms.existing={value:42}}
 const key=mesh.material.customProgramCacheKey()
 function shaderFor(renderer){
  const shader={fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}}
  mesh.material.onBeforeCompile(shader,renderer)
  assert.equal(shader.uniforms.existing.value,42)
  assert.equal(mesh.material.customProgramCacheKey(),key)
  return shader
 }
 for(const [preset,samples] of [['cinematic',24],['ultra',16],['normal',0],['low',0]]){
  const {renderer,scene,light,sun}=setup(preset)
  scene.add(mesh)
  light()
  scene.onBeforeRender(renderer)
  const shader=shaderFor(renderer)
  const src=shader.fragmentShader
  assert.equal(src.includes('envRadiance'),preset!=='low')
  if(samples){
   assert.ok(src.includes('#define SUN_SAMPLES '+samples))
   assert.ok(src.includes('sunVisibility( directionalShadowMap[ i ]'))
   assert.equal(shader.uniforms.uSunAtlas.value.x,sun.shadow.camera.right*2/sun.shadow.mapSize.x)
   assert.equal(shader.uniforms.uSunAtlas.value.z,sun.shadow.camera.far-sun.shadow.camera.near)
  }else assert.ok(!src.includes('uSunAtlas'))
  assert.equal(scene.children.filter(m=>m.isDirectionalLight).length,preset==='low'?1:2)
 }
 assert.equal(T.ShaderChunk.lights_fragment_begin,original)
 assert.equal(shaderFor({}).fragmentShader,T.ShaderLib.standard.fragmentShader)
 assert.equal(lightPass({getContext:()=>({getExtension:()=>null})},true,true),null)
})
