import {existingPlot,pointGap} from './plots.js'
import {vents,exposed} from './caldera.js'
import {norseEvent} from './vikingCiv.js'
import {cityTroops,B,by,warrior,clamp,dist} from './world.js'
import {postUnit,isWall,clearance,wallPlot,width as wallWidth} from './walls.js'
import {attachWild} from './foraging.js'
import {hostile} from './alliance.js'
import {footprint} from './scale.js'
import {initBorough,boroughTick} from './borough.js'
import {prepCity,reinforceCityWall} from './city-rebuild.js'
import {prepareCitySeason} from './city-season.js'

// These courts have real units and destructible keeps but no seat in the
// victory roster. The negative array properties are rebuilt after JSON load.
const houses=[
 {name:'Alderwatch',color:'#bc8327',wood:true,axis:1},
 {name:'Stonehaven',color:'#179d9b',wood:false,axis:-1}
]
const square=(x,z)=>({x,z})
const point=(p,x,z)=>square(p.x+x*p.axis,p.z+z)
const outside=(p,v)=>Math.max(Math.abs(v.x-p.x)-p.width/2,Math.abs(v.z-p.z)-p.depth/2)
// Prefer full districts, then compact the street plan only where a river
// bend, active deposit or neighboring fortification leaves less dry land.
const layouts=[[76,66],[70,62],[64,56],[60,54],[54,48],[50,44],[46,42],[42,38],[40,36],
 [40,31],[36,31],[36,27],[32,27],[32,24],[29,24],[26,21.5],[26,19.5]]
function findSite(s,house){
 const {map}=s,{size,mapScale,bases}=map
 const axis=house.axis,west=axis===1,small=mapScale===1
 const occupied=bases.filter(b=>(b.x<size/2)===west)
 const full=small&&occupied.length===2
 const center=full?(occupied[0].z+occupied[1].z)/2-2:small?(west?.235:.765)*size:size*.5
 const target=small?(full?16:31):size*.25
 const reach=small?45:Math.min(size*.12,72)
 const aim=square(west?target:size-target,center)
 // All candidate checks are local, even on 10× maps. Sample painted routes
 // as well as gates so a settlement never seals an existing crossing.
 const nearby=v=>Math.abs(v.x-aim.x)<reach+47&&Math.abs(v.z-aim.z)<reach+47
 const roads=[]
 for(const [a,b,w] of map.routes){
  const n=Math.ceil(dist(a,b))
  for(let k=0;k<=n;k++){
   const t=k/(n||1),v=square(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)
   if(nearby(v))roads.push({...v,r:w})
  }
 }
 const taken=s.things.filter(v=>v.hp>0&&nearby(v))
 const land=s.nodes.filter(v=>v.amount>0&&nearby(v))
 const herds=s.wild.filter(v=>v.amount>0&&v.species!=='fish'&&nearby(v))
 const busy=new Set(s.things.flatMap(u=>[u.harvest,u.target]))
 const step=small?1.5:4
 for(const [width,depth] of layouts){
  if(small&&width>54||full&&depth>36)continue
  let best,score=Infinity
  const mx=width/2,mz=depth/2,tight=depth<22
  for(let z=Math.max(mz+3.5,center-reach);z<=Math.min(size-mz-3.5,center+reach);z+=tight?.25:step)
  for(let u=Math.max(mx+3.5,target-reach);u<=Math.min(size/2-mx-5,target+reach);u+=step){
   const x=west?u:size-u,p={x,z,width,depth}
   let value=(u-target)**2+(z-center)**2
   if(value>=score||vents(map).some(v=>outside(p,v)<v.r+6))continue
   if(occupied.some(v=>outside(p,v)<21))continue
   let dry=true
   for(let q=z-mz-2;q<=z+mz+2;q+=1){
    if((map.river(q)-x)*axis<mx+map.half(q)+6){dry=false;break}
   }
   if(!dry)continue
   if(roads.some(v=>outside(p,v)<v.r+1.6))continue
   if(taken.some(v=>{
    if(!tight)return outside(p,v)<Math.max(v.r,(v.span||0)/2)+2.5
    if(!v.span)return outside(p,v)<v.r+1.7
    const a=Math.abs(Math.sin(v.angle)),b=Math.abs(Math.cos(v.angle)),w=wallWidth(v)
    return Math.abs(x-v.x)<mx+b*v.span/2+a*w+2.2&&Math.abs(z-v.z)<mz+a*v.span/2+b*w+2.2
   }))continue
   for(const v of herds)if(outside(p,v)<v.r+1.7)value+=50
   for(const v of land)if(outside(p,v)<v.r+1.5){
    // A worker can already be assigned to the only quarry between four
    // citadels. Only consider relocating it on the last compact layout.
    if(busy.has(v.id)){
     if(width!==26||depth!==19.5){value=Infinity;break}
     value+=10000
    }
    value+=v.type==='wood'?9:200
   }
   if(value<score){best=p;score=value}
  }
  if(best)return best
 }
}

