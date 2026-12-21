import {Group} from 'three'
import {B,items} from './world.js'
import {hasSpringald,stonePart} from './stone-combat.js'
import {engineModel} from './engine-model.js'
import {fortModel} from './fortmodel.js'

// Both renderers preview the finished section. A refit retains the original
// era and existing weapon. Never copy the old defence's socket or elevation.
export function previewBay(s,line){
 const part=line?.parts?.[0]
 if(!part||!stonePart(items[part.def]))return
 const before=line.refit!=null?s.index.get(line.refit):null
 const sample={...part,team:0,kind:'b',hp:1,max:1,era:before?.era||s.players[0].era,open:part.def===B[45].id?1:0}
 if(before?.emplacement){
  const {emplacement,ammo,batteryYaw,batteryAt}=before
  Object.assign(sample,{emplacement,ammo,batteryYaw,batteryAt})
 }
 return sample
}

// A dragged curtain reuses a nominal bay. A gate or tower needs the exact
// span to preserve the passage, circular drum and weapon during a refit.
const authoredSpan=bay=>bay.def===B[44].id?5.6:bay.span
export const previewKey=bay=>[bay.def,bay.era,authoredSpan(bay),bay.emplacement,bay.ammo].join('/')
export function stoneGhost(bay,player){
 const width=authoredSpan(bay),group=new Group(),first=new Group()
 const battery=bay.emplacement||hasSpringald(bay)?engineModel(bay,player.color):null
 const section=fortModel(items[bay.def],bay.era,player.nation,player.color,width,false,!!battery)
 first.add(section)
 if(battery)first.add(battery)
 group.add(first)
 group.userData.layout=(parts,sample,ground,t,wind,snow,rain)=>{
  if(sample.open)section.userData.tick(t,wind,snow,rain,sample.open)
  battery?.userData.tick(t,wind,snow,rain,sample)
  // Only a curtain has multiple bays. Its clones share the first mesh
  // and do not hold additional references to the geometry cache.
  while(group.children.length<parts.length)group.add(first.clone())
  for(const [k,obj] of group.children.entries()){
   const part=parts[k]
   obj.visible=!!part
   if(!part)continue
   obj.position.set(part.x,ground(part.x,part.z)+.035,part.z)
   obj.rotation.y=part.angle
   obj.scale.x=part.span/width
  }
 }
 group.userData.dispose=()=>{
  section.userData.dispose()
  battery?.userData.dispose()
 }
 return group
}
