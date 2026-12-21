import {items,roman} from './world.js'
import {ico,esc,cap,options,costText} from './ui.js'
import {folkRole,profileFor,skins,hairs,dyes,eyes,marks,styles,beards,looks} from './folk-profile.js'
import {contracts,quote,commission} from './trades.js'
import {fittingRoom,likeness} from './folk-stage.js'
import {describeFighter} from './combat.js'

const poses={idle:'At rest',walk:'Walk',carry:'Haul supplies',harvest:'Harvest',wood:'Fell timber',mine:'Mine',build:'Build',heal:'Treat',attack:'Strike',loot:'Loot',climb:'Climb',watch:'On watch'}
const roleName={worker:'Workers',builder:'Builders',medic:'Medics',citizen:'Citizens'}
const btn=(k,title,html=title,cls='')=>`<button type="button" class="${cls}" data-fk="${k}" title="${esc(title)}" aria-label="${esc(title)}">${html}</button>`
const text=(k,v)=>`<label class="fkField"><span>${k}</span>${v}</label>`
const choice=(label,k,list,val)=>text(label,`<select data-change="${k}">${options(list,val)}</select>`)
function swatches(title,k,list,val){
 return `<fieldset class="fkColors"><legend>${title}</legend><div>${list.map((c,i)=>btn(k+':'+c,title+' '+(i+1),`<i style="background:${c}"></i>`,val===c?'chosen':'')).join('')}</div></fieldset>`
}
const groupNames=['Light','Medium','Broad'],buildNames=['Lean','Fit','Powerful']
const bodyType=(a,b)=>buildNames[a]+' · '+groupNames[b]
const level=x=>Math.round(x*2)
const toMap=v=>Object.fromEntries(v.map(t=>[t,cap(t)]))