// Preserve ore and the identity of every deposit. Displaced resources are
// replanted in a dry ring around the outer wall, clear of the main gate.
function clearSite(s,p){
 const {map}=s,{size}=map
 const displaced=[...s.nodes,...s.wild].filter(n=>n.amount>0&&n.species!=='fish'&&outside(p,n)<n.r+1.5)
 const workers=s.things.filter(v=>v.task==='gather')
 const plots=s.things.map(v=>isWall(v)?wallPlot(v):existingPlot(s,v)).filter(Boolean)
 // A relocated deposit can otherwise clip a projecting corner or sail.
 const crowded=(x,z,r)=>plots.some(lot=>pointGap(lot,{x,z})<r+.55)
 const local=[...s.nodes,...s.wild,...s.things].filter(n=>outside(p,n)<38&&(n.amount>0||n.hp>0))
 for(const n of displaced){
  const worker=workers.find(u=>u.target===n.id)
  let placed=false
  for(let k=0;!worker&&k<1200;k++){
   const a=k*2.39996323+n.id,rx=p.width/2+5+n.r+k*.018,rz=p.depth/2+5+n.r+k*.018
   const x=p.x+rx*Math.cos(a),z=p.z+rz*Math.sin(a)
   if(x<3||z<3||x>size-3||z>size-3||outside(p,{x,z})<n.r+3)continue
   if(Math.abs(z-p.z)<5&&(x-p.x)*p.axis>0)continue
   if((map.river(z)-x)*p.axis<map.half(z)+n.r+4)continue
   if(exposed(map,{x,z},6))continue
   if(map.bases.some(b=>dist(b,{x,z})<26)||crowded(x,z,n.r))continue
   if(local.some(v=>v!==n&&(v.x-x)**2+(v.z-z)**2<(v.r+n.r+.55)**2))continue
   if(map.routes.some(([a,b,w])=>{
    const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
    return (x-a.x-t*dx)**2+(z-a.z-t*dz)**2<(n.r+w+.5)**2
   }))continue
   n.x=x;n.z=z
   if(n.species){n.oldX=n.homeX=x;n.oldZ=n.homeZ=z}
   placed=true;break
  }
  // On the smallest four-player maps the dry ring can be hemmed in
  // by two citadels. Search outward along the same bank for pasture
  // and deposits before giving up any site. Don't displace the herds
  // that already live beside the starting manors.
  if(!placed&&(worker||n.type!=='wood')){
   const anchor=worker||n
   for(let k=0;k<6400;k++){
    const a=2.39996323*k+n.id,r=1.03*Math.sqrt(k)
    const x=anchor.x+r*Math.cos(a),z=anchor.z+r*Math.sin(a),q={x,z}
    if(x<2||z<2||x>size-2||z>size-2||outside(p,q)<n.r+3)continue
    if((map.river(z)-x)*p.axis<map.half(z)+n.r+2)continue
    if(exposed(map,q,6))continue
    if(map.bases.some(b=>dist(b,q)<12)||crowded(x,z,n.r))continue
    if(Math.abs(z-p.z)<4&&(x-p.x)*p.axis>0&&outside(p,q)<10)continue
    if(s.things.some(v=>v.hp>0&&(v.kind==='b'&&isWall(v)?clearance(v,q):dist(v,q)-v.r)<n.r+.55))continue
    const overlaps=v=>v!==n&&v.amount>0&&(v.x-x)**2+(v.z-z)**2<(v.r+n.r+.36)**2
    if(s.nodes.some(overlaps)||s.wild.some(overlaps))continue
    if(map.routes.some(([a,b,w])=>{
     const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
     return (x-a.x-t*dx)**2+(z-a.z-t*dz)**2<(n.r+w+.3)**2
    }))continue
    n.x=x;n.z=z
    if(n.species){n.oldX=n.homeX=x;n.oldZ=n.homeZ=z}
    placed=true;break
   }
  }
  if(!placed)n.amount=0
 }
}

