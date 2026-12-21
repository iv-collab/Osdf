import {isStone} from './stones.js'
import {sample,catalogue,traits,supply,salvageMats,gearWeight,rollLegend} from './stock.js'
import {items,dist,rand} from './world.js'

// Personal possessions are separate from a worker's current resource load.
export function canPack(u){
 const i=items[u?.def]
 return !!(i&&u.kind==='u'&&!i.ship&&!i.siege&&!['wagon','ox'].includes(i.i))
}
export const xpSteps=[0,30,70,120,180,250,330,420,520,630,750,880]
export const packXP=u=>u?.packXP??Math.min(880,(u?.kills||0)*25)
export const packLevel=u=>xpSteps.filter(x=>packXP(u)>=x).length
export const bagSize=u=>12+Math.floor(packLevel(u)/4)*4
export const vaultSize=p=>36+24*(p.counts?.Storehouse||0)
export const grades=['Common','Fine','Rare','Mythic']
export const ink=['#d3c7b1','#70cfde','#ca9bff','#ffbf56']
export const slots={head:'Head',chest:'Chest',hands:'Hands',feet:'Feet',weapon:'Weapon',neck:'Neck',back:'Cloak',ring:'Ring',stone:'Crystal',offhand:'Shield'}
const gear=(name,slot,stat,value,price,second,amount)=>({name,slot,price,stats:{[stat]:value,...(second?{[second]:amount}:{})}})
export const wares={
 ...catalogue,
 blade:gear('Oathkeeper','weapon','attack',.11,65),
 axe:gear('Wolf axe','weapon','attack',.15,78),
 bow:gear('Ash longbow','weapon','attack',.075,68,'haste',.04),
 pike:gear('Thorn pike','weapon','attack',.095,72,'armor',1),
 hammer:gear('Iron maul','weapon','attack',.085,55,'gather',.08),
 tools:gear('Gatherer’s tools','weapon','gather',.16,42),
 helm:gear('Sentinel helm','head','armor',2,45),
 mail:gear('Riveted mail','chest','armor',3,90,'guard',.025),
 shield:gear('Round shield','offhand','armor',2,58,'guard',.035),
 gloves:gear('Leather grips','hands','haste',.045,46,'gather',.065),
 boots:gear('Trail boots','feet','speed',.085,40),
 ring:gear('Amber signet','ring','attack',.045,80,'gather',.055),
 pendant:gear('Stag pendant','neck','guard',.048,82),
 cloak:gear('Ranger’s cloak','back','speed',.052,62,'armor',1),
 crystal:gear('Veil crystal','stone','haste',.05,30),
 ruby:gear('Ember crystal','stone','attack',.085,72),
 frost:gear('Frost crystal','stone','guard',.061,72),
 tonic:{name:'Healing draught',price:25,info:'Restores 40% of maximum life and cures sickness.'},
 relic:{name:'Lost idol',price:180,info:'Sell at the Arms Exchange or salvage for Veil crystals.'}
}
export const stockList=Object.keys(wares).filter(k=>k!=='relic'&&!catalogue[k])
export const boostNames={crit:'Critical chance',pierce:'Armour piercing',armor:'Armour',attack:'Attack',speed:'Move speed',gather:'Work speed',guard:'Damage reduction',haste:'Faster attacks'}
export function effects(item){
 const d=wares[item.key],mult=1+.32*item.quality+.085*(item.level-1)+.27*item.plus
 const out={}
 for(const [k,v] of Object.entries(d.stats||{}))out[k]=k==='armor'?Math.round(v*mult):Math.round(v*mult*1000)/1000
 if(d.slot&&d.slot!=='siege')for(const {key,value} of traits(item))out[key]=Math.round(((out[key]||0)+value/100)*1000)/1000
 return out
}
export function mint(s,key,quality=0,level=1){
 const id=s.nextTreasure=(s.nextTreasure||0)+1
 return rollLegend(s,{id,key,quality,level,plus:0})
}
export function grantStone(s,p,u,key='immortal'){
 if(!isStone({key}))return ''
 if(!canPack(u)||u.team!==p.id||u.hp<=0||s.index.get(u.id)!==u)return ''
 const bag=u.bag??=[]
 if(u.autoEquip&&bag.length>=bagSize(u))autoFit(u)
 const where=bag.length<bagSize(u)?'bag':p.vault?.length<vaultSize(p)?'vault':''
 if(where)(where==='bag'?bag:p.vault).push(mint(s,key,3))
 return where
}
export function setupPacks(s){
 // Ground bags are saved with the match, but are not troops, casualties,
 // obstacles or sources of disease. Only the transient index needs rebuilding.
 for(const drop of s.drops??=[]){
  s.index.set(drop.id,drop)
  s.lastDropId=Math.min(s.lastDropId||0,drop.id)
 }
 const p=s.players[0]
 if(!p)return
 if(!p.forge)supply(p,{dust:18,shard:8,energy:3,flame:0,essence:1,spark:0})
 const legacy=!p.vault
 if(legacy)p.vault=[mint(s,'mail',1),mint(s,'frost',1),mint(s,'pendant',2,3),mint(s,'axe',2,2),mint(s,'crystal'),mint(s,'crystal'),mint(s,'tonic')]
 let firstWorker=true
 for(const u of s.things){
  if(u.kind==='corpse'&&u.loot&&!u.gone&&!u.spoils)makeLoot(s,u)
  if(!canPack(u)||u.team!==0)continue
  u.bag??=[];u.worn??={};u.packXP??=packXP(u)
  if(!legacy)continue
  if(u.hero||u.royal){
   const key=u.range>4?'bow':u.royal?'pike':'blade'
   u.bag.push(mint(s,key,1),mint(s,'helm'),mint(s,'boots'),mint(s,'ruby',1),mint(s,'crystal'),mint(s,'tonic'),mint(s,'ring',2,2))
  }else if(firstWorker&&items[u.def].civ){
   firstWorker=false
   u.bag.push(mint(s,'tools',1),mint(s,'gloves'),mint(s,'tonic'),mint(s,'crystal'))
  }else u.bag.push(mint(s,items[u.def].civ?'tools':'shield'))
 }
}
// Score each slot independently. Rarity, level, tempering and forged
// traits already contribute through effects(). Keep existing gear on ties.
export function fitScore(u,t){
 const {attack=0,armor=0,guard=0,haste=0,speed=0,crit=0,pierce=0,gather=0}=effects(t)
 const worker=items[u.def].civ
 const offense=attack+haste+crit*.5+pierce*.23+(t.conversion||0)*.1
 const mobility=gearWeight(t)*(wares[t.key].slot==='weapon'?.023:.012)
 return (worker?.4:1)*offense+armor*.045+guard+speed*(worker?1.15:.72)+
  gather*(worker?1.75:0)+(t.aura?.power||0)*.015-mobility
}
// Never draw from the vault or spend gold. Replace a packed item with
// the previous piece in the same position, even in a completely full bag.
export function autoFit(u){
 if(!canPack(u)||u.hp<=0)return 0
 const bag=u.bag??=[],worn=u.worn??={},level=packLevel(u)
 const best=new Map()
 for(const t of bag){
  const slot=wares[t.key]?.slot
  if(!slots[slot]||t.level>level||t.id===u.tradeOrder?.sellId)continue
  const prev=best.get(slot)||worn[slot]
  if(!prev||fitScore(u,t)>fitScore(u,prev)+1e-8)best.set(slot,t)
 }
 for(const [slot,t] of best){
  const i=bag.indexOf(t)
  if(worn[slot])bag[i]=worn[slot]
  else bag.splice(i,1)
  worn[slot]=t
 }
 return best.size
}
// Earn experience without changing the existing kill ranks or their bonuses.
export function gainXP(u,amount){
 if(!canPack(u)||u.hp<=0||!amount)return false
 const before=packLevel(u)
 u.packXP=Math.min(880,packXP(u)+amount)
 const up=packLevel(u)>before
 if(up&&u.autoEquip)autoFit(u)
 return up
}

