import {incomeFactor} from './succession.js'
import {returnGear} from './treasure.js'
import {groupFood,rations} from './food.js'
import {B,items,worker,elites,main} from './world.js'
import {YEAR,crater} from './caldera.js'

// Civilian policy runs on the one-second economy clock. All counters belong to
// the court, so a save during a migration or a batch of cheese resumes in place.
const ranks=[['Hamlet',0],['Village',18],['Town',55],['Borough',120]]
const events=[
 ['Market day',4],['Broken cart',-2],['Travelling musicians',5],['Boundary dispute',-4],
 ['Quiet streets',0],['Guild fair',3],['Missing livestock',-3],['Wedding bells',4],
 ['Leaking roofs',-3],['Successful hunt',2],['Road tolls',-2],['Village games',5]
]
const rankOf=n=>ranks.reduce((best,[,goal],i)=>n>=goal?i:best,0)
const civilian=i=>!i.ship&&(i.s==='civilians'&&i.n!=='Ox (hauler)'||i.role==='herder')
const complete=(u,p)=>u.team===p.id&&u.hp>0&&u.kind==='b'&&!u.site
function notice(s,p,msg){
 if(p.id)return
 s.logs.unshift({time:s.time,msg})
 s.logs.length=Math.min(8,s.logs.length)
}
export function settle(d){
 d.honor??=0
 d.ration??=1
 d.move??=0
 d.dairy??=false
 d.milk??=0
 d.cheeseUntil??=0
 d.fresh??={}
}
function migration(p,d,residents,beds,rankIndex,poor){
 if(p.norse&&p.nation==='Vikings')return ['Northern migration',0]
 const room=p.pop+p.queued+worker.pop<=p.cap
 if(d.approval<50)return residents>1?['Leaving town',-30]:['Last household',0]
 if(d.approval===50)return ['Loyalty at 50%',0]
 if(!p.counts.Manor)return ['Rebuild the manor',0]
 if(poor)return ['Store 60 food',0]
 if(residents>=beds)return ['More beds needed',0]
 if(!room)return ['Population full',0]
 return ['Next settler',(d.approval>=75?32:48)-(rankIndex===3?8:0)]
}
export function survey(s,p){
 const d=p.court,c=p.counts,{honor}=d,rankIndex=rankOf(honor)
 let residents=0,beds=0,expanded=0,turnips=0,potatoes=0,apples=0,grain=0,unitDemand=0
 for(const u of s.things){
  if(u.team!==p.id||u.hp<=0||u.site)continue
  if(u.kind==='u'){
   unitDemand+=groupFood(u,p)
   if(!u.royal&&civilian(items[u.def]))residents++
   // Embarking changes world position only. Keep the resident's household
   // occupied so a voyage neither frees a bed nor cancels their taxes.
   if(u.onboard)for(const v of u.cargo)if(v.team===p.id&&v.hp>0&&!v.royal&&civilian(items[v.def]))residents++
  }
  if(u.def===B[1].id){
   beds+=4+(u.era-1)+(u.extended?3:0)
   if(u.extended)expanded++
  }
  if(u.def===B[7].id){
   if(u.crop==='turnip')turnips++
   else if(u.crop==='potato')potatoes++
   else if(u.crop==='apple')apples++
   else grain++
  }
 }
 const households=c.House||0,hunting=c['Hunting camp']||0
 const honorRate=.03*(households+expanded)+.05*hunting
 const foodTypes=[],cheese=d.cheeseUntil>s.time
 const {winter,season}=s.w
 if(grain&&!winter)foodTypes.push(c.Bakery?'Bread':'Grain')
 if(turnips&&!winter||c.Granary&&d.fresh.turnip>s.time)foodTypes.push('Turnips')
 if(potatoes&&!winter||c.Granary&&d.fresh.potato>s.time)foodTypes.push('Potatoes')
 if(apples&&!winter)foodTypes.push('Apples')
 if(c['Sheep farm']||d.fresh.sheep>s.time)foodTypes.push('Mutton')
 if(hunting||d.fresh.deer>s.time)foodTypes.push('Venison')
 if(c['Fishing hut']||d.fresh.fish>s.time)foodTypes.push('Fish')
 if(cheese)foodTypes.push('Cheese')
 const [label,portion,rationMod]=rations[d.ration]
 // Open beds require a small standing reserve. Occupied beds are charged once.
 const bedDemand=Math.max(0,beds-residents)*.015*portion
 const demand=unitDemand+bedDemand
 const poor=p.stock.food<60
 const clock=s.time+Number(s.cfg.front||0),dayLength=YEAR/events.length
 const day=Math.floor(clock/dayLength),nextEventIn=Math.ceil(dayLength-clock%dayLength)
 const [event,eventMod]=events[(day+((s.cfg.seed||0)>>>0))%events.length]
 const variety=Math.min(12,Math.max(0,foodTypes.length-1)*3)+(apples&&season==='Autumn'?2:0)
 const crowding=Math.min(18,Math.max(0,residents-beds)*4)
 const fountain=c[B[70].title]?5:0
 const modifier=fountain+eventMod-crowding+(poor?-22:variety+Math.min(expanded,4))+
    (poor?Math.min(0,rationMod):rationMod)-(p.stock.food<demand?25:0)
 const [movement,period]=migration(p,d,residents,beds,rankIndex,poor)
 const progress=Math.max(0,d.move*Math.sign(period))
 return {residents,beds,fountain,honor,honorRate,rank:ranks[rankIndex][0],rankIndex,
  nextRank:ranks[rankIndex+1]?.[0]??null,nextHonor:ranks[rankIndex+1]?.[1]??null,
  rations:label,foodTypes,demand,unitDemand,bedDemand,event,eventMod,nextEventIn,grain,migration:movement,
  migrationIn:period?Math.max(1,Math.ceil(Math.abs(period)-progress)):null,
  households,expanded,turnips,potatoes,apples,cheese,poor,variety:poor?0:variety,modifier,period}
}

