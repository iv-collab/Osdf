const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const result=require('esbuild').buildSync({stdin:{
 resolveDir:require('node:path').resolve(__dirname,'..'),
 contents:['world','sim','walls','nav']
  .map(k=>'export * from "./'+k+'.js"').join('\n')
},bundle:true,platform:'node',write:false})
Function('module','require',result.outputFiles[0].text)(mod,require)
const {B,start,step,saveData,attach,at,width,warrior,gateTick,setGateMode,dist,walk,contactBlocker}=mod.exports
function fixture(angle=.73,item=B[45]){
 const p={id:0},foe={id:1}
 const map={size:160,river:()=>135,half:()=>2,bridge:()=>false,bridges:[79],land:()=>0,bases:[{x:21,z:42}],routes:[]}
 const s={time:0,map,things:[],index:new Map(),nodes:[],sites:[],roads:[],w:{},paths:new Map(),players:[p,foe]}
 function add(q){
  const v={id:s.things.length+1,kind:'b',hp:100,team:0,def:B[44].id,x:40,z:40,angle,span:6,...q}
  s.things.push(v)
  s.index.set(v.id,v)
  return v
 }
 const gate=add({def:item.id})
 for(const k of [-2,-1,1,2])add(at(gate,k*6))
 const unit=(x,z,props)=>add({kind:'u',def:warrior(1,1).id,spd:4,r:.46,task:'walk',...at(gate,x,z),...props})
 const tick=(n=1)=>{for(let j=0;j<n;j++){s.time+=.1;gateTick(s,gate,.1)}}
 return {s,p,foe,unit,gate,tick}
}

test('Automatic gates respond on both approaches and ignore enemies and elevated or absent troops',()=>{
 for(const a of [0,.38,Math.PI/4,-Math.PI/2])for(const side of [-1,1]){
  const {s,unit,gate,tick}=fixture(a)
  for(const flags of [{team:1},{hidden:true},{hp:0},{dead:true},{embarked:7},{post:gate.id,phase:'watch'}])unit(0,0,flags)
  const u=unit(1.23,side*3)
  tick()
  assert.equal(gate.open,0)
  assert.ok(!s.gateSound)
  Object.assign(u,at(gate,1.22,side*4.4))
  tick()
  assert.ok(gate.open>0&&gate.open<1)
  const raised=s.gateSound
  tick(8)
  assert.equal(gate.open,1)
  assert.equal(s.gateSound,raised)
  Object.assign(u,at(gate,0,side*6))
  tick()
  assert.ok(gate.open<1&&gate.open>0)
  assert.notEqual(s.gateSound,raised)
  tick(10)
  assert.equal(gate.open,0)
 }
})

test('Closing checks the whole angled opening, retains an occupied mode and flushes paths on access changes',()=>{
 const {s,p,gate,unit,tick}=fixture()
 const set=m=>setGateMode(s,p,gate,m)
 assert.match(set('open'),/held open/)
 const u=unit(0,2.1,{r:1})
 tick(10)
 assert.equal(gate.open,1)
 s.paths.set(55,{})
 s.nav={}
 assert.match(set('locked'),/passage/)
 assert.ok(gate.holdOpen&&!gate.locked&&s.paths.size===1&&s.nav)
 Object.assign(u,at(gate,2.25,0))
 assert.match(set('locked'),/locked/)
 assert.ok(!gate.holdOpen&&gate.locked)
 assert.equal(s.paths.size,0)
 assert.equal(s.nav,null)
 Object.assign(u,at(gate,0,3))
 tick(10)
 assert.equal(gate.open,0)
 set('auto')
 tick(10)
 assert.ok(!gate.locked&&!gate.holdOpen&&gate.open===1)
})

test('Only the live owner may change a completed gate. Timber retains auto and lock',()=>{
 const {s,p,foe,gate}=fixture()
 for(const b of [undefined,{...gate},s.things[1]]){
  assert.match(setGateMode(s,p,b,'open'),/finished gate/)
 }
 assert.match(setGateMode(s,foe,gate,'open'),/finished gate/)
 assert.match(setGateMode(s,{...p},gate,'open'),/finished gate/)
 assert.match(setGateMode(s,p,gate,'bad'),/mode/)
 gate.site=.99
 assert.match(setGateMode(s,p,gate,'open'),/finished gate/)
 assert.equal(gate.holdOpen,undefined)
 const wood=fixture(.21,B[56]),set=m=>setGateMode(wood.s,wood.p,wood.gate,m)
 assert.match(set('open'),/stone/)
 wood.unit(0,3)
 wood.tick(8)
 assert.equal(wood.gate.open,1)
 assert.match(set('locked'),/locked/)
 wood.tick(10)
 assert.equal(wood.gate.open,0)
 assert.match(set('auto'),/friendly/)
})

test('Actual movement allows only friendly troops through automatic and held gates, at any bearing',()=>{
 for(const angle of [0,.39,Math.PI/4])for(const mode of ['auto','open','locked'])for(const team of [0,1]){
  const {s,p,gate,unit,tick}=fixture(angle)
  const u=unit(0,-5,{team}),goal=at(gate,0,5)
  setGateMode(s,p,gate,mode)
  const pass=!team&&mode!=='locked'
  if(team)assert.equal(contactBlocker(s,u,goal),gate)
  for(let n=0;n<30;n++){
   tick()
   u.oldX=u.x;u.oldZ=u.z
   walk(s,s.players[team],u,goal,.1,.1)
   const z=(u.x-gate.x)*Math.sin(angle)+(u.z-gate.z)*Math.cos(angle)
   if(!pass)assert.ok(z<0)
   else if(Math.abs(z)<width(gate))assert.equal(gate.open,1)
  }
  assert.equal(dist(u,goal)<.2,pass)
  if(mode==='open')assert.equal(gate.open,1)
 }
})

test('An older lock, a partially raised portcullis and a manual override survive real saves',()=>{
 const cfg={mapScale:1,seed:574,defences:'citadel',realm:'city',front:0,nation:'France',rival:'Egypt',
  foes:0,era:2,biome:'valley',level:1,mode:'free',volcanoCount:0,vikingCount:0,strongholdCount:0}
 const original=start(cfg)
 const id=original.players[0].frontGate,g=original.index.get(id)
 delete g.holdOpen
 g.locked=true
 g.open=.5
 const restored=attach(JSON.parse(saveData(original))),gate=restored.index.get(id)
 step(restored)
 assert.ok(gate.locked&&gate.open>0&&gate.open<.5)
 setGateMode(restored,restored.players[0],gate,'open')
 const copy=attach(JSON.parse(saveData(restored))),held=copy.index.get(id)
 assert.ok(held.holdOpen&&!held.locked)
 assert.equal(held.open,gate.open)
 for(let j=0;j<10;j++)step(copy)
 assert.equal(held.open,1)
})
