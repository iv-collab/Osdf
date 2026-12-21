import {rankBadge} from './battle-ranks.js'
import {royalModel} from './glory.js'
import {royalGlory} from './glory.js'
import {folkModel} from './folk-model.js'
import {folkRole,folkKey} from './folk-profile.js'
import {dress} from './worn.js'
import {mountPacks} from './inventory.js'
import {packStats} from './gear-bonus.js'
import {attackPower,rideModel,HORSE_HP} from './mounts.js'
import {bespoke,modelFor} from './companyModels.js'
import * as T from 'three'
import {items,rank,ranks,rankSteps as cuts,roman,eras,rand,clamp} from './world.js'
import {character} from './units.js'
import {softwarePortrait} from './fallback.js'
import {modernCost} from './sim.js'
import {title} from './realm.js'
import {shield} from './heraldry.js'
import {ico,esc} from './ui.js'

const memory=new WeakMap(),renderers=new WeakMap()
const colors=[['Royal blue','#2464c3'],['Crimson','#b22625'],['Amber','#da9326'],['Forest','#226447'],['Teal','#198484'],['Violet','#764797'],['Ivory','#eee2b8'],['Obsidian','#292d35']]
const marks=['shield','sword','battle','banner','keep','star']
const currency={gold:'coin',iron:'ingot',food:'grain',faith:'flame',influence:'banner'}
const money=(key,n)=>'<span class="ar-coin ar-'+key+'" data-tip="'+n+' '+key+'">'+ico(currency[key])+n+'</span>'
const price=cost=>Object.entries(cost).map(([k,n])=>money(k,n)).join('')
const display=(u,p)=>u.royal&&p.court?title(p.court)+' '+p.court.name:u.nickname||(u.guard?'Household guard':items[u.def].title)
const section=(label,aside='')=>'<div class="ar-rule"><h3>'+label+'</h3><span>'+aside+'</span></div>'
const num=n=>(Math.round(n*10)/10).toString()
const localButton=(key,icon,alt)=>'<button type="button" class="ar-icon" aria-label="'+alt+'" data-do="'+key+'" data-tip="'+alt+'">'+ico(icon)+'</button>'

