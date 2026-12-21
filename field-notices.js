import {items} from './world.js'
import {esc} from './ui.js'
import {onIce,thawIn} from './ice.js'

const marks={
 attack:'M12 5h4l-1 10h-2z M12 18h4v4h-4z',
 fire:'M14 4q.8 4 4 7l1-3q4 5 1 11-2 4-6 4c4-3 2-6 0-9 0 3-5 5-2 9-9-3-4-13-4-13l2 3q4-3 4-9Z',
 wall:'M6 8h4v4h2V8h4v4h2V8h4v6l-2 2v4h-4v-3a2 2 0 0 0-4 0v3H8v-4l-2-2Z',
 building:'M5 14 14 6 23 14h-3v6h-4v-5h-4v5H8v-6Z',
 good:'M6 14l2-2 4 4 8-8 2 2-10 10Z',
 note:'M12 7h4v3h-4z M11 12h5v7h2v2h-8v-2h2v-5h-1Z'
}
const seal=k=>'<svg viewBox="0 0 28 28" aria-hidden="true"><path fill="var(--seal)" stroke="currentColor" stroke-width="1.25" d="M14 1 27 14 14 27 1 14Z"/><path fill="#fff3db" d="'+marks[k]+'"/></svg>'
const title=u=>u?.nickname||items[u?.def]?.title
const touchMessage=s=>s.replace('N selects the gate · H returns home','Tap Gates to inspect the walls').replace('Shift + F calls two workers','Tap Douse fire to send workers').replace('Select foot soldiers, then right-click a wall','Select foot soldiers, then tap a wall').replace('Open court with L','Open court')

// Persistent warnings reflect the same live scan as both maps. Keep the
// event stream separate so clearing a fire cannot leave a stale jump.
export function noticeRows(s,groups,phone,iceCount){
 const [hits,walls,buildings]=groups,rows=[]
 const add=(icon,text,action,hint,count=0)=>rows.push({icon,text,action,hint,count})
 // One persistent warning. The separate thaw clock owns the changing seconds.
 if(s.w?.winter&&thawIn(s)<30){
  const count=iceCount??s.things.filter(v=>v.team===0&&onIce(s,v)).length
  if(count)add('attack','Move off the ice!','thaw','Select units at risk of drowning',count)
 }
 const food=s.players?.[0]?.food
 if(food?.starving)add('attack','Starvation · −0.5% HP/s','council','Assign food workers or adjust rations')
 else if(food?.net<0&&s.players[0].stock.food/-food.net<=60)add('building','Food running low','council','Check food production and assign workers')
 if(hits.length){
  const who=title(s.index.get(hits[0].target))
  add('attack',who&&hits.length===1?who+' under attack!':'Under attack!','chartAlert-0','Visit recent attack sites',hits.length)
 }
 let fires=0,burning
 for(const u of s.things)if(u.team===0&&u.kind==='b'&&u.hp>0&&u.burn>0){
  fires++
  if(!burning||u.burn>burning.burn)burning=u
 }
 if(fires)add('fire',fires===1?(title(burning)||'Building')+' on fire!':'Buildings on fire!','findfire','Find a burning building',fires)
 if(buildings.length)add('building',phone?'Building threat · 10 m':'Building · Enemy within 10 m','chartAlert-2','Visit enemies near buildings',buildings.length)
 if(walls.length)add('wall',phone?'Wall threat · 20 m':'Wall · Enemy within 20 m','chartAlert-1','Visit enemies near walls',walls.length)
 const seen=new Set()
 for(const {msg,time} of s.logs){
  if(msg.startsWith('Food exhausted')||s.time-time>=8||seen.has(msg)||/^(Under attack|Fire|Village fire) ·/.test(msg))continue
  const type=/was destroyed|fallen|died|drowned/i.test(msg)?'attack':/completed|earned|modernized|ready|Fire out|promoted|repelled/i.test(msg)?'good':'note'
  const action=/^Castle town/.test(msg)?'walls':/^Volcano/i.test(msg)?'volcano':/^Ruler fallen/.test(msg)?'court':
   /^(Sun|Rain|Fog|Blizzard|Wind|Drought|Snow) ·/.test(msg)?'council':''
  add(type,phone?touchMessage(msg):msg,action,action?{walls:'Visit the gates',court:'Open court',volcano:'View volcano',council:'Open council'}[action]:'')
  seen.add(msg)
  if(seen.size===(phone?2:3))break
 }
 return rows
}

