import {obsidianStills} from './obsidian-stills.js'
import {royalModel,royalPlateId} from './glory.js'
import {royalStills} from './royal-stills.js'
import {sovereign} from './realm.js'
import * as T from 'three'
import {bespoke,modelFor} from './companyModels.js'
import {canRide,nativeHorse,rideModel,attackPower} from './mounts.js'
import {character} from './units.js'
import {building} from './buildings.js'
import {cityBuildings,cityTroops,items,B,heroDef,roster,elites,isUnit,clamp,roman,rangedBow} from './world.js'
import {stills as baseArt} from './stills.js'
import {ukrainianPlans,ukrainianArt} from './ukraine.js'
import {homePlots} from './fjord.js'
import {ravenArt} from './village-art.js'
import {goldMine,animateMine} from './gold-mine.js'
import {ironMine,animateIron} from './iron-mine.js'
import {westernPlans,westernArt} from './west.js'
import {westArt} from './west-stills.js'
import {orderKnights} from './world.js'
import {goldArt} from './gold-stills.js'
import {vikingShip,isNorthShip} from './vikingShip.js'
import {north,traits,galleryOrder} from './raven.js'
import {cityArt} from './city-stills.js'
import {byzantineArt} from './byzantine-stills.js'
import refugeArt from './assets/royal-refuge.png'
const stills={royalRefuge:refugeArt,...baseArt,...royalStills,...obsidianStills,...ravenArt,...cityArt,...byzantineArt,...goldArt,...westArt}
import {animal} from './wildlife.js'
import {fish} from './shoals.js'
import {ico} from './ui.js'

const wildlifePlates=[
 {key:'sheep',title:'Sheep',role:'Livestock',copy:'Select a worker and tap a sheep to gather food. Flocks graze close to your manor, keeping the return trip short.',
  facts:[[100,'Food per sheep'],['+50%','Herder speed']],poses:['Idle','Walk','Graze']},
 {key:'deer',title:'Deer',role:'Wild game',copy:'Send a worker to hunt deer near the woods. Deer can flee a hunter, so build a hunting camp nearby for faster deliveries.',
  facts:[[140,'Food per deer'],['3.2 m/s','Sprint']],poses:['Idle','Walk','Graze','Run']},
 {key:'fish',title:'Rainbow trout',role:'River fishing',copy:'Fish from the bank with a worker, or send a boat when the river is free of ice. A depleted shoal returns in 90 seconds.',
  facts:[[250,'Food per shoal'],['4/s','Fishing boat']],poses:['Swim','Glide','Dart']}
]
const unitPoses=['Idle','March','Strike']

