import {B,items,rand,clamp,dist,elites,dorian,rankSteps} from './world.js'
import {mint,wares,xpSteps} from './treasure.js'
import {vents} from './caldera.js'

const houses=[
 ['Dawnspire','Edric the Unbroken','#d19533','Sun'],
 ['Ironmere','Roderic Blacktide','#3179b4','Tide'],
 ['Thornwatch','Oren of the Briar','#3c9961','Briar'],
 ['Ashenfell','Alaric Emberhand','#994685','Ember']
]
const radius=6.2
const longbow=items.find(i=>i.n==='Longbowman')
const away=(p,v)=>Math.max(Math.abs(p.x-v.x),Math.abs(p.z-v.z))
const ground=[[-4.7,7.7],[-2.35,7.7],[2.35,7.7],[4.7,7.7],[0,8]]
const towers=[[-4,-4,7],[4,-4,7],[-4,4,6],[4,4,6],[-4,0,4.5],[4,0,4.5]]

// Clip a lane against the expanded footprint. A diagonal road must miss the
// corners of the keep as well as the centre of its gate.
function crosses(p,paths,r){
 for(const [a,b,width] of paths){
  const gap=r+width+.35
  let lo=0,hi=1
  for(const key of ['x','z']){
   const d=b[key]-a[key],c=p[key]-a[key]
   if(!d){if(Math.abs(c)>gap)hi=-1;continue}
   lo=Math.max(lo,(c-Math.sign(d)*gap)/d)
   hi=Math.min(hi,(c+Math.sign(d)*gap)/d)
  }
  if(lo<=hi)return true
 }
 return false
}
function dry(m,p,r){
 for(let z=p.z-r;z<=p.z+r+2;z+=.75){
  if(Math.abs(p.x-m.river(z))<=m.half(z)+r+1.4)return false
 }
 return !m.bridges.some(z=>Math.abs(p.z-z)<r+3.5&&Math.abs(p.x-m.river(z))<m.half(z)+r+6)
}
function plots(s,rng,count){
 const m=s.map,n=m.size,paths=[...m.routes,...s.roads.map(v=>[v.a,v.b,v.width])]
 const starts=m.bases,peaks=vents(m),sites=s.sites||[]
 const taken=s.things.filter(v=>v.hp>0)
 const slots=[],bins=new Map(),stride=Math.ceil(n/16)+1
 const cell=p=>Math.floor(p.x/16)+stride*Math.floor(p.z/16)
 // Index deposits locally, including wandering wildlife. Do not remove any
 // trees, displace workers' harvest targets or consume the simulation RNG.
 for(const v of s.nodes)if(v.amount>0){
  const k=cell(v)
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(v)
 }
 function clear(p,r){
  const k=cell(p)
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   const list=bins.get(k+dz*stride+dx)
   if(list)for(const v of list)if(away(v,p)<r+v.r||ground.some(([x,z])=>(v.x-x-p.x)**2+(v.z-z-p.z)**2<(v.r+.85)**2))return false
  }
  return true
 }
 function valid(p,compact,replant=false){
  const r=compact?6.55:8.6
  if(starts.some(a=>dist(a,p)<(compact?26:34)))return false
  if(peaks.some(v=>dist(v,p)<v.r+12))return false
  if(s.towns.some(t=>Math.abs(t.x-p.x)<t.width/2+r+2&&Math.abs(t.z-p.z)<t.depth/2+r+2))return false
  if((!replant&&!clear(p,r))||!dry(m,p,r)||crosses(p,paths,r))return false
  if(sites.some(a=>away(a,p)<Math.max(4,a.r)+r+1))return false
  if(taken.some(v=>away(v,p)<Math.max(v.r,(v.span||0)*.5)+r+1.8))return false
  if(s.wild.some(v=>v.amount>0&&away(v,p)<v.r+r+1))return false
  return true
 }
 function choose(passes,compact,grid=false){
  const gap=compact?21:Math.min(180,n*.23)
  for(let k=0;k<passes&&slots.length<count;k++){
   const p=grid?{x:9+k%(n-18),z:9+Math.floor(k/(n-18))}:{x:10+rng()*(n-20),z:10+rng()*(n-20)}
   if(slots.every(v=>dist(v,p)>=gap)&&valid(p,compact))slots.push(p)
  }
 }
 choose(1600,false)
 choose(1600,true)
 if(n<=288)choose((n-18)**2,true,true)
 // Crowded small maps may contain no natural clearings. Use a sparse plot,
 // relocating only unworked resources to unobstructed ground nearby. Keep
 // IDs, amounts and types unchanged and verify all moves before committing.
 if(slots.length<count&&n===144){
  const resources=s.nodes.filter(v=>v.amount>0)
  const reserved=new Set(taken.flatMap(v=>[v.harvest,v.target]))
  const alternatives=[]
  for(let x=9;x<n-9;x+=1.5)for(let z=9;z<n-9;z+=1.5){
   const p={x,z}
   if(!valid(p,true,true))continue
   const moves=resources.filter(v=>away(v,p)<v.r+8.8)
   if(moves.some(v=>reserved.has(v.id)||v.species))continue
   const cost=moves.reduce((a,v)=>a+(v.type==='wood'?1:12),0)
   alternatives.push({p,cost})
  }
  alternatives.sort((a,b)=>a.cost-b.cost)
  for(const {p} of alternatives.slice(0,32)){
   if(slots.length===count)break
   if(slots.some(v=>dist(v,p)<21))continue
   const updates=[],moves=resources.filter(v=>away(v,p)<v.r+8.8)
   for(const v of moves){
    for(let k=0;k<400;k++){
     const a=k*2.399963,d=11+Math.sqrt(k)*1.6
     const q={x:p.x+d*Math.cos(a),z:p.z+d*Math.sin(a),r:v.r}
     if(q.x<4||q.z<4||q.x>n-4||q.z>n-4||!dry(m,q,q.r)||crosses(q,paths,q.r))continue
     if(away(p,q)<q.r+9||slots.some(t=>away(q,t)<q.r+9))continue
     if(peaks.some(t=>dist(q,t)<t.r+q.r+2)||sites.some(t=>dist(q,t)<t.r+q.r+1))continue
     if(s.towns.some(t=>Math.abs(t.x-q.x)<t.width/2+q.r+2&&Math.abs(t.z-q.z)<t.depth/2+q.r+2))continue
     if(taken.some(t=>away(t,q)<Math.max(t.r,(t.span||0)/2)+q.r+1))continue
     if(resources.some(t=>dist(q,t)<t.r+q.r+.1)||updates.some(t=>dist(q,t.q)<t.q.r+q.r+.1))continue
     updates.push({v,q});break
    }
    if(updates.at(-1)?.v!==v)break
   }
   if(moves.length!==updates.length)continue
   for(const {v,q} of updates)Object.assign(v,q)
   slots.push(p)
  }
 }
 return slots
}