// Field handoffs use the same reach as the shared vault. The receiving
// player must own both live carriers, not just an old selection of their IDs.
export function activeCarrier(s,p,u){
 return !!(p?.id===0&&s.players[p.id]===p&&!p.dead&&!p.split&&!s.result&&
  canPack(u)&&u.team===p.id&&s.index.get(u.id)===u&&u.hp>0&&!u.dead&&
  !u.hidden&&!u.embarked&&!u.post&&!u.wallAt&&!(u.lift>0)&&!u.fall&&!u.up)
}
const inactive='Choose an active carrier in the field.'
const reserved='Cancel the sale at the Arms Exchange first.'
function bagItem(u,id){
 if(!Number.isSafeInteger(id)||id<=0)return {error:'Choose an item in the bag.'}
 const index=u.bag?.findIndex(t=>t.id===id)??-1
 if(index<0)return {error:'Item no longer in the bag.'}
 if(u.tradeOrder?.mode==='sell'&&u.tradeOrder.id===id)return {error:reserved}
 return {index,item:u.bag[index]}
}
function releaseStone(u,id){
 // The bearer loses the effect, but both cooldowns keep running.
 if(u.stoneCast?.id===id)delete u.stoneCast
}
export function transferItem(s,p,u,id,recipient,swapId=null){
 if(!activeCarrier(s,p,u)||!activeCarrier(s,p,recipient))return inactive
 if(u===recipient)return 'Choose a different carrier.'
 const from=bagItem(u,id)
 if(from.error)return from.error
 const back=swapId===null?null:bagItem(recipient,swapId)
 if(back?.error)return back.error
 if(!back&&(recipient.bag?.length||0)>=bagSize(recipient))return 'Their bag is full. Choose an item to swap.'
 // Check both sides before changing either. An exchange reuses the two
 // occupied slots, even when both bags are completely full.
 releaseStone(u,id)
 if(back){
  releaseStone(recipient,swapId)
  u.bag[from.index]=back.item
  recipient.bag[back.index]=from.item
  if(u.autoEquip)autoFit(u)
 }else{
  u.bag.splice(from.index,1)
  ;(recipient.bag??=[]).push(from.item)
 }
 if(recipient.autoEquip)autoFit(recipient)
 return ''
}

