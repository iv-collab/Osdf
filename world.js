import {balanceRanged} from './ranged.js'
import D from './data.json'
import {watershed,bankRoads} from './lakes.js'
import {extendAges} from './late.js'
import {RADIUS,vents} from './caldera.js'
import {cityBuildings,cityTroops} from './cityRoster.js'
extendAges(D)
export const {items,eras}=D
export const R=['food','wood','stone','iron','gold','faith','influence'],roman=['','I','II','III','IV','V','VI','VII','VIII']
export const nations=items.filter(i=>i.s==='unique').map(i=>i.k), by=(s,n)=>items.find(i=>i.s===s&&i.n===n), all=s=>items.filter(i=>i.s===s)
export const passive=['Cavalry deals 10% more charge damage.','Bows have 15% longer range.','Forge upgrades cost 20% less.','Cavalry moves 10% faster.','Troops ignore the winter movement penalty. Choose a successor in Era IV.','Light troops move 10% faster.','Structures have 10% more health.','River farms yield 25% more food.','Elephants and siege engines cost 10% less.','Gold income increases by 10%.','Elephants have 20% more health.','Raid enemy buildings for gold. Choose your path in Era IV.','Fortifications rise 30% faster. Houses generate gold.']
export const maps={valley:'Crown Valley',highlands:'The Highlands',oasis:'Sunlit Oasis',amber:'Amberwood',alpine:'Frostpeak Pass',delta:'Reedwater Delta',steppe:'Golden Steppe',sakura:'Blossom Vale',crag:'Crowncliff',weald:'Hartwood'}
export const modes={conquest:'Conquest',regicide:'Regicide',wonder:'Era race',survive:'Last stand',free:'Free build'}
export const goal={free:'Grow your settlement without rival attacks.',conquest:'Destroy every rival manor.',regicide:'Defeat the rival sovereigns. Protect your own.',wonder:'Complete either Era VIII monument first or defeat every rival.',survive:'Defend your manor for 12 minutes or destroy the rival manors.'}
export const names=['Manor','House','Storehouse','Granary','Market','Trading post','Hitching post','Farm','Mill','Bakery','Lumber camp','Sawpit','Woodcutter','Quarry','Mine','Bloomery','Hunting camp','Fishing hut','Sheep farm','Weaver','Tailor','Tannery','Cobbler','Malthouse','Brewery','Tavern','Barracks','Archery range','Stable','Siege workshop','Dock','Forge','Armoury','Gem cutter','Infirmary','Temple','Burial ground','Burning pit','Apothecary','Scholarium','Mercenary house','Sacred site','Outpost','Palisade','Stone wall','Stone gate','Tower','Castle','Star fort','Watchtower','Fortified palisade','Wall tower','Village hall','Military academy','Horse pasture','Lighthouse','Palisade gate','Courthouse','Coal yard','Steamworks','Rail depot','Power station','Telegraph office','Field hospital']
const dims=[4.9,2.4,2.6,2.5,2.9,2.7,1.9,3.8,2.5,2.1,2.2,2.3,2.1,2.3,2.6,2.6,2,2,2.7,2.1,2.1,2,2,2.2,2.3,2.6,3.55,3.3,3.5,3.3,2.9,2.5,2.4,2.2,2.8,3.2,2.4,2,2.1,2.9,2.6,2.2,1.8,1.6,1.6,2.25,1.95,4.4,5,1.85,1.7,1.9,3,3,3,2.1,1.75,2.6,3.2,3.8,4,3.75,2.7,3.4]
export const isBuild=i=>/^(buildings|castles|monuments|ubuild)$/.test(i.s), isUnit=i=>/^(warriors|civilians|newunits|unique|machines|ships)$/.test(i.s),isTech=i=>i.s==='upgrades'||i.s==='ntechs'
export function cost(s=''){let c={};for(let m of s.matchAll(/([\d,]+)\s+(food|wood|stone|iron|gold|faith|influence)/gi))c[m[2].toLowerCase()]=+m[1].replace(/,/g,'');return c}
// Append after all historic content. Numeric IDs persist in local saves.
for(const [n,k,i,t,Cost,HP,radius,artKey] of [
 ['Sun oracle','Religious','sun','Produces 2 faith and 0.3 influence per second.','140 wood, 145 stone, 60 gold',1550,4.5,'oracle'],
 ['Hall of Glory','Military','battle','Recruit Dorian for 4,500 gold, recall heroes or train elite troops. Produces 0.5 influence per second.','160 wood, 175 stone, 85 gold',2050,5.25,'hall']
]){
 names.push(n);dims.push(radius)
 items.push({s:'buildings',n,k,t,i,e:2,x:'',r:[],m:{Function:t,Cost,Build:'55 s',HP},artKey})
}
export const heroDef={s:'newunits',n:'Aveline',k:'Hero',t:'Spear captain. Rally grants nearby allies +18% attack for 15 seconds.',i:'shield',e:1,x:'',r:[],artKey:'hero',m:{Role:'hero',HP:320,Attack:28,Range:'2.25',Speed:'1.55','Armour (melee / ranged)':'5 / 4',Pop:'1'}}
Object.assign(heroDef,{ability:'Rally',radiusM:12,cooldown:45,profession:'Spear captain',summary:'Nearby troops gain 18% attack for 15 seconds.'})
export const roster=[heroDef,
 {...heroDef,n:'Ostap',artKey:'veteran',profession:'Sabre veteran',ability:'Bulwark',radiusM:10,cooldown:42,summary:'Nearby troops take 35% less damage for 12 seconds.',m:{...heroDef.m,HP:380,Attack:34,Range:'1.9',Speed:'1.4','Armour (melee / ranged)':'7 / 6',Pop:'0'}},
 {...heroDef,n:'Mira',artKey:'ranger',profession:'Woodland archer',ability:'Volley',radiusM:16,cooldown:28,summary:'Fire at up to five nearby enemies for 40 damage each.',m:{...heroDef.m,Role:'archer',HP:235,Attack:24,Range:'23',Speed:'1.75','Armour (melee / ranged)':'3 / 3',Pop:'0'}}
]
for(const h of roster)h.t=h.profession+'. '+h.ability+' · '+h.summary
export const elites=[
 ['Spartan swordsman','spartan',1,'heavy-inf',185,21,'1.6','1.46',7,1,25,'70 food, 30 iron, 20 gold','Barracks','A round shield and greaves protect this front-line fighter. Train at a barracks from Era I.'],
 ['Crimson Guard','guardelite',2,'heavy-inf',250,30,'1.9','1.36',9,2,32,'90 food, 35 iron, 55 gold','Barracks','A heavily armoured mace fighter for breaking through infantry lines. Train at a barracks from Era II.'],
 ['Crimson Rider','riderelite',2,'heavy-cav',290,29,'2.1','2.1',7,2,38,'120 food, 45 iron, 75 gold','Stable','This swift mounted warrior excels against archers. Train at a stable from Era II.']
].map(([n,artKey,e,Role,HP,Attack,Range,Speed,armour,Pop,time,Cost,station,t])=>({n,artKey,e,t,k:'Elite',s:'newunits',i:'shield',x:'',r:[],m:{Role,HP,Attack,Range,Speed,'Armour (melee / ranged)':armour+' / '+armour,Pop:String(Pop),Cost,Train:time+' s','Trained at':station+' / Hall of Glory'}}))
// Preserve legacy indices for the captain and every earlier entity.
items.push(...roster,...elites)
// Append after every legacy item so existing saves keep their original indices.
for(const [n,k,workshop,i,perk,Cost,Effect] of [
 ['Bowyers & fletchers','Archery range','Forge','bow','parapet','90 wood, 45 gold','Foot archers on ramparts deal 20% more damage.'],
 ['Gate guard','Barracks','Armoury','shield','gateGuard','35 iron, 45 gold','Foot soldiers within 6 m of a friendly gate take 20% less melee damage.']
])items.push({s:'upgrades',n,k,workshop,i,e:1,perk:[perk,.2],x:'',r:[],t:Effect+' Requires '+(workshop==='Armoury'?'an ':'a ')+workshop+'.',
 m:{'Researched at':k,Requires:workshop,Cost,Time:'40 s',Effect}})
