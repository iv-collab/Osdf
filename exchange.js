import {sound} from './sound.js'
import {items} from './world.js'
import {art} from './treasure-art.js'
import {ico,esc} from './ui.js'
import {packLevel,bagSize,wares,locate,boostNames,effects,grades,ink,slots} from './treasure.js'
import {catalogue,sample,traits,materials,rollRange} from './stock.js'
import {discount,methods,plan,commit,askPrice,sellPrice,nextStrength,options,inReach} from './smith.js'
import {elements} from './elements.js'
import {showRelic} from './relic-view.js'

const labels={buy:['Weapons','Armour','Siege'],sell:['Bag','Vault'],craft:['All gear','Weapons','Armour']}
const icons={gold:'gold',dust:'dust',flame:'flame',spark:'ruby',energy:'frost',essence:'pendant',shard:'crystal'}
const tips={dust:'Salvage any equipment or search fallen enemies.',shard:'Salvage Fine or better gear, or loot fallen enemies.',energy:'Salvage Rare or Mythic gear, or loot strong enemies.',flame:'Only found on strong, non-hero enemies. Search fallen veterans.',essence:'Salvage rare stones or lost idols, or loot strong enemies.',spark:'Salvage Mythic gear.'}
const origins={worn:'Worn',bag:'Bag',vault:'Vault'}
const coin=n=>`<span class="ex-coin">${art('gold')}${n}</span>`
const tab=(k,v,label,on=false,attr='')=>`<button type="button" data-ex="${k}" data-val="${v}" aria-pressed="${on}" ${attr}>${label}</button>`
const stat=(k,v)=>`${v>0?'+':''}${k==='armor'?v:Math.round(v*1000)/10+'%'}`
const sigil=`<svg viewBox="-125 -125 250 250" class="ex-sigil" fill="none" stroke="currentColor">
<circle r="106"/><circle r="108" stroke-width=".4"/><circle r="92" stroke-dasharray=".7 3"/><circle r="98" stroke-width=".4"/>
${Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5})" d="M0 -117 L-4 -106 L0 -95 L4 -106 Z M0 -91 L-8 -72 L0 -30 L8 -72 Z" stroke-width=".6"/>`).join('')}</svg>`

export function mountExchange(drawer,s,p,u,shop,prefs){
 let mode='buy',page=0,id='gladius',method='convert',index=0,pick='fire',confirm=false,notice='',err=false,latest=null,clean=null,showBank=false
 const buyer=esc(u.royal&&p.court?p.court.name:u.nickname||(u.guard?'Household guard':items[u.def].title))
 const rate=discount(u),role=u.royal?'Ruler':u.hero?'Hero':items[u.def].civ?'Worker':'Soldier'
 const statLevel=()=>packLevel(u)
 const find=sel=>drawer.querySelector(sel)
 const num=k=>Math.floor(k==='gold'?p.stock.gold:p.forge[k]||0)
 const badge=(k,n,minus=false)=>`<span class="ex-mat ${minus&&num(k)<n?'low':''}" title="${materials[k]||'Gold'}">${art(icons[k])}${n} ${materials[k]||'gold'}</span>`
 const group=(obj,cost=false)=>Object.entries(obj||{}).map(([k,n])=>badge(k,n,cost)).join('')
 function list(){
  if(mode==='buy')return Object.keys(catalogue).filter(k=>{
   const slot=catalogue[k].slot
   return page===0?slot==='weapon':page===2?slot==='siege':slot!=='siege'&&slot!=='weapon'
  }).map(k=>({...sample(k),id:k}))
  if(mode==='sell')return page?p.vault:u.bag||[]
  return [...Object.values(u.worn||{}),...(u.bag||[]),...p.vault].filter(t=>t&&wares[t.key].slot&&(!page||(wares[t.key].slot==='weapon')===(page===1)))
 }
 function reset(t){
  if(mode!=='craft'||!t)return
  index=0
  method=wares[t.key].slot==='weapon'?'convert':'reforge'
  choose(t)
 }
 function choose(t){
  index=t.lock?.[method]??Math.min(index,traits(t).length-1)
  pick=method==='convert'?t.element||'fire':options(t,method,index)[0]
 }
 function row(t){
  const d=wares[t.key],cost=mode==='buy'?askPrice(u,t.key):sellPrice(u,t)
  const sub=mode==='craft'?origins[locate(p,u,t.id).where]:d.slot==='siege'?'War engine':grades[t.quality]
  return tab('item',t.id,`<i style="--metal:${ink[t.quality]}">${art(t.key)}</i><span>${d.name}${t.plus?' +'+t.plus:''}<small>${sub}${d.slot&&d.slot!=='siege'?' · Lv '+t.level:''}${t.element?' · '+elements[t.element].name:''}</small></span>${mode!=='craft'?coin(cost):''}`,t.id===id)
 }
 function totals(t){
  const d=wares[t.key],held=u.worn?.[d.slot],compare=held&&held!==t&&mode!=='sell'?held:null
  const base=compare?effects(compare):{},stats=effects(t)
  const rows=Array.from(new Set([...Object.keys(stats),...Object.keys(base)])).map(k=>{
    const v=stats[k]||0,delta=v-(base[k]||0)
    return `<div class="ex-stat">${boostNames[k]} <b>${stat(k,v)}</b>${compare&&Math.abs(delta)>.0001?`<small class="${delta>0?'up':'low'}">${stat(k,delta)}</small>`:''}</div>`
  }).join('')
  return rows+(compare?`<small class="ex-muted">Change from ${wares[compare.key].name}</small>`:'')
 }
 function craftPanel(t){
  const weapon=wares[t.key].slot==='weapon',affixes=traits(t),selected=affixes[index]
  let body='',pool=options(t,method,index)
  if(method==='convert'){
   const level=nextStrength(t,pick),e=elements[pick]
   body=`<div class="ex-elements">${pool.map(k=>tab('pick',k,'<i></i>'+elements[k].name,k===pick,'style="--tone:'+elements[k].color+'"')).join('')}</div>
    <p>${level>1?'At maximum strength.':(t.element&&pick!==t.element?'Replaces '+elements[t.element].name+'. ':'')+'Convert '+(level*100)+'% of damage to '+e.name+'.'} ${e.desc}</p>`
  }else if(method==='raise'){
    body=`<p>${t.raised||t.level===12?'This item has reached its level limit.':'Level '+t.level+' → '+(t.level+1)+' · Raises base power and improves affixes up to tier 6. Only once per item.'}</p>`
  }else if(method==='salvage'){
    body='<p>Destroy this item for smithing materials. The vault also accepts gear for crystal salvage.</p>'
  }else{
    if(method!=='add')body+=' <div class="ex-options">'+affixes.map(({key,value},j)=>tab('slot',j,boostNames[key]+' +'+value+'%',j===index,t.lock?.[method]!=null&&j!==index?'disabled':'')).join('')+'</div>'
    if(method!=='reforge'&&(method!=='add'||affixes.length<2))body+='<div class="ex-options">'+pool.map(k=>tab('pick',k,boostNames[k],k===pick)).join('')+'</div>'
    const key=method==='reforge'?selected.key:pick,[a,b]=rollRange(key,t)
    body+=method==='add'&&affixes.length>=2?'<p>Both slots are filled.</p>':`<p>Roll <b>${boostNames[key]} +${a}–${b}%</b>. ${method==='add'?'Vital Flame drops from strong enemies.':'Repeat attempts cost more and stay on this slot.'}</p>`
  }
  return `<div class="ex-tools">${Object.keys(methods).filter(k=>k!=='convert'||weapon).map(k=>tab('tool',k,methods[k],k===method)).join('')}</div>${body}`
 }
 function action(t,result){
  const {cost,gain,error,siege}=result,d=wares[t.key]
  const target=mode==='buy'?siege?'Deploy':'Buy':mode==='sell'?'Sell':methods[method]
  const txt=confirm?'Confirm '+(mode==='sell'?'sale':'salvage'):mode==='craft'&&method==='convert'&&nextStrength(t,pick)<=1?'Infuse '+nextStrength(t,pick)*100+'%':target
  const low=t.level>statLevel(),own=locate(p,u,latest),acquired=mode==='buy'&&own&&own.item.key===id
  const canEquip=(acquired||mode==='craft'&&locate(p,u,id)?.where!=='worn')&&!low
  return `<div class="ex-bottom">
   ${mode==='craft'?`<div class="ex-price">${group(cost||gain,!!cost)}</div>`:''}
   ${low&&d.slot&&mode!=='sell'?`<small class="ex-warn">Wear at level ${t.level} · You are level ${statLevel()}</small>`:''}
   ${error?`<small class="low">${error}</small>`:''}
   <div class="ex-actions">
    ${tab('do','',txt+(mode!=='craft'&&result.item?' '+coin((cost||gain).gold):''),false,error?'disabled':'')}
    ${confirm?tab('no','','Keep'):canEquip?tab('equip','','Equip'):''}
   </div>
   ${acquired?tab('modify','','Craft this item'):''}
   </div>`
 }
 function panel(t,animation){
  const preview=mode==='craft'&&method==='convert'&&pick&&!animation&&nextStrength(t,pick)<=1
  const charge=preview?nextStrength(t,pick):t.conversion
  const element=preview?pick:t.element
  const d=wares[t.key],result=plan(s,p,u,shop,{mode,id,method,index,pick})
  const sie=d.slot==='siege'
  const details=`<h3>${d.name}${t.plus?' +'+t.plus:''}</h3>
   <div class="ex-kind" style="color:${ink[t.quality]}">${sie?'Siege engine':grades[t.quality]+' · '+(slots[d.slot]||'Supplies')+(d.slot?' · Level '+t.level:'')}</div>`
  return `<section class="ex-stage">
   <div class="ex-headline">${details}</div>
   <div class="ex-scene">${sigil}<div class="ex-relic"></div></div>
   <div class="ex-caption">${element?`<b style="color:${elements[element].color}">${preview?"Preview · ":""}${elements[element].name} · ${charge*100}%</b>`:''}
   ${mode==='craft'?totals(t):`<p>${d.info||'Equipment from your company’s stores.'}</p>`}</div>
   </section>
   <section class="ex-detail"><h4>${mode==='craft'?'At the forge':mode==='buy'?'Item details':'Appraisal'}</h4>
    ${mode==='craft'?craftPanel(t):totals(t)+
     (t.element?'<p>'+elements[t.element].desc+'</p>':'')+
     (mode==='buy'?`<p>${sie?'Requires open ground near the shop.':'Goes to '+buyer+'’s bag. The unit keeps its fighting style and gains the listed bonuses.'}</p>`:
     '<p>Sale proceeds go to your treasury. Sold items cannot be recovered.</p>')}
    ${action(t,result)}
   </section>`
 }
 function render(animation=''){
  clean?.();clean=null
  const old=find('.ex-list'),top=old?.scrollTop||0,left=old?.scrollLeft||0
  const lastMain=find('.ex-main')?.scrollTop||0,lastDetail=find('.ex-detail')?.scrollTop||0
  const a=list()
  let t=a.find(v=>v.id===id)
  if(!t){t=a[0];id=t?.id;reset(t)}
  drawer.innerHTML=`<header class="ex-header">
   <div class="ex-brand">${art('greataxe')}<h2>Arms Exchange</h2></div>
   <div class="ex-buyer">${buyer} · Lv ${statLevel()}<small>${role} · ${rate?rate+'% discount':'Standard prices'}</small></div>
   <div class="ex-funds">${coin(num('gold'))}<span>${art('bag')}${u.bag?.length||0}/${bagSize(u)}</span></div>
   <button data-act="cancel" aria-label="Close exchange">${ico('close')}</button></header>
   <nav class="ex-nav">${['buy','sell','craft'].map((k,j)=>tab('mode',k,['Buy','Sell','Craft'][j],mode===k&&!showBank)).join('')}
    ${tab('bank','',art('dust')+'Materials',showBank)}</nav>
   ${showBank?`<div class="ex-bank">${Object.keys(materials).map(k=>`<div>${badge(k,num(k))}<p>${tips[k]}</p></div>`).join('')}${tab('bank','','Return to '+(mode==='craft'?'forge':'counter'))}</div>`:
    `<main class="ex-main"><section class="ex-catalogue">
    <div class="ex-filter">${labels[mode].map((x,i)=>tab('page',i,x,page===i)).join('')}</div>
    <div class="ex-list">${a.map(row).join('')||'<p>Nothing here yet.</p>'}</div>
    </section>
    ${t?panel(t,animation):'<div class="ex-empty">Choose another category or buy equipment to get started.</div>'}</main>`}
   <footer class="ex-status ${err?'low':notice?'up':''}" role="status">${esc(notice||(mode==='buy'?'Prices are shown for this visitor. Equip gear here or open your bag with U.':mode==='sell'?'Unequip worn gear before selling.':'Infuse weapons in four steps. Salvage gear for materials.'))}</footer>`
  const grid=find('.ex-list')
  if(grid){
   grid.scrollTop=top;grid.scrollLeft=left
   const focused=grid.querySelector('[aria-pressed=true]')
   if(focused)focused.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  if((notice||confirm)&&!showBank){
   find('.ex-main').scrollTop=lastMain
   const detail=find('.ex-detail')
   if(detail)detail.scrollTop=lastDetail
  }
  if(t&&!showBank){
   const view=mode==='craft'&&method==='convert'&&pick?{...t,element:pick,conversion:Math.min(1,nextStrength(t,pick))}:t
   clean=showRelic(find('.ex-relic'),animation? t:view,animation)
  }
 }
 function click(e){
  const btn=e.target.closest('button[data-ex]')
  if(!btn||btn.disabled||!drawer.contains(btn))return
  const {ex,val}=btn.dataset
  let animation=''
  err=false;notice=''
  if(ex!=='do')confirm=false
  if(ex==='mode'){mode=val;page=0;id=null;showBank=false;latest=null}
  if(ex==='bank')showBank=!showBank
  if(ex==='page'){page=+val;id=null;latest=null}
  if(ex==='item'){id=mode==='buy'?val:+val;reset(list().find(t=>t.id===id));latest=null}
  if(ex==='tool'||ex==='slot'){
    if(ex==='tool')method=val;else index=+val
    choose(locate(p,u,id).item)
  }
  if(ex==='pick')pick=val
  if(ex==='modify'){mode='craft';page=0;id=latest;reset(locate(p,u,id).item);latest=null}
  if(ex==='do'||ex==='equip'){
   if(ex==='do'&&(mode==='sell'||mode==='craft'&&method==='salvage')&&!confirm){
    confirm=true;notice='This will permanently remove the item.';render();return
   }
   const op=ex==='equip'?{mode:'equip',id:mode==='buy'?latest:id}:{mode,id,method,index,pick}
   const r=commit(s,p,u,shop,op)
   confirm=false
   if(r.error){err=true;notice=r.error}
   else{
    const t=r.item,name=wares[t.key].name
    sound(op.mode==='craft'?'smith':'exchange')
    if(ex==='equip'){notice=name+' equipped by '+buyer+'.';latest=null}
    else if(mode==='buy'){
     notice=name+(r.siege?' deployed beside the shop.':' added to '+buyer+'’s bag.')
     latest=r.siege?null:t.id
    }else if(mode==='sell'){notice='Sold '+name+' for '+r.gain.gold+' gold.';id=null}
    else if(method==='salvage'){notice='Salvaged '+name+' for '+Object.entries(r.gain).map(([k,v])=>v+' '+materials[k]).join(' · ');id=null}
    else{
     notice=name+' · '+(r.change?boostNames[r.change.key]+' +'+r.change.value+'%':method==='convert'?elements[t.element].name+' '+t.conversion*100+'%':'Level '+t.level)
     animation=method==='convert'?'convert':'sharpen'
     choose(t)
    }
   }
  }
  render(animation)
 }
 drawer.addEventListener('click',click)
 render()
 const watch=setInterval(()=>{
   if(!inReach(s,p,u,shop)){find('[data-act=cancel]')?.click();return}
   const q=find('.ex-funds .ex-coin')
   if(q&&q.lastChild.nodeValue!==String(num('gold')))q.lastChild.nodeValue=num('gold')
   if(!showBank&&id!=null){
    const button=find('[data-ex=do]')
    if(button&&button.disabled!==!!plan(s,p,u,shop,{mode,id,method,index,pick}).error)render()
   }
 },700)
 return ()=>{clearInterval(watch);clean?.();drawer.removeEventListener('click',click)}
}
