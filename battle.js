import {frameGoal} from './mobile-render.js'
import {westernPlan,westernArt} from './west.js'
import {westArt} from './west-stills.js'
import {goldArt} from './gold-stills.js'
import {isMine,atSite,nextHand,nextSite,siteRate,oreShare} from './goldfields.js'
import {orderKnights,rangedBow} from './world.js'
import {heroBar} from './hero-bar.js'
import {batterySpecs} from './siege-works.js'
import {hasSpringald,onDeck} from './stone-combat.js'
import {setGateMode} from './gate-control.js'
import {stoneKit,stonePart,planFort,kitPlan,wallProgress} from './stone-kit.js'
import {snapPoint,nearestLot} from './plots.js'
import {lotSize} from './lot-sizes.js'
import {cancelOrders,sendRuler,releaseRuler,isRefuge,shelterOf} from './sim.js'
import {repairOrder,repairPlan,repairWorkers} from './repair-orders.js'
import {repairPanel} from './repair-panel.js'
import {rankBadge,rankHint} from './battle-ranks.js'
import {rangedPanel} from './ranged-panel.js'
import {rangedFamily,rangedOrder,rangedSkill} from './ranged.js'
import {useRanged,trainRanged} from './sim.js'
import {clanTreaty,protectedRealm} from './viking-peace.js'
import {formWall,breakWall} from './sim.js'
import {planWall,wallNames} from './shield-wall.js'
import {advanceWall,haltWall,selectedWalls} from './shield-march.js'
import {shieldPanel} from './shield-panel.js'
import {markShieldWalls} from './shield-ground.js'
import {armySelection,fitSelection as fitBags} from './group-training.js'
import {art as equipmentArt} from './treasure-art.js'
import {awaken,activeStone,carriedStones,stones,stoneWait} from './stones.js'
import {due} from './lifespan.js'
import {markLegends} from './legend-ring.js'
import {royalPlateId,powers,invoke,powerWait,royalGlory} from './glory.js'
import {openPeople} from './people.js'
import {squadOrder} from './sim.js'
import {readyFor,missingRole,hand} from './squad-orders.js'
import {squadPanel,prompts,markSweep,refreshAttack} from './squad-panel.js'
import {mountRelicHUD,unitRelicHint} from './relic-hud.js'
import {fitMap,reachFor,openAngle,battleArea} from './framing.js'
import {cameraExtent} from './scale.js'
import {norseDialog,hallKey} from './norse-orders.js'
import {norseAction,norseEvent} from './vikingCiv.js'
import {musterOptions,musterViking,norseBuildings} from './vikingMuster.js'
import {capacity,isLongship,isVessel,embark,disembark,manSails,detonate} from './longships.js'
import {convert,shopper,openShop} from './sim.js'
import {mountExchange} from './exchange.js'
import {discount,inReach as exchangeReach,tradeShop,visitShop} from './smith.js'
import {formations,spacing,facing,centre,arrange} from './formations.js'
import {tactician,emblemFor} from './formation-board.js'
import {north,traits,ravenMark,ravenButton,updateRaven,raiders,ravenGuide,drawRaven,tribes,clanInk,nextClan} from './raven.js'
import {ukrainianArt,ukrainianKey} from './ukraine.js'
import {ravenArt} from './village-art.js'
import {HORSE_COST,HORSE_HP,canRide,cavalry,changeRide,nearbyHorse,nearbyStable,planRide} from './mounts.js'
import {vents,eruption,exposed} from './caldera.js'
import {updateSite} from './placement.js'
import {fieldNotices} from './field-notices.js'
import {onIce,thawIn} from './ice.js'
import {chartWatch,chartWindow,chartPoint,chartGrid,chartLabels,chartPiece,chartTerrain} from './field-map.js'
import {touchCommand} from './command.js'
import {groundTaps} from './ground-taps.js'
import {specialDock} from './special.js'
import {phone,nextNavigation,makePhoneHUD,phonePrompt,updatePhone} from './phone.js'
import {isFort,isReady,isGate,isLine,isWall,foot,garrison,manWall,wallCapacity,at,span,ends} from './walls.js'
import {ramparts,batterySites,emplacementLabel} from './ramparts.js'
import {isBatterySite,fitBattery} from './siege-works.js'
import {centerIcon,galleryIcon,categoryIcon,researchPic,bill} from './insignia.js'
import {stills as baseStills} from './stills.js'
import {cityArt} from './city-stills.js'
import {byzantineArt} from './byzantine-stills.js'
import {byzantineKey} from './byzantineStyle.js'
import {fieldGroup as availableDrills,drill} from './field-orders.js'
import {rule} from './building-rules.js'
import {eraDeck,buildTabs} from './era-deck.js'
import {buildingBook,bindBook,buildingIndex} from './buildings-book.js'
import {ledgerPage} from './city-ledger.js'
import {warehouse} from './warehouse.js'
import {supplyOrder} from './supply.js'
import refugeArt from './assets/royal-refuge.png'
const stills={royalRefuge:refugeArt,...baseStills,...goldArt,...westArt,...cityArt,...byzantineArt,...ravenArt}
import {warcry,recallHero,lineBuild,fieldInfo} from './sim.js'
import {potatoWood} from './settlement.js'
import {armsShop,royalRefuge,roster,elites,items,eras,ranks,rank,R,B,worker,main,all,by,maps,modes,goal,roman,clamp,dist,isBuild,isUnit,isTech,passive,nations} from './world.js'
import {courtPage,rulerSeal,portrait} from './court.js'
import {alive,guard,region,title,proposals} from './realm.js'
import {shelter,weatherIll} from './exposure.js'
import {strongholdPanel,markStrongholds,strongholdColor,villageColor,villageState} from './stronghold-panel.js'
import {recruitGuards} from './sim.js'
import {loyalty,pledge} from './stronghold.js'
import {connectVillage} from './villages.js'
import {freeCities,status} from './envoy.js'
import {tradeOffers,trade as transferGoods} from './independent.js'
import {hostile} from './alliance.js'
import {sign,step,contract,choices,eligible,fee,missing,produce,unqueue,resultText,placeReason,build,cancelFoundation,modern,modernCost,order,equip,owned,message} from './sim.js'
import {view} from './view.js'
import {$,esc,button,round,ico,badge,timeStr,cap,costText} from './ui.js'
import {constructionRate} from './construction-rate.js'
import {refreshAccount} from './food-account.js'
import {emblem,staff,council} from './council.js'
import {sound,ambience} from './sound.js'

