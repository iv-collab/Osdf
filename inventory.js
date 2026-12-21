import {elements} from './elements.js'
import {canPack,packLevel,packXP,xpSteps,bagSize,vaultSize,grades,ink,slots,wares,stockList,boostNames,effects,locate,transact,temperCost,purchase,sale,crystals,salvageYield} from './treasure.js'
import {packStats} from './gear-bonus.js'
import {pointsLeft} from './talents.js'
import {mountTalents} from './talent-panel.js'
import {art} from './treasure-art.js'
import {ico,esc} from './ui.js'
import {shield} from './heraldry.js'
import {items,rank} from './world.js'
import {attackPower} from './mounts.js'

const empty={head:'helm',chest:'mail',hands:'gloves',feet:'boots',weapon:'blade',neck:'pendant',back:'cloak',ring:'ring',stone:'crystal',offhand:'shield'}
const tabs=[['bag','Bag','bag'],['vault','Vault','vault'],['trade','Trade','scales'],['skills','Skills','star'],['gear','Gear','shield']]
const price=(icon,n)=>'<span class="ho-value">'+(icon==='iron'?ico('ingot'):art(icon))+Math.floor(n)+'</span>'
const name=t=>wares[t.key].name+(t.plus?' +'+t.plus:'')+(t.element?' · '+elements[t.element].name+' '+Math.round(t.conversion*100)+'%':'')
const bonus=t=>Object.entries(effects(t)).map(([k,v])=>'+'+(k==='armor'?v:Math.round(v*1000)/10+'%')+' '+boostNames[k]).join(' · ')
const stock=stockList.map(key=>({key,level:1,quality:0,plus:0,id:key}))
const results={store:'Stored in vault',remove:'Returned to bag',take:'Moved to bag',equip:'Equipped',buy:'Purchased',sell:'Sold',salvage:'Crystals sent to vault · Forge materials recovered',use:'Draught used',temper:'Item upgraded'}
const stat=(icon,label,v)=>'<span>'+ico(icon)+'<b>'+v+'</b><small>'+label+'</small></span>'

