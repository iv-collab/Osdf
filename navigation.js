import {ravenArt} from './village-art.js'
import {ico,button,esc,cap,badge,timeStr} from './ui.js'
import {shield} from './heraldry.js'
import {rulerSeal} from './court.js'
import {emblem} from './resource-icons.js'
import {R,B,items,goal,modes,roman,eras,main,isUnit} from './world.js'
import {eligible,fee,missing,owned} from './sim.js'
import {fieldMap} from './field-map.js'
import {fieldStrip} from './full-panel.js'

export const relief=n=>'<i aria-hidden="true" class="relief" style="background-position:'+((n%6)*20)+'% '+Math.floor(n/6)*100/3+'%"></i>'
const blocks=[
 [[1,0],[8,1],[7,2],[10,3],[14,4],[4,5],[31,6],[5,7],[35,8],[13,9],[41,10],[39,11]],
 [[26,12],[27,13],[28,14],[29,15],[47,16],[49,17],[43,18],[44,19],[45,20],[40,21],[32,22],[0,23]]
]
// Both the desktop command bar and the touch layout share one preference.
export const navSwitch=()=>button('navigation',
 '<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><rect x="1.75" y="2" width="20.5" height="16" rx="1.2"/><path d="M2 12h20m-14 0v6m8-6v6"/></svg><span></span>','navSwitch')