function landscape(s){
 const m=s.map,original=m.height
 const terraces=s.towns.map(p=>({...p,level:original(p.x,p.z)}))
 // A small cut and fill terrace prevents a single parapet from following
 // mountain slopes. Outside the fringe keep the map's original elevations.
 m.height=(x,z)=>{
  for(const p of terraces){
   const d=Math.max(Math.abs(p.x-x)-p.width/2,Math.abs(p.z-z)-p.depth/2)
   if(d>=5)continue
   if(d<=1.5)return p.level
   const t=(d-1.5)/3.5
   return p.level+(original(x,z)-p.level)*t*t*(3-2*t)
  }
  return original(x,z)
 }
 m.land=(x,z)=>m.bridge(x,z)?Math.max(.95,m.height(x,z)):m.height(x,z)
 for(const p of s.towns){
  const w=p.width/2,side=p.wood?-1:1
  const lane=(wide,...nodes)=>{
   const path=nodes.map(([x,z])=>point(p,x,z))
   for(let j=1;j<path.length;j++){
    const run=[path[j-1],path[j],wide]
    if(p.lanes&&wide>1)run.push('paved')
    m.routes.push(run)
   }
  }
  if(p.lanes){
   for(const [width,...pts] of p.lanes)lane(width,...pts)
  }else{
   lane(1.6,[p.keepX+6.6,0],[p.stalls-2.7,.25],[w,0],[w+3,0])
   lane(1.1,[p.stalls-3.6,side*5],[p.stalls-3.5,0],[p.stalls-3.6,-side*5])
   if(p.depth>=27)lane(.95,[p.keepX,-9],[p.keepX+6,-7],[p.stalls-3.6,-3])
  }
  // Link the main entrance to a clear bank path without crossing water.
  const bank=z=>square(m.river(z)-p.axis*(m.half(z)+4.8),z)
  const start=point(p,w+3,0),end=bank(p.z)
  m.routes.push([start,end,1.3])
  const bridge=m.bridges.reduce((a,b)=>Math.abs(a-p.z)<Math.abs(b-p.z)?a:b)
  const steps=Math.ceil(Math.abs(bridge-p.z)/4)
  let a=end
  for(let k=1;k<=steps;k++){
   const b=bank(p.z+(bridge-p.z)*k/steps)
   if(m.bases.some(v=>dist(v,b)<24)||exposed(m,b,1))break
   m.routes.push([a,b,1.18]);a=b
  }
 }
}

