import {incomeFactor} from './succession.js'
// Workshop lots are separate from strategic construction and training fees.
// A lot is indivisible. A recipe takes its inputs only when the output fits.
import {B,items,clamp} from './world.js'

const bins={
 Construction:{
  timber:'Timber',planks:'Planks',tools:'Tools',woodenParts:'Wooden parts',tiles:'Roof tiles',
  roughStone:'Rough stone',rubble:'Rubble stone',mortar:'Mortar',dressedStone:'Dressed stone'
 },
 Crafting:{
  wheat:'Wheat',rye:'Rye',wheatGrain:'Wheat grain',ryeGrain:'Rye grain',wheatFlour:'Wheat flour',ryeFlour:'Rye flour',
  barley:'Barley',malt:'Malt',flax:'Flax',linen:'Linen',wool:'Wool',yarn:'Yarn',hides:'Hides',leather:'Leather',
  salt:'Salt',ore:'Iron ore',slab:'Iron slab',ironParts:'Iron parts',clay:'Clay',sheep:'Sheep',lambs:'Lambs',
  goats:'Goats',pigs:'Pigs',chickens:'Chickens'
 },
 Food:{
  wheatBread:'Wheat bread',ryeBread:'Rye bread',carp:'Carp',eel:'Eel',eggs:'Eggs',chicken:'Chicken',milk:'Milk',
  mutton:'Mutton',chevon:'Chevon',pork:'Pork',sausages:'Sausages',game:'Small game',honey:'Honey',
  berries:'Berries',mushrooms:'Mushrooms',carrots:'Carrots',beetroots:'Beetroots',cabbages:'Cabbages',
  apples:'Apples',quinces:'Quinces',pears:'Pears',potatoes:'Potatoes'
 },
 Fuel:{firewood:'Firewood',charcoal:'Charcoal'},
 Commodities:{ale:'Ale',linenClothes:'Linen clothes',woolClothes:'Woollen clothes',shoes:'Shoes',wax:'Wax',herbs:'Herbs',pelts:'Pelts'},
 Military:{
  gambesons:'Gambesons',helmets:'Helmets',mail:'Mail armour',plate:'Plate armour',smallShields:'Small shields',
  largeShields:'Large shields',spears:'Spears',polearms:'Polearms',sidearms:'Sidearms',crossbows:'Crossbows',warbows:'Warbows'
 }
}
const names=Object.assign({},...Object.values(bins)),keys=Object.keys(names)
const categories=Object.fromEntries(Object.entries(bins).flatMap(([g,goods])=>Object.keys(goods).map(k=>[k,g])))
const foods=Object.keys(bins.Food)
const military=Object.keys(bins.Military)
const format=goods=>Object.entries(goods).map(([k,n])=>n+' '+names[k]).join(' + ')
const recipes=[]
function line(key,name,at,seconds,cost,output,condition=''){
 const ids=Array.isArray(at)?at:[at],sources=ids.map(i=>B[i].title)
 const goods=Object.keys(output)
 recipes.push({key,name,buildingIds:ids,sources,at:sources.join(' / '),seconds,cost,yield:output,condition,
  group:categories[goods[0]],inputs:format(cost)||'Local yield',outputs:format(output),needs:Object.keys(cost),goods})
}
function gather(key,at,seconds,condition='',name=names[key]){
 line(key,name,at,seconds,{}, {[key]:1},condition)
}
// Farms and households reserve part of their harvest for the local workshops.
for(const k of ['wheat','rye','barley','flax'])gather(k,7,k==='flax'?9:12,'field')
for(const k of ['wheat','rye']){
 const grain=k+'Grain',flour=k+'Flour',bread=k+'Bread',yieldCount=k==='wheat'?4:2
 line(grain,'Thresh '+k,7,5,{[k]:1},{[grain]:1})
 line(flour,'Mill '+k,8,6,{[grain]:1},{[flour]:1})
 line(bread,'Bake '+k+' bread',9,7,{[flour]:1},{[bread]:yieldCount})
 line(k+'Oven','Communal '+k+' oven',0,10,{[flour]:1},{[bread]:yieldCount/2},'oven')
}
line('malt','Malt barley',23,6,{barley:1},{malt:1})
line('ale','Brew ale',24,7,{malt:1},{ale:2})
gather('carp',17,12,'fish')
gather('eel',17,16,'fish')
for(const k of ['carrots','beetroots','cabbages'])gather(k,1,30,'field','Garden · '+names[k])
for(const k of ['apples','quinces','pears'])gather(k,[7,68],24,'field','Orchard · '+names[k])
gather('potatoes',7,24,'field','Potato harvest')
for(const k of ['honey','wax'])gather(k,7,25,'field','Apiary · '+names[k])
for(const k of ['berries','herbs','mushrooms'])gather(k,16,19,'field','Forage · '+names[k])
for(const k of ['pelts','game'])gather(k,16,15)
gather('chickens',1,22,'','Chicken coop')
line('coop','Poultry',1,8,{chickens:1},{chicken:1,eggs:1})
gather('goats',[6,18],20,'','Goat pen')
gather('pigs',[6,18],18,'','Pig pen')
line('goatPen','Goat products',[6,18],10,{goats:1},{chevon:1,milk:1,hides:1})
line('pork','Butcher pigs',[6,18],10,{pigs:1},{pork:1})
line('sausages','Cure sausages',4,8,{pork:1,salt:1},{sausages:2})
gather('sheep',[5,18],13,'','Flock')
gather('lambs',[5,18],21,'','Lambing')
line('wool','Shear sheep',18,7,{sheep:1},{wool:1})
line('mutton','Butcher sheep',4,14,{sheep:1},{mutton:1,hides:1})
line('lamb','Butcher lambs',4,12,{lambs:1},{mutton:1,hides:1})
line('linen','Weave linen',19,7,{flax:1},{linen:1})
line('yarn','Spin wool',19,6,{wool:1},{yarn:1})
line('gambesons','Pad gambesons',20,10,{linen:2},{gambesons:1})
line('linenClothes','Sew linen clothes',20,9,{linen:1},{linenClothes:1})
line('woolClothes','Sew woollen clothes',20,9,{yarn:1},{woolClothes:1})
line('leather','Tan hides',21,7,{hides:1},{leather:1})
line('shoes','Make shoes',22,8,{leather:1},{shoes:1})
gather('timber',10,7)
line('planks','Saw timber',11,6,{timber:1},{planks:5})
line('kindling','Gather kindling',0,24,{}, {firewood:1})
gather('firewood',12,6)
line('charcoal','Burn charcoal',[12,58],7,{firewood:1},{charcoal:2})
gather('ore',14,3)
gather('salt',14,14)
gather('clay',14,9)
line('tiles','Fire tiles',[13,15],9,{clay:1},{tiles:1})
gather('rubble',13,9)
gather('roughStone',13,10)
line('mortar','Mix mortar',13,8,{rubble:1},{mortar:2})
line('dressedStone','Dress stone',[13,67],8,{roughStone:1},{dressedStone:1})
line('slab','Smelt iron',15,3,{ore:1},{slab:1})
for(const [k,n] of [['woodenParts',2],['smallShields',1],['largeShields',2]])
 line(k,names[k],[11,67],12,{planks:n},{[k]:1})
