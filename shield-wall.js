import {shieldKit} from './shield-kit.js'
import {items} from './world.js'
import {marchRanks} from './shield-march.js'
import {centre} from './formations.js'
import {formationGround} from './nav.js'

export const wallNames=['Shield Wall','Line','Canopy','Testudo']
const threshold=[0,2,6,12]
const level=n=>n>=12?3:n>=6?2:n>=2?1:0
const bearing=face=>(face-1)*Math.PI/4
const controls=draft=>({
 face:Number.isInteger(draft.face)&&draft.face>=1&&draft.face<=8?draft.face:1,
 tier:[1,2,3].includes(draft.tier)?draft.tier:0,
 style:['legion','round','kite'].includes(draft.style)?draft.style:'legion'
})

// North is -Z on the map. A model looks along local +Z, so when it looks
// north its positive X axis is on the west side of the diagram.
const files=(shields,tier)=>tier===1?Math.min(shields,12):Math.max(3,Math.ceil(Math.sqrt(shields*(tier===2?1.7:1.28))))
const firstRank=(count,width)=>count?Math.ceil(count/Math.ceil(count/width)):0
const ranged=u=>(u.range??parseFloat(items[u.def].m.Range))>4
export function wallSlots(shields,support,tier,width=files(shields,tier),front=firstRank(shields,width)){
 if(!tier||!shields)return []
 const slots=[]
 let row=0
 function rank(cols,back){
  for(let i=0;i<cols;i++){
   const pose=back?'support':!row||tier===1?'front':
     tier===3&&i===0?'right':tier===3&&i===cols-1?'left':'roof'
   slots.push({x:(i-(cols-1)*.5)*.82,z:row*.94,pose})
  }
  row++
 }
 function ranks(count,back){
  const rows=Math.ceil(count/width)
  for(let j=0;j<rows;j++)rank(Math.floor(count/rows)+(j<count%rows?1:0),back)
 }
 // Keep the leading files intact when a casualty changes the automatic
 // tier. Compact reserves from the back instead of stretching the front.
 rank(front,false)
 ranks(shields-front,false)
 ranks(support,true)
 const mid=(row-1)*.47
 for(const slot of slots)slot.z-=mid
 return slots
}
function strength(kits,cap){
 const shields=kits.length,maxTier=level(shields),tier=Math.min(cap||3,maxTier)
 let spears=0,blades=0,heavy=0
 for(const k of kits){
  if(k.weapon==='spear')spears++
  if(k.weapon==='blade')blades++
  if(k.heavy)heavy++
 }
 const mix=(spears?1:0)+(blades?1:0)+(spears&&blades?1:0)+(heavy*2>=shields?1:0)
 const extra=Math.min(10,Math.max(0,shields-threshold[tier])*2+mix)
 const protection=tier?[0,20,35,50][tier]+extra:0
 const damage=tier?[0,5,9,12][tier]+Math.round(extra*(tier===2?.2:.3)):0
 return {shields,spears,blades,heavy,maxTier,tier,protection,damage}
}
// Keep surviving soldiers in their files. Fill each gap with the nearest
// shield in the next rank, then fill that soldier's vacancy the same way.
function fillRank(row,roster,depth){
 const remaining=new Set(roster)
 const limit=roster[row.length-1].priority
 for(const v of roster){
  if(v.priority>limit||Math.abs(v.depth-depth)>1e-5)continue
  const slot=row.find(t=>Math.abs(t.x-v.across)<1e-5)
  if(slot&&!slot.unit){slot.unit=v.unit;remaining.delete(v)}
 }
 for(const slot of row)if(!slot.unit){
  // The roster is already sorted by role and old rank. Only ties in
  // that rank compete for the same file.
  let best
  for(const entry of remaining){
   if(best&&(entry.priority!==best.priority||entry.depth>best.depth+1e-5))break
   if(!best||Math.abs(entry.across-slot.x)<Math.abs(best.across-slot.x)-1e-5)best=entry
  }
  slot.unit=best.unit;remaining.delete(best)
 }
 return [...remaining]
}
export function planWall(group,draft={},current=null){
 const {face,tier}=controls(draft),b=bearing(face),c=Math.cos(b),r=Math.sin(b)
 const unique=new Set(group),kits=[]
 let active=0,melee=0,roster=[]
 for(const unit of unique){
  const kit=shieldKit(unit)
  if(unit?.wallOrder)active++
  if(!kit)continue
  if(kit.shield)kits.push(kit)
  const shooter=ranged(unit)
  if(!shooter)melee++
  const x=current?unit.goal.x-current.x:unit.x,z=current?unit.goal.z-current.z:unit.z
  const priority=(shooter?2:0)+(kit.shield?0:1)
  const rank=(kit.weapon==='spear'?4:kit.weapon==='blade'?2:0)+(kit.heavy?1:0)
  roster.push({unit,priority,rank,across:x*c+z*r,depth:z*c-x*r})
 }
 const info=strength(kits,tier),count=info.shields,support=roster.length-count
 const width=current?.rankWidth||files(count,info.tier)
 const nominal=current?.frontWidth||firstRank(count,width)
 const front=Math.min(nominal,count,melee||count)
 const slots=wallSlots(count,support,info.tier,width,front)
 // Shielded archers still contribute protection. They shoot from behind
 // melee troops even when wearing a heavy shield or carrying a sidearm.
 roster.sort((a,b)=>a.priority-b.priority||(current?Math.round((a.depth-b.depth)/.94):b.rank-a.rank)||a.unit.id-b.unit.id)
 for(let j=0;j<slots.length;){
  let end=j+1
  while(end<slots.length&&slots[end].z===slots[j].z)end++
  if(current?.frontWidth===front&&end<slots.length){
   // The centre may shift as the rear rank contracts. Measure old ranks
   // from the leading edge, which stays fixed while replacements arrive.
   const depth=current.frontZ+slots[j].z-slots[0].z
   roster=fillRank(slots.slice(j,end),roster,depth)
  }else{
   const row=roster.splice(0,end-j).sort((a,b)=>a.across-b.across||a.unit.id-b.unit.id)
   row.forEach((v,k)=>slots[j+k].unit=v.unit)
  }
  j=end
 }
 return {...info,selected:unique.size,support,active,slots,rankWidth:width,frontWidth:front}
}