export const plates=[
 ['hero','Aveline',heroDef,1,'Spear captain','Rally grants nearby troops 18% more attack for 15 seconds. Recall her at the Hall of Glory for 180 gold.'],
 ...roster.slice(1).map(h=>[h.artKey,h.n,h,h.req,h.profession,h.ability+' · '+h.summary+' Range '+h.radiusM+' m. Ready again in '+h.cooldown+' seconds.']),
 ...elites.map((e,j)=>[e.artKey,e.n,e,e.req,['Shield infantry','Elite infantry','Elite cavalry'][j],e.t+' Also available at the Hall of Glory.']),
 ['spear','Shield spearman',items[51],3,'Infantry','A long spear and overlapping armour make this infantryman a natural front rank for archers.'],
 ['guard','Praetorian',items[55],1,'Imperial guard','Layered metal scales, a crested helm and a broad painted shield distinguish the guard.'],
 ['knight','Knight of the Lily',items[73],4,'Cavalry','Use the knight’s speed to circle behind a shield line or intercept a raiding party.'],
 ['farm','Farm',B[7],1,'Husbandry','A mill within 10 m raises yields by 30%. Fields lie fallow in winter.',5],
 ['granary','Granary',B[3],1,'Food storage','Stores deliveries and boosts farm yields across your realm.',2],
 ['house','Cottage',B[1],1,'Housing','A small farmstead with a woven fence and chicken yard. Each house adds five population slots.'],
 ['market','Market',B[4],2,'Commerce','A tiled market hall with a belfry and shaded trading bays. Exchange supplies here for gold.'],
 ['manor','Royal manor',B[0],4,'Seat of power','The centre of your settlement. Visit the court, train workers and defend the crown.'],
 ['outpost','Watchtower',B[42],1,'Defence','A timber gallery projects over the stone tower. Place it near a crossing to cover the approach.'],
 ['cathedral','Cathedral',items[511],4,'Sacred landmark','A rose window, copperwork and stained glass mark the tall Gothic nave.'],
 ['oracle','Sun Oracle',B[64],2,'Sacred site','A bronze dome shelters a ring of columns. Each oracle yields 2 faith and 0.3 influence per second.'],
 ['hall','Hall of Glory',B[65],2,'Military landmark','Recruit Dorian for 4,500 gold, recall fallen heroes or train elite troops. The hall also earns 0.5 influence per second.'],
 ['port','Harbour',B[30],2,'River trade','Place a dock beside the river to launch your fleet. Look for the galley’s moving oars and wind-filled sail.']
].map(([key,title,def,era,role,copy,levels=1],index)=>({key,title,def,era,role,copy,levels,index,unit:isUnit(def)}))
for(const royalStyle of ['crown','obsidian'])for(const female of [false,true])plates.push({
 key:royalPlateId({royalStyle,female}),female,royal:true,def:royalModel(sovereign,{royal:true,royalStyle}),era:4,levels:1,index:plates.length,unit:true,
 title:(royalStyle==='obsidian'?'Obsidian ':'')+(female?'Queen':'King'),role:'Sovereign',facts:[['10–30%','Glory'],['12 m','Lion’s Call'],['6 s','Sun Aegis']],
 copy:'A living monarch strengthens the whole realm. Lion’s Call heals nearby soldiers and quickens their march. Sun Aegis shields all your units from strikes.'
})
for(const entry of wildlifePlates)plates.push({...entry,def:entry.key,wild:true,index:plates.length,levels:1,unit:false})
const navalPoses={ship:['Idle','Row','Volley'],drakkar:['Idle','Row','Attack'],knarr:['Idle','Row','Fish'],demo:['Idle','Row']}
const extraPoses={villager:['Idle','Walk','Work'],volur:['Idle','Walk','Bless'],maiden:['Idle','March','Throw'],skane:['Idle','March','Fire']}
for(const kind of galleryOrder){
 const v=north[kind],unit=!!v.unit
 plates.push({key:'raven-'+kind,viking:kind,def:v.unit||v.item||B[{hall:52,tower:49,grove:41}[kind]],era:v.era||3,style:v.style,attachment:v.attachment,index:plates.length,levels:1,unit,
  ship:isNorthShip(kind),poses:navalPoses[kind]||extraPoses[kind],female:v.female,
  title:v.name,role:'Vikings · '+traits[kind],copy:v.description,
  facts:v.facts||[[v.hp,kind==='hall'?'Base health':'Health'],[v.atk,'Attack'],unit?[v.armor,'Armour']:[v.range+' m','Range']]})
}
for(const def of [...cityBuildings,...cityTroops]){
 const unit=isUnit(def)
 plates.push({key:def.civic,civic:def.civic,index:plates.length,def,title:def.title,role:unit?def.m['Trained at']:def.k,
  copy:def.t,era:def.req,unit,levels:1,poses:def.civic==='arbalist'?['Idle','March','Fire']:undefined})
}
for(const [key,def,title,copy] of [
 ['byzantine',B[0],'Byzantine Town Center','The seat of the court recruits workers and protects the crown. Each era adds to the courtyard and its surrounding halls.'],
 ['barracks',B[26],'Byzantine Barracks','Train infantry between twin watchtowers. The open colonnades lead from the practice yard to a tiled gallery.']
])plates.push({key,imperial:true,title,copy,index:plates.length,def,era:1,levels:4,unit:false,role:'Byzantine architecture'})
plates.push({key:'armsShop',def:B[71],index:plates.length,era:1,levels:1,unit:false,title:B[71].title,role:'Military trade',copy:B[71].t})
plates.push({key:'royalRefuge',def:B[72],index:plates.length,era:4,levels:1,unit:false,title:B[72].title,role:'Defence',copy:B[72].t+' In Era IV, select a completed refuge and choose Shelter. Choose Leave to return to the field.'})
for(const [key,home] of Object.entries(homePlots)){
 plates.push({key:'fjord-'+key,home:key,def:B[1],era:3,index:plates.length,levels:1,unit:false,
  title:home.title,role:'Viking settlement',copy:'Part of an independent settlement. These small plots face the Longhouse and leave paths between the buildings.',
  facts:[[Math.round((Number(B[1].m.HP)||2300)*home.scale),'Health']]})
}
for(const {key,def,title,copy,era} of ukrainianPlans){
 const epochs=key==='manor'?[4,6,8]:[era]
 plates.push({key:'ua-'+key,epochs,def,era,index:plates.length,levels:epochs.length,unit:false,
  title,copy,role:'Ukraine · Architecture'})
}
for(const [key,title,mine,animate,copy] of [
 ['gold-mine','Gold mine',goldMine,animateMine,'Send a worker to the mine. The cart shuttles along the rails while gold is being extracted. A nearby storehouse shortens the return trip.'],
 ['iron-mine','Iron mine',ironMine,animateIron,'Assign a worker to extract iron for troops and equipment. The iron cart tips its load at the end of the track. Miners share the output of each deposit.']
])plates.push({key,title,mine,animate,copy,def:key,era:1,levels:1,unit:false,index:plates.length,
 role:'Resources · Mining',poses:['Idle','Working'],facts:[['0.4/s','Base rate'],['0.5/s','Mine limit'],[16,'Base carry']]})
