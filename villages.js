import {B,clamp} from './world.js'
import {villageSite} from './village-sites.js'

const names=['Bellwick','Alderford','Millbrook','Rosehill']
const radius=5.3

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
 if(village.links[player.id])return fail(village.name+' is already connected')
 village.links[player.id]={since:s.tick,paid:0}
 if(player.inc)player.inc.gold+=1
 return {ok:true,note:village.name+' connected · +1 gold/s'}
}

// Timers belong to the village, not to the neighbouring garrison. Count
// only completed seconds from the connection, even across a mid-tick save.
export function settleVillages(s){
 for(const v of s.villages||[]){
  if(!active(s,v))continue
  for(const id in v.links){
   const p=s.players[id],link=v.links[id]
   if(!p||p.dead||p.id<0)continue
   const due=Math.floor((s.tick-link.since)/10)-link.paid
   if(due>0){
    p.stock.gold+=due
    link.paid+=due
   }
  }
 }
}
export function villageIncome(s,p){
 let rate=0
 for(const v of s.villages||[])if(v.links[p.id]&&active(s,v))rate++
 return rate
}
