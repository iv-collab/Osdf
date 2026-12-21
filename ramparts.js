import {hasSpringald} from './stone-combat.js'
import {stonePart} from './stone-kit.js'
import {B,items,dist} from './world.js'
import {isBatterySite,batteryOptions,batterySpecs} from './siege-works.js'
import {wallCapacity,isGate,isReady,isWall,garrison} from './walls.js'
import {missingBuilding} from './building-rules.js'
import {button,esc,ico} from './ui.js'

const number=n=>Math.ceil(n).toLocaleString('en-US')
const mounts=batterySpecs
const ammunition={fire:'Fire',iron:'Iron',frost:'Frost'}
export const emplacementLabel=b=>mounts[b?.emplacement]?.name||''
const title=b=>b.bastion?'Round bastion':b.keep?'Castle manor':items[b.def].title
const image=(paths,view='0 0 96 80')=>'<svg aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="'+view+'" stroke="#2b1d1b" stroke-width="1.5" stroke-linejoin="round">'+paths+'</svg>'

// Timber, bronze and steel are drawn separately so that the installed
// machine and its projectile can also be shown on the selected parapet.
const fire='<path fill="#d14c20" d="M37 67Q9 50 31 25L33 38Q48 23 43 2Q64 14 66 40L74 28Q87 55 60 68Z"/><path fill="#ffb632" stroke="none" d="M37 62Q27 53 38 39L40 48Q51 38 52 21Q64 36 61 46L69 41Q73 54 57 66Z"/><path fill="#fff3a8" stroke="none" d="M43 62Q36 58 45 45L48 50L55 37Q64 56 52 64Z"/>'
const wheel=(x,y)=>'<g transform="translate('+x+' '+y+') skewY(-12)"><ellipse rx="11" ry="13" fill="#6c3823" stroke="#1b1515" stroke-width="4"/><path d="M-9 0H9M0 -10V10M-6 -7L6 7M-6 7L6 -7" stroke="#bd8653" stroke-width="3"/><ellipse rx="4" ry="5" fill="#c6ced1"/></g>'
const pictures={
 ballista:'<path fill="#8d4a2a" d="M13 57 43 47 74 52 80 63 47 76 11 67Z"/><path fill="#d59953" d="M13 57 44 45 81 53 47 67Z"/><path fill="#804423" stroke="#c68340" stroke-width="4" d="M26 56 37 29 62 61M45 58 48 32 65 51"/><path fill="#653823" d="M14 41 74 12 83 15 83 21 24 53 14 51Z"/><path fill="#bf773e" d="M14 41 73 12 84 15 23 47Z"/><path fill="none" stroke="#f8e6bf" d="M18 10 21 42 57 62"/><path fill="none" stroke="#592919" stroke-width="9" d="M15 10Q79 20 57 64"/><path fill="none" stroke="#d4a066" stroke-width="4" d="M15 8Q79 18 57 62"/><path d="M22 41 82 11" stroke="#ffd99c" stroke-width="3"/><path fill="#d3e2e8" d="M75 10 94 4 82 16 81 12 76 14Z"/><path fill="#ad3028" d="M37 33 21 33 15 40 22 41 19 47 27 46Z"/><path fill="#efb95d" d="M34 14 49 17 48 35 33 32ZM53 35 67 38 65 54 51 51Z"/><path stroke="#271d20" stroke-width="2.5" d="M34 19 49 22M34 26 49 29M52 40 66 44M52 46 66 50"/>',
 firepot:'<path fill="#6d3724" d="M7 56 57 40 86 48 87 56 31 72 7 64Z"/><path fill="#c17d42" d="M7 55 57 39 86 47 30 63Z"/>'+wheel(20,56)+wheel(70,50)+'<path fill="none" stroke="#553222" stroke-width="9" d="M36 58 55 16 78 46M30 48 50 15 71 42"/><path stroke="#daa15f" stroke-width="4" fill="none" d="M34 56 54 16 76 44"/><path stroke="#482619" stroke-width="9" d="M16 17 57 53"/><path stroke="#c97b3a" stroke-width="4" d="M16 15 57 51"/><g transform="translate(-1 -4) scale(.43 .39)">'+fire+'</g><path fill="#90a5b2" d="M6 17 36 10Q34 31 13 27Z"/><path stroke="#f7d094" stroke-width="2" d="M47 48 59 42M44 44 56 38M41 40 53 34M30 21 50 15"/>'+wheel(39,62),
 oil:'<path stroke="#bf8150" stroke-width="5" d="M10 69 14 34 83 34 88 69M13 42H82"/><path fill="#435364" d="M15 32Q17 77 48 75Q82 76 81 32Z"/><path fill="#a0acb2" d="M20 36Q21 60 38 66L31 37Z"/><ellipse fill="#ebb468" cx="48" cy="33" rx="35" ry="10"/><ellipse fill="#641916" cx="48" cy="32" rx="31" ry="6"/><g transform="translate(15 -1) scale(.71 .52)">'+fire+'</g><path fill="#eb8828" d="M54 33Q66 31 74 37L74 62Q68 70 68 55V47Q64 41 62 51L62 70Q57 75 55 66Z"/>',
 iron:'<circle cx="48" cy="43" r="32" fill="#343a47" stroke="#ddd1ad"/><circle cx="44" cy="39" r="27" stroke="none" fill="#607081"/><path fill="#a1b4c0" stroke="none" d="M20 35Q27 10 56 18Q44 19 36 49Z"/><ellipse cx="35" cy="25" rx="8" ry="4" fill="#ebf8ff" stroke="none"/>',
 frost:'<g stroke="#c7fdff" stroke-width="4" fill="none">'+[0,60,120].map(a=>'<path transform="rotate('+a+' 48 40)" d="M48 4V76M38 11 48 21 58 11M38 69 48 59 58 69"/>').join('')+'</g><path fill="#73c9fb" stroke="#d4fbff" d="M48 22 64 31V49L48 58 32 49V31Z"/><path fill="#318bd5" stroke="#d4fbff" d="M48 40 64 31V49L48 58Z"/>',
 fire,
 bastion:'<path fill="#8b9097" d="M19 27H74V77H19Z"/><path fill="#d3c7b5" d="M19 27H48V77H19Z"/><path fill="#b9ac9d" d="M12 12H23V21H33V12H44V21H55V12H66V21H76V12H84V30L75 37H20L12 30Z"/><path d="M29 43V58M63 43V58M23 51H35M57 51H69" stroke-width="3"/><path fill="#ae4537" d="M38 34H58V63L48 74 38 63Z"/><path fill="#f3c464" d="M48 40L54 50 48 61 42 50Z"/>'
}
function illustration(b,staff){
 const siege=pictures[b.emplacement]||(hasSpringald(b)?pictures.ballista:null),tower=!isWall(b)||items[b.def]===B[51],gate=isGate(items[b.def])
 const stone=![B[43],B[50],B[56]].includes(items[b.def])
 const background='<defs><linearGradient id="rpSky" x2="0" y2="1"><stop stop-color="#214164"/><stop offset="1" stop-color="#edaf6c"/></linearGradient><pattern id="rpRock" width="21" height="14" patternUnits="userSpaceOnUse"><path d="M0 0H21M0 7H21M4 0V7M15 7V14" stroke="#3b363440" fill="none"/></pattern></defs><path fill="url(#rpSky)" d="M0 0H320V144H0Z"/><circle cx="244" cy="52" r="38" fill="#fdd68150" stroke="none"/><circle cx="244" cy="52" r="29" fill="#ffdf92" stroke="none"/><path fill="#53606c" stroke="none" d="M0 63 46 34 99 84 133 63 232 105 283 50 320 66V144H0Z"/><path fill="#193141" stroke="none" d="M0 64 51 95 93 86 157 106 258 94 320 57V144H0Z"/>'
 const wall='<path fill="'+(stone?'#b9af9d':'#ac754e')+'" d="M0 106H320V144H0Z"/><path fill="url(#rpRock)" d="M0 106H320V144H0Z"/><path stroke-width="13" stroke-dasharray="13 8" stroke="'+(stone?'#e1d4b8':'#d69d63')+'" d="M0 101H320"/><path stroke="#5d4834" d="M0 111H320"/>'
 const soldiers=staff.map((v,j)=>'<g transform="translate('+(j%2?213+Math.floor(j/2)*15:105-Math.floor(j/2)*15)+' 77)"><path fill="#182737" d="M-5 25V5Q0 0 6 6V25Z"/><path d="M-5 4Q-4 -5 1 -4Q7 -4 6 4Z" fill="#bbb9b6"/><path d="M7 -12V21" stroke="#3d271f" stroke-width="2"/><path d="M7 -18L10 -9H4Z" fill="#f3ded6"/><circle cy="13" r="7" stroke="#c4b799" fill="#31567f"/></g>').join('')
 const gateArt=gate?'<path stroke="#ded0ac" stroke-width="4" fill="#241f21" d="M134 146Q140 102 160 110Q184 107 186 146"/><path d="M144 116V144M155 110V144M166 110V144M177 116V144M138 123H182M135 136H185" stroke="#8c6950" stroke-width="3"/>':''
 const flag='<g transform="translate('+(tower?251:42)+' 11)"><path stroke="#dbb464" stroke-width="2" d="M0 1V99"/><path stroke="#e1af55" fill="#a53626" d="M1 4Q25 2 44 13L31 18L41 29 1 24Z"/><path fill="#edc16c" d="M14 7 21 14 14 22 8 14Z"/></g>'
 const mount=siege?'<g transform="'+(tower?'translate(109 0) scale(1.05)':'translate(102 8) scale(1.19)')+'">'+siege+'</g>':''
 const round='<path d="M75 100Q160 114 245 100V144H75Z" fill="url(#rpDrum)"/>'+
  '<path d="M75 100Q160 114 245 100V144H75Z" fill="url(#rpRock)"/>'+
  '<path fill="url(#rpDrum)" stroke="#594d40" d="M69 94Q160 110 251 94V108L244 115Q160 130 76 115L69 108Z"/>'+
  '<path d="M69 91Q160 106 251 91" stroke-dasharray="11 8" stroke="#dacfb6" stroke-width="12"/>'+
  '<path fill="none" stroke="#f4e0bb" stroke-width="2" d="M70 106Q160 122 250 106"/>'+
  '<path d="M106 124V141M100 130H112M214 124V141M208 130H220" stroke="#231f1e" stroke-width="4"/>'+
  '<path fill="#94372b" stroke="#ecc67d" d="M145 108H175V132L160 143 145 132Z"/>'+
  '<path fill="#ecc67d" d="M160 111 167 123 160 135 153 123Z"/>'
 const structure=tower&&!siege&&!b.bastion?'<g transform="translate(73 47) scale(1.8 1.27)">'+pictures.bastion+'</g>':''
 const drum='<defs><linearGradient id="rpDrum"><stop stop-color="#958675"/><stop offset=".24" stop-color="#dbcdb1"/><stop offset=".65" stop-color="#aea18f"/><stop offset="1" stop-color="#665f59"/></linearGradient></defs>'
 return image(background+flag+mount+soldiers+wall+structure+(tower?drum+round:'')+gateArt,'0 0 320 144')
}
const complete=(s,p,d)=>s.things.some(b=>b.team===p.id&&b.kind==='b'&&b.hp>0&&b.def===d.id&&!b.site)
const price=(cost={})=>Object.entries(cost||{}).filter(([,v])=>v>0).map(([k,v])=>number(v)+' '+esc(k)).join(' · ')||'Free'
export function batterySites(s,p,origin){
 return s.things.filter(b=>b.team===p.id&&b.hp>0&&isBatterySite(b)).sort((a,b)=>Number(!!a.site)-Number(!!b.site)||dist(a,origin)-dist(b,origin)||a.id-b.id)
}
function workshop(s,p,fee){
 const d=B[29]
 if(complete(s,p,d))return ''
 const required=missingBuilding(s,p,d)||d
 const site=s.things.find(b=>b.team===p.id&&b.kind==='b'&&b.hp>0&&b.def===required.id&&b.site)
 const action=site?'inspect-'+site.id:'place-'+required.id
 return '<div class="rpWorkshop">'+ico('hammer')+'<div><b>Siege Workshop required</b><p>Finish a workshop to fit weapons or change ammunition. Mounted weapons keep firing if it falls.</p></div>'+
  button(action,(site?'Find site':'Build '+esc(required.title))+(site?'':'<small>'+price(fee(p,required))+'</small>'),'rpBuild')+'</div>'
}
function weapon(b,o,confirm){
 const {key,name,detail,cost,reason}=o
 const remove=key==='dismantle',equipped=key===b.emplacement||key===b.ammo&&b.emplacement
 const ammo=key in ammunition
 const change=b.emplacement&&key in mounts
 const verb=equipped?(ammo?'Loaded':'Mounted'):confirm===key?'Confirm':remove?'Remove':change?'Replace':ammo?'Load':key==='bastion'?'Upgrade':'Install'
 const locked=!!reason||equipped,art=pictures[key],spec=mounts[key]
 const stats=spec?'<span class="rpSpecs">'+spec.damage+' damage · '+spec.range+' m · every '+spec.delay+' s</span>':''
 const notice=confirm===key?(remove?'Remove ':'Replace ')+emplacementLabel(b)+' without a refund?':locked&&!equipped&&reason!=='Finish a Siege Workshop'?esc(reason):''
 return '<div class="rpOption '+(ammo?'rpAmmo ':'')+(remove?'rpRemove ':'')+(equipped?'current':'')+'">'+
  (art?image(art):'')+'<div><b>'+esc(name)+'</b>'+stats+'<p>'+esc(spec?.effect||detail)+'</p>'+
  (!equipped&&!remove?'<small>'+price(cost)+'</small>':'')+(notice?'<em>'+notice+'</em>':'')+'</div>'+
  '<button type="button" class="rpBuy" data-act="rampFit-'+key+'" '+(locked?'disabled':'')+' aria-label="'+esc(verb+' '+name)+'">'+verb+'</button></div>'
}
export function ramparts(s,p,sites,b,fee,confirm=''){
 const index=sites.indexOf(b),options=b?batteryOptions(s,p,b):[],crew=b&&isReady(b)?garrison(s,b):[]
 const byKey=Object.fromEntries(options.map(o=>[o.key,o]))
 const group=keys=>keys.map(k=>byKey[k]?weapon(b,byKey[k],confirm):'').join('')
 const panel=group(['ballista','firepot','oil']),ammo=group(['iron','fire','frost'])
 const fort=b&&isWall(b),cap=fort?wallCapacity(b):0
 const list=sites.map((t,j)=>'<option value="'+t.id+'"'+(t===b?' selected':'')+'>'+(j+1)+' · '+esc(title(t))+' · '+Math.round(t.x)+', '+Math.round(t.z)+(t.site?' · Building':t.emplacement?' · '+esc(emplacementLabel(t)):'')+'</option>').join('')
 const siege=emplacementLabel(b),need=workshop(s,p,fee)
 const weaponStatus=siege?siege+' · '+(ammunition[b.ammo]||'Ready'):hasSpringald(b)?'Springald · 60 damage · 16 m · 3.9 s':'No weapon mounted'
 return '<article class="rpSheet" aria-label="Ramparts"><header><h2>'+ico('wall')+'Ramparts</h2><div class="rpWorkshop '+(need?'':'ready')+'">'+ico('hammer')+(need?'Workshop for upgrades':'Siege Workshop ready')+'</div>'+button('cancel',ico('close'),'rpClose','Close ramparts')+'</header>'+
 '<div class="rpScroll">'+need+(b?'<div class="rpChoice">'+button('rampPrev',ico('back'),'','Previous defence')+
 '<select class="rpSelect" aria-label="Choose a defence">'+list+'</select>'+button('rampNext',ico('forward'),'','Next defence')+
 button('rampFocus',ico('target')+'<span>View site</span>','rpFocus','Find selected defence on the map')+'</div>'+
 '<main><div class="rpColumn"><section class="rpSite">'+illustration(b,crew)+'<div class="rpIdentity"><h3>'+esc(title(b))+'</h3>'+
 '<div><b>'+number(b.hp)+' / '+number(b.max)+' HP</b><span>'+indexLabel(index,sites.length)+'</span></div><meter min="0" max="'+b.max+'" value="'+b.hp+'"></meter>'+
 '<p>'+esc(b.site?'Under construction':weaponStatus)+'</p></div></section>'+
 (fort?'<section class="rpGarrison"><h3>'+ico('people')+'Garrison <small>'+crew.length+' / '+cap+'</small></h3>'+
 '<div class="rpSlots">'+Array.from({length:cap},(_,j)=>'<i class="'+(j<crew.length?'posted':'')+'">'+ico('shield')+'</i>').join('')+'</div>'+
 '<p>'+(stonePart(items[b.def])?'Stone cover · −25% ranged and −50% siege damage. ':'Timber cover · −15% ranged damage. ')+'Posted shooters gain 3 m of base reach. Use the inner ladder.</p>'+
 (b.def===B[51].id?'<p>One rooftop weapon. Remove a workshop engine to restore the springald.</p>':'')+
 (b.def===B[44].id?'<p>'+(b.wallWork?'Building '+esc(items[b.wallWork.def].title):'Select this wall on the map to fit a gate or tower.')+'</p>':'')+
 (isReady(b)?'<div><button data-act="rampPost" '+(crew.length>=cap?'disabled':'')+'>'+(crew.length>=cap?'Fully posted':'Post troops')+'</button><button data-act="rampRecall" '+(crew.length?'':'disabled')+'>Recall</button></div>':'')+'</section>':'')+
 group(['bastion'])+(!fort?'<section class="rpGarrison rpHint"><h3>'+ico('wall')+'Wall duty</h3><p>Choose a wall, gate or wall tower to post foot soldiers. Upgrade a stone wall or wall tower for six posts.</p></section>':'')+'</div><div class="rpColumn">'+
 (panel?'<h3>Mounted weapon</h3>'+panel:'')+
 (ammo?'<h3>Ammunition</h3><div class="rpLoads">'+ammo+'</div>':'')+
 group(['dismantle'])+
 (!options.length?'<p>Finish this defence before fitting a weapon.</p>':'')+
 '</div></main>':'<div class="rpEmpty"><h3>Choose a firing position</h3><p>Build a wall, tower, gate or castle, then open Ramparts to fit a weapon.</p></div>')+'</div>'+
 '<footer><p>Weapons fire automatically. Range starts at the wall.</p>'+button('catalog-Defence',ico('hammer')+'Build defences')+'</footer></article>'
}
const indexLabel=(index,total)=>'Site '+(index+1)+' of '+total
