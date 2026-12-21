// The visual radius includes eaves, forecourts and mill sails. The ground
// radius reserves space for the actual walls, fences and working yard.
// Dimensions are in metres, independent of the legacy selection radii.
//                        drawing   ground
const sizes={
 'Sun oracle':[4.5,4.18],
 'Hall of Glory':[5.25,4.95],
 'Main building / Manor':[6.35,5.9],
 'House (plot)':          [3.69,3.54],
 'Storehouse':            [4.57,4.22],
 'Granary':               [4.54,4.2],
 'Market':                [4.63,4.34],
 'Trading post':          [4.82,4.34],
 'Hitching post':         [2.26,2.1],
 'Farm field':            [4.94,4.35],
 'Mill':                  [4.37,2.46],
 'Bakery':                [4.42,4.08],
 'Lumber camp':           [4.51,4.23],
 'Sawpit':                [4.5,4.23],
 "Woodcutter's lodge":    [4.5,4.23],
 'Quarry':                [4.53,4.17],
 'Mine':                  [4.57,4.12],
 'Bloomery':              [4.51,4.12],
 'Hunting camp':          [4.5,4.23],
 'Fishing hut':           [4.76,4.31],
 'Sheep farm':            [4.72,4.48],
 'Weaver':                [4.42,4.05],
 'Tailor':                [4.42,4.05],
 'Tannery':               [4.48,4.14],
 'Cobbler':               [4.42,4.05],
 'Malthouse':             [4.5,4.15],
 'Brewery':               [4.63,4.25],
 'Tavern':                [4.66,4.27],
 'Barracks':              [4.92,4.76],
 'Archery range':         [4.78,4.59],
 'Stable':                [5.08,4.76],
 'Siege workshop':        [4.84,4.49],
 'Dock':                  [5.41,4.94],
 'Forge (Smithy)':        [4.55,4.14],
 'Armoury':               [4.75,4.36],
 'Gem cutter':            [4.42,4.05],
 'Infirmary':             [4.62,4.29],
 'Temple / Church / Mosque':[5.95,5.36],
 'Burial ground':         [4.02,3.66],
 'Burning pit':           [3.93,3.3],
 'Apothecary':            [4.45,4.1],
 'Scholarium':            [5.82,5.28],
 'Mercenary house':       [4.7,4.34],
 'Sacred site':           [4.62,4.02],
 'Outpost':               [2.45,2.0],
 'Tower':                 [3.33,2.64],
 'Royal refuge':          [3.6,3.2],
 'Castle':                [7.54,6.85],
 'Star fort':             [8.14,7.53],
 'Watchtower':            [2.09,1.93],
 'Village hall':          [5.79,5.24],
 'Military academy':      [5.6,5.18],
 'Horse pasture':         [5.18,4.99],
 'Lighthouse':            [5.48,4.96],
 'Courthouse':            [4.79,4.44],
 'Coal yard':             [5.15,4.77],
 'Steamworks':            [5.83,5.25],
 'Rail depot':            [6.39,5.93],
 'Power station':         [6.23,5.72],
 'Telegraph office':      [4.46,4.12],
 'Field hospital':        [5.35,4.99],
 'Forum Maximus':         [6.27,5.64],
 'Grand Aqueduct':        [6.31,5.73],
 'Great Basilica':        [6.58,5.97],
 'Imperial Barracks':     [6.15,5.72],
 'Stone Keep':            [7.64,6.88],
 'Plague Hospice':        [6.1,5.54],
 'Academy of Arts':       [6.34,5.79],
 'Grand Arsenal':         [6.49,5.91],
 'Imperial Arsenal':      [6.49,5.91],
 'Admiralty':             [6.29,5.71],
 'Grand Palace':          [6.87,6.22],
 'Hall of Heroes':        [6.47,5.9],
 'Great Exhibition':      [7.54,6.99],
 'Royal Foundry':         [6.72,6.11],
 'Beacon Tower':          [6.75,6.14],
 'World Assembly':        [7.83,7.23],
 'Cathedral':             [6.56,5.95],
 'Tower Keep':            [7.59,6.82],
 'Imperial Forge':        [4.89,4.52],
 'Stud Farm':             [5.53,5.14],
 'Wooden Kremlin':        [7.34,7.02],
 'Rada Hall':[5.3,4.92],
 'Cannon Foundry':[5.3,5.02],
 'Pokrova Cathedral':[6.3,5.9],
 'Sich fortress':         [7.78,6.55],
 'Stone Kremlin':         [7.63,7.03],
 'Great Temple':          [6.3,5.75],
 'Royal Road station':    [4.96,4.55],
 'House of Wisdom':       [6.13,5.58],
 'Stepwell':              [5.17,4.69],
 'Thing assembly hall':   [5.36,5.05],
 'Stone donjon':          [7.46,6.89]
}
const bastion=[8.17,7.56],ring=[7.76,6.58],citadel=[7.54,6.94]
function dimensions(i){
 if(i.s==='castles'){
  if(/star|bastion|residenz/.test(i.x))return bastion
  if(/ringfort|motte|shell|sich|durg/.test(i.x))return ring
  return citadel
 }
 if(!i.s||i.s==='buildings'||i.s==='ubuild'||i.s==='monuments')return sizes[i.n]
}
// Fortifications are already authored at 1:1 and follow their own span rules.
export function buildingScale(i){
 const size=dimensions(i)
 return size&&i.radius>0?size[0]/i.radius:1
}
export function footprint(i){
 return dimensions(i)?.[1]??i.radius
}

