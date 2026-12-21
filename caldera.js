export const RADIUS=30
// Weather and geological time share a year length. Opening weather only offsets the weather.
export const YEAR=540,PERIOD=YEAR*2,WARNING=45,DURATION=18
export function eruption(s,t=s.time){
 const off={active:false,warning:false,progress:0,remaining:Infinity,heat:0,scar:0,ends:0}
 if(!s.map.volcano)return off
 const age=Math.max(0,t)%PERIOD,active=t>=PERIOD&&age<DURATION,remaining=PERIOD-age
 const warning=remaining<=WARNING,ends=active?DURATION-age:0
 const heat=active?Math.min(1,.32+age*.34,ends*.26+.22):warning?.29*(1-remaining/WARNING):0
 const scar=t>=PERIOD&&age>=DURATION?Math.max(0,1-(age-DURATION)/85):0
 return {active,warning,progress:active?age/DURATION:0,remaining,heat,scar,ends}
}

// Old map fixtures hold a single mountain. New maps keep the first one
// in the same slot and expose all centers through a stable array.
const none=[]
export function vents(m){
 return m.volcanoes||(m.volcano?[m.volcano]:none)
}
export function exposed(m,pos,padding=0){
 for(const v of vents(m))if((pos.x-v.x)**2+(pos.z-v.z)**2<=(v.r+padding)**2+1e-9)return true
 return false
}
// The apron is passable when cold. Only the cone is a permanent obstacle.
export function crater(m,x,z,padding=0){
 for(const v of vents(m))if((x-v.x)**2+(z-v.z)**2<(v.core+padding)**2)return true
 return false
}
