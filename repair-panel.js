import {items,dist} from './world.js'
import {esc,ico,costText} from './ui.js'
import {profileFor} from './folk-profile.js'
import {repairPlan} from './repair-orders.js'

const idle=u=>!u.task||u.task==='idle'
const jobs={build:'Building',upgradeSite:'Modernizing',upgrade:'Training',walk:'Moving',
 march:'Marching',visit:'Trading',loot:'Looting',sweep:'Collecting loot',bury:'Burying',
 drop:'Delivering',treat:'Healing',attack:'Fighting',hold:'Holding',borough:'Working'}
function taskName(u,target){
 if(idle(u))return 'Idle'
 if((u.task==='build'||u.task==='upgradeSite')&&u.target===target.id)return 'On this site'
 if(u.task==='gather')return ('Gathering '+(u.job||'')).trim()
 return jobs[u.task]||'Working'
}

// Small heraldic portraits use the same colours, names and hairstyles as People.
// Rendering them here keeps even a long list independent of WebGL contexts.
const haircuts=[
 'M11 23Q8 5 24 6Q40 6 37 23L32 14Q23 19 15 14Z',
 'M10 28Q5 13 14 9Q22 1 32 7Q42 10 38 29L33 17Q21 20 18 13L13 23Z',
 'M11 26Q3 22 8 15Q4 8 14 8Q16 0 23 5Q30 0 34 8Q44 8 40 17Q45 21 37 25L33 16Q30 18 26 15Q18 20 15 15Z',
 'M10 25Q6 10 19 8C8-1 35-2 29 8Q41 11 38 25Q34 16 24 13Q18 17 10 25',
 'M10 27Q4 9 23 6L23 14L12 21ZM25 6Q42 8 38 26L34 20L25 14Z',
 'M10 24Q7 17 11 11L7 9Q19 2 31 7Q42 9 38 26L33 15L12 19Z',
 'M10 24Q6 8 22 6Q39 4 38 25L32 17L21 12L14 17Z',
 'M10 27Q2 6 21 6Q38 1 40 22L37 29L32 16Q24 18 18 12L12 25Z'
]
function portrait(p){
 const long=[1,4,6,7].includes(p.style)
 const beard=p.beard&&p.beard<4?'<path fill="'+p.hair+'" opacity="'+(p.beard===1?.4:1)+'" d="M12 24Q19 35 24 32Q31 35 36 24L34 34L24 '+(p.beard===3?43:38)+'L14 34Z"/>':''
 return `<svg class="crewFace" aria-hidden="true" viewBox="0 0 48 48">
  <circle cx="24" cy="24" r="24" fill="${p.team}"/>
  <path fill="#06101b" opacity=".56" d="M0 0H48V48H0Z"/>
  ${long?'<path fill="'+p.hair+'" d="M10 15L5 44H43L38 15Z"/>':''}
  <path fill="${p.cloth}" d="M0 48V43Q24 26 48 43V48Z"/>
  <path stroke="${p.trim}" stroke-width="2" fill="none" d="M11 37L24 45L37 37"/>
  <path fill="${p.skin}" d="M19 29H29V37L24 41L19 37ZM10 27L8 21Q8 18 12 20Q11 7 24 7Q37 7 36 20Q40 18 40 21L38 27H35Q32 37 24 37Q16 37 13 27Z"/>
  <path fill="#3c0c06" opacity=".23" d="M25 14L22 27L26 28L24 30V36Q32 36 36 22Z"/>
  <path fill="${p.hair}" d="${haircuts[p.style]}"/>
  <path fill="none" stroke="#291814" stroke-width="1.7" d="M14 20L21 21M27 21L34 20M17 23H20M28 23H31"/>
  ${beard}
  <path fill="none" stroke="${p.beard?p.hair:'#833f34'}" stroke-width="${p.beard?2.8:1.55}" d="M19 32Q24 ${p.beard?28:33} 29 32"/>
 </svg>`
}
const check='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10L8 15L17 5" stroke="currentColor" fill="none" stroke-width="2.8"/></svg>'
function workerButton(u,p,target,selected){
 const a=profileFor(u,u.livery||p.color,p.era)
 const name=esc(u.nickname||a.name),role=esc(items[u.def]?.title||'Villager')
 const task=esc(taskName(u,target)),d=Math.round(dist(u,target))
 return `<button type="button" class="crewPerson" data-act="crewToggle-${u.id}" aria-pressed="${selected}" title="${name} · ${role} · ${task} · ${d} m">
  ${portrait(a)}
  <span class="crewWho"><b>${name}</b><small>${role} · <span class="${idle(u)?'crewFree':''}">${task}</span></small></span>
  <span class="crewDistance">${d} m</span><span class="crewCheck">${check}</span>
 </button>`
}
function quick(key,label,disabled=false){
 return '<button type="button" data-act="crew'+key+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
}
function gauge(target,kind){
 const hp=Math.max(0,Math.ceil(target.hp||0)),max=Math.ceil(target.max||0)
 const pct=kind==='finish'?(target.wallWork?.progress||target.site):kind==='upgrade'?1-target.up/6:max?hp/max:0
 const amount=Math.max(0,Math.min(100,Math.floor(100*pct)||0))
 const text=kind==='rebuild'?'Ruins':kind==='finish'||kind==='upgrade'?amount+'% complete':hp+' / '+max+' HP'
 return '<div class="crewHealth"><span><i style="width:'+amount+'%"></i></span>'+text+'</div>'
}

