import {button,esc,ico,timeStr} from './ui.js'
import {YEAR} from './caldera.js'
import {loyalty} from './stronghold.js'
import {villageIncome,villageYield} from './villages.js'

const stone=[
 ['Ivory Crown','#fff0ca','#c2ad86','#80725e','#4a7178','#315379'],
 ['Ironwatch','#e7e7e2','#aeb6bd','#606973','#9d3e2e','#29465b'],
 ['Whitecross','#dddcd5','#aeb1b6','#60656e','#465061','#5f4650'],
 ['Obsidian Spire','#ada2a0','#55505d','#302b37','#412a35','#502d47']
]
const num=n=>Math.ceil(n||0).toLocaleString('en-US')
export const strongholdColor=(s,c)=>c.dead?'#aca496':c.ruined?'#ffab70':loyalty(s,c)>0?(c.patron===0?'#84f1bd':'#ff8777'):'#ebbdff'
export const villageColor=v=>v.capture?v.color:v.links?.[0]?'#82efc3':'#ffdb85'
export function markStrongholds(g,s,angle,ratio,large){
 for(const v of s.villages||[]){
  const k=ratio*(large?1:.6)
  // The markets sit close to their keeps. Preserve the larger castle pin
  // when the whole map has been squeezed into a phone minimap.
  if(!large&&s.strongholds?.some(c=>Math.hypot(c.x-v.x,c.z-v.z)<ratio*13))continue
  g.save();g.translate(v.x,v.z);g.rotate(-angle);g.scale(k,k)
  g.fillStyle='#18202a';g.strokeStyle=villageColor(v);g.lineWidth=1.6
  g.beginPath();g.moveTo(-11,0);g.lineTo(0,-11);g.lineTo(11,0);g.lineTo(0,11);g.closePath();g.fill();g.stroke()
  g.beginPath();g.arc(0,0,4.6,0,Math.PI*2);g.fillStyle=g.strokeStyle;g.fill()
  g.fillStyle='#18202a';g.fillRect(-1,-2.7,2,5.4)
  g.restore()
 }
 for(const c of s.strongholds||[]){
  const k=ratio*(large?1.18:.64)
  g.save();g.translate(c.x,c.z);g.rotate(-angle);g.scale(k,k)
  g.beginPath();g.moveTo(-10,-10);g.lineTo(10,-10);g.lineTo(10,5);g.lineTo(0,12);g.lineTo(-10,5);g.closePath()
  g.fillStyle='#181327';g.fill();g.strokeStyle=strongholdColor(s,c);g.lineWidth=1.6;g.stroke()
  g.fillStyle=g.strokeStyle;g.beginPath();g.moveTo(-7,-6);g.lineTo(-4,-6);g.lineTo(-4,-3);g.lineTo(-2,-3);g.lineTo(-2,-7)
  g.lineTo(2,-7);g.lineTo(2,-3);g.lineTo(4,-3);g.lineTo(4,-6);g.lineTo(7,-6);g.lineTo(7,4);g.lineTo(2,4);g.lineTo(2,1);g.arc(0,1,2,0,-Math.PI,true);g.lineTo(-2,4);g.lineTo(-7,4);g.fill()
  if(c.dead||c.ruined){g.strokeStyle='#e99c6b';g.lineWidth=2;g.beginPath();g.moveTo(-7,7);g.lineTo(8,-7);g.stroke()}
  g.restore()
 }
}

