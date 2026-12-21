import {roman} from './world.js'
import {sites} from "./vikingMuster.js"
import {VIKING_ROLES,tribes,clanInk} from './vikings.js'
import {button,esc,ico,timeStr} from './ui.js'
import {ravenArt} from './raven-stills.js'
export const ravenMark='<svg viewBox="0 0 64 64" class="ravenMark" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#192531" stroke="#efcc8d" stroke-width="2"/><circle cx="32" cy="32" r="25" fill="#e1ceac"/><path fill="#9f3930" d="M32 7A25 25 0 0 0 7 32H32V57A25 25 0 0 0 57 32H32Z"/><g stroke="#3b241d" stroke-width="1" opacity=".42"><path d="M16 13v38m8-43v48m8-49v50m8-49v48m8-43v38"/></g><g fill="#e9c384">'+Array.from({length:12},(_,i)=>'<circle cx="32" cy="4.5" r="1.25" transform="rotate('+30*i+' 32 32)"/>').join('')+'</g><path fill="#18202c" stroke="#f6cf8e" stroke-width="1.1" d="M12 18l13 6 7 5 7-5 13-6-4 9-5 1 4 2-3 5-6 2-3 4 2 7-5-3-5 3 2-7-3-4-6-2-3-5 4-2-5-1z"/><circle cx="32" cy="32" r="8.5" fill="#4a3731" stroke="#edbe7e" stroke-width="1.5"/><circle cx="32" cy="32" r="6" fill="#9a6d3d"/><circle cx="30" cy="30" r="3.2" fill="#ffe1a0"/></svg>'
export const traits={
 shield:'Shield wall',axe:'Battle rage',berserk:'Charge and fury',bow:'Long shot',carl:'Cleave',
 bondi:'Shield line',hird:'Ulfberht swords',knight:'Heavy cavalry',maiden:'Spear throw',skane:'Armour piercing',
 volur:'Blessing',villager:'Settlement',grove:'Sacred ground',hall:'Viking stronghold',tower:'Viking lookout',
 longhouse:'Community',baugr:'Barracks',konungr:'Feasting',valdemar:'Defence',gullinn:'Berserkers',
 rikets:'Crossbow garrison',cathedral:'Tithes',stave:'Wonder',
 ship:'Archer transport',drakkar:'Boarding nets',demo:'Demolition',knarr:'Fishing and transport'
}
export const forts={
 hall:{name:'Raven Longhouse',hp:3600,atk:17,range:12,description:'Destroy the longhouse to stop winter raids. Each clan fights every rival, including your own realm.'},
 tower:{name:'Raven Watch',hp:1250,atk:15,range:14,description:'Watchtowers fire on enemies approaching the longhouse. Strike from beyond their 14 m range.'},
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
 return button('ravens',ravenMark+'<em>Vikings</em><b></b>','ravenOpen','Viking tribes · Winter raids'+(phone?'':' · Shift + J'))
}
export function updateRaven(s,el){
 const a=nextClan(s),soon=!a.dead&&a.nextRaid-s.time<=30
 const status=a.dead?'Fallen':raidIn(s,a)
 if(el.lastElementChild.textContent!==status)el.lastElementChild.textContent=status
 el.classList.toggle('soon',soon)
}
export function ravenGuide(s,a=nextClan(s)){
 const clans=tribes(s),group=raiders(s,a),target=group[0]?.raidTarget
 const label=a.dead?'Longhouse destroyed':group.length?'Raiding '+(target===0?'your realm':esc(s.players[target]?.nation)):a.raids?'Raid repelled':'First winter'
 const h=s.index.get(a.hallId)
 const desc=a.dead?esc(a.name)+' has fallen. Its raiders have withdrawn.':'After three seasons, the Vikings land each winter. They take turns attacking the surviving realms. Destroy their longhouse to stop the raids.'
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
  '<strong>'+esc(p.banner)+'</strong><span>'+(p.dead?'Fallen':raidIn(s,p))+'</span></button>').join('')+'</nav>'
 return '<section class="rPanel" role="dialog" aria-label="'+esc(a.name)+'">'+
 '<header>'+ravenMark+'<div><small>Vikings &nbsp; / &nbsp; Winter raids</small><h2>'+esc(a.name)+'</h2></div>'+button('cancel',ico('close'),'rClose','Close Viking report')+'</header>'+
 '<div class="rScroll" tabindex="0" aria-label="Viking units, ships and settlement">'+tabs+'<div class="rLead"><div><h3>'+label+'</h3><p>'+desc+'</p><div>'+summary+'</div></div>'+
 '<button class="rFort" data-act="rmodel-hall" aria-label="View Raven Longhouse in 3D Gallery"><img alt="" src="'+(ravenArt['raven-hall']||'')+'"/>'+(h?.hp>0?'<span>Longhouse · '+Math.ceil(h.hp)+' HP</span>':'')+'</button></div>'+
 cards+'</div>'+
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
