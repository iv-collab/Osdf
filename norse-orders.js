import {norsePanel} from './vikingCiv.js'
import {musterOptions,norseBuildings} from './vikingMuster.js'
import {button,esc,ico} from './ui.js'
import {B,roman,items} from './world.js'
import {ravenMark,north} from './raven.js'
import {ravenArt} from './raven-stills.js'
import {bill} from './insignia.js'
const tabs={muster:'Muster',hall:'Halls',powers:'Orders',tech:'Research',sagas:'Sagas',build:'Build'}
const titles={muster:'Viking muster',hall:'Longhouses',powers:'Realm orders',tech:'Viking research',sagas:'The seven sagas',build:'Norse buildings'}
const materials=cost=>bill(Object.entries(cost||{}).map(([k,v])=>v+' '+k).join(' · '))
const token=(key,img)=>ravenArt['raven-'+key]?'<span class="ftFigure raven-'+key+'"></span>':img
export const hallKey=b=>b?.norse==='hall'?'longhouse':b?.norse
export function norseDialog(s,p,menu,pic,fee){
 const data=norsePanel(s,p)
 if(!data)return ''
 const tab=menu.tab,nav=Object.keys(tabs).map(x=>button('ntab-'+x,tabs[x],'ft'+(tab===x?' picked':''))).join('')
 let html=''
 const page=(name,note='')=>'<div class="rRule">'+esc(name)+'<span>'+esc(note)+'</span></div>'
 const heading=t=>'<p class="nHint">'+esc(t)+'</p>'
 const card=(action,row,image,buttonLabel,meta='')=>{
  const label=row.done?'Complete':row.reason||buttonLabel
  const cls=row.done?' nDone':row.reason?' nLocked':''
  const cost=materials(row.cost)
  return '<button type="button" class="nCard'+cls+'" '+(row.done||row.reason?'disabled':'data-act="'+action+'"')+'><span class="nIcon">'+image+'</span>'+
   '<div><h3>'+esc(row.name)+'</h3>'+(meta?'<small>'+esc(meta)+'</small>':'')+'<p>'+esc(row.bonus||row.description||'')+'</p>'+
   '<div class="nBill">'+cost+(cost?' &nbsp; ':'')+'<b>'+esc(label)+'</b></div></div></button>'
 }
 const cards=entries=>'<div class="nDeck">'+entries.join('')+'</div>'
 const status='Villagers '+data.villagers+'/'+data.capacity+'   ·   Population '+p.pop+(p.queued?' + '+p.queued:'')+'/'+p.cap+'   ·   '+data.stones+' runestones'
 if(tab==='muster'){
  const all=musterOptions(s,p),station=s.index.get(menu.station)
  const local=station?musterOptions(s,p,station):[]
  const list=local.length?local:all
  const listFor=rows=>cards(rows.map(t=>card('ntrain-'+t.key,t,token(t.key,pic(t.unit)),'Train',t.station+(t.duration?' · '+t.duration+' s':'')+(t.at?.queue?.length?' · Queue '+t.at.queue.length+'/6':''))))
  if(local.length){
   html+=page(station.nickname||items[station.def].title,station.queue.length+'/6 in queue')+listFor(local)+button('ntab-muster','Show all units','ft nAll')
  }else{
   const ready=list.filter(u=>!u.reason)
   if(ready.length)html+=page('Ready to train','Fastest available building')+listFor(ready)
   const rest=list.filter(u=>u.reason)
   html+=page('Other units',rest.length+' roles')+listFor(rest)
  }
 }
 if(tab==='hall'){
  const active=data.halls.find(h=>h.id===menu.hall)||data.halls.find(h=>!h.attachment)||data.halls[0]
  html+=page('Select a Longhouse',data.boosted+' blessed')+heading('Build one attachment per hall. A Völur within 12 m blesses nearby Longhouses. A loom or smithy researches upgrades automatically.')
  html+='<div class="nHalls">'+data.halls.map((h,j)=>{
   const a=data.attachments.find(e=>e.key===h.attachment)
   return button('nhall-'+h.id,'Hall '+(j+1)+' · '+esc(a?.name||'Empty')+(h.boosted?' ✧':'')+(h.study?'<br>'+esc(h.study)+' · '+h.seconds+' s':''),'ft'+(h===active?' picked':''))
  }).join('')+button('place-'+B[52].id,'+ Longhouse · 120 wood','ft')+'</div>'
  if(active)html+=button('nfocus-'+active.id,ico('target')+' Find selected hall','ft nAll')
  html+=cards(data.attachments.map((a,j)=>card('nskill-'+a.key,{...a,reason:active?.attachment?'Hall occupied':a.reason},pic([B[7],B[4],B[32],B[31]][j]),'Attach')))
  html+=page('Sacred Groves',data.groves+' groves · '+data.volur+' Völur')+cards([card('nskill-grove',data.grove,token('grove',pic(B[41])),'Sacrifice'),card('place-'+B[41].id,{name:'Sacred site',cost:fee(p,B[41]),bonus:'Build a site before sacrificing a Völur to establish a Sacred Grove.',reason:p.era<B[41].req?'Requires Era '+B[41].req:''},pic(B[41]),'Build')])
 }
 if(tab==='powers'){
  html+=page('Settlement orders',data.villagers<data.capacity&&p.norse.villagers?'Next villager in '+data.seconds+' s':'Villagers '+data.villagers+'/'+data.capacity)+cards(data.abilities.map((a,j)=>card('nskill-'+a.key,a,token(['villager','berserk','bondi','tower','maiden','cathedral'][j],ico('shield')),'Issue order')))
  html+=page('On the battlefield')+heading('Select a warship to use its sails. Board infantry within 6 m of a Longship or Fishing Knarr and unload them by a clear bank. Select a demolition ship to detonate it. A Monk converts nearby enemy soldiers. Select a formation to place infantry ahead of archers.')
  html+=button('form','Formations','ft nAll')
 }
 if(tab==='tech'){
  for(let era=1;era<=4;era++){
   const rows=data.techs.filter(t=>t.era===era)
   html+=page('Era '+roman[era],rows.filter(t=>t.done).length+' / '+rows.length+' studied')+cards(rows.map(t=>card('nskill-'+t.key,t,pic(B[t.station]||B[35]),'Research')))
  }
 }
 if(tab==='sagas'){
  html+=page('Runestones',data.stones+' / '+data.sagas.length)+heading('Complete a saga to raise a runestone at the manor. Its reward applies automatically for the rest of the battle.')
  html+='<div class="nDeck">'+data.sagas.map(t=>'<article class="nStory'+(t.done?' nDone':'')+'"><h3>'+esc(t.name)+'</h3><div>'+esc(t.task)+'</div><div class="nGauge"><i style="width:'+Math.min(100,t.count/t.goal*100)+'%"></i></div><b>'+(t.done?'Complete':t.count+' / '+t.goal)+'</b><p>'+esc(t.bonus)+'</p></article>').join('')+'</div>'
 }
 if(tab==='build'){
  html+=page('Norse settlement','Era '+roman[p.era])+heading('Choose one landmark per era. The Advance menu also lists later monuments shared by all realms.')
  html+=cards(norseBuildings(p).map(t=>{
   const hall=t.key==='hall',used=!hall&&(t.req<p.era||p.landmarks.some(k=>items[k].req===t.req)||s.things.some(v=>!v.team&&v.site&&items[v.def]?.s==='monuments'&&items[v.def].req===t.req))
   return card('place-'+t.item.id,{...t,cost:fee(p,t.item),reason:used?'Era chosen':t.req>p.era?'Requires Era '+roman[t.req]:''},token(hall?'longhouse':t.key,pic(t.item)),'Build',hall?'Housing and recruitment':'Era '+roman[t.req]+' · Landmark')
  }))
 }
 return '<section class="rPanel nPanel" role="dialog" aria-label="Norse realm"><header>'+ravenMark+'<div><small>'+status+'</small><h2>'+titles[tab]+'</h2></div>'+button('cancel',ico('close'),'rClose','Return to the battlefield')+'</header>'+
 '<nav class="nTabs">'+nav+'</nav><div class="rScroll">'+html+'</div><footer>'+button('build',ico('hammer')+'Build','rAction')+button('age',ico('advance')+'Advance','rAction')+button('cancel',ico('back')+'Back to battle','rAction')+'</footer></section>'
}
