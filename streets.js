import {crater} from './caldera.js'
import {items,B} from './world.js'
import {isWall,isGate,clearance} from './walls.js'

// The two lanes past each side of the manor meet at the front court. The
// outskirts continue to use geography's gate and bridge approach coordinates.
function townStreets(map,street){
  for(const {x,z} of map.bases){
    const citadel=map.routes?.some(([a])=>a.x===x&&a.z===z-22)
    const lane=(width,...p)=>{
      for(let j=1;j<p.length;j++){
        const [a,b]=p[j-1],[c,d]=p[j]
        if(a!==c||b!==d)street(x+a,z+b,x+c,z+d,width)
      }
    }
    const west=citadel||x>map.size/2?-20:-16, east=citadel||x<map.size/2?20:14.58
    lane(1.47,[west,west===-16?-3.6:-2],[-16,-3.6],[-8,-2.5],[-5.7,-2.65],[-4.3,-4.04],[3.6,-4.04],[6,-2.15],[12,-2],[east,-2])
    if(citadel)lane(1.43,[0,-22],[2,-14],[2,-7],[1.6,-4.04])
    lane(1.22,[-5.7,-2.65],[-5.46,6.6],[-4.1,8.36])
    lane(1.34,[6,-2.15],[5.98,5.9],[6.68,8.36])
    lane(1.42,[-10.5,8.36],[-4.1,8.36],[0,8.36],[6.68,8.36],[14.5,8.1])
    lane(1.55,[0,4.52],[0,8.36],[-1.28,10.5],[-1.28,14],[0,citadel?18:15.9])
    lane(1.16,[-16,-3.6],[-17,1.05],[-15.72,3.38],[-12.02,4],[-11.35,7.53],[-10.5,8.36])
    lane(1.1,[14.5,8.1],[15.48,6.95],[15.67,-.49],[14.58,-2])
    lane(1.08,[-13.55,1.3],[-13.55,3.75])
    lane(1.05,[3.9,8.36],[3.9,10.25])
    lane(1.12,[10.82,6.32],[10.82,8.2])
  }
}

// Only the later citadel starts have a forge in the northern block.
// Keep its approach south of the iron vein and outside the archery yard.
function forgeLane(map,b,street,value){
  if(map.layout!==2||items[b.def]!==B[31])return false
  const home=map.bases.find(h=>Math.hypot(b.x-h.x+9.6,b.z-h.z+16)<.1)
  if(!home||!map.routes?.some(([a])=>a.x===home.x&&a.z===home.z-22))return false
  const {x,z}=home
  const line=[[-9.4,-13.8],[-9.35,-11.89],[-5.7,-11.89],[-2.4,-11.38],[2,-11.8],
    [4.3,-12.58],[9.4,-12.61],[11.68,-11.78],[11.92,-7.4],[12,-2]]
  for(let j=1;j<line.length;j++){
    const [a,c]=line[j-1],[u,v]=line[j]
    // On a seed with a tree in the east run, stop at the north gate road.
    for(let i=0;i<=16;i++)if(value(x+a+(u-a)*i/16,z+c+(v-c)*i/16,1)>.45)return j>4
    street(x+a,z+c,x+u,z+v,j<=4?1.12:1)
  }
  return true
}