export const isGroundDrop=v=>v?.kind==='drop'
export const pickupRange=1.3
// A separate ID sequence keeps loot independent from the next soldier's
// identity and the simulation random stream.
export function groundBag(s,team,point){
 const id=s.lastDropId=(s.lastDropId||0)-1
 const drop={kind:'drop',id,team,x:point.x,z:point.z,r:.18,hp:0,at:s.time,spoils:[]}
 ;(s.drops??=[]).push(drop)
 s.index.set(id,drop)
 return drop
}
// Only completed, burning clan buildings can leave a cache. Wall segments
// are cheap and numerous, so keep them out of the weapon and stone rolls.
export function burnHoard(s,clan,v){
 if(!clan||clan.id>-3||v.team!==clan.id||v.kind!=='ruin'||v.site||!(v.burn>0)||v.looted||v.palisade)return null
 const capital=v.id===clan.hallId
 const roll=rand((s.cfg.seed||17)^Math.imul(v.id,2654435761))
 const choose=keys=>keys[Math.floor(roll()*keys.length)]
 const bag=groundBag(s,0,v)
 v.looted=true
 bag.hoard=clan.banner+' hoard'
 function add(key,origin=bag.hoard){
  const t=mint(s,key,3,Math.max(3,clan.era))
  if(catalogue[key])Object.assign(t,sample(key,s))
  t.origin=origin
  bag.spoils.push(t)
 }
 if(capital||roll()<.35)add(choose(['starfang','frostspine','wildfire','nightbloom','bellhammer']),'Epic weapon · '+bag.hoard)
 if(capital||roll()<.45)add(choose(['relic','kingsband','moonband']),'Artifact · '+bag.hoard)
 if(capital||roll()<.16)add(choose(['immortal','immortalFrost','immortalRose']))
 add(choose(['ruby','frost','crystal']))
 return bag
}
export function vaultDropIssue(s,p,u,id){
 if(!activeCarrier(s,p,u)||!Number.isFinite(u.x)||!Number.isFinite(u.z))return inactive
 if(!Number.isSafeInteger(id)||id<=0||!p.vault?.some(t=>t.id===id))return 'Item no longer in the vault.'
 // A different unit may already be carrying out the shared vault's sale.
 if(s.things.some(v=>v.team===p.id&&v.hp>0&&v.tradeOrder?.mode==='sell'&&v.tradeOrder.id===id))return reserved
 return ''
}
function leaveItem(s,p,u,list,index){
 const drop=s.drops?.find(v=>v.team===p.id&&!v.gone&&!v.hoard&&dist(v,u)<=.35)||groundBag(s,p.id,u)
 drop.spoils.push(list.splice(index,1)[0])
 return ''
}
export function dropVaultItem(s,p,u,id){
 const issue=vaultDropIssue(s,p,u,id)
 if(issue)return issue
 // Transfer directly, even with no free bag slots. Never mint a copy.
 return leaveItem(s,p,u,p.vault,p.vault.findIndex(t=>t.id===id))
}
export function dropItem(s,p,u,id){
 if(!activeCarrier(s,p,u)||!Number.isFinite(u.x)||!Number.isFinite(u.z))return inactive
 const from=bagItem(u,id)
 if(from.error)return from.error
 releaseStone(u,id)
 return leaveItem(s,p,u,u.bag,from.index)
}

