import {shieldKit} from './shield-kit.js'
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
export function wallSlots(shields,support,tier){
 if(!tier)return []
 const width=tier===1?Math.min(shields,12):Math.max(3,Math.ceil(Math.sqrt(shields*(tier===2?1.7:1.28))))
 const slots=[]
 let row=0
 function ranks(count,back){
  const rows=Math.ceil(count/width)
  for(let j=0;j<rows;j++,row++){
   const cols=Math.floor(count/rows)+(j<count%rows?1:0)
   for(let i=0;i<cols;i++){
    const pose=back?'support':!row||tier===1?'front':
      tier===3&&i===0?'right':tier===3&&i===cols-1?'left':'roof'
    slots.push({x:(i-(cols-1)*.5)*.82,z:row*.94,pose})
   }
  }
 }
 ranks(shields,false)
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
export function planWall(group,draft={}){
 const {face,tier}=controls(draft),b=bearing(face),line=[],rear=[]
 const unique=new Set(group)
 let active=0
 for(const unit of unique){
  const kit=shieldKit(unit)
  if(unit?.wallOrder)active++
  if(!kit)continue
  const across=unit.x*Math.cos(b)+unit.z*Math.sin(b)
  ;(kit.shield?line:rear).push({unit,kit,across})
 }
 const info=strength(line.map(v=>v.kit),tier),slots=wallSlots(line.length,rear.length,info.tier)
 // Put polearms and heavy shields at the point of contact. Minimize
 // crossings within each rank without changing the selection order.
 const rank=v=>(v.kit.weapon==='spear'?4:v.kit.weapon==='blade'?2:0)+(v.kit.heavy?1:0)
 const byRank=(a,b)=>rank(b)-rank(a)||a.unit.id-b.unit.id
 line.sort(byRank);rear.sort(byRank)
 const roster=line.concat(rear)
 for(let j=0;j<slots.length;){
  let end=j+1
  while(end<slots.length&&slots[end].z===slots[j].z)end++
  const row=roster.slice(j,end).sort((a,b)=>a.across-b.across||a.unit.id-b.unit.id)
  for(const entry of row)slots[j++].unit=entry.unit
 }
 return {...info,selected:unique.size,support:rear.length,active,slots}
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
 delete u.wallOrder;delete u.wallAtSlot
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
 const origin=point||centre(slots.map(o=>o.unit))
 if(!Number.isFinite(origin.x+origin.z)||origin.x<0||origin.z<0||origin.x>s.map.size||origin.z>s.map.size)return
 const clear=formationGround(s,slots)
 // Search concentric rings, leaving the shape intact near a building.
 // A picked destination may only shift a short distance.
 for(let d=0;d<=(nearby?14:2);d++){
  const n=d?d*8:1
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,x=origin.x+d*Math.cos(a),z=origin.z+d*Math.sin(a)
   if(clear(x,z))return {x,z,slots}
  }
 }
}
function assign(s,w,spot){
 w.x=spot.x;w.z=spot.z;w.ready=0
 w.ids=spot.slots.map(({unit:u,pose,x,z})=>{
  delete u.stoodDown;clearBonus(u);s.paths.delete(u.id)
  u.wallOrder=w.id;u.task='brace';u.enemy=0;u.wallAtSlot=false
  u.goal={x:w.x+x,z:w.z+z,face:Math.PI-bearing(w.face),pose}
  return u.id
 })
 w.signature=signature(w.ids.map(id=>s.index.get(id)))
}
function signature(units){
 return units.map(u=>{
  const k=shieldKit(u)
  return [u.id,+k.shield,+k.heavy,k.weapon].join('/')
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
export function updateWalls(s){
 if(!s.shieldWalls?.length)return
 s.shieldWalls=s.shieldWalls.filter(w=>{
  const units=[]
  for(const id of w.ids){
   const u=s.index.get(id)
   if(u?.wallOrder!==w.id)continue
   if(u.team!==0||u.task!=='brace'||!u.goal||!shieldKit(u)){leaveShieldWall(u);continue}
   units.push(u)
  }
  if(units.length!==w.ids.length||w.signature!==signature(units)){
   const plan=planWall(units,w)
   const spot=plan.tier&&place(s,plan,w,w,true)
   if(!spot){
    for(const u of units)leaveShieldWall(u)
    return false
   }
   assign(s,w,spot)
  }
  joinRanks(w,units)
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
