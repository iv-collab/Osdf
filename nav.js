import {vents} from './caldera.js'
import {tradeBonus} from './trades.js'
import {packStats} from './gear-bonus.js'
import {hostile} from './alliance.js'
import {items,clamp} from './world.js'
import {isFort,isGate,width,span} from './walls.js'
import {roadSpeed,markRoads} from './roads.js'
import {existingPlot} from './plots.js'

// A half-metre lattice near fortifications leaves a connected lane through
// gates at any angle. Unfortified maps retain the cheaper one-metre grid.
const DX=[1,-1,0,0,1,-1,1,-1],DZ=[0,0,1,-1,1,1,-1,-1]
const sq=(x,z)=>x*x+z*z
// Retain the A* scratch space across construction, gate and season changes.
// A fortified 10× field has 8.3 million cells. Keep search records only
// for visited cells and index them in lazily allocated 16 × 16 tiles.
const grids=new WeakMap()
function geometry(s,scale){
 const current=grids.get(s),map=s.map
 if(current?.scale===scale&&current.map===map)return current
 const N=map.size*scale,W=N+2,L=W*W
 const stride=Math.ceil(W/16)
 const scratch={stride,tiles:new Array(stride*stride),pool:[],touched:[],
   heap:[],cells:[],parent:[],price:[],priority:[],pos:[]}
 const terrain=new Uint8Array(L)
 const field=Array.from({length:W},(_,row)=>terrain.subarray(row*W,(row+1)*W))
 const river=new Float64Array(W)
 for(let row=1;row<=N;row++)river[row]=map.river((row-.5)/scale)
 const bridges=map.bridges.map(z=>({x:map.river(z)*scale+.5,z:z*scale+.5}))
 const grid={map,N,W,L,scale,scratch,river,bridges,terrain,field,
         cell:(x,z)=>(Math.floor(z*scale)+1)*W+Math.floor(x*scale)+1,
         X:k=>(k%W-.5)/scale,Z:k=>(Math.floor(k/W)-.5)/scale}
 grids.set(s,grid)
 return grid
}
function wallPart(b){
 const i=items[b.def],sn=Math.sin(b.angle||0),cs=Math.cos(b.angle||0)
 return {b,sn,cs,span:span(b)/2,depth:width(b),gate:isGate(i)}
}
function makeNav(s){
 const walls=[],watch=[]
 for(const b of s.things)if(b.kind==='b'&&b.hp>0&&isFort(items[b.def])){
  if(!b.site)walls.push(wallPart(b))
  if(b.site||isGate(items[b.def]))watch.push({b,site:!!b.site,locked:!!b.locked})
 }
 const m=s.map,grid=geometry(s,walls.length?2:1)
 const {N,W,scale,terrain}=grid
 for(let row=scale-1;row<N-scale+1;row++){
   const z=(row+.5)/scale,river=grid.river[row+1],start=(row+1)*W
   terrain.fill(10,start+scale,start+W-scale)
   // Each bridge spans the entire channel. Remove only open water.
   if(!s.w.winter&&!m.bridge(river,z)){
     const r=m.half(z)+1.16
     terrain.fill(0,start+Math.floor((river-r)*scale+.5)+1,start+Math.ceil((river+r)*scale+.5))
   }
 }
 const stamp=(v,r,w)=>{
   for(let z=Math.max(0,Math.floor((v.z-r)*scale));z<=Math.min(N-1,(v.z+r)*scale);z++)
     for(let x=Math.max(0,Math.floor((v.x-r)*scale));x<=Math.min(N-1,(v.x+r)*scale);x++){
       let k=(z+1)*W+x+1
       const dx=(x+.5)/scale-v.x,dz=(z+.5)/scale-v.z
       if(terrain[k]&&(v.stronghold?Math.max(Math.abs(dx),Math.abs(dz))<r:sq(dx,dz)<r*r))terrain[k]=w
     }
 }
 // Keep every point in a walkable square outside the cone, even on ice.
 for(const v of vents(m))stamp(v,v.core+Math.SQRT1_2/scale,0)
 // Trees and ore discourage passage without walling in a dense grove.
 for(let v of s.nodes)if(v.amount>0)stamp(v,v.r*.76,v.type==='wood'?19:31)
 for(const b of s.things)if(b.kind==='b'&&b.hp>0&&!isFort(items[b.def])){
   const lot=existingPlot(s,b)
   if(!lot){
     stamp(b,b.stronghold?5.4+.5/scale:.84*b.r+.13,0)
     continue
   }
   // A diagonal one-metre lane needs a little more than sqrt(2) metres
   // between blocked cell centres for a connected staircase on a 1 m grid.
   // Inset each side by a quarter cell. Exact grid-aligned plots still
   // block every interior cell and leave the street between them open.
   const cs=Math.cos(lot.angle),sn=Math.sin(lot.angle)
   const w=lot.w/2-.25/scale,d=lot.d/2-.25/scale
   const X=Math.abs(cs)*w+Math.abs(sn)*d,Z=Math.abs(sn)*w+Math.abs(cs)*d
   const xmin=Math.max(0,Math.floor((b.x-X)*scale)),xmax=Math.min(N-1,Math.floor((b.x+X)*scale))
   const zmin=Math.max(0,Math.floor((b.z-Z)*scale)),zmax=Math.min(N-1,Math.floor((b.z+Z)*scale))
   for(let z=zmin;z<=zmax;z++){
     const dz=(z+.5)/scale-b.z
     for(let x=xmin;x<=xmax;x++){
       const dx=(x+.5)/scale-b.x
       if(Math.abs(dx*cs-dz*sn)<w&&Math.abs(dx*sn+dz*cs)<d)terrain[(z+1)*W+x+1]=0
     }
   }
 }
 markRoads(s,grid)
 for(const a of s.sites||[])stamp(a,a.r,a.salvage||a.form==='bones'||a.form==='wreck'||a.form==='cache'?40:0)
 s.paths.clear()
 return s.nav={...grid,walls,watch,layers:new Map(),runs:new WeakMap(),winter:s.w.winter}
}
// A row typically has just two long stretches of walkable land. Join the
// overlapping stretches of adjacent rows to find connected regions without
// flooding and storing millions of cells per team. Shared rows are scanned
// only once for all teams and both normal and siege routes.
function passages(nav,row){
 let segments=nav.runs.get(row)
 if(segments)return segments
 segments=[]
 for(let x=1;x<=nav.N;){
   if(!row[x]){x++;continue}
   const end=row.indexOf(0,x)
   segments.push({x,end})
   x=end+1
 }
 nav.runs.set(row,segments)
 return segments
}
function components(nav,cost){
 const rows=[[]],parent=[0]
 function root(id){
   while(parent[id]!==id)id=parent[id]=parent[parent[id]]
   return id
 }
 for(let row=1;row<=nav.N;row++){
   const above=rows[row-1],runs=rows[row]=[]
   let i=0
   for(const {x,end} of passages(nav,cost[row])){
     while(i<above.length&&above[i].end<=x)i++
     let id=0
     for(let j=i;j<above.length&&above[j].x<end;j++){
       const other=root(above[j].id)
       if(id)parent[other]=id
       else id=other
     }
     if(!id){id=parent.length;parent.push(id)}
     runs.push({x,end,id})
   }
 }
 for(const runs of rows)for(const run of runs)run.id=root(run.id)
 return rows
}
function costAt(nav,k){
 return nav.cost[Math.floor(k/nav.W)]?.[k%nav.W]||0
}
function zone(nav,k){
 const x=k%nav.W
 for(const run of nav.rows[Math.floor(k/nav.W)]||[])if(x<run.end)return x<run.x?0:run.id
 return 0
}
// A dock or wall can seal a bridge approach. Follow connected stretches
// within a short strip at each bridge, so the distance estimate doesn't
// lead the search to a dead end several hundred metres from the next deck.
function availableBridges(nav){
 if(nav.winter)return []
 const {scale,rows}=nav
 return nav.bridges.filter(({x,z})=>{
   const reach=(nav.map.half((z-.5)/scale)+8)*scale
   const left=Math.round(x-reach),right=Math.round(x+reach)
   const from=Math.max(1,Math.floor(z-8*scale)),to=Math.min(nav.N,Math.ceil(z+8*scale))
   const queue=[],seen=new Set()
   for(let j=from;j<=to;j++)for(const run of rows[j]){
     if(run.x>left||run.end<=left)continue
     if(run.end>right)return true
     seen.add(run);queue.push({j,run})
   }
   for(const {j,run} of queue)for(let k=j-1;k<=j+1;k+=2){
     if(k<from||k>to)continue
     for(const next of rows[k]){
       if(next.x>=run.end||next.end<=run.x||seen.has(next))continue
       if(next.end>right)return true
       seen.add(next);queue.push({j:k,run:next})
     }
   }
   return false
 })
}
function teamNav(s,team){
 let root=s.nav
 if(!root||root.map!==s.map||root.winter!==s.w.winter||root.watch.some(g=>g.site!==!!g.b.site||g.locked!==!!g.b.locked||g.b.hp<=0))root=makeNav(s)
 if(!root.walls.length)team=-1
 if(root.layers.has(team))return root.layers.get(team)
 const {N,W,scale,field,walls}=root
 // A siege plan may cross a hostile wall for a high price, but movement
 // always uses the hard grid. The first such crossing becomes a target.
 // Copy only rows touched by a wall. Most of the field remains shared.
 const cost=walls.length?field.slice():field,siege=walls.length?field.slice():null
 const obstacle=new Map()
 for(const wall of walls){
   const {b,cs,sn,depth,span,gate}=wall
   const allied=b.team===team,pass=gate&&allied&&!b.locked
   // A neutral city's walls are impassable even to siege pathfinding.
   const neutral=(team<0||b.team<0)&&!hostile(s,team,b.team)
   // Project the whole grid square onto both local axes, closing seams at
   // corners. Costs of overlapping walls accumulate; a gate never erases one.
   const pad=(Math.abs(cs)+Math.abs(sn))*.5/scale+.02
   const radius=span+depth+1
   for(let row=Math.max(0,Math.floor((b.z-radius)*scale));row<=Math.min(N-1,(b.z+radius)*scale);row++)
    for(let col=Math.max(0,Math.floor((b.x-radius)*scale));col<=Math.min(N-1,(b.x+radius)*scale);col++){
     const x=(col+.5)/scale-b.x,z=(row+.5)/scale-b.z,k=(row+1)*W+col+1
     const along=Math.abs(x*cs-z*sn)
     if(along>span+pad||Math.abs(x*sn+z*cs)>depth+pad||pass&&along<1.22-pad)continue
     const j=row+1,i=col+1
     if(cost[j]===field[j]){
       cost[j]=field[j].slice()
       siege[j]=field[j].slice()
     }
     cost[j][i]=0
     if(allied||neutral){siege[j][i]=0;obstacle.delete(k)}
     else if(siege[j][i]){
       const weight=gate?38:81
       if(siege[j][i]<weight){obstacle.set(k,b);siege[j][i]=weight}
     }
    }
 }
 const layer={...root,team,cost,rows:components(root,cost),siege,obstacle}
 layer.crossings=availableBridges(layer)
 root.layers.set(team,layer)
 return layer
}
// Clip a line of contact against the solid parts of the wall in its own axes.
// This also protects units on opposite sides when their melee ranges overlap.
function intercept(nav,u,v){
 let best=Infinity,block=null
 for(const {b,cs,sn,span,depth,gate} of nav.walls){
   if(b===v||b===u||b.hp<=0||b.site)continue
   const x=(u.x-b.x)*cs-(u.z-b.z)*sn,z=(u.x-b.x)*sn+(u.z-b.z)*cs
   const dx=(v.x-u.x)*cs-(v.z-u.z)*sn,dz=(v.x-u.x)*sn+(v.z-u.z)*cs
   let lo=0,hi=1
   if(Math.abs(dz)<1e-8){if(Math.abs(z)>depth)continue}
   else {
    const a=(-depth-z)/dz,c=(depth-z)/dz
    lo=Math.max(0,Math.min(a,c));hi=Math.min(1,Math.max(a,c))
    if(lo>hi)continue
   }
   const a=x+dx*lo,c=x+dx*hi
   if(Math.min(a,c)>span||Math.max(a,c)<-span)continue
   if(gate&&b.team===u.team&&!b.locked&&Math.max(Math.abs(a),Math.abs(c))<1.22)continue
   if(Math.abs(a)>span)lo+=(Math.sign(a)*span-a)/dx
   if(lo<best){best=lo;block=b}
 }
 return block
}
export function contactBlocker(s,u,v){
 const block=intercept(teamNav(s,u.team),u,v)
 return block&&block.team!==u.team&&!items[u.def].civ?block:null
}
// Find the nearest walkable cell on the correct side of walls or closed terrain.
function nearest(nav,x,z,region=0){
 const {cell,N,W,scale,rows}=nav,a=cell(x,z)
 if(costAt(nav,a)&&(!region||zone(nav,a)===region))return a
 x=x*scale+.5;z=z*scale+.5
 const col=Math.round(x),row=clamp(Math.round(z),1,N)
 let best=0,d=Infinity
 for(let r=0;r<N&&(r-.5)**2<d;r++){
   for(let j=row-r;j<=row+r;j+=2*r||1){
     if(j<1||j>N)continue
     for(const run of rows[j]){
       if(region&&run.id!==region)continue
       const i=clamp(col,run.x,run.end-1),e=sq(i-x,j-z)
       if(e<d){best=j*W+i;d=e}
     }
   }
 }
 return best
}
function estimate(x,z){
 x=Math.abs(x);z=Math.abs(z)
 return 11.7*Math.max(x,z)+4.8*Math.min(x,z)
}
function searchTile(scratch,x,z){
 const t=(z>>4)*scratch.stride+(x>>4)
 if(!scratch.tiles[t]){
   const i=scratch.touched.push(t)-1
   scratch.tiles[t]=scratch.pool[i]||(scratch.pool[i]=new Uint32Array(256))
 }
 return scratch.tiles[t]
}
// Weighted A* with a reusable indexed heap. Stop at an interaction radius,
// so workers and armies approach the near side of a building or deposit.
function route(nav,a,v,within,g=nearest(nav,v.x,v.z,zone(nav,a))){
 const {cost,scratch,X,Z,W,scale,cell,river}=nav
 const {heap,cells,parent,price,priority,pos}=scratch
 // Each visited cell has a record 1..count. A tile entry is current only
 // if its record points back to that same cell. No reset between units.
 const ax=a%W,az=Math.floor(a/W)
 let end=1,count=1,size=1
 searchTile(scratch,ax,az)[(az&15)*16+(ax&15)]=1
 cells[1]=a;pos[1]=1;heap[1]=1;price[1]=0
 const gx=g%W,gz=Math.floor(g/W),west=gx<river[gz]*scale+.5
 // Price a return crossing even when both endpoints are on the same bank.
 // Otherwise a shortcut over a bend can strand the search across the river.
 const crossings=nav.crossings.length
   ?nav.crossings.map(b=>({...b,rest:estimate(gx-b.x,gz-b.z)})):null
 const radius=Math.max(0,within-.015)**2
 while(size){
   const current=heap[1],k=cells[current],cx=k%W,cz=Math.floor(k/W)
   if(k===g||sq(X(k)-v.x,Z(k)-v.z)<=radius){end=current;break}
   pos[current]=0
   const tail=heap[size--]
   if(size){
     let h=1
     while(2*h<=size){
       let j=h*2
       if(j<size&&priority[heap[j+1]]<priority[heap[j]])j++
       if(priority[tail]<=priority[heap[j]])break
       heap[h]=heap[j];pos[heap[h]]=h;h=j
     }
     heap[h]=tail;pos[tail]=h
   }
   for(let i=0;i<8;i++){
     const x=cx+DX[i],z=cz+DZ[i],weight=cost[z][x]
     if(!weight||i>=4&&(!cost[cz][x]||!cost[z][cx]))continue
     const b=z*W+x,tile=searchTile(scratch,x,z),index=(z&15)*16+(x&15)
     const priceB=price[current]+weight+(i>=4?4:0)
     let j,slot=tile[index]
     if(!slot||slot>count||cells[slot]!==b){
       slot=tile[index]=++count
       cells[slot]=b
       j=++size
     }else{
       j=pos[slot]
       if(!j||price[slot]<=priceB)continue
     }
     price[slot]=priceB;parent[slot]=current
     let h=estimate(gx-x,gz-z)
     if(crossings&&(x<river[z]*scale+.5)!==west){
       h=Infinity
       for(const q of crossings)h=Math.min(h,estimate(q.x-x,q.z-z)+q.rest)
     }
     // Favour forward progress on long marches, while keeping the finer
     // local estimate near the destination for gates, walls and resources.
     const sc=priceB+h+.35*Math.max(0,h-960*scale)
     priority[slot]=Math.fround(sc)
     while(j>1&&priority[heap[j>>1]]>sc){
       heap[j]=heap[j>>1];pos[heap[j]]=j;j>>=1
     }
     heap[j]=slot;pos[slot]=j
   }
 }
 // Reuse the tiles for the next order, even if it is in a different town.
 for(const t of scratch.touched)scratch.tiles[t]=null
 scratch.touched.length=0
 let steps=[]
 for(let slot=end;slot!==1;slot=parent[slot])steps.push(cells[slot])
 return {steps:steps.reverse(),next:0,end:cells[end],x:v.x,z:v.z,id:v.id,within,projected:g!==cell(v.x,v.z)}
}
// Traverse all cells touched by a segment, including oblique corners.
// Partial steps are guaranteed the same clearance as a complete shortcut.
function clear(nav,x,z,dx,dz,strict=false){
 const {cell,W,scale}=nav
 let a=cell(x,z),b=cell(x+dx,z+dz)
 x*=scale;z*=scale;dx*=scale;dz*=scale
 const sx=dx<0?-1:1,sz=dz<0?-W:W
 const rateX=dx?1/Math.abs(dx):Infinity,rateZ=dz?1/Math.abs(dz):Infinity
 let tx=dx?(dx>0?Math.floor(x)+1-x:x-Math.floor(x))*rateX:Infinity
 let tz=dz?(dz>0?Math.floor(z)+1-z:z-Math.floor(z))*rateZ:Infinity
 while(a!==b){
   if(Math.abs(tx-tz)<1e-8&&a%W!==b%W&&Math.floor(a/W)!==Math.floor(b/W)){
      if(!costAt(nav,a+sx)||!costAt(nav,a+sz))return false
      a+=sx+sz;tx+=rateX;tz+=rateZ
   }else if(tx<tz||Math.floor(a/W)===Math.floor(b/W)){
      if(a%W===b%W){a+=sz;tz+=rateZ}
      else {a+=sx;tx+=rateX}
   }else {a+=sz;tz+=rateZ}
   const weight=costAt(nav,a)
   if(!weight||strict&&weight>10)return false
 }
 return true
}
function combatant(u){
 return !items[u.def].civ&&u.atk>0&&(u.task==='attack'||u.task==='march'||!!u.enemy&&u.range<=4)
}
function plan(nav,a,u,v,within){
 const {X,Z,cell}=nav,region=zone(nav,a)
 const g=nearest(nav,v.x,v.z,region)
 const far=sq(X(g)-v.x,Z(g)-v.z)>Math.max(.35,within)**2
 if(nav.obstacle.size&&far&&zone(nav,cell(v.x,v.z))!==region&&combatant(u)){
  // Compare connectivity without hostile barriers only when no ordinary
  // route can reach the objective. Open paths always take precedence.
  if(!nav.breachGrid){
   nav.breachGrid={...nav,cost:nav.siege,rows:components(nav,nav.siege)}
   nav.breachGrid.crossings=availableBridges(nav.breachGrid)
  }
  const grid=nav.breachGrid
  const soft=route(grid,a,v,0)
  let prev=a
  for(let n=0;n<soft.steps.length;n++){
   const k=soft.steps[n]
   let wall=nav.obstacle.get(k)
   if(!wall&&Math.abs(k-prev)>1&&Math.abs(k-prev)!==nav.W){
    const dx=Math.sign(X(k)-X(prev))
    wall=nav.obstacle.get(prev+dx)||nav.obstacle.get(k-dx)
   }
   if(wall){
    if(wall!==v){
     // Every step until this first obstructed edge is already walkable.
     // Keep the approach instead of running a second cross-map search.
     soft.steps.length=n
     return {...soft,end:prev,within,breach:wall}
    }
    break
   }
   prev=k
  }
 }
 return route(nav,a,v,within,g)
}
function steer(s,nav,u,v,d,within){
 const {cell,X,Z}=nav
 let a=cell(u.x,u.z)
 // New construction, a bad spawn or thawing water can strand a unit.
 if(!costAt(nav,a)){
   a=nearest(nav,u.x,u.z)
   if(!a)return null
   u.x=X(a);u.z=Z(a)
   d=Math.hypot(v.x-u.x,v.z-u.z)
   s.paths.delete(u.id)
   if(d<=within)return u
 }
 const factor=(d-Math.max(0,within-.045))/d
 let path=s.paths.get(u.id)
 if(path&&(path.task!==u.task||path.id!==v.id||Math.abs(path.within-within)>1||sq(path.x-v.x,path.z-v.z)>(v.id?Math.min(4,Math.max(.7,d*.08))**2:.000001)))path=null
 const near=d<8||d<within+2.7
 if((!path||near||path.next>=path.steps.length)&&clear(nav,u.x,u.z,(v.x-u.x)*factor,(v.z-u.z)*factor,!near)){
   s.paths.delete(u.id)
   return v
 }
 if(!path){
   path=plan(nav,a,u,v,within)
   path.task=u.task
   s.paths.set(u.id,path)
 }
 if(path.breach&&combatant(u)&&sq(path.breach.x-u.x,path.breach.z-u.z)<12*12){
   u.enemy=path.breach.id
   s.paths.delete(u.id)
   return u
 }
 let {steps}=path,j=path.next
 while(j<steps.length&&sq(u.x-X(steps[j]),u.z-Z(steps[j]))<.0484)j++
 if(j===steps.length){
   // A click in water or inside a structure ends at the closest reachable point.
   // Interaction commands still require the real radius.
   // Complete the last few centimetres when the interaction range is tight.
   if(sq(u.x-X(path.end),u.z-Z(path.end))<.000001){
     if(path.x!==v.x||path.z!==v.z)s.paths.delete(u.id)
     return null
   }
   return {x:X(path.end),z:Z(path.end)}
 }
 for(let n=Math.min(j+7,steps.length-1);n>j;n--){
   if(clear(nav,u.x,u.z,X(steps[n])-u.x,Z(steps[n])-u.z,true)){j=n;break}
 }
 path.next=j
 const t={x:X(steps[j]),z:Z(steps[j])}
 if(!clear(nav,u.x,u.z,t.x-u.x,t.z-u.z)){
   s.paths.delete(u.id)
   return {x:X(a),z:Z(a)}
 }
 return t
}
// Fan out around an occupied target rather than stacking the entire army
// at the first contact point. Slide along the outside until a slot opens.
function approach(s,nav,u,v,within){
 const {cell}=nav
 const seats=nav.aim||(nav.aim=new Map())
 let aim=seats.get(u.id)
 if(!aim||aim.id!==v.id||aim.time<s.time-.24){
   const others=[]
   for(const o of s.things){
     if(o===u||o===v||o.kind!=='u'||o.hp<=0||o.post&&o.phase!=='approach')continue
     const slot=seats.get(o.id)
     if(sq(o.x-v.x,o.z-v.z)<=(within+.02)**2)others.push(o)
     else if(slot&&slot.id===v.id&&slot.time>=s.time-.24)others.push(slot)
   }
   const start=Math.atan2(u.z-v.z,u.x-v.x)
   aim={id:v.id,n:0,r:u.r}
   let best=-1
   for(let j=0;j<Math.ceil(within*9);j++){
     const a=start+Math.ceil(j/2)*.34/within*(j%2?1:-1)
     const x=v.x+(within-.035)*Math.cos(a),z=v.z+(within-.035)*Math.sin(a)
     if(x<.5||x>s.map.size-.5||z<.5||z>s.map.size-.5||!costAt(nav,cell(x,z)))continue
     let space=1
     for(let o of others)space=Math.min(space,sq(x-o.x,z-o.z)/((u.r+o.r)**2))
     if(space<=best||!clear(nav,u.x,u.z,x-u.x,z-u.z))continue
     aim.x=x;aim.z=z;best=space
     if(space===1)break
   }
   seats.set(u.id,aim)
 }
 aim.time=s.time
 if(aim.n++>28||aim.x===undefined)return v
 const a=Math.atan2(u.z-v.z,u.x-v.x),b=Math.atan2(aim.z-v.z,aim.x-v.x)
 const turn=Math.atan2(Math.sin(b-a),Math.cos(b-a))
 if(Math.abs(turn)>.43){
    const ang=a+.35*Math.sign(turn),outer=within+.56
    const x=v.x+outer*Math.cos(ang),z=v.z+outer*Math.sin(ang)
    if(clear(nav,u.x,u.z,x-u.x,z-u.z))return {x,z}
 }
 return clear(nav,u.x,u.z,aim.x-u.x,aim.z-u.z)?aim:v
}
// Keep a corridor of headings that stay between the two banks. A boat
// crosses the open lake directly and rounds each headland once, instead of
// turning to midstream for every change in latitude. The horizon is bounded
// independently of the size of the map.
function sail(map,u,target){
 const delta=target.z-u.z,dir=Math.sign(delta),length=Math.abs(delta)
 if(length<.1)return target
 let lower=-Infinity,upper=Infinity,reached=0
 const horizon=Math.min(length,26),steps=Math.ceil(horizon/.5)
 for(let i=1;i<=steps;i++){
  const d=horizon*i/steps,z=u.z+d*dir,mid=map.river(z)-u.x,edge=map.half(z)-1.15
  const lo=Math.max(lower,(mid-edge)/d),hi=Math.min(upper,(mid+edge)/d)
  if(lo>hi)break
  lower=lo;upper=hi;reached=d
 }
 const heading=clamp((target.x-u.x)/length,lower,upper)
 return {x:u.x+heading*reached,z:u.z+dir*reached}
}
// A marching wall uses the same terrain, weather and loadout modifiers
// as its members on foot. Only the formation pace is different.
function travelSpeed(s,p,u,i,nav){
 const mounted=u.riding??i.horse
 let speed=u.spd*(u.pinnedUntil>s.time?.65:1)*tradeBonus(p,u,'speed')*(1+packStats(u,s.time).speed)*(mounted&&u.spurUntil>s.time?1.3:1)*(u.maidenUntil>s.time?1.25:1)*(s.w.winter&&p.nation!=='Rus'?.85:s.w.rain?.9:1)*(mounted&&p.nation==='Poland'||/light/.test(i.role)&&p.nation==='Ukraine'?1.1:1)*(u.frozen>s.time?.62:1)*(p.counts?.['Royal Road station']?1.12:1)
 if(!i.ship&&costAt(nav,nav.cell(u.x,u.z))>10)speed*=mounted?.72:.86
 if(!i.ship)speed*=roadSpeed(s,u.x,u.z)
 return speed
}

