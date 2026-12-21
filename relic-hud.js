import {stones} from './stones.js'
// The map is public, like settlements and lakes. A site's outcome stays
// secret until someone has actually completed its full uninterrupted vigil.
import {openJournal} from './relic-journal.js'
import {button,esc,ico} from './ui.js'
import {dist} from './world.js'
import {siteName,omenInfo,nearestSite,siteCache} from './sanctums.js'
import {fitLots} from './framing.js'
import {canPack,wares} from './treasure.js'

const palette={
 fire:{name:'Fire',tone:'#ff9853',symbol:'M17 3Q24 10 21 17Q25 16 26 12Q32 24 20 29Q24 22 17 17Q18 22 12 23Q12 26 15 29Q3 26 7 14L10 17Q10 10 17 3Z'},
 frost:{name:'Ice',tone:'#8fe7ff',symbol:'M15 1H17V6L21 3L22 5L17 9V14L22 11L23 5L25 6L24 10L29 7L30 9L25 12L29 13L28 15L22 14L18 16L22 18L28 17L29 19L25 20L30 23L29 25L24 22L25 26L23 27L22 21L17 18V23L22 27L21 29L17 26V31H15V26L11 29L10 27L15 23V18L10 21L9 27L7 26L8 22L3 25L2 23L7 20L3 19L4 17L10 18L14 16L10 14L4 15L3 13L7 12L2 9L3 7L8 10L7 6L9 5L10 11L15 14V9L10 5L11 3L15 6Z'},
 poison:{name:'Poison',tone:'#b2e969',symbol:'M16 3C3 3 2 19 10 21V27H13V24H15V27H17V24H19V27H22V21C30 19 29 3 16 3ZM8 12Q9 19 14 17V14ZM24 12Q23 19 18 17V14ZM16 17L14 21H18Z'}
}
const icon=k=>'<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" fill="currentColor" d="'+palette[k].symbol+'"/></svg>'
const clock=sec=>{
 const n=Math.ceil(Math.max(0,sec-1e-6))
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
const signed=omen=> (omen.positive?'+ ':'− ')+omenInfo(omen).name
const live=(s,v)=>v.omen?.until>s.time?v.omen:null
const tall=v=>!['wreck','cache','bones'].includes(v.form)
const sealed=v=>siteCache(v)?.seen&&!siteCache(v).taken
const help='Stay within 5 m for 2–3 game minutes. Leaving resets progress. Scout within 12 m to uncover legendary weapons or one of three Immortal Stones.'
function siteTip(v){
 const hint=v.revealed?signed(v)+' · '+omenInfo(v).desc:'A blessing or curse awaits.'
 const bonus=sealed(v)?'<br><b>'+esc(wares[siteCache(v).key].name)+'</b> · Enter the 5 m ring to collect.'+(v.stone?'<br>'+stones[v.stone.key].effect:''):''
 return '<b>'+esc(siteName(v))+'</b> · '+palette[v.element].name+bonus+'<br>'+esc(hint)+'<br>Stay within 5 m for '+clock(v.duration)+'. Leaving resets progress.<br>'+(v.claimed?'Offering taken.':'First visitor from your realm receives an item.')
}
export function unitRelicHint(s,u){
 const a=live(s,u),v=u.vigil&&s.sites?.find(v=>v.id===u.vigil.id)
 const power=a?'<br><b>'+esc(signed(a))+'</b> · '+clock(a.until-s.time)+'<br>'+esc(omenInfo(a).desc):''
 return power+(v?'<br>'+esc(siteName(v))+' · '+clock(v.duration-u.vigil.elapsed)+' left within 5 m':'')
}
function ring(ctx,scene,site,elapsed=0){
 const {tone}=palette[site.element],scale=scene.scale(),q=scene.project(site.x,site.z)
 if(q.x < -scale*6||q.x>innerWidth+scale*6||q.y < -scale*6||q.y>innerHeight+scale*6)return
 ctx.save()
 const outline=new Path2D()
 for(let n=0;n<=72;n++){
   const a=n*Math.PI/36,d=scene.project(site.x+Math.sin(a)*5,site.z+Math.cos(a)*5,.07)
   outline.lineTo(d.x,d.y)
 }
 ctx.strokeStyle='#15141b99';ctx.lineWidth=3.25;ctx.stroke(outline)
 ctx.strokeStyle=tone;ctx.lineWidth=1.6;ctx.setLineDash([6,5]);ctx.stroke(outline);ctx.setLineDash([])
 for(let j=0;j<8;j++){
   const a=j*Math.PI/4,d=scene.project(site.x+Math.sin(a)*5,site.z+Math.cos(a)*5,.07)
   ctx.save();ctx.translate(d.x,d.y);ctx.rotate(Math.PI/4)
   ctx.fillStyle=tone;ctx.strokeStyle='#1b1815';ctx.lineWidth=1
   ctx.fillRect(-2.5,-2.5,5,5);ctx.strokeRect(-2.5,-2.5,5,5);ctx.restore()
 }
 // Fractional arc follows the terrain under the selected unit.
 if(elapsed>0){
   ctx.beginPath()
   const count=72*elapsed/site.duration
   for(let j=0;j<=Math.ceil(count);j++){
     const a=Math.min(j,count)*Math.PI/36,d=scene.project(site.x+Math.sin(a)*5,site.z+Math.cos(a)*5,.07)
     ctx.lineTo(d.x,d.y)
   }
   ctx.lineWidth=3.3;ctx.strokeStyle='#fff0c9';ctx.stroke()
 }
 ctx.restore()
}
export function mountRelicHUD({s,scene,hud,focus,ui,canvas,phone,home,reach,notify,refresh}){
 const ctx=canvas.getContext('2d')
 const find=q=>hud.querySelector(q),sites=()=>s.sites||[]
 const host=find(phone?'.pFoot':'.bottomHub')
 const card=document.createElement('aside')
 card.className='relicWatch'
 card.setAttribute('aria-label','Relic status')
 card.hidden=true
 host.append(card)
 const go=button('relics',ico('monument')+(phone?'<span>Relics</span>':''),phone?'':'mapButton','Find a relic site'+(phone?'':' · Shift + R')+'<br>'+help)
 if(phone)find('.pBook > nav').insertAdjacentHTML('beforeend',go)
 else find('.mapbar [data-act="river"]').insertAdjacentHTML('afterend',go)
 let held=null,hovered=null,lastId=null,lastKey='',hidden='',pending=null
 const current=()=>ui.sel.filter(v=>v?.team===0&&v.hp>0&&!v.dead&&!v.embarked&&!v.hidden&&canPack(v))
 const siteBy=id=>sites().find(v=>v.id===id)
 function state(){
  const troops=current(),unit=(held&&troops.find(u=>u.vigil?.id===held.id))||troops.find(u=>u.vigil)||troops.find(u=>live(s,u))||troops[0]
  const charge=unit?.vigil&&siteBy(unit.vigil.id)
  const power=unit&&live(s,unit)
  const site=held&&held.id!==power?.id?held:charge
  const working=site&&unit?.vigil?.id===site.id
  return {site,charge,unit,working,power,troops}
 }
 function compact(){
  if(!held)return
  if(!sites().includes(held)){held=null;return}
  const pos=scene.project(held.x,held.z)
  if(pos.x<0||pos.y<0||pos.x>innerWidth||pos.y>innerHeight)held=null
 }
 function update(disabled=false){
  compact()
  const {site,charge,unit,working,power,troops}=state()
  const active=site||power,key=[site?.id,unit?.id,working,power?.id].join('|')
  if(hidden&&key!==hidden)hidden=''
  card.hidden=!active||disabled||hidden===key
  if(card.hidden)return
  const signedPower=power&&!site,meta=palette[active.element]
  const visited=site&&!sealed(site)&&troops.length&&troops.every(u=>u.visitedSites?.includes(site.id))
  const enRoute=site&&troops.some(u=>u.goal&&u.task==='walk'&&dist(u.goal,site)<=5)
  const name=signedPower?signed(power):siteName(site)
  const secondary=sealed(site)?'◆ '+wares[siteCache(site).key].name+(siteCache(site).retry?' · Make room':' · Collect within 5 m'):
    site?(site.revealed?signed(site):'Unknown blessing or curse')+(site.claimed?'':' · Item'):omenInfo(power).desc
  const heading=site?(working?'Stay within 5 m':visited?'Already visited':enRoute?'Approaching':meta.name+' · 5 m'):(power.positive?'Blessing':'Curse')
  const timer=signedPower?power.until-s.time:working?site.duration-unit.vigil.elapsed:site.duration
  const position=site&&charge&&charge.id!==site.id?'Other site · '+clock(charge.duration-unit.vigil.elapsed):''
  const canSend=site&&!working&&!visited&&!enRoute&&troops.length
  const book=site||siteBy(power?.id)
  const keyHtml=[key,name,secondary,heading,!!canSend,!!position,!!power,site?.claimed,!!book].join('|')
  if(lastKey!==keyHtml){
   lastKey=keyHtml
   card.style.setProperty('--relic',meta.tone)
   const tip=site?siteTip(site):esc(signed(power))+' · '+esc(omenInfo(power).desc)
   card.innerHTML='<div class="relicCore"><i>'+icon(active.element)+'</i><div class="relicReadout">'+
    '<div class="relicBar"><b>'+esc(name)+'</b><time></time></div>'+
    '<div class="relicMeta">'+esc(heading)+'</div><div class="relicMeaning">'+esc(secondary)+'</div>'+
    (site&&power?'<div class="relicEffect"></div>':'')+(position?'<div class="relicOther"></div>':'')+'</div></div>'+
    '<div class="relicActions">'+
    (canSend?button('relicMove',troops.length>1?'Send group':'Send unit','relicVisit',tip):
    site&&!troops.length?button('relicPick','Find unit','relicVisit','Select a nearby idle soldier or worker. Heroes are a last resort.'):
    '')+(book?button('relicInspect',ico('book'),'relicInspect','Inspect'):'')+
    button('relics',ico('forward'),'relicSkip','Next relic site'+(phone?'':' · Shift + R'))+
    button('relicClose',ico('close'),'relicHide','Dismiss relic status')+'</div>'+
    (working?'<div class="relicProgress"><i></i></div>':'')
  }
  card.dataset.key=key
  const put=(q,v)=>{const a=card.querySelector(q);if(a&&a.textContent!==v)a.textContent=v}
  put('time',clock(timer))
  if(working)card.querySelector('.relicProgress i').style.width=Math.min(100,unit.vigil.elapsed/site.duration*100)+'%'
  if(power&&site)put('.relicEffect',signed(power)+' · '+clock(power.until-s.time)+' · '+omenInfo(power).desc)
  if(position)put('.relicOther',position)
 }
 function open(site){
  if(!site)return notify('No relic sites on this map')
  lastId=site.id;held=site;hovered=null;hidden=''
  const angle=(site.angle||0)-.44,tilt=.67,ground=scene.ground(site.x,site.z)-.95
  Object.assign(focus,fitLots([{...site,r:5.25,h:tall(site)?6:2,lift:ground}],angle,tilt,innerWidth,innerHeight,phone,reach(),phone?13:18))
  // On wide phones give the messenger panel room on the side opposite
  // the mini-map. The offering and the unit's approach remain in view.
  if(phone&&innerWidth>innerHeight&&innerHeight<=510){
   const pixel=focus.zoom/Math.min(innerWidth/1.26,innerHeight)
   const dx=innerWidth*.125*pixel*(hud.dataset.zoom==='left'?-1:1)
   const dy=-innerHeight*.05*pixel/Math.sin(tilt)
   focus.x-=Math.cos(angle)*dx+Math.sin(angle)*dy
   focus.z+=Math.sin(angle)*dx-Math.cos(angle)*dy
  }
  refresh()
 }
 function next(){
  const arr=[...sites()].sort((a,b)=>dist(a,home)-dist(b,home)||a.id-b.id)
  open(arr[(arr.findIndex(v=>v.id===lastId)+1)%arr.length])
 }
 function dispatch(select,rally,pick){
  const {site}=state()
  if(!site||!sites().includes(site))return
  if(pick){
   const priority=v=>v.royal?2:v.hero?1:0
   const chosen=s.things.filter(v=>v.team===0&&v.hp>0&&!v.fall&&!v.up&&!v.post&&!v.hidden&&!v.embarked&&
      canPack(v)&&(!v.task||v.task==='idle')&&!v.enemy&&!v.vigil&&(sealed(site)||!v.visitedSites?.includes(site.id)))
    .sort((a,b)=>priority(a)-priority(b)||dist(a,site)-dist(b,site))[0]
   if(!chosen)return notify('No idle unit available. Select a soldier or worker.')
   select([chosen]);held=site;hidden='';refresh();return
  }
  const troops=current().filter(u=>!u.fall&&!u.up&&(sealed(site)||!u.visitedSites?.includes(site.id))&&u.vigil?.id!==site.id)
  if(!troops.length)return notify('Choose a unit that has not visited this site.')
  const r=Math.min(4,site.r+.65),a=site.angle||0
  rally({x:site.x+Math.sin(a)*r,z:site.z+Math.cos(a)*r},false,troops)
  held=site;hidden=''
 }
 function hit(point,x,y){
  const v=nearestSite(s,point.x,point.z,8)
  if(!v)return null
  const p=scene.project(v.x,v.z),h=scene.project(v.x,v.z,tall(v)?5:1.55)
  const r=Math.max(9,siteRadius(v)*scene.scale())
  return Math.hypot(x-p.x,Math.max(h.y-y,0,y-p.y))<=r?v:null
 }
 function siteRadius(v){return Math.max(1.05,Math.min(v.r,2.1))}
 function hover(v){
  if(v!==hovered){hovered=v;refresh()}
  return v?siteTip(v):''
 }
 function mark(){
  const {site,charge,unit,working}=state()
  if(site)ring(ctx,scene,site,working?unit.vigil.elapsed:0)
  if(charge&&charge!==site)ring(ctx,scene,charge,unit.vigil.elapsed)
  if(hovered&&hovered!==site&&hovered!==charge)ring(ctx,scene,hovered)
 }
 function drawMap(ctx,factor,angle,large){
  ctx.save()
  const density=Math.ceil(sites().length/65)
  const d=factor*(large?1.9:density>1?1.65:2.6)
  const highlight=held||state().charge
  for(const v of sites()){
    if(!large&&v.id%density&&!v.revealed&&highlight!==v&&!sealed(v))continue
    ctx.save();ctx.translate(v.x,v.z);ctx.rotate(-angle);ctx.scale(d,d)
    ctx.lineWidth=.55;ctx.strokeStyle='#171118';ctx.fillStyle=palette[v.element].tone
    ctx.beginPath();ctx.moveTo(0,-1.45);ctx.lineTo(1.14,0);ctx.lineTo(0,1.45);ctx.lineTo(-1.14,0);ctx.closePath()
    ctx.fill();ctx.stroke()
    if(sealed(v)){
     ctx.beginPath();ctx.arc(0,0,2.1,0,Math.PI*2)
     ctx.strokeStyle='#372710';ctx.lineWidth=1.36;ctx.stroke()
     ctx.strokeStyle=v.stone?stones[v.stone.key].color:'#ffdc64';ctx.lineWidth=.85;ctx.stroke()
     ctx.strokeStyle='#171118'
    }
    if(large&&v.revealed){
     ctx.lineWidth=.32;ctx.beginPath();ctx.moveTo(-.53,0);ctx.lineTo(.53,0)
     if(v.positive){ctx.moveTo(0,-.55);ctx.lineTo(0,.55)}
     ctx.stroke()
    }
    if(v===highlight){
     ctx.beginPath();ctx.arc(0,0,2.25,0,Math.PI*2);ctx.strokeStyle='#fff7c0';ctx.lineWidth=.46;ctx.stroke()
    }
    ctx.restore()
  }
  ctx.restore()
 }
 function miniDown(point,e,side,large){
  pending=null
  if(large&&e.button===0){
   const site=nearestSite(s,point.x,point.z,s.map.size*Math.max(.011,(phone?10:6)/side))
   if(site)pending={site,x:e.clientX,y:e.clientY,id:e.pointerId}
  }
 }
 function miniUp(e){
  const saved=pending;pending=null
  return saved&&saved.id===e.pointerId&&Math.hypot(saved.x-e.clientX,saved.y-e.clientY)<8?saved.site:null
 }
 function inspect(){
  const {site,power}=state()
  const ref=site||siteBy(power?.id)
  if(ref)openJournal(ref,s)
 }
 function close(){hidden=card.dataset.key;held=null;hovered=null;card.hidden=true;refresh()}
 function reset(){held=hovered=null;hidden=''}
 return {next,open,inspect,update,mark,drawMap,hit,hover,miniDown,miniUp,close,reset,dispatch}
}