// A worker's hat is 1.84 rig units high. With the common map transform the
// worker stands 1.36 high beneath a 1.69 house lintel, and an armoured man
// stands 1.47. Apply once to the complete rig, including tack and weapons.
// Simulation radii, gathering ranges, route clearance and saves stay intact.
export const horseScale=.74
export const wildlifeScale=species=>species==='deer' ? .77 : species==='sheep' ? .68 : 1
export const rungPitch=.306*horseScale
export function unitScale(i,u){
 if(i.ship)return 1 // hulls and oars are already fitted to docks and channels
 if(i.siege)return (i.n==='Siege tower'||i.n==='Ladder') ? .81 : .84
 if(i.i==='wagon')return .79
 if(i.i==='ox')return .78
 // Norse champions carry a larger sculpt. Retain their distinctive build
 // without making the horses change size when a new rider takes the saddle.
 if(u?.viking==='berserk')return u.riding?horseScale/1.15:.695
 if(u?.viking==='carl')return u.riding?horseScale/1.13:.706
 if(u?.viking==='hird')return u.riding?horseScale/1.095:.72
 if(u?.viking==='knight')return u.riding!==false?horseScale/1.055:.73
 return horseScale
}
// Heights use the helmet, canopy, or mast. A lance held overhead is not
// part of the selection volume. A target stays selectable during a swing.
const canopy={'Ladder':5.65,'Siege tower':7.01,'Mantlet':4.36,'Trebuchet':4.15,'War wagon':3.87,
 'Steam howitzer':2.03,'Heavy howitzer':2.34}
const mast={'Fishing boat':2.76,'Fire raft':1.77,'Ironclad':2.59,'Armoured cruiser':3.78,
 'Longship':4.32,'Carrack':5.97,'Galleass':5.97,'Galleon':5.97,'Frigate':5.97}
export function unitHeight(i,u){
 if(i.ship)return u.viking==='knarr'?3.25:u.viking==='demo'?3.84:u.viking?4.7:mast[i.n]||4.57
 if(i.siege)return (canopy[i.n]||2.69)*unitScale(i,u)
 if(i.i==='ox')return 1.62*unitScale(i,u)
 if(i.i==='wagon')return 1.95*unitScale(i,u)
 if(i.i==='elephant')return 3.52*horseScale
 if(i.i==='camel')return 3.18*horseScale
 const rider=u.riding??(i.horse||i.i==='horse')
 return horseScale*(rider?2.84:i.artKey==='hero'?2.29:i.civ?1.87:2.06)
}
export function unitSpan(i,u){
 if(i.ship)return u.viking==='knarr'||u.viking==='demo'?2.4:i.role==='fishing'||i.n==='Fire raft'?1.9:mast[i.n]===5.97?4.1:3.26
 if(i.siege||i.i==='wagon')return 1.55
 if(i.i==='elephant')return 1.49
 return (u.riding??(i.horse||i.i==='horse'))||i.i==='ox'?1.02:.51
}

// A free city's smaller plots narrow the street frontage. Avoid reducing
// doorway clearance in the same proportion. Leave the mill sails circular.
export function storeyHeightFactor(i,u){
 const plot=u.townScale
 if(!(plot<1)||!plot||i.title==='Mill'||i.title==='Farm'||i.civic==='fountain')return 1
 const floor=i.title==='Temple' ? .673 : i.title==='House' ? .983 : i.civic ? .935 : .91
 return Math.max(1,floor/plot)
}

// Camera bounds are independent of collision and hit testing. The first
// frame and the canvas renderer do not have a WebGL mesh to measure.
// These are upper storeys, vanes and finials in metres at the authored size.
const silhouette={
 'Watchtower':8.5, 'Tower':12.2, 'Outpost':10.3, 'Mill':8.9,
 'Gate / postern':7.5, 'Palisade gate':5.3, 'Wall tower':6.2,
 'Royal refuge':6.2, 'Castle':11.4, 'Main building / Manor':9.9, 'Village hall':13.3,
 'Scholarium':13.3, 'Temple / Church / Mosque':10.6, 'Lighthouse':10,
 'Armoury':7.7, 'Siege workshop':7.8, 'Mercenary house':7.6,
 'Courthouse':7.2, 'Rail depot':9.5, 'Power station':9.4
}
// Right-hand pennants project past their support. Include the rotating
// silhouette in camera framing only, leaving lots and collision unchanged.
const flagRadius={'Watchtower':3.8,'Tower':5.8,'Outpost':4.5,'Wall tower':3.3}
export function cameraExtent(i,v,height){
 let r=Math.max(v.r||.5,(v.span||0)/2),h=height
 if(v.kind==='b'){
  // Keep the entire swept disc of a turning mill inside the frame.
  const scale=v.townScale||1
  if(v.stronghold){r=Math.max(r,7);h=Math.max(h,13)}
  else if(v.keep){r=6.55;h=Math.max(h,10.2)}
  else if(!v.village){
   r=Math.max(r,i.radius*buildingScale(i)*scale,(flagRadius[i.n]||0)*scale)
   const top=silhouette[i.n]||(i.n==='Market'&&v.era>1?8.7:0)
   h=Math.max(h,top*scale*storeyHeightFactor(i,v))
  }
  if(v.emplacement)h=Math.max(h,6)
 }else if(v.kind==='u'){
  r=Math.max(r,unitSpan(i,v))
  // Leave room above helmets for raised weapons and below mounted feet.
  if(!i.siege&&!i.ship)h+=.52
 }else if(v.kind==='horse')r=Math.max(r,1.08)
 else if(v.type==='wood')h=Math.max(h,4*r)
 return {r,h}
}
