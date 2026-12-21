import * as T from 'three'

// All facial landmarks live in millimetres above the point of the chin.
// Shared material, one indexed draw for skin, features, hair and ornaments.
const silk = new T.MeshStandardMaterial({vertexColors:true, roughness:.79, side:T.DoubleSide})
const {PI,sin,cos,sqrt,max,min,pow,abs,exp}=Math
const TAU=2*PI, sides=[-1,1]
const clamp=(x,a=0,b=1)=>max(a,min(x,b))
const blend=(a,b,t)=>a+(b-a)*t
const bell=x=>exp(-x*x)
const tint=(c,v)=>c.clone().multiplyScalar(v)
const color=v=>new T.Color(v)
const bronze=color('#d39e52'), gold=color('#f5ce75'), jet=color('#22141a'), glint=color('#fff4da')

// Broad jaw, soft oval, aquiline, round, high cheeks, older, square, heart.
// Width, jaw, nose height, alar width, eye spacing, canthus tilt, lips, age.
const faces=[
 [1.01,1.10,1.04,1.08,-1.3,1,.95,0],
 [.96,.96,.91,.94,1,1.4,1.05,0],
 [.97,.93,1.21,.94,-1,-.3,1,0],
 [1.05,.99,.87,1.2,1.9,1.5,1.2,0],
 [1,.99,1.06,1.02,1.3,3.8,.97,0],
 [.97,1.05,1.12,1.07,-.2,-1,.89,1],
 [1.05,1.13,.97,1.12,-.55,1.6,1.14,.42],
 [.99,.90,.93,.91,1.4,2.4,.95,0]
]
// height, half-width, front, back. The lower rows slope back under the chin.
const skull=[
 [0,8,66,54],[2,19,77,43],[7,32,84,21],[14,45,87,7],
 [20,53,86,-7],[27,58,87,-23],[34,62,90,-32],[41,65,90,-41],
 [52,67,89,-53],[63,68,87,-66],[75,70,88,-77],[89,74,89,-88],
 [98,75,89,-95],[109,75,88,-100],[119,75,88,-103],[128,76,90,-105],
 [140,77,90,-107],[151,77,90,-107],[165,77,89,-105],[178,75,85,-101],
 [194,71,78,-92],[212,63,67,-80],[226,51,55,-66],[239,34,35,-48],
 [244,16,15,-26],[245,.5,-4,-6]
]
export function folkHead(p,lod=0){
 const f=!!p.female, hd=!lod, mid=lod===1, far=lod>1
 const face=p.face||0,style=p.style||0,beard=f?0:p.beard||0
 const [browWidth,jaw,noseLength,noseWidth,eyeGap,tilt,fullness,age]=faces[face%8]
 const thick=clamp(p.mass??.5),strong=clamp(p.muscle??.5)
 const skin=color(p.skin||'#b77956'),hair=color(p.hair||'#44312c').lerp(color('#554035'),.045)
 const eye=color(p.eyes||'#79542f'),cloth=color(p.cloth||'#692a23')
 const lip=skin.clone().multiply(color('#ffafa8')).lerp(color(f?'#a4403d':'#934e43'),f?.25:.14)
 const ink=tint(skin,.23).lerp(jet,.1)
 const brow=tint(hair,.63).lerp(ink,.3)
 const width=browWidth*(f?.963:1)*(.974+thick*.052)
 const mouthWidth=(f?24.75:26)*fullness
 const eyeX=31+eyeGap,eyeY=f?110:111
 let rng=p.seed||371
 const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296)
 const xyz=[],rgb=[],idx=[],blink=[]
 function vertex(c,x,y,z,k=1){
  const n=xyz.length
  xyz.push(x*.00106,(y+30-max(0,y-142)*.125)*.001,z*.001)
  rgb.push(c.r*k,c.g*k,c.b*k)
  return n
 }
 function grid(cols,rows,point,loop=false,reverse=false){
  const base=xyz.length/3,dim=cols+!loop
  for(let j=0;j<=rows;j++)for(let i=0;i<dim;i++){
   point(i/cols,j/rows,i,j)
   if(j===0||(!loop&&!i))continue
   const c=base+dim*j+i,d=i?c-1:c+cols-1,a=d-dim,b=c-dim
   if(reverse)idx.push(a,c,b,a,d,c)
   else idx.push(a,b,c,a,c,d)
  }
 }
 function pod(c,x,y,z,rx,ry,rz,n=hd?10:5,angle=0,slope=0){
  grid(n,max(3,Math.round(n*.6)),(u,v)=>{
   const a=TAU*u,t=(v-.5)*3.125,r=cos(t),X=sin(a)*r*rx,Y=sin(t)*ry
   vertex(c,x+X*cos(angle)-Y*sin(angle),y+Y*cos(angle)+X*sin(angle),z+cos(a)*r*rz+X*slope,.82+.22*v)
  },true)
 }
 // A continuous tapered path maintains a stable normal frame around corners.
 function curl(c,points,widths,n=hd?6:4,steps=hd?10:4,groove=0){
  const line=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)),false,'catmullrom',.42)
  let centre,across,normal,r,rot=rand()*6.28
  grid(n,steps,(u,v,i)=>{
   if(!i){
    centre=line.getPoint(v)
    const t=line.getTangent(v)
    if(!across)across=abs(t.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)
    normal=new T.Vector3().crossVectors(t,across).normalize()
    across.crossVectors(normal,t)
    let w=v*(widths.length-1),j=min(widths.length-2,Math.floor(w))
    r=blend(widths[j],widths[j+1],w-j)
   }
   const a=u*TAU
   const radius=r*(1+groove*.065*cos(a*n/2+v*5+rot))
   const x=radius*cos(a),z=radius*sin(a)
   const light=(.78+.22*sin(PI*v))*(1+groove*.27*cos(a*n/2+v*5+rot))
   vertex(c,centre.x+across.x*x+normal.x*z,centre.y+across.y*x+normal.y*z,centre.z+across.z*x+normal.z*z,light)
  },true)
 }
 function cross(y){
  let j=0
  while(j<skull.length-2&&skull[j+1][0]<y)j++
  const a=skull[j],b=skull[j+1],t=clamp((y-a[0])/(b[0]-a[0]))
  const softness=1+(.5-thick)*-.16*bell((y-55)/41)
  const chin=1+bell((y-22)/38)*(jaw-1+(strong-.5)*.064-(f?.072:0))
  return [blend(a[1],b[1],t)*width*chin*softness,blend(a[2],b[2],t),blend(a[3],b[3],t)]
 }
 // Recessed orbits, supraorbital bone, cheek pads, lips and nasal cartilage
 // are sculpted into a single surface. Accessories sample this same surface.
 function relief(x,y){
  const u=abs(x),ey=u-eyeX
  const w=noseWidth*(f?.95:1)
  let h=-(f?6.4:7.8)*bell(ey/19)*bell((y-eyeY)/12)
  h+=(f?2.45:4.6)*bell((u-24)/30)*bell((y-126)/9)
  h+=(f?6.5:5.7)*bell((u-41)/19)*bell((y-89)/16)
  h+=(thick*7-3)*bell((u-46)/20)*bell((y-62)/24)
  h+=2.6*bell(u/26)*bell((y-37)/15)
  h+=2.6*bell(u/22)*bell((y-13)/9)
  h-=2.2*bell(u/19)*bell((y-24)/4)
  h+=(24.6-(f?3:0))*noseLength*bell(u/(10*w))*bell((y-74)/27)
  h+=7.5*bell(u/(10*w))*bell((y-107)/26)
  h+=7.4*bell(u/(10*w))*bell((y-70)/7)
  h+=11.5*bell((u-12*w)/(6*w))*bell((y-65)/6)
  h-=1.4*bell(u/2.5)*bell((y-52)/8)
  h-=1.1*(.75+age)*bell((u-(19.5+(61-y)*.39))/3)*bell((y-50)/13)
  return h
 }
 function surface(x,y,section=cross(y),ca=null){
  const [radius,front,back]=section
  const q=ca??sqrt(max(0,1-(x/radius)**2))
  const centre=(front+back)*.5
  const z=centre+(front-centre)*(q+q*(1-q*q)*.227)
  return q>0?z+relief(x,y)*clamp(q*2.7):z
 }
 function on(x,y,h=0){return [x,y,surface(x,y)+h]}
 {
  const count=hd?88:mid?26:14, density=hd?78:mid?21:12
  let section
  grid(count,density,(u,v,i)=>{
   const y=v*245
   if(!i)section=cross(y)
   const a=(u-.5)*TAU
   const theta=a*(.59+.41*abs(2*u-1)),x=section[0]*sin(theta),q=cos(theta)
   const z=surface(x,y,section,q)
   const fade=clamp(q*2.9)
   const aEye=bell((abs(x)-eyeX)/21)*bell((y-eyeY)/12)
   const flushed=.12*bell((abs(x)-45)/22)*bell((y-84)/15)+.09*bell(x/19)*bell((y-69)/13)
   const c=skin.clone()
   c.g*=1-fade*flushed
   c.b*=1-fade*flushed*.73
   if(beard===1){
    const lower=clamp((31+abs(x)*.52-y)/11)*clamp((abs(x)-13)/16+(25-y)*.1)
    c.lerp(hair,lower*.48*fade)
   }
   const ao=(1-.48*fade*aEye-.35*fade*bell(x/21)*bell((y-60)/4))*(.72+.28*clamp(y/59))
   vertex(c,x,y,z,ao*(hd?.976+.048*rand():1))
  },true)
 }
 for(const s of sides){
  const x=s*74*width
  pod(skin,x,90,1,12,30,16,hd?14:5,-s*.2)
  if(!far){
   pod(tint(skin,.53),x+s*6,92,11,6,18,6,hd?10:5,-s*.25)
   if(hd){
    curl(tint(skin,1.05),[[x-5*s,100,14],[x+5*s,113,8],[x+12*s,105,6],[x+10*s,86,8],[x+3*s,74,10],[x,70,9]],[3,4,3.4,2.3],7,17)
    curl(skin,[[x+2*s,101,16],[x+6*s,95,16],[x+2*s,83,16]],[1.2,2.7,.3],6,9)
   }
   if(f||p.rank>=2){
    pod(bronze,x+1*s,69,11,4.7,5,4,hd?8:4)
    if(hd&&f)curl(gold,[[x+s,69,12],[x+5*s,63,11],[x+3*s,56,4],[x-3*s,58,2],[x+s,69,9]],[1.35,1.2],5,13)
   }
  }
  const nx=s*9.5*noseWidth*(f?.95:1)
  pod(ink,...on(nx,63.4,1),4.3,1.7,2.4,hd?10:5,s*.16,-s*.28)
 }

 // Mouth with cupid's bow and a separated lower vermilion.
 const seam=t=>37+1.4*t*t+.8*bell((abs(t)-.32)/.2)-.45*bell(t/.16)
 grid(hd?32:mid?10:6,hd?10:4,(u,v)=>{
  const t=u*2-1,x=t*mouthWidth,span=1-t*t
  const volume=fullness*(f?1.08:.92)
  const h=v<.5?7.4:5.7+1.5*bell((abs(t)-.32)/.2)-1.4*bell(t/.17)
  const y=seam(t)+(v*2-1)*h*volume*span
  const c=v===.5?ink:v<.5?tint(lip,1.08):tint(lip,.74)
  vertex(c,...on(x,y,.55+span*(2.1+sin(v*PI)*2.65-.67*bell((v-.5)/.08))))
 })
 if(hd){
  const crease=[-1.08,-.78,-.31,0,.31,.78,1.08].map(t=>on(t*mouthWidth,seam(t),max(.4,4.55*(1-t*t)+.7)))
  curl(tint(ink,.52),crease,[.12,.84,.66,.72,.08],5,22)
 }
 for(const s of sides){
  const cx=s*eyeX,span=(f?16.1:15.5)*(far?1.04:1)
  const aperture=f?12.4:10.7
  function eyespot(t,h,open){
   const x=cx+s*t*span
   const c=max(.001,1-t*t)
   const top=eyeY+t*tilt*.62-.35*t
   const y=top+pow(c,.74)*aperture*(h*open-.405)
   const z=surface(x,y)+(hd?.82:mid?1.5:4)+pow(c,.88)*(4.45-2.95*(h*open-.48)**2)
   return [x,y,z]
  }
  function eyelid(c,a,b){
   const i=vertex(c,...a)
   if(!far)blink.push(i,xyz[i+1],xyz[i+2],(b[1]-a[1])*.001,(b[2]-a[2])*.001)
  }
  const ivory=color('#d3c4b5'), rim=tint(eye,.27)
  grid(hd?36:mid?12:6,hd?14:mid?5:3,(u,v)=>{
   const t=u*2-1
   const a=eyespot(t,v,1),b=eyespot(t,v,.005)
   const dx=a[0]-cx+s*.4,dy=a[1]-eyeY-1
   const d=sqrt(dx*dx+dy*dy)
   const c=d<3.48?color('#110f15'):d<5.4?tint(eye,dy<=0?1.7:1.04):d<6.45?rim:ivory
   const light=dx<-.9&&dx>-3.3&&dy>.7&&dy<3.15
   eyelid(light&&hd?glint:tint(c,(1-.29*abs(t))*(1-.47*v**2)),a,b)
  },false,s<0)
  for(const upper of [false,true]){
   const k=upper?1:-1
   const yMax=upper?6.8:3.1
   grid(hd?26:mid?9:5,hd?5:2,(u,v)=>{
    const t=2*u-1
    const a=eyespot(t,+upper,1),b=eyespot(t,+upper,.005)
    const w=sqrt(max(0,1-t*t))
    const y=a[1]+(yMax*v-(upper?1:.6))*w*k
    const edge=(upper?1.06:.62)*w
    const shaped=pt=>{
     const x=pt[0],Y=blend(pt[1]-k*edge,y,v)
     const Z=surface(x,Y)+(hd?.55:mid?1.2:3)+(1-v)*(pt[2]-surface(x,pt[1])+.8)+sin(v*PI)*w*(upper?1.45:.47)
     return [x,Y,Z]
    }
    const c=v===0?(upper?tint(brow,.47):tint(skin,.55)):v===1&&upper?tint(skin,.54):skin
    eyelid(c,shaped(a),shaped(b))
   },false,s!==k)
  }
  const length=f?41:46
  const browY=eyeY+(f?16:13)-age*2+(s>0?1:0)
  grid(hd?18:6,hd?4:2,(u,v)=>{
   const x=s*(eyeX-19+u*length)
   const y=browY+6.65*sin(PI*u*.91)-2*u**5+(v-.5)*(f?5.5:7.5)*pow(1-u,.33)
   vertex(brow,...on(x,y,1.6+1.5*sin(PI*v)),.85+.22*v)
  },false,s<0)
  if(hd){
   for(let i=0;i<18;i++){
    const t=rand()*.84,k=t+.1
    const x=s*(eyeX-19+length*t),xx=x+s*3.8
    const y=browY+6.65*sin(PI*t*.91)-2*t**5
    curl(tint(brow,.7+rand()*.65),[on(x,y-2.4,1.8),on((x+xx)/2,y,3.3),on(xx,y+2.9+cos(k*PI)*1.5,2.1)],[.15,.42,.06],3,3)
   }
   if(age>0)for(let k=0;k<3;k++){
    const x=s*(eyeX+17),y=eyeY+k*2-5
    curl(tint(skin,.74),[on(x,y,.15),on(x+5*s,y+k-2,.35),on(x+11*s,y+k*2-4,.3)],[.08,.54,.04],4,6)
   }
   if(p.detail==='freckles')for(let i=0;i<65;i++){
    const x=s*rand()*57,y=80+rand()*16-abs(x-30)*.16
    pod(tint(skin,.6+rand()*.2),...on(x,y,.015),.35+rand()*.72,.3+rand()*.55,.64,4)
   }
  }
  if(p.detail==='paint'&&!far){
   for(let i=0;i<3;i++){
    const x=s*(28+i*8),y=87-i*.94
    curl(cloth,[on(x,y,1.4),on(x+3*s,y-9,1.4),on(x+(9-i)*s,y-15-i*2.7,1.1)],[1.3,1.8,.12],4,hd?12:4)
   }
  }
 }
 if(!far&&p.detail==='scar'){
  for(const [x,y] of [[37,139],[45,101]]){
   const c=tint(skin,.81).lerp(lip,.47)
   curl(c,[on(x,y,1),on(x+2,y-9,1),on(x+3,y-13,1.2),on(x+6,y-19,1)],[.16,1.37,1,.21],5,hd?10:5)
  }
 }

 const thickHair=[3,9,10,7,5,7,7,13][style], bob=style===1||style===7
 function hairline(a){
  const c=cos(a),recede=age*6
  return 98+(c>0?c*(78+recede)+sin(a*2.7)*3-4*bell(a/.17):c*(bob?45:31))+6*sin(a*4)
 }
 function cap(a,t,h=0){
  const y=blend(hairline(a),245,sin(t*PI*.5)),q=cos(a),w=cross(y)
  const r=sin(t*PI*.5),dr=(thickHair+h+(hd?0:far?11:6))*(.72+.28*t)
  const x=(w[0]+dr*(1-r*r))*sin(a)
  const z=surface(w[0]*sin(a),y,w,q)+q*dr*(1-r*r)
  return [x,y+(thickHair+h+(hd?0:far?11:6))*r,z]
 }
 grid(hd?48:mid?18:10,hd?16:mid?5:3,(u,v)=>{
  const a=u*TAU-PI
  vertex(hair,...cap(a,v),.75+.16*cos(a*14+v*5)+.21*v)
 },true)
 // Locks follow the skull, overlapping to produce a continuous hairline.
 // A lower tessellation keeps the same silhouette on the battlefield.
 const waves=style===1||style===7,short=style===0||style===2
 const pinned=style===3||style===6
 const hairTone=()=>tint(hair,.58+rand()*.83)
 const lock=(points,widths,c=hairTone(),n=9)=>{
  curl(c,points,widths,hd?9:4,hd?n:3,.9)
 }
 const N=hd?(short?34:38):mid?12:8
 if(!far||style===2||style===7){
  for(let i=0;i<N;i++){
   const a=((i+.3)/N-.5)*TAU
   const c=cos(a),hand=a>0?1:-1
   const dir=style===1?((a<.32)?-1:1):style===5?-1:hand
   const free=!pinned&&style!==4
   const radius=style===2?12:waves?10:short?6:8
   const height=hd?1:1.6
   const n=rand()-.5
   const points=[]
   const size=radius*(.89+rand()*.23)
   for(let j=0;j<=5;j++){
    const t=j/5
    let theta=a+(waves||style===5?dir*.61:hand*.23)*t+.051*sin(a*7+t*6)
    if(style===2||style===7)theta+=sin(11*t+3*a)*.045
    const h=(short?.4:.82)*t
    let [x,y,z]=cap(theta,h,height*(1+sin(t*3)*6))
    if(!j){
     y-=free?(short?size*.35:size*(.42+.85*rand())):1.75
     x+=n*11
     if(c<.15&&free)y-=waves?24:4
    }
    if(!free&&j>3){
     z-=j===4?8:36
     x*=j===4?.9:.7
    }
    points.push([x,y,z])
   }
   const widths=short?[.65,size,size*1.05,size*.99,size*.9,2.4]:[.42,size,size*1.04,size*1.1,size*.8,1]
   lock(points,widths,hairTone(),12)
   if(hd){
    const part=points.map(([x,y,z],i)=>[x+sin(a)*widths[i]*.85,y+widths[i]*.6,z+cos(a)*widths[i]*.93])
    curl(tint(hair,1.4+rand()*.67),part,[.13,1.13,1.56,1.09,.21],4,13)
   }
  }
  if(short){
   const count=hd?80:mid?19:8
   for(let i=0;i<count;i++){
    const a=2.4*i,h=(style===2?.01:.2)+.78*i/count
    const r=(style===2?18:9)*(hd?.65+rand()*.46:1)
    if(style===2)pod(hairTone(),...cap(a,h,7),r,r*.86,r,hd?8:4)
    else if(hd)lock([cap(a,h,.6),cap(a-.1,h+.08,5),cap(a-.34,h+.15,3)],[.4,8,.35],hairTone(),5)
   }
  }
 }
 if(!short){
  for(const s of sides){
   // Locks below and behind the ears frame the jaw and break up the neck.
   const n=hd?8:mid?4:2
   for(let j=0;j<n;j++){
    const t=j/(n-1),q=(1.68+1.4*t)*s
    let x=s*(76-36*t),z=-37-46*t
    const fall=waves?18+rand()*43:style===5?54:69
    const y=fall+(style===4?-10:0)
    const length=waves?21:17
    lock([[x*.8,166,z],[x*.99,129,z],[x,89,z*.87],[x+10*s,y+12,z*.7],[x+6*s,y-9,z*.64]],
     [3,length*.94,length,length*.62,.32])
   }
   if(!far){
    const x=s*74*width
    lock([[x*.84,160,52],[x,141,45],[x*.98,113,36],[x*.89,waves?72:87,44]],[2,11,7,.28])
    if(hd)lock([[x*.83,151,64],[x*.96,127,53],[x*.94,109,48],[x*.99,waves?77:98,55]],[.17,2.6,2,.34])
   }
  }
 }
 if(style===1||style===5){
  const n=hd?8:2
  for(let j=0;j<n;j++){
   const t=j/n
   lock([[27+4*t,190,69],[-6,178+t*48,103-15*t],[-56,162+t*36,79-17*t],[-82,120+t*43,46],[-76,104+t*21,22]],[1.6,9,10,9,.45])
  }
 }
 if(style===3){
  pod(tint(hair,.95),0,249,-44,48,42,45,hd?16:6)
  pod(cloth,0,239,-42,52,15,43,hd?13:5)
  if(!far)for(let k=0;k<(hd?7:2);k++){
   const theta=k*(hd?.95:3)
   const points=[]
   for(let i=0;i<=6;i++){
    const t=i/6,r=sin(.7+t*2.35)*46
    const a=theta+2.7*t
    points.push([sin(a)*r,229+61*t,cos(a)*r-55])
   }
   lock(points,[3,10,12,11,2])
  }
  if(hd){
   curl(gold,[[-53,254,-72],[-11,253,-65],[68,246,-39]],[1.7,2,1.6],6,5)
   pod(gold,68,246,-39,6,6,6)
  }
 }
 if(style===6){
  const n=hd?10:4
  pod(cloth,0,166,-119,34,32,28,hd?12:6)
  for(let j=0;j<n;j++){
   const a=j*TAU/n
   lock([[0,179,-97],[sin(a)*12,157,-125],[sin(a)*22,122,-138+cos(a)*21],[sin(a)*25+7,83,-141+cos(a)*23],[sin(a)*18,16,-128],[sin(a)*24-5,-45+rand()*21,-114]],
    [3,11,16,19,12,.28])
  }
 }
 if(style===4){
  for(const s of sides){
   const n=hd?3:2
   for(let k=0;k<n;k++){
    const path=[]
    for(let i=0;i<=13;i++){
     const a=PI*.62*i+k*TAU/n,t=i/13
     path.push([s*(73+10*sin(a)+7*sin(t*PI)),132-174*t,11+48*t+cos(a)*9])
    }
    curl(hairTone(),path,[3,12,11,10,4],hd?8:4,hd?32:9,.9)
   }
   pod(bronze,s*75,-28,55,18,8,19,hd?11:5)
   lock([[s*75,-28,55],[s*75,-40,63],[s*65,-67,82]],[8,16,.21])
  }
 }
 if(style===7){
  for(const s of sides){
   const n=hd?10:mid?4:2
   for(let i=0;i<n;i++){
    const t=i/n,q=s*(1.06+1.2*t),start=cap(q,.54),path=[start]
    for(let k=0;k<=11;k++){
     const a=1.05*k+rand()*.38+t*5
     path.push([s*((81-9*t)+9*sin(a)),173-12.5*k+t*22,58-126*t+9*cos(a)])
    }
    curl(hairTone(),path,[7,16,18,17,14,.32],hd?8:4,hd?23:6,1)
   }
  }
 }
 if(beard===1&&hd){
  for(let j=0;j<310;j++){
   const t=rand()*2-1,x=t*54,y=10+rand()*(15+18*abs(t))
   if(abs(x)>cross(y)[0]*.91)continue
   curl(tint(hair,.88),[on(x,y,.13),on(x*.99,y-1.6,1.3)],[.45,.15],3,1)
  }
 }

 if(beard>=2){
  if(beard<4){
   const full=beard===3,length=full?42:9
   function beardPoint(a,v){
    const t=abs(sin(a))
    const y=blend(-length+(length+20)*t*t,24+71*t**2.5,v)
    const [radius]=cross(max(16,y))
    const x=(radius+1+(full?11:5)*(1-v))*sin(a)
    const z=surface(radius*sin(a),max(16,y),undefined,cos(a))+cos(a)*(5+(1-v)*(full?10:4)-max(0,6-y)*.34)
    return [x,y,z]
   }
   grid(hd?36:mid?14:7,hd?11:mid?5:3,(u,v)=>{
    const a=PI*(u-.5),q=beardPoint(a,v)
    vertex(hair,...q,.85+.14*cos(22*a+.2*q[1]))
   })
   // Wrap across the chin and back towards the neck.
   grid(hd?26:mid?10:5,3,(u,v)=>{
    const [x,y,z]=beardPoint(PI*(u-.5),0)
    vertex(hair,x*(1-.46*v),y-6*sin(v*PI)+v*v*max(8,21-y),blend(z,28,v),.74-.32*v)
   },false,true)
   const n=hd?26:mid?9:5
   for(let j=0;j<n;j++){
    const a=((j+.5)/n-.5)*PI,q=sin(a),w=full?11:7
    const parts=[1,.72,.44,.17,0].map((v,i)=>{
     const [x,y,z]=beardPoint(a*(.83+.17*v),v)
     return [x+q*5*sin(v*PI),y+(i?i===4?rand()*5-7:0:rand()*8),z+(i===4?-4:0)+4*sin(v*PI)]
    })
    lock(parts,[.28,w*.85,w,w*.72,.4],hairTone(),9)
   }
   for(const s of sides){
    lock([[s*74*width,134,25],[s*71*width,102,24],[s*68*width,73,28],[s*55,53,54]],[7,10,9,.66])
    lock([on(s*21,39,.63),on(s*25,31,2),on(s*21,24,2),on(s*11,12,8)],[.41,7,9,3])
   }
   lock([on(0,31,2),on(0,24,7),on(0,13,10)],[.75,9,.45])
  }
  for(const s of sides){
   const n=hd?5:1
   for(let j=0;j<n;j++){
    const i=hd?j-2:0
    lock([on(.9*s,54+i,.9),on(13*s,49+i*1.72,6+i*.41),on(24*s,43+i*2,5),on(s*(28+i),31+i*2,2)],[1.2,hd?3.4:7,hd?3.2:7,.28],hairTone(),10)
   }
  }
 }

 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx)
 g.computeVertexNormals()
 g.computeBoundingSphere()
 const obj=new T.Mesh(g,silk)
 obj.name='folkFace'
 obj.castShadow=obj.receiveShadow=true
 let last=0
 obj.userData.blink=fraction=>{
  if(last===fraction||!blink.length)return
  last=fraction
  const p=g.attributes.position
  for(let i=0;i<blink.length;i+=5){
   const j=blink[i]
   p.array[j+1]=blink[i+1]+blink[i+3]*fraction
   p.array[j+2]=blink[i+2]+blink[i+4]*fraction
  }
  p.needsUpdate=true
 }
 obj.userData.dispose=()=>g.dispose()
 return obj
}

