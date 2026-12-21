import {isStone} from './stones.js'
import {items} from './world.js'
import {canPack} from './treasure.js'
import {fitShip,isLongship} from './longships.js'
import {bankSpot} from './foraging.js'

// Equipment era changes on modernization. Service only advances when the
// soldier's realm moves into a new era, including while the soldier is at sea.
export function ages(u){
 if(!canPack(u)||u.royal)return false
 const i=items[u.def]
 return !i.civ&&i.role!=='musician'&&i.n!=='Sovereign'&&(u.atk??parseFloat(i.m.Attack))>0
}
export const immortal=u=>!!u?.bag?.some(isStone)

function* soldiers(s,p){
 for(const u of s.things){
  if(u.team!==p.id||u.kind!=='u'||u.dead||!(u.hp>0))continue
  if(isLongship(u)){
   for(const v of u.cargo||[])if(v.team===p.id&&!v.dead&&v.hp>0&&ages(v))yield [v,u]
  }else if(!u.embarked&&ages(u))yield [u,null]
 }
}

export function due(s,p){
 let deaths=0
 for(const [u] of soldiers(s,p))if(u.service>=1&&!immortal(u))deaths++
 return deaths
}

export function advanceService(s,p,destroy){
 // Snapshot deaths before adding passengers back to the world as corpses.
 const expired=[]
 for(const [u,ship] of soldiers(s,p)){
  u.service=(u.service??0)+1
  if(u.service>=2&&!immortal(u))expired.push([u,ship])
 }
 return expireUnits(s,p,expired,destroy)
}

// Resolve noncombat deaths through the same cleanup for service and hunger.
export function expireUnits(s,p,expired,destroy){
 if(!expired.length)return 0
 const ids=new Set(),ships=new Set()
 for(const [u,ship] of expired){
  ids.add(u.id)
  if(ship){
   ships.add(ship)
   delete u.embarked
   // The crew leaves belongings on the nearer bank where land units can
   // recover them from a boat that has moved since embarkation.
   const bank=s.map?.wet?.(ship.x,ship.z)?bankSpot(s,{z:ship.z,side:ship.x<s.map.river(ship.z)?-1:1}):ship
   u.x=u.oldX=bank.x;u.z=u.oldZ=bank.z
   s.things.push(u);s.index.set(u.id,u)
  }
  s.paths?.delete(u.id)
  Object.assign(u,{task:'idle',action:'idle',path:null,goal:null,target:0,enemy:0,
   mark:0,resume:null,up:0,windTarget:0,volleyTargets:null,recoverUntil:0})
  delete u.detail;delete u.tradeOrder
  // Use the ordinary death path for equipment drops, mounts and wall slots.
  destroy(s,u)
 }
 for(const ship of ships){
  ship.cargo=ship.cargo.filter(v=>!ids.has(v.id))
  fitShip(s,p,ship)
 }
 for(const v of s.things){
  if(!(v.hp>0))continue
  if(ids.has(v.enemy))v.enemy=0
  if(ids.has(v.windTarget)){v.windTarget=0;v.volleyTargets=null;v.cd=0;v.recoverUntil=0}
  if(ids.has(v.mark))v.mark=0
  if(ids.has(v.target)){
   v.target=0;v.path=null;s.paths?.delete(v.id)
   if(v.task==='attack'){v.task='idle';v.action='idle';v.goal=null}
  }
 }
 if(s.parties)for(const run of s.parties){
  run.units=run.units.filter(id=>!ids.has(id))
  if(run.job==='treat')run.sites=run.sites.filter(id=>!ids.has(id))
 }
 if(p.command?.ids)p.command.ids=p.command.ids.filter(id=>!ids.has(id))
 return expired.length
}
