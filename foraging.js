import {crater} from './caldera.js'
import {dist,rand} from './world.js'
import {isWall,clearance} from './walls.js'

// Wildlife uses its own seed and never consumes the economy or combat RNG.
// Keep the original map nodes intact. Their indexes also identify trees in the renderer.
const radii={sheep:.69,deer:.78,fish:1.55},food={sheep:100,deer:140,fish:250}
const terrain=new WeakMap()
// A 1440 m map occupies 180 cells per axis. Each animal and resource is indexed
// once, with neighbouring cells checked only when a grazer needs to move.
const stride=256,bucket=(x,z)=>(x>>3)+stride*(z>>3)
const neighbours=[-stride-1,-stride,1-stride,-1,0,1,stride-1,stride,stride+1]
function track(s,n,key=bucket(n.x,n.z)){
 const grid=terrain.get(s)
 if(!grid.has(key))grid.set(key,new Set())
 grid.get(key).add(n)
}
function relocate(s,n,x,z){
 const before=bucket(n.x,n.z),after=bucket(x,z)
 if(before!==after){
  terrain.get(s).get(before).delete(n)
  track(s,n,after)
 }
 n.x=x;n.z=z
}
function openLand(s,x,z,r,self){
 const {size}=s.map
 if(x<2||z<2||x>size-2||z>size-2||Math.abs(x-s.map.river(z))<s.map.half(z)+2+r)return false
 if(crater(s.map,x,z,r))return false
 for(const b of s.things){
  if(b.kind!=='b'||b.hp<=0)continue
  const bound=Math.max(b.r,(b.span||5.6)/2+2)+r+.25
  if(Math.abs(x-b.x)>bound||Math.abs(z-b.z)>bound)continue
  if(isWall(b)?clearance(b,{x,z})<r+.25:(x-b.x)**2+(z-b.z)**2<(b.r+r+.18)**2)return false
 }
 const grid=terrain.get(s),key=bucket(x,z)
 for(const d of neighbours){
  const cell=grid.get(key+d)
  if(cell)for(const v of cell)if(v!==self&&v.amount>0&&(v.x-x)**2+(v.z-z)**2<(r+v.r+(v.species ? .23 : 0))**2)return false
 }
 return true
}
function pasture(s,x,z,r,self){
 for(let j=0;j<320;j++){
  const a=j*2.39996323,d=Math.sqrt(j)*.58,px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d
  if(openLand(s,px,pz,r,self))return {x:px,z:pz}
 }
}
function populate(s){
 const m=s.map,rng=rand(m.seed^0x7f4a7c15),trees=s.nodes.filter(t=>t.amount>0&&t.type==='wood')
 const scale=m.mapScale||1,mid=m.size/2
 function add(species,x,z,side=0){
  const max=food[species],r=radii[species]
  const animal={kind:'node',id:++s.id,type:'food',species,r,amount:max,max,x,z,oldX:x,oldZ:z,homeX:x,homeZ:z,
   side,angle:rng()*Math.PI*2,action:side?'idle':'graze',until:s.time+.25+rng()*4}
  s.wild.push(animal)
  track(s,animal)
 }
 function herd(species,x,z,count){
  for(let i=0;i<count;i++){
   const a=2.4*i,r=i===0?0:1.95
   const pt=pasture(s,x+r*Math.cos(a),z+r*Math.sin(a),radii[species])
   if(pt)add(species,pt.x,pt.z)
  }
 }
 for(const b of m.bases){
  herd('sheep',b.x-3.1,b.z+8.8,2)
  // Place the deer just outside the nearest wood, toward the town.
  const goal={x:b.x+9,z:b.z-14}
  let best=7,edge=goal
  for(const t of trees){
   if(Math.abs(t.x-goal.x)>best||Math.abs(t.z-goal.z)>best)continue
   const d=dist(goal,t),reach=dist(b,t)
   if(d<best&&reach>12){
    best=d;edge={x:t.x+(b.x-t.x)*2.65/reach,z:t.z+(b.z-t.z)*2.65/reach}
   }
  }
  herd('deer',edge.x,edge.z,2)
 }
 for(const bank of [-1,1])for(let row=0;row<4*scale;row++){
  const goal={x:mid+bank*(18+rng()*(mid-35)),z:17+row*35},species=row%3?'deer':'sheep'
  let pt,score=Infinity
  for(const t of trees){
   if((t.x-mid)*bank<=0||Math.abs(t.x-goal.x)>score||Math.abs(t.z-goal.z)>score)continue
   const d=dist(t,goal)
   if(d<score&&m.bases.every(b=>dist(b,t)>25)){
    score=d;pt=t
   }
  }
  if(pt)herd(species,pt.x+bank*2.8,pt.z,3)
 }
 // Schools hug alternating banks. Leave both bridge aprons clear.
 let side=rng()<.5?1:-1
 for(let z=6+rng()*3;z<m.size-4;z+=8+rng()*2){
  if(m.bridges.some(b=>Math.abs(b-z)<5.4))continue
  add('fish',m.river(z)+side*(m.half(z)-2.45),z,side)
  side=-side
 }
 // In each basin stock both shores. Leave a clear casting lane on the
 // bank so these richer shoals serve land workers as well as fishing craft.
 for(const lake of m.lakes||[]){
  for(const sign of [-1,1])for(let row=0;row<Math.ceil(lake.rz/7);row++){
   const j=row===0?0:Math.ceil(row/2)*(row%2?-1:1)
   const z=lake.z+j*8.6+sign*(.39+rng())
   if(m.bridges.some(b=>Math.abs(b-z)<5.4))continue
   const x=m.river(z)+sign*(m.half(z)-2.46)
   let fish=s.wild.find(v=>v.species==='fish'&&v.side===sign&&Math.hypot(x-v.x,z-v.z)<5.8)
   if(!fish){add('fish',x,z,sign);fish=s.wild[s.wild.length-1]}
   fish.max=fish.amount=420;fish.lake=lake.name
  }
 }

}

