// Run from the game directory with node --test tests/lot-nav.cjs.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:`
  export {items,isBuild,B,worker,dist} from './world.js'
  export {isFort} from './walls.js'
  export {snapPoint} from './plots.js'
  export {footprint} from './scale.js'
  export {formationGround,walk} from './nav.js'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {items,isBuild,B,worker,dist,isFort,snapPoint,footprint,formationGround,walk}=mod.exports
const soldier=items.find(i=>i.s==='warriors'&&!i.horse)
function fixture(fortified=false,unit=worker){
 const u={id:1,def:unit.id,kind:'u',hp:100,team:0,spd:3.2,r:.46,task:'move',x:24.5,z:20.5}
 const map={size:60,bases:[],river:()=>53,half:()=>2,bridge:()=>false,bridges:[],routes:[]}
 const s={time:0,w:{},paths:new Map(),things:[u],nodes:[],sites:[],roads:[],map}
 function site(i,x,z,angle=0){
  const b={id:s.things.length+1,def:i.id,kind:'b',hp:100,team:0,r:footprint(i),plotVersion:1,x,z,angle}
  s.things.push(b)
  return b
 }
 if(fortified)site(B[44],42,5)
 const ground=()=>formationGround(s,[{unit:u,x:0,z:0}])
 function travel(v,within,check=()=>{}){
  for(let n=0;n<180;n++){
   s.time+=.1
   const done=walk(s,{id:0},u,v,.1,within)
   check(u)
   if(done)return dist(u,v)<=within+1e-6
  }
  return false
 }
 return {s,u,site,travel,ground}
}

test('Workers and soldiers cross a one-metre lane without entering either row of houses',()=>{
 for(const fortified of [false,true])for(const unit of [worker,soldier]){
  const {s,u,site,ground,travel}=fixture(fortified,unit)
  for(const x of [21.5,27.5])for(const z of [25.5,31.5,37.5])site(B[1],x,z)
  const open=ground()
  assert.equal(s.nav.scale,fortified?2:1)
  for(let z=23.25;z<28;z+=.5){
   assert.ok(open(24.5,z))
   assert.ok(!open(23.75,z)&&!open(25.25,z))
  }
  assert.ok(travel({x:24.5,z:43.5},.2,()=>assert.ok(u.x>=24&&u.x<25)))
 }
})

test('Unsnapped diagonal streets remain connected on both navigation grids',()=>{
 for(const fortified of [false,true])for(const angle of [Math.PI/6,Math.PI/4]){
  const {u,site,travel}=fixture(fortified)
  const cs=Math.cos(angle),sn=Math.sin(angle)
  const at=(a,b)=>({x:26.15+a*cs+b*sn,z:30.15-a*sn+b*cs})
  for(const a of [-3,3])for(const b of [-6,0,6]){
   const {x,z}=at(a,b)
   site(B[1],x,z,angle)
  }
  Object.assign(u,at(0,-11))
  assert.ok(travel(at(0,11),.2,()=>{
   assert.ok(Math.abs((u.x-26.15)*cs-(u.z-30.15)*sn)<.5)
  }))
 }
})

test('Mill rotation swaps the long and short edges, including during construction',()=>{
 for(const angle of [0,Math.PI/2]){
  const {site,ground}=fixture()
  const b=site(B[8],24,30,angle)
  b.site=.25
  const open=ground()
  assert.equal(open(27.5,30.5),angle!==0)
  assert.equal(open(24.5,33.5),angle===0)
  assert.equal(open(24.5,30.5),false)
 }
})

test('Old saves retain the original round blockers until new plots are built',()=>{
 const {site,ground}=fixture()
 const house=site(B[1],21.5,25.5)
 delete house.plotVersion
 const open=ground()
 assert.ok(!open(24.5,25.5))
 assert.ok(open(25.5,25.5))
})

test('Workers can approach every building within unloading range, tighter than construction reach',()=>{
 for(const i of items.filter(i=>isBuild(i)&&!isFort(i)))for(const fortified of [false,true]){
  const {site,travel}=fixture(fortified)
  const {x,z}=snapPoint(i,{x:30,z:35})
  const b=site(i,x,z)
  assert.ok(travel(b,b.r+.65),i.n+' on a '+(fortified?'.5':'1')+' m lattice')
 }
})

test('A builder and a melee unit can round a rotated mill and approach its short side',()=>{
 for(const unit of [worker,soldier]){
  const {u,site,travel,ground}=fixture(false,unit)
  const b=site(B[8],24.5,35,Math.PI/2)
  if(unit===soldier){
   b.team=1
   Object.assign(u,{task:'attack',atk:5,target:b.id})
  }else b.site=.5
  assert.ok(travel(b,b.r+(unit===worker?.8:u.r+1)))
  assert.ok(ground()(u.x,u.z))
  assert.ok(Math.abs(u.x-b.x)>=2.5)
 }
})
