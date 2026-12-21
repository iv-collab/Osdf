// The same colour vocabulary drives the counters, projectiles and held weapons.
export const elements={
 fire:{name:'Fire',desc:'Converted damage +15%. Ignites buildings.',color:'#ff7a28',light:[3,.21,.012]},
 frost:{name:'Frost',desc:'Slows movement by 38% for up to 3 s.',color:'#9fe9ff',light:[.24,.84,2.4]},
 storm:{name:'Lightning',desc:'Converted damage +25%.',color:'#408dff',light:[.028,.24,3]},
 poison:{name:'Poison',desc:'Weakens attacks by 20% for up to 3 s.',color:'#97f243',light:[.21,1.1,.015]},
 spirit:{name:'Spirit',desc:'Converted damage also ignores guard and wards.',color:'#ffd96c',light:[2.7,1.25,.12]},
 drain:{name:'Energy drain',desc:'Delays the next strike by up to 0.4 s.',color:'#b88aff',light:[.51,.072,2.7]},
 blood:{name:'Vitality drain',desc:'Restores 15% of converted damage dealt to troops.',color:'#ff456c',light:[2.7,.012,.14]}
}

// Freeze conversion at release. Swapping gear while an arrow flies cannot
// enchant it, and an arrow can retain its effect after its archer falls.
export function infusion(u){
 const t=u.worn?.weapon
 return t&&Object.hasOwn(elements,t.element)&&t.conversion>0?
   {element:t.element,conversion:Math.min(1,t.conversion)}:null
}
export function armamentDamage(raw,armour,gear,rune,roll){
 const c=rune?.conversion||0
 const ordinary=Math.max(2,raw-armour*(1-gear.pierce))
 const converted=Math.max(2,raw)*(rune?.element==='fire'?1.15:rune?.element==='storm'?1.25:1)
 return (ordinary*(1-c)+converted*c)*(roll<gear.crit?1.5:1)
}
export function applyInfusion(s,u,v,shot,dealt){
 if(!shot?.element||v.kind!=='u'||v.hp<=0&&shot.element!=='blood')return
 const c=shot.conversion
 switch(shot.element){
  case 'frost': v.frozen=Math.max(v.frozen||0,s.time+3*c);break
  case 'poison':v.weakenedUntil=Math.max(v.weakenedUntil||0,s.time+3*c);break
  case 'drain':{
   // Do not permanently stun a target when several archers drain together.
   if(v.drainedUntil>s.time)break
   v.drainedUntil=s.time+1.5
   const delay=.4*c
   v.cd=Math.max(v.cd||0,0)+delay
   if(v.windTarget)v.releaseAt+=delay
   break
  }
  case 'blood':if(u.hp>0)u.hp=Math.min(u.max,u.hp+.15*dealt*c);break
 }
}
