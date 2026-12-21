import * as T from 'three'

const {PI,sin,cos,min,max,hypot,atan2,abs}=Math
const TAU=2*PI
const clip=t=>min(1,max(0,t))
const smooth=t=>(t=clip(t),t*t*(3-2*t))

// Rest pose in metres, nose along +Z. The wing skin carries an additional
// span coordinate. The wrist folds independently of the elbow on the upstroke.
function plumage(gull){
 const P=[],K=[],I=[],U=[],ink=new T.Color()
 const point=(x,y,z,c,u=0)=>{
  P.push(x,y,z);U.push(u)
  ink.setHex(c);K.push(ink.r,ink.g,ink.b)
  return U.length-1
 }
 function body(rows,pigments,offset=0,n=12){
  const first=U.length
  for(const [z,y,w,h,tone] of rows){
   const start=U.length
   for(let j=0;j<n;j++){
    const a=TAU*j/n
    point(offset+w*sin(a),y+h*cos(a),z,tone??pigments[cos(a)>.4?0:cos(a)>-.22?1:2])
    if(start>first){
     const x=start+j,b=start+(j+1)%n
     I.push(x-n,x,b,b,b-n,x-n)
    }
   }
  }
 }
 const snow=0xfff9e9,slate=0x51677b,dark=0x202c38
 body([[-.274,.025,.002,.003],[-.194,.01,.043,.049],[-.074,-.005,.074,.078],[.038,-.007,.085,.085],[.14,.005,.066,.059],[.21,.035,.038,.045],[.235,.046,.006,.003]],
  gull?[0xaabdc7,0xd2dce0,snow]:[0x475465,0x676978,0x89767c])
 body([[.158,.032,.012,.025],[.185,.045,.047,.05],[.23,.049,.052,.054],[.277,.044,.035,.034],[.284,.039,.008,.01]],
  gull?[snow,snow,0xe4dfd4]:[0x263346,0x32514f,0x59465c])
 body([[.25,.04,.025,.017],[.29,.033,.021,.014],[gull?.374:.327,.028,.008,.008],[gull?.377:.33,.02,.002,.001]],
  gull?[0xffc346,0xdb812d,0xc6471b]:[0xc6aa91,0x492f30,0x26202a],0,7)
 for(const side of [-1,1]){
  body([[.235,.063,.001,.001],[.245,.063,.007,.008],[.253,.063,.001,.001]], [0x100f10,0x100f10,0x100f10],side*.047,6)
  // Twelve overlapping vanes fan from the tail. Slight camber catches
  // a narrow highlight along the quill instead of a single broad plane.
  for(let j=0;j<6;j++){
   const a=(j+.5)/6,tip=-.344+.036*a*a,y=.017-.019*a
   const base=point(side*(.015+.025*a),.008,-.15,gull?snow:slate)
   const left=point(side*(.1*a-.014),y,tip,gull?0xdfdcd6:dark)
   const mid=point(side*.1*a,y+.012,(tip-.15)/2,gull?snow:slate)
   const right=point(side*(.1*a+.014),y,tip,gull?0xf9f8f2:dark)
   I.push(base,left,mid,mid,left,right,base,mid,right)
  }
  const span=gull?.83:.68
  const wing=(u,y,z,c)=>point(side*(.038+u*span),y,z,c,side*u)
  // Primaries sweep back and splay distally. A row of overlapping secondary
  // feathers forms the broad inner wing beneath the leading-edge coverts.
  for(let j=0;j<18;j++){
   const t=(j+.4)/18,root=.68*t+.02,tip=.07+.93*t
   const z=-.168+.061*sin(t*PI)-.164*t**4+(gull?.016:0)*sin(2*PI*t)
   const high=gull?(j>13?dark:0x9cadbd):(j>7&&j<12?0x9295a2:0x4c5971)
   const low=gull?(j>13?0x384051:0xe9ecec):0x273446
   const stem=wing(root,0,.063,high),edge=wing(tip-.036,-.007,z+.012,low)
   const shaft=wing((root+tip)*.5,.018,(z+.04)*.5,high)
   const outer=wing(min(1,tip+.034),-.01,z+.03,high)
   const end=wing(tip,-.012,z-.006,j===16&&gull?snow:low)
   I.push(stem,edge,shaft,edge,end,shaft,end,outer,shaft,outer,stem,shaft)
  }
  const rows=[[0,.114,-.116],[.14,.121,-.086],[.39,.133,-.049],[.56,.096,-.068],[.72,.015,-.109],[.89,-.122,-.169],[1,-.259,-.262]]
  for(let j=0;j<rows.length;j++){
   const [u,a,b]=rows[j],top=gull?(j>4?dark:0xb1c4d2):j===3?0x29354a:0x8491a3
   const k=wing(u,.008,a,gull?snow:slate)
   wing(u,.029,(a+b)*.5,top)
   wing(u,.013,b,gull?0x8097ad:0x3e4655)
   wing(u,-.004,(a+b)*.5,gull?snow:slate)
   if(j)for(let l=0;l<4;l++){
    const c=k+l,d=k+(l+1)%4
    I.push(c-4,c,d,d,d-4,c-4)
   }
  }
 }
 return {P,K,I,U}
}

