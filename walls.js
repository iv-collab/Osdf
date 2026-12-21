import {existingPlot,tooClose,pointGap,plotGap,crossesLot,corners,epsilon} from './plots.js'
import {terrainIssue,touchesNode} from './terrain-lots.js'
import {rangedFamily} from './ranged.js'
import {packStats} from './gear-bonus.js'
import {reachOf,rangedTarget} from './combat.js'
import {vents} from './caldera.js'
import {armsShop,B,items,dist,clamp} from './world.js'
const pieces=new Set([43,44,45,50,51,56].map(k=>B[k]))
export const isFort=i=>pieces.has(i)
export const isGate=i=>i===B[45]||i===B[56]
export const isLine=i=>i===B[43]||i===B[44]||i===B[50]
export const deckHeight=i=>i===B[43]||i===B[50]||i===B[56]?2.15:3.25
export const isWall=b=>b?.kind==='b'&&b.hp>0&&isFort(items[b.def])
const standardSpan=5.6
export const span=b=>b.span||standardSpan
export const isReady=b=>isWall(b)&&!b.site
const tower=b=>items[b.def]===B[51]||b.bastion===true
export const width=b=>b.bastion===true?2.05:tower(b)?1.95:items[b.def]===B[44]||items[b.def]===B[45]?1.2:1.05
// The old deck stays in service as a new tower's full lot is reserved.
export const wallPlot=b=>({x:b.x,z:b.z,w:span(b),d:b.wallWork?.def===B[51].id?3.9:2*width(b),angle:b.angle||0})
export function at(b,x,z=0){
 let c=Math.cos(b.angle),a=Math.sin(b.angle)
 return {x:b.x+c*x+a*z,z:b.z-a*x+c*z}
}
export const ends=b=>[at(b,-span(b)/2),at(b,span(b)/2)]
export function clearance(b,v){
 const dx=v.x-b.x,dz=v.z-b.z,c=Math.cos(b.angle),a=Math.sin(b.angle)
 return Math.hypot(Math.max(0,Math.abs(c*dx-a*dz)-span(b)/2),Math.max(0,Math.abs(c*dz+a*dx)-width(b)))
}
// A reservation belongs to the destination even during a crossing. Exiting
// troops still use the ladder but have released their places on the deck.
export const garrison=(s,b)=>s.things.filter(u=>u.post===b.id&&u.team===b.team&&u.kind==='u'&&u.hp>0&&u.phase!=='exit'&&u.phase!=='down')
export const foot=u=>{if(u?.kind!=='u'||u.royal||u.up||u.fall||u.embarked||u.hidden||u.dead||!(u.hp>0)||!u.atk)return false
 const i=items[u.def];return !i.civ&&!i.ship&&!i.siege&&!(u.riding??i.horse)&&i.role!=='elephant'}