function equip(s,u,level,quality,gear,talents,focusSkill){
 u.bag=[];u.worn={};u.packXP=xpSteps[level-1];u.talents={...talents};u.focusSkill=focusSkill
 for(const key of gear)u.worn[wares[key].slot]=mint(s,key,quality,level)
}
function found(s,spawn,q,house,index,rng){
 const [name,commander,color,crest]=houses[house]
 const style=[0,1,2,3].includes(s.cfg.strongholdStyle)?s.cfg.strongholdStyle:house
 const p={...q,id:-101-index,stronghold:true,name,nation:name,style,color,era:Math.max(3,s.cfg.era),
  court:{crown:false,edict:0,purse:0,lord:0,approval:75},stock:{food:0,wood:0,stone:0,iron:0,gold:0,faith:0,influence:0},
  mods:{},tech:[],landmarks:[],counts:{},hostile:[],dead:false,kills:0,lost:0,pop:0,queued:0,cap:30,garrison:[]}
 s.players[p.id]=p
 const keep=spawn(s,p,B[47],p.x,p.z)
 const hp=Number(s.cfg.strongholdHP)>0?clamp(Math.round(+s.cfg.strongholdHP),25000,50000):25000+Math.floor(rng()*25001)
 Object.assign(keep,{stronghold:true,style,r:radius,angle:0,hp,max:hp,nickname:name})
 p.keepId=keep.id
 function member(i,offset,nickname,hp,atk,kills){
  const [dx,dz]=offset,x=p.x+dx,z=p.z+dz,u=spawn(s,p,i,x,z)
  Object.assign(u,{nickname,livery:color,hp,max:hp,atk,kills,station:{x,z},angle:Math.atan2(dx,dz),task:'idle'})
  p.garrison.push(u.id)
  p.pop+=i.pop
  return u
 }
 towers.forEach((v,j)=>{
  const u=member(longbow,v,crest+' Archer '+(j+1),285,24,rankSteps[3])
  u.lift=u.oldLift=u.rampart=v[2];u.range=18;u.task='hold'
  equip(s,u,5,1,['bow','gloves'],{edge:3,fury:1,tempo:2},'fury')
 })
 ground.slice(0,4).forEach((v,j)=>{
  const u=member(elites[1],v,crest+' Warden '+(j+1),470,36,rankSteps[4])
  u.veteran=true
  equip(s,u,8,2,['hammer','mail','shield'],{wall:3,bastion:1,guard:3,rime:2,citadel:1,edge:2},'bastion')
 })
 const u=member(dorian,ground[4],commander,1250,58,rankSteps[5])
 u.hero=true;u.epic=true;p.heroId=u.id
 equip(s,u,12,3,['blade','helm','mail','shield','cloak','ring','ruby'],{wall:3,bastion:1,guard:3,rime:2,citadel:1,edge:3,fury:1,tempo:3,ember:2,trail:3,wind:1},'bastion')
 return p
}