export function makeHUD(s,p,hint){
 const deck=blocks.map((array,j)=>'<section class="deck"><header>'+button(j?'catalog-Military':'catalog-Economy','<span>'+(j?'Military':'Economy')+'</span><span class="deckMore">'+ico('forward')+'</span>','','View '+(j?'military':'economic')+' buildings')+'</header><div class="matrix">'+array.map(([id,n])=>{
 const i=B[id]
 return button('place-'+i.id,relief(n)+'<small>'+roman[i.req]+'</small>','medal '+(j?(n<16?'recruit':'defend'):n===6||n===8||n===11?'craft':'civil'),hint(i,p))
 }).join('')+'</div></section>').join('')
 const resources=supplyRows(false)
 const tools=[['build','hammer','Build','B'],['army','battle','Army','F'],['shieldWall','shieldWall','Shield Wall','Shift + Z'],['hero','shield','Heroes','F1'],['walls','wall','Walls','N'],['council','people','Council','C'],['age','monument','Advance','M'],['codex','book','Codex','J']]
 return '<div class="battleTop"><section class="missions" aria-label="Objectives"><div class="targetHeader">'+button('goals',ico('battle')+'<strong>'+modes[s.cfg.mode]+'</strong><span id="tally"></span><span class="fold">⌄</span>','','Toggle objectives')+'</div><div class="targetList"><p id="objective"></p><div id="steps"></div></div></section><div class="feed"></div></div>'+
 '<header class="eraHUD">'+button('age','<span id="eraNo"></span>','ageSeal','Advance the era · M')+'<div class="timeHUD">'+button('freeze',ico('pause'),'','Pause or play · Space')+'<div id="clock"></div>'+button('speed','','','Cycle speed · 1× is 30% slower than before. Other speeds are 50% slower.')+'</div><div class="floating" hidden></div></header>'+
 '<div class="stateHUD"><section class="reign">'+button('council','','weather','Weather and workforce · C').replace('<button','<button id="weather"')+button('court',rulerSeal(p),'lordSeal','Open ruler’s court · L')+'<div class="sys">'+navSwitch()+button('help',ico('guide'),'','How to play')+button('pause',ico('setting'),'','Game menu · Esc')+'</div></section><nav class="roster"></nav></div>'+
 '<nav id="teams" aria-label="Army groups"></nav>'+
 '<div class="commandline"><section class="supplies"><header>'+button('workers',ico('people')+'<b id="population"></b>','','Select workers · G')+button('idle',ico('worker')+'<b id="idleCount"></b>','','Find idle worker · I')+'</header>'+resources+'</section>'+
 '<div class="bottomHub">'+fieldStrip()+'<nav class="toolbelt" aria-label="Battle commands">'+tools.map(([a,i,t,k])=>button(a,ico(i)+'<span>'+t+'</span><kbd>'+k+'</kbd>',a==='hero'?'fullOnly':'',t+' · '+k)).join('')+'</nav><section class="dock"></section></div>'+
 '<div class="decks">'+deck+'</div><section class="production" aria-label="Production queue"></section></div>'+
 fieldMap(s,false)
}
export function updateGoals(s,p){
 const fallen=s.players.slice(1).filter(t=>t.dead).length
 const todo=s.cfg.mode==='survive'?timeStr(720-s.time)+' · Hold the manor':goal[s.cfg.mode]
 const rivals=s.players.slice(1).filter(t=>!t.dead)
 const done=B=>!!p.counts[B.title]
 let steps=[]
 if(s.cfg.mode==='free')steps=[['catalog-Economy','Establish a lumber camp',done(B[10])],['catalog-Economy','Build a granary',done(B[3])],['courtpage-settlement','Keep loyalty above 50',p.court.approval>50]]
 else if(s.cfg.mode==='regicide')steps=[['king','Guard your sovereign',false],['army','Train 12 soldiers',s.things.filter(v=>v.team===0&&v.hp>0&&v.kind==='u'&&!items[v.def].civ&&!v.royal).length>=12]]
 else if(s.cfg.mode==='wonder')steps=[['age','Advance to Era '+roman[eras.length],p.era>=eras.length],['catalog-Economy','Establish a quarry',done(B[13])]]
 else if(s.cfg.mode==='survive')steps=[['catalog-Defence','Build a second watchtower',p.counts.Watchtower>=2],['catalog-Military','Build an archery range',done(B[27])]]
 else steps=[['catalog-Military','Build a siege workshop',done(B[29])],['siege','Train a ram',s.things.some(v=>!v.team&&v.hp>0&&items[v.def].title==='Ram')]]
 if(s.raid){
 const left=s.raid.filter(id=>s.index.get(id)?.hp>0)
 steps=[['walls','Repel the siege · '+left.length+' left',!left.length],['army','Destroy the rams',!left.some(id=>items[s.index.get(id).def].title==='Ram')]]
 }
 const burning=s.things.filter(v=>v.kind==='b'&&v.team===0&&v.hp>0&&v.burn>0).length
 if(burning)steps.unshift(['findfire','Fire · '+burning+' burning · Shift + F',false])
 if(s.endless){
  const royal=s.cfg.mode==='regicide',guard=royal?'Guard your sovereign':'Protect the manor'
  return {tally:'∞',todo:guard,html:steps.filter(([k])=>k==='findfire').map(([k,t])=>button(k,t,'')).join('')+button(royal?'king':'base',guard,''),rivals}
 }
 const progress=steps.filter(v=>v[2]).length
 return {tally:s.cfg.mode==='free'?progress+'/'+steps.length:fallen+' / '+(s.players.length-1),todo,html:'<div class="stepMeter"><span>Objectives</span><meter min="0" max="'+steps.length+'" value="'+progress+'" aria-label="Objectives completed"></meter><b>'+progress+' / '+steps.length+'</b></div>'+steps.map(([action,t,ok])=>button(action,'<i>'+(ok?'✓':'')+'</i>'+t,ok?'complete':'',t)).join(''),rivals}
}
// The pack still belongs to the carried resource while returning to a depot.
// harvest may already point at the worker's next assignment.
export function workResource(s,u){
 if(u.up||u.gone||u.dead||u.hp<=0)return
 if(u.task==='gather')return u.job||s.index.get(u.target)?.type
 if(u.task==='drop')return u.job||s.index.get(u.harvest)?.type
}
const handMark='<svg class="handMark" viewBox="0 0 16 28" aria-hidden="true"><circle cx="8" cy="4" r="3.3"/><path d="M5 8h6q3 .5 3.3 4l.8 5-2 .4-2-6 .4 7-.6 9H8.9L8 19l-.9 8.4H5L4.5 18l.4-6.6-2 6-2-.4.8-5Q2 8.5 5 8Z"/></svg>'
const handsButton=(k,j,compact)=>button('gatherers-'+k,(compact?emblem(j):'')+'<span>'+handMark+'<small>0</small></span>','workHands','Select '+k+' workers')
export function supplyRows(full){
 return R.map((k,j)=>{
  const split=full&&j<5
  const main='<button type="button" data-act="council" class="stockLink" aria-label="'+k+'" id="r'+j+'">'+emblem(j)+'<b></b><span class="stockFlow" aria-hidden="true"></span>'+(split?'':'<small></small>')+'</button>'
  return split?'<div class="workRow">'+main+handsButton(k,j,false)+'</div>':main
 }).join('')
}
export function syncWorkforce(hud,full){
 const sidebar=hud.querySelector('.supplies')
 if(sidebar){
  if(!!sidebar.querySelector('.workRow')===full)return
  const head=sidebar.querySelector('header')
  while(head.nextSibling)head.nextSibling.remove()
  head.insertAdjacentHTML('afterend',supplyRows(full))
 }else if(full&&!hud.querySelector('.workPocket')){
  hud.querySelector('.pLeaders').insertAdjacentHTML('afterend','<section class="workPocket fullOnly" aria-label="Select gatherers by resource"><h3>Select gatherers</h3><div>'+R.slice(0,5).map((k,j)=>handsButton(k,j,true)).join('')+'</div></section>')
 }
}
// Exact amounts and rates stay in the tooltip and accessible name.
function amount(n){
 const size=Math.abs(n)
 if(size<10000)return n
 const scale=size>=1e9?1e9:size>=1e6?1e6:1e3
 return Math.trunc(n*10/scale)/10+(scale===1e9?'B':scale===1e6?'M':'k')
}
function stockRate(rate){
 if(!rate)return '0/s'
 const n=Math.abs(rate)
 const digits=n<10?2:n<100?1:0
 return (rate<0?'−':'+')+(n<.01?'<0.01':Number(n.toFixed(digits)))+'/s'
}
export function resources(s,p,people,hud,hint,facts,selection=[]){
 const totals={},selected=new Set(selection),matches={}
 let idle=0
 for(const u of people){
  const k=workResource(s,u)
  if(k){
   totals[k]=(totals[k]||0)+1
   if(selected.has(u))matches[k]=(matches[k]||0)+1
  }
  if(!u.up&&(!u.task||u.task==='idle'))idle++
 }
 const value=(el,txt)=>{if(el.textContent!==String(txt))el.textContent=txt}
 value(hud.querySelector('#idleCount'),idle)
 hud.querySelector('[data-act="idle"]').classList.toggle('ready',idle>0)
 const full=hud.dataset.navigation==='full'
 for(let j=0;j<R.length;j++){
  const k=R[j],e=hud.querySelector('#r'+j),qty=Math.floor(p.stock[k]),gain=p.inc?.[k]||0
  const hands=full&&j<5&&hud.querySelector('[data-act="gatherers-'+k+'"]')
  const count=totals[k]||0,workers=count+(count===1?' worker':' workers')
  const income=(gain>=0?'+':'')+gain.toFixed(2)+'/s'
  value(e.querySelector('b'),amount(qty))
  const flow=e.querySelector('.stockFlow')
  const trend=gain>0?'rise':gain<0?'fall':'level'
  if(e.dataset.trend!==trend)e.dataset.trend=trend
  value(flow,stockRate(gain))
  const small=e.querySelector('small')
  if(small)value(small,j<5?count:(gain>=0?'+':'')+gain.toFixed(1))
  const food=j===0&&p.food
  if(j===0)e.classList.toggle('foodDanger',!!food?.starving)
  const detail=food?'<br>Output '+food.gross.toFixed(2)+'/s · Rations −'+food.demand.toFixed(2)+'/s'+(food.starving?'<br>Starvation · −0.5% HP/s':''):''
  const stats='<b>'+cap(k)+' · '+qty+'</b>'+detail+'<br>Net income '+income+(j<5?' · '+workers+'<br>Gatherers add supplies on delivery.':'')
  e.dataset.tip=stats+'<br>'+facts[j]+(j>=1&&j<=4?'<br>Wood and ore · Shared limit 0.5/s per source':'')+'<br>Open settlement council · C'
  e.setAttribute('aria-label',cap(k)+' '+qty+' · Net income '+income+(j<5?' · '+workers:'')+' · Open settlement council')
  if(hands){
   value(hands.querySelector('small'),count)
   hands.classList.toggle('empty',!count)
   hands.setAttribute('aria-pressed',String(count>0&&matches[k]===count&&selected.size===count))
   hands.setAttribute('aria-label','Select '+count+' '+k+(count===1?' worker':' workers')+' · Net income '+income)
   hands.dataset.tip=stats+'<br>'+(count?'Select workers gathering or delivering '+k:'No workers assigned to '+k)
  }
 }
 for(const btn of hud.querySelectorAll('.matrix button')){
 const i=items[+btn.dataset.act.split('-')[1]],lack=missing(p,fee(p,i))
 btn.classList.toggle('late',i.req>p.era);btn.classList.toggle('poor',!!lack||!eligible(p,i))
 btn.dataset.tip=hint(i,p)+(!eligible(p,i)?'<br>Unavailable to this nation':lack?'<br>Need '+lack:'')
 }
}
export function production(s,p,box,pic){
 const sites=owned(s,p,v=>v.kind==='b'&&(v.queue.length||v.site||v.up))
 const sig=sites.map(v=>v.id+'.'+(v.queue[0]?.viking||v.queue[0]?.def||'-')+'.'+v.queue.length+'.'+!!v.site+'.'+!!v.up).join('|')
 if(box.dataset.sig!==sig){
 box.dataset.sig=sig
 box.innerHTML=sites.map(v=>{
 const q=v.queue[0],job=q?items[q.def]:items[v.def]
 return '<div class="prodItem">'+button('inspect-'+v.id,(q?.viking&&ravenArt['raven-'+q.viking]?'<span class="pic rFace"><img src="'+ravenArt['raven-'+q.viking]+'" alt=""/></span>':pic(job))+'<span></span><i></i>','prodLink',esc(items[v.def].title)+' · '+(q?(q.name||job.title):(v.site?'Construction':'Modernizing'))+'<br>Click to visit')+(q?button('droporder-'+v.id,ico('close'),'prodX','Cancel last order · '+items[v.queue.at(-1).def].title):'')+'</div>'
 }).join('')
 }
 sites.forEach((v,j)=>{
 const q=v.queue[0],node=box.children[j],n=v.queue.length
 node.querySelector('.prodLink span:not(.pic)').textContent=q?(n>1?n+'× · ':'')+Math.ceil(q.t/(p.court.crown&&p.court.edict===1&&isUnit(items[q.def])?1.2:1)/(v.up?.5:1))+'s':v.site?Math.floor(v.site*100)+'%':Math.ceil(v.up)+'s'
 node.querySelector('.prodLink>i').style.width=Math.max(0,Math.min(100,(q?1-q.t/q.duration:v.site||1-v.up/6)*100))+'%'
 })
}
export function squadBar(s,groups,selected,box,pic){
 const live=Object.entries(groups).map(([k,ids])=>[k,ids.map(id=>s.index.get(id)).filter(v=>v?.hp>0&&v.kind==='u')]).filter(([,l])=>l.length)
 const spare=Array.from('123456789').find(k=>!live.some(([key])=>key===k))
 const sig=live.map(([k,l])=>[k,l[0].def,l.length,selected.length===l.length&&l.every(v=>selected.includes(v))].join(':')).join('|')+'-'+selected.length
 if(box.dataset.sig===sig)return
 box.dataset.sig=sig
 box.innerHTML=live.map(([k,l])=>button('squad-'+k,pic(items[l[0].def])+'<b>'+l.length+'</b><kbd>'+k+'</kbd>',(selected.length===l.length&&l.every(v=>selected.includes(v))?'selected ': '')+'squad','Group '+k+' · '+l.length+' units<br>Click to recall · Ctrl-click to replace<br>Right-click to clear')).join('')+(spare&&selected.length?button('record-'+spare,ico('plus'),'record','Save selected units as group '+spare+' · Ctrl + '+spare):'')
}
export function houseMark(s,p){
 return shield(s.cfg.arms,p.nation)+'<span>'+esc(p.nation)+'</span>'
}
