// World imports this module while constructing the roster. Save IDs, rather
// than class names or icons, distinguish e.g. Mira, slingers and bayonets
// from melee fighters, javelin skirmishers and demolition teams.
const shot=(family,attack,cycle,wind,train,fee)=>({family,attack,cycle,wind,train,fee})
const roster={
 // The range's main line. Training uses the same raw seconds as world.js.
 43:shot('bow',       7,1.4,.5,18,{food:40,wood:30}),
 44:shot('bow',       9,1.5,.5,24,{food:100,wood:34,gold:10}),
 45:shot('crossbow', 15,1.9,.4,24,{food:50,wood:32,iron:19}),
 46:shot('bow',      14,1.4,.5,24,{food:60,wood:50,gold:11}),
 47:shot('gun',      24,2.0,.6,28,{food:70,iron:30,gold:45}),
 48:shot('gun',      27,1.8,.5,26,{food:84,iron:36,gold:54}),
 574:shot('rifle',   39,1.6,.6,25,{food:105,iron:41,gold:60}),
 581:shot('rifle',   46,1.4,.5,24,{food:110,iron:42,gold:64}),
 // Regional levies, mounted specialists and the city guard.
 74:shot('bow',      11,1.4,.5,26,{food:40,wood:40,gold:10}),
 79:shot('gun',      26,1.9,.5,31,{food:60,iron:25,gold:55}),
 80:shot('bow',       9,1.5,.4,30,{food:90,wood:30,gold:20}),
 119:shot('gun',     25,1.8,.4,30,{food:120,iron:30,gold:90}),
 120:shot('gun',     30,2.4,.7,28,{food:80,iron:25,gold:45}),
 121:shot('rifle',   28,1.9,.6,28,{food:70,iron:20,gold:50}),
 134:shot('gun',     26,2.1,.6,28,{food:100,iron:30,gold:80}),
 140:shot('crossbow',18,2.0,.5,25,{food:60,wood:35,iron:25,gold:10}),
 149:shot('bow',      6,1.3,.4,16,{food:40,wood:25}),
 152:shot('bow',     11,1.3,.4,28,{food:110,wood:40,gold:50}),
 155:shot('bow',      7,1.4,.5,16,{food:40,wood:30}),
 159:shot('crossbow',20,2.3,.5,24,{food:50,wood:35,iron:20}),
 162:shot('bow',      5,1.4,.5,14,{food:25,wood:20}),
 181:shot('bow',      8,1.5,.5,18,{food:40,wood:30,gold:10}),
 184:shot('bow',      9,1.4,.4,24,{food:90,wood:40,gold:20}),
 185:shot('sling',    6,1.2,.4,14,{food:35,stone:10}),
 609:shot('crossbow',23,2.2,.5,30,{food:58,wood:35,iron:25,gold:18}),
 618:shot('bow',      10*1.20,1.5,.5,26,{food:60,wood:35,iron:12}),
 // Mercenaries bring their own equipment and are hired for gold alone.
 129:shot('bow',      9,1.3,.4,22,{gold:160}),
 130:shot('crossbow',18,1.9,.4,22,{gold:150}),
 141:shot('bow',      8,1.3,.4,20,{gold:120}),
 // Carbines, infantry rifles and mounted dragoons.
 573:shot('rifle',   33,1.4,.4,18,{food:95,iron:30,gold:40}),
 575:shot('rifle',   41,1.6,.5,24,{food:135,iron:48,gold:64}),
 576:shot('rifle',   52,1.9,.5,27,{food:155,iron:57,gold:76}),
 580:shot('rifle',   40,1.3,.4,18,{food:105,iron:30,gold:40}),
 582:shot('rifle',   48,1.5,.5,24,{food:145,iron:48,gold:64}),
 // Mira deploys with the other heroes, outside the training economy.
 597:shot('bow',     24,1.4,.5)
}

export function rangedFamily(i,u){
 if(!i||i.ship||i.siege||i.civ||u?.kind&&u.kind!=='u')return null
 if(u?.viking&&u.viking!=='bow'&&u.viking!=='skane')return null
 return roster[i.id]?.family||null
}

