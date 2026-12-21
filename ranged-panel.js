import {items,roman,eras,warrior,rangedBow} from './world.js'
import {esc,ico} from './ui.js'
import {goldArt} from './gold-stills.js'
import {bowScale,unitReach,rangedFamily,rangedSkill,rangedOrder,rangedCounter,rangedBonuses} from './ranged.js'

const repeat=(n,render)=>Array.from({length:n},(_,i)=>render(i)).join('')
const svg=(box,content,cls='')=>'<svg class="'+cls+'" viewBox="'+box+'" aria-hidden="true">'+content+'</svg>'
const reference=id=>'<use href="#rr-'+id+'"/>'
const mirror=part=>part+'<g transform="scale(-1 1)">'+part+'</g>'
const gold='url(#rr-gold)',iron='url(#rr-steel)',wood='url(#rr-walnut)'
const highlights=`
 <linearGradient id="rr-gold" x2="0.28" y2="1">
  <stop stop-color="#874816"/><stop offset=".18" stop-color="#fff5b4"/><stop offset=".34" stop-color="#ebb75b"/><stop offset=".57" stop-color="#965421"/><stop offset=".88" stop-color="#d49242"/><stop offset="1" stop-color="#f8ce81"/>
 </linearGradient>
 <linearGradient id="rr-steel" x2="0" y2="1">
  <stop stop-color="#263d4d"/><stop offset=".14" stop-color="#bbc8cd"/><stop offset=".23" stop-color="#faf5df"/><stop offset=".38" stop-color="#95aab2"/><stop offset=".44" stop-color="#465660"/><stop offset=".72" stop-color="#29333f"/><stop offset=".95" stop-color="#86969b"/><stop offset="1" stop-color="#273447"/>
 </linearGradient>
 <linearGradient id="rr-walnut" x1="0" y1="0" x2=".12" y2="1">
  <stop stop-color="#522811"/><stop offset=".16" stop-color="#d99454"/><stop offset=".29" stop-color="#823d20"/><stop offset=".68" stop-color="#642917"/><stop offset=".93" stop-color="#401b11"/><stop offset="1" stop-color="#a35926"/>
 </linearGradient>
 <radialGradient id="rr-jewel" cx=".35" cy=".22" r=".72">
  <stop stop-color="#fffda9"/><stop offset=".3" stop-color="#ff7843"/><stop offset=".76" stop-color="#9c1914"/><stop offset="1" stop-color="#530e09"/>
 </radialGradient>
 <g id="rr-jewel-pin">
  <circle r="8" fill="url(#rr-gold)" stroke="#64300c"/><circle r="5.6" fill="url(#rr-jewel)" stroke="#562213" stroke-width="1.5"/>
 </g>
`
function bow(epoch){
 const curved=epoch===2,long=epoch===4
 const limb=curved?'M15-44C51-52 60-44 97-11Q124 15 142-17L148-29Q148 7 125 10Q104 15 73-16Q48-36 15-30Z':
 long?'M15-47Q77-46 172 49Q88-22 15-31Z':
 'M15-45C43-49 61-43 92-17Q136 18 153 18L174 24L152 24C118 23 90-18 15-30Z'
 const grain=curved?'M27-44Q51-53 97-6Q126 19 141-10':
 long?'M17-44Q80-41 159 37':'M27-43C73-50 118 18 156 20'
 const point=curved?'148 -25':long?'170 47':'170 23'
 const band=curved?'translate(104 0) rotate(33)':long?'translate(106 -2) rotate(35)':'translate(103 -4) rotate(34)'
 return '<g transform="translate(210 118) rotate('+(curved?-14:-18)+')" stroke-linecap="round" stroke-linejoin="round">'+
  mirror('<path d="M'+point+'L0 98" fill="none" stroke="#29190d" stroke-width="3"/><path d="M'+point+'L0 98" fill="none" stroke="#dbc596" stroke-width="1.4"/>')+
  '<g transform="translate(0 -3)"><path d="M0-94V114" stroke="#211307" stroke-width="7"/><path d="M-1-96V114" stroke="#e1ae6e" stroke-width="3.3"/>'+
  '<path d="M0-114L11-85L3-88L0-82L-3-88L-11-85Z" fill="#657687" stroke="#172632" stroke-width="1.6"/><path d="M0-113L-9-87L0-91Z" fill="#ecf1df"/><path d="M0-113L0-86" stroke="#fefacf"/>'+
  '<rect x="-4" y="-89" width="8" height="11" fill="'+gold+'"/>'+
  mirror('<path d="M2 57L11 77V107L2 100Z" fill="'+(long?'#e4d7b6':'#b84022')+'" stroke="#2e2018" stroke-width="1.5"/>'+repeat(5,i=>'<path d="M2 '+(66+i*7)+'l8 9" stroke="#f3cd8c" stroke-width="1.2"/>'))+'</g>'+
  mirror('<path d="'+limb+'" fill="'+(long?iron:wood)+'" stroke="#1b110d" stroke-width="2"/>'+
   '<path d="'+grain+'" fill="none" stroke="#ffda86" stroke-width="1.5"/>'+
   '<g transform="'+band+'"><rect x="-6" y="-6" width="14" height="11" rx="1" fill="'+gold+'" stroke="#662d10"/><path d="M-3-6V5M5-6V5" stroke="#482115" stroke-width="1.5"/></g>'+
   '<path d="M18-46Q35-52 58-43Q48-42 45-36Q28-41 53-27L15-30Z" fill="'+gold+'" stroke="#552508" stroke-width="1.6"/>'+
   '<path d="M21-44L37-42L38-35L22-33Z" fill="'+(curved?'#246676':long?'#22344d':'#9a2c15')+'"/>'+
   '<g transform="translate(29 -39) scale(.54)">'+reference('jewel-pin')+'</g>'+
   '<circle cx="'+point.split(' ')[0]+'" cy="'+point.split(' ')[1]+'" r="3.3" fill="'+gold+'"/>')+
  '<g transform="translate(0 -38)"><rect x="-22" y="-10" width="44" height="20" rx="5" fill="#30221b" stroke="#0f0b09" stroke-width="1.7"/>'+
  repeat(10,i=>'<path d="M'+(-20+i*4)+' -9l4 18" stroke="'+(i%2?'#96643e':'#56412f')+'" stroke-width="2"/>')+
  mirror('<rect x="17" y="-10" width="6" height="20" rx="1" fill="'+gold+'" stroke="#36220d"/>')+'</g></g>'
}
function crossbow(){
 return `<g transform="translate(207 112) rotate(-23) scale(.91)" stroke="#160e0a" stroke-width="2" stroke-linejoin="round">
 <path d="M-188 9L-143-17L129-17L158-8L158 8L128 17H-135L-173 35L-186 30Z" fill="${wood}"/>
 <path d="M-147-11H146M-145 10H143" stroke="#d18a48"/><path d="M-183 7L-167 29L-181 36L-193 14Z" fill="${gold}"/>
 <path d="M-112-17H-101V17H-112ZM-72-17H-64V17H-72Z" fill="${gold}"/>
 <path d="M-29-12H156V12H-29Z" fill="${iron}"/>
 <path d="M148-13H185L195-6V6L185 13H148" fill="none" stroke="#b88d51" stroke-width="5"/>
 <g transform="translate(101 0) rotate(90)">
 ${mirror('<path d="M0-17C53-20 72 3 133 47L146 55Q75 22 42 13L0 14Z" fill="'+iron+'"/><path d="M0-13Q52-18 119 40" stroke="#cdddde" fill="none"/><path d="M32-12L26 12L37 15L44-7ZM105 27L101 34L116 42L119 36Z" fill="'+gold+'"/><path d="M141 52L0 157" stroke="#eed591" stroke-width="2.6"/>')}
 <rect x="-20" y="-23" width="40" height="45" rx="4" fill="${gold}"/><rect x="-13" y="-18" width="26" height="36" rx="3" fill="${iron}"/>
 </g>
 <path d="M-61-5H146V5H-61Z" fill="#c37a3c"/><path d="M-54-3H154" stroke="#ffe0a2"/>
 <path d="M135-9L171 0L135 9L139 0Z" fill="${iron}"/><path d="M-57-11H-34L-19-4H-57M-57 11H-34L-19 4H-57" fill="#b53e21"/>
 <g transform="translate(-84 0)">${reference('jewel-pin')}</g>
 </g>`
}
function firearm(epoch){
 const musket=epoch===6,rifle=epoch>=7,scope=epoch===8
 const fore=epoch===5?76:epoch===6?116:143
 return `<g transform="translate(208 113) rotate(-19)" stroke="#161318" stroke-width="1.8" stroke-linejoin="round">
 <path d="M-181 1L-121-11L-95-7L-63-11H${fore}V7L-55 16Q-70 30-87 16L-110 16L-175 48L-187 39Z" fill="${wood}"/>
 <path d="M-178 9L-131-4L-94 1M-172 35L-132 13M-167 23L-141 16M-102 10H-66M8 7H${fore-11}" stroke="#d8985c" stroke-width="1.4" fill="none"/>
 <path d="M-190 1L-177-4L-175 48L-188 45Z" fill="${rifle?iron:gold}"/>
 <path d="M-172 2L-123-8L-104-6L-118 6L-171 31Z" fill="#411e13" stroke="#bb8044"/>
 <path d="M-62-21H186V-6L-61-3Z" fill="${iron}"/>
 <path d="M-46-17H185" stroke="#edf0db" stroke-width="1.6"/>
 <path d="M-46 4H${fore+8}" stroke="#b0834f" stroke-width="3"/>
 ${[2,fore*.5,fore-9,177].map(x=>'<rect x="'+x+'" y="-21" width="9" height="'+(x===177?16:31)+'" rx="1" fill="'+(rifle?iron:gold)+'"/>').join('')}
 <path d="M-61 16Q-59 35-40 34H-28Q-8 32-13 13M-40 11Q-44 25-35 27" stroke="#c59148" stroke-width="4" fill="none"/>
 <rect x="-68" y="-14" width="62" height="24" rx="7" fill="${rifle?iron:gold}"/>
 <circle cx="-56" cy="-2" r="4" fill="#553827"/><circle cx="-16" cy="-2" r="4" fill="#553827"/>
 ${!rifle?`<path d="M-43-6Q-23-21-46-32L-39-45L-62-41L-65-25L-51-26Q-43-21-54-8Z" fill="${iron}"/><path d="M-11-15L-16-29L-8-30L-2-12H-27V-17Z" fill="${iron}"/><g transform="translate(-143 8)">${reference('jewel-pin')}</g>`:
 `<rect x="-58" y="-26" width="73" height="13" rx="5" fill="${iron}"/><path d="M-53-19L-74 6" stroke="#20252c" stroke-width="7"/><circle cx="-73" cy="7" r="6" fill="${iron}"/><rect x="-8" y="12" width="24" height="17" rx="2" fill="${iron}"/>`}
 ${scope?`<path d="M-38-25V-44M16-21V-43" stroke="#9e8d67" stroke-width="8"/><path d="M-80-48H21L44-54H59V-29H42L20-34H-80Z" fill="${iron}"/><rect x="-81" y="-51" width="20" height="20" rx="2" fill="${iron}"/><path d="M51-52V-30M-70-50V-31" stroke="#d4a753" stroke-width="3"/>`:''}
 ${musket?'<path d="M143-22V-27H155V-21M-16-22V-27H-3V-21" fill="#ad9467"/>':''}
 </g>`
}
const drawings=highlights+repeat(8,j=>'<g id="rr-weapon-'+(j+1)+'">'+(j===2?crossbow():j>=4?firearm(j+1):bow(j+1))+'</g>')
const clock=svg('0 0 32 32','<circle cx="16" cy="16" r="13"/><path d="M16 7V16L22 20"/>','ico')
const reticle=svg('0 0 32 32','<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="2"/><path d="M16 1V9M16 23V31M1 16H9M23 16H31"/>','ico')
const emblem=svg('0 0 64 64',`
 <circle cx="32" cy="32" r="26" fill="#632c1d" stroke="${gold}" stroke-width="2"/>
 <circle cx="32" cy="32" r="21" fill="none" stroke="#f8c265" stroke-width="2" stroke-dasharray="1 3"/>
 <circle cx="32" cy="32" r="17" fill="#2b2220" stroke="#c79248"/>
 ${[-42,42].map(a=>'<g transform="translate(32 32) rotate('+a+')"><path d="M0-38L7-23L2-25V18L6 24V35L0 29L-6 35V24L-2 18V-25L-7-23Z" fill="'+gold+'" stroke="#2e201b" stroke-width="1.5"/></g>').join('')}
 <g transform="translate(32 32)">${reference('jewel-pin')}</g>`,'rr-emblem')