export function villageState(s,p,v){
 if(v.capture)return v.capture.team===p.id?'Captured · '+villageYield(p,true):'Captured by '+s.players[v.capture.team].nation
 return (v.links?.[p.id]?'Trading · ':'Free trade · ')+villageYield(p)
}
function villageCard(s,p,c){
 const villages=s.villages||[],v=villages.find(t=>t.castleId===c.id)
 if(!v)return ''
 const active=!!v.links?.[p.id]||v.capture?.team===p.id,total=Number(villageIncome(s,p).toFixed(2)),food=Number(villageIncome(s,p,'food').toFixed(2))
 const note=v.capture?'Only the controlling realm receives production.':
  c.dead?'This village remains independent.':c.ruined?
   (c.victor===p.id?'Defeat the last guards to capture this village.':s.players[c.victor].nation+' can capture this village.'):'Capture replaces trade with village production.'
 const art='<svg class="shStall" viewBox="0 0 64 64" aria-hidden="true">'+
  '<path fill="#142331" stroke="#bfa169" d="M32 1 61 19V48L32 62 3 48V19Z"/>'+
  '<path fill="#805437" stroke="#e1ae6d" stroke-width="2" d="M14 39H50V50H14ZM17 39V24M47 39V24"/>'+
  '<path fill="#f3d9a8" d="M8 25 16 13H48L56 25V29Q52 36 46 29Q42 36 37 29Q32 36 27 29Q22 36 18 29Q12 36 8 29Z"/>'+
  '<path fill="#b8452e" d="M8 25 16 13H22L18 25V29Q12 36 8 29ZM27 25 29 13H35L37 25V29Q32 36 27 29ZM46 25 42 13H48L56 25V29Q52 36 46 29Z"/>'+
  '<path stroke="#f9cf81" d="M8 25H56M14 43H50M32 13V5"/><path fill="#edb86c" d="M33 5 42 8 33 11Z"/>'+
  '<circle cx="43" cy="45" r="10" fill="#c88932" stroke="#ffe5a1" stroke-width="2"/><path stroke="#fff1a7" stroke-width="3" d="M43 40V50"/></svg>'
 return '<section class="shVillage'+(active?' linked':'')+'" aria-label="Village trade">'+art+
  '<div class="shVillageInfo"><h3>'+esc(v.name)+'</h3><span>'+esc(villageState(s,p,v))+'</span></div>'+
  '<div class="shVillageTotal">Your villages'+(food?'<strong>+'+food+' food/s</strong>':'')+'<strong>+'+total+' gold/s</strong></div>'+
  '<div class="shRoutes">'+button('shVillage-'+(-c.id),ico('target')+'Visit','shVillageGo','Find '+v.name+' on the map')+
  (v.capture?'':'<button class="shTrade" type="button" data-act="shTrade-'+(-c.id)+'"'+(active?' disabled':'')+'>'+ico(active?'coin':'swap')+(active?'Connected':'Connect trade')+'</button>')+'</div>'+
  '<p>'+esc(note)+'</p></section>'
}