const counters={
 bow:['Light infantry',1.65],crossbow:['Heavy troops',1.55],
 gun:['Heavy troops',1.35],rifle:['Ranged troops',1.25],sling:['Light infantry',1.35]
}
for(const pair of Object.values(counters))Object.freeze(pair)
export const rangedCounter=family=>counters[family]||['Standard',1]
function favoured(family,j,v){
 if(!j||j.ship||j.civ||j.siege||v?.kind&&v.kind!=='u')return false
 if(family==='bow'||family==='sling')return j.role==='light-inf'
 if(family==='crossbow'||family==='gun')return j.role?.startsWith('heavy')||j.role==='elephant'||v?.armor>=5
 return family==='rifle'&&!!rangedFamily(j,v)
}
export const rangedMatchup=(family,j,v)=>favoured(family,j,v)?counters[family][1]:1
// A virtual reduction in target distance. Never extend the acquisition radius.
export const rangedPriority=(family,j,v)=>!favoured(family,j,v)?0:family==='crossbow'?4:family==='rifle'?2.5:3

// Keep the codex, recruitment queue and combat on the same data. The older
// reference descriptions included abilities that were never simulated.
const notes={
 43:'A quick bow made from local timber. Pick off light infantry behind a screen of shields.',
 44:'Mobile bowmen. Flank light infantry and withdraw before cavalry can close.',
 45:'Steel prods release a powerful bolt. Focus armoured enemies while the front line holds.',
 46:'A fast draw and steady rate of fire punish exposed light infantry.',
 47:'Heavy shot punches through armour. Protect the gun line during each long reload.',
 48:'Drilled musketeers reload faster than arquebusiers and excel against heavy troops.',
 74:'English longbowmen have exceptional reach. Engage light infantry at a distance.',
 79:'Heavy shot and a deliberate reload. Use cover between volleys.',
 80:'Camels carry mobile archers who can chase down exposed light infantry.',
 119:'Mounted gunners. Fire on heavy troops from the flank.',
 120:'A powerful short-range gun with a long reload. Best against heavy armour.',
 121:'Long rifle for picking off enemy shooters from a distance.',
 129:'A hired bow with a quick draw. Particularly effective against light infantry.',
 130:'Mercenary crossbowmen bring their own steel and target heavy troops.',
 134:'A mounted gun crew with enough mobility to outflank heavy troops.',
 140:'Armoured crossbowmen trade fire with enemy troops from behind tall shields.',
 141:'Fast-firing mercenary archers who excel against light infantry.',
 149:'An economical levy with long reach and a quick draw.',
 152:'Armoured riders with fast bows. Use their speed to harass light infantry.',
 155:'Coastal archers trained quickly with food and timber.',
 159:'A heavy crossbow hits hard but takes longer to reload.',
 162:'An inexpensive levy for supporting foot soldiers with massed volleys.',
 181:'Island archers combine long reach and a strong draw.',
 184:'Mounted archers with a quick draw and the speed to outflank enemy lines.',
 185:'Slingers use stone instead of timber. Rapid shots wear down light infantry.'
}
// The national archers take their reach from the longest ordinary bow,
// including its home nation's passive. Store that distance in world metres
// so neither map scaling nor England's passive is applied a second time.
export const bowScale=(i,nation)=>i.role==='archer'&&nation==='England'&&!i.extraReach?1.15:1
export const unitReach=i=>i.worldReach??(parseFloat(i.m.Range)||1)*.59
export function balanceRanged(items){
 const standard=Math.max(...items.filter(i=>!i.extraReach&&rangedFamily(i)==='bow')
  .map(i=>unitReach(i)*bowScale(i,i.k)))

 for(const i of items){
  const q=roster[i.id]
  if(!q?.fee)continue
  const [label,mult]=rangedCounter(q.family)
  if(i.extraReach){
   i.worldReach=standard+i.extraReach
   i.m.Range=i.worldReach.toFixed(1)+' m'
  }
  const type=q.family==='sling'?'blunt':q.family==='gun'||q.family==='rifle'?'pierce (gunpowder)':'pierce'
  i.m.Attack=q.attack+' '+type+' / '+q.cycle+' s'
  i.m['Strong vs']=label+' ×'+mult
  if(i.m['Weak vs'])i.m['Weak vs']=i.role==='archer'?'Cavalry, rifle fire':'Rifle fire'
  if(notes[i.id]){
   i.t=notes[i.id]
   if(i.m.Function)i.m.Function=i.t
  }
  i.fee={...q.fee}
  i.m.Cost=Object.entries(i.fee).map(([k,n])=>n+' '+k).join(', ')
  i.m.Train=q.train+' s'
  i.seconds=Math.max(2,Math.round(q.train*.28))
 }
}

