import {contactBlocker} from './nav.js'
import {rangedTarget,reachOf} from './combat.js'
import {dist} from './world.js'

function exposed(s,u,v,canFight){
 return v.kind==='u'&&v.team!==u.team&&v.hp>0&&!v.gone&&!v.dead&&!v.embarked&&!v.hidden&&
  !s.players[v.team]?.dead&&s.index.get(v.id)===v&&canFight(s,u,v)
}

// March and combat share the same contact test. An enemy behind a wall or
// outside the forward half of the line must neither stop it nor take a hit.
export function frontContact(s,u,canFight){
 if(!u.wallFront||!u.wallAtSlot||u.range>4||!u.atk)return null
 const sx=Math.sin(u.goal.face),sz=Math.cos(u.goal.face)
 let target=null,best=Infinity
 for(const v of s.things){
  if(v.team===u.team||v.kind!=='u'||v.rampart||v.lift>1.1)continue
  const dx=v.x-u.x,dz=v.z-u.z,reach=u.range+u.r+v.r,d2=dx*dx+dz*dz
  if(d2>reach*reach||sx*dx+sz*dz< -1e-8||!exposed(s,u,v,canFight)||contactBlocker(s,u,v))continue
  if(v.id===u.enemy)return v // Finish a swing even if another foe moves nearer.
  if(d2<best){best=d2;target=v}
 }
 return target
}

// Friendly shields do not obstruct arrows and a defender atop a hostile wall
// is exposed. Mira's Volley uses the same line of fire while she is braced.
export function clearWallShot(s,u,v){
 const wall=contactBlocker(s,u,v)
 return !wall||v.lift>1.1&&v.wallAt===wall.id
}

// Use the normal counter, weather, drill and missile-priority rules.
export function supportTarget(s,p,u,canFight){
 const current=s.index.get(u.enemy)
 if(!current&&(s.tick+u.id)%5!==0)return null
 const visible=(s,u,v)=>exposed(s,u,v,canFight)&&clearWallShot(s,u,v)
 if(current&&visible(s,u,current)&&dist(u,current)-u.r-current.r<=reachOf(u,p,s.w,Math.sign(current.x-u.x),s.time))return current
 return rangedTarget(s,p,u,visible,true)
}
