import {B,items,eras,roman} from './world.js'
import {ico,esc,button,costText} from './ui.js'
import {buildingIndex} from './buildings-book.js'
import {relief} from './navigation.js'

// Two 4×3 boards share the existing relief atlas. Later buildings use
// their individual portraits. Never replace a nation's entry in world data.
const favourites=[1,8,7,10,14,4,31,5,35,13,41,39,26,27,28,29,47,49,43,44,45,40,32,0].map(n=>B[n])
const imageIndex=new Map(favourites.map((v,j)=>[v,j]))
const tabs=(current,mode,active)=>{
 const pick=(j,text,label)=>'<button type="button" data-act="'+mode+'-'+j+'" aria-pressed="'+(j===active)+'" data-tip="'+esc(label)+'" aria-label="'+esc(label)+'" class="'+(j===current?'now':j>current?'later':'')+'">'+text+'</button>'
 return pick(0,mode==='deckEra'?ico('hammer'):'All',mode==='deckEra'?'Return to quick builds':'Clear era filter')+
  eras.map((name,n)=>pick(n+1,roman[n+1],'Era '+roman[n+1]+' · '+name+(n+1>current?' · Preview':''))).join('')
}
export function buildTabs(p,active){
 return '<nav class="planTabs" aria-label="Filter buildings by era">'+tabs(p.era,'buildEra',active)+'</nav>'
}
const tileClass={army:'recruit',craft:'craft',realm:'craft',age:'royal',walls:'defend'}
const goldLock='<svg viewBox="0 0 16 18" aria-hidden="true"><path fill="currentColor" d="M2 7h1V5a5 5 0 0 1 10 0v2h1v10H2zM5 7h6V5a3 3 0 0 0-6 0z"/></svg>'
function cell(row,pic){
 const {i,name,era,count,building,group,lock,price}=row
 const icon=imageIndex.has(i)?relief(imageIndex.get(i)):pic(i,era)
 const counter=count||building?'<b>'+count+(building?'+'+building:'')+'</b>':''
 const mark=lock?'<small>'+(era>row.current?roman[era]:goldLock)+'</small>':''
 const state=lock?esc(lock)+' · View requirements':'Build · '+i.seconds+' s'
 const stats=(count||building)?'<br>'+count+' built'+(building?' · '+building+' under construction':''):''
 const detail='<b>'+esc(name)+'</b> · '+roman[era]+'<br>'+costText(price)+'<br>'+state+stats+(count||building?'<br>Right-click to locate':'')
 return button('planSlot-'+i.id,icon+counter+mark,'planSlot medal '+(tileClass[group[0]]||'civil')+(lock?' gated':''),detail)
}
export function eraDeck(s,p,hud,pic){
 const decks=hud.querySelector('.decks')
 if(!decks)return null
 const panel=document.createElement('section')
 panel.className='eraBoard';panel.setAttribute('aria-label','Quick construction')
 decks.after(panel)
 let epoch=0,page=0,last='',stamp=-1,previous
 const update=(force=false)=>{
  if(hud.dataset.navigation!=='full'||!panel.offsetWidth||!force&&s.time>=stamp&&s.time-stamp<.45)return
  stamp=s.time
  const {catalog}=buildingIndex(s,p,epoch?items:favourites)
  const rows=epoch?catalog.filter(a=>a.era===epoch):favourites.map(i=>catalog.find(a=>a.i===i))
  const pages=Math.max(1,Math.ceil(rows.length/24))
  page=Math.min(page,pages-1)
  const visible=rows.slice(page*24,page*24+24)
  const sig=[p.nation,p.era,epoch,page,pages,...visible.map(r=>r&&[r.i.id,r.lock,r.count,r.building,Object.values(r.price)])].join('|')
  if(last===sig)return
  last=sig
  const cells=visible.map(r=>r?cell({...r,current:p.era},pic):button('book',ico('book'),'planSlot medal royal','National buildings and dependencies'))
  const header=(a,name)=>button(a,name+ico('forward'),'planHead','View '+name)
  const grid=(html,start,end)=>'<section>'+html+'<div class="planGrid">'+cells.slice(start,end).join('')+'</div></section>'
  const main='<nav aria-label="Quick builds by era">'+tabs(p.era,'deckEra',epoch)+button('book',ico('book'),'','Building guide · Shift + B')+'</nav>'
  const pager=pages>1?button('deckPage', (page+1)+' / '+pages+ico('forward'),'planHead','Next page of buildings'):header('build','All buildings')
  const body=epoch?'<div class="planLine">'+header('progress','Era '+roman[epoch]+' · '+eras[epoch-1])+pager+'</div><div class="planGrid eraGrid">'+cells.join('')+'</div>':
    '<div class="planPair">'+grid(header('catalog-Economy','Economy'),0,12)+grid(header('catalog-Military','Military'),12,24)+'</div>'
  // Keep the era keys focused while production and balances change.
  const key=panel.contains(document.activeElement)?document.activeElement.dataset.act:null
  panel.innerHTML=main+body
  if(key)panel.querySelector('[data-act="'+key+'"]')?.focus({preventScroll:true})
 }
 function choose(k){epoch=k;page=0;update(true)}
 function next(){page++;last='';if(page*24>=buildingIndex(s,p).catalog.filter(r=>r.era===epoch).length)page=0;update(true)}
 function locate(i){
  const found=s.things.filter(v=>v.team===p.id&&v.kind==='b'&&v.hp>0&&v.def===i.id)
  previous=found[(found.indexOf(previous)+1)%found.length]
  return previous
 }
 return {choose,next,locate,update}
}
