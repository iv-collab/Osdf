const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const source=require('esbuild').buildSync({entryPoints:[path.join(root,'scannedTerrain.js')],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
const biomes={valley:'forest_leaves_02',steppe:'withered_grass',oasis:'sand_03',alpine:'rocks_ground_06'}

test('Each landscape has a local 4K WebP colour and GL normal plus its 2K JPEG fallback',()=>{
 for(const id of ['grass_ground','gravel_road','snow_02',...Object.values(biomes)]){
  for(const channel of [id==='forest_leaves_02'?'diffuse':'diff','nor_gl']){
   const file=path.join(root,'hdtextures',id+'_'+channel+'_')
   assert.ok(fs.statSync(file+'2k.jpg').size>1000)
   const buf=fs.readFileSync(file+'4k.webp')
   assert.equal(buf.toString('ascii',8,16),'WEBPVP8 ')
   assert.equal(buf.readUInt16LE(26)&16383,4096)
   assert.equal(buf.readUInt16LE(28)&16383,4096)
  }
 }
})
function harness(fine,biome='valley'){
 const queue=[],requests=[],mod={exports:{}}
 const hdScans={}
 for(const file of fs.readdirSync(path.join(root,'hdtextures')))Object.defineProperty(hdScans,file,{get(){
  requests.push(file)
  return 'data:image/'+file
 }})
 class Image{
  set src(value){this.value=value;queue.push(this)}
  removeAttribute(){this.value=null}
 }
 let hide
 const doc={hidden:false,addEventListener(key,fn){hide=fn},removeEventListener(key,fn){assert.equal(hide,fn);hide=null}}
 Function('module','require','Image','document','globalThis',source)(mod,require,Image,doc,{hdScans})
 const U={},loader=mod.exports.scannedTerrain(U,biome,fine)
 function load(winter=false){
  assert.equal(queue.length,2)
  for(const img of queue.splice(0))img.onload()
  loader.tick(winter)
 }
 loader.tick(false)
 return {loader,load,U,queue,requests,hide(){doc.hidden=true;hide()}}
}

test('Load a single pair at a time and release seasonal and cancelled images',()=>{
 for(const [biome,local] of Object.entries(biomes)){
  const {loader,U,load,queue,requests}=harness(true,biome)
  load();load();load()
  assert.equal(queue.length,0)
  assert.equal(requests.length,6)
  assert.equal(U.uNormal2.value.name,local+'_nor_gl_4k.webp')
  assert.equal(U.uNormal3.value,null)
  loader.tick(true);load(true)
  assert.equal(U.uAlbedo3.value.name,'snow_02_diff_4k.webp')
  const snow=U.uAlbedo3.value.image
  loader.tick(false)
  assert.equal(snow.value,null)
  assert.equal(U.uScanReady.value.w,0)
  loader.tick(true)
  assert.equal(queue.length,2)
  loader.dispose()
  assert.ok(queue.every(img=>!img.onload&&!img.value))
  assert.equal(U.uNormal0.value,null)
 }
})

test('A failed 4K decode retries both textures at 2K, while standard rendering skips 4K reads',()=>{
 const {loader,U,queue,load,hide}=harness(true)
 const [first,other]=queue.splice(0)
 first.onerror()
 assert.equal(other.onload,null)
 loader.tick(false);load()
 assert.equal(U.uNormal0.value.name,'grass_ground_nor_gl_2k.jpg')
 assert.equal(U.uAlbedo0.value.name,'grass_ground_diff_2k.jpg')
 hide()
 assert.ok(queue.every(img=>!img.value))
 loader.dispose()
 const small=harness(false)
 small.load();small.load();small.load()
 assert.ok(small.requests.every(n=>n.endsWith('_2k.jpg')))
 small.loader.dispose()
})
