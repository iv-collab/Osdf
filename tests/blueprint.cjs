const {test}=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'..')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:`
 export {drawBlueprint} from './blueprint.js'
 export {plotFor} from './plots.js'
 export {B} from './world.js'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {drawBlueprint,plotFor,B}=mod.exports
const plan=B[1],point={x:45,z:34}
const project=(x,z)=>({x:480+(x-point.x)*16,y:300+(z-point.z)*16})
function canvas(){
 const result={labels:[],turns:[],dashes:[],clips:0,depth:0}
 const check=(...args)=>{for(const n of args)assert.ok(Number.isFinite(n))}
 return {
  result,canvas:{clientWidth:960,clientHeight:600},
  beginPath(){},closePath(){},fill(){},stroke(){},translate:check,moveTo:check,lineTo:check,
  measureText:t=>({width:t.length*7}),
  save(){result.depth++},restore(){result.depth--},
  fillText(t,...args){check(...args);result.labels.push(t)},
  setLineDash(d){if(d.length)result.dashes.push(d)},
  rotate(n){result.turns.push(n)},clip(){result.clips++}
 }
}
function draw(ui={},things=[],map={}){
 const ctx=canvas()
 drawBlueprint(ctx,{things,players:[{id:0}],map},{plan,point,angle:0,...ui},project,16)
 assert.equal(ctx.result.depth,0)
 return ctx.result
}
const houseAt=gap=>({
 def:plan.id,plotVersion:1,kind:'b',r:plan.radius,hp:100,team:0,angle:0,
 x:point.x+plotFor(plan,0,0).w+gap,z:point.z
})
test('Entrance follows local +z in all eight orientations and the footprint reports its dimensions',()=>{
 for(let i=0;i<8;i++){
  const angle=i*Math.PI/4,{turns,labels}=draw({angle})
  const expected=plotFor(plan,point.x,point.z,angle)
  assert.ok(labels.includes(expected.w+' × '+expected.d+' m'))
  assert.ok(Math.abs(Math.cos(turns[0])-Math.sin(angle))<1e-6)
  assert.ok(Math.abs(Math.sin(turns[0])-Math.cos(angle))<1e-6)
 }
})
test('Nearest live lot is measured edge to edge, with the legal 1 m gap and distinct collision markings',()=>{
 const dead={...houseAt(-3),hp:0}
 const legacy={...houseAt(-2),plotVersion:0}
 assert.ok(draw({},[dead,legacy,houseAt(4),houseAt(1)]).labels.includes('1 m gap'))
 assert.ok(draw({},[houseAt(.75)]).labels.includes('0.75 m · need 1 m'))
 const diagonal=houseAt(1.5)
 diagonal.z+=plotFor(plan,0,0).d+2
 assert.ok(draw({},[diagonal]).labels.includes('2.5 m gap'))
 const blocked=draw({issue:'Blocked by a building'},[houseAt(-.5)])
 assert.ok(blocked.labels.includes('Blocked by a building'))
 assert.equal(blocked.clips,2)
})
test('Free placement, other blockers and absent or hidden plans are handled without stale guides',()=>{
 assert.ok(draw().labels.includes('1 m grid'))
 assert.ok(draw({snap:false}).labels.includes('Free placement'))
 assert.equal(draw({snap:false}).dashes.length,0)
 assert.ok(draw({issue:'Too close to the water'}).labels.includes('Too close to the water'))
 assert.ok(draw({},[],{volcanoes:[{...point,r:30}]}).labels.includes('Inside lava zone'))
 for(const ui of [{cinema:true},{plan:null},{point:null}])assert.deepEqual(draw(ui).labels,[])
})