// Level just the masonry. The apron blends back into the existing terrain,
// and survives capture and save/load even if every defender has fallen.
function terraces(m,holds){
 if(!holds.length||m.strongholdPads)return
 const height=m.height
 const pads=m.strongholdPads=holds.map(p=>({x:p.x,z:p.z,y:height(p.x,p.z)}))
 m.height=(x,z)=>{
  for(const a of pads){
   const d=Math.max(Math.abs(x-a.x),Math.abs(z-a.z))
   if(d>=7.8)continue
   const t=clamp((d-radius)/(7.8-radius),0,1)
   return a.y+(height(x,z)-a.y)*t*t*(3-2*t)
  }
  return height(x,z)
 }
 m.land=(x,z)=>m.bridge(x,z)?Math.max(.95,m.height(x,z)):m.height(x,z)
}

// Negative keys are not serialized with an array. Re-index the saved courts,
// never respawning defeated garrisons or touching a transferred unit.
export function initStrongholds(s,spawn){
 if(!s.players.length)return
 if(s.strongholds===undefined){
  const option=s.cfg.strongholdCount
  const count=clamp(option==='auto'?s.map.mapScale:Math.floor(Number(option)||0),0,4)
  const rng=rand((s.cfg.seed^0x9a83b37d)>>>0)
  const first=[0,1,2,3].includes(s.cfg.strongholdStyle)?s.cfg.strongholdStyle:Math.floor(rng()*4)
  s.strongholds=count?plots(s,rng,count).map((q,j)=>found(s,spawn,q,(first+j)%4,j,rng)):[]
 }
 for(const p of s.strongholds){
  s.players[p.id]=p
  s.map.bases[p.id]={x:p.x,z:p.z}
 }
 terraces(s.map,s.strongholds)
}