export {cityBuildings,cityTroops}
for(const building of cityBuildings){names.push(building.n);dims.push(building.radius)}
items.push(...cityBuildings,...cityTroops)
// Append after both rosters so saved unit and building IDs stay stable.
export const armsShop={
 n:'Arms Exchange',s:'buildings',k:'Military',e:1,x:'',r:[],i:'battle',artKey:'armsShop',
 t:'Send a soldier, warrior, hero or worker to buy and sell gear, craft weapons and armour or enhance equipment.',
 m:{Cost:'95 wood, 45 stone, 25 iron',Build:'40 s',HP:1450}
}
armsShop.m.Function=armsShop.t
names.push(armsShop.n)
dims.push(3.1)
items.push(armsShop)
// Keep historical IDs intact. Only the original three heroes deploy for free.
export const dorian={
 ...heroDef,n:'Dorian',artKey:'dorian',e:2,profession:'Bronze sentinel',
 recruitCost:4500,recallCost:1800,ability:'Dawn Guard',radiusM:8,cooldown:60,
 summary:'Heals nearby allies for 25% of maximum life and raises attack by 30% for 12 seconds.',
 m:{...heroDef.m,HP:650,Attack:49,Range:'2.6',Speed:'1.55','Armour (melee / ranged)':'10 / 9',Pop:'2',Cost:'4500 gold'}
}
dorian.t='Recruit at the Hall of Glory. Allies within 8 m take 15% less damage. '+dorian.ability+' · '+dorian.summary
roster.push(dorian)
items.push(dorian)
// Append after Dorian to keep saved item and building indices stable.
export const royalRefuge={
 n:'Royal refuge',s:'buildings',k:'Defence',e:4,x:'',r:[],i:'keep',artKey:'royalRefuge',
 t:'Shelter your king inside this small castle. The king is protected while the refuge stands.',
 m:{Cost:'100 wood, 300 stone, 75 gold',Build:'90 s',HP:3500,Garrison:1}
}
royalRefuge.m.Function=royalRefuge.t
names.push(royalRefuge.n)
dims.push(3.6)
items.push(royalRefuge)
// Append national sites after every historical ID so saves retain their roster.
export const ukrainianSites=[
 ['council','Rada Hall',5,'banner',2600,'210 wood, 120 stone, 80 gold',70,
  'Earns 0.3 influence per second. Trains Cossack riders 25% faster here.'],
 ['arsenal','Cannon Foundry',5,'foundry',2850,'200 wood, 130 stone, 90 iron, 90 gold',85,
  'Builds bombards from Era V and field cannons and mortars from Era VI. Artillery trains 25% faster here.'],
 ['cathedral','Pokrova Cathedral',6,'temple',3700,'240 wood, 360 stone, 180 gold',105,
  'Earns 2 faith per second. Trains clergy and researches national technologies.']
].map(([ukraineKey,n,e,i,HP,Cost,seconds,t])=>({ukraineKey,n,e,i,t,s:'ubuild',k:'Ukraine',x:'',r:[],
 artKey:'ua-'+ukraineKey,m:{Function:t,Cost,Build:seconds+' s',HP,'Armour class':'Heavy',Sight:'22 m'}}))