for(const [k,n] of [['ironParts',1],['tools',1],['sidearms',2],['helmets',2],['mail',3],['plate',6]])
 line(k,names[k],k==='tools'?[31,67]:['helmets','mail','plate'].includes(k)?32:31,9+n,{slab:n},{[k]:1})
for(const k of ['spears','polearms'])line(k,names[k],31,11,{planks:1,slab:1},{[k]:1})
line('crossbows','Assemble crossbows',27,10,{planks:1,ironParts:1},{crossbows:1})
line('warbows','Shape warbows',27,9,{planks:1},{warbows:1})

const meals=p=>3*incomeFactor(p)
const sale=p=>2*incomeFactor(p)
const options=[
 {key:'meals',name:'Serve meals',tip:p=>'Every 6 s, turn one edible lot into '+Number(meals(p).toFixed(2))+' food. Keep one pork for curing.'},
 {key:'heat',name:'Heat homes',tip:'Burn one fuel per two houses every 24 s, twice as often in winter. Warm homes gain loyalty. Missing winter fuel costs 1 loyalty.'},
 {key:'comforts',name:'Household goods',tip:'Every 12 s, distribute one household good for +1 loyalty and +0.5 honour. Ale in a Tavern gives double.'},
 {key:'equipment',name:'Equip recruits',tip:'New soldiers may draw a weapon (+10% attack), armour (+5–15% health), shield (+1–2 defence) and helmet (+1 defence).'},
 {key:'construction',name:'Supply builders',tip:'Spend a building material on each new site for +20% construction speed. No delay when stock is empty.'},
 {key:'exports',name:'Sell surplus',tip:p=>'A Market or Trading post sells one surplus lot every 8 s for '+sale(p)+' gold, keeping at least four of each good.'}
]
const controls=new Set([...recipes,...options].map(x=>x.key))
const emptyBins=Object.fromEntries(keys.map(k=>[k,0]))
const supply=p=>p.supply??={stock:{...emptyBins,firewood:2},off:{},work:{},waiting:{},last:{firewood:2},rate:{},
 fuelTime:0,mealTime:0,tradeTime:0,comfortTime:0,warm:true,served:0,equipped:0,sites:0,sold:0}