for(const nation of ['France','England']){
 const english=nation==='England'
 plates.push({key:english?'rangedBowEngland':'rangedBow',nation,def:rangedBow,era:rangedBow.req,levels:1,unit:true,index:plates.length,
  title:rangedBow.title,role:nation+' · Archery range',
  copy:'Train at an Era II Archery range. Gain 5 m beyond the longest standard bow and 20% more arrow damage. Use Fire Arrows to ignite buildings.',
  facts:[[rangedBow.m.HP,'Health'],[parseInt(rangedBow.m.Attack),'Attack'],[rangedBow.m.Range,'Reach']]})
}
for(const plan of westernPlans){
 plates.push({...plan,epochs:[1,4],era:4,levels:2,unit:false,index:plates.length,
  role:plan.nation+' · '+plan.def.title})
}
const liveries=['#1a53b5','#bb2136','#e2a72f']
for(const [index,def] of orderKnights.entries()){
 plates.push({def,key:def.artKey,title:def.title,role:'Barracks · Era III',copy:def.t,
  era:def.req,levels:1,unit:true,index:plates.length,color:liveries[index],gear:0})
}
export const plateId=(plate,level=1)=>plate.epochs&&plate.nation?westernArt(plate,plate.epochs[level-1]):
 plate.epochs?ukrainianArt(plate.def,'Ukraine',plate.epochs[level-1]):plate.key+(level>1?level:'')
const make=(item,level)=>item.mine?item.mine():item.epochs?building(item.def,item.epochs[level-1],item.nation||'Ukraine',item.color||'#205299'):
 item.home?building(item.def,3,'Vikings','#864a2e',0,'viking-'+item.key):item.imperial?building(item.def,level,'Rome','#2067ba',2,item.key):item.viking?
 (item.ship?vikingShip('#b34832',item.viking==='ship'?6:0,item.viking):
  item.unit?character(item.def,3,'Vikings','#864a2e',0,null,item.female,0,item.viking):building(item.def,item.era,'Vikings','#864a2e',0,'viking-'+(item.style||item.viking),item.attachment)):
 item.wild?(item.key==='fish'?fish(0):animal(item.key,0,true)):
 bespoke(item.def)?modelFor(item.def,'#254d87',true):
 item.unit?character(item.def,item.era,item.nation||(item.key==='guard'?'Rome':'France'),item.color||(item.nation==='England'?'#b92236':'#235db6'),item.gear??(item.key==='knight'?2:1),null,item.female):
 building(item.def,item.levels>1?level:item.era,'France','#2067ba',item.def===B[0]?2:0)

