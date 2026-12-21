const {test}=require('node:test')
const assert=require('node:assert/strict')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:require('node:path').resolve(__dirname,'..'),contents:`
  export {character} from './units.js'
  export {modelFor,bespoke} from './companyModels.js'
  export {warrior,items} from './world.js'
  export {unitScale} from './scale.js'
  export {readyWall,shieldStride} from './shield-rig.js'
 `},bundle:true,format:'cjs',platform:'node',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {character,modelFor,bespoke,items,warrior,unitScale,readyWall,shieldStride}=mod.exports
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`${a} differs from ${b}`)
const guard=warrior(1,4),spear=warrior(3,3),bow=warrior(1,2),cross=warrior(3,2)
function rig(t,i,wallPose,wallStyle='legion',seed=0){
 const u={def:i.id,hp:100,atk:10,era:i.e||1,kind:'u',wallPose,wallStyle,wallOrder:9,wallFront:wallPose==='front',wallMarch:true}
 const scale=unitScale(i,u),color='#2348b3'
 const m=bespoke(i)?modelFor(i,color):character(i,u.era,'France',color,0,null,false,seed)
 t.after(()=>m.userData.dispose?.())
 readyWall(m,u,color,scale)
 m.scale.multiplyScalar(scale)
 const bone=name=>m.getObjectByName(name)
 const at=(name,x=0,y=0,z=0)=>bone(name).localToWorld(m.position.clone().set(x,y,z))
 function pose(cycle,state='walk',phase=.47,travel){
  u.wallTravel=cycle*shieldStride
  m.userData.tick(2,state,phase,.6,u)
  m.userData.wall(2,state,phase,travel)
  m.updateMatrixWorld(true)
 }
 return {m,u,bone,at,pose}
}

test('Different troop seeds, shield positions and attack clips share a planted foot throughout the march',t=>{
 const squad=[rig(t,guard,'front'),rig(t,spear,'roof','kite',4),rig(t,guard,'right','round',7),
  rig(t,bow,'support','round',5),rig(t,cross,'support','legion',2)]
 let planted
 for(const p of [.12,.2,.29,.37,.52,.78,1.12]){
  for(const [j,g] of squad.entries()){
   g.pose(p,j%2?'walk':'attack',.205)
   for(const name of ['foot1','foot-1'])close(g.at(name).distanceTo(squad[0].at(name)),0)
  }
  const foot=squad[0].at('foot1')
  // With the sole down, motion of the body and boot exactly cancel.
  if(p<.38){
   planted??=foot.z+p*shieldStride
   close(foot.z+p*shieldStride,planted)
   close(foot.y,.115*.74)
  }
  if(p===.78)assert.ok(foot.y>.16)
 }
 const [a,b]=squad
 a.pose(.23)
 b.pose(.35,'walk',0,.23*shieldStride)
 close(a.at('foot1').distanceTo(b.at('foot1')),0)
 assert.equal(b.bone('Formation weapon').visible,false)
})

test('Adjacent boards overlap without coplanar rims. The gripping hand and the weapon stay together on contact.',t=>{
 for(const [style,rim] of [['legion',.4235],['round',.46],['kite',.42]]){
  const a=rig(t,guard,'front',style),b=rig(t,spear,'front',style,2)
  b.m.position.x=.82
  for(let n=0;n<16;n++){
   a.pose(n/16,'attack',n/16)
   b.pose(n/16)
   const right=a.at('Formation shield',rim),left=b.at('Formation shield',-rim)
   assert.ok(right.x>left.x)
   assert.ok(left.z-right.z>.055)
   close(a.at('Formation weapon').distanceTo(a.at('hand-1')),0)
   close(a.at('Formation shield',0,.026,-.117).distanceTo(a.at('hand1')),0,.02)
  }
  a.u.wallMarch=false
  a.pose(.25,'idle')
  const ready=a.at('Formation weapon',0,.56)
  a.pose(.25,'attack',0)
  assert.ok(a.at('Formation weapon',0,.56).z>ready.z+.17)
  const front=a.at('foot1')
  a.pose(.71,'idle')
  close(front.distanceTo(a.at('foot1')),0)
 }
})

test('The rear rank keeps its bow and crossbow release, reload and ordinary standing clips',t=>{
 for(const i of [bow,cross]){
  const {m,u,at,bone,pose}=rig(t,i,'support')
  assert.equal(bone('Formation shield'),undefined)
  pose(.28,'attack',.999)
  const held=at('foot1'),draw=bone('nock').position.z
  close(bone('shaft').scale.x,1)
  pose(.28,'attack',.04)
  close(held.distanceTo(at('foot1')),0)
  assert.ok(bone('nock').position.z>draw+.1)
  assert.ok(bone('shaft').scale.x<.001)
  pose(.69,'attack',.4)
  assert.ok(at('foot1').distanceTo(held)>.09)
  close(bone('shaft').scale.x,1)
  u.wallMarch=false
  m.userData.tick(2,'attack',.19,.6,u)
  const standing=at('foot1')
  pose(.75,'attack',.19)
  close(at('foot1').distanceTo(standing),0)
 }
})

test('A larger custom shield bearer keeps the same boot displacement and shield dimensions',t=>{
 const hero=rig(t,items.find(i=>i.artKey==='dorian'&&!i.rideOverride),'front')
 const regular=rig(t,guard,'front')
 for(const p of [.12,.24,.35]){
  hero.pose(p)
  regular.pose(p)
  const right=hero.m.children.find(o=>o.name==='Thigh'&&o.position.x>0)
  close(right.getObjectByName('Sandals').getWorldPosition(hero.m.position.clone()).z,regular.at('foot1').z)
  close(hero.at('Formation shield',.4).distanceTo(regular.at('Formation shield',.4)),0)
 }
})
