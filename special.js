import {button,ico} from './ui.js'
import {specialHeader} from './special-top.js'
import {fieldStrip} from './full-panel.js'

// Reuse the phone controls so a change of layout cannot duplicate orders,
// detach the minimap or lose a resource update.
export function specialDock(hud,s,p,signal){
 const find=q=>hud.querySelector(q)
 const header=specialHeader(hud,s,p,signal)
 const foot=find('.pFoot')
 const supplies=find('.pStock'),pop=find('.pPop'),idle=find('.pIdle')
 const nation=find('#nameplate'),lenses=find('.pLenses')
 const restore=[supplies,pop,idle,nation,lenses].map(el=>{
  const mark=document.createComment(el.id||el.className)
  el.before(mark)
  return ()=>mark.after(el)
 })
 foot.insertAdjacentHTML('beforeend',
  '<section class="spOnly spSupplies"><header></header></section>'+
  '<div class="spOnly spStats">'+fieldStrip()+'</div>'+
  '<div class="spOnly spBoard"><div class="decks" hidden></div></div>')
 const entry=(id,icon,label,cls='')=>button(id,ico(icon)+'<span>'+label+'</span>','spOnly '+cls,label)
 find('.pTasks [data-act=phoneMore]').insertAdjacentHTML('beforebegin',
  entry('quickPlans','hammer','Plans','spPlans')+entry('council','people','Council','spWide')+
  entry('age','monument','Advance','spWide')+entry('codex','book','Codex','spWide'))
 hud.insertAdjacentHTML('beforeend','<nav class="spOnly spMapTools" aria-label="Map controls">'+
  button('orient','N','','Face north')+button('expand',ico('fullscreen'),'','Expand map')+'</nav>')
 const tools=find('.spMapTools')
 let active=false
 function closePlans(){
  hud.classList.remove('showPlans')
  find('[data-act=quickPlans]').setAttribute('aria-pressed','false')
 }
 closePlans()
 const wide=matchMedia('(orientation:landscape) and (min-width:740px)')
 wide.addEventListener('change',closePlans,{signal})
 // Close a narrow palette when starting an order or selecting a plan.
 hud.addEventListener('click',e=>{
  if(active&&hud.classList.contains('showPlans')&&e.target.closest('.planSlot,.pTasks button:not(.spPlans)'))closePlans()
 },{capture:true,signal})
 return on=>{
  if(active===on)return
  active=on
  closePlans()
  header(on)
  if(on){
   find('.spSupplies header').append(pop,idle)
   find('.spSupplies').append(supplies)
   tools.prepend(nation)
   tools.lastElementChild.before(lenses)
  }else for(const moveBack of restore)moveBack()
 }
}
