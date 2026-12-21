import {fitSelection} from './group-training.js'
import {isStone,stoneWait,stones,awaken,activeStone} from './stones.js'
import {ages,immortal} from './lifespan.js'
import {royalGlory} from './glory.js'
import {elements} from './elements.js'
import {canPack,packLevel,packXP,xpSteps,bagSize,vaultSize,grades,ink,slots,wares,stockList,boostNames,effects,locate,transact,temperCost,autoFit,crystals,salvageYield} from './treasure.js'
import {catalogue,gearWeight} from './stock.js'
import {orderTrade,offer,askPrice,sellPrice,tradeShop,inReach} from './smith.js'
import {dist} from './world.js'
import {order} from './sim.js'
import {packStats,loadImpact,legendAura,underBanner} from './gear-bonus.js'
import {pointsLeft} from './talents.js'
import {mountTalents} from './talent-panel.js'
import {art} from './treasure-art.js'
import {ico,esc} from './ui.js'
import {shield} from './heraldry.js'
import {items,rank,eras,roman} from './world.js'
import {attackPower} from './mounts.js'

const empty={head:'helm',chest:'mail',hands:'gloves',feet:'boots',weapon:'blade',neck:'pendant',back:'cloak',ring:'ring',stone:'crystal',offhand:'shield'}
const tabs=[['bag','Bag','bag'],['vault','Vault','vault'],['trade','Trade','scales'],['skills','Skills','star'],['gear','Gear','shield']]
const price=(icon,n)=>'<span class="ho-value">'+(icon==='iron'?ico('ingot'):art(icon))+Math.floor(n)+'</span>'
const name=t=>wares[t.key].name+(t.plus?' +'+t.plus:'')+(t.element?' · '+elements[t.element].name+' '+Math.round(t.conversion*100)+'%':'')
const bonus=t=>Object.entries(effects(t)).map(([k,v])=>'+'+(k==='armor'?v:Math.round(v*1000)/10+'%')+' '+boostNames[k]).join(' · ')
const categories=['Weapons','Shields','Armour','Rings','Supplies','Legends']
const shelf=d=>d.legendary?5:d.slot==='weapon'?0:d.slot==='offhand'?1:['head','chest','hands','feet','back'].includes(d.slot)?2:['ring','neck'].includes(d.slot)?3:4
const mass=t=>gearWeight(t)+' kg'
const pct=n=>Math.round(n*1000)/10+'%'
const auraInfo=a=>a?'Allies within 5 m · '+(a.kind==='guard'?'−'+a.power+'% damage taken':'+'+a.power+'% damage'):''

const quote=(u,t,p)=>price('gold',askPrice(u,t.key,p))+(wares[t.key].food?' + '+wares[t.key].food+' food':'')
const results={store:'Stored in vault',remove:'Returned to bag',take:'Moved to bag',equip:'Equipped',buy:'Purchased',sell:'Sold',salvage:'Crystals sent to vault · Forge materials recovered',use:'Draught used',temper:'Item upgraded'}
const stat=(icon,label,v)=>'<span>'+ico(icon)+'<b>'+v+'</b><small>'+label+'</small></span>'