export function projectWall(slots,face){
 const a=bearing(face),c=Math.cos(a),r=Math.sin(a)
 return slots.map(({x,z,pose,unit})=>({x:x*c-z*r,z:x*r+z*c,pose,unit}))
}
function clearBonus(u){
 delete u.wallPose;delete u.wallTier;delete u.wallDamage;delete u.wallProtection;delete u.wallStyle
}
export function leaveShieldWall(u){
 if(!u.wallOrder)return
 clearBonus(u)
 delete u.wallOrder;delete u.wallAtSlot;delete u.wallFront;delete u.wallMarch;delete u.wallTravel
 if(u.task==='brace'){
  u.task='idle';u.goal=null;u.enemy=0;u.action='idle'
 }
}
export function breakWall(s,group){
 let count=0
 for(const u of group)if(u.wallOrder&&u.team===0&&s.index.get(u.id)===u){
  leaveShieldWall(u);s.paths.delete(u.id);count++
 }
 if(count)updateWalls(s)
 return {count,note:count?'Shield Wall released · '+count:'No active shield wall selected'}
}

function place(s,plan,options,point,nearby){
 const slots=projectWall(plan.slots,options.face)
 const frontZ=plan.slots[0].z
 let origin=point||centre(slots.map(o=>o.unit))
 if(Number.isFinite(options.frontZ)){
  const shift=options.frontZ-frontZ,a=bearing(options.face)
  origin={x:origin.x-shift*Math.sin(a),z:origin.z+shift*Math.cos(a)}
 }
 if(!Number.isFinite(origin.x+origin.z)||origin.x<0||origin.z<0||origin.x>s.map.size||origin.z>s.map.size)return
 const clear=formationGround(s,slots)
 // Search concentric rings, leaving the shape intact near a building.
 // A picked destination may only shift a short distance.
 for(let d=0;d<=(nearby?14:2);d++){
  const n=d?d*8:1
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,x=origin.x+d*Math.cos(a),z=origin.z+d*Math.sin(a)
   if(clear(x,z))return {x,z,slots,frontZ,frontWidth:plan.frontWidth,rankWidth:plan.rankWidth}
  }
 }
}
function assign(s,w,spot){
 w.x=spot.x;w.z=spot.z;w.ready=0
 w.frontWidth=spot.frontWidth;w.rankWidth=spot.rankWidth;w.frontZ=spot.frontZ
 w.ids=spot.slots.map(({unit:u,pose,x,z},index)=>{
  if(ranged(u)||!shieldKit(u).shield)pose='support'
  const goal={x:w.x+x,z:w.z+z,face:Math.PI-bearing(w.face),pose}
  const stays=u.wallOrder===w.id&&u.wallAtSlot&&Math.hypot(u.x-goal.x,u.z-goal.z)<1e-5
  delete u.stoodDown;clearBonus(u);s.paths.delete(u.id)
  u.wallOrder=w.id;u.task='brace';u.wallAtSlot=!!stays
  u.wallFront=index<w.frontWidth&&!ranged(u)
  if(stays){goal.x=u.x;goal.z=u.z}
  else u.enemy=0
  u.goal=goal
  return u.id
 })
 w.signature=signature(w.ids.map(id=>s.index.get(id)))
}
function signature(units){
 return units.map(u=>{
  const k=shieldKit(u)
  return [u.id,+k.shield,+k.heavy,k.weapon,+ranged(u)].join('/')
 }).join(',')
}

