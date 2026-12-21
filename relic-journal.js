import {stones,stoneCooldown} from './stones.js'
import {siteForms,omenInfo,siteCache} from './sanctums.js'
import {plates} from './relic-plates.js'
import {wares} from './treasure.js'
import {sample} from './stock.js'
import {art} from './treasure-art.js'

const forms=Object.keys(siteForms)
const elements={fire:['Fire','#ffae6d'],frost:['Ice','#9ce9fe'],poison:['Poison','#c0de75']}
const time=n=>Math.floor(n/60)+'m '+String(n%60).padStart(2,'0')+'s'
const marks=['I','II','III','IV','V','VI','VII','VIII','IX']
const glyph=(d)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${d}"/></svg>`

function cofferNote(chest,s){
 const action=chest.taken?'Recovered':chest.retry?'Clear space in your bag or vault':'Step within 5 m to collect'
 const stone=stones[chest.key]
 if(stone)return `<div class="rjLoot rjStone" style="--stone:${stone.color}">${art(chest.key)}<div><b>${wares[chest.key].name} · ${action}</b>
  Keep in a unit’s bag to prevent death from old age.<br>${stone.effect} All stones share a ${stoneCooldown}-second cooldown.</div></div>`
 const t=sample(chest.key,s),d=wares[t.key]
 return `<div class="rjLoot">${art(t.key)}<div><b>${d.name} · Legendary · Lv ${t.level}</b>
  ${t.aura.kind==='attack'?'Damage':'Protection'} +${t.aura.power}% within 5 m<br>${action}</div></div>`
}
export function openJournal(site,s){
 if(document.getElementById('relicJournal'))return
 let form=site.form,element=site.element
 const d=document.createElement('dialog')
 d.id='relicJournal'
 d.setAttribute('aria-label','Field journal')
 d.innerHTML=`<section class="rjPage">
 <div class="rjHead"><span>${glyph('M2 5q6-3 10 1 4-4 10-1v15q-6-3-10 0-4-3-10 0zM12 6v14')} Field journal</span><i></i><small>Ancient sites</small>
 <button aria-label="Close journal" data-rj="close" autofocus>${glyph('M5 5l14 14M5 19 19 5')}</button></div>
 <div class="rjMain">
 <div class="rjArt">
 <button class="rjPlate" data-rj="zoom" aria-label="Enlarge illustration"><img alt=""><span>${glyph('M12 6v10M7 11h10M21 21l-5-5M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0')}</span></button>
 <nav><button data-rj="back" aria-label="Previous illustration">${glyph('M15 5l-7 7 7 7')}</button><span></span><button data-rj="next" aria-label="Next illustration">${glyph('M9 5l7 7-7 7')}</button></nav>
 </div>
 <article tabindex="0"></article>
 </div>
 <footer>${forms.map((f,i)=>`<button data-rj="${f}" title="${siteForms[f][0]}" aria-label="${siteForms[f][0]}"><img alt=""><span>${marks[i]}</span></button>`).join('')}</footer>
 </section>`
 const $=q=>d.querySelector(q)
 const article=$('article'),img=$('.rjPlate img')
 for(const f of forms)$(`[data-rj="${f}"] img`).src=plates[f]
 function show(){
  const local=form===site.form
  const known=local&&site.revealed
  const [name,,lore]=siteForms[form]
  const [label,color]=elements[element]
  d.style.setProperty('--element',color)
  for(const f of forms)$(`[data-rj="${f}"]`).setAttribute('aria-pressed',String(f===form))
  img.src=plates[form]
  img.alt=name
  $('.rjArt nav span').textContent='Plate '+marks[forms.indexOf(form)]+' / IX'
  const outcome=positive=>{
   const info=omenInfo({element,positive})
   return `<div class="rjEffect" style="--hue:${info.color}"><b>${positive?'Blessing':'Curse'} · ${info.name}</b>${info.desc}</div>`
  }
  article.innerHTML=`<div class="rjKicker">${local?(site.salvage?'Unearthed ruin':'Selected site')+' &nbsp; ◆ &nbsp; '+label:'Field notes &nbsp; ◆ &nbsp; '+(forms.indexOf(form)<4?'Sanctuaries':'Remnants')}</div>
   <h2>${name}</h2><p>${lore}</p>
   ${local&&siteCache(site)?.seen?cofferNote(siteCache(site),s):''}
   <div class="rjStats"><span>Radius<b>5 m</b></span><span>Stay<b>${local?time(site.duration):'2–3 min'}</b></span><span>Power lasts<b>${local?time(site.lifetime):'2–3 min'}</b></span></div>
   ${local?'':`<div class="rjElements">${Object.keys(elements).map(k=>`<button data-rj="${k}" aria-pressed="${element===k}">${elements[k][0]}</button>`).join('')}</div>`}
   ${known?outcome(site.positive):outcome(true)+outcome(false)}
   <div class="rjNotes">${local&&site.claimed?'Recovered <b>'+(wares[site.find]?.name||'treasure')+'</b>.':'The first of your units to finish the stay takes a treasure for the bag or vault.'} Each unit can awaken a site once. Leaving early resets the timer. ${known?'':'The first awakening reveals which power this site holds.'}
   ${local&&!siteCache(site)?.seen?'<br><b>Scout for hidden treasure.</b> Pass within 12 m of ancient sites. Fog and blizzards reduce sight. Gold rings mark legendary weapons. A red, blue or pink ring marks the land’s hidden Immortal Stone.':''}</div>
   ${local?'':`<button class="rjReturn" data-rj="${site.form}">Return to selected site</button>`}`
  article.scrollTop=0
 }
 function move(n){
  form=forms[(forms.indexOf(form)+n+forms.length)%forms.length]
  if(form===site.form)element=site.element
  show()
 }
 const zoom=b=>{
  d.classList.toggle('rjZoom',b)
  $('.rjPlate').setAttribute('aria-label',b?'Restore illustration':'Enlarge illustration')
  $('.rjPlate').style.setProperty('--focus','50% 50%')
 }
 function aim(e){
  if(!d.classList.contains('rjZoom'))return
  const box=$('.rjPlate').getBoundingClientRect()
  $('.rjPlate').style.setProperty('--focus',`${100*(e.clientX-box.x)/box.width}% ${100*(e.clientY-box.y)/box.height}%`)
 }
 $('.rjPlate').addEventListener('pointermove',aim)
 d.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.rj
  if(e.target===d||action==='close'){d.close();return}
  if(action==='zoom'){zoom(!d.classList.contains('rjZoom'));return}
  if(action==='next'||action==='back'){move(action==='next'?1:-1);return}
  if(forms.includes(action)){form=action;if(form===site.form)element=site.element;show()}
  if(elements[action]){element=action;show();$(`[data-rj="${action}"]`).focus({preventScroll:true})}
 })
 const key=e=>{
  if(!d.open)return
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();if(d.classList.contains('rjZoom'))zoom(false);else d.close()}
  if(/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
 }
 window.addEventListener('keydown',key,true)
 d.addEventListener('close',()=>{window.removeEventListener('keydown',key,true);d.remove()},{once:true})
 document.body.append(d)
 show();d.showModal()
}
