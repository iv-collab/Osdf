import {royalRefuge,dist} from './world.js'
import {alive} from './realm.js'
import {at} from './walls.js'
import {accessCell,walk} from './nav.js'
import {crater} from './caldera.js'

export const isRefuge=b=>b?.kind==='b'&&b.def===royalRefuge.id
const ready=(s,p,b)=>isRefuge(b)&&b.team===p.id&&b.hp>0&&!b.site&&!b.dead&&s.index.get(b.id)===b
export function shelterOf(s,p){
 const u=p&&alive(s,p),b=u?.refuge&&s.index.get(u.refuge)
 return ready(s,p,b)&&b.sheltering===u.id?b:null
}

// The steps face local +Z. Aim for the centre of the one-metre lane at
// the foot of the stairs. A side step accommodates diagonal pathing cells.
function doorway(s,u,b,leaving=false){
 const zone=leaving?0:accessCell(s,u.team,u.x,u.z)
 let crowded
 for(const x of [0,-.55,.55,-1.1,1.1]){
  const pos=at(b,x,3.5),cell=accessCell(s,u.team,pos.x,pos.z)
  if(!cell||zone&&zone!==cell||s.map.wet(pos.x,pos.z)||crater(s.map,pos.x,pos.z,u.r))continue
  if(!leaving||!s.things.some(v=>v!==u&&v.kind==='u'&&!v.hidden&&!v.lift&&v.hp>0&&dist(v,pos)<v.r+u.r))return pos
  crowded??=pos
 }
 // Troops can move aside. A blocked cell or river is never a valid exit.
 return crowded
}

export function approachRefuge(s,p,b,task){
 if(!p||s.players[p.id]!==p||p.dead||p.split||s.result||!ready(s,p,b))return 'Choose a finished Royal refuge of your own'
 const u=alive(s,p)
 if(!u?.royal||u.team!==p.id)return 'No living ruler'
 if(u.refuge||b.sheltering)return 'The ruler is already sheltered'
 if(u.hidden||u.embarked||u.fall||u.post||u.up)return 'The ruler is unavailable'
 const door=doorway(s,u,b)
 if(!door)return 'No route to the refuge · Check gates and paths'
 task(u,'refuge',b)
 u.door=door
 s.paths.delete(u.id)
}

function enter(s,u,b){
 // Old fire-arrow ticks must not backlog and hit the ruler on exit.
 if(u.aimBurnNext!=null){
  delete u.aimBurnNext;delete u.aimBurnUntil;delete u.aimBurnSource;delete u.aimBurnTeam
 }
 b.sheltering=u.id
 u.refuge=b.id;u.hidden=true
 u.x=u.oldX=b.x;u.z=u.oldZ=b.z
 s.paths.delete(u.id)
}

function leave(s,u,b,door){
 if(b?.sheltering===u.id)delete b.sheltering
 delete u.refuge;delete u.hidden
 if(door){
  u.x=u.oldX=door.x;u.z=u.oldZ=door.z
  u.angle=b.angle||0
 }
 s.paths.delete(u.id)
}

export function releaseRuler(s,p,b){
 if(!p||s.players[p.id]!==p||p.dead||p.split||s.result||!b||shelterOf(s,p)!==b)return 'No ruler sheltered here'
 const u=alive(s,p),door=doorway(s,u,b,true)
 if(!door)return 'Clear the refuge entrance first'
 leave(s,u,b,door)
}

export function refugeTick(s,p,u,dt,task,message){
 const b=s.index.get(u.target)
 const door=ready(s,p,b)&&p.court.lord===u.id&&u.royal&&!b.sheltering&&doorway(s,u,b)
 if(!door){
  task(u,'idle');s.paths.delete(u.id)
  if(!p.id)message(s,'Refuge unavailable · Check gates and paths')
  return
 }
 u.enemy=0
 if(!u.door||dist(door,u.door)>.01)u.door=door
 walk(s,p,u,u.door,dt,.42)
 // A terrain projection can finish a walk short of the actual doorway.
 if(dist(u,u.door)>.45)return
 task(u,'idle')
 enter(s,u,b)
 if(!p.id)message(s,'Ruler sheltered in the Royal refuge')
}

// Release the actual occupant on collapse. If all doors are blocked,
// the fallen building's own cleared footprint is safe to stand on.
// Conversely, a ruler lost to starvation must leave no occupied marker.
export function breakShelter(s,v,message){
 if(v.refuge){
  const b=s.index.get(v.refuge)
  leave(s,v,b,b&&doorway(s,v,b,true))
 }else if(v.sheltering){
  const u=s.index.get(v.sheltering)
  if(u?.refuge===v.id){
   leave(s,u,v,doorway(s,u,v,true)||v)
   if(!u.team)message(s,'Refuge destroyed · Your ruler is exposed')
  }
  delete v.sheltering
 }
}

// The ruler's saved reservation is authoritative. Never revive a ruler
// or let a stale ID leave one invisible after a building was removed.
export function restoreRefuges(s){
 for(const b of s.things)if(b.sheltering)delete b.sheltering
 for(const u of s.things)if(u.refuge){
  const b=s.index.get(u.refuge),p=s.players[u.team]
  if(p&&!p.dead&&u.royal&&alive(s,p)===u&&ready(s,p,b))enter(s,u,b)
  else leave(s,u,b)
 }
}
