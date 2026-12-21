// Retain the five original mix points for existing players. The MP3 and
// synthesized score have different headroom, so interpolate them separately.
const points=[[0,0],[.055,.18],[.14,.46],[.29,.9],[.48,1.4]]
export function percent(n,fallback=100){
 if(typeof n==='string'&&n.trim())n=Number(n)
 return Number.isFinite(n)?Math.min(100,Math.max(0,Math.round(n))):fallback
}
export function musicPercent(n){
 const i=['0','quiet','soft','normal','loud'].indexOf(n)
 if(i>=0)return i*25
 return n===false?0:percent(n,50)
}
export function musicGains(n){
 const v=musicPercent(n)/25,k=Math.min(3,Math.floor(v))
 return points[k].map((gain,j)=>gain+(points[k+1][j]-gain)*(v-k))
}
