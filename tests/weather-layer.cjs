const {test}=require('node:test')
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 entryPoints:[resolve(__dirname,'../weather-layer.js')],platform:'node',bundle:true,format:'cjs',write:false
})
// Track the visible canvas commands without a browser or optional GPU.
function surface(){
 const noOp=()=>{},commands=[]
 const ctx={commands,save:noOp,restore:noOp,beginPath:noOp,stroke:noOp,
  putImageData:noOp,fillRect:noOp,quadraticCurveTo:noOp,fill:noOp,
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  createRadialGradient:()=>({addColorStop:noOp}),createLinearGradient:()=>({addColorStop:noOp}),
  drawImage:(_,...args)=>commands.push(['drawImage',...args])}
 for(const name of ['moveTo','lineTo','translate','rotate','ellipse'])ctx[name]=(...args)=>commands.push([name,...args])
 return ctx
}
const mod={exports:{}}
Function('module','document',outputFiles[0].text)(mod,{createElement:()=>({getContext:surface})})
const {weatherLayer,weatherBudget}=mod.exports
const storm={kind:'Rain',rain:1,wind:.87,snow:0},view={x:170,z:220,angle:0,tilt:.89}
function scene(weather=storm){
 const s={w:weather,map:{size:400,seed:123,wet:()=>false}},paint=weatherLayer(s)
 return (t,f=view,photo=true,project)=>{
  const ctx=surface()
  paint(ctx,t,f,31,640,360,photo,project)
  return ctx.commands
 }
}

test('Particle counts respond to rainfall and resolution within mobile and 4K caps',()=>{
 const count=(opts,w=3840,h=2160)=>weatherBudget(w,h,storm,opts)
 assert.equal(count({cinema4K:true}),4000)
 assert.ok(count({phone:true,low:true})<=440)
 assert.ok(count({phone:true})<count({}))
 assert.ok(count({},1280,720)<count({}))
 assert.ok(weatherBudget(1280,720,{...storm,rain:.45})<count({},1280,720))
 assert.equal(weatherBudget(1280,720,{kind:'Fog'}),0)
})

test('Rain follows east when the camera rotates and vertical speed stays downward',()=>{
 const streaks=angle=>scene()(20,{...view,angle}).filter(([m])=>m==='lineTo'||m==='moveTo')
 for(const angle of [0,Math.PI]){
  const pairs=streaks(angle)
  assert.ok(pairs.length>100)
  for(let i=0;i<pairs.length;i+=2){
   const [,x,y]=pairs[i],[,u,v]=pairs[i+1]
   assert.ok((x-u)*Math.cos(angle)>0)
   assert.ok(y>v)
  }
 }
})

test('A paused simulation freezes moving fronts, snow and precipitation including later in a match',()=>{
 for(const [kind,rain,snow] of [['Rain',.73,0],['Blizzard',0,.91],['Fog',0,0],['Wind',0,0],['Drought',0,0]]){
  const paint=scene({kind,rain,snow,wind:.75})
  const a=paint(3603),b=paint(3603.1)
  assert.notDeepEqual(a,b,kind)
  assert.deepEqual(b,paint(3603.1),kind)
  assert.notDeepEqual(b,paint(3603.1,{...view,x:172}),kind)
 }
})

test('Splashes project to solid terrain, and inspection mode skips the orthographic ground pass',()=>{
 const paint=scene(),project=(x,z)=>({x:320+(x-view.x)*14,y:180+(z-view.z)*14})
 const splashes=(time,photo)=>paint(time,view,photo,project).filter(([m])=>m==='ellipse')
 assert.ok(splashes(30,false).length>0)
 assert.equal(splashes(30,true).length,0)
})