// Plan in local coordinates with the river-facing gate on +x. Deeper maps
// have a separately gated inner ward and three rows of plots per district.
// In tight quarters the keep and gate retain their full physical size.
function districts(p,build){
 const w=p.width/2,h=p.depth/2,side=p.wood?-1:1,fort=h>=27
 const facing=p.axis*Math.PI/2,rows=h>=27?3:h>=15.5?2:1
 const first=p.keepX+(fort?12:8.7),last=w-2.6
 const count=Math.max(1,Math.round((last-first)/(fort?9.5:7.8)))
 const dx=(last-first)/count,dz=(h-4.1)/rows
 const lane=(r,...nodes)=>p.lanes.push([r,...nodes])
 const cross=first+dx*Math.max(0,count-2)
 let index=0
 p.lanes=[];p.streets=[]
 p.stalls=last-dx*.5
 p.sideGate=count>=3?cross:null
 lane(1.63,[p.keepX+6.6,0],[w+3,0])
 for(let i=0;i<count;i++){
  const x=first+i*dx,z=p.sideGate===x?h+2.6:h-3.7
  lane(p.sideGate===x?1.26:.96,[x,-z],[x,z])
 }
 const blocks=[]
 function plot(id,x,z,sx,sz,turn,props={}){
  const i=B[id],r=footprint(i)
  // Narrow houses use smaller footprints than their rural counterparts.
  // Reserve through lanes, narrower back alleys and extra clearance where
  // a chamfered corner carries a full stone wall tower.
  const margin=fort?1.33:.94
  const room=Math.min(sx*.5-margin,sz*.5-margin,w-Math.abs(x)-1.9,h-Math.abs(z)-1.9,
   (w+h-Math.abs(x)-Math.abs(z)-Math.min(4.5,h*.29))/Math.SQRT2-(p.wood?1.1:2.08))
  const scale=Math.min(1,Math.max(.5,room/r),id===8?.77:1)
  const b=build(id,x,z,turn)
  b.townScale=scale;b.r*=scale
  Object.assign(b,props)
  if(id===1)b.plot=index++
  if(id===4)p.marketId=b.id
  blocks.push(b)
  return b
 }
 // Set the church and training ground beside the inner court. Workshops
 // surround the exchange, with homes and fields along the quieter lanes.
 const front=rows===1?[[4,1,31],[1,8,7]]:count===2?
  [[4,35],[1,26],[31,7],[1,3]]:
  [[4,66,67,1,35],[1,70,69,1,26],
   [1,31,1,25,1],[7,3,8,1,28],
   [1,67,1,24,1],[68,1,7,9,1]]
 const field=fort?[[1,8,10],[1,25,1],[7,3,7],[1,31,1]]:
   [[1,10],[7,1]]
 const backLeft=-w+2.6,backCount=fort?3:2,bdx=(first-backLeft)/backCount
 for(const sign of [-1,1]){
  const bank=sign===side?0:1
  for(let j=0;j<rows;j++){
   const outer=j===rows-1
   const z=sign*(1.55+dz*(j+.5))
   const angle=sign===1?Math.PI:0
   if(j>0){
    const row=sign*(1.55+j*dz)
    lane(1.04,[fort&&j===1?first:backLeft+1,row],[last-1,row])
   }
   for(let i=0;i<count;i++){
    const x=last-(i+.5)*dx
    let id=front[2*j+bank][i]||1
    if(rows>1&&count>=3&&i===count-1&&j===0)id=bank?26:35
    if(rows===2&&count===3&&j===1&&bank&&i===2)id=1
    const turn=(j===0||outer)?angle:angle+Math.PI
    plot(id,x,z,dx,dz,turn,id===7?{crop:'turnips'}:{})
    if(id===70)lane(Math.min(3.2,dz*.46),[x-dx*.54,z],[x+dx*.5,z])
   }
   if(j>0){
    for(let i=0;i<backCount;i++){
     const x=backLeft+(i+.5)*bdx
     const id=field[(j-1)*2+bank][i]
     plot(id,x,z,bdx,dz,angle,id===7?{vineyard:true}:{})
     if(i&&j===1)lane(.86,[x-bdx/2,sign*(fort?12:1.55+dz)],[x-bdx/2,sign*(h-4)])
    }
   }
  }
 }
 if(!fort&&rows===2){
  // A pair of lookout turrets flank the approach to the keep.
  for(const sign of [-1,1]){
   const x=p.keepX+6.45,z=sign*6.86,at=point(p,x,z)
   if(blocks.every(b=>dist(b,at)>b.r+2.1))build(p.wood?49:42,x,z)
  }
 }
 if(fort){
  const x=p.keepX,a=10.1,b=9.7,g=2.85
  const wall=(id,x,z,angle,length)=>{
   const u=build(id,x,z,angle)
   u.span=length;u.original=true
   return u
  }
  const id=p.wood?50:44
  p.innerGate=wall(p.wood?56:45,x+a,0,-facing,2*g).id
  for(const sign of [-1,1])wall(id,x+a,sign*(b+g)/2,-facing,b-g)
  for(let i=0;i<4;i++){
   wall(id,x-a,(i-1.5)*b/2,facing,b/2)
   for(const sign of [-1,1])wall(id,x+(i-1.5)*a/2,sign*b,sign===1?Math.PI:0,a/2)
  }
 }
}
function waypoints(s,p){
 const buildings=s.things.filter(u=>u.team===p.id&&u.kind==='b')
 const w=p.width*.5,h=p.depth*.5
 for(const [,a,b] of p.lanes){
  const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.9))
  for(let k=0;k<=n;k++){
   const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n
   if(Math.abs(x)>w-2.35||Math.abs(z)>h-2.35)continue
   const q=point(p,x,z)
   if(buildings.some(u=>(isWall(u)?clearance(u,q):dist(u,q)-u.r)<.7))continue
   if(p.streets.every(a=>dist(a,q)>1.38))p.streets.push(q)
  }
 }
}