export function attachWild(s){
 terrain.set(s,new Map())
 for(const n of s.nodes)track(s,n)
 if(!s.wild){s.wild=[];populate(s)}
 else for(const n of s.wild)track(s,n)
 for(const n of s.wild)s.index.set(n.id,n)
}

// A land worker needs a dry destination. A boat can stop directly at the school.
// Try beside an obstructing dock before falling back to the main landing.
export function bankSpot(s,n){
 const {river,half}=s.map
 for(const dz of [0,1.3,-1.3,2.6,-2.6,3.8,-3.8]){
  const z=n.z+dz,x=river(z)+n.side*(half(z)+2.05)
  if(s.things.every(b=>b.kind!=='b'||b.hp<=0||
    (isWall(b)?clearance(b,{x,z})>1:(x-b.x)**2+(z-b.z)**2>(b.r+.5)**2)))return {x,z,id:n.id}
 }
 return {id:n.id,x:river(n.z)+n.side*(half(n.z)+2.05),z:n.z}
}

export function advanceWild(s,dt){
 for(const n of s.wild){
  n.oldX=n.x;n.oldZ=n.z
  const deer=n.species==='deer'
  if(n.species==='fish'){
   if(!n.amount&&n.returnAt&&s.time>=n.returnAt){n.amount=n.max;n.returnAt=0}
   if(n.until<=s.time)n.action='idle'
   continue
  }
  if(!n.amount)continue
  // New construction displaces the animal but preserves the food left in it.
  if((s.tick+n.id)%10===0&&!openLand(s,n.x,n.z,n.r,n)){
   const pt=pasture(s,n.x,n.z,n.r,n)
   if(pt){relocate(s,n,pt.x,pt.z);n.oldX=n.homeX=pt.x;n.oldZ=n.homeZ=pt.z;n.until=0}
  }
  if(n.amount<n.max){n.action='harvest';continue}
  if(deer&&!(n.shyUntil>s.time)){
   const hunter=s.things.find(u=>u.hp>0&&u.task==='gather'&&u.target===n.id&&dist(n,u)<4.4)
   if(hunter){
    n.shyUntil=s.time+20;n.action='run';n.until=s.time+1.25
    n.angle=Math.atan2(n.x-hunter.x,n.z-hunter.z)
    // The stampeded herd turns away in a loose fan. Stick to nearby
    // untargeted deer so this never chains or renews the hunter cooldown.
    const grid=terrain.get(s),key=bucket(n.x,n.z)
    for(const offset of neighbours){
     const cell=grid.get(key+offset)
     if(!cell)continue
     for(const other of cell){
      if(other===n||other.species!=='deer'||other.shyUntil>s.time||other.amount<other.max)continue
      const d=(other.x-n.x)**2+(other.z-n.z)**2
      if(d>22||s.things.some(u=>u.task==='gather'&&u.target===other.id))continue
      other.action='run';other.until=s.time+.62+(other.id%5)*.11;other.shyUntil=s.time+6
      other.angle=Math.atan2(other.x-hunter.x,other.z-hunter.z)+.22*Math.sin(other.id*2.39)
     }
    }
   }
  }
  if(s.time>=n.until){
   const rng=rand((n.id*73856093)^s.map.seed^Math.imul(s.tick,19349663))
   if(n.action==='walk'||n.action==='run'){
    n.action=rng()<.75?'graze':'idle';n.until=s.time+1.3+rng()*3.2
   }else{
    n.action='walk';n.until=s.time+1.3+rng()*2.2
    n.angle=Math.hypot(n.x-n.homeX,n.z-n.homeZ)>(deer?3:1.7)
     ?Math.atan2(n.homeX-n.x,n.homeZ-n.z)+(rng()-.5)*.8:rng()*2*Math.PI
   }
  }
  if(n.action==='walk'||n.action==='run'){
   const speed=n.action==='run'?3.2:deer?.82:.54
   const x=n.x+dt*speed*Math.sin(n.angle),z=n.z+dt*speed*Math.cos(n.angle)
   if(openLand(s,x,z,n.r,n))relocate(s,n,x,z)
   else if(n.action==='run'){
    // A fleeing animal curves around a tree or a bank, without crossing it.
    const side=n.id%2?1:-1
    let moved=false
    for(const angle of [.54,-.54,1.1,-1.1]){
     const a=n.angle+side*angle,px=n.x+dt*speed*Math.sin(a),pz=n.z+dt*speed*Math.cos(a)
     if(!openLand(s,px,pz,n.r,n))continue
     n.angle=a;relocate(s,n,px,pz);moved=true;break
    }
    if(!moved)n.until=s.time
   }else n.until=s.time
  }
 }
}
