import {vents} from './caldera.js'
// Orthographic compatibility renderer. All distances in map coordinates.
import {rand,clamp} from './world.js'
import {roadAt} from './roads.js'
const {abs,max,min,sin,cos,floor,ceil,PI}=Math,tau=PI*2
const canvas=(w,h)=>{
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c.getContext('2d',{willReadFrequently:true})
}
// Reconstruct world height and depth for each of the posed mesh vertices.
// Project along the lighting vector onto the floor. A bounded 1-bit coverage
// raster preserves gaps below arches and around a rider's legs at close zoom.
export function contactPrint(meshes,ppm,yaw,st,ct,unit){
 const k=(unit?19:8)/ppm
 const sx=cos(yaw)*1.01+sin(yaw)*.41,sz=sin(yaw)*1.01-cos(yaw)*.41
 let x0=1e5,y0=1e5,x1=-1e5,y1=-1e5
 for(const m of meshes){
  const V=m.vert
  for(let i=0;i<V.length;i+=4){
   const h=max(0,-V[i+1]*ct+V[i+2]*st),d=V[i+1]*st+V[i+2]*ct
   const x=(V[i]+sx*h)*k,y=(d+sz*h)*st*k
   V[i]=x; V[i+1]=y
   x0=min(x0,x);y0=min(y0,y);x1=max(x1,x);y1=max(y1,y)
  }
 }
 x0=floor(x0)-3;y0=floor(y0)-3
 const w=ceil(x1)-x0+4,h=ceil(y1)-y0+4
 if(!(w>0&&h>0&&w*h<180000))return null
 const g=canvas(w,h),p=g.createImageData(w,h),a=new Uint32Array(p.data.buffer)
 for(const {vert:v,index:I} of meshes){
  const n=I?I.length:v.length/4
  for(let j=0;j<n;j+=3){
   let A=(I?I[j]:j)*4,B=(I?I[j+1]:j+1)*4,D=(I?I[j+2]:j+2)*4
   if(v[A+1]>v[B+1]){const k=A;A=B;B=k}
   if(v[B+1]>v[D+1]){const k=B;B=D;D=k}
   if(v[A+1]>v[B+1]){const k=A;A=B;B=k}
   const x=v[A]-x0,y=v[A+1]-y0,m=v[B+1]-y0,b=v[D+1]-y0
   if(b-y<.05||ceil(y)>b)continue
   const ab=(v[B]-v[A])/(m-y||1),ac=(v[D]-v[A])/(b-y),bc=(v[D]-v[B])/(b-m||1)
   for(let z=ceil(y);z<=b;z++){
    const u=x+(z-y)*ac,t=z<m?x+(z-y)*ab:v[B]-x0+(z-m)*bc
    const left=ceil(min(u,t)-.15),right=floor(max(u,t)+.15)
    for(let i=left;i<=right;i++)a[z*w+i]=0xff2e2119
   }
  }
 }
 g.putImageData(p,0,0)
 const out=canvas(w,h)
 out.filter='blur(.69px)';out.drawImage(g.canvas,0,0)
 const r=1/(k*ppm)
 return {img:out.canvas,x:x0*r,y:y0*r,w:w*r,h:h*r}
}

