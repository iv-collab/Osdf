import * as T from 'three'

// Hand-built archaeological assemblages. Metres, +Y up, +Z facing the visitor.
// Each cut stone, turned vessel and fractured bone contributes to one draw call.
const {sin,cos,abs,min,max,PI,hypot,floor}=Math, tau=2*PI
const rnd=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>mul(a,1/(hypot(...a)||1))
const near=(a,b,s)=>vadd(mul(a,1-s),mul(b,s))
const colors=new Map(),stone=0xc6a981,pale=0xe0cda5,ash=0x9d8a70,clay=0xa35032,silt=0x69543e
const brass=0xe3aa4d,bronze=0xad7335,gold=0xfcd067,iron=0x454451,silver=0x9ca4a8,coal=0x332427
const oak=0xa66937,bark=0x58301d,rope=0xc6985e,ivory=0xdfcfaf
const mats=[]
// Seamless limestone patina and fine carved pores. This texture uses linear values.
function material(far){
 const k=+far
 if(mats[k])return mats[k]
 let map=null
 if(!far){
  const n=256,R=rnd(88756),data=new Uint8Array(n*n*4),values=new Float32Array(n*n)
  for(const size of [8,16,32,64,128]){
   const field=Float32Array.from({length:size*size},()=>R()-.5)
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i*size/n,y=j*size/n,ix=x|0,iy=y|0,a=x-ix,b=y-iy
    const f=(u,v)=>field[(u%size)+size*(v%size)]
    values[i+n*j]+=((1-b)*(f(ix,iy)*(1-a)+f(ix+1,iy)*a)+b*(f(ix,iy+1)*(1-a)+f(ix+1,iy+1)*a))
   }
  }
  for(let i=0;i<n*n;i++){
   const f=values[i],a=217+f*46+(R()-.5)*53-(R()<.06?79:0),p=4*i
   const c=max(36,min(255,a))
   data[p]=c;data[p+1]=max(24,min(255,c-(f<-.75?2:0)));data[p+2]=max(16,min(255,c-(f<-.75?18:0)));data[p+3]=255
  }
  map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
  map.userData.shared=true
 }
 const m=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.88,metalness:.035})
 m.userData.shared=true
 mats[k]=m
 return m
}

