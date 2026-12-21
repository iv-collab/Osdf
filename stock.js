// Merchandise is separate from the quartermaster's travelling stock.
// Prices are in treasury gold, and include the displayed grade and affixes.
const item=(name,slot,price,level,quality,stats,info,trait,element='',conversion=0)=>({name,slot,price,level,quality,stats,info,trait,element,conversion})
export const catalogue={
 gladius:item('Gladius','weapon',78,1,1,{attack:.115},'A short, double-edged blade for fighting in close ranks.','crit'),
 pilum:item('Pilum','weapon',56,1,0,{attack:.07,pierce:.1},'A narrow iron point that punches through armour.','pierce'),
 pugio:item('Pugio','weapon',42,1,0,{attack:.04,crit:.12},'A straight dagger with a chance to land a critical strike.','crit'),
 hasta:item('Hasta','weapon',86,1,1,{attack:.09,guard:.025},'A leaf-shaped spear for holding the front line.','attack'),
 falx:item('Sickle dagger','weapon',92,1,1,{attack:.045,haste:.09},'The curved edge favours quick follow-up attacks.','speed'),
 stiletto:item('Assassin’s thorn','weapon',134,2,2,{attack:.065,pierce:.25},'A slender stiletto that finds the gaps in a cuirass.','crit'),
 mace:item('Flanged mace','weapon',96,1,1,{attack:.12,pierce:.08},'Steel flanges concentrate the force of each blow.','attack'),
 greataxe:item('Labrys','weapon',164,2,2,{attack:.18},'A double-headed great axe with a sweeping edge.','crit'),
 greatmaul:item('Siegebreaker','weapon',189,3,2,{attack:.16,pierce:.18},'A heavy two-handed maul with a reinforced haft.','attack'),
 staff:item('Serpent staff','weapon',114,1,1,{attack:.08,haste:.055},'Twinned bronze serpents coil around the grip.','haste'),
 warbow:item('Yew warbow','weapon',110,1,1,{attack:.12,crit:.06},'A horn-tipped bow bound with dyed leather.','haste'),
 dawn:item('Dawnshard','weapon',360,4,3,{attack:.205,crit:.08},'A lightning blade forged from a fallen star.','pierce','storm',.5),
 thorn:item('Winterthorn','weapon',385,4,3,{attack:.19,haste:.065},'A crystal staff that slows its target on impact.','attack','frost',.5),
 scutum:item('Scutum','offhand',72,1,1,{armor:2,guard:.035},'A curved shield with a raised bronze boss.','guard'),
 galea:item('Galea','head',58,1,1,{armor:2},'Hinged cheek plates and a dyed horsehair crest.','guard'),
 manica:item('Manica','hands',52,1,0,{armor:1,haste:.035},'Articulated plates protect the weapon arm.','haste'),
 hamata:item('Lorica hamata','chest',148,2,2,{armor:4,guard:.035},'Overlapping rings of riveted iron turn aside blades.','guard'),
 aegis:item('Sunward aegis','offhand',285,3,3,{armor:3,guard:.075},'A gilded ceremonial shield, tempered for battle.','guard'),
 ballista:item('Ballista','siege',245,1,0,{},'Deploy a bolt thrower beside this shop. Uses 2 population.'),
 catapult:item('Catapult','siege',310,1,0,{},'Deploy a stone thrower beside this shop. Uses 3 population.')
}
export const materials={dust:'Crude fragments',shard:'Mystic shards',energy:'Amplified energy',flame:'Vital Flame',essence:'Bound essence',spark:'Golden spark'}
export function salvageMats(t){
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
 if(slot==='siege')return []
 const k=d?.trait||(['mail','helm','shield','boots','cloak','pendant','gloves','frost'].includes(t.key)?'guard':t.key==='tools'?'gather':'attack')
 const [a,b]=rollRange(k,t)
 return [{key:k,value:Math.floor((a+b)/2)}]
}
export function sample(key){
 const {level,quality,element,conversion}=catalogue[key]
 return {key,level,quality,element,conversion,plus:0}
}
