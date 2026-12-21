import {footprint} from './scale.js'
import {isWall,wallPlot} from './walls.js'
import {crossesLot,existingPlot,pointGap,tooClose} from './plots.js'
import {terrainIssue,touchesNode} from './terrain-lots.js'
export {terrainIssue,touchesNode}

export function foundationIssue(s,i,lot){
 if(!lot||![lot.x,lot.z,lot.angle].every(Number.isFinite))return 'Choose a building site'
 const issue=terrainIssue(s.map,i,lot)
 if(issue)return issue
 if(s.sites?.some(a=>!a.salvage&&pointGap(lot,a)<a.r+.4))return 'Keep the ancient site clear'
 if(s.roads?.some(r=>crossesLot(lot,r)))return 'Keep the road clear'
 const reach=Math.hypot(lot.w,lot.d)/2
 for(const b of s.things){
  if(b.kind!=='b'||b.hp<=0||Math.abs(lot.x-b.x)>reach+16||Math.abs(lot.z-b.z)>reach+16)continue
  if(isWall(b)){
   if(tooClose(lot,wallPlot(b)))return 'Blocked by a wall'
  }else{
   const other=existingPlot(s,b)
   if(other?tooClose(lot,other):pointGap(lot,b)<b.r+.36)return 'Blocked by a building'
  }
 }
 const clearsWood=footprint(i)>=3
 for(const n of s.nodes)if(n.amount>0&&!(clearsWood&&n.type==='wood')&&touchesNode(lot,n))return 'Clear the resources first'
}