export function repairPanel(s,target,workers,chosen,pic,report=''){
 const p=s.players[0],i=items[target.def],plan=repairPlan(s,target)
 const {kind,cost,issue}=plan
 const title=esc(i?.title||'Building'),label=esc(plan.label||'Repair')
 const available=workers.filter(idle).length
 const picks=workers.filter(u=>chosen.has(u.id))
 const busy=picks.filter(u=>!idle(u)&&u.target!==target.id).length
 const priced=Object.values(cost||{}).some(v=>v>0)
 const estimate=kind==='repair'||kind==='douse'
 const warning=kind==='douse'&&!(p.stock?.wood>0)?'Dousing only · No wood in storage':
  estimate&&cost?.wood>p.stock?.wood?'Low wood · Repairs may stop early':''
 const notice=issue||report||(!workers.length?'No villagers available':!picks.length?'Choose villagers to send':
  warning||(busy?busy+(busy===1?' villager will change tasks':' villagers will change tasks'):''))
 const blocked=!!issue||!kind||!picks.length
 return `<section class="crewSheet" role="dialog" aria-modal="true" aria-label="${label} · ${title}">
  <header class="crewHead">
   ${pic(i,target.era)}
   <div class="crewTarget"><span>${label}</span><h2 title="${title}">${title}</h2>${gauge(target,kind)}</div>
   <div class="crewCost"><span>${priced?(estimate?'Est. full repair':'Rebuild cost'):'Materials'}</span>
    <div>${priced?costText(cost):kind==='douse'?'Free to douse':'No extra cost'}</div></div>
   <button type="button" class="crewClose" data-act="cancel" aria-label="Close crew selection">${ico('close')}</button>
  </header>
  <nav class="crewTools" aria-label="Select villagers">
   <h3>Villagers <b>${workers.length}</b></h3>
   ${quick('Nearest',ico('target')+'Nearest',!workers.length)}
   ${quick('Idle','Idle <b>'+available+'</b>',!available)}
   ${quick('All','All',!workers.length)}
   ${quick('Clear','Clear',!picks.length)}
  </nav>
  <div class="crewScroll" role="group" aria-label="Villagers" tabindex="0">
   ${workers.map(u=>workerButton(u,p,target,chosen.has(u.id))).join('')||
   '<p class="crewEmpty">'+ico('people')+'Train a villager or free one from duty.</p>'}
  </div>
  <footer class="crewFoot">
   <div class="crewStatus" role="status"><strong>${ico('people')}${picks.length} selected</strong>
    ${notice?'<p class="'+(issue||report||warning&&notice===warning?'crewIssue':'')+'">'+esc(notice)+'</p>':''}</div>
   <button type="button" class="crewSend" data-act="crewSend"${blocked?' disabled':''}>${ico(kind==='douse'?'flame':'hammer')}Send crew</button>
  </footer>
 </section>`
}
