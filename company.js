import {roster,elites,items,B,roman,degree,honours} from './world.js'
import {stills} from './stills.js'
import {medal} from './medals.js'
import {ico} from './ui.js'
import {art} from './treasure-art.js'

export const member=(tab,j)=>(tab===1?elites:roster)[j]
const amount=n=>Math.floor(n).toLocaleString('en-US')
const room=p=>Math.max(0,p.cap-p.pop-(p.queued||0))
function hire(s,p,h,j,hasHall){
 const fresh=h.recruitCost&&s.heroIds[j]==null
 const fee=fresh?h.recruitCost:h.recallCost??180
 const quote=(fresh?'Recruit':'Recall')+' · '+amount(fee)+' gold'
 const capacity=h.pop?' · '+h.pop+' pop.':''
 const need=quote+capacity
 const act='revive-'+j
 if(!hasHall){
  if(p.era<B[65].req)return {act,need,cta:'Hall of Glory · Era '+roman[B[65].req],lock:true}
  const building=s.things.some(v=>!v.team&&v.hp>0&&items[v.def]===B[65])
  return building?{act,need,cta:'Finish Hall of Glory',lock:true}:{act:'buildhall',need,cta:'Build Hall of Glory'}
 }
 if(p.stock.gold<fee)return {act,need,cta:'Need '+amount(fee-Math.floor(p.stock.gold))+' more gold',lock:true}
 if(room(p)<h.pop)return {act,need,cta:'Build a house',lock:true}
 return {act,need:(fresh?h.m.HP+' HP · '+h.m.Attack+' attack':'Fallen · '+h.m.HP+' HP')+capacity,cta:quote}
}
function card(s,h,j,elite){
 const p=s.players[0],u=s.index.get(s.heroIds[j]),alive=u?.hp>0
 const {n,profession,artKey,ability,summary,m}=h
 const exists=d=>s.things.some(v=>!v.team&&v.hp>0&&items[v.def]===d&&!v.site&&!v.up)
 const source=h.horse?B[28]:B[26]
 const hasHall=exists(B[65])
 const health=alive?Math.min(u.hp/u.max,1):0
 const role=elite?['Shield infantry','Heavy infantry','Heavy cavalry'][j]:profession
 const detail=elite?['Round shield and short sword. Holds the front line.','Heavy mace and bronze armour. Breaks infantry lines.','Armoured warhorse. Ride down enemy archers.'][j]:summary
 const title=elite?('Era '+roman[h.req]+' · '+source.title):ability+' · '+h.radiusM+' m'
 const needsEra=elite&&p.era<h.req
 const {act,cta,lock,need}=elite?{act:'muster-'+j,lock:needsEra,cta:needsEra?'Requires Era '+roman[h.req]:exists(source)||hasHall?'Find trainer':'Find '+source.title.toLowerCase()}:
  alive?{act:'focus-'+j,cta:'Focus'}:hire(s,p,h,j,hasHall)
 const crest=artKey==='dorian'?`<b class="gloryBanner">${ico('banner')}Banner · Allies take 15% less damage within 8 m</b>`:''
 return `<article class="warriorCard ${artKey}">
  <button class="unitArt" data-act="portraitUnit-${j}" aria-label="Inspect ${n} in the 3D Gallery"><img alt="" src="${stills[artKey]}"><span>${ico('guide')}Inspect</span></button>
  <section><small>${role}</small><h2>${n}</h2>
  ${elite?`<div class="vital">${m.HP} HP · ${m.Attack} attack · ${m.Pop} pop.</div>`:
    alive?`<div class="vital"><i style="--pct:${100*health}%"></i>${Math.ceil(u.hp)} / ${u.max} HP</div>`:
    `<div class="vital waiting">${need}</div>`}
  <h3>${title}${elite?'':`<em title="Ability cooldown">${ico('clock')}${h.cooldown} s</em>`}</h3><p>${detail}</p>${crest}</section>
  <button class="lead" data-act="${act}" ${lock?'disabled':''}>${cta}${!elite&&alive?'<kbd>F'+(2+j)+'</kbd>':''}</button>
 </article>`
}
function honoursRow(p,a){
 const tier=degree(p,a)
 return `<article class="service"><div><h2>${a.name}</h2><p>${a.value(p).toLocaleString('en-US')} ${a.goal}</p></div>
 <ol>${a.levels.map((n,k)=>`<li class="${k+1===tier?'earned':k>=tier?'unearned':'passed'}">
 <strong>${roman[k+1]}</strong><div>${medal(a.family,k+1)}</div><span>${k+1===tier?'Current':k<tier?'Earned':n.toLocaleString('en-US')}</span></li>`).join('')}</ol></article>`
}
export function company(s,tab=0){
 const league=tab===1,player=s.players[0]
 const hints=['Recruit Dorian or recall fallen heroes at the Hall of Glory. Choose a portrait to inspect it.',
  'A Hall of Glory can train all three units from Era II.',
  'Earn ranks in this battle by delivering supplies and defeating enemies.']
 return `<section class="company" data-page="${tab}" role="dialog" aria-modal="true" aria-label="Company">
 <header><h1>${ico('shield')}Company</h1>
 <nav>${['Heroes','Elites','Honours'].map((name,k)=>`<button data-act="company-${k}" aria-pressed="${tab===k}">${name}</button>`).join('')}</nav>
 ${tab===0?`<div class="gloryBank"><b>${art('gold')}${amount(player.stock.gold)} gold</b><span>${ico('people')}${room(player)} free pop.</span></div>`:''}
 <button data-act="close" aria-label="Close company">${ico('close')}</button></header>
 <div class="roll ${tab===2?'awards':league?'':'glory'}">${tab===2?honours.map(a=>honoursRow(player,a)).join(''):(league?elites:roster).map((h,j)=>card(s,h,j,league)).join('')}</div>
 <footer>${hints[tab]}</footer></section>`
}
