import {packLevel} from './treasure.js'

// The key is stable in saves even if the display order or name changes.
// Three paths share one skill slot and one clock to prevent swapping past cooldowns.
export const paths=[
 {id:'edge',name:'Vanguard',active:'fury',color:'#ed8253',seal:'M11 33 32 7 53 33 32 24ZM32 9V56M18 45 32 37 46 45'},
 {id:'wall',name:'Sentinel',active:'bastion',color:'#84cfff',seal:'M9 15 32 7 55 15 51 35 32 56 13 35ZM32 7V56M16 21 32 27 48 21'},
 {id:'trail',name:'Pathfinder',active:'wind',color:'#89d9a1',seal:'M10 31 32 8 54 31 32 21ZM16 49 32 34 48 49M32 21V56'}
]
const passive=(id,name,icon,max,effect)=>({id,name,icon,max,effect})
const active=(id,name,icon,duration,cooldown,description)=>({id,name,icon,duration,cooldown,description,max:1})
const branches=[
 [passive('edge','Keen Edge','blade',3,{attack:.04}),
  active('fury','Fury','axe',10,36,'+45% attack'),
  passive('tempo','Quick Grip','gloves',3,{haste:.03}),
  passive('ember','Ember','ruby',2,{attack:.10}),
  passive('blood','Blood Oath','pike',1,{attack:.08,haste:.05})],
 [passive('wall','Rivets','mail',3,{armor:1}),
  active('bastion','Bastion','shield',9,40,'−50% incoming damage'),
  passive('guard','Endurance','helm',3,{guard:.03}),
  passive('rime','Rime','frost',2,{armor:2}),
  passive('citadel','Citadel','relic',1,{armor:3,guard:.04})],
 [passive('trail','Light Step','boots',3,{speed:.04}),
  active('wind','Tailwind','cloak',13,34,'+45% speed and gathering'),
  passive('forage','Forager','tools',3,{gather:.08}),
  passive('gale','Gale','pendant',2,{speed:.10}),
  passive('ranger','Outrider','bow',1,{speed:.08,gather:.15})]
]
for(const [i,nodes] of branches.entries()){
 for(const [j,node] of nodes.entries()){
   const parents=[[],[0],[1],[1],[2,3]][j]
   node.parents=parents.map(k=>nodes[k].id)
   node.branch=i
   node.type=['Passive','Active','Passive','Upgrade','Mastery'][j]
   node.level=[1,1,2,2,4][j]
 }
 paths[i].nodes=nodes
}
export const skills=Object.fromEntries(branches.flat().map(n=>[n.id,n]))
const masteries=branches.map(b=>b[4].id)
const own=(o,key)=>Object.prototype.hasOwnProperty.call(o,key)
export function skillRank(u,key){
 if(!own(skills,key))return 0
 return Math.max(0,Math.min(skills[key].max,u.talents?.[key]|0))
}
export function pointsSpent(u){
 let total=0
 if(u.talents)for(const id in u.talents)total+=skillRank(u,id)
 return total
}
export const pointsLeft=u=>Math.max(0,2*packLevel(u)-pointsSpent(u))
const inPath=(u,i)=>branches[i].reduce((v,n)=>v+skillRank(u,n.id),0)

export function learnReason(u,key){
 if(!own(skills,key))return 'Unknown skill'
 const n=skills[key]
 if(skillRank(u,key)>=n.max)return n.max===1?'Learned':'Maximum rank'
 if(n.type==='Mastery'){
   const taken=masteries.find(id=>skillRank(u,id))
   if(taken)return 'Refund '+skills[taken].name+' to change mastery'
 }
 if(packLevel(u)<n.level)return 'Reach level '+n.level
 const missing=n.parents.filter(id=>!skillRank(u,id))
 if(missing.length)return 'Learn '+missing.map(id=>skills[id].name).join(' and ')+' first'
 if(n.type==='Mastery'&&inPath(u,n.branch)<5)return 'Spend 5 points in '+paths[n.branch].name
 if(!pointsLeft(u))return 'Gain a level for more points'
 return ''
}

export function learn(u,key){
 const reason=learnReason(u,key)
 if(reason)return reason
 u.talents??={}
 u.talents[key]=skillRank(u,key)+1
 if(skills[key].duration&&!equippedSkill(u))u.focusSkill=key
 return ''
}
export function refundReason(u,key){
 const rank=skillRank(u,key)
 if(!rank)return 'No ranks to refund'
 const n=skills[key],branch=branches[n.branch]
 if(rank===1){
   const below=branch.find(v=>v.parents.includes(key)&&skillRank(u,v.id))
   if(below)return 'Refund '+below.name+' first'
 }
 if(n.type!=='Mastery'&&skillRank(u,branch[4].id)&&inPath(u,n.branch)<=6)
   return 'Refund '+branch[4].name+' first'
 return ''
}
export function refund(u,key){
 const reason=refundReason(u,key)
 if(reason)return reason
 const next=skillRank(u,key)-1
 if(next)u.talents[key]=next
 else{
  delete u.talents[key]
  if(key===u.focusSkill)u.focusSkill=''
  if(key===u.skillCast){delete u.skillCast;delete u.skillUntilPack}
 }
 return ''
}
export function resetTalents(u){
 u.talents={}
 u.focusSkill=''
 delete u.skillCast
 delete u.skillUntilPack
 // Never clear skillReady when refunding points.
 return ''
}
export function equippedSkill(u){
 const k=u.focusSkill
 return k&&own(skills,k)&&skills[k].duration&&skillRank(u,k)?k:''
}
export function assignSkill(u,key){
 if(!skillRank(u,key)||!skills[key].duration)return 'Learn an active skill first'
 u.focusSkill=key
 return ''
}
export function castSkill(u,now){
 if(!u||u.hp<=0||u.kind&&u.kind!=='u')return 'Select a living unit'
 const key=equippedSkill(u)
 if(!key)return 'Assign a skill in the Armoury'
 if(u.skillReady>now)return 'Ready in '+Math.ceil(u.skillReady-now)+'s'
 const n=skills[key]
 u.skillCast=key
 u.skillReady=now+n.cooldown
 u.skillUntilPack=now+n.duration
 return ''
}

// Called during movement and combat. Reading the tree never creates state
// for AI units or older saves. Only requests with a clock include timed effects.
export function talentBonus(u,now){
 const t=u?.talents
 const out={attack:0,armor:0,speed:0,gather:0,guard:0,haste:0}
 if(!t)return out
 const r=k=>skillRank(u,k)
 out.attack=.04*r('edge')+.08*r('blood')
 out.haste=.03*r('tempo')+.05*r('blood')
 out.armor=r('wall')+3*r('citadel')
 out.guard=.03*r('guard')+.04*r('citadel')
 out.speed=.04*r('trail')+.08*r('ranger')
 out.gather=.08*r('forage')+.15*r('ranger')
 if(u.skillUntilPack>now&&r(u.skillCast)){
   if(u.skillCast==='fury')out.attack+=.45+.10*r('ember')
   if(u.skillCast==='bastion'){out.guard+=.50;out.armor+=2*r('rime')}
   if(u.skillCast==='wind'){out.speed+=.45+.10*r('gale');out.gather+=.45}
 }
 return out
}
