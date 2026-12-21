import {stones} from './stones.js'
// Arms Exchange prices include the displayed grade and affixes.
// Mass is in kilograms. It belongs to the design, independent of upgrades.
const item=(name,slot,kg,price,level,quality,stats,info,trait,element='',conversion=0)=>({name,slot,kg,price,level,quality,stats,info,trait,element,conversion})
const legend=(name,kg,price,level,stats,info,trait,element)=>({
 ...item(name,'weapon',kg,price,level,3,stats,info,trait,element,.75),legendary:true
})
const draught=(name,price,level,quality,potion,info)=>({
 ...item(name,null,.3,price,level,quality,{},info),potion
})
export const catalogue={
 gladius:item('Gladius','weapon',1.1,78,1,1,{attack:.115},'A short, double-edged blade for fighting in close ranks.','crit'),
 pilum:item('Pilum','weapon',2.2,56,1,0,{attack:.07,pierce:.1},'A narrow iron point that punches through armour.','pierce'),
 pugio:item('Pugio','weapon',0.6,42,1,0,{attack:.04,crit:.12},'A straight dagger with a chance to land a critical strike.','crit'),
 hasta:item('Hasta','weapon',2.7,86,1,1,{attack:.09,guard:.025},'A leaf-shaped spear for holding the front line.','attack'),
 falx:item('Sickle dagger','weapon',0.8,92,1,1,{attack:.045,haste:.09},'The curved edge favours quick follow-up attacks.','speed'),
 stiletto:item('Assassin’s thorn','weapon',0.5,134,2,2,{attack:.065,pierce:.25},'A slender stiletto that finds the gaps in a cuirass.','crit'),
 mace:item('Flanged mace','weapon',2.5,96,1,1,{attack:.12,pierce:.08},'Steel flanges concentrate the force of each blow.','attack'),
 greataxe:item('Labrys','weapon',3.8,164,2,2,{attack:.18},'A double-headed great axe with a sweeping edge.','crit'),
 greatmaul:item('Siegebreaker','weapon',6.2,189,3,2,{attack:.16,pierce:.18},'A heavy two-handed maul with a reinforced haft.','attack'),
 staff:item('Serpent staff','weapon',2.1,114,1,1,{attack:.08,haste:.055},'Twinned bronze serpents coil around the grip.','haste'),
 warbow:item('Yew warbow','weapon',1.5,110,1,1,{attack:.12,crit:.06},'A horn-tipped bow bound with dyed leather.','haste'),
 dawn:item('Dawnshard','weapon',1.8,360,4,3,{attack:.205,crit:.08},'A lightning blade forged from a fallen star.','pierce','storm',.5),
 thorn:item('Winterthorn','weapon',2.4,385,4,3,{attack:.19,haste:.065},'A crystal staff that slows its target on impact.','attack','frost',.5),
 hatchet:item('Wood axe','weapon',1.3,58,1,0,{attack:.06,gather:.14},'A short ash handle lets a woodcutter swing in tight quarters.','gather'),
 sabre:item('Coast sabre','weapon',1.2,155,2,2,{attack:.10,haste:.055},'A curved sea-steel blade for fast cuts on the move.','speed'),
 flail:item('Chain flail','weapon',3.2,185,3,2,{attack:.13,crit:.09},'An iron ball swings over shield rims to strike the line behind.','pierce'),
 warpick:item('Armour pick','weapon',2.4,235,4,2,{attack:.105,pierce:.25},'A hardened beak for opening seams in plate.','haste'),
 halberd:item('Gate halberd','weapon',4.6,340,5,2,{attack:.17,armor:2},'A long axe with a hook and spike, favoured by the city watch.','guard'),
 arbalest:item('Arbalest','weapon',5.7,480,6,3,{attack:.195,pierce:.16},'A steel bow drawn by a windlass drives thick bolts through armour.','crit'),

 starfang:legend('Starfang',2.3,1650,4,{attack:.205,haste:.04},'When the north tower fell, lightning melted its silver bell into this blade.','crit','storm'),
 frostspine:legend('Frostspine',3.8,2050,5,{attack:.18,guard:.045},'The last sentry of the glacier pass left this spear planted in the ice.','pierce','frost'),
 wildfire:legend('Wildfire',4.9,2480,6,{attack:.22,crit:.085},'An ember from the first forest fire still glows in the axe head.','attack','fire'),
 nightbloom:legend('Nightbloom',1.9,2960,8,{attack:.18,crit:.1},'A hunter strung this bow with the roots of a flower that opens only in darkness.','haste','poison'),
 bellhammer:legend('Last Bell',7.4,3600,10,{attack:.24,armor:2},'Cast from the bells of a drowned citadel. Each blow sounds a distant toll.','attack','spirit'),

 scutum:item('Scutum','offhand',6.5,72,1,1,{armor:2,guard:.035},'A curved shield with a raised bronze boss.','guard'),
 galea:item('Galea','head',2,58,1,1,{armor:2},'Hinged cheek plates and a dyed horsehair crest.','guard'),
 manica:item('Manica','hands',1.6,52,1,0,{armor:1,haste:.035},'Articulated plates protect the weapon arm.','haste'),
 hamata:item('Lorica hamata','chest',10.4,148,2,2,{armor:4,guard:.035},'Overlapping rings of riveted iron turn aside blades.','guard'),
 aegis:item('Sunward aegis','offhand',5.1,285,3,3,{armor:3,guard:.075},'A gilded ceremonial shield, tempered for battle.','guard'),
 buckler:item('Ash buckler','offhand',1.1,35,1,0,{armor:1},'A hand-sized wooden disc with a hammered iron boss.','haste'),
 sunwheel:item('Sunwheel','offhand',3.3,64,1,1,{armor:1,attack:.035},'Red rays mark the shield of a raider who leads the charge.','crit'),
 ravenwall:item('Raven round','offhand',3.9,95,2,1,{armor:2,guard:.02},'A dark raven on white linden, carried by scouts on the northern roads.','speed'),
 tideboard:item('Tide shield','offhand',4.8,125,2,1,{armor:3,guard:.03},'Blue lacquer seals the boards against salt spray.','guard'),
 thornkite:item('Briar kite','offhand',5.4,180,3,2,{armor:2,guard:.04},'Green vines trace the pointed rim of this long cavalry shield.','attack'),
 wardcross:item('Cross guard','offhand',6.2,225,4,2,{armor:3,guard:.045},'Crossed iron bands hold the face together under repeated blows.','guard'),
 pavise:item('Oak pavise','offhand',8.4,245,4,2,{armor:4,guard:.025},'A wall of oak planks with a brass boss, carried into sieges.','guard'),
 owlshield:item('Owl aspis','offhand',4.5,425,5,3,{armor:2,crit:.05},'A bronze owl watches over two notches cut for a spear shaft.','haste'),
 bastion:item('Iron bastion','offhand',10.8,580,7,3,{armor:4,guard:.065},'Black diamonds of folded steel cover this massive tower shield.','guard'),

 feltcap:item('Felt cap','head',.4,30,1,0,{armor:1},'A lined wool cap for long days in the fields.','gather'),
 nasalhelm:item('Fjord helm','head',1.7,110,2,1,{armor:2,crit:.025},'A narrow nose guard leaves the eyes clear to follow a moving target.','haste'),
 greathelm:item('Citadel helm','head',3.8,218,3,2,{armor:3,guard:.02},'A closed steel helm pierced by a thin sight slit.','guard'),
 goldhelm:item('Griffin helm','head',2.7,460,6,3,{armor:2,attack:.035},'Gold wings flank the brow of this royal helm.','crit'),
 quilt:item('Gambeson','chest',3.4,62,1,0,{armor:2},'Layers of quilted linen soften the impact of a blow.','gather'),
 scalecoat:item('Scale coat','chest',8.5,135,2,1,{armor:4,guard:.025},'Small scales sewn to hide slide over one another as the wearer moves.','haste'),
 surcoat:item('Azure surcoat','chest',6.4,315,4,2,{armor:3,speed:.025},'A blue mantle hides a light vest of steel rings.','attack'),
 plate:item('Gate plate','chest',15.8,620,7,3,{armor:5,guard:.045},'A covered breastplate with flared shoulder guards for holding a breach.','guard'),
 wraps:item('Linen wraps','hands',.2,32,1,0,{gather:.08},'Soft strips keep a tool from slipping in the rain.','haste'),
 bracers:item('Hunter’s bracers','hands',.7,115,2,1,{armor:1,crit:.04},'Waxed leather guards the forearms while leaving the fingers free.','gather'),
 gauntlets:item('Iron gauntlets','hands',2.2,280,4,2,{armor:2,attack:.03},'Small plates overlap at the knuckles for a secure grip.','guard'),
 sandals:item('Road sandals','feet',.5,28,1,0,{speed:.035},'Leather soles and narrow straps keep the feet light.','gather'),
 hideboots:item('Staghide boots','feet',1.2,145,2,1,{armor:1,speed:.06},'Supple hide and a close lacing suit a woodland scout.','speed'),
 greaves:item('Steel greaves','feet',3.8,298,4,2,{armor:2,guard:.035},'Shaped steel protects the shins from low sweeping cuts.','guard'),

 leafband:item('Leaf band','ring',.1,95,1,1,{gather:.095},'A green stone set in a twist of silver leaves.','speed'),
 emberband:item('Ember ring','ring',.1,170,2,2,{attack:.045},'A red gem holds the glow of the forge.','crit'),
 moonband:item('Moon ring','ring',.1,260,3,2,{guard:.04},'A blue sapphire catches even the faintest moonlight.','haste'),
 kingsband:item('King’s seal','ring',.1,530,7,3,{guard:.03,attack:.04},'An amethyst engraved with the crest of the old dynasty.','gather'),

 ...Object.fromEntries(Object.entries(stones).map(([key,v])=>[key,{
  ...item(v.name+' · Immortal Stone','relic',.3,1000,1,3,{},'Carry in your bag to survive era changes. '+v.effect+' Shared 60 s cooldown.'),
  food:1000,permanent:true
 }])),
 lifevial:draught('Heartwine',62,1,1,'heal','Restores 70% of maximum life and cures sickness. Drink from the bag.'),
 windvial:draught('Wind cordial',80,1,1,'speed','Move 25% faster for 90 seconds. Replaces any active potion bonus.'),
 wardvial:draught('Stone tonic',105,2,2,'guard','Take 20% less damage for 90 seconds. Replaces any active potion bonus.'),
 ragevial:draught('Lion’s brew',135,3,2,'attack','Deal 25% more damage for 90 seconds. Replaces any active potion bonus.'),

 ballista:item('Ballista','siege',240,245,1,0,{},'Deploy a bolt thrower beside this shop. Uses 2 population.'),
 catapult:item('Catapult','siege',540,310,1,0,{},'Deploy a stone thrower beside this shop. Uses 3 population.')
}
// The older items found in bags and battlefield loot predate the Exchange.
const fieldMass={
 blade:1.6,axe:3,bow:1.4,pike:3.7,hammer:4.2,tools:1.8,
 helm:2.4,mail:9.2,shield:4.5,gloves:.6,boots:1.1,ring:.1,
 pendant:.2,cloak:.9,crystal:.3,ruby:.3,frost:.3,tonic:.3,relic:1
}
export function gearWeight(t){
 return catalogue[t?.key]?.kg??fieldMass[t?.key]??0
}