// Loot uses its own deterministic rolls so picking it up never changes map RNG.
export function makeLoot(s,v){
 if(v.spoils)return
 const d=items[v.def]
 const drops=v.spoils=[...(v.bag||[]),...Object.values(v.worn||{}).filter(Boolean)]
 v.bag=[];v.worn={}
 let seed=((s.cfg.seed||17)^Math.imul(v.id,2654435761))>>>0
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=keys=>keys[Math.floor(roll()*keys.length)]
 const elite=v.hero||v.royal||v.veteran||v.guard||v.kills>=5
 const level=Math.min(12,Math.max(packLevel(v),1+Math.floor(((v.era||1)-1)/2)))
 const q=roll(),quality=q<(elite?.25:.035)?3:q<(elite?.82:.18)?2:q<.55||v.gear>0?1:0
 const weapon=d.civ?'tools':d.siege||d.ship?'hammer':v.range>4?'bow':d.role==='spear'?'pike':v.viking?'axe':'blade'
 if(!drops.some(t=>wares[t.key]?.slot==='weapon'))drops.push(mint(s,weapon,quality,level))
 const extra=pick(['helm','mail','shield','boots','gloves','ring','pendant','cloak'])
 if(!d.civ||elite)drops.push(mint(s,extra,Math.max(0,quality-(roll()<.6?1:0)),level))
 drops.push(mint(s,'crystal'))
 const stone={Fire:'ruby',Ice:'frost',Power:'crystal'}[v.gem]
 if(stone||elite)drops.push(mint(s,stone||pick(['frost','ruby']),Math.max(1,quality),level))
 if(roll()<.25)drops.push(mint(s,'tonic'))
 if(elite||roll()<.07)drops.push(mint(s,'relic',elite?2:1))
 if(!d.civ&&v.team!==0){
  const strong=elite||quality>=2||v.gear>0||v.era>=3
  v.reagents={dust:1,...(roll()<.35?{shard:1}:{}),...(strong?{energy:1}:{}),...(strong&&roll()<.4?{essence:1}:{}),...(strong&&!v.hero&&!v.royal&&(elite||roll()<.5)?{flame:1}:{})}
 }
}
export const collectRange=3
export function collector(u){
 const i=items[u?.def]
 return canPack(u)&&!u.royal&&!i.civ&&!i.siege&&i.n!=='Sovereign'&&(u.atk>0||u.hero)
}
export function toggleCollection(group){
 const troops=group.filter(collector),on=troops.some(u=>u.autoCollect===false)
 for(const u of troops)u.autoCollect=on
 return {total:troops.length,note:'Auto-loot '+(on?'on · 3 m':'off')+' · '+troops.length+' selected'}
}