// One draw per species and one shadow pass. Indexed vertices share the same
// colour buffer and triangle list for every pose. Only occupied slots upload.
function flock(scene,gull,limit){
 const {P,K,I,U}=plumage(gull),geo=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(P.length*limit),3).setUsage(T.DynamicDrawUsage)
 const colors=new Float32Array(K.length*limit),indices=new Uint16Array(I.length*limit)
 for(let slot=0;slot<limit;slot++){
  colors.set(K,K.length*slot)
  for(let j=0;j<I.length;j++)indices[I.length*slot+j]=I[j]+U.length*slot
 }
 geo.setAttribute('position',positions)
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 geo.setIndex(new T.BufferAttribute(indices,1))
 const material=new T.MeshStandardMaterial({roughness:.89,vertexColors:true,side:T.DoubleSide,flatShading:true})
 const mesh=new T.Mesh(geo,material)
 mesh.name=gull?'River gulls':'Wood pigeons'
 mesh.frustumCulled=false;mesh.visible=false;mesh.castShadow=true
 scene.add(mesh)
 const rotation=new T.Matrix4(),angles=new T.Euler(0,0,0,'YXZ')
 const xs=new Float64Array(11),ys=new Float64Array(11),zs=new Float64Array(11)
 let count=0
 function fly(x,y,z,yaw,pitch,bank,beat,thrust,scale){
  if(count>=limit)return
  const stroke=sin(beat),fold=thrust*(.5+.5*cos(beat)),sweep=gull?.083:.126
  // Integrate shoulder, elbow and wrist rotations to maintain wingspan in 3D.
  for(let i=1;i<=10;i++){
   const v=i*.1,angle=.11-.16*v+thrust*(.67*sin(beat-.75*v)-.58*smooth((v-.32)*2.1)*cos(beat))
   const step=(gull?.083:.068),back=fold*sweep*v*v
   xs[i]=xs[i-1]+step*(cos(angle)-1)-back*.18
   ys[i]=ys[i-1]+step*sin(angle)
   zs[i]=zs[i-1]-back*.35
  }
  const m=rotation.makeRotationFromEuler(angles.set(-pitch,yaw,-bank)).elements
  const output=positions.array
  y-=thrust*stroke*scale*.031
  for(let j=0,k=0,r=count*P.length;j<U.length;j++,k+=3){
   let a=P[k],b=P[k+1],c=P[k+2]
   if(U[j]){
    const n=abs(U[j])*10,i=min(9,n|0),h=n-i
    a+=Math.sign(U[j])*(xs[i]+(xs[i+1]-xs[i])*h)
    b+=ys[i]+(ys[i+1]-ys[i])*h
    c+=zs[i]+(zs[i+1]-zs[i])*h
   }
   output[r++]=x+scale*(a*m[0]+b*m[4]+c*m[8])
   output[r++]=y+scale*(a*m[1]+b*m[5]+c*m[9])
   output[r++]=z+scale*(a*m[2]+b*m[6]+c*m[10])
  }
  count++
 }
 function finish(){
  mesh.visible=!!count
  geo.setDrawRange(0,count*I.length)
  if(count){
   positions.clearUpdateRanges()
   positions.addUpdateRange(0,count*P.length)
   positions.needsUpdate=true
  }
  count=0
 }
 return {fly,finish,dispose(){scene.remove(mesh);geo.dispose();material.dispose()}}
}

