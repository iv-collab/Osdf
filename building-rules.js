// Construction needs are checked when the site is founded. A burned supplier
// may stop a workshop recipe but never invalidates a building already paid for.
import {B,all,dist,items} from './world.js'
import {norseBuildings} from './vikingMuster.js'
import {supplyRecipes} from './supply.js'

const graph=new Map()
function register(key,needs,boosts,effect,inputs=[]){
 const i=typeof key==='number'?B[key]:key
 const entries=list=>list.map(n=>B[n])
 graph.set(i,{needs:entries(needs),inputs:entries(inputs),outputs:[],boosts:entries(boosts),effect})
}
register(0,[],[1,2,3,4],'Recruits workers, receives deliveries and adds 10 population or 20 in a citadel. The communal oven can bake flour.')
register(1,[],[0,4,35,70],'Adds 5 population, 4 beds and 0.03 honour/s. Each modernization adds 2 spaces and 1 bed. A court extension adds 3 of each.',[12,20,22])
register(2,[],[10,13,14],'Receives wood, stone, iron and gold. Each storehouse raises the stock limit for every workshop good by 6, up to 64 per good.')
register(3,[],[7,9,16,17],'Receives food, keeps turnips and potatoes through winter and raises the goods limit by 4. Farms yield 8% more, rising to 12% in Era II.')
register(4,[],[1,5,25],'Earns 0.85 gold/s and gives 5 loyalty. Butchers livestock and sells surplus goods when exports are on.')
register(5,[4],[2,40],'Earns 1.7 gold/s, imports livestock and sells surplus workshop goods.')
register(6,[],[7,18],'Raises all farm yields by 8%. Goat and pig pens supply meat, milk and hides.')
register(7,[],[3,6,8,9],'Grows grain, apples, potatoes or turnips. Select a farm to plant potatoes for 15 wood. Base yield is 2.1 food/s, with 10% more per level up to V. Near water, yields rise by 25% or 50% in Egypt.')
register(8,[7],[9],'Receives food, mills grain into flour and boosts farms within 10 m by 30%. Multiple mills never stack on one farm.')
register(9,[8],[7,3,18],'Raises crop yield by 24%. Bakes bread, opens court banquets and runs the dairy with a sheep farm.')
register(10,[],[2,12],'Receives timber deliveries. Produces 0.4 wood/s and supplies timber for planks.')
register(11,[10],[29,43],'Produces 0.3 wood/s. Saws timber into planks for buildings, parts, weapons and shields.')
register(12,[],[1,15,58],'Produces 0.3 wood/s. Supplies firewood and charcoal for household heating.')
register(13,[],[2,44,47],'Receives stone and adds 0.4 stone/s. Supplies rubble, mortar, dressed stone and clay tiles.')
register(14,[],[2,13],'Receives iron and gold and adds 0.4 iron/s. Extracts iron ore, clay and salt.')
register(15,[14],[12,58],'Adds 0.3 iron/s. Smelts ore into slabs for smiths and fires clay into tiles.')
register(16,[],[3,9],'Receives venison, adds 1.1 food and 0.05 honour/s. Foragers supply game, pelts, herbs, berries and mushrooms.')
register(17,[],[3,30],'Receives fish and adds 1.45 food/s. Fishers supply carp and eel outside winter.')
register(18,[],[3,9],'Adds 1 food/s, supports the court dairy and supplies sheep, wool and livestock products.')
register(19,[],[18],'Earns 0.7 gold/s. Spins wool into yarn and weaves flax into linen.')
register(20,[19],[1,32],'Earns 0.7 gold/s. Makes garments from yarn or linen and padded armour from two linen lots.')
register(21,[],[16],'Earns 0.7 gold/s. Converts hides from butchering or goat pens into leather.')
register(22,[21],[1],'Earns 0.7 gold/s and makes leather shoes for household comfort or sale.')
register(23,[7],[24],'Earns 0.7 gold/s. Malts barley for the brewery.')
register(24,[23],[25],'Earns 0.7 gold/s. Brews two lots of ale from each lot of malt.')
register(25,[4],[1,40],'Earns 0.7 gold/s and raises loyalty by 5. Doubles the comfort bonus when households consume ale.',[24])
register(26,[],[31,32,34,65],'Trains infantry and national units. Recruits can draw weapons, armour and shields from workshop stores.',[11,20,31,32])
register(27,[26],[46,51],'Trains ranged troops. Shapes warbows from planks and crossbows from planks and iron parts.')
register(28,[26],[54,69],'Trains cavalry and national units. A horse pasture within 14 m or a national Stud Farm speeds mounted training by 20%.',[31,32])
register(29,[26],[31,48],'Trains siege crews and machines. Unlocks mounted weapons and round bastions in Ramparts.')
register(30,[],[17,55],'Builds fishing, trading and war vessels on the shore. A lighthouse within 18 m speeds shipbuilding by 10%.')
register(31,[],[26,29,32],'Tempers weapons. Forges tools, iron parts, sidearms and polearms from slabs and planks.')
register(32,[31],[26,28],'Supports armour upgrades. Turns iron slabs into helmets, mail and plate.')
register(33,[31],[32],'Supports gem work on military equipment.')
register(34,[],[26,35],'Cures sickness and restores 5 HP/s to friendly units within 10 m.')
register(35,[],[1,34,36],'Adds 1 faith/s and 6 loyalty. Blesses friendly units within 10 m and trains religious units.')
register(36,[],[35,34],'Clears infectious remains within 11 m to prevent disease spreading to nearby troops.')
register(37,[36],[34],'Burns infectious remains within 11 m to protect busy districts.')
register(38,[34],[16],'Cures sickness and restores 5 HP/s to friendly units within 10 m.')
register(39,[],[31,53],'Researches national technologies and specialist upgrades.')
register(40,[5],[25,26],'Recruits mercenaries. Maintain trade income to pay their fees.')
register(41,[],[35,64],'Adds 0.5 influence/s. Norse Völur can establish a Sacred Grove here.')
register(42,[],[43,49],'Defends the perimeter with automatic ranged attacks.')
register(43,[],[49,56],'Forms a wooden barrier against enemy advances. Leave a gate for friendly columns.')
register(44,[],[45,51],'Build a 2.4 m wide wall. A completed section stops ordinary arrows and fire. Post up to three soldiers for cover.')
register(45,[],[44,46],'Fit a finished wall for 50 stone. Open automatically, hold open for your troops or lock an empty passage.')
register(46,[],[44,45],'Fires on nearby hostiles and shelters defenders from bad weather.')
register(47,[26],[44,46],'Defends a district with ranged fire and recruits military units.')
register(48,[31],[44,51],'Guards approaches with automatic ranged attacks.')
register(49,[],[43,56],'Fires on approaching enemies. Pair with a palisade gate to cover the entrance.')
register(50,[],[49,56],'A reinforced wooden barrier. Use palisade gates to keep friendly routes open.')
register(51,[],[44,45],'Fit a stone wall for 250 stone. The rooftop springald fires every 3.9 s at targets within 16 m. A workshop engine replaces it.')
register(52,[4],[1,2,3],'Adds 8 population and 0.7 gold/s. Trains workers and receives deliveries in outlying districts.')
register(53,[26,27],[28,32],'Trains infantry, archers and cavalry together. Standard troop training takes 15% less time.',[31,32])
register(54,[7],[28],'Adds 0.7 food/s. Speeds mounted training at stables within 14 m by 20%.')
register(55,[30],[17],'Speeds shipbuilding at docks within 18 m by 10% and repairs allied ships in range by 1 HP/s.')
register(56,[],[43,50],'Provides a controlled crossing through a palisade for friendly units.')
register(57,[4],[1,52],'Adds 0.7 gold and 0.25 influence/s. Raises per-resident tax collections by 10% once per realm.')
register(58,[],[14,15,59],'Increases passive iron production by 25% within the 0.5/s source limit. Supplies fuel for steam power.')
register(59,[58],[26,28,30],'With a coal yard, standard troop training takes 15% less time and rail depots earn freight revenue.')
register(60,[59],[58],'Adds 5 population. A working steam network earns 2 gold/s per depot.')
register(61,[],[62,63],'Powers the entire realm, doubling telegraph influence and field hospital healing.')
register(62,[],[61],'Generates 0.3 influence/s, rising to 0.6 with power.')
register(63,[34],[61],'Cures sickness and restores 4 HP/s within 14 m, rising to 8 with power.')
register(64,[35],[41],'Produces 2 faith and 0.3 influence/s.')
register(65,[26],[32],'Trains elite forces, recalls fallen heroes for 180 gold and yields 0.5 influence/s.')
register(66,[4],[26,5],'Earns 0.3 gold/s and trains Watch Halberdiers.')
register(67,[4],[27,31],'Produces 0.2 iron/s and trains Guild Arbalists. Shapes tools, wooden parts, shields and dressed stone.')
register(68,[7],[3,25],'Adds 0.3 food/s. Gathers apples, quinces and pears in the growing season.')
register(69,[26],[28,54],'Trains Tourney Lancers and Banner Knights. A Banner Knight inspires nearby troops within 8 m.',[31,32])
register(70,[1],[34,1],'Raises loyalty by 5 once per realm. Resting infantry and civilians regain 1 HP/s within 12 m.')
register(71,[],[4,31,32],B[71].t+' Compare prices at the counter. The forge can sharpen a weapon or change its damage type.')
register(72,[],[44,45,46],B[72].t)

