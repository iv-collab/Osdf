import {items} from './world.js'

// Coordinates on the tactics board run east and south. Local north is the front.
export const formations=[
 ['Line','Stretch the front across open ground. Spearmen meet the charge while archers fire from behind.','spear'],
 ['Wedge','Lead with mounted lancers. Aim the point at a gap between two enemy companies.','horse'],
 ['Square','Keep the ranks compact at a crossing. Close with the first rank while the rest follow.','spear'],
 ['Loose','Leave gaps between archers to spread out against a bombard or mangonel.','bow'],
 ['Column','Take a narrow road two abreast. Deploy into a line before charging.','mixed'],
 ['Crescent','Bring the wings forward first to catch a charging enemy between them.','horse'],
 ['Echelon','Advance one side first. Refuse the other flank until the enemy turns.','mixed'],
 ['Ring','Surround vulnerable archers and healers with a perimeter of close fighters.','spear'],
 ['Wall','Pack shields and pikes into a shallow front across a gate. Keep a second rank close.','spear']
]
export const facing=['Travel','N','NE','E','SE','S','SW','W','NW']
export const spacing=['Tight','Normal','Wide']
export const centre=group=>group.reduce((p,u)=>({x:p.x+u.x/group.length,z:p.z+u.z/group.length}),{x:0,z:0})
export function arm(u){
 const i=items[u.def]
 return u.arm||(i?.ship?'ship':i?.siege?'engine':u.riding?'horse':i?.civ?'support':u.range>4?'bow':'spear')
}
export function localSlots(f,n){
 const a=[]
 function row(count,z,dx=1,dz=0,x=0){
  for(let i=0;i<count;i++){const c=i-(count-1)*.5;a.push([c*dx+x,z+c*dz])}
 }
 if(f==='Ring'){
  let left=n,rad=0
  while(left){
   const count=left<=7?left:Math.min(left,Math.ceil(Math.sqrt(left)*3.25))
   rad=Math.max(count/(Math.PI*2),Math.sqrt(left)*.54)
   if(count===1)rad=0
   for(let j=0;j<count;j++){
    const angle=Math.PI*2*j/count
    a.push([Math.sin(angle)*rad,-Math.cos(angle)*rad])
   }
   left-=count
  }
 }else if(f==='Wedge'){
  for(let j=1;a.length<n;j++)row(Math.min(n-a.length,2*j-1),j)
 }else{
  const c=Math.ceil(Math.sqrt(n)),cols=Math.min(n,({Line:Math.max(7,c*2),Loose:c,Column:2,Wall:Math.max(4,Math.ceil(c*1.6)),Echelon:c+1,Crescent:Math.max(6,c*2)})[f]||c)
  for(let j=0;a.length<n;j++){
   const k=Math.min(n-a.length,cols)
   if(f==='Crescent'){
    for(let i=0;i<k;i++){let x=i-(k-1)/2;a.push([x,1.25*j-x*x/cols])}
   }else if(f==='Echelon')row(k,j*1.17,1,.48,j*.38)
   else if(f==='Loose')row(k,j*1.54,1.65,0,j%2*.77)
   else if(f==='Wall')row(k,j*.9,.84,0,j%2*.42)
   else row(k,j)
  }
 }
 const x=a.reduce((s,v)=>s+v[0],0)/n,z=a.reduce((s,v)=>s+v[1],0)/n
 return a.map(([i,j])=>[i-x,j-z])
}
export function arrange(s,group,t){
 const n=group.length
 if(n<=1)return [[0,0]]
 const f=s.formation||'Line',origin=centre(group),dx=t.x-origin.x,dz=t.z-origin.z
 const direction=s.facing>0?(s.facing-1)*Math.PI/4:Math.hypot(dx,dz)>.15?Math.atan2(dx,-dz):0
 const c=Math.cos(direction),r=Math.sin(direction)
 const slots=localSlots(f,n)
 const order=group.map((u,j)=>{
  const role=arm(u),rank=({spear:1,horse:f==='Wedge'||f==='Crescent'?0:2,bow:3,support:4,engine:5,ship:6})[role]||0
  return {j,rank,role,across:u.x*c+u.z*r}
 }).sort((a,b)=>a.rank-b.rank||a.across-b.across||a.j-b.j)
 const scale=([1.13,1.46,2.1][s.spacing]||1.46)*(order.some(u=>u.role==='ship')?3.5:order.some(u=>u.role==='engine')?1.65:order.some(u=>u.role==='horse')?1.26:1)
 const out=[]
 out.angle=Math.PI-direction
 order.forEach(({j},i)=>{
  const [x,z]=slots[i]
  out[j]=[scale*(x*c-z*r),scale*(x*r+z*c)]
 })
 return out
}
