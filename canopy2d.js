// Orthographic fallback. Bake each species once for the current stand.
// Keep wood, outer sprays and catchlights separate so a gust doesn't move the roots.
import {rand,clamp} from './world.js'
import {windPressure} from './grove-wind.js'
const {cos,sin,PI,sqrt,abs,min,max}=Math,tau=2*PI
const W=244,H=302,C=W/2,ROOT=279,px=59
let paletteKey='',grove=new Map()
function layer(w=W,h=H){
 const c=document.createElement('canvas')
 // Preserve the full crown and trunk silhouettes while zooming into a
 // desktop stand. Distant and phone draws use the smaller cached layers.
 const scale=w===W&&typeof innerWidth==='number'&&innerWidth>=1024?1.5:1
 c.width=w*scale;c.height=h*scale
 const g=c.getContext('2d')
 if(scale>1)g.scale(scale,scale)
 return g
}
function stroke(c,x,y,u,v,r,ink){
 c.strokeStyle=ink;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function oval(c,x,y,w,h,ink){
 c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
}
function wedge(c,x,y,u,v,a,b,ink){
 const d=1/(Math.hypot(u-x,v-y)||1),dx=(y-v)*d,dy=(u-x)*d
 c.fillStyle=ink;c.beginPath();c.moveTo(x+a*dx,y+a*dy);c.lineTo(u+b*dx,v+b*dy)
 c.lineTo(u-b*dx,v-b*dy);c.lineTo(x-a*dx,y-a*dy);c.closePath();c.fill()
}
// Linear ramps are in display space, with cool occluded undersides.
const colours={
 forest:'0d2520 173827 2d5331 4b7631 739936 a8c44e e5e391',
 laurel:'112929 1f4139 356347 518556 71a161 93b472 cde58b',
 ash:'122727 1b3836 2e5646 407860 67a273 8dc384 bbe09b',
 young:'182a1c 2a4227 3c632e 608635 8ea840 b4c95c ebe891',
 beech:'241f18 52311c 895029 b5712d dba342 efc15d ffe493',
 copper:'331e1e 662e1e 963e20 c26326 d68832 fba450 ffc775',
 maple:'38191d 5d2724 913228 b04227 d86a31 ef8a3c ffb769',
 birch:'372719 5e4120 986624 c48d29 e8b738 f4d770 ffee9a',
 cherry:'372333 593541 8d4a5e b96879 e998a4 f9c2c2 ffe7d2',
 pine:'0e2625 162f2b 284932 3c6140 56834e 7ca55e b1c775',
 fir:'10212a 183333 24514a 3f7061 659877 89b092 b6d6ad',
 snow:'24353f 384f54 58737c 839a9e aac0bf d3ddda f4f5ea',
 palm:'143022 28432b 426128 659035 97b842 b9ce61 e5df91',
 steppe:'36291e 523d21 745728 977735 b6953b dcbd65 f4da81'
}
const ramps={}
function ramp(name){
 if(ramps[name])return ramps[name]
 const keys=colours[name].split(' ').map(hex=>hex.match(/../g).map(s=>parseInt(s,16)))
 const stops=Array.from({length:61},(_,j)=>{
  const t=min(5,(j/10)|0),f=j/10-t
  return 'rgb('+keys[t].map((n,i)=>Math.round(n+(keys[t+1][i]-n)*f)).join(',')+')'
 })
 return ramps[name]=n=>stops[clamp(Math.round(n*60),0,60)]
}
function type(seed,season,biome){
 const ice=season==='Winter',fall=season==='Autumn'
 if(biome==='oasis'||biome==='delta'&&(seed===1||seed===6))return ['palm','palm']
 const conifer=biome==='alpine'?seed!==8:biome==='amber'?seed===3:biome==='steppe'?seed%5===0:biome==='sakura'?seed===2||seed===9:biome==='delta'?false:biome==='weald'?seed===3:biome==='highlands'?seed!==1&&seed!==7:seed%3===0||seed===5
 if(conifer)return ['fir',biome==='alpine'||seed%2===0?'fir':'pine']
 const bloom=biome==='sakura'&&season==='Spring'
 const gold=biome==='amber'?(seed%5!==2):fall&&seed!==1||seed===8&&!ice&&biome!=='delta'
 const name=bloom?'cherry':ice?'snow':gold?['beech','copper','birch','beech','maple'][seed%5]:
   biome==='steppe'?'steppe':biome==='delta'?'ash':(season==='Summer'?['forest','ash','laurel']:['ash','young','laurel','forest'])[seed%(season==='Summer'?3:4)]
 return [biome==='steppe'?'poplar':bloom?'cherry':seed%4===2||seed===7?'birch':'oak',name]
}
function build(seed,season,biome){
 const [kind,palette]=type(seed,season,biome),R=rand(85317+seed*131),paint=rand(738971+seed*13)
 const trunk=layer(),depth=layer(),middle=layer(),tips=layer(),all=layer()
 const base=ramp(palette),snow=ramp('snow'),frost=season==='Winter'
 const slim=kind==='birch',palm=kind==='palm',fir=kind==='fir',cherry=kind==='cherry'
 const white=slim&&seed!==6
 const shade=white?'#594b3b':cherry?'#2a1922':'#31231b'
 const core=white?'#9b9280':cherry?'#492f31':'#664229'
 const lit=white?'#dfd5ba':cherry?'#84584c':'#97663b'
 const barklight=white?'#fff3d4':'#c6945c'
 const lean=.5*sin(seed*1.94+42.15)
 // Branches are a series of tapered, overlapping segments with strip-lit bark.
 function branch(a,b,r,s){
  const [x,y]=a,[u,v]=b
  wedge(trunk,x,y,u,v,r,s,shade)
  if(r>1.8&&y<ROOT-10)oval(trunk,x,y,r*.90,r*.63,shade)
  wedge(trunk,x-r*.26,y,u-s*.22,v,r*.67,s*.63,core)
  if(r>1.8&&y<ROOT-10)oval(trunk,x-r*.27,y,r*.61,r*.53,core)
  if(r>1.5)wedge(trunk,x-r*.62,y,u-s*.53,v,r*.24,s*.25,lit)
  for(let n=0;n<r*4.7;n++){
   const k=paint(),l=min(1,k+.03+paint()*.24),f=paint()*1.7-1
   const x0=x+(u-x)*k+(r+(s-r)*k)*f,x1=x+(u-x)*l+(r+(s-r)*l)*f,y0=y+(v-y)*k
   const light=f<-.25&&paint()<.49
   if(white&&paint()<.28)stroke(trunk,x0,y0,x0+paint()*r*.74,y0+.3,.6+paint(),shade)
   else stroke(trunk,x0,y0,x1,y+(v-y)*l,.4+paint()*.93,light?barklight:shade)
  }
  if(frost&&abs(v-y)<abs(u-x)*1.6)stroke(trunk,x,y-r*.6,u,v-s*.7,1.3,'#e1e4dd')
 }
 const w=palm?7:fir?6.65:slim?5.9:9.55
 for(let j=0;j<7;j++){
  const t=j*2.39,d=w*(1.55+R()*1.12)
  branch([C+cos(t)*4,ROOT-9],[C+cos(t)*d,ROOT+sin(t)*d*.31],w*.51,.6)
 }
 const lobes=[]
 if(fir){
  let feet=[C,ROOT],top=14+R()*33,wide=.76+R()*.34
  for(let i=1;i<=8;i++){
   const next=[C+i*lean*1.7,ROOT+(top-ROOT)*i/8]
   branch(feet,next,w*(9-i)/8,w*(8-i)/8+.33);feet=next
  }
  for(let level=0;level<12;level++){
   const f=level/11,plane=level<4?depth:level<8?middle:tips
   const span=(10+79*(1-f)**.76)*wide,y=top+12+(1-f)*172,cx=C+(ROOT-y)*lean*.054
   for(let j=0;j<8;j++){
    const a=level*1.86+tau*j/8,e=cos(a),front=sin(a)
    const reach=span*(.63+.42*R()),dx=e*reach,dy=(.35+.3*R()+front*.32)*reach
    const light=.21+.36*f-.15*e+.1*R()
    const leg=(r,h)=>[cx+r*dx,y+r*dy+sin(r*PI)*reach*.14+h]
    const [ex,ey]=leg(1,0)
    stroke(plane,cx,y,ex,ey,1.42,base(.16))
    for(let i=0;i<21;i++){
     const t=i/21,[x,y0]=leg(t,0),d=(.13+R()*.18)*reach*(1-t*.58)
     const px=x+d*(e*.75+R()*1.3-.65),py=y0+d*(.6+.7*R())
     const q=light+.12*t+R()*.17-.12,k=frost&&R()>.18?snow:base
     wedge(plane,x,y0,px,py,1.4+reach*.034,.14,k(q-.23))
     for(let l=0;l<4;l++){
      let m=l/4,tx=x+(px-x)*m,ty=y0+(py-y0)*m
      wedge(plane,tx,ty,tx+e*5+R()*6-3,ty+R()*7+1,1.3,.13,k(q+R()*.2))
     }
    }
   }
  }
  for(let i=0;i<21;i++){
   const j=i*.95,dx=R()*13-6.5
   wedge(tips,C+lean*13,top+j+6,C+lean*13+dx,top+j-5,1.9,.1,(frost?snow:base)(.41+R()*.47))
  }
 }else if(palm){
  let head
  for(let j=0;j<31;j++){
   const f=j/30,x=C+lean*41*sin(f*1.5),y=ROOT-f*174
   head=[x,y]
   oval(trunk,x,y,8-2*f,5.75,shade)
   oval(trunk,x-1,y-2,7-2*f,4.7,core)
   stroke(trunk,x-6+2*f,y-1,x,y+1,1.54,lit)
  }
  const [x,y]=head
  for(let i=0;i<18;i++){
   const a=tau*i/18+R()*.245,e=cos(a),dy=sin(a)*69,dx=e*(61+29*R()),h=39+25*R()
   const p=sin(a)<-.3?depth:sin(a)<.29?middle:tips
   const light=.39-e*.13-.15*sin(a)+R()*.18
   let last=[x,y]
   for(let j=1;j<=39;j++){
    const f=j/39,l=sin(f*PI)*15+3,x1=x+f*dx,y1=y+f*dy-sin(f*PI*.9)*h
    stroke(p,last[0],last[1],x1,y1,1.7,base(light+.19))
    for(const dir of [-1,1]){
     const ex=x1+e*9+dir*l*sin(a),ey=y1+dir*l*e*.72+11
     wedge(p,x1,y1,ex,ey,1.92,.1,base(light+.14*R()+dir*.11))
    }
    last=[x1,y1]
   }
  }
 }else{
  const open=slim||cherry,slender=kind==='poplar'
  const spread=(slender?.61:slim?.89:cherry?1.09:1)*(.91+R()*.12)
  const ht=slim?4:slender?6:cherry?27:4+18*R()
  let axis=[[C,ROOT],[C+lean*8,ROOT-24],[C+lean*20,201+ht],[C+lean*26+R()*11-5,137+ht],[C+lean*23,76+ht]]
  const widths=[1.19,.88,.68,.44,.12]
  for(let j=0;j<4;j++)branch(axis[j],axis[j+1],w*widths[j],w*widths[j+1])
  const count=slim?12:slender?11:14
  const spreadShift=seed*1.853,flip=seed%2?-1:1
  for(let i=0;i<count;i++){
   const f=i/(count-1),side=i%2?-flip:flip,theta=(i*2.40+spreadShift)
   const x=C+lean*22+spread*(i===count-1?11*cos(theta):side*(.48+R()*.52)*72*(1-f**3))
   const y=163+ht-105*f+sin(theta)*(11-4*f),r=(slim?24:slender?29:34)+R()*8
   const t=f*1.51,n=t|0,v=t-n
   const a=axis[2+n],b=axis[3+n]
   const joint=[a[0]*(1-v)+b[0]*v,a[1]*(1-v)+b[1]*v]
   const elbow=[joint[0]+(x-joint[0])*.48+R()*11-5.5,joint[1]+(y-joint[1])*(.21+.53*R())]
   const rad=w*(.3+.24*R()-.16*f)
   branch(joint,elbow,rad,rad*.58);branch(elbow,[x,y],rad*.64,.7)
   for(let j=0;j<5;j++){
    const a=R()*tau,dx=cos(a)*r*.77,dy=sin(a)*r*.77
    branch([x*.57+elbow[0]*.43,y*.57+elbow[1]*.43],[x+dx,y+dy],1.3,.26)
   }
   lobes.push({x,y,r,p:sin(theta),f})
  }
  // Far-side crowns sit behind the nearer outer sprays. Cooler lower planes
  // are mixed with warm sun-facing leaf edges and separate dabs of bounce light.
  // Irregular lit patches and vertical scoring across segment transitions.
  trunk.save()
  trunk.globalCompositeOperation='source-atop'
  for(let i=0;i<157;i++){
   const h=paint()*114,u=paint()-.5
   const x=C+u*w*1.99+lean*h*.21,y=ROOT-h
   const l=paint()*8,d=1+paint()*3
   const color=u>=.19?shade:paint()>.62?lit:core
   trunk.globalAlpha=paint()*.59+.25
   wedge(trunk,x,y,x+l*lean*.21,y-l,d*.48,.18,color)
   if(u<-.11&&paint()<.22)stroke(trunk,x-.33,y,x+l*lean*.21,y-l,.87,barklight)
  }
  trunk.restore()
  lobes.sort((a,b)=>a.p-b.p)
  for(const {x,y,r,p,f} of lobes){
   const cover=clamp(.17+f*.42+(C-x)*.0024+R()*.14,.16,.71)
   const plane=p<-.27?depth:p<.66?middle:tips
   let sprays=[]
   for(let i=0;i<(open?18:27);i++){
    const t=i*2.4+R()*.52,d=r*sqrt(R())*.97
    const dx=cos(t)*d,dy=sin(t)*d*.89
    sprays.push({x:x+dx,y:y+dy,r:r*(.16+R()*.23),l:cover-.18*dx/r-.2*dy/r+R()*.19-.08})
   }
   sprays.sort((a,b)=>a.l-b.l)
   for(const tuft of sprays){
    const l=tuft.l
    const px=tuft.x,py=tuft.y,sz=tuft.r
    if(!frost||paint()<(slim?.055:.29)){
     plane.fillStyle=base(l-.23);plane.beginPath()
     for(let q=0;q<11;q++){
      const radius=sz*(.74+.18*sin(42*q+px))
      plane.lineTo(px+cos(tau*q/11)*radius,py+sin(tau*q/11)*radius*.84)
     }
     plane.fill()
    }
    for(let i=0;i<(frost?(slim?2:6):15);i++){
     const a=paint()*tau,d=sqrt(paint())*sz,dx=cos(a)*d,dy=sin(a)*d*.86
     const x=px+dx,y=py+dy
     const angle=a+.71*paint(),len=(3.25+paint()*4.6)*(slim?1.13:1),u=cos(angle)*len,v=sin(angle)*len*.87+2.55
     const k=(.395+paint()*.19)*(slim?.71:1)
     const bright=l+paint()*.38-.2-(dx+dy)*.09/sz
     const light=frost?.51+.49*bright:bright
     // Two-tone folded leaves, with an irregular silhouette and lit ridges.
     const g=plane!==tips&&i%7===0?tips:plane
     g.fillStyle=base(light);g.beginPath();g.moveTo(x,y)
     g.lineTo(x+u*.36+v*k*.58,y+v*.36-u*k*.58)
     g.lineTo(x+u*.74+v*k*.61,y+v*.74-u*k*.61)
     g.lineTo(x+u,y+v);g.lineTo(x+u*.61-v*k*.63,y+v*.61+u*k*.63)
     g.lineTo(x+u*.27-v*k*.51,y+v*.27+u*k*.51);g.fill()
     if(i%3===1)stroke(g,x,y,x+u*.87,y+v*.87,.68,base(light+.155))
     if(i%3===0){
       g.fillStyle=base(light+.16);g.beginPath();g.moveTo(x,y)
       g.lineTo(x+u*.36+v*k*.58,y+v*.36-u*k*.58)
       g.lineTo(x+u*.74+v*k*.61,y+v*.74-u*k*.61)
       g.lineTo(x+u,y+v);g.fill()
     }
     if(cherry&&i%4===2)oval(g,x,y,1.4,1.1,'#ffded7')
    }
   }
  }
 }
 if(!palm){
  for(let i=0;i<6;i++){
   const x=C+(R()-.5)*w*2.4,y=ROOT+R()*5-3
   branch([C+(x-C)*.22,ROOT-7-R()*8],[x+(x-C)*.48,y],w*.26,.91)
  }
 }
 for(let i=0;i<29;i++){
  const x=C+(R()-.5)*w*4,y=ROOT+R()*9-4.5
  wedge(trunk,x,y,x+R()*5-2.5,y-1-R()*6,.74,.1,frost?'#cfd9d4':i%2?'#5c6934':'#313f26')
 }
 for(const g of [trunk,depth,middle,tips])all.drawImage(g.canvas,0,0,W,H)
 // A porous penumbra cast through the same foliage silhouette. The cutouts
 // keep sun flecks in the core even when close-set sprays overlap.
 const mask=layer(W/2,H/2),shadow=layer(W/2,H/2)
 mask.drawImage(all.canvas,0,0,W/2,H/2)
 mask.globalCompositeOperation='source-in';mask.fillStyle='#192025';mask.fillRect(0,0,W/2,H/2)
 mask.globalCompositeOperation='destination-out'
 for(let i=0;i<470;i++){
  const x=paint()*W*.5,y=paint()*H*.35
  for(let j=0;j<3;j++)oval(mask,x+paint()*4,y+paint()*3,.54+paint()*1.1,1.11,'#0009')
 }
 shadow.filter='blur(1.7px)';shadow.globalAlpha=.6;shadow.drawImage(mask.canvas,0,0)
 shadow.filter='none';shadow.globalAlpha=.59;shadow.drawImage(mask.canvas,0,0)
 const small=layer(W/2,H/2),sprays=layer(W/2,H/2),branches=layer(W/2,H/2)
 small.drawImage(all.canvas,0,0,W/2,H/2)
 for(const g of [depth,middle])branches.drawImage(g.canvas,0,0,W/2,H/2)
 sprays.drawImage(tips.canvas,0,0,W/2,H/2)
 // Pre-colour the glints once. Avoid a full framebuffer blend per close tree.
 const glint=layer(W/2,H/2)
 glint.drawImage(sprays.canvas,0,0)
 glint.globalCompositeOperation='source-in';glint.fillStyle=frost?'#f0fcff':'#fff3ac';glint.fillRect(0,0,W/2,H/2)
 return {kind,palette,glint:glint.canvas,mini:small.canvas,sprays:sprays.canvas,branches:branches.canvas,x:-C/px,y:-ROOT/px,w:W/px,h:H/px,img:all.canvas,wood:trunk.canvas,near:tips.canvas,mid:middle.canvas,back:depth.canvas,shadow:shadow.canvas}
}
export function canopy(id,season,biome){
 const identity=season+':'+biome
 if(paletteKey!==identity){grove.clear();paletteKey=identity}
 const seed=id%11
 if(!grove.has(seed))grove.set(seed,build(seed,season,biome))
 return grove.get(seed)
}
export function treeMotion(v,w,time,east,south){
 const phase=v.id*2.39,front=2.15*time-.41*v.x-.3*v.z
 const pressure=windPressure(v.x,v.z,time)
 const k=w.wind*pressure
 const drift=k*(.196+.046*sin(front)+.052*sin(1.63*front+phase))+.027*sin(front+phase)
 const curl=.018*sin(front*1.72+phase)+.032*k*cos(front*.84+phase)
 return {x:drift*east+curl,y:drift*south+curl*.41,ripple:sin(front*2.63+phase)*(.014+k*.033),
  flutter:cos(front*3.99-phase)*(.012+k*.025),cast:.395*(1-.5*w.rain-.4*w.snow-(w.kind==='Fog'?.37:0)),
  phase,time,east,south,k,drop:!w.winter&&(w.season==='Autumn'||w.wind>.7||v.id%3===0)}
}
export function drawTree(ctx,p,x,y,r,m,stand=false){
 const w=r*p.w,h=r*p.h,left=x+r*p.x,top=y+r*p.y
 const stiff=p.kind==='fir'?.66:p.kind==='palm'?1.1:1
 const dx=m.x*stiff*r,dy=m.y*stiff*r,j=m.ripple*r,k=m.flutter*r
 // Distant or crowded crowns share a single draw. Shearing around y=0 keeps
 // the root planted even when the map is pulled all the way back.
 if(r<11||stand){
  ctx.save();ctx.transform(1,0,-dx/(r*4.4),1-dy/(r*4.4),x,y)
  ctx.drawImage(r<11?p.mini:p.img,r*p.x,r*p.y,w,h)
  ctx.restore();return
 }
 ctx.drawImage(p.wood,left,top,w,h)
 if(r<27){
  ctx.drawImage(p.branches,left+dx*.52-j*.31,top+dy*.49+k*.23,w,h)
  ctx.drawImage(p.sprays,left+dx+j,top+dy+k,w,h)
 }else{
  ctx.drawImage(p.back,left+dx*.44-j*.44,top+dy*.43+k*.4,w,h)
  ctx.drawImage(p.mid,left+dx*.74+j*.47,top+dy*.75-j*.33,w,h)
  ctx.drawImage(p.near,left+dx+j,top+dy+k,w,h)
  // Trace the brightest leaf tips through a moving gust. The shaft and
  // roots keep their exposure even when the crown lights up.
  if(r>=32){
   ctx.save()
   ctx.globalAlpha=.013+.031*(.5+.5*sin(m.phase+3*m.time))*(.4+m.k)
   ctx.drawImage(p.glint,left+dx+j,top+dy+k,w,h)
   ctx.restore()
  }
 }
 if(m.drop&&p.kind!=='fir'&&p.kind!=='palm'){
  const t=(m.time*.29+m.phase*.31)%1,b=t*9+m.phase
  const spread=(1.68*m.k+.59)*t
  const u=x+r*(.65*sin(m.phase)+.25*sin(b)+spread*m.east)
  const v=y+r*(.1*cos(b)+3.35*(t-1)+spread*m.south)
  ctx.save();ctx.globalAlpha=min(1,(1-t)*7,t*9);ctx.translate(u,v);ctx.rotate(b*2)
  oval(ctx,0,0,max(.82,r*.077),max(.4,r*(.012+.033*abs(cos(2*b)))),ramp(p.palette)(.93))
  ctx.restore()
 }
}
