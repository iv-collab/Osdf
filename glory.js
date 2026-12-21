export const royalModel=(item,u)=>u?.royal&&u.royalStyle==='obsidian'?{...item,royalStyle:'obsidian'}:item
export const royalPlateId=u=>u.royalStyle==='obsidian'?(u.female?'obsidianQueen':'obsidianKing'):(u.female?'queen':'king')

// The map seed and the ruler's identity determine a reign. Loading an old
// battle never advances the simulation's random stream or rerolls the crown.
export function invest(s,p){
 const d=p.court
 const ruler=s.index.get(d.lord)
 if(ruler?.royal&&!['crown','obsidian'].includes(ruler.royalStyle)){
  const choice=p.id===0?s.cfg.royalStyle:null
  // Use a separate deterministic roll so a change of costume has no
  // effect on Glory, loot or any simulation outcome.
  const roll=Math.imul((s.cfg.seed|0)^Math.imul(d.lord,0x27d4eb2d),0x6c8e9cf5)
  ruler.royalStyle=['crown','obsidian'].includes(choice)?choice:roll<0?'obsidian':'crown'
 }
 if(!d.crown||d.lord==null||d.gloryLord===d.lord&&Number.isInteger(d.glory)&&d.glory>=10&&d.glory<=30)return
 let n=(s.cfg.seed|0)^Math.imul(d.lord,0x9e3779b1)^Math.imul(p.id+1,0x85ebca6b)
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 d.glory=10+((n^(n>>>16))>>>0)%21
 d.gloryLord=d.lord
}
export function royalGlory(s,p){
 const d=p?.court
 if(!d?.crown||p.dead)return 0
 const u=s.index.get(d.lord)
 return u?.kind==='u'&&u.royal&&u.team===p.id&&u.hp>0?d.glory/100||0:0
}

export const powers={
 lion:{name:'Lion’s Call',icon:'banner',time:10,cd:45,info:'Units within 12 m recover 30% of full health and move 35% faster for 10 s.'},
 aegis:{name:'Sun Aegis',icon:'shield',time:6,cd:150,info:'Block enemy strikes against all your units for 6 s. Buildings and environmental hazards are unaffected.'}
}
export const powerWait=(s,u,key)=>Math.max(0,Math.ceil((u?.[key+'Ready']||0)-s.time))
export function invoke(s,p,u,key){
 const power=Object.hasOwn(powers,key)&&powers[key]
 if(!power||s.result||s.players[p?.id]!==p||!royalGlory(s,p)||s.index.get(p.court.lord)!==u||u.hidden||u.embarked)return 'Select a living crowned ruler'
 const left=powerWait(s,u,key)
 if(left)return power.name+' ready in '+left+' s'
 u[key+'Ready']=s.time+power.cd
 u[key+'Until']=s.time+power.time
 if(key==='lion'){
  for(const v of s.things){
   if(v.kind!=='u'||v.team!==p.id||v.hp<=0||v.hidden||v.embarked||(v.x-u.x)**2+(v.z-u.z)**2>144)continue
   v.hp=Math.min(v.max,v.hp+Math.ceil(v.max*.3))
   v.lionUntil=u.lionUntil
  }
 }
}
export function aegis(s,p){
 return !!(p?.court?.crown&&s.index.get(p.court.lord)?.aegisUntil>s.time&&royalGlory(s,p))
}