// Keep the original pairs on the river approach and flanks. Fill the
// largest remaining gaps first, leaving free places for responding troops.
// Each archer has a separate home plot in the city's replacement queue.
function watchPosts(perimeter,front,sides){
 const posts=[...front,...sides]
 while(posts.length<12){
  let next,best=0
  for(const wall of perimeter){
   const gap=Math.min(...posts.map(post=>dist(post,wall)))
   if(gap>best){next=wall;best=gap}
  }
  if(!next)break
  posts.push(next)
 }
 return posts
}
function foundTown(s,p,spawn){
 const w=p.width/2,h=p.depth/2
 const facing=p.axis*Math.PI/2
 function place(i,x,z,props={}){
  const v=point(p,x,z),u=spawn(s,p,i,v.x,v.z)
  return Object.assign(u,{angle:facing,town:true,timber:p.wood},props)
 }
 const build=(id,x,z,angle=facing)=>reinforceCityWall(place(B[id],x,z,{angle}))
 const keep=build(47,p.keepX,0)
 const hp=p.wood?3600:5400
 Object.assign(keep,{townKeep:true,nickname:p.name+' Castle',hp,max:hp,atk:p.wood?19:24,range:15})
 p.keepId=keep.id
 districts(p,build)
 // The walls follow a chamfered perimeter. Gate ladders point inwards and
 // every run shares exact endpoints with the next, including the corners.
 const cut=Math.min(4.5,h*.29),gate=2.85
 const loop=[[w,-gate],[w,gate],[w,h-cut],[w-cut,h],[-w+cut,h],[-w,h-cut],
             [-w,-h+cut],[-w+cut,-h],[w-cut,-h],[w,-h+cut],[w,-gate]]
 const front=[],sides=[],perimeter=[]
 for(let k=0;k<loop.length-1;k++){
  const [x,z]=loop[k],[x1,z1]=loop[k+1],side=k===3||k===7
  const sideGate=side&&p.sideGate!=null,dir=Math.sign(x1-x)
  const sections=sideGate?[x,p.sideGate-dir*gate,p.sideGate+dir*gate,x1]:[x,x1]
  for(let l=0;l<sections.length-1;l++){
   const a=sections[l],c=sections[l+1],length=Math.hypot(a-c,z-z1)
   const corner=a!==c&&z!==z1,n=Math.max(1,Math.round(length/5.65))
   const angle=Math.atan2(z-z1,p.axis*(c-a))+(p.axis===1?0:Math.PI)
   const passage=k===0||sideGate&&l===1
   const id=passage?(p.wood?56:45):p.wood?43:corner&&(h>11||a>0)?51:44
   for(let j=0;j<n;j++){
    const t=(j+.5)/n
    const wall=build(id,a+(c-a)*t,z+(z1-z)*t,angle)
    wall.span=length/n;wall.original=true
    perimeter.push(wall)
    if(k===0)p.frontGate=wall.id
    if(k===1&&j===0||k===9&&j===n-1)front.push(wall)
    if(side&&(sideGate?passage:j===Math.floor(n/2)))sides.push(wall)
   }
  }
 }
 waypoints(s,p)
 const bow=warrior(p.era===2?1:p.era,2)
 for(const [j,wall] of watchPosts(perimeter,front,sides).entries()){
  const archer=place(j%4<2?cityTroops[1]:bow,0,0,{sentry:true})
  postUnit(s,archer,wall,true)
 }
 for(const sign of [-1,1]){
  const melee=warrior(p.era,3)
  place(cityTroops[0],w-2.45,sign*1.6,{patrol:true})
  place(melee,w-4.1,sign*.77,{patrol:true})
  const start=Math.max(p.keepX+8.45,p.stalls-1.8)
  place(by('civilians','Market vendor'),start,sign*.75,{merchant:true,stall:sign,nextTrip:s.time+(sign+2)*2})
 }
 // Standards and mounted watchmen patrol the cross streets. The city watch
 // can rally to its keep under siege without an expedition's treaty.
 if(p.sideGate!=null)for(const sign of [-1,1]){
  const standing=[[3,p.sideGate,sign*(h-3.7)],[2,p.sideGate,sign*(h*.47)]]
  if(p.innerGate)standing.push([0,p.keepX+13,sign*1.25],[1,p.sideGate-9,sign*(h-4.1)])
  for(const [kind,x,z] of standing){
   const at=point(p,x,z),i=cityTroops[kind]
   let score=Infinity,q
   for(const v of p.streets){
    const d=dist(at,v)
    if(d>=score||s.things.some(u=>u.team===p.id&&u.kind==='u'&&!u.post&&dist(u,v)<i.radius+u.r+.42))continue
    q=v;score=d
   }
   if(!q)continue
   const guard=place(i,(q.x-p.x)*p.axis,q.z-p.z,{patrol:true,station:q,angle:sign===1?0:Math.PI})
   if(kind===2)guard.watch=[q,point(p,p.sideGate,sign*1.45)]
  }
 }
}

