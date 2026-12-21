import {dist,rand} from './world.js'
import {crater} from './caldera.js'
import {clearance,isWall,unpost} from './walls.js'
import {leaveShieldWall} from './shield-wall.js'
import {canPack,groundBag,mint,packXP} from './treasure.js'
import {catalogue,sample} from './stock.js'
import {stones} from './stones.js'

// Use the original defenders, including the commander. No summons, revival,
// population test or replacement of a hero already in the victor's roster.
function release(s,u,team,keep,exit){
 const raised=u.rampart||u.lift>0||u.post
 if(u.wallOrder)leaveShieldWall(u)
 unpost(u)
 if(raised){
  const q=exit(Math.atan2(u.x-keep.x,u.z-keep.z),u)
  u.x=q.x;u.z=q.z
 }
 for(const field of ['rampart','station','stronghold','patrolPoint','regroup','trail','detail','skipped',
  'tradeOrder','stoodDown','fall','fallAt','chargeTarget','attackAt','releaseAt'])delete u[field]
 Object.assign(u,{team,oldX:u.x,oldZ:u.z,oldLift:0,converted:s.time,
  windTarget:0,volleyTargets:null,charging:false,squad:null,pace:0,resume:null,progress:0})
 s.paths?.delete(u.id)
 if(canPack(u)){u.bag??=[];u.worn??={};u.packXP??=packXP(u)}
}

// A rampart may stand beside a bend, cliff or mine. Search dry positions
// on the same bank, reserving each space before placing the next survivor.
function exits(s,keep){
 const m=s.map,near=v=>Math.abs(v.x-keep.x)<42&&Math.abs(v.z-keep.z)<42
 const obstacles=s.things.filter(v=>v.hp>0&&near(v))
 const deposits=[...s.nodes,...s.wild].filter(v=>v.amount>0&&near(v))
 const bank=Math.sign(keep.x-m.river(keep.z))
 function exit(angle,u){
  const r=u?.r||.2,start=(keep.r||6.2)+r+.48
  for(let d=start;d<29;d+=1.35)for(let k=0;k<48;k++){
   const a=angle+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/24
   const x=keep.x+Math.sin(a)*d,z=keep.z+Math.cos(a)*d,q={x,z}
   if(Math.min(x,z,m.size-x,m.size-z)<1.5+r||crater(m,x,z,r+1))continue
   if(bank*(x-m.river(z))<m.half(z)+1.55+r||m.dry?.(x,z,r+1)===false)continue
   if(obstacles.some(v=>v!==u&&(u||v.kind==='b')&&(isWall(v)?clearance(v,q):dist(v,q)-v.r)<r+.28))continue
   if(deposits.some(v=>dist(v,q)<v.r+r+.2))continue
   return q
  }
  // The vacated keep plot itself is dry and its ruin is passable.
  return keep
 }
 return exit
}

// Do not consume the battle RNG. Store each rolled item on the one real
// ground bag so saving, bag limits, manual collection and Auto-loot agree.
function spoils(s,p,keep,team,point){
 const roll=rand((s.cfg.seed||17)^Math.imul(keep.id,2654435761)^p.style)
 const draw=list=>list[Math.floor(roll()*list.length)]
 const bag=groundBag(s,team,point)
 bag.hoard=p.name+' hoard'
 function add(key,label){
  const item=mint(s,key,3,Math.max(3,p.era||3))
  if(catalogue[key])Object.assign(item,sample(key,s),{quality:3})
  item.origin=label+' · '+bag.hoard
  bag.spoils.push(item)
 }
 const legends=Object.keys(catalogue).filter(k=>catalogue[k].legendary)
 const weapon=draw(legends)
 add(weapon,'Epic weapon')
 if(roll()<.35)add(draw(legends.filter(k=>k!==weapon)),'Epic weapon')
 add(draw(['relic','kingsband','moonband']),'Artifact')
 add(draw(Object.keys(stones)),'Immortal Stone')
 add(draw(['ruby','frost','crystal']),'Crystal')
 return bag
}

export function fallStronghold(s,p,keep,byUnit,message){
 if(!p?.stronghold||p.dead||s.players[p.id]!==p||!keep?.stronghold||keep.id!==p.keepId||keep.team!==p.id||
    !(keep.hp<=0)||keep.looted||s.index.get(keep.id)!==keep)return
 const team=byUnit?.team,owner=Number.isInteger(team)&&team>=0&&s.players[team]
 const victor=owner&&!owner.dead&&owner.id===team
 const alive=s.things.filter(u=>u.kind==='u'&&u.team===p.id&&u.hp>0&&!u.dead&&!u.gone)
 const former=new Set([keep.id,...alive.map(u=>u.id)])
 p.dead=true;p.active=false;p.hostile=[];p.intruders=[];p.garrison=[];p.pop=0
 delete p.patron;delete p.until
 s.nav=null
 // Remove old targeting both ways before changing teams, including shots
 // already in flight. A third party's unrelated orders must survive.
 for(const shot of s.fx||[])if(shot.team===p.id||shot.victimTeam===p.id||
  former.has(shot.source)||former.has(shot.end))shot.pending=false
 for(const u of s.things){
  if(!(u.hp>0)||former.has(u.id))continue
  for(const key of ['enemy','mark','windTarget'])if(former.has(u[key]))u[key]=0
  if(u.volleyTargets?.some(id=>former.has(id))){
   u.volleyTargets=u.volleyTargets.filter(id=>!former.has(id))
   if(!u.volleyTargets.length)u.volleyTargets=null
  }
  if(u.task==='attack'&&former.has(u.target)){
   Object.assign(u,{task:'idle',action:'idle',target:0,goal:null,path:null})
   s.paths?.delete(u.id)
  }
 }
 const exit=exits(s,keep)
 if(victor)for(const u of alive)release(s,u,team,keep,exit)
 const angle=Number.isFinite(byUnit?.x)&&Number.isFinite(byUnit?.z)?
  Math.atan2(byUnit.x-keep.x,byUnit.z-keep.z):keep.angle||0
 keep.looted=true
 // An unclaimed cache is still discoverable like other field treasures,
 // even when a neutral raid or natural hazard destroyed the keep.
 const hoard=spoils(s,p,keep,victor?team:0,exit(angle))
 const count=victor?alive.length:0
 const notice=victor&&team!==0?owner.nation+' took the garrison and treasure':
  (count?count+(count===1?' defender joined · ':' defenders joined · '):'')+hoard.spoils.length+' treasures by the gate'
 message?.(s,p.name+' fell · '+notice)
 return {count,hoard}
}
