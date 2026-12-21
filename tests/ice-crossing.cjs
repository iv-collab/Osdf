// Run from the game directory with node --test tests/ice-crossing.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const simulation=require('node:fs').readFileSync(path.join(root,'sim.js'),'utf8')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:root,contents:simulation+
  '\nexport {spawn,worker,items,walk,economy,fitShip,YEAR}'+
  '\nexport {embark} from "./longships.js"\nexport {onIce,thawIn} from "./ice.js"'},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,spawn,order,worker,items,walk,economy,fitShip,embark,YEAR,onIce,thawIn}=mod.exports
const cfg={mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:1,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}
const initial=saveData(start({...cfg}))
function fixture(tick=YEAR*10-1,front=0,json=initial){
 const data=JSON.parse(json)
 data.tick=tick;data.time=tick/10;data.cfg.front=front
 return attach(data)
}
const reload=s=>attach(JSON.parse(saveData(s)))
const item=n=>items.find(i=>i.n===n)
const pos=u=>[u.x,u.z]

test('a winter crossing takes the direct route off the bridge and reaches a safe bank',()=>{
 const s=fixture(4100),z=45,x=s.map.river(z),r=s.map.half(z)
 const u=spawn(s,s.players[0],worker,x-r-2,z)
 order(s,[u],{x:x+r+2,z})
 let crossed=false
 for(let j=0;j<210&&u.x<x+r+1;j++){
  step(s)
  if(onIce(s,u))crossed=true
 }
 assert.ok(crossed)
 assert.ok(u.x>x+r&&u.hp>0)
 assert.equal(onIce(s,u),false)
 assert.ok(Math.abs(u.z-z)<2)
})

test('snow to blizzard remains safe; a shifted calendar counts down across save and load',()=>{
 const s=fixture(739,405),z=45
 const u=spawn(s,s.players[0],worker,s.map.river(z),z)
 assert.equal(s.w.kind,'Snow')
 step(s)
 assert.equal(s.w.kind,'Blizzard')
 assert.ok(u.hp>0&&onIce(s,u))
 assert.equal(thawIn(s),61)
 const t=fixture(1349,405,saveData(s))
 assert.ok(Math.abs(thawIn(t)-.1)<1e-8)
 step(t)
 assert.equal(t.w.season,'Spring')
 assert.equal(thawIn(t),0)
 assert.equal(t.index.get(u.id).kind,'corpse')
 assert.deepEqual(t.iceLoss,{at:135,count:1})
})

test('thaw resolves before movement for every army, ignores health and wards and credits no kills',()=>{
 let s=fixture()
 const p=s.players[0],e=s.players[1],z=45,x=s.map.river(z),r=s.map.half(z)
 const hero=s.index.get(s.heroId),u=spawn(s,p,worker,x+r+.25,z)
 Object.assign(hero,{x,z,hp:100000,wardUntil:10000,bag:[{key:'immortal'}]})
 const rider=spawn(s,p,item('Horse archer'),x-3,z)
 assert.ok(rider.riding)
 const enemy=spawn(s,e,worker,x+4,z)
 const b=s.map.bridges[0],bridge=spawn(s,p,worker,s.map.river(b),b)
 const bank=spawn(s,p,worker,x+r+1,z)
 const ids=[u,hero,rider,enemy].map(v=>v.id)
 order(s,[u],{x:x+r+3,z});u.spd=100
 assert.ok([u,hero,rider,enemy].every(v=>onIce(s,v)))
 assert.ok(!onIce(s,bridge)&&!onIce(s,bank))
 const before=s.players.slice(0,2).map(p=>[p.lost,p.kills])
 const horses=s.horses.length
 s=reload(s)
 step(s)
 for(const id of ids){
  const v=s.index.get(id)
  assert.equal(v.kind,'corpse')
  assert.equal(v.hp,0)
  assert.equal(onIce(s,v),false)
 }
 assert.equal(s.horses.length,horses)
 assert.ok(s.index.get(bridge.id).hp>0&&s.index.get(bank.id).hp>0)
 assert.deepEqual(s.iceLoss,{at:YEAR,count:3})
 assert.ok(s.logs.some(l=>/3 units drowned/.test(l.msg)))
 assert.deepEqual(s.players.slice(0,2).map(p=>[p.lost,p.kills]),[[before[0][0]+3,before[0][1]],[before[1][0]+1,before[1][1]]])
 const t=reload(s)
 step(t)
 assert.deepEqual(t.iceLoss,s.iceLoss)
 assert.equal(t.players[0].lost,s.players[0].lost)
})