const count=(p,i)=>p.counts?.[B[i].title]||0
const limit=p=>Math.min(64,12+6*count(p,2)+4*count(p,3))
const fuelNeed=p=>Math.ceil(count(p,1)/2)
const enabled=(a,k)=>!a.off[k]
const qty=(a,k)=>a.stock[k]||0
const space=(a,r,cap)=>r.goods.some(k=>qty(a,k)+r.yield[k]<=cap)
// Potato fields replace ordinary farm lots. Count only complete plots and
// leave dedicated orchard buildings available even after the last conversion.
function potatoPlots(s,p){
 let plots=0
 for(const b of s.things||[])if(b.team===p.id&&b.crop==='potato'&&b.def===B[7].id&&b.kind==='b'&&b.hp>0&&!b.site)plots++
 return plots
}
function ongoing(p,r,plots){
 if(r.key==='potatoes')return plots
 return r.buildingIds.reduce((n,id)=>n+(id===7?Math.max(0,count(p,7)-plots):count(p,id)),0)
}
function paused(s,p,a,r,sites){
 if(!enabled(a,r.key))return 'Paused'
 if(!sites){
  if(r.key==='potatoes')return 'Plant potatoes on a farm'
  if(r.buildingIds.includes(7)&&count(p,7))return 'Needs a farm without potatoes'
  return 'Build '+r.sources[0]
 }
 if((r.condition==='field'||r.condition==='fish')&&s.w?.winter)return 'Winter'
 if(r.condition==='oven'&&count(p,9)&&enabled(a,r.key==='wheatOven'?'wheatBread':'ryeBread'))return 'Bakery in use'
 return ''
}
function speed(s,p,r,sites){
 const weather=r.condition==='field'?(s.w?.kind==='Drought'?.6:s.w?.rain?1.2:1):1
 const bonus=s.cfg?.mode==='free'?2:1
 return Math.min(r.seconds,sites*weather*bonus)
}
function take(a,pool){
 const key=pool.find(k=>qty(a,k)>0)
 if(key)a.stock[key]--
 return key
}
function plentiful(a,pool,keep=0){
 let result
 for(const k of pool)if(qty(a,k)>(result?qty(a,result):keep))result=k
 return result
}
function loyalty(p,delta){
 if(p.court)p.court.approval=clamp(p.court.approval+delta,0,100)
}
function consume(s,p,a,dt){
 const winter=s.w?.winter
 // Without a completed house there is no hearth to fuel or score. Start
 // the first heating interval when the next house is completed.
 if(!fuelNeed(p)){a.fuelTime=0;a.warm=true}
 else if((a.fuelTime+=dt*(winter?2:1))>=24){
  a.fuelTime-=24
  let need=fuelNeed(p)
  if(enabled(a,'heat'))while(need&&take(a,['charcoal','firewood']))need--
  a.warm=need===0
  if(a.warm)loyalty(p,winter?1:.3)
  else if(winter)loyalty(p,-1)
 }
 a.mealTime+=dt
 if(a.mealTime>=6){
  a.mealTime-=6
  if(enabled(a,'meals')){
   const pool=foods.filter(k=>k!=='pork'||qty(a,k)>1||!count(p,4)||!enabled(a,'sausages'))
   const meal=plentiful(a,pool)
   if(meal){a.stock[meal]--;p.stock.food+=meals(p);a.served++}
  }
 }
 a.comfortTime+=dt
 if(a.comfortTime>=12){
  a.comfortTime-=12
  if(enabled(a,'comforts')){
   const k=plentiful(a,Object.keys(bins.Commodities))
   if(k){
    a.stock[k]--
    const bonus=k==='ale'&&count(p,25)?2:1
    loyalty(p,bonus)
    if(p.court)p.court.honor=(p.court.honor||0)+bonus*.5
   }
  }
 }
 a.tradeTime+=dt
 if(a.tradeTime>=8){
  a.tradeTime-=8
  if(enabled(a,'exports')&&(count(p,4)||count(p,5))){
   const surplus=keys.filter(k=>{
    if(k==='slab'&&qty(a,k)<=6)return false
    if(k in bins.Fuel&&qty(a,'charcoal')+qty(a,'firewood')<=fuelNeed(p))return false
    return true
   })
   const k=plentiful(a,surplus,4)
   if(k){
    a.stock[k]--
    p.stock.gold+=sale(p);a.sold++
   }
  }
 }
}

