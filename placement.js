import {stoneKit,stonePart} from './stone-kit.js'
import {lotSize} from './lot-sizes.js'
import {isLine,isFort} from './walls.js'
import {B} from './world.js'
import {fee,fieldsNear,placeReason} from './sim.js'
import {esc} from './ui.js'
import {exposed} from './caldera.js'

export function updateSite(s,ui,hud,pic,paused){
 const plan=ui.plan,p=s.players[0],root=hud.querySelector('.blueprint')
 root.hidden=!plan
 if(!plan)return
 const q=ui.point,linear=isLine(plan),many=ui.line?.parts?.length||1
 const cost=ui.line?.cost||fee(p,plan)
 const price=Object.keys(cost).filter(k=>cost[k]).map(k=>Math.ceil(cost[k])+' '+k).join(' · ')||'Free'
 const issue=ui.placed&&q?(isFort(plan)?ui.line?.issue:placeReason(s,p,plan,q.x,q.z,ui.angle)):''
 let hint=linear?(ui.start?'Tap the wall end':'Drag a line or tap the start'):'Tap the ground to preview'
 const hazard=ui.placed&&q&&!issue&&(ui.line?.parts||[q]).some(t=>exposed(s.map,t))
 if(ui.placed&&q){
  hint=issue||'Ready to build'
  if(!issue&&plan===B[7])hint=fieldsNear(s,{...q,team:0},B[8]).length?'Mill in range · +30% growth':'No mill within 10 m'
  if(!issue&&plan===B[8]){let n=fieldsNear(s,{...q,team:0},B[7]).length;hint=n+' farm'+(n===1?'':'s')+' within 10 m'}
  if(!issue&&linear)hint=ui.line.parts.reduce((sum,v)=>sum+v.span,0).toFixed(1)+' m · '+many+' section'+(many===1?'':'s')
 }
 if(!issue&&stoneKit(plan))hint=!ui.placed?'Choose a stone wall or an open end':ui.line?.refit?'Fit to wall · Keep guards':'Extend with a new section'
 if(hazard)hint='Lava zone · '+s.map.volcano.r+' m radius'
 const lot=lotSize(plan),grid=root.querySelector('[data-act=snapPlan]'),fit=root.querySelector('[data-act=fitPlan]')
 grid.hidden=fit.hidden=!lot
 grid.setAttribute('aria-pressed',ui.snap!==false)
 const label=ui.snap===false?'Free':'Grid'
 if(grid.textContent!==label)grid.textContent=label
 fit.disabled=!ui.placed||!q
 const rotate=root.querySelector('[data-act=rotatePlan]')
 rotate.hidden=!!ui.line?.refit
 const action=linear?(ui.flip?'Flipped':'Flip'):'Rotate'
 if(rotate.textContent!==action){rotate.textContent=action;rotate.dataset.tip=linear?'Reverse the ladder side':'Turn 45°';rotate.setAttribute('aria-label',rotate.dataset.tip)}
 root.querySelector('[data-act=resetLine]').hidden=!linear||!ui.start
 root.querySelector('.commit').disabled=!ui.placed||!q||!!issue
 const status=root.querySelector('.siteCost')
 if(!status.hasAttribute('aria-live'))status.setAttribute('aria-live','polite')
 const width=stonePart(plan)?(plan===B[51]?'3.9':'2.4')+' m wide':''
 const key=[plan.id,price,hint,paused].join('/')
 if(status.dataset.last!==key){
  status.dataset.last=key
  status.innerHTML=pic(plan)+'<div><b>'+esc(plan.title)+(lot?' <em>'+lot.w+' × '+lot.d+' m</em>':width?' <em>'+width+'</em>':'')+'</b><small>'+esc(price)+'</small></div><strong class="'+(issue||hazard?'blocked':ui.placed?'ready':'')+'">'+esc(hint)+(paused?' · Paused':'')+'</strong>'
 }
}
