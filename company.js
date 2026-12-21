import {roster,elites,items,B,roman,degree,honours} from './world.js'
import {stills} from './stills.js'
import {medal} from './medals.js'
import {ico} from './ui.js'

export const member=(tab,j)=>(tab===1?elites:roster)[j]
function card(s,h,j,elite){
 const p=s.players[0],u=s.index.get(s.heroIds[j]),alive=u?.hp>0
 const {n,profession,artKey,ability,summary,m}=h
 const exists=d=>s.things.some(v=>!v.team&&v.hp>0&&items[v.def]===d&&!v.site&&!v.up)
 const source=h.horse?B[28]:B[26]
 const hasHall=exists(B[65])
 const status=alive?Math.ceil(u.hp)+' / '+u.max+' HP':'Fallen'
 const health=alive?Math.min(u.hp/u.max,1):0
 const role=elite?['Shield infantry','Heavy infantry','Heavy cavalry'][j]:profession
 const detail=elite?['Round shield and short sword. Holds the front line.','Heavy mace and bronze armour. Breaks infantry lines.','Armoured warhorse. Ride down enemy archers.'][j]:summary
 const title=elite?('Era '+roman[h.req]+' · '+source.title):ability+' · '+h.radiusM+' m'
 const needsEra=elite&&p.era<h.req
 const cta=elite?(needsEra?'Requires Era '+roman[h.req]:exists(source)||hasHall?'Find trainer':'Find '+source.title.toLowerCase()):alive?'Focus':hasHall?'Recall · 180 gold':'Hall required'
 const lock=needsEra||!elite&&!alive&&!hasHall
 const action=elite?'muster':alive?'focus':'revive'
 return `<article class="warriorCard ${artKey}">
  <button class="unitArt" data-act="portraitUnit-${j}" aria-label="Inspect ${n} in the 3D Gallery"><img alt="" src="${stills[artKey]}"><span>${ico('guide')}Inspect</span></button>
  <section><small>${role}</small><h2>${n}</h2>
  ${elite?`<div class="vital">${m.HP} HP · ${m.Attack} attack · ${m.Pop} pop.</div>`:`<div class="vital"><i style="--pct:${100*health}%"></i>${status}</div>`}
  <h3>${title}</h3><p>${detail}</p></section>
  <button class="lead" data-act="${action}-${j}" ${lock?'disabled':''}>${cta}${!elite&&alive?'<kbd>F'+(2+j)+'</kbd>':''}</button>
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
 const hints=['Tap a portrait to inspect it. Recall fallen heroes at the Hall of Champions for 180 gold.',
  'A Hall of Champions can train all three units from Era II.',
  'Earn ranks in this battle by delivering supplies and defeating enemies.']
 return `<section class="company" data-page="${tab}" role="dialog" aria-modal="true" aria-label="Company">
 <header><h1>${ico('shield')}Company</h1>
 <nav>${['Heroes','Elites','Honours'].map((name,k)=>`<button data-act="company-${k}" aria-pressed="${tab===k}">${name}</button>`).join('')}</nav>
 <button data-act="close" aria-label="Close company">${ico('close')}</button></header>
 <div class="roll ${tab===2?'awards':''}">${tab===2?honours.map(a=>honoursRow(player,a)).join(''):(league?elites:roster).map((h,j)=>card(s,h,j,league)).join('')}</div>
 <footer>${hints[tab]}</footer></section>`
}
