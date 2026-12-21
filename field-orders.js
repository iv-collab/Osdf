import {items,dist} from './world.js'
export const fieldSkills={
 halberdier:{name:'Brace',icon:'shield',color:'#a6dcff',range:7,cd:28,info:'Foot troops take 35% less damage for 8 s.'},
 arbalist:{name:'Aim',icon:'target',color:'#ffd875',range:9,cd:29,info:'Ranged troops gain 18% attack for 8 s.'},
 lancer:{name:'Spur',icon:'horse',color:'#fff4c2',range:8,cd:22,info:'Riders move 30% faster for 7 s.'},
 bannerKnight:{name:'Mend',icon:'plus',color:'#89ffc1',range:10,cd:42,info:'Soldiers recover 15% health. Each can benefit once per 30 s.'}
}
export const fieldKey=v=>v?.kind==='u'&&!v.viking&&items[v.def]?.civic
export function fieldGroup(s,group){
 const options=new Map()
 for(const u of group){
  const key=fieldKey(u)
  if(!fieldSkills[key]||u.hp<=0||u.post||u.onboard||u.up)continue
  if(!options.has(key)||(options.get(key).drillReady||0)>(u.drillReady||0))options.set(key,u)
 }
 return [...options].map(([key,u])=>({...fieldSkills[key],key,u,wait:Math.max(0,Math.ceil((u.drillReady||0)-s.time))}))
}
export function drill(s,p,group,type){
 const d=fieldGroup(s,group.filter(u=>u.team===p.id)).find(a=>a.key===type)
 if(!d)return 'No eligible leader'
 if(d.wait)return d.name+' ready in '+d.wait+' s'
 let affected=0
 for(const u of s.things){
  if(u.kind!=='u'||u.team!==p.id||u.hp<=0||u.onboard||dist(d.u,u)>d.range)continue
  const i=items[u.def]
  if(i.civ||i.siege||i.ship)continue
  if(type==='bannerKnight'){
   if(u.hp>=u.max||u.steadiedUntil>s.time)continue
   u.hp=Math.min(u.max,u.hp+u.max*.15);u.steadiedUntil=s.time+30
  }else{
   if(type==='lancer'&&!u.riding||type==='halberdier'&&u.riding||type==='arbalist'&&!(u.range>3))continue
   const k=type==='halberdier'?'ward':type==='arbalist'?'valor':'spurUntil',end=s.time+(type==='lancer'?7:8)
   if(u[k]>=end)continue
   u[k]=end
  }
  u.inspiredAt=s.time;affected++
 }
 if(!affected)return type==='bannerKnight'?'No wounded troops within reach':'No eligible troops in range'
 d.u.drillAt=s.time;d.u.drillReady=s.time+d.cd
 return d.name+' · '+affected+(affected===1?' soldier':' soldiers')
}
