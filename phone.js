import {button,esc,ico} from './ui.js'
import {emblem} from './council.js'
import {R,modes,maps} from './world.js'
import {isLine} from './walls.js'
import {relief,navSwitch} from './navigation.js'

// Use the same layout on Android with a paired mouse or pen and on touch tablets.
export const phone=/Android|iPhone|iPad/i.test(navigator.userAgent)||navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches
if(phone)document.documentElement.classList.add('phone')
const svg=path=>'<svg class="ico" viewBox="0 0 64 64" aria-hidden="true" stroke-width="4">'+path+'</svg>'
const box=svg('<path d="M7 23V8h16M40 8h16v15M56 40v16H40M23 56H7V40"/><path fill="currentColor" d="M22 22l25 11-11 4-5 11Z"/>')
const more=svg('<g fill="currentColor"><circle cx="11" cy="32" r="4"/><circle cx="32" cy="32" r="4"/><circle cx="53" cy="32" r="4"/></g>')
const flag=svg('<path d="M13 57V7m1 4c15-12 25 12 40 1v25c-15 12-25-12-40 0" fill="#ae4e34"/><path d="M6 57h15"/>')
const lines=svg('<path d="M9 15h46M9 32h46M9 49h46"/>')
const key=(a,icon,label,cls='')=>button(a,icon+'<span>'+label+'</span>',cls,label)
const shortcut=(a,icon,name)=>key(a,typeof icon==='number'?relief(icon):ico(icon),name)
export function makePhoneHUD(s,p){
 const supplies=R.map((k,j)=>'<button data-act="council" aria-label="'+k+'" id="r'+j+'">'+emblem(j)+'<b></b><small></small></button>').join('')
 const group=actions=>actions.map(a=>shortcut(...a)).join('')
 return '<header class="pTop">'+
 '<button type="button" data-act="base" id="nameplate" aria-label="Home"></button>'+
 button('workers',ico('people')+'<b id="population"></b>','pPop','Select workers')+
 '<nav class="pStock" aria-label="Resources">'+supplies+'</nav>'+
 button('age','<span id="eraNo"></span>','pAge','Advance the era')+
 '<div class="pTime">'+button('freeze',ico('pause'),'','Pause or play')+'<b id="clock"></b>'+button('speed','','','Game speed')+navSwitch()+button('pause',lines,'pMenu','Battle menu')+'</div></header>'+
 '<div class="pSide">'+button('goals',flag+'<b id="tally"></b>','','Objectives')+button('selectbox',box,'','Drag to select troops')+button('clearPick',ico('close'),'pClear','Clear selection')+button('douse',ico('river'),'pRescue','Send two workers to fight fire')+'</div>'+
 '<div class="pLenses" aria-label="Zoom controls">'+button('zoomIn',ico('plus'),'','Zoom in')+button('zoomOut',ico('minus'),'','Zoom out')+'</div>'+
 '<section class="blueprint" hidden aria-label="Construction preview"><div class="siteCost"></div><div class="siteActions">'+
 button('cancel',ico('close')+'<span>Cancel</span>','discard','Cancel placement')+
 button('resetLine',ico('back')+'<span>Restart</span>','','Choose a new starting point')+
 button('rotatePlan','Rotate','','Turn the building')+
 button('commitPlan',ico('hammer')+'Build','commit','Confirm construction')+'</div></section>'+
 '<div class="missions folded">'+button('goals',ico('close'),'pX','Close objectives')+'<h3>'+esc(modes[s.cfg.mode])+'</h3><div id="objective"></div><div id="steps"></div></div>'+
 '<div class="feed"></div><div class="floating" hidden></div>'+
 '<footer class="pFoot"><section class="dock"></section><div class="pTasks">'+
 key('build',ico('hammer'),'Build')+key('army',relief(12),'Army')+button('shieldWall',ico('shieldWall')+'<span>Shield Wall</span><span class="wallBrief">Shields</span>','','Shield Wall · Shift + Z')+key('hero',ico('shield'),'Heroes','fullOnly')+key('walls',relief(20),'Gates')+key('phoneMore',more,'More')+
 '</div></footer>'+
 '<div class="pPocket" hidden><div class="pBook">'+
 '<header><h2>Field orders</h2>'+button('phoneMore',ico('close'),'pX','Close orders')+'</header>'+
 '<section class="pLeaders">'+button('court','','lordSeal','Open court')+'<button id="weather" data-act="council"></button></section>'+
 '<nav>'+group([['council','people','Council'],['supply','wagon','Supplies'],['book','guide','Guide'],['age','monument','Advance'],['court',23,'Court'],['base',16,'Home'],['barracks',12,'Barracks'],['allArmy','battle','Entire army'],['form','banner','Formations'],...(s.map.lakes?.length?[['lake','river','Lakes']]:[]),['king','shield','Ruler'],['industry','steamworks','Industry'],['catalog-Defence',19,'Defence'],['workers','worker','Workers']])+button('idle',ico('worker')+'<span>Idle · <b id="idleCount"></b></span>','pIdle')+group([['help','guide','Guide'],['codex','book','Codex'],['hero','shield','Heroes'],['gallery','guide','3D Gallery'],['wildlife','target','Wildlife']])+'</nav>'+
 '<section class="pGroups"><h3>Army groups</h3><nav id="teams" aria-label="Army groups"></nav></section>'+
 '<section class="pQueue"><h3>Production</h3><div class="production"></div></section>'+
 '<h3>Other realms</h3><nav class="roster"></nav></div></div>'+
 '<section class="cartography"><div class="pChart"><div class="minibox"><div class="compass"><canvas id="mini" width="600" height="600" aria-label="Battlefield map"></canvas></div>'+button('orient','N','north','Face north')+button('expand','','pMapTap','Open the battlefield map')+'</div>'+
 '<aside><header><h2>'+esc(maps[s.cfg.biome])+'</h2>'+button('expand',ico('close'),'pX','Back to battle')+'</header><p>Tap the map to move the camera.</p><nav class="mapKey"></nav><nav class="pSpots">'+group([['walls','wall','Gates'],['river','river','Bridge'],['waterline','river','Riverbank'],['orient','target','North'],['zoomOut','minus','Zoom out'],['zoomIn','plus','Zoom in']])+'</nav></aside></div></section>'
}
export function phonePrompt(paused,plan,start,mode){
 let text=plan?isLine(plan)?start?'Tap the wall end':'Tap or drag to draw a wall':'Tap to place '+esc(plan.title):
  mode==='attack'?'Tap to attack':mode==='move'?'Tap a destination':mode==='selectbox'?'Drag a box around troops':paused?'Battle paused':''
 if(plan)text+=button('rotatePlan',isLine(plan)?'Flip':'Rotate','','Change orientation')
 if(plan||mode)text+=button('cancel',ico('close'),'','Cancel')
 else if(paused)text+=button('freeze',ico('play')+' Resume','','Resume battle')
 return text
}
export function updatePhone(hud,s,mode){
 hud.querySelector('.pRescue').hidden=!s.things.some(v=>!v.team&&v.kind==='b'&&v.hp>0&&v.burn>0)
 hud.querySelector('[data-act=selectbox]').classList.toggle('picked',mode==='selectbox')
 const q=hud.querySelector('.production').childElementCount
 hud.querySelector('.pTasks [data-act=phoneMore]').dataset.count=q||''
}
export function phoneInput(tipAt,hideTip){
 let held=null,timer,used
 const clear=()=>{clearTimeout(timer);held=null}
 document.addEventListener('pointerdown',e=>{
  clear();used=null
  const b=e.target.closest('button[data-tip],.info[data-tip]')
  if(!b||e.pointerType==='mouse')return
  const x=e.clientX,y=e.clientY
  held={x,y};timer=setTimeout(()=>{
   if(!b.isConnected)return
   used=b
   tipAt(b.dataset.tip.replace(/Right-click/g,'Tap').replace(/Click/g,'Tap').replace(/ · (Shift \+ )?[A-Z]$/,''),x,y)
  },480)
 },true)
 document.addEventListener('pointermove',e=>{if(held&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>9)clear()},true)
 document.addEventListener('pointerup',clear,true)
 document.addEventListener('pointercancel',clear,true)
 document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()},true)
 document.addEventListener('click',e=>{if(used&&used.contains(e.target)){e.stopImmediatePropagation();e.preventDefault();used=null}},true)
 document.addEventListener('scroll',hideTip,true)
}