// A heraldic landscape drawn in the stone and roof colours of this keep.
function vignette(style,fallen){
 const [,light,base,shade,tile,sky]=stone[style]
 const round=(x,y,r,banner=false)=>
  '<g transform="translate('+x+' '+y+') scale('+r/16+')"><path fill="url(#shStone)" d="M-16 0H16V105H-16Z"/>'+
  '<path fill="url(#shBrick)" d="M-16 0H16V105H-16Z"/><path fill="'+light+'" d="M-16 6Q0 10 16 6L20 0V-8H14V-4H9V-8H4V-4H-4V-8H-9V-4H-14V-8H-20V0Z"/>'+
  '<path d="M-20 0Q0 4 20 0M-16 26Q0 30 16 26M-16 49Q0 53 16 49" stroke="'+light+'" stroke-width="2" fill="none"/>'+
  '<path d="M0 13V24M-4 17H4M0 35V46M-4 39H4" stroke="#151c27" stroke-width="2"/>'+
  (banner?'<path fill="#ad201f" d="M-9 5H9V33L0 40L-9 33Z"/><path d="M-9 22L0 28L9 22M0 8V21M-6 13H6" fill="none" stroke="#fff9dc" stroke-width="3"/>':'')+'</g>'
 const spire=(x,y,r,flag=false)=>{
  const roof=style===1?(y<65?1.32:.55)*r:[1,.72,.44,1.52][style]*r
  const windows=Array.from({length:Math.max(1,Math.floor((152-y)/21))},(_,j)=>
    '<path d="M-5 '+(12+j*20)+'v8h2v-8Zm7 0v8h2v-8Z" fill="#252532" stroke="none"/>').join('')
  return '<g transform="translate('+x+' '+y+')">'+
   '<path d="M-'+r+' 0H'+r+'V140H-'+r+'Z" fill="url(#shStone)"/>'+windows+
   '<path d="M-'+(r+3)+' -4h'+(2*r+6)+'v8l-3 3h-'+(r*2)+'l-3-3Z" fill="'+light+'"/>'+
   '<path d="M-'+(r+3)+' -4 0 -'+(roof+5)+' '+(r+3)+' -4Z" fill="'+tile+'"/><path d="M0 -'+(roof+5)+' '+(r+3)+' -4H-3Z" fill="#18192080" stroke="none"/>'+
   (flag?'<path stroke="#fde2a7" d="M0 -'+(roof+5)+'v-18"/><path d="M1 -'+(roof+22)+'q10-2 22 5l-10 1 4 5L1 -'+(roof+13)+'Z" fill="#c84929" stroke="#f4b672"/>':'')+'</g>'
 }
 return '<svg class="shArt" aria-hidden="true" viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice">'+
 '<defs><linearGradient id="shSky" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="#f9c781"/></linearGradient>'+
 '<linearGradient id="shStone"><stop stop-color="'+light+'"/><stop offset=".48" stop-color="'+base+'"/><stop offset=".49" stop-color="'+shade+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient>'+
 '<pattern id="shBrick" width="17" height="9" patternUnits="userSpaceOnUse"><path d="M0 0H17M0 4H17M5 0V4M14 4V9" stroke="#301c14" fill="none" stroke-opacity=".23"/></pattern></defs>'+
 '<path fill="url(#shSky)" d="M0 0H360V180H0Z"/><circle cx="266" cy="58" r="44" fill="#ffe89c30"/><circle cx="266" cy="58" r="33" fill="#ffe6aa"/>'+
 '<path fill="'+sky+'" opacity=".4" d="M0 68L29 90 44 66 64 79 99 53 187 101 249 89 276 106 328 46 360 72V180H0Z"/>'+
 '<path fill="#142937" opacity=".65" d="M0 65L56 102 73 97 120 122 236 126 271 96 298 100 360 79V180H0Z"/>'+
 '<path stroke="#172733" fill="none" d="M42 37q4-1 6 3q1-4 5-5M55 38q3 0 5 3q1-3 4-4M81 22q6 0 8 3q3-5 8-5"/>'+
 '<g stroke="'+shade+'" stroke-width=".8" opacity="'+(fallen?.45:1)+'">'+(style===2?round(114,72,17)+round(237,72,17)+spire(177,85,32,false):spire(144,83,14)+spire(208,80,17)+spire(177,57,style===1?23:18,true))+
 '<path d="M93 164V98H255V164" fill="'+base+'"/>'+(style===2?'':spire(108,96,16,true)+spire(241,90,16,true))+
 '<path d="M82 116H273V160H82Z" fill="'+base+'"/><path d="M82 116H273V160H82Z" fill="url(#shBrick)"/>'+
 '<path stroke="'+light+'" stroke-width="7" stroke-dasharray="6 4" d="M82 114h191"/>'+
 (style===2?round(83,90,20,true)+round(269,90,20,true):spire(82,110,13)+spire(270,110,12)+spire(151,99,10)+spire(201,99,10))+
 '<path d="M161 159V133a15 15 0 0 1 30 0V159" fill="#20181a" stroke="'+light+'" stroke-width="3"/>'+
 '<path d="M164 159V134a12 12 0 0 1 24 0V159" fill="#533326"/><path stroke="#1b1617" d="M176 122V155M164 136h24m-24 10h24"/></g>'+
 '<path fill="#14202b" d="M0 124L49 143 77 147 126 151 168 148 201 149 264 145 298 139 360 123V180H0Z"/>'+
 '<path fill="#7e6244" d="M167 148H184L213 180H144Z"/>'+
 [7,26,38,61,305,315,335,358].map((x,i)=>'<path fill="#0f1b22" d="M'+x+' '+(77+i%4*14)+'l-8 26 4-1-8 21h5l-9 22h32l-9-24h6l-9-20h4Z"/>').join('')+'</svg>'
}

function medic(c,living){
 const patient=living.find(u=>u.id===c.patient&&u.hp<u.max)
 return '<div class="shChest shMedic">'+ico('plus')+'<div><b>Medic</b> · 1 HP/s'+
  (patient?'<div>Treating '+esc(patient.nickname)+' · '+num(patient.hp)+' / '+num(patient.max)+' HP</div>':' · Ready')+'</div></div>'
}

// Keep stored and carried items distinct while a courier is on the road.
function warChest(c,living){
 const chest=c.warChest,items=chest?.spoils?.length||0
 const materials=Object.values(chest?.reagents||{}).reduce((a,b)=>a+b,0)
 const quantity=(n,unit)=>num(n)+' '+unit+(n===1?'':'s')
 const totals=[quantity(items,'item')]
 if(chest?.loot)totals.push(num(chest.loot)+' gold')
 if(materials)totals.push(quantity(materials,'material'))
 const patrol=living.filter(u=>u.lootRun?.target).length
 const cargo=living.reduce((sum,u)=>sum+(u.lootRun?.cargo?.spoils?.length||0),0)
 const trips=[]
 if(patrol)trips.push(quantity(patrol,'guard')+' searching')
 if(cargo)trips.push(quantity(cargo,'item')+' in transit')
 return '<div class="shChest">'+ico('bag')+'<div><b>War chest</b> · '+totals.join(' · ')+
  (trips.length?'<div>'+trips.join(' · ')+'</div>':'')+'</div></div>'
}

