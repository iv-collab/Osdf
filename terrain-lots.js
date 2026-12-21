import {B} from './world.js'
import {vents} from './caldera.js'
import {corners,pointGap,tooClose,epsilon} from './plots.js'

// A winding bank can cross even when all four corners are on land.
// Each horizontal section of the river is a single interval. Checking
// the two edges against the same bank also catches a plot spanning it.
function dry(m,lot,box){
 const side=lot.x<m.river(lot.z)?-1:1
 for(let k=0;k<4;k++){
  const a=box[k],b=box[(k+1)%4]
  const n=Math.max(1,Math.ceil(Math.abs(b.z-a.z)*4))
  for(let j=0;j<n;j++){
   const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
   if(side*(x-m.river(z))<m.half(z)+.25-epsilon||m.dry?.(x,z)===false)return false
  }
 }
 return true
}
export function terrainIssue(m,i,lot){
 const box=corners(lot)
 if(box.some(q=>q.x< -epsilon||q.z< -epsilon||q.x>m.size+epsilon||q.z>m.size+epsilon))return 'Outside the realm'
 if(vents(m).some(v=>pointGap(lot,v)<v.core))return 'Volcanic crater'
 if(i===B[30]){
  const shore=Math.abs(lot.x-m.river(lot.z))-m.half(lot.z)
  if(shore<0||shore>3)return 'Place the dock on a river or lake shore'
 }else if(!dry(m,lot,box))return 'Too close to the water'
 for(const z of m.bridges||[]){
  const half=m.half(z)+3,x=m.river(z)
  if(Math.abs(lot.z-z)<16&&Math.abs(lot.x-x)<half+14&&tooClose(lot,{x,z,w:2*half,d:4,angle:0}))return 'Keep the bridge approach clear'
 }
}
export function touchesNode(lot,node){
 const r=node.r+.05
 if(Math.abs(node.x-lot.x)>lot.w+lot.d+r||Math.abs(node.z-lot.z)>lot.w+lot.d+r)return false
 return pointGap(lot,node)<r
}