export function studio(canvas,capture=false){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:capture,powerPreference:'high-performance'})
 if(!gl)return null
 const ext=gl.getExtension('WEBGL_debug_renderer_info'),software=ext&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:capture})
 renderer.setClearColor(0,0)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,150)
 const sun=new T.DirectionalLight(0xffe6c1,2.94),rim=new T.DirectionalLight(0xabceff,1.94)
 sun.position.set(-5,8,6);rim.position.set(6,4,-4)
 scene.add(sun,rim,new T.HemisphereLight(0xf6faff,0x94877e,1.53))
 const clay=new T.MeshStandardMaterial({color:0xc2bbb1,roughness:.72,side:T.DoubleSide})
 const mesh=new T.MeshBasicMaterial({color:0xb8dbf9,wireframe:true,transparent:true,opacity:.57})
 const pad=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShadowMaterial({opacity:.34}))
 pad.rotation.x=-Math.PI*.5;pad.receiveShadow=true;scene.add(pad)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.setScalar(software&&!capture?512:1024)
 let graze=0,previous=0
 let m,p,az,el,zoom=1,aim=new T.Vector3(),size=1,span=1,pan=0,w=1,h=1
 function reset(){
  az=({sheep:-.87,deer:-1.06,fish:-1.235,veteran:-.28,ranger:-.38,spartan:-.28,dorian:-.36,king:-.32,queen:-.32,obsidianKing:-.315,obsidianQueen:.277,guardelite:.17,riderelite:-.87,knight:.86})[p.key]??(p.viking&&p.unit?(p.viking==='bow'?-.53:-.29):p.unit?-.16:.72)
  if(p.mine)az=p.key==='iron-mine'?-.439:.493
  if(p.nation)az=-.74
  if(p.ship)az=-.898
  if(p.imperial)az=p.key==='barracks'?.41:.52
  if(p.civic)az=p.unit?(p.civic==='arbalist'?-.603:-.49):.532
  if(p.def.rideOverride||p.civic&&p.def.horse&&p.def.rideOverride!==false||p.viking==='knight'&&p.def.rideOverride!==false)az=p.key==='knight'?.86:p.key==='ranger'?.93:-.91
  el=p.ship?.34:p.wild?.138:p.unit?(bespoke(p.def)?.06:.14):.54
  if(p.mine)el=.417
  if(p.nation)el=.025
  if(p.key==='barracks'||p.kind==='barracks')el=.441
  if(p.key==='armsShop'){az=.365;el=.462}
  zoom=1;pan=0
 }
 function release(){
  if(!m)return
  scene.remove(m)
  m.userData.dispose?.()
  // Mine batches are built per preview. Their sibling meshes can share
  // a material, so release each resource just once on a plate change.
  if(p.mine){
   const assets=new Set()
   m.traverse(o=>{if(o.isMesh){assets.add(o.geometry);assets.add(o.material)}})
   for(const asset of assets)asset.dispose()
  }
  m=null
 }
 function load(item,level=1){
  release()
  graze=previous=0
  p=item;m=make(item,level);scene.add(m);reset()
  renderer.clippingPlanes=p.mine?[new T.Plane(new T.Vector3(0,1,0),.032)]:[]
  if(p.mine)p.animate(m,0,false,1,true)
  else if(p.unit||p.wild)m.userData.tick?.(0,'idle',0)
  else m.userData.tick?.(0,.68,0,0)
  m.updateMatrixWorld(true)
  // Fit actual vertex extents, including the spear and off-centre dock.
  const box=new T.Box3(),point=new T.Vector3()
  camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));camera.lookAt(0,0,0)
  const inv=camera.quaternion.clone().invert()
  let low=Infinity,max=0
  m.traverse(o=>{
   if(!o.isMesh||!o.visible)return
   if(!p.mine)o.castShadow=o.receiveShadow=true
   if(o.isSkinnedMesh)o.skeleton.update()
   for(let j=0;j<o.geometry.attributes.position.count;j++){
    o.getVertexPosition(j,point).applyMatrix4(o.matrixWorld)
    if(p.mine)point.y=Math.max(point.y,-.032)
    low=Math.min(low,point.y);max=Math.max(max,point.length())
    box.expandByPoint(point.applyQuaternion(inv))
   }
  })
  box.getCenter(aim).applyQuaternion(camera.quaternion)
  size=box.max.y-box.min.y;span=box.max.x-box.min.x
  if(p.index===0&&!p.def.rideOverride){aim.set(0,1.17,0);size=2.42;span=1.1}
  if(!Number.isFinite(size)||size<=0)throw Error('Empty model '+p.title)
  if(p.wild){span*=1.11;size*=1.08}
  // The upper bow tip rises past the idle bounds on a full draw.
  if(p.def.artKey==='rangedBow'){aim.y+=size*.03;size*=1.07;span*=1.06}
  pad.position.y=p.key==='fish'?low-.09:p.unit||p.wild?low-.003:Math.max(-.02,low)-.01;pad.scale.setScalar(max*5)
  sun.position.set(-5,8,6).normalize().multiplyScalar(max*3)
  Object.assign(sun.shadow.camera,{left:-max,right:max,bottom:-max,top:max,near:.01,far:max*6})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=max*.003;sun.shadow.bias=-.00018
 }
 function draw(t,action='idle',mode=0){
  if(!m)return
  if(p.mine)p.animate(m,t,action==='working',1,true)
  else if(p.key==='fish')m.userData.tick(t*(action==='glide'?.28:action==='dart'?1.92:1))
  else if(p.wild){
   const dt=t<previous?t:t-previous
   graze=clamp(graze+(action==='graze'?1:-1)*dt*2.7,0,1)
   previous=t
   m.userData.tick(t,action,graze*graze*(3-2*graze))
  }else if(p.unit){
   const work=action==='attack'&&(p.viking==='villager'||p.viking==='knarr')
   m.userData.tick?.(t,work?'work':action,action==='attack'?t%1:(t*1.15)%1)
   if(m.userData.norse){
    const show=action==='attack'&&mode===0
    m.userData.norse(t,{skillUntil:show?t+.85-t%1:0,shieldUntil:show&&p.viking==='shield'?t+.65-t%1:0},show)
   }
  }
  else m.userData.tick?.(t,.68,0,0)
  const shooting=p.key==='ranger'&&action==='attack'
  const ratio=w/h,scale=Math.max(shooting?(p.def.rideOverride?3.42:2.74):size,span/ratio)*(capture?.542:.555)/zoom
  camera.left=-scale*ratio;camera.right=-camera.left;camera.top=scale;camera.bottom=-scale
  const to=aim.clone();to.y+=pan*size+(shooting?.16:0)
  camera.position.set(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az)).multiplyScalar(44).add(to)
  camera.lookAt(to);camera.updateProjectionMatrix()
  scene.overrideMaterial=mode===1?clay:mode===2?mesh:null
  pad.visible=!mode
  renderer.render(scene,camera)
 }
 return {load,draw,reset,software,resize(width,height){w=width;h=height;renderer.setSize(w,h,false)},
  turn(dx,dy){az-=dx;el=clamp(el+dy,p.mine?.09:-.16,1.49)},zoomBy(f){zoom=clamp(zoom*f,.55,4.6);if(zoom<=1)pan=0},
  shift(d){pan=clamp(pan+d/zoom,-.6,.6)},
  dispose(){release();clay.dispose();mesh.dispose();pad.material.dispose();pad.geometry.dispose();sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()}}
}
const toggles=(group,values,selected=0)=>values.map((v,j)=>'<button data-'+group+'="'+j+'" aria-pressed="'+(j===selected)+'">'+v+'</button>').join('')
const step=(dir)=>'<button class="plateStep" data-dir="'+dir+'" aria-label="'+(dir>0?'Next':'Previous')+' model"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="'+(dir>0?'M8 3l9 9-9 9':'M16 3l-9 9 9 9')+'"/></svg></button>'
function medallion(){
 let rays=''
 for(let j=0;j<120;j++)rays+='<path d="M0 -288v'+(j%10?j%5?5:12:20)+'" transform="rotate('+j*3+')"/>'
 return '<svg class="compassRose" viewBox="-320 -320 640 640" fill="none" stroke="currentColor" aria-hidden="true"><circle r="301"/><circle r="295" stroke-width="2"/><circle r="265"/><circle r="241" stroke-dasharray="1 9" stroke-width="2"/>'+rays+[0,90,180,270].map(a=>'<path transform="rotate('+a+')" d="M-9 -291L0 -319 9 -291 0 -251Z" fill="#b9a170"/>').join('')+'</svg>'
}
export function openGallery(host,back,def=heroDef,era=0,riding=undefined){
 const root=document.createElement('section')
 root.className='exhibit';root.setAttribute('aria-label','3D Gallery')
 root.innerHTML=`
 <header><span>${ico('shield')} <b>3D Gallery</b></span><i></i><nav class="plateModes">${toggles('shading',['Colour','Clay','Mesh'])}</nav><i></i><button class="plateExit" aria-label="Close gallery">${ico('close')}</button></header>
 <section class="plateStage">${medallion()}<img alt="" hidden><canvas aria-label="Drag to rotate, pinch or scroll to zoom"></canvas>
 <div class="plateZoom"><button data-view="in" aria-label="Zoom in">${ico('plus')}</button><button data-view="out" aria-label="Zoom out">${ico('minus')}</button><button data-view="reset" aria-label="Reset camera">${ico('target')}</button></div></section>
 <section class="plateDetails"><article></article></section>
 <footer>${step(-1)}<nav class="plateStrip">${plates.map(p=>{
  const label=p.nation?p.title+' · '+p.nation:p.title
  return '<button data-plate="'+p.index+'" aria-label="'+label+'" title="'+label+'"><img alt="" src="'+stills[plateId(p,p.levels)]+'"></button>'
 }).join('')}</nav>${step(1)}</footer>`
 host.append(root)
 const find=q=>root.querySelector(q),canvas=find('canvas'),img=find('.plateStage img'),strip=find('.plateStrip'),details=find('article')
 let gpu=null,frame,p,level,mode=0,pose=0,start=performance.now(),discard=false
 // Only remember this gallery's previews. No references to battlefield units.
 const rides=new Map()
 if(typeof riding==='boolean')rides.set(def,riding)
 const rideKey=()=>p.viking?p.key:p.def
 const mounted=()=>rides.get(rideKey())??(p.viking==='knight'||nativeHorse(p.def))
 const rideable=()=>p.unit&&(p.viking?p.viking==='knight':canRide(p.def))
 const still=()=>stills[p.viking==='knight'&&!mounted()?'raven-knight-foot':plateId(p,level)]
 const previewAttack=()=>Math.round(10*attackPower({atk:p.viking?north[p.viking].atk:parseFloat(p.def.m.Attack),riding:mounted()}))/10
 const life=new AbortController()
 const on=(el,n,fn)=>el.addEventListener(n,fn,{signal:life.signal})
 const active=(k,index)=>root.querySelectorAll('[data-'+k+']').forEach(b=>b.setAttribute('aria-pressed',+b.dataset[k]===index))
 function fallback(){
  gpu?.dispose();gpu=null;root.classList.add('still');canvas.hidden=true;img.hidden=false
  if(p)img.src=still()
 }
 try{gpu=studio(canvas)}catch(e){console.warn('Gallery stills in use',e.message)}
 if(!gpu)fallback()
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  const dpr=Math.min(devicePixelRatio,3840/Math.max(1,w),2560/Math.max(1,h))
  if(gpu&&w&&h)gpu.resize(Math.round(w*dpr),Math.round(h*dpr))
 }
 const observe=new ResizeObserver(resize);observe.observe(canvas);resize()
 function preview(){
  if(!gpu)return
  const plate=rideable()?{...p,def:rideModel(p.def,{riding:mounted()})}:p
  try{gpu.load(plate,level)}catch(e){console.warn('Gallery load',e.message);fallback()}
 }
 function select(index,lv){
  const next=plates[(index+plates.length)%plates.length],swap=p!==next
  p=next;pose=0;level=lv||p.levels;start=performance.now()
  preview()
  if(!gpu)img.src=still()
  active('plate',p.index)
  const target=strip.children[p.index]
  if(swap)strip.scrollLeft=target.offsetLeft-(strip.clientWidth-target.offsetWidth)/2
  const stats=p.def.m,ride=rideable()&&(!!gpu||p.viking==='knight')
  const stances=ride?'<nav class="plateRide" aria-label="Preview stance">'+toggles('ride',[ico('shield')+'On foot',ico('horse')+'Mounted <span>+10% attack</span>'],Number(mounted()))+'</nav>':''
  let facts=p.facts?ride?p.facts.map(([v,k])=>[k==='Attack'?previewAttack():v,k]):p.facts:p.unit?[[stats.HP,'Health'],[ride?previewAttack():parseInt(stats.Attack),'Attack'],[parseInt(stats['Armour (melee / ranged)'])||0,'Armour']]:
    p.imperial||p.epochs?[[roman[p.epochs?.[level-1]??level],'Era'],[stats.HP,'Base health']]:
    p.levels>1?[[level+' / '+p.levels,'Level'],[p.def===B[7]?(level===1?'Base':'+'+(level-1)*10+'%'):(level===1?'+8%':'+12%'),'Farm yield']]:
    [[roman[p.era],'Era'],[stats.HP||2300,'Health']]
  const control=p.levels>1?'<div class="plateLevels">'+Array.from({length:p.levels},(_,j)=>'<button data-level="'+(j+1)+'" aria-label="'+(p.epochs?'Era '+roman[p.epochs[j]]:'Level '+(j+1))+'" aria-pressed="'+(level===j+1)+'"><img alt="" src="'+stills[plateId(p,j+1)]+'">'+roman[p.epochs?.[j]??j+1]+'</button>').join('')+'</div>':
    (p.unit||p.wild||p.mine)&&gpu?'<nav class="platePoses">'+toggles('pose',p.poses||unitPoses)+'</nav>':''
  details.classList.toggle('wildPlate',!!p.wild)
  details.classList.toggle('ridePlate',ride)
  details.innerHTML='<small>'+p.role+'</small><h2>'+p.title+'</h2><div class="plateFacts">'+facts.map(([v,k])=>'<div><b'+(ride&&k==='Attack'?' data-attack aria-live="polite"':'')+'>'+v+'</b><span>'+k+'</span></div>').join('')+'</div>'+stances+'<p>'+p.copy+'</p>'+control+'<div class="plateHint">'+(gpu?'Drag to turn · Pinch or scroll to zoom':'Still view · 3D needs WebGL 2')+'</div>'
  if(swap)details.parentElement.scrollTop=0
 }
 const pts=new Map(),length=()=>{const [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY})})
 on(canvas,'pointermove',e=>{
  if(!pts.has(e.pointerId)||!gpu)return
  const a=pts.get(e.pointerId),x=e.clientX,y=e.clientY,dy=(y-a.y)/canvas.clientHeight,old=pts.size===2?length():0
  if(pts.size===1){if(e.shiftKey||e.buttons===2)gpu.shift(dy);else gpu.turn((x-a.x)/canvas.clientHeight*5,dy*2.7)}
  pts.set(e.pointerId,{x,y})
  if(old>8){gpu.zoomBy(length()/old);gpu.shift(dy*.5)}
 })
 for(const tag of ['pointerup','pointercancel','lostpointercapture'])on(canvas,tag,e=>pts.delete(e.pointerId))
 on(canvas,'contextmenu',e=>e.preventDefault())
 on(canvas,'wheel',e=>{e.preventDefault();gpu?.zoomBy(Math.exp(clamp(-e.deltaY*.00185,-.35,.35)))})
 on(strip,'wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){strip.scrollLeft+=e.deltaY;e.preventDefault()}})
 on(root,'click',e=>{
  const b=e.target.closest('button');if(!b)return
  const d=b.dataset
  if(b.matches('.plateExit'))back()
  else if(d.dir)select(p.index+Number(d.dir))
  else if(d.plate)select(+d.plate)
  else if(d.level)select(p.index,+d.level)
  else if(d.shading){mode=+d.shading;active('shading',mode)}
  else if(d.pose){pose=+d.pose;active('pose',pose);start=performance.now()}
  else if(d.ride&&rideable()&&mounted()!==!!+d.ride){
   rides.set(rideKey(),!!+d.ride)
   preview()
   if(!gpu){select(p.index,level);return}
   active('ride',Number(mounted()))
   find('[data-attack]').textContent=previewAttack()
  }
  else if(d.view==='reset')gpu?.reset()
  else if(d.view)gpu?.zoomBy(d.view==='in'?1.24:1/1.24)
 })
 on(window,'keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(p.index+(e.key==='ArrowRight'?1:-1))}
 })
 on(canvas,'webglcontextlost',()=>{if(!discard&&gpu){fallback();select(p.index,level)}})
 const entry=plates.find(v=>v.key===def||!v.viking&&!v.imperial&&!v.royal&&!v.epochs&&!v.home&&v.def===def)||plates[0]
 select(entry.index,entry.epochs&&era?Math.max(1,entry.epochs.filter(e=>e<=era).length):era?Math.min(entry.levels,era):undefined)
 let lastPaint=0
 function animate(now){
  if(discard||!gpu)return
  if(now-lastPaint<(gpu.software?115:16)){frame=requestAnimationFrame(animate);return}
  lastPaint=now
  try{gpu.draw(Math.max(0,now-start)/1000,p.wild||p.mine?p.poses[pose].toLowerCase():['idle','walk','attack'][pose],mode)}catch(e){console.warn(e);fallback();select(p.index,level);return}
  frame=requestAnimationFrame(animate)
 }
 frame=requestAnimationFrame(animate)
 return ()=>{discard=true;life.abort();observe.disconnect();cancelAnimationFrame(frame);gpu?.dispose();root.remove()}
}