export function strongholdPanel(s,p,c,confirm=false){
 const keep=s.index.get(c.keepId)
 const living=s.things.filter(v=>v.team===c.id&&v.kind==='u'&&v.hp>0)
 const posted=living.filter(u=>u.rampart).length
 const remaining=Math.ceil(loyalty(s,c)),gold=Math.floor(p.stock.gold)
 const style=c.style&3,health=c.dead?0:Math.ceil(keep?.hp||0)
 const max=keep?.max||0,patron=c.patron===p.id?'you':s.players[c.patron]?.nation||'a rival'
 const fallen=c.dead||c.ruined
 const village=s.villages?.find(v=>v.castleId===c.id)
 const recruit=c.ruined&&!c.dead&&p.id===c.victor&&living.length>0
 const state=c.dead?'Fallen':c.ruined?'Ruins under guard':remaining?'Loyal to '+patron:'Independent'
 const count=living.length+(living.length===1?' guard':' guards')
 const reason=recruit&&confirm?'Recruit '+count+'? You permanently give up capture. Only trade remains.':
  c.recruited?'Survivors recruited. The village remains independent.':
  c.dead&&village?.capture?villageState(s,p,village):
  c.dead?'The keep has fallen.':c.ruined?count+' left. '+(recruit?'Kill them all to capture '+village.name+'.':'The ruins are still defended.'):remaining?'Loyalty expires in '+timeStr(remaining)+'. Pay again after it expires.':p.era<5?'Finish Epoch IV to unlock loyalty in Epoch V.':gold<1000?'You need '+num(1000-gold)+' more gold.':'One game year lasts '+timeStr(YEAR)+'.'
 const locate=button('shLocate-'+(-c.id),ico('target')+'Find on map','shVisit')
 const controls=recruit?
  (confirm?button('strongholds-'+(-c.id),'Cancel','shVisit')+button('shEnlist-'+(-c.id),'Confirm recruitment','shPay'):locate+button('shRecruit-'+(-c.id),'Recruit survivors','shPay')):
  locate+(fallen?'':'<button type="button" class="shPay" data-act="shPledge-'+(-c.id)+'" '+(remaining||p.era<5||gold<1000?'disabled':'')+'>'+ico('coin')+(remaining?'Loyalty · '+timeStr(remaining):'Pay 1,000 gold')+'</button>')
 const tabs=s.strongholds.map(a=>'<button type="button" class="shTab" data-act="strongholds-'+(-a.id)+'" aria-pressed="'+(a.id===c.id)+'">'+ico('keep')+esc(a.name)+'</button>').join('')
 return '<article class="shSheet" aria-label="Strongholds"><header><h2>Strongholds</h2><strong>'+ico('coin')+num(gold)+' gold</strong>'+button('cancel',ico('close'),'shClose','Close')+'</header>'+
 '<div class="shScroll"><nav>'+tabs+'</nav>'+villageCard(s,p,c)+'<main><section class="shKeep">'+vignette(style,fallen)+
 '<div class="shIdentity"><small>'+stone[style][0]+' · '+esc(state)+'</small><h3>'+esc(c.name)+'</h3>'+
 '<div class="shVital"><strong>'+num(health)+(max?' / '+num(max):'')+' HP</strong><span>Garrison · '+living.length+'</span></div>'+
 '<meter min="0" max="'+(max||1)+'" value="'+health+'"></meter><div class="shVital"><span>'+posted+' on the walls</span><span>'+(living.length-posted)+' on the ground</span></div>'+(fallen?'':warChest(c,living)+medic(c,living))+'</div></section>'+
 '<section class="shRules"><h3>'+ico('shield')+'Border guard</h3><p>Independent guards attack anyone within <b>10 m</b> of their walls, including civilians. Paid guards attack only their patron’s enemies in range.</p>'+
 '<h3>'+ico('coin')+'Annual loyalty</h3><p>From <b>Epoch V</b>, spend <b>1,000 gold</b> for one game year. After '+timeStr(YEAR)+', the guards become independent again.</p>'+
 '<h3>'+ico('battle')+'Conquest</h3><p>Destroy the keep and kill all guards, including the hero, to capture its village. Earn <b>10 food and 1 gold/s</b> in place of trade. Recruiting survivors gives up capture. Find the <b>epic cache</b> by the gate.</p></section></main></div>'+
 '<footer><p>'+esc(reason)+'</p><div>'+controls+'</div></footer></article>'
}