export const slots=3
export const wallCapacity=b=>b?.bastion===true?6:slots
const placeOrder=b=>wallCapacity(b)===6?[1,5,3,4,0,2]:[1,0,2]
const adjacent=(a,b)=>dist(a,b)<(span(a)+span(b))*.5+.44
export function join(s,b){
 let list=[b],seen=new Set(list)
 const others=s.things.filter(v=>v.team===b.team&&isReady(v))
 for(let a of list)for(let v of others)if(!seen.has(v)&&adjacent(a,v)&&link(a,v)){list.push(v);seen.add(v)}
 return list
}
function link(a,b){
 for(let x of ends(a))for(let y of ends(b))if(dist(x,y)<.44)return x
}
export function snap(s,p,v,range=2.2){
 let found=v,d=range
 for(const b of s.things)if(isWall(b)&&b.team===p.id&&dist(b,v)<range+span(b)/2){
  for(const t of ends(b)){
   const e=dist(t,v)
   if(e<range&&(found===v||e<d-epsilon||Math.abs(e-d)<=epsilon&&b.id<found.ref)){
    found={...t,ref:b.id,angle:b.angle}
    d=e
   }
  }
 }
 return found
}
// Keep a single 4–8 m bay for an awkward gap. At 8 m there is room
// for two. Longer stone runs use equal bays no wider than 6.8 m.
function sections(i,length){
 const count=Math.max(1,Math.round((length+epsilon)/standardSpan))
 if(i!==B[44]||length<8-epsilon)return count
 return Math.max(count,Math.ceil((length-epsilon)/6.8))
}
// Ruler snaps follow the first wall's local axes as well as the map. A
// slight mouse movement on a long run must not displace its end by metres.
function heading(a,b,len){
 const yaw=Math.atan2(a.z-b.z,b.x-a.x)
 if(b.ref)return yaw
 let aligned=yaw,limit=Math.min(.052,.55/len)
 function tryAxis(axis,step){
  const next=axis+Math.round((yaw-axis)/step)*step
  if(Math.abs(yaw-next)<limit){aligned=next;limit=Math.abs(yaw-next)}
 }
 if(a.ref)tryAxis(a.angle,Math.PI/4)
 tryAxis(0,Math.PI/12)
 return aligned
}
// Preview is validated both under the cursor and before paying, including all segments.
export function wallPlan(s,p,i,start,v,angle=0,flip=false,price={}){
 const linear=isLine(i),phase=linear&&start?1:0
 let origin=phase?snap(s,p,start,epsilon):snap(s,p,v)
 let rot=angle,len=standardSpan,n=1,issue='',end
 if(phase){
  end=snap(s,p,v)
  len=dist(origin,end)
  if(!Number.isFinite(len)||len<4-epsilon){issue='Choose an endpoint at least 4 m away';len=4}
  if(len>68+epsilon){issue='Build up to 68 m in one line';len=68}
  n=sections(i,len)
  rot=heading(origin,end,len)
 }else if(!linear){
  const joint=snap(s,p,v,3.8)
  if(joint.ref){
   const base=s.index.get(joint.ref)
   rot=base.angle+angle
   const positive=(joint.x-base.x)*Math.cos(base.angle)-(joint.z-base.z)*Math.sin(base.angle)>0
   origin=positive?joint:at({...joint,angle:rot},-len)
  }else origin=at({...v,angle:rot},-len/2)
 }
 const axis={...origin,angle:rot}
 const b=end?.ref&&!issue?end:at(axis,len)
 const mid=at(axis,len/2),base=s.map.bases[p.id]
 const inward=(base.x-mid.x)*Math.sin(rot)+(base.z-mid.z)*Math.cos(rot)
 const facing=rot+((inward<0)!==!!flip?Math.PI:0)
 const parts=Array.from({length:n},(_,j)=>({...at(axis,len*(j+.5)/n),angle:facing,span:len/n,def:i.id}))
 const cost=Object.fromEntries(Object.entries(price).map(([k,val])=>[k,val*n]))
 if(!issue&&(phase||!linear)){
  for(const t of parts){
   issue=obstruction(s,p,t)
   if(issue)break
  }
  if(!issue)for(const k in cost)if(p.stock[k]<cost[k]){issue='Need '+Math.ceil(cost[k]-p.stock[k])+' '+k;break}
 }
 return {parts,cost,a:origin,b,phase,hint:linear?(phase?'Click to build':'Choose start'):'Click to build',issue}
}
function onRuin(s,p,a){
 return s?.things.some(b=>b.kind==='ruin'&&b.dead&&!b.gone&&b.hp<=0&&b.team===p.id&&b.def===a.def&&
  b.angle===a.angle&&span(b)===a.span&&b.x===a.x&&b.z===a.z)
}
// Verify actual geometry, independently of any cached endpoints or bill.
// The front of a flipped plan can face either way along the same run.
export function validWallRun(i,parts,s,p){
 if(!isFort(i)||!Array.isArray(parts)||!parts.length||parts.length>12)return false
 const a=parts[0],n=parts.length
 if(!a||![a.x,a.z,a.angle,a.span].every(Number.isFinite)||a.def!==i.id)return false
 const len=n*a.span
 // Existing saves and scenario towers can leave a nonstandard gap.
 if(n===1&&len>=3.96-epsilon&&len<=8.4+epsilon&&onRuin(s,p,a))return true
 if(!isLine(i))return n===1&&Math.abs(len-standardSpan)<epsilon
 if(len<4-epsilon||len>68+epsilon||n!==sections(i,len))return false
 if(n===1)return true
 const second=parts[1]
 if(!second)return false
 const step=dist(at(a,a.span),second)<epsilon?a.span:-a.span
 for(let k=1;k<n;k++){
  const t=parts[k]
  if(!t||t.def!==i.id||t.angle!==a.angle||t.span!==a.span||
     !Number.isFinite(t.x)||!Number.isFinite(t.z)||dist(t,at(a,k*step))>=epsilon)return false
 }
 return true
}
// Roads can pass through a friendly gate. Clip the centreline to the
// gatehouse depth and check it stays inside the same opening as roadPlan.
export function wallRoadIssue(b,road,p){
 if(!crossesLot(wallPlot(b),road))return
 if(!isGate(items[b.def])||b.team!=null&&b.team!==p.id||b.locked||b.site||road.team!=null&&road.team!==p.id)return 'Route through an open friendly gate'
 const c=Math.cos(b.angle),sn=Math.sin(b.angle)
 const z=t=>(t.x-b.x)*sn+(t.z-b.z)*c
 const x=t=>(t.x-b.x)*c-(t.z-b.z)*sn
 const a=z(road.a),dz=z(road.b)-a,depth=width(b)+road.width/2
 if(Math.abs(dz)<epsilon)return 'Aim at the centre of the gate'
 const t1=clamp((-depth-a)/dz,0,1),t2=clamp((depth-a)/dz,0,1)
 const left=x(road.a),dx=x(road.b)-left
 if(Math.max(Math.abs(left+t1*dx),Math.abs(left+t2*dx))>1.1+epsilon)return 'Aim at the centre of the gate'
}
export function obstruction(s,p,b,ignore){
 if(![b.x,b.z,b.angle,span(b)].every(Number.isFinite)||span(b)<=0)return 'Choose a wall position'
 const lot=wallPlot(b),m=s.map,center=m.land(b.x,b.z),access=ladder(b)
 const issue=terrainIssue(m,items[b.def],lot)
 if(issue)return issue
 if(vents(m).some(v=>dist(access,v)<v.core))return 'Volcanic crater'
 for(const t of [...ends(b),...corners(lot)]){
  if(t.x<1||t.z<1||t.x>m.size-1||t.z>m.size-1)return 'Outside the realm'
  // A hillside citadel can reuse the foundation beneath its exact rubble.
  if(Math.abs(m.land(t.x,t.z)-center)>.98&&!onRuin(s,p,b))return 'Slope too steep'
 }
 if(Math.abs(access.x-m.river(access.z))<m.half(access.z)+.35)return 'Keep the ladder on dry ground'
 if(s.sites?.some(a=>!a.salvage&&pointGap(lot,a)<a.r+.4))return 'Keep the ancient site clear'
 if(s.roads?.some(r=>wallRoadIssue(b,r,p)))return 'Aim a gate at the road centre'
 for(const v of s.things)if(v!==ignore&&v.hp>0&&v.kind==='b'&&dist(b,v)<19){
  if(isWall(v)){
   if(v.team===p.id&&link(b,v)){
    if(dist(v,b)<(span(v)+span(b))*.33)return 'Corner too sharp'
    continue
   }
   if(plotGap(lot,wallPlot(v))<.44-epsilon)return 'Join the end of an existing wall'
  }else{
   const other=existingPlot(s,v)
   if(other?tooClose(lot,other):pointGap(lot,v)<v.r+.36)return 'Blocked by '+items[v.def].title
  }
 }
 for(const t of s.nodes)if(t.type!=='wood'&&t.amount>0&&touchesNode(lot,t))return 'Clear the resources first'
}
export function ladder(b){
 const round=tower(b),gate=items[b.def]===B[45]
 const x=round?-1.26:-Math.max(gate?1.615:0,.31*span(b))
 return {...at(b,x,width(b)+(round?.31:.6)),id:'ladder:'+b.id}
}
const floor=(s,v)=>Math.max(.02,s.map.land(v.x,v.z))
const surface=(s,b)=>floor(s,b)+deckHeight(items[b.def])
const onTop=(s,b,u)=>surface(s,b)-floor(s,u)
const deckLayout=b=>(tower(b)?wallCapacity(b):0)+(b.emplacement?10:0)
const ring=b=>b.bastion?1.48:1.38
const bearing=(b,k)=>(k-1)*Math.PI*2/wallCapacity(b)
export function slotPos(b,k,pace=0){
 if(tower(b)){
  const r=ring(b),a=bearing(b,k)+pace/r
  return at(b,Math.sin(a)*r,-Math.cos(a)*r)
 }
 return at(b,(k-1)*span(b)*.30+pace,b.emplacement&&k===1?.61:0)
}
const facing=(b,k)=>b.angle+Math.PI-(tower(b)?bearing(b,k):0)
function seat(s,b,u){
 Object.assign(u,slotPos(b,u.slot))
 u.oldX=u.x;u.oldZ=u.z
 u.oldLift=u.lift=onTop(s,b,u)
 u.angle=facing(b,u.slot)
}
export function adjustPosts(s,b){
 if(!isReady(b))return
 const available=new Set(placeOrder(b)),layout=deckLayout(b)
 for(const u of garrison(s,b)){
  if(!available.size){leaveWall(s,u,null);continue}
  if(!available.has(u.slot))u.slot=available.values().next().value
  available.delete(u.slot)
  u.deckLayout=layout
  if(u.phase==='watch')seat(s,b,u)
 }
 // An engine can be installed beneath a crossing soldier whose actual
 // reservation lies on another segment. Keep that order and its route.
 if(b.emplacement)for(const u of s.things){
  if(u.wallAt!==b.id||u.kind!=='u'||u.hp<=0||u.phase==='watch')continue
  const round=tower(b),center=round?b:at(b,0,-.55)
  if(dist(center,u)>=1.08)continue
  const a=Math.atan2(u.x-b.x,u.z-b.z)
  Object.assign(u,round?{x:b.x+ring(b)*Math.sin(a),z:b.z+ring(b)*Math.cos(a)}:at(b,0,.61))
  u.oldX=u.x;u.oldZ=u.z;u.oldLift=u.lift=onTop(s,b,u)
 }
}
function path(s,a,b){
 if(!isReady(a))return null
 const via=new Map([[a,[]]]),list=[a],all=s.things.filter(v=>isReady(v)&&v.team===a.team)
 for(let w of list){
 if(w===b)return via.get(w)
 for(let v of all){
 if(via.has(v)||!adjacent(w,v))continue
 let t=link(w,v);if(!t)continue
 via.set(v,[...via.get(w),{...t,from:w.id,to:v.id}]);list.push(v)
 }
 }
 return null
}
// A tight turn can bury a ladder in the adjoining tower. Keep the requested
// seat, but use the nearest connected clear ladder and walk the parapet.
function accessDeck(s,b){
 function clear(deck){
  const q=ladder(deck)
  return !s.things.some(w=>w!==deck&&isReady(w)&&Math.abs(w.x-q.x)<9&&clearance(w,q)<.36)
 }
 if(clear(b))return b
 return join(s,b).find(clear)||b
}
function stand(s,u,b){
 u.phase='watch';u.task='rampart';u.angle=facing(b,u.slot);u.action='watch';u.wallAt=b.id;u.lift=onTop(s,b,u);u.route=null
 u.watchUntil=s.time+1+(u.id%6)*.5
}
export function postUnit(s,u,b,now=false){
 if(!isReady(b)||!foot(u)||u.team!==b.team)return false
 if(s.index&&(s.index.get(u.id)!==u||s.index.get(b.id)!==b))return false
 if(u.post===b.id&&!['down','exit'].includes(u.phase)){delete u.stoodDown;return true}
 if(u.post&&!['watch','approach','cross','mount'].includes(u.phase))return false
 const full=garrison(s,b),k=placeOrder(b).find(k=>!full.some(v=>v.slot===k))
 if(k===undefined)return false
 const here=u.post&&u.phase!=='approach'?u.wallAt||u.post:0
 const entry=here?s.index.get(here):now?b:accessDeck(s,b)
 const route=here||entry!==b?path(s,entry,b):null
 if(here&&!route)return false
 delete u.stoodDown
 delete u.tradeOrder
 s.paths?.delete(u.id)
 Object.assign(u,{task:'rampart',post:b.id,wallAt:here,slot:k,deckLayout:deckLayout(b),target:0,enemy:0,goal:null,route,progress:0,path:null,after:null,mark:0,phase:here?'cross':'approach',postSince:s.time,postDistance:dist(u,ladder(entry)),patrol:true})
 if(now){seat(s,b,u);stand(s,u,b)}
 return true
}
export function manWall(s,group,b){
 if(!isReady(b))return 0
 let n=0,sections=join(s,b)
 for(let u of new Set(group)){
 if(!foot(u))continue
 for(let next of sections)if(postUnit(s,u,next)){n++;break}
 }
 return n
}
export function unpost(u){
 delete u.deckLayout
 delete u.tradeOrder
 u.post=0;u.wallAt=0;u.phase='';u.lift=0;u.slot=null;u.route=null;u.task='idle';u.enemy=0;u.mark=0;u.target=0;u.goal=null;u.path=null;u.action='idle';u.after=null;u.patrol=false
}
export function leaveWall(s,u,t,attackMove=false){
 if(!u.post)return false
 if(u.phase==='approach'){unpost(u);return false}
 if(u.phase==='cross'||u.phase==='rise'&&u.wallAt){u.post=u.wallAt;u.route=null}
 if(u.phase!=='down'&&u.phase!=='exit'&&u.phase!=='rise'){
  const b=s.index.get(u.post),exit=isReady(b)&&accessDeck(s,b)
  if(exit&&exit!==b){u.route=path(s,b,exit);u.post=exit.id}
 }
 u.slot=null
 if(u.phase!=='down')u.phase=u.phase==='rise'?'down':'exit'
 u.after=t?{id:t.id||0,x:t.x,z:t.z,attackMove}:null;u.enemy=0;u.mark=0
 if(!attackMove&&t?.def===armsShop.id&&t.team===u.team)u.after.shopVisit=true
 return true
}
function stepTo(u,v,speed){
 let r=dist(u,v),m=Math.min(1,speed/Math.max(.0001,r))
 if(r>.001){u.angle=Math.atan2(v.x-u.x,v.z-u.z);u.action='walk'}
 u.x+=m*(v.x-u.x);u.z+=m*(v.z-u.z)
 return r<=speed+.005
}
// Steer on the current deck, rather than treating a whole chain of
// sections as one open floor. A waypoint is never a completed crossing.
function deckStep(b,u,v,speed){
 const round=tower(b)
 if(!round&&!b.emplacement)return stepTo(u,v,speed)
 const center=round?b:at(b,0,-.55)
 const x=u.x-center.x,z=u.z-center.z,dx=v.x-u.x,dz=v.z-u.z
 const t=clamp(-(x*dx+z*dz)/(dx*dx+dz*dz||1),0,1)
 if(Math.hypot(x+t*dx,z+t*dz)>=1.1)return stepTo(u,v,speed)
 if(round){
  // Follow the shorter arc around the central carriage. Small angular
  // steps leave clearance even for a fully upgraded fast soldier.
  const delta=Math.atan2(dx*z-dz*x,x*(x+dx)+z*(z+dz))
  const a=Math.atan2(x,z)+clamp(delta,-.48,.48),r=ring(b)
  stepTo(u,{x:b.x+r*Math.sin(a),z:b.z+r*Math.cos(a)},speed)
 }else{
  // Front-mounted weapons leave a passable lane along the inside parapet.
  const lateral=p=>(p.x-b.x)*Math.cos(b.angle)-(p.z-b.z)*Math.sin(b.angle)
  const from=lateral(u),to=lateral(v)
  const next=Math.abs(from)>1.01?Math.sign(from):clamp(to,-1,1)
  stepTo(u,at(b,next,.61),speed)
 }
 return false
}
export function drop(s,u){
 if(!(u.lift>.05)){unpost(u);return}
 u.fall=u.lift;u.fallAt=s.time;unpost(u);u.lift=u.fall
}
export function wallTick(s,p,u,dt,walk,order,fire,canFight=(s,u,v)=>u.team!==v.team){
 const b=s.index.get(u.post)
 if(!isReady(b)||b.team!==u.team){drop(s,u);return}
 if(u.phase!=='exit'&&u.phase!=='down'&&u.deckLayout!==deckLayout(b))adjustPosts(s,b)
 const entering=u.phase==='approach'||u.phase==='rise'
 let entry=entering&&u.route?.length?s.index.get(u.route[0].from):b
 if(!isReady(entry)||entry.team!==u.team){
  if(u.phase==='rise'){drop(s,u);return}
  entry=accessDeck(s,b)
  u.route=entry===b?null:path(s,entry,b)
 }
 const a=ladder(entry),h=onTop(s,entry,a)
 const busy=()=>s.things.some(v=>(v.wallAt||v.post)===entry.id&&v.hp>0&&v!==u&&['rise','down','mount'].includes(v.phase)&&dist(v,a)<1.36)
 if(u.phase==='approach'){
 if(dist(u,a)>.66){
 walk(s,p,u,a,dt,.56)
 // A slow unit can take longer than the timeout to cross a 10× field.
 // Count time without progress, retaining the best distance across detours.
 const distance=dist(u,a)
 if(distance+1<(u.postDistance??Infinity)){u.postDistance=distance;u.postSince=s.time}
 if(s.time-u.postSince>70*(s.map.mapScale||1)){unpost(u);if(!p.id)s.logs.unshift({time:s.time,msg:'Ladder unreachable'})}
 return
 }
 if(busy())return
 u.phase='rise';u.wallAt=entry.id
 }
 if(u.phase==='rise'||u.phase==='down'){
 const up=u.phase==='rise'
 if(dist(u,a)>.05){stepTo(u,a,dt*u.spd*(1+packStats(u,s.time).speed));return}
 u.x=a.x;u.z=a.z;u.angle=entry.angle+Math.PI;u.action='climb'
 u.lift=clamp((u.lift||0)+(up?1:-1)*1.65*dt,0,h)
 if(up&&u.lift>=h){u.phase=u.route?.length?'cross':'mount';u.wallAt=entry.id}
 if(!up&&u.lift<.001){
 const next=u.after
 unpost(u)
 if(next){
  const t=s.index.get(next.id)
  // Don't turn a queued shopping trip into an attack on a captured Exchange.
  const visit=!!(next.shopVisit||next.tradeOrder)
  if(visit&&(t?.def!==armsShop.id||t.kind!=='b'||t.team!==u.team||t.hp<=0||t.site||t.up)){
   if(!u.team){s.logs.unshift({time:s.time,msg:'Trade cancelled · Shop unavailable'});s.logs.length=Math.min(8,s.logs.length)}
   return
  }
  order(s,[u],t?.hp>0?t:{x:next.x,z:next.z},next.attackMove,visit)
  if(next.tradeOrder&&u.task==='visit')u.tradeOrder=next.tradeOrder
 }
 }
 return
 }
 if((u.phase==='cross'||u.phase==='exit')&&u.route?.length){
 const t=u.route[0],w=s.index.get(t.from),v=s.index.get(t.to)
 if(!isReady(w)||!isReady(v)||w.team!==u.team||v.team!==u.team){drop(s,u);return}
 if(deckStep(w,u,t,dt*u.spd*(1+packStats(u,s.time).speed))){u.wallAt=t.to;u.route.shift()}
 u.lift=surface(s,w)+(surface(s,v)-surface(s,w))*clamp(1-dist(u,t)/1.35,0,1)-floor(s,u)
 return
 }
 if(u.phase==='exit'){
 if(busy()&&dist(u,a)<1.45)return
 if(deckStep(b,u,a,dt*u.spd*(1+packStats(u,s.time).speed)))u.phase='down'
 u.lift=onTop(s,b,u);return
 }
 if(u.phase==='mount'||u.phase==='cross'){
 if(deckStep(b,u,slotPos(b,u.slot),dt*u.spd*(1+packStats(u,s.time).speed)))stand(s,u,b)
 u.lift=onTop(s,b,u);return
 }
 u.lift=onTop(s,b,u);u.action='watch'
 if(u.stoodDown)return
 const reach=v=>reachOf(u,p,s.w,Math.sign(v.x-u.x),s.time)
 let v=s.index.get(u.mark),d=Infinity
 if(!v||v.hp<=0||s.players[v.team]?.dead||!canFight(s,u,v)||dist(u,v)>reach(v)+v.r+u.r){u.mark=0;v=null}
 if(!v&&rangedFamily(items[u.def],u))v=rangedTarget(s,p,u,canFight,true)
 else if(!v)for(let t of s.things)if(t.kind==='u'&&t.hp>0&&canFight(s,u,t)&&!s.players[t.team].dead){
 const r=dist(u,t)-t.r-u.r
 if(r<d&&r<=reach(t)){d=r;v=t}
 }
 if(v){u.enemy=v.id;fire(s,p,u,dt);return}
 u.enemy=0
 if(u.patrol&&u.watchUntil<=s.time){
 const pace=tower(b)?.23:Math.min(b.emplacement?.2:.5,Math.max(.06,(span(b)*.3-1)/2))
 const dx=(u.id%2?1:-1)*(u.patrolStep?-1:1)*pace
 if(deckStep(b,u,slotPos(b,u.slot,dx),dt*1.03)){u.patrolStep=!u.patrolStep;u.watchUntil=s.time+2+u.id%5*.57;u.angle=facing(b,u.slot)}
 }else u.angle=facing(b,u.slot)
}
export {gateTick,setGateMode} from './gate-control.js'
