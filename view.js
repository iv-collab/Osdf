import {adaptiveScale,mobileRatio,frameGoal} from './mobile-render.js'
import {clash} from './clash.js'
import {workings} from './mine-scene.js'
import {isMine,oreShare} from './goldfields.js'
import {fjordStyle} from './fjord.js'
import {hasSpringald} from './stone-combat.js'
import {previewBay,previewKey,stoneGhost} from './stone-preview.js'
import {stonePart,wallProgress} from './stone-kit.js'
import {drawBlueprint} from './blueprint.js'
import {lotSize} from './lot-sizes.js'
import {villageModel} from './village-model.js'
import {strongholdModel} from './stronghold-model.js'
import {riverbank} from './riverbank.js'
import {rangedSkill} from './ranged.js'
import {readyWall} from './shield-rig.js'
import {canRank,rankLayer} from './battle-ranks.js'
import {royalModel} from './glory.js'
import {activeStone,stones} from './stones.js'
import {aegis} from './glory.js'
import {folkModel} from './folk-model.js'
import {folkRole,folkKey} from './folk-profile.js'
import {antiquities} from './relic-scene.js'
import {elements} from './elements.js'
import {dress,outfitKey} from './worn.js'
import {packAura,spoilMarkers} from './dropFx.js'
import {bagLayer,sackHeight,sackRadius} from './drop-bag.js'
import {horizon} from './horizon.js'
import {perspective} from './perspective.js'
import {weatherLayer} from './weather-layer.js'
import {daylight} from './daylight.js'
import {attackPhase} from './attack-motion.js'
import {fieldKey,fieldSkills} from './field-orders.js'
import {byzantineKey} from './byzantineStyle.js'
import {districtStyle} from './burgh.js'
import {charterMark,townTint} from './charterMark.js'
import {hostile} from './alliance.js'
import {paintInsignia} from './insignia.js'
import {fieldFx} from './fieldFx.js'
import {contact,flight,canvasImpacts,flightFraction,paintWake} from './weaponFx.js'
import {skyBirds} from './skybirds.js'
import {lightPass} from './lightPass.js'
import {remountHerd} from './courser.js'
import {rideModel,cavalry,HORSE_HP} from './mounts.js'
import {volcanoField} from './volcano.js'
import {vents,eruption,exposed} from './caldera.js'
import {bespoke,modelFor} from './companyModels.js'
import {phone} from './phone.js'
import * as T from 'three'
import {ruinModel} from './ruin.js'
import {wildlife} from './wildlife.js'
import {shoals} from './shoals.js'
import {riverLife} from './waterlife.js'
import {drawRoadPlan} from './roadArt.js'
import {terrain} from './terrain.js'
import {character} from './units.js'
import {isVikingFigure} from './vikingModels.js'
import {building} from './buildings.js'
import {norseBuildings} from './vikingMuster.js'
import {castNet,isNorthShip,vikingShip} from './vikingShip.js'
import {fortModel} from './fortmodel.js'
import {engineModel} from './engine-model.js'
import {isFort,isGate,deckHeight,width as wallWidth} from './walls.js'
import {fireField} from './flames.js'
import {breachField} from './breach.js'
import {fallback} from './fallback.js'
import {items,B,clamp,main} from './world.js'
import {provinces,region} from './realm.js'
import {buildingScale,unitScale,horseScale,wildlifeScale,unitHeight,unitSpan,rungPitch,storeyHeightFactor} from './scale.js'
import {millRadius,fieldsNear,placeReason} from './sim.js'
import {$} from './ui.js'

