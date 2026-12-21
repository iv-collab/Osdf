import {button,ico} from './ui.js'

const holdDuration=400

// Created once per match. The ring is attached only for a battlefield hold,
// so a mouse drag, build preview, or two-finger camera gesture never shows it.
export function touchCommand(hud,signal){
 let add=false,ring=null,timer,point=null
 function mark(tap){
  if(!tap){point?.remove();point=null;return}
  if(!point){
   point=document.createElement('span')
   point.setAttribute('aria-hidden','true')
   hud.appendChild(point)
  }
  point.className=tap.count===1?'tapPoint':'tapPoint ready'
  point.style.left=tap.x+'px'
  point.style.top=tap.y+'px'
 }
 function stop(){
  clearTimeout(timer)
  ring?.remove()
  ring=null
 }
 function reset(){ stop(); add=false }
 signal.addEventListener('abort',reset,{once:true})

 function begin(down,arm){
  stop()
  if(signal.aborted)return
  const el=document.createElement('div')
  el.className='boxHold'
  el.setAttribute('aria-hidden','true')
  el.style.left=down.x+'px'
  el.style.top=down.y+'px'
  el.style.setProperty('--hold-time',holdDuration+'ms')
  el.innerHTML='<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="26" pathLength="1"/><path d="M22 11H11v11m31-11h11v11M11 42v11h11m31-11v11H42"/></svg>'
  ring=el
  hud.appendChild(el)
  timer=setTimeout(()=>{
   if(ring!==el)return
   if(down.drag||signal.aborted||document.hidden||!el.isConnected){ stop();return }
   el.classList.add('ready')
   arm()
  },holdDuration)
 }

 function prompt(){
  const hint=add?'Tap to toggle a unit, drag to add a group':'Add troops to the selection'
  return '<span class="boxGuide" aria-live="polite">'+(add?'Tap to toggle or drag to add':'Tap a unit or drag a box')+'</span>'+
   '<button type="button" class="boxAdd" data-act="addpick" data-tip="'+hint+'" aria-pressed="'+add+'" aria-label="Add to selection">'+
   ico('plus')+'Add</button>'+
   button('cancel',add?'Done':ico('close'),'boxDone',add?'Finish selecting troops':'Exit selection')
 }

 function merge(current,hits,shift,tap){
  if(!(add||shift))return hits
  if(tap&&hits.length===1&&current.includes(hits[0]))return current.filter(unit=>unit!==hits[0])
  return [...new Set([...current,...hits])]
 }

 return {begin,stop,reset,mark,prompt,merge,toggle(){ add=!add },get add(){ return add }}
}
