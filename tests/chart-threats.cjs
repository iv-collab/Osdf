const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {strike,B}\nexport {chartThreats} from "./field-map.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {chartThreats,B,start,strike}=mod.exports
const unit=(team,x,z)=>({kind:'u',hp:50,team,r:.75,x,z})
const building=(def,x,z)=>({kind:'b',hp:100,def:def.id,team:0,x,z,r:4,angle:0})
const fixture=(...things)=>({things,players:[{},{}],time:18})
const counts=s=>chartThreats(s).map(group=>group.length)

test('Map watches angled gate ends, wall faces and building edges to the exact metre',()=>{
 const gate={...building(B[45],48,48),angle:Math.PI/2,span:12}
 const wall={...building(B[44],90,110),span:6}
 const house=building(B[1],145,153)
 const byGate=unit(1,48,48+6+20.75),byWall=unit(1,90,110-1.05-20.75),byHouse=unit(1,145+14.75,153)
 const s=fixture(gate,wall,house,byGate,byWall,byHouse)
 assert.deepEqual(counts(s),[0,2,1])
 byGate.z+=.01;byWall.z-=.01;byHouse.x+=.01
 assert.deepEqual(counts(s),[0,0,0])
 byWall.z+=11;byHouse.x-=10;wall.hp=house.hp=0
 assert.deepEqual(counts(s),[0,0,0])
})

test('Map excludes neutral towns, paid allies, protected clans, hidden, embarked and dead units',()=>{
 const s=fixture(building(B[1],48,48),unit(0,49,49),unit(-1,49,49),unit(-3,48,48),
  {...unit(1,47,47),hidden:true},{...unit(1,47,47),embarked:true},{...unit(1,47,47),hp:0})
 const town=s.players[-1]={id:-1,town:true}
 const clan=s.players[-3]={id:-3,active:true,treaty:{until:21}}
 assert.deepEqual(counts(s),[0,0,0])
 town.contract={target:1,employer:0,phase:'March',ids:[55]}
 s.things.push({...unit(-1,47,47),hired:true,id:55})
 assert.deepEqual(counts(s),[0,0,0])
 s.time=21
 assert.deepEqual(counts(s),[0,0,1])
 clan.active=false
 town.contract.target=0;town.contract.employer=1
 assert.deepEqual(counts(s),[0,0,1])
 assert.equal(chartThreats(s)[2][0].id,55)
})

test('Overlapping walls and buildings count a hostile once per category',()=>{
 const s=fixture(building(B[1],42,50),building(B[1],44,47),building(B[45],48,49),building(B[44],48,45),unit(1,48,48))
 assert.deepEqual(counts(s),[0,1,1])
})

test('An actual ranged impact persists for six seconds at the target after a source disappears',()=>{
 const s=start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
  foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0})
 const unitFor=team=>s.things.find(u=>u.kind==='u'&&u.team===team&&!u.royal)
 const ours=unitFor(0),foe=unitFor(1)
 s.time=26
 strike(s,ours,foe,7,{ranged:true})
 assert.equal(chartThreats(s)[0].length,0)
 strike(s,foe,ours,7,{ranged:true})
 strike(s,foe,ours,8,{ranged:true})
 assert.equal(s.mapAttacks.length,1)
 const {x,z}=ours
 ours.x+=20;foe.hp=0;s.index.delete(foe.id)
 s.time=31.99
 assert.deepEqual(chartThreats(s)[0],[{id:foe.id,team:1,x,z,at:26,target:ours.id}])
 s.time=32
 assert.equal(chartThreats(s)[0].length,0)
})