items.push(...ukrainianSites)
// One shared entry for the two courts. Keep the mounted Era II archer
// in the regular warrior progression and preserve the older save indices.
export const rangedBow={
 n:'Ranged Bow II',s:'newunits',k:'Foot archers',e:2,i:'bow',artKey:'rangedBow',x:'',r:[],
 nations:['England','France'],extraReach:5,
 t:'England and France · +5 m beyond the longest standard bow and +20% arrow damage. Fire Arrows ignite targets. Post on a rampart or behind a shield wall.',
 m:{Role:'archer',HP:115,Speed:'1.22 m/s',Sight:'38 m','Armour (melee / ranged)':'2 / 3',Pop:'1',
  'Trained at':'Archery range',Requires:'England or France, Era II archery range',
  'Improved by':'Fletching, Bodkin points, Bowyers & fletchers','Weak vs':'Cavalry, rifle fire'}
}
items.push(rangedBow)
// Keep order troops out of the era-based warrior slots and append their
// stable save IDs after Ranged Bow II. Each kingdom trains the same order.
export const orderKnights=[
 {n:'Temple Knight',artKey:'templeKnight',i:'shield',
  t:'A slow swordsman in heavy armour. Hold a narrow pass or lead an advance under arrow fire.',
  m:{Role:'heavy-inf',HP:275,Attack:'21 melee',Range:'1.65 m',Speed:'1.08 m/s',
   'Armour (melee / ranged)':'10 / 12',Pop:'2',Train:'34 s',Cost:'92 food, 45 iron, 35 gold'}},
 {n:'Crested Knight',artKey:'crestedKnight',i:'sword',antiCavalry:true,
  t:'Heavy infantry with a long sword. Deals 65% extra damage against cavalry.',
  m:{Role:'heavy-inf',HP:212,Attack:'27 melee',Range:'1.88 m',Speed:'1.29 m/s',
   'Armour (melee / ranged)':'7 / 6',Pop:'2',Train:'32 s',Cost:'88 food, 36 iron, 40 gold'}},
 {n:'Hooded Brother',artKey:'hoodedBrother',i:'sword',healOnKill:12,
  t:'A swift swordsman who recovers 12 HP for each enemy soldier he kills.',
  m:{Role:'light-inf',HP:160,Attack:'19 melee',Range:'1.55 m',Speed:'1.62 m/s',
   'Armour (melee / ranged)':'4 / 3',Pop:'1',Train:'24 s',Cost:'60 food, 16 iron, 24 gold'}}
].map(u=>({...u,s:'newunits',k:'Military orders',e:3,x:'',r:[],nations:['England','France','Germany / Austria'],
 m:{...u.m,Sight:'18 m','Trained at':'Barracks',Requires:'England, France or Germany / Austria, Era III Barracks'}}))