export function marchStep(s,units,face,dt){
 const p=s.players[0],nav=teamNav(s,0)
 let speed=Infinity
 for(const u of units)speed=Math.min(speed,travelSpeed(s,p,u,items[u.def],nav))
 const length=.8*speed*dt
 if(!(length>0&&Number.isFinite(length)))return
 const a=(face-1)*Math.PI/4,dx=length*Math.sin(a),dz=-length*Math.cos(a)
 // Sweep each file through the navigation grid, including diagonal
 // corners. Either everyone can take this step or nobody moves.
 for(const u of units){
  const x=u.x+dx,z=u.z+dz
  if(x<.6||z<.6||x>s.map.size-.6||z>s.map.size-.6||
     !costAt(nav,nav.cell(x,z))||!clear(nav,u.x,u.z,dx,dz))return
 }
 return {dx,dz,length}
}

export function walk(s,p,u,v,dt,within=.2){
 let i=items[u.def],d=Math.hypot(v.x-u.x,v.z-u.z)
 if(i.ship&&s.w.winter)return false
 const nav=i.ship?null:teamNav(s,u.team)
 // Don't let a worker gather or unload through the wall simply because the
 // interaction radius of its target extends beyond the rampart.
 if(nav&&v.id&&i.civ&&d<=within+2&&intercept(nav,u,v))within=.2
 if(d<=within){s.paths.delete(u.id);return true}
 let t
 if(i.ship){
   const z=clamp(v.z,1,s.map.size-1),r=s.map.river(z),edge=s.map.half(z)-1.15
   t={x:r+clamp(v.x-r,-edge,edge),z}
   if(Math.hypot(u.x-t.x,u.z-t.z)<.22)return !v.id
   if(s.map.lakes?.length)t=sail(s.map,u,t)
   else if(Math.abs(z-u.z)>3){
     const q=u.z+Math.sign(z-u.z)*2
     t={z:q,x:s.map.river(q)}
   }
 }else{
   t=steer(s,nav,u,v,d,within)
   if(!t)return !v.id
   if(t===v&&v.kind==='b'&&d<within+2.7&&within>1)t=approach(s,nav,u,v,within)
 }
 let dx=t.x-u.x,dz=t.z-u.z,len=Math.hypot(dx,dz)
 if(len<.001)return Math.hypot(v.x-u.x,v.z-u.z)<=within
 dx/=len;dz/=len
 const speed=travelSpeed(s,p,u,i,nav)
 const step=Math.min(speed*dt,len,t===v?d-within+.03:Infinity)
 let x=u.x+step*dx,z=u.z+step*dz
 // Lateral steering preserves forward progress around allies even in a chokepoint.
 if(!i.ship&&len>step+.18&&!(v.kind==='b'&&d<within+2.7)){
   let push=0
   for(let other of s.things){
     if(other===u||other.post&&other.phase!=='approach'||other.hp<=0||other.kind!=='u'||Math.abs(x-other.x)>2.6||Math.abs(z-other.z)>2.6)continue
     const a=x-other.x,b=z-other.z,r=(u.r+other.r)*1.12
     if(a*a+b*b>=r*r||a*dx+b*dz>.78*r)continue
     const side=b*dx-a*dz
     push+=(Math.abs(side)<.02?(other.id<u.id?1:-1):Math.sign(side))*(r-Math.hypot(a,b))
   }
   if(push){
     push=clamp(push*.82,-.66,.66)
     const k=step/Math.sqrt(1+push*push),px=k*(dx-dz*push),pz=k*(dz+dx*push)
     if(clear(nav,u.x,u.z,px,pz)&&clear(nav,u.x+px,u.z+pz,t.x-u.x-px,t.z-u.z-pz)){
       x=u.x+px;z=u.z+pz
     }
   }
 }
 if(i.ship&&s.map.lakes?.length){
   const center=s.map.river(z),edge=s.map.half(z)-1.15
   x=center+clamp(x-center,-edge,edge)
 }
 u.x=clamp(x,.5,s.map.size-.5);u.z=clamp(z,.5,s.map.size-.5)
 u.angle=Math.atan2(dx,dz);u.action='walk'
 return false
}

// Validate the whole footprint against the same connected regions used
// by walking. Paths must not snap separate ranks across walls or rivers.
export function formationGround(s,slots){
 const nav=teamNav(s,0)
 const regions=new Set(slots.map(({unit:u})=>zone(nav,nav.cell(u.x,u.z))))
 regions.delete(0)
 if(regions.size>1)return ()=>false
 const origin=regions.values().next().value
 return (x,z)=>{
  let region=origin
  for(const slot of slots){
   const a=x+slot.x,b=z+slot.z
   if(a<.6||b<.6||a>s.map.size-.6||b>s.map.size-.6)return false
   const k=nav.cell(a,b)
   if(!costAt(nav,k))return false
   if(!region)region=zone(nav,k)
   else if(zone(nav,k)!==region)return false
  }
  return true
 }
}

// Zero denotes occupied terrain. Other IDs identify connected walkable
// areas for this team, respecting locked gates and neutral walls.
export function accessCell(s,team,x,z){
 if(x<.5||x>s.map.size-.5||z<.5||z>s.map.size-.5)return 0
 const nav=teamNav(s,team)
 return zone(nav,nav.cell(x,z))
}