const engraving=`
 <g fill="none" stroke="#daba79" stroke-width=".8" opacity=".38">
  <circle cx="210" cy="118" r="89"/><circle cx="210" cy="118" r="96" stroke-dasharray="1 4" stroke-width="5"/>
  <circle cx="210" cy="118" r="101"/><circle cx="210" cy="118" r="61" stroke-dasharray="3 7"/>
  <path d="M25 118H395M210 6V230" stroke-width=".6"/><path d="M35 116L39 118L35 120M385 116L381 118L385 120"/>
  ${repeat(12,i=>'<path transform="translate(210 118) rotate('+i*30+')" d="M0-109L4-101L0-85L-4-101Z" fill="#af874d"/>')}
 </g>
 ${repeat(33,i=>'<circle cx="'+((i*89+54)%346+27)+'" cy="'+(22+(i*79)%185)+'" r="'+(.42+(i%6)/5)+'" fill="#f3c983" opacity="'+(.25+i%5*.1)+'"/>')}`
const advice=[
 'Stand behind spears. Focus on the nearest light troops before cavalry can reach the line.',
 'Ride around the front and fire from the flank. Keep clear of enemy spears.',
 'Target elephants or units with 5+ armour. Reload behind your front line.',
 'Slow the leading pursuers. Fall back before their riders reach your archers.',
 'Ignite a structure or shoot heavy troops. Switch targets while the first burns.',
 'Wait for elephants or troops with 5+ armour to approach, then fire from cover.',
 'Take the first shot from long range. Use the extra reach to pick off enemy shooters.',
 'Focus the squad on enemy marksmen. Keep a second line ready to cover the retreat.'
]
const unitFor=era=>warrior(era,2)
const button=(key,label,disabled=false)=>'<button type="button" data-act="'+key+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
const amount=(n,label,kind='')=>'<span class="'+kind+'"><b>'+n+'</b> '+label+'</span>'
const weapon=e=>svg('0 0 420 236',reference('weapon-'+e),'rr-icon')
const meter=(icon,value,label)=>'<div>'+icon+'<b>'+value+'</b><small>'+label+'</small></div>'

