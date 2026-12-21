import {sound} from './sound.js'
import {items} from './world.js'
import {art} from './treasure-art.js'
import {ico,esc} from './ui.js'
import {packLevel,bagSize,wares,locate,boostNames,effects,grades,ink,slots} from './treasure.js'
import {catalogue,sample,traits,materials,rollRange,gearWeight} from './stock.js'
import {auraRadius,loadImpact} from './gear-bonus.js'
import {discount,methods,plan,commit,askPrice,sellPrice,nextStrength,options,inReach} from './smith.js'
import {elements} from './elements.js'
import {stones,stoneCooldown,isStone} from './stones.js'
import {showRelic} from './relic-view.js'

const labels={buy:['Weapons','Armour','Siege','Shields','Rings','Supplies','Legends','All'],sell:['Bag','Vault'],craft:['All gear','Weapons','Other gear']}
const shelf=[
 d=>d.slot==='weapon',
 d=>['head','hands','feet','chest','back','offhand'].includes(d.slot),
 d=>d.slot==='siege',
 d=>d.slot==='offhand',
 d=>d.slot==='ring',
 d=>d.potion||d.permanent,
 d=>d.legendary,
 ()=>true
]
const sorts={
 level:['Level',(a,b)=>a.level-b.level],
 cost:['Price',(a,b)=>catalogue[a.key].price-catalogue[b.key].price],
 weight:['Weight',(a,b)=>gearWeight(a)-gearWeight(b)],
 name:['Name',(a,b)=>wares[a.key].name.localeCompare(wares[b.key].name)]
}
const grade=t=>wares[t.key].legendary?'Legendary':grades[t.quality]
const colour=t=>isStone(t)?stones[t.key].color:wares[t.key].legendary?'#ffe297':ink[t.quality]
const powers={immortal:['Attack','sword'],immortalFrost:['Defence','shield'],immortalRose:['Healing','cross']}
const kg=n=>n+' kg'
const penalty=n=>((n>1?'+':'')+Math.round((n-1)*1000)/10)+'%'
const icons={gold:'gold',dust:'dust',flame:'flame',spark:'ruby',energy:'frost',essence:'pendant',shard:'crystal'}
const tips={dust:'Salvage any equipment or search fallen enemies.',shard:'Salvage Fine or better gear, or loot fallen enemies.',energy:'Salvage Rare or Mythic gear, or loot strong enemies.',flame:'Only found on strong, non-hero enemies. Search fallen veterans.',essence:'Salvage rare stones or lost idols, or loot strong enemies.',spark:'Salvage Mythic gear.'}
const origins={worn:'Worn',bag:'Bag',vault:'Vault'}
const coin=n=>`<span class="ex-coin">${art('gold')}${n}</span>`
const grain=n=>`<span class="ex-food" title="Food">${ico('grain')}${n}</span>`
const tab=(k,v,label,on=false,attr='')=>`<button type="button" data-ex="${k}" data-val="${v}" aria-pressed="${on}" ${attr}>${label}</button>`
const stat=(k,v)=>`${v>0?'+':''}${k==='armor'?v:Math.round(v*1000)/10+'%'}`
const sigil=`<svg viewBox="-125 -125 250 250" class="ex-sigil" fill="none" stroke="currentColor">
<circle r="106"/><circle r="108" stroke-width=".4"/><circle r="92" stroke-dasharray=".7 3"/><circle r="98" stroke-width=".4"/>
${Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5})" d="M0 -117 L-4 -106 L0 -95 L4 -106 Z M0 -91 L-8 -72 L0 -30 L8 -72 Z" stroke-width=".6"/>`).join('')}</svg>`

export function mountExchange(drawer,s,p,u,shop,prefs){
 let mode='buy',page=0,id='gladius',method='convert',index=0,pick='fire',confirm=false,notice='',err=false,latest=null,clean=null,showBank=false
 let sort='level',usable=false
 const buyer=esc(u.royal&&p.court?p.court.name:u.nickname||(u.guard?'Household guard':items[u.def].title))
 const rate=discount(u),role=u.royal?'Ruler':u.hero?'Hero':items[u.def].civ?'Worker':'Soldier'
 const statLevel=()=>packLevel(u)
 const find=sel=>drawer.querySelector(sel)
 const num=k=>Math.floor((k==='gold'||k==='food'?p.stock[k]:p.forge[k])||0)
 const badge=(k,n,minus=false)=>`<span class="ex-mat ${minus&&num(k)<n?'low':''}" title="${materials[k]||k}">${k==='food'?ico('grain'):art(icons[k])}${n} ${materials[k]||k}</span>`
 const group=(obj,cost=false)=>Object.entries(obj||{}).map(([k,n])=>badge(k,n,cost)).join('')
 function list(){
  if(mode==='buy')return Object.keys(catalogue)
   .filter(k=>shelf[page](catalogue[k])&&(!usable||catalogue[k].level<=statLevel()))
   .map(k=>({...sample(k,s),id:k})).sort(sorts[sort][1])
  if(mode==='sell')return (page?p.vault:u.bag||[]).filter(t=>!wares[t.key].permanent)
  return [...Object.values(u.worn||{}),...(u.bag||[]),...p.vault].filter(t=>t&&!wares[t.key].permanent&&wares[t.key].slot&&(!page||(wares[t.key].slot==='weapon')===(page===1)))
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
  const d=wares[t.key],cost=mode==='buy'?askPrice(u,t.key,p):sellPrice(u,t)
  const stone=stones[t.key]
  const sub=mode==='craft'?origins[locate(p,u,t.id).where]:d.slot==='siege'?'War engine':
   t.aura?`<span class="ex-crest">${ico(t.aura.kind==='guard'?'shield':'sword')}${t.aura.power}%</span>`:grade(t)
  const level=t.level>statLevel()?`<span class="low">Lv ${t.level}</span>`:'Lv '+t.level
  const info=stone?'Immortal Stone · '+powers[t.key][0]:d.slot==='siege'||!d.slot&&!d.potion?sub:sub+' · '+level+(d.slot?' · '+kg(gearWeight(t)):'')
  const price=d.food?`<span class="ex-dual" aria-label="${cost} gold and ${d.food} food">${coin(cost)}${grain(d.food)}</span>`:coin(cost)
  return tab('item',t.id,`<i style="--metal:${colour(t)}">${art(t.key)}</i><span class="ex-entry">${stone?.name||d.name}${t.plus?' +'+t.plus:''}<small>${info}</small></span>${mode!=='craft'?price:''}`,t.id===id,d.legendary||d.permanent?'class="ex-legend"':'')
 }
 function totals(t){
  const d=wares[t.key],held=u.worn?.[d.slot],compare=held&&held!==t&&mode!=='sell'?held:null
  const base=compare?effects(compare):{},stats=effects(t)
  const rows=Array.from(new Set([...Object.keys(stats),...Object.keys(base)])).map(k=>{
    const v=stats[k]||0,delta=v-(base[k]||0)
    return `<div class="ex-stat">${boostNames[k]} <b>${stat(k,v)}</b>${compare&&Math.abs(delta)>.0001?`<small class="${delta>0?'up':'low'}">${stat(k,delta)}</small>`:''}</div>`
  }).join('')
  return rows?`<div class="ex-totals">${rows}${compare?`<small class="ex-muted">Change from ${wares[compare.key].name}</small>`:''}</div>`:''
 }
 function weight(t){
  const before=loadImpact(u),after=loadImpact(u,t)
  const change=after.kg-before.kg,tone=change>0?'low':change<0?'up':''
  return `<table class="ex-load" aria-label="Weight effects before other bonuses">
   <thead><tr><th>Weight effects</th><th>Now</th><th>If worn</th></tr></thead>
   <tbody>${[['Load',kg,'kg'],['Move speed',penalty,'move'],['Attack interval',penalty,'cycle']].map(([label,format,k])=>
    `<tr><th scope="row">${label}</th><td>${format(before[k])}</td><td class="${tone}">${format(after[k])}</td></tr>`).join('')}</tbody></table>`
 }
 function aura(t){
  if(isStone(t)){
   const stone=stones[t.key]
   return `<div class="ex-aura ex-stone" style="--stone:${stone.color}">${ico(powers[t.key][1])}
     <span><b>Activate from the bag</b>${stone.effect}</span></div>
     <p class="ex-recharge">${ico('clock')}All three stones share a ${stoneCooldown} s cooldown.</p>
     <p><b>While carried</b> · Prevents death from old age. Combat and hazards can still kill the bearer.</p>`
  }
  if(!t.aura)return ''
  const {kind,power}=t.aura,attack=kind==='attack'
  return `<div class="ex-aura ${kind}">${ico(attack?'sword':'shield')}<span><b>${attack?'+'+power+'% damage dealt':power+'% less damage taken'}</b>Bearer and allies within ${auraRadius} m</span></div>`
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
  const canEquip=d.slot&&!d.permanent&&(acquired&&own.where!=='worn'||mode==='craft'&&locate(p,u,id)?.where!=='worn')&&!low
  return `<div class="ex-bottom">
   ${mode==='craft'||d.permanent?`<div class="ex-price">${group(cost||gain,!!cost)}</div>`:''}
   ${low&&(d.slot||d.potion)&&mode!=='sell'?`<small class="ex-warn">${d.potion?'Drink':'Wear'} at level ${t.level} · You are level ${statLevel()}</small>`:''}
   ${error?`<small class="low">${error}</small>`:''}
   <div class="ex-actions">
    ${tab('do','',isStone(t)?'Buy '+stones[t.key].name:txt+(mode!=='craft'&&result.item?' '+coin((cost||gain).gold):''),false,error?'disabled':'')}
    ${confirm?tab('no','','Keep'):canEquip?tab('equip','','Equip'):''}
   </div>
   ${acquired&&d.slot&&!d.permanent?tab('modify','','Craft this item'):''}
   </div>`
 }
 function panel(t,animation){
  const preview=mode==='craft'&&method==='convert'&&pick&&!animation&&nextStrength(t,pick)<=1
  const charge=preview?nextStrength(t,pick):t.conversion
  const element=preview?pick:t.element
  const d=wares[t.key],result=plan(s,p,u,shop,{mode,id,method,index,pick})
  const sie=d.slot==='siege',gear=d.slot&&!sie&&!d.permanent,supply=d.permanent||d.potion
  const stone=stones[t.key]
  const details=`<h3>${stone?.name||d.name}${t.plus?' +'+t.plus:''}</h3>
   <div class="ex-kind" style="color:${stone?'var(--tint)':colour(t)}">${sie?'Siege engine':grade(t)+' · '+(stone?'Immortal Stone':slots[d.slot]||(d.potion?'Potion':'Supplies'))+(gear||supply?' · Level '+t.level:'')+(gear?' · '+kg(gearWeight(t)):'')}</div>`
  return `<section class="ex-stage ${stone?'ex-stone-stage':d.legendary?'ex-myth':''}"${stone?' style="--stone:'+stone.color+'"':''}>
   <div class="ex-headline">${details}</div>
   <div class="ex-scene">${sigil}<div class="ex-relic"></div></div>
   <div class="ex-caption">${element?`<b style="color:${elements[element].color}">${preview?"Preview · ":""}${elements[element].name} · ${charge*100}%</b>`:''}
   ${mode==='craft'?totals(t):supply&&mode==='buy'?'':`<p>${d.info||'Equipment from your company’s stores.'}</p>`}</div>
   </section>
   <section class="ex-detail ex-${mode}"><h4>${mode==='craft'?'At the forge':mode==='buy'?'Item details':'Appraisal'}</h4>
    ${aura(t)}
    ${mode==='craft'?craftPanel(t):(d.permanent?'':totals(t))+
     (gear&&mode==='buy'?weight(t):'')+
     (t.element?'<p>'+elements[t.element].desc+'</p>':'')+
     (mode==='buy'?(sie?'<p>Requires open ground near the shop.</p>':d.potion?'<p>'+d.info+'</p>':''):
     '<p>Sale proceeds go to your treasury. Sold items cannot be recovered.</p>')}
    ${action(t,result)}
   </section>`
 }
 function tip(t){
  if(mode==='sell')return 'Unequip worn gear before selling.'
  if(mode==='craft')return 'Infuse weapons in four steps. Salvage gear for materials.'
  if(t?.aura)return 'Only the strongest aura of each kind applies. Auras change with the map seed.'
  if(wares[t?.key]?.permanent)return 'This relic stays in the bag. It cannot be sold, salvaged or forged.'
  if(wares[t?.key]?.potion)return 'Open the unit’s bag and select Drink to use a potion.'
  return 'Heavier gear slows movement and attacks. Only equipped items count.'
 }
 function render(animation=''){
  clean?.();clean=null
  const old=find('.ex-list'),top=old?.scrollTop||0,left=old?.scrollLeft||0
  const lastMain=find('.ex-main')?.scrollTop||0,lastDetail=find('.ex-detail')?.scrollTop||0
  const a=list()
  let t=a.find(v=>v.id===id)
  if(!t){t=a[0];id=t?.id;reset(t)}
  const fixed=wares[t?.key]?.permanent
  drawer.innerHTML=`<header class="ex-header">
   <div class="ex-brand">${art('greataxe')}<h2>Arms Exchange</h2></div>
   <div class="ex-buyer">${buyer} · Lv ${statLevel()}<small>${role} · ${fixed?'Fixed price':rate?rate+'% discount':'Standard prices'}</small></div>
   <div class="ex-funds">${coin(num('gold'))}${grain(num('food'))}<span>${art('bag')}${u.bag?.length||0}/${bagSize(u)}</span></div>
   <button data-act="cancel" aria-label="Close exchange">${ico('close')}</button></header>
   <nav class="ex-nav">${['buy','sell','craft'].map((k,j)=>tab('mode',k,['Buy','Sell','Craft'][j],mode===k&&!showBank)).join('')}
    ${tab('bank','',art('dust')+'Materials',showBank)}</nav>
   ${showBank?`<div class="ex-bank">${Object.keys(materials).map(k=>`<div>${badge(k,num(k))}<p>${tips[k]}</p></div>`).join('')}${tab('bank','','Return to '+(mode==='craft'?'forge':'counter'))}</div>`:
    `<main class="ex-main"><section class="ex-catalogue">
    <div class="ex-filter ${mode==='buy'?'ex-categories':''}">${labels[mode].map((x,i)=>tab('page',i,x,page===i)).join('')}</div>
    ${mode==='buy'?`<div class="ex-order">
     <label>Sort <select aria-label="Sort items by">${Object.entries(sorts).map(([v,[text]])=>`<option value="${v}" ${v===sort?'selected':''}>${text}</option>`).join('')}</select></label>
     ${tab('usable','',`My level`,usable,'title="Show items you can use at this level"')}
    </div>`:''}
    <div class="ex-list${mode==='buy'&&page===5?' ex-supplies':''}">${a.map(row).join('')||'<p>'+(mode==='buy'&&usable?'No items at this level.':'Nothing here yet.')+'</p>'}</div>
    </section>
    ${t?panel(t,animation):'<div class="ex-empty">'+(mode==='buy'&&usable?tab('usable','','Show all levels'):'Choose another category or buy equipment to get started.')+'</div>'}</main>`}
   <footer class="ex-status ${err?'low':notice?'up':''}" role="status">${esc(notice||tip(t))}</footer>`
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
  if(ex==='usable'){usable=!usable;latest=null}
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
     notice=name+(r.siege?' deployed beside the shop.':locate(p,u,t.id)?.where==='worn'?' equipped by '+buyer+'.':' added to '+buyer+'’s bag.')
     if(r.cost?.food)notice+=' −'+r.cost.gold+' gold · −'+r.cost.food+' food'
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
 function sortItems(e){
  if(!e.target.matches('.ex-order select'))return
  sort=e.target.value
  id=latest=null;notice='';err=false
  render()
  find('.ex-order select')?.focus({preventScroll:true})
 }
 drawer.addEventListener('click',click)
 drawer.addEventListener('change',sortItems)
 render()
 const watch=setInterval(()=>{
   if(!inReach(s,p,u,shop)){find('[data-act=cancel]')?.click();return}
   for(const k of ['gold','food']){
    const q=find('.ex-funds .ex-'+(k==='gold'?'coin':k))
    if(q&&q.lastChild.nodeValue!==String(num(k)))q.lastChild.nodeValue=num(k)
   }
   if(!showBank&&id!=null){
    const button=find('[data-ex=do]')
    if(button&&button.disabled!==!!plan(s,p,u,shop,{mode,id,method,index,pick}).error)render()
   }
 },700)
 return ()=>{clearInterval(watch);clean?.();drawer.removeEventListener('click',click);drawer.removeEventListener('change',sortItems)}
}