// Older ready batches go first. If a batch still lacks some of one input,
// hold the partial lot, so inexpensive items cannot starve the armourer.
export function supplyTick(s,p,dt=1){
 if(!p||p.dead||p.id<0||!p.stock||dt<=0)return
 const a=supply(p),cap=limit(p),ready=[],plots=potatoPlots(s,p)
 for(const r of recipes){
  if(paused(s,p,a,r,ongoing(p,r,plots))||!space(a,r,cap))continue
  const k=r.key
  a.waiting[k]=Math.min(86400,(a.waiting[k]||0)+dt)
  ready.push(r)
 }
 ready.sort((r,t)=>a.waiting[t.key]-a.waiting[r.key])
 // Snapshot once. New lots must wait until the following tick before
 // entering the next stage, even when both workshops are idle.
 const available={...a.stock}
 for(const r of ready){
  if(!space(a,r,cap)||r.needs.some(k=>!available[k]))continue
  let enough=true
  for(const k of r.needs){
   if(available[k]<r.cost[k])enough=false
   available[k]=Math.max(0,available[k]-r.cost[k])
  }
  if(!enough)continue
  a.work[r.key]=(a.work[r.key]||0)+dt*speed(s,p,r,ongoing(p,r,plots))
  // A 24-second batch at 1.2 work/s finishes on tick 20 despite rounding.
  if(a.work[r.key]+1e-8<r.seconds)continue
  for(const k of r.needs)a.stock[k]-=r.cost[k]
  // Discard surplus secondary byproducts when their separate bins are full.
  for(const k of r.goods)if(qty(a,k)<cap)a.stock[k]=Math.min(cap,qty(a,k)+r.yield[k])
  a.waiting[r.key]=0
  a.work[r.key]=0
 }
 consume(s,p,a,dt)
 // Net flow includes distribution, trade, equipment and construction. Smooth
 // over 15 seconds to prevent isolated batches from flickering on the ledger.
 const w=1-Math.exp(-dt/15)
 for(const k of keys){
  const n=qty(a,k),old=a.last[k]||0
  if(!n&&!old&&!a.rate[k])continue
  const v=(a.rate[k]||0)*(1-w)+w*(n-old)/dt
  a.rate[k]=Math.abs(v)<.0001?0:v
  a.last[k]=n
 }
}

export function supplyEquip(s,p,u){
 const i=items[u?.def]
 if(!p||p.id<0||p.dead||u?.team!==p.id||u.hp<=0||!i||i.ship||i.siege||i.civ||u.hero||u.royal||
  u.kind!=='u'||!(u.atk>0)||u.supplyKit)return
 const a=supply(p)
 if(!enabled(a,'equipment'))return
 const ranged=/archer|ranged/.test(i.role)||u.range>4
 const kit=u.supplyKit=[]
 const weapon=take(a,ranged?['crossbows','warbows']:i.role==='spear'?['polearms','spears','sidearms']:['sidearms','spears','polearms'])
 if(weapon){u.atk*=1.1;kit.push(names[weapon])}
 const armour=take(a,['plate','mail','gambesons'])
 if(armour){
  const hp=Math.max(1,Math.round(u.max*({plate:.15,mail:.1,gambesons:.05})[armour]))
  u.hp+=hp;u.max+=hp
  kit.push(names[armour])
 }
 if(!ranged){
  const shield=take(a,['largeShields','smallShields'])
  if(shield){u.armor+=shield==='largeShields'?2:1;kit.push(names[shield])}
 }
 if(take(a,['helmets'])){u.armor++;kit.push(names.helmets)}
 if(kit.length)a.equipped++
}

