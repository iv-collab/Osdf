// A stone is carried rather than worn. Attunement stays with both the
// bearer and the stone, so vault transfers cannot reset the recharge.
export const stones={
 immortal:{name:'Bloodfire',color:'#ff5339',effect:'Deal 35% more damage for 12 s.'},
 immortalFrost:{name:'Rimeward',color:'#68bdff',effect:'Take 35% less damage from attacks for 12 s.'},
 immortalRose:{name:'Roseheart',color:'#ff8adb',effect:'Recover 35% of maximum health instantly.'}
}
export const stoneCooldown=60
export const isStone=t=>!!t&&Object.prototype.hasOwnProperty.call(stones,t.key)
export const stoneWait=(s,u,t)=>Math.max(0,Math.ceil(Math.max(t?.readyAt||0,u?.stoneReady||0)-s.time))
export const carriedStones=u=>{
 const unique=[]
 for(const t of u.bag||[])if(isStone(t)&&!unique.some(v=>v.key===t.key))unique.push(t)
 return unique
}
export function awaken(s,u,t){
 if(s.result||!isStone(t)||u?.team!==0||s.players[0].dead||s.index.get(u.id)!==u||u.kind!=='u'||u.hp<=0||u.hidden||u.embarked||!u.bag?.includes(t))return 'Select a living bearer with the stone in their bag.'
 const wait=stoneWait(s,u,t)
 if(wait)return 'Stone power ready in '+wait+' s'
 if(t.key==='immortalRose'){
  if(u.hp>=u.max)return 'Already in good health.'
  u.hp=Math.min(u.max,u.hp+Math.ceil(u.max*.35))
 }
 u.stoneReady=t.readyAt=s.time+stoneCooldown
 u.stoneCast={key:t.key,id:t.id,at:s.time,until:s.time+(t.key==='immortalRose'?1.5:12)}
}
export function activeStone(u,time){
 const cast=u.stoneCast
 return cast?.until>time&&u.bag?.some(t=>t.id===cast.id&&t.key===cast.key)?cast.key:null
}
