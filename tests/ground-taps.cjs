const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const code=require('esbuild').buildSync({
 entryPoints:[require('node:path').resolve(__dirname,'../ground-taps.js')],
 format:'cjs',platform:'node',bundle:true,write:false
}).outputFiles[0].text
Function('module',code)(mod)

function setup(t){
 t.mock.timers.enable({apis:['setTimeout']})
 const unit={id:1},group=[unit],events=[]
 let time=0,marker=null
 const input=mod.exports.groundTaps({
  selection:()=>group.slice(),mark:v=>marker=v,
  resolve:(count,point,units)=>events.push({count,point,units})
 })
 function wait(ms){time+=ms;t.mock.timers.tick(ms)}
 function down(x=100,y=100){input.press(x,y,time)}
 function up(x=100,y=100){input.release(x,y,time,{x:x/10,z:y/10})}
 function tap(x,y){down(x,y);wait(30);up(x,y);wait(50)}
 return {wait,down,up,tap,group,events,reset:input.reset,completesStop:input.completesStop,marker:()=>marker}
}
test('A single ground tap gives feedback only and two distant taps do not pair',t=>{
 const {tap,wait,events,marker}=setup(t)
 tap()
 assert.equal(marker().count,1)
 tap(180,100)
 wait(500)
 assert.equal(marker(),null)
 assert.deepEqual(events.map(e=>e.count),[1,1])
 tap(180,100);wait(500)
 assert.deepEqual(events.map(e=>e.count),[1,1,1])
})
test('Double tap gives one move at the second world point for the original group',t=>{
 const {tap,wait,events,marker,group}=setup(t)
 group.push({id:2})
 tap(100,100);tap(106,97)
 assert.equal(marker().count,2)
 assert.equal(events.length,0)
 wait(500);wait(500)
 assert.deepEqual(events,[{count:2,point:{x:10.6,z:9.7},units:group}])
 assert.equal(marker(),null)
})
test('A third press reserves stop until release without an intervening move',t=>{
 const {tap,down,up,wait,events,marker}=setup(t)
 tap();tap();wait(240);down();wait(120)
 assert.equal(events.length,0)
 up()
 assert.deepEqual(events.map(e=>e.count),[3])
 assert.equal(marker(),null)
 wait(600);tap();tap();wait(600)
 assert.deepEqual(events.map(e=>e.count),[3,2])
})
test('A pan, pinch or menu interruption abandons the request and its marker',t=>{
 const {tap,down,wait,events,reset,marker}=setup(t)
 tap();tap();down();reset();wait(500)
 tap();tap();reset();wait(500)
 tap();reset();tap();wait(500)
 assert.deepEqual(events.map(e=>e.count),[1])
 assert.equal(marker(),null)
})
test('A delayed move cannot be inherited by another unit or a stale selection',t=>{
 const {tap,wait,events,group}=setup(t)
 tap();tap();group[0]={id:2};wait(500)
 tap();tap();group.length=0;wait(500)
 assert.deepEqual(events,[])
})
test('A moving soldier can cross the stop point without stealing the third tap',t=>{
 const {tap,completesStop,events,group}=setup(t)
 group.push({id:2})
 tap()
 assert.equal(completesStop(101,101),false)
 tap()
 assert.equal(completesStop(140,100),false)
 assert.equal(completesStop(101,101),true)
 tap(101,101)
 assert.equal(completesStop(101,101),false)
 assert.deepEqual(events,[{count:3,point:{x:10.1,z:10.1},units:group}])
})