// Flight is visual only. River birds follow seeded circuits independent of
// the camera. Passing troops occasionally startle a nearby roost.
export function skyBirds(scene,s,ground){
 const gulls=flock(scene,true,12),woods=flock(scene,false,10)
 const {size,river,bases,seed=0}=s.map
 const trees=s.nodes.filter(n=>n.type==='wood'),starts=[]
 const lanes=Math.max(2,Math.round(size/65))
 let scan=0,next=0,last=-1,storm=0,gust=0
 function flush(t,f,r){
  if(t<scan||t<next||storm>.65)return
  scan=t+.36
  for(const u of s.things){
   if(u.kind!=='u'||u.hp<=0||u.action!=='walk'||abs(u.x-f.x)>r*.7||abs(u.z-f.z)>r*.7)continue
   const nest=trees.find(n=>n.amount>0&&abs(u.x-n.x)<3.9&&abs(u.z-n.z)<3.9&&hypot(n.x-u.x,n.z-u.z)<(u.riding?3.9:2.9))
   if(nest){
    const yaw=atan2(nest.x-u.x,nest.z-u.z)
    starts.push({x:nest.x,z:nest.z,y:ground(nest.x,nest.z)+2.25,t,yaw})
    next=t+10+4*cos(t)
    return
   }
  }
 }
 function update(t,f,wind=s.w.wind){
  if(!f){gulls.finish();woods.finish();return}
  if(t<last){scan=next=0;starts.length=0}
  const dt=last<0?1:min(.3,max(0,t-last))
  const rough=s.w.kind==='Blizzard'?1:s.w.rain?.65:s.w.snow?.28:0
  storm+=(rough-storm)*(1-Math.exp(-dt*1.6))
  gust+=((wind||0)-gust)*(1-Math.exp(-dt*3))
  last=t
  const r=min(165,Math.max(31,(f.zoom||30)*1.6+14))
  flush(t,f,r)
  for(let k=0;k<lanes;k++){
   const center=(k+.5)*size/lanes
   if(abs(center-f.z)>r+29||abs(river(center)-f.x)>r+34)continue
   // Bank toward the inside of a turn. A staggered time offset creates
   // following birds that trace the same course without locking wings.
   for(let j=0;j<3;j++){
    const phase=t*(.29+.022*sin(k*7.8))+seed*.009+k*2.7-j*.146
    const a=phase+.32*sin(phase*2),az=cos(a),ax=sin(a)
    const w=4.7+1.35*j+.57*cos(t*.57+j),z=center-23*az+1.53*sin(.77*t+j)
    const x=river(z)+w*ax+gust*1.05
    if(abs(x-f.x)>r||abs(z-f.z)>r)continue
    const cross=(river(z+.1)-river(z-.1))*5
    const dx=w*az+cross*23*ax,dz=23*ax
    const bank=-min(.71,.035+6.6/(dx*dx+dz*dz)**.82)
    const y=5.8+1.8*ax*ax+.58*j+.32*sin(t*1.25+j)-.85*storm
    const power=.12+(.83-.21*gust)*smooth(.46+.85*sin(phase*3+j*.56))+storm*.12
    gulls.fly(x,y,z,atan2(dx,dz),.056*sin(phase*2),bank+.08*sin(t*1.7+j),t*(19.5+j*.29)+j*2.1,power,.92+.04*j)
   }
  }
  for(const h of bases){
   if(abs(h.x-f.x)>r+22||abs(h.z-f.z)>r+20)continue
   for(let j=0;j<2;j++){
    const a=t*.375+sin(h.x*.6)*.6-.131*j
    const d=19+j*1.3,dy=2.1*sin(a*2)
    const x=h.x+d*sin(a)+gust*.75,z=h.z+11*cos(a)+6+dy
    const yaw=atan2(d*cos(a),-11*sin(a)+4.2*cos(a*2))
    const y=9.9+.43*j+.67*sin(a*2+j*.4)
    woods.fly(x,y,z,yaw,.042*cos(a*2),-.27+.14*sin(a*2),t*(32+j)+j*2,.24+.73*smooth(.6+sin(a*4)+.16*storm),.73-.05*j)
   }
  }
  for(let h=starts.length-1;h>=0;h--){
   const o=starts[h],age=t-o.t
   if(age>10){starts.splice(h,1);continue}
   for(let j=0;j<3;j++){
    const q=age-j*.13
    if(q<0)continue
    // Rise out of the foliage, turn and glide away in a loose fan.
    const d=(6.1+j*.35)*q,turn=(j-1)*.19+.23*sin(o.x)
    const yaw=o.yaw+turn*(1-Math.exp(-q))
    const x=o.x+d*sin(yaw)+gust*q,z=o.z+d*cos(yaw)
    const y=o.y+7*(1-Math.exp(-q*.88))+.45*sin(q*2+j)
    woods.fly(x,y,z,yaw,.78*Math.exp(-q),turn*Math.exp(-q*.6),q*(34+j)+j,1-.75*smooth((q-1.6)/1.4),(.59+.054*j)*smooth((9.5-q)*.62))
   }
  }
  gulls.finish();woods.finish()
 }
 return {update,dispose(){gulls.dispose();woods.dispose()}}
}