export function openPeople({s,p,units,select,jump,refresh,notify,act}){
 if(document.getElementById('peopleDialog')?.open)return
 const people=s.things.filter(v=>v.team===p.id&&v.kind==='u'&&v.hp>0&&folkRole(v))
 if(!people.length){notify('Train a worker at the manor to open People');return}
 let u=units.find(v=>people.includes(v))||people[0],tab='look',filter='',zoom=false,still=false,pose='idle',rendered=null,rosterFrame
 const picked=new Set(units.filter(v=>v.team===p.id&&v.kind==='u'&&v.hp>0&&!v.embarked&&!v.hidden))
 if(!picked.size)picked.add(u)
 const profile=v=>profileFor(v,v.livery||p.color,p.era)
 const d=document.createElement('dialog')
 d.id='peopleDialog'
 d.setAttribute('aria-label','People of the realm')
 d.innerHTML=`<div class="fkWindow">
 <header class="fkBar"><span class="fkSeal">${ico('people')}</span><div><h2>People</h2><p>${esc(p.nation)} &nbsp;·&nbsp; Era ${roman[p.era]}</p></div>
 <div class="fkTabs">${btn('look','Appearance')+btn('trade','Upgrades')}</div>${btn('leave','Close People',ico('close'),'fkExit')}</header>
 <aside class="fkRoster"><div class="fkFilter"><select aria-label="Filter roster" data-change="filter">${options({'':'All villagers  ·  '+people.length,...Object.fromEntries(Object.entries(roleName).filter(([k])=>people.some(v=>folkRole(v)===k)))},'')}</select></div>
 <div class="fkList"></div><div class="fkAll">${btn('all','Select shown')+btn('none','Clear selection','Clear')}</div></aside>
 <section class="fkStage"><div class="fkSky"></div><div class="fkCompass"><span></span></div><div class="fkGround"></div>
 <div class="fkPortrait" aria-label="Drag to rotate character"></div>
 <div class="fkName"></div>
 <div class="fkRotation">${btn('left','Turn left','‹')+btn('right','Turn right','›')}</div>
 <div class="fkAnimator">${btn('zoom','Show face','Face')}<select data-change="pose" aria-label="Preview motion">${options(poses,pose)}</select>${btn('pause','Pause motion',ico('pause'))}</div></section>
 <div class="fkEditor"></div>
 <footer class="fkFoot"><div class="fkSummary"></div><div class="fkNav">${btn('find','Find this villager on the map',ico('target')+' Locate')+btn('orders','Issue group orders',ico('banner')+' Give orders','fkPrimary')}</div></footer>
 </div>`
 document.body.appendChild(d)
 const q=selector=>d.querySelector(selector),stage=fittingRoom(q('.fkPortrait'),p)
 const shown=()=>people.filter(v=>!filter||folkRole(v)===filter)
 const available=v=>!v.hidden&&!v.embarked&&!v.post&&!v.up
 const control=k=>q('[data-fk="'+k+'"]')
 const renderSummary=()=>{
  const ready=[...picked].filter(v=>v.atk>0).length
  q('.fkSummary').innerHTML=`<strong>${picked.size} selected</strong><span>${ready} armed &nbsp; · &nbsp; ${[...picked].filter(v=>v.def===32).length} medics</span>`
  control('orders').disabled=!picked.size
  control('none').disabled=!picked.size
  for(const node of d.querySelectorAll('.fkRow input'))node.checked=picked.has(people[+node.dataset.unit])
 }
 const portraits=new Map()
 function renderRoster(){
  const pane=q('.fkList'),y=pane.scrollTop,list=shown()
  pane.innerHTML=list.map(v=>{
   const a=profile(v),n=people.indexOf(v),label=esc(a.name)
   return `<div class="fkRow ${v===u?'current':''}"><button type="button" data-fk="person:${n}"><canvas width="98" height="98"></canvas><span><b>${label}</b><small>${esc(items[v.def].title)}${v.task==='gather'?' · '+esc(v.job):''}</small><i style="--pct:${Math.min(100,v.hp/v.max*100)}%"></i></span></button><input type="checkbox" data-unit="${n}" aria-label="Add ${label} to group" ${picked.has(v)?'checked':''} ${available(v)?'':'disabled'}></div>`
  }).join('')
  pane.scrollTop=y
  let i=0
  cancelAnimationFrame(rosterFrame)
  const nodes=[...pane.querySelectorAll('canvas')]
  function paint(){
   const now=performance.now()
   do{
    const v=list[i],el=nodes[i++],old=portraits.get(v)
    if(!el)return
    if(old)el.getContext('2d').drawImage(old,0,0)
    else {likeness(el,v,p);portraits.set(v,el)}
   }while(i<list.length&&performance.now()-now<9)
   if(i<list.length)rosterFrame=requestAnimationFrame(paint)
  }
  rosterFrame=requestAnimationFrame(paint)
  renderSummary()
 }
 function heading(){
  const a=profile(u),n=describeFighter(s,u)
  q('.fkName').innerHTML=`<h3>${esc(a.name)}</h3><span>${esc(items[u.def].title)} &nbsp; · &nbsp; ${Math.ceil(u.hp)}/${u.max} HP &nbsp; · &nbsp; ${n.kind==='Support'?'Support':+n.power.toFixed(1)+' ATK'}</span>`
 }
 function renderLook(){
  const a=profile(u),m=level(a.muscle),b=level(a.mass)
  const triples=[2,1,0].map(y=>[0,1,2].map(x=>btn('shape:'+y+x,bodyType(y,x),`<svg viewBox="0 0 42 36" aria-hidden="true"><circle fill="currentColor" cx="21" cy="6" r="4.3"/><path fill="currentColor" d="M17 11Q${8-2*y} 11 ${9-y*2} 16L${7-y*2} 27L${10-y*2} 27L${14-y} 18L${16-1.6*x} 28L${15-x} 34L${20} 34L21 29L22 34H${27+x}L${26+1.6*x} 28L${28+y} 18L${32+y*2} 27L${35+y*2} 27L${33+y*2} 16Q${34+2*y} 11 25 11Z"/></svg>`,y===m&&x===b?'chosen':'')).join('')).join('')
  return `<div class="fkSection"><h3>Identity</h3>${btn('roll','Randomize appearance','Randomize')}</div>
   <div class="fkPair">${text('Name',`<input maxlength="22" data-change="name" value="${esc(a.name)}" autocomplete="off">`)+choice('Body','female',{0:'Male',1:'Female'},+a.female)}</div>
   <div class="fkMeasure"><div><p>Build</p><div class="fkMatrix">${triples}</div></div>
   <div><p>${bodyType(m,b)}</p><label>Height <output>${Math.round(100*a.height)} cm</output><input type="range" min="155" max="191" value="${Math.round(100*a.height)}" data-change="height"></label>${choice('Outfit','outfit',looks,a.outfit)}</div></div>
   ${swatches('Clothing dye','cloth',dyes,a.cloth)}
   <div class="fkSection"><h3>Face &amp; hair</h3>${btn('undo','Restore original appearance','Reset')}</div>
   <div class="fkPair">${choice('Face','face',Array.from({length:8},(_,i)=>'Face 0'+(i+1)),a.face)+choice('Markings','detail',toMap(marks),a.detail)+choice('Hair','style',styles,a.style)+(a.female?choice('Trim','trim',{'#eac576':'Honey','#e2d2b7':'Linen','#c49249':'Brass','#ecd6b6':'Ivory'},a.trim):choice('Beard','beard',beards,a.beard))}</div>
   ${swatches('Skin','skin',skins,a.skin)+swatches('Hair','hair',hairs,a.hair)+swatches('Eyes','eyes',eyes,a.eyes)}
   <p class="fkHint">Changes apply immediately. Save the match to keep them.</p>`
 }
 function renderTrades(){
  return `<div class="fkSection"><h3>Village trades</h3><strong>Era ${roman[p.era]}</strong></div>
  <p class="fkHint">Each rank improves all eligible villagers, including future recruits. Unlock ranks in Eras I, II and IV.</p>
  <div class="fkStock">${costText(Object.fromEntries(['food','wood','iron','stone','gold'].map(k=>[k,Math.floor(p.stock[k])])) )}</div>
  <div class="fkTrades">${contracts.map(c=>{
    const {rank,cost,reason}=quote(p,c)
    return `<div class="fkTrade">${ico(c.icon)}<section><b>${c.title}</b><em>${rank} / 3</em><p>${c.effect} per rank</p>${rank<3?'<small>'+costText(cost)+'</small>':''}</section><button type="button" data-fk="buy:${c.key}" ${reason?'disabled':''}>${reason||'Train '+roman[rank+1]}</button></div>`
  }).join('')}</div>`
 }
 function editor(){
  for(const k of ['look','trade'])control(k).classList.toggle('chosen',k===tab)
  const panel=q('.fkEditor'),y=tab===rendered?panel.scrollTop:0
  panel.innerHTML=tab==='look'?renderLook():renderTrades()
  panel.scrollTop=y;rendered=tab
 }
 function render(){
  renderRoster();heading();stage.set(u,pose);editor()
 }
 function change(patch){
  u.appearance={...u.appearance,...patch}
  u.lookVersion=(u.lookVersion||0)+1
  portraits.delete(u);render()
 }
 function focus(v){
  if(v!==u&&picked.size===1&&picked.has(u))picked.clear()
  u=v
  if(!picked.size&&available(v))picked.add(v)
  render()
 }
 function zoomView(){
  zoom=!zoom
  const b=control('zoom')
  b.textContent=zoom?'Body':'Face';b.title=zoom?'Show full body':'Show face';b.setAttribute('aria-label',b.title)
  q('.fkStage').classList.toggle('closeup',zoom)
  stage.closeup(zoom)
 }
 d.addEventListener('click',e=>{
  const button=e.target.closest('button[data-fk]')
  if(!button||button.disabled)return
  const [k,v]=button.dataset.fk.split(':')
  switch(k){
   case 'leave':d.close();break
   case 'person':focus(people[+v]);break
   case 'look':case 'trade':tab=k;editor();break
   case 'all':shown().filter(available).forEach(v=>picked.add(v));renderSummary();break
   case 'none':picked.clear();renderSummary();break
   case 'orders':d.close();select([...picked]);act('orders');break
   case 'find':d.close();select([u]);jump(u);break
   case 'left':case 'right':stage.rotate(k==='left'?.58:-.58);break
   case 'pause':still=!still;stage.pause(still);button.innerHTML=ico(still?'play':'pause');button.title=still?'Play motion':'Pause motion';button.setAttribute('aria-label',button.title);break
   case 'zoom':zoomView();break
   case 'roll':{
    const a=profileFor({...u,id:Math.floor(Math.random()*1e8),appearance:null},p.color,p.era)
    const {height,muscle,mass,face,beard,style,female,skin,hair,cloth,eyes,outfit,detail}=a
    change({height,muscle,mass,face,beard,style,female,skin,hair,cloth,eyes,outfit,detail,name:profile(u).name})
    break
   }
   case 'undo':delete u.appearance;change({});break
   case 'shape':change({muscle:+v[0]/2,mass:+v[1]/2});break
   case 'buy':{
    const reason=commission(s,p,v)
    if(reason)notify(reason)
    else {render();q('.fkEditor [data-fk="buy:'+v+'"]').closest('.fkTrade').classList.add('paid')}
    break
   }
   default:change({[k]:v})
  }
 })
 d.addEventListener('input',e=>{
  if(e.target.dataset.change!=='height')return
  const height=+e.target.value/100
  q('output').textContent=e.target.value+' cm'
  stage.height(height)
 })
 d.addEventListener('change',e=>{
  const {unit,change:k}=e.target.dataset,v=e.target.value
  if(unit!==undefined){const t=people[+unit];if(e.target.checked)picked.add(t);else picked.delete(t);renderSummary();return}
  if(k==='pose'){pose=v;stage.set(u,pose);return}
  if(k==='filter'){filter=v;if(!shown().includes(u))focus(shown()[0]);else renderRoster();return}
  if(k==='name'){u.appearance={...u.appearance,name:v.trim().slice(0,22)};heading();renderRoster();return}
  if(k)change({[k]:k==='female'?!!+v:k==='height'?+v/100:['detail','trim'].includes(k)?v:+v})
 })
 d.addEventListener('keydown',e=>e.stopPropagation())
 d.addEventListener('close',()=>{cancelAnimationFrame(rosterFrame);stage.dispose();d.remove();refresh()},{once:true})
 d.showModal();render()
}
