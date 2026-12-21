import {due} from './lifespan.js'
// The age browser and the construction palette share one source of prices,
// requirements and monument effects. No resources are spent by browsing.
import {all,items,eras,roman,B,R} from './world.js'
import {emblem} from './council.js'
import {fee,missing,resultText,eligible} from './sim.js'
import {rule} from './building-rules.js'
import {ico,button,esc,cap,badge,timeStr} from './ui.js'

const monuments=all('monuments')
const status=(s,p)=>{
 let army=0,workers=0,wounded=0,structures=0,building=0
 for(const u of s.things){
  if(u.team!==p.id||u.hp<=0)continue
  if(u.kind==='u'){
   if(items[u.def].civ)workers++
   else army++
   if(u.hp<u.max)wounded++
  }
  if(u.kind==='b'){
   if(u.site)building++
   else structures++
  }
 }
 return {army,workers,wounded,structures,building}
}
export const fieldStrip=()=>button('reports',
 [['battle','Troops'],['shield','Wounded'],['sword','Kills'],['banner','Lost']].map(([icon,label])=>
 '<span>'+ico(icon)+label+' <b>0</b></span>').join('')+ico('forward'),'fieldStrip fullOnly','Battle statistics')
export function fieldUpdate(hud,s,p){
 const el=hud.querySelector('.fieldStrip')
 if(!el||el.hidden)return
 const {army,wounded}=status(s,p)
 const values=[army,wounded,p.kills,p.lost]
 el.querySelectorAll('b').forEach((b,j)=>{
  if(b.textContent!==String(values[j]))b.textContent=values[j]
 })
 el.classList.toggle('wounded',wounded>0)
}
const frame=(s,p,stats,html)=>`<section class="fpBox">
 <header><span>${badge(p.nation)}<b>${esc(p.nation)}</b></span>
 <nav>${button('progress','Era progression',stats?'':'selected') + button('reports','Battle statistics',stats?'selected':'')}</nav>
 <span><time>${timeStr(s.time)}</time>${button('cancel',ico('close'),'fpClose','Close panel')}</span></header>
 ${html}</section>`
const lock='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>'
export function eraPanel(s,p,pic){
 const owned=p.landmarks.map(k=>items[k])
 const site=s.things.find(v=>v.team===p.id&&v.kind==='b'&&v.hp>0&&v.site&&items[v.def].s==='monuments')
 const labor=s.things.some(v=>v.team===p.id&&v.kind==='u'&&v.hp>0&&items[v.def].civ&&!items[v.def].ship)
 const card=(name,j)=>{
  const era=j+1,finished=owned.find(i=>i.req===era),active=era===p.era&&!finished,past=era<p.era||finished
  const options=monuments.filter(i=>i.req===era&&eligible(p,i))
  const price=fee(p,options[0])
  const final=era===eras.length
  const notice=finished?'Monument built':past?'Earlier era':active?(site?'Under construction':'Current era'):'Locked'
  const unlocks=B.filter(i=>i.req===era&&eligible(p,i))
  const choice=i=>{
   const chosen=finished===i||site?.def===i.id,available=active&&!site
   const issue=rule(s,p,i)||(!labor?'Train a worker':missing(p,fee(p,i)))
   const name=esc(i.title)
   const description=chosen&&site?.def===i.id?Math.floor(site.site*100)+'% complete · Locate':esc(resultText(i))
   const body=pic(i,era)+'<span><b>'+name+'</b><small>'+description+'</small></span>'
   const classes='fpOption'+(chosen?' chosen':'')
   if(site?.def===i.id)return button('inspect-'+site.id,body,classes,'Locate '+i.title)
   if(available)return button('place-'+i.id,body+ico('forward'),classes,issue?'Build '+i.title+' · '+issue:'Build '+i.title)
   return '<div class="'+classes+'">'+body+(chosen?'✓':'')+'</div>'
  }
  const bill=Object.entries(price).map(([k,n])=>`<span class="${active&&p.stock[k]<n?'poor':''}">${emblem(R.indexOf(k))}<b>${n}</b>${cap(k)}</span>`).join('')
  return `<article class="fpEra ${active?'present':past?'past':'future'}" data-era="${era}">
   <div class="fpNotice">${past?'✓':active?'◆':lock} ${notice}</div>
   <div class="fpNumeral">${roman[era]}</div><h3>${esc(name)}</h3>
   <div class="fpStep">${past?'Monument choices':final?(s.cfg.mode==='wonder'?'Complete to win':'Final monument'):'Advance to '+roman[era+1]+' · Choose one'}</div>
   <div class="fpChoices">${options.map(choice).join('')}</div>
   <div class="fpCost"><b>${active&&!site?'Worker and resources required':'Monument cost'}</b><div>${bill}</div></div>
   <div class="fpUnlock"><span>${unlocks.length?unlocks.length+' building'+(unlocks.length===1?'':'s')+' unlocked in '+roman[era]:'New troops in '+roman[era]}</span>
    <div>${(unlocks.length?unlocks:all('warriors').filter(i=>i.req===era)).slice(0,5).map(i=>'<span data-tip="'+esc(i.title)+'" aria-label="'+esc(i.title)+'">'+pic(i,era)+'</span>').join('')}</div></div>
  </article>`
 }
 const atRisk=p.era<eras.length?due(s,p):0
 return frame(s,p,false,`<div class="fpIntro"><h2>Monuments of the realm</h2><p>${atRisk?atRisk+(atRisk===1?' soldier will die':' soldiers will die')+' on advancement. Carry an Immortal Stone in each bag to prevent this.':'Soldiers serve two eras. Modernize buildings before they fall three eras behind.'}</p></div>
  <div class="fpCards">${eras.map(card).join('')}</div>
  <footer>${eras.map((name,j)=>button('showera-'+(j+1),roman[j+1],p.era===j+1?'here':'','View '+name)).join('')}</footer>`)
}
export function centerEra(drawer,n){
 const rail=drawer.querySelector('.fpCards'),card=rail?.querySelector('[data-era="'+n+'"]')
 if(!card)return
 rail.scrollLeft=card.offsetLeft-(rail.clientWidth-card.offsetWidth)/2
 rail.scrollTop=0
 drawer.querySelectorAll('.fpBox footer button').forEach((el,j)=>el.classList.toggle('spot',j+1===n))
}
export function battleReport(s,p){
 const {army,workers,wounded,structures,building}=status(s,p)
 const values=[['Troops',army],['Civilians',workers],['Wounded',wounded],['Buildings',structures],['In progress',building],['Technologies',p.tech.length]]
 const rival=q=>`<tr><th>${badge(q.nation)}${esc(q.nation)}</th><td>${roman[q.era]}</td><td>${q.kills}</td><td>${q.lost}</td><td>${q.dead?'Fallen':'Standing'}</td></tr>`
 return frame(s,p,true,`<div class="fpIntro"><h2>Field report</h2><p>${esc(eras[p.era-1])} · Population ${p.pop} / ${p.cap}</p></div>
 <div class="fpData"><div>${values.map(([k,n])=>'<span>'+k+'<b>'+n+'</b></span>').join('')}</div>
 <table><thead><tr><th>Realm</th><th>Era</th><th>Kills</th><th>Lost</th><th>State</th></tr></thead><tbody>${s.players.map(rival).join('')}</tbody></table>
 <nav>${button('people',ico('people')+'People','')+button('council',ico('keep')+'Council','')+button('army',ico('battle')+'Army','')}</nav></div>`)
}
