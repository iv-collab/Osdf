import {incomeFactor} from './succession.js'
import {B,clamp} from './world.js'
import {villageSite} from './village-sites.js'

const names=['Bellwick','Alderford','Millbrook','Rosehill']
const radius=5.3,tributeFood=10
export const villageYield=(p,captured=false)=>{
 const gold=incomeFactor(p)
 return (captured?'+'+Number((tributeFood*gold).toFixed(2))+' food and ':'')+'+'+gold+' gold/s'
}

// Keep the church, cottages and square on one level, feathering the edge
// into the original meadow. The same pads are applied on loading a save.
function levelSquares(m,villages){
 if(!villages.length||m.villagePads)return
 const height=m.height
 const pads=m.villagePads=villages.map(v=>({x:v.x,z:v.z,y:height(v.x,v.z),r:v.scale*radius}))
 m.height=(x,z)=>{
  for(const a of pads){
   if(Math.abs(x-a.x)>a.r+1||Math.abs(z-a.z)>a.r+1)continue
   const d=Math.hypot(x-a.x,z-a.z)
   if(d>a.r+1)continue
   const t=clamp(d-a.r,0,1)
   return a.y+(height(x,z)-a.y)*t*t*(3-2*t)
  }
  return height(x,z)
 }
 m.land=(x,z)=>m.bridge(x,z)?Math.max(.95,m.height(x,z)):m.height(x,z)
}

export function initVillages(s,spawn){
 if(!s.villages){
  s.villages=[]
  for(const [j,c] of s.strongholds.entries()){
   const q=villageSite(s,c)
   if(!q)continue
   // One market hit area, one compact navigation footprint. The settlers
   // are part of the village model and never enter a realm's army.
   const name=names[j],p={...q,name,nation:name,village:true,id:-201-j,castleId:c.id,
    era:3,color:'#328e87',mods:{},counts:{},tech:[],hostile:[],links:{},dead:false}
   s.players[p.id]=p
   const u=spawn(s,p,B[4],q.x,q.z)
   Object.assign(u,{angle:0,village:true,villageScale:q.scale,r:radius*q.scale,nickname:name,atk:0,range:0})
   p.marketId=u.id
   s.villages.push(p)
  }
 }
 for(const v of s.villages){
  s.players[v.id]=v
  s.map.bases[v.id]={x:v.x,z:v.z}
 }
 levelSquares(s.map,s.villages)
}

const active=(s,v)=>!v.dead&&s.index.get(v.marketId)?.hp>0
export function connectVillage(s,player,village){
 const fail=note=>({ok:false,note})
 if(s.result||!player||player.id<0||s.players[player.id]!==player||player.dead)return fail('Choose an active realm')
 if(!village?.village||s.players[village.id]!==village||!s.villages.includes(village)||!active(s,village))return fail('Choose a trading village')
 if(village.capture)return fail(village.name+' is under the control of '+s.players[village.capture.team].nation)
 if(village.links[player.id])return fail(village.name+' is already connected')
 village.links[player.id]={since:s.tick,paid:0}
 if(player.inc)player.inc.gold+=incomeFactor(player)
 return {ok:true,note:village.name+' connected · '+villageYield(player)}
}

// A village remains a noncombatant settlement. Mark control separately so
// its market cannot train units, accrue realm bonuses or become a target.
export function captureVillage(s,castle,message){
 const v=s.villages?.find(v=>v.castleId===castle.id),p=s.players[castle.victor]
 if(s.players[castle.id]!==castle||!castle.ruined||!castle.dead||castle.recruited||!v||v.capture||!active(s,v)||!p||p.id<0||p.dead)return
 // Cancel every route, including the victor's. The production clock starts
 // here, independently of any route's partial second and ordinary taxation.
 for(const id in v.links){
  const trader=s.players[id]
  if(trader?.inc)trader.inc.gold-=incomeFactor(trader)
 }
 v.links={}
 v.capture={team:p.id,since:s.tick,paid:0}
 v.color=s.index.get(v.marketId).livery=p.color
 const gold=incomeFactor(p),food=tributeFood*gold
 if(p.inc){p.inc.gold+=gold;p.inc.food+=food}
 if(p.food){p.food.gross+=food;p.food.net+=food}
 message?.(s,v.name+' captured by '+p.nation+' · '+villageYield(p,true))
}

function pay(s,p,clock,food){
 if(!p||p.dead||p.id<0)return
 const due=Math.floor((s.tick-clock.since)/10)-clock.paid
 if(due>0){
  const proceeds=due*incomeFactor(p)
  p.stock.gold+=proceeds
  if(food)p.stock.food+=food*proceeds
  clock.paid+=due
 }
}
// Count only completed seconds, even across a mid-tick save.
export function settleVillages(s){
 for(const v of s.villages||[]){
  if(!active(s,v))continue
  if(v.capture)pay(s,s.players[v.capture.team],v.capture,tributeFood)
  else for(const id in v.links)pay(s,s.players[id],v.links[id],0)
 }
}
export function villageIncome(s,p,resource='gold'){
 let rate=0
 for(const v of s.villages||[]){
  if(!active(s,v))continue
  if(v.capture){
   if(v.capture.team===p.id)rate+=resource==='food'?tributeFood:resource==='gold'?1:0
  }else if(resource==='gold'&&v.links[p.id])rate++
 }
 return rate*incomeFactor(p)
}