export function remainsModel(site,lod=0){
 const far=!!lod,seed=site.seed>>>0,R=rnd(seed^0x9ad853e3),shine=rnd(seed^0x39886bc1)
 const jitter=()=>R()*2-1,style=(seed^(seed>>>11))>>>0
 const gem={fire:0xff683a,frost:0x50caff,poison:0x9ade45}[site.element]||0xf3b24d
 const brick=[0xbf9770,0xd4b885,0xc0ad95,0xcaa789][style%4]
 const earth=[0x84644a,0x806e59,0x85745f,0x806245][style%4]
 let altar=[0,1.1,0]
 const P=[],C=[],UV=[],N=[]
 let tx=p=>p
 function local(x,y,z,ry,rz,rx,draw){
  const prev=tx,c=cos(ry),s=sin(ry),a=cos(rz),b=sin(rz),d=cos(rx),e=sin(rx)
  tx=([u,v,w])=>{
   const vy=v*d-w*e,vz=v*e+w*d,vx=u*a-vy*b
   return prev([x+vx*c+vz*s,y+u*b+vy*a,z+vz*c-vx*s])
  }
  draw()
  tx=prev
 }
 function tri(A,B,D,col,light=1){
  const a=tx(A),b=tx(B),d=tx(D),n=unit(cross(diff(b,a),diff(d,a)))
  if(!n[0]&&!n[1]&&!n[2])return
  let c=colors.get(col)
  if(!c)colors.set(col,c=new T.Color(col))
  const k=light*(.975+shine()*.05)*(far?.85:1)
  const dominant=abs(n[1])>abs(n[0])&&abs(n[1])>abs(n[2])?1:abs(n[0])>abs(n[2])?0:2
  for(const p of [a,b,d]){
   const t=k*(.57+.43*min(1,max(0,p[1])/.52))
   P.push(p[0],p[1],p[2]);C.push(t*c.r,t*c.g,t*c.b);N.push(n[0],n[1],n[2])
   UV.push(.67*p[dominant===0?2:0],.67*p[dominant===1?2:1])
  }
 }
 function quad(a,b,c,d,col,light){tri(a,b,c,col,light);tri(a,c,d,col,light)}
 function shell(lower,upper,col,light=1){
  for(let i=0;i<lower.length;i++){
   const j=(i+1)%lower.length
   quad(lower[i],upper[i],upper[j],lower[j],col,light)
  }
 }
 function cover(ring,col,top=true,light=1){
  for(let i=2;i<ring.length;i++)tri(ring[0],ring[top?i:i-1],ring[top?i-1:i],col,light)
 }
 function box(x,y,z,w,h,d,col,light=1,cut=0){
  const a=w/2,b=h/2,c=d/2,k=far?0:min(cut,a*.86,c*.86,b*.82)
  const shape=(y0,e)=>[[x-a+e,y0,z-c+e],[x+a-e,y0,z-c+e],[x+a-e,y0,z+c-e],[x-a+e,y0,z+c-e]]
  const low=shape(y-b,0),high=shape(y+b-k,0)
  shell(low,high,col,light);cover(low,col,false,light*.68)
  if(k){
   const cap=shape(y+b,k)
   shell(high,cap,col,light*1.14);cover(cap,col,true,light)
  }else cover(high,col,true,light)
 }
 function rock(x,y,z,w,h,d,col,light=1){
  const verts=far?5:7,k=R()*3
  const p=Array.from({length:verts},(_,i)=>{
   const a=k+tau*i/verts,j=.39+R()*.23
   return [cos(a)*j*w,sin(a)*j*d,.18*jitter()]
  })
  const ring=(u,q)=>p.map(([dx,dz,b])=>[x+dx*q,y+h*(u+b),z+dz*q])
  const low=ring(-.56,.86),mid=ring(.24,1),high=ring(.5,.71)
  shell(low,mid,col,light)
  if(!far)shell(mid,high,col,light*1.08)
  cover(far?mid:high,col,true,light)
 }
 function tube(A,B,a,b,col,n=8,light=1,cap=true){
  const axis=unit(diff(B,A))
  const right=unit(cross(axis,abs(axis[2])<.9?[0,0,1]:[1,0,0])),side=cross(right,axis)
  const low=[],high=[]
  for(let i=0;i<n;i++){
   const t=(i+.5)*tau/n,q=vadd(mul(right,cos(t)),mul(side,sin(t)))
   low.push(vadd(A,mul(q,a)));high.push(vadd(B,mul(q,b)))
  }
  shell(low,high,col,light)
  if(cap){cover(low,col,false,light*.78);cover(high,col,true,light)}
 }
 function rod(a,b,r,col,n=far?4:6,k=1){tube(a,b,r,r,col,n,k)}
 function turn(x,y,z,profile,col,n=far?6:12,k=1){
  let last
  for(const [h,r,c=col,b=k] of profile){
   const curr=Array.from({length:n},(_,i)=>[x+r*cos(tau*i/n),y+h,z+r*sin(tau*i/n)])
   if(last)shell(last,curr,c,b)
   else cover(curr,col,false,.7)
   last=curr
  }
  cover(last,col,true,k)
 }
 function oval(x,y,z,w,h,d,col,n=far?4:7,k=1){
  let last
  for(const t of [-1,-.60,.14,.72,1]){
   const r=Math.sqrt(max(0,1-t*t))
   const curr=Array.from({length:n},(_,i)=>[x+w*cos(tau*i/n)*r,y+h*t,z+d*sin(tau*i/n)*r])
   if(last)shell(last,curr,col,k)
   last=curr
  }
 }
 function curve(points,r,col,n=5,k=1){
  for(let i=0;i+1<points.length;i++){
   const a=points[i],b=points[i+1]
   tube(a,b,a[3]??r,b[3]??r,col,n,k,false)
  }
 }
 function disc(x,y,z,r,c,n=far?8:16,h=.04,k=1){
  tube([x,y,z-h/2],[x,y,z+h/2],r,r,c,n,k)
 }
 function shard(x,y,z,h,r,c=gem){
  const p=[x,y+h,z],q=[x,y,z]
  const points=Array.from({length:5},(_,i)=>[x+r*cos(i*tau/5),y+h*.43,z+r*sin(i*tau/5)])
  for(let i=0;i<5;i++){
   const a=points[i],b=points[(i+1)%5]
   tri(a,p,b,c,1.35);tri(b,q,a,c,.85)
  }
 }
 function rubble(x,z,n,r){
  for(let i=0;i<(far?floor(n*.2):n);i++){
   const a=R()*tau,d=r*(.22+R()*.78),w=.05+R()**3*.36
   rock(x+cos(a)*d,.05,z+sin(a)*d,w,w*.57,w*.9,R()<.37?earth:ash,.65+R()*.4)
  }
 }
 function jar(x,y,z,s,c){
  local(x,y,z,0,0,0,()=>{
   const p=(far?[[0,.20],[.46,.39],[.83,.16],[1,.18]]:[[0,.16],[.09,.19],[.48,.36],[.57,.37,bark],[.62,.37,pale],[.68,.37,bark],[.78,.31],[.88,.15],[.95,.16],[.96,.21],[1,.21],[1,.14,bark],[.87,.14,coal]]).map(([v,r,c])=>[v*s,r*s,c])
   turn(0,0,0,p,c,far?6:10)
   if(!far)for(const d of [-1,1])curve([[.185*d*s,.93*s,0],[.38*d*s,.90*s,0],[.41*d*s,.78*s,0],[.32*d*s,.63*s,0]],s*.038,c)
  })
 }
 function plinth(x,y,z,w,d,h,c){
  box(x,y+h*.08,z,w,h*.16,d,ash,.9,.026)
  box(x,y+h*.48,z,w*.88,h*.65,d*.88,c,1,.04)
  box(x,y+h*.91,z,w,h*.19,d,pale,1,.03)
  if(far)return
  box(x,y+.22*h,z,w*.94,h*.08,d*.94,stone,1,.02)
  box(x,y+.78*h,z,w*.94,h*.08,d*.94,stone,1,.02)
  const face=z+d*.44
  box(x,y+.5*h,face,w*.64,h*.39,.025,ash,.87)
  box(x,y+.5*h,face+.015,w*.59,h*.295,.035,c,1.04)
  for(const side of [-1,1])box(x+side*w*.378,y+.5*h,face,.08,.56*h,.08,pale)
 }
 function rosette(x,y,z,r){
  disc(x,y,z,r,bronze)
  disc(x,y,z+.03,r*.80,coal)
  if(!far)for(let i=0;i<8;i++){
   const a=i*PI/4
   const p=(u,v)=>[x+r*(u*cos(a)-v*sin(a)),y+r*(u*sin(a)+v*cos(a)),z+.059]
   quad(p(.23,0),p(.41,-.145),p(.78,0),p(.41,.145),brass)
  }
  disc(x,y,z+.063,r*.25,gem,7,.043,1.27)
 }

 // Cut cylinders follow a scalloped radial profile, with a continuous angular
 // fracture plane, jagged rim and distinct dark exposed dowel holes.
 function shaft(r,h,intact,c=brick){
  const n=far?10:48,twist=.5
  const rim=Array.from({length:n},(_,i)=>{
   const a=tau*(i+twist)/n,d=(far?1:[1,.94,.94,1][i%4])*r
   return [cos(a)*d,sin(a)*d]
  })
  const broken=Array.from({length:12},(_,i)=>intact?0:r*(sin(i*PI/6+.3)*.65+jitter()*.25))
  const ring=(y,scale,jag=false)=>rim.map(([x,z],i)=>[x*scale,y+(jag?broken[floor(i*12/n)]:0),z*scale])
  const blocks=far?1:max(1,floor(h/.74)),tall=h/blocks
  for(let i=0;i<blocks;i++){
   const k=i===0?.81:.91+(i%2)*.08
   const low=ring(i*tall,1-.022*i),q=1-.022*(i+1),top=i===blocks-1
   const high=ring((i+1)*tall-.014,q,top)
   shell(low,high,c,k)
   cover(high,pale,true,.90)
   if(!i)cover(low,ash,false)
   if(!top&& !far){
    const seam=ring((i+1)*tall-.014,q*.98)
    shell(seam,ring((i+1)*tall+.002,q*.98),silt,.83)
   }
  }
  if(!intact&&!far){
   const notch=ring(h-.009,.33,true)
   for(let i=0;i<notch.length;i++){
    const j=(i+1)%notch.length,a=notch[i],b=notch[j]
    const center=[0,h+.025,0]
    tri(center,b,a,ash,.68)
   }
   rod([0,h-.12,0],[0,h+.17,0],.067,iron,6)
  }
 }
 function column(x,y,z,r,h,intact=false,c=brick){
  local(x,y,z,0,0,0,()=>{
   box(0,.14,0,r*2.9,.28,r*2.9,ash,1,.05)
   turn(0,.27,0,far?[[0,r*1.35],[.27,r]]:[[0,r*1.29],[.065,r*1.39],[.156,r*1.37,pale],[.235,r*1.14],[.26,r*1.14,silt],[.30,r*1.18,pale],[.35,r*1.04]],stone,far?8:16)
   local(0,far?.53:.61,0,0,0,0,()=>shaft(r,h-.61,intact,c))
   if(intact){
    turn(0,h-.035,0,far?[[0,r],[.3,r*1.3]]:[[0,r*.94],[.045,r*1.06],[.105,r*1.06],[.12,r*.98,silt],[.22,r*1.18],[.29,r*1.29]],pale,far?8:16)
    box(0,h+.30,0,r*2.87,.13,r*2.87,stone,1,.03)
   }
  })
 }
 function paving(w,d,y){
  box(0,y-.27,0,w,.46,d,earth,.8,.025)
  const nx=far?2:6,nz=far?1:4
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const x=(i-(nx-1)*.5)*w/nx,z=(j-(nz-1)*.5)*d/nz
   if(!far&&j===nz-1&&(i===0||i===nx-1))continue
   box(x,y-.07,z,w/nx-.022,.152,d/nz-.018,ash,.85+.3*R(),.016)
  }
 }
 function ivy(x,y,z,len,maxLeaves){
  if(far)return
  let lx=x,ly=y,lz=z
  for(let i=0;i<maxLeaves;i++){
   const nx=lx+.05*jitter(),ny=ly-len/maxLeaves,nz=lz+.038*jitter()
   rod([lx,ly,lz],[nx,ny,nz],.012,0x596033,4)
   for(const sg of [-1,1]){
    const a=sg*(.05+.12*R())
    const b=a*.35,p=[nx,ny,nz],q=[nx+a,ny-abs(a)*.67,nz+.065]
    const r=[nx+b,ny+.015,nz+.047],s=[nx+b,ny-abs(a)*.72,nz+.035]
    tri(p,r,q,0x869543,.8+.5*R());tri(p,q,s,0x59712e)
   }
   lx=nx;ly=ny;lz=nz
  }
 }
 function rift(x,y,z,tall){
  if(far)return
  let a=[x,y,z]
  for(let i=0;i<5;i++){
   const next=[a[0]+.12*jitter(),a[1]-tall*.199,a[2]]
   const edge=mul([1-i*.1,0,0],.017)
   quad(a,vadd(a,edge),vadd(next,mul(edge,.8)),next,silt,.70)
   if(i===2)tri(a,vadd(a,edge),[a[0]+.115,a[1]-.061,a[2]],earth,.73)
   a=next
  }
 }
 function lichen(x,y,z,w,d){
  if(far)return
  for(let i=0;i<12;i++){
   const a=tau*R(),q=R(),size=w*(.16+.38*R())
   rock(x+cos(a)*w*q,y,z+sin(a)*d*q,size,.032+.042*R(),size*.85,R()<.33?0x85923a:0x606f32,.74+.32*R())
  }
 }
 function fallen(x,y,z,a,h,r){
  local(x,y,z,a,-PI*.5-.035,0,()=>shaft(r,h,false))
 }
 function gateway(){
  paving(5.5,3.55,.23)
  for(let i=0;i<2;i++)box(0,.066+i*.081,1.98-i*.28,3.02+i*.4,.162,.52,stone,.95,.034)
  // Two pylon walls and an open voussoir arch. The right edge is sheared away.
  const side=style&1?-1:1,base=.23,sy=2.44
  for(const sign of [-1,1]){
   const broken=sign===side
   const n=far?1:6,h=(sy-base)/n
   for(let i=0;i<n;i++){
    const span=broken?1.06+(.35*(1-i/n)):1.51
    box(sign*(.96+span*.5),base+(i+.5)*h,-.7,span,h-.015,1.37,brick,i%2===0?.98:.89,.019)
    if(!far&&!broken)box(sign*(.96+span*.92),base+(i+.5)*h,-.73,span*.22,h-.02,1.46,stone,1,.02)
   }
   box(sign*1.42,sy-.08,-.68,1.18,.19,1.58,pale,1,.029)
   if(!broken){
    box(sign*1.99,3.29,-.7,.98,1.68,1.31,stone)
    column(sign*1.85,base,.33,.365,3.70,true)
   }else column(sign*1.82,base,.34,.365,1.53,false)
   if(!far){
    plinth(sign*.992,.235,1.24,.54,.56,.45,brick)
    turn(sign*.992,.684,1.24,[[0,.106],[.06,.126],[.15,.22],[.19,.227],[.21,.23,brass]],bronze)
    for(let i=0;i<6;i++)shard(sign*.992+cos(i)*.10,.868,1.24+sin(i)*.10,.102,.056,i%3?coal:gem)
   }
  }
  const spans=far?7:15
  for(let i=0;i<spans;i++){
   const u=PI*i/spans+.004,v=PI*(i+1)/spans-.004
   const center=i===floor(spans/2),r=center?.87:.963
   const pt=(t,r,z)=>[r*cos(t),sy+r*sin(t),z],front=.075+(center?.12:0)
   const top=t=>min(2.42/max(.01,abs(cos(t))),1.705/max(.01,sin(t)))
   const pr=(a,b,c,h,f,k)=>{
    const pa=pt(a,c,f),pb=pt(b,c,f),qa=pt(a,h,f),qb=pt(b,h,f)
    quad(pa,qa,qb,pb,k)
   }
   const col=center?pale:i%2===0?brick:stone
   pr(u,v,r,1.43,front,col)
   const shell=[pt(v,r,-1.34),pt(v,1.43,-1.34),pt(u,1.43,-1.34),pt(u,r,-1.34)]
   quad(...shell,col)
   for(const s of [-1,1]){
    const q=s===1?u:v
    quad(pt(q,r,front),pt(q,r,-1.34),pt(q,1.43,-1.34),pt(q,1.43,front),ash)
   }
   quad(pt(u,r,front),pt(v,r,front),pt(v,r,-1.34),pt(u,r,-1.34),ash,.73)
   if(!far)pr(u,v,1.255,1.36,front+.013,i%2?clay:pale)
   const cut=t=>1.43+(top(t)-1.43)*(cos(t)*side>.50?.45:1)
   if(cos(u)*side>.65)continue
   const A=pt(u,cut(u),0),B=pt(v,cut(v),0)
   for(const z of [-1.34,0])quad(pt(u,1.43,z),[A[0],A[1],z],[B[0],B[1],z],pt(v,1.43,z),stone,.85)
   quad(A,B,[B[0],B[1],-1.34],[A[0],A[1],-1.34],stone)
  }
  rosette(0,3.57,.196,.183)
  box(-side*.65,4.23,-.47,3.78,.21,2.38,stone,1,.028)
  box(-side*.76,4.48,-.47,3.48,.29,2.27,clay)
  box(-side*.87,4.695,-.47,3.37,.15,2.50,pale,1,.026)
  if(!far){
   for(let i=-6;i<=6;i++){
    const x=-side*.76+i*.257
    box(x,4.48,.676,.192,.208,.04,brick)
    box(x,4.48,.701,.094,.117,.018,silt)
   }
   for(let i=0;i<17;i++){
    const x=-side*.84+(i-8)*.194,broken=side*x>.13||i===6
    const d=broken?1.13+R()*.82:2.39
    box(x,4.804,-1.675+d/2,.183,.09,d,i%3?clay:brick,.96,.012)
    if(broken)local(x,4.811,.539,side*.19,.01,0,()=>box(0,0,0,.172,.095,.193,clay,.86,.018))
   }
   const left=-side*2.489
   local(left,0,-.7,-side*PI/2,0,0,()=>{
    rift(.11,4.11,.001,1.176)
    rift(-.33,3.271,.001,.743)
   })
   for(const sg of [-1,1]){
    rift(sg*1.167,1.71,-.009,.72)
    rift(sg*1.225,.904,-.009,.49)
   }
   lichen(-side*1.56,4.863,.352,.57,.324)
   lichen(side*1.43,2.481,-.86,.28,.214)
   lichen(-side*1.89,.267,.957,.352,.198)
   ivy(-side*1.89,4.86,.824,1.31,13)
   ivy(-side*1.63,4.86,.824,.63,8)
   ivy(-side*.22,4.86,.824,.56,6)
   ivy(side*.38,4.86,.824,.8,8)
   ivy(side*1.55,2.44,.2,.79,7)
   jar(-side*2.12,.24,1.22,.58,clay)
  }
  fallen(side*2.37,.60,1.09,side>0?-2.25:.84,1.18,.30)
  rubble(side*1.83,.74,31,1.3)
  rubble(-side*1.76,1.39,18,.96)
  if(!far){
   for(let i=0;i<6;i++)local(side*(1.703+R()*.62),.294+i*.064,.862+i*.069,jitter(),jitter()*.25,jitter()*.24,()=>{
     box(0,0,0,.314+.34*R(),.173,.29,i%2?stone:clay,.87,.027)
   })
   for(let i=0;i<4;i++)rock(side*2.36,.196,-.064-.293*i,.386,.539,.45,stone)
  }
  altar=[0,.29,.26]
 }
 function colonnade(){
  paving(4.44,2.95,.145)
  const left=1+(style%5)*.24
  column(-1.6,.15,-.88,.37,3.81+.42*(style%2),false)
  column(1.58,.15,-.95,.37,2.72-.11*(style%5),false)
  column(-1.66,.15,.87,.345,left+.3,false)
  if(!far){
   column(.02,.15,-.96,.29,.96,false)
   box(.01,.36,.91,1.15,.26,.48,ash)
   ivy(-1.68,.74,1.39,.51,5)
  }
  plinth(0,.15,.24,1.21,.92,.78,brick)
  rosette(0,.547,.733,.114)
  turn(0,.92,.24,[[0,.12],[.08,.24],[.14,.36],[.21,.34],[.24,.365,pale]],bronze,far?6:14)
  shard(0,1.135,.24,.46,.115)
  fallen(.76,.44,1.03,.21,1.56,.34)
  fallen(-1.33,.38,1.75,-.17,1.84,.346)
  if(!far){
   rock(1.39,.34,.005,.72,.39,.62,brick)
   jar(-.83,.149,.38,.42,clay)
   jar(-.95,.149,.78,.27,stone)
   lichen(-1.32,.161,-.25,.285,.312)
   lichen(1.33,.16,-.37,.367,.12)
   lichen(-1.49,.157,1.39,.38,.17)
   rift(-.37,.749,.678,.397)
   rift(1.06,.127,1.477,.116)
   for(let i=0;i<6;i++)shard(.19*cos(i),1.136,.24+.19*sin(i),.16,.058,i%2?amber():gem)
  }
  rubble(.9,1.86,23,1.18);rubble(-1.8,-1.1,17,1.11)
  altar=[0,1.33,.24]
 }
 function amber(){return style%2?brass:0x73c1ac}


 // Anatomical landmarks stay connected to the same curved spinal line.
 // Horns identify goats, long facial crests and hooves horses, jaws and
 // splayed paws the canid skeletons. Vertebrae turn with the fallen rib cage.
 function skeleton(){
  const species=seed%3,goat=species===0,horse=species===1,scale=horse?1.09:goat?.93:.83
  const yShift=horse?-.045:-.035
  local(.10,yShift,.0,PI+((style%7)-3)*.07,0,0,()=>{
   const save=tx
   tx=p=>save(mul(p,scale))
   const bone=ivory,gray=0xb9a686,spine=t=>[.73-t*1.52,.23+.18*sin(PI*t),.30+.055*cos(PI*t)]
   const ribCount=far?6:horse?15:12
   const sp=num=>spine(.18+.64*num)
   const stern=t=>[sp(t)[0],.126+.21*sin(PI*t),-.43+.12*cos(t*PI)]
   for(let j=0;j<ribCount;j++){
    const t=j/ribCount, [x,y,z]=sp(t)
    const w=sin(PI*(.18+t*.70))**.45
    const base=stern(t),end=[base[0]+.13,base[1]-.08,z-.79*w]
    const thickness=far?.037:.021
    curve([[x,y,z],[x+.07,y+.17*w,z-.09],[x+.165,y+.255*w,z-.28*w],[x+.19,y+.22*w,z-.56*w],[x+.18,y+.092*w,z-.73*w],end],thickness,bone,far?4:6,.89+.18*R())
    if(!far&&j%6!==3)curve([[x,y,z],[x+.06,y-.156*w,z-.09],[x+.156,.09,z-.33*w],[x+.17,.075,z-.55*w],end],.019,gray,5)
   }
   const count=far?8:21
   for(let i=0;i<count;i++){
    const a=spine(i/count),b=spine((i+1)/count)
    tube(a,near(a,b,.95),.062,.056,bone,far?4:7)
    if(!far){
     tube(a,vadd(a,[.004,.012,.09+.105*sin(i/count*PI)]),.034,.015,ivory,5)
     tube(a,vadd(a,[.03,.095,.006]),.028,.018,gray,4)
    }
   }
   rod(stern(.04),stern(.83),.045,gray)
   function joint(p,q,r){
    tube(p,q,r*1.19,r*.84,bone,far?4:6)
    if(!far){
     oval(...p,r*1.4,r*1.33,r*1.16,bone,5)
     oval(...q,r*1.44,r*1.21,r*1.21,bone,5)
    }
   }
   // Pelvis, sacrum and scapulae.
   if(!far){
    for(const s of [-1,1]){
     const a=[.55,.23+s*.15,.38],b=[.99,.23+s*.16,.18],c=[.73,.266+s*.15,-.04]
     joint(a,b,.052);joint(c,b,.052);joint(a,c,.066)
     tri(a,[.466,a[1],.21],c,ivory)
     const blade=[-.33,.34+s*.25,.23],neck=[-.64,.31+s*.17,-.17],tip=[-.71,.31+s*.23,.21]
     tri(blade,neck,tip,gray);rod(blade,neck,.033,bone,5);rod(neck,tip,.029,bone,5)
    }
    curve([[.73,.23,.36,.065],[1,.16,.395,.039],[1.23,.106,.483,.028],[1.38,.094,.601,.017],[1.43,.095,.704,.009]],.03,gray)
   }
   const legs=[
    [[-.63,.47,-.15],[-.37,.19,-.48],[-.77,.111,-.88],[-1.16,.082,-.81]],
    [[-.63,.14,-.15],[-.57,.085,-.42],[-.93,.079,-.53],[-1.29,.083,-.47]],
    [[.82,.375,.145],[.66,.25,-.36],[1.05,.10,-.62],[.77,.092,-.99]],
    [[.80,.10,.13],[1.17,.082,-.25],[1.43,.082,-.62],[1.29,.081,-1.05]]
   ]
   for(const [a,b,c,d] of legs){
    joint(a,b,.050);joint(b,c,.036)
    if(!far)tube(vadd(b,[0,0,.052]),vadd(c,[0,0,.048]),.025,.018,gray,5)
    joint(c,d,.031)
    if(!far){
     const forward=unit(diff(d,c))
     for(let q=0;q<(horse?1:goat?2:4);q++){
      const lateral=(q-(horse?0:goat?.5:1.5))*.044
      const end=vadd(vadd(d,mul(forward,.14)),[-lateral*forward[2],.011,lateral*forward[0]])
      end[1]=.082
      tube(d,end,.025,horse?.06:.018,bone,5)
      oval(...end,horse?.083:.023,.029,horse?.07:.031,horse?gray:bone,4)
     }
    }
   }
   const neck=[[-.73,.23,.245],[-.93,.184,.302],[-1.05,.162,.235],[-1.185,.146,.1]]
   curve(neck,.062,gray,far?4:7)
   if(!far)for(let i=0;i<neck.length-1;i++){
    const a=neck[i],b=neck[i+1]
    for(const t of [.22,.63])oval(...near(a,b,t),.079,.077,.08,ivory,5)
   }
   // A cheek arch with a dark orbital recess, bridge, jaw and tooth arcade.
   local(-1.233,.19,.058,2.38,-.1,-.28,()=>{
    const len=horse?.54:goat?.356:.30
    oval(0,0,0,.18,.148,.156,bone,far?5:10)
    tube([.02,.049,0],[len,.027,0],.133,.075,ivory,far?5:9)
    for(const s of [-1,1]){
     const e=[.074,.042,s*.128]
     oval(...e,.057,.058,.031,0x443b31,far?5:8,.63)
     if(!far){
      curve([[.007,.036,s*.131],[.063,.107,s*.122],[.14,.095,s*.11],[.16,-.016,s*.131],[.065,-.043,s*.153],[.031,-.001,s*.148]],.016,bone)
      curve([[.101,-.025,s*.124],[.23,-.028,s*.083],[len,-.022,s*.055]],.036,bone)
      curve([[-.046,.009,s*.1],[.036,-.136,s*.121],[len*.76,-.136,s*.068],[len,-.102,s*.036]],.028,bone)
      for(let j=0;j<8;j++){
       const t=.39+j*.078
       tube([len*t,-.04,s*(.11-.052*t)],[len*t,-.081-(j===5?.031:0),s*(.106-.051*t)],.014,.009,0xf6e6c6,4)
      }
      oval(len-.014,.058,s*.052,.037,.026,.018,coal)
     }
     if(goat)curve([[.005,.091,s*.073,.066],[-.105,.206,s*.14,.065],[-.27,.289,s*.21,.04],[-.434,.326,s*.265,.017],[-.57,.28,s*.305,.002]],.042,gray,far?5:9)
    }
   })
   tx=save
  })
  if(!far){
   for(let i=0;i<6;i++)rock(jitter()*1.53,.036,jitter()*.94,.22,.11,.14,earth)
   const broken=[[-1.38,.075,-.3],[-1.474,.096,-.56],[-1.31,.067,-.67]]
   curve(broken,.022,ivory)
  }
  altar=[.14,.65,.0]
  shard(.14,.28,.05,.27,.12)
 }

 function shield(x,y,z,r,ry,rz,rx){
  local(x,y,z,ry,rz,rx,()=>{
   disc(0,0,0,r,bark,far?8:20,.087)
   disc(0,0,.043,r*.99,brass)
   disc(0,0,.060,r*.922,clay)
   disc(0,0,.074,r*.69,0x382a2a)
   if(!far){
    disc(0,0,.094,r*.651,0x346378)
    for(let i=0;i<12;i++){
     const a=i*tau/12
     tri([.22*r*cos(a-.26),.22*r*sin(a-.26),.123],[.56*r*cos(a),.56*r*sin(a),.117],[.22*r*cos(a+.26),.22*r*sin(a+.26),.123],pale)
     disc(r*.805*cos(a),r*.805*sin(a),.088,r*.042,brass,5,.021)
    }
   }
   disc(0,0,.133,r*.241,brass,far?6:14)
   oval(0,0,.142,r*.178,r*.178,r*.126,bronze)
  })
 }
 function blade(x,y,z,ry,rz,len){
  local(x,y,z,ry,rz,0,()=>{
   rod([0,-.27,0],[0,.14,0],.035,bark)
   rod([-.15,0,0],[.15,0,0],.044,brass)
   oval(0,-.255,0,.059,.069,.056,bronze,6)
   for(const sg of [-1,1]){
    quad([0,0,.063],[sg*.073,.026,0],[sg*.052,len*.77,0],[0,len,.012],sg<0?silver:0xc2cbca)
    quad([0,len,.012],[sg*.052,len*.77,0],[sg*.073,.026,0],[0,0,-.045],iron)
   }
   disc(0,.01,.067,.04,gem,6)
  })
 }
 function hoard(){
  const ring=style%2===0
  if(ring){
   turn(0,-.19,0,[[0,1.14],[.24,1.12],[.29,1.18],[.365,1.16],[.384,1.08,silt],[.42,1.01,stone]],ash,far?8:16)
  }else plinth(0,-.14,0,2.025,1.61,.38,earth)
  const y=ring?.23:.24
  local(0,y,-.086,jitter()*.18,0,0,()=>{
   box(0,.32,0,1.36,.62,.80,bark)
   box(0,.613,0,1.34,.04,.79,coal)
   const n=far?1:4
   for(let i=0;i<n;i++)box(0,.30+((i+.5)/n-.5)*.51,0,1.394,.503/n,.84,oak,.88+.14*(i%2),.01)
   for(const a of [-1,1]){
    for(const z of [-.42,.42]){
     for(const x of [a*.37,a*.665])box(x,.32,z,.10,.55,.033,bronze)
     box(a*.667,.319,z*.91,.091,.568,.11,brass)
     if(!far)for(let l=0;l<4;l++)disc(a*.371,.154+.11*l,z*1.061,.026,brass,5,.022)
    }
    for(const x of [-.37,.37])box(x,.31,.454*a,.025,.5,.018,brass)
   }
   for(const h of [.05,.58])box(0,h,0,1.44,.095,.912,bronze,1,.017)
   box(0,.50,.475,.235,.29,.068,brass,1,.018)
   disc(0,.51,.525,.046,bark,8)
   box(0,.47,.525,.042,.084,.013,bark)
   // Hinged lid rises away from the offering so the coins stay visible.
   local(0,.59,-.41,0,0,-1.98,()=>{
    box(0,.063,.425,1.399,.155,.86,oak,1,.012)
    box(0,-.018,.425,1.30,.041,.752,bark)
    for(const h of [.06,.78])box(0,0,h,1.402,.18,.086,bronze)
    for(const a of [-1,1])for(const x of [.37,.65])box(a*x,0,.433,.088,.19,.782,bronze)
    if(!far)for(let i=0;i<5;i++)box(0,.138+.09*sin(i*PI/4),.117+i*.149,1.415,.056,.134,i%2?oak:bark)
   })
   oval(0,.637,0,.616,.14,.365,bronze,far?6:12)
   if(!far)for(let j=0;j<88;j++){
    const a=R()*tau,r=R()**.44
    const px=cos(a)*r*.57,pz=sin(a)*r*.30,h=.654+.132*Math.sqrt(1-r*r)+R()*.037
    local(px,h,pz,R()*.23,.65*jitter(),.4*jitter(),()=>rod([0,0,0],[0,.016,0],.056,R()<.37?gold:brass,7))
   }
   for(const s of [-1,1]){
    local(.184*s,.726,-.016,0,-.27*s,0,()=>shard(0,0,0,.405,.121))
    if(!far)shard(.39*s,.705,.128,.18,.096,s>0?0x57cfa7:0xff8167)
   }
   shard(0,.773,.003,.669,.175)
   altar=tx([0,1.19,0])
  })
  shield(-.82,.505,.54,.39,-.365,.22,-.41)
  blade(.755,.505,.487,-.08,-.24,.806)
  if(!far){
   jar(-1.125,.024,-.3,.703,clay);jar(-1.26,.034,.225,.45,bronze)
   jar(1.11,.037,-.406,.46,stone)
   for(let i=0;i<18;i++){
    const x=.404*jitter(),z=.53+.19*R(),y0=y+.007+.009*R()
    rod([x,y0,z],[x,y0+.018,z],.05,brass,8)
   }
  }
  rubble(.07,.51,22,1.39)
 }
 function wheel(x,y,z,r,broken,a,b,c){
  local(x,y,z,a,b,c,()=>{
   const num=far?7:12
   for(let i=0;i<num;i++){
    if(broken&&(i===1||i===2))continue
    const p=(u,q)=>[r*q*cos(u*tau/num),r*q*sin(u*tau/num),0]
    const t=i+.5
    rod([0,0,0],p(t,.96),.029,oak,4)
    rod(p(i,.931),p(i+1,.931),.077,bark,far?4:6)
    if(!far)rod(p(i,1.035),p(i+1,1.035),.036,iron,5)
   }
   disc(0,0,.016,.148,oak,far?6:12,.28)
   disc(0,0,.148,.089,iron,8,.079)
  })
 }
 function cart(){
  const offset=jitter()*.21
  local(0,.11,0,offset,0,0,()=>{
   wheel(-.23,.55,.782,.57,true,-.16,-.86,-.095)
   wheel(.113,.14,-1.055,.565,false,0,.45,-1.452)
   local(.02,.414,0,-.022,-.164,-.297,()=>{
    const planks=far?3:7
    for(let j=0;j<planks;j++)box(0,.036,((j+.5)/planks-.5)*1.24,2.05+.19*jitter(),.102,1.2/planks,oak,.8+.38*R(),.012)
    box(-.23,-.047,0,.205,.152,1.87,bark)
    for(const s of [-1,1]){
     box(0,-.023,s*.43,2.16,.135,.11,bark)
     for(const t of [-1,1])box(s*.869,.397,t*.564,.094,.838,.106,bark)
     for(let i=0;i<(far?1:4);i++){
      const h=far?.29:.21+i*.148
      if(s>0&&i>1)continue
      box(0,h,s*.631,1.98-.15*R(),far?.354:.127,.081,oak,.71+.25*R(),.01)
      box(-.947,h,0,.104,far?.35:.126,1.161,oak,.92,.01)
      if(!far)for(const t of [-1,1])disc(t*.86,h,s*.68,.024,iron,5,.021)
     }
     box(1.163,-.066,s*.423,s===1?1.31:1.886,.112,.118,bark)
    }
    // Snapped canopy hoops and weathered fabric caught on the frame.
    for(const x of [-.86,.003,.84])curve([[x,.787,-.56],[x,1.189,-.345],[x,1.301,.04],[x,1.19,.347],[x,.774,.567]],.039,bark,far?4:7)
    const cloth=style&1?0x994636:0x527787
    for(let j=0;j<4;j++){
     const a=-.584+j*.301,b=a+.301,y=z=>.789+.504*(1-((z-.012)/.584)**2)
     quad([-.9,y(a),a],[-.893,y(b),b],[.036,y(b),b],[.036,y(a),a],j===2?rope:cloth)
     tri([.036,y(b),b],[.266+.38*R(),y(a)-.24+.17*R(),a+.12],[.036,y(a),a],j===2?rope:cloth)
    }
    box(.424,.319,-.074,.604,.412,.746,bark,1,.02)
    for(const a of [-1,1])box(.417+.196*a,.319,-.074,.077,.45,.764,bronze)
    shard(.478,.482,-.02,.468,.129)
    altar=tx([.478,.816,-.02])
   })
   blade(.74,.188,.756,.22,-.628,.678)
   shield(-1.163,.23,.613,.414,.001,-.153,-.792)
   if(!far){
    for(let i=0;i<7;i++){
     const x=-1.24+jitter()*.44,z=.04+.56*jitter()
     local(x,.026,z,jitter(),.13*jitter(),0,()=>box(0,0,0,.248+.454*R(),.056,.14,i%2?oak:bark))
    }
    jar(-1.128,.01,-.572,.53,clay)
    for(let i=0;i<5;i++){
     const a=[.17,.791,.29],q=[-.19+.13*jitter(),1.45+.253*jitter(),.52+.24*jitter()]
     rod(a,q,.012,oak,5);rod(q,near(q,a,.165),.04,clay,4)
    }
   }
  })
  rubble(.41,.70,19,1.41)
 }


 if(site.form==='gate')gateway()
 else if(site.form==='columns')colonnade()
 else if(site.form==='bones')skeleton()
 else if(site.form==='cache')hoard()
 else if(site.form==='wreck')cart()
 const g=new T.BufferGeometry()
 for(const [name,data,size] of [['position',P,3],['color',C,3],['uv',UV,2],['normal',N,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.computeBoundingSphere()
 const object=new T.Mesh(g,material(far))
 object.castShadow=object.receiveShadow=true
 object.name='Antiquities • '+site.form
 object.userData.altar=altar
 return object
}

