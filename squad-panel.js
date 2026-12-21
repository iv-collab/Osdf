import {armySelection} from './group-training.js'
import {pointsLeft} from './talents.js'
import {items} from './world.js'
import {collector,canPack,bagSize} from './treasure.js'
import {ico,button,esc} from './ui.js'
import {readyFor,missingRole,sweepRadius} from './squad-orders.js'
import {describeFighter} from './combat.js'

const options=[
 ['attack','battle','Attack','Target an enemy or advance to a position.'],
 ['move','target','Move','March to a point in formation.'],
 ['loot','bag','Loot area',`Collect gear, gold and materials within ${sweepRadius} m of a point.`],
 ['hold','shield','Hold ground','Defend your position without pursuit.'],
 ['gather','grain','Gather','Choose a resource, fish or livestock.'],
 ['assist','hammer','Assist','Build, repair or douse a friendly structure.'],
 ['healGroup','medicross','Treat','Send medics to wounded companions in this group.'],
 ['stop','stop','Stop','Cancel orders and clear selection. Triple-tap one unit to stop only that unit.']
]
export const prompts={
 loot:'Loot · Choose a bag, body or area ('+sweepRadius+' m)',
 assist:'Assist · Choose a building site or damaged structure',
 gather:'Gather · Choose a resource or animal'
}
const attackViews=new WeakMap()
const power=n=>Number(n.toFixed(1))

function attackReport(s,group){
 const armed=new Set(readyFor(s,group,'attack')),classes=new Map()
 let base=0,equipped=0
 for(const u of group){
  const fighter=describeFighter(s,u),active=armed.has(u)
  if(active){base+=u.atk;equipped+=fighter.power}
  // Split equipment variants inside a class so one elite bow never
  // changes the displayed reach or damage of every ordinary archer.
  const {kind,reach,timing,armour,edge}=fighter
  const key=[u.def,active,kind,power(u.atk||0),power(fighter.power),reach,timing,armour,edge].join('|')
  if(!classes.has(key))classes.set(key,{...fighter,def:u.def,active,base:u.atk,count:0})
  classes.get(key).count++
 }
 const rows=[...classes.values()].map(({def,count,active,kind,base,power:hit,reach,timing,armour,edge})=>{
  const style=kind==='Support'?'Support only':active?kind:'Unavailable'
  return `<div class="sqFighter">
   <div><b>${count} × ${esc(items[def].title)}</b><span>${style}</span></div>
   ${active?`<p><b>${power(base)} → ${power(hit)}</b> attack · ${reach}</p><p>${timing}</p>`:''}
   <p>Armour ${armour}${active&&edge?`<em>${esc(edge)}</em>`:''}</p>
  </div>`
 }).join('')
 const weather=s.w.rain?' −20%':s.w.kind==='Fog'?' −30%':s.w.kind==='Blizzard'?' −50%':''
 return `<div class="sqTotals">
   <div><b>${armed.size} of ${group.length}</b>can attack</div>
   <div><b>${power(base)} → ${power(equipped)}</b>base → equipped</div>
   <div><b>${esc(s.w.kind)}${weather}</b>ranged reach</div>
  </div>
  <div class="sqFighters">${rows}</div>`
}
function attackGuide(s,group){
 return `<details class="sqAttack">
  <summary>${ico('sword')}<b>Attack guide</b><span>Power, reach &amp; counters</span></summary>
  <div class="sqReport">${attackReport(s,group)}</div>
  <div class="sqRules">
   <p><b>Read the numbers.</b> The total counts one strike per ready fighter. Each row shows values per unit. Armour is melee / ranged. Wind changes reach by direction. Gear, rank and skills affect power. Target armour, auras and counters change the final hit.</p>
   <p><b>Focus fire.</b> Choose Attack, then a hostile unit or building. Only armed units can attack. Support units keep their orders. Embarked, falling or upgrading troops must finish first.</p>
   <p><b>Attack-move.</b> Choose Attack, then open ground. Troops engage nearby enemies en route. Armed villagers and rulers join the advance. Use Move to travel without seeking a fight.</p>
   <p><b>Timing.</b> The cycle includes the draw. Melee lands at release. Ranged shots take time to arrive. A wall can block melee or redirect a strike to the fortification.</p>
   <p><b>Towers and walls.</b> Completed armed towers automatically target one hostile unit at a time. They cannot chase or target buildings. Posted archers gain 3 m before weather effects. Defenders hold their posts when given a target.</p>
  </div>
 </details>`
}
export function refreshAttack(s,group,drawer){
 const guide=drawer.querySelector('.sqAttack')
 if(!guide)return
 if(!guide.open){attackViews.delete(guide);return}
 const previous=attackViews.get(guide)
 if(previous&&s.time>=previous.time&&s.time-previous.time<.5)return
 const html=attackReport(s,group)
 if(html!==previous?.html)guide.querySelector('.sqReport').innerHTML=html
 if(!previous)guide.scrollIntoView({block:'start',inline:'nearest'})
 attackViews.set(guide,{time:s.time,html})
}
export function squadPanel(s,group,pic,feedback=''){
 const names=new Set(group.map(u=>u.def)),packs=group.filter(canPack)
 const free=packs.reduce((tot,u)=>tot+Math.max(0,bagSize(u)-(u.bag?.length||0)),0)
 const injured=group.filter(u=>u.hp<u.max||u.sick>s.time||u.exposure).length
 const half=group.length===1
 const groupChips=[...names].map(id=>{
  const members=group.filter(u=>u.def===id),i=items[id]
  const label=esc(i.title)
  const count=members.length
  return `<button type="button" class="sqRole" data-act="subset-${id}" aria-label="Select only ${label}" ${names.size>1?'':'disabled'}>${pic(i)}<span>${label}</span><b>${count}</b></button>`
 }).join('')
 const orders=options.map(([kind,icon,name,hint])=>{
  const n=readyFor(s,group,kind).length
  return `<button type="button" class="sqAction" data-act="${kind}" ${n?'':'disabled'}>
    ${ico(icon)}<span><b>${name}</b><small>${n?hint:missingRole[kind]}</small></span><i aria-label="${n} eligible">${n||'–'}</i></button>`
 }).join('')
 const army=armySelection(s,s.players[0]),everyone=new Set(group)
 const full=army.length===everyone.size&&army.every(u=>everyone.has(u))
 const enabled=packs.filter(u=>u.autoEquip).length,points=packs.reduce((n,u)=>n+pointsLeft(u),0)
 const field=packs.filter(collector),picking=field.filter(u=>u.autoCollect!==false).length
 const pickup=field.length?`<button type="button" data-act="autoCollect" aria-pressed="${picking===field.length?true:picking?'mixed':false}"><i></i><span>Auto-loot · 3 m<small>${picking} of ${field.length} on</small></span></button>`:''
 const training=packs.length?`<div class="sqPrep">
   <button type="button" data-act="trainGroup">${ico('star')}<span>Upgrade skills<small>${points} points available</small></span></button>
   <button type="button" data-act="fitGroup">${ico('shield')}<span>Auto-fit all<small>${packs.length} field bag${packs.length===1?'':'s'}</small></span></button>
   <button type="button" data-act="lootGroup" aria-pressed="${enabled===packs.length?true:enabled?'mixed':false}"><i></i><span>Auto-equip<small>${enabled} of ${packs.length} on</small></span></button>
   ${pickup}
  </div><div class="sqFeedback" role="status">${feedback?esc(feedback):'Each unit uses its own skill points and gear.'}</div>`:''
 const title=half?'Unit orders':'Group orders'
 return `<section class="sqContent">
 <header><span>${ico('banner')}</span><div><h2>${title}</h2><p>${group.length} selected &nbsp; · &nbsp; ${injured} wounded &nbsp; · &nbsp; ${free} free bag slots</p></div>
 ${button('cancel',ico('close'),'sqExit','Close orders')}</header>
 <main>
 <div class="sqHeading"><b>Company</b><button type="button" class="sqAll" data-act="allArmy" title="Include wall defenders · Ctrl + A" ${full||!army.length?'disabled':''}>${ico('battle')}${full?'Entire army':'Select entire army'} · ${army.length}</button></div>
 <nav>${groupChips}</nav>
 ${training}
 <div class="sqHeading"><b>Commands</b><span>Count shows eligible units</span></div>
 <div class="sqGrid">${orders}</div>
 ${attackGuide(s,group)}
 </main>
 <footer>
 ${button('people',ico('people')+'People','sqTool')}
 ${button('form',ico('banner')+'Formation','sqTool')}
 ${readyFor(s,group,'assist').length?button('build',ico('hammer')+'Build','sqTool'):''}
 ${packs.length?button('pack',ico('bag')+'Bags','sqTool'):''}
 </footer>
 </section>`
}

