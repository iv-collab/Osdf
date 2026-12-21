const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const code=require('esbuild').buildSync({
 stdin:{resolveDir:require('node:path').resolve(__dirname,'..'),contents:`
  export * from "./weaponFx.js"
  export * from "./attack-motion.js"
  export {fieldFx} from "./fieldFx.js"
  export {Scene} from "three"
 `},bundle:true,format:'cjs',platform:'node',write:false
}).outputFiles[0].text
Function('module','require',code)(mod,require)
const {Scene,fieldFx,contact,attackPhase,flightFraction,flight,releaseLag,arrowWake,paintWake,wakeSteps}=mod.exports
function fixture(id=17,family='crossbow'){
 const u={id,def:family==='bow'?46:45,kind:'u',attackAt:9.6,releaseAt:10,range:18,delay:1.9}
 const a={source:id,end:99,family,ranged:true,tx:13,tz:0,x:0,z:0,y:1.4,ty:1,t:10,duration:.3,hitPower:12,pending:true}
 const v={id:99,def:49,kind:'u',x:13,z:0,r:.4}
 const s={fx:[a],time:10,index:new Map([[id,u],[99,v]]),map:{wet:()=>false},things:[],w:{wind:.2}}
 const h=contact(s,a)
 return {a,h,s,u,v}
}
test('The string, missile and rendered impact share one deterministic clock across a formation',()=>{
 const offsets=new Set()
 for(const family of ['bow','crossbow'])for(let i=1;i<=29;i++){
  const {a,h,u}=fixture(i,family)
  const release=a.t+releaseLag(i,family)
  offsets.add(h.lag)
  assert.ok(attackPhase(u,release-.0001,false,false)>.99)
  assert.equal(attackPhase(u,release,false,false),0)
  assert.equal(flightFraction(a,h,release),0)
  assert.ok(Math.abs(flightFraction(a,h,a.t+a.duration)-1)<1e-10)
  assert.ok(h.sx>0&&h.sx<.8)
  assert.equal(fixture(i,family).h.lag,h.lag)
 }
 assert.equal(offsets.size,29)
 for(const family of ['sling','rifle','gun',null])assert.equal(releaseLag(15,family),0)
})
test('Arrow wakes track the shaft tangent, grow in flight and vanish after contact',()=>{
 const points=(a,h,k)=>{
  const frames=[]
  arrowWake(a,h,k,(j,p,w,alpha)=>frames.push({j,p,w,alpha}))
  return frames
 }
 for(const family of ['bow','crossbow']){
  const {a,h}=fixture(12,family)
  assert.equal(points(a,h,0).length,0)
  const trail=points(a,h,.79)
  assert.equal(trail.length,1+wakeSteps)
  assert.ok(trail[0].alpha<.00001)
  assert.ok(trail.at(-1).alpha>.89)
  for(const z of trail){
   assert.ok(z.p.t>=0&&z.p.t<flight(a,h,.79).t)
   const k=(1.105-Math.sqrt(1.105**2-.42*z.p.t))/.21
   assert.ok(Math.abs(z.p.rise-4*h.height*k*(1-k))<1e-8)
  }
  assert.ok(points(a,h,1.1).at(-1).alpha<trail.at(-1).alpha)
  assert.equal(points(a,h,2).length,0)
 }
 for(const kind of ['bullet','heavy','spear','axe']){
  const {a,s}=fixture()
  const b={...a,[kind]:true}
  assert.equal(points(b,contact(s,b),.62).length,0)
 }
 const {a,h}=fixture(3,'sling')
 assert.equal(points(a,h,.7).length,0)
})
test('A moving target carries the tip until impact, then the wake stays at that contact',()=>{
 const {s,a,h,v}=fixture()
 const initial=h.z
 v.action='walk';v.oldZ=0;a.tz=v.z=1
 assert.ok(Math.abs(contact(s,a,10.05).z-initial-.5)<1e-7)
 a.pending=false
 contact(s,a,10.3)
 v.z=3;a.tz=3
 assert.ok(Math.abs(contact(s,a,10.4).z-initial-1)<1e-7)
})
test('Depth tested WebGL wakes use a single reusable strip batch, then release it',()=>{
 const {s,a}=fixture(),scene=new Scene(),f=fieldFx(scene,s,()=>0,()=>null)
 const mesh=scene.getObjectByName('Arrow wakes')
 assert.ok(mesh.material.depthTest&&!mesh.material.depthWrite)
 const draw=(t,active=true)=>f.draw(t,{x:2,z:0},20,active)
 draw(10.21)
 const g=mesh.geometry
 assert.equal(g.drawRange.count,6*wakeSteps)
 const points=()=>g.attributes.position.array.slice(0,6*(wakeSteps+1))
 const before=points()
 draw(10.21)
 assert.deepEqual(points(),before)
 s.fx=[];a.pending=false
 draw(10.32)
 assert.ok(mesh.visible)
 draw(10.54)
 assert.ok(!mesh.visible)
 draw(10.6,false)
 f.dispose()
 assert.equal(scene.children.length,0)
})
test('Software mode draws the same curved samples, restoring canvas state',()=>{
 const {a,h}=fixture(7,'bow')
 let stack=0,strokes=0
 const ctx={save(){stack++},restore(){stack--},beginPath(){},moveTo(){},lineTo(x,y){assert.ok(Number.isFinite(x+y))},stroke(){strokes++}}
 paintWake(ctx,a,h,.7,{x:1,y:15},{x:41,y:20},15,.8)
 assert.equal(stack,0)
 assert.equal(strokes,2*wakeSteps)
})