// Each drill belongs to the soldier's current era, not the realm's highest
// unlock. An unmodernized bowman therefore retains the drill he trained with.
const drill=(name,icon,color,time,cd,info,mods)=>({name,icon,color,time,cd,info,mods})
const drills=[
 null,
 drill('Steady Aim','bow','#ffdc90',10,26,'Gain 20% range and 15% damage.',{reach:1.2,damage:1.15}),
 drill('Fire Arrows','flame','#ff9965',8,30,'Ignite buildings. Units burn for 2 HP/s for 4 s. Hits refresh the burn.',{fire:4}),
 drill('Bodkin Volley','spear','#b8e4ff',10,32,'Bypass 70% of armour and deal 12% more damage.',{pierce:.7,damage:1.12}),
 drill('Pinning Shot','boot','#a8f4d0',8,32,'Gain 15% range. Hits slow enemies by 35% for 3 s.',{reach:1.15,slow:3}),
 drill('Powder Charge','flask','#ffb260',8,34,'Deal 20% more damage and ignite buildings. Units burn for 2 HP/s for 6 s. Hits refresh the burn.',{fire:6,damage:1.2}),
 drill('Rolling Volley','musket','#ffda86',10,36,'Reduce draw time and the full firing cycle by 30%.',{pace:.7}),
 drill('Rifled Shot','gear','#9dd6ff',10,36,'Gain 25% range and bypass 55% of armour.',{reach:1.25,pierce:.55}),
 drill('Deadeye','star','#f8eabd',9,38,'Gain 35% damage and 15% range.',{damage:1.35,reach:1.15})
]
for(let era=1;era<drills.length;era++){
 drills[era].era=era
 Object.freeze(drills[era].mods)
 Object.freeze(drills[era])
}
const epoch=(i,u)=>u?.era||i.e||i.req||1
export function rangedSkill(i,u){
 if(!rangedFamily(i,u))return null
 return drills[epoch(i,u)]||null
}

// The caller checks ownership and membership in the live world, then applies
// this patch once. Use simulation time for both fields so saves and pauses
// preserve the remaining duration. A change of era never resets the cooldown.
export function rangedOrder(i,u,now){
 if(u?.kind!=='u'||u.def!==i?.id||!(u.hp>0)||!(u.atk>0)||!(u.range>4)||u.dead||u.gone||
    u.hidden||u.embarked||u.onboard||u.fall||u.up||u.occupation||u.post&&u.phase!=='watch'||
    !Number.isFinite(now)||u.aimReady>now||u.aimUntil>now)return null
 const d=rangedSkill(i,u)
 return d?{aimEra:d.era,aimUntil:now+d.time,aimReady:now+d.cd}:null
}

// These numbers are queried every simulation tick. Cache immutable profiles
// so checking reach and draw time does not allocate per soldier or target.
function bonuses(q,d){
 const {pace=1,damage=1,reach=1,pierce=0,fire=0,slow=0}=d?.mods||{}
 return Object.freeze({active:!!d,wind:q.wind*pace,cycle:q.cycle*pace,damage,reach,pierce,fire,slow})
}
for(const q of Object.values(roster))q.bonuses=drills.map(d=>bonuses(q,d))
export function rangedBonuses(i,u,now){
 if(!rangedFamily(i,u))return null
 const q=roster[i.id]
 if(!q)return null
 const era=u?.aimUntil>now&&u.aimEra===epoch(i,u)?u.aimEra:0
 return q.bonuses[era]||q.bonuses[0]
}
