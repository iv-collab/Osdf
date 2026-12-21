import {items,roman} from './world.js'
import {sites} from "./vikingMuster.js"
import {norsePanel} from './vikingCiv.js'
import {VIKING_ROLES,tribes,clanInk} from './vikings.js'
import {button,esc,ico,timeStr} from './ui.js'
import {ravenArt} from './village-art.js'
import {treatyStatus} from './viking-peace.js'
import {YEAR} from './caldera.js'
export const ravenMark='<svg viewBox="0 0 64 64" class="ravenMark" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#192531" stroke="#efcc8d" stroke-width="2"/><circle cx="32" cy="32" r="25" fill="#e1ceac"/><path fill="#9f3930" d="M32 7A25 25 0 0 0 7 32H32V57A25 25 0 0 0 57 32H32Z"/><g stroke="#3b241d" stroke-width="1" opacity=".42"><path d="M16 13v38m8-43v48m8-49v50m8-49v48m8-43v38"/></g><g fill="#e9c384">'+Array.from({length:12},(_,i)=>'<circle cx="32" cy="4.5" r="1.25" transform="rotate('+30*i+' 32 32)"/>').join('')+'</g><path fill="#18202c" stroke="#f6cf8e" stroke-width="1.1" d="M12 18l13 6 7 5 7-5 13-6-4 9-5 1 4 2-3 5-6 2-3 4 2 7-5-3-5 3 2-7-3-4-6-2-3-5 4-2-5-1z"/><circle cx="32" cy="32" r="8.5" fill="#4a3731" stroke="#edbe7e" stroke-width="1.5"/><circle cx="32" cy="32" r="6" fill="#9a6d3d"/><circle cx="30" cy="30" r="3.2" fill="#ffe1a0"/></svg>'
export const traits={
 shield:'Shield wall',axe:'Battle rage',berserk:'Charge and fury',bow:'Long shot',carl:'Cleave',
 bondi:'Shield line',hird:'Ulfberht swords',knight:'Heavy cavalry',maiden:'Spear throw',skane:'Armour piercing',
 volur:'Blessing',villager:'Settlement',grove:'Sacred ground',hall:'Viking stronghold',tower:'Viking lookout',
 palisade:'Timber wall',
 longhouse:'Community',baugr:'Barracks',konungr:'Feasting',valdemar:'Defence',gullinn:'Berserkers',
 rikets:'Crossbow garrison',cathedral:'Tithes',stave:'Wonder',
 ship:'Archer transport',drakkar:'Boarding nets',demo:'Demolition',knarr:'Fishing and transport'
}
export const forts={
 hall:{name:'Raven Longhouse',hp:3600,atk:17,range:12,description:'Destroy the original longhouse to end raids. Burnt Viking buildings can yield epic weapons, artifacts or Immortal Stones.'},
 tower:{name:'Raven Watch',hp:1250,atk:15,range:14,description:'Watchtowers fire on enemies approaching the longhouse. Strike from beyond their 14 m range.'},
 palisade:{name:'Viking Palisade',description:'Timber walls protect the approaches to the village. Flank the ends or use siege weapons to make a breach.'},
 grove:{name:'Sacred Grove',facts:[['+1','Armour'],['2 HP/s','Healing'],[3,'Grove limit']],description:'Sacrifice a Völur at a sacred site to train Berserkers. Troops within 12 m heal 2 HP per second and gain 1 armour.'}
}
const landmarks=Object.fromEntries(sites.map(({key,name,item,req,cost,description})=>[
 key==='hall'?'longhouse':key,
 {name,description,item,style:key,attachment:key==='hall'?'farm':'',era:req,
  facts:[[item.m.HP,'Base health'],[roman[req],'Era'],[cost.wood,'Wood']]}
]))
const groups=[
 ['Winter raiders',['shield','axe','berserk','bow','carl']],
 ['Realm warriors',['bondi','hird','maiden','skane','knight']],
 ['Fleet',['ship','drakkar','demo','knarr']],
 ['Settlement',['villager','volur','grove','tower','hall']],
 ['Viking buildings',Object.keys(landmarks)]
]
export const north={...VIKING_ROLES,...forts,...landmarks}
export const galleryOrder=groups.flatMap(([,keys])=>keys)
export {tribes,clanInk}
export const nextClan=s=>tribes(s).filter(a=>!a.dead).sort((a,b)=>a.nextRaid-b.nextRaid)[0]||s.vikings
export const raiders=(s,p)=>s.things.filter(u=>(!p||u.team===p.id)&&u.wave&&u.viking&&u.kind==='u'&&u.hp>0).sort((a,b)=>b.wave-a.wave)
export const raidIn=(s,p=nextClan(s))=>timeStr(Math.max(0,Math.ceil(p.nextRaid-s.time)))
export function ravenButton(phone){
 return button('ravens',ravenMark+'<em>Vikings</em><b></b>','ravenOpen','Viking tribes · Peace & raids'+(phone?'':' · Shift + J'))
}
export function updateRaven(s,el){
 const a=nextClan(s),soon=!a.dead&&a.nextRaid-s.time<=30
 const status=a.dead?'Fallen':raidIn(s,a)
 if(el.lastElementChild.textContent!==status)el.lastElementChild.textContent=status
 el.classList.toggle('soon',soon)
}
const treatySeal=`<svg class="rSeal" viewBox="0 0 64 72" aria-hidden="true">
 <defs>
  <linearGradient id="rParchment"><stop stop-color="#9a6236"/><stop offset=".18" stop-color="#f6d69d"/><stop offset=".7" stop-color="#ffeac0"/><stop offset="1" stop-color="#c19664"/></linearGradient>
  <radialGradient id="rWax" cx=".35" cy=".35"><stop stop-color="#e75e43"/><stop offset="1" stop-color="#7b251a"/></radialGradient>
 </defs>
 <path fill="url(#rParchment)" stroke="#6b4224" stroke-width="1.5" d="M7 6H49Q57 6 57 13V49L51 58H6Q12 56 12 50V15H5Q2 7 7 6Z"/>
 <path fill="#975728" d="M6 15Q4 7 8 7T12 15M6 57Q12 56 11 47H49Q47 56 52 57Z"/>
 <path fill="url(#rParchment)" stroke="#835628" d="M7 58Q2 58 2 50H47Q47 58 52 58Z"/>
 <path d="M18 15H49L34 26Z" fill="#94643f"/><path d="M19 30H45M19 35H34M19 40H28" stroke="#996942" stroke-linecap="round" stroke-width="2"/>
 <path d="M42 45L33 66L41 63L44 69L48 52L54 66L56 61L63 63L55 43" fill="#a6372b" stroke="#6f1c19"/>
 <circle cx="48" cy="45" r="13" fill="url(#rWax)" stroke="#6d261d"/>
 <circle cx="48" cy="45" r="10" fill="none" stroke="#ec9264"/>
 <path d="M40 41L45 42L48 44L51 42L56 41L53 45L51 46L48 51L45 46L43 45Z" fill="#ffcf88"/>
</svg>`
function seasonalPeace(t){
 const {active,auto,remaining,cost,gold,unlock,locked,available}=t
 const short=Math.max(0,cost-Math.floor(gold)),duration=timeStr(YEAR/4)
 const state=active?timeStr(remaining)+' left':locked?'Locked':'No treaty'
 const terms=active
  ?auto?'At expiry, auto-renew spends '+cost+' gold for another season.':'Auto-renew is off. Peace ends when the timer runs out.'
  :'Stop hostilities with this clan for one season ('+duration+').'
 const warning=locked?'Reach epoch '+roman[unlock]+' to negotiate.':
  short&&(!active||auto)?'You need '+short+' more gold'+(active?' to renew.':'.'):
  !active&&!available?'Negotiations are unavailable.':''
 const control=active?
  '<button type="button" class="rRenew" data-act="rrenew" aria-label="Auto-renew seasonal peace" aria-pressed="'+!!auto+'">Auto-renew <span>'+(auto?'On':'Off')+'</span></button>':
  '<button type="button" class="rBuy" data-act="rpeace"'+(available&&!locked&&!short?'':' disabled')+'>Buy peace</button>'
 return `<section class="rPeace${active?' rPact':''}" aria-label="Seasonal peace">
  ${treatySeal}
  <div class="rTerms">
   <div><h3>Seasonal peace</h3><span>${state}</span></div>
   <p>${terms}</p>${warning?'<p class="rWarning">'+warning+'</p>':''}
  </div>
  <div class="rTribute">
   <span>${ico('coin')}<b>${cost}</b> gold / season</span>
   <span>Treasury <b>${Math.floor(gold)}</b> gold</span>
  </div>${control}
 </section>`
}
// The battle clock stops inside the drawer. Recount when it opens or changes
// clan. Passengers leave s.things on boarding, so focus their ship instead.
function villageCensus(s,a){
 const land=new Map(),aboard=new Map(),fleet=new Map(),buildings=new Map()
 const alive=u=>u.team===a.id&&u.hp>0&&!u.dead&&!u.gone
 function record(group,u,target=u){
  const i=items[u.def],b=u.kind==='b',main=b&&u.id===a.hallId
  const key=main?'capital':u.clanRole||u.clanHome||u.clanSite||u.viking||u.norse||u.def
  const category=b&&u.site?'site-'+u.id:key+'-'+(u.clanTier||0)
  if(!group.has(category)){
   const name=u.nickname||north[key]?.name||i?.title||(b?'Building':'Unit')
   group.set(category,{name,icon:i?.i||(b?'house':'people'),id:target.id,count:0,site:b&&u.site})
  }
  group.get(category).count++
 }
 for(const u of s.things){
  if(!alive(u))continue
  if(u.kind==='b')record(buildings,u)
  if(u.kind!=='u')continue
  record(items[u.def]?.ship?fleet:land,u)
  if(Array.isArray(u.cargo))for(const rider of u.cargo)if(alive(rider))record(aboard,rider,u)
 }
 return [land,aboard,fleet,buildings].map(group=>{
  const rows=[...group.values()].sort((a,b)=>Number(!!b.site)-Number(!!a.site)||b.count-a.count||a.name.localeCompare(b.name))
  return {rows,count:rows.reduce((sum,row)=>sum+row.count,0)}
 })
}
function censusRows(label,group,passengers=false){
 if(!group.count)return ''
 return '<section><h3>'+label+' <b>'+group.count+'</b></h3>'+group.rows.map(row=>{
  const name=esc(row.name),work=row.site?' · '+Math.floor(row.site*100)+'% built':''
  const hint=(passengers?'Find ship carrying ':'Find ')+name+work+' · '+row.count
  return '<button type="button" class="rvRow" data-act="rvfocus-'+Number(row.id)+'" aria-label="'+hint+'">'+
   ico(row.icon)+'<span>'+name+(work?'<span>'+work+'</span>':'')+'</span><b>'+row.count+'</b>'+ico('target')+'</button>'
 }).join('')+'</section>'
}
function villageProgress(data,research){
 if(!data)return ''
 const {techs,sagas,stones,attachments,halls}=data
 const study=new Map(halls.filter(h=>h.study).map(h=>[h.study,h.seconds]))
 const hallsText=halls.map(h=>{
  const room=attachments.find(t=>t.key===h.attachment)
  const detail=[room?.name||'No attachment',h.boosted?'Blessed':'',h.study?h.study+' · '+timeStr(h.seconds):''].filter(Boolean).join(' · ')
  return '<button type="button" class="rvHall" data-act="rvfocus-'+Number(h.id)+'">'+ico('house')+'<span><b>'+esc(h.name)+'</b>'+esc(detail)+'</span>'+ico('target')+'</button>'
 }).join('')
 function fold(title,icon,count,rows,render){
  return '<details><summary>'+ico(icon)+'<strong>'+title+'</strong><b>'+count+' / '+rows.length+'</b></summary>'+
   '<div class="rvProgress">'+rows.map(t=>'<div class="'+(t.done?'rvDone':'')+'">'+
    '<div><b>'+esc(t.name)+'</b><span>'+(t.done?'Complete':render(t))+'</span></div>'+
    (t.goal&&!t.done?'<progress max="'+t.goal+'" value="'+t.count+'" aria-label="'+esc(t.name)+'"></progress>':'')+
    '<p>'+esc(t.goal&&!t.done?t.task:t.bonus)+'</p></div>').join('')+'</div></details>'
 }
 return (halls.length?'<section class="rvHalls"><h3>Longhouses <b>'+data.villagers+' / '+data.capacity+' villagers</b></h3><div>'+hallsText+'</div></section>':'')+
  fold('Research','anvil',research,techs,t=>study.has(t.name)?timeStr(study.get(t.name))+' left':'Era '+roman[t.era])+
  fold('Sagas','relic',stones,sagas,t=>t.count+' / '+t.goal)
}
function patrolRows(s,a){
 const rows=[]
 for(const g of a.patrols||[]){
  const live=g.ids.map(id=>s.index.get(id)).filter(u=>u?.hp>0&&u.team===a.id&&u.clanPatrol===g.id)
  if(!live.length)continue
  const state=g.mode==='fight'?'Fighting':g.mode==='return'?'Returning':'Roaming'
  rows.push({name:'Patrol '+g.id+' · '+state,icon:'shield',id:live[0].id,count:live.length})
 }
 return censusRows('On patrol',{rows,count:rows.reduce((n,r)=>n+r.count,0)})
}
function villageReport(s,a){
 if(a.dead)return ''
 const [land,aboard,fleet,buildings]=villageCensus(s,a),data=norsePanel(s,a)
 const research=data?.techs.filter(t=>t.done).length||0
 const status=[a.era?'Era '+roman[a.era]:'',data?research+'/'+data.techs.length+'&nbsp;upgrades':'',
  data?data.stones+'/'+data.sagas.length+'&nbsp;sagas':''].filter(Boolean).join(' · ')
 const stat=(group,label)=>'<span><b>'+group.count+'</b>'+label+'</span>'
 return '<details class="rVillage"><summary>'+ico('fortplan')+'<span><strong>Village report</strong>'+status+'</span>'+
  '<span class="rvTotals">'+stat(land,'On land')+stat(aboard,'Aboard')+stat(fleet,'Ships')+stat(buildings,'Buildings')+'</span></summary>'+
  '<div class="rvBody"><p>Select a row to locate it on the map.'+(aboard.count?' Passengers link to their ship.':'')+'</p>'+
  '<div class="rvCensus"><div>'+patrolRows(s,a)+censusRows('On land',land)+censusRows('Aboard',aboard,true)+censusRows('Fleet',fleet)+
  (!land.count&&!fleet.count?'<p>No units recruited yet.</p>':'')+'</div>'+censusRows('Village buildings',buildings)+'</div>'+
  villageProgress(data,research)+'</div></details>'
}
export function ravenGuide(s,a=nextClan(s)){
 const clans=tribes(s),group=raiders(s,a),target=group[0]?.raidTarget
 const treaties=clans.map(c=>treatyStatus(s,c)),current=treaties[clans.indexOf(a)]||treatyStatus(s,a)
 const label=a.dead?'Original longhouse destroyed':current.active?'At peace with your realm':group.length?'Raiding '+(target===0?'your realm':esc(s.players[target]?.nation)):a.raids?'Raid repelled':'First winter'
 const h=s.index.get(a.hallId)
 const desc=a.dead?esc(a.name)+' has fallen. Its raiders have withdrawn.':'Patrols explore the map in groups of 2–4. Select a patrol in Village report to find it. Raids sail each winter. Destroy this clan’s original longhouse to stop raids. Burnt buildings can yield epic weapons, artifacts or Immortal Stones.'
 const population='<span class="rPopulation">'+ico('people')+'Population <b>'+current.count+' / '+current.cap+'</b></span>'
 const summary=a.dead?'':(group.length?group.length+' in the field · ':'')+(a.raids?'Next raid':'First raid')+' in <b>'+raidIn(s,a)+'</b>'
 const action=(act,glyph,tag)=>button(act,ico(glyph)+tag,'rAction')
 const card=k=>{
  const v=north[k]
  const stats=v.item?'Era '+roman[v.era]+' · '+v.item.m.HP+' HP':v.facts?'Healing · Armour':v.hp+' HP · '+v.atk+' ATK'
  return '<button class="rCard" data-act="rmodel-'+k+'" aria-label="View '+v.name+' in 3D Gallery"><div class="rArt"><img src="'+(ravenArt['raven-'+k]||'')+'" alt=""/></div><div><h3>'+v.name+'</h3><span class="rStats">'+stats+'</span><p>'+esc(v.description)+'</p></div></button>'
 }
 const cards=groups.map(([label,keys],i)=>'<div class="rRule">'+label+(i===0?'<span>Inspect a model</span>':'')+'</div><div class="rCards">'+keys.map(card).join('')+'</div>').join('')
 const tabs=clans.length<2?'':'<nav class="rClans" aria-label="Viking tribes">'+clans.map((p,i)=>
  '<button type="button" aria-pressed="'+(a===p)+'" data-act="rclan-'+i+'" style="--ink:'+clanInk(p)+'">'+
  '<strong>'+esc(p.banner)+'</strong><span class="rCount" aria-label="Population '+treaties[i].count+' of '+treaties[i].cap+'">'+ico('people')+treaties[i].count+'/'+treaties[i].cap+'</span>'+
  '<span>'+(p.dead?'Fallen':treaties[i].active?'Peace':raidIn(s,p))+'</span></button>').join('')+'</nav>'
 return '<section class="rPanel" role="dialog" aria-label="'+esc(a.name)+'">'+
 '<header>'+ravenMark+'<div><small>Vikings &nbsp; / &nbsp; Diplomacy</small><h2>'+esc(a.name)+'</h2></div>'+button('cancel',ico('close'),'rClose','Close Viking report')+'</header>'+
 '<div class="rScroll" tabindex="0" aria-label="Viking diplomacy, units, ships and settlement">'+tabs+'<div class="rLead"><div><h3>'+label+'</h3><p>'+desc+'</p><div class="rReport">'+population+'<span>'+summary+'</span></div></div>'+
 '<button class="rFort" data-act="rmodel-hall" aria-label="View Raven Longhouse in 3D Gallery"><img alt="" src="'+(ravenArt['raven-hall']||'')+'"/>'+(h?.hp>0?'<span>Original hall · '+Math.ceil(h.hp)+' HP</span>':'')+'</button></div>'+
 (a.dead?'':seasonalPeace(current))+villageReport(s,a)+cards+'</div>'+
 '<footer>'+action('base','keep','Home')+(!a.dead?action('rhall','target','Find camp'):'')+(group.length&&!a.dead?action('rwave','battle','Find raid'):'')+'</footer></section>'
}
export function drawRaven(s,m,k){
 for(const a of tribes(s)){
 if(a.dead)continue
 m.save();m.translate(a.x,a.z);m.scale(k,k)
 m.fillStyle=a.color;m.strokeStyle='#ffedcd';m.lineWidth=1.1
 m.beginPath();m.arc(0,0,5.25,0,Math.PI*2);m.fill();m.stroke()
 m.beginPath();m.moveTo(0,-5);m.lineTo(0,5);m.moveTo(-5,0);m.lineTo(5,0);m.stroke()
 m.beginPath();m.fillStyle='#fff0cc';m.moveTo(0,0);m.arc(0,0,4.7,0,Math.PI*.5);m.lineTo(0,0);m.arc(0,0,4.7,Math.PI,1.5*Math.PI);m.fill()
 m.fillStyle='#191920';m.beginPath();m.arc(0,0,1.9,0,Math.PI*2);m.fill()
 m.restore()
 }
}