function earn(s,p,honor){
 const d=p.court,old=rankOf(d.honor)
 d.honor=Math.round((d.honor+honor)*100)/100
 if(old<rankOf(d.honor))notice(s,p,'Settlement promoted · '+ranks[rankOf(d.honor)][0])
}
// Find a passable point outside the front steps, accounting for an earlier
// arrival still standing there, a nearby building or an impassable river.
function arrive(s,p,spawn,i,door){
 const b=s.things.find(u=>u.def===door.id&&complete(u,p))
 if(!b)return
 for(let ring=0;ring<4;ring++)for(let j=0;j<20;j++){
  const a=(j%2?1:-1)*Math.ceil(j/2)*Math.PI/10,r=b.r+1+ring*1.25
  const x=b.x+r*Math.sin(a),z=b.z+r*Math.cos(a)
  if(x<1||z<1||x>s.map.size-1||z>s.map.size-1)continue
  if(Math.abs(x-s.map.river(z))<s.map.half(z)+.5)continue
  if(crater(s.map,x,z,1))continue
  if(s.things.some(u=>u.hp>0&&(u.x-x)**2+(u.z-z)**2<(u.r+i.radius)**2))continue
  if(s.nodes.some(u=>u.amount>0&&(u.x-x)**2+(u.z-z)**2<(u.r+i.radius)**2))continue
  const u=spawn(s,p,i,x,z)
  p.pop+=i.pop
  return u
 }
}
function migrate(s,p,period,spawn){
 const d=p.court
 if(!period||!spawn){d.move=0;return}
 const dir=Math.sign(period)
 if(Math.sign(d.move)!==dir)d.move=0
 d.move+=dir
 if(Math.abs(d.move)<Math.abs(period))return
 d.move=0
 if(dir>0){
  const u=arrive(s,p,spawn,worker,main)
  if(u){u.settler=true;notice(s,p,'A settler joined · Worker at the manor')}
 }else{
  const locals=s.things.filter(u=>u.kind==='u'&&u.hp>0&&u.team===p.id&&!u.royal&&civilian(items[u.def]))
  // Protect the last worker and let idle workers leave first. Emigration
  // creates neither combat losses nor a corpse carrying loot.
  const workers=locals.filter(u=>u.def===worker.id).length
  const choices=locals.filter(u=>!u.up&&(u.def!==worker.id||workers>1))
  const u=choices.find(u=>!u.task||u.task==='idle')||choices.at(-1)
  if(!u)return
 returnGear(p,u)
  u.hp=0;u.dead=true;u.gone=true
  s.index.delete(u.id)
  p.pop-=items[u.def].pop
  notice(s,p,'Low loyalty · A resident left the settlement')
 }
}
export function feed(s,p,inc,credit,stats,spawn){
 const d=p.court
 // Each dairy batch needs 20 seconds of milk and a working kitchen. A batch
 // feeds the settlement for 20 seconds. Never credit on a forecast or reload.
 const dairy=d.dairy&&p.counts.Bakery&&p.counts['Sheep farm']
 if(credit&&dairy){
  d.milk++
  if(d.milk>=20){d.milk=0;d.cheeseUntil=s.time+20}
 }
 const cheese=d.cheeseUntil>s.time?.25*incomeFactor(p):0
 // Keep the real net rate even at zero stock. The economy settles any
 // shortage after all production, including fixed civic output, is added.
 inc.food+=cheese-stats.demand
 if(!credit)return
 // Stored roots keep their variety bonus over one winter. The reserve
 // represents food already harvested and never adds another income stream.
 if(!p.counts.Granary||p.stock.food+inc.food<=0)d.fresh.turnip=d.fresh.potato=0
 else if(!s.w.winter){
  if(stats.turnips)d.fresh.turnip=s.time+YEAR/4+1
  if(stats.potatoes)d.fresh.potato=s.time+YEAR/4+1
 }
 earn(s,p,stats.honorRate)
 migrate(s,p,stats.period,spawn)
}