import {makeHUD,updateGoals,resources,syncWorkforce,workResource,production,squadBar,houseMark,relief} from './navigation.js'
import {fieldUpdate,eraPanel,battleReport,centerEra} from './full-panel.js'
import {pathIcon,roadCatalog,roadTools} from './road-tools.js'
import {mountArmory} from './armory.js'
import {toggleCollection,activeCarrier,isGroundDrop,canPack,packLevel,bagSize,wares} from './treasure.js'
import {describeFighter} from './combat.js'
import {pointsLeft,castSkill,skills,equippedSkill} from './talents.js'
const artFor=(i,era=1)=>{
 const level=i===B[7]?Math.min(5,era):i===B[3]?Math.min(2,era):1
 const asset=({[B[1].id]:'house',[B[3].id]:'granary',[B[4].id]:'market',[B[7].id]:'farm',[B[30].id]:'port',[B[42].id]:'outpost',[items[511].id]:'cathedral'})[i?.id]||i?.artKey
 return asset&&asset+(level>1?level:'')
}
const pic=(i,era=1)=>i&&isTech(i)?researchPic(i):stills[artFor(i,era)]?'<span class="pic renderPic '+artFor(i,era)+'"></span>':i&&(isBuild(i)||isUnit(i))?'<span class="pic"><i style="background-position:'+i.id%20*100/19+'% '+Math.floor(i.id/20)*100/29+'%"></i></span>':'<span class="pic">'+ico(i?.i||'banner')+'</span>'
const cmd=(act,key,name,hint,on=false)=>{
 if(phone)name=({'Armoury':'Gear','Send boat':'Boat','Next food':'Next','Post troops':'Garrison','Defenders':'Guards','All options':'Options','Explorator':'Scout','Stand down':'Recall','Lock gate':'Lock','Hold patrol':'Hold'})[name]||name
 const gold={ramparts:19,rebuild:19,fortify:12,wallcrew:21,latch:20,patrol:13,walls:19,court:23,kit:21,attack:12,trade:9,army:12,base:16}
 const hot={marchWall:'⇧↵',haltWall:'⇧↵',ramparts:'⇧C',shopvisit:'F7',shoplist:'F7',court:'L',attack:'T',kit:'U',focusSkill:'F6',stop:'X',build:'B',move:'Y',form:'Z',army:'F',workers:'G'}
 return button(act,(act==='form'?emblemFor(name):act==='road-earth'?pathIcon('earth'):act==='modern'?ico('advance'):act in gold?relief(gold[act]):typeof key==='string'?ico(key):pic(key))+'<span>'+esc(name)+'</span>'+(hot[act]?'<kbd>'+hot[act]+'</kbd>':''),'cmd'+(on?' on':''),hint)
}
function remains(u,details=false){
 const pile=u.spoils||[],n=pile.length
 if(!n&&!u.loot)return 'Empty · Clear remains'
 const summary=n+(n===1?' item':' items')+(isGroundDrop(u)?'':' · '+(u.loot||0)+' gold')
 if(!details||!n)return summary
 const names=pile.slice(0,4).map(t=>wares[t.key]?.name||'Item')
 return summary+'<br>'+names.join(', ')+(n>4?' +'+(n-4)+' more':'')
}
const bagFull=u=>(u.bag?.length||0)>=bagSize(u)
function fieldReport(a){
 const c=a.command
 if(a.dead)return 'Fallen'
 if(!c)return 'Computer'
 return (c.style==='caesar'?'Caesar':'Napoleon')+' · '+c.phase+(c.wave?' · Wave '+c.wave:'')
}
const weatherKey={Sun:'sun',Rain:'rain',Snow:'snow',Fog:'cloud',Drought:'sun',Wind:'wind',Blizzard:'snow'}
const mapInk=['#51b5ff','#ff5446','#d687ff','#00e6bc']
const gameNames={sheep:'Sheep',deer:'Deer',fish:'Fish shoal'}
const wildWork={sheep:'Gather',deer:'Hunt',fish:'Fish'}
const resourceNames={wood:'Forest',stone:'Stone outcrop',iron:'Iron mine',food:'Wild berries',gold:'Gold mine'}
const facts=['Train people, supply troops and heal.','Build structures and siege engines.','Build defences and monuments.','Train soldiers and temper equipment.','Pay troops and finance research.','Spend 30 faith to bless your army.','Spend 35 influence to rally your army.']
const labels={brace:'Shield Wall',hold:'Holding ground',sweep:'Searching for loot',treat:'Treating the wounded',visit:'Visiting the Arms Exchange',rampart:'Rampart duty',walk:'Moving',attack:'Attacking',march:'Attack move',gather:'Gathering',drop:'Delivering',build:'Building',idle:'Ready',loot:'Looting',bury:'Clearing remains',upgrade:'Modernizing',upgradeSite:'Modernizing'}
const categories={'Common':[1,7,10,13,14,26,71,27,29,31,34,49,35,3,8,30,64,65,68,70],'Industry':[58,59,60,61,62,63],'Economy':B.map((v,k)=>v.k==='Economic'?k:-1).filter(k=>k>=0),'Military':B.map((v,k)=>v.k==='Military'?k:-1).filter(k=>k>=0),'Defence':B.map((v,k)=>v.k==='Defence'?k:-1).filter(k=>k>=0),'Civic':B.map((v,k)=>(v.civic||['Religious','Technology','Victory'].includes(v.k))?k:-1).filter(k=>k>=0),'Castles':[]}
const benefits=['Train workers and scouts, collect taxes and receive supplies.','4 beds and 5 population spaces. Modernize for 1 bed and 2 spaces per era. Extend in court for 3 more of each.','Nearby workers deliver goods here.','+8% farm yield, +12% at level 2. Accepts deliveries.','+0.85 gold per second. Hire vendors.','+1.7 gold per second. Hire mercenaries.','+8% farm yield. Train oxen.','Each level adds 10% of base yield up to level 5. Build near water for +25%.','+30% yield for farms within 10 m. Overlap counts once.','+24% farm yield. Host banquets from the Settlement tab.','0.4 wood/s · Max 0.5/s. Accepts deliveries.','0.3 wood/s · Max 0.5/s.','0.3 wood/s · Max 0.5/s.','0.4 stone/s · Max 0.5/s. Accepts deliveries.','0.4 iron/s · Max 0.5/s. Accepts deliveries.','0.3 iron/s · Max 0.5/s.','+1.1 food per second.','+1.45 food per second.','+1 food per second.',...Array(7).fill('Local trade generates 0.7 gold per second.'),'Train infantry, archers and national units.','Train archers and research ranged equipment.','Train cavalry. Warriors within 8 m can mount for 60 food.','Construct siege machines and train engineers.','Build on a riverbank to launch ships.','Temper troop equipment and research weapons.','Research troop armour.','Set Fire, Ice or Power stones in your troops’ gear.','Heals nearby troops. Train medics.','Provides faith and blesses nearby troops.','Clears nearby remains. Train gravediggers.','Clears nearby remains.','Heals and cures nearby troops.','Research advanced and national technologies.','Recruit foreign troops.','+0.5 influence per second.','Defends the surrounding area.','Blocks passage.','Stone fortification.','Leave an opening through your walls.','Fires arrows at nearby enemies.','Fortified training centre.','Heavy defensive strongpoint.','Fires arrows at nearby enemies.','Reinforced timber defence.','Fires arrows at nearby enemies.','+8 population. Mobilize levies.','Train soldiers.','+0.7 food per second.','Watch the river approaches.','Open passage through a timber wall.','+0.25 influence and 0.7 gold per second.']
function describe(i){
 if(i.civic||orderKnights.includes(i))return i.t
 if(i===B[29])return 'Trains siege crews and equips defensive positions. Open Ramparts with Shift + C.'
 if(stonePart(i))return i.t+' '+i.m.Abilities
 if(isFort(i))return (isLine(i)?'Click a start and end to build a line. ':isGate(i)?'Opens for friendly units. ':'A round defensive platform. ')+'Post troops by right-clicking. Fit weapons in Ramparts.'
 if(i.s==='buildings')return benefits[B.indexOf(i)]||i.t
 if(isTech(i)||i.s==='monuments')return resultText(i)
 if(i.s==='castles')return 'Defends the area, houses 6 and trains a garrison.'
 if(i.ukraineKey)return i.t
 if(i.s==='ubuild')return 'Unlocks national research and recruitment.'
 return i.m.HP+' HP'+(parseInt(i.m.Attack)?' · '+parseInt(i.m.Attack)+' attack':'')+' · '+i.pop+' population'
}
const deckMaterial=i=>[B[43],B[50],B[56]].includes(i)?B[43]:B[44]
function costMini(cost){return Object.entries(cost).map(([k,v])=>v+' '+k).join(' · ')||'Free'}
function native(p,i){return norseBuildings(p).find(b=>b.item===i)}
const modelKey=u=>hallKey(u)||u?.viking
function hint(i,p){
 const a=native(p,i),lot=isBuild(i)&&lotSize(i)
 const size=lot?' · '+lot.w+' × '+lot.d+' m':''
 return '<b>'+esc(a?.name||i.title)+'</b>'+size+' · '+i.seconds+' s<br>'+
  esc(a?.description||describe(i))+'<br>'+costText(fee(p,i))+
  ((a?.req??i.req)>p.era?'<br>Unlocks in Era '+roman[a?.req??i.req]:'')
}
export function battle(s,prefs,api){
 const fullNav=()=>prefs.navigation!=='short'
 const special=()=>phone&&prefs.navigation==='special'
 const {pause,notify,tipAt,hideTip,split,ending}=api
 const {size,mapScale:spanFactor,volcano}=s.map,ink=Math.sqrt(spanFactor)
 let p=s.players[0],home=s.map.bases[0],focus={...home,z:home.z+1.8,angle:-.185,tilt:.738,zoom:29.8}
 const ui={sel:[s.things.find(v=>v.def===main.id&&v.team===0)],hover:null,plan:null,rect:null,point:null,angle:0,issue:'',marker:null}
 const front=s.index.get(p.frontGate)
 const reach=()=>reachFor(size,innerWidth,innerHeight,phone)
 let framed=null
 function frameLots(subjects=null){
  const w=innerWidth,h=innerHeight,area=battleArea(hud,w,h,phone)
  const town=!subjects?.length
  const group=town?s.things.filter(v=>v.kind==='b'&&v.team===0&&Math.hypot(v.x-home.x,v.z-home.z)<29):subjects
  const lots=group.map(v=>({
   x:v.x,z:v.z,...cameraExtent(items[v.def],v,scene.heightOf(v)),
   lift:scene.ground(v.x,v.z)-.95+(v.rampart||v.lift||0)
  }))
  if(!lots.length)lots.push({x:home.x,z:home.z,r:14,h:4})
  Object.assign(focus,fitMap(lots,w,h,phone,reach(),area,town?null:focus.angle))
  framed={camera:{...focus},subjects:town?null:subjects}
  dirty=true
 }
 function refit(){
  if(!framed||ui.cinema||Object.keys(framed.camera).some(k=>framed.camera[k]!==focus[k]))return
  const list=framed.subjects
  if(!list||list.every(v=>ui.sel.includes(v)||v===ui.horse))frameLots(list)
 }
 function fitSelection(){
   const list=ui.horse?[ui.horse]:ui.sel.filter(v=>v.kind==='u'||v.kind==='b'||v.kind==='node'||v.species||v.kind==='horse')
   closeChart();frameLots(list);refresh()
 }
 if(s.cfg.defences!=='citadel'&&isReady(front)){
 const raid=!!s.raid
 Object.assign(focus,{x:front.x+(raid?2.5:-4.4),z:front.z+.2,angle:1.13,tilt:.685,zoom:raid?23.5:28.2});ui.sel=[front]
 }
 const outbreak=s.index.get(s.outbreak)
 if(outbreak?.burn&&outbreak.kind==='b'){
 Object.assign(focus,{x:outbreak.x,z:outbreak.z-.1,angle:-.46,tilt:.48,zoom:17.2});ui.sel=[outbreak]
 }
 const scene=view(s,prefs,focus),hud=$('#hud'),drawer=$('#drawer'),canvas=$('#layer')
 let frame,prev=performance.now(),preferenceSpeed=+prefs.speed,bank=0,locked=false,paused=false,dead=false,speed=+prefs.speed,mode='',drawerMode='',filter='Common',down=null,dragMini=false,keys=new Set(),groups=s.groups??(s.groups={}),pointer=null,lastRain=false,lastAttack=-5,dirty=true,lastUI=-1000,endingShown=false,hasSplit=false,lastSig='',lastTop='',lastDock='',lastFeed='',lastPause='',lastMini=-1
 let cleanupKit=null,mapAngle=Math.PI/4,lastSelection='',lastGoals='',lastSelect=0,lastDef=-1,quickTap=null,courtTab='city'
 const abort=new AbortController(),on=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:abort.signal})
 const fullTouch=()=>phone&&fullNav()
 const box=touchCommand(hud,abort.signal)
 const own=(u)=>u&&u.team===0&&u.hp>0,selected=()=>ui.sel.filter(own),units=()=>selected().filter(t=>t.kind==='u')
 let showTapHint=true
 const ground=groundTaps({
  selection:units,mark:box.mark,
  resolve(count,point,group){
   if(dead||locked||s.result||p.split||drawerMode||mode||ui.plan||roads||ui.cinema||document.hidden)return
   if(count===3)return stopSelection(group)
   if(fullTouch()&&prefs.tapMode==='safe')return notify('Tap Move before choosing a destination')
   if(count===1){
    if(showTapHint)notify('Double-tap to move · Triple-tap to stop and deselect')
    showTapHint=false
    return
   }
   if(point.x<0||point.z<0||point.x>size||point.z>size)return notify('Outside the realm')
   rally(point,false,group)
  }
 })
 abort.signal.addEventListener('abort',ground.reset,{once:true})
 const boats=()=>owned(s,p,(v,d)=>v.kind==='u'&&d.role==='fishing')
 const holds=s.strongholds||[],villages=s.villages||[]
 const clans=tribes(s),lastRaid=new Map(clans.map(a=>[a.id,a.raids]))
 let reportClan=nextClan(s),reportScroll=0
 let wildCursor=0,lakeNo=0,nmenu=null
 const nordic=()=>p.norse&&p.nation==='Vikings'&&!p.dead
 function showNorse(tab='muster',local=null,hold=false){
  if(!nordic())return notify('Choose Vikings in a new skirmish to open the Norse realm')
  const sc=hold?drawer.querySelector('.rScroll')?.scrollTop||0:0
  if(drawerMode!=='norse')cancel()
  if(!hold)nmenu={tab,station:local?.id,hall:ui.sel[0]?.viking==='hall'?ui.sel[0].id:null}
  drawer.className='court foreign';drawerMode='norse';drawer.hidden=false
  drawer.innerHTML=norseDialog(s,p,nmenu,pic,fee)
  drawer.querySelector('.rScroll').scrollTop=sc
  hideTip();refresh()
 }
 const people=()=>owned(s,p,(u,i)=>i.civ&&u.kind==='u'&&!i.ship)
 const setText=(id,text)=>{let e=$(id);if(e&&e.textContent!==String(text))e.textContent=text}
 function refresh(){dirty=true;lastDock='';lastUI=-1000}
 function foldPhone(){
  if(!phone)return
  $('.pPocket').hidden=true
  if(!special())$('.missions').classList.add('folded')
  closeChart()
 }
 let roads=null
 function cancel(){ground.reset();relicHUD.reset();box.reset();ui.preview=null;ui.placed=false;roads?.close();roads=null;foldPhone();closeChart();mode='';ui.plan=null;ui.fitCursor=null;ui.start=null;ui.flip=false;ui.line=null;ui.issue='';ui.point=null;ui.rect=null;canvas.style.cursor='default';down=null;closeDrawer();hideTip();refresh()}
 function selectGroup(arr,shift,tap){
  const next=box.merge(units(),arr,shift,tap)
  if(mode==='selectbox'&&box.add){
   ui.sel=next;ui.horse=null;ui.rect=null;refresh()
  }else sel(next)
 }
 function sel(arr,retain=false){
  if(!retain)selectionPool=[]
  // Loose horses are not soldiers. Keep them out of control groups and orders.
  ui.horse=arr[0]?.kind==='horse'?arr[0]:null
  ui.sel=ui.horse?[]:arr.filter(v=>v&&!v.hidden);cancel()
 }
 const rider=v=>v.kind==='u'&&v.hp>0&&!v.riding&&!v.post&&!v.up&&!v.wallAt&&!v.fall&&!(v.lift>0)&&canRide(items[v.def])
 const nearestRider=(target,group=s.things)=>group.filter(v=>own(v)&&rider(v)).sort((a,b)=>dist(a,target)-dist(b,target))[0]
 function takeHorse(h,v){
  if(!h?.hp||!s.horses?.includes(h)){sel([]);notify('This horse has gone');return}
  if(!v){notify('Select a warrior on foot');return}
  sel([v])
  if(dist(v,h)>5){
   rally({x:h.x,z:h.z})
   notify('Moving to horse · Mount within 5 m');return
  }
  notify(changeRide(s,p,[v],true,h))
 }
 function jump(v){if(v){focus.x=clamp(v.x,1,size-1);focus.z=clamp(v.z+1.8,1,size-1);dirty=true}}
 if(!document.getElementById('skArt')){
  const sheet=document.createElement('style');sheet.id='skArt'
  sheet.textContent=Object.entries(stills).map(([k,v])=>'.ftFigure.'+k+',.pic.renderPic.'+k+'::before{background-image:url('+v+')}').join('')
  document.head.append(sheet)
 }
 hud.classList.remove('layingRoad')
 hud.innerHTML=phone?makePhoneHUD(s,p):makeHUD(s,p,hint)
 if(phone)hud.querySelector('.pBook > nav').insertAdjacentHTML('afterbegin',button('people',ico('people')+'<span>People</span>','','Meet the townsfolk')+button('reports',ico('battle')+'<span>Report</span>','fullOnly','Battle statistics'))
 const heroes=heroBar({hud,s,p,pic,phone,signal:abort.signal,notify,sound,refresh})
 const syncSpecial=phone?specialDock(hud,s,p,abort.signal):null
 const quickBuild=eraDeck(s,p,hud,realmPic)
 let buildEpoch=0,selectionPool=[]
 const relicHUD=mountRelicHUD({s,scene,hud,focus,ui,canvas,phone,home,reach,notify,refresh})
 // Keep simulation, view, map, and current units alive during a layout switch.
 function syncNavigation(initial=false){
  const next=nextNavigation(prefs.navigation).replace(/^./,ch=>ch.toUpperCase())
  if(!initial){heroes.show(false);cancel();lastPause=''}
  hud.dataset.navigation=fullNav()?'full':'short'
  syncWorkforce(hud,fullNav())
  syncSpecial?.(special())
  if(special())quickBuild?.update(true)
  const eraButton=hud.querySelector('#eraNo').closest('button')
  eraButton.dataset.act=fullNav()?'progress':'age'
  eraButton.dataset.tip=fullNav()?'Era progression · View requirements and bonuses':'Advance the era'
  eraButton.setAttribute('aria-label',eraButton.dataset.tip)
  hud.querySelectorAll('.fullOnly').forEach(el=>el.hidden=!fullNav())
  const toggle=hud.querySelector('.navSwitch')
  toggle.querySelector('span').textContent=next
  const label='Switch to '+next+' navigation'
  toggle.dataset.tip=label+(phone?'':' · Shift + N')
  toggle.setAttribute('aria-label',label)
  if(phone){
   hud.dataset.zoom=fullNav()?(prefs.zoomSide||'right'):'right'
   hud.querySelector('.blueprint').hidden=true
  }
  if(!initial)refit()
 }
 syncNavigation(true)
 const exposedUnits=()=>s.w.winter?s.things.filter(v=>own(v)&&onIce(s,v)):[]
 const thawHelp='Select units on the ice. Move them to a bank or bridge before the thaw. Ships can sail again in spring.'
 const thawMarkup=button('thaw',ico('snow')+'Thaw <b id="thawTime"></b><span id="iceCount"></span>','thawClock',thawHelp)
 if(phone)hud.querySelector('.pTop').insertAdjacentHTML('beforeend',thawMarkup)
 else hud.querySelector('.eraHUD .timeHUD').insertAdjacentHTML('afterend',thawMarkup)
 const thawClock=hud.querySelector('.thawClock')
 thawClock.hidden=!s.w.winter
 function updateThaw(){
  if(thawClock.hidden===s.w.winter)thawClock.hidden=!s.w.winter
  if(!s.w.winter)return 0
  const remaining=thawIn(s),count=exposedUnits().length,time=timeStr(Math.ceil(remaining))
  const label='Thaw in '+time+' · '+count+' on ice · '+thawHelp
  if(thawClock.getAttribute('aria-label')!==label){
   setText('#thawTime',time)
   setText('#iceCount',count+' on ice')
   thawClock.setAttribute('aria-label',label)
  }
  thawClock.classList.toggle('danger',remaining<30)
  return count
 }
 const peaks=vents(s.map)
 let lavaButton,priorPhase='',peakIndex=-1
 if(volcano){
  const icon='<svg viewBox="0 0 42 38" aria-hidden="true"><path fill="#673223" stroke="#ffe0a6" stroke-width="1.5" d="M2 32L12 21L16 13H26L30 21L40 32Z"/><path fill="#ff8645" d="M9 29L17 14H25L32 27L23 21L22 30L18 21Z"/><path d="M13 8L10 5M21 7L22 1M29 9L34 5" stroke="#ffb25d" stroke-width="2.6" stroke-linecap="round"/></svg>'
  const help=(peaks.length>1?'Cycle through '+peaks.length+' volcanoes':'Focus volcano')+(phone?'':' · Shift + V')+'<br>Every 2 years, lava burns units and buildings within ' + volcano.r + ' m. Leave the ring before the countdown ends.'
  const template=button('volcano',icon+'<span><b id="lavaState"></b><small id="lavaRange">' + (peaks.length>1?peaks.length+' × '+volcano.r+' m':volcano.r+' m radius') + '</small></span><strong id="lavaTime"></strong>','lavaClock',help)
  if(phone)hud.insertAdjacentHTML('beforeend',template)
  else $('.missions').insertAdjacentHTML('afterend',template)
  lavaButton=$('.lavaClock')
 }
 function updateVolcano(){
  const a=eruption(s),status=a.active?'active':a.warning?'warning':'dormant'
  if(priorPhase!==status){
   lavaButton.dataset.phase=status
   setText('#lavaState',a.active?'Erupting':a.warning?'Evacuate':'Volcano')
   if(a.warning||a.active){
    sound(a.active?'eruption':'tremor')
    notify(a.active?'Lava is burning the ' + volcano.r + ' m zone':'Eruption in '+Math.ceil(a.remaining)+' s · Move beyond ' + volcano.r + ' m')
   }
   priorPhase=status
  }
  setText('#lavaTime',timeStr(Math.ceil(a.active?a.ends:a.remaining)))
 }
 if(phone){
  on(hud,'click',e=>{
   if(e.target.matches('.pPocket,.cartography'))foldPhone()
  })
  on(canvas,'pointerdown',()=>!special()&&$('.missions').classList.add('folded'),{capture:true})
 }
 const navMap=()=>$('.cartography')
 const alarms=chartWatch(s,hud)
 const updateNotices=fieldNotices(hud,s,alarms,phone,abort.signal)
 const chartOpen=()=>navMap().classList.contains('largeMap')
 let compactAngle=mapAngle,crop=chartWindow(size,1,focus),mapDown=null
 function scaleChart(level){
  crop=chartWindow(size,level,focus)
  for(const key of hud.querySelectorAll('.chartScale button'))key.setAttribute('aria-pressed',key.dataset.act==='chartScale-'+level)
  dirty=true
 }
 function closeChart(){
  if(!chartOpen())return
  navMap().classList.remove('largeMap')
  dragMini=false;mapDown=null;mapAngle=compactAngle
  scaleChart(1);turnMap()
 }
 function toggleChart(){
  if(chartOpen()){closeChart();return}
  foldPhone()
  compactAngle=mapAngle;mapAngle=0
  navMap().classList.add('largeMap')
  $('.chartScroll').scrollTop=0
  turnMap();drawMap()
 }
 on(navMap(),'click',e=>{if(e.target===navMap())closeChart()})

 function turnMap(){
 navMap().classList.toggle('diamond',!!mapAngle)
 $('.chartSpin').setAttribute('aria-pressed',!!mapAngle)
 $('.compass').style.transform='rotate('+mapAngle+'rad)'
 $('.north').style.transform='translate(-50%,-50%) rotate('+mapAngle+'rad) translateY(calc(-1 * var(--compassR))) rotate('+(-mapAngle)+'rad)'
 }
 turnMap()
 const mini=$('#mini'),mapctx=mini.getContext('2d'),mapBG=document.createElement('canvas');mapBG.width=mapBG.height=1200
 const bg=mapBG.getContext('2d'),ms=mapBG.width/size
 function baseMap(){
 bg.setTransform(ms,0,0,ms,0,0)
 chartTerrain(bg,s,ink)
 }
 function drawMap(){
 const terrainKey=Math.floor(s.time/5)*2+Number(s.w.winter)
 if(lastMini!==terrainKey){baseMap();lastMini=terrainKey}
 const large=chartOpen(),pixels=large?1200:600
 if(mini.width!==pixels)mini.width=mini.height=pixels
 if(large&&crop.scale!==1&&dragMini===false)crop=chartWindow(size,crop.scale,focus)
 const scale=pixels/crop.width
 let m=mapctx
 m.setTransform(scale,0,0,scale,-crop.x*scale,-crop.z*scale)
 m.drawImage(mapBG,0,0,size,size)
 if(large){
  chartGrid(m,size,crop)
  setText('.chartReadout',Math.round(focus.x)+' / '+Math.round(focus.z)+' m')
  const control=$('.chartTools [data-act="mapFocus"]')
  control.disabled=!ui.sel.length
 }
 for(const c of holds)mapInk[c.id]=strongholdColor(s,c)
 for(const v of villages)mapInk[v.id]=villageColor(v)
 for(const clan of clans)mapInk[clan.id]=clanInk(clan)
 for(const town of s.towns)mapInk[town.id]=hostile(s,0,town.id)?'#ed725b':town.contract?.employer===0?'#84f1bd':'#f1cb80'
 for(const r of s.roads){
  m.strokeStyle=r.type==='timber'?'#d8a56a':r.type==='stone'?'#dbd7c8':'#c6a575'
  m.lineWidth=Math.max(.56*ink,r.width*.52);m.beginPath();m.moveTo(r.a.x,r.a.z);m.lineTo(r.b.x,r.b.z);m.stroke()
 }
 for(let v of s.wild)if(v.amount>0){
  m.fillStyle=({sheep:'#fff7dd',deer:'#dba05e',fish:'#70e8f7'})[v.species];m.strokeStyle='#1b2b30';m.lineWidth=.42*ink
  m.beginPath();m.arc(v.x,v.z,(v.species==='fish'?1.38:.97)*ink,0,Math.PI*2);m.fill();m.stroke()
  if(ui.sel[0]===v){m.lineWidth=.72*ink;m.strokeStyle='#fff9db';m.beginPath();m.arc(v.x,v.z,3.8*ink,0,Math.PI*2);m.stroke()}
 }
 for(let u of s.things)if(u.hp>0&&!u.hidden){
 if(isWall(u)){
 const [a,b]=ends(u)
 m.strokeStyle=mapInk[u.team];m.lineWidth=(isGate(items[u.def])?2.6:1.45)*ink;m.beginPath();m.moveTo(a.x,a.z);m.lineTo(b.x,b.z);m.stroke()
 if(!isGate(items[u.def]))continue
 }
 let r=(u.kind==='b'?Math.max(1.6,u.r*.75):1.28)*ink
 if(large)chartPiece(m,u,r,ink,mapInk[u.team])
 else{m.fillStyle=mapInk[u.team];m.strokeStyle='#101922';m.lineWidth=.48*ink;m.fillRect(u.x-r,u.z-r,2*r,2*r);m.strokeRect(u.x-r,u.z-r,2*r,2*r)}
 if(ui.sel.includes(u)){
 m.strokeStyle='#fff9db';m.lineWidth=.85*ink;m.beginPath();m.arc(u.x,u.z,r+1.25*ink,0,Math.PI*2);m.stroke()
 }
 if((u.royal||u.sheltering)&&!u.team){m.strokeStyle='#ffec8c';m.beginPath();m.arc(u.x,u.z,2.7*ink,0,Math.PI*2);m.stroke()}
 if(u.def===main.id){m.lineWidth=spanFactor;m.strokeStyle='#ffdd86';r+=spanFactor;m.strokeRect(u.x-r,u.z-r,2*r,2*r)}
 }
 for(const town of s.towns)if(!town.dead){
  m.save();m.translate(town.x,town.z);m.scale(spanFactor,spanFactor)
  m.fillStyle='#19202a';m.strokeStyle=mapInk[town.id];m.lineWidth=1.1
  m.beginPath();m.moveTo(0,-5);m.lineTo(5,0);m.lineTo(0,5);m.lineTo(-5,0);m.closePath();m.fill();m.stroke()
  m.fillStyle=mapInk[town.id];m.fillRect(-2,-1.7,1,3.3);m.fillRect(1,-1.7,1,3.3);m.fillRect(-1,-.8,2,2.4);m.restore()
 }
 if(holds.length)markStrongholds(m,s,mapAngle,crop.width/(mini.clientWidth||600),large)
 drawRaven(s,m,spanFactor)
 relicHUD.drawMap(m,spanFactor,mapAngle,large)
 if(p.court.crown||s.claims.some(v=>v>=0))for(let j=0;j<3;j++){
 let owner=s.claims[j],z=s.map.bridges[j],x=s.map.river(z)
 m.save();m.translate(x,z);m.scale(spanFactor,spanFactor);m.rotate(Math.PI/4);m.strokeStyle='#fce1a6';m.fillStyle=owner>=0&&s.players[owner]&&!s.players[owner].dead?s.players[owner].color:'#342b24'
 m.lineWidth=.85;m.fillRect(-2.2,-2.2,4.4,4.4);m.strokeRect(-2.2,-2.2,4.4,4.4);m.restore()
 }
 for(const volcano of peaks){
  const a=eruption(s),hot=a.active||a.warning
  m.save();m.translate(volcano.x,volcano.z);m.rotate(-mapAngle)
  m.beginPath();m.arc(0,0,volcano.r,0,Math.PI*2);m.fillStyle=hot?'#ff3d16bf':'#7e302b8f';m.fill()
  m.strokeStyle=hot?'#ffea7e':'#ffb979';m.lineWidth=spanFactor*.58;m.stroke()
  const glyph=Math.min(spanFactor,volcano.r/5.6);m.scale(glyph,glyph);m.beginPath();m.moveTo(0,-4.7);m.lineTo(4.5,3.4);m.lineTo(-4.5,3.4);m.closePath()
  m.fillStyle='#ff6c33';m.fill();m.lineWidth=1.35;m.strokeStyle='#210d0e';m.stroke()
  m.fillStyle='#fff1ab';m.fillRect(-.85,-1.7,1.7,3.6);m.restore()
 }
 m.beginPath();m.strokeStyle='#fff8dc';m.lineWidth=large?crop.width/260:.9*spanFactor
 for(let [x,y] of [[0,0],[innerWidth,0],[innerWidth,innerHeight],[0,innerHeight]]){
 let v=scene.unproject(x,y);m.lineTo(v.x,v.z)
 }
 m.closePath()
 if(large){m.fillStyle='#ffefa724';m.fill()}
 m.stroke()
 if(large)chartLabels(m,s,focus,crop,mapAngle,mini.clientWidth||600,mapInk,alarms.sample())
 alarms.paint(m,crop,mapAngle,mini.clientWidth||600,large)
 }
 let resourceHover
 on(hud,'pointermove',e=>{
  resourceHover=e.pointerType==='mouse'&&e.target.closest('.supplies button[data-tip],.workHands,.pStock button[data-tip]')?{button:e.target.closest('button'),x:e.clientX,y:e.clientY}:null
 })
 on(hud,'pointerleave',()=>{resourceHover=null})
 function hudUpdate(){
 roads?.refresh()
 if(volcano)updateVolcano()
 setText('#clock',timeStr(s.time))
 setText('#sealInfo',alive(s,p)?(p.court.crown?'Glory '+p.court.glory+'%':'City')+' · '+Math.floor(p.court.approval)+'% loyalty':'Succession · −'+(p.court.incomeLoss||0)+'% income')
 setText('#population',p.pop+'/'+p.cap)
 const goals=updateGoals(s,p)
 if(s.endless)setText(phone?'.missions h3':'.targetHeader strong','Endless')
 setText('#objective',goals.todo);setText('#tally',goals.tally.replaceAll(' ',''))
 if(lastGoals!==goals.html){lastGoals=goals.html;$('#steps').innerHTML=phone?lastGoals.replaceAll(' · Shift + F',''):lastGoals}
 resources(s,p,people(),hud,hint,facts,ui.sel)
 if(resourceHover&&fullNav()&&!drawerMode&&!locked&&!$('#tip').hidden&&resourceHover.button.matches(':hover')){
  tipAt(resourceHover.button.dataset.tip,resourceHover.x,resourceHover.y)
 }
 if((!phone||special())&&fullNav()){fieldUpdate(hud,s,p);quickBuild?.update()}
 production(s,p,$('.production'),pic)
 if(drawerMode==='council')refreshAccount(s,p,drawer)
 if(drawerMode==='orders')refreshAttack(s,units(),drawer)
 squadBar(s,groups,units(),$('#teams'),pic)
 const sig=s.players.map(a=>[a.nation,a.era,a.dead,a.court.face,fieldReport(a)].join('')).join('')+s.w.kind+s.w.season+p.court.crown+clans.map(a=>+a.dead).join('')+s.towns.map(a=>a.dead?'x':mapInk[a.id]).join('')
 if(lastTop!==sig){
 lastTop=sig;$('.lordSeal').innerHTML=rulerSeal(p);setText('#sealInfo',alive(s,p)?(p.court.crown?'Glory '+p.court.glory+'%':'City')+' · '+Math.floor(p.court.approval)+'% loyalty':'Succession · −'+(p.court.incomeLoss||0)+'% income')
 $('#nameplate').innerHTML=houseMark(s,p)
 $('.mapKey').innerHTML=s.players.map(a=>button(a.id?'rival-'+a.id:'base','<i style="background:'+mapInk[a.id]+'"></i>'+esc(a.nation),'',a.dead?'View fallen settlement':a.id?fieldReport(a):'Go to '+a.nation)).join('')
 for(const town of s.towns)if(!town.dead)$('.mapKey').insertAdjacentHTML('beforeend',button('tour-'+(-town.id),'<i style="background:'+mapInk[town.id]+'"></i>'+esc(town.name),'','Visit '+town.name))
 $('#eraNo').innerHTML='<b>'+roman[p.era]+'</b><small>'+esc(eras[p.era-1])+'</small>'
 $('#nameplate').dataset.tip=passive[nations.indexOf(p.nation)]+'<br>Return home · H'
 $('.roster').innerHTML=s.players.slice(1).map(a=>button('rival-'+a.id,badge(a.nation)+'<em>'+a.nation+'<small>'+fieldReport(a)+'</small></em><span>'+(a.dead?'Fallen':roman[a.era])+'</span>','','View '+a.nation+' · '+fieldReport(a))).join('')
 if(nordic())$('.roster').innerHTML+=button('norse',ico('shield')+'Norse realm','eOpen','Viking orders · Shift + K')
 if(holds.length){
  $('.roster').innerHTML+=button('strongholds',ico('keep')+'Strongholds','eOpen shEnter','Strongholds · Village trade and loyalty · Shift + U')
  $('.mapKey').insertAdjacentHTML('beforeend',button('strongholds','<i style="background:#ebbdff"></i>Strongholds','','Trade with villages and secure loyalty'))
 }
 if(s.towns.length)$('.roster').innerHTML+=button('envoy',ico('keep')+'Free cities','eOpen','Free cities · Trade and alliances · Shift + I')
 $('.mapKey').insertAdjacentHTML('beforeend',button('relics','<i class="relicKey"></i>Relics','','Find next relic · Orange fire, blue ice, green poison'))
 if(s.map.lakes?.length)$('.mapKey').insertAdjacentHTML('beforeend',button('lake','<i style="background:#57c2ce"></i>Lakes','','Visit next lake · Shift + L'))
 if(s.vikings){
  $('.roster').insertAdjacentHTML('beforeend',ravenButton(phone))
  $('.mapKey').insertAdjacentHTML('beforeend',button('ravens','<i style="background:'+clanInk(nextClan(s))+'"></i>Viking clans','','Viking tribes · Peace & raids'))
 }
 $('#weather').innerHTML=ico(weatherKey[s.w.kind])+'<div><b>'+s.w.season+'</b><span>'+s.w.kind+' · <i id="wind" style="font-style:normal"></i></span></div>'
 }
 if(s.vikings){
  updateRaven(s,$('.ravenOpen'))
  for(const a of clans)if(a.raids!==lastRaid.get(a.id)){
   lastRaid.set(a.id,a.raids)
   sound('raven')
   notify(a.banner+' raid '+a.raids+' · '+(a.target===0?'Defend your realm':s.players[a.target]?.nation)+' · '+(phone?'More → Vikings':'Shift + J'))
  }
 }
 let wind=Math.floor(s.w.wind*32)
 setText('#wind',wind+' km/h')
 $('#weather').dataset.tip='<b>'+s.w.kind+'</b><br>'+s.w.text+'<br>Wind blows east at '+wind+' km/h. Fire with the wind for more range.<br>Next · '+s.w.next+' in '+timeStr(Math.ceil(s.w.until))+'<br>Settlement council · C'
 let st=fullTouch()+':'+box.add+':'+!!ui.start+':'+paused+':'+speed+':'+(ui.plan?.title||mode)
 if(lastPause!==st){
 lastPause=st;let e=$('.floating')
 $('.chartBox').setAttribute('aria-pressed',mode==='selectbox')
 $('[data-act="freeze"]').innerHTML=ico(paused?'play':'pause')
 setText('[data-act="speed"]',speed+'×')
 e.hidden=!!(fullTouch()&&ui.plan)||(!paused&&!ui.plan&&!mode)
 e.innerHTML=e.hidden?'':mode==='placeShield'?'Shield Wall · '+facing[shieldDraft.face]+' · Choose ground'+button('cancel',phone?ico('close'):'Cancel ×','','Cancel order'):prompts[mode]?prompts[mode]+button('cancel',phone?ico('close'):'Cancel ×','','Cancel order'):mode==='selectbox'?box.prompt():phone?phonePrompt(paused,ui.plan,ui.start,mode,ui.snap):(paused&&!ui.plan?'Paused · Space to resume':ui.plan?isLine(ui.plan)?(ui.start?'Choose end · R flips ladders':'Choose wall start'):plotPrompt():mode==='attack'?'Attack · Choose an enemy or position':mode==='move'?'Move · Choose a destination':'')+(ui.plan||mode?button('cancel','Cancel ×',''):'')
 }
 if(phone){
  updatePhone(hud,s,mode)
  if(fullNav()){
   const side=prefs.zoomSide||'right'
   if(hud.dataset.zoom!==side)hud.dataset.zoom=side
   updateSite(s,ui,hud,i=>realmPic(i),paused)
   $('.pClear').hidden=!(ui.sel.length||ui.horse)||!!mode||!!ui.plan||!!roads
  }
 }
 updateNotices(updateThaw())
 let feed=fullNav()?'':s.logs.filter(a=>s.time-a.time<(phone?3.5:6)).slice(0,phone?1:3).map(a=>'<div>'+esc(phone?a.msg.replace('N selects the gate · H returns home','Tap Gates to inspect the walls').replace('Shift + F calls two workers','Tap Douse fire to send workers').replace('Select foot soldiers, then right-click a wall','Select foot soldiers, then tap a wall'):a.msg)+'</div>').join('')
 if(feed!==lastFeed){lastFeed=feed;$('.feed').innerHTML=feed}
 dock()
 heroes.update(!!(mode||drawerMode||ui.plan||roads||ui.cinema||s.result))
 relicHUD.update(!!(mode||drawerMode||ui.plan||roads))
 }
 function realmPic(i,era=p.era,u){
  if(i===rangedBow&&(u?s.players[u.team]:p)?.nation==='England'&&goldArt.rangedBowEngland)return pic({artKey:'rangedBowEngland'})
  const regional=!u?.town&&westernPlan(i,u?s.players[u.team]?.nation:p.nation)
  if(regional)return pic({artKey:westernArt(regional,era)})
  const ua=i&&ukrainianArt(i,u?s.players[u.team]?.nation:p.nation,era)
  if(ua)return pic({artKey:ua})
  const key=i&&(!u||u.team===0)&&byzantineKey(prefs,p,i,u)
  return key?pic({artKey:key+(era>1?Math.min(4,era):'')}):pic(i,era)
 }
 function trainingChoices(u){
  const list=choices(p,u)
  // Place the order together on the three shortcut slots shared with touch.
  if(u.def===B[26].id&&list.includes(orderKnights[0])){
   return [...list.filter(i=>orderKnights.includes(i)),...list.filter(i=>!orderKnights.includes(i))]
  }
  return list
 }
 function dock(){
 // Follow the ruler into a shelter without keeping a hidden unit in a group.
 if(ui.sel.length===1&&ui.sel[0].refuge)ui.sel=[shelterOf(s,p)].filter(Boolean)
 ui.sel=ui.sel.filter(u=>!u.hidden&&(!u.dead||ui.sel.length===1)&&s.index.has(u.id)&&(!u.team||!s.players[u.team].dead)&&!(u.kind==='node'&&u.amount<=0))
 if(ui.horse&&(!ui.horse.hp||!s.horses?.includes(ui.horse)))ui.horse=null
 let u=ui.horse||ui.sel[0],n=ui.horse?1:ui.sel.length,i=ui.horse?null:items[u?.def],f=!ui.horse&&own(u),b=u?.kind==='b',q=u?.queue?.[0]
 const staff=isReady(u)?posted(u):[],duty=units().filter(v=>v.post),info=fieldInfo(s,u)
 const horseHouse=f&&i===B[28]&&!u.site&&!u.up
 const candidate=ui.horse||horseHouse?nearestRider(u):null
 const inReach=candidate&&dist(candidate,u)<=(ui.horse?5:8)
 const mountSource=f&&n===1&&rider(u)?u.horseHp?'Saddled':nearbyHorse(s,u)?'Loose horse':nearbyStable(s,u)?'Stable':'':null
 const ridePlan=f&&n>1&&u?.kind==='u'?planRide(s,p,units()):null
 const drills=f?availableDrills(s,ui.sel):[]
 const carriers=f&&!b?units().filter(canPack):[]
 const team=units()
 const shooters=team.filter(v=>rangedFamily(items[v.def],v))
 const available=shooters.filter(v=>rangedOrder(items[v.def],v,s.time))
 const inUse=shooters.filter(v=>v.aimUntil>s.time).length
 const nextShot=shooters.reduce((m,v)=>Math.min(m,Math.ceil((v.aimReady||0)-s.time)),Infinity)
 const wallMember=team.find(v=>v.wallTier)||team.find(v=>v.wallOrder)
 const walls=wallMember?selectedWalls(s,team):[]
 const advancing=walls.some(w=>w.advance)
 const wallState=walls.find(w=>w.advance)?.marchState||walls[0]?.marchState
 const wallOn=!!wallMember||drawerMode==='shieldWall'||mode==='placeShield'
 for(const toggle of hud.querySelectorAll('[data-act="shieldWall"]')){
  toggle.classList.toggle('on',wallOn)
  toggle.setAttribute('aria-pressed',String(wallOn))
 }
 const members=n>1&&team.length>1
 const injured=members?team.filter(v=>v.hp<v.max).length:0
 const spare=members?carriers.reduce((n,v)=>n+Math.max(0,bagSize(v)-(v.bag?.length||0)),0):0
 const casters=carriers.filter(equippedSkill)
 const ready=casters.filter(v=>!(v.skillReady>s.time))
 const recharge=casters.length&&!ready.length?Math.ceil(Math.min(...casters.map(v=>v.skillReady))-s.time):0
 const stonesHere=f&&n===1&&canPack(u)&&u.hp>0?carriedStones(u):[]
 let sig=[u?.sheltering,p.court.lord,s.index.get(p.court.lord)?.task==='refuge'&&s.index.get(p.court.lord).target,s.index.get(p.court.lord)?.refuge,stonesHere.map(t=>t.id+':'+!!stoneWait(s,u,t)).join(),u&&activeStone(u,s.time),drills.map(d=>d.key+d.wait).join(),u?.focusSkill,u?.skillUntilPack>s.time,Math.ceil(Math.max(0,(u?.skillReady||0)-s.time)),u?.bag?.length,u?.spoils?.length,u?.loot,
  u?.callAt>s.time,u?.dawnUntil>s.time,u?.aegisUntil>s.time,u?.lionUntil>s.time,u?.aegisReady>s.time,u?.lionReady>s.time,p.court.crown,casters.length,ready.length,recharge,canPack(u)&&packLevel(u),fullNav(),u?.attachment,u?.onboard,u?.nettedUntil>s.time,u?.sailsUntil>s.time,Math.max(0,Math.ceil((u?.sailsReady||0)-s.time)),Math.max(0,Math.ceil((u?.convertAt||0)-s.time)),u?.shieldUntil>s.time,u?.skillUntil>s.time,ridePlan?.cost,ridePlan?.count,ridePlan?.reason,mountSource,inReach,candidate?.id,q?.def,u?.era,u?.species==='fish'&&s.w.winter,u?.ward>s.time,u?.valor>s.time,u?.hero&&u.callAt>s.time,!!u?.burn,u?.dousing>s.time,u?.locked,u?.holdOpen,staff.length,staff.some(v=>v.patrol),duty.length,duty.some(v=>v.patrol),u?.phase,info,ui.sel.map(v=>v.id+(v.riding?'R':v.horseHp?'H':'')).join('-'),u?.kind,u?.def,n,u?.task,u?.gear,u?.gem,!!u?.site,!!u?.up,p.era,s.formation,p.tech.length,u?.queue?.length,u?.kills,u?.nickname,mode,(u?.hp<u?.max)].join(':')
 if(selectionPool.length)sig+=':'+selectionPool.filter(own).length
 if(f&&b)sig+=':'+u.wallWork?.def+':'+u.bastion+':'+u.ammo+':'+u.emplacement+':'+u.supplyMaterial
 if(u?.village)sig+=':'+villageState(s,p,s.players[u.team])
 if(s.players[u?.team]?.stronghold)sig+=':'+s.players[u.team].ruined+':'+s.players[u.team].garrison.length
 sig+=':'+!!u?.stoodDown+':'+u?.kills+':'+available.length+':'+inUse+':'+(available.length?0:nextShot)
 sig+=':'+injured+':'+spare+':'+s.w.kind+':'+wallMember?.wallOrder+':'+wallMember?.wallProtection+':'+wallState+':'+advancing
 if(sig!==lastDock){
 // Preserve a scrolled command row when a cooldown ticks during selection.
 const previous=lastDock&&$('.orders')
 const offset=previous&&(previous.scrollLeft||previous.scrollTop)?[previous.scrollLeft,previous.scrollTop]:null
 lastDock=sig
 let actions='',title='',sub='',icon=realmPic(i,u?.era,u)
 if(!u){
 title='Command';icon=pic(main);sub=maps[s.cfg.biome]
 actions=cmd('base','keep','Manor','Train workers and scouts')+cmd('workers','worker','Workers','Select all workers')+cmd('barracks','barracks','Barracks','Train military units')+cmd('army','battle','Army','Select field troops · Ctrl + A includes wall defenders')
 }else if(ui.horse){
 title='Loose horse';icon='<span class="pic" style="position:relative">'+ico('horse')+'</span>'
 sub=inReach?'Rider nearby · Free':'Free within 5 m'
 actions=cmd('takehorse','horse',inReach?'Mount':'Send rider',inReach?'Mount the nearest warrior for free · +10% attack':'Send your closest warrior on foot to this horse, then select Mount')
 actions+=cmd('army','battle','Army','Select field troops · Ctrl + A includes wall defenders')
 }else if(u.kind==='node'){
 title=gameNames[u.species]||resourceNames[u.type];sub=({fish:s.w.winter?'Ice fishing':'River fishing',sheep:'Livestock',deer:'Wild game'})[u.species]||(u.type==='food'?'Wild food':'Shared · 0.5/s max')
 icon=u.species?pic({artKey:u.species}):isMine(u)&&goldArt[u.type+'-mine']?pic({artKey:u.type+'-mine'}):'<span class="pic stockPortrait">'+emblem(R.indexOf(u.type))+'</span>'
 actions=cmd('assign','worker',wildWork[u.species]||'Send worker',u.species==='fish'?'Send a worker to fish from the riverbank':'Assign the nearest available worker')
 if(u.species==='fish'&&!s.w.winter)actions+=cmd('boatfish','river','Send boat','Send your closest fishing boat · 4 food per second')
 if(u.species)actions+=cmd('inspect','guide','Inspect','Study this species in the 3D Gallery')
 if(!u.species){
  actions+=cmd('sitecrew','people','Crew','Select your workers assigned to this site, including carriers')
  actions+=cmd('nextsite','target',u.type==='food'?'Berries':'Next '+u.type,'Find the next available '+u.type+' source on the map')
  if(isMine(u))actions+=cmd('inspect','guide','Inspect','See the mine and watch the cart in the 3D Gallery')
 }
 if(u.type==='food')actions+=cmd('wildlife','target','Next food','Find nearby sheep, deer or fish · Shift + G')
 actions+=cmd('workers','people','Workers','Select workers')
 }else if(isGroundDrop(u)){
 title=u.hoard||'Dropped bag';sub=remains(u)
 icon=ico('bag')
 actions=cmd('recover','bag','Pick up','Send the nearest available carrier · '+remains(u,true))
 }else if(u.dead){
 title=u.kind==='corpse'?'Fallen '+(u.nickname||i.title):'Rubble';sub=u.kind==='corpse'?remains(u):'Destroyed'
 if(u.kind==='ruin'&&u.team===0)title=i.title+' ruins'
 if(u.kind==='corpse'){
  actions=cmd('assign','shovel','Clear body','Send a worker to recover the loot and bury the fallen · '+remains(u,true))
  if(u.loot||u.spoils?.length)actions+=cmd('recover','bag','Loot','Send a soldier to collect '+remains(u,true))
 }
 }else{
 title=n>1?n+' selected':u.royal?titleName(s.players[u.team]):u.nickname||(u.guard?'Household guard':i.title)
 if(u.keep&&n===1)icon=pic(B[47])
 if(u.royal&&n===1)icon=portrait(s.players[u.team].court.face)
 sub=(u.team?s.players[u.team].nation+' · ':'')+(b?'Era '+roman[u.era]+(u.site?' · Building':u.up?' · Modernizing':''):i.civ?i.k:ranks[rank(u)].n+' · '+u.kills+' kills')
 if(u.ward>s.time&&n===1)sub='Bulwark · −35% damage taken'
 if(u.valor>s.time&&n===1)sub='Rally · +18% attack'
 if(u.royal&&n===1){
  const glory=royalGlory(s,s.players[u.team])
  sub=glory?'Glory +'+Math.round(glory*100)+'% · ATK & DEF':'Ruler · +10% attack within 12 m'
 }
 if(info)sub=info
 if(u.village){
  const v=s.players[u.team]
  title=v.name;sub=villageState(s,p,v)
  actions=cmd('strongholds-'+(-v.castleId),'coin',v.capture?'Village':'Village trade',sub)+cmd('base','keep','Home','Return to the manor')
 }else if(s.players[u.team]?.stronghold){
  const castle=s.players[u.team],term=loyalty(s,castle)
  sub=castle.ruined?'Ruins · '+castle.garrison.length+' guards left':term?'Loyal to '+(castle.patron===0?'you':s.players[castle.patron]?.nation):'Independent · 10 m watch'
  actions=cmd('strongholds-'+(-u.team),'keep',castle.name,castle.ruined?'Inspect the remaining guards':'Inspect the garrison and pay for loyalty')+cmd('army','battle','Army','Select your soldiers')
 }else if(clans.includes(s.players[u.team])){
  const clan=s.players[u.team]
  const role=modelKey(u),entry=north[role]
  title=u.nickname||entry?.name||i.title
  const portraitArt=ravenArt[u.clanHome?'fjord-'+u.clanHome:'raven-'+role]
  icon='<span class="pic rFace">'+(portraitArt?'<img alt="" src="'+portraitArt+'"/>':ravenMark)+'</span>'
  sub=u.shieldUntil>s.time?'Shield wall · −30%':u.skillUntil>s.time&&traits[role]?traits[role]+' active':traits[role]||clan.name
  if(u.clanPatrol)sub=clan.banner+' patrol '+u.clanPatrol+' · '+(u.task==='attack'?'Fighting':clan.patrols?.find(g=>g.id===u.clanPatrol)?.mode==='return'?'Returning':'Roaming')
  actions=cmd('ravens','shield',clan.name,clan.name+' · Village, peace and raids')
  if(u.clanHome)actions+=cmd('inspect','guide','Inspect','View this dwelling in the 3D Gallery')
  if(entry&&!u.palisade)actions+=cmd('inspect','guide','Inspect',entry.description)
  if(raiders(s,clan).length)actions+=cmd('rwave','battle','Find raid','Find the newest raiding party')
  actions+=cmd('base','keep','Home','Return to the manor')
 }else if(u.team<0){
  const town=s.players[u.team]
  sub=u.hired?[u.skill,u.superSkill].filter(Boolean).join(' · '):town.name+' · '+status(s,town)
  actions=(town.borough&&!town.dead?cmd('ledger-'+(-u.team),'grain','Economy','Inspect city accounts'):'')+cmd('envoy-'+(-u.team),'coin','Free cities','Trade or hire an allied army')+cmd('tour-'+(-u.team),'keep','Keep','Find the castle')+cmd('army','battle','Army','Select your soldiers')
 }else if(f&&isReady(u)){
 sub=staff.length+'/'+wallCapacity(u)+' posted · '+(isGate(i)?u.locked?'Locked':u.holdOpen?'Open':'Auto gate':hasSpringald(u)?'Springald':'Battlements')
 actions=cmd('fortify','battle','Post troops','Send nearby archers and infantry up the ladder')+cmd('wallcrew','shield','Defenders','Select the defenders of this section')
 if(i===B[44]&&n===1&&!u.wallWork&&!u.up){
  for(const kit of [B[45],B[51]])if(eligible(p,kit)&&p.era>=kit.req){
   const price=fee(p,kit),name=kit===B[45]?'Gate':'Tower'
   actions+=cmd('mason-'+kit.id,kit,name+' · '+price.stone,'Build '+name.toLowerCase()+' on this section · '+costText(price)+'<br>Keep guards and weapons')
  }
 }
 if(isGate(i)){
  actions+=cmd('latch','keep',u.locked?'Unlock':'Lock gate','Toggle friendly passage',!!u.locked)
  if(i===B[45])actions+=cmd('holdGate','gate',u.holdOpen?'Automatic':'Hold open','Keep the passage open for friendly traffic. Enemies stay blocked.',!!u.holdOpen)
 }
 else actions+=cmd('catalog-Defence','hammer','Defences','Build walls, gates and towers')
 actions+=cmd('patrol','target',staff.some(v=>v.patrol)?'Hold':'Patrol','Hold positions or patrol the battlements')+cmd('standdown','back','Stand down','Return the garrison to the field')
 if(u.wallWork){
  sub='Building '+items[u.wallWork.def].title
  actions=cmd('abandon','close','Cancel build','Keep the wall and recover 75% of the upgrade cost')+actions
 }else if(u.hp>=u.max)actions+=u.era<p.era?cmd('modern','advance','Modernize','Modernize to Era '+roman[p.era]+'<br>'+costText(modernCost(p,u))):cmd('place-'+(deckMaterial(i)).id,'plus','Extend','Place an adjacent section at an endpoint')
 }else if(f&&duty.length===n){
 sub=n>1?'Wall defenders':({approach:'To ladder',watch:u.patrol?'On patrol':'Standing guard',mount:'Taking post',down:'Descending',exit:'To ladder',cross:'Crossing',rise:'Climbing'})[u.phase]||'On duty'
 actions=cmd('walls','keep','Wall','Go to your defences')+(n===1?cmd('attack','battle','Attack','Target an enemy in range',mode==='attack'):'')
 actions+=cmd('patrol','target',duty.some(v=>v.patrol)?'Hold patrol':'Patrol','Patrol this section or stand still')+cmd('standdown','back','Stand down','March down the ladder')+cmd('kit','shield','Armoury','View units and gear')
 }else if(f&&b){
 const available=trainingChoices(u)
 if(!u.site&&!u.up){
 if(horseHouse){
  sub=(phone?'':'Horse · ')+HORSE_COST+' food · 8 m'
  actions+=cmd('findrider','horse','Rider','Select the nearest warrior on foot. Use Mount within 8 m to buy a horse for '+HORSE_COST+' food.')
 }
 if(i===main)actions+=cmd('court','keep','Court','Govern your realm · L')
 if(i===B[7]&&n===1){
  const planted=u.crop==='potato'
  actions+=cmd('plantPotato','potato','Potatoes',planted?'This farm grows potatoes':s.w.winter?'Wait for spring to plant':'Plant potatoes here · '+potatoWood+' wood<br>Replaces this crop and supplies the kitchen.',planted)
 }
 if([B[1],B[3],B[7],B[9],B[16],B[18]].includes(i))actions+=cmd('courtpage-settlement','keep','Settlement','Manage food, housing and honor')
 let show=available.length>5?available.slice(0,4):available.slice(0,5)
 if(i===main)show=available.slice(0,3)
 if(u.era<p.era)show=available.slice(0,3)
 if(available.length)for(let a of show)actions+=cmd('make-'+a.id,a,orderKnights.includes(a)?['Temple','Crested','Brother'][orderKnights.indexOf(a)]:elites.includes(a)?['Spartan','Guard','Rider'][elites.indexOf(a)]:a.title.replace(/ skirmisher| guard| archer| rider| \(.*\)/g,''),hint(a,p))
 if(available.length>show.length)actions+=cmd('train','plus','All options','Training and research')
 if(i===armsShop)actions=cmd('shoplist','coin','Shop','Choose a visitor to buy, sell or craft · F7')+actions
 if(i===B[4])actions+=cmd('trade','coin','Trade','Exchange goods at market')
 if([main,B[2],B[4],B[31]].includes(i))actions+=cmd('vault','bag','Vault','Open shared storage to equip, trade or upgrade items')
 if(u.era<p.era)actions+=cmd('modern','advance','Modernize','Modernize to Era '+roman[p.era]+'<br>'+costText(modernCost(p,u)))
 }
 if(i===B[30]&&s.map.lakes?.length)actions+=cmd('lake','river','Lakes','Visit next lake · Shift + L')
 if(u.site)actions+=cmd('abandon','close','Cancel build','Recover 75% of the construction cost')
 }else if(f){
 if(u.royal&&n===1)actions+=cmd('court','keep','Court','Govern your realm · L')
 if(units().some(v=>items[v.def].civ))actions+=cmd('build','hammer','Build','Choose a structure')
 if(n===1)actions+=cmd('move','target','Move','Move to a point',mode==='move')+cmd('attack','battle','Attack','Attack a target or advance to a position',mode==='attack')
 if(!i.civ||n>1)actions=cmd('form','banner',s.formation,'Formations · Preview and arrange your army · Z')+actions
 actions+=cmd('kit','shield','Armoury','Bag, vault, trade, skills and gear · U')
 }else actions=cmd('army','battle','Select army','Select troops')+cmd('base','keep','Home','Return to your manor')
 }
 if(f&&n===1&&u.hero){
  const remaining=Math.ceil((u.callAt||0)-s.time)
  const skill=i.summary+' Range '+i.radiusM+' m · '+i.cooldown+' s cooldown'
  actions=cmd('warcry','banner',remaining>0?remaining+' s':i.ability,skill,u.callAt-s.time>i.cooldown-(i===roster[0]?15:12)&&i!==roster[2])+cmd('displayhero','guide','Inspect','Open the 3D gallery')+actions
  sub=u.dawnUntil>s.time?'Dawn Guard · +30% attack':i===roster[3]?'Banner · −15% damage taken within 8 m':u.valor>s.time?'Rally · +18% attack':u.ward>s.time?'Bulwark · −35% damage taken':i.profession+' · '+u.kills+' kills'
 }
 if(f&&drills.length)actions=drills.map(d=>cmd('drill-'+d.key,d.icon,d.wait?d.name+' '+d.wait:d.name,d.info+' Within '+d.range+' m · '+d.cd+' s cooldown',!d.wait)).join('')+actions
 if(f&&n===1&&(i===rangedBow||orderKnights.includes(i)||elites.includes(i)||i.civic&&!b))actions=cmd('inspect','guide','Inspect','Open the 3D gallery')+actions
 if(f&&i===B[65]&&!u.site)actions=cmd('hero','shield','Heroes','Recruit Dorian or recall fallen heroes · F1')+actions
 if(fullNav()&&(!u||f&&n===1&&i===main))actions+=cmd('road-earth','hammer','Roads','Lay a road · R')
 else if(!u||f&&n===1&&(i===main||u.hero||elites.includes(i)))actions+=cmd('hero','shield','Heroes','Heroes, elite troops and honours · F1')
 if(f&&b&&n===1&&!u.site&&(artFor(i)||i===main||westernPlan(i,p.nation)||ukrainianKey(i,p.nation)||byzantineKey(prefs,p,i,u)))actions+=cmd('inspect','guide','Inspect','View this model in the 3D Gallery')
 if(!u||f&&n===1&&(i===main||i===B[16]||i===B[17]||i===B[18]||i===B[30]||i?.civ&&!i.ship||i?.role==='fishing'))actions+=cmd('wildlife',{artKey:i?.role==='fishing'?'fish':'deer'},'Wildlife','Find sheep, deer and fishing spots · Shift + G')
 if(f&&u.kind==='u'&&duty.length<n){
  const ready=units().filter(v=>!v.post&&canRide(items[v.def]))
  const walkers=ready.filter(v=>!v.riding)
  let rides=''
  const price=ridePlan?.count?(ridePlan.cost?ridePlan.cost+' food':'Free'):mountSource==='Stable'?HORSE_COST+' food':mountSource?'Free':null
  if(ridePlan?.count&&!ridePlan.reason)sub=ridePlan.count+' can mount · '+price
  if(walkers.length)rides+=cmd('mount','horse','Mount',(price?price+' · ':'')+'+10% attack · Shift + M<br>Loose horse within 5 m · Free<br>Stable within 8 m · '+HORSE_COST+' food per horse')
  if(walkers.length<ready.length)rides+=cmd('dismount','boot','Dismount','Leave the horse here for any warrior to ride · Shift + M')
  actions=rides+actions
 }
 if(n===1&&u?.hp>0&&u.kind==='u'){
  if(u.riding)sub='Mounted · +10% attack'
  else if(mountSource)sub=mountSource==='Stable'?'Stable · '+HORSE_COST+' food':mountSource==='Loose horse'?'Loose horse · Free':'Horse ready · Free'
  else if(u.unhorsedAt!=null&&!u.post)sub='On foot · Horse lost'
 }
 if(f&&n===1&&nordic()&&b&&!u.site){
  let head=cmd('norse','shield','Norse','Muster troops, manage halls and study the sagas · Shift + K')
  if(i===B[52])head+=cmd('nhouse','hammer','Halls','Select a Longhouse attachment')
  if([B[26],B[27],B[28],B[29],B[30],B[35],B[52],main,B[4]].includes(i)||u.norse){
   const list=musterOptions(s,p,u).filter(a=>a.key!=='villager')
   if(list.length)head+=cmd('nlocal','battle','Muster','Train Viking units at this building')
  }
  actions=head+actions
 }
 if(n===1&&u?.hp>0&&u.team>-3&&north[modelKey(u)]){
  const key=modelKey(u)
  title=u.nickname||north[key].name
  icon='<span class="pic rFace"><img alt="" src="'+(ravenArt['raven-'+key]||'')+'"/></span>'
  if(!u.site&&!u.post)sub=u.shieldUntil>s.time?'Shield wall · −30%':u.skillUntil>s.time?traits[key]+' active':u.nettedUntil>s.time?'Caught in a net':u.sailsUntil>s.time?'Sails · +40% speed':u.attachment?'Hall · '+u.attachment:traits[key]
  if(!u.site)actions+=cmd('inspect','guide','Inspect',north[key].description)
 }
 if(f&&n===1&&u.kind==='u'){
  if(isVessel(u)){
   const cooldown=Math.max(0,Math.ceil((u.sailsReady||0)-s.time))
   let navy=cmd('nsail','river',cooldown?cooldown+' s':'Sails','Sail 40% faster for 10 seconds or until hit')
   if(isLongship(u)){
    const count=(u.onboard||0)+'/'+capacity(s,u)
    sub=count+' aboard'+(u.gunners?' · +'+u.gunners+' arrows':'')
    navy+=cmd('nboard','people','Board','Load nearby infantry within 6 m · '+count+' aboard')+cmd('nland','boot','Unload','Land your passengers on a clear bank')
   }else if(u.viking==='demo')navy+=cmd('nboom','battle','Detonate','Destroy this ship and hit enemies within 7 m')
   actions=navy+actions
  }
  if(nordic()&&u.viking==='volur')actions=cmd('nhouse','monument','Grove','Establish a Sacred Grove')+actions
  if(nordic()&&!u.viking&&i.role==='religious')actions=cmd('nconvert','banner',u.convertAt>s.time?Math.ceil(u.convertAt-s.time)+' s':'Convert','Convert hostile troops within 9 m')+actions
 }
 if(!u||f&&b&&i===main)actions+=cmd('form','banner',s.formation,'Formations · Preview and arrange your army · Z')
 if(f&&b&&n===1){
  if(i===main||[B[2],B[3],B[4],B[5]].includes(i))actions+=cmd('supply','wagon','Supplies','Inventory and production · Shift + P')
  actions+=cmd('bookitem-'+i.id,'guide','Guide','Requirements and production · Shift + B')
  if(u.site&&u.supplyMaterial)sub=u.supplyMaterial+' · +20% build speed'
 }
 if(f&&n===1&&u.supplyKit?.length)sub=u.supplyKit.join(' · ')
 if(carriers.length){
  if(n===1&&!u.royal)sub='Lv '+packLevel(u)+' · '+sub
  const hint=n===1?'Bag · '+(u.bag?.length||0)+' / '+bagSize(u)+' items · '+pointsLeft(u)+(pointsLeft(u)===1?' skill point':' skill points'):'Open the selected units’ bags'
  const visiting=n===1&&(u.task==='visit'||u.post&&u.after?.shopVisit)
  if(n===1&&u.dawnUntil>s.time)sub='Dawn Guard · +30% attack'
  if(visiting)sub=u.tradeOrder?'Trading on arrival · X to cancel':'Going to the Arms Exchange'
  actions=cmd('pack','bag','Bag',hint+' · U')+cmd('shopvisit','coin',visiting?'En route':'Shop','Visit the Arms Exchange to buy, sell or craft · F7',visiting)+actions
  if(casters.length){
   const key=equippedSkill(casters[0]),skill=skills[key],many=casters.length>1
   const label=many?'Skills':skill.name
   const desc=many?ready.length+' of '+casters.length+' assigned skills ready':skill.name+' · '+skill.description+' for '+skill.duration+' s'
   const icon=many?'banner':({fury:'sword',bastion:'shield',wind:'wind'})[key]
   actions=cmd('focusSkill',icon,recharge?recharge+' s':label,desc+(recharge?' · Ready in '+recharge+' s':'')+' · F6',!!ready.length)+actions
  }
 }
 const group=units()
 if(group.length||!u||f&&b&&i===main){
  const peopleButton=cmd('people','people','People','Meet the people of your village · Shift + T')
  actions=group.length===1&&canPack(u)&&i?.civ?peopleButton+actions:actions+peopleButton
 }
 if(group.length){
  const showLoot=carriers.length&&group.some(v=>!v.post)
  const open=cmd('orders','banner','Orders','Issue group orders · Shift + X',drawerMode==='orders')
  if(group.length>1){
   const attack=readyFor(s,group,'attack').length?cmd('attack','battle','Attack','Target a foe or advance to a position · T',mode==='attack'):''
   const loot=showLoot?cmd('loot','bag','Loot','Search a 16 m area for loot',mode==='loot'):''
   const move=cmd('move','target','Move','Move to a point · Y',mode==='move')
   const stop=cmd('stop','stop','Stop','Cancel orders and clear selection · X')
   actions=open+attack+loot+move+stop+actions
   sub=injured+' wounded · '+spare+' slots free'
  }else{
   actions=open+cmd('stop','stop','Stop','Cancel orders and clear selection · X or triple-tap a unit')+actions
   if(['hold','treat','sweep'].includes(u.task))sub=labels[u.task]
  }
 }
 if(f&&u?.royal&&n===1&&u.hp>0){
  let royalOrders=''
  if(p.court.crown)for(const [key,power] of Object.entries(powers)){
   const active=u[key+'Until']>s.time,wait=powerWait(s,u,key)
   royalOrders+=cmd('royal-'+key,power.icon,wait?wait+' s':power.name,power.name+' · '+power.info+' '+power.cd+' s cooldown',active)
  }
  actions=royalOrders+cmd('inspect','guide','Inspect','View your ruler in the 3D Gallery')+actions
 }
 if(stonesHere.length){
  actions=stonesHere.map(t=>{
   const style=stones[t.key],wait=stoneWait(s,u,t)
   return button('awaken-'+t.id,equipmentArt(t.key)+'<span>'+(wait?wait+' s':style.name)+'</span>',
    'cmd stoneCmd'+(activeStone(u,s.time)===t.key?' on':''),style.name+' · '+style.effect+' All stones share a 60 s cooldown.')
  }).join('')+actions
 }
 const rangeSchool=f&&b&&!u.site&&(i===main||i.s==='castles'||['Barracks','Military academy','Archery range'].includes(i.title))
 if(shooters.length||rangeSchool||!u){
  const first=shooters[0],skill=first&&rangedSkill(items[first.def],first)
  const mixed=shooters.some(v=>v.era!==first.era)
  const guide=cmd('rangeGuide','bow','Archery','Skills, costs and training by epoch · Shift + Y',drawerMode==='ranged')
  if(skill){
   const label=!available.length&&nextShot>0?nextShot+' s':mixed?'Use skills':phone?['','Aim','Fire','Bodkin','Pin','Powder','Volley','Rifled','Deadeye'][skill.era]:skill.name
   const detail=mixed?'Activate each ready shooter’s epoch skill':skill.name+' · '+skill.info+' '+skill.time+' s active · '+skill.cd+' s cooldown'
   actions=guide+cmd('rangeCast-0',mixed?'target':skill.icon,label,detail+' · '+available.length+' ready',!!inUse)+actions
  }else actions+=guide
 }
 if(walls.length){
  const state={march:'Advancing · 80% pace',contact:'Front engaged',forming:'Closing ranks',blocked:'Path blocked',hold:'Holding'}
  const status=state[wallState]||wallNames[wallMember.wallTier]||'Forming Shield Wall'
  sub=status+(wallMember.wallTier?' · +'+wallMember.wallProtection+'% guard · +'+wallMember.wallDamage+'% damage':'')
  const command=advancing?cmd('haltWall','shieldWall','Halt','Hold this position without breaking the ranks · Shift + Enter',true):
   cmd('marchWall','boot','Advance','March the entire wall forward at 80% of its slowest member’s speed · Shift + Enter')
  actions=command+actions
 }
 if(f&&b&&(i===B[29]||isBatterySite(u))){
  if(u.bastion)title='Round bastion'
  if(u.emplacement&&!u.wallWork)sub=(isReady(u)?staff.length+'/'+wallCapacity(u)+' posted · ':'')+emplacementLabel(u)
  actions=cmd('ramparts','wall','Ramparts','Mount weapons, change ammunition or upgrade a tower · Shift + C')+actions
 }
 if(!actions)actions='<div class="explain">'+esc(i?describe(i):'Select a structure or soldier.')+'</div>'
 if(b&&u.burn>0){
 sub=u.dousing>s.time?'Fighting fire':phone?'On fire':'On fire · Shift + F'
 if(f)actions=cmd('douse','river','Douse fire','Dispatch two workers to extinguish and repair · Shift + F')+(i===B[29]||isBatterySite(u)?cmd('ramparts','wall','Ramparts','Manage batteries · Shift + C'):'')
 }
 if(n===1&&u?.team===0&&(b||u.kind==='ruin')){
  const plan=repairPlan(s,u)
  if(plan.kind){
   const label=plan.kind==='rebuild'?'Rebuild':['finish','upgrade'].includes(plan.kind)?'Builders':'Repair'
   actions=cmd('chooseCrew','hammer',label,'Choose villagers · '+plan.label)+(actions.startsWith('<div class="explain">')?'':actions)
  }
 }
 if(f&&n===1&&isRefuge(u)&&!u.site){
  const king=alive(s,p),inside=shelterOf(s,p),coming=king?.task==='refuge'&&king.target===u.id
  sub=inside===u?'Ruler sheltered':inside?'Sheltered elsewhere':coming?'Ruler approaching':king?'Shelter available':'Awaiting succession'
  const action=inside===u?cmd('leaveRefuge','boot','Leave','Return your ruler to the field'):
    !king?cmd('court','keep','Court','Appoint a successor'):
    inside||coming?cmd('king','target','Find ruler','Locate your ruler'):
    cmd('takeRefuge','shield','Shelter','Send your ruler here for protection')
  actions=action+actions
 }
 if(f&&n===1&&u.royal){
  if(u.task==='refuge')sub='Heading to the Royal refuge'
  if(p.era>=royalRefuge.req)actions=cmd('takeRefuge','keep','Refuge','Seek shelter in a completed Royal refuge, or plan one')+actions
 }
 if(n===1&&u?.stoodDown)sub='Stopped · Awaiting orders'
 let stats=''
 if(u?.kind==='node'&&!u.species&&u.type!=='food'){
  stats='<div class="combatStats siteRate" data-tip="Extraction across all workers · Shared limit 0.50 per second"></div>'
 }else if(f&&b&&n===1&&wallProgress(u)){
  stats='<div class="combatStats" id="build-progress"></div>'
 }else if(!ui.horse&&u?.hp>0&&s.players[u.team]){
  let power=0,melee=0,ranged=0
  for(const v of members?team:[u]){
   const info=describeFighter(s,v),[m,r]=info.armour.split(' / ').map(Number)
   if(v.atk>0)power+=v.def===B[51].id&&v.emplacement?batterySpecs[v.emplacement]?.damage||0:info.power
   melee+=m;ranged+=r
  }
  const count=members?team.length:1
  const caption=(members?'Total attack · Average armour':'Attack · Armour')+' (melee / ranged)'
  stats='<div class="combatStats" data-tip="'+caption+'">'+(power?ico('sword')+Math.round(power):'')+ico('shield')+Math.round(melee/count)+' / '+Math.round(ranged/count)+'</div>'
 }
 const cohort=fullNav()&&selectionPool.length&&units().length?selectionPool.filter(v=>own(v)&&v.kind==='u'&&!v.embarked&&!v.hidden):units()
 const types=[...new Set(cohort.map(v=>v.def))]
 const allButton=fullNav()?button('restoreGroup','All ('+cohort.length+')','groupAll'+(n===cohort.length?' showing':''),'Restore this selection'):''
 const selection=types.length>1?'<div class="unitTypes">'+allButton+types.map(id=>button('subset-'+id,pic(items[id])+'<b>'+cohort.filter(v=>v.def===id).length+'</b>',n<cohort.length&&id===u?.def?'showing':'',items[id].title+' · Select this type')).join('')+'</div>':''
 if(n===1&&u?.kind==='u'&&!u.team&&u.appearance?.name)title=u.appearance.name+' · '+title
 if(n===1&&rankHint(u))icon='<span class="rankPortrait">'+icon+rankBadge(u)+'</span>'
 if(b&&f&&n===1&&u.hp>0)icon=centerIcon(u,icon,p.era)
 $('.dock').dataset.resource=u?.kind==='node'&&!u.species?u.type:''
 $('.dock').innerHTML='<div class="info" '+(i?'data-tip="'+esc(u.kind==='corpse'?remains(u,true):north[modelKey(u)]?.description||describe(i))+'"':'')+'><div class="infohead">'+(u?button('center',icon,'centerPortrait',b?'Fit building to screen':rankHint(u)||'Center camera on selection'):icon)+'<div><h3 class="'+(title.length>14?'long':'')+'">'+esc(title)+'</h3><small>'+esc(sub)+'</small></div></div><div class="health"><div id="hp"></div></div><p id="stat"></p>'+stats+'</div><div class="orders">'+actions+'</div>'+selection
 if(offset)$('.orders').scrollTo(...offset)
 }
 if(b&&f&&n===1&&u.hp>0){
  const research=q&&isTech(items[q.def]),meter=wallProgress(u)||u.up||research
  const badge=meter&&$('.centerPortrait .stamp')
  if(badge){
   const progress=wallProgress(u)||(u.up?1-u.up/6:1-q.t/q.duration)
   badge.style.setProperty('--done',Math.round(100*clamp(progress,0,1))+'%')
   badge.classList.add('inProgress')
  }
 }
 // Keep the command buttons mounted during the recharge, even on slow touchscreens.
 for(const t of stonesHere){
  const wait=stoneWait(s,u,t)
  if(wait)setText('.orders [data-act="awaken-'+t.id+'"] span',wait+' s')
 }
 if(u?.royal&&n===1&&f&&p.court.crown)for(const [key,power] of Object.entries(powers)){
  const wait=powerWait(s,u,key),left=Math.ceil(u[key+'Until']-s.time)
  if(wait)setText('.orders [data-act="royal-'+key+'"] span',(left>0?'Active '+left:wait)+' s')
 }
 if(u?.hero&&n===1&&u.callAt>s.time)setText('.orders [data-act="warcry"] span',Math.ceil(u.callAt-s.time)+' s')
 let hp=u?.kind==='node'?u.amount:u?.hp
 $('#hp').style.width=(u&&u.max?Math.max(0,100*hp/u.max):100)+'%'
 let text=!u?(phone?'Tap to select':'Select or drag to command'):isGroundDrop(u)?u.spoils.map(t=>wares[t.key]?.name).join(', '):u.kind==='node'?Math.ceil(u.amount)+' '+u.type+(phone?'':' remaining'):u.dead?'Lost in battle':wallProgress(u)?Math.floor(wallProgress(u)*100)+'% complete':u.up?'Modernizing · '+Math.ceil(u.up)+' s':n>1?units().filter(a=>!items[a.def].civ).length+' troops · '+units().filter(a=>items[a.def].civ).length+' civilians':Math.ceil(u.hp)+' / '+Math.round(u.max)+' HP'+(b?'':u.sick>s.time?' · Sick':weatherIll(u)?' · '+(shelter(s,u)?'Sheltered':u.exposure.kind+' illness '+u.exposure.remaining+'s'):u.enemy?' · Fighting':u.task==='gather'||u.task==='drop'?' · '+cap(u.job):' · '+(labels[u.task]||'Ready'))
 if(ui.horse)text=Math.ceil(u.hp)+(phone?' HP · +10% ATK':' / '+u.max+' HP · +10% attack')
 if(n===1&&u?.kind==='u'&&u.hp>0&&u.horseHp>0)text=Math.ceil(u.hp)+' HP · Horse '+Math.ceil(u.horseHp)
 if(b&&u.burn>0)text+=' · '+Math.ceil(u.burn*100)+'% fire'
 if(members&&fullNav()){
  const total=team.reduce((n,v)=>n+v.max,0),current=team.reduce((n,v)=>n+v.hp,0)
  $('#hp').style.width=(current/total*100)+'%'
  text=Math.ceil(current)+' / '+Math.round(total)+' HP'
  if(!phone&&team.every(v=>v.task===u.task)&&labels[u.task])text+=' · '+labels[u.task]
 }
 if(s.w.winter&&u?.kind==='u'&&u.hp>0){
  const risk=members?team.filter(v=>onIce(s,v)).length:Number(onIce(s,u))
  if(risk)text=(members?risk+' on ice':'On ice')+' · '+text
  else if(members?team.every(v=>items[v.def].ship):i.ship)text='Icebound · '+text
 }
 if(u?.kind==='node'&&!u.species){
  const count=people().filter(v=>atSite(v,u)).length
  const rate=siteRate(u,s.time)
  const crew=count+(count===1?' worker':' workers')
  const speed=rate.toFixed(2)+'/s'
  setText('.dock .infohead small',phone&&u.type!=='food'?count+' · '+speed:crew)
  text=phone?Math.ceil(u.amount)+' / '+u.max:Math.ceil(u.amount)+' of '+u.max+' left'
  const detail=crew+' assigned here · '+Math.ceil(oreShare(u)*100)+'% left'+(u.type==='food'?'':' · '+speed+' shared · 0.50/s limit')
  $('.dock .info').dataset.tip=detail
  $('.dock .info').setAttribute('aria-label',resourceNames[u.type]+' · '+detail)
  if(u.type!=='food')setText('.siteRate',phone?crew+' · '+speed:speed+' · 0.50/s max')
 }
 const labour=f&&b&&n===1&&wallProgress(u)&&constructionRate(s,u)
 if(labour){
  const {builders,assigned,seconds}=labour,stat=$('#stat')
  const eta=seconds==null?(assigned?'En route':'Waiting'):Math.max(1,Math.ceil(seconds-1e-8))+'s'
  const label=builders+(builders===1?' builder':' builders')+' · '+eta
  const description=text+' · '+label+' · '+assigned+' assigned. Each helper adds one third of their work speed.'
  setText('#build-progress',text)
  if(stat.dataset.tip!==description){
   stat.dataset.tip=description
   stat.setAttribute('aria-label',description)
   if(phone)stat.innerHTML=ico('hammer')+' '+builders+' · '+eta
   else stat.textContent=label
  }
 }else setText('#stat',text)
 }
 let city=null,petition=null
 function audience(town,warning=false,keep=false){
  if(!town)return
  const y=keep?drawer.querySelector('.eScroll')?.scrollTop||0:0
  cancel();drawerMode='envoy';city=town
  if(!warning)petition=null
  drawer.className='court foreign';drawer.hidden=false
  drawer.innerHTML=freeCities(s,p,town,warning)
  drawer.querySelector('.eScroll').scrollTop=y
 }
 function titleName(player){return title(player.court)+' '+player.court.name}
 function showCourt(tab){
 cancel();drawerMode='court';courtTab=tab;drawer.className='court';drawer.hidden=false
 drawer.innerHTML=courtPage(s,p,tab);drawer.scrollTop=0
 }
 function closeDrawer(){if(cleanupKit){cleanupKit();cleanupKit=null;dirty=true}drawerMode='';drawer.hidden=true;drawer.innerHTML=''}
 function menu(kind,tab='bag'){
 buildEpoch=0
 cancel();drawerMode=kind;drawer.hidden=false
 if(kind==='kit'){
 if(!units().length){closeDrawer();return notify('Select a unit to open the armoury')}
 drawer.className='armory';drawer.scrollTop=0
 cleanupKit=mountArmory(drawer,s,p,units(),pic,prefs,tab,(visitor,shop,label)=>{
  if(!shop)return shopOrder(visitor.id)
  sel([visitor])
  ui.marker={x:shop.x,z:shop.z,t:s.time,red:false}
  sound('order');notify(label+(paused?' · Resume to visit the shop':' · Trading on arrival'))
 })
 return
 }
 const u=ui.sel[0],lib=kind==='build',title={council:'Settlement council',build:'Construct',age:'Advance the era',train:u?items[u.def]?.title:'Training',kit:'Manage troops',trade:'Market exchange'}[kind]
 drawer.className=['age','kit','trade'].includes(kind)?'widecards':''
 drawer.innerHTML='<nav class="tabsRail">'+[['council','people','Council'],['build','hammer','Build'],['age','monument','Advance'],['court','keep','Court']].map(([key,icon,label])=>button(key,ico(icon)+label,kind===key?'current':'')).join('')+'</nav><div class="dhead">'+button('cancel',ico('close'),'close','Close')+'<h2>'+esc(title)+'</h2>'+(lib||kind==='train'?'<input id="find" placeholder="Search '+(lib?'all buildings':'units and research')+'" autocomplete="off" aria-label="Search">'+(lib?'<div class="bar" id="tabs"></div>':''):'<p>'+(kind==='council'?'Time paused · Assign idle workers or select a building.':kind==='age'?'Choose one monument for Era '+roman[p.era]+'. Your buildings and troops keep their current era until modernized.':kind==='kit'?'Applies to selected troops. Gear and stones cost resources for each unit.':'Exchange gold for supplies or sell surplus goods.')+'</p>')+'</div><div class="dlist"></div>'
 if(lib&&fullNav())$('#tabs').insertAdjacentHTML('beforebegin',buildTabs(p,buildEpoch))
 if($('#find'))$('#find').oninput=renderDrawer
 renderDrawer()
 }
 function renderDrawer(){
 let t=drawerMode,u=ui.sel[0],v=$('#find')?.value.trim().toLowerCase(),html='',list=[]
 if(!t)return
 if(t==='council'){$('.dlist').innerHTML=council(s,p,people(),pic,weatherKey).replace('<article class="council">','<article class="council"><div class="stockJump">'+button('supply',ico('wagon')+' Supplies')+button('book',ico('guide')+' Building guide')+'</div>');return}
 const tile=(a,k,title,desc,cost='',hint='',locked=false)=>{
  const tech=typeof k!=='string'&&isTech(k)
  const symbol=typeof k==='string'?'<span class="pic">'+ico(k)+'</span>':byzantineKey(prefs,p,k)?realmPic(k,p.era):galleryIcon(k,realmPic(k,p.era),p.era)
  const queued=tech&&u?.queue?.some(q=>q.def===k.id)
  const body='<div><b>'+esc(title)+'</b><small>'+esc(desc)+'</small>'+(queued?'<em class="study">'+ico('clock')+' Research queued</em>':cost?'<em class="materials">'+bill(cost)+'</em>':'')+'</div>'
  return button(a,symbol+body,'tile'+(tech?' science':'')+(locked&&!queued?' locked':''),hint)
 }
 if(t==='kit'){menu('kit','gear');return}
 if(t==='trade'){
 for(let k of R.slice(0,4))html+=tile('buy-'+k,all('resources')[R.indexOf(k)],'Buy '+k,'Receive 100 '+k,(s.towns.length?240:65)+' gold')+tile('sell-'+k,all('resources')[R.indexOf(k)],'Sell '+k,'Receive 45 gold','100 '+k)
 }else{
 if(t==='build'){
 if(!buildEpoch&&!v&&filter==='Common')html+=tile('book','book','Building guide','Requirements and unlocks')+tile('supply','wagon','Supplies','Stores and production')
 if(p.nation==='Ukraine'&&!buildEpoch&&!v&&filter==='Common')html+=tile('tab-Castles','banner','Ukraine','Sich fortress, Rada Hall, foundry and cathedral')
 if(nordic()&&!buildEpoch&&!v&&filter==='Common')html+=tile('ntobuild','shield','Norse buildings','Longhouse and Viking landmarks')
 if(!buildEpoch)html+=roadCatalog(v,phone)
 $('#tabs').innerHTML=Object.keys(categories).map(k=>button('tab-'+k,categoryIcon(k)+k,'tab'+(filter===k&&!v&&!buildEpoch?' active':'') )).join('')
 list=v?[...B,...all('castles'),...all('ubuild')]:filter==='Castles'?[royalRefuge,...all('ubuild'),...all('castles')]:categories[filter].map(k=>B[k])
 list=list.filter(i=>eligible(p,i))
 if(buildEpoch){
  const entries=buildingIndex(s,p).catalog.filter(a=>a.era===buildEpoch&&(!v||(a.name+' '+a.group[1]).toLowerCase().includes(v)))
  for(const entry of entries){
   const {i,name,price,lock,count,building,group}=entry
   const detail=lock||group[1]+(count?' · '+count+' built':'')+(building?' · '+building+' under construction':'')
   html+=tile(lock?'bookitem-'+i.id:'place-'+i.id,i,name,detail,costMini(price),hint(i,p)+(lock?'<br>'+esc(lock)+' · View requirements':''),!!lock)
  }
  list=[]
 }
 }else if(t==='age'){
  list=all('monuments').filter(i=>i.req===p.era)
  if(p.era<eras.length){
   const count=due(s,p)
   html+='<div class="ageRisk'+(count?' risk':'')+'">'+ico('shield')+'<div><b>'+(count?count+(count===1?' soldier will die':' soldiers will die')+' entering Era '+roman[p.era+1]:'Soldiers serve two eras')+'</b><p>Keep an Immortal Stone in each veteran’s bag. Find one at a hidden site or order from Trade → Supplies for 1,000 gold and 1,000 food.</p></div></div>'
  }
 }
 else if(u&&own(u))list=trainingChoices(u)
 if(v)list=list.filter(i=>(i.n+' '+(native(p,i)?.name||i.title)+' '+i.k+' '+(westernPlan(i,p.nation)?.title||'')).toLowerCase().includes(v))
 if(t==='age'&&p.era===eras.length&&p.landmarks.some(k=>items[k].req===eras.length))return $('.dlist').innerHTML='<p>Your final monument has been completed.</p>'
 if(t==='build')list.sort((a,b)=>(a.req>p.era)-(b.req>p.era))
 for(let i of list){
  const site=native(p,i),block=isBuild(i)?rule(s,p,i):''
  if(site){
   const locked=site.req>p.era||!!block,key=site.key==='hall'?'longhouse':site.key
   const img='<span class="pic rFace"><img src="'+(ravenArt['raven-'+key]||'')+'" alt=""/></span>'
   html+=button('place-'+i.id,img+'<div><b>'+esc(site.name)+'</b><small>'+esc(block||(locked?'Requires Era '+roman[site.req]:site.description))+'</small><em class="materials">'+bill(costMini(fee(p,i)))+'</em></div>','tile'+(locked?' locked':''),hint(i,p));continue
  }
  const local=westernPlan(i,p.nation)
  const name=local?i.title+' · '+local.title:i.title
  html+=tile((isBuild(i)?'place-':'make-')+i.id,i,name,block?block:i.req>p.era?'Requires Era '+roman[i.req]:i.s==='monuments'&&p.era===eras.length&&s.cfg.mode==='wonder'?'Complete to win':orderKnights.includes(i)?i.pop+' pop · '+i.seconds+' s · '+i.t:i.civic||i.ukraineKey||isTech(i)||i.s==='monuments'?describe(i):B.indexOf(i)>=58&&B.indexOf(i)<=63?['Iron +25%','Steam · Training −15%','Freight · +5 housing','Electricity','Influence','Heals within 14 m'][B.indexOf(i)-58]:i.seconds+' s · '+(isUnit(i)?i.pop+' pop':i.s==='ubuild'?p.nation:i.k),costMini(fee(p,i)),hint(i,p)+(block?'<br>'+esc(block):''),!!block||i.req>p.era||!!missing(p,fee(p,i)))
 }
 }
 $('.dlist').innerHTML=html||'<p>No matching entries.</p>';$('.dlist').scrollTop=0;hideTip()
 }
 const buyerName=u=>u.royal?titleName(p):u.nickname||(u.guard?'Household guard':items[u.def].title)
 const nearestShop=u=>u.tradeOrder?s.index.get(u.tradeOrder.shop):tradeShop(s,p,u)
 function needShop(){
  const site=owned(s,p,b=>b.kind==='b'&&b.def===armsShop.id)[0]
  if(site){sel([site]);jump(site);notify('Finish the Arms Exchange before visiting');return}
  menu('build');$('#find').value=armsShop.title;renderDrawer()
  notify('Build an Arms Exchange to trade and craft')
 }
 function chooseBuyer(shop,group=s.things){
  if(!openShop(s,p,shop))return needShop()
  const visitors=group.filter(v=>shopper(s,p,v)).sort((a,b)=>dist(a,shop)-dist(b,shop))
  sel([shop]);drawerMode='kit';drawer.className='buyers';drawer.hidden=false
  drawer.innerHTML='<div class="dhead">'+button('cancel',ico('close'),'close','Close')+
   '<h2>Arms Exchange</h2><p>Choose who will visit. Trading and crafting begin on arrival.</p></div><div class="dlist">'+
   (visitors.map(v=>{
    const unit=items[v.def],name=buyerName(v),role=v.hero?'Hero':unit.civ?'Worker':v.royal?'Ruler':'Soldier'
    const label=name===unit.title?role:unit.title
    const here=exchangeReach(s,p,v,shop),rate=discount(v)
    return button('shopvisit-'+v.id+'-'+shop.id,realmPic(unit,v.era,v)+
     '<div><b>'+esc(name)+'</b><small>'+esc(label)+' · Lv '+packLevel(v)+'</small><em>'+
     (here?'Trade now':'Send · '+Math.ceil(dist(v,shop))+' m')+(rate?' · −'+rate+'%':'')+'</em></div>','tile')
   }).join('')||'<p>Train a unit or bring a crew ashore to visit the exchange.</p>')+'</div>'
  drawer.scrollTop=0
 }
 function enterShop(unit,shop){
  if(!exchangeReach(s,p,unit,shop))return false
  sel([unit]);jump(shop);drawerMode='kit';drawer.className='exchange';drawer.hidden=false;drawer.scrollTop=0
  cleanupKit=mountExchange(drawer,s,p,unit,shop,prefs)
  return true
 }
 function sendBuyer(unit,shop){
  if(!shopper(s,p,unit))return notify('Select an available soldier, hero or worker')
  if(!openShop(s,p,shop))return needShop()
  const trip=visitShop(s,p,unit,shop)
  if(trip.error)return notify(trip.error)
  if(trip.here)return enterShop(unit,shop)
  sel([unit])
  ui.marker={x:shop.x,z:shop.z,t:s.time,red:false}
  sound('order');notify(buyerName(unit)+(paused?' · Resume to visit the Arms Exchange':' · Going to the Arms Exchange'))
 }
 function shopOrder(id,building){
  if(id){
   const buyer=s.index.get(+id)
   if(!shopper(s,p,buyer))return notify('That visitor is unavailable')
   return sendBuyer(buyer,building?s.index.get(+building):nearestShop(buyer))
  }
  const group=units().filter(v=>shopper(s,p,v))
  const shop=openShop(s,p,ui.sel[0])?ui.sel[0]:nearestShop(group[0]||focus)
  if(group.length===1)return sendBuyer(group[0],shop)
  chooseBuyer(shop,group.length?group:s.things)
 }
 function showOrders(){
  if(!units().length)return notify('Select a group first')
  cancel()
  drawerMode='orders';drawer.className='court squadSheet';drawer.hidden=false
  drawer.innerHTML=squadPanel(s,units(),pic)
  drawer.querySelector('main').scrollTop=0
  refresh()
 }
 function command(kind,target,group=units()){
  if(target&&(target.x<0||target.z<0||target.x>size||target.z>size))return notify('Outside the realm')
  const result=squadOrder(s,group,kind,target)
  if(!result.count)return notify(result.note)
  cancel()
  if(target)ui.marker={x:target.x,z:target.z,t:s.time,red:kind==='attack',
   slots:group.length>1&&!target.id&&['move','attack'].includes(kind)?group.filter(v=>kind==='move'||v.atk>0).map(v=>v.goal).filter(Boolean):null}
  sound('order');notify(result.note);refresh()
 }
 function rally(target,attack=false,source=units()){
 const castle=s.players[target?.team]
 if(target?.village)return attack?notify(castle.capture?villageState(s,p,castle):'Village markets are neutral · Select to trade'):act('strongholds-'+(-castle.castleId))
 if(castle?.stronghold&&castle.patron===p.id&&loyalty(s,castle))return notify(castle.name+' is loyal to you · '+timeStr(Math.ceil(loyalty(s,castle))))
 if(clans.includes(castle)&&protectedRealm(s,castle,0))return notify('Seasonal peace · Open Vikings to check the remaining time')
 if(mode==='attack'&&(target?.team==null||target.team>=0||hostile(s,0,target.team)))return command('attack',target,source)
 if(!mode&&isGroundDrop(target)){
  const group=source.filter(u=>activeCarrier(s,p,u))
  if(!group.length)return notify('Select an active soldier or worker')
  if(group.every(bagFull))return notify('Bags full · Store or transfer an item first')
  if(group.length>1)return command('loot',target,group)
  source=group
 }
 if(!mode&&source.length>1&&target?.kind==='corpse'&&(target.loot||target.reagents||target.spoils?.length))return command('loot',target,source)
 if(!mode&&source.length>1&&target?.kind==='node'&&source.some(hand)&&!source.some(v=>items[v.def].ship))return command('gather',target,source)
 if(!mode&&source.length>1&&target?.kind==='b'&&own(target)&&(target.site||target.burn>0||target.up||target.hp<target.max)&&source.some(hand))return command('assist',target,source)
 if(!mode&&source.length>1&&target?.hp>0&&hostile(s,0,target.team))return command('attack',target,source)
 if(!source.length)return notify('Select troops or workers first')
 if(own(target)&&isReady(target)&&!source.some(v=>items[v.def].civ)){
 let n=manWall(s,source,target)
 mode='';refresh()
 if(n)sound('order')
 notify(n?n+' assigned to ramparts':source.some(foot)?'No reachable free positions':'Only foot soldiers can climb')
 return
 }
 if(s.players[target.team]?.town&&target.hp>0&&!hostile(s,0,target.team)){
  petition={target,source}
  audience(s.players[target.team],true)
  return
 }
 order(s,source,target,attack)
 ui.preview=null
 ui.marker={x:target.x,z:target.z,t:s.time,red:attack||target.team>0||target.team<0&&!!target.viking,
 slots:source.length>1&&!target.id?source.map(v=>v.goal).filter(Boolean):null};mode='';sound('order');refresh()
 }
 function posted(b){return garrison(s,b).filter(own)}
 function plotPrompt(){
  const i=ui.plan,lot=lotSize(i)
  const name=esc(native(p,i)?.name||i.title)
  if(i===B[44])return 'Stone wall · '+(ui.start?'Choose end':'Choose start')+' · R flip ladder · Shift continue'
  if(stoneKit(i))return name+' · Choose a stone wall or an open end'
  if(!lot)return 'Place '+name+' · R to rotate'
  return name+' · '+lot.w+' × '+lot.d+' m · R rotate · G '+(ui.snap===false?'free':'grid')+' · F fit · '+(ui.fitCursor?'Enter to build':'Click to build')
 }
 function planPoint(point){
  return snapPoint(ui.plan,point,ui.angle,ui.snap!==false)
 }
 function adjustPlan(a){
  const i=ui.plan
  if(a==='rotatePlan'){
   if(isLine(i))ui.flip=!ui.flip
   else ui.angle=(ui.angle+Math.PI/4)%(2*Math.PI)
  }else if(!isFort(i)){
   if(a==='snapPlan')ui.snap=ui.snap===false
   if(a==='fitPlan'){
    if(!ui.point)return notify('Choose a spot on the map first')
    const match=nearestLot(i,ui.point,ui.angle,(x,z)=>!placeReason(s,p,i,x,z,ui.angle))
    if(!match)return notify('No available lot within 8 m')
    ui.snap=true;ui.point=match
    if(!phone&&pointer)ui.fitCursor={...pointer}
   }
  }
  if(isFort(i)&&ui.point)fortPoint(ui.point)
  else if(ui.point){
   ui.point=planPoint(ui.point)
   ui.issue=placeReason(s,p,i,ui.point.x,ui.point.z,ui.angle)
  }
  refresh()
 }
 function commitLot(point,repeat){
  const b=build(s,p,ui.plan,point.x,point.z,ui.angle,units())
  if(typeof b==='string')return notify(b)
  ui.fitCursor=null
  sound('build')
  if(!repeat)sel([b]);else refresh()
 }
 function fortPoint(point){
 let picked
 if(stoneKit(ui.plan)){
  const q=scene.project(point.x,point.z)
  const hit=scene.pick(q.x,q.y)
  picked=hit?.wallAt?s.index.get(hit.wallAt):hit
 }
 const line=planFort(s,p,ui.plan,ui.start,point,ui.angle,ui.flip,fee(p,ui.plan),fee(p,B[44]),picked)
 if(fullTouch())line.hint=isLine(ui.plan)&&!ui.start?'Tap the wall end':'Tap Build to confirm'
 ui.line=line;ui.point=point;ui.issue=line.issue;dirty=true;hideTip();return line
 }
 function finishLine(point,shift){
 const shown=ui.line,i=ui.plan,line=fortPoint(point)
 if(fullTouch()&&stoneKit(i)&&shown?.refit!==line.refit){refresh();return notify('Preview changed · Check the site')}
 if(isLine(i)&&!ui.start){
 ui.start=line.a;fortPoint(point);refresh();return
 }
 const result=lineBuild(s,p,i,line,units())
 if(typeof result==='string')return notify(result)
 sound('build');notify(result.length+' × '+i.title+' · Construction started')
 if(shift){ui.start=isLine(i)?line.b:null;ui.point=null;refresh()}
 else sel([result[0]])
 }
 let rampSites=[],rampSite=null,rampConfirm=''
 function showRamparts(site,keep=false){
  const scroll=keep?drawer.querySelector('.rpScroll')?.scrollTop||0:0
  if(drawerMode!=='ramparts'){
   cancel()
   rampSites=batterySites(s,p,own(site)?site:focus)
  }
  rampSite=rampSites.includes(site)?site:rampSites[0]
  drawerMode='ramparts';drawer.className='court ramparts';drawer.hidden=false
  drawer.innerHTML=ramparts(s,p,rampSites,rampSite,fee,rampConfirm)
  drawer.querySelector('.rpScroll').scrollTop=scroll
  hideTip();refresh()
 }
 on(drawer,'change',e=>{
  if(drawerMode==='ramparts'&&e.target.matches('.rpSelect')){
   rampConfirm='';showRamparts(s.index.get(+e.target.value))
   drawer.querySelector('.rpSelect')?.focus({preventScroll:true})
  }
 })
 function wallAction(a,u,key){
 if(a==='mason'){
  const kit=items[+key]
  if(!own(u)||!isReady(u)||!stoneKit(kit)||u.def!==B[44].id)return true
  const result=lineBuild(s,p,kit,kitPlan(s,p,kit,u,fee(p,kit)))
  if(typeof result==='string')notify(result)
  else{sound('build');notify(kit.title+' · Construction started');refresh()}
  return true
 }
 if(a==='ramparts'){
  rampConfirm=''
  if(drawerMode==='ramparts')cancel()
  else showRamparts(u)
  return true
 }
 if(drawerMode==='ramparts'&&a.startsWith('ramp')){
  const site=rampSite
  if(!own(site)||!isBatterySite(site))return true
  const i=rampSites.indexOf(site)
  if(a==='rampNext'||a==='rampPrev'){
   rampConfirm=''
   showRamparts(rampSites[(i+(a==='rampPrev'?-1:1)+rampSites.length)%rampSites.length])
  }else if(a==='rampFocus'){
   riverView=null;sel([site]);jump(site);fitSelection()
  }else if(a==='rampPost'||a==='rampRecall'){
   wallAction(a==='rampPost'?'fortify':'standdown',site)
   rampConfirm='';showRamparts(site,true)
  }else if(a==='rampFit'){
   const replace=site.emplacement&&['ballista','firepot','oil','dismantle'].includes(key)&&site.emplacement!==key
   if(replace&&rampConfirm!==key)rampConfirm=key
   else{
    rampConfirm=''
    const result=fitBattery(s,p,site,key)
    if(result.ok)sound('build')
    notify(result.note)
   }
   showRamparts(site,true)
  }
  return true
 }
 if((a==='base'||a==='walls'||a==='rival'||a==='king')&&riverView){Object.assign(focus,riverView);riverView=null}
 if(a==='river'){
 if(!riverView)riverView={zoom:focus.zoom,angle:focus.angle,tilt:focus.tilt}
 const z=s.map.bridges[crossing],x=s.map.river(z)
 cancel();Object.assign(focus,{x,z:z+1.6,angle:-.34,tilt:.54,zoom:17.2})
 notify(['Northern crossing','Central crossing','Southern crossing'][crossing]+(phone?'':' · O for next bridge'))
 crossing=(crossing+1)%3;return true
 }
 if(a==='walls'){
 const l=owned(s,p,isReady).sort((a,b)=>dist(a,focus)-dist(b,focus))
 let b=l.find(v=>isGate(items[v.def]))||l[0]
 if(!b){filter='Defence';menu('build');return true}
 if(s.cfg.defences==='citadel'){
  const gates=l.filter(v=>isGate(items[v.def])).sort((v,w)=>v.id-w.id)
  if(gates.length){
   const current=gates.indexOf(u)
   b=current<0?(gates.find(v=>v.id===p.frontGate)||gates[0]):gates[(current+1)%gates.length]
   riverView={zoom:focus.zoom,angle:focus.angle,tilt:focus.tilt}
   const angle=b.angle+Math.PI-.39
   Object.assign(focus,{x:b.x+.95*Math.sin(angle),z:b.z+.95*Math.cos(angle),zoom:20.8,angle,tilt:.52})
   sel([b]);return true
  }
 }
 sel([b]);jump(b);return true
 }
 if(a==='wallcrew'||a==='standdown'||a==='patrol'){
 let team=isWall(u)?posted(u):units().filter(v=>v.post)
 if(!team.length){notify('No soldiers stationed here');return true}
 if(a==='wallcrew')sel(team)
 if(a==='standdown'){
 for(let v of team){let w=s.index.get(v.post);if(w)order(s,[v],at(w,(v.slot-(wallCapacity(w)-1)/2)*(wallCapacity(w)===3?1.5:.7),4.7))}
 sound('order');notify('Defenders returning to the field')
 }
 if(a==='patrol'){let enable=!team.some(v=>v.patrol);for(let v of team){delete v.stoodDown;v.patrol=enable;v.mark=0}notify(enable?'Patrol resumed':'Holding position')}
 refresh();return true
 }
 if(a==='fortify'){
 if(!isReady(u)||!own(u))return true
 const ready=owned(s,p,v=>foot(v)&&!v.post&&!v.fall).sort((a,b)=>Number(b.range>4)-Number(a.range>4)||dist(a,u)-dist(b,u))
 const space=wallCapacity(u)-posted(u).length
 if(space<1){notify('All '+wallCapacity(u)+' positions are taken');return true}
 const n=manWall(s,ready.slice(0,space),u)
 if(n)sound('order')
 notify(n?n+' defenders ordered to the ladder':'Train foot soldiers or archers first');refresh();return true
 }
 if((a==='latch'||a==='holdGate')&&own(u)&&isGate(items[u.def])){
  const mode=a==='latch'?(u.locked?'auto':'locked'):(u.holdOpen?'auto':'open')
  const note=setGateMode(s,p,u,mode)
  refresh();notify(note);return true
 }
 return false
 }
 // Camera mode preserves the strategy view and never sends an order.
 let savedCamera=null,tracking=null
 function cinema(){
  if(locked)return
  blur();cancel();ui.hover=null;pointer=null
  if(savedCamera){
   Object.assign(focus,savedCamera)
   savedCamera=tracking=null
   ui.cinema=ui.panorama=false;ui.lookHeight=0;hud.style.removeProperty('visibility')
   const toast=$('#toast');if(toast?.textContent?.startsWith('Camera ·'))toast.hidden=true
  }else{
   savedCamera={...focus};ui.cinema=true;ui.panorama=scene.panorama;ui.lookHeight=1.2;hud.style.visibility='hidden'
   const u=ui.sel.length===1?ui.sel[0]:null
   if(u&&(u.kind==='u'||u.species||u.kind==='horse')){
    tracking=u;focus.tilt=ui.panorama?.22:.36;focus.angle=(u.angle||0)+.31
    focus.zoom=items[u.def]?.ship||items[u.def]?.siege?10.3:phone?5.1:4.2
    trackCamera()
    if(ui.panorama)focus.angle=openAngle(s,u,focus,ui.lookHeight,innerWidth,innerHeight)
   }else if(u?.kind==='b'){
    const high=scene.heightOf(u),r=Math.max(u.r,(u.span||0)/2)
    focus.tilt=ui.panorama?.243:.52;focus.angle=(u.angle||0)-.57
    focus.zoom=clamp(high+1.9*r+1.7,7,70)
    if(ui.panorama){
     focus.x=u.x;focus.z=u.z;ui.lookHeight=Math.max(1.24,high*.355)
     focus.zoom=clamp(1.02*high+1.3*r,8,35)
    }else{
    const shift=(scene.ground(u.x,u.z)+high*.43-.95)/Math.tan(focus.tilt)
    focus.x=u.x-Math.sin(focus.angle)*shift;focus.z=u.z-Math.cos(focus.angle)*shift
    }
   }else if(ui.panorama){
    focus.tilt=.234;focus.zoom=clamp(focus.zoom,15,45)
   }
   notify(phone?'Camera · Drag to pan, pinch to zoom, tap to return':'Camera · Drag to pan, right-drag to orbit, F8 to return')
  }
  refresh()
 }
 function trackCamera(){
  if(!tracking)return
  const u=tracking
  if(u.kind!=='u'&&!u.species&&u.kind!=='horse'||u.hp<=0||u.amount<=0){tracking=null;return}
  const a=u.action==='walk'||u.action==='climb'||u.species?1-(ui.blend??1):0
  const x=u.x+((u.oldX??u.x)-u.x)*a,z=u.z+((u.oldZ??u.z)-u.z)*a
  const lift=(u.lift||0)+((u.oldLift??u.lift??0)-(u.lift||0))*(1-(ui.blend??1))
  const height=Math.max(.12,scene.heightOf(u)*.475)
  if(ui.panorama){
    focus.x=x;focus.z=z;ui.lookHeight=lift+height;return
  }
  const shift=(scene.ground(x,z)+lift+height-.95)/Math.tan(focus.tilt)
  focus.x=x-Math.sin(focus.angle)*shift;focus.z=z-Math.cos(focus.angle)*shift
 }
 function stopSelection(group=units()){
  const out=cancelOrders(s,group)
  lastSelect=0;lastDef=-1;quickTap=null;ui.marker=null
  sel([])
  if(out.count)sound('order')
  notify(out.note)
 }
 let repairTarget,chosenCrew
 function crewBoard(report=''){
  const y=drawer.querySelector('.crewScroll')?.scrollTop||0
  drawerMode='crew';drawer.className='court repairPanel';drawer.hidden=false
  drawer.innerHTML=repairPanel(s,repairTarget,repairWorkers(s,repairTarget),chosenCrew,pic,report)
  const list=drawer.querySelector('.crewScroll')
  if(list)list.scrollTop=y
  hideTip();refresh()
 }
 let shotEra,shotChoice
 function showRange(epoch,preserve=false,choice=preserve?shotChoice:undefined){
  shotChoice=epoch===2?choice:undefined
  const scroll=preserve?drawer.querySelector('.rr-scroll')?.scrollTop||0:0
  shotEra=epoch
  drawerMode='ranged';drawer.className='court rangedPanel';drawer.hidden=false
  drawer.innerHTML=rangedPanel(s,p,units(),epoch,shotChoice)
  drawer.querySelector('.rr-scroll').scrollTop=scroll
  hideTip();refresh()
 }
 let shieldDraft
 function wallBoard(){
  const scroll=drawer.querySelector('.sw-sheet')?.scrollTop||0
  drawerMode='shieldWall';drawer.className='court shieldPanel';drawer.hidden=false
  const info=planWall(units(),shieldDraft)
  if(shieldDraft.tier>info.maxTier)shieldDraft.tier=0
  drawer.innerHTML=shieldPanel(info,shieldDraft)
  drawer.querySelector('.sw-sheet').scrollTop=scroll
  refresh()
 }
 function openWall(){
  if(drawerMode==='shieldWall'||mode==='placeShield')return cancel()
  cancel()
  if(!units().length)sel(armySelection(s,p,false))
  const previous=units().find(u=>u.wallOrder)?.wallOrder
  const w=s.shieldWalls?.find(w=>w.id===previous)||s.wallPrefs
  const target=s.map.bases[1]||{x:size/2,z:size/2}
  const angle=Math.atan2(target.x-home.x,home.z-target.z)
  const face=w?.face||s.facing||1+((8+Math.round(angle*4/Math.PI))%8)
  shieldDraft={face,tier:w?.tier||0,style:w?.style||(nordic()?'round':'legion')}
  wallBoard()
 }
 function pickWall(){
  cancel();mode='placeShield';canvas.style.cursor='crosshair';lastPause='';refresh()
 }
 function postWall(point){
  const res=formWall(s,units(),shieldDraft,point)
  if(!res.count){
   if(planWall(units()).maxTier)pickWall()
   else cancel()
   notify(res.note);return
  }
  s.wallPrefs={...shieldDraft}
  const w=s.shieldWalls[s.shieldWalls.length-1]
  sel(w.ids.map(id=>s.index.get(id)))
  ui.marker={x:res.x,z:res.z,t:s.time,red:false}
  if(!point||dist(res,focus)>focus.zoom)jump(res)
  sound('order');notify(res.note)
 }
 const lineup=()=>({formation:s.formation||'Line',spacing:s.spacing??1,facing:s.facing||0})
 let draft
 const fieldGroup=()=>units().filter(u=>!u.post&&!u.fall&&!u.up)
 function board(){
  const scroll=drawer.querySelector('.rScroll')?.scrollTop||0
  drawerMode='formation';drawer.className='court foreign';drawer.innerHTML=tactician(draft,fieldGroup());drawer.hidden=false
  drawer.querySelector('.rScroll').scrollTop=scroll
 }
 let bookTab='all',stockUI={mode:'Stores',group:'Construction',surplus:false,good:null}
 function showStock(keep){
  const at=keep?drawer.querySelector('.wMain')?.scrollTop||0:0
  const side=drawer.querySelector('.wFilters')?.scrollLeft||0
  cancel();drawerMode='supply';drawer.hidden=false;drawer.className='court foreign supplyDrawer'
  drawer.innerHTML=warehouse(s,p,stockUI)
  drawer.querySelector('.wMain').scrollTop=at
  const bar=drawer.querySelector('.wFilters')
  if(bar)bar.scrollLeft=side
 }
 function viewRelic(site){
  if(!riverView)riverView={zoom:focus.zoom,angle:focus.angle,tilt:focus.tilt}
  cancel()
  if(site)relicHUD.open(site)
  else relicHUD.next()
 }
 function act(action,e){
 ground.reset()
 if(document.getElementById('peopleDialog')?.open||document.getElementById('relicJournal')?.open)return
 if(action==='cinema'){cinema();return}
 let [a,k]=action.split('-'),u=ui.sel[0],i=items[+k]
 if(a==='heroBar'){
  if(!heroes.open)cancel()
  heroes.show(!heroes.open)
  return
 }
 if(a==='heroUse'){heroes.cast(action);return}
 if(a==='thaw'){
  const group=exposedUnits()
  if(!group.length)return notify('No units on the ice')
  sel(group)
  fitSelection()
  return
 }
 if(a==='stop')return stopSelection()
 if(a==='quickPlans'&&special()){
  const visible=hud.classList.toggle('showPlans')
  hud.querySelector('[data-act=quickPlans]').setAttribute('aria-pressed',String(visible))
  if(visible)quickBuild?.update(true)
  return
 }
 if(a==='deckEra'||a==='deckPage'){
  hideTip()
  if(a==='deckEra')quickBuild?.choose(+k)
  else quickBuild?.next()
  return
 }
 if(a==='buildEra'&&drawerMode==='build'){
  buildEpoch=+k;$('#find').value=''
  drawer.querySelector('.planTabs').outerHTML=buildTabs(p,buildEpoch)
  return renderDrawer()
 }
 if(a==='planSlot'&&i){
  const entry=buildingIndex(s,p,[i]).catalog[0]
  if(!entry)return notify('Unavailable to this nation')
  return act((entry.lock?'bookitem-':'place-')+i.id,e)
 }
 if(a==='chooseCrew'){
  if(!repairPlan(s,u).kind)return notify('Select a damaged building or friendly ruins')
  cancel();repairTarget=u
  const first=repairWorkers(s,u)[0]
  chosenCrew=new Set(first?[first.id]:[])
  return crewBoard()
 }
 if(drawerMode==='crew'&&a.startsWith('crew')){
  const workers=repairWorkers(s,repairTarget)
  if(a==='crewToggle')chosenCrew.has(+k)?chosenCrew.delete(+k):chosenCrew.add(+k)
  if(a==='crewClear')chosenCrew.clear()
  if(a==='crewAll')chosenCrew=new Set(workers.map(v=>v.id))
  if(a==='crewIdle')chosenCrew=new Set(workers.filter(v=>!v.task||v.task==='idle').map(v=>v.id))
  if(a==='crewNearest'){
   workers.sort((v,w)=>dist(v,repairTarget)-dist(w,repairTarget))
   chosenCrew=new Set(workers.slice(0,1).map(v=>v.id))
  }
  if(a==='crewSend'){
   const out=repairOrder(s,repairTarget,workers.filter(v=>chosenCrew.has(v.id)))
   if(!out.count)return crewBoard(out.note)
   sel([out.target]);sound('build');notify(out.note);return
  }
  return crewBoard()
 }
 if(a==='rangeGuide'){
  if(drawerMode==='ranged')return cancel()
  const first=units().find(v=>rangedFamily(items[v.def],v))
  cancel()
  return showRange(first?.era||(u?.kind==='b'&&own(u)?u.era:p.era),false,first?.def===rangedBow.id?rangedBow:undefined)
 }
 if(drawerMode==='ranged'&&a==='rangeVariant')return showRange(2,true,items[+k])
 if(drawerMode==='ranged'&&a==='rangeEra')return showRange(+k)
 if(a==='rangeCast'||drawerMode==='ranged'&&a==='rangeTrain'){
  const train=a==='rangeTrain',out=train?trainRanged(s,p,+k,u,shotChoice):useRanged(s,units(),+k)
  if(out.count)sound('order')
  if(drawerMode==='ranged'){
   if(!train&&out.count)cancel()
   else showRange(shotEra,true)
  }
  refresh();notify(out.note);return
 }
 if(a==='marchWall'||a==='haltWall'){
  const result=(a==='marchWall'?advanceWall:haltWall)(s,units())
  cancel()
  if(result.count)sound('order')
  notify(result.note)
  return
 }
 if(a==='shieldWall')return openWall()
 if(drawerMode==='shieldWall'){
  if(a==='swPlace')return pickWall()
  if(a==='swHere')return postWall()
  if(a==='swBreak'){
   const res=breakWall(s,units())
   cancel();if(res.count)sound('order')
   notify(res.note);return
  }
  if(a==='swTier'||a==='swFace'||a==='swStyle'){
   if(a==='swTier')shieldDraft.tier=+k
   if(a==='swFace')shieldDraft.face=+k
   if(a==='swStyle')shieldDraft.style=k
   return wallBoard()
  }
 }
 if(a==='progress'||a==='reports'){
  cancel();drawerMode=a;drawer.className='court fpSheet';drawer.hidden=false
  drawer.innerHTML=a==='progress'?eraPanel(s,p,pic):battleReport(s,p)
  if(a==='progress')centerEra(drawer,p.era)
  return
 }
 if(a==='showera'&&drawerMode==='progress'){centerEra(drawer,+k);return}
 if(a==='people'){
  cancel();blur();openPeople({s,p,units:units(),select:sel,jump,refresh,notify,act});return
 }
 if(a==='orders'){if(drawerMode==='orders')cancel();else showOrders();return}
 if(a==='allArmy'){
  const group=armySelection(s,p),panel=drawerMode==='orders'
  if(!group.length)return notify('No troops available')
  sel(group)
  if(panel)showOrders()
  else {heroes.show(true);notify('Whole army · '+group.length+' selected')}
  return
 }
 if(a==='trainGroup'){menu('kit','skills');return}
 if(a==='autoCollect'||a==='fitGroup'||a==='lootGroup'){
  const group=units().filter(canPack)
  const result=a==='autoCollect'?toggleCollection(group):fitBags(s,p,group,a==='lootGroup'?!group.every(v=>v.autoEquip):undefined)
  if(result.total)sound('build')
  if(drawerMode==='orders'){
   const scroll=drawer.querySelector('main').scrollTop
   drawer.innerHTML=squadPanel(s,units(),pic,result.note)
   drawer.querySelector('main').scrollTop=scroll
  }else notify(result.note)
  refresh()
  return
 }
 if(a==='hold'||a==='healGroup'){command(a);return}
 if(prompts[a]){
  if(!readyFor(s,units(),a).length)return notify(missingRole[a])
  cancel();mode=a;canvas.style.cursor='crosshair';return
 }
 if(a==='relics'){viewRelic();return}
 if(a==='relicClose')return relicHUD.close()
 if(a==='relicInspect'){hideTip();blur();relicHUD.inspect();return}
 if(a==='relicMove'||a==='relicPick')return relicHUD.dispatch(sel,rally,a==='relicPick')
 if(a==='shopvisit'||a==='shoplist')return shopOrder(k,action.split('-')[2])
 if(a==='volcano'&&volcano){
  cancel();riverView=null
  peakIndex=(peakIndex+1)%peaks.length
  const peak=peaks[peakIndex]
  if(peaks.length>1)setText('#lavaRange',(peakIndex+1)+'/'+peaks.length+' · '+peak.r+' m')
  Object.assign(focus,{x:peak.x-.04*peak.r,z:peak.z+.122*peak.r,angle:-.33,tilt:.635,zoom:volcano.r*(innerWidth<innerHeight?2.23:2.02)})
  return
 }
 if(a==='expand'){toggleChart();return}
 if(a==='chartScale'){scaleChart(+k);return}
 if(a==='chartAlert'){
  const place=alarms.next(+k)
  if(place){riverView=null;closeChart();jump(place)}
  return
 }
 if(a==='spin'){mapAngle=mapAngle?0:Math.PI/4;turnMap();refresh();return}
 if(a==='orient'){focus.angle=0;compactAngle=mapAngle=0;turnMap();refresh();return}
 if(a==='waterline'){key({key:'o',target:hud,shiftKey:true});return}
 if(a==='cityView'){riverView=null;cancel();frameLots();return}
 if(a==='mapFocus'){riverView=null;fitSelection();return}
 if(a==='addpick'&&mode==='selectbox'){box.toggle();refresh();return}
 if(a==='selectbox'){
  const next=mode!=='selectbox'
  cancel()
  if(next){mode='selectbox';canvas.style.cursor='crosshair';lastSelect=0;lastDef=-1}
  refresh();return
 }
 if(phone){
  if(fullNav()){
   if(a==='clearPick'){sel([]);lastSelect=0;lastDef=-1;return}
   if(a==='commitPlan'&&ui.plan){
    if(!ui.placed||!ui.point||down||fingers.size)return
    if(isFort(ui.plan))finishLine(ui.point,false)
    else{
     const site=build(s,p,ui.plan,ui.point.x,ui.point.z,ui.angle,units())
     if(typeof site==='string'){notify(site);return}
     sound('build');notify((native(p,ui.plan)?.name||ui.plan.title)+' · Construction started');sel([site])
    }
    return
   }
   if(a==='resetLine'&&isLine(ui.plan)){
    ui.placed=false;ui.start=ui.point=ui.line=null;ui.issue='';refresh();return
   }
  }
  if(a==='phoneMore'){
   const next=$('.pPocket').hidden
   foldPhone()
   if(next){$('.pPocket').hidden=false;$('.pBook').scrollTop=0}
   return
  }
  if(a==='goals'){
   const next=$('.missions').classList.contains('folded')
   foldPhone()
   $('.missions').classList.toggle('folded',!next)
   return
  }
  if(a!=='record'&&a!=='droporder'&&!(chartOpen()&&(a==='zoomIn'||a==='zoomOut')))foldPhone()
  if(a==='industry'){key({key:'h',target:hud,shiftKey:true});return}
  if((a==='snapPlan'||a==='fitPlan')&&ui.plan)return adjustPlan(a)
  if(a==='rotatePlan'&&ui.plan){
   adjustPlan(a);if(!fullNav())notify(isLine(ui.plan)?'Ladder side reversed':'Turned 45°');return
  }
 }
 if(a==='takehorse'&&ui.horse){takeHorse(ui.horse,nearestRider(ui.horse));return}
 if(a==='center'&&ui.horse)return fitSelection()
 if(a==='findrider'&&u){
  const v=nearestRider(u)
  if(!v){notify('Train a warrior on foot first');return}
  sel([v])
  if(dist(v,u)>8){rally({x:u.x,z:u.z});notify('Moving to Stable · Mount within 8 m')}
  else notify('Select Mount · '+(v.horseHp||nearbyHorse(s,v)?'Free horse':HORSE_COST+' food'))
  return
 }
 if(a==='mount'||a==='dismount'){
  cancel()
  const msg=changeRide(s,p,units(),a==='mount')
  hideTip();notify(msg);refresh();return
 }
 if(['book','booktab','bookitem'].includes(a)){
  if(a==='book'||drawerMode!=='book')bookTab='all'
  if(a==='booktab')bookTab=k
  cancel();drawerMode='book';drawer.hidden=false;drawer.className='court foreign bookDrawer'
  drawer.innerHTML=buildingBook(s,p,bookTab,a==='bookitem'?Number(k):null,realmPic,benefits)
  bindBook(drawer);return
 }
 if(a==='supply'){stockUI.good=null;return showStock(false)}
 if(a==='workshop'){stockUI.good=null;stockUI.mode='Workshops';stockUI.site=+k;return showStock(false)}
 if(drawerMode==='supply'){
  if(a==='smode'){stockUI.mode=k;stockUI.good=null;stockUI.site=null}
  else if(a==='sgroup'){stockUI.group=k;stockUI.site=null;stockUI.good=null}
  else if(a==='sgood')stockUI.good=k
  else if(a==='sback')stockUI.good=null
  else if(a==='sstock')stockUI.surplus=!stockUI.surplus
  else if(a==='sorder'){
   const err=supplyOrder(s,p,k);if(err)notify(err)
   return showStock(true)
  }else if(a==='snext'){stockUI.mode='Workshops';stockUI.good=null;stockUI.group=k;stockUI.site=null}
  if(['smode','sgroup','sgood','sback','sstock','snext'].includes(a))return showStock(a==='sstock')
 }
 if(a==='drill'){notify(drill(s,p,ui.sel,k));sound('order');refresh();return}
 if(a==='inspect'&&!k&&items[u?.def]===rangedBow){api.showGallery(s.players[u.team].nation==='England'?'rangedBowEngland':'rangedBow');return}
 if(a==='inspect'&&!k&&own(u)&&u.kind==='b'){
  const plan=westernPlan(items[u.def],p.nation)
  if(plan){api.showGallery(plan.key,u.era);return}
 }
 if(a==='inspect'&&!k&&isMine(u)){api.showGallery(u.type+'-mine');return}
 if(a==='displayhero'||a==='inspect'&&!k){const ua=ukrainianKey(items[u?.def],s.players[u?.team]?.nation);api.showGallery(ua?'ua-'+ua:u?.clanHome?'fjord-'+u.clanHome:u?.royal?royalPlateId(u):modelKey(u)?'raven-'+modelKey(u):u?.species||byzantineKey(prefs,p,items[u?.def],u)||items[u?.def],u?.era,u?.riding);return}
 if(a==='wildlife'){
   const species=['sheep','deer','fish']
   if(u?.species)wildCursor=(species.indexOf(u.species)+1)%3
   else if(items[u?.def]?.role==='fishing')wildCursor=2
   for(let j=0;j<3;j++){
    const type=species[wildCursor];wildCursor=(wildCursor+1)%3
    const node=s.wild.filter(v=>v.amount>0&&v.species===type).sort((a,b)=>dist(a,home)-dist(b,home))[0]
    if(!node)continue
    if(!riverView)riverView={zoom:focus.zoom,angle:focus.angle,tilt:focus.tilt}
    sel([node]);jump(node);Object.assign(focus,{zoom:phone?13.8:12.4,angle:-.27,tilt:.66})
    notify(gameNames[type]+' · '+Math.ceil(node.amount)+' food');return
   }
   notify('Waiting for fish to return');return
 }
 if(a==='boatfish'){
   const boat=boats().sort((x,y)=>(x.task!=='idle')-(y.task!=='idle')||dist(x,u)-dist(y,u))[0]
   if(!boat)return notify('Train a fishing boat at the dock')
   if(s.w.winter)return notify('River frozen · Fish with a worker')
   rally(u,false,[boat]);notify('Fishing boat dispatched');return
 }
 if(a==='awaken'){
  const relic=u?.bag?.find(t=>t.id===+k)
  const why=awaken(s,u,relic)
  if(why)return notify(why)
  const skill=stones[relic.key]
  sound('build');refresh();return notify(skill.name+' · '+skill.effect)
 }
 if(a==='royal'){
  const court=drawerMode==='court',ruler=court?alive(s,p):u
  const why=invoke(s,p,ruler,k)
  if(why)return notify(why)
  if(court){cancel();sel([ruler]);jump(ruler)}
  sound('coronation');refresh()
  notify(powers[k].name+' · '+powers[k].info)
  return
 }
 if(a==='warcry'){
  const why=warcry(s,u)
  notify(why||items[u.def].ability+' · '+items[u.def].summary)
  if(!why){sound('build');refresh()}
  return
 }
 if(a==='buildhall'){
  const site=owned(s,p,(v,d)=>d===B[65])[0]
  if(site){sel([site]);jump(site);notify('Finish the Hall of Glory first');return}
  return act('place-'+B[65].id,e)
 }
 if(a==='hero'||a==='recall'){api.showHeroes();return}
 if(a==='muster'){
  const recruit=elites[+k]
  const station=owned(s,p,(v,d)=>v.kind==='b'&&!v.up&&!v.site&&choices(p,v).includes(recruit))[0]
  if(station){sel([station]);jump(station);notify('Select '+recruit.n+' to train');refresh()}
  else if(p.era<recruit.req)notify('Advance to Era '+roman[recruit.req]+' first')
  else {
   const source=recruit.horse?B[28]:B[26],existing=owned(s,p,(v,d)=>d===source)[0]
   if(existing){sel([existing]);jump(existing);refresh();notify(existing.site?'Finish construction first':'Modernize your '+source.title)}
   else act('place-'+source.id,e)
  }
  return
 }
 if(a==='focus'||a==='revive'){
  const slot=+k
  if(a==='revive'){
   const hall=owned(s,p,(v,d)=>d===B[65]&&!v.site&&!v.up)[0]
   const first=roster[slot]?.recruitCost&&!s.heroIds[slot]
   const why=recallHero(s,p,hall,slot)
   if(why){notify(why);return}
   notify(roster[slot].n+(first?' recruited · '+roster[slot].recruitCost:' returns · '+(roster[slot].recallCost||180))+' gold')
  }
  const h=s.index.get(s.heroIds[slot])
  if(!own(h)){api.showHeroes();return}
  const out=u===h&&ui.sel.length===1&&riverView&&focus.zoom<=16
  sel([h])
  if(out){Object.assign(focus,riverView);riverView=null}
  else{
   if(!riverView)riverView={zoom:focus.zoom,angle:focus.angle,tilt:focus.tilt}
   Object.assign(focus,{zoom:10,angle:h.angle+.43,tilt:.67})
  }
  focus.x=h.x;focus.z=h.z;refresh();return
 }
 if(a==='cancel'){cancel();return}
 if(a==='road'){
   if(roads){roads.action(k);return}
   cancel();ui.hover=null;pointer=null;canvas.style.cursor='crosshair'
   roads=roadTools({s,p,ui,hud,phone,type:k,redraw(){dirty=true},placed(){sound('build');refresh()}})
   return
 }
 if(wallAction(a,u,k))return
 if(a==='center'){
  if(!u)return
  if(u.kind==='b'&&!riverView)riverView={zoom:focus.zoom,angle:focus.angle,tilt:focus.tilt}
  if(u.kind==='corpse'||u.kind==='ruin'||u.kind==='drop'){jump(u);closeChart();return}
  return fitSelection()
 }
 if(a==='goals'){$('.missions').classList.toggle('folded');return}
 if(a==='restoreGroup'){
  if(selectionPool.length)sel(selectionPool.filter(v=>own(v)&&v.kind==='u'&&!v.embarked&&!v.hidden))
  else fitSelection()
  return
 }
 if(a==='subset'){
  if(fullNav()&&!drawerMode){
   if(!selectionPool.length)selectionPool=units()
   sel(selectionPool.filter(v=>v.def===+k&&own(v)&&!v.embarked&&!v.hidden),true)
  }else sel(units().filter(v=>v.def===+k))
  return
 }
 if(a==='catalog'){filter=k;menu('build');return}
 if(a==='siege'){
 const shop=owned(s,p,(v,d)=>d===B[29]&&!v.site)[0]
 if(!shop){filter='Military';menu('build');return}
 sel([shop]);jump(shop);menu('train');return
 }
 if(a==='douse'||a==='findfire'){
 const target=own(u)&&u.kind==='b'&&u.burn?u:owned(s,p,(v,d)=>v.kind==='b'&&v.burn>0).sort((a,b)=>b.burn-a.burn)[0]
 if(!target){notify('No fires in the settlement');return}
 sel([target]);jump(target)
 if(a==='findfire'){notify(phone?'Tap Douse fire to dispatch workers':'Douse fire · Shift + F');return}
 const crew=people().filter(v=>!v.up&&v.task!=='upgradeSite'&&v.target!==target.id&&!(s.index.get(v.target)?.burn>0)).sort((a,b)=>(a.task==='build')-(b.task==='build')||dist(a,target)-dist(b,target)).slice(0,2)
 if(crew.length){order(s,crew,target);sound('order');notify(crew.length+' sent · Douse fire and repair')}
 else notify('No more workers available')
 refresh();return
 }
 if(a==='gatherers'&&fullNav()&&R.slice(0,5).includes(k)){
  const crew=people().filter(v=>workResource(s,v)===k)
  if(!crew.length)return notify('No workers assigned to '+k)
  riverView=null;sel(crew);fitSelection()
  notify(crew.length+' '+k+(crew.length===1?' worker':' workers')+' selected')
  return
 }
 if(a==='idle'){
 const v=people().find(t=>!t.up&&(!t.task||t.task==='idle'))
 if(v){sel([v]);jump(v)}else notify('All workers have orders')
 return
 }
 if(a==='droporder'){
 let site=s.index.get(+k)
 if(own(site)&&site.queue.length){unqueue(s,site);refresh();notify('Last order refunded')}
 return
 }
 if(a==='record'||a==='squad'){
 if(a==='record'||e?.ctrlKey){
 if(!units().length)return notify('Select units to save a group')
 groups[k]=units().map(u=>u.id);(s.groupForms??={})[k]=lineup();notify('Group '+k+' saved')
 }else{const l=(groups[k]||[]).map(id=>s.index.get(id)).filter(own);if(l.length){Object.assign(s,s.groupForms?.[k]);sel(l);jump(l[0])}}
 refresh();return
 }
 if(a==='norse'){if(drawerMode==='norse')return cancel();return showNorse()}
 if(a==='nlocal'&&own(u))return showNorse('muster',u)
 if(a==='ntobuild')return showNorse('build')
 if(a==='nhouse')return showNorse('hall')
 if(drawerMode==='norse'&&nordic()){
  if(a==='ntab')return showNorse(k)
  if(a==='nfocus'){const h=s.index.get(+k);if(own(h)){sel([h]);jump(h)}return}
  if(a==='nhall'){nmenu.hall=+k;return showNorse('',null,true)}
  if(a==='nskill'||a==='ntrain'){
   const key=action.slice(a.length+1)
   let msg=a==='nskill'?norseAction(s,p,key,nmenu.hall):musterViking(s,p,key,nmenu.station)
   if(!msg){sound('order');msg=(north[key]?.name||'Unit')+' queued'}
   showNorse('',null,true);notify(msg);return
  }
 }
 if(['nboard','nland','nsail','nboom','nconvert'].includes(a)&&own(u)&&!u.dead){
  const fn={nboard:embark,nland:disembark,nsail:manSails,nboom:detonate,nconvert:convert}[a]
  const msg=fn(s,u)
  if(!msg)sound('order')
  notify(msg||({nboard:(u.onboard||0)+' aboard',nland:(u.onboard||0)+' still aboard',nsail:'Sails raised',nboom:'Fuse lit',nconvert:'Conversion complete'})[a])
  refresh();return
 }
 if(a==='lake'){
  if(!s.map.lakes?.length)return notify('Start a new map for lakes')
  const t=s.map.lakes[lakeNo++%s.map.lakes.length]
  sel([]);riverView=null
  Object.assign(focus,{x:t.x,z:t.z,angle:-.23,tilt:.82,zoom:clamp(Math.max(2*t.rx,1.9*t.rz),30,96)})
  notify(t.name+' · '+Math.round(t.rx*2)+' m across');return
 }
 if(['strongholds','shLocate','shPledge','shTrade','shVillage','shRecruit','shEnlist'].includes(a)){
  if(!holds.length)return notify('No strongholds on this map')
  if(!k&&drawerMode==='strongholds'){cancel();return}
  const id=k?-Number(k):u?.village?s.players[u.team]?.castleId:u?.team
  const c=holds.find(t=>t.id===id)||holds.find(t=>!t.dead)||holds[0]
  const village=villages.find(t=>t.castleId===c.id)
  if(a!=='strongholds'&&(drawerMode!=='strongholds'||c.id!==id))return
  if((a==='shTrade'||a==='shVillage')&&!village)return notify('No village for this stronghold')
  if(a==='shLocate'||a==='shVillage'){
   cancel();riverView=null;jump(a==='shVillage'?village:c)
   Object.assign(focus,{zoom:(innerWidth<innerHeight?27:23)*(a==='shVillage'?Math.max(.7,village.scale||1):1),angle:-.38,tilt:.72});return
  }
  let scroll=0
  if(a==='shEnlist'&&!drawer.querySelector('[data-act="shEnlist-'+(-c.id)+'"]'))return
  if(a==='shPledge'||a==='shTrade'||a==='shEnlist'){
   scroll=drawer.querySelector('.shScroll')?.scrollTop||0
   if(a==='shTrade'&&village.links?.[p.id])return
   const result=a==='shEnlist'?recruitGuards(s,p,c):a==='shTrade'?connectVillage(s,p,village):pledge(s,p,c)
   if(result.ok)sound('exchange')
   notify(result.note)
  }
  cancel();drawerMode='strongholds';drawer.className='court shPanel'
  drawer.innerHTML=strongholdPanel(s,p,c,a==='shRecruit');drawer.hidden=false
  drawer.querySelector('.shScroll').scrollTop=scroll
  return
 }
 if(a==='rvfocus'&&drawerMode==='ravens'){
  const target=s.index.get(+k)
  if(!target||target.team!==reportClan?.id||!(target.hp>0)||reportClan.dead)return notify('No longer in the field')
  sel([target]);jump(target);return
 }
 if((a==='rpeace'||a==='rrenew')&&drawerMode==='ravens'){
  const result=clanTreaty(s,reportClan,a==='rrenew')
  reportScroll=drawer.querySelector('.rScroll').scrollTop
  if(result.ok)sound('order')
  act('ravens-back');notify(result.note);refresh();return
 }
 if(a==='ravens'||a==='rclan'){
  if(!s.vikings)return notify('No Viking tribes in this match')
  if(a==='ravens'&&k!=='back'&&drawerMode==='ravens'){cancel();return}
  if(a==='rclan')reportClan=clans[+k]||nextClan(s)
  else if(k!=='back')reportClan=clans.find(clan=>clan.id===u?.team)||nextClan(s)
  cancel();drawerMode='ravens'
  drawer.className='court foreign';drawer.innerHTML=ravenGuide(s,reportClan);drawer.hidden=false
  drawer.querySelector('.rScroll').scrollTop=k==='back'?reportScroll:0
  return
 }
 if(a==='rmodel'&&north[k]&&drawerMode==='ravens'){
  reportScroll=drawer.querySelector('.rScroll').scrollTop
  api.showGallery('raven-'+k,0,undefined,true);return
 }
 if((a==='rhall'||a==='rwave')&&s.vikings){
  const clan=(drawerMode!=='ravens'&&clans.find(a=>a.id===u?.team))||reportClan
  const hall=a==='rhall',target=hall?s.index.get(clan.hallId):raiders(s,clan)[0]
  if(!target||target.hp<=0||clan.dead)return notify(hall?'The longhouse has fallen':'No raiders in the field')
  riverView=null;sel([target]);jump(target)
  const tilt=hall?.72:.69,angle=(target.angle||0)+(hall?.22:.35),offset=(scene.ground(target.x,target.z)+(hall?.8:.08))/Math.tan(tilt)
  Object.assign(focus,{x:target.x-Math.sin(angle)*offset,z:target.z-Math.cos(angle)*offset,zoom:hall?(innerWidth<innerHeight?31:26):16,angle,tilt})
  return
 }
 if(a==='envoy'){
  if(!s.towns.length)return notify('Start a new match to trade with free cities')
  if(!k&&drawerMode==='envoy'){cancel();return}
  return audience(k?s.players[-Number(k)]:city||s.towns.find(t=>!t.dead)||s.towns[0])
 }
 if(a==='endenvoy'){cancel();return}
 if(a==='ledger'){
  const t=s.players[-Number(k)],html=ledgerPage(s,t)
  if(!html)return notify('No active city accounts')
  cancel();drawerMode='ledger';city=t;drawer.className='court foreign';drawer.innerHTML=html;drawer.hidden=false;return
 }
 if(a==='district'){
  const t=s.players[-Number(k)],market=s.index.get(t.marketId)
  sel(market?.hp>0?[market]:[]);jump(market||t)
  Object.assign(focus,{zoom:23,angle:-.56*t.axis,tilt:.6});return
 }
 if(a==='tour'||a==='watchhost'){
  const t=s.players[-Number(k)]
  if(!t?.town)return
  const v=a==='tour'?s.index.get(t.keepId):t.contract?.ids.map(id=>s.index.get(id)).find(v=>v?.hp>0)
  sel(v?[v]:[]);jump(a==='tour'?t:v||t)
  const fit=Math.max((t.width||33)*.93,(t.depth||22)*1.15)*(innerWidth<innerHeight?1.13:1)
  Object.assign(focus,{zoom:a==='tour'?clamp(fit,30,96):19,angle:a==='tour'?t.axis*.24:t.axis*.98,tilt:a==='tour'?.82:.67})
  return
 }
 if(a==='declarewar'&&drawerMode==='envoy'&&petition&&city===s.players[-Number(k)]){
  const {source,target}=petition
  petition=null;cancel()
  if(!source.some(v=>v.hp>0&&v.atk>0))return notify('Select armed troops first')
  order(s,source,target,true);sound('order');refresh();return notify('At war with '+city.name)
 }
 if((a==='swapgoods'||a==='hirehost')&&drawerMode==='envoy'&&!petition){
  const row=tradeOffers(s,p,city)[+k]
  const error=a==='swapgoods'?transferGoods(s,p,city,row?.code):contract(s,p,city,s.players[+k])
  if(error)return notify(error)
  sound('order');refresh();audience(city,false,true)
  return notify(a==='swapgoods'?row.label+' · Trade complete':city.name+' · 30 warriors dispatched')
 }
 if(a==='plantPotato'){
  if(!own(u)||ui.sel.length!==1||u.def!==B[7].id)return notify('Select a finished farm')
  if(u.crop==='potato')return notify(s.w.winter?'Potato field · Fallow until spring':'This farm already grows potatoes')
  const err=sign(s,p,'plantPotato',u)
  if(err)return notify(err)
  sound('order');refresh()
  return notify('Potatoes planted · '+potatoWood+' wood spent')
 }
 if(a==='court'){if(drawerMode==='court')cancel();else showCourt(alive(s,p)?courtTab:'house');return}
 if(a==='courtpage'){showCourt(k);return}
 if(a==='decree'&&drawerMode==='court'){
 const label=proposals(s,p)[k]?.label
 const err=sign(s,p,k);if(err)return notify(err)
 if(k==='crown')sound('coronation');else sound('order')
 const y=drawer.querySelector('.courtBody')?.scrollTop||0,dy=drawer.scrollTop
 refresh();showCourt(courtTab)
 const body=drawer.querySelector('.courtBody')
 if(body)body.scrollTop=y
 drawer.scrollTop=dy
 notify(k==='crown'?'Long live '+titleName(p)+' · +'+p.court.glory+'% Glory':k==='hire'?'A guard joined your household':label+' · Approved')
 return
 }
 if(a==='visit'){let r=region(s,+k);cancel();jump(r);notify(['Northwood','Kingsford','Iron Vale'][+k]+' · '+r.forces[0]+' friendly troops within 12 m');return}
 if(a==='escort'||a==='regroup'){
 let ruler=alive(s,p),troops=guard(s,p)
 if(a==='regroup'){if(!ruler)return notify('Appoint a successor first');if(!troops.length)return notify('Recruit a guard first');order(s,troops,{x:ruler.x,z:ruler.z+1.5});sound('order')}
 if(!ruler&&!troops.length)return notify('No one in the household')
 sel([ruler,...troops]);jump(ruler||troops[0]);return
 }
 if(a==='tab'){buildEpoch=0;if(drawer.querySelector('.planTabs'))drawer.querySelector('.planTabs').outerHTML=buildTabs(p,0);filter=k;$('#find').value='';renderDrawer();return}
 if(a==='inspect'){let v=s.index.get(+k);if(own(v)){sel([v]);jump(v)}return}
 if((a==='assign'||a==='release')&&k!=null){const msg=staff(s,people(),+k,a==='assign');if(msg)notify(msg);else sound('order');renderDrawer();return}
 if(a==='pack'||a==='vault'){
  if(a==='vault'&&!units().some(canPack)){
   const carriers=owned(s,p,canPack)
   const carrier=carriers.find(v=>v.hero)||carriers.find(v=>v.def===worker.id)||carriers[0]
   if(!carrier)return notify('Train a worker or soldier to use the vault')
   sel([carrier])
  }
  menu('kit',a==='vault'?'vault':'bag');return
 }
 if(a==='focusSkill'){
  const group=units().filter(v=>canPack(v)&&equippedSkill(v))
  if(!group.length)return notify('Select a unit with an assigned skill · '+(phone?'Gear':'Armoury · U'))
  const cast=group.filter(v=>!castSkill(v,s.time))
  if(!cast.length){
   const wait=Math.ceil(Math.min(...group.map(v=>v.skillReady))-s.time)
   return notify('Skill ready in '+wait+' s')
  }
  sound('order');refresh()
  return notify(cast.length===1?skills[equippedSkill(cast[0])].name+' active':cast.length+' skills activated')
 }
 if(['council','build','train','kit','age','trade'].includes(a)){if(drawerMode===a)cancel();else menu(a);return}
 if(a==='make'&&own(u)){
 let msg=produce(s,u,i)
 if(msg)notify(msg);else {sound('order');if(drawerMode||phone)notify(i.title+' queued')}
 }
 if(a==='refund'&&own(u))unqueue(s,u)
 if(a==='abandon'&&cancelFoundation(s,p,u)){
 sel([]);notify('Construction cancelled · 75% refunded')
 }
 if(a==='place'){
 if(!eligible(p,i))return notify('Unavailable to this nation')
 const blocked=rule(s,p,i);if(blocked)return notify(blocked)
 if(i.s==='monuments'&&owned(s,p,(v,d)=>d.s==='monuments'&&d.e===p.era).length)return notify('A monument is already chosen')
 if((native(p,i)?.req??i.req)>p.era)return notify('Requires Era '+roman[i.req])
 let lack=missing(p,fee(p,i));if(lack)return notify('Need '+lack)
 if(!people().length)return notify('Train a worker first')
 cancel();ui.plan=i;ui.angle=0;canvas.style.cursor='crosshair'
 }
 if(a==='recover'&&isGroundDrop(u)){
  const available=s.things.filter(v=>activeCarrier(s,p,v))
  if(!available.length)return notify('No active soldiers or workers available')
  const buyer=available.filter(v=>!bagFull(v)).sort((a,b)=>dist(a,u)-dist(b,u))[0]
  if(!buyer)return notify('Bags full · Store or transfer an item first')
  cancel();rally(u,false,[buyer]);notify('Collecting '+remains(u));return
 }
 if((a==='sitecrew'||a==='nextsite'||a==='assign')&&u?.kind==='node'&&!u.species){
  if(a==='nextsite'){
   const next=nextSite(s,u)
   if(!next)return notify('No other '+u.type+' sources')
   sel([next]);fitSelection();return
  }
  if(a==='sitecrew'){
   const crew=people().filter(v=>atSite(v,u))
   if(!crew.length)return notify('No one assigned here · Choose Send worker')
   sel(crew);fitSelection();return
  }
  if(!(u.amount>0))return notify('This source is depleted')
  const worker=nextHand(people(),u)
  if(!worker)return notify('No other worker available')
  rally(u,false,[worker])
  notify('Worker sent · '+resourceNames[u.type]);return
 }
 if(a==='assign'||a==='recover'){
 let arr=(a==='assign'?people():owned(s,p,(v,d)=>!d.civ&&v.kind==='u')).sort((q,r)=>(q.task==='build')-(r.task==='build')||dist(q,u)-dist(r,u))
 if(u?.kind==='corpse'){
  arr=arr.filter(v=>canPack(v)&&!v.up&&!v.fall&&!v.embarked)
  if(u.spoils?.length){
   arr.sort((x,y)=>Number(bagFull(x))-Number(bagFull(y)))
   if(arr.length&&bagFull(arr[0])&&!u.loot)return notify('Bags full · Store items in the vault')
  }
 }
 if(u?.species)arr.sort((x,y)=>(x.target===u.id)-(y.target===u.id)||(x.task!=='idle')-(y.task!=='idle'))
 if(arr.length){rally(u,false,[arr[0]]);notify(a==='assign'?'Worker dispatched':'Soldier dispatched')}else notify('No one available')
 }
 if(a==='bless'||a==='rally'){
 let k=a==='bless'?'faith':'influence',cost=a==='bless'?30:35
 if(p.stock[k]<cost)return notify('Need '+cost+' '+k)
 p.stock[k]-=cost
 for(let v of owned(s,p,t=>t.kind==='u')){v.blessed=s.time+(k==='faith'?25:35);if(k==='faith'){v.sick=0;v.exposure=null}}
 notify('Your troops are blessed');if(drawerMode==='kit')menu('kit','gear')
 }
 if(['buy','sell'].includes(a)){
 if(a==='buy'){const price=s.towns.length?240:65;if(p.stock.gold<price)return notify('Need '+price+' gold');p.stock.gold-=price;p.stock[k]+=100}
 else{if(p.stock[k]<100)return notify('Need 100 '+k);p.stock[k]-=100;p.stock.gold+=45;if(nordic())norseEvent(s,p,'trade',45)}
 notify(a==='buy'?'Bought 100 '+k:'Sold 100 '+k)
 }
 if(a==='modern'){
 let errs=selected().filter(v=>v.era<p.era&&!v.up).map(v=>modern(s,v)).find(Boolean);if(errs)notify(errs);else notify('Modernization ordered');cancel()
 }
 if(a==='equip'){notify(equip(s,units(),k));renderDrawer()}
 if(a==='base'||a==='barracks'){
 let v=owned(s,p,(v,i)=>i===(a==='base'?main:B[26]))[0]
 if(!v&&a==='barracks')return notify('Construct a barracks first')
 jump(v||home);sel([v])
 if(a==='base')frameLots()
 }
 if(a==='rival'){jump(s.map.bases[+k]);cancel();notify(s.players[+k].nation+' · '+fieldReport(s.players[+k]))}
 if(a==='takeRefuge'){
  const ruler=alive(s,p)
  if(!ruler)return showCourt('house')
  const chosen=own(u)&&isRefuge(u)
  const sites=chosen?[u]:owned(s,p,b=>isRefuge(b)&&!b.site).sort((a,b)=>dist(ruler,a)-dist(ruler,b))
  if(!sites.length)return act('place-'+royalRefuge.id,e)
  let reason
  for(const site of sites){
   reason=sendRuler(s,p,site)
   if(!reason){
    sound('order');refresh()
    return notify('Ruler walking to the Royal refuge')
   }
  }
  return notify(reason)
 }
 if(a==='leaveRefuge'){
  const reason=releaseRuler(s,p,u)
  if(reason)return notify(reason)
  sel([alive(s,p)]);sound('order')
  return notify('Ruler back in the field')
 }
 if(a==='king'){
 let sovereign=shelterOf(s,p)||alive(s,p);if(!sovereign){showCourt('house');return}
 if(sovereign){jump(sovereign);sel([sovereign])}
 }
 if(a==='army'||a==='workers'){
 const group=a==='army'?armySelection(s,p,false):people()
 if(a==='army'&&!group.length&&armySelection(s,p).length)return notify(phone?'Only wall defenders remain · More → Entire army':'Only wall defenders remain · Ctrl + A to select')
 if(group.length){sel(group);if(a==='army')heroes.show(true)}else notify('No units available')
 }
 if(a==='form'){
  if(drawerMode==='formation')return cancel()
  cancel();draft={...lineup(),sample:false};board();return
 }
 if(drawerMode==='formation'&&['ftype','fface','fspace','fsample','fapply'].includes(a)){
  if(a==='ftype')draft.formation=formations[k][0]
  if(a==='fspace')draft.spacing=Number(k)
  if(a==='fface')draft.facing=k==='auto'?0:1+((draft.facing||1)+(k==='left'?6:8))%8
  if(a==='fsample')draft.sample=!draft.sample
  if(a==='fapply'){
   const {formation,spacing:distance,facing:heading}=draft
   Object.assign(s,{formation,spacing:distance,facing:heading})
   const group=fieldGroup()
   cancel()
   if(group.length>1&&k==='here')rally(centre(group),false,group)
   if(group.length>1&&k==='move')act('move')
   notify(formation+' · '+spacing[distance]+' · '+facing[heading]);return
  }
  board();return
 }
 if(a==='attack'||a==='move'){
  if(!readyFor(s,units(),a).length)return notify(missingRole[a])
  cancel();mode=a;canvas.style.cursor='crosshair'}
 if(a==='pause')pause()
 if(a==='freeze'){paused=!paused;bank=0}
 if(a==='speed'){let l=[.5,1,1.5,2,3];speed=l[(l.indexOf(speed)+1)%l.length]}
 if(a==='zoomIn'||a==='zoomOut')focus.zoom=clamp(focus.zoom*(a==='zoomIn'?.82:1.22),ui.cinema?2.9:8,ui.panorama?64:reach())
 refresh()
 }
 function escape(){if(document.getElementById('peopleDialog')?.open)return document.getElementById('peopleDialog').close();if(document.getElementById('relicJournal')?.open)return;if(ui.cinema){cinema();return}if(phone&&(!$('.pPocket').hidden||!special()&&!$('.missions').classList.contains('folded'))){foldPhone();return}if(navMap().classList.contains('largeMap')){closeChart();return}if(drawerMode||mode||ui.plan||roads||down)cancel();else if(heroes.open)heroes.show(false);else pause()}
 function key(e){
 ground.reset()
 if(document.getElementById('peopleDialog')?.open||document.getElementById('relicJournal')?.open)return
 if(e.target.matches?.('input,textarea,select,[contenteditable=true]')||e.altKey||e.metaKey)return
 let q=e.key.toLowerCase()
 if(drawerMode==='crew'||drawerMode==='ravens'&&q===' '&&e.target.matches?.('summary,button'))return
 if(q==='f7'&&!ui.cinema&&(!drawerMode||drawerMode==='kit'&&drawer.classList.contains('armory'))){
  e.preventDefault()
  if(!e.repeat){
   const trade=drawerMode==='kit'&&drawer.querySelector('[data-hoard-tab="trade"]')
   if(trade)trade.click()
   else shopOrder()
  }
  return
 }
 if(drawerMode==='kit')return
 if(q==='h'&&e.shiftKey&&!e.ctrlKey&&!ui.cinema&&!drawerMode){e.preventDefault();if(!e.repeat)act('heroBar');return}
 if(q==='f6'&&!ui.cinema&&!drawerMode){e.preventDefault();if(!e.repeat)act('focusSkill',e);return}
 if(e.repeat){if(q===' ')e.preventDefault();return}
 if(q==='f8'&&!drawerMode){e.preventDefault();cinema();return}
 if(ui.cinema&&!['w','a','s','d','arrowright','arrowleft','arrowup','arrowdown','e','q','p',' ','+','-'].includes(q))return
 if(q==='c'&&e.shiftKey&&!e.ctrlKey&&!ui.cinema&&(!drawerMode||drawerMode==='ramparts')){e.preventDefault();act('ramparts');return}
 if(drawerMode==='ramparts')return
 if(q==='u'&&e.shiftKey&&!e.ctrlKey&&!ui.cinema&&(!drawerMode||drawerMode==='strongholds')){e.preventDefault();act('strongholds');return}
 if(drawerMode==='strongholds')return
 if(q==='y'&&e.shiftKey&&!e.ctrlKey&&!ui.cinema){e.preventDefault();act('rangeGuide',e);return}
 if(drawerMode==='ranged')return
 if(q==='enter'&&e.shiftKey&&!e.ctrlKey&&!drawerMode&&!mode&&!ui.plan&&!roads&&!ui.cinema){
  const walls=selectedWalls(s,units())
  if(walls.length){e.preventDefault();act(walls.some(w=>w.advance)?'haltWall':'marchWall',e);return}
 }
 if(q==='z'&&e.shiftKey&&!e.ctrlKey&&!ui.cinema){e.preventDefault();act('shieldWall',e);return}
 if(drawerMode==='shieldWall')return
 if(drawerMode==='formation'&&q!=='z'||drawerMode==='norse'&&!(q==='k'&&e.shiftKey))return
 if(drawerMode==='court'&&!['l','k','c','h','b'].includes(q))return
 if(fullNav()&&e.shiftKey&&/^Digit[1-8]$/.test(e.code)&&!e.ctrlKey&&!ui.cinema&&(!drawerMode||drawerMode==='build')){
  e.preventDefault()
  if(drawerMode==='build'||!hud.querySelector('.eraBoard')?.offsetWidth){
   if(!drawerMode)menu('build')
   act('buildEra-'+e.code.at(-1),e)
  }else quickBuild.choose(+e.code.at(-1))
  return
 }
 if(q==='home'&&!drawerMode&&!ui.cinema){e.preventDefault();fitSelection();return}
 if(q===' '){e.preventDefault();act('freeze');return}
 if(e.ctrlKey&&q==='a'&&!ui.cinema&&(!drawerMode||drawerMode==='orders')){e.preventDefault();act('allArmy',e);return}
 if(e.ctrlKey&&!/^[1-9]$/.test(q))return
 keys.add(q)
 if(/^[1-9]$/.test(q)){e.preventDefault();act('squad-'+q,e);return}
 if(q==='t'&&e.shiftKey&&!ui.cinema){e.preventDefault();act('people',e);return}
 if(q==='x'&&e.shiftKey&&!ui.cinema){e.preventDefault();act('orders',e);return}
 if(q==='m'&&e.shiftKey){
  if(ui.horse){act('takehorse',e);return}
  const ready=units().filter(v=>!v.post&&canRide(items[v.def]))
  act(ready.length&&ready.every(v=>v.riding)?'dismount':'mount',e);return
 }
 if(q==='v'&&e.shiftKey&&volcano){act('volcano',e);return}
 if(q==='r'&&e.shiftKey&&!ui.plan&&!roads&&!drawerMode){e.preventDefault();act('relics',e);return}
 if(q==='g'&&e.shiftKey){act('wildlife',e);return}
 if(q==='f'&&e.shiftKey){act('douse',e);return}
 if(q==='o'&&e.shiftKey){
 if(!riverView)riverView={zoom:focus.zoom,angle:focus.angle,tilt:focus.tilt}
 const z=s.map.bridges[crossing]+(crossing===1?5:7),x=s.map.river(z)
 sel([]);Object.assign(focus,{x,z,zoom:12,angle:crossing===1?.12:Math.atan((s.map.river(z+3)-s.map.river(z-3))/6),tilt:crossing===1?.275:.34});dirty=true
 crossing=(crossing+1)%3;notify(phone?'Riverbank':'Riverbank · Shift + O for next view');return
 }
 if(q==='b'&&e.shiftKey){act('book');return}
 if(q==='p'&&e.shiftKey){act('supply');return}
 if(q==='h'&&e.shiftKey){
 cancel();riverView=null
 const yard=owned(s,p,(v,d)=>B.indexOf(d)>=58&&B.indexOf(d)<=63).sort((a,b)=>Math.abs(B.indexOf(items[a.def])-59)-Math.abs(B.indexOf(items[b.def])-59))[0]
 if(!yard){filter='Industry';menu('build');return}
 sel([yard]);Object.assign(focus,{x:yard.x+1,z:yard.z-.6,zoom:25.5,angle:1.1,tilt:.63});dirty=true;return
 }
 if(q==='k'&&e.shiftKey){act('norse');return}
 if(q==='l'&&e.shiftKey){act('lake');return}
 if(q==='j'&&e.shiftKey){act('ravens');return}
 if(q==='i'&&e.shiftKey){act('envoy');return}
 if(q==='j'){api.showCodex();return}
 if(q==='r'&&!ui.plan&&(!drawerMode||drawerMode==='build')){act(roads?'road-next':'road-earth');return}
 if(roads&&q==='backspace'){e.preventDefault();roads.action('new');return}
 if(roads&&q==='enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();roads.action('build');return}
 if(q==='r'&&ui.plan)return adjustPlan('rotatePlan')
 if(ui.plan&&!isFort(ui.plan)){
  if(q==='g'||q==='f')return adjustPlan(q==='g'?'snapPlan':'fitPlan')
  if(q==='enter'&&ui.point&&!down&&!phone){e.preventDefault();return commitLot(ui.point,e.shiftKey)}
 }
 if(/^f[1-5]$/.test(q))e.preventDefault()
 let a={f1:'hero',f2:'focus-0',f3:'focus-1',f4:'focus-2',f5:'focus-3',o:'river',n:'walls',i:'idle',v:'expand',u:'kit',y:'move',z:'form',l:'court',c:'council',k:'king',h:'base',b:'build',m:'age',f:'army',x:'stop',g:'workers',t:'attack',p:'freeze','+':'zoomIn','-':'zoomOut'}[q]
 if(a)act(a,e)
 dirty=true
 }
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()))
 const phoneInput=document.documentElement.classList.contains('phone')
 const direct=e=>phoneInput&&(e.pointerType==='touch'||e.pointerType==='pen')
 const fingers=new Map()
 let pair=null
 function dropDrag(){
   ground.reset();quickTap=null
   box.stop()
   if(down?.holdBox){mode='';refresh()}
   if(roads&&down?.roadBefore)roads.restore(down.roadBefore)
   // A second finger or interrupted touch must never finish a wall or submit an order.
   if(down?.direct&&down.plan===ui.plan&&ui.plan){
     ui.placed=down.wasPlaced;ui.start=down.start;ui.line=down.lineBefore;ui.point=down.pointBefore;ui.issue=down.issue
   }
   down=null;ui.rect=null;pointer=null;ui.hover=null;dirty=true
 }
 function blur(){keys.clear();dropDrag();fingers.clear();pair=null;dragMini=false}
 function pinchPose(){
   const [a,b]=fingers.values(),dx=b.x-a.x,dy=b.y-a.y
   return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,len:Math.max(20,Math.hypot(dx,dy)),angle:Math.atan2(dy,dx)}
 }
 function beginPair(){
   dropDrag();hideTip();lastSelect=0;lastDef=-1
   const pose=pinchPose(),world=scene.unproject(pose.x,pose.y)
   pair={pose,world,start:{...focus},pixels:scene.scale()*focus.zoom,rotation:0,prev:pose.angle,kind:'',moved:0}
 }
 function changePair(id){
   const g=pair,{pose,world,start}=g,t=pinchPose(),dx=t.x-pose.x,dy=t.y-pose.y
   const turn=t.angle-g.prev
   g.prev=t.angle
   if(t.len>24)g.rotation+=Math.atan2(Math.sin(turn),Math.cos(turn))
   // The two pointer moves arrive separately. Only lock the gesture once both
   // fingers moved, so a fast parallel slide isn't mistaken for a rotation.
   g.moved|=id===fingers.keys().next().value?1:2
   if(!g.kind&&g.moved===3){
     g.moved=0
     if(Math.abs(t.len-pose.len)>Math.max(8,pose.len*.065)||Math.abs(g.rotation)>.10)g.kind='pinch'
     else if(Math.abs(dy)>11&&Math.abs(dy)>Math.abs(dx)*1.3)g.kind='tilt'
   }
   const tilt=g.kind==='tilt',quiet=(d,slop)=>Math.sign(d)*Math.max(0,Math.abs(d)-slop)
   if(tilt){
     focus.tilt=clamp(start.tilt+quiet(dy,9)*1.65/Math.min(innerWidth,innerHeight),ui.panorama?.075:.262,1.34)
     focus.zoom=start.zoom;focus.angle=start.angle
   }else{
     focus.zoom=clamp(start.zoom*pose.len/(pose.len+quiet(t.len-pose.len,2)),ui.cinema?2.9:8,ui.panorama?64:reach())
     focus.angle=start.angle+quiet(g.rotation,.052)
   }
   if(ui.panorama){dirty=true;return}
   // Solve the camera position at the new scale and angles in one pass. The
   // previous frame's inverse projection is stale between animation frames.
   const px=focus.zoom/g.pixels,c=Math.cos(focus.angle),sn=Math.sin(focus.angle)
   const offset=(scene.ground(world.x,world.z)-.95)*Math.cos(focus.tilt)
   const x=((tilt?pose.x:t.x)-innerWidth/2)*px
   const z=(((tilt?pose.y:t.y)-innerHeight/2)*px+offset)/Math.sin(focus.tilt)
   focus.x=clamp(world.x-c*x-sn*z,.5,size-.5);focus.z=clamp(world.z+sn*x-c*z,.5,size-.5)
   dirty=true
 }
 function touchPick(x,y){
   const exact=scene.pick(x,y)
   if(isGroundDrop(exact)||exact?.kind==='u'||exact?.kind==='horse'||mode==='move')return exact
   // Keep precise wall and building hits. Extend a small unit's reach over
   // open ground, without turning a move near one's own army into a deselection.
   let best=exact,limit=exact?11:18
   const group=units()
   for(const v of s.things){
     if(v.kind!=='u'||v.hp<=0||(group.length&&own(v)&&mode!=='selectbox'&&!(quickTap?.id===v.id&&performance.now()-quickTap.time<380)))continue
     if(isReady(exact)&&!v.post)continue
     const q=scene.anchor(v,scene.heightOf(v)*.42),d=Math.hypot(q.x-x,q.y-y)
     if(d<limit){best=v;limit=d}
   }
   if(!best&&group.some(v=>items[v.def].civ))for(const v of [...s.wild,...s.nodes]){
     if(v.amount<=0)continue
     const q=scene.anchor(v,v.type==='wood'?1.5:.6),d=Math.hypot(q.x-x,q.y-y)
     if(d<limit){best=v;limit=d}
   }
   return best
 }
 function pan(x,y){
 if(ui.cinema){tracking=null;ui.lookHeight=1.35}
 let c=Math.cos(focus.angle),sn=Math.sin(focus.angle)
 focus.x=clamp(focus.x+x*c+y*sn,.5,size-.5);focus.z=clamp(focus.z-x*sn+y*c,.5,size-.5);dirty=true
 }
 function hover(x,y){
 pointer={x,y}
 if(ui.fitCursor&&Math.hypot(x-ui.fitCursor.x,y-ui.fitCursor.y)<=5)return
 ui.fitCursor=null
 let point=planPoint(scene.unproject(x,y));ui.point=point
 if(mode==='placeShield'){ui.hover=null;hideTip();dirty=true;return}
 if(roads){roads.hover(point);return}
 let t=ui.plan?null:scene.pick(x,y)
 const relicTip=relicHUD.hover(!mode&&!t&&!ui.plan?relicHUD.hit(point,x,y):null)
 if(mode==='loot')dirty=true
 if(mode==='move'||mode==='attack'){
  const group=units()
  ui.preview=t||group.length<2?null:arrange(s,group,point).map(([x,z])=>({x:clamp(point.x+x,.6,size-.6),z:clamp(point.z+z,.6,size-.6)}))
  dirty=true
 }
 if(t!==ui.hover)dirty=true
 ui.hover=t
 if(ui.plan){
 if(isFort(ui.plan)){fortPoint(point);return}
 dirty=true;ui.issue=placeReason(s,p,ui.plan,point.x,point.z,ui.angle);hideTip()
 }else if(t){
 if(t.village){
  const v=s.players[t.team]
  tipAt('<b>'+esc(v.name)+'</b> · Village market<br>'+esc(villageState(s,p,v)),x,y)
  canvas.style.cursor=mode?'crosshair':'pointer';return
 }
 if(isGroundDrop(t)){
  tipAt('<b>'+esc(t.hoard||'Dropped bag')+'</b> · '+remains(t,true)+'<br>Select to send a carrier or right-click with troops',x,y)
  canvas.style.cursor='pointer';return
 }
 if(t.kind==='horse'){
  tipAt('<b>Loose horse</b> · '+Math.ceil(t.hp)+' / '+t.max+' HP<br>Ride for free within 5 m · +10% attack<br>Right-click with a warrior to ride',x,y)
  canvas.style.cursor='pointer';return
 }
 let i=items[t.def],text=t.kind==='node'?'<b>'+(gameNames[t.species]||resourceNames[t.type])+'</b> · '+Math.ceil(t.amount)+' '+t.type+'<br>'+(t.species==='fish'?(s.w.winter?'Ice fishing · Workers only':'Fish from shore or send a fishing boat'):'Right-click with workers to gather'):t.kind==='corpse'?'Fallen '+esc(t.nickname||i.title)+' · '+remains(t,true):'<b>'+esc(t.nickname||i.title)+'</b> · '+esc(s.players[t.team].nation)+'<br>'+Math.ceil(t.hp)+' / '+Math.round(t.max)+' HP'
 if(t.kind==='u'&&t.atk>0&&!i.civ&&!i.ship&&!i.siege&&(s.w.rain||s.w.winter)){
  const protection=shelter(s,t)
  text+='<br>'+(protection?protection+' shelter':t.exposure?t.exposure.kind+' illness · '+t.exposure.remaining+'s':'Outside shelter')
 }
 if(t.kind==='node'&&t.type!=='food'){
  const crew=people().filter(v=>atSite(v,t)).length
  text+='<br>'+crew+' assigned · '+siteRate(t,s.time).toFixed(2)+'/s of 0.50/s shared'
 }
 if(north[modelKey(t)]&&t.hp>0)text+='<br>'+esc(north[modelKey(t)].description)
 else if(s.players[t.team]?.stronghold&&t.hp>0)text+='<br>'+esc(s.players[t.team].name)+' · Stronghold · Shift + U'
 else if(clans.includes(s.players[t.team])&&t.hp>0)text+='<br>'+esc(s.players[t.team].name)+' · Select for diplomacy'
 else if(t.team<0&&t.hp>0)text+='<br>'+esc(t.hired?[t.skill,t.superSkill].filter(Boolean).join(' · '):status(s,s.players[t.team])+' · Select for diplomacy')
 if(t.kind==='b'&&t.team===0&&!modelKey(t))text+='<br>'+esc(describe(i))
 if(isRefuge(t)&&own(t)&&!t.site)text+=t.sheltering?'<br>Ruler sheltered · Select Leave to return to the field':'<br>Select Shelter to call your ruler here'
 if(isReady(t)&&stonePart(i))text+='<br>'+Number(span(t).toFixed(1))+' m · +3 m reach · −25% ranged · −50% siege'
 if(isReady(t)&&hasSpringald(t))text+='<br>Springald · 60 damage · 16 m · 3.9 s'
 if(isReady(t))text+='<br>'+garrison(s,t).length+' / '+wallCapacity(t)+' posted'+(isGate(i)?t.locked?' · Locked':t.holdOpen?' · Open':' · Automatic':'')
 if(t.kind==='u'&&t.horseHp>0)text+='<br>Horse '+Math.ceil(t.horseHp)+' / '+HORSE_HP+' HP · '+(t.riding?'Mounted · +10% attack':'On foot')
 if(t.kind==='b'&&own(t)&&(i===B[29]||isBatterySite(t)))text+='<br>'+(t.bastion?'Round bastion · ':'')+(t.emplacement?emplacementLabel(t)+' · ':'')+'Ramparts · Shift + C'
 if(onDeck(t))text+=stonePart(items[s.index.get(t.wallAt)?.def])?'<br>Stone cover · −25% ranged · −50% siege':'<br>Timber cover · −15% ranged'
 else if(t.post)text+='<br>Moving to wall duty'
 if(fieldInfo(s,t))text+='<br>'+fieldInfo(s,t)
 if(exposed(s.map,t))text+='<br>Inside the ' + volcano.r + ' m lava zone'
 if(t.kind==='u'){
  const hint=rankHint(t),d=rangedSkill(i,t)
  if(hint)text+='<br>'+esc(hint)
  if(d)text+='<br>'+esc(d.name)+' · '+(t.aimUntil>s.time?'Active '+Math.ceil(t.aimUntil-s.time)+' s':t.aimReady>s.time?'Ready in '+Math.ceil(t.aimReady-s.time)+' s':'Ready')
  if(t.aimBurnUntil>s.time)text+='<br>Burning · '+Math.ceil(t.aimBurnUntil-s.time)+' s'
  if(t.pinnedUntil>s.time)text+='<br>Pinned · −35% speed · '+Math.ceil(t.pinnedUntil-s.time)+' s'
  text+=unitRelicHint(s,t)
 }
 tipAt(text,x,y)
 }else if(relicTip)tipAt(relicTip,x,y)
 else hideTip()
 canvas.style.cursor=mode||ui.plan?'crosshair':t?(t.team&&units().length?'crosshair':'pointer'):relicTip?'pointer':'default'
 }
 function miniEvent(e){
 const point=chartPoint(mini,e,mapAngle,crop),side=point.side
 const v={x:clamp(point.x,1,size-1),z:clamp(point.z,1,size-1)}
 if(mode==='placeShield')return postWall(v)
 if(prompts[mode]){
   if(mode==='loot')return command('loot',v)
   return notify('Choose the target on the battlefield')
 }
 if(e.type==='pointerdown'&&!mode)relicHUD.miniDown(v,e,side,navMap().classList.contains('largeMap'))
 if(e.button===2||mode&&mode!=='selectbox'){
 let target=s.things.find(q=>q.kind==='b'&&q.team&&q.hp>0&&dist(q,v)<q.r+2)
 if(units().length)rally(mode==='move'?v:target||v,mode!=='move');else notify('Select an army first')
 }else {focus.x=v.x;focus.z=v.z;dirty=true}
 }
 if(quickBuild)on(hud,'contextmenu',e=>{
  const slot=e.target.closest('.planSlot')
  if(!slot||!slot.dataset.act.startsWith('planSlot-'))return
  e.preventDefault()
  const i=items[+slot.dataset.act.split('-')[1]],v=quickBuild.locate(i)
  if(v){sel([v]);jump(v)}
  else act('bookitem-'+i.id,e)
 })
 on($('#teams'),'contextmenu',e=>{const btn=e.target.closest('.squad');if(btn){e.preventDefault();delete groups[btn.dataset.act.split('-')[1]];refresh();hideTip()}})
 on(mini,'contextmenu',e=>e.preventDefault())
 on(mini,'wheel',e=>{
   if(locked||!chartOpen()||!e.deltaY)return
   e.preventDefault();scaleChart(clamp(crop.scale*(e.deltaY<0?2:.5),1,4))
 },{passive:false})
 on(mini,'pointerdown',e=>{
   if(locked||direct(e)&&!e.isPrimary)return
   if(drawerMode){cancel();return}
   dragMini=e.button===0&&(!mode||mode==='selectbox')?e.pointerId:false
   mapDown={x:e.clientX,y:e.clientY};mini.setPointerCapture(e.pointerId);miniEvent(e)
 })
 on(mini,'pointermove',e=>{if(!locked&&dragMini===e.pointerId)miniEvent(e)})
 on(mini,'pointerup',e=>{
   const site=relicHUD.miniUp(e)
   if(holds.length&&!locked&&!mode&&!drawerMode&&dragMini===e.pointerId&&mapDown&&Math.hypot(mapDown.x-e.clientX,mapDown.y-e.clientY)<8){
    const q=chartPoint(mini,e,mapAngle,crop),radius=(chartOpen()?14:7.5)*size/q.side
    const pins=holds.concat(villages.filter(v=>chartOpen()||!holds.some(c=>dist(c,v)<13*size/q.side)))
    const pin=pins.filter(v=>dist(q,v)<=radius).sort((a,b)=>dist(q,a)-dist(q,b))[0]
    if(pin){tappedShop=direct(e);dragMini=false;mapDown=null;act('strongholds-'+(-(pin.castleId??pin.id)));return}
   }
   if(site&&!locked&&!mode&&!drawerMode){viewRelic(site);return}
   if(dragMini===e.pointerId&&chartOpen()){
    if(mapDown&&Math.hypot(mapDown.x-e.clientX,mapDown.y-e.clientY)<8)closeChart()
    else dirty=true
   }
 })
 for(const name of ['pointerup','pointercancel','lostpointercapture'])on(mini,name,e=>{if(dragMini===e.pointerId){dragMini=false;mapDown=null;dirty=true}})
 on(canvas,'contextmenu',e=>e.preventDefault())
 on(canvas,'wheel',e=>{
 e.preventDefault();if(locked)return
 ground.reset()
 if(e.shiftKey)focus.tilt=clamp(focus.tilt+e.deltaY*.001,ui.panorama?.075:.262,1.34)
 else{
 let a=scene.unproject(e.clientX,e.clientY),old=focus.zoom
 focus.zoom=clamp(old*Math.exp(clamp(e.deltaY*.0011,-.28,.28)),ui.cinema?2.9:8,ui.panorama?64:reach())
 let v=ui.panorama?0:1-focus.zoom/old;focus.x=clamp(focus.x+(a.x-focus.x)*v,1,size-1);focus.z=clamp(focus.z+(a.z-focus.z)*v,1,size-1)
 }
 dirty=true;hideTip()
 },{passive:false})
 on(document,'pointerdown',e=>{
   if(e.target!==canvas||!direct(e)||e.button!==0)ground.reset()
   if(e.target!==canvas)quickTap=null
   if(direct(e)&&e.target!==canvas&&fingers.size)blur()
 },{capture:true})
 on(canvas,'pointerdown',e=>{
 e.preventDefault();if(locked)return
 let x=e.clientX,y=e.clientY
 if(drawerMode){cancel();return}
 if(e.button===2&&(ui.plan||mode||roads)){cancel();return}
 if(direct(e)&&!e.isPrimary&&!fingers.size)return
 canvas.setPointerCapture(e.pointerId)
 if(direct(e)){
   fingers.set(e.pointerId,{x,y})
   if(fingers.size>1){if(fingers.size===2)beginPair();return}
 }
 down={id:e.pointerId,x,y,px:x,py:y,at:e.timeStamp,button:e.button,touch:e.pointerType==='touch'||direct(e),pan:ui.cinema||e.button===1||e.altKey,
   direct:direct(e),wasPlaced:ui.placed,roadBefore:roads?.snapshot(),plan:ui.plan,start:ui.start,lineBefore:ui.line,pointBefore:ui.point,issue:ui.issue}
 if(down.direct&&down.button===0&&!down.pan&&!mode&&!ui.plan&&!roads)ground.press(x,y,e.timeStamp)
 else ground.reset()
 if(fullTouch()&&down.direct&&!roads&&!ui.plan&&!mode&&!down.pan&&down.button===0){
   const held=down
   box.begin(held,()=>{
    if(down!==held||locked||roads||ui.plan||mode||!fullTouch())return
    ground.reset();held.holdBox=true;mode='selectbox';lastSelect=0;lastDef=-1;refresh()
   })
 }
 if(fullTouch()&&down.direct&&ui.plan&&ui.placed&&ui.point&&!isLine(ui.plan)){
   const q=scene.project(ui.point.x,ui.point.z)
   down.slide=Math.hypot(x-q.x,y-q.y)<38
 }
 if(!fullTouch()&&down.direct&&ui.plan){
   ui.point=planPoint(scene.unproject(x,y));dirty=true
   if(isFort(ui.plan))fortPoint(ui.point)
 }
 hideTip()
 })
 on(canvas,'pointermove',e=>{
 if(locked)return
 let x=e.clientX,y=e.clientY
 if(direct(e)){
   if(!fingers.has(e.pointerId))return
   fingers.set(e.pointerId,{x,y})
   if(pair){if(fingers.size===2)changePair(e.pointerId);return}
   if(!down)return
 }
 if(!down){if(!ui.cinema&&!(fullTouch()&&ui.plan))hover(x,y);return}
 let d=down
 if(d.id!==e.pointerId)return
 if(Math.hypot(x-d.x,y-d.y)>(d.direct?9:5))d.drag=true
 if(d.drag){
 ground.reset();box.stop()
 if(roads&&!d.pan&&d.button===0){
   roads.drag(scene.unproject(d.x,d.y),scene.unproject(x,y));return
 }
 if(isLine(ui.plan)&&!d.pan&&d.button===0){
 if(!ui.start)ui.start=fortPoint(scene.unproject(d.x,d.y)).a
 fortPoint(scene.unproject(x,y));d.line=true;return
 }
 if(d.slide&&ui.plan){
  const pt=scene.unproject(x,y)
  if(isFort(ui.plan))fortPoint(pt);else ui.point=planPoint(pt)
  refresh();return
 }
 if(d.pan||d.button===2||d.touch&&mode!=='selectbox'){
 if(!fullTouch()&&d.direct&&ui.plan){ui.point=null;ui.line=null;ui.issue=''}
 if(d.button===2){focus.angle-=(x-d.px)*.007;focus.tilt=clamp(focus.tilt+(y-d.py)*.004,ui.panorama?.075:.262,1.34)}
 else pan((d.px-x)/scene.scale(),(d.py-y)/scene.scale()/Math.sin(focus.tilt))
 }else if(!ui.plan)ui.rect={x:d.x,y:d.y,x2:x,y2:y}
 d.px=x;d.py=y;dirty=true
 }
 })
 on(canvas,'pointerleave',e=>{if(direct(e)||fullTouch()&&ui.plan)return;hideTip();relicHUD.hover(null);ui.hover=null;pointer=null;ui.point=null;ui.preview=null;dirty=true})
 on(canvas,'pointercancel',blur)
 on(canvas,'lostpointercapture',e=>{if(fingers.has(e.pointerId))blur()})
 // Touch browsers can retarget the trailing click to the newly opened
 // drawer. Never let a tap on the building also dispatch a visitor or buy
 // an item. A fresh pointer press or keyboard activation is always valid.
 let tappedShop=false
 on(drawer,'pointerdown',()=>{tappedShop=false},{capture:true})
 on(drawer,'click',e=>{
  if(tappedShop&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
  tappedShop=false
 },{capture:true})
 on(canvas,'pointerup',e=>{
 if(direct(e)){
   fingers.delete(e.pointerId)
   if(pair){
     if(fingers.size===2)beginPair()
     else if(fingers.size<2)pair=null
     return
   }
 }
 if(locked||!down||down.id!==e.pointerId)return
 let d=down,x=e.clientX,y=e.clientY
 box.stop();down=null;dirty=true
 if(d.drag||d.pan||d.holdBox){ground.reset();quickTap=null}
 if(d.holdBox&&!d.drag)return
 if(ui.cinema){if(!d.drag&&d.button===0)cinema();return}
 if(d.drag&&ui.rect){
 const l=owned(s,p,u=>{
 if(u.kind!=='u'||u.hidden)return false
 let t=scene.anchor(u,scene.heightOf(u)*.42)
 return (t.x-x)*(t.x-d.x)<=0&&(t.y-y)*(t.y-d.y)<=0
 })
 selectGroup(l,e.shiftKey,false);return
 }
 if(roads&&!d.pan&&d.button===0){
   roads.choose(scene.unproject(x,y),d.direct);return
 }
 if(fullTouch()&&ui.plan&&(d.line||d.slide||!d.drag&&!d.pan)){
   const point=scene.unproject(x,y)
   if(isLine(ui.plan)&&!ui.start){
    ui.start=fortPoint(point).a;ui.placed=false
   }else{
    if(isFort(ui.plan))fortPoint(point)
    else ui.point=planPoint(point)
    ui.placed=true
   }
   refresh();return
 }
 if(d.line&&isLine(ui.plan)){finishLine(scene.unproject(x,y),e.shiftKey);return}
 if(d.pan||d.drag)return
 let point=scene.unproject(x,y),t=d.direct?touchPick(x,y):scene.pick(x,y),right=d.button===2
 const repeat=quickTap&&d.direct===quickTap.direct&&d.at-quickTap.time<380
 // A walking unit can uncover another target between taps. Keep the
 // original soldier under the finger for this short sequence only.
 if(d.direct&&repeat&&!mode&&!ui.plan&&!right&&!e.shiftKey&&Math.hypot(x-quickTap.x,y-quickTap.y)<=14){
  const first=s.index.get(quickTap.id)
  if(own(first)&&first.kind==='u'&&!first.hidden&&!first.embarked&&
     (first.x!==quickTap.wx||first.z!==quickTap.wz||first.action==='walk'||first.action==='climb'))t=first
 }
 if(d.direct&&!right&&!mode&&!ui.plan&&(!t||t.kind==='u'&&ground.completesStop(x,y))&&units().length){
  quickTap=null;lastSelect=0;lastDef=-1
  if(e.timeStamp-d.at>400)return ground.reset()
  return ground.release(x,y,e.timeStamp,point)
 }
 ground.reset()
 // A double tap may have selected the whole nearby cohort. The third
 // tap deliberately addresses only the unit underneath the pointer.
 if(!mode&&!ui.plan&&!right&&!e.shiftKey&&own(t)&&t.kind==='u'){
  quickTap={id:t.id,x,y,wx:t.x,wz:t.z,direct:d.direct,time:e.timeStamp,count:repeat&&quickTap.id===t.id?quickTap.count+1:1}
  if(quickTap.count===3)return stopSelection([t])
 }else quickTap=null
 if(mode==='placeShield')return postWall(point)
 if(mode==='selectbox'){selectGroup(own(t)&&t.kind==='u'?[t]:[],fullTouch()&&e.shiftKey,true);return}
 if(ui.plan){
 if(isFort(ui.plan)){finishLine(point,e.shiftKey);return}
 const fitted=ui.fitCursor&&Math.hypot(x-ui.fitCursor.x,y-ui.fitCursor.y)<=5
 return commitLot(fitted?ui.point:planPoint(point),e.shiftKey)
 }
 const l=units()
 if(prompts[mode])return command(mode,mode==='loot'?(isGroundDrop(t)||t?.kind==='corpse'?t:point):t)
 if(!t&&!mode&&!right&&(!d.touch||!l.length)){
  const site=relicHUD.hit(point,x,y)
  if(site){viewRelic(site);return}
 }
 if(!mode&&isGroundDrop(t)){
  if((right||d.touch)&&l.length)rally(t,false,l)
  else sel([t])
  return
 }
 if(t?.kind==='horse'){
  const rider=nearestRider(t,l)
  if(!mode&&rider&&(right||d.touch)){takeHorse(t,rider);return}
  if(!mode&&(!right||!l.length)){sel([t]);return}
  t=null
 }
 if(!mode&&t?.kind==='ruin'&&t.team===0){sel([t]);return}
 if(!mode&&t?.village){
  tappedShop=d.touch;act('strongholds-'+(-s.players[t.team].castleId));return
 }
 if(!mode&&!right&&t?.stronghold&&t.hp>0&&(!d.touch||!l.length)){
  tappedShop=d.touch;act('strongholds-'+(-t.team));return
 }
 if(!mode&&d.touch&&l.length===1&&l[0].royal&&own(t)&&isRefuge(t)&&!t.site){
  rally(t,false,l);return
 }
 if(!mode&&openShop(s,p,t)&&t.hp>=t.max&&!t.burn){
  tappedShop=d.touch
  const group=l.filter(v=>shopper(s,p,v))
  if((right||d.touch)&&group.length){
   if(group.length===1)sendBuyer(group[0],t)
   else chooseBuyer(t,group)
  }else chooseBuyer(t)
  return
 }
 if(d.direct&&!mode&&own(t)&&t.kind==='b'&&(t.site||t.up||t.burn>0||t.hp<t.max)){
   const crew=l.filter(u=>items[u.def].civ&&!items[u.def].ship)
   if(crew.length){rally(t,false,crew);return}
   sel([t]);return
 }
 if(right||mode||d.touch&&l.length&&(!own(t)||isReady(t))){
 if(l.length){
 let target=mode==='move'?point:t||point
 if(t?.post&&own(t)&&l.some(foot)&&!mode)target=s.index.get(t.post)||t
 if(target.x<0||target.z<0||target.x>size||target.z>size)return notify('Outside the realm')
 rally(target,mode==='attack')
 }else if(own(ui.sel[0])&&ui.sel[0].kind==='b'){order(s,selected(),point);notify('Rally point set')}
 else if(t)sel([t])
 else sel([])
 return
 }
 if(e.shiftKey&&own(t)&&t.kind==='u'){sel(l.includes(t)?l.filter(u=>u!==t):[...l,t]);return}
 if(t&&own(t)&&t.kind==='u'&&performance.now()-lastSelect<340&&lastDef===t.def)sel(owned(s,p,u=>u.def===t.def&&dist(t,u)<25))
 else sel(t?[t]:[])
 lastSelect=performance.now();lastDef=t?.def
 })
 on(window,'resize',()=>{
   if(fingers.size)blur()
   refit()
   if(!ui.cinema)focus.zoom=Math.min(reach(),focus.zoom)
 })
 function panKeys(dt){
 let axis=(a,b)=>Number(keys.has(a)||keys.has(b))
 let x=axis('d','arrowright')-axis('a','arrowleft'),y=axis('s','arrowdown')-axis('w','arrowup'),spin=Number(keys.has('e'))-Number(keys.has('q'))
 if(x||y)pan(x*focus.zoom*dt,y*focus.zoom*dt)
 if(spin){focus.angle+=spin*dt*1.6;dirty=true}
 if((ui.plan&&!fullTouch()||roads)&&pointer&&!down&&(x||y||spin))hover(pointer.x,pointer.y)
 }
 let nextFrame=0
 let lastChime=s.lastOmen?.at||0,lastPaint=0,clang=0,crash=0,crossing=1,riverView=null
 function loop(now){
 if(dead)return
 if(document.getElementById('peopleDialog')?.open||document.getElementById('relicJournal')?.open){
  prev=now;frame=requestAnimationFrame(loop);return
 }
 if(phone&&!locked){
  // Carry the fractional interval across refreshes on 90 and 120 Hz panels.
  const interval=1000/frameGoal(prefs)
  if(!dirty&&now<nextFrame-1){frame=requestAnimationFrame(loop);return}
  nextFrame=(Math.abs(now-nextFrame)<interval&&!dirty?nextFrame:now)+interval
 }
 // A frame queued before a slow load or resume can predate the unlock.
 let dt=clamp((now-prev)/1000,0,.48);prev=now
 if(!locked){
 if(!s.result)endingShown=false
 if(!drawerMode)panKeys(Math.min(dt,.13))
 if(!paused&&!s.result&&!p.split&&!drawerMode){
 bank+=dt*speed*(speed===1?.7:.5)
 // Consume receipts before the next simulation tick. A changed order,
 // death or shop lost to a projectile on the arrival tick voids the visit.
 while((bank>=.1||s.shopArrivals?.length)&&!drawerMode){
  if(s.shopArrivals?.length){
   const {buyer,shop}=s.shopArrivals.shift()
   if(enterShop(s.index.get(buyer),s.index.get(shop))){bank=0;break}
   continue
  }
  step(s);bank-=.1;dirty=true
  if(s.lastTrade?.tick===s.tick){notify(s.lastTrade.report);sound('exchange')}
  if(s.result||p.split)break
 }
 }
 if((scene.smooth||now-lastPaint>=33)&&!paused&&!drawerMode&&!s.result)dirty=true
 ui.blend=clamp(bank*10,0,1)
 if(!dead&&dirty){
 if(ui.cinema)trackCamera()
 lastPaint=now;scene.draw(ui);if(!ui.cinema){relicHUD.mark();markLegends(s,scene,canvas,ui.sel);markShieldWalls(s,scene,canvas,ui.sel,mode==='placeShield'?ui.point:null,shieldDraft);if(mode==='loot')markSweep(s,scene,canvas,isGroundDrop(ui.hover)||ui.hover?.kind==='corpse'?ui.hover:ui.point);drawMap()}dirty=false
 if(s.lastOmen?.at>lastChime){lastChime=s.lastOmen.at;sound(s.lastOmen.positive?'blessing':'curse')}
 if(s.gateSound?.t>clang){clang=s.gateSound.t;if(dist(s.gateSound,focus)<focus.zoom)sound('gate')}
 if(s.breach?.t>crash){crash=s.breach.t;if(dist(s.breach,focus)<focus.zoom*1.35)sound('breach')}
 if(s.time!==lastRain){
 lastRain=s.time
 const riverDistance=Math.abs(focus.x-s.map.river(focus.z))-s.map.half(focus.z)
 let water=1-clamp(riverDistance/18,0,1),flame=0
 for(let v of s.things)if((v.kind==='b'&&!v.site&&v.burn>0||v.kind==='ruin'&&s.time-v.at<14))flame=Math.max(flame,1-dist(v,focus)/30)
 for(const peak of peaks)flame=Math.max(flame,(.22+.78*eruption(s).heat)*(1-dist(peak,focus)/32))
 ambience(s.w,water,flame)
 }
 // Only simulation steps can trigger battle sounds. Panning, paused UI
 // changes and extra draw frames must not replay lingering projectiles.
 if(s.time!==lastAttack){
  if(!paused&&!s.result&&!p.split&&!drawerMode&&prefs.sound!==false)sound('battle',s,focus,lastAttack,items)
  lastAttack=s.time
 }
 }
 if(!ui.cinema&&now-lastUI>=165){hudUpdate();lastUI=now}
 if(s.result&&!endingShown){endingShown=true;ending()}
 if(!s.result&&p.split&&!hasSplit){hasSplit=true;split()}
 if(!p.split)hasSplit=false
 }
 frame=requestAnimationFrame(loop)
 }
 hudUpdate()
 if(s.cfg.defences==='citadel'||!isReady(front)&&!outbreak)frameLots()
 scene.draw(ui);relicHUD.mark();markLegends(s,scene,canvas,ui.sel);markShieldWalls(s,scene,canvas,ui.sel,mode==='placeShield'?ui.point:null,shieldDraft);drawMap();prev=performance.now();frame=requestAnimationFrame(loop)
 if(scene.renderer==='Compatibility')notify('Compatibility mode · 2D map')
 return {s,act,key,escape,blur,lock(v){locked=v;foldPhone();blur();hideTip();if(v)closeDrawer();else{if(preferenceSpeed!==+prefs.speed){preferenceSpeed=+prefs.speed;speed=preferenceSpeed}refresh()}prev=performance.now()},syncNavigation,dispose(){hud.style.removeProperty("visibility");dead=true;cancelAnimationFrame(frame);abort.abort();scene.dispose();hud.innerHTML='';closeDrawer();sound('clear')}}
}
