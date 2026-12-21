// Special rearranges the same live controls, including court portraits and
// raid timers. The bookmarks restore the exact phone order on a mode switch.
export function specialHeader(hud,s,p,signal){
 const find=q=>hud.querySelector(q)
 const top=find('.pTop'),side=find('.pSide'),clock=find('#clock'),leaders=find('.pLeaders')
 const roster=find('.roster'),heading=roster.previousElementSibling,goals=find('.missions')
 const flag=side.querySelector('[data-act=goals]')
 const left=document.createElement('div')
 left.className='specialRealm'
 const slots=[side,clock,leaders,roster].map(el=>{
  const mark=document.createComment(el.id||el.className)
  el.before(mark)
  return ()=>mark.after(el)
 })
 const wide=matchMedia('(orientation:landscape) and (min-width:740px)')
 const landscape=matchMedia('(orientation:landscape)')
 let active=false,folded=true
 function fitRoster(){
  const show=active&&wide.matches
  if(show)left.append(roster)
  else slots[3]()
  heading.hidden=show
 }
 function announce(){
  if(active)flag.setAttribute('aria-expanded',String(!goals.classList.contains('folded')))
  else flag.removeAttribute('aria-expanded')
 }
 function rotate(){
  if(!active)return
  goals.classList.toggle('folded',!landscape.matches)
  announce()
 }
 const observer=new MutationObserver(announce)
 const options=signal?{signal}:undefined
 wide.addEventListener('change',fitRoster,options)
 landscape.addEventListener('change',rotate,options)
 signal?.addEventListener('abort',()=>observer.disconnect(),{once:true})
 return function sync(on){
  if(active===!!on)return
  active=!!on
  if(active){
   folded=goals.classList.contains('folded')
   top.prepend(left)
   left.append(side)
   top.querySelector('.pTime').before(clock,leaders)
   clock.setAttribute('role','timer')
   clock.setAttribute('aria-label','Elapsed game time')
   observer.observe(goals,{attributes:true,attributeFilter:['class']})
   rotate()
  }else{
   observer.disconnect()
   for(const restore of slots)restore()
   clock.removeAttribute('role')
   clock.removeAttribute('aria-label')
   left.remove()
   goals.classList.toggle('folded',folded)
   announce()
  }
  fitRoster()
 }
}