// National variants share a function even when their architecture differs.
for(const i of all('castles'))register(i,[26],[44,45,46],'Adds 6 population. Fires on approaching enemies and trains military units.')
const unique={
 Cathedral:[35,'Adds 1 faith/s and blesses units within 10 m.'],
 'Imperial Forge':[31,'Allows troops to temper weapons.'],
 'Stud Farm':[28,'Speeds mounted training at every stable by 20%. Does not stack with horse pastures.'],
 'Great Temple':[35,'Adds 1 faith/s.'],
 'Royal Road station':[4,'Raises travel speed by 12% across the realm.'],
 'House of Wisdom':[39,'Cuts research fees by 10%.'],
 Stepwell:[34,'Cures sickness and heals friendly units within 10 m by 5 HP/s.'],
 'Thing assembly hall':[4,'Raises base civic influence by 10%.']
}
for(const i of all('ubuild')){
 if(i.ukraineKey){
  const needs={council:[4],arsenal:[31,29],cathedral:[35]}
  register(i,needs[i.ukraineKey],[],i.t)
  continue
 }
 const [base,text]=unique[i.title]||[26,'Guards the district with ranged fire.']
 register(i,[base],[39],text+' Offers national research and recruitment.')
}
const advances=['Gold income +10%.','Food income +15% and +1 population per house.','Faith income +20%.','Training time −20%.','Building health +15%.','Healing +30% and slower onset of disease.','Research costs and duration −20%.','Attack +14%.','Siege costs −20%.','Ship health +20%.','Gold income +20%.','Attack +30%.','Gold income +20%.','Siege damage +20%.','Building health +30%.','Troop health +25%.']
const partners=[[4,5],[1,7],[35],[26],[44],[34],[39],[31],[29],[30],[4,5],[26,65],[4,5],[29],[44,47],[26,28]]
all('monuments').forEach((i,n)=>register(i,[],partners[n],(n>=14?'Wins the Era race. In other modes, ':'Advances the realm to the next era. ')+advances[n]))

