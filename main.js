import {exitGame} from './exit-game.js'
import {missionResult} from './victory.js'
import {RADIUS} from './caldera.js'
import {phone,phoneInput,nextNavigation} from './phone.js'
import {fieldGuide} from './phone-guide.js'
import {items,eras,nations,roman,by,all,maps,modes,goal,passive} from './world.js'
import {attach,start,saveData,lineage} from './sim.js'
import {$,esc,button,round,field,options,crest,edges,ico,badge,timeStr} from './ui.js'
import {percent,musicPercent} from './mix.js'
import {sound,setMix,setMusicLevel,chooseMusic,clearMusic,musicInfo} from './sound.js'
import {setMusicLoop,playMusic} from './music.js'
import {company,member} from './company.js'
import {openGallery} from './gallery.js'
import {openLibrary} from './library.js'
import {battle} from './battle.js'
const read=k=>{try{return localStorage.getItem('epoch-'+k)}catch{}},write=(k,v)=>{try{localStorage.setItem('epoch-'+k,v);return true}catch{return false}}
let settings={music:'soft',musicLoop:true,architecture:'byzantine',navigation:'full',zoomSide:'right',tapMode:'direct',sound:true,quality:'auto',frameRate:'auto',resolution:'adaptive',motion:'full',effects:true,speed:1,...JSON.parse(read('prefs')||'{}')}
settings.masterVolume=percent(settings.masterVolume)
settings.sfxVolume=percent(settings.sfxVolume)
settings.music=musicPercent(settings.music)
settings.lastVolume=musicPercent(settings.lastVolume)||50
settings.musicPaused=!!settings.musicPaused
setMix(settings.masterVolume,settings.sfxVolume)
setMusicLevel(settings.musicPaused?0:settings.music)
setMusicLoop(settings.musicLoop)
import {openAtlas} from './atlas.js'
import {rulerSetup} from './court.js'
import {openHeraldry,shield} from './heraldry.js'
let cfg={starveLeaders:false,royalStyle:'random',doctrine:'auto',vikingCount:'auto',strongholdCount:'auto',strongholdHP:'random',strongholdStyle:'random',volcanoCount:'auto',mapScale:1,defences:'citadel',realm:'city',front:'0',nation:'France',rival:'Random',foes:1,era:1,biome:'crag',level:1,mode:'conquest',seed:574,...JSON.parse(read('setup')||'{}')}
let screen=$('#screen'),veil=$('#veil'),toast=$('#toast'),tip=$('#tip'),sky=$('#sky'),position='home',overlay='',game=null,timer,cleanup=null,lastTip,save=read('save'),started=false
let optionsBack=''
const prefs=()=>write('prefs',JSON.stringify(settings))
function applyNavigation(){
 const full=settings.navigation!=='short'
 document.documentElement.dataset.navigation=full?'full':'short'
 document.documentElement.classList.toggle('special',phone&&settings.navigation==='special')
 game?.syncNavigation()
 for(const id of ['zoomSide','tapMode']){
  const input=$('#'+id)
  if(input)input.closest('.setting').hidden=!full
 }
}
function toggleNavigation(){
 settings.navigation=nextNavigation(settings.navigation)
 prefs();applyNavigation()
 notify(settings.navigation.replace(/^./,ch=>ch.toUpperCase())+' navigation')
}
applyNavigation()
function notify(t){toast.textContent=t;toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,2250)}
function hideTip(){tip.hidden=true;lastTip=null}
function tipAt(q,x,y){if(!q){hideTip();return}
 if(lastTip!==q){tip.innerHTML=q;tip.hidden=false;lastTip=q}
 let h=tip.offsetHeight,w=tip.offsetWidth
 tip.style.left=Math.max(5,Math.min(innerWidth-w-7,x+15))+'px';tip.style.top=Math.max(6,y+h+24>innerHeight?y-h-14:y+19)+'px'
}
if(phone){
 phoneInput(tipAt,hideTip)
 if(navigator.userAgent.includes('EpochsAndroid/'))document.documentElement.classList.add('appView')
 // The Android back gesture dismisses the active screen before leaving the game.
 window.epochBack=()=>{
  if(overlay)back()
  else if(position==='lobby')home()
  else if(game)game.escape()
  else return false
  return true
 }
}
document.addEventListener('pointermove',e=>{if(phone&&e.pointerType!=='mouse')return;let b=e.target.closest('[data-tip]');if(!b&&e.target.id==='layer')return;tipAt(b?.dataset.tip,e.clientX,e.clientY)})
document.addEventListener('pointerdown',e=>{hideTip();if(!started&&settings.sound&&!e.target?.closest?.('#trackToggle')){sound('on');started=true}},{capture:true})
document.addEventListener('pointerleave',hideTip)
$('#sparks').innerHTML=Array.from({length:42},(_,i)=>'<i style="left:'+Math.random()*91+'%;animation-delay:-'+Math.random()*22+'s;animation-duration:'+(7+Math.random()*12)+'s"></i>').join('')
function home(){
 if(phone&&game){write('checkpoint','');save=read('save')}
 position='home';close();if(game){game.dispose();game=null}
 $('#battle').hidden=true;sky.hidden=false;screen.hidden=false
 screen.innerHTML=edges+'<main class="home">'+crest()+'<h1 class="masthead" aria-label="Empire Skirmish"><div class="shine">EMPIRE</div><div class="of">'+ico('battle')+'</div><div class="shine last">SKIRMISH</div></h1><nav class="menu">'+
 (save?button('resumeSave',ico('play')+'Continue','primary')+button('lobby',ico('battle')+'New Skirmish','menulink'):button('lobby',ico('battle')+'New Skirmish','primary'))+
 button('portrait',ico('shield')+'Ruler &amp; arms','menulink')+button('codex',ico('book')+'Element Codex','menulink')+button('help',ico('guide')+'How to Play','menulink')+button('settings',ico('setting')+'Settings','menulink')+button('quit',ico('quit')+'Quit game','menulink')+'</nav></main>'+button('gallery',ico('shield')+'3D Gallery','modelButton','Inspect heroes, troops and buildings')+'<div class="utilities">'+(document.querySelector('#battleFilm')?round('film','play','Play the field film'):'')+round('music',settings.sound?'sound':'mute',settings.sound?'Mute sound':'Enable sound')+round('full','fullscreen','Toggle fullscreen')+'</div>'
}
const numbered=(arr,start=0)=>Object.fromEntries(arr.map((name,i)=>[i+start,name]))
function lobby(){
 cfg.seed=Math.floor(Math.random()*80000)+12;cfg.layout=2;cfg.volcanoLayout=2;cfg.waterLayout=1
 position='lobby'
 screen.innerHTML='<div class="cover"><main class="panel lobby"><div class="ornate">Epochs of Empire</div><h1>New skirmish</h1><div class="lobby-grid"><section><h2>Player nation</h2><div class="nation-grid">'+nations.map((n,j)=>button('nation-'+j,badge(n)+n,'nation')).join('')+'</div><div class="choice" id="choice"></div><div id="rulerSetup"></div></section><section class="setup"><h2>Match settings</h2>'+
 '<div class="setting landscape"><label for="biome">Landscape</label><div><select id="biome">'+options(maps,cfg.biome)+'</select>'+button('atlas',ico('guide')+' Maps','','Browse all ten battlefields')+'</div></div>'+field('mapScale','Map size',{1:'1×  ·  144 × 144 m',2:'2×  ·  288 × 288 m',3:'3×  ·  432 × 432 m',5:'5×  ·  720 × 720 m',10:'10×  ·  1440 × 1440 m'},cfg.mapScale||1)+
 field('volcanoCount','Volcanoes',{0:'None',1:'1 volcano',2:'2 volcanoes',3:'3 volcanoes',4:'4 volcanoes',auto:'Automatic'},cfg.volcanoCount)+'<div id="mapNote" hidden aria-live="polite"></div>'+
 field('vikingCount','Viking tribes',{0:'None',1:'1 tribe',2:'2 tribes',3:'3 tribes',4:'4 tribes',auto:'Automatic · 1 tribe'},cfg.vikingCount)+
 field('strongholdCount','Strongholds',{0:'None',1:'1 stronghold',2:'2 strongholds',3:'3 strongholds',4:'4 strongholds',auto:'Automatic · Map size'},cfg.strongholdCount)+
 field('strongholdStyle','Castle style',{random:'Random',0:'Ivory Crown',1:'Ironwatch',2:'Whitecross',3:'Obsidian Spire'},cfg.strongholdStyle)+
 field('strongholdHP','Stronghold HP',{random:'Random · 25k–50k',...Object.fromEntries(Array.from({length:26},(_,j)=>[(25+j)*1000,(25+j)+',000 HP']))},cfg.strongholdHP)+'<div class="shMapNote" id="shMapNote" aria-live="polite"></div>'+
 field('mode','Game mode',modes,cfg.mode)+field('realm','Starting rank',{city:'City lord',kingdom:'Kingdom ruler'},cfg.realm||'city')+field('foes','Computer opponents',numbered(['1 opponent','2 opponents','3 opponents'],1),cfg.foes)+field('rival','First rival',{},cfg.rival)+field('doctrine','First commander',{auto:'Varied command',caesar:'Caesar · Flank',napoleon:'Napoleon · Siege'},cfg.doctrine)+field('level','AI skill',numbered(['Easy · Cadet','Standard · Captain','Hard · Marshal']),cfg.level)+field('defences','Opening scenario',{citadel:'Castle town',stone:'Stone ramparts',timber:'Timber stockade',siege:'Siege at the gate',fire:'Village fire',none:'Open settlement'},cfg.defences)+field('era','Starting era',numbered(eras.map((n,i)=>roman[i+1]+' · '+n),1),cfg.era)+field('front','Opening weather',{0:'Spring · Sun',60:'Spring · Rain',209:'Summer · Drought',276:'Autumn · Wind',324:'Autumn · Storm',365:'Autumn · Fog',412:'Winter · Snow',486:'Winter · Blizzard'},cfg.front)+
 field('starveLeaders','Hero and king starvation',{false:'Survive at 1 HP',true:'Can die of hunger'},!!cfg.starveLeaders)+
 '<div class="goal" id="goal"></div></section></div><div class="bar">'+button('home',ico('back')+'Back')+button('start','Begin Battle '+ico('forward'),'primary')+'</div></main></div>'
 fillSetup()
}
const smallMapLimit=()=>cfg.mode!=='free'&&cfg.foes>=2?0:2
function fillSetup(){
 if(!nations.includes(cfg.nation))cfg.nation=nations[0]
 const n=cfg.nation,j=nations.indexOf(n);document.querySelectorAll('.nation').forEach((el,k)=>{el.classList.toggle('active',k===j);el.setAttribute('aria-pressed',j===k)})
 $('#rulerSetup').innerHTML=rulerSetup(cfg)
 $('#choice').innerHTML=shield(cfg.arms,n)+'<div><strong>'+all('unique')[j].n+' · '+all('ubuild')[j].n+'</strong><p>'+passive[j]+'</p></div>'
 if(n===cfg.rival)cfg.rival='Random'
 let l=['Random',...nations.filter(t=>t!==n)]
 $('#rival').innerHTML=options(Object.fromEntries(l.map(k=>[k,k])),cfg.rival)
 $('#biome').value=cfg.biome
 const free=cfg.mode==='free'
 for(const k of ['foes','rival','level','doctrine','vikingCount']){
  const control=$('#'+k)
  control.disabled=free
  control.closest('.setting').classList.toggle('noRival',free)
 }
 $('#defences').querySelector('[value="siege"]').disabled=free
 if(free&&cfg.defences==='siege')cfg.defences=$('#defences').value='stone'
 $('[data-act="start"]').innerHTML=(free?'Build settlement ':'Begin Battle ')+ico('forward')
 $('#vikingCount').value=free?'0':cfg.vikingCount
 for(const selector of ['#strongholdStyle','#strongholdHP']){
  $(selector).disabled=cfg.strongholdCount===0
  $(selector).closest('.setting').classList.toggle('noRival',cfg.strongholdCount===0)
 }
 $('#shMapNote').textContent=smallMapLimit()?'3–4 strongholds require at least a 2× map.':'With 2–3 opponents, choose Automatic or None on 1× maps. A fixed count requires 2× or larger.'
 if(cfg.strongholdCount>smallMapLimit()&&cfg.mapScale<2){
  cfg.mapScale=2;$('#mapScale').value='2'
  notify('Map expanded to 2× to fit the strongholds.')
 }
 if(cfg.volcanoCount>0&&cfg.mapScale<3){
  cfg.mapScale=3;$('#mapScale').value='3'
  notify('Map expanded to 3× to fit volcanoes clear of the towns.')
 }
 const volcano=cfg.volcanoCount==='auto'?cfg.mapScale>=3:cfg.volcanoCount>0
 $('#volcanoCount').querySelector('[value="auto"]').textContent='Automatic · '+(cfg.mapScale>=3?'1 volcano':'None')
 $('#mapNote').hidden=!volcano
 $('#mapNote').textContent=!volcano?'':cfg.mode==='survive'?'Last stand ends at 12:00, before the first eruption.':'Every 2 years (18 min), lava burns units and buildings within ' + RADIUS + ' m.'
 $('#goal').innerHTML='<b>'+modes[cfg.mode]+'</b><br>'+(cfg.defences==='citadel'?'Protect your castle manor and its four gates. ':cfg.defences==='siege'?'Repel the opening raid. ':cfg.defences==='fire'?(phone?'Tap Douse fire to save your house. ':'Save the burning house with Shift + F. '):'')+goal[cfg.mode]
}
function askQuit(){
 modal('quit','Empire Skirmish','Quit game?','<p>Leave the game and return to your system? Your saves and settings will stay on this device.</p><div class="stack">'+
  button('quitNow',ico('quit')+'Quit game','primary')+button('close','Cancel')+'</div>')
 veil.querySelector('.stack [data-act=close]').focus()
}
function quitGame(){
 if(exitGame(window))return
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 sound('off')
 modal('exitTab','Empire Skirmish','Close this tab','<p>Your browser kept this tab open. Close it to exit the game.</p><div class="stack">'+button('close','Return to menu','primary')+'</div>',false,true)
 veil.querySelector('[data-act=close]').focus()
}
function close(){
 if(overlay==='exitTab'&&started&&settings.sound)sound('on')
 if(cleanup){cleanup();cleanup=null}
 veil.hidden=true;veil.innerHTML='';overlay='';hideTip()
 if(game)game.lock(false)
}
function modal(name,label,title,html,wide=false,force=false){
 overlay=name;game?.lock(true);veil.hidden=false
 veil.innerHTML='<section role="dialog" aria-modal="true" class="modal panel '+(wide?'wide':'')+'">'+(force?'':button('close',ico('close'),'close','Close'))+'<div class="ornate">'+label+'</div><h1>'+title+'</h1>'+html+'</section>'
}
function help(){
 optionsBack=overlay==='pause'?'pause':''
 modal('help','Goldfields · Mobile','How to play','<div class="help">'+(phone?fieldGuide:[
 ['Rear strikes','Attack combat troops from behind with melee troops for 15% extra damage. The orange sweep marks a rear hit. Shield formations and troops stationed on walls are exempt.'],
 ['The full panel','Choose Full to see objectives, resources and worker counts. Select the era seal to compare monuments and see their requirements. Open Battle statistics for the running totals.'],
 ['Full navigation','Choose an era in the construction grid or press <kbd>Shift + 1</kbd> through <kbd>Shift + 8</kbd>. Right-click an existing building type to locate it. Choose a notification on the right to see the location or open its controls.'],
 ['Plan a street','Choose a building and move the preview over the map. Leave 1 m between plots. Press <kbd>R</kbd> to turn 45°, <kbd>G</kbd> for grid or free placement, or <kbd>F</kbd> to find a clear spot within 8 m. Click or press Enter to build. Hold Shift to keep placing. Escape discards the preview.'],
 ['Construction time','A second equal builder cuts the time by a quarter. Four finish in half the time. Select a foundation to see active builders and time remaining. An empty site waits until a builder arrives.'],
 ['Winter crossings','Ships freeze in place and troops can cross the ice. Select the thaw timer to find everyone on the ice. Move them to land or a bridge before time runs out. Exposed units drown in spring. Passengers stay safe.'],
 ['Stop orders','Choose Stop or press <kbd>X</kbd> to cancel orders for the selection. Triple-click or triple-tap a unit to stop just that unit. Both actions clear the selection so you can command other troops.'],
 ['Choose a crew','Select your building first. Choose Repair for damage, Builders for construction or upgrades, or Rebuild for ruins. Pick villagers by name, distance or task. Use Nearest, Idle, All or Clear, then Send crew. Repairs spend wood as work proceeds. Rebuilding costs the full price.'],
 ['Battlefield map','In New skirmish, open Maps beside Landscape, choose a battlefield and select Confirm map. During play, press <kbd>V</kbd> to expand the map. Drag to pan, scroll or choose 1×, 2× or 4× to zoom. Click a point to travel. City frames your settlement and Selection frames your troops. Choose N to face north.'],
 ['Map alerts','Choose an active warning to jump to the danger. Choose it again to cycle through locations. Red swords mark attacks for 6 seconds. Gold shields flag enemies within 20 m of a wall or gate. Purple diamonds flag enemies within 10 m of a building.'],
 ['Battle ranks','A soldier starts without chevrons. A named hero starts with one star. Each earns another mark at 5, 15, 35, 70 and 120 kills. Select a fighter to see their badge by the portrait.'],
 ['Archery','Select a ranged fighter and open Archery or press <kbd>Shift + Y</kbd>. Pick an era, then Train at a matching building or Activate for selected shooters of that era. Use skills activates every ready shooter in a mixed group. Bows and slings counter light infantry, crossbows and guns counter heavy troops, and rifles counter shooters.'],
 ['People and upgrades','Press <kbd>Shift + T</kbd> to customize your villagers and preview their work. Open Upgrades for eight trades. Their three ranks unlock in Eras I, II and IV.'],
 ['Group orders','Select units by dragging a box and press <kbd>Shift + X</kbd>. Open Attack guide for weapon reach, armour and counters. Attack an enemy to focus fire, or attack open ground to advance. Loot area covers a 16 m radius. Treat requires a medic and a wounded companion.'],
 ['Equip and train your army','Press <kbd>Ctrl + A</kbd> or use Orders → Select entire army to include wall defenders. Select Upgrade skills, choose a skill, then Train all. Each eligible unit spends one point. Choose Auto-fit all for the best eligible gear in each bag. Auto-equip repeats the check as soldiers collect gear and level up.'],
 ['Form a Shield Wall','Press <kbd>F</kbd> for field troops or select a group. At least two soldiers on foot need shields. Their standard shields count. Equip spare shields in Bag. In Full or Short, choose Shield Wall beside Army or press <kbd>Shift + Z</kbd>. Pick one of eight directions to face the enemy. Choose Form here to assemble nearby. To deploy elsewhere, choose Place on map and click clear ground. To release troops, select them and choose Shield Wall → Disband.'],
 ['Advance and halt','Select any wall member and choose Advance to march at 80% of the slowest soldier’s speed. Press <kbd>Shift + Enter</kbd> to toggle. Archers shoot from behind. The front stops to fight and reserves replace fallen soldiers. When the path clears, the wall moves again. Halt keeps the formation. Move and Stop detach the selected troops.'],
 ['Shield Wall cover','Auto picks the strongest available cover. With 2 shields, Line guards the front. With 6, Canopy adds overhead cover against arcing shots. With 12, Testudo also guards the flanks. Rear attacks bypass all three. Keep soldiers together in position. More shields, heavy shields and a mix of spears and blades raise the bonuses up to 60% protection and 15% extra damage.'],
 ['Auto-loot','Soldiers and heroes collect from fallen troops and Viking hoards within 3 m as they follow orders. This starts on. Toggle Auto-loot in Bag or Orders. A full bag still accepts gold and materials. Send another unit for extra gear. Workers can bury empty bodies. Personal satchels require a pickup order.'],
 ['Feed your army','Every unit eats. Larger ranks, levels, mounts and crews increase demand. Open Council for a food balance and assign workers to gather food. Change rations at Court → Settlement. If stores run out and production cannot cover meals, units lose 0.5% of maximum health per second. Heroes and kings survive at 1 HP unless you enable lethal starvation before the match.'],
 ['Vault drops','Open Bag → Vault. Choose an item, then Drop and confirm the carrier. It lands at that unit’s feet even if the bag is full. Select the cache and choose Pick up or send a unit to Loot. Auto-loot skips these drops.'],
 ['Shop visits','Trade sends the selected unit to the nearest finished Arms Exchange. To order from the field, select Bag → Shop, choose an item and press Buy. The visitor pays on arrival. Use Stop to cancel the trip.'],
 ['Equip and trade','Press <kbd>U</kbd> or choose Bag. Equip items at your level, trade for gold or salvage spare gear for Veil crystals. Upgrades cost crystals, gold and iron. Share items through the Vault. Each Storehouse adds 24 slots.'],
 ['Share equipment','In Bag, select an item → Transfer or swap. Choose a recipient, then Give item or Swap… for another item. To leave gear on the ground, choose Drop. To recover it, select the dropped bag → Pick up.'],
 ['Automatic gear','In Bag, choose Auto-equip now for the best eligible items you carry. Auto-equip repeats the check on pickups, purchases and level-ups. Heavier equipment slows movement and attacks. Use Trade to send the unit to the shop. You pay only on arrival.'],
 ['Legendary weapons','Each gives nearby allies and its bearer 10–45% more damage or protection within 5 m. The strongest of each applies. Buy one or scout ruins for secret chests. In clear weather, approach within 12 m to reveal one and within 5 m to collect it.'],
 ['Royal powers','Start as a Kingdom ruler or claim the crown in Court. Glory grants 10–30% more damage and protection to all units and buildings while the ruler lives. Choose Kingdom in Court to use Lion’s Call for nearby healing and speed, or Sun Aegis to block attacks on your units for 6 seconds.'],
 ['Immortal Stone','Soldiers live for two eras. A recruit from Era I dies entering Era III unless an Immortal Stone is in their bag. Find one in a hidden cache or order one in Shop → Supplies for 1,000 gold and 1,000 food. Activate Bloodfire for damage, Rimeward for protection or Roseheart to heal. All share a 60 s cooldown. Combat and hazards can still kill the bearer.'],
 ['Hall of Glory','Build the hall in Era II and open Heroes to recruit Dorian for 4,500 gold and two population. His banner reduces damage taken within 8 m by 15%. Use Dawn Guard to heal nearby allies and raise their attack. Recall costs 1,800 gold.'],
 ['Relic sites','Press <kbd>Shift + R</kbd> or click the temple by the map to find a ruin. On the expanded map, orange diamonds mark fire, blue mark ice and green mark poison. Select a soldier or worker, then use Send unit. Keep them within 5 m for 2–3 game minutes. Leaving resets progress. Each unit can awaken each site once, gaining a blessing or curse for another 2–3 minutes. The first to finish from your realm also earns an item. Use the book to inspect a site.'],
 ['Arms Exchange','Select a hero, soldier or worker and press <kbd>F7</kbd>, click Shop or right-click your Arms Exchange. Trading and crafting open on arrival. Click the building to choose a visitor. Press <kbd>X</kbd> to stop a trip. In older battles use Build → Military to add the shop.'],
 ['Use skills','Earn XP from kills, loot, construction and deliveries. Every level grants two skill points. In the Armoury, open Skills to learn and assign an active skill. Press <kbd>F6</kbd> or click its name to activate all ready skills in the selection.'],
 ['Supply chains','In Build, open the Building guide for requirements and workshop links. Open Supplies for inventories, production controls and equipment. Shortcuts are <kbd>Shift + B</kbd> and <kbd>Shift + P</kbd>.'],
 ['City guards','Use Brace with the Watch Halberdier, Aim with the Guild Arbalist, Spur with the Tourney Lancer and Mend with the Banner Knight. Select a group to call several skills. Disperse troops before leaving the protection of a wall.'],
 ['Architecture','Vikings and Ukraine use their own building styles. Other realms start with Byzantine courts. Choose Classic in Settings to switch back. Modernize your manor and barracks after advancing an era to see their new roofs, arcades and towers.'],
 ['Game navigation','Full restores the Heroes button and 3D Gallery shortcuts. Select Short in the upper right for compact controls. Press <kbd>Shift + N</kbd> to switch back. Settings remembers the choice for future battles.'],
 ['Choose your colors','Select a nation, then open <strong>Ruler &amp; arms</strong>. Select Crown or Obsidian armour, or let Random choose a style for each ruler. Choose a name and portrait, design a shield and confirm. Your colors appear on the battlefield.'],
 ['Camera mode','Press <kbd>F8</kbd> or open Camera mode in the pause menu. In WebGL, this opens a perspective view of the valley. Select a unit first to follow it or a building to frame it. Scroll to zoom, drag to pan, or drag with the right button to orbit. Shift-scroll tilts toward the horizon. Press Space to freeze the action. Click or press F8 to return.'],
 ['Ride a warhorse','Select Aveline with <kbd>F2</kbd> and choose Mount or press <kbd>Shift + M</kbd>. She starts with a free horse. Within 8 m of a completed Stable, warriors can buy a horse for 60 food. Riding adds 10% attack. The gold bar tracks the horse’s 100 HP. Dismount to leave a horse that any warrior within 5 m can take for free. Loose horses roam 30–45 m in open country. A warrior whose horse falls keeps fighting on foot.'],
 ['Watch the volcano','Choose up to four volcanoes in Match settings. Volcanoes need at least a 3× map. Click the volcano clock or press <kbd>Shift + V</kbd> to locate a crater. Every 18 minutes (two years), lava burns troops and buildings for 18 seconds. Evacuate the ' + RADIUS + ' m ring when the clock turns orange.'],
 ['Man the walls','Select a wall and choose <strong>Post troops</strong> or right-click it with foot soldiers. Right-click a connected section to move along the battlements. Ground orders send them down a ladder. <kbd>N</kbd> finds a gate.'],
 ['Castle town','Choose Castle town in New Skirmish for a fortified manor, four gates and eight patrolling sentries. Gates open for your workers. Press <kbd>N</kbd> to inspect the front gate, <kbd>H</kbd> to return to the manor.'],
 ['Arm the walls','Wall towers fire a rooftop springald automatically. For other engines, complete a Barracks and Siege Workshop. Open Ramparts with <kbd>Shift + C</kbd> and choose a wall, gate, tower or castle. Mount a ballista, mangonel or hot oil. Upgrade a stone wall or wall tower to a six-post round bastion. Use Post troops or select archers and right-click a connected wall to move them.'],
 ['Audio levels','Open Settings or Pause to adjust Master volume, Music and Sound effects independently. Test effects plays a chime. Master sound in Settings mutes all three without changing your levels.'],
 ['Build defences','Under Build, open Defence. Pick a wall and click two ends or drag a line. <kbd>R</kbd> flips the ladders. Hold Shift to continue. Select a completed stone section to fit a gate for 50 stone or a wall tower for 250 in Era II. Extending an open end costs 25 more. Gates open automatically. Hold open lets your traffic through. Lock bars the way when clear.'],
 ['Fight a fire','Press <kbd>Shift + F</kbd> to send two workers to a burning building. You can also select the building and choose Douse fire. The crew then repairs the structure with wood. Fire spreads in dry weather. Rain helps put it out.'],
 ['Plan the harvest','A completed mill increases food from each friendly farm within 10 metres by 30%. Overlapping mills count once. Select a farm or mill to see its coverage. Winter stops farm production.'],
 ['Read the battlefield','Click a gold building icon to place it or open a section heading to browse. Click a production order to visit the building. Use <kbd>I</kbd> for idle workers and <kbd>V</kbd> to expand the minimap.'],
 ['Hero skills','Army opens Hero skills on the right. Use Skills next to Army or press <kbd>Shift + H</kbd> to toggle the panel without changing your selection. Each skill acts from its hero’s location. The arrow shows seconds until reuse.'],
 ['Royal refuge','Choose Build → Defence → Royal refuge from Era IV. Select the finished refuge and choose Shelter. Your ruler must reach the door. Choose Leave to return to the field. Press <kbd>K</kbd> to find the ruler or occupied refuge.'],
 ['Succession','Rulers have 700 base HP. When yours falls, tax and production income drop by 20–35% until you appoint a successor in Court → Household. Existing stores are safe. In Regicide the match ends immediately.'],
 ['Lead your heroes','Press <kbd>F1</kbd> for Heroes, Elites and Honours. Focus Aveline with <kbd>F2</kbd>, Ostap with <kbd>F3</kbd>, Mira with <kbd>F4</kbd> or Dorian with <kbd>F5</kbd>. Use their special orders in combat.'],
 ['Train elite troops','Train Spartan swordsmen in the barracks. From Era II, train Crimson Guards in the barracks and Riders in the stable. The Hall of Glory trains all three and recalls your three starting heroes for 180 gold each.'],
 ['Upgrade food production','Choose Modernize on older buildings after advancing an era. Each farm level adds 10% of its base yield, up to level 5. Granaries boost farm yields by 8% at level 1 and 12% at level 2.'],
 ['Command the map','Use <kbd>W A S D</kbd> or drag the middle mouse button to pan. Scroll to zoom, hold <kbd>Q</kbd> or <kbd>E</kbd> to rotate. Click the minimap to travel. Press <kbd>Home</kbd> to fit the selection and <kbd>H</kbd> to frame your settlement. Shift-scroll changes the tilt. Press <kbd>O</kbd> to tour the bridges, <kbd>Shift + O</kbd> for a low riverbank view and <kbd>H</kbd> for home.'],
 ['Issue orders','Click a unit or use Box select beside the map and drag around a group on the field. Hold <kbd>Shift</kbd> to add. Right-click land to move, an enemy to attack, or a resource to gather. On touchscreens, double-tap open ground to move or triple-tap it to stop and deselect.'],
 ['Rule your city','Click your portrait or press <kbd>L</kbd> for court. Choose a per-resident tax for your purse. Keep loyalty above 50 and leave space for settlers. Use the Settlement tab to set rations and expand homes. <kbd>K</kbd> selects your ruler. Nearby soldiers gain 10% attack.'],
 ['Supply a growing town','Direct workers to separate timber and mineral sources. Each supplies up to 0.5 per second, split between workers. A nearby storehouse shortens deliveries. Build a granary for winter turnips.'],
 ['Arrange the army','Press <kbd>Z</kbd> for nine formations. Compare examples with your selection. Choose spacing and direction, then form here or move. Save a formation with the group using <kbd>Ctrl + 1–9</kbd>.'],
 ['Command the Vikings','Start as Vikings and press <kbd>Shift + K</kbd>. Muster troops, attach a workshop to each Longhouse, research skills and complete seven sagas. To form a Sacred Grove, train a Völur and build a Sacred site.'],
 ['Control the water','Press <kbd>Shift + L</kbd> to cycle through lakes. Train ships at a Dock. Bring foot soldiers within 6 m of a Longship to board and unload them near a clear bank. A Fishing Knarr can carry two.'],
 ['Independent strongholds','Choose up to four castles and their health in Match settings. Press <kbd>Shift + U</kbd> or click a stronghold for its garrison and loyalty. Unpaid guards attack any unit within 10 m, including civilians. From Epoch V, pay 1,000 gold for one game year of protection. Loyal guards target your enemies. Each medic heals one defender at a time for 1 HP per game second until fully healed. Destroying the keep stops treatment. To besiege an independent castle, select troops and right-click the keep. Loot the epic cache by the ruined gate.'],
 ['Village trade','Look for a market 20–30 m from a stronghold. Click the village or its diamond on the expanded map. You can also press <kbd>Shift + U</kbd> and choose a castle. Choose Connect trade for 1 gold per game second. Each route is free until capture.'],
 ['Capture a village','Destroy the nearby keep and kill its entire garrison, including its hero, in either order. You automatically capture the village. It produces 10 food and 1 gold per game second, replacing trade. After the keep falls, you can instead choose Recruit survivors in Strongholds. Confirm to keep their gear and skills and permanently give up capture. Trade remains available.'],
 ['Ukraine','Choose Ukraine at the start or when Rus reaches Era IV. Open Build → Ukraine for the Sich fortress (IV), Rada Hall and Cannon Foundry (V) and Pokrova Cathedral (VI). Modernize the manor to see the Baroque residence and the Era VIII clock wing.'],
 ['Viking villages','Choose up to four tribes in Match settings. Press <kbd>Shift + J</kbd>, select a clan and open Village report to locate dwellings and patrols of 2–4 warriors. Patrols leave guards at home and respect paid peace. Clans build defences and fleets and can support 100 units each. Winter raids begin after three seasons. Destroy the original Longhouse to stop a clan’s raids. Burning clan buildings can leave hoards. Free Build stays peaceful.'],
 ['Buy peace','From Era IV, choose Buy peace to pay one Viking clan 1,000 treasury gold for a season. Auto-renew pays again at expiry if funds allow. Turn it off to finish the paid season without renewing. Other clans are unaffected.'],
 ['Read an opponent','Choose the first commander in New skirmish. Caesar uses a shield line and flanking cavalry. Napoleon masses ranged troops and siege engines. Select a rival banner to watch its current orders. Red stars mark enemy heroes.'],
 ['Shelter warriors','Each rain spell, exposed warriors have a 15% chance of sickness and may lose 30% of full health. Winter raises those figures to 30% and 50%. Move within 12 m of a hero or 2.5 m of a friendly wall to stop the loss. Medics can cure it.'],
 ['Lay roads','Press <kbd>R</kbd> and choose two points. Press it again to cycle earth, timber and paved roads. Roads increase land speed by 20%, or by 30% in winter.'],
 ['Field recovery','After a defensive kill, city and castle guards search within 15 m for loot. They return it to their war chest. Destroy the castle to release its stores. Independent cities can recruit 2–7 soldiers each season and treat their wounded once per season.'],
 ['Free cities','Press <kbd>Shift + I</kbd> to trade or hire 30 warriors for 10,000 city gold. New cities have double wall health and 12 wall archers. Civilians can visit peacefully. Archers and catapults fire on armed intruders within 10 m. Guards defend the threatened sides from inside. After a breach they can pursue up to 20 m outside. When clear, they regroup at the castle and the city rebuilds.'],
 ['Practice in peace','Choose Free build in Game mode to practice with normal resource costs, seasons and settlement ranks. No rival army will attack.'],
 ['Found a kingdom','Start crowned or reach 10 buildings and 65% loyalty. Spend 18 influence and 60 personal gold under Kingdom. Choose a policy and charter bridges for income. Outnumber rival soldiers at a crossing to capture its charter.'],
 ['Hunt and fish','Press <kbd>Shift</kbd> + <kbd>G</kbd> to cycle through sheep, deer and fish shoals. Choose Gather, Hunt or Fish to send a worker. Fishing boats can target a shoal in open water. Ice fishing needs a worker.'],
 ['Grow a settlement','Five workers gather automatically. Press <kbd>C</kbd> to reassign them and check the forecast. Select the manor to train more. Select Build or press <kbd>B</kbd>, choose a structure and click open land. <kbd>R</kbd> turns the plan. Add houses for population.'],
 ['Build an industrial district','Select Build and open Industry. A coal yard supplies steamworks, which speed up training and enable rail freight. Power doubles hospital healing and telegraph influence. Press <kbd>Shift + H</kbd> to inspect the district.'],
 ['Raise an army','Select your barracks to recruit. Press <kbd>F</kbd> to select field troops, then use Attack and click a target. Troops defend nearby allies. <kbd>Ctrl</kbd> + <kbd>1–9</kbd> saves a group. Press the number to recall it. Open <kbd>U</kbd> to inspect and outfit a selection.'],
 ['Advance the era','Choose a monument under Advance. The two Baroque monuments lead to Steam, then the Great Exhibition or Royal Foundry leads to Electricity. In Era race, complete either Era VIII monument to win. New eras unlock stronger units. Modernize your manor and barracks before they fall three eras behind. The forge tempers gear and the gem cutter sets stones.'],
 ['Control the field','Rain feeds farms but shortens bow range. Wind affects shots and winter freezes the river. Send soldiers to loot fallen enemies or workers to clear bodies before disease spreads.'],
 ['Win the battle','In Conquest, destroy all rival manors. Use rams and siege weapons against towers. Select a rival banner to scout their capital. In Regicide, press <kbd>K</kbd> to find your sovereign.'],
 ['Save and pause','Press <kbd>Space</kbd> to pause or <kbd>Esc</kbd> to cancel an order or open the menu. Save there to continue in this browser. The codex lists original design stats. Match costs and times are tuned for skirmishes.']
 ]).map(([h,t])=>'<section><h3>'+h+'</h3><p>'+t+'</p></section>').join('')+'</div><div class="bar">'+button('close',ico('back')+'Back')+button('codex',ico('book')+'Element Codex')+button('gallery',ico('shield')+'3D Gallery')+'</div>',true)
}
function levelSlider(id,label){
 const value=settings[id]
 return '<div class="mixLine"><label for="'+id+'">'+label+'</label>'+
  '<input type="range" min="0" max="100" step="1" id="'+id+'" value="'+value+'" aria-valuetext="'+value+'%">'+
  '<output for="'+id+'">'+value+'%</output></div>'
}
function trackControls(){
 return '<section class="trackSet" aria-label="Audio controls">'+
  '<div class="trackNow"><button type="button" id="trackToggle" data-act="playTrack"></button>'+
   '<div aria-live="polite"><strong id="trackInfo"></strong><small id="trackStatus"></small></div>'+
   '<label for="trackFile">Choose MP3<input id="trackFile" type="file" accept="audio/mpeg,.mp3"></label></div>'+
  '<div class="mixLevels">'+levelSlider('masterVolume','Master volume')+levelSlider('music','Music')+levelSlider('sfxVolume','Sound effects')+'</div>'+
  '<div class="trackMix"><button type="button" id="testEffects" data-act="testEffects">'+ico('sound')+'Test effects</button>'+
   '<button type="button" id="loopSong" data-act="loopSong" aria-label="Loop MP3"></button>'+
   '<button type="button" id="discardSong" data-act="clearSong" title="Restore original music">Reset</button></div></section>'
}
function refreshTrack(){
 const box=$('#trackInfo')
 if(!box)return
 const track=musicInfo(),mp3=track.custom||track.bundled,play=$('#trackToggle'),loop=$('#loopSong')
 box.textContent=track.title
 box.title=track.name
 const status=!settings.sound||!settings.masterVolume?'Master muted':!settings.music?'Music muted':track.playing?'Playing':track.blocked?'Press Play':'Paused'
 const source=track.saving?'Saving…':track.custom?(track.persistent?'Saved':'Session only'):mp3?'Built in':phone?'Choose a local MP3':'Drop an MP3 anywhere'
 $('#trackStatus').textContent=track.checking?'Checking MP3…':[status,Number.isFinite(track.duration)&&timeStr(track.duration),source].filter(Boolean).join(' · ')
 play.title=track.playing?'Pause music':settings.sound?'Play music':'Enable sound and play music'
 play.setAttribute('aria-label',play.title)
 play.innerHTML=ico(track.playing?'pause':'play')
 for(const key of ['masterVolume','music','sfxVolume']){
  const slider=$('#'+key),value=settings[key]+'%'
  slider.value=settings[key]
  slider.setAttribute('aria-valuetext',value)
  slider.nextElementSibling.textContent=value
 }
 loop.hidden=!mp3
 loop.setAttribute('aria-pressed',String(track.loop))
 loop.textContent=track.loop?'Loop on':'Loop off'
 $('#discardSong').hidden=!track.custom
}
document.addEventListener('musicchange',refreshTrack)
function adjustLevel(key,value){
 const n=percent(value)
 if(key==='music'){
  if(n)settings.lastVolume=n
  else if(settings.music)settings.lastVolume=settings.music
  settings.music=n
  settings.musicPaused=false
  setMusicLevel(n)
 }else{
  settings[key]=n
  setMix(settings.masterVolume,settings.sfxVolume)
  refreshTrack()
 }
 prefs()
}
function adjustSlider(e){
 if(!['settings','pause'].includes(overlay)||!['masterVolume','sfxVolume','music'].includes(e.target.id))return false
 if(settings[e.target.id]!==Number(e.target.value))adjustLevel(e.target.id,e.target.value)
 return true
}
document.addEventListener('input',adjustSlider)
function masterSound(on){
 settings.sound=on
 started=on
 sound(on?'on':'off')
 if($('#sound'))$('#sound').value=String(on)
 const button=$('#screen .utilities [data-act="music"]')
 if(button){
  button.innerHTML=ico(on?'sound':'mute')
  button.dataset.tip=on?'Mute sound':'Enable sound'
  button.setAttribute('aria-label',button.dataset.tip)
 }
 prefs()
 refreshTrack()
}
async function loadTrack(file){
 if(!started&&settings.sound){sound('on');started=true}
 const msg=await chooseMusic(file)
 if(!msg)return
 const track=musicInfo()
 notify(/^Music (saved|set)/.test(msg)?track.title+' · '+msg:msg)
}
function dragMusic(e){
 if(!e.dataTransfer?.types.includes('Files'))return
 e.preventDefault()
 e.dataTransfer.dropEffect='copy'
 document.body.classList.add('musicDragging')
}
function stopDragging(){document.body.classList.remove('musicDragging')}
document.addEventListener('dragenter',dragMusic)
document.addEventListener('dragover',dragMusic)
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)stopDragging()})
document.addEventListener('dragend',stopDragging)
document.addEventListener('drop',e=>{
 stopDragging()
 const files=e.dataTransfer?.files
 if(!files?.length)return
 e.preventDefault()
 if(files.length===1)loadTrack(files[0])
 else notify('Drop one MP3 at a time.')
})
function showFilm(){
 optionsBack=''
 modal('film','Empire Skirmish','On the battlefield','<video playsinline controls muted autoplay class="fieldFilm" aria-label="Battle, destruction, city streets and Byzantine architecture"></video>',true)
 const film=veil.querySelector('video')
 const src=$('#battleFilm').textContent
 let url
 const controller=new AbortController()
 if(src==='chronicle.mp4'){
  fetch(src,{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(blob=>{
   if(!controller.signal.aborted)film.src=url=URL.createObjectURL(blob)
  }).catch(()=>{if(!controller.signal.aborted)notify('Film unavailable')})
 }else film.src=src
 cleanup=()=>{controller.abort();if(url)URL.revokeObjectURL(url);film.pause();film.removeAttribute('src');film.load()}
}
function preferences(){
 optionsBack=overlay==='pause'?'pause':''
 modal('settings','Preferences','Settings',
  field('navigation','Game navigation',{full:'Full',short:'Short',...(phone?{special:'Special'}:{})},settings.navigation)+
  (phone?field('zoomSide','Zoom controls',{right:'Right hand',left:'Left hand',off:'Pinch only'},settings.zoomSide)+field('tapMode','Ground orders',{direct:'Double-tap to move',safe:'Use Move first'},settings.tapMode):'')+
  field('architecture','Architecture',{byzantine:'Byzantine courts',classic:'Classic'},settings.architecture)+field('quality','Rendering',{auto:phone?'Mobile · Adaptive':'Automatic',low:'Performance',high:'High detail',ultra:'Native · up to 4K',cinematic:'4K · HDR lighting',canvas:'Compatibility'},settings.quality)+
  (phone?field('resolution','Mobile resolution',{adaptive:'Adaptive · 2.1 MP',sharp:'Sharp · 3.2 MP',battery:'Battery · 0.95 MP'},settings.resolution)+field('frameRate','Frame target',{auto:'Automatic',30:'30 FPS',60:'60 FPS'},settings.frameRate):'')+
  field('motion','Combat motion',{full:'Full',reduced:'Reduced'},settings.motion)+field('speed','Game speed',{'0.5':'0.5×','1':'1×','1.5':'1.5×','2':'2×','3':'3×'},settings.speed)+field('effects','Weather, particles and light',{true:'On',false:'Off'},settings.effects)+field('sound','Master sound',{true:'On',false:'Off'},settings.sound)+trackControls()+'<p class="note">'+(phone?'Mobile resolution applies to Automatic and High detail. Adaptive adjusts the world while keeping the interface sharp. Automatic targets 60 FPS or 30 in Performance. ':'Full adds Heroes and a 3D Gallery shortcut. ')+'1× runs 30% slower than before. Other speeds run 50% slower. Rendering changes apply next battle. For 4K HDR lighting and ray shadows, turn on effects. Requires a capable WebGL 2 device. The final image is tone-mapped to SDR.</p><div class="stack">'+button('full',ico('fullscreen')+'Toggle fullscreen')+button('close','Done','primary')+'</div>')
 refreshTrack()
 if(phone&&settings.navigation==='short')for(const el of [$('#zoomSide'),$('#tapMode')])el.closest('.setting').hidden=true
}
function pause(){
 modal('pause',game.s.players[0].nation+' · '+timeStr(game.s.time),'Battle paused',trackControls()+'<div class="stack">'+button('close','Resume Battle','primary')+button('cinema',phone?'Camera mode':'Camera mode  ·  F8')+button('save','Save game')+(settings.navigation==='short'?'':button('gallery','3D Gallery'))+button('help','How to Play')+button('codex','Element Codex')+button('settings','Settings')+button('end','Return to main menu')+'</div>')
 refreshTrack()
}
function showHeroes(tab=0){
 optionsBack='';overlay='company';game.lock(true);veil.hidden=false
 veil.innerHTML=company(game.s,tab)
}
function showGallery(def,era,riding,report=false){
 optionsBack=report?'ravens':overlay==='pause'||game&&overlay==='help'?'pause':''
 overlay='gallery';game?.lock(true);veil.innerHTML='';veil.hidden=false;cleanup=openGallery(veil,back,def,era,riding)
}
function showCodex(){
 optionsBack=overlay==='pause'||game&&overlay==='help'?'pause':''
 overlay='codex';game?.lock(true);veil.innerHTML='';veil.hidden=false;cleanup=openLibrary(veil,back)
}
function back(){
 if(['result','split','loading'].includes(overlay))return
 if(overlay==='gallery'&&optionsBack==='ravens'){close();game.act('ravens-back');return}
 if(overlay==='gallery'&&optionsBack.startsWith('company')){const tab=+optionsBack.slice(-1);close();showHeroes(tab);return}
 if(overlay==='quit'||overlay==='exitTab'){
  close();screen.querySelector('[data-act=quit]')?.focus({preventScroll:true});return
 }
 const menu=optionsBack==='pause'&&['gallery','codex','settings','help','confirm'].includes(overlay)
 close();if(menu&&game)pause()
}
function ending(){
 const s=game.s,r=s.result
 sound(r.win?'win':'loss')
 overlay='result';game.lock(true);hideTip();veil.hidden=false
 veil.innerHTML=missionResult(s)
 $('#battle').inert=true
 cleanup=()=>{$('#battle').inert=false}
 veil.querySelector('.victorContinue')?.focus({preventScroll:true})
}
function split(){
 const p=game.s.players[0];modal('split','Era IV','Choose your future','<div class="stack">'+p.split.map((n,i)=>button('path-'+i,badge(n)+n,'soft')+'<p class="note">'+(n==='Vikings'?'Sea kings gain 25% naval attack and keep the Norse realm and Jylland Knights.':passive[nations.indexOf(n)])+'</p>').join('')+'</div>',false,true)
}
function storeGame(){
 if(!game||game.s.result)return
 save=saveData(game.s);if(phone)write('checkpoint','');notify(write('save',save)?(phone?'Battle saved on this device':'Battle saved in this browser'):'Stored for this session only')
}
async function launch(saved=false,again=false){

 if(phone&&!saved)write('checkpoint','')
 if(again)cfg={starveLeaders:false,vikingCount:'auto',strongholdCount:'auto',strongholdHP:'random',strongholdStyle:'random',volcanoCount:'auto',mapScale:1,doctrine:'auto',...game.s.cfg,foes:game.s.cfg.foes||1}
 write('setup',JSON.stringify(cfg))
 modal('loading','Empire Skirmish','Mustering armies','<div class="ornate">◆</div>',false,true)
 await new Promise(resolve=>setTimeout(resolve,70))
 try{
 if(game){game.dispose();game=null}
 const s=saved?attach(JSON.parse(save)):start({...cfg})
 sky.hidden=true;screen.hidden=true;screen.innerHTML='';$('#battle').hidden=false
 position='battle'
 game=battle(s,settings,{pause,notify,tipAt,hideTip,split,ending,storeGame,help,showCodex,showGallery,showHeroes})
 sound('start');close()
 }catch(err){
 console.error(err);home();modal('error','Battle','Unable to start','<p>'+esc(err.message)+'</p><div class="stack">'+button('settings','Change rendering quality')+'</div>')
 }
}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Fullscreen is unavailable in this window')}}
document.addEventListener('change',e=>{
 let k=e.target.id,v=e.target.value
 if((overlay==='settings'||overlay==='pause')&&k==='trackFile'){
  const file=e.target.files?.[0];e.target.value=''
  if(file)loadTrack(file)
  return
 }
 if(adjustSlider(e))return
 else if(overlay==='settings'&&k==='sound')masterSound(v==='true')
 else if(overlay==='settings'&&k in settings){settings[k]=k==='speed'?+v:k==='effects'?v==='true':v;prefs();if(k==='navigation')applyNavigation()}
 else if(!overlay&&position==='lobby'&&k in cfg){cfg[k]=k==='starveLeaders'?v==='true':v!=='auto'&&v!=='random'&&['foes','era','level','mapScale','vikingCount','volcanoCount','strongholdCount','strongholdStyle','strongholdHP'].includes(k)?+v:v
  if(k==='mapScale'&&cfg.mapScale<2&&cfg.strongholdCount>smallMapLimit()){
   cfg.strongholdCount=smallMapLimit()||'auto';$('#strongholdCount').value=cfg.strongholdCount
   notify(smallMapLimit()?'A 1× map fits up to 2 strongholds.':'Strongholds set to Automatic to fit the 1× map.')
  }
  if(k==='mapScale'&&cfg.mapScale<3&&cfg.volcanoCount>0){
   cfg.volcanoCount=0;$('#volcanoCount').value='0'
   notify('Volcanoes disabled. They need a 3× map or larger.')
  }
  fillSetup();write('setup',JSON.stringify(cfg))}
})
document.addEventListener('click',e=>{
 let action=e.target.closest('[data-act]')?.dataset.act;if(!action)return
 hideTip();if(settings.sound&&action!=='testEffects')sound('click')
 const [k,v]=action.split('-')
 if(k==='navigation'&&game&&!overlay)toggleNavigation()
 else if(k==='clearSong')clearMusic().then(msg=>{if(msg)notify(msg)})
 else if(k==='loopSong'){settings.musicLoop=!settings.musicLoop;setMusicLoop(settings.musicLoop);prefs()}
 else if(k==='testEffects'){
  if(!settings.sound||!settings.masterVolume)notify('Master sound is muted')
  else if(!settings.sfxVolume)notify('Sound effects are muted')
  else {if(!started)masterSound(true);sound('exchange')}
 }
 else if(k==='playTrack'){
  if(musicInfo().playing){
   settings.musicPaused=true;setMusicLevel(0);prefs()
  }else{
   if(!started||!settings.sound)masterSound(true)
   adjustLevel('music',settings.music||settings.lastVolume)
   playMusic()
  }
 }
 else if(k==='film')showFilm()
 else if(k==='quit'&&position==='home'&&!overlay)askQuit()
 else if(k==='quitNow'&&position==='home'&&overlay==='quit')quitGame()
 else if(k==='lobby')lobby()
 else if(k==='home')home()
 else if(k==='nation'){cfg.nation=nations[+v];fillSetup()}
 else if(k==='atlas'&&position==='lobby'&&!overlay){
 overlay='atlas';veil.hidden=false
 cleanup=openAtlas(veil,cfg.mode==='free'?{...cfg,foes:0}:cfg,key=>{cfg.biome=key;close();fillSetup()},close)
 }
 else if(k==='portrait'&&['home','lobby'].includes(position)&&!overlay){
 overlay='heraldry';veil.hidden=false
 cleanup=openHeraldry(veil,cfg,draft=>{Object.assign(cfg,draft);write('setup',JSON.stringify(cfg));close();if(position==='home')lobby();else fillSetup()},close)
 }
 else if(k==='company'&&overlay==='company')showHeroes(+v)
 else if(k==='portraitUnit'&&overlay==='company'){
  const tab=+$('.company').dataset.page
  showGallery(member(tab,+v));optionsBack='company'+tab
 }
 else if(['focus','revive','muster','buildhall'].includes(k)&&overlay==='company'){close();game.act(action,e)}
 else if(k==='gallery')showGallery()
 else if(k==='codex')showCodex()
 else if(k==='settings')preferences()
 else if(k==='help')help()
 else if(k==='close')back()
 else if(k==='start')launch()
 else if(k==='endless'&&overlay==='result'&&game?.s.result?.win&&!game.s.players[0].dead){
  const s=game.s
  s.endless=true;s.result=null
  close();sound('start');notify('Endless Mode · Your reign continues')
 }
 else if(k==='again')launch(false,true)
 else if(k==='resumeSave')launch(true)
 else if(k==='full')fullscreen()
 else if(k==='music')masterSound(!settings.sound)
 else if(k==='path'){lineage(game.s,game.s.players[0],game.s.players[0].split[v]);close()}
 else if(k==='end'){optionsBack='pause';modal('confirm','Leave battle','Return to menu?','<p>Save your current position to continue later on this device.</p><div class="stack">'+button('storeExit','Save and return','primary')+button('home','Leave without saving')+button('close','Cancel')+'</div>')}
 else if(k==='cinema'&&overlay==='pause'){close();game.act('cinema',e)}
 else if(k==='save')storeGame()
 else if(k==='storeExit'){storeGame();home()}
 else if(game&&!overlay)game.act(action,e)
})
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||overlay==='heraldry')return
 if(e.key==='Escape'){e.preventDefault();if(overlay)back();else if(position==='lobby')home();else if(game)game.escape()}
 else if(game&&!overlay&&e.shiftKey&&e.key.toLowerCase()==='n'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target?.closest?.('input,select,textarea,[contenteditable]')&&!$('#hud').style.visibility){
  e.preventDefault();if(!e.repeat)toggleNavigation()
 }else if(game&&!overlay)game.key(e)
})
window.addEventListener('blur',()=>game?.blur())
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&game&&!game.s.result){
  if(!overlay)pause()
  if(phone)write('checkpoint',saveData(game.s))
 }
})
if(phone){
 const checkpoint=read('checkpoint')
 if(checkpoint)save=checkpoint
}
home()