// Scan natural loot only. Dropping one's own equipment is an explicit
// instruction to leave it behind. Never schedule a move, cancel a swing,
// or attach a second loot ticket to a soldier already following orders.
export function autoCollect(s){
 const p=s.players[0]
 if(!p||p.dead||p.split||s.result)return
 const piles=s.things.filter(v=>v.kind==='corpse'&&!v.gone&&(v.loot||v.reagents||v.spoils?.length))
 for(const v of s.drops||[])if(v.hoard&&v.team===0&&!v.gone&&v.spoils.length)piles.push(v)
 if(!piles.length)return
 // Query nine cells around each pile, even when armies fight on several
 // fronts. Rare caches take precedence over bodies competing for space.
 const key=(x,z)=>x+z*65536,grid=new Map(),cell=x=>Math.floor(x/collectRange)
 for(const u of s.things){
  if(u.team!==0||u.autoCollect===false||!collector(u)||!activeCarrier(s,p,u))continue
  const k=key(cell(u.x),cell(u.z))
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(u)
 }
 if(!grid.size)return
 for(let j=piles.length-1;j>=0;j--){
  const v=piles[j],x=cell(v.x),z=cell(v.z),near=[]
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   const here=grid.get(key(x+dx,z+dz))
   if(here)for(const u of here){
    const d=dist(u,v)
    if(d<=collectRange+1e-8)near.push({u,d})
   }
  }
  near.sort((a,b)=>a.d-b.d||a.u.id-b.u.id)
  for(const {u} of near){
   if(!v.loot&&!v.reagents&&!v.spoils?.length)break
   const before=v.spoils?.length||0
   if(!v.loot&&!v.reagents&&!u.autoEquip&&u.bag?.length>=bagSize(u))continue
   recoverLoot(s,p,u,v,true)
   const taken=before-v.spoils.length
   if(taken){
    u.collected=(u.pickupUntil>s.time?u.collected||0:0)+taken
    u.pickupUntil=s.time+1.25
   }
  }
 }
}
export function recoverLoot(s,p,u,v,automatic=false){
 const drop=isGroundDrop(v)
 if(!canPack(u)||!v||v.gone||!drop&&v.kind!=='corpse')return ''
 if(drop){
  if(automatic&&!v.hoard)return ''
  if(!activeCarrier(s,p,u)||v.team!==p.id||s.index.get(v.id)!==v||
    !s.drops?.includes(v)||!(dist(u,v)<=(automatic?collectRange+1e-8:pickupRange)))return ''
 }else if(!v.spoils&&v.loot)makeLoot(s,v)
 const gold=drop&&!v.reclaimed?0:v.loot||0,share=p.court?Math.floor(gold/4):0
 if(gold){p.stock.gold+=gold-share;if(share)p.court.purse+=share;v.loot=0}
 const bag=u.bag??=[],pile=v.spoils||[]
 if(u.autoEquip&&bag.length>=bagSize(u))autoFit(u)
 const n=Math.max(0,Math.min(pile.length,bagSize(u)-bag.length))
 bag.push(...pile.splice(0,n))
 // Recovering one's own possessions must never farm experience or resources.
 if(drop&&!pile.length){
  v.gone=true
  s.index.delete(v.id)
  s.drops.splice(s.drops.indexOf(v),1)
 }
 const up=!drop&&gainXP(u,(gold?8:0)+n*3)
 if(u.autoEquip&&n&&!up)autoFit(u)
 const msg=[]
 if((!drop||v.reclaimed)&&v.reagents){
   supply(p,v.reagents)
   msg.push(v.reagents.flame?'Vital Flame + materials':'Forge materials')
   delete v.reagents
 }
 if(gold)msg.push(gold+' gold ('+share+' personal)')
 if(n)msg.push(n+' item'+(n>1?'s':'')+' recovered')
 if(up)msg.push('Level '+packLevel(u))
 if(pile.length)msg.push('Bag full · '+pile.length+' left on the field')
 return msg.join(' · ')
}
export function sale(item){
 if(wares[item.key]?.permanent)return 0
 if(catalogue[item.key])return Math.floor(catalogue[item.key].price*.48+item.plus*6+(item.raised?9:0)+(item.conversion||0)*8)
 return Math.max(1,Math.floor(wares[item.key].price*(.46+.33*item.quality+.06*(item.level-1)+item.plus*.19)))
}
export function purchase(p,key){return Math.ceil(wares[key].price*(p.counts?.Market?1:1.2))}
export function temperCost(p,item){
 let level=item.plus+1
 return {gold:level*(p.counts?.Forge||p.counts?.['Imperial Forge']?12:18),iron:level*6,crystal:level}
}
export const salvageYield=t=>t.key==='relic'?3+t.quality:1+t.quality
export const crystals=(p,u,except)=>[...(u.bag||[]),...p.vault].filter(t=>t.key==='crystal'&&t.id!==except)
export function locate(p,u,id){
 for(const [where,list] of [['bag',u.bag||[]],['vault',p.vault],['worn',Object.values(u.worn||{})]]){
   const item=list.find(t=>t.id===id)
   if(item)return {where,list,item}
 }
}
// Validate against the live owner and actual item ID. No resources are spent
// before capacity, slot, level and material checks have succeeded.
export function transact(s,p,u,verb,id){
 if(verb==='drop')return dropItem(s,p,u,id)
 if(verb==='dropVault')return dropVaultItem(s,p,u,id)
 if(!canPack(u)||u.hp<=0||u.team!==p.id||s.index.get(u.id)!==u)return 'Choose a living soldier or worker.'
 const bag=u.bag??=[],worn=u.worn??={},vault=p.vault
 const full=bag.length>=bagSize(u),noRoom='Bag full · Store an item in the vault.'
 if(verb==='buy'||verb==='sell')return 'Order a visit to the Arms Exchange.'
 const found=locate(p,u,id)
 if(!found)return 'Item no longer held.'
 const {where,item,list}=found,{slot}=wares[item.key],i=list.indexOf(item)
 if(wares[item.key].permanent&&verb!=='store'&&verb!=='take')return 'Keep the stone in your bag to prevent death from age.'
 const on=where==='worn'
 const remove=()=>{if(on)delete worn[slot];else list.splice(i,1)}
 switch(verb){
 case 'equip':
  if(on||!slot)return 'Cannot equip this item.'
  if(item.level>packLevel(u))return 'Requires level '+item.level+'.'
  if(worn[slot])list[i]=worn[slot];else remove()
  worn[slot]=item;break
 case 'remove':
  if(!on)return 'Item is not worn.'
  if(full)return noRoom
  remove();bag.push(item);break
 case 'store':
  if(where==='vault')return 'Already stored.'
  if(vault.length>=vaultSize(p))return 'Vault full · Build a storehouse for 24 slots.'
  releaseStone(u,item.id)
  remove();vault.push(item);break
 case 'take':
  if(where!=='vault')return 'Choose an item in the vault.'
  if(full)return noRoom
  remove();bag.push(item);if(u.autoEquip)autoFit(u);break
 case 'salvage':{
   if(on||item.key==='crystal'||item.key==='tonic'||wares[item.key].potion)return 'Cannot salvage this item.'
   const count=salvageYield(item)
   if(vault.length+count-(where==='vault'?1:0)>vaultSize(p))return 'Make room in the vault for crystals.'
   remove();supply(p,salvageMats(item))
   for(let j=0;j<count;j++)vault.push(mint(s,'crystal'))
   break
 }
 case 'use':{
  const kind=wares[item.key].potion
  if(on||!kind&&item.key!=='tonic')return 'Select a potion.'
  if(item.level>packLevel(u))return 'Requires level '+item.level+'.'
  if(kind&&kind!=='heal'){
   u.draught={kind,key:item.key,until:s.time+90}
  }else{
   if(u.hp>=u.max&&!(u.sick>s.time)&&!u.exposure)return 'Already in good health.'
   u.hp=Math.min(u.max,u.hp+Math.ceil((kind?.7:.4)*u.max))
   u.sick=0;u.exposure=null
  }
  remove();break
 }
 case 'temper':{
   if(!slot||item.plus>=3)return 'Cannot upgrade this item further.'
   const cost=temperCost(p,item)
   if(p.stock.gold<cost.gold||p.stock.iron<cost.iron)return 'Not enough gold or iron.'
   const stones=crystals(p,u,id).sort((a,b)=>a.quality-b.quality||a.plus-b.plus||a.level-b.level)
   if(stones.length<cost.crystal)return 'Need '+cost.crystal+' spare Veil crystal'+(cost.crystal>1?'s.':'.')
   const used=new Set(stones.slice(0,cost.crystal))
   for(const src of [bag,vault])for(let j=src.length-1;j>=0;j--)if(used.has(src[j]))src.splice(j,1)
   p.stock.gold-=cost.gold;p.stock.iron-=cost.iron;item.plus++
   break
 }
 default:return 'Unknown action.'
 }
 return ''
}

// A peaceful departure returns the household's possessions, even when a
// storehouse has been lost. The vault stays closed to deposits until cleared.
export function returnGear(p,u){
 if(!p.vault||p.id!==u.team)return
 p.vault.push(...(u.bag||[]), ...Object.values(u.worn||{}).filter(Boolean))
 u.bag=[];u.worn={}
}