function circle(g,x,y,w,h,colour){
 g.fillStyle=colour;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()
}
function thread(g,x,y,u,v,w,c){
 g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function blade(g,x,y,u,v,w,bend,c){
 g.fillStyle=c;g.beginPath();g.moveTo(x-w,y)
 g.quadraticCurveTo((x+u)/2+bend,(y+v)/2-w,u,v)
 g.quadraticCurveTo((x+u)/2+bend+w,(y+v)/2+w,x+w,y);g.fill()
}
function sprig(k,season,biome){
 const g=canvas(150,106),R=rand(217515+k*3717)
 const winter=season==='Winter',amber=season==='Autumn'||biome==='amber'
 const dry=biome==='oasis'||biome==='steppe'
 const grass=winter?['#6f756a','#858e83','#c6d5d0','#f4f6e8']:amber||dry?['#57491d','#8a742c','#c89f4a','#efd989']:['#32461e','#59722e','#92a740','#c5cb62']
 const ferns=winter?grass:amber||dry?['#5d4628','#946929','#cf9745','#e7c56e']:['#213d22','#436427','#78a441','#b2ca62']
 // Soft contact and ambient shade.
 const ao=g.createRadialGradient(0,0,1,0,0,56)
 ao.addColorStop(0,'#1c2714a2');ao.addColorStop(.58,'#11231746');ao.addColorStop(1,'#18251d00')
 g.save();g.translate(77,81);g.scale(1,.38);g.fillStyle=ao;g.fillRect(-57,-57,114,114);g.restore()
 if(k===7){
  // Pebble bars arranged in decreasing diameters, with quartz flecks.
  for(let n=0;n<27;n++){
   const x=22+R()*101,y=63+R()*26,w=1+R()*R()*12
   circle(g,x+3,y+1,w*1.12,w*.6,'#31240e88')
   circle(g,x,y-w*.39,w,w*.81,'#5a554c')
   circle(g,x-.8,y-w*.69,w*.88,w*.57,winter?'#dce4e4':n%3?'#928978':'#908778')
   circle(g,x-w*.27,y-w*.84,w*.58,w*.32,winter?'#f6fbfb':'#c3bca4')
  }
 }else{
  for(let i=0;i<182;i++){
   const x=75+(R()-.5)*(45+R()*68),y=69+R()*22,t=R()*2-1,h=6+R()*21
   const width=.48+R()*1.14,c=grass[floor(R()*3)+(R()<.22?1:0)]
   blade(g,x,y,x+t*.62*h,y-h,width,t*3,c)
  }
  if(k===5||k===6){
   for(let i=0;i<14;i++){
    const x=75+(R()-.5)*27,y=87+R()*7,dx=(i%2?1:-1)*(8+R()*46),dy=5+R()*47
    let a=x,b=y
    for(let j=1;j<=16;j++){
     const t=j/16,u=x+dx*t,v=y-dy*t-sin(t*PI)*18
     const w=3+sin(t*PI)*15*(.68+R()*.38),l=(Math.hypot(u-a,v-b)||1)
     thread(g,a,b,u,v,1.16,ferns[1])
     for(const side of [-1,1]){
      const endX=u+w*(side*(v-b)/l*.61+(u-a)/l*.68),endY=v+w*(-side*(u-a)/l*.46+(v-b)/l*.64)
      const lit=side*dx>0
      blade(g,u,v,endX,endY,1.65,side*1.08,ferns[lit?2:1])
      thread(g,u,v,endX,endY,.47,ferns[lit?3:2])
     }
     a=u;b=v
    }
   }
  }else if(k<4&&!winter&&!dry){
   const colours=[['#6f409f','#b482ff'],['#e1ddc2','#fffef6'],['#b2341b','#ff6844'],['#cd912d','#ffee63']][k]
   for(let i=0;i<12;i++){
    const x=75+(R()-.5)*89,y=75+R()*11,h=28+R()*38,u=x+R()*17-6
    thread(g,x,y,u,y-h,1.3,grass[0])
    blade(g,x,y-6,u+8,y-22,1.45,-4,grass[2])
    if(k===0){
     for(let j=0;j<7;j++)circle(g,u+sin(j*3.5)*2.1,y-h+j*2.7,1.66+j*.18,2.1,colours[j%2])
    }else{
     for(let j=0;j<6;j++)circle(g,u+2.9*cos(j*tau/6),y-h+2.1*sin(j*tau/6),2.1,1.87,colours[j>2?1:0])
     circle(g,u,y-h,1.92,1.53,'#eda520')
    }
   }
  }
 }
 return g.canvas
}

// Dense plant clumps are generated only for visible meadow cells. The
// permanent trail mask and player road index remain authoritative.
export function groundCover(s,streets){
 const m=s.map,cells=new Map(),types=new Map(),span=9,peaks=vents(m)
 let season
 function cell(i,j){
  const key=i+2048*j
  if(cells.has(key))return cells.get(key)
  const R=rand(m.seed+Math.imul(i+289*j,328871)),spots=[]
  for(let n=0;n<102;n++){
   const x=(i+R())*span,z=(j+R())*span,seed=R(),size=R()
   if(x>m.size||z>m.size)continue
   const bank=abs(x-m.river(z))-m.half(z)
   if(bank<.53)continue
   const density=sin(x*.62+z*.87)+cos(z*1.25-x*.39)+sin(x*1.83+z*.41)*.37
   const flowers=sin(x*.24+z*.47)+cos(z*.78-x*.21)+sin(x*1.32+z*.94)*.39
   const under=streets.value(x,z,1)
   const scree=bank<1.6||seed<.041
   if(!scree&&density<-.73+seed-.87*under)continue
   if(!scree&&m.biome==='oasis'&&bank>5.5&&density<1.75)continue
   const kind=scree?7:under>.16&&size>.39?5:flowers>1.18&&seed>.42?floor((3.5+sin(x*.241-z*.23)*2+cos(x*.19+z*.17))*.98)%4:density>1.73&&size>.61?6:4
   spots.push({x,z,kind,size:(kind===4?.86:kind===7?.64:1.04)*(.64+.82*size),phase:seed*tau,rank:n})
  }
  if(cells.size>=128)cells.delete(cells.keys().next().value)
  cells.set(key,spots)
  return spots
 }
 return function paint(ctx,f,scale,time){
  if(scale<=10)return
  if(season!==s.w.season){types.clear();season=s.w.season}
  const sa=sin(f.angle),ca=cos(f.angle),st=sin(f.tilt),ct=cos(f.tilt)
  const W=innerWidth*.5,H=innerHeight*.5,a=(W/scale+1.6),b=(H/scale+1.4)/st
  const dx=a*abs(ca)+b*abs(sa),dz=a*abs(sa)+b*abs(ca)
  const density=clamp(scale/26,0,1),budget=clamp(1840*span*span/(4*a*b),6,102)
  const alpha=clamp((scale-10)*.11,0,1)
  ctx.save()
  for(let j=max(0,floor((f.z-dz)/span));j<=min(floor(m.size/span),floor((f.z+dz)/span));j++){
   for(let i=max(0,floor((f.x-dx)/span));i<=min(floor(m.size/span),floor((f.x+dx)/span));i++){
    for(const p of cell(i,j)){
     if(p.rank>budget)break
     const x=p.x-f.x,z=p.z-f.z,u=W+scale*(ca*x-sa*z),v=H+scale*(st*(sa*x+ca*z)+.1*ct)
     if(u< -scale||u>2*W+scale||v< -scale||v>2*H+scale)continue
     if(streets.value(p.x,p.z)>.22||roadAt(s,p.x,p.z))continue
     if(peaks.some(v=>(p.x-v.x)**2+(p.z-v.z)**2<(v.r+.5)**2))continue
     const k=p.kind
     if(!types.has(k))types.set(k,sprig(k,season,m.biome))
     const h=p.size*scale,lean=k===7?0:(.022+.054*s.w.wind)*sin(2.4*time+p.phase*.5-p.x*.75-p.z*.38)
     const height=h*(.68+.46*ct)
     ctx.globalAlpha=alpha*(k===4?.53+.32*density:.96)*clamp((budget-p.rank)/9,0,1)
     ctx.drawImage(types.get(k),u+h*(-.72+lean),v-height*.81,1.44*h,height)
    }
   }
  }
  ctx.restore()
 }
}

// A small chain of broken outcrops, each with a weathered cap, tilted seams,
// quartz or ore inclusions and scree. Baked once per resource variant.
export function outcrop(g,type,R,ice){
 const gold=type==='gold',iron=type==='iron',ore=gold||iron
 const rocks=[]
 for(let i=0;i<42;i++){
  const t=i*2.39+R()*.38,l=R()*.27+.7
  rocks.push([91+72*cos(t)*l,102+46*sin(t)*l,2+9*R()**2])
 }
 for(let i=0;i<9;i++){
  const t=i*2.399+R()*.63,l=(.91+R()*.16)
  rocks.push([92+54*cos(t)*l,92+sin(t)*34*l,14+R()*14])
 }
 rocks.push([75+R()*26,91,36+R()*7])
 rocks.sort((a,b)=>a[1]-b[1])
 for(const [x,y,r] of rocks){
  const h=r*(.78+R()*.83),d=(R()-.53)*r*.58,n=7+floor(R()*4),a=R()*3
  const p=[]
  for(let i=0;i<n;i++){
   const t=a+tau*(i+R()*.33)/n,l=r*(.71+.31*R()),dx=l*cos(t),dy=l*sin(t)
   p.push([x+dx,y+.58*dy,x+dx*.87+d*.86,y+.48*dy-h*.73+R()*.15*h,x+dx*.67+d,y+.44*dy-h*(.85+.18*R())])
  }
  circle(g,x+r*.22,y,r*1.1,r*.64,'#141a18a0')
  const colour=k=>{
   const base=gold?[145,124,101]:iron?[132,110,99]:[149,147,137]
   return 'rgb('+base.map((v,i)=>floor(v*k+(2*i-1)*11*(1-k))).join(',')+')'
  }
  function face(polygon,fill,edge){
   g.beginPath()
   polygon.forEach(([u,v])=>g.lineTo(u,v));g.closePath();g.fillStyle=fill;g.fill()
   if(edge){g.lineWidth=.69;g.strokeStyle=edge;g.stroke()}
  }
  for(let i=0;i<n;i++){
   const [u,v,w,j,m,b]=p[i],[U,V,W,J,M,B]=p[(i+1)%n]
   if(U>u)continue
   const k=.48+(v-V)/r*.46+R()*.37
   const shade=g.createLinearGradient(w,j,u,v)
   shade.addColorStop(0,colour(k+.13));shade.addColorStop(1,colour(k*.48))
   face([[u,v],[w,j],[W,J],[U,V]],shade,'#29292699')
   face([[w,j],[m,b],[M,B],[W,J]],colour(k+.22))
   for(let j1=0;j1<5;j1++){
    const t=R(),s=R()*.6
    thread(g,w+(W-w)*t,j+(J-j)*t,w+(W-w)*t+s*(u-w)+.76,j+(J-j)*t+s*(v-j),R()*1.7,j1%2?'#211d1e53':'#ddd7bf47')
   }
   if(ore&&i%3===0&&r>12){
    const seam=gold?'#e6a530':'#bf693a',lit=gold?'#fff5a8':'#ffc779'
    face([[w,j],[W,J],[(U+W)/2,(V+J)/2],[W+.4*(u-W),J+.75*(v-J)]],seam)
    thread(g,w,j,W,J,r*.093,lit)
   }
  }
  const cap=ice?'#e2ebed':colour(1.11+R()*.17)
  face(p.map(a=>a.slice(4,6)),cap,ice?'#fff':'#c4bfab')
  if(r<10)continue
  for(let n=0;n<3;n++){
   const [u,v]=p[floor(R()*p.length)].slice(4,6)
   const endX=x+d+r*(R()-.5)*.49,endY=y-h*.9
   thread(g,u,v,(u+endX)*.5+2,(v+endY)*.5-.81,.94,'#3f43395a')
   thread(g,(u+endX)*.5+2,(v+endY)*.5-.81,endX,endY,.57,'#393e3266')
  }
  if(!ice){
   for(let n=0;n<6;n++){
    const u=x+d+(R()-.5)*r*.93,v=y-h+R()*r*.39
    for(let i=0;i<14;i++){
     const a=R()*tau,q=R()*r*.23
     circle(g,u+q*cos(a),v+q*sin(a)*.56,R()*r*.083,.6+R(),ore?(gold?i%2?'#fbbb36':'#ffe987':i%2?'#bc5530':'#f99959'):i%2?'#757439b0':'#ced484b3')
    }
   }
  }
 }
 const tex=g.getImageData(0,0,180,174),p=tex.data
 for(let k=0;k<p.length;k+=4)if(p[k+3]){
  const n=1+(R()-.5)*.27+.042*sin(floor(k/720)*.87+k%720*.03)
  p[k]*=n;p[k+1]*=n;p[k+2]*=n
 }
 g.putImageData(tex,0,0)
}

let cloud,ray
function mist(){
 const g=canvas(200,140),a=g.createRadialGradient(99,67,0,99,67,65)
 a.addColorStop(0,'#1c344bdb');a.addColorStop(.59,'#16294290');a.addColorStop(1,'#18244300')
 g.fillStyle=a;g.fillRect(0,0,200,140)
 return g.canvas
}
function shaft(){
 const g=canvas(110,280),r=rand(48167)
 for(let i=0;i<31;i++){
  const x=22+r()*66,w=2+r()*13
  const h=g.createLinearGradient(x-w,0,x+w,0)
  h.addColorStop(0,'#fff1c600');h.addColorStop(.5,'#ffecb633');h.addColorStop(1,'#fff0cc00')
  g.fillStyle=h;g.fillRect(x-w,0,w*2,280)
 }
 g.globalCompositeOperation='destination-in'
 const y=g.createLinearGradient(0,0,0,280)
 y.addColorStop(0,'#fff0');y.addColorStop(.26,'#fffd');y.addColorStop(.83,'#fffa');y.addColorStop(1,'#fff0')
 g.fillStyle=y;g.fillRect(0,0,110,280)
 return g.canvas
}
export function sunlight(ctx,draws,f,sky,scale,light,t){
 const w=innerWidth,h=innerHeight,x=w/2,y=h/2
 const st=sin(f.tilt),ct=cos(f.tilt),sa=sin(f.angle),ca=cos(f.angle),winter=sky.winter
 const sun=light.strength,warmth=.5-.5*sin(t*.042)
 ctx.save()
 // Moving shadows stay in world space while the camera pans or turns.
 cloud??=mist()
 ctx.save();ctx.translate(x,y)
 ctx.transform(scale*ca,scale*sa*st,-scale*sa,scale*ca*st,0,0)
 const drift=t*(.18+sky.wind*.45)
 ctx.translate(drift-f.x,-f.z)
 ctx.globalAlpha=.22*sun
 const reach=Math.hypot(x,y/st)/scale+63
 for(let i=floor((f.x-drift-reach)/60);i<=ceil((f.x-drift+reach)/60);i++){
  for(let j=floor((f.z-reach)/60);j<=ceil((f.z+reach)/60);j++){
   const u=60*i+16*cos(j*28),v=60*j+18*sin(i*13.85)
   ctx.drawImage(cloud,u-49,v-22,98,44)
   ctx.drawImage(cloud,u-52,v-3,58,25)
  }
 }
 ctx.restore()
 if(scale>13&&sun>.62){
  ray??=shaft()
  const intensity=sun*clamp((scale-13)*.056,0,1)*(.155+.108*warmth)
  let count=0
  ctx.globalCompositeOperation='source-over'
  for(const d of draws){
   const {v,q,r}=d
   if(!d.motion||v.id%3!==0||count++>12)continue
   const travel=6.4+sin(v.id*2.176)
   ctx.save();ctx.globalAlpha=intensity*(1+.29*sin(t+v.id))
   ctx.translate(q.x+light.dx*r*2.42,q.y+light.dy*r*1.87)
   ctx.transform(1,0,light.dx,ct+light.dy,0,0)
   ctx.drawImage(ray,-1.34*r+.28*r*sin(.72*t+v.id),-travel*r,2.77*r,(travel+.3)*r)
   ctx.restore()
  }
 }
 ctx.globalCompositeOperation='source-over'
 const tint=ctx.createLinearGradient(light.dx>0?0:w,0,light.dx>0?w:0,h*.93)
 tint.addColorStop(0,winter?'#f1f7ff32':'#ffdf9038')
 tint.addColorStop(.39,'#fff4d900');tint.addColorStop(1,'#1627421c')
 ctx.globalAlpha=sun*(.54+.43*warmth);ctx.fillStyle=tint;ctx.fillRect(0,0,w,h)
 ctx.restore()
}