function createTown(s,house,id,spawn){
 const q=findSite(s,house)
 if(!q)return
 const p={...house,...q,id,town:true,nation:house.name,hostile:[],dead:false,
  keepX:-q.width/2+(q.depth>=54?15:q.depth>=36?10.7:q.depth<20?8.8:9.1),stalls:q.width/2-6.7,
  court:{crown:false,edict:0,purse:0,lord:0,approval:67},era:Math.max(1,s.cfg.era),
  stock:{food:2800,wood:2800,stone:2800,iron:2800,gold:15000,faith:0,influence:0},
  mods:{},tech:[],landmarks:[],counts:{},kills:0,lost:0,pop:0,queued:0,cap:60}
 p.exit={...point(p,p.width/2+3.5,0),dx:p.axis,dz:0}
 s.towns.push(p)
 s.players[id]=p
 clearSite(s,p)
 foundTown(s,p,spawn)
 initBorough(s,p,spawn)
}

export function initTowns(s,spawn){
 if(!s.players.length)return
 if(!s.towns){
  s.towns=[]
  for(const [j,house] of houses.entries())createTown(s,house,-1-j,spawn)
  attachWild(s)
  s.nav=null
 }
 for(const p of s.towns){
  s.players[p.id]=p
  s.map.bases[p.id]=square(p.x,p.z)
  prepCity(s,p)
  prepareCitySeason(s,p)
 }
 if(!s.map.hasTowns){
  landscape(s)
  s.map.hasTowns=true
 }
}

export function townMarkets(s,spawn){
 for(const p of s.towns)if(p.borough&&!p.dead){
  boroughTick(s,p,spawn)
  if(!p.hostile.length&&s.tick%130===0)for(const u of s.things){
   if(u.team===p.id&&u.hp>0&&u.watch&&!u.enemy)u.station=u.watch[(Math.floor(s.tick/130)+u.id)%2]
  }
 }
 for(const u of s.things){
  if(!u.merchant||u.hp<=0||u.nextTrip>s.time||u.task==='walk')continue
  const p=s.players[u.team]
  if(!p||p.borough||p.dead||p.hostile.length||!(s.index.get(p.marketId)?.hp>0))continue
  u.trip=!u.trip
  const w=p.width/2
  const dest=p.depth<20?(u.trip?w+2:w+4.7):(u.trip?w-2.8:p.stalls-2.7)
  u.goal=point(p,dest,u.stall*.82)
  u.task='walk';u.target=0;u.path=null;u.nextTrip=s.time+6+(u.id%4)
 }
}

// Each quantity is a lot of 100. Even the best bid is strictly lower than
// the lowest ask across BOTH towns, so shuttling buys and sells cannot mint gold.
const prices={
 food:[100,165,120,190],wood:[135,195,160,230],
 stone:[190,265,165,230],iron:[220,310,195,270]
}
export function tradeOffers(s,p,town){
 if(!town||!p||s.players[town.id]!==town||!town.town)return []
 const unavailable=p.dead||s.result?'Battle over':town.dead||!(s.index.get(town.keepId)?.hp>0)?'Castle has fallen':
   hostile(s,p.id,town.id)?'At war':!(s.index.get(town.marketId)?.hp>0)?'Market destroyed':
   s.index.get(town.marketId).site?'Market under construction':''
 const rows=[]
 function add(code,label,cost,receive){
  const [from,n]=Object.entries(cost)[0],[to,amount]=Object.entries(receive)[0]
  const lock=unavailable||(p.stock[from]<n?'Need '+Math.ceil(n-p.stock[from])+' '+from:
    town.stock[to]<amount?'Out of '+to:'')
  rows.push({code,label,cost,receive,lock})
 }
 const i=town.wood?0:2
 for(const [key,quote] of Object.entries(prices)){
  add('sell-'+key,'Sell '+key,{[key]:100},{gold:quote[i]})
  add('buy-'+key,'Buy '+key,{gold:quote[i+1]},{[key]:100})
 }
 return rows
}
export function trade(s,p,town,code){
 if(!p||s.players[p.id]!==p||p.id<0)return 'Choose a player'
 const row=tradeOffers(s,p,town).find(r=>r.code===code)
 if(!row||row.lock)return row?.lock||'Trade unavailable'
 for(const [k,n] of Object.entries(row.cost)){p.stock[k]-=n;town.stock[k]+=n}
 for(const [k,n] of Object.entries(row.receive)){town.stock[k]-=n;p.stock[k]+=n}
 if(town.borough)town.borough.trade++
 if(row.receive.gold&&p.norse&&p.nation==='Vikings')norseEvent(s,p,'trade',row.receive.gold)
}