// Keep eligibility on the same clock as the simulation. A mixed selection
// has one row per skill era, even when the realm has advanced further.
function selectedOrders(s,p,units){
 const group=Array.from({length:9},()=>({total:0,ready:0,active:0,waiting:0,next:Infinity,ends:Infinity}))
 for(const u of new Set(units)){
  if(u?.kind!=='u'||u.team!==p.id||!(u.hp>0)||u.dead||u.gone||s.index&&s.index.get(u.id)!==u)continue
  const i=items[u.def],skill=rangedSkill(i,u)
  if(!skill||!group[skill.era])continue
  const ready=rangedOrder(i,u,s.time)
  const active=rangedBonuses(i,u,s.time)?.active
  for(const a of [group[0],group[skill.era]]){
   a.total++
   if(ready)a.ready++
   else if(active){a.active++;a.ends=Math.min(a.ends,Math.ceil(u.aimUntil-s.time))}
   else if(u.aimReady>s.time)a.waiting++
   if(u.aimReady>s.time)a.next=Math.min(a.next,Math.ceil(u.aimReady-s.time))
  }
 }
 return group
}

function roster(group,epoch,unit){
 return '<nav class="rr-epochs" aria-label="Ranged unit eras">'+repeat(8,j=>{
  const n=j+1,entry=n===epoch?unit:unitFor(n),g=group[n]
  const status=[g.ready?g.ready+' ready':'',g.active?g.active+' active':'',g.waiting?g.waiting+' cooling':''].filter(Boolean).join(' · ')
  const label=esc('Era '+roman[n]+' · '+entry.title+(status?' · '+status:''))
  return '<button type="button" title="'+label+'" aria-label="'+label+'" data-act="rangeEra-'+n+'" aria-pressed="'+(epoch===n)+'">'+
   '<strong>'+roman[n]+'</strong>'+weapon(n)+'<span>'+esc(entry.title)+'</span>'+
   (status?'<i class="'+(g.ready?'rr-ready':g.active?'rr-active':'')+'">'+(g.ready||g.active||g.waiting)+'</i>':'')+'</button>'
 })+'</nav>'
}
function training(p,unit,epoch){
 const cost=Object.entries(unit.fee).map(([k,v])=>'<span>'+ico(({food:'grain',gold:'coin',iron:'ingot',wood:'log'})[k]||k)+'<b>'+v+'</b> '+esc(k)+'</span>').join('')
 return '<div class="rr-train"><div><h3>Training</h3><span>'+unit.seconds+' s base · '+unit.pop+' population</span></div>'+
  '<div class="rr-price">'+cost+'</div>'+(p.era>=epoch?button('rangeTrain-'+epoch,ico('plus')+'Train'):'<span class="rr-future">Requires era '+roman[epoch]+'</span>')+'</div>'
}
function variants(unit){
 return '<div class="rr-variants" role="group" aria-label="Era II archers">'+[unitFor(2),rangedBow].map(i=>
  '<button type="button" aria-pressed="'+(unit===i)+'" data-act="rangeVariant-'+i.id+'">'+
  ico(i===rangedBow?'bow':'horse')+esc(i.title)+'</button>').join('')+'</div>'
}
function fieldCard(unit,epoch,p,alternatives){
 const family=rangedFamily(unit),skill=rangedSkill(unit),base=rangedBonuses(unit,{def:unit.id,era:epoch},0)
 const [counter,factor]=rangedCounter(family)
 const reach=+(unitReach(unit)*bowScale(unit,p.nation)).toFixed(1)
 const tactics=unit===rangedBow?'+5 m beyond the longest bow. +20% damage. Fire from behind shields.':advice[epoch-1]
 const portrait=p.nation==='England'?goldArt.rangedBowEngland:goldArt.rangedBow
 return `<article class="rr-card" style="--rr-color:${esc(skill.color)}">
   ${alternatives?variants(unit):''}
   <div class="rr-focus">
    <div class="rr-picture">${unit===rangedBow?'<img alt="" class="rr-bowman" src="'+portrait+'">':svg('0 0 420 236',engraving+'<g class="rr-hero">'+reference('weapon-'+epoch)+'</g>','rr-engraving')}</div>
    <div class="rr-intro">
     <small>Era ${roman[epoch]} · ${esc(eras[epoch-1])}</small>
     <h2>${esc(unit.title)}</h2>
     <h3>${ico(skill.icon)}${esc(skill.name)}</h3>
     <p>${esc(skill.info)}</p>
     <div class="rr-interval">${clock}<span>${skill.time} s active</span><span>${skill.cd} s cooldown</span></div>
    </div>
   </div>
   <div class="rr-stats" aria-label="Base unit statistics">
    ${meter(ico('flame'),unit.m.HP,'Health')}${meter(ico('sword'),parseFloat(unit.m.Attack),'Attack')}
    ${meter(reticle,reach+' m','Range')}${meter(clock,base?.cycle+' s','Shot cycle')}
    ${meter(ico('shield'),unit.m['Armour (melee / ranged)'],'<span title="Melee / ranged armour">Armour<i> · melee / ranged</i></span>')}
   </div>
   <div class="rr-tactics">
    <div><h3>${reticle}Best target</h3><strong>${esc(counter)} <b>×${factor}</b></strong></div>
    <div><h3>${ico('banner')}Field tactics</h3><p>${tactics}</p></div>
   </div>
   ${training(p,unit,epoch)}
  </article>`
}
function commands(group,epoch){
 const row=group[epoch],all=group[0]
 const summary=[row.ready+' ready',row.active+' active'+(row.active?' ('+row.ends+' s)':''),row.next<Infinity?'Next in '+row.next+' s':''].filter(Boolean).join(' · ')
 const message=row.total?summary:all.total?'No era '+roman[epoch]+' shooters selected.':'Select ranged troops to use their skills.'
 const skill=rangedSkill(unitFor(epoch))
 return '<footer class="rr-command"><div aria-live="polite"><b>Era '+roman[epoch]+' orders</b><span>'+message+'</span></div><div class="rr-buttons">'+
  (all.ready>row.ready?button('rangeCast-0','Use all · '+all.ready):'')+
  button('rangeCast-'+epoch,ico(skill.icon)+'Activate '+esc(skill.name)+(row.ready?' · '+row.ready:''),!row.ready)+'</div></footer>'
}
export function rangedPanel(s,p,units,epoch,choice){
 const group=selectedOrders(s,p,units),all=group[0]
 epoch=Number(epoch)
 if(!Number.isInteger(epoch)||epoch<1||epoch>8)epoch=p.era
 const alternatives=epoch===rangedBow.e&&rangedBow.nations.includes(p.nation)
 const unit=alternatives&&choice===rangedBow?rangedBow:unitFor(epoch)
 return `<section class="rr-page" role="dialog" aria-modal="true" aria-labelledby="rr-title">
  ${svg('0 0 1 1','<defs>'+drawings+'</defs>','rr-defs')}
  <header class="rr-head"><h2 id="rr-title">${emblem}Archery orders</h2>
   <div class="rr-summary">${amount(all.total,'Ranged')}${amount(all.ready,'Ready','rr-ready')}${amount(all.active,'Active','rr-active')}${amount(all.waiting,'Cooling')}</div>
   <button type="button" data-act="cancel" aria-label="Close archery orders">${ico('close')}</button>
  </header>
  <div class="rr-scroll">${roster(group,epoch,unit)}${fieldCard(unit,epoch,p,alternatives)}</div>
  ${commands(group,epoch)}
 </section>`
}