export function mountPacks(drawer,s,p,selection,pic,prefs,start,{workshop,stand,display,localButton,active}){
 const all=selection.filter(u=>u.kind==='u'&&u.hp>0&&u.team===p.id)
 const units=all.filter(canPack)
 if(!units.length)return workshop(drawer,s,p,all,pic,prefs)
 let u=units[0],tab=start,stage,dispose,chosen,ask,notice='',err=false,emptySlot=''
 const camera={pitch:.085,yaw:.32,zoom:1.04,spin:false}
 const find=q=>drawer.querySelector(q)
 const list=()=>tab==='bag'?u.bag:tab==='vault'?p.vault:stock
 const current=()=>typeof chosen==='string'?{where:'trade',item:stock.find(t=>t.id===chosen)}:locate(p,u,chosen)
 const action=(key,label,em='',disabled=false)=>'<button type="button" class="ho-op '+em+'" data-loot="'+key+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
 function header(){
  const lev=packLevel(u),xp=packXP(u),next=xpSteps[lev],base=xpSteps[lev-1]
  return '<header class="ho-banner">'+shield(s.cfg.arms,p.nation)+
    (units.length>1?localButton('previous','back','Previous unit'):'')+
    '<div class="ho-who"><h2>'+esc(display(u,p))+'</h2><small>'+esc(p.nation)+' · '+(units.length>1?(units.indexOf(u)+1)+' / '+units.length:items[u.def].civ?'Worker':'Warrior')+'</small></div>'+
    (units.length>1?localButton('next','forward','Next unit'):'')+
    '<div class="ho-level" data-tip="Earn experience by fighting, delivering resources, building and recovering loot"><b>Level '+lev+'</b><span>'+xp+(next?' / '+next:'')+' XP</span><i><em style="width:'+(next?(xp-base)/(next-base)*100:100)+'%"></em></i></div>'+
    '<div class="ho-purse" data-tip="Treasury gold · Iron · Spare Veil crystals in this bag and vault"></div>'+
    '<button class="ar-x" data-act="cancel" aria-label="Close armoury" data-tip="Return to battle · Esc">'+ico('close')+'</button></header>'
 }
 function nav(){
  return '<nav class="ho-tabs" aria-label="Character">'+tabs.map(([k,label,icon])=>'<button type="button" data-hoard-tab="'+k+'" aria-pressed="'+(k===tab)+'">'+(k==='skills'||k==='gear'?ico(icon):art(icon))+label+(k==='skills'?'<b class="ho-points">'+pointsLeft(u)+'</b>':'')+'</button>').join('')+'</nav>'
 }
 function refresh(){
  find('.ho-points').textContent=pointsLeft(u)
  find('.ho-purse').innerHTML=price('gold',p.stock.gold)+price('iron',p.stock.iron)+price('crystal',crystals(p,u).length)
 }
 function cell(t,k){
  if(!t&&!k)return '<i class="ho-cell vacant" aria-hidden="true"></i>'
  const tip=esc(k?slots[k]+' · '+(t?name(t):'Empty'):name(t)+' · Level '+t.level)
  const on=t?t.id===chosen:emptySlot===k
  return '<button class="ho-cell '+(t?'grade'+t.quality:'vacant')+'" aria-pressed="'+on+'" data-slot="'+(k||'')+'" data-item="'+(t?.id??'')+'" aria-label="'+tip+'" data-tip="'+tip+'">'+art(t?.key||empty[k])+(t?.element?'<i class="ho-gem" style="color:'+elements[t.element].color+'"></i>':'')+
   (t?.plus?'<b>+'+t.plus+'</b>':'')+(t&&t.level>packLevel(u)?'<small>Lv '+t.level+'</small>':'')+'</button>'
 }
 function portrait(){
  const a=packStats(u,s.time),keys=Object.keys(slots)
  find('.ho-left').innerHTML=keys.slice(0,5).map(k=>cell(u.worn[k],k)).join('')
  find('.ho-right').innerHTML=keys.slice(5).map(k=>cell(u.worn[k],k)).join('')
  const attack=Math.round(attackPower(u)*(1+u.gear*.18+rank(u)*.05+(p.mods.power||0))*(1+a.attack))
  find('.ho-stats').innerHTML=stat('flame','Health',Math.ceil(u.hp)+' / '+Math.ceil(u.max))+stat('sword','Attack',attack)+stat('shield','Armour',u.armor+u.gear+(p.mods.armor||0)+a.armor)+
    stat('boot','Speed',Math.round(u.spd*(1+a.speed)*10)/10)+stat('hammer','Work','+'+Math.round(100*a.gather)+'%')
 }
 function details(){
  if(emptySlot)return '<div class="ho-none"><h3>'+slots[emptySlot]+' · Empty</h3>Select a matching item in your bag or vault to equip it.</div>'
  const held=current()
  if(!held?.item)return '<div class="ho-none"><h3>No items here</h3>Select a fallen soldier to recover loot or visit Trade to buy equipment.</div>'
  const {item:t,where}=held,d=wares[t.key],slot=d.slot,worn=where==='worn',owned=where!=='trade',low=t.level>packLevel(u)
  const cost=temperCost(p,t),prev=u.worn[slot],compare=prev&&!worn?'<p class="ho-compare">Wearing '+name(prev)+' · '+bonus(prev)+'</p>':''
  let buttons='',confirm=''
  if(!owned)buttons+=action('buy','Buy '+price('gold',purchase(p,t.key)),'main')
  else {
   if(worn)buttons+=action('remove','Unequip','main')
   else if(slot)buttons+=action('equip',low?'Requires level '+t.level:prev?'Swap':'Equip','main',low)
   else if(t.key==='tonic')buttons+=action('use','Drink','main')
   buttons+=where==='vault'?action('take','To bag'):action('store','Store')
   if(slot&&t.plus<3)buttons+=action('temper','Upgrade')
   if(!worn&&t.key!=='crystal'&&t.key!=='tonic')buttons+=action('salvage','Salvage')
   if(!worn)buttons+=action('sell','Sell '+price('gold',sale(t)))
  }
  if(ask){
   confirm=ask==='temper'?'Upgrade to +'+(t.plus+1)+' for '+price('gold',cost.gold)+price('iron',cost.iron)+price('crystal',cost.crystal)+'?':
     ask==='sell'?'Sell '+name(t)+' for '+price('gold',sale(t))+'?':'Break down '+name(t)+' for '+price('crystal',salvageYield(t))+'?'
   buttons=action('confirm','Confirm','main')+action('cancel','Cancel')
  }
  return '<div class="ho-intro"><div class="ho-sigil grade'+t.quality+'">'+art(t.key)+'</div><div><small style="color:'+ink[t.quality]+'">'+(t.origin?esc(t.origin)+' · ':'')+(worn?'Equipped · ':'')+grades[t.quality]+' · '+(slot?slots[slot]:t.key==='tonic'?'Consumable':'Treasure')+' · Lv '+t.level+'</small><h3>'+name(t)+'</h3><p class="ho-effect">'+(bonus(t)||d.info)+'</p></div></div>'+
    (ask?'<p class="ho-confirm">'+confirm+'</p>':compare)+
    '<div class="ho-actions">'+buttons+'</div>'+
    (ask==='temper'?'<p class="ho-compare">After upgrade · '+bonus({...t,plus:t.plus+1})+' · Uses spare Veil crystals</p>':'')
 }
 function paint(){
  refresh()
  portrait()
  const a=list(),size=tab==='bag'?bagSize(u):tab==='vault'?vaultSize(p):a.length
  const head=tab==='bag'?'Field bag':tab==='vault'?'Shared vault':'Quartermaster'
  const note=tab==='bag'?'Send a unit to the fallen to collect loot. Store valuables before battle.':tab==='vault'?'All troops share this vault. Each storehouse adds 24 slots.':'<button class="ho-visit" data-act="shopvisit-'+u.id+'">Visit Arms Exchange · F7</button> Weapons, armour and crafting.'
  find('.ho-title').innerHTML=art(tab==='trade'?'scales':tab)+'<h2>'+head+'</h2><span>'+a.length+(tab==='trade'?' offers':' / '+size)+'</span>'+(tab!=='trade'?action('sort','Sort'):'')+'<div class="ho-purse">'+find('.ho-banner .ho-purse').innerHTML+'</div>'
  const grid=find('.ho-grid'),y=grid.scrollTop
  grid.innerHTML=Array.from({length:Math.max(a.length,size)},(_,i)=>cell(a[i])).join('')
  grid.scrollTop=y
  find('.ho-detail').innerHTML=details()
  find('.ho-note').innerHTML=notice?'<strong class="'+(err?'warn':'')+'">'+esc(notice)+'</strong>':note
 }
 function clear(){ask='';notice='';emptySlot='';err=false}
 function show(k){
  if(tab==='gear'&&dispose)u=all[active()]&&canPack(all[active()])?all[active()]:u
  dispose?.();stage=null;dispose=null;tab=k;clear()
  drawer.scrollTop=0
  drawer.className='armory '+(tab==='gear'?'ho-workshop':'hoard')
  if(tab==='gear'){
   dispose=workshop(drawer,s,p,all,pic,prefs,u)
   find('.ar-head').insertAdjacentHTML('afterend',nav())
   return
  }
  u.bag??=[];u.worn??={}
  drawer.innerHTML=header()+nav()+'<section class="ho-content"></section>'
  const area=find('.ho-content')
  refresh()
  if(tab==='skills'){dispose=mountTalents(area,s,p,u,refresh);return}
  chosen=list()[0]?.id
  area.innerHTML='<div class="ho-layout"><div class="ho-person"><div class="ho-cap">Equipment</div><div class="ho-frame"><div class="ho-rack ho-left"></div>'+
    '<section class="ar-stage"><div class="ar-mist"></div><div class="ar-sparks">'+Array.from({length:19},(_,i)=>'<i style="left:'+(i*37%100)+'%;bottom:'+(i*19%89)+'%;animation-delay:-'+i*.67+'s"></i>').join('')+'</div><div class="ar-ring"></div><div class="ar-model" aria-label="Drag to turn the model"></div>'+
    '<div class="ho-rotate">'+localButton('minus','minus','Zoom out')+localButton('spin','play','Rotate automatically')+localButton('plus','plus','Zoom in')+'</div></section><div class="ho-rack ho-right"></div></div><div class="ho-stats"></div></div>'+
    '<section class="ho-stock"><div class="ho-title"></div><div class="ho-grid"></div><div class="ho-detail"></div><div class="ho-note" role="status"></div></section></div>'
  paint()
  stage=stand(drawer,prefs,pic,camera);stage.set(u,p);dispose=()=>stage.dispose()
 }
 function click(e){
  const b=e.target.closest('button')
  if(!b||b.disabled||!drawer.contains(b))return
  const {hoardTab:k,do:op,item,slot,loot}=b.dataset
  if(k){if(k!==tab)show(k);return}
  if(tab==='gear')return
  if(op==='previous'||op==='next'){
   u=units[(units.indexOf(u)+(op==='next'?1:units.length-1))%units.length]
   show(tab);return
  }
  if(op){stage?.command(op);return}
  if(!stage)return
  if(item!==undefined){
   clear();chosen=item?(Number(item)||item):undefined
   if(!item)emptySlot=slot
   paint()
   if(slot&&innerWidth<=680)find('.ho-detail').scrollIntoView({block:'nearest'})
   return
  }
  if(!loot)return
  const a=list(),old=current()?.item,verb=loot==='confirm'?ask:loot
  clear()
  if(verb==='sort'){a.sort((x,y)=>y.quality-x.quality||y.plus-x.plus||x.key.localeCompare(y.key));find('.ho-grid').scrollTop=0}
  else if(['temper','sell','salvage'].includes(loot))ask=loot
  else if(verb!=='cancel'&&old){
   const msg=transact(s,p,u,verb,chosen)
   err=!!msg;notice=msg||name(old)+' · '+results[verb]
   if(!msg){
    if(['store','take','sell','salvage','use'].includes(verb)||verb==='remove'&&tab!=='bag')chosen=a[0]?.id
    if(['store','remove','equip','temper'].includes(verb))stage.set(u,p)
   }
  }
  paint()
 }
 drawer.addEventListener('click',click)
 show(start)
 return ()=>{drawer.removeEventListener('click',click);dispose?.()}
}