export function fieldNotices(hud,s,alarms,phone,signal){
 const panel=document.createElement('aside')
 panel.className='fieldNotices'
 panel.setAttribute('aria-label','Field notifications')
 panel.setAttribute('aria-live','polite')
 panel.hidden=true
 hud.append(panel)
 // Read endpoints only on layout changes, not once per simulation tick.
 const box=q=>hud.querySelector(q)?.getBoundingClientRect()
 function layout(){
  if(hud.dataset.navigation!=='full'||hud.querySelector('.largeMap'))return
  const edge=box('.cartography'),picker=box('.chartBox')
  const portrait=phone&&picker.bottom<edge.top
  const top=phone?box('.pTop').bottom:box('.stateHUD').bottom
  let start=top+8,end=Math.min(edge.top,picker.top)-(phone?7:13)
  let right=phone?Math.max(innerWidth-box('.pTop').right,7):12
  if(phone){
   const side=box(hud.dataset.zoom==='left'?'.pSide':'.pLenses')
   if(edge.left<innerWidth*.45)end=box('.pFoot').top-9
   if(portrait)start=Math.max(start,side.bottom+8)
   else if(side.width)right=Math.max(right,innerWidth-side.left+6)
   const lava=box('.lavaClock')
   if(lava?.width&&lava.right>innerWidth-right-190)start=Math.max(start,lava.bottom+4)
   const thaw=box('.thawClock')
   if(thaw?.width&&thaw.right>innerWidth-right-Math.min(215,innerWidth*.57))start=Math.max(start,thaw.bottom+4)
  }
  if(end-start<37){
   // Very short screens can use the space alongside the compass.
   if(edge.left>innerWidth*.45)right=Math.max(right,innerWidth-edge.left+7)
   end=phone?Math.min(box('.pFoot').top-6,picker.top-5):box('.commandline').top-7
  }
  let max=Math.min(end-start,innerHeight*.34)
  if(phone){
   // The next report should scroll into view as a whole touch target.
   const pitch=innerHeight<=420||innerWidth<=360?37:42
   const capacity=Math.max(1,Math.min(4,Math.floor((end-start+3)/pitch)))
   panel.style.setProperty('--note-row',pitch-3+'px')
   max=Math.min(end-start,capacity*pitch-3)
  }
  panel.style.setProperty('--notice-height',Math.max(0,Math.floor(max))+'px')
  panel.style.right=right+'px'
  panel.style.bottom=phone?'auto':Math.max(0,innerHeight-end)+'px'
  panel.style.top=phone?start+'px':'auto'
 }
 const resize=new ResizeObserver(layout)
 for(const el of [hud,...hud.querySelectorAll('.cartography,.stateHUD,.pTop,.pFoot,.chartBox,.pLenses,.pSide,.lavaClock,.thawClock')])resize.observe(el)
 signal.addEventListener('abort',()=>resize.disconnect(),{once:true})
 let last='',priorSide
 return iceCount=>{
  if(hud.dataset.navigation!=='full'){priorSide=null;return}
  if(priorSide!==(hud.dataset.zoom||'desktop')){priorSide=hud.dataset.zoom||'desktop';layout()}
  const rows=noticeRows(s,alarms.sample(),phone,iceCount),signature=JSON.stringify(rows)
  if(last===signature)return
  last=signature
  panel.hidden=!rows.length
  // Reuse live buttons so a new report doesn't steal focus or interrupt
  // an in-progress touch on a warning.
  const prev=new Map([...panel.children].map(node=>[node.key,node]))
  let i=0
  for(const {action,icon,text,hint,count} of rows){
   const key=count?action:text
   const el=prev.get(key)||document.createElement(action?'button':'div')
   el.key=key;prev.delete(key)
   const content=JSON.stringify([icon,text,count])
   if(el.notice!==content){
    el.notice=content
    el.className='fieldNote '+icon
    el.innerHTML='<span>'+esc(text)+'</span>'+(count>1?'<b>×'+count+'</b>':'')+seal(icon)
    if(action){
     el.type='button';el.dataset.act=action;el.dataset.tip=hint
     el.setAttribute('aria-label',text+' · '+hint+(count>1?' · '+count:''))
    }
   }
   if(el!==panel.children[i])panel.insertBefore(el,panel.children[i]||null)
   i++
  }
  for(const child of prev.values())child.remove()
 }
}
