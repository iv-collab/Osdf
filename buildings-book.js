import {all,B,items,isBuild,roman,R} from './world.js'
import {eligible,fee,missing} from './sim.js'
import {links,rule} from './building-rules.js'
import {supplyRecipes} from './supply.js'
import {norseBuildings} from './vikingMuster.js'
import {ravenArt} from './raven-stills.js'
import {ico,esc} from './ui.js'

const groups=[
 ['all','All buildings','book'],
 ['gather','Gathering','pick',[10,12,13,14,16,17,58]],
 ['trade','Storage & trade','wagon',[2,3,4,5,6,60,66]],
 ['homes','Settlement','house',[0,1,25,34,35,36,37,38,52,57,63,70]],
 ['food','Food & farms','mill',[7,8,9,18,23,24,54,68]],
 ['craft','Industry','anvil',[11,15,19,20,21,22,31,32,33,59,61,67]],
 ['army','Military','battle',[26,27,28,29,30,40,53,65,69,71]],
 ['walls','Fortifications','wall',[42,43,44,45,46,47,48,49,50,51,55,56,72]],
 ['realm','Civic & faith','temple',[39,41,62,64]],
 ['age','Monuments','monument']
]
const resources=all('resources')
const firstSteps=[7,10,1,3,2,4,8].map(n=>B[n])
const priority=i=>firstSteps.includes(i)?firstSteps.indexOf(i):firstSteps.length
const category=i=>groups.find(a=>a[3]?.includes(B.indexOf(i)))||groups[i.s==='castles'?7:i.s==='monuments'?9:8]
const icon=(k,label='')=>'<span class="bkMedal" aria-hidden="true">'+ico(k)+'</span>'+esc(label)
const fallback=i=>'<span class="pic">'+ico(i.i)+'</span>'
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
const actions=(act,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attrs+'>'+body+'</button>'

// The Full command deck and the guide read the same live build rules.
export function buildingIndex(s,p,definitions=items){
 const native=new Map(norseBuildings(p).map(n=>[n.item.id,n]))
 const built=new Map(),progress=new Map()
 let people=0
 for(const u of s.things){
  if(u.team!==p.id||u.hp<=0)continue
  if(u.kind==='u'&&items[u.def].civ&&!items[u.def].ship)people++
  if(u.kind!=='b')continue
  const into=u.site?progress:built
  into.set(u.def,1+(into.get(u.def)||0))
 }
 const showName=i=>native.get(i.id)?.name||i.title
 const catalog=definitions.filter(i=>isBuild(i)&&eligible(p,i)).map(i=>{
  const era=native.get(i.id)?.req||i.req
  const name=showName(i),group=category(i),price=fee(p,i)
  const priceGap=missing(p,price)
  const conflict=i.s==='monuments'&&(p.era>era||p.landmarks.some(k=>items[k]?.req===era)||
   s.things.some(v=>v.team===p.id&&v.hp>0&&v.kind==='b'&&items[v.def].s==='monuments'&&items[v.def].req===era))
  const lock=era>p.era?'Requires Era '+roman[era]:conflict?'A monument has already been chosen for this era.':rule(s,p,i)||
    (!people?'Train a worker first':priceGap?'Need '+priceGap:'')
  return {i,era,name,group,price,lock,count:built.get(i.id)||0,building:progress.get(i.id)||0}
 }).sort((a,b)=>a.era-b.era||priority(a.i)-priority(b.i)||a.name.localeCompare(b.name,'en'))
 return {native,built,progress,showName,catalog}
}
export function buildingBook(s,p,tab='all',index=null,pic=fallback,benefits=[]){
 const {native,built,progress,showName,catalog}=buildingIndex(s,p)
 const image=i=>{
  const key=native.get(i.id)?.key
  const src=key&&ravenArt['raven-'+(key==='hall'?'longhouse':key)]
  return src?'<span class="pic rFace"><img src="'+src+'" alt=""></span>':pic(i,p.era)
 }
 const requested=index!=null?catalog.find(a=>a.i.id===+index):null
 if(!groups.some(g=>g[0]===tab))tab='all'
 if(requested&&tab!=='all'&&requested.group[0]!==tab)tab=requested.group[0]
 const inGroup=a=>tab==='all'||a.group[0]===tab
 const active=requested||catalog.find(a=>inGroup(a)&&a.i===B[7])||catalog.find(inGroup)
 const {i,era,name,group,price,lock,count,building}=active
 const related=links(s,p,i)
 const status=related.status||''
 const description=native.get(i.id)?.description||related.effect||benefits[B.indexOf(i)]||i.t||i.m?.Function||''
 function relation(title,k,iconKey){
  const list=(related[k]||[]).filter(o=>o&&o!==i&&isBuild(o)&&eligible(p,o))
  if(!list.length)return ''
  return '<section class="bkRelation"><h4>'+ico(iconKey)+title+'</h4><div>'+list.map(other=>{
   const n=built.get(other.id)||0
   const label=n?n+' built':progress.has(other.id)?'Building':k==='needs'?'Needed':''
   return actions('bookitem-'+other.id,image(other)+'<span>'+esc(showName(other))+(label?'<small>'+label+'</small>':'')+'</span>'+ico('forward'),'bkLink'+(n?' built':k==='needs'?' needed':''))
  }).join('')+'</div></section>'
 }
 const chart=relation('Required buildings','needs','hammer')+relation('Optional suppliers','inputs','wagon')+
  relation('Supplies or unlocks','outputs','forward')+relation('Works well with','boosts','star')
 const filter=groups.map(([id,label,k])=>{
  const n=id==='all'?catalog.length:catalog.filter(a=>a.group[0]===id).length
  return actions('booktab-'+id,icon(k,label)+'<small>'+n+'</small>','bkGroup','aria-pressed="'+(id===tab)+'"')
 }).join('')
 const list=catalog.map(a=>{
  const text=[a.name,a.i.n,a.group[1],a.i.k,'era '+a.era].join(' ')
  const line=(a.count?a.count+' built':a.building?'Under construction':a.lock?'Locked':'Ready')
  return actions('bookitem-'+a.i.id,image(a.i)+'<span><b>'+esc(a.name)+'</b><small>Era '+roman[a.era]+' · <em>'+line+'</em></small></span>'+ico('forward'),
    'bkItem'+(a.count?' built':a.lock?'':' ready'),'aria-pressed="'+(a===active)+'" data-words="'+esc(clean(text))+'" data-group="'+a.group[0]+'"'+(inGroup(a)?'':' hidden'))
 }).join('')
 const prices=Object.entries(price).map(([k,v])=>'<span class="'+(p.stock[k]<v?'bkMissing':'')+'">'+ico(resources[R.indexOf(k)]?.i||k)+'<b>'+v+'</b> '+esc(k)+'</span>').join('')
 const recipes=supplyRecipes.filter(r=>r.buildingIds.includes(B.indexOf(i)))
 const place=actions('place-'+i.id,ico('hammer')+'Place building','bkPlace',lock?'disabled':'')+
  (recipes.length?actions('workshop-'+B.indexOf(i),ico('book')+'Recipes ('+recipes.length+')','bkStock'):'')
 const cost='<div class="bkPrice">'+(prices||'<span>Free</span>')+'</div>'
 const details='<div class="bkInspect"><div class="bkLead">'+image(i)+'<div><small>'+esc(group[1])+' · Era '+roman[era]+'</small><h3>'+esc(name)+'</h3><span>'+ico('house')+count+' built'+(building?' · '+building+' under construction':'')+'</span></div></div>'+
  '<p>'+esc(description)+'</p>'+(status?'<p class="bkRun">'+ico('gear')+esc(status)+'</p>':'')+
  cost+'<div class="bkAction">'+place+(lock?'<small>'+esc(lock)+'</small>':'')+'</div>'+
  (chart||'<p class="bkQuiet">'+ico('book')+'No linked buildings</p>')+'</div>'
 return '<section class="bkFrame" data-tab="'+tab+'" data-detail="'+!!requested+'" aria-label="Building guide">'+
  '<header><h2>'+ico('book')+'Building guide</h2>'+actions('supply',ico('wagon')+'Supplies','bkStock')+
  actions('cancel',ico('close'),'bkClose','aria-label="Close building guide"')+'</header>'+
  '<div class="bkMain"><nav class="bkFilters" aria-label="Building categories">'+filter+'</nav>'+
  '<div class="bkBrowse"><label class="bkSearch">'+ico('spyglass')+'<input autocomplete="off" type="search" aria-label="Search all buildings" placeholder="Search all buildings"><span aria-live="polite">'+catalog.filter(inGroup).length+'</span></label>'+
  '<div class="bkList">'+list+'<p class="bkNone" hidden>No buildings found.</p></div></div>'+
  '<article class="bkDetail">'+actions('booktab-'+tab,ico('back')+' Buildings','bkReturn','data-restore')+details+'</article></div></section>'
}

// Remember the list position only for transitions inside this particular book.
// An unrelated drawer, reopening the guide or switching categories starts fresh.
const history=new WeakMap()
export function bindBook(drawer){
 const root=drawer.querySelector('.bkFrame')
 if(!root)return
 const prev=history.get(drawer),tab=root.dataset.tab
 history.delete(drawer)
 const search=root.querySelector('input'),list=root.querySelector('.bkList'),filters=root.querySelector('.bkFilters')
 const rows=[...list.querySelectorAll('.bkItem')]
 const update=()=>{
  const text=clean(search.value)
  let n=0
  for(const row of rows){
   row.hidden=text?!row.dataset.words.includes(text):tab!=='all'&&row.dataset.group!==tab
   if(!row.hidden)n++
  }
  root.querySelector('.bkSearch span').textContent=n
  list.querySelector('.bkNone').hidden=n>0
  root.classList.toggle('bkSearching',!!text)
  list.scrollTop=0
 }
 search.addEventListener('input',update)
 search.addEventListener('keydown',e=>{
  if(e.key==='Enter'){e.preventDefault();rows.find(v=>!v.hidden)?.click()}
 })
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const scrolling=b.closest('.bkList')||b.hasAttribute('data-restore')
  if(scrolling||b.classList.contains('bkGroup'))history.set(drawer,{
    query:scrolling?search.value:'',y:scrolling?list.scrollTop:0,left:filters.scrollLeft,tab:scrolling?tab:null})
 },true)
 if(prev?.tab===tab||prev?.query){
  search.value=prev.query;update();list.scrollTop=prev.y
 }else{
  const selected=rows.find(v=>v.getAttribute('aria-pressed')==='true')
  if(selected&&root.dataset.detail==='true')list.scrollTop=Math.max(0,selected.offsetTop-list.clientHeight*.38)
 }
 if(prev)filters.scrollLeft=prev.left
 const chosen=filters.querySelector('[aria-pressed=true]')
 if(chosen&&filters.clientWidth<filters.scrollWidth){
  if(chosen.offsetLeft<filters.scrollLeft||chosen.offsetLeft+chosen.offsetWidth>filters.scrollLeft+filters.clientWidth)
   filters.scrollLeft=chosen.offsetLeft-filters.clientWidth*.3
 }
}