// Take a short branch from a new building to the nearest accessible part of
// the network. Test its frontage first and prefer that over a side entrance.
function attachStreet(map,b,things,points,value,street){
  const max=19+b.r,near=[],blocks=[]
  for(const a of things){
    if(a!==b&&a.kind==='b'&&a.hp>0&&Math.hypot(a.x-b.x,a.z-b.z)<max+a.r+3)blocks.push(a)
  }
  const sin=Math.sin(b.angle||0),cos=Math.cos(b.angle||0)
  for(const p of points){
    const dx=p.x-b.x,dz=p.z-b.z,d=dx*dx+dz*dz
    if(d>max*max)continue
    near.push({p,cost:Math.sqrt(d)*1.32-.32*(dx*sin+dz*cos)})
  }
  if(!near.length)return
  const clear=(x,z)=>{
    if(Math.abs(x-map.river(z))<map.half(z)+.5||value(x,z,1)>.48)return false
    if(crater(map,x,z,1))return false
    for(const a of blocks){
      if(isWall(a)){
        if(!isGate(items[a.def])&&clearance(a,{x,z})<.14)return false
      }else if((a.x-x)**2+(a.z-z)**2<(a.r+.06)**2)return false
    }
    return true
  }
  function free(a,p){
    const steps=Math.ceil(Math.hypot(p.x-a.x,p.z-a.z)*2.5)
    for(let i=0;i<=steps;i++){
      const t=steps?i/steps:0
      if(!clear(a.x+(p.x-a.x)*t,a.z+(p.z-a.z)*t))return false
    }
    return true
  }
  near.sort((a,b)=>a.cost-b.cost)
  const curb=b.r*.81,w=Math.min(1.22,.7+b.r*.13)
  for(const {p} of near){
    const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz)
    if(d<curb+.15)continue
    const a={x:b.x+curb*dx/d,z:b.z+curb*dz/d}
    if(!free(a,p))continue
    street(a.x,a.z,p.x,p.z,w)
    return
  }
  // An ore vein, forest edge or another plot can block the direct approach.
  // Search for a short two-leg link around it, still respecting walls and water.
  let bend=null,best=max*1.35
  for(const distance of [curb+2.6,curb+6.6,curb+10.6]){
    for(let i=0;i<16;i++){
      const dx=Math.cos(i*Math.PI/8),dz=Math.sin(i*Math.PI/8)
      const a={x:b.x+curb*dx,z:b.z+curb*dz}
      const q={x:b.x+distance*dx,z:b.z+distance*dz}
      if(!free(a,q))continue
      for(const {p} of near){
        const d=Math.hypot(p.x-q.x,p.z-q.z)
        if(distance+d>=best||(p.x-q.x)*dx+(p.z-q.z)*dz<-.35*d)continue
        if(free(q,p)){bend={a,q,p};best=distance+d}
      }
    }
  }
  if(bend){
    const {a,q,p}=bend
    street(a.x,a.z,q.x,q.z,w)
    street(q.x,q.z,p.x,p.z,w)
  }
}

// Movement and both graphics modes use the same underlying generated streets.
// Neither the nav graph nor unit speed should require a full terrain texture.
export function roadNetwork(map,paint,street,stamp=()=>{}){
 const {sin,abs}=Math
 if(map.layout===2)townStreets(map,street);
 const lanes=map.layout===2?[]:[[10,4,.8],[-8,5,-.35],map.fortified?[-1,-8,.45]:[6,-9,.45],[13,-6,-.6],[-8,-7,1],[-13,0,-.7],[1,9,.55]];
 for(const {x,z} of map.bases){
   stamp(x,z,5.1,0,1,.38);
   stamp(x,z,16.3,3,.72,.24);
   for(const [dx,dz,b] of lanes){
    paint(x,z,x+dx,z+dz,1.3,b);
    stamp(x+dx,z+dz,2.72,0,.93,.36); stamp(x+dx,z+dz,4.7,3,.76);
   }
   if(map.routes?.length)continue;
   let bz=map.bridges.reduce((b,c)=>abs(z-c)<abs(z-b)?c:b),bx=map.river(bz);
   const sign=Math.sign(bx-x);
   paint(x,z,bx-sign*(map.half(bz)+4),bz,2.1,sign*1.45);
 }
 for(const [a,b,w,finish] of map.routes||[]){
   // Only replace the sections inside town. Industrial lanes and long
   // distance tracks retain the same alignment used for resource clearance.
   if(map.layout===2&&map.bases.some(h=>[a,b].every(t=>Math.abs(t.x-h.x)<=20&&Math.abs(t.z-h.z)<=22)
     &&(Math.abs(b.x-a.x)>.01||Math.abs(a.x-h.x)<16)))continue;
   if(finish==='paved')street(a.x,a.z,b.x,b.z,w)
   else paint(a.x,a.z,b.x,b.z,w,.19*sin(b.x));
 }
 for(const z of map.bridges){
   const x=map.river(z);
   for(const s of [-1,1]){
    const a=map.half(z)+1;
    paint(x+s*a,z,x+s*(a+13),z-s*1.7,2.4,s*.5,true);
   }
 }
}