// Derive each aura from the map seed and item key. The preview, purchase
// and rediscovered weapon agree without advancing the simulation RNG.
export function rollLegend(s,t){
 if(!catalogue[t.key]?.legendary||t.aura)return t
 let h=(s?.cfg?.seed??17)>>>0
 for(const c of t.key)h=Math.imul(h^c.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 h=(h^(h>>>16))>>>0
 t.aura={kind:h>>>31?'guard':'attack',power:10+h%36}
 return t
}
export const materials={dust:'Crude fragments',shard:'Mystic shards',energy:'Amplified energy',flame:'Vital Flame',essence:'Bound essence',spark:'Golden spark'}
export function salvageMats(t){
 if(catalogue[t.key]?.permanent)return {}
 const g=t.quality
 return {dust:2+g,...(g>=1?{shard:1}:{}),...(g>=2?{energy:1}:{}),...(g===3?{spark:1}:{}),...(t.key==='relic'||['ruby','frost'].includes(t.key)?{essence:1}:{})}
}
export function supply(p,loot){
 const bank=p.forge??={}
 for(const [k,n] of Object.entries(loot))bank[k]=(bank[k]||0)+n
}

// A prefix improves output. A suffix improves mobility or protection.
export const pools=[['attack','crit','pierce','haste'],['speed','guard','gather']]
export function rollRange(key,t){
 const tier=Math.min(6,t.quality+Math.floor((t.level-1)/2)+(t.raised?1:0))
 const min=(key==='guard'?1:2)+tier,max=min+(key==='crit'||key==='pierce'?6:3)
 return [min,max]
}
export function traits(t){
 if(t.traits)return t.traits
 const d=catalogue[t.key],slot=d?.slot
 if(slot==='siege'||d?.potion||d?.permanent)return []
 const k=d?.trait||(['mail','helm','shield','boots','cloak','pendant','gloves','frost'].includes(t.key)?'guard':t.key==='tools'?'gather':'attack')
 const [a,b]=rollRange(k,t)
 return [{key:k,value:Math.floor((a+b)/2)}]
}
export function sample(key,s){
 const {level,quality,element,conversion}=catalogue[key]
 return rollLegend(s,{key,level,quality,element,conversion,plus:0})
}