export function mountPacks(drawer,s,p,selection,pic,prefs,start,{workshop,stand,display,localButton,active,depart}){
 const all=selection.filter(u=>u.kind==='u'&&u.hp>0&&u.team===p.id)
 const units=all.filter(canPack)
 if(!units.length)return workshop(drawer,s,p,all,pic,prefs)
 let u=units[0],tab=start,stage,dispose,chosen,ask,notice='',err=false,emptySlot=''
 const stock=[...Object.keys(catalogue).filter(k=>catalogue[k].slot!=='siege'),...stockList].map(key=>({...offer(key,s),id:key})).sort((a,b)=>a.level-b.level||wares[a.key].price-wares[b.key].price)
 let category=0
 const camera={pitch:.085,yaw:.32,zoom:1.04,spin:false}
 const find=q=>drawer.querySelector(q)
 const list=()=>tab==='bag'?u.bag:tab==='vault'?p.vault:stock.filter(t=>shelf(wares[t.key])===category)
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
  const tip=esc((k?slots[k]+' · '+(t?name(t):'Empty'):name(t)+' · Level '+t.level)+(t?' · '+mass(t)+(t.aura?' · '+auraInfo(t.aura):''):'')+(t&&typeof t.id==='string'?' · '+askPrice(u,t.key,p)+' gold'+(wares[t.key].food?' + '+wares[t.key].food+' food':''):''))
  const on=t?t.id===chosen:emptySlot===k
  return '<button class="ho-cell '+(t?'grade'+t.quality:'vacant')+'" aria-pressed="'+on+'" data-slot="'+(k||'')+'" data-item="'+(t?.id??'')+'" aria-label="'+tip+'" data-tip="'+tip+'">'+art(t?.key||empty[k])+(t?.element?'<i class="ho-gem" style="color:'+elements[t.element].color+'"></i>':'')+
   (t?.aura?'<i class="ho-flare" aria-hidden="true">✦</i>':'')+(typeof t?.id==='string'?'<b class="ho-tag">'+askPrice(u,t.key,p)+'</b>':'')+(t?.plus?'<b>+'+t.plus+'</b>':'')+(t&&t.level>packLevel(u)?'<small>Lv '+t.level+'</small>':'')+'</button>'
 }
 function portrait(){
  const a=packStats(u,s.time,s),keys=Object.keys(slots)
  const load=loadImpact(u),aura=legendAura(s,u)
  const service=!ages(u)?'':immortal(u)?'Immortal Stone · Age protected':p.era===eras.length?'Final era':u.service?'Last era · Dies entering '+roman[p.era+1]:'Service · Era 1 of 2'
  const power=activeStone(u,s.time)
  const effects=[service,power?stones[power].name+' active':'',royalGlory(s,p)?'Glory · +'+p.court.glory+'% damage & protection':'',aura.attack?'+'+pct(aura.attack)+' damage':'',aura.guard?'−'+pct(aura.guard)+' damage taken':'',underBanner(s,u)?'Dorian · −15% taken':'',u.dawnUntil>s.time?'Dawn Guard · +30% attack':'',u.draught?.until>s.time?wares[u.draught.key].name+' · '+Math.ceil(u.draught.until-s.time)+' s':''].filter(Boolean)
  find('.ho-load').innerHTML='<div><strong>'+load.kg+' kg</strong> worn &nbsp; · &nbsp; Move −'+pct(1-load.move)+' &nbsp; · &nbsp; Attack time +'+pct(load.cycle-1)+'</div>'+(effects.length?'<b>'+effects.join(' &nbsp; · &nbsp; ')+'</b>':'')
  find('.ho-left').innerHTML=keys.slice(0,5).map(k=>cell(u.worn[k],k)).join('')
  find('.ho-right').innerHTML=keys.slice(5).map(k=>cell(u.worn[k],k)).join('')
  const attack=Math.round(attackPower(u)*(1+royalGlory(s,p))*(1+u.gear*.18+rank(u)*.05+(p.mods.power||0))*(1+a.attack))
  find('.ho-stats').innerHTML=stat('flame','Health',Math.ceil(u.hp)+' / '+Math.ceil(u.max))+stat('sword','Attack',attack)+stat('shield','Armour',u.armor+u.gear+(p.mods.armor||0)+a.armor)+
    stat('boot','Speed',Math.round(u.spd*(1+a.speed)*10)/10)+stat('hammer','Work','+'+Math.round(100*a.gather)+'%')
 }
 function details(){
  if(emptySlot)return '<div class="ho-none"><h3>'+slots[emptySlot]+' · Empty</h3>Select a matching item in your bag or vault to equip it.</div>'
  const held=current()
  if(!held?.item)return '<div class="ho-none"><h3>No items here</h3>Select a fallen soldier to recover loot or visit Trade to buy equipment.</div>'
  const {item:t,where}=held,d=wares[t.key],slot=d.permanent?null:d.slot,worn=where==='worn',owned=where!=='trade',low=t.level>packLevel(u)
  const shop=tradeShop(s,p,u),here=shop&&inReach(s,p,u,shop)
  const drink=t.key==='tonic'||d.potion
  const cost=temperCost(p,t),prev=u.worn[slot],compare=prev&&!worn?'<p class="ho-compare">Wearing '+name(prev)+' · '+bonus(prev)+'</p>':''
  let buttons='',confirm=''
  if(!owned)buttons+=action('buy',(here?'Buy ':'Order ')+quote(u,t,p),'main')
  else {
   if(isStone(t)&&where==='bag'){
    const wait=stoneWait(s,u,t)
    buttons+=action('awaken',wait?'Ready in '+wait+' s':'Activate '+stones[t.key].name,'main',!!wait)
   }
   if(worn)buttons+=action('remove','Unequip','main')
   else if(slot)buttons+=action('equip',low?'Requires level '+t.level:prev?'Swap':'Equip','main',low)
   else if(drink)buttons+=action('use',low?'Requires level '+t.level:'Drink','main',low)
   buttons+=where==='vault'?action('take','To bag'):action('store','Store')
   if(slot&&t.plus<3)buttons+=action('temper','Upgrade')
   if(!d.permanent&&!worn&&t.key!=='crystal'&&!drink)buttons+=action('salvage','Salvage')
   if(!worn&&!d.permanent)buttons+=action('sell','Sell '+price('gold',sellPrice(u,t)))
  }
  if(ask){
   const trip=here?'':shop?'Walk '+Math.ceil(dist(u,shop))+' m to the Arms Exchange and ':'Build an Arms Exchange to '
   confirm=ask==='buy'||ask==='sell'?trip+(ask==='buy'?'Buy ':'Sell ')+name(t)+' for '+(ask==='buy'?quote(u,t,p):price('gold',sellPrice(u,t)))+'?':ask==='temper'?'Upgrade to +'+(t.plus+1)+' for '+price('gold',cost.gold)+price('iron',cost.iron)+price('crystal',cost.crystal)+'?':
     'Break down '+name(t)+' for '+price('crystal',salvageYield(t))+'?'
   buttons=action('confirm',!here&&shop&&(ask==='buy'||ask==='sell')?'Send to shop':'Confirm','main')+action('cancel','Cancel')
  }
  return '<div class="ho-intro"><div class="ho-sigil grade'+t.quality+'">'+art(t.key)+'</div><div><small style="color:'+ink[t.quality]+'">'+(t.origin?esc(t.origin)+' · ':'')+(worn?'Equipped · ':'')+(t.aura?'Legendary':grades[t.quality])+' · '+(d.permanent?'Bag relic':slot?slots[slot]:drink?'Consumable':'Treasure')+' · Lv '+t.level+' · '+mass(t)+'</small><h3>'+name(t)+'</h3><p class="ho-effect">'+(d.permanent?(where==='vault'?'Inactive in vault. Move to bag for age protection. ':where==='trade'?'Age protection in bag. ':'Protects from age. ')+stones[t.key].effect+' 60 s cooldown.':bonus(t)||d.info)+'</p></div></div>'+
    (t.aura?'<p class="ho-radiance">'+auraInfo(t.aura)+'</p>':'')+
    (!worn&&slot&&!ask?'<p class="ho-project">If equipped &nbsp; '+loadImpact(u,t).kg+' kg total · Move −'+pct(1-loadImpact(u,t).move)+' · Attack time +'+pct(loadImpact(u,t).cycle-1)+'</p>':'')+
    (ask?'<p class="ho-confirm">'+confirm+'</p>':compare)+
    '<div class="ho-actions">'+buttons+'</div>'+
    (ask==='temper'?'<p class="ho-compare">After upgrade · '+bonus({...t,plus:t.plus+1})+' · Uses spare Veil crystals</p>':'')
 }
 function paint(){
  refresh()
  portrait()
  const a=list(),size=tab==='bag'?bagSize(u):tab==='vault'?vaultSize(p):a.length
  const head=tab==='bag'?'Field bag':tab==='vault'?'Shared vault':'Arms Exchange'
  const note=tab==='bag'?ages(u)&&u.service&&!immortal(u)&&p.era<eras.length?'Old age at next advance. Order an Immortal Stone in Shop → Supplies.':'Auto-equip balances power, protection and speed. Workers favour tools.':tab==='vault'?'All troops share this vault. Each storehouse adds 24 slots.':'<button class="ho-visit" data-act="shopvisit-'+u.id+'">Visit shop · F7</button> Payment and collection on arrival.'
  const pending=u.tradeOrder
  const pendingItem=pending?.mode==='buy'?wares[pending.id]:wares[locate(p,u,pending?.id)?.item?.key]
  find('.ho-tools').innerHTML=(pending?'<div class="ho-route">En route · '+(pending.mode==='sell'?'Sell ':'Buy ')+(pendingItem?.name||'item')+action('stopTrade','Cancel trip')+'</div>':'')+
    (tab==='bag'?fitTools()+action('autoFit',(units.length>1?'Fit this unit':ico('shield')+'Auto-equip now'),units.length>1?'':'main')+'<button type="button" class="ho-op" aria-pressed="'+!!u.autoEquip+'" data-loot="autoLoot"><i></i>'+(units.length>1?'Auto for this unit':'Auto on loot')+'</button>'+action('offers','Shop')+'</div>':
    tab==='trade'?'<div class="ho-shelves">'+categories.map((k,i)=>'<button type="button" data-category="'+i+'" aria-pressed="'+(i===category)+'">'+k+'</button>').join('')+'</div>':'')
  find('.ho-title').innerHTML=art(tab==='trade'?'scales':tab)+'<h2>'+head+'</h2><span>'+a.length+(tab==='trade'?' offers':' / '+size)+'</span>'+(tab!=='trade'?action('sort','Sort'):'')+'<div class="ho-purse">'+find('.ho-banner .ho-purse').innerHTML+'</div>'
  const grid=find('.ho-grid'),y=grid.scrollTop
  grid.innerHTML=Array.from({length:Math.max(a.length,size)},(_,i)=>cell(a[i])).join('')
  grid.scrollTop=y
  find('.ho-detail').innerHTML=details()
  find('.ho-note').innerHTML=notice?'<strong class="'+(err?'warn':'')+'">'+esc(notice)+'</strong>':tab==='trade'&&wares[current()?.item?.key]?.permanent?'Treasury · '+Math.floor(p.stock.food)+' food · Payment at the shop':note
 }
 function fitTools(){
  if(units.length===1)return '<div class="ho-fit">'
  const enabled=units.filter(v=>v.autoEquip).length
  return '<div class="ho-fit ho-team">'+action('fitGroup',ico('shield')+'Auto-fit all · '+units.length,'main')+
    '<button type="button" class="ho-op" aria-pressed="'+(enabled===units.length?true:enabled?'mixed':false)+'" data-loot="lootGroup"><i></i>Auto on loot · '+enabled+'/'+units.length+'</button></div><div class="ho-fit ho-unit">'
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
  if(tab==='skills'){dispose=mountTalents(area,s,p,u,refresh,units);return}
  chosen=list()[0]?.id
  area.innerHTML='<div class="ho-layout"><div class="ho-person"><div class="ho-cap">Equipment</div><div class="ho-frame"><div class="ho-rack ho-left"></div>'+
    '<section class="ar-stage"><div class="ar-mist"></div><div class="ar-sparks">'+Array.from({length:19},(_,i)=>'<i style="left:'+(i*37%100)+'%;bottom:'+(i*19%89)+'%;animation-delay:-'+i*.67+'s"></i>').join('')+'</div><div class="ar-ring"></div><div class="ar-model" aria-label="Drag to turn the model"></div>'+
    '<div class="ho-rotate">'+localButton('minus','minus','Zoom out')+localButton('spin','play','Rotate automatically')+localButton('plus','plus','Zoom in')+'</div></section><div class="ho-rack ho-right"></div></div><div class="ho-load"></div><div class="ho-stats"></div></div>'+
    '<section class="ho-stock"><div class="ho-title"></div><div class="ho-tools"></div><div class="ho-grid"></div><div class="ho-detail"></div><div class="ho-note" role="status"></div></section></div>'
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
  if(b.dataset.category!==undefined){
   clear();category=+b.dataset.category;chosen=list()[0]?.id
   find('.ho-grid').scrollTop=0;paint();return
  }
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
  if(verb==='offers'){show('trade');return}
  if(verb==='stopTrade'){
   order(s,[u],null);notice='Trip cancelled · No payment made'
  }
  else if(verb==='fitGroup'||verb==='lootGroup'){
   const result=fitSelection(s,p,units,verb==='lootGroup'?!units.every(v=>v.autoEquip):undefined)
   notice=result.note
   if(result.slots)stage.set(u,p)
  }
  else if(verb==='autoLoot'||verb==='autoFit'){
   if(verb==='autoLoot')u.autoEquip=!u.autoEquip
   if(verb==='autoFit'||u.autoEquip){
    const changes=autoFit(u)
    if(changes)stage.set(u,p)
    notice=(changes?changes+' slot'+(changes===1?'':'s')+' improved. ':'Best available gear equipped. ')+(u.autoEquip?'Checks new loot, purchases and level-ups.':'')
   }else notice='Automatic gear changes off.'
  }
  else if(verb==='awaken'&&old){
   const msg=awaken(s,u,old)
   err=!!msg;notice=msg||stones[old.key].name+' · '+stones[old.key].effect
  }
  else if(verb==='sort'){a.sort((x,y)=>y.quality-x.quality||y.plus-x.plus||x.key.localeCompare(y.key));find('.ho-grid').scrollTop=0}
  else if(['temper','sell','buy','salvage'].includes(loot))ask=loot
  else if((verb==='buy'||verb==='sell')&&old){
   const r=orderTrade(s,p,u,{mode:verb,id:chosen})
   if(r.pending){depart(u,r.shop,name(old));return}
   if(r.error){err=true;notice=r.error}
   else{
    notice=name(old)+' · '+results[verb]
    if(verb==='sell')chosen=a[0]?.id
    if(verb==='buy'&&u.autoEquip)stage.set(u,p)
   }
  }
  else if(verb!=='cancel'&&old){
   const msg=transact(s,p,u,verb,chosen)
   err=!!msg;notice=msg||name(old)+' · '+results[verb]
   if(!msg){
    if(['store','take','sell','salvage','use'].includes(verb)||verb==='remove'&&tab!=='bag')chosen=a[0]?.id
    if(['store','remove','equip','temper','take'].includes(verb))stage.set(u,p)
   }
  }
  paint()
 }
 drawer.addEventListener('click',click)
 show(start)
 return ()=>{drawer.removeEventListener('click',click);dispose?.()}
}
