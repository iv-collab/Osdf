// One loss per fallen ruler. Keep the roll independent of combat and loot,
// including when recovering a vacant throne from an older campaign.
export function recordVacancy(s,p){
 const d=p.court
 if(p.dead||s.cfg.mode==='regicide')return d.incomeLoss=0
 if(Number.isInteger(d.incomeLoss)&&d.incomeLoss>=20&&d.incomeLoss<=35)return d.incomeLoss
 let n=(s.cfg.seed|0)^Math.imul(d.lord,0x27d4eb2d)^Math.imul(p.id+1,0x9e3779b1)
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return d.incomeLoss=20+(n>>>28)
}

// Apply only at the point of income. Stored resources, exchanges, refunds,
// upkeep and other expenses retain their full value.
export const incomeFactor=p=>(100-(p?.court?.incomeLoss||0))/100