// Draw curved lanes, ruts and packing, plus contact shadows for the whole map.
export function roadMask(map,nodes,record=null){
 const {sin,max,min,abs}=Math,TAU=Math.PI*2;
 function smooth(t){t=min(1,max(0,t));return t*t*(3-2*t)}
 // Larger maps need more detail for narrow town lanes. Cap allocation at
 // 9 MiB across all four channels, including on the largest mobile maps.
 const N=map.mapScale>1?1536:1024,pad=8,scale=N/(map.size+2*pad),pix=new Uint8Array(N*N*4);
 // On a 1440 m map each texel spans nearly one metre. Preserve an opaque
 // centre along narrow diagonals and let both wheel tracks filter smoothly.
 const pavingCore=map.mapScale===10?.54:.08
 const rut=map.mapScale===10?.46:.22
 const points=[],banks=Array.from({length:N},(_,i)=>{
   const z=(i+.5)/scale-pad,x=map.river(z),r=map.half(z)+.53;
   return [(x+pad-r)*scale,(x+pad+r)*scale]
 });
 function value(x,z,chan=0){
  return pix[4*((((z+pad)*scale)|0)*N+(((x+pad)*scale)|0))+chan]/255||0
 }
 function stamp(x,z,r,c,k,hard=.08){
  x=(x+pad)*scale-.5;z=(z+pad)*scale-.5;r*=scale;
  const x0=max(0,(x-r)|0),x1=min(N-1,(x+r)|0),z0=max(0,(z-r)|0),z1=min(N-1,(z+r)|0);
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   let l=((i-x)**2+(j-z)**2)/(r*r);
   if(l<1&&(c===1||c===3||i+.5<banks[j][0]||i+.5>banks[j][1])){
    const p=(j*N+i)*4+c;
    let v=k*smooth((1-Math.sqrt(l))/(1-hard));
    pix[p]=max(pix[p],v*255);
   }
  }
 }
 function paint(x,z,ex,ez,width,swirl,fade=false,paved=false){
  const dx=ex-x,dz=ez-z,d=Math.hypot(dx,dz),nx=-dz/d,nz=dx/d;
  if(!d)return;
  const steps=Math.ceil(d/.12);
  for(let n=0;n<=steps;n++){
    const t=n/steps;
    const bend=(sin(t*Math.PI)*swirl+sin(t*TAU)*.15*swirl),size=width*(1+(paved?.023:.11)*sin(x+t*d*.74)),a=x+dx*t+nx*bend,b=z+dz*t+nz*bend,f=fade?smooth((1-t)*1.45):1;
    stamp(a,b,size,0,.98*f,.43);
    stamp(a,b,size*1.52,3,.44*f,.28);
    if(n%7===0&&f>.5)points.push({x:a,z:b});
    if(paved)stamp(a,b,size,2,1,pavingCore);
    else if(width>1.09)for(let s of [-1,1])stamp(a+s*nx*.58,b+s*nz*.58,rut,2,.14*f);
  }
 }
 function street(x,z,ex,ez,w){
   paint(x,z,ex,ez,w,0,false,true)
   record?.(x,z,ex,ez,w)
 }
 roadNetwork(map,paint,street,stamp)
 function nodeShade(n){
   let tree=n.type==='wood';
   if(n.amount>0)stamp(n.x,n.z,n.r*(tree?2.45:1.55),1,tree?.78:.93,.15);
   stamp(n.x,n.z,n.r*(tree?1.8:1.6),3,tree?.38:.88,.33);
 }
 for(let n of nodes)nodeShade(n);
 const seen=new Set();
 // Track wear is permanent. A demolished building leaves a bare patch and its old approach.
 function expansion(things){
   if(!Array.isArray(things))return;
   let changed=false;
   for(const b of things){
     if(b.kind!=='b'||b.hp<=0||seen.has(b.id))continue;
     seen.add(b.id);
     const {x,z,r}=b;
     if(isWall(b))continue;
     stamp(x,z,r*1.41,0,.79,.43);
     stamp(x,z,r*1.69,3,.74,.3);
     changed=true;
     if(r<1.8)continue;
     // The central keep has a fixed gate apron.
     if(map.layout===2&&map.bases.some(h=>Math.hypot(x-h.x,z-h.z-.7)<.2))continue;
     if(!forgeLane(map,b,street,value))attachStreet(map,b,things,points,value,street);
   }
   return changed;
 }
 return {pix,N,value,expansion,refresh(){for(let i=1;i<pix.length;i+=4)pix[i]=0;for(let n of nodes)nodeShade(n);}};
}
