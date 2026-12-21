const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:`
  export * from './stone-canvas.js'
  export {B} from './world.js'
  export {Box3} from 'three'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {B,stoneWear,fracture,fallenStone,Box3,litPanes}=mod.exports

test('Canvas keeps construction intact and shows progressively deeper damage on a completed wall',()=>{
 const wall={max:1000,hp:150,site:.01}
 assert.equal(stoneWear(wall),0)
 const levels=[1000,700,400,150].map(hp=>stoneWear({max:1000,hp}))
 assert.equal(levels[0],0)
 for(let i=1;i<levels.length;i++)assert.ok(levels[i]>levels[i-1])
 assert.equal(stoneWear({...wall,site:0,hp:1000}),0)
})

test('Cracks shade masonry, leaving the gate opening, sky and walking deck alone',()=>{
 const w=256,ppm=40,depth=new Float32Array(w*160).fill(ppm)
 const pixels=new Uint8ClampedArray(depth.length*4).fill(200)
 depth.fill(-1e9,0,w*40)
 fracture(pixels,depth,w,-w/2,-160,ppm,1,0,1,0,.94,5.6,true)
 let dark=0
 for(let i=0;i<depth.length;i++){
  const x=(i%w-w/2)/ppm,y=(160-Math.floor(i/w))/ppm
  if(depth[i]<0||Math.abs(x)<1.32||y>=3.25)assert.equal(pixels[i*4],200)
  if(pixels[4*i]<120)dark++
 }
 assert.ok(dark>100)
})

test('Collapsed stone wall, tower and gate show low rubble at the ends of the former span',()=>{
 for(const part of [44,45,51])for(const span of [4,5.6,6.8,7.99]){
  const broken=fallenStone({id:part,def:B[part].id},span,'#446688')
  try{
   const bounds=new Box3().setFromObject(broken)
   assert.ok(bounds.max.y<=.5&&bounds.max.y>=.25)
   assert.ok(bounds.min.x<-span*.32&&bounds.max.x>span*.32)
   assert.ok(bounds.min.x>=-span/2-.2&&bounds.max.x<=span/2+.2)
  }finally{broken.userData.dispose()}
 }
})

test('Wall lanterns glow only on visible panes and ignore pennants and stone chips',()=>{
 const a={sail:{array:[-1,-1,-1,1,-3.5]}}
 const vert=[0,0,10,1,1,0,10,1,10,0,-10,1,18,0,8,1,27,0,8,1]
 const lights=litPanes([{a,vert}],new Float32Array(32).fill(10),32,0,0,20)
 assert.equal(lights.length,1)
 assert.equal(lights[0].n,2)
 assert.equal(lights[0].x,.025)
})