// Derive edges from the same recipes the workshops execute. Multiple eligible
// suppliers (flax or wool, for example) are optional, not cumulative gates.
const suppliers=new Map()
for(const r of supplyRecipes)for(const good of r.goods){
 if(!suppliers.has(good))suppliers.set(good,new Set())
 for(const n of r.buildingIds)suppliers.get(good).add(B[n])
}
for(const r of supplyRecipes)for(const n of r.buildingIds){
 const entry=graph.get(B[n])
 for(const good of r.needs)for(const item of suppliers.get(good)||[]){
  if(item!==B[n]&&!entry.needs.includes(item)&&!entry.inputs.includes(item))entry.inputs.push(item)
 }
}
for(const [i,row] of graph)for(const supplier of [...row.needs,...row.inputs])graph.get(supplier).outputs.push(i)

const complete=(s,p,i)=>s.things.some(v=>v.team===p.id&&v.def===i.id&&v.hp>0&&v.kind==='b'&&!v.site)
const requirements=(s,p,i)=>s.cfg?.buildingRules!==1||p.id<0||i===B[52]&&p.norse&&p.nation==='Vikings'?[]:graph.get(i)?.needs||[]
export function missingBuilding(s,p,i){
 return requirements(s,p,i).find(j=>!complete(s,p,j))
}
export function rule(s,p,i){
 const missing=missingBuilding(s,p,i)
 return missing?'Complete '+missing.title+' first':''
}
const active=(s,p,i)=>s.things.filter(b=>b.def===i.id&&b.team===p.id&&b.hp>0&&b.kind==='b'&&!b.site)
export function trainingRate(s,p,b){
 if(['council','arsenal'].includes(items[b.def]?.ukraineKey))return 1.25
 if(b.def===B[53].id)return 1/.85
 if(b.def===B[28].id)return (p.counts?.['Stud Farm']||s.things.some(v=>v.team===p.id&&v.hp>0&&!v.site&&v.def===B[54].id&&dist(v,b)<=14))?1.2:1
 if(b.def===B[30].id)return s.things.some(v=>v.team===p.id&&v.hp>0&&!v.site&&v.def===B[55].id&&dist(v,b)<=18)?1.1:1
 return 1
}
function status(s,p,i){
 const c=p.counts||{}
 if(i===B[7])return s.w.winter?'Winter · Fields are fallow':s.w.rain?'Rain · +25% harvest':s.w.kind==='Drought'?'Drought · −30% harvest':s.w.kind==='Sun'?'Sun · +10% harvest':'Growing season'
 if(i===B[28]||i===B[30]){
  const list=active(s,p,i)
  if(list.length)return list.filter(b=>trainingRate(s,p,b)>1).length+' of '+list.length+' sites receiving a speed bonus'
 }
 if(i===B[59]||i===B[60])return c['Coal yard']&&c.Steamworks?'Steam network active':'Steam network offline'
 if(i===B[62]||i===B[63])return c['Power station']?'Powered':'Operating without electricity'
 if(i===B[35]||i===B[4]||i===B[25]||i===B[70]||i===B[57])return c[i.title]?'Realm bonus active':''
 return ''
}
export function links(s,p,i){
 const row=graph.get(i)
 if(!row)return {needs:[],inputs:[],outputs:[],boosts:[],effect:i?.t||'',status:''}
 const variant=norseBuildings(p).find(a=>a.item===i)
 const needs=requirements(s,p,i)
 const inputs=needs===row.needs?row.inputs:[...row.inputs,...row.needs]
 const boosts=row.boosts.filter(b=>!inputs.includes(b))
 return {needs,inputs,outputs:row.outputs,boosts,effect:variant?.description||row.effect,status:status(s,p,i)}
}
