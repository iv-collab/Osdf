import {items,isUnit} from './world.js'
import {wares} from './treasure.js'

// Figure loadouts, independent of the renderer. The catalogue's icon can be
// misleading (Mira and the two Crimson elites all use the shield icon).
const NONE=0,SMALL=1,LARGE=2
const bespoke={
 templeKnight:[NONE,'blade'],crestedKnight:[NONE,'blade'],hoodedBrother:[NONE,'blade'],
 hero:[LARGE,'spear'],dorian:[LARGE,'spear'],spartan:[LARGE,'blade'],
 veteran:[NONE,'blade'],ranger:[NONE,'other'],guardelite:[NONE,'other'],riderelite:[NONE,'other']
}
const norse={
 shield:[LARGE,'blade'],axe:[SMALL,'blade'],berserk:[NONE,'blade'],carl:[LARGE,'blade'],
 hird:[LARGE,'blade'],bondi:[LARGE,'spear'],maiden:[LARGE,'spear'],knight:[SMALL,'spear'],
 bow:[NONE,'other'],skane:[NONE,'other']
}
const city={
 halberdier:[NONE,'spear'],arbalist:[NONE,'other'],lancer:[LARGE,'spear'],bannerKnight:[LARGE,'spear']
}

// Mirror units.js kit() once per ordinary unit definition, not per formation
// member every tick. Era, riding, worn items and supply issues remain live.
function baseKit(i){
 if(!isUnit(i)||i.ship||i.siege||i.civ||i.role==='musician'||/camel|elephant/.test(i.role)||
    ['camel','elephant','ox','wagon'].includes(i.i))return null
 if(i.artKey&&bespoke[i.artKey])return bespoke[i.artKey]
 if(i.civic)return city[i.civic]
 const {n,role,i:icon}=i
 if(n==='Sovereign'||n==='Landed lord')return [LARGE,'blade']
 if(icon==='bow'||icon==='musket'||/gunpowder/.test(role)||
    /gunner|arquebus|dragoon|line infantry|musketeer|grenadier guard/i.test(n))return [NONE,'other']
 if(role==='militia')return [NONE,'other']
 const hasShield=!/shock/.test(role)&&!/flail|berserk|halberd|axe|pikeman|bombs|duellist|elephant|caetratus|Landsknecht/i.test(n)
 const large=/heavy|hero/.test(role)||/Legionary|Comitatenses|hoplite|Druzhina|guard|knight|spearman|brigandine|Shield/.test(n)
 const spear=icon==='spear'||/lanc|hussar|hoplite|horseman|rider|knight|spear|Gendarme|Clibanarius|Cataphract|Mamluk|Velites|Equites|Immortal|pikeman|scutatus/i.test(n)
 return [!hasShield?NONE:large?LARGE:SMALL,spear?'spear':/mace|flail|bombs/i.test(n)?'other':'blade']
}
const defaults=items.map(baseKit)
const largeShields=new Set(['scutum','thornkite','wardcross','pavise','owlshield','bastion','aegis'])
const polearms=new Set(['pike','pilum','hasta','halberd','frostspine'])
const blades=new Set(['blade','axe','gladius','pugio','falx','stiletto','greataxe','dawn','hatchet','sabre','starfang','wildfire'])

// null means the unit cannot join. A shieldless fighter can support the wall
// but cannot contribute a shield. A spare item in the bag does not count.
export function shieldKit(u){
 if(u?.kind!=='u'||!(u.hp>0)||u.dead||u.hidden||u.embarked||u.post||u.wallAt||u.lift>0||
    u.fall||u.up||u.occupation)return null
 const i=items[u.def],kit=u.viking?norse[u.viking]:defaults[u.def]
 if(!defaults[u.def]||!Array.isArray(kit)||!((u.atk??parseFloat(i.m.Attack))>0)||
    (u.riding??(i.horse||i.i==='horse')))return null
 let [size,weapon]=kit
 if(!u.viking&&i.s==='warriors'&&u.era>=7){
  size=NONE
  weapon=/Lancer/.test(i.n)?'spear':'other'
 }else if(!u.viking&&size&&u.gear>=2)size=LARGE

 // Workshop supplies are issued directly. Personal equipment replaces them
 // slot by slot, including a small shield worn over a previously large one.
 const issued=u.supplyKit
 const offhand=u.worn?.offhand?.key,main=u.worn?.weapon?.key
 if(issued?.includes('Large shields'))size=LARGE
 else if(issued?.includes('Small shields'))size=SMALL
 // The starter round shield is strapped on as extra protection. Unlike a
 // fitted buckler or kite it doesn't replace the legionary's full scutum.
 if(offhand==='shield')size=Math.max(SMALL,size)
 else if(wares[offhand]?.slot==='offhand')size=largeShields.has(offhand)?LARGE:SMALL
 if(wares[main]?.slot==='weapon')weapon=polearms.has(main)?'spear':blades.has(main)?'blade':'other'
 else if(issued?.includes('Spears')||issued?.includes('Polearms'))weapon='spear'
 else if(issued?.includes('Sidearms'))weapon='blade'
 else if(issued?.includes('Crossbows')||issued?.includes('Warbows'))weapon='other'
 return {shield:size!==NONE,heavy:size===LARGE,weapon}
}