const materials=['tiles','mortar','dressedStone','woodenParts','tools','planks']
export function supplyBuild(s,p,b){
 if(!p||p.id<0||p.dead||b?.team!==p.id||b.kind!=='b')return 1
 if(b.supplyRate)return b.supplyRate
 const a=supply(p)
 const k=enabled(a,'construction')&&take(a,materials)
 if(k){b.supplyMaterial=names[k];a.sites++}
 return b.supplyRate=k?1.2:1
}

export function supplyOrder(s,p,key){
 if(!p||p.dead||p.id<0)return 'Settlement unavailable'
 if(!controls.has(key))return 'Unknown workshop order'
 const a=supply(p)
 if(a.off[key])delete a.off[key]
 else a.off[key]=true
}
const descriptions={
 field:'Grows in the warmer months. Rain improves yield and drought slows it.',
 fish:'The fishing fleet rests in winter.',
 oven:'The manor oven runs when the corresponding bakery line is unavailable or paused.'
}
const tips={}
for(const k of keys){
 const sources=[...new Set(recipes.filter(r=>r.goods.includes(k)).flatMap(r=>r.sources))]
 const uses=[...new Set(recipes.filter(r=>r.needs.includes(k)).flatMap(r=>r.goods.map(x=>names[x])))]
 if(foods.includes(k))uses.push('Meals')
 if(military.includes(k))uses.push('Military training')
 if(materials.includes(k))uses.push('Construction')
 if(k in bins.Fuel)uses.push('Home heating')
 if(k in bins.Commodities)uses.push('Households')
 tips[k]='From '+sources.join(' / ')+' · '+uses.join(', ')
}
export function supplyPanel(s,p){
 const a=supply(p),cap=limit(p),plots=potatoPlots(s,p)
 const groups=Object.entries(bins).map(([name,map])=>({name,items:Object.entries(map).map(([key,title])=>({
  key,name:title,stock:qty(a,key),rate:a.rate[key]||0,capacity:cap,tip:tips[key]
 }))}))
 const rows=recipes.map(r=>{
  const k=r.key
  const progress=(a.work[k]||0)/r.seconds
  const sites=ongoing(p,r,plots),lock=paused(s,p,a,r,sites),rate=speed(s,p,r,sites)
  const seconds=rate?r.seconds/rate:r.seconds
  const missing=r.needs.filter(k=>qty(a,k)<r.cost[k])
  const status=lock||(!space(a,r,cap)?'Storage full':missing.length?'Needs '+missing.map(k=>names[k]).join(' + '):
    progress===1?'Ready':Math.ceil((1-progress)*seconds-1e-8)+'s')
  const tip=(descriptions[r.condition]||'')+' '+Math.round(seconds*10)/10+' s per batch.'
  return {key:k,name:r.name,at:r.at,inputs:r.inputs,outputs:r.outputs,cost:r.cost,yield:r.yield,
   buildingIds:r.buildingIds,group:r.group,seconds,progress,tip:tip.trim(),status,enabled:enabled(a,k),active:!lock}
 })
 const used=keys.reduce((n,k)=>n+qty(a,k),0)
 return {capacity:cap*keys.length,used,groups,recipes:rows,options:options.map(x=>({...x,tip:typeof x.tip==='function'?x.tip(p):x.tip,enabled:enabled(a,x.key)})),
  fuelStock:qty(a,'firewood')+qty(a,'charcoal'),fuelDemand:fuelNeed(p)/(s.w?.winter?12:24),warm:a.warm,
  foodStock:foods.reduce((n,k)=>n+qty(a,k),0),foodDemand:enabled(a,'meals')?1/6:0,
  summary:a.served+' meals · '+a.equipped+' equipped · '+a.sites+' sites supplied · '+a.sold+' exports'}
}

export {recipes as supplyRecipes}