export function deployWall(s,group,draft,point,stop){
 const options=controls(draft)
 const plan=planWall(group.filter(u=>u?.team===0&&s.index.get(u.id)===u),options)
 if(s.result||s.players[0].dead||!plan.tier)return {count:0,note:'Select at least two shield bearers on foot'}
 if(options.tier>plan.maxTier)return {count:0,note:'Need '+threshold[options.tier]+' shield bearers'}
 const spot=place(s,plan,options,point,!point)
 if(!spot)return {count:0,note:'No clear ground for the wall · Choose another position'}
 const units=plan.slots.map(o=>o.unit)
 stop(s,units,null)
 const w={...options,id:s.wallSequence=(s.wallSequence||0)+1}
 assign(s,w,spot)
 ;(s.shieldWalls??=[]).push(w)
 updateWalls(s)
 return {count:units.length,x:w.x,z:w.z,note:wallNames[plan.tier]+' · '+plan.shields+' shields · '+plan.support+' support'}
}

// Only adjacent soldiers in position share a bonus. A soldier on the
// opposite bank, still marching or detached from the ranks gets none.
function joinRanks(w,units){
 // Settled ranks are rigid. Reuse their bonuses until a soldier moves,
 // their loadout changes or their order is replaced.
 const aligned=units.every(u=>u.wallAtSlot&&u.x===u.goal.x&&u.z===u.goal.z)
 if(aligned&&w.ready===units.length&&units.every(u=>u.wallTier))return
 const ready=new Set()
 for(const u of units){
  clearBonus(u)
  if(u.wallAtSlot&&u.goal&&Math.hypot(u.x-u.goal.x,u.z-u.goal.z)<.22)ready.add(u)
 }
 w.ready=ready.size
 while(ready.size){
  const first=ready.values().next().value
  const part=aligned?units:[first]
  if(aligned)ready.clear()
  else ready.delete(first)
  if(!aligned)for(const u of part){
   for(const v of ready)if((v.x-u.x)**2+(v.z-u.z)**2<=1.28){
    part.push(v);ready.delete(v)
   }
  }
  const kits=part.map(shieldKit).filter(k=>k.shield)
  const {tier,protection,damage}=strength(kits,w.tier)
  if(!tier)continue
  for(const u of part){
   u.wallTier=tier;u.wallDamage=damage;u.wallProtection=protection;u.wallStyle=w.style
   const pose=u.goal.pose
   u.wallPose=pose==='support'?pose:tier===1?'front':tier===2&&pose!=='front'?'roof':pose
  }
 }
}
export function updateWalls(s,dt=0,canFight){
 if(!s.shieldWalls?.length)return
 s.shieldWalls=s.shieldWalls.filter(w=>{
  let units=[]
  for(const id of w.ids){
   const u=s.index.get(id)
   if(u?.wallOrder!==w.id)continue
   if(u.team!==0||u.task!=='brace'||!u.goal||!shieldKit(u)){leaveShieldWall(u);continue}
   units.push(u)
  }
  if(units.length!==w.ids.length||w.signature!==signature(units)){
   const plan=planWall(units,w,w)
   const spot=plan.tier&&place(s,plan,w,w,true)
   if(!spot){
    for(const u of units)leaveShieldWall(u)
    return false
   }
   assign(s,w,spot)
   units=spot.slots.map(slot=>slot.unit)
  }
  joinRanks(w,units)
  marchRanks(s,w,units,dt,canFight)
  return true
 })
}

// Defense always uses the ordered bearing, even while a soldier is striking.
// Use launch coordinates for missiles so moving the archer cannot change
// which side is hit in flight. Standard armour remains active everywhere.
export function wallGuard(v,u,shot){
 if(!v.wallTier||!v.wallProtection||v.task!=='brace')return 0
 const origin=shot?.ranged?shot:u
 const dx=(origin.x??u.x)-v.x,dz=(origin.z??u.z)-v.z,d=Math.hypot(dx,dz)
 if(!d)return 0
 const a=v.goal?.face??v.angle
 const dot=(dx*Math.sin(a)+dz*Math.cos(a))/d
 if(dot<=-Math.SQRT1_2+1e-8)return 0
 if(shot?.ranged&&!shot.bullet)return v.wallTier>=2?v.wallProtection/100:0
 return dot>=Math.SQRT1_2-1e-8||v.wallTier===3?v.wallProtection/100:0
}