// Low-resolution fractal noise makes light shafts and suspended dust without an asset request.
let veil
function smoke(){
 if(veil)return veil
 const canvas=document.createElement('canvas'),N=288,R=rand(711)
 canvas.width=canvas.height=N
 const c=canvas.getContext('2d'),im=c.createImageData(N,N),d=im.data
 const noise=Float32Array.from({length:65536},()=>R()-.5)
 function f(x,y,k){
  x/=k;y/=k
  let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
  a*=a*(3-2*a);b*=b*(3-2*b)
  const g=(i,j)=>noise[(i&255)+256*(j&255)]
  return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=4*(N*y+x),u=x+38*f(x,y,47),v=.71*y+26*f(x,y,39)
  const a=f(u,v,44)+.69*f(u,v,17)+.36*f(u,v,8)+.22*f(u,v,4)+.14*f(u,v,2)
  d[i]=249;d[i+1]=189;d[i+2]=110;d[i+3]=Math.max(0,49+102*a)
 }
 c.putImageData(im,0,0)
 return veil=canvas.toDataURL()
}
function stand(host,options,pic,state){
 const pane=host.querySelector('.ar-model'),wrap=host.querySelector('.ar-stage'),motion=host.querySelector('[data-do="spin"]')
 let gpu=renderers.get(host),raf,model,root,drag,last=0,frame=0,span=1,wide=1,eye=.5,staticImage,unitDef,closed=false
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,100)
 if(gpu)clearTimeout(gpu.timer)
 if(!gpu&&options.quality!=='canvas'){
  const c=document.createElement('canvas')
  const gl=c.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(gl)try{
   gpu={r:new T.WebGLRenderer({canvas:c,context:gl,alpha:true,antialias:true})}
   renderers.set(host,gpu)
  }catch{}
 }
 const renderer=gpu?.r
 if(renderer){
  renderer.setClearColor(0,0)
  pane.replaceChildren(renderer.domElement)
  scene.add(new T.HemisphereLight(0xffeed9,0xac8f7a,1.18))
  function light(color,energy,x,y,z){const l=new T.DirectionalLight(color,energy);l.position.set(x,y,z);scene.add(l)}
  light(0xffe6bf,2.1,-3,5,4);light(0xffaa45,3.55,2,2,-3);light(0xb9dbff,.82,4,0,3)
  root=new T.Group();scene.add(root)
 }
 function update(){
  if(!model||closed)return
  if(!renderer){
   try{
    staticImage=softwarePortrait(model,-state.yaw,state.pitch)
    if(!staticImage)throw Error('Missing image')
    staticImage.className='ar-static';pane.replaceChildren(staticImage)
    staticImage.style.transform='scale('+state.zoom+')'
   }catch{pane.innerHTML=pic(unitDef)}
   return
  }
  const rw=pane.clientWidth||1,rh=pane.clientHeight||1
  const aspect=rw/rh,t=state.pitch
  const half=.56*Math.max(span*Math.cos(t)+wide*Math.abs(Math.sin(t))*.65,wide/aspect)/state.zoom
  Object.assign(camera,{top:half,bottom:-half,left:-half*aspect,right:half*aspect})
  camera.position.set(0,eye+Math.sin(t)*16,Math.cos(t)*16);camera.lookAt(0,eye,0);camera.updateProjectionMatrix()
  root.rotation.y=state.yaw;renderer.render(scene,camera)
 }
 function resize(){
  if(!renderer||closed)return
  const w=Math.max(1,pane.clientWidth),h=Math.max(1,pane.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,options.quality==='low'?1:2,2048/w,2336/h))
  renderer.setSize(w,h,false);update()
 }
 const obs=new ResizeObserver(resize);obs.observe(pane);resize()
 function loop(t){
  if(closed)return
  raf=requestAnimationFrame(loop)
  if(!model||t-last<31||document.hidden)return
  const delta=Math.min(.09,(t-last)*.001);last=t;frame+=delta
  if(state.spin&&!drag)state.yaw+=delta*.274
  model.userData.tick?.(frame,'idle',0);update()
 }
 if(renderer)raf=requestAnimationFrame(loop)
 function spinUI(){
  if(!renderer){motion.hidden=true;return}
  const msg=state.spin?'Pause rotation':'Rotate automatically'
  motion.setAttribute('aria-label',msg);motion.dataset.tip=msg;motion.innerHTML=ico(state.spin?'pause':'play')
 }
 spinUI()
 function release(){if(model){root?.remove(model);model.userData.dispose?.();model=null}}
 function set(u,p){
  release();unitDef=rideModel(items[u.def],u)
  model=folkRole(u)?folkModel(u,p):!u.viking&&bespoke(unitDef)?modelFor(unitDef,u.livery||p.color,true):character(royalModel(unitDef,u),u.era,p.nation,u.livery||p.color,u.gear,u.gem,u.female,undefined,u.viking)
  dress(model,u,true)
  model.userData.tick?.(frame,'idle',0)
  const box=new T.Box3().setFromObject(model),sz=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3())
  span=sz.y;wide=Math.hypot(sz.x,sz.z);eye=mid.y
  if(root){model.position.x-=mid.x;model.position.z-=mid.z;root.add(model)}
  update()
 }
 function command(key){
  if(key==='spin'){state.spin=!state.spin;spinUI();return}
  if(key==='minus'||key==='plus')state.zoom=clamp(state.zoom*(key==='plus'?1.16:.8621),.66,1.89)
  if(key==='reset'){state.yaw=.38;state.pitch=.105;state.zoom=1}
  if(key==='turnLeft'||key==='turnRight'){state.spin=false;state.yaw+=key==='turnLeft'?-.48:.48;spinUI()}
  update()
 }
 pane.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault();pane.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,a:state.yaw,t:state.pitch}
  state.spin=false;spinUI()
 }
 pane.onpointermove=e=>{
  if(!drag)return
  state.yaw=drag.a+(e.clientX-drag.x)*.012
  state.pitch=clamp(drag.t+(e.clientY-drag.y)*.006,-.12,.91)
  if(renderer)update()
 }
 pane.onlostpointercapture=()=>{drag=null;if(!renderer)update()}
 pane.onwheel=e=>{e.preventDefault();e.stopPropagation();command(e.deltaY<0?'plus':'minus')}
 wrap.querySelector('.ar-mist').style.backgroundImage='url('+smoke()+')'
 return {set,command,dispose(){
  closed=true;cancelAnimationFrame(raf);obs.disconnect();release()
  pane.onpointerdown=pane.onpointermove=pane.onwheel=pane.onlostpointercapture=null
  if(gpu)gpu.timer=setTimeout(()=>{renderer.dispose();renderer.forceContextLoss();renderers.delete(host)},225)
 }}
}
function unitInfo(u,p,s){
 const d=items[u.def],grade=rank(u),lvl=cuts[grade],next=cuts[grade+1]
 const progress=next?(u.kills-lvl)/(next-lvl):1,hp=clamp(u.hp/u.max,0,1)
 const mods=packStats(u,s.time,s)
 const attack=Math.round(attackPower(u)*(1+royalGlory(s,p))*(1+mods.attack)*(1+u.gear*.18+grade*.05+(p.mods.power||0)))
 const lines=[['sword','Attack',attack],['shield','Armour',num(u.armor+mods.armor+u.gear+(p.mods.armor||0))],['target','Range',num(u.range)+' m'],['boot','Speed',num(u.spd*(1+mods.speed))+' m/s']]
 const statuses=[royalGlory(s,p)?'Glory +'+p.court.glory+'%':null,u.riding?'Mounted · +10% attack':u.horseHp?'On foot':null,u.blessed>s.time?'Blessed':null,u.sick>s.time?'Sick':null,u.up?'Modernizing':null,u.guard?'Household guard':null].filter(Boolean)
 const rankIcons=ranks.map((r,j)=>{
  const label=r.n+' · '+cuts[j]+' kills · +'+j*5+'% attack'
  return '<span class="'+(j===grade?'current':j<grade?'earned':'')+'" data-tip="'+label+'" aria-label="'+label+'">'+ico(marks[j])+'</span>'
 }).join('')
 let name=display(u,p),alias=u.royal||u.nickname||u.guard
 const role=d.k.replace(/^Class [0-9]+ /,'')
 return '<div class="ar-eyebrow">'+esc(eras[u.era-1])+' · Era '+roman[u.era]+'</div>'+
 '<div class="ar-name"><h2 class="'+(name.length>18?'ar-long':'')+'">'+esc(name)+'</h2>'+(u.royal?'':localButton('rename','card','Rename this unit'))+'</div>'+
 '<div class="ar-class">'+esc(alias?d.title:role)+(statuses.length?' · '+statuses.join(' · '):'')+'</div>'+
 '<div class="ar-health"><span>Health</span><strong>'+Math.ceil(u.hp)+' <small>/ '+u.max+'</small></strong></div><div class="ar-bar ar-hp"><i style="width:'+100*hp+'%"></i></div>'+
 (u.horseHp?'<div class="ar-health"><span>Warhorse</span><strong>'+Math.ceil(u.horseHp)+' <small>/ '+HORSE_HP+'</small></strong></div><div class="ar-bar"><i style="width:'+100*u.horseHp/HORSE_HP+'%"></i></div>':'')+
 '<div class="ar-stats">'+lines.map(([icon,k,n])=>'<div data-tip="'+(k==='Attack'?'Base attack with gear and rank, before situational bonuses':k==='Armour'?'Physical protection including gear':k==='Range'?'Attack reach before weather effects':'Base movement speed')+'">'+ico(icon)+'<span>'+k+'</span><b>'+n+'</b></div>').join('')+'</div>'+
 section('Expertise',u.kills+' '+(u.kills===1?'kill':'kills'))+
 '<div class="ar-rank"><strong>'+rankBadge(u)+ranks[grade].n+'</strong><span>'+(next?u.kills+' / '+next+' to '+ranks[grade+1].n:'Maximum rank')+'</span></div><div class="ar-bar"><i style="width:'+progress*100+'%"></i></div>'+
 '<div class="ar-ranks">'+rankIcons+'</div><p class="ar-perk">'+(grade?'+'+grade*5+'% attack from rank. ':'')+(next?'Next rank adds 5% attack.':'')+'</p>'+
 (d.m['Strong vs']?'<div class="ar-match"><p><b>Strong against</b> '+esc(d.m['Strong vs'])+'</p><p><b>Vulnerable to</b> '+esc(d.m['Weak vs'])+'</p></div>':d.t?'<div class="ar-match"><p>'+esc(d.t)+'</p></div>':'')
}
function gearInfo(units,u,p,s){
 const group=units.length>1,counts=p.counts||{},eligible=units.filter(v=>v.era<p.era&&!v.up),atForge=counts.Forge||counts['Imperial Forge']
 function order(act,icon,name,description,cost,lock='',extra=''){
  const need=Object.entries(cost).find(([k,n])=>p.stock[k]<n)
  let reason=lock||(need?'Need '+need[1]+' '+need[0]:'')
  return '<button class="ar-order '+extra+(reason?' ar-off':'')+'" type="button" data-act="'+act+'" data-tip="'+esc(description+(reason?' · '+reason:''))+'">'+ico(icon)+'<span><b>'+name+'</b><small>'+esc(reason||description)+'</small></span><i>'+price(cost)+'</i></button>'
 }
 const gems=[['Fire','+22% damage, reduced to +11% in rain','#f6824e'],['Ice','Slow enemies for 2.6 seconds','#85ddfb'],['Power','+35% damage','#d49aff']]
 const stones=gems.map(([name,desc,col])=>'<button type="button" style="--jewel:'+col+'" class="ar-stone'+(u.gem===name?' ar-set':'')+'" data-act="equip-'+name+'" data-tip="'+desc+' · 40 gold and 20 iron per unit">'+ico('gem')+'<b>'+name+'</b><small>'+(u.gem===name?'Equipped':name==='Fire'?s.w.rain?'+11% damage':'+22% damage':name==='Ice'?'Slow 2.6s':'+35% damage')+'</small></button>').join('')
 const selected=group?units.length+' selected · per unit':'1 selected'
 return section('Equipment',selected)+
 '<div class="ar-tier"><span>Gear level</span><div>'+[1,2,3].map(n=>'<i class="'+(u.gear>=n?'active':'')+'"></i>').join('')+'</div><b>'+u.gear+' / 3</b></div>'+
 order('equip-gear','anvil','Temper gear','+18% attack and +1 armour',{gold:20,iron:25},!atForge?'Requires a forge':units.every(v=>v.gear>=3)?'Maximum level':'')+
 order('equip-heal','cross','Field treatment','Fully heal and clear sickness',{food:20},!counts.Infirmary&&!counts.Apothecary&&!counts['Field hospital']?'Requires an infirmary':units.every(v=>v.hp>=v.max&&!v.sick)?'At full health':'')+
 (eligible.length?order('modern','hammer','Modernize','Return to a military building',modernCost(p,eligible[0])):'')+
 section('Elemental stone',price({gold:40,iron:20}))+
 '<div class="ar-gems">'+stones+'</div><p class="ar-note">'+(counts['Gem cutter']?'Each stone replaces the current one.':'Build a gem cutter to set stones.')+'</p>'+
 section('Army orders','All troops')+'<div class="ar-orders">'+
 order('rally','banner','Rally','+18% attack for 35s',{influence:35})+
 order('bless','flame','Blessing','Cleanse and bless for 25s',{faith:30})+'</div>'
}
function workshop(drawer,s,p,selectedUnits,pic,prefs={},member){
 const units=selectedUnits.filter(u=>u.kind==='u'&&u.hp>0&&u.team===p.id)
 if(!units.length){drawer.innerHTML='<button data-act="cancel">Return to battle</button>';return ()=>{}}
 const id=units.map(v=>v.id).join('-'),old=memory.get(s)
 const state=old?.id===id?old:{id,index:0,yaw:.38,pitch:.105,zoom:1,spin:!matchMedia('(prefers-reduced-motion: reduce)').matches,scroll:0,left:0,right:0}
 if(member&&units.includes(member))state.index=units.indexOf(member)
 memory.set(s,state)
 const sky=rand(17)
 const sparks=Array.from({length:32},(_,i)=>'<i style="left:'+(sky()*100)+'%;bottom:'+(sky()*94)+'%;animation-delay:-'+sky()*10+'s"></i>').join('')
 drawer.innerHTML='<div class="ar-head"><div class="ar-nation">'+shield(s.cfg.arms,p.nation)+'<span>'+esc(p.nation)+'</span></div><h1>Armoury</h1><div class="ar-purse">'+['food','gold','iron','faith','influence'].map(k=>money(k,Math.floor(p.stock[k]))).join('')+'</div><button type="button" class="ar-x" data-act="cancel" aria-label="Close armoury" data-tip="Return to battle · Esc">'+ico('close')+'</button></div>'+
 '<div class="ar-layout"><section class="ar-left"><div class="ar-bio"></div><div class="ar-team"></div></section>'+
 '<section class="ar-stage"><div class="ar-mist"></div><div class="ar-sparks">'+sparks+'</div><div class="ar-ring"></div><div class="ar-model" aria-label="Drag to turn the model"></div>'+
 '<div class="ar-nav">'+localButton('turnLeft','back','Turn left')+localButton('minus','minus','Zoom out')+localButton('spin','pause','Pause rotation')+localButton('plus','plus','Zoom in')+localButton('turnRight','forward','Turn right')+'</div><button type="button" data-do="reset" class="ar-reset">Reset view</button></section>'+
 '<section class="ar-right"><div class="ar-livery"></div><div class="ar-kit"></div></section></div>'
 const find=q=>drawer.querySelector(q),bio=find('.ar-bio'),team=find('.ar-team'),kit=find('.ar-kit'),livery=find('.ar-livery')
 const stage=stand(drawer,prefs,pic,state)
 let active
 function colorsUI(){
  const color=active.livery||p.color
  livery.innerHTML=section('Livery','<button type="button" data-do="original">Reset</button>')+
   '<div class="ar-cloth">'+colors.map(([n,c])=>'<button type="button" data-color="'+c+'" style="--dye:'+c+'" aria-label="'+n+'" aria-pressed="'+(color===c)+'" data-tip="'+n+'"></button>').join('')+'</div>'+
   (units.length>1?'<button type="button" class="ar-apply" data-do="apply">'+ico('shirt')+' Apply colour to all '+units.length+'</button>':'')
 }
 function roster(){
  team.innerHTML=section('Roster',(state.index+1)+' / '+units.length)+
  '<div class="ar-lineup">'+(units.length>1?localButton('prev','back','Previous unit'):'')+'<div class="ar-faces">'+units.map((v,j)=>'<button type="button" aria-label="'+esc(display(v,p))+' '+(j+1)+'" data-member="'+j+'" data-tip="'+esc(display(v,p))+' · '+v.kills+' kills" aria-pressed="'+(j===state.index)+'" style="--dye:'+(v.livery||p.color)+'">'+pic(items[v.def])+'</button>').join('')+'</div>'+(units.length>1?localButton('next','forward','Next unit'):'')+'</div>'
  const row=team.querySelector('.ar-faces'),curr=row.children[state.index]
  row.scrollLeft=curr.offsetLeft+curr.offsetWidth/2-row.clientWidth/2
 }
 function paint(){
  active=units[state.index];stage.set(active,p)
  bio.innerHTML=unitInfo(active,p,s);kit.innerHTML=gearInfo(units,active,p,s);colorsUI();roster()
 }
 function tint(v,c){if(!c||c===p.color)delete v.livery;else v.livery=c}
 function click(e){
  const b=e.target.closest('button')
  if(!b||b.dataset.act||b.dataset.hoardTab)return
  const {member,color,do:k}=b.dataset
  if(member!==undefined||k==='next'||k==='prev'){
   state.index=member===undefined?(state.index+(k==='next'?1:units.length-1))%units.length:+member
   state.zoom=1;state.yaw=.38;paint();return
  }
  if(k==='rename'){
   const name=bio.querySelector('.ar-name')
   name.innerHTML='<input aria-label="Unit name" placeholder="'+esc(items[active.def].title)+'" maxlength="24" autocomplete="off">'+localButton('saveName','forward','Save name')
   const input=name.querySelector('input');input.value=active.nickname||'';input.focus();input.select()
   input.onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.key==='Enter')name.querySelector('button').click();else paint()}}
   return
  }
  if(k==='saveName'){
   const value=bio.querySelector('input').value.trim().slice(0,24)
   if(value)active.nickname=value;else delete active.nickname
   bio.innerHTML=unitInfo(active,p,s);roster();return
  }
  if(k==='apply'){units.forEach(v=>tint(v,active.livery));roster();b.innerHTML=ico('shirt')+' Colour applied';return}
  if(color||k==='original'){tint(active,color);colorsUI();stage.set(active,p);roster();return}
  stage.command(k)
 }
 paint()
 const left=find('.ar-left'),right=find('.ar-right')
 drawer.scrollTop=state.scroll;left.scrollTop=state.left;right.scrollTop=state.right
 drawer.addEventListener('click',click)
 return ()=>{state.scroll=drawer.scrollTop;state.left=left.scrollTop;state.right=right.scrollTop;drawer.removeEventListener('click',click);stage.dispose()}
}

export function mountArmory(drawer,s,p,units,pic,prefs={},tab='bag',depart){
 return mountPacks(drawer,s,p,units,pic,prefs,tab,{workshop,stand,display,localButton,depart,active:()=>memory.get(s)?.index})
}
