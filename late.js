// Append-only for compatibility with the numerical IDs in earlier saves.
export function extendAges(D){
 if(D.eras.length>6)return
 D.eras.push('Steam Age','Electric Age')
 const add=(s,e,n,k,i,t,m,x='',perk)=>D.items.push({s,e,n,k,i,t,m,x,r:[],perk})
 const structures=[
 ['Coal yard','coal','Fuel the steam network and increase passive iron income by 25%.','180 wood, 80 stone',2100,'Economic','Deep shafts','ore',.18],
 ['Steamworks','steamworks','With a coal yard, cut new troop training times by 15% and supply steam to the rail depot.','210 wood, 100 stone, 100 iron',3050,'Economic','Precision tooling','power',.12],
 ['Rail depot','rail','Add 5 population spaces. Steam freight brings in 2 gold per second per depot.','240 wood, 120 iron, 65 gold',2950,'Economic','Freight contracts','gold',.15],
 ['Power station','powerplant','Supply the electrical grid. Double the effect of telegraph offices and field hospitals.','180 wood, 175 stone, 125 iron',3400,'Economic','Electric motors','wood',.2],
 ['Telegraph office','telegram','Gain 0.3 influence per second per office, or 0.6 with power.','145 wood, 75 iron, 90 gold',1800,'Military','Fire control','arrows',.13],
 ['Field hospital','medic','Heal friendly units within 14 m by 4 HP per second, or 8 with power. Overlapping wards count once.','180 wood, 90 stone, 90 gold',2250,'Military','Antiseptic care','health',.12]
 ]
 for(let [j,[n,i,t,c,h,k,tech]] of structures.entries())add('buildings',7+(j>=3),n,k,i,t,{Function:t,'Produces / researches':tech,Cost:c,Build:(j%3+4)*10+' s',HP:h,'Armour class':'Heavy',Sight:'22 m'})
 for(let [j,[n,i,t]] of [
 ['Great Exhibition','exhibition','Enter the Electric Age with 20% more gold income.'],
 ['Royal Foundry','foundry','Enter the Electric Age with 20% more siege damage.'],
 ['Beacon Tower','beacon','Complete the beacon to win the Era race. In other modes it reinforces all structures by 30%.'],
 ['World Assembly','assembly','Complete the assembly to win the Era race. In other modes it increases troop health by 25%.']
 ].entries()){
 const e=j<2?7:8
 add('monuments',e,n,'Victory / era',i,t,{Bonus:t,Cost:(150+e*55)+' wood, '+(180+e*95)+' stone, '+(80+e*60)+' gold',Build:24+e*4+' s',HP:e*3180,'Armour class':'Fortified',Sight:'40 m'})
 }
 for(let e of [7,8]){
 const era=D.eras[e-1],q=e-7
 for(let [j,[n,n2,role,icon,hp,a,r,sp,desc]] of [
 ['Ranger','Scout','light-inf','musket',230,33,19,1.85,'Fast skirmisher with a short carbine.'],
 ['Sharpshooter','Marksman','gunpowder-inf','musket',198,39,36,1.28,'Long-range fire from the parapet or the field.'],
 ['Rifle infantry','Service rifleman','spear','musket',293,41,26,1.25,'Line troops with bayonets to counter cavalry.'],
 ['Dragoon','Lancer','cav','horse',364,52,q?2.8:15,2.1,'Mobile cavalry for flanking and pursuit.'],
 ['Sapper','Assault engineer','shock-inf','flask',314,45,14,1.28,'Explosives deal splash damage and break fortifications.']
 ].entries()){
 let station=j===1?'Barracks / Archery range / Castle':'Barracks / Military academy / Castle'
 add('warriors',e,q?n2:n,'Class '+(j+1)+' · '+era,icon,desc,{HP:hp+32*q,Attack:a+7*q+' / '+(r>4?1.45:1.05)+' s',Range:(r+(r>4?2*q:0))+' m','Armour (melee / ranged)':(6+j+q)+' / '+(5+j+q),Speed:sp+' m/s',Sight:'38 m',Train:18+j*3+' s',Pop:1,Cost:(95+20*j+10*q)+' food, '+(40+12*j)+' gold, '+(30+9*j)+' iron','Trained at':station,Role:role,Requires:era+' · '+station},String(j+1))
 }
 add('machines',e,q?'Heavy howitzer':'Steam howitzer','Siege','cannon','High-angle explosive shells with an area of effect of 2.8 m.',{HP:330+60*q,Attack:162+32*q+' / 2.45 s',Range:58+4*q+' m','Armour (melee / ranged)':'5 / 8',Speed:'.74 m/s',Sight:'40 m',Train:'42 s',Pop:3,Cost:'240 wood, 195 iron, 210 gold','Trained at':'Siege workshop',Role:'gunpowder-siege'})
 add('ships',e,q?'Armoured cruiser':'Ironclad','Warship','ship','Armoured gunship for controlling a river crossing.',{HP:1420+275*q,Attack:90+18*q+' / 1.45 s',Range:35+2*q+' m','Armour (melee / ranged)':'11 / 15',Speed:'1.6 m/s',Sight:'39 m',Train:'40 s',Pop:3,Cost:'270 wood, 165 iron, 170 gold','Trained at':'Dock',Role:'ship'})
 }
 for(let [j,[n,i,t,c,h,k,tech,mod,value]] of structures.entries()){
 const desc=['Mining','Attack','Gold income','Wood output','Ranged attack','Troop health'][j]+' +'+Math.round(value*100)+'%.'
 add('upgrades',7+(j>=3),tech,n,i,desc,{'Researched at':n,Cost:'100 iron, 150 gold',Time:'52 s',Effect:desc},'',[mod,value])
 }
 for(let u of D.items.filter(v=>v.s==='warriors'&&v.e>=6))u.m['Upgrade path']=D.items.find(v=>v.s==='warriors'&&v.e===u.e+1&&v.x===u.x)?.n||'Ranks and equipment'
 const palace=D.items.find(v=>v.n==='Grand Palace')
 palace.t=palace.m.Bonus='Enter the Steam Age with 20% more gold income.'
 const hall=D.items.find(v=>v.n==='Hall of Heroes')
 hall.t=hall.m.Bonus='Enter the Steam Age with 30% more attack.'
}
