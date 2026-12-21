// A continuous channel lets every boat travel between both lakes, and lets
// bridges, winter ice, terrain meshes and the strategy map use the same banks.
const names={
 valley:['Crown Lake','Lake Willow'],highlands:['Loch Rowan','Loch Aster'],
 oasis:['Lake Saffron','Lake Mirage'],amber:['Amber Mere','Lake Copperleaf'],
 alpine:['Glacier Lake','Lake Snowdrop'],delta:['Heron Lake','Lake of Reeds'],
 steppe:['Lake of Horses','Lake Sable'],sakura:['Lake Crane','Lake Blossom'],
 crag:['Mirror Lake','Lake Kestrel'],weald:['Stag Lake','Lake Hawthorn']
}
const {sin,cos,min,max,abs,sqrt}=Math
function smooth(x){x=min(1,max(0,x));return x*x*(3-2*x)}
export function watershed(cfg,scale,bridges,channel,originalWidth,south){
 const size=144*scale,mid=size*.5,root=sqrt(scale),seed=(cfg.seed%7341)*.201
 const nameset=names[cfg.biome]||names.valley
 const lakes=[]
 for(let j=0;j<2;j++){
  const gap=bridges[j+1]-bridges[j]
  const z=bridges[j]+gap*(.5+.027*sin(seed+j*5.3))
  const rz=min(.475*gap-4,17.5*scale**.86)
  const berth=Math.min(.52*rz,Math.max(1,(gap*.47-10)))
  lakes.push({name:nameset[j],z,rz,berths:[{z:z-berth,side:-1},{z:z+berth,side:1}]})
 }
 // Keep the crossing throat on each side clear. Large realms get longer
 // bends and a broader main flow as well as a wider expanse of open water.
 const pad=96,N=(size+pad*2)*4,west=new Float64Array(N+1),east=new Float64Array(N+1)
 for(let row=0;row<=N;row++){
  const z=row*.25-pad,phase=z/root
  const w=originalWidth(z)
  const base=(7.1+.73*(w-4))*(.51+.49*root)
  let x=mid+(channel(z)-mid)*(scale===1?.60:.74)
  let left=x-base,right=x+base
  for(let j=0;j<2;j++){
   const lake=lakes[j],t=(z-lake.z)/lake.rz
   if(abs(t)>=1)continue
   const bowl=smooth((1-abs(t))/.78)
   const rx=min(16.6*scale**.81,lake.rz*.77+base*.74)
   const meander=x+(j?1:-1)*root*(sin(t*3.1+seed)*1.12+.54*cos(phase*.61))
   const width=rx*(1-.26*t*t)
   // Separately erode the banks to carve little coves instead of mirroring
   // every inlet on the opposite shore.
   const edge=p=>root*(.6*cos(phase*.48+p)+.37*sin(phase*.78+p*1.6)+.19*sin(phase*1.71+p*.44))
   left+=(meander-width+edge(seed+1)-left)*bowl
   right+=(meander+width+edge(seed+4)-right)*bowl
  }
  if(scale===1){
   // On the smallest map the shoreline shares the central strip with two
   // trade gates, four possible citadels and the opening siege formation.
   const north=1-smooth((z-54)/18),lower=smooth((z-72)/19)
   const batter=cfg.defences==='siege'?smooth((18-abs(z-south+2))/10):0
   const ripple=d=>.41+.24*sin(.57*z+seed+d)+.18*cos(z*.31-d)+.11*sin(z*1.17+d)
   const a=56.5+3.17*north+6.54*batter+ripple(0),b=87.5-3.17*lower-ripple(3.9)
   // Reserve one usable inlet on each bank outside a citadel's wall.
   for(const lake of lakes)for(const q of lake.berths){
    const landing=smooth(1-abs(q.z-z)/6)
    if(q.side<0)left+=max(0,62-left)*landing
    else right-=max(0,right-82)*landing
   }
   const len=min((b-a)*.5-.16,(right-left)*.5)
   x=max(a+len,min(b-len,(left+right)*.5))
   left=x-len;right=x+len
  }
  west[row]=left;east[row]=right
 }
 // No overhangs or one-cell spits of land. Limit the steepest banks to
 // preserve the footpath between the forest and the water on every seed.
 for(const d of [1,-1])for(let i=d>0?1:N-1;i>=0&&i<=N;i+=d){
  west[i]=max(west[i],west[i-d]-.32)
  east[i]=min(east[i],east[i-d]+.32)
 }
 const sample=(a,z)=>{
  const t=min(N,max(0,(z+pad)*4)),i=min(N-1,t|0)
  return a[i]+(a[i+1]-a[i])*(t-i)
 }
 const river=z=>(sample(west,z)+sample(east,z))*.5
 const half=z=>(sample(east,z)-sample(west,z))*.5
 for(const l of lakes){
  l.x=river(l.z);l.rx=half(l.z)
  for(const q of l.berths)q.x=river(q.z)+q.side*(half(q.z)+1.2)
 }
 // Test the whole rounded footprint, including its foremost corner at
 // a bending bank. A centre-only clearance check can strand a building.
 function dry(x,z,r=0){
  const edge=x<river(z)?west:east,side=edge===west?1:-1
  const distance=side*(sample(edge,z)-x)
  if(distance<r+.25)return false
  if(distance>1.65*r+.25)return true
  const count=Math.ceil(4*r)
  for(let i=1;i<=count;i++){
   const dz=r*i/count,dx=sqrt(max(0,r*r-dz*dz))+.26
   if(side*(sample(edge,z-dz)-x)<dx||side*(sample(edge,z+dz)-x)<dx)return false
  }
  return true
 }
 return {river,half,dry,lakes}
}

// Bend only the sections that would otherwise dip into a lake. Straight
// streets on the meadow keep their original tangents and junctions.
export function bankRoads(routes,river,half){
 const out=[]
 function shore(p){
  const center=river(p.z),edge=half(p.z)+1.85,d=p.x-center
  return abs(d)>=edge?p:{x:center+Math.sign(d)*edge,z:p.z}
 }
 for(const [start,end,w] of routes){
  const a=shore(start),b=shore(end)
  const count=Math.ceil(abs(a.z-b.z)/1.3)
  if(count<2){out.push([a,b,w]);continue}
  let prev=a,bend=false
  for(let i=1;i<count;i++){
   const t=i/count,z=a.z+(b.z-a.z)*t,x=a.x+(b.x-a.x)*t
   const dir=Math.sign(x-river(z)),gap=abs(x-river(z))-half(z)
   if(gap>w+1.15&&!bend)continue
   if(!bend&&i>1){
    const t0=(i-1)/count,near={x:a.x+(b.x-a.x)*t0,z:a.z+(b.z-a.z)*t0}
    out.push([prev,near,w]);prev=near
   }
   bend=gap<=w+1.15
   const next={x:x+dir*max(0,w+1.15-gap),z}
   out.push([prev,next,w]);prev=next
  }
  out.push([prev,b,w])
 }
 return out
}