export function view(s,prefs,f){
 const canvas=$('#view'),over=$('#layer'),ctx=over.getContext('2d')
 const promotions=rankLayer()
 const cinema4K=prefs.quality==='cinematic'
 const ultra=cinema4K||prefs.quality==='ultra'
 const small=prefs.quality==='low',force2=prefs.quality==='canvas'
 const balanced=phone&&prefs.quality==='auto'
 let aa=!small&&!balanced
 if(!force2&&!balanced&&prefs.quality==='auto'){
 const probe=document.createElement('canvas').getContext('webgl2')
 if(probe){
 let debug=probe.getExtension('WEBGL_debug_renderer_info')
 if(debug&&/swiftshader|llvmpipe|software/i.test(probe.getParameter(debug.UNMASKED_RENDERER_WEBGL)))aa=false
 probe.getExtension('WEBGL_lose_context')?.loseContext()
 }
 }
 const gl=!force2&&canvas.getContext('webgl2',{alpha:false,antialias:aa,powerPreference:phone?'default':'high-performance'})
 const ext=gl&&gl.getExtension('WEBGL_debug_renderer_info'),soft=gl&&/swiftshader|llvmpipe|software/i.test(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'')
 const low=small||balanced||soft&&prefs.quality==='auto'
 globalThis.hdArchitecture=!!gl&&!low
 globalThis.fineScans=!!gl&&ultra&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096
 let shade,renderer,scene,land,sun,amb,camera,baseCanvas,scale,w,h,ratio,ghost,ghostId,sm,lastTime=-1,objects=new Map(),sunKey=''
 const rings=[],disc=new T.RingGeometry(.975,1,80);disc.rotateX(-Math.PI/2)
 const good=new T.MeshBasicMaterial({color:0x84fbaa,opacity:.46,transparent:true,depthWrite:false}),bad=good.clone();bad.color.set(0xfb493f)
 if(gl){
 renderer=new T.WebGLRenderer({canvas,context:gl,antialias:aa})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=low&&soft?T.BasicShadowMap:T.PCFSoftShadowMap
 scene=new T.Scene();scene.background=new T.Color(0xc9d5c7);scene.fog=new T.Fog(0xd6d2b3,154,223)
 camera=new T.OrthographicCamera(-1,1,1,-1,.1,410)
 amb=new T.HemisphereLight(0xfffaf0,0x938776,1.35);sun=new T.DirectionalLight(0xffefda,2.88)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(balanced&&!soft?1536:low?1024:ultra?4096:2048)
 if(low)renderer.shadowMap.autoUpdate=false;sun.shadow.bias=-.0002;sun.shadow.normalBias=.026
 scene.add(amb,sun,sun.target)
 // One decoded 4K colour/normal pair can consume 171 MiB with mipmaps.
 // Keep the mobile landscape at 2K even if a large output was selected.
 land=terrain(scene,s.map,s.nodes,low,s.sites,globalThis.fineScans&&!phone&&!(navigator.deviceMemory<4))
 const floor=new T.PlaneGeometry(2,2);floor.rotateX(-Math.PI/2)
 shade=new T.InstancedMesh(floor,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float a=max(0.,1.-dot(v,v));gl_FragColor=vec4(.043,.033,.02,a*a*.44);}'}),1200)
 shade.frustumCulled=false;scene.add(shade)
 }else baseCanvas=canvas.getContext('2d')
 const valley=renderer?horizon(scene,s.map,low):null,inspect=renderer?perspective(s.map):null
 const light=renderer?daylight(sun,amb,scene,low,ultra,cinema4K):null
 let inPhoto=false
 const field=renderer&&!low?fieldFx(scene,s,ground,pose):null
 const impacts=canvasImpacts()
 const birds=renderer&&!low?skyBirds(scene,s,ground):null
 const grading=renderer&&!low?lightPass(renderer,ultra,cinema4K):null
 const fallAxis=new T.Vector3(),motion=new WeakMap()
 function animateUnit(u,t,pos,o,m){
  const strideScale=unitScale(items[u.def],u)
  const yaw=u.angle||0, mounted=cavalry(u), walking=u.action==='walk', prev=motion.get(u)
  let a=prev
  if(!a||t-a.t>.57||t<a.t){
   a={t,x:pos.x,z:pos.z,yaw,stride:0,bank:0,incline:0,speed:0,walk:0}
   motion.set(u,a)
  }
  const elapsed=t-a.t,dx=pos.x-a.x,dz=pos.z-a.z,travel=Math.hypot(dx,dz)
  // Measure the interpolated distance, not just the commanded speed. A
  // blocked formation can stand still even while a move order is active.
  if(elapsed>0){
   const moving=walking&&travel<.42+elapsed*18&&travel>1e-5
   const response=1-Math.exp(-14*elapsed)
   if(moving)a.stride+=travel/((mounted?4.25:2.85)*strideScale)
   a.speed+=((moving?travel/(elapsed*strideScale):0)-a.speed)*response
   a.walk+=(Number(moving)-a.walk)*response
  }
  const turn=Math.atan2(Math.sin(yaw-a.yaw),Math.cos(yaw-a.yaw))
  const rotation=clamp(turn*(1-Math.exp(-elapsed*(mounted?10:17))),-elapsed*10,elapsed*10)
  a.yaw+=rotation
  a.bank+=(clamp(-turn,-.86,.86)*(walking?(mounted?.135:.088):0)-a.bank)*(1-Math.exp(-elapsed*9))
  a.t=t;a.x=pos.x;a.z=pos.z
  const i=items[u.def],soldier=!i.siege&&!i.ship
  const off=t-u.unhorsedAt,landed=soldier&&!mounted&&off>=0&&off<.65
  // Animate against the very same timestamps that release the projectile or
  // strike. Standard rigs put contact at the wrap. Hero rigs key it mid-clip.
  const since=t-u.struck, force=u.hitForce||.35
  const hit=prefs.motion!=='reduced'&&soldier&&since>=0&&since<.41?Math.sin(Math.PI*(since/.41)**.62)*force:0
  const incoming=(u.hitFrom??yaw)-a.yaw, side=Math.sin(incoming), front=Math.cos(incoming)
  // Fit the wheelbase and hooves to rolling ground. Shorten the stride
  // sample for foot troops and keep the torso mostly upright on slopes.
  let incline=0
  if(!low&&!i.ship&&!u.post&&!u.wallPose&&!pos.lift&&(mounted||i.siege||walking)){
   const reach=(mounted||i.siege?.76:.32)*strideScale
   const x=reach*Math.sin(a.yaw),z=reach*Math.cos(a.yaw)
   const slope=(ground(pos.x-x,pos.z-z)-ground(pos.x+x,pos.z+z))/(2*reach)
   incline=clamp(slope*(i.siege?.87:mounted?.62:.26),-.21,.21)
  }
  a.incline+=(incline-a.incline)*(1-Math.exp(-elapsed*9))
  let pitch=a.incline-.16*hit*front
  o.position.x-=.115*hit*Math.sin(u.hitFrom??yaw)
  o.position.z-=.115*hit*Math.cos(u.hitFrom??yaw)
  if(landed){
   o.position.y+=1.02*horseScale*Math.max(0,1-7.7*off*off)
   pitch+=.31*Math.sin(Math.PI*off/.65)**2
  }
  const inCombat=u.action==='attack', special=bespoke(i)&&!u.viking
  const phase=inCombat?attackPhase(u,t,special,i.artKey==='ranger'):t*1.15%1
  const exhausted=clamp(1-2*u.hp/u.max,0,1),hailing=u.inspiredAt<=t&&t-u.inspiredAt<2?Math.sin((t-u.inspiredAt)*Math.PI/2):0
  if(special&&!inCombat)pitch+=.052*exhausted-.055*hailing
  if(soldier&&!mounted&&!u.post&&!u.wallPose&&prefs.motion!=='reduced'){
   // Shift weight into the strike, then settle back onto the planted foot.
   const beat=t-u.releaseAt
   if(inCombat&&u.range<=4&&beat>-.22&&beat<.32){
    const thrust=Math.sin(Math.PI*(beat+.22)/.54)**2
    pitch+=.105*thrust
    o.position.x+=.14*thrust*Math.sin(a.yaw)
    o.position.z+=.14*thrust*Math.cos(a.yaw)
   }
   if(walking)o.position.y+=.032*a.walk*(1-Math.cos(4*Math.PI*a.stride))
   else if(!inCombat&&u.action!=='climb')pitch+=.012*Math.sin(2.8*t+u.id)
  }
  o.rotation.set(pitch,u.wallPose?yaw:a.yaw,soldier?a.bank+.18*hit*side:0,'YXZ')
  m.userData.tick?.(t,u.action,phase,a.stride,u,a)
  if(soldier)m.userData.react?.(t+u.id,exhausted,hit,side,hailing,!!(s.w.winter||u.sick>t),!inCombat&&!walking,u.ward>t)
 }
 const grazers=renderer?wildlife(scene,s,low):null, fishing=renderer?shoals(scene,s,low):null
 const remounts=renderer?remountHerd(scene,s,ground,pose):null
 const aquatic=renderer?riverLife(scene,s.map,low):null
 const mines=renderer?workings(scene,s,low):null
 const banks=renderer?riverbank(scene,s,low):null
 const relics=renderer?antiquities(scene,s,low):null
 const mountain=renderer&&s.map.volcano?volcanoField(scene,s,low):null
 const flames=renderer?fireField(scene,s,low):null
 const breaches=breachField(scene,low)
 let blend=1,ruins=[]
 const paintWeather=weatherLayer(s,{low:low||!renderer,phone,cinema4K,canvas:!renderer})
 const dynamic=phone&&renderer&&!soft&&(balanced||prefs.quality==='high')
 const sampleScale=adaptiveScale()
 let factor=1,baseRatio=1
 function resize(){
 w=innerWidth;h=innerHeight;ratio=Math.min(devicePixelRatio||1,phone?(small?1.35:2):2.5,4096/w,phone?4096/h:2400/h)
 const mult=dynamic?mobileRatio(w,h,devicePixelRatio||1,prefs.resolution):cinema4K?Math.min(3840/Math.max(w,h),2160/Math.min(w,h),renderer?.capabilities.maxTextureSize/Math.max(w,h)||4):balanced&&!soft?Math.min(ratio,1.65,1680/Math.max(w,h),Math.sqrt(1500000/(w*h))):prefs.quality==='ultra'?Math.min(devicePixelRatio||1,4096/w,phone?4096/h:2400/h):low?Math.min(1,1200/w,soft?.75:1):Math.min(ratio,2,4096/w,2400/h)
 if(renderer&&cinema4K&&!phone)ratio=Math.max(mult,ratio)
 baseRatio=mult
 if(renderer){renderer.setPixelRatio(mult*factor);renderer.setSize(w,h,false)}else{canvas.width=w*ratio;canvas.height=h*ratio;baseCanvas.setTransform(ratio,0,0,ratio,0,0)}
 over.width=w*ratio;over.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
 }
 resize()
 function ground(x,z){return Math.max(.02,s.map.land(x,z))}
 function project(x,z,y=0){
 if(inPhoto)return inspect.project(x,ground(x,z)+y,z,w,h)
 let dx=x-f.x,dz=z-f.z
 return {x:w/2+(dx*c-dz*sn)*scale,y:h/2+((dx*sn+dz*c)*st-(ground(x,z)+y-.95)*ct)*scale}
 }
 let c,sn,ct,st
 function prep(){
 c=Math.cos(f.angle);sn=Math.sin(f.angle);ct=Math.cos(f.tilt);st=Math.sin(f.tilt)
 scale=Math.min(w/1.26,h)/f.zoom
 }
 prep()
 function unproject(x,y){
 let a=(x-w/2)/scale,d=(y-h/2)/scale,b=d/st,tx,tz
 for(let k=0;k<4;k++){tx=f.x+c*a+sn*b;tz=f.z-sn*a+c*b;b=(d+(ground(tx,tz)-.95)*ct)/st}
 return {x:tx,z:tz}
 }
 // World position and elevation must agree for drawing, targeting and box selection.
 function pose(v){
 if(v.rampart){
  const p=s.players[v.team]
  return {x:v.x,z:v.z,lift:v.rampart+ground(p.x,p.z)-ground(v.x,v.z)}
 }
 const lift=v.lift||0
 if(v.kind!=='u'&&v.kind!=='horse'&&!v.species)return {x:v.x,z:v.z,lift:v.kind==='corpse'?lift:0}
 const b=v.species||v.action==='walk'||v.action==='climb'||v.wallMarch?1-blend:0
 return {x:v.x+((v.oldX??v.x)-v.x)*b,z:v.z+((v.oldZ??v.z)-v.z)*b,lift:lift+((v.oldLift??lift)-lift)*(1-blend)}
 }
 function anchor(v,y=0){
 const p=pose(v)
 return project(p.x,p.z,p.lift+y)
 }
 function fort(v){return (v.kind==='b'||v.kind==='ruin')&&isFort(items[v.def])}
 function progress(v){return v.site?.12+.88*v.site:1}
 function deck(v){return deckHeight(items[v.def])*progress(v)}
 // Match the projected oriented footprint, including its vertical faces. A circular
 // check misses the ends and makes it hard to select a soldier beside a wall.
 function pickFort(v,x,y){
 const q=project(v.x,v.z),a=(v.angle||0)-f.angle,ca=Math.cos(a),sa=Math.sin(a)
 const lateral=(x-q.x)/scale,depth=(y-q.y)/(scale*st)
 const L=(v.span||5.6)/2+.11,D=wallWidth(v)+.12
 const top=depth+deck(v)*ct/st
 const u=lateral*ca-top*sa,k=lateral*sa+top*ca
 if(Math.abs(u)<=L&&Math.abs(k)<=D)return .025+.07*Math.abs(u)/L
 let near=depth,far=depth+Math.max(deck(v)+.45,Math.min(heightOf(v),deck(v)+1.4))*ct/st
 function clip(d,m,r){
 if(Math.abs(m)<1e-6)return Math.abs(d)<=r
 const a=(-r-d)/m,b=(r-d)/m
 near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b))
 return near<=far
 }
 if(!clip(lateral*ca,-sa,L)||!clip(lateral*sa,ca,D))return Infinity
 return .23+.08*Math.abs(lateral*ca-near*sa)/L
 }
 const marks=[],drops=spoilMarkers(),bags=renderer?bagLayer(scene,ground):null
 function pick(x,y){
 for(const m of marks)if(Math.abs(x-m.x)<=m.rx&&Math.abs(y-m.y)<=m.ry)return m.keep
 const dropped=drops.pick(x,y)
 if(dropped)return dropped
 let found=null,score=100
 function check(t,height,r,prio){
 let q=anchor(t,height*.42),dx=x-q.x,dy=y-q.y
 let d=Math.hypot(dx/Math.max(9,r*scale),dy/Math.max(11,(r*st+height*ct*.42)*scale))
 if(d<=1&&d+prio<score){found=t;score=d+prio}
 }
 for(let t of s.things){
 if(t.hidden)continue
 if(t.kind==='b'&&fort(t)){
 const d=pickFort(t,x,y)
 if(d<score){found=t;score=d}
 }
 else if(t.kind==='b')check(t,heightOf(t),t.r*.93,.2)
 else if(t.kind==='u'){
  const i=items[t.def],span=unitSpan(i,t),H=unitHeight(i,t),r=span<.6?.46:Math.max(.49,t.r*.91)
  const priority=t.lift>0?-.92:-.53
  check(t,H,r,priority)
  // Follow the hull, horse or chassis in projection without claiming
  // clicks in the empty area at its sides. Sail tips are not part of it.
  if(span>r+.28){
   const p=pose(t),dx=Math.sin(t.angle||0),dz=Math.cos(t.angle||0)
   const steps=Math.ceil((span-r)/r)
   for(let j=1;j<=steps;j++)for(const sign of [-1,1]){
    const distance=sign*(span-r*.7)*j/steps
    const q=project(p.x+dx*distance,p.z+dz*distance,p.lift+Math.min(H*.4,i.ship?.64:.83))
    const d=Math.hypot((x-q.x)/Math.max(8,r*scale),(y-q.y)/Math.max(10,r*scale*1.14))
    if(d<=1&&d+priority+.14<score){found=t;score=d+priority+.14}
   }
  }
 }
 else if(t.kind==='ruin'&&!t.gone&&(fort(t)||t.team===0))check(t,.4,fort(t)?2.1:Math.max(1.2,t.r),.78)
 else if(t.kind==='corpse'&&!t.gone)check(t,.3,t.r+.35,.65)
 }
 // The handle and the hovering medallion are separate targets. Keep the
 // unit selectable where a soldier stands in front of a ground bag.
 for(const v of s.drops||[])if(!v.gone&&v.spoils?.length)check(v,sackHeight,sackRadius+.065,-.25)
 // Sample flank, chest and head along the projected animal, rather than a
 // large circular hit area which would swallow clicks on a nearby rider.
 for(const horse of s.horses||[])if(horse.hp>0){
  const p=pose(horse),a=horse.angle||0
  for(const [d,h,r] of [[-.61,.93,.58],[0,1.07,.67],[.55,1.06,.56],[1.04,1.76,.46],[1.33,.62,.34]]){
   const q=project(p.x+Math.sin(a)*d*horseScale,p.z+Math.cos(a)*d*horseScale,h*horseScale)
   const m=Math.hypot((q.x-x)/Math.max(7,r*scale*horseScale),(q.y-y)/Math.max(9,r*scale*1.14*horseScale))
   if(m<=1&&m-.32<score){found=horse;score=m-.32}
  }
 }
 for(const t of s.wild)if(t.amount>0)check(t,heightOf(t),t.r*1.14*wildlifeScale(t.species),.015)
 if(!found){let v=unproject(x,y);for(let t of s.nodes)if(t.amount>0&&Math.abs(t.x-v.x)<8&&Math.abs(t.z-v.z)<9)check(t,t.type==='wood'?4*t.r:isMine(t)?t.r*1.14:1.3,(isMine(t)?1.05:1.17)*t.r,.3)}
 return found
 }
 function heightOf(u){
 if(u.kind==='drop')return sackHeight
 if(u.kind==='horse')return 2.26*horseScale
 if(u.species)return wildlifeScale(u.species)*(u.species==='fish'?.12:u.species==='deer'?1.95:1.26)
 if(u.kind==='node')return u.type==='wood'?3.4:isMine(u)?u.r*1.23:1.4
 if(u.kind==='u')return unitHeight(items[u.def],u)+.09
 if(u.kind!=='b')return .35
 if(fort(u))return (deckHeight(items[u.def])+(items[u.def]===B[51]?1.7:1))*progress(u)
 return Math.max(1.3,objects.get(u.id)?.height||(u.viking==='tower'?8.55:u.viking==='hall'?6.5:u.townKeep?(u.timber?10.93:12.83):u.r*1.35))*progress(u)
 }
 let closeZoom=false
 function closeDetail(u){
  return phone&&!small&&u.kind==='u'&&(folkRole(u)||bespoke(items[u.def]))&&
   closeZoom
 }
 function makeModel(u){
 const p=s.players[u.team],i=u.keep&&p.nation!=='Ukraine'&&!byzantineKey(prefs,p,items[u.def],u)?B[47]:rideModel(items[u.def],u)
 const b=u.kind==='b'||u.kind==='ruin',wall=fort(u)
 const skin=u.norse||fjordStyle(u)
 const style=skin?'viking-'+skin:b&&['hall','tower','grove','konungr'].includes(u.viking)?'viking-'+u.viking:districtStyle(u,i)||byzantineKey(prefs,p,i,u)
 const detailed=ultra||inPhoto||closeDetail(u)
 const m=folkRole(u)?folkModel(u,p,detailed?0:low?2:1):u.kind==='ruin'?ruinModel(u,i,low):u.village?villageModel(p.color,u.villageScale):u.stronghold?strongholdModel(u.style,p.color):wall?fortModel(i,u.era,p.nation,p.color,u.span||5.6,!!u.bastion,!!u.emplacement||hasSpringald(u)):b?building(i,u.era,p.nation,p.color,i===main?p.court?.crown?2:1:0,style,u.attachment,u.stones,u.crop,!!u.emplacement,!!u.sheltering):isNorthShip(u.viking)?vikingShip(u.livery||p.color,u.onboard,u.viking,u.gunners,u.spears):!u.viking&&bespoke(i)?modelFor(i,u.livery||p.color,detailed):character(royalModel(i,u),u.era,p.nation,u.livery||p.color,u.gear,u.gem,u.female,undefined,u.viking)
 if(b&&!wall&&!u.stronghold&&!u.village&&u.kind!=='ruin')m.scale.multiplyScalar(u.keep&&(!u.plotVersion||i===B[47])?6.55:u.viking||skin||u.town||u.plotVersion||s.cfg.layout===2?i.radius*buildingScale(i)*(u.townScale||1)*(u.plotVersion?lotSize(i).scale:1):u.r)
 if(u.kind==='u'){dress(m,u);if(u.wallPose)readyWall(m,u,u.livery||p.color,unitScale(i,u))}
 if(!b)m.scale.multiplyScalar(unitScale(i,u))
 else if(!wall&&!u.stronghold&&!u.village&&u.kind!=='ruin')m.scale.y*=storeyHeightFactor(i,u)
 if(m.userData.gunDeck)m.scale.y=m.userData.gunDeck
 let o=new T.Group();o.add(m);scene.add(o)
 // The host can have a normalized or stretched mesh. Mount in world metres
 // as a sibling so turning the mechanism never distorts its proportions.
 const battery=u.kind==='b'&&(u.emplacement||hasSpringald(u))?engineModel(u,p.color):null
 if(battery)o.add(battery)
 return {o,m,battery,height:wall?deckHeight(i)+1:b?new T.Box3().setFromObject(m).max.y:2}
 }
 function disposeModel(obj){scene.remove(obj.o);obj.char?.dispose();obj.battery?.userData.dispose();obj.m.userData.dispose?.()}
 function three(t,ui){
 const {wind,rain,snow,kind,season}=s.w,half=w/scale/2,sz=Math.max(15,half*1.22,Math.hypot(half,h/scale*.5/Math.max(.32,st))+3)
 const frame=inPhoto?inspect.camera:camera
 let depth
 if(inPhoto){
   depth=inspect.frame(f,w,h,scale,ui.lookHeight??1.25)
 }else{
   // Leave enough room on both sides of the target at shallow angles.
   depth=Math.max(130,sz+38)
   camera.left=-half;camera.right=half;camera.top=h/scale/2;camera.bottom=-camera.top
   camera.far=Math.max(410,depth+sz+64)
   camera.position.set(f.x+sn*ct*depth,.95+st*depth,f.z+c*ct*depth);camera.lookAt(f.x,.95,f.z);camera.updateProjectionMatrix()
 }
 const {haze,source,warmth}=light(t,f,s.w,prefs.effects?s.w.flash||0:0,sz,frame,depth)
 frame.userData.range=scene.fog.far
 if(low){
   const shadowTag=[Math.floor(t*(wind>.22?5:3)),Math.floor(f.x),Math.floor(f.z),Math.round(sz),inPhoto,f.angle,f.tilt].join('/')
   if(sunKey!==shadowTag){renderer.shadowMap.needsUpdate=true;sunKey=shadowTag}
 }
 valley.tick(frame,sun,s.w,t,inPhoto)
 land.tick(t,wind,rain,season,s.things,prefs.effects?f:null,half)
 mines.tick(t,f,sz,inPhoto?inspect:null,prefs.effects)
 aquatic.tick(t,s.w,f,half)
 mountain?.tick(t,f,half,eruption(s,t))
 const snowCover=season==='Winter'?.55+.4*clamp(((t+Number(s.cfg.front||0))%540-405)/88,0,1):0
 for(let [id,obj] of objects)if(!s.index.has(id)||(s.index.get(id).team>=0&&s.players[s.index.get(id).team].dead)){disposeModel(obj);objects.delete(id)}
 for(let u of s.things){
 let obj=objects.get(u.id)
 if(u.hidden){if(obj)obj.o.visible=false;continue}
 if(u.kind==='ruin'&&fort(u)){
 if(obj){disposeModel(obj);objects.delete(u.id);sunKey=''}
 continue
 }
 const p=pose(u),pos=project(p.x,p.z,p.lift)
 const sig=[!!(!ultra&&!inPhoto&&closeDetail(u)),u.kind,u.def,folkRole(u)?folkKey(u,s.players[u.team]):'',!ultra&&inPhoto&&(folkRole(u)||bespoke(items[u.def])),outfitKey(u),u.viking,u.norse,u.clanHome,u.clanSite,u.attachment,u.stones,u.crop,u.onboard,u.gunners,u.spears,u.riding,u.era,u.gear,u.gem,u.female,u.royalStyle,u.livery,u.wallPose,u.wallStyle,u.wallPose&&u.supplyKit,u.span,u.bastion,u.emplacement,!!u.sheltering,u.emplacement&&u.ammo,u.townKeep,u.timber,u.townScale,u.plot,u.vineyard,u.def===main.id&&s.players[u.team].court?.crown,prefs.architecture,s.players[u.team].nation].join('-')
 if(inPhoto?!inspect.visible(p.x,ground(p.x,p.z)+p.lift,p.z,u.kind==='b'||u.kind==='ruin'?Math.max(7,u.r*1.6):4):(pos.x< -scale*7||pos.x>w+scale*7||pos.y< -scale*7||pos.y>h+scale*13)){if(obj)obj.o.visible=false;continue}
 if(obj&&obj.sig!==sig){sunKey='';disposeModel(obj);objects.delete(u.id);obj=null}
 if(!obj){obj=makeModel(u);obj.sig=sig;objects.set(u.id,obj)}
 let {o,m}=obj;o.visible=true
 if(fort(u))m.visible=true
 if(u.nettedUntil>t){
  if(!obj.net){obj.net=castNet();o.add(obj.net)}
  obj.net.visible=true;obj.net.position.y=.068*Math.sin(t*5)
 }else if(obj.net)obj.net.visible=false
 o.position.set(p.x,ground(p.x,p.z)+p.lift-(u.kind==='b'&&!fort(u)?.02:0),p.z);o.rotation.y=u.angle
 m.userData.scaffold?.(u.site||0)
 if(obj.battery){
  obj.battery.visible=!u.site
  if(!u.site)obj.battery.userData.tick(t,wind,snowCover,rain,u)
 }
 if(u.kind==='ruin'){o.scale.y=1;m.userData.tick?.(Math.max(0,t-u.at))}
 else if(u.site)o.scale.y=progress(u)
 else if(u.kind==='corpse'){
  const age=Math.max(0,t-u.at),drop=clamp(age/.72,0,1),strike=clamp((age-.72)/.25,0,1)
  const fall=drop*drop*(1.585-.82*drop+.805*drop*drop)-.078*Math.sin(strike*Math.PI)
  const heading=u.angle||0,dir=(u.hitFrom??heading)-heading
  // Tip away from the blow in local space, with a knee buckle and a slight rebound.
  o.rotation.set(0,heading,0,'YXZ')
  o.rotateOnAxis(fallAxis.set(-Math.cos(dir),0,Math.sin(dir)),fall)
  o.position.y+=unitScale(items[u.def],u)*(.21*drop-.14*Math.sin(Math.PI*drop))
  o.scale.y=1;o.visible=age<94
 }
 else {
 o.scale.y=1
 if(fort(u))m.userData.tick?.(t,wind,snowCover,rain,u.open||0,clamp(1-u.hp/u.max,0,1))
 else if(u.kind==='b'){
 m.userData.tick?.(t,wind,snowCover,rain,u,s.w.winter)
 if(u.scorch>.003||u.burn>0||obj.char){
 if(!obj.char){
 const shell=m.children.find(m=>m.name==='masonry')
 if(shell){obj.char=shell.material.clone();obj.char.onBeforeCompile=shell.material.onBeforeCompile;shell.material=obj.char}
 }
 if(obj.char){
 const a=1-.78*(u.scorch||0)
 obj.char.color.setRGB(a,a*a,a*a)
 obj.char.emissive.set(0xff4a0d);obj.char.emissiveIntensity=(u.burn||0)*(.11+.026*Math.sin(16*t+u.x))
 }
 }
 }
 else if(u.action==='climb'){
 const wall=s.index.get(u.post)
 const rel=wall&&fort(wall)?o.position.y-ground(wall.x,wall.z)-deck(wall):p.lift
 // The ladder stays in the same wall socket. Shift the torso just
 // enough to keep the smaller hands planted against its rungs.
 o.position.x+=Math.sin(u.angle)*.109
 o.position.z+=Math.cos(u.angle)*.109
 m.userData.tick?.(t,'climb',rel/(2*rungPitch))
 }else animateUnit(u,t,p,o,m)
 if(u.kind==='u'&&isVikingFigure(u.viking))m.userData.norse?.(t,u,prefs.effects)
 if(u.wallPose){
  // Sample the march at the same interpolated position as the model.
  const travel=u.wallMarch?Math.max(0,(u.wallTravel||0)-Math.hypot(u.x-p.x,u.z-p.z)):undefined
  m.userData.wall?.(t,u.action,u.action==='attack'?attackPhase(u,t,false,false):0,travel)
 }
 }
 }
 bags(s.drops,f,inPhoto?200:sz*1.5)
 relics.update(t,f,w,h,scale,sz,project,inPhoto?inspect:null,objects,prefs.effects)
 remounts.update(t,f,sz*1.5)
 grazers.tick(t,f,half,blend)
 fishing.tick(t,f,half,blend,objects)
 let si=0
 const mat=new T.Matrix4()
 for(let u of s.things){
 if(u.hidden||u.hp<=0||si>=1200||u.site||Math.abs(u.x-f.x)>sz*1.5||Math.abs(u.z-f.z)>sz*1.5)continue
 const p=pose(u),rad=u.kind==='b'?u.r*1.55:Math.max(.7,u.r*1.76)
 if(fort(u))mat.makeRotationY(u.angle||0).scale(new T.Vector3((u.span||5.6)*.76,1,wallWidth(u)*1.9))
 else if(u.kind==='u'){
   const i=items[u.def],span=unitSpan(i,u)
   mat.makeRotationY(u.angle||0).scale(new T.Vector3(Math.max(.45,u.r*1.14),1,span*1.18))
 }else mat.makeScale(rad,1,rad*.87)
 mat.setPosition(p.x,ground(p.x,p.z)+p.lift+.055,p.z);shade.setMatrixAt(si++,mat)
 }
 for(const horse of s.horses||[]){
  if(horse.hp<=0||si>=1200||Math.abs(horse.x-f.x)>sz*1.5||Math.abs(horse.z-f.z)>sz*1.5)continue
  const p=pose(horse)
  mat.makeRotationY(horse.angle||0).scale(new T.Vector3(.73*horseScale,1,1.62*horseScale))
  mat.setPosition(p.x,ground(p.x,p.z)+.055,p.z);shade.setMatrixAt(si++,mat)
 }
 shade.count=si;shade.instanceMatrix.needsUpdate=true
 let ri=0
 if(!ui.cinema)for(let v of ui.sel.concat(ui.hover&&!ui.sel.includes(ui.hover)?[ui.hover]:[]))if(v.kind==='b'||v.kind==='u'){
 if(fort(v)||v.wallTier&&ui.sel.length>1&&ui.hover!==v)continue
 let ring=rings[ri]
 if(!ring){ring=new T.Mesh(disc,new T.MeshBasicMaterial({transparent:true,opacity:.94,side:T.DoubleSide,depthWrite:false}));scene.add(ring);rings.push(ring)}
 const p=pose(v)
 ring.visible=true;ring.position.set(p.x,ground(p.x,p.z)+p.lift+.09,p.z)
 if(v.kind==='u'){
  const span=unitSpan(items[v.def],v)
  ring.rotation.y=v.angle||0;ring.scale.set(Math.max(.55,v.r+.06),1,span+.07)
 }else{ring.rotation.y=0;ring.scale.setScalar(v.r+.3)}
 ring.material.color.set(v.team<0?townTint(s,v.team):v.team?'#ff785f':ui.sel.includes(v)?'#fff3aa':'#fffad4')
 if(v.kind==='u'){if(!sm){sm=new T.RingGeometry(.895,1,48);sm.rotateX(-Math.PI/2)}ring.geometry=sm}else ring.geometry=disc
 ri++
 }
 while(ri<rings.length)rings[ri++].visible=false
 const masonry=stonePart(ui.plan)&&!ui.cinema&&ui.point&&previewBay(s,ui.line)
 const plan=masonry||!isFort(ui.plan)?ui.plan:null
 const planKey=plan&&[masonry?previewKey(masonry):plan.id,s.players[0].era,prefs.architecture].join('/')
 if(ghost&&planKey!==ghostId){scene.remove(ghost);ghost.userData.dispose?.();ghost=null}
 if(ghost)ghost.visible=!!ui.point
 if(plan&&ui.point){
 if(!ghost){
  const player=s.players[0],monument=norseBuildings(player).find(v=>v.item===plan)
  if(masonry){
   ghost=stoneGhost(masonry,player)
  }else{
   ghost=building(plan,player.era,player.nation,player.color,0,monument?'viking-'+monument.key:byzantineKey(prefs,player,plan))
   ghost.scale.multiplyScalar(plan.radius*buildingScale(plan)*lotSize(plan).scale)
  }
  ghostId=planKey;scene.add(ghost)
 }
 if(masonry){
  ghost.userData.layout(ui.line.parts,masonry,ground,t,wind,snowCover,rain)
  if(ui.line.refit!=null&&!ui.issue){
   const existing=objects.get(ui.line.refit)
   if(existing){
    existing.m.visible=false
    if(existing.battery)existing.battery.visible=false
   }
  }
 }else{
  ghost.position.set(ui.point.x,ground(ui.point.x,ui.point.z),ui.point.z);ghost.rotation.y=ui.angle
 }
 ghost.traverse(m=>{if(m.isMesh){m.material=ui.issue?bad:good;m.castShadow=false}})
 }
 breaches.draw(t,ruins,ground)
 if(flames){flames.draw(t,f,half,ground,objects)}
 birds?.update(t,prefs.effects?f:null,wind)
 field?.draw(t,f,sz,prefs.effects,objects)
 banks?.update(s.w.winter)
 land.reflect(renderer,scene,frame,inPhoto?{...f,pano:frame}:f,half,s.w.winter,s.roads,source)
 if(grading&&prefs.effects)grading.render(scene,frame,t,wind,haze,sun,warmth)
 else renderer.render(scene,frame)
 }
 function ellipse(p,r,color,fill=false,a=1){
 ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(1,r*scale),Math.max(1,r*st*scale),0,0,Math.PI*2);ctx.globalAlpha=a;ctx.lineWidth=2;ctx.strokeStyle=color;ctx.fillStyle=color;if(fill)ctx.fill();else ctx.stroke();ctx.globalAlpha=1
 }
 function polygon(points,fill,edge,width=1,closed=true){
 ctx.beginPath()
 for(const p of points)ctx.lineTo(p.x,p.y)
 if(closed)ctx.closePath()
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}
 }
 // Wall models stay level across their length. Project their local axes from
 // the centre so the preview follows the actual deck, including on hills.
 function frame(v,i){
 const o=project(v.x,v.z),a=(v.angle||0)-f.angle,ca=Math.cos(a),sa=Math.sin(a)
 const L=(v.span||5.6)/2,D=wallWidth(v),H=deckHeight(i)*progress(v)
 const point=(x,y,z)=>({x:o.x+(x*ca+z*sa)*scale,y:o.y+((z*ca-x*sa)*st-y*ct)*scale})
 const outline=(y,extra=0)=>[point(-L-extra,y,-D-extra),point(L+extra,y,-D-extra),point(L+extra,y,D+extra),point(-L-extra,y,D+extra)]
 return {point,outline,L,D,H,ca,sa,o}
 }
 function fortSelection(v,selected){
 const {point,outline,H,L}=frame(v,items[v.def])
 const hue=v.team<0?townTint(s,v.team):v.team?'#ff8b67':selected?'#fff0a8':'#fffad4'
 ctx.save();ctx.lineJoin='round'
 polygon(outline(.08,.14),null,'#18120fa8',3)
 polygon(outline(.08,.14),null,hue,1.5)
 polygon(outline(H+.07),hue+'20',hue+'c9',1.25)
 for(let sign of [-1,1]){
 const q=point(L*sign,H+.08,0)
 ctx.fillStyle=hue;ctx.strokeStyle='#4b3923';ctx.lineWidth=1
 ctx.beginPath();ctx.arc(q.x,q.y,clamp(.12*scale,2,5),0,Math.PI*2);ctx.fill();ctx.stroke()
 }
 ctx.restore()
 }
 function preview(ui,t){
 const plan=ui.plan,line=ui.line||{}
 const parts=line.parts?.length?line.parts:[{...ui.point,angle:ui.angle,span:5.6}]
 const bad=!!(ui.issue||line.issue),color=bad?'#ff8673':'#83f9ba'
 const fontScale=clamp(Math.min(h/835,w/1350),.9,2.4)
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,length=0
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round'
 const joints=[]
 for(const part of parts){
 const {point:P,outline,L,D,H,ca,sa}=frame(part,plan)
 const invalid=bad||part.issue||part.valid===false,edge=invalid?'#ff9383':'#96ffbf'
 const face=stonePart(plan)?(invalid?'#8f261e32':'#12594026'):invalid?'#8f261e9c':'#125940a3',tint=invalid?'#ff685b4a':'#5cff9954'
 const gate=isGate(plan),poles=plan===B[43]||plan===B[50]||plan===B[56]
 const z=ca>0?D:-D,side=sa>0?-L:L
 length+=L*2
 const footprint=outline(.05,.07),deck=outline(H)
 for(const q of footprint.concat(deck)){
 left=Math.min(left,q.x);right=Math.max(right,q.x);top=Math.min(top,q.y);bottom=Math.max(bottom,q.y)
 }
 polygon(footprint,tint,'#0e201aba',4)
 polygon(footprint,null,edge,1.6)
 polygon([P(side,0,-D),P(side,0,D),P(side,H,D),P(side,H,-D)],face,edge+'bd',1)
 const front=[P(-L,0,z),P(-L,H,z)]
 const n=Math.max(3,Math.round(L*(poles?4.1:1.75)))
 for(let j=0;j<n;j++){
 const x=L*(2*j/n-1),step=2*L/n
 if(poles)front.push(P(x,H+.08,z),P(x+step*.5,H+.44,z),P(x+step,H+.08,z))
 else front.push(P(x,H,z),P(x,H+.43,z),P(x+.5*step,H+.43,z),P(x+.5*step,H,z))
 }
 front.push(P(L,H,z),P(L,0,z))
 if(gate){
 const open=Math.min(1.37,L*.6)
 front.push(P(open,0,z))
 for(let j=0;j<=12;j++)front.push(P(open*Math.cos(j*Math.PI/12),H*(.61+.23*Math.sin(j*Math.PI/12)),z))
 front.push(P(-open,0,z))
 }
 polygon(front,face,edge,1.4)
 polygon(deck,tint,edge,1.4)
 polygon([P(-L,H,0),P(L,H,0)],null,'#ffffecc2',1,false)
 // Inward ladder and a direction mark keep the protected side legible on rotation.
 const lx=plan===B[51]?-1.26:plan===B[45]?-Math.max(1.615,L*.62):-L*.62,lz=plan===B[51]?2.26:D+.6
 if(ca>.13&&scale>=9){
 const rail=(x,y)=>P(lx+x,y,lz)
 for(let sign of [-1,1])polygon([rail(sign*.29,0),rail(sign*.29,H+.17)],null,'#ffecb3da',1.45,false)
 for(let y=H-.065;y>.03;y-=.306)polygon([rail(-.29,y),rail(.29,y)],null,'#ffecb3c9',1,false)
 }
 polygon([P(-.41,H+.04,.29),P(0,H+.04,.75),P(.41,H+.04,.29)],null,'#ffedb4',1.8*fontScale,false)
 joints.push(P(-L,H,0),P(L,H,0))
 }
 const start=line.a||ui.point,end=line.b||ui.point
 if(start&&end){
 const a=project(start.x,start.z),b=project(end.x,end.z)
 if(line.phase===1){
 ctx.setLineDash([6*fontScale,4*fontScale])
 polygon([a,b],null,'#fff6b8bf',1.5*fontScale,false);ctx.setLineDash([])
 }
 for(const q of joints){
 const r=3*fontScale
 polygon([{x:q.x,y:q.y-r},{x:q.x+r,y:q.y},{x:q.x,y:q.y+r},{x:q.x-r,y:q.y}],'#12221a',color,1.4)
 }
 for(const [q,locked] of [[a,line.phase===1],[b,false]]){
 const r=(locked?7:7.5+Math.sin(t*5))*fontScale,col=locked?'#ffda82':color
 ctx.beginPath();ctx.arc(q.x,q.y,r,0,Math.PI*2);ctx.fillStyle='#101828e0';ctx.fill()
 ctx.strokeStyle=col;ctx.lineWidth=2*fontScale;ctx.stroke()
 ctx.beginPath();ctx.arc(q.x,q.y,r*.36,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()
 }
 }
 const amounts=Object.entries(line.cost||plan.fee||{}).filter(([,n])=>n>0)
 const costs=amounts.map(([k,v])=>Math.ceil(v*(line.cost?1:parts.length))+' '+k).join('  ·  ')
 const info=(parts.length===1?plan.title:parts.length+' sections')+'  ·  '+Number(length.toFixed(1))+(stonePart(plan)?' × '+(plan===B[51]?'3.9':'2.4'):'')+' m'+(costs?'     '+costs:'')
 const hint=String(ui.issue||line.issue||line.hint||(line.phase?'Click to build':'Choose start'))
 const fs=fontScale
 ctx.font='bold '+15*fs+'px Alegreya, sans-serif'
 const bw=Math.min(w-18,Math.max(ctx.measureText(info).width,ctx.measureText(hint).width)+32*fs),bh=48*fs
 const cx=clamp((left+right)*.5,bw*.5+8,w-bw*.5-8)
 const yMin=h*.18,yMax=h*.78-bh
 const cy=clamp(top-bh-18*fs<yMin?bottom+17*fs:top-bh-18*fs,yMin,Math.max(yMin,yMax))
 ctx.translate(cx,cy)
 const d=bw*.5,k=6*fs
 polygon([{x:-d+k,y:0},{x:d-k,y:0},{x:d,y:k},{x:d,y:bh-k},{x:d-k,y:bh},{x:-d+k,y:bh},{x:-d,y:bh-k},{x:-d,y:k}],'#0a1424f4',bad?'#fb8475':'#d6b376',1.1*fs)
 ctx.textAlign='center';ctx.fillStyle='#ffdf9a';ctx.fillText(info,0,19*fs,bw-18*fs)
 ctx.font='bold '+14*fs+'px Alegreya, sans-serif';ctx.fillStyle=color;ctx.fillText(hint,0,38*fs,bw-18*fs)
 ctx.restore()
 }
 function fieldRing(ui){
 const item=ui.plan||items[ui.sel[0]?.def]
 if(item!==B[7]&&item!==B[8])return
 const target=ui.plan?(ui.point?{...ui.point,team:0}:null):ui.sel[0]
 if(!target||target.dead||target.team||target.site)return
 const group=fieldsNear(s,target,item===B[8]?B[7]:B[8])
 const mills=item===B[8]?[target]:group
 const farms=item===B[7]?[target]:group
 if(item===B[7]&&ui.plan){
 for(let v of s.things)if(v.hp>0&&!v.site&&!v.team&&v.def===B[8].id&&Math.hypot(v.x-target.x,v.z-target.z)<millRadius+9&&!mills.includes(v))mills.push(v)
 }
 ctx.save()
 for(let v of mills){
 const points=Array.from({length:85},(_,k)=>project(v.x+millRadius*Math.cos(k*Math.PI/42),v.z+millRadius*Math.sin(k*Math.PI/42),.095))
 ctx.setLineDash([6,4]);polygon(points,'#ffec6e0d','#231b14aa',3.3)
 polygon(points,null,'#ffe389',1.7)
 ctx.setLineDash([])
 for(let a of farms)if(Math.hypot(a.x-v.x,a.z-v.z)<=millRadius+1e-8){
 let p1=project(v.x,v.z,.18),p2=project(a.x,a.z,.25)
 ctx.setLineDash([3,5]);polygon([p1,p2],null,'#fdf6afad',1.4,false);ctx.setLineDash([])
 }
 }
 for(let a of farms)if(mills.some(v=>Math.hypot(a.x-v.x,a.z-v.z)<=millRadius+1e-8)){
 const q=project(a.x,a.z,1.3),fsize=clamp(h/53,12,38),text=s.w.winter?'Fallow':' +30% '
 ctx.font='bold '+fsize+'px '+getComputedStyle(document.body).fontFamily
 const dx=ctx.measureText(text).width/2+fsize*.38,dy=fsize*.79
 ctx.fillStyle='#10241bed';ctx.strokeStyle='#c9d780';ctx.lineWidth=1.5
 ctx.fillRect(q.x-dx,q.y-dy,2*dx,2*dy);ctx.strokeRect(q.x-dx,q.y-dy,2*dx,2*dy)
 ctx.fillStyle='#efffae';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,q.x,q.y+fsize*.06)
 }
 ctx.restore()
 }

 function hazard(t,ui,vent){
 const p=project(vent.x,vent.z),r=vent.r*scale
 if(p.x+r<0||p.x-r>w||p.y+r<0||p.y-r>h)return
 const phase=eruption(s,t),danger=phase.active||phase.warning,aim=ui.plan&&ui.point
 ctx.save()
 ctx.beginPath()
 // Follow the terrain, even when rotated or pitched to the ground.
 for(let k=0;k<120;k++){
  const a=k*Math.PI/60
  const p=project(vent.x+vent.r*Math.cos(a),vent.z+vent.r*Math.sin(a),.06)
  ctx.lineTo(p.x,p.y)
 }
 ctx.closePath()
 if(danger){
  ctx.fillStyle=phase.active?'#ff3b090d':'#ff92250c';ctx.fill()
  ctx.shadowColor='#ff4315';ctx.shadowBlur=8
 }else ctx.setLineDash([6,5])
 ctx.globalAlpha=danger?.88+.12*Math.sin(6*t):aim?.96:.63
 ctx.lineWidth=danger?3.5:2.8;ctx.strokeStyle='#6b1f09';ctx.stroke()
 ctx.lineWidth=danger?1.95:1.3;ctx.strokeStyle=danger?'#ffce60':'#ffbd73';ctx.stroke()
 ctx.restore()
 if(aim&&isFort(ui.plan)&&!ui.issue&&(aim.x-vent.x)**2+(aim.z-vent.z)**2<=vent.r**2){
  const q=project(aim.x,aim.z,1)
  ctx.save();ctx.translate(q.x,q.y-29)
  ctx.fillStyle='#45160bef';ctx.strokeStyle='#fda969';ctx.fillRect(-76,-13,152,26);ctx.strokeRect(-76,-13,152,26)
  ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffdf95';ctx.fillText('Inside lava zone',0,5);ctx.restore()
 }
 }
 function singe(u,t){
 const p=anchor(u,.27)
 ctx.save();ctx.translate(p.x,p.y)
 const sc=clamp(scale,7,65)
 ctx.scale(sc,sc)
 const g=ctx.createRadialGradient(0,-.35,.025,0,-.35,.95)
 g.addColorStop(0,'#ffb4388f');g.addColorStop(.58,'#ff5a163f');g.addColorStop(1,'#ff4a0100')
 ctx.fillStyle=g;ctx.fillRect(-1,-1.35,2,2)
 for(let i=0;i<8;i++){
  const seed=u.id+i*5.7,a=(t*1.52+seed)%1,b=.39*Math.sin(seed*5+t*2)+a*.13,y=-a*1.24
  const width=.14*(1-a),x=b+.17*Math.sin(seed*3+t*12)
  ctx.fillStyle=a<.33?'#ffdd61ee':a<.7?'#ff7414ed':'#eb3e09ca'
  ctx.beginPath();ctx.moveTo(b-width,y);ctx.quadraticCurveTo(b,y-.2,x,y-.42);ctx.quadraticCurveTo(x,y-.16,b+width,y);ctx.fill()
 }
 ctx.restore()
 }
 function overlay(t,ui){
 marks.length=0;drops.reset()
 ctx.clearRect(0,0,w,h)
 const {wind,rain:wet,snow}=s.w
 if(prefs.effects){
 let g=ctx.createRadialGradient(w/2,h*.46,h*.36,w/2,h*.46,Math.hypot(w/2,h/2)*1.13)
 g.addColorStop(0,'#1b160d00');g.addColorStop(1,'#0e101d5e');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 paintWeather(ctx,t,f,scale,w,h,inPhoto,project)
 }
 breaches.paint(ctx,t,ruins,project,scale,wind,prefs.effects,s)
 if(!ui.cinema)for(const vent of vents(s.map))hazard(t,ui,vent)
 const activeLava=s.map.volcano&&eruption(s).active
 const bar=(q,k,col,size=53,extra=0)=>{
 let px=Math.round(q.x-size/2),py=Math.round(q.y-10-extra);ctx.fillStyle='#151310de';ctx.fillRect(px-1,py-1,size+2,6);ctx.fillStyle=col;ctx.fillRect(px,py,size*clamp(k,0,1),4)
 }
 if(!ui.cinema)for(const v of s.horses||[]){
  if(v.hp<=0)continue
  const hover=ui.hover===v,selected=ui.horse===v
  if(hover||selected){
   const q=anchor(v)
   ellipse(q,1.05*horseScale,'#181310',false,.72)
   ellipse(q,1.11*horseScale,selected?'#ffcf6d':'#fff0c1')
  }
  if(hover||selected||v.hp<v.max-.1)bar(anchor(v,heightOf(v)),v.hp/v.max,'#ffc45c',clamp(1.16*scale,26,64))
 }
 for(let v of s.things){
 if(v.hidden)continue
 let q=anchor(v),selected=ui.sel.includes(v),hover=ui.hover===v
 if(q.x< -120||q.x>w+120||q.y< -60||q.y>h+260)continue
 if(!field&&prefs.effects&&v.kind==='u'&&v.action==='walk'&&!v.lift&&!wet&&!snow&&!s.map.wet(v.x,v.z)){
 const rider=cavalry(v)||items[v.def].siege
 for(let k=0;k<(rider?5:2);k++){
 let age=(t*1.17+v.id*.27+k*.41)%1,d=age*(rider?3.15:1.55)
 let a=project(v.x-d*Math.sin(v.angle)+wind*age*.52,v.z-d*Math.cos(v.angle),age*.71)
 let size=(.19+.57*age)*scale*(rider?1.38:.78)
 let grad=ctx.createRadialGradient(a.x,a.y,0,a.x,a.y,size)
 grad.addColorStop(0,'rgba(244,215,167,'+((1-age)*.46)+')');grad.addColorStop(1,'#c5986100')
 ctx.fillStyle=grad;ctx.fillRect(a.x-size,a.y-size,size*2,size*2)
 }
 }
 if(ui.cinema)continue
 if((selected||hover)&&v.kind==='b'&&fort(v))fortSelection(v,selected)
 else if(!renderer&&(hover||selected&&(!v.wallTier||ui.sel.length===1))){
 ellipse(q,v.r+.14,'#171810',false,.48);ellipse(q,v.r+.2,v.team<0?townTint(s,v.team):v.team?'#ff785f':selected?'#fff3aa':'#f9f8dd')
 }
 if(v.kind==='corpse'){
 if(v.gone)continue
 const spoils=v.spoils?.length
 if(spoils&&!ui.plan&&!ui.road)drops.add(v,q,hover||selected)
 if(v.loot&&!spoils||v.diseaseAt<t){
 ctx.fillStyle=v.diseaseAt<t&&v.at+92>t?'#c1ec7b':v.loot?'#f1cb53':'#dddaca';ctx.strokeStyle='#282112';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(q.x,q.y-11);ctx.lineTo(q.x-4,q.y-6);ctx.lineTo(q.x,q.y-1);ctx.lineTo(q.x+4,q.y-6);ctx.closePath();ctx.fill();ctx.stroke()
 if(v.diseaseAt<t&&v.at+92>t)ellipse(q,2.7,'#adce41',true,.13)
 }
 continue
 }
 if(v.hp<=0)continue
 if(prefs.effects&&v.kind==='u'){
  if(v.pickupUntil>t&&(scale>9||selected||hover)){
   const phase=(v.pickupUntil-t)/1.25,top=anchor(v,heightOf(v)+.55)
   ctx.save();ctx.globalAlpha=Math.min(1,phase*3)
   ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.lineWidth=3
   ctx.strokeStyle='#161514';ctx.fillStyle='#ffdc87'
   const label='+'+v.collected+(v.collected>1?' items':' item'),y=top.y-24-20*(1-phase)
   ctx.strokeText(label,top.x,y);ctx.fillText(label,top.x,y);ctx.restore()
  }
  if(v.aimUntil>t){
   const skill=rangedSkill(items[v.def],v)
   if(skill)ellipse(q,v.r+.14,skill.color,false,.6+.26*Math.cos(t*6))
  }
  if(v.pinnedUntil>t)ellipse(q,v.r+.06,'#94ebc7',true,.5)
  if(v.aimBurnUntil>t){
   ctx.save()
   const r=clamp(scale*.21,2.3,9)
   for(let j=0;j<6;j++){
    const k=(j/6+t*1.6)%1,x=q.x+r*Math.sin(13*j+t*4),y=q.y-r*(1+k*4)
    ctx.globalAlpha=1-k;ctx.fillStyle=j%2?'#ff6023':'#ffd263'
    ctx.beginPath();ctx.ellipse(x,y,r*.43,r*(1.3-k),.24*Math.sin(t+j),0,6.29);ctx.fill()
   }
   ctx.restore()
  }
 }
 if(prefs.effects&&v.kind==='u'&&v.skillUntilPack>t)packAura(ctx,v,q,t,scale,st)
 if(activeLava&&exposed(s.map,v)&&(v.kind==='u'||v.site))singe(v,t)
 if(v.kind==='u'&&v.stoneCast){
  const key=activeStone(v,t)
  if(key){
   const color=stones[key].color,r=Math.max(7,scale*(v.r+.24)),pulse=t-v.stoneCast.at
   ctx.save();ctx.translate(q.x,q.y)
   ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=6
   for(let j=0;j<9;j++){
    const a=pulse*2+j*2*Math.PI/9,lift=(pulse*.8+j/9)%1
    ctx.globalAlpha=Math.sin(lift*Math.PI)*.95
    const x=Math.cos(a)*r,y=(Math.sin(a)*.5-lift*2.7)*r
    ctx.beginPath();ctx.moveTo(x,y-4);ctx.lineTo(x+2,y);ctx.lineTo(x,y+4);ctx.lineTo(x-2,y);ctx.closePath();ctx.fill()
   }
   ctx.restore()
   ellipse(q,.9,color,false,.78)
  }
 }
 if(v.kind==='u'&&aegis(s,s.players[v.team])){
  ctx.save()
  const a=anchor(v,heightOf(v)*.52),w=Math.max(6,scale*(v.r+.24)),h=Math.max(w,Math.abs(q.y-a.y)+w*.6)
  ctx.beginPath();ctx.ellipse(a.x,a.y,w,h,0,0,Math.PI*2)
  ctx.fillStyle='#ffdf6418';ctx.fill()
  ctx.strokeStyle='#ffdc78';ctx.lineWidth=1.5;ctx.globalAlpha=.73+.18*Math.sin(t*7+v.id);ctx.stroke()
  ctx.restore()
 }
 if(hover&&v.cityMedic&&!ui.cinema&&!ui.plan){
  const pos=anchor(v,heightOf(v)+.15),hint=v.site?'Rebuilding':v.burn>0?'On fire':'Heals the watch once per season'
  const text='Infirmary · '+hint
  ctx.save();ctx.font='bold 12px sans-serif';ctx.textAlign='center'
  const width=ctx.measureText(text).width+18,x=clamp(pos.x,width*.5+4,w-width*.5-4),y=Math.max(16,pos.y-22)
  ctx.fillStyle='#10231eed';ctx.fillRect(x-width/2,y-14,width,21)
  ctx.fillStyle='#ccffe6';ctx.fillText(text,x,y);ctx.restore()
 }
 if(prefs.effects&&v.treatedUntil>t){
  const progress=1-(v.treatedUntil-t)/3
  const a=anchor(v,heightOf(v)+.23+progress*.95),r=clamp(scale*.24,3,8)*(v.cityMedic?1.7:1)
  ctx.save();ctx.translate(a.x,a.y-7);ctx.globalAlpha=Math.min(1,4*(1-progress))
  ctx.fillStyle='#135841';ctx.beginPath();ctx.arc(0,0,r*1.21,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#aeffcd';ctx.fillRect(-r,-.32*r,2*r,.64*r);ctx.fillRect(-.32*r,-r,.64*r,2*r)
  ctx.restore()
 }
 if(v.lionUntil>t){
  const phase=1-(v.lionUntil-t)%1
  ellipse(q,.33+phase*.6,'#ffe690',false,.8*(1-phase))
 }
 if(v.royal){
 const top=anchor(v,heightOf(v)+.23)
 ctx.save();let size=clamp(scale/23,.5,1.65);ctx.translate(top.x,top.y-20*size);ctx.scale(size,size)
 ctx.fillStyle=v.team?'#ff8b67':'#ffdd70';ctx.strokeStyle='#492607';ctx.lineWidth=1.5
 ctx.beginPath();ctx.moveTo(-9,-7);for(let [x,y] of [[-4,-3],[0,-10],[4,-3],[9,-7],[7,2],[-7,2]])ctx.lineTo(x,y)
 ctx.closePath();ctx.stroke();ctx.fill();ctx.fillRect(-6,4,12,1.6);ctx.restore()
 if(selected){ctx.setLineDash([6,7]);ellipse(q,12,'#ffd768',false,.57);ctx.setLineDash([])}
 }
 let top
 if(hover||selected&&(!v.wallTier||ui.sel.length===1)||wallProgress(v)||v.up||!v.team&&v.kind==='b'&&v.queue?.length||v.riding&&v.horseHp<HORSE_HP||v.hp<v.max-.1||v.kind==='u'&&hostile(s,0,v.team)){
 top=anchor(v,heightOf(v))
 const size=clamp((fort(v)?(v.span||5.6)*.67:v.r*.9)*scale,26,91)
 bar(top,v.hp/v.max,v.sick>t||v.exposure?'#bdc93c':v.team<0?townTint(s,v.team):v.team?'#e96146':'#78ce8c',size)
 if(v.riding)bar(top,v.horseHp/HORSE_HP,'#ffc45c',size,7)
 if(wallProgress(v)||v.up)bar(top,wallProgress(v)||1-v.up/6,'#f1ba50',size,v.riding?14:7)
 if(!ui.cinema&&!v.team&&v.kind==='b')paintInsignia(ctx,v,top,size,s.players[0].era,selected||hover,t)
 }
 if(!ui.plan&&canRank(v)){
  const bars=top?1+(v.riding?1:0)+(wallProgress(v)||v.up?1:0):0
  promotions.add(v,top||anchor(v,heightOf(v)),bars,selected,hover)
 }
 if(v.kind==='u'&&selected&&(v.goal||v.target)&&ui.sel.length<=8){
 let dest=v.goal||s.index.get(v.target)
 if(dest){let a=anchor(dest,fort(dest)?deck(dest):0);ctx.strokeStyle='#fff0b68a';ctx.lineWidth=1;ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(a.x,a.y);ctx.stroke();ctx.setLineDash([])}
 }
 }
 if(!ui.cinema&&!ui.plan&&!ui.road)for(const v of s.drops||[]){
  if(v.gone||!v.spoils?.length)continue
  const p=anchor(v,.28)
  if(p.x< -48||p.x>w+48||p.y< -48||p.y>h+48)continue
  const hot=ui.hover===v||ui.sel.includes(v)
  if(hot)ellipse(anchor(v),sackRadius+.15,'#fff0a8')
  drops.add(v,p,hot)
 }
 if(!ui.cinema)drops.draw(ctx,s,anchor,heightOf,scale,w,h,t,phone,prefs.effects)
 if(!ui.cinema&&(s.players[0].court.crown||s.claims.some(v=>v>=0))){
 for(let j=0;j<3;j++){
 const z=s.map.bridges[j],x=s.map.river(z),q=project(x,z,2.1)
 if(q.x< -80||q.x>w+80||q.y< -80||q.y>h+80)continue
 const r=region(s,j),owner=r.owner>=0?s.players[r.owner]:null,active=r.forces.some(Boolean)
 if(active){ctx.setLineDash([6,7]);ellipse(project(x,z),12,owner?.color||'#ead399',false,.74);ctx.setLineDash([])}
 const label=provinces[j].name+(r.blocked?' · Blockaded':'')
 ctx.save();ctx.translate(q.x,q.y);const size=clamp(h/870,.92,2.3);ctx.scale(size,size)
 ctx.font='bold 14px Alegreya, sans-serif';ctx.textAlign='center'
 const w2=ctx.measureText(label).width*.5+14
 ctx.fillStyle='#11191ee0';ctx.strokeStyle='#d9b670';ctx.lineWidth=1
 ctx.fillRect(-w2,-20,w2*2,22);ctx.strokeRect(-w2,-20,w2*2,22)
 ctx.fillStyle='#fff0cc';ctx.fillText(label,0,-4)
 ctx.rotate(Math.PI/4);ctx.fillStyle=owner?.color||'#493924';ctx.fillRect(1,1,8,8);ctx.strokeRect(1,1,8,8)
 ctx.restore()
 }
 }
 if(!ui.cinema)for(const v of ui.sel.concat(ui.hover&&!ui.sel.includes(ui.hover)?[ui.hover]:[]))if(v.kind==='node'&&v.amount>0){
   const q=anchor(v),r=v.r*wildlifeScale(v.species)+.14
   if(isMine(v)){
    const radius=r*scale,tint=v.type==='gold'?'#ffcd51':'#afdeff'
    ctx.save()
    ctx.lineWidth=3.5
    ctx.strokeStyle='#151511bc'
    ctx.beginPath();ctx.ellipse(q.x,q.y,radius,radius*st,0,0,Math.PI*2);ctx.stroke()
    ctx.lineWidth=1.9
    ctx.strokeStyle=tint
    ctx.beginPath();ctx.ellipse(q.x,q.y,radius,radius*st,0,-Math.PI/2,Math.PI*(2*oreShare(v)-.5));ctx.stroke()
    ctx.restore()
   }else{
    ellipse(q,r-.05,'#141920',false,.57);ellipse(q,r,v.species==='fish'?'#adfaff':'#f9edab')
   }
 }
 let budget=prefs.effects&&prefs.motion!=='reduced'&&!inPhoto?(small?6:phone?16:36):0
 for(let a of s.fx){
 if(budget&&!a.water&&(a.melee||a.ranged)&&clash(ctx,a,contact(s,a,t),t,project,scale,small||factor<.8))budget--
 if(field&&prefs.effects&&!a.water)continue
 const hit=a.water?null:contact(s,a,t)
 let k=hit?flightFraction(a,hit,t):clamp((t-a.t)/a.duration,0,1),q=project(hit?.sx??a.x,hit?.sz??a.z,hit?.origin??a.y*horseScale),v=project(hit?.x??a.tx,hit?.z??a.tz,hit?.ty??a.ty??1)
 if(a.water){
 ctx.save()
 for(let n=0;n<17;n++){
 const f=clamp(k*1.41-n*.022,0,1),x=q.x+(v.x-q.x)*f+Math.sin(n*37)*scale*f*.54,
 y=q.y+(v.y-q.y)*f-scale*(6.4+Math.cos(n*16))*f*(1-f)+Math.sin(n*6)*scale*f*.18
 ctx.globalAlpha=clamp(1.7-f,0,1)
 ctx.fillStyle=n%2?'#caefff':'#88d8ff';ctx.beginPath();ctx.arc(x,y,Math.max(1,scale*.039)*(1-f*.59),0,Math.PI*2);ctx.fill()
 }
 if(k>.59){let r=scale*.88,sm=ctx.createRadialGradient(v.x,v.y,0,v.x,v.y,r);sm.addColorStop(0,'#e1faff98');sm.addColorStop(1,'#e0e9fa00');ctx.globalAlpha=(1-k)*1.8;ctx.fillStyle=sm;ctx.fillRect(v.x-r,v.y-r,2*r,2*r)}
 ctx.restore();continue
 }
 if(a.ranged){
 if(k>=1||k<0)continue
 if(hit.arrow&&prefs.effects)paintWake(ctx,a,hit,k,q,v,scale,ct)
 const path=flight(a,hit,k)
 const dx=v.x-q.x,dy=v.y-q.y
 const x=q.x+dx*path.t,y=q.y+dy*path.t-scale*ct*path.rise
 const theta=Math.atan2(dy-scale*ct*path.pitch,dx)
 const r=clamp(scale/28*(hit.arrow||a.spear?horseScale:1),.61,2.2)
 ctx.save();ctx.translate(x,y);ctx.rotate(theta);ctx.scale(r,r)
 if(path.glint>.1&&prefs.effects&&(hit.arrow||a.spear)){
  ctx.save();ctx.globalAlpha=path.glint*.82;ctx.fillStyle='#fffae9'
  ctx.beginPath();ctx.ellipse(0,0,1,6.2,.26,0,Math.PI*2);ctx.fill()
  ctx.beginPath();ctx.ellipse(0,0,3.3,.8,.26,0,Math.PI*2);ctx.fill();ctx.restore()
 }
 if(a.element&&prefs.effects){
  const color=elements[a.element].color
  const trail=ctx.createLinearGradient(-24,0,2,0)
  trail.addColorStop(0,color+'00');trail.addColorStop(.8,color);trail.addColorStop(1,'#ffffff')
  ctx.save()
  ctx.shadowColor=color;ctx.shadowBlur=6+a.conversion*5
  ctx.fillStyle=trail
  ctx.beginPath();ctx.ellipse(-10,0,14,1.7+a.conversion*2,0,0,6.29);ctx.fill()
  if(a.element==='storm'){
   ctx.strokeStyle='#a5dfff';ctx.lineWidth=1.04
   ctx.beginPath();ctx.moveTo(0,0)
   for(let j=1;j<=7;j++)ctx.lineTo(-j*4,(2+a.conversion*4)*Math.sin(j*21+t*83))
   ctx.stroke()
  }else if(a.element==='frost'||a.element==='fire'){
   const mist=a.element==='frost'
   for(let j=0;j<9;j++){
    const f=j/9,radius=mist?3+5*f:2+2*a.conversion
    ctx.globalAlpha=(1-f)*.7
    ctx.fillStyle=mist?'#dafeff':j%2?'#ff6006':'#ffb929'
    ctx.beginPath();ctx.ellipse(-3*j,Math.cos(j*2.7+t*36)*f*5,radius*1.4,radius,j,0,6.29);ctx.fill()
   }
  }
  ctx.restore()
 }
 if(a.flaming&&prefs.effects){
 const flare=ctx.createRadialGradient(0,0,.1,0,0,13)
 flare.addColorStop(0,'#ffffcd');flare.addColorStop(.21,'#ffd437');flare.addColorStop(.49,'#ff6303a0');flare.addColorStop(1,'#ff471100')
 ctx.fillStyle=flare;ctx.fillRect(-13,-13,26,26)
 const trail=ctx.createLinearGradient(-34,0,0,0)
 trail.addColorStop(0,'#ce280500');trail.addColorStop(.7,'#ff7b05dc');trail.addColorStop(1,'#ffef9a')
 polygon([{x:-34,y:0},{x:-14,y:-2.3},{x:-14,y:-4.8},{x:0,y:-4.1},{x:2,y:3.3},{x:-18,y:3.7}],trail)
 }
 if(a.bullet){
 const flash=ctx.createLinearGradient(-24,0,0,0)
 flash.addColorStop(0,'#ffb23a00');flash.addColorStop(1,'#ffedaa')
 ctx.fillStyle=flash;ctx.fillRect(-24,-.75,24,1.5)
 ctx.restore()
 if(prefs.effects){
 const reach=(6+11*k)*r
 const pop=ctx.createRadialGradient(q.x,q.y,.1,q.x,q.y,reach)
 pop.addColorStop(0,k<.4?'#fff5b8':'#d8d1c5a5');pop.addColorStop(.4,k<.4?'#ffa12bc0':'#dfdcd595');pop.addColorStop(1,'#f3d9b500')
 ctx.globalAlpha=1-k;ctx.fillStyle=pop;ctx.fillRect(q.x-reach,q.y-reach,2*reach,2*reach);ctx.globalAlpha=1
 }
 continue
 }
 if(a.family==='sling'){
  ctx.fillStyle='#58504a';ctx.strokeStyle='#1f1816';ctx.lineWidth=1.1
  ctx.beginPath();ctx.ellipse(-1,0,3.8,3.1,.4,0,6.29);ctx.fill();ctx.stroke()
  ctx.fillStyle='#ddd0b6';ctx.fillRect(-2,-2.5,2.4,1.3)
 }else if(a.family==='crossbow'){
  ctx.fillStyle='#312017';ctx.fillRect(-17,-1.7,14,3.4)
  ctx.fillStyle='#d3a059';ctx.fillRect(-17,-.8,14,1.3)
  polygon([{x:-19,y:-3},{x:-14,y:-3},{x:-11,y:0},{x:-14,y:3},{x:-19,y:3},{x:-17,y:0}],'#e8c26d','#382616',.65)
  polygon([{x:3,y:0},{x:-5,y:-3.2},{x:-6,y:0},{x:-5,y:3.2}],'#748b99','#172029',.74)
  polygon([{x:2,y:0},{x:-5,y:-2.6},{x:-6,y:0}],'#f4fcff')
 }else if(a.axe){
 ctx.rotate(-4*Math.PI*k)
 ctx.lineCap='round';ctx.lineWidth=3.82;ctx.strokeStyle='#351b14'
 ctx.beginPath();ctx.moveTo(0,16);ctx.lineTo(0,-3);ctx.stroke()
 ctx.strokeStyle='#da9252';ctx.lineWidth=2;ctx.stroke()
 ctx.beginPath();ctx.moveTo(-2,-2);ctx.quadraticCurveTo(-3,-4,-7,-5.7)
 ctx.quadraticCurveTo(.5,-9.6,6,-5.3);ctx.quadraticCurveTo(3,-4,2,-2);ctx.closePath()
 ctx.fillStyle='#98aabc';ctx.fill();ctx.strokeStyle='#29272a';ctx.lineWidth=.92;ctx.stroke()
 ctx.beginPath();ctx.moveTo(-6,-5.7);ctx.quadraticCurveTo(.5,-9.1,5.21,-5.3)
 ctx.strokeStyle='#e2f5ff';ctx.lineWidth=1.36;ctx.stroke()
 ctx.fillStyle='#f7c169';ctx.fillRect(-1.5,-1,3,1.1)
 }else if(a.spear){
 ctx.lineCap='round';ctx.lineWidth=3.82;ctx.strokeStyle='#321e14'
 ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(-4,0);ctx.stroke()
 ctx.lineWidth=1.81;ctx.strokeStyle='#d49353';ctx.stroke()
 ctx.fillStyle='#fee4a1';ctx.fillRect(-9,-1.7,2.21,3.4)
 polygon([{x:3,y:0},{x:-5,y:-3.2},{x:-7,y:0},{x:-5,y:3.2}],'#99abb8','#172029',.74)
 polygon([{x:2,y:0},{x:-5,y:-2.6},{x:-6,y:0}],'#e8faff')
 }else if(a.heavy){
 const smoke=ctx.createLinearGradient(-24,0,0,0)
 smoke.addColorStop(0,'#84603300');smoke.addColorStop(1,'#e4be8b9b')
 polygon([{x:-26,y:0},{x:0,y:-4},{x:0,y:4}],smoke)
 ctx.beginPath();ctx.arc(0,0,4.6,0,Math.PI*2);ctx.fillStyle='#423b36';ctx.fill();ctx.strokeStyle='#e3ba82';ctx.lineWidth=1.1;ctx.stroke()
 }else{
 ctx.lineCap='round';ctx.lineWidth=3.5;ctx.strokeStyle='#2e1d10ba'
 ctx.beginPath();ctx.moveTo(-17,0);ctx.lineTo(0,0);ctx.stroke()
 ctx.lineWidth=1.45;ctx.strokeStyle='#ffeab4';ctx.stroke()
 polygon([{x:2,y:0},{x:-4,y:-2.7},{x:-4,y:2.7}],'#fff4d6','#483927',.66)
 polygon([{x:-13,y:0},{x:-18,y:-2.6},{x:-17,y:0},{x:-18,y:2.6}],a.team<0?townTint(s,a.team):a.team?'#ff8b67':'#e2ca87')
 }
 ctx.restore()
 }else if(!prefs.effects){
 ctx.fillStyle='#ffc15b';ctx.globalAlpha=1-k;ctx.beginPath();ctx.arc(v.x,v.y,2+6*k,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1
 }
 }
 if(!field&&prefs.effects)impacts(ctx,s,t,project,scale,ct)
 if(ui.cinema)return
 fieldRing(ui)
 if(ui.road)drawRoadPlan(ctx,ui.road,project,scale)
 if(ui.plan&&ui.point){
 if(isFort(ui.plan))preview(ui,t)
 else drawBlueprint(ctx,s,ui,project,scale)
 }
 if(prefs.effects!==false&&!ui.plan)for(const v of s.things){
  if(v.hidden||v.kind!=='u'||v.team!==0)continue
  const d=fieldSkills[fieldKey(v)]
  if(!d)continue
  const age=t-v.drillAt,foot=project(v.x,v.z)
  if(ui.sel.length===1&&ui.sel[0]===v&&!(v.drillReady>s.time)){
   ctx.setLineDash([6,8]);ellipse(foot,d.range,d.color,false,.46);ctx.setLineDash([])
  }
  if(age>=0&&age<1.38){
   const k=age/1.38
   ellipse(foot,d.range*Math.sqrt(k),d.color,true,.09*(1-k))
   ellipse(foot,d.range*Math.sqrt(k),d.color,false,1-k)
   ellipse(foot,d.range*k,d.color,false,(1-k)*.74)
  }
 }
 for(const id of s.players.flatMap(p=>p.dead?[]:(p.id?p.heroIds:s.heroIds)||[])){
 const captain=s.index.get(id)
 if(canRank(captain)&&!captain.post&&!ui.plan){
  const {radiusM,cooldown}=items[captain.def]
  const foot=anchor(captain)
  if(ui.sel.length===1&&ui.sel[0]===captain)ellipse(foot,radiusM,'#ffdb7b',false,.48)
  const age=s.time-(captain.callAt-cooldown)
  if(age>=0&&age<1.6)ellipse(foot,radiusM*Math.sqrt(age/1.6),captain.team?'#ff785e':'#ffdf87',false,1-age/1.6)
 }
 }
 promotions.paint(ctx,scale,t,w,h)
 if(!ui.plan&&!ui.road)for(const town of s.towns||[]){
  const keep=s.index.get(town.keepId)
  if(!keep||keep.hp<=0||town.dead)continue
  const p=anchor(keep,heightOf(keep))
  if(p.x< -100||p.x>w+100||p.y<0||p.y>h+110)continue
  const hot=ui.hover?.team===town.id||ui.sel.some(v=>v.team===town.id)
  const mark=charterMark(ctx,s,keep,p,clamp(Math.min(w/1330,h/775),phone?.88:.93,1.92),hot)
  if(mark)marks.push(mark)
 }
 if(!ui.cinema){
  const show=ui.preview||t-ui.marker?.t<2.6&&ui.marker?.slots
  if(show?.length){
   const fade=ui.preview?.length?.87:clamp(2.6-t+ui.marker.t,0,1)
   const ink=ui.preview?'#ffde84':ui.marker.red?'#ff8667':'#ffeba0'
   for(const g of show){
    const p=project(g.x,g.z,.05)
    if(p.x<0||p.y<0||p.x>w||p.y>h)continue
    ellipse(p,.42,'#0e1920',true,fade*.56)
    ellipse(p,.42,ink,false,fade)
    ellipse(p,.135,ink,true,fade)
   }
  }
 }
 if(ui.marker&&t-ui.marker.t<1){let v=ui.marker;ellipse(project(v.x,v.z),1.25-(t-v.t)*.9,v.red?'#ff835f':'#ffeeb1',false,1-(t-v.t))}
 if(ui.rect){let {x,y,x2,y2}=ui.rect;ctx.fillStyle='#fff3cd2a';ctx.strokeStyle='#ffeab4';ctx.lineWidth=1;ctx.fillRect(x,y,x2-x,y2-y);ctx.strokeRect(x,y,x2-x,y2-y)}
 }
 function draw(ui){
 if(dynamic&&prefs.resolution==='adaptive'){
  const next=sampleScale(performance.now(),1000/frameGoal(prefs))
  if(next!==factor){factor=next;renderer.setPixelRatio(baseRatio*factor)}
 }
 if(w!==innerWidth||h!==innerHeight)resize()
 inPhoto=!!renderer&&!!ui.panorama
 prep();closeZoom=scale>=(closeZoom?16:20);blend=ui.blend??1
 const t=s.time+(ui.blend||0)*.1
 ruins=s.things.filter(v=>{
 if(v.kind!=='ruin'||!fort(v))return false
 if(inPhoto)return Math.abs(v.x-f.x)<200&&Math.abs(v.z-f.z)<200
 const p=project(v.x,v.z)
 return p.x>-scale*12&&p.x<w+scale*12&&p.y>-scale*12&&p.y<h+scale*18
 })
 if(ui.plan&&ui.point&&!isFort(ui.plan))ui.issue=placeReason(s,s.players[0],ui.plan,ui.point.x,ui.point.z,ui.angle)
 if(renderer)three(t,ui)
 else{
  const i=ui.plan,p=s.players[0]
  const preview=i&&ui.point&&!isFort(i)&&!ui.cinema?{x:ui.point.x,z:ui.point.z,angle:ui.angle,
   team:0,def:i.id,kind:'b',era:p.era,plotVersion:1,blocked:!!ui.issue,
   norse:norseBuildings(p).find(v=>v.item===i)?.key}:null
  fallback(baseCanvas,s,project,scale,f,t,blend,prefs,preview,ui.point&&isFort(i)&&!ui.cinema?ui.line:null)
 }
 overlay(t,ui)
 }
 function dispose(){mines?.dispose();relics?.dispose();valley?.dispose();birds?.dispose();field?.dispose();grading?.dispose();mountain?.dispose();remounts?.dispose();grazers?.dispose();fishing?.dispose();aquatic?.dispose();banks?.dispose();flames?.dispose();breaches.dispose();ghost?.userData.dispose?.();if(renderer){for(let obj of objects.values())disposeModel(obj);land.dispose();shade.geometry.dispose();shade.material.dispose();shade.dispose();good.dispose();bad.dispose();disc.dispose();sm?.dispose();for(let obj of rings)obj.material.dispose();sun.shadow.dispose();renderer.dispose()}canvas.replaceWith(Object.assign(document.createElement('canvas'),{id:'view'}))}
 return {panorama:!!renderer,smooth:!!renderer&&(!low||balanced&&!soft),draw,project,anchor,unproject,pick,dispose,ground,heightOf,renderer:renderer?low?'Performance':'WebGL 2':'Compatibility',scale:()=>scale}
}
