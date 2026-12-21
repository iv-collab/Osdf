import {canPack,autoFit} from './treasure.js'
import {learn,learnReason} from './talents.js'
import {items} from './world.js'

// Keep the field shortcut useful for manoeuvres. The whole army order also
// includes wall defenders without telling them to abandon their posts.
export function armySelection(s,p,includePosts=true){
 return s.things.filter(u=>u.kind==='u'&&u.team===p.id&&u.hp>0&&!u.dead&&!u.royal&&
  !items[u.def].civ&&!u.hidden&&!u.embarked&&(includePosts||!u.post))
}

// A stale selection must never spend points on a dead or converted soldier.
// Recheck at dispatch, even if a panel already showed an eligible count.
function carriers(s,p,units){
 if(s.result||s.players[p?.id]!==p)return []
 return [...new Set(units)].filter(u=>canPack(u)&&u.hp>0&&!u.dead&&u.team===p.id&&
   !u.embarked&&!u.hidden&&s.index.get(u.id)===u)
}
export function trainSelection(s,p,units,key,apply=false){
 const group=carriers(s,p,units)
 let eligible=0,upgraded=0
 for(const u of group){
  if(learnReason(u,key))continue
  eligible++
  if(apply&&!learn(u,key))upgraded++
 }
 return {total:group.length,eligible,upgraded}
}

export function fitSelection(s,p,units,automatic){
 const group=carriers(s,p,units)
 let slots=0,improved=0
 for(const u of group){
  if(typeof automatic==='boolean')u.autoEquip=automatic
  if(automatic===false)continue
  const n=autoFit(u)
  slots+=n
  if(n)improved++
 }
 const prefix=automatic===false?'Auto on loot disabled':automatic===true?'Auto on loot enabled':'Auto-fit'
 const result=automatic===false?group.length+' units':slots?improved+' of '+group.length+' improved · '+slots+(slots===1?' slot':' slots'):group.length+(group.length===1?' bag':' bags')+' checked · Best gear worn'
 return {total:group.length,slots,improved,note:group.length?prefix+' · '+result:'No eligible bags'}
}
