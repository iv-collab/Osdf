import {roster} from './world.js'
import {button,esc,ico} from './ui.js'
import {heroActions,launchHeroAction} from './hero-actions.js'

// A field control, independent of the current selection and movement orders.
// Each hero's own timers are authoritative, including casts from other panels.
export function heroBar({hud,s,p,pic,phone,signal,notify,sound,refresh}){
 const army=hud.querySelector('.toolbelt [data-act="army"],.pTasks [data-act="army"]')
 const label='Hero skills'+(phone?'':' · Shift + H')
 army.insertAdjacentHTML('afterend',button('heroBar',ico('star')+'<span>Skills</span>','heroKey',label))
 const toggle=army.nextElementSibling
 toggle.setAttribute('aria-controls','heroBar')
 toggle.setAttribute('aria-expanded','false')
 const panel=document.createElement('aside')
 panel.id='heroBar'
 panel.hidden=true
 panel.setAttribute('aria-label','Hero skills')
 panel.innerHTML='<header><h2>'+ico('star')+'Hero skills</h2>'+
   button('hero',ico('shield')+'Heroes','hrHall','Recruit or recall heroes')+
   button('heroBar',ico('close'),'hrClose','Close hero skills')+'</header><div class="hrList"></div>'
 hud.append(panel)
 const list=panel.lastElementChild
 const rows=roster.map((hero,j)=>{
  const el=document.createElement('section')
  el.setAttribute('aria-label',hero.n)
  el.innerHTML='<div class="hrIdentity">'+pic(hero)+'<strong>'+esc(hero.n)+'</strong><i></i></div><div class="hrPowers"></div>'
  list.append(el)
  return {el,face:el.firstElementChild,health:el.querySelector('.hrIdentity>i'),powers:el.lastElementChild,keys:''}
 })

 // Fit the tray between the top bar and compass, or next to the compass
 // on shallow screens. Keep the tactical map and the army button usable.
 const rect=q=>hud.querySelector(q)?.getBoundingClientRect()
 function layout(){
  if(panel.hidden||hud.querySelector('.largeMap'))return
  const chart=rect('.cartography'),bar=rect(phone?'.pFoot':'.commandline')
  const top=rect(phone?'.pTop':'.reign')
  let right=phone?Math.max(innerWidth-top.right,8):14
  const side=phone&&rect(hud.dataset.zoom==='left'?'.pSide':'.pLenses')
  if(side?.width&&side.left>innerWidth*.5)right=Math.max(right,innerWidth-side.left+5)
  let bottom=bar.top-6,start=top.bottom+6
  const short=innerHeight<510
  if(chart.left>innerWidth*.45){
   if(chart.top-start>=(short?210:273)||innerWidth<545)bottom=Math.min(bottom,chart.top-9)
   else right=Math.max(right,innerWidth-chart.left+7)
  }
  if(!phone){
   const rosterBottom=rect('.stateHUD').bottom
   if(bottom-rosterBottom>=246)start=rosterBottom+6
  }
  panel.classList.toggle('tight',bottom-start<280||short)
  panel.style.top=start+'px'
  panel.style.right=right+'px'
  panel.style.maxHeight=Math.max(100,bottom-start)+'px'
  panel.style.maxWidth=Math.max(185,innerWidth-right-8)+'px'
 }
 const resize=new ResizeObserver(layout)
 for(const el of [hud,...hud.querySelectorAll('.cartography,.stateHUD,.pTop,.pFoot,.pSide,.pLenses,.commandline')])resize.observe(el)
 signal.addEventListener('abort',()=>{resize.disconnect();hud.classList.remove('showHeroBar')},{once:true})
 const text=(node,value)=>{if(node.textContent!==value)node.textContent=value}
 function update(blocked=false){
  if(panel.hidden)return
  if(blocked){show(false);return}
  for(const hero of heroActions(s,p)){
   const row=rows[hero.slot],unit=s.index.get(hero.id)
   const health=unit?Math.ceil(100*unit.hp/unit.max):0
   row.health.style.setProperty('--life',health+'%')
   row.el.classList.toggle('absent',!unit)
   row.face.dataset.tip=hero.name+' · '+(unit?Math.ceil(unit.hp)+' / '+unit.max+' HP':hero.reason)
   // Keep the same button nodes through ticks. A finger-down can last
   // across a cooldown boundary and must still release on the same skill.
   const keys=hero.actions.map(a=>a.key).join('/')
   if(keys!==row.keys){
    row.keys=keys
    row.powers.classList.toggle('many',hero.actions.length>1)
    row.powers.innerHTML=hero.actions.map(a=>button('heroUse-'+hero.slot+'-'+a.key,
      ico(a.icon)+'<span>'+esc(a.name)+'</span><small></small>','hrSkill')).join('')
   }
   hero.actions.forEach((a,j)=>{
    const b=row.powers.children[j]
    const state=!hero.id?(hero.reason.startsWith('Recruit')?'Recruit':'Fallen'):
     a.wait?'↻ '+a.wait+'s':
     a.disabled?(a.key==='signature'&&hero.slot===2&&hero.available?'No target':'Unavailable'):a.active?'Active':'Ready'
    text(b.lastElementChild,state)
    b.dataset.tip=hero.name+' · '+a.name+'<br>'+esc(a.info)+'<br>'+esc((a.active?'Active · ':'')+(a.reason||state))
    b.setAttribute('aria-label',hero.name+' · '+a.name+' · '+((a.active?'Active · ':'')+(a.reason||state)))
    b.setAttribute('aria-disabled',String(a.disabled))
    b.classList.toggle('active',a.active)
   })
  }
 }
 function show(visible){
  panel.hidden=!visible
  hud.classList.toggle('showHeroBar',visible)
  toggle.setAttribute('aria-expanded',String(visible))
  if(visible){update();layout()}
 }
 function cast(action){
  if(panel.hidden)return
  const [,slot,key]=action.split('-')
  const result=launchHeroAction(s,p,Number(slot),key)
  if(result.ok){sound('build');refresh()}
  notify(result.message)
  update()
 }
 return {get open(){return !panel.hidden},show,cast,update}
}
