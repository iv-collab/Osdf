const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const result=require('esbuild').buildSync({stdin:{
 resolveDir:require('node:path').resolve(__dirname,'..'),
 contents:['world','walls','plots','roads','foundations','nav']
  .map(k=>'export * from "./'+k+'.js"').join('\n')
},bundle:true,platform:'node',write:false})
Function('module','require',result.outputFiles[0].text)(mod,require)
const {B,items,dist,at,ends,snap,wallPlan,validWallRun,width,ladder,wallPlot,obstruction,join,
 plotFor,foundationIssue,roadPlan,formationGround,contactBlocker,postUnit,wallTick,leaveWall,walk,garrison}=mod.exports
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y)
const stone=B[44],gate=B[45],tower=B[51]
const p={id:0,stock:{wood:1000,stone:1000}}
function fixture(){
 const map={size:160,river:()=>135,half:()=>2,bridge:()=>false,bridges:[79],land:()=>0,bases:[{x:21,z:42}],routes:[]}
 const s={map,things:[],index:new Map(),nodes:[],sites:[],roads:[],w:{},paths:new Map()}
 function add(part){
  const b={id:s.things.length+1,kind:'b',hp:100,team:0,def:stone.id,x:25,z:25,angle:0,span:5.6,...part}
  s.things.push(b)
  s.index.set(b.id,b)
  return b
 }
 function run(a,b,flip=false,i=stone){return wallPlan(s,p,i,a,b,0,flip,{stone:25})}
 return {s,add,run}
}
test('Stone bays divide evenly, preserve snapped lengths, and quote the exact number of pieces',()=>{
 const {run}=fixture(),a={x:24,z:44}
 for(let k=40;k<=680;k++){
  const length=k/10,plan=run(a,{x:a.x+length,z:a.z},k%2===1),n=plan.parts.length
  assert.ok(!plan.issue,plan.issue)
  assert.ok(validWallRun(stone,plan.parts),String(length))
  assert.equal(plan.cost.stone,25*n)
  near(plan.b.x,a.x+length)
  for(const [j,t] of plan.parts.entries()){
   assert.ok(t.span>=4-1e-6&&t.span<=(n===1?8:6.8)+1e-6)
   near(t.span,length/n)
   near(t.x,a.x+(j+.5)*t.span)
   near(t.z,a.z)
  }
 }
 assert.equal(run(a,{x:32,z:44}).parts.length,2)
 assert.equal(run(a,{x:32,z:44},false,B[43]).parts.length,1)
 for(const x of [24,27.98,92.01])assert.ok(run(a,{x,z:44}).issue)
})
test('Paying for one bay cannot create a stretched, folded, disconnected or mixed wall',()=>{
 const {run,add,s}=fixture()
 const {parts}=run({x:21,z:30},{x:52,z:49})
 assert.ok(validWallRun(stone,parts))
 for(const changes of [{x:NaN},{z:Infinity},{span:500},{angle:0},{def:tower.id},{...parts[1]}]){
  const bad=structuredClone(parts)
  Object.assign(bad[2],changes)
  assert.equal(validWallRun(stone,bad),false)
 }
 assert.equal(validWallRun(stone,[{...parts[0],span:8.1}]),false)
 assert.equal(validWallRun(gate,[{...parts[0],def:gate.id,span:20}]),false)
 const old=add({span:8.1,kind:'ruin',hp:0,dead:true})
 assert.ok(validWallRun(stone,[{...old}],s,p))
 assert.ok(!validWallRun(stone,[{...old,x:old.x+.1}],s,p))
 assert.ok(!validWallRun(stone,[{...old}],s,{id:1}))
})
test('An oblique extension aligns with its parent and exact neighbouring joints win over angle snapping',()=>{
 const {s,add,run}=fixture()
 const a=add({angle:.33,span:8.3}),joint=ends(a)[1]
 const start=snap(s,p,at(a,6.2))
 near(dist(start,joint),0)
 const aligned=run(start,at(a,15,.1))
 assert.ok(!aligned.issue)
 near(aligned.parts[0].angle,a.angle)
 const target=add({...at(a,18.3,.12),angle:a.angle})
 const plan=run(start,at(a,15.2))
 assert.ok(!plan.issue,plan.issue)
 near(dist(plan.b,ends(target)[0]),0)
 for(const t of plan.parts)add(t)
 assert.equal(join(s,a).length,plan.parts.length+2)
 const far={x:103,z:83}
 assert.ok(dist(run({x:42,z:80},far).b,far)<.56)
})
test('Full-sized masonry, reserved towers, and ladder feet use their own dimensions',()=>{
 const {s,add}=fixture(),b=add({span:4})
 assert.equal(wallPlot(b).d,2.4)
 assert.equal(wallPlot({...b,def:B[43].id}).d,2.1)
 assert.equal(wallPlot({...b,def:tower.id}).d,3.9)
 assert.equal(wallPlot({...b,bastion:true}).d,4.1)
 const g={...b,def:gate.id}
 near(width(g),1.2)
 near(ladder(g).z,g.z+1.8)
 near(ladder(g).x,g.x-1.615)
 near(ladder(b).x,b.x-1.24)
 const plot=plotFor(B[1],b.x,b.z+4.8)
 assert.ok(!foundationIssue(s,B[1],plot))
 b.wallWork={def:tower.id}
 assert.equal(wallPlot(b).d,3.9)
 assert.equal(width(b),1.2)
 assert.match(foundationIssue(s,B[1],plot),/wall/)
})
test('Only true joints allow a corner, while angled overlaps and hostile endpoints stay blocked',()=>{
 const {s,add}=fixture(),b=add(),q=ends(b)[1]
 const next=angle=>({...b,...at({...q,angle},2.8),angle})
 assert.ok(!obstruction(s,p,next(Math.PI/2)))
 assert.match(obstruction(s,p,next(Math.PI*.8)),/sharp/)
 assert.match(obstruction(s,p,{...b,angle:Math.PI/2}),/Join/)
 assert.match(obstruction(s,p,{...next(0),x:b.x+5.25,z:b.z+2.35}),/Join/)
 assert.ok(!obstruction(s,p,{...b,def:tower.id},b))
 b.team=1
 assert.match(obstruction(s,p,next(0)),/Join/)
})
test('Protect winding water, bridges, deposits, ancient sites and volcanic cores across the footprint',()=>{
 const {s}=fixture(),m=s.map
 const b={x:130,z:65,angle:Math.PI/2,span:5.6,def:stone.id}
 assert.ok(!obstruction(s,p,b))
 m.river=z=>135-Math.max(0,4-Math.abs(z-66.5)*4)
 assert.match(obstruction(s,p,b),/water/)
 m.river=()=>135;m.bridges=[65]
 assert.match(obstruction(s,p,b),/bridge/)
 m.bridges=[]
 const t={x:131.3,z:66.4,r:.25}
 s.nodes.push({...t,type:'iron',amount:3})
 assert.match(obstruction(s,p,b),/resources/)
 s.nodes[0].amount=0;s.sites.push(t)
 assert.match(obstruction(s,p,b),/ancient/)
 s.sites[0].salvage=true;m.volcanoes=[{...t,core:1}]
 assert.match(obstruction(s,p,b),/crater/)
})
test('A road accepts only a centred friendly gateway and remains passable on the navigation grid',()=>{
 const {s,add}=fixture(),a={x:25,z:9},b={x:25,z:41}
 const road=roadPlan(s,p,'earth',a,b)
 assert.ok(!road.issue)
 s.roads=[road]
 const w={x:25,z:25,angle:0,span:5.6,def:stone.id}
 assert.match(obstruction(s,p,w),/road/)
 assert.match(obstruction(s,p,{...w,def:gate.id,x:26.15}),/road/)
 const g={...w,def:gate.id}
 assert.ok(!obstruction(s,p,g))
 const built=add(g)
 const soldier={kind:'u',def:items.find(i=>i.s==='warriors').id,team:0,...a}
 const slots=[{unit:soldier,x:0,z:0}]
 assert.ok(formationGround(s,slots)(25,25))
 assert.ok(!contactBlocker(s,soldier,b))
 built.locked=true
 assert.ok(!formationGround(s,slots)(25,25))
 assert.equal(contactBlocker(s,{...soldier,team:1},b),built)
})
test('Road rights of way are the same in either construction order, including pending tower footprints',()=>{
 const {s,add}=fixture(),w=add()
 const a={x:25,z:15},b={x:25,z:35}
 for(const surface of ['earth','timber','stone']){
  assert.match(roadPlan(s,p,surface,a,b).issue,/gate/)
  w.def=gate.id
  assert.ok(!roadPlan(s,p,surface,a,b).issue)
  w.locked=true
  assert.match(roadPlan(s,p,surface,a,b).issue,/gate/)
  w.locked=false
  assert.match(roadPlan(s,p,surface,{x:26.3,z:15},{x:26.3,z:35}).issue,/centre/)
  w.def=stone.id
 }
 const left={x:20,z:27},right={x:30,z:27}
 assert.ok(!roadPlan(s,p,'earth',left,right).issue)
 w.wallWork={def:tower.id}
 assert.ok(roadPlan(s,p,'earth',left,right).issue)
})
test('At a short inside corner, reach and leave the chosen gate via the adjoining tower ladder',()=>{
 const unit=items.find(i=>i.s==='warriors'&&!i.horse)
 for(const angle of [0,.38,Math.PI/4]){
  const {s,add}=fixture(),corner={x:22,z:22,angle},next=angle+Math.PI/2
  const destination=add({...at(corner,2),span:4,def:gate.id,angle})
  const access=add({...at(corner,0,2.8),def:tower.id,angle:next})
  const u=add({...at(corner,3,7),def:unit.id,kind:'u',hp:100,atk:5,spd:3.2,r:.46,task:'move'})
  s.time=0
  const tick=()=>{s.time+=.1;wallTick(s,p,u,.1,walk)}
  assert.ok(postUnit(s,u,destination))
  assert.equal(garrison(s,destination).length,1)
  assert.equal(garrison(s,access).length,0)
  for(let n=0;n<150&&u.phase!=='watch';n++){
   tick()
   if(u.phase==='rise')assert.equal(u.wallAt,access.id)
  }
  assert.equal(u.phase,'watch')
  assert.equal(u.wallAt,destination.id)
  assert.ok(leaveWall(s,u,null))
  assert.equal(garrison(s,destination).length,0)
  for(let n=0;n<150&&u.post;n++)tick()
  assert.ok(!u.post&&!u.route&&!u.wallAt&&!u.lift)
  near(dist(u,ladder(access)),0)
 }
})
test('A steep hillside permits only a matching rebuild, with new obstacles still checked',()=>{
 const {s,add}=fixture(),b={x:22,z:20,angle:0,def:stone.id,span:6}
 s.map.land=x=>x*.5
 assert.match(obstruction(s,p,b),/steep/)
 add({...b,kind:'ruin',dead:true,hp:0})
 assert.ok(!obstruction(s,p,b))
 assert.match(obstruction(s,p,{...b,x:22.3}),/steep/)
 assert.match(obstruction(s,p,{...b,def:tower.id}),/steep/)
 s.nodes=[{type:'gold',amount:3,r:.6,x:22,z:20}]
 assert.match(obstruction(s,p,b),/resources/)
})
