import {paths,skills,pointsLeft,pointsSpent,skillRank,learnReason,learn,refundReason,refund,resetTalents,assignSkill,equippedSkill} from './talents.js'
import {packLevel} from './treasure.js'
import {art} from './treasure-art.js'
import {trainSelection} from './group-training.js'

const labels={
 attack:'attack',speed:'speed',gather:'gathering',armor:'armour',
 haste:'attack cooldown',guard:'incoming damage'
}
const coordinates=[[50,12],[50,37],[24,62],[76,62],[50,87]]
const rune=path=>'<svg class="tl-rune" viewBox="0 0 64 64" aria-hidden="true"><path d="'+path.seal+'" fill="none" stroke="currentColor" stroke-width="3.5"/></svg>'
const check='<svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m3 11 5 5L19 5"/></svg>'
// Orbit and hand-cut spokes are decorative. Branch connectors always stop at
// the centres of their nodes, independent of screen shape.
const halo='<svg aria-hidden="true" class="tl-halo" viewBox="0 0 200 200" fill="none" stroke="currentColor"><circle cx="100" cy="100" r="95" stroke-dasharray="1 9"/><circle cx="100" cy="100" r="79"/><circle cx="100" cy="100" r="66" stroke-dasharray="3 4"/>'+Array.from({length:12},(_,i)=>'<path d="m100 7-5 10 5 9 5-9zM100 30v22M85 31l15 19 15-19" transform="rotate('+30*i+' 100 100)"/>').join('')+'</svg>'
const resetGlyph='<svg width="20" height="20" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 4v9h9M5 13a10.5 10.5 0 1 1 2.2 9"/></svg>'
function effect(n,r=1){
 if(n.duration)return n.description+' for '+n.duration+'s'
 return Object.entries(n.effect).map(([k,v])=>{
   const sign=['haste','guard'].includes(k)?'−':'+'
   return sign+(k==='armor'?v*r:Math.round(100*v*r)+'%')+' '+labels[k]
 }).join(' · ')
}
function badge(n,r){
 return '<span class="tl-count">'+(n.max===1&&r?check:r+'/'+n.max)+'</span>'
}
function links(u,path,selected){
 const wires=[]
 const focus=path.nodes.find(n=>n.id===selected)
 for(const [j,n] of path.nodes.entries()){
   const [x,y]=coordinates[j]
   for(const id of n.parents){
     const [a,b]=coordinates[path.nodes.findIndex(v=>v.id===id)]
     const d='M'+a+' '+b+' C'+a+' '+(b+10)+' '+x+' '+(y-10)+' '+x+' '+y
     const state=skillRank(u,n.id)?'earned':focus===n||id===selected?'interest':''
     wires.push('<path d="'+d+'" stroke="#08080a" stroke-width="6"/><path class="'+state+'" d="'+d+'"/>')
   }
 }
 return '<svg class="tl-links" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="#81674a" stroke-width="2" aria-hidden="true">'+wires.join('')+'</svg>'
}
function branch(u,path,selected){
 const assigned=equippedSkill(u)
 const nodes=path.nodes.map((n,j)=>{
   const [x,y]=coordinates[j]
   const rank=skillRank(u,n.id),reason=learnReason(u,n.id)
   const tip=n.name+' · '+rank+'/'+n.max+' · '+effect(n,rank||1)+
     (n.type==='Upgrade'?' during '+skills[path.active].name:'')+(reason?' · '+reason:'')
   const cls=['tl-node','tl-'+n.type,rank?'earned':reason?'locked':'learnable',assigned===n.id?'assigned':''].join(' ')
   return '<button type="button" class="'+cls+'" style="left:'+x+'%;top:'+y+'%" data-talent="'+n.id+'" aria-label="'+tip+'" title="'+tip+'" aria-pressed="'+(selected===n.id)+'">'+
     '<span class="tl-frame"></span><span class="tl-art" aria-hidden="true">'+art(n.icon)+'</span>'+
     badge(n,rank)+'<span class="tl-label">'+n.name+'</span></button>'
 }).join('')
 return '<div class="tl-path" style="--path:'+path.color+'"><div class="tl-caption">'+rune(path)+path.name+'</div><div class="tl-graph">'+
   halo+links(u,path,selected)+nodes+'</div></div>'
}
function action(key,text,disabled=false,tip=''){
 return '<button type="button" data-train="'+key+'"'+(disabled?' disabled':'')+(tip?' title="'+tip+'"':'')+'>'+text+'</button>'
}
function details(u,n,s,group,trained){
 const r=skillRank(u,n.id),path=paths[n.branch]
 const why=learnReason(u,n.id),blocked=refundReason(u,n.id),assigned=equippedSkill(u)===n.id
 const ready=Math.max(0,Math.ceil((u.skillReady||0)-s.time))
 const top=n.type==='Upgrade'?'During '+skills[path.active].name:n.type
 const active=!!n.duration
 const hint=active?(r?(assigned?'Press F6 or tap '+n.name+' in battle.':'Assign to replace your current skill.'):'Assign one active skill at a time.'):
  n.type==='Mastery'?'Choose one mastery across all three paths.':n.type==='Upgrade'?'Only while '+skills[path.active].name+' is active.':'Always applies once learned.'
 const note=why&&r<n.max?why:r&&blocked?blocked:hint
 const first=active&&r?action('assign',assigned?'Assigned':group?'Assign':'Assign skill',assigned):
   action('learn',r===n.max?(group?'Max rank':'Fully learned'):(r?'Rank up':'Learn')+(group?'':' · 1 pt'),!!why,why)
 const roster=group?'<div class="tl-roster" role="status">'+
   (trained===null?'1 pt each':'<strong>'+trained+' trained</strong>')+
   ' · '+group.eligible+'/'+group.total+' eligible</div>':''
 const trainAll=group?action('all','Train all',!group.eligible,
   'Spend 1 point per eligible unit for one rank of '+n.name):''
 return '<div class="tl-tip" style="--path:'+path.color+'">'+
   '<div class="tl-emblem" aria-hidden="true">'+halo+art(n.icon)+'</div>'+
   '<div class="tl-id"><div class="tl-kind">'+top+' · '+r+'/'+n.max+'</div><h3>'+n.name+'</h3></div>'+
   '<div class="tl-facts"><p>'+effect(n,r||1)+'</p>'+
    (r&&r<n.max?'<span>Next rank &nbsp; '+effect(n,r+1)+'</span>':active?'<span>'+n.cooldown+'s cooldown'+(assigned&&ready?' · Ready in '+ready+'s':'')+'</span>':'')+
   '</div><div class="tl-reason" role="status">'+note+'</div>'+
   '<div class="tl-act'+(group?' tl-party':'')+'">'+first+trainAll+
    action('refund','Refund',!!blocked,blocked||'Return one point')+roster+'</div></div>'
}
function summary(u,confirm,selected){
 const assigned=skills[equippedSkill(u)]
 const left=pointsLeft(u)
 return '<div class="tl-top">'+
   '<div class="tl-balance"><b>'+left+'</b><span>'+(left===1?'Point':'Points')+'<small> available</small></span></div>'+
   '<div class="tl-level">Level '+packLevel(u)+'<small> · '+pointsSpent(u)+' spent</small></div>'+
   (confirm?'<div class="tl-confirm" role="group" aria-label="Reset skill tree"><strong>Refund all?</strong>'+action('reset','Yes')+action('cancel','No')+'</div>':
    '<button type="button" class="tl-active" data-talent="'+(assigned?.id||paths[skills[selected].branch].active)+'" title="Only one active skill can be assigned at a time">'+
      (assigned?art(assigned.icon):'<i></i>')+'<span><small>Assigned'+(assigned?' · F6':'')+'</small>'+(assigned?.name||'No skill')+'</span></button>'+
      '<button class="tl-reset" data-train="confirm" type="button" aria-label="Reset skills" title="Refund all points"'+(!pointsSpent(u)?' disabled':'')+'>'+resetGlyph+'<span>Reset skills</span></button>')+
   '</div>'
}
export function mountTalents(container,s,p,u,changed,units=[u]){
 const root=document.createElement('div')
 root.className='tl-tree'
 let selected=equippedSkill(u)||paths.find(path=>skillRank(u,path.id))?.id||'edge'
 let confirm=false
 function paint(trained=null){
   const scroll=root.querySelector('.tl-branches')?.scrollTop||0
   const group=units.length>1?trainSelection(s,p,units,selected):null
   root.innerHTML=summary(u,confirm,selected)+'<div class="tl-body"><div class="tl-branches">'+
     paths.map(path=>branch(u,path,selected)).join('')+'</div>'+details(u,skills[selected],s,group,trained)+'</div>'
   root.querySelector('.tl-branches').scrollTop=scroll
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled)return
   const {train,talent}=b.dataset
   const wasConfirm=confirm
   confirm=train==='confirm'
   let update=false,trained=null
   if(talent)selected=talent
   if(train==='learn')update=!learn(u,selected)
   if(train==='all'){
     trained=trainSelection(s,p,units,selected,true).upgraded
     update=trained>0
   }
   if(train==='refund')update=!refund(u,selected)
   if(train==='assign')update=!assignSkill(u,selected)
   if(wasConfirm&&train==='reset'){
     resetTalents(u);update=true
   }
   paint(trained)
   if(!e.detail){
     const target=train==='confirm'?'[data-train=cancel]':'[aria-pressed=true]'
     root.querySelector(target)?.focus({preventScroll:true})
   }
   if(update)changed?.()
 })
 paint()
 container.replaceChildren(root)
 return ()=>root.remove()
}