test('ice locks a ship and its sailing order, then frees it with passengers intact',()=>{
 let s=fixture(4049)
 const p=s.players[0],z=45,x=s.map.river(z)+s.map.half(z)
 const boat=spawn(s,p,item('Longship'),x-1.6,z),passenger=spawn(s,p,worker,x+1.5,z)
 boat.viking='ship';fitShip(s,p,boat)
 assert.equal(embark(s,boat,[passenger]),'')
 order(s,[boat],{x:s.map.river(z+12),z:z+12})
 const old=pos(boat)
 for(let i=0;i<30;i++)step(s)
 assert.equal(s.w.winter,true)
 assert.equal(walk(s,p,boat,boat,.1,1),false)
 assert.deepEqual(pos(boat),old)
 assert.equal(boat.task,'walk')
 assert.equal(onIce(s,boat),false)
 assert.equal(onIce(s,boat.cargo[0]),false)
 s=fixture(YEAR*10-1,0,saveData(s))
 const ship=s.index.get(boat.id)
 step(s)
 assert.notDeepEqual(pos(ship),old)
 assert.equal(ship.cargo[0].id,passenger.id)
 assert.ok(ship.cargo[0].hp>0&&ship.hp>0)
 assert.equal(s.iceLoss,undefined)
})

test('fishing and trade ships pause their work and earnings until thaw',()=>{
 const s=fixture(YEAR*10-6),p=s.players[0]
 const fish=s.wild.find(v=>v.species==='fish')
 const u=spawn(s,p,item('Fishing boat'),fish.x,fish.z)
 order(s,[u],fish)
 economy(s,p,false)
 const winter=p.inc.gold,amount=fish.amount
 const boat=spawn(s,p,item('Trade cog'),s.map.river(45),45)
 economy(s,p,false)
 assert.equal(p.inc.gold,winter)
 for(let j=0;j<5;j++)step(s)
 assert.equal(u.task,'gather')
 assert.equal(u.action,'idle')
 assert.equal(fish.amount,amount)
 step(s)
 assert.equal(u.task,'gather')
 assert.equal(u.action,'work')
 assert.ok(fish.amount<amount)
 economy(s,p,false)
 const spring=p.inc.gold
 boat.hp=0;economy(s,p,false)
 assert.equal(spring,p.inc.gold+1)
})

test('a winter order still on land reroutes over a bridge after spring begins',()=>{
 const s=fixture(YEAR*10-2),z=45,x=s.map.river(z),r=s.map.half(z)
 const u=spawn(s,s.players[0],worker,x-r-3,z)
 order(s,[u],{x:x+r+3,z})
 step(s)
 assert.equal(s.w.winter,true)
 let usedBridge=false
 for(let j=0;j<500&&u.x<x+r+1;j++){
  step(s)
  assert.ok(!onIce(s,u))
  if(s.map.bridge(u.x,u.z))usedBridge=true
 }
 assert.equal(usedBridge,true)
 assert.ok(u.x>x+r&&u.hp>0)
})

test('an enemy sovereign lost to the thaw ends regicide without a player loss or kill',()=>{
 const s=fixture(),z=45
 s.cfg.mode='regicide'
 const u=spawn(s,s.players[1],item('Sovereign'),s.map.river(z),z)
 const kills=s.players[0].kills
 step(s)
 assert.equal(u.kind,'corpse')
 assert.equal(s.result?.win,true)
 assert.equal(s.players[0].kills,kills)
 assert.equal(s.iceLoss,undefined)
})