export const potatoWood=15
const crops={plantTurnip:'turnip',plantApple:'apple',plantPotato:'potato'}
function cropPlot(s,p,crop,farm){
 const available=u=>u.def===B[7].id&&complete(u,p)&&!u.up&&u.crop!==crop
 // A field command must never fall back to another plot if the player
 // lost the selected farm or it started upgrading in the meantime.
 if(farm!==undefined)return farm&&s.index.get(farm.id)===farm&&available(farm)?farm:null
 const plots=s.things.filter(available)
 return plots.find(u=>!u.crop)||plots[0]
}
const cottage=(s,p)=>s.things.find(u=>u.def===B[1].id&&complete(u,p)&&!u.up&&!u.extended)
export function offerSettlement(s,p,add,cooldown,farm){
 const d=p.court,c=p.counts,rank=rankOf(d.honor)
 rations.forEach(([name,portion,loyalty],i)=>add('ration'+i,name,'bread',Math.round(portion*100)+'% food · '+(loyalty>0?'+':'')+loyalty+' loyalty',{},'',d.ration===i))
 const field=crop=>s.w.winter?'Wait for spring':cropPlot(s,p,crop,farm)?'':farm!==undefined?'Choose an available farm':'Needs another available farm'
 add('plantPotato','Plant potatoes','potato','Grow potatoes on one farm. A granary keeps them on the menu through winter.',{wood:potatoWood},field('potato'))
 add('plantTurnip','Plant turnips','field','Sow one farm. A Granary keeps the crop on the menu through winter.',{wood:15},field('turnip'))
 add('plantApple','Plant apples','apple','Convert one farm to an orchard. Gain 2 extra loyalty in autumn.',{wood:20},field('apple'))
 add('expand','Extend a house','house','Gain 3 beds, 3 population spaces and 6 honor. The home earns double honor.',{wood:70,stone:25},cottage(s,p)?'':'Needs an unextended House')
 add('banquet','Host a banquet','mug','Use the Bakery kitchen for 12 honor and 8 loyalty.',{food:110,gold:30},!c.Bakery?'Build a Bakery':cooldown(d.feast))
 add('dairy','Make cheese','barn','Milk the flock. After 20s, the kitchen produces cheese and 0.25 food/s.',{wood:60,gold:25},rank<1?'Reach Village':!c.Bakery||!c['Sheep farm']?'Needs a Sheep farm and Bakery':'',d.dairy)
 add('veteran','Muster a veteran','shield','Crimson Guard with +20% health and one gear upgrade. Takes 2 spaces.',{food:105,iron:40,gold:70},rank<2?'Reach Town':!c.Barracks||!c.Armoury?'Needs a Barracks and Armoury':p.pop+p.queued+elites[1].pop>p.cap?'Build a house':cooldown(d.veteran))
}
export function enactSettlement(s,p,code,spawn,farm){
 const d=p.court
 if(code.startsWith('ration'))d.ration=+code.at(-1)
 if(crops[code]){
  const crop=crops[code],plot=cropPlot(s,p,crop,farm)
  if(!plot||s.w.winter)return 'Choose an available farm in the growing season'
  plot.crop=crop
  plot.plantedAt=s.time
 }
 if(code==='expand'){
  cottage(s,p).extended=true
  earn(s,p,6)
 }
 if(code==='banquet'){d.feast=s.time+60;d.approval=Math.min(100,d.approval+8);earn(s,p,12)}
 if(code==='dairy')d.dairy=true
 if(code==='veteran'){
  const v=arrive(s,p,spawn,elites[1],B[26])
  if(!v)return 'Clear space around the Barracks'
  v.gear=1;v.max=Math.ceil(v.max*1.2);v.hp=v.max;v.veteran=true
  d.veteran=s.time+35
 }
}

// Rivals pay the same costs through the ordinary decree path and preserve a
// reserve for construction, winter and their next military orders.
export function steward(s,p,issue){
 const d=p.court,c=p.counts,{food,wood,stone,gold,iron}=p.stock
 const stats=survey(s,p)
 const ration=food<90?0:food>340&&d.approval<64?2:1
 if(d.ration!==ration)issue('ration'+ration)
 if(wood>240&&!s.w.winter&&c.Farm){
  if(!stats.turnips)issue('plantTurnip')
  else if(c.Farm>1&&!stats.apples)issue('plantApple')
  else if(c.Farm>2&&!stats.potatoes)issue('plantPotato')
 }
 if(c.Bakery&&food>410&&gold>220&&stats.rankIndex<3)issue('banquet')
 if(!d.dairy&&c.Bakery&&c['Sheep farm']&&wood>260&&gold>145)issue('dairy')
 if(wood>275&&stone>155&&stats.residents+1>=stats.beds)issue('expand')
 if(stats.rankIndex>=2&&food>420&&gold>270&&iron>130&&p.cap-p.pop-p.queued>=4)issue('veteran')
}