items.push(...orderKnights)
export const honours=[
 {family:'wolf',name:'Wolf of the realm',goal:'supplies delivered',levels:[0,200,600,1400,3000],value:p=>Math.floor(p.delivered||0)},
 {family:'helm',name:'Helm of valour',goal:'enemies defeated',levels:[0,3,10,25,50],value:p=>p.kills}
]
export const degree=(p,a)=>a.levels.filter(n=>a.value(p)>=n).length
let b=0
items.forEach((i,j)=>{
 i.id=j;i.req=i.e||+(i.m?.Requires||'').match(/era (\d)/i)?.[1]||1
 i.title=i.s==='buildings'?names[b]:i.n==='Dragoon'&&i.e===7?'Mounted dragoon':i.n
 i.radius=i.s==='buildings'?dims[b++]:i.s==='castles'?4.8:i.s==='monuments'?4.35:i.s==='ubuild'?3.65:.46
 i.fee=cost(i.m?.Cost|| (i.s==='ubuild'?'170 wood, 110 stone, 60 gold':i.s==='ntechs'?60*i.req+' gold, 60 food':''))
 i.seconds=Math.max(2,Math.round(parseFloat(i.m?.Build||i.m?.Train||i.m?.Time||'40')*.28))
 if(i.s==='monuments') {i.seconds=24+i.req*4; i.fee={stone:3*(180+i.req*95),wood:3*(150+i.req*55),gold:3*(80+i.req*60)}; i.m.Cost=Object.entries(i.fee).map(([k,v])=>v+' '+k).join(', ')}
 if(i.title==='Sacred site')i.fee={stone:120,gold:45}
 if(i.s==='ubuild'&&!i.ukraineKey)i.req=i.k==='Normans'||i.k==='Ukraine'||i.k==='Russia'?4:2
 if(i.s==='unique'&&i.k==='Vikings')i.req=1
 if(i.title==='Town levy')i.fee={food:24}
 if(i.title==='Landed lord')i.fee={gold:120}
 if(i.title==='Hellenic war hero')i.fee={gold:180}
 i.role=i.m?.Role||'';i.ship=i.s==='ships'||/^(ship|fishing)/.test(i.role)
 i.civ=i.s==='civilians'||/^(herder|supply|trader|fishing|ship-trade)/.test(i.role)
 i.siege=i.s==='machines'||i.role.includes('siege')
 i.horse=/cav|camel|elephant|scout/.test(i.role)
 if(i.ship)i.radius=1.35;else if(i.siege||i.role==='elephant')i.radius=1;else if(i.horse)i.radius=.68
 i.pop=i.m?.Pop==='0'&&roster.includes(i)?0:Math.min(4,parseInt(i.m?.Pop)||1)
})
balanceRanged(items)
export const B=all('buildings'),main=B[0],worker=by('civilians','Worker')
export function warrior(era,cls){return items.find(i=>i.s==='warriors'&&i.e===era&&+i.x===cls)}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),rand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const ranks=all('ranks'),rankSteps=[0,5,15,35,70,120]
export function rank(u){
 let grade=0
 while(grade+1<rankSteps.length&&u.kills>=rankSteps[grade+1])grade++
 return grade
}
// North and south crossings bracket a disputed central ford. Each river uses a
// different pair of wavelengths, with an independent widening of the channel.
const regions={
 amber:{bridges:[20,64,114],z:[105,34],duel:[103,41],trees:75,veins:46,
   river:(z,p)=>6.8*Math.sin(.063*z+p)+2.2*Math.cos(.105*z),half:(z,p)=>4.68+.72*Math.sin(z*.125+p)},
 crag:{bridges:[29,65,112],z:[108,34],duel:[104,37],trees:35,veins:68,
   river:(z,p)=>3.8*Math.sin(.056*z+p)+1.45*Math.sin(.1*z),half:(z,p)=>7.85+1.93*Math.sin(z*.083+p)+.76*Math.cos(z*.156)},
 weald:{bridges:[18,79,119],z:[109,35],duel:[99,46],trees:67,veins:42,
   river:(z,p)=>6.1*Math.cos(z*.076+p)+1.88*Math.sin(.139*z),half:(z,p)=>5.18+.88*Math.cos(.15*z+p)},
 alpine:{bridges:[33,78,126],z:[110,35],duel:[111,33],trees:62,veins:60,
   river:(z,p)=>3.7*Math.cos(.119*z+p)+1.62*Math.sin(z*.217),half:(z,p)=>4.15+.42*Math.cos(z*.173+p)},
 delta:{bridges:[18,69,105],z:[107,32],duel:[94,49],trees:42,veins:38,
   river:(z,p)=>4.6*Math.sin(.038*z+p)+2.25*Math.cos(.071*z),half:(z,p)=>6.55+.025*z+.75*Math.cos(z*.084+p)},
 steppe:{bridges:[30,88,121],z:[108,38],duel:[90,54],trees:22,veins:53,
   river:(z,p)=>8.4*Math.sin(z*.035+p)+.82*Math.cos(.15*z),half:(z,p)=>4.87+1.24*Math.sin(z*.064+p)},
 sakura:{bridges:[26,58,112],z:[103,30],duel:[101,43],trees:58,veins:42,
   river:(z,p)=>5.1*Math.sin(z*.087+p)-1.5*Math.cos(z*.123),half:(z,p)=>5.58-.86*Math.cos(z*.145+p)}
}
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
// Roll one vent per quarter, visiting opposite banks first. An independent
// PRNG keeps a chosen field identical in the atlas, on load and in battle.
function mountainSites(count,seed,size,bases,river,half,routes){
 const rng=rand(seed^0x29978ad),r=RADIUS,core=8
 const result=[]
 const westFirst=rng()<.5,northFirst=rng()<.5
 for(let i=0;i<count;i++){
   const west=westFirst===(i%2===0),north=northFirst===(i===0||i===3)
   const bank=west?size*.25:size*.75
   let best,score=-Infinity
   // The outermost corner is guaranteed clear of strongholds even on
   // the smallest volcanic map. Prefer pockets closer to roads or gold.
   for(let j=0;j<=96;j++){
     const u=j?r+4+rng()*(size*.39-r-4):r+4
     const v=j?r+4+rng()*(size*.5-2*r-10):r+4
     const x=west?u:size-u,z=north?v:size-v
     if(Math.abs(x-bank)<r+47&&Math.abs(z-size*.5)<r+45)continue
     if(bases.some(b=>Math.hypot(Math.max(0,Math.abs(b.x-x)-32),Math.max(0,Math.abs(b.z-z)-25))<r+3))continue
     if(result.some(b=>(b.x-x)**2+(b.z-z)**2<(2*r+12)**2))continue
     // Check the whole apron, including the cutbacks and coves of a lake.
     let dry=true
     for(let k=-r-4;k<=r+4;k++){
       if(Math.abs(x-river(z+k))<half(z+k)+Math.sqrt((r+4)**2-k*k)+2){dry=false;break}
     }
     if(!dry)continue
     let road=size
     for(const [a,b,w] of routes){
       const dx=b.x-a.x,dz=b.z-a.z
       const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
       road=Math.min(road,Math.hypot(x-a.x-t*dx,z-a.z-t*dz)-w)
     }
     if(road<core+4)continue
     const value=Math.min(u,v,r+12)+rng()*27-Math.abs(road-r)*.18
     if(value>score){best={x,z,r,core};score=value}
   }
   if(best)result.push(best)
 }
 return result
}
export function geography(cfg){
 const count=Number.isInteger(cfg.volcanoCount)?clamp(cfg.volcanoCount,0,4):null
 const scale=[2,3,5,10].includes(+cfg.mapScale)?+cfg.mapScale:1
 const mapScale=count>0?Math.max(3,scale):scale
 const n=cfg.foes+1,size=144*mapScale,mid=size/2,seed=cfg.seed,biome=cfg.biome,part=(seed%45)*.037
 const layout=cfg.layout,reg=regions[biome],fortified=['stone','timber','siege','citadel'].includes(cfg.defences)
 // Town footprints remain in metres while the distance between seats scales.
 const stretch=v=>v*mapScale
 const [south,north]=(n>2?(reg?.z||[109,35]):(reg?.duel||[96,48])).map(stretch)
 const west=stretch(33),east=stretch(111)
 const bases=[{x:west,z:south},{x:east,z:north},{x:east,z:south},{x:west,z:north}].slice(0,n)
 // Old saves contain absolute deposit and building coordinates. Keep their vent
 // in place. In new games leave the north gate and its approach outside the rim.
 const offset=mapScale===10||cfg.volcanoLayout>=2?57:47
 const legacy=mapScale>=3?[{x:west+18,z:south-offset,r:RADIUS,core:8}]:[]
 const bridges=(reg?.bridges||[24,72,120]).map(stretch)
 const oldWidth=reg?z=>reg.half(z/mapScale,part):z=>5.3+.9*Math.cos(z/mapScale*.112+part)
 const channel=reg?z=>mid+stretch(reg.river(z/mapScale,part)):z=>mid+stretch(5.4*Math.sin(z/mapScale*.072+part))+stretch(1.8*Math.sin(z/mapScale*.135))
 // At the siege entrance reserve a strip of dry level ground for the rams.
 const water=cfg.waterLayout?watershed(cfg,mapScale,bridges,channel,oldWidth,south):null
 const half=water?.half||oldWidth
 const river=water?water.river:fortified&&mapScale===1?z=>{
   const x=channel(z),d=Math.abs(z-south+2)
   if(cfg.defences==='citadel')return clamp(x,56+half(z),88-half(z))
   return d>26?x:x+Math.max(0,63+half(z)-x)*smooth((26-d)/16)
 }:channel
 const hills=Math.sqrt(mapScale)
 function height(x,z){
 const bank=Math.abs(x-river(z))-half(z)
 if(bank<1.2)return clamp(bank*1.3,-1.3,.85)
 const ridge=Math.sin((x*.13+z*.09)/hills)+Math.cos((z*.101-x*.07)/hills),wave=Math.sin(z*.29+x*.04)*.35+Math.cos(x*.25-z*.1)*.33
 let relief=((ridge+wave)*.46+.47)*(biome==='highlands'?2.8:1.35)
 if(biome==='alpine'){
   const crags=1-Math.abs(Math.sin(.084*x+.052*z+.92*Math.cos(.118*z)))
   relief=(1.74+.84*ridge+.56*wave+2.25*crags*crags)*(.74+1.45*smooth((Math.abs(x-mid)-(mid-22))/23))
 }else if(biome==='amber')relief=.86+.64*ridge+.45*wave
 else if(biome==='delta')relief=.23+.17*ridge+.14*wave
 else if(biome==='steppe')relief=.52+.67*Math.cos(.056*x-.096*z)+.27*ridge+.16*wave
 else if(biome==='crag'){
   const ridgeLine=Math.min(x,z,size-x,size-z)+1.5*ridge+.9*wave
   relief=.82+.73*ridge+.41*wave+(1.45+smooth(.4+.56*wave))*smooth((13-ridgeLine)/11)
 }else if(biome==='weald')relief=.46+.33*ridge+.27*wave+.73*Math.cos(.073*x+.057*z)
 else if(biome==='sakura')relief=.98+.48*ridge+.38*wave+.73*Math.sin(.17*x+1.4*Math.cos(.091*z))
 let f=clamp((bank-1.2)/9,0,1)
 if(bank<7)for(const bz of bridges)f*=clamp(Math.max((Math.abs(z-bz)-3.4)/3,(bank-5)/2),0,1)
 for(const a of bases){
   const dx=x-a.x,dz=z-a.z,d=dx*dx+dz*dz
   if(fortified||reg||layout===2){
     f=Math.min(f,smooth((d-(cfg.defences==='citadel'?940:fortified||layout===2?484:289))/650))
     if(cfg.era>=7&&dx*(a.x>mid?1:-1)>13)f=Math.min(f,smooth(Math.max((Math.abs(dz)-22)/7,mapScale===1?0:(Math.abs(dx)-32)/8)))
     if(fortified){
       const ax=dx*(a.x>mid?-1:1)
       f=Math.min(f,smooth(Math.max((Math.abs(dz+2)-17)/9,(ax-22)/9,(14-ax)/8)))
       if(a===bases[0])f=Math.min(f,smooth(Math.max((Math.abs(dz+2)-8)/8,(ax-29)/7,(14-ax)/8)))
     }
   }else f=Math.min(f,clamp((d-215)/420,.035,1))
 }
 // The cone is a separate mesh. Keep its surrounding meadow buildable so
 // only the crater itself blocks movement and placement.
 for(const volcano of volcanoes){
   const d=(x-volcano.x)**2+(z-volcano.z)**2
   // Extend the shelf by a low-detail terrain triangle so the whole rim
   // stays level between vertices on every graphics setting.
   f=Math.min(f,smooth((d-(volcano.r+4.5)**2)/740))
 }
 const outside=Math.max(-x,-z,x-size,z-size,0)
 const rim=biome==='alpine'?.67:biome==='crag'?.43:biome==='delta'?.11:.26
 return .85+Math.max(-.55,relief*f)+Math.min(biome==='alpine'?30:14,outside*rim)*(.85+.4*Math.sin(x*.25+z*.13)+.18*Math.cos(z*.42))
 }
 const bridge=(x,z)=>Math.abs(x-river(z))<=half(z)+1.5&&bridges.some(v=>Math.abs(v-z)<2.35)
 // A common centreline for the painted roads and resource clearances.
 const routes=[],approaches=[]
 if(reg||fortified||layout===2)for(const a of bases){
   const side=a.x<mid?1:-1,gate={x:a.x+side*18.4,z:a.z-2},approach={x:a.x+side*23,z:a.z-2}
   const bz=bridges.reduce((b,c)=>Math.abs(a.z-c)<Math.abs(a.z-b)?c:b)
   const end={x:river(bz)-side*(half(bz)+2),z:bz}
   approaches.push({side,start:fortified||layout===2?approach:a,end})
   if(cfg.defences==='citadel'){
     // The roads continue through the four arched gates and reserve each entrance.
     function lane(w,...points){
       const chain=points.map(([x,z])=>({x:a.x+x,z:a.z+z}))
       for(let j=1;j<chain.length;j++)routes.push([chain[j-1],chain[j],w])
     }
     lane(1.58,[-27,-2],[-20,-2],[-16,-3.6],[-8,-2.5],[0,0],[12,-2],[20,-2],[24,-2])
     lane(1.45,[0,-27],[0,-22],[2,-14],[2,-7],[0,0],[-1,8],[-1,14],[0,18],[0,24])
     lane(1.15,[-7.5,8],[-1,8],[6,8],[14,7])
     if(cfg.era>=7)lane(1.48,[-22*side,-18],[-23*side,-2],[-22*side,16])
     routes.push([approach,end,1.77])
     continue
   }
   if(layout===2&&cfg.era>=7){
     const x=a.x-17.6*side
     routes.push([{x,z:a.z-(cfg.era>7?18:8)},{x,z:a.z+(cfg.era>7?14:3)},1.4],[a,{x,z:a.z+2.6},1.3])
   }
   if(fortified||layout===2){
     const path=side===-1&&layout===2?[a,{x:a.x-8,z:a.z-2.6},{x:a.x-14,z:a.z-4.1},gate]:[a,gate]
     for(let i=1;i<path.length;i++)routes.push([path[i-1],path[i],1.53])
     routes.push([gate,approach,1.77],[approach,end,1.77])
   }
   else routes.push([a,end,1.91])
 }
 // On larger maps connect all three crossings along each bank. Branches
 // meet the existing approach roads well outside the town and the crater.
 if(mapScale>1)for(const side of [1,-1]){
   const roads=approaches.filter(a=>a.side===side)
   if(!roads.length)continue
   const x=mid-side*(water?20.2:17.5)*mapScale,links=[]
   for(const {start,end} of roads){
     const t=(x-start.x)/(end.x-start.x)
     links.push({x,z:start.z+t*(end.z-start.z)})
   }
   for(const z of bridges)if(!roads.some(a=>a.end.z===z)){
     const fork={x:x+2*mapScale*Math.sin(z/mapScale*.19),z}
     routes.push([fork,{x:river(z)-side*(half(z)+2),z},1.66])
     links.push(fork)
   }
   links.sort((a,b)=>a.z-b.z)
   for(let j=1;j<links.length;j++){
     const a=links[j-1],b=links[j]
     const bend={x:(a.x+b.x)/2+side*2.7*mapScale*Math.cos((a.z+b.z)*.031/mapScale),z:(a.z+b.z)/2}
     routes.push([a,bend,1.45],[bend,b,1.45])
   }
 }
 const streets=water?bankRoads(routes,river,half):routes
 const volcanoes=count===null?legacy:mountainSites(count,seed,size,bases,river,half,streets)
 return {size,mapScale,volcano:volcanoes[0]||null,volcanoes,seed,biome,bases,bridges,river,half,height,bridge,fortified,layout,lakes:water?.lakes||[],dry:water?.dry,routes:streets,land:(x,z)=>bridge(x,z)?Math.max(.95,height(x,z)):height(x,z),wet:(x,z)=>Math.abs(x-river(z))<half(z)+.35&&!bridge(x,z)}
}
export function spawnNodes(map){
 const rnd=rand(map.seed),a=[],reg=regions[map.biome],fort=map.fortified,modern=!!(reg||fort||map.layout===2)
 const {size,mapScale=1}=map,volcanoes=vents(map)
 // The largest deposit has a 2.42 m radius. A node only needs to check
 // its own five-metre cell and eight neighbours, even on a 1440 m board.
 const cells=[],stride=Math.ceil(size/5)+2
 const neighbours=[-stride-1,-stride,1-stride,-1,0,1,stride-1,stride,stride+1]
 const town=map.layout===2?[[0,.7,5.9],[10.7,3.8,4.76],[-8.6,5.4,3.54],[-1,-8,2.46],[14,-7,1.93],[-8,-7,4.35],[-13.6,-.3,3.54],[3.55,12.25,4.34],[6.8,-8,4.59],[-9.6,-16,4.14]]:[[0,0,4.9],[10,4,3.55],[-8,5,2.4],[fort?-1:6,fort?-8:-9,2.5],[13,-6,1.85],[-8,-7,3.8],[-13,0,2.4],[1,9,2.9],[-6,-1,3.3],[5,5,2.5]]
 function clear(x,z,r,wood){
   for(const base of map.bases){
     const dx=x-base.x,dz=z-base.z
     if(Math.abs(dx)>33||Math.abs(dz)>23)continue
     const ax=dx*(base.x>size/2?-1:1)
     if(fort){
       if(Math.abs(ax-18.4)<r+(wood?4.7:3.2)&&Math.abs(dz+2)<16+r)return false
       if(base===map.bases[0]&&ax>17&&ax<29.5+r&&Math.abs(dz+2)<8.7+r)return false
     }
     if(town.some(([a,b,w])=>(a-dx)**2+(b-dz)**2<(w+r+(wood?.86:.22))**2))return false
   }
   for(const [a,b,w] of map.routes){
     let dx=b.x-a.x,dz=b.z-a.z
     const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
     if((x-a.x-dx*t)**2+(z-a.z-dz*t)**2<(w+r+.12)**2)return false
   }
   return !map.bridges.some(v=>Math.abs(z-v)<3.15+r&&Math.abs(x-map.river(v))<map.half(v)+9+r)
 }
 // Keep the 2.05 m fishing path clear on large maps, even at tight bends.
 const landings=(map.lakes||[]).flatMap(lake=>lake.berths)
 const bankClearance=mapScale>=3?3.6:map.lakes?.length?2.45:1.6
 function add(type,x,z,r,amount,forced=false){
 if(x<1||z<1||x>size-1||z>size-1||Math.abs(x-map.river(z))<map.half(z)+r+bankClearance||(!forced&&map.bases.some(b=>dist(b,{x,z})<18+r)))return
 for(const volcano of volcanoes)if((x-volcano.x)**2+(z-volcano.z)**2<(volcano.r+r+(type==='wood'?5:.5))**2)return
 if(landings.some(q=>(q.x-x)**2+(q.z-z)**2<(r+6.05)**2))return
 const key=(Math.floor(z/5)+1)*stride+Math.floor(x/5)+1
 for(const offset of neighbours){
   const cell=cells[key+offset]
   if(cell)for(const v of cell)if((v.x-x)**2+(v.z-z)**2<(v.r+r)**2*.81)return
 }
 if(modern&&!clear(x,z,r,type==='wood'))return
 const node={kind:'node',id:a.length+1,x,z,r,type,amount,max:amount}
 a.push(node)
 if(!cells[key])cells[key]=[]
 cells[key].push(node)
 }
 const tree=(x,z,force)=>(map.biome!=='crag'||Math.abs(x-map.river(z))>map.half(z)+5.6)&&add('wood',x,z,.77+rnd()*.51,135,force)
 for(let b of map.bases){
 const supplies=modern?[['stone',-11.4,11.8,2],['gold',11.3,11.9,2],['iron',-2.4,-14.25,2],['food',-3,12,1.55],['food',-6,13,1.52],['stone',-10.8,15.8,1.78],['gold',10.7,15.9,1.7],['iron',.28,-17,1.45]]:[['stone',-14,10,2],['gold',13,11,2],['iron',-3,-14,2],['food',-3,12,1.55],['food',-6,13,1.52],['stone',-18,8,2],['gold',16,13,1.5],['iron',0,-16,1.45]]
 for(let [t,x,z,r] of supplies)add(t,b.x+x,b.z+z,r,t==='food'?350:1200,true)
 const groves=modern?[[-17,-15],[8,-16],[2,19],[-20*(b.x>size/2?-1:1),5]]:[[-16,-8],[17,0],[6,16],[11,-15]]
 for(let [x,z] of groves)for(let k=0;k<(reg&&map.biome==='steppe'?13:23);k++)tree(b.x+x+(rnd()-.5)*8,b.z+z+(rnd()-.5)*6,true)
 }
 if(reg)for(const z of map.bridges)for(const d of [-1,1]){
   const x=map.river(z)+d*(map.half(z)+6)
   add('gold',x,z+6*d,1.92,1700)
   add(map.biome==='delta'?'food':'iron',x+2*d,z-6*d,1.7,1250)
 }
 for(const volcano of volcanoes){
   // Rich deposits on the outer rim reward a detour without blocking
   // construction or covering the sheltered approaches from the south.
   const {x,z,r}=volcano
   for(const side of [-1,1]){
     const ore=side<0?'iron':'gold'
     add(ore,x+(r+3)*side,z-1,2.1,2200)
     add(ore,x+(r+4)*side,z+3,1.9,1800)
     for(let j=0;j<20;j++)tree(x+side*(r*.69+rnd()*9),z-r*.94-rnd()*7)
   }
 }
 // Scatter large-map sites across shuffled cells. Shuffling breaks up repeating
 // ore types and prevents the special groves from clustering in a single corner.
 function sites(count){
   if(mapScale!==10)return
   const side=Math.ceil(Math.sqrt(count)),span=(size-16)/side
   const cells=Array.from({length:side*side},(_,i)=>i)
   for(let i=cells.length-1;i>0;i--){
     const j=Math.floor(rnd()*(i+1)),v=cells[j]
     cells[j]=cells[i];cells[i]=v
   }
   return i=>[8+(cells[i]%side+rnd())*span,8+(Math.floor(cells[i]/side)+rnd())*span]
 }
 const veins=Math.round((reg?.veins||45)*mapScale**1.45)
 const mineSite=sites(veins)
 for(let k=0;k<veins;k++){
 let t=['stone','gold','iron','food'][k%4]
 const [x,z]=mineSite?mineSite(k):[4+rnd()*(size-8),4+rnd()*(size-8)]
 if(reg&&k%5===0)t=map.biome==='alpine'||map.biome==='crag'?'stone':map.biome==='steppe'?'iron':'food'
 for(let j=0;j<4;j++)add(t,x+rnd()*6,z+rnd()*6,t==='food'?1.4:1.42+rnd(),t==='food'?450:1400)
 }
 const woods=Math.round((reg?.trees||(map.biome==='oasis'?30:65))*mapScale**.91)
 const groveSite=sites(woods)
 // Limit each stand instead of dropping the last ones. Reserve space for
 // the broken tree line and keep serialized worlds within local storage.
 const perStand=mapScale===10?Math.floor((13200-a.length)/woods):Infinity
 for(let k=0;k<woods;k++){
 const limit=a.length+perStand
 let [x,z]=groveSite?groveSite(k):[rnd()*size,rnd()*size]
 if(map.biome==='delta'&&k%2)x=map.river(z)+(k%4===1?-1:1)*(map.half(z)+8)
 if(map.biome==='alpine'&&k%3===0)x=k%2?7:size-7
 // The long oak belts leave the middle pasture clear, and pines shelter in
 // pockets along the two high cliffs rather than rooting in coastal sand.
 if(map.biome==='weald'&&k%3)x=(k%2?34:110)*mapScale+Math.sin(z*.074)*13*mapScale+(rnd()-.5)*16
 if(map.biome==='crag'&&k%2)x=k%4===1?10:size-10
 if(map.biome==='sakura'&&k%3===0){
   const angle=rnd()*Math.PI,c=Math.cos(angle),s=Math.sin(angle)
   for(let j=-3;j<=3;j++)for(let row=-2;row<=2&&a.length<limit;row++)tree(x+3.33*j*c+3.5*row*s+rnd()*.58,z-3.33*j*s+3.5*row*c+rnd()*.58)
 }else for(let j=0;j<60&&a.length<limit;j++)tree(x+(rnd()+rnd()-1)*(map.biome==='steppe'?6:11),z+(rnd()+rnd()-1)*10)
 }
 // Broken wooded slopes outside the lava field frame the crater, with
 // gaps between stands to reach the ore and evacuate in every direction.
 for(const volcano of volcanoes){
   const {x,z,r}=volcano
   for(const angle of [2.78,3.43,4.38,4.98,5.86,.27,.68]){
    const dx=(r+10)*Math.cos(angle),dz=(r+10)*Math.sin(angle)
    for(let n=0;n<18;n++)tree(x+dx+(rnd()-.5)*8,z+dz+(rnd()-.5)*7.5)
   }
 }
 return a
}