// Draw the same ground radius tested by the simulation. Small markers
// identify each recoverable cache even if the outer ring is off screen.
export function markSweep(s,scene,canvas,point){
 if(!point)return
 const ctx=canvas.getContext('2d')
 ctx.save()
 ctx.beginPath()
 for(let n=0;n<=100;n++){
  const a=2*Math.PI*n/100
  const p=scene.project(Math.max(0,Math.min(s.map.size,point.x+Math.sin(a)*sweepRadius)),Math.max(0,Math.min(s.map.size,point.z+Math.cos(a)*sweepRadius)),.08)
  ctx.lineTo(p.x,p.y)
 }
 ctx.closePath();ctx.strokeStyle='#15141b99';ctx.lineWidth=3.25;ctx.stroke()
 ctx.setLineDash([6,6]);ctx.strokeStyle='#ffc777';ctx.lineWidth=1.6;ctx.stroke();ctx.setLineDash([])
 for(const v of s.things.concat(s.drops||[])){
  if((v.kind!=='corpse'&&v.kind!=='drop')||v.gone||!(v.spoils?.length||v.loot||v.reagents)||Math.hypot(v.x-point.x,v.z-point.z)>sweepRadius)continue
  const t=scene.project(v.x,v.z,.68)
  ctx.beginPath();ctx.arc(t.x,t.y,11,0,Math.PI*2);ctx.stroke()
 }
 ctx.restore()
}
