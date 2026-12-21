import {button,esc,ico} from './ui.js'
import {B,items} from './world.js'
import {forecast} from './realm.js'
import {supplyPanel} from './supply.js'
import {goodIcon} from './goods-art.js'
const symbols={Construction:'planks',Crafting:'linen',Food:'wheatBread',Fuel:'firewood',Commodities:'ale',Military:'helmets'}
const makeDuration=(n,r)=>!r?'Paused':Math.floor(n/r/60)+'m '+Math.floor(n/r%60)+'s'
const rate=n=>(n>0?'+':'')+n.toFixed(2)+'/s'
const stat=(key,title,value)=>'<div>'+ico(key)+'<strong>'+esc(String(value))+'</strong><span>'+esc(title)+'</span></div>'
const toggle=r=>button('sorder-'+r.key,ico(r.enabled?'pause':'play')+(r.enabled?'Pause':'Resume'),'wToggle'+(r.enabled?'':' off'),(r.enabled?'Pause ':'Resume ')+r.name)
export function warehouse(s,p,state){
 const {mode,good,group,surplus,site}=state,ws=supplyPanel(s,p),c=forecast(s,p)
 const byKey=new Map(ws.groups.flatMap(g=>g.items.map(v=>[v.key,{...v,group:g.name}])))
 const selected=byKey.get(good)
 const reserve={}
 for(const r of ws.recipes)if(r.active)for(const [k,q] of Object.entries(r.cost))reserve[k]=(reserve[k]||0)+q
 const price=(k,v)=>button('sgood-'+k,goodIcon(k)+v+' '+esc(byKey.get(k).name),'wChip')
 const stack=o=>Object.entries(o).map(([k,v])=>price(k,v)).join('<span>+</span>')
 const batch=r=>'<article class="wBatch"><div class="wLine"><div><b>'+esc(r.name)+'</b><div class="wSites">'+r.buildingIds.map(j=>button('bookitem-'+B[j].id,ico('house')+esc(B[j].title),'wSite')).join('')+'</div></div><strong class="'+(r.active&&!r.status.startsWith('Needs')?'gain':'needs')+'">'+esc(r.status)+'</strong>'+toggle(r)+'</div><div class="wRecipe">'+(stack(r.cost)||'<i>Local yield</i>')+ico('forward')+stack(r.yield)+'</div><span class="wCaption">'+esc(r.tip)+'</span><div class="wBar"><i style="width:'+Math.min(100,r.progress*100)+'%"></i></div></article>'
 const heading=(n,title)=>'<h3>'+esc(title)+' <b>'+n+'</b></h3>'
 const lists=mode==='Workshops'||mode==='Stores'
 const tabs=['Stores','Workshops','Policies','Settlement'].map((m,j)=>button('smode-'+m,ico(['wagon','hammer','banner','people'][j])+m,'wTab'+(m===mode&&!selected?' chosen':''))).join('')
 let filters='',content=''
 if(selected){
  const v=selected,used=reserve[v.key]||0
  const sources=ws.recipes.filter(r=>r.yield[v.key]),uses=ws.recipes.filter(r=>r.cost[v.key])
  content='<div class="wGoodHead">'+button('sback',ico('back')+mode,'wSite')+goodIcon(v.key)+'<div><h3>'+esc(v.name)+'</h3><span>'+esc(v.group)+' · '+rate(v.rate)+'</span></div></div>'+
   '<p>'+v.stock+' of '+v.capacity+' in storage · '+used+' needed for the next batches · '+Math.max(0,v.stock-used)+' surplus</p>'+
   '<p>'+esc(v.tip)+'</p>'+heading(sources.length,'Production')+sources.map(batch).join('')+(uses.length?heading(uses.length,'Used by')+uses.map(batch).join(''):'')
 }else if(lists){
  const g=ws.groups.find(g=>g.name===group)||ws.groups[0]
  filters='<nav class="wFilters">'+ws.groups.map(a=>button('sgroup-'+a.name,goodIcon(symbols[a.name])+a.name,'wTab'+(a===g&&site==null?' chosen':''))).join('')+'</nav>'
  if(mode==='Stores'){
   const goods=g.items
   content='<div class="wStats">'+stat('barn','Lots in store',ws.used+' / '+ws.capacity)+stat('bread','Pantry at current use',makeDuration(ws.foodStock,ws.foodDemand))+stat('flame','Fuel at current need',makeDuration(ws.fuelStock,ws.fuelDemand))+stat('banner','Loyalty',Math.round(p.court.approval)+'%')+'</div>'+
    '<div class="wLine">'+heading(goods.length,g.name)+button('sstock',ico('swap')+(surplus?'Surplus':'Total stock'),'wToggle','Switch between total stock and estimated surplus')+'</div>'+
    '<div class="wGoods">'+goods.map(v=>{
     const need=reserve[v.key]||0,n=surplus?Math.max(0,v.stock-need):v.stock
     return button('sgood-'+v.key,goodIcon(v.key)+'<span><b>'+esc(v.name)+'</b><small class="'+(need>v.stock?'needs':v.rate>0?'gain':'')+'">'+(need>v.stock?'Short by '+(need-v.stock):rate(v.rate))+'</small></span><strong>'+n+'</strong>','wStock',v.tip)
    }).join('')+'</div><p>'+(surplus?'Surplus subtracts the next batch of every active line from total stock. ':'Select an item to see its suppliers and uses. ')+
    'Each item has '+goods[0].capacity+' spaces. A Storehouse adds 6 and a Granary adds 4, up to 64.</p>'+button('snext-'+g.name,ico('hammer')+' Manage '+g.name.toLowerCase(),'wToggle')
  }else{
   const recipes=ws.recipes.filter(r=>site!=null?r.buildingIds.includes(site):r.group===group)
   content='<p>Pick a workshop to check its requirements, or select an ingredient to trace its source. Batches run when you resume play.</p>'+heading(recipes.length,site!=null?B[site].title:g.name)+recipes.map(batch).join('')
  }
 }else if(mode==='Policies'){
  content='<p>'+esc(ws.summary)+'</p>'+ws.options.map(o=>'<article class="wBatch"><div class="wLine"><b>'+ico(({meals:'bread',heat:'flame',comforts:'mug',construction:'hammer',exports:'coin',equipment:'shield'})[o.key])+esc(o.name)+'</b>'+toggle(o)+'</div><p>'+esc(o.tip)+'</p></article>').join('')
 }else{
  const civilians=s.things.filter(v=>v.team===p.id&&v.kind==='u'&&v.hp>0&&items[v.def].civ&&!items[v.def].ship&&!v.royal)
  const idle=civilians.filter(v=>(v.task==='idle'||!v.task)&&!v.up).length
  const horses=s.horses?.filter(v=>v.hp>0&&v.team===p.id).length||0
  const notices=[]
  if(p.court.approval<=50)notices.push(['court','Low loyalty slows settlement. Review taxes and rations.'])
  if(c.poor)notices.push(['bookitem-'+B[7].id,'Low food reserves. Keep 60 food to attract settlers.'])
  if(!ws.warm||ws.fuelStock<Math.ceil(ws.fuelDemand*24))notices.push(['bookitem-'+B[12].id,'Fuel is low. Woodcutters supply homes and charcoal kilns.'])
  if(c.beds<=c.residents)notices.push(['bookitem-'+B[1].id,'No spare beds. Build or expand a house.'])
  if(idle)notices.push(['council',idle+' idle civilians. Assign workers through the council.'])
  content='<div class="wStats">'+stat('worker','Working / idle',civilians.length-idle+' / '+idle)+stat('house','Residents / beds',c.residents+' / '+c.beds)+stat('coin','Tax per second',c.tax.toFixed(2))+stat('banner','Loyalty',Math.round(p.court.approval)+'%')+'</div>'+
    '<h3>'+esc(c.rank)+' · '+esc(c.migration)+(c.migrationIn?' in '+c.migrationIn+' s':'')+'</h3><p>'+esc(c.event)+' · '+esc(s.w.season)+' · '+esc(s.w.kind)+'</p>'+
    '<p>Food demand '+c.demand.toFixed(2)+'/s · Fuel demand '+ws.fuelDemand.toFixed(2)+'/s · '+(ws.warm?'Warm homes':'Cold homes')+'</p>'+
    '<p>Livestock · '+['sheep','lambs','goats','pigs','chickens'].map(k=>byKey.get(k).stock+' '+byKey.get(k).name.toLowerCase()).join(' · ')+' · '+horses+' loose horses</p>'+
    heading(notices.length,'Council reports')+notices.map(([a,txt])=>button(a,ico('forward')+esc(txt),'wNotice')).join('')+
    '<p>Above 50% loyalty, spare beds and food draw new residents. At 75%, they arrive faster. Below 50%, people leave.</p>'+button('court',ico('keep')+' Open court','wToggle')
 }
 return '<article class="rPanel wPanel"><header>'+ico('wagon')+'<div><small>'+esc(p.nation)+' · '+esc(s.w.season)+'</small><h2>Supplies</h2></div>'+button('book',ico('guide')+' Building guide','wGuide')+button('cancel',ico('close'),'rClose','Close supplies')+'</header><nav class="wTabs">'+tabs+'</nav>'+filters+'<div class="rScroll wMain">'+content+'</div></article>'
}
