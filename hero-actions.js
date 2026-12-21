import {roster} from './world.js'
import {warcry,validVolleyTarget,useRanged} from './sim.js'
import {rangedSkill,rangedOrder,rangedBonuses} from './ranged.js'
import {equippedSkill,skills,castSkill} from './talents.js'
import {stones,carriedStones,activeStone,stoneWait,awaken} from './stones.js'

const signatures=['banner','shield','target','sun']
const talentIcons={fury:'sword',bastion:'shield',wind:'wind'}
const stoneIcons={immortal:'flame',immortalFrost:'snow',immortalRose:'cross'}
const stoneKey=t=>'stone'+t.id

function unavailable(s,p,u,fresh){
 if(p!==s.players[0]||p?.id!==0)return 'Only your heroes can use skills'
 if(s.result||p.dead)return 'The battle is over'
 if(p.split)return 'Choose your nation first'
 if(!u)return fresh?'Recruit at the Hall of Glory':'Fallen · Recall at the Hall of Glory'
 if(u.embarked||u.hidden||u.onboard)return 'Bring the hero into the field first'
 if(u.up)return 'Finish upgrading first'
 if(u.fall||u.occupation||u.post&&u.phase!=='watch')return 'Hero is busy'
 return ''
}

function heroRow(s,p,slot){
 const h=roster[slot],id=s.heroIds?.[slot],v=s.index.get(id)
 const u=v?.id===id&&v?.kind==='u'&&v.team===0&&v.hero&&v.def===h.id&&v.hp>0&&!v.dead&&!v.gone?v:null
 const reason=unavailable(s,p,u,h.recruitCost&&!id),actions=[]
 const row={slot,name:h.n,id:u?.id||0,available:!reason,reason,actions}
 const left=until=>Math.max(0,Math.ceil((until||0)-s.time))
 function add(key,name,icon,info,wait,active,blocked=''){
  const why=reason||(wait?'Ready in '+wait+' s':blocked)
  actions.push({key,name,icon,info,wait,active:!!active,disabled:!!why,reason:why})
 }
 const wait=left(u?.callAt)
 let active=false,blocked=''
 if(u&&slot===2){
  active=!!u.volleyTargets||s.fx.some(a=>a.hero&&a.pending&&a.source===u.id)
  if(!wait&&!reason&&!s.things.some(v=>validVolleyTarget(s,u,v)))blocked='Volley needs an enemy within '+h.radiusM+' m'
 }else if(u&&wait){
  active=u[slot===0?'valor':slot===1?'ward':'dawnUntil']>s.time
 }
 add('signature',h.ability,signatures[slot],h.summary+' · '+h.radiusM+' m',wait,active,blocked)
 if(!u)return row

 const d=rangedSkill(h,u)
 if(d){
  const recharge=left(Math.max(u.aimReady||0,u.aimUntil||0))
  const ready=rangedOrder(h,u,s.time)
  add('ranged'+d.era,d.name,d.icon,d.info+' · '+d.time+' s',recharge,rangedBonuses(h,u,s.time)?.active,ready?'':'Hero is not ready to shoot')
 }
 const key=equippedSkill(u)
 if(key){
  const n=skills[key]
  add('talent'+key,n.name,talentIcons[key],n.description+' for '+n.duration+' s',left(u.skillReady),u.skillCast===key&&u.skillUntilPack>s.time)
 }
 for(const t of carriedStones(u)){
  const stone=stones[t.key]
  add(stoneKey(t),stone.name,stoneIcons[t.key],stone.effect,stoneWait(s,u,t),activeStone(u,s.time)===t.key,
   t.key==='immortalRose'&&u.hp>=u.max?'Already in good health.':'')
 }
 return row
}

export function heroActions(s,p){
 return roster.map((_,slot)=>heroRow(s,p,slot))
}

// Re-read the live slot, equipment and cooldowns. An old button must never
// fire a replacement talent, a different era's drill or a transferred stone.
export function launchHeroAction(s,p,slot,key){
 const missing={ok:false,message:'This hero skill is unavailable'}
 if(!Number.isInteger(slot)||slot<0||slot>=roster.length)return missing
 const row=heroRow(s,p,slot),a=row.actions.find(a=>a.key===key)
 if(!a)return missing
 if(a.disabled)return {ok:false,message:a.reason}
 const u=s.index.get(row.id)
 let error
 if(key==='signature')error=warcry(s,u)
 else if(key.startsWith('ranged')){
  const result=useRanged(s,[u],rangedSkill(roster[slot],u).era)
  if(!result.count)error=result.note
 }else if(key.startsWith('talent'))error=castSkill(u,s.time)
 else error=awaken(s,u,carriedStones(u).find(t=>stoneKey(t)===key))
 return {ok:!error,message:error||row.name+' · '+a.name}
}
