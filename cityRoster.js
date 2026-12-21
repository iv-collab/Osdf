// Append-only content. The ids before the civic set still resolve to their original items.
export const cityBuildings=[
 ['exchange','Merchant Exchange','Economy','gold',2,3.25,2180,'145 wood, 90 stone, 60 gold',58,'Earn 0.3 gold per second and train Watch Halberdiers.'],
 ['guild','Artisans’ Guild','Economy','iron',2,2.85,1760,'150 wood, 95 stone, 45 gold',54,'Supply 0.2 iron per second and train Guild Arbalists.'],
 ['cider','Cider Press','Food','food',1,2.38,1180,'95 wood, 35 stone',39,'Press orchard fruit into 0.3 food per second.'],
 ['joust','Jousting Yard','Military','horse',2,4.2,2250,'185 wood, 120 stone, 55 gold',62,'Train Tourney Lancers and Banner Knights.'],
 ['fountain','Fountain Square','Civic','sun',1,2.5,1450,'70 wood, 135 stone, 35 gold',46,'Gain 5 loyalty once per realm. Resting infantry and civilians within 12 m recover 1 HP per second.']
].map(([civic,n,k,i,e,radius,HP,Cost,seconds,t])=>({s:'buildings',civic,artKey:civic,n,k,t,i,e,radius,x:'',r:[],m:{Function:t,Cost,Build:seconds+' s',HP}}))
export const cityTroops=[
 ['halberdier','Watch Halberdier',1,'spear','spear',155,19,2.35,1.42,5,1,24,'62 food, 28 iron, 12 gold','Barracks / Merchant Exchange','A long hooked blade keeps enemies away from a formation of crossbowmen.'],
 ['arbalist','Guild Arbalist',2,'archer','bow',118,23,14,1.35,3,1,30,'58 food, 50 wood, 28 gold','Archery range / Artisans’ Guild','A reinforced crossbow reaches targets up to 14 metres away.'],
 ['lancer','Tourney Lancer',2,'heavy-cav','horse',212,24,2.35,2.25,6,2,34,'108 food, 32 iron, 48 gold','Jousting Yard','A fast mounted lancer who can close the gap to enemy archers.'],
 ['bannerKnight','Banner Knight',2,'heavy-cav','horse',275,23,2,1.97,8,2,40,'130 food, 45 iron, 85 gold','Jousting Yard','The standard grants nearby soldiers 8% more attack within 8 m.']
].map(([civic,n,e,Role,i,HP,Attack,range,speed,armour,pop,time,Cost,station,t])=>({
 n,civic,artKey:civic,e,t,k:'City guard',s:'newunits',i,x:'',r:[],
 m:{Role,HP,Attack,Range:String(range),Speed:String(speed),'Armour (melee / ranged)':armour+' / '+armour,Pop:String(pop),Cost,Train:time+' s','Trained at':station}
}))
