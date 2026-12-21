// Centred plots in local metres before the player's quarter turn. The
// third value multiplies the current i.radius * buildingScale(i) rendering.
// Use full axis extents measured from the pivot, including the longer side
// of asymmetric porches, fences, yards and rotating sails. Reserve the same
// ground through era, crop, ruler, style and attachment changes.
//
// Keep this table independent of meshes and Three.js. Placement, AI and
// the two renderers can read it before a model has ever been constructed.
const lots=new Map()
function plot(w,d,scale,...names){
 const size=Object.freeze({w,d,scale})
 for(const name of names)lots.set(name,size)
 return size
}

// Civil buildings and food production
plot(10,10,.785,'Main building / Manor')
plot(5,5,.88,'House (plot)')
plot(7,6,.90,'Storehouse','Forge (Smithy)','Lumber camp',"Woodcutter's lodge")
plot(7,6,.865,'Granary')
plot(7,6,.86,'Market')
plot(8,6,.93,'Trading post')
plot(4,4,.88,'Hitching post')
plot(6,6,.77,'Farm field')
plot(8,5,.98,'Mill')
plot(7,5,.89,'Bakery','Sawpit','Bloomery','Hunting camp')
plot(7,5,.88,'Malthouse')
plot(7,6,.96,'Quarry','Sheep farm')
plot(7,6,.92,'Mine')
plot(6,8,.97,'Fishing hut')
plot(7,5,.91,'Weaver','Tailor','Cobbler','Gem cutter')
plot(7,6,.89,'Tannery')
plot(7,6,.88,'Brewery','Tavern')
plot(8,9,.90,'Dock')
plot(7,6,.86,'Horse pasture')
plot(7,9,.98,'Lighthouse')
plot(7,6,.90,'Courthouse')

// Military, civic and religious buildings
plot(7,6,.84,'Barracks')
plot(9,7,.97,'Military academy')
plot(7,6,.89,'Archery range','Siege workshop')
plot(7,6,.855,'Stable')
plot(7,6,.91,'Armoury')
plot(7,7,.93,'Infirmary')
plot(9,10,.91,'Temple / Church / Mosque')
plot(6,5,.92,'Burial ground','Burning pit')
plot(7,6,.93,'Apothecary')
plot(9,10,.93,'Scholarium')
plot(7,6,.915,'Mercenary house')
plot(7,5,.90,'Sacred site')
plot(4,4,.84,'Outpost')
plot(5,5,.98,'Tower')
plot(3,3,.985,'Watchtower')
plot(6,6,1,'Royal refuge')
plot(7,8,.90,'Sun oracle')
plot(8,9,.88,'Hall of Glory')
plot(5,4,.955,'Merchant Exchange')
plot(4,4,.92,'Artisans’ Guild')
plot(4,3,.96,'Cider Press')
plot(7,5,.98,'Jousting Yard')
plot(5,5,.98,'Fountain Square')
plot(5,4,.93,'Arms Exchange')

// Industrial buildings
plot(8,6,.955,'Coal yard')
plot(9,7,.95,'Steamworks')
plot(10,7,.93,'Rail depot')
plot(9,7,.89,'Power station')
plot(7,5,.855,'Telegraph office')
plot(8,5,.87,'Field hospital')

// The village hall and several landmarks become Norse halls, castles,
// churches or temples. Include their outer courts and economic attachments.
plot(10,10,.86,'Village hall')
plot(11,11,.875,'Forum Maximus','Grand Aqueduct')
plot(12,12,.905,'Great Basilica')
plot(11,11,.91,'Imperial Barracks','Plague Hospice')
plot(14,14,.92,'Stone Keep')
plot(10,11,.92,'Academy of Arts','Grand Arsenal','Imperial Arsenal','Admiralty')
plot(10,11,.88,'Grand Palace')
plot(10,12,.89,'Hall of Heroes')
plot(11,9,.90,'Great Exhibition')
plot(10,8,.92,'Royal Foundry')
plot(9,9,.94,'Beacon Tower')
plot(14,14,.91,'World Assembly')

// National buildings
plot(9,9,.88,'Rada Hall','Cannon Foundry')
plot(11,11,.90,'Pokrova Cathedral')
plot(10,11,.92,'Cathedral')
plot(7,6,.88,'Imperial Forge')
plot(8,7,.90,'Stud Farm')
plot(10,10,.90,'Great Temple')
plot(7,6,.87,'Royal Road station')
plot(9,10,.89,'House of Wisdom')
plot(8,6,.89,'Stepwell')
plot(9,6,.90,'Thing assembly hall')

// The same four fort plans appear under several historical names. A
// gatehouse projects along local +Z, moats and bastions widen the sides.
const gate=plot(12,14,.92,'Castle','Tower Keep','Wooden Kremlin','Stone Kremlin','Stone donjon')
const ring=plot(14,14,.90,'Sich fortress')
const bastion=plot(13,15,.92,'Star fort')
const moat=plot(13,14,.93)
export function lotSize(i){
 if(i?.s==='castles'){
  if(/^(star|bastion|residenz)$/.test(i.x))return bastion
  if(/^(ringfort|motte|shell|sich|durg)$/.test(i.x))return ring
  if(/^(water|concentric)$/.test(i.x))return moat
  return gate
 }
 if(i?.s&&i.s!=='buildings'&&i.s!=='ubuild'&&i.s!=='monuments')return null
 return lots.get(i?.n)??null
}
