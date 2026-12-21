const {test}=require('node:test')
const assert=require('node:assert/strict')
const {outputFiles}=require('esbuild').buildSync({
 entryPoints:[require.resolve('../mix.js')],bundle:true,format:'cjs',platform:'node',write:false
})
const mod={exports:{}}
Function('module',outputFiles[0].text)(mod)
const {percent,musicPercent,musicGains}=mod.exports

test('Existing music preferences preserve MP3 and score loudness',()=>{
 for(const [preset,level,mp3,score] of [['0',0,0,0],['quiet',25,.055,.18],['soft',50,.14,.46],['normal',75,.29,.9],['loud',100,.48,1.4]]){
  assert.equal(musicPercent(preset),level)
  const [a,b]=musicGains(preset)
  assert.ok(Math.abs(a-mp3)<1e-8&&Math.abs(b-score)<1e-8)
  assert.deepEqual(musicGains(level),[a,b])
 }
})
test('Each channel fades to silence and every music step increases both gains',()=>{
 assert.deepEqual(musicGains(0),[0,0])
 for(let n=1;n<=100;n++){
  const prev=musicGains(n-1)
  assert.ok(musicGains(n).every((v,k)=>Number.isFinite(v)&&v>prev[k]))
  assert.equal(percent(String(n)),n)
 }
 assert.equal(percent(-2),0)
 assert.equal(percent(221),100)
 assert.equal(percent(null),100)
 assert.equal(percent(0),0)
 assert.equal(musicPercent(false),0)
 assert.equal(musicPercent('malformed'),50)
})
