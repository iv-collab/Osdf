// Effects for the software renderer. Vertices, joint poses and depth come
// from the actual hall and raider meshes. Distances below are world metres.
import {clamp,items} from './world.js'
const {cos,sin,abs,PI}=Math,turn=PI*2

// Work on the rasterizer's scratch colours, never the shared WebGL geometry.
// Snow catches on the ridge, timbers and upper edges of exposed shingles.
// Keep the stripes visible where the pitch is too steep for deep snow.
export function driftSnow(rgb,index,p,n){
 if(n.y<=.28||p.y<.14)return
 const crest=sin(4.2*p.x-1.6*p.z)*cos(8*p.z+.6*p.x)
 const grain=sin(17*p.y+29*p.x-3.1*p.z)+sin(9.2*p.x+21*p.z)
 const wet=clamp((n.y-.47)*1.9+crest*.18+.096*grain,0,.92)
 if(!wet)return
 const frost=wet*(p.y<1?.66:p.y<2.8?.76:1)
 rgb[index]+=(.72-rgb[index])*frost
 rgb[index+1]+=(.86-rgb[index+1])*frost
 rgb[index+2]+=(1.03-rgb[index+2])*frost
}

const paints=new Map()
function soft(c,col,x,y,r,alpha,sy=1){
 if(!(r>0&&alpha>.008))return
 if(!paints.has(col)){
  const tex=document.createElement('canvas')
  tex.width=tex.height=96
  const g=tex.getContext('2d'),f=g.createRadialGradient(48,48,0,48,48,48)
  let i=0
  for(const a of ['ff','bb','58','1d','00'])f.addColorStop(i++/4,col+a)
  g.fillStyle=f;g.fillRect(0,0,96,96)
  paints.set(col,tex)
 }
 c.globalAlpha=Math.min(1,alpha)
 c.drawImage(paints.get(col),x-r,y-r*sy,2*r,2*r*sy)
}
function project(pic,x,h,z){
 const ca=cos(pic.yaw),sa=sin(pic.yaw),ct=cos(pic.tilt),st=sin(pic.tilt)
 const along=x*sa+z*ca
 return [x*ca-z*sa,along*st-h*ct,along*ct+h*st]
}
function occluded(pic,[x,y,d],gap=.24){
 const ix=Math.floor((x-pic.x)*pic.ppm),iy=Math.floor((y-pic.y)*pic.ppm)
 if(ix<0||iy<0||ix>=pic.img.width||iy>=pic.img.height)return false
 return pic.depth?.[iy*pic.img.width+ix]>(d+gap)*512
}
function hearth(c,pic,x,y,z,size,t,wind,damp){
 const loc=project(pic,x,y,z)
 if(occluded(pic,loc,.32))return
 c.save()
 c.translate(loc[0],loc[1]);c.scale(size,size)
 c.globalCompositeOperation='lighter'
 soft(c,'#ff630c',0,-.25,1.35,damp*(.31+.046*sin(8*t)))
 soft(c,'#ffbf35',0,-.14,.49,damp*.52)
 c.globalCompositeOperation='source-over'
 for(let i=0;i<3;i++){
  const w=.155-i*.041,h=(.79-i*.18)*(.95+.22*sin(t*12)+.08*cos(23*t+i))
  const sway=h*(wind*.51+.136*sin(t*8+i*.54))
  c.fillStyle=['#e8490d','#ffae19','#fff9c1'][i]
  c.globalAlpha=.95
  c.beginPath();c.moveTo(-w,0)
  c.bezierCurveTo(-w*1.83,-.44*h,sway-w*1.15,-.62*h,sway,-h)
  c.bezierCurveTo(sway-.18*w,-.47*h,w*2.35,-.3*h,w,0)
  c.quadraticCurveTo(0,.15,-w,0);c.fill()
 }
 c.lineCap='round';c.lineWidth=.024;c.strokeStyle='#ffdc78'
 for(let j=0;j<4;j++){
  const f=(t*(.86+.024*j)+.36*j)%1,w=f*wind*.62+sin(j*38+6*f)*.18
  c.globalAlpha=1-f
  c.beginPath();c.moveTo(w,-.37-1.2*f);c.lineTo(w+wind*.025,-.45-1.2*f);c.stroke()
 }
 c.restore()
}
function chimney(c,pic,x,y,z,size,t,wind,angle,winter){
 const [a,b,d]=project(pic,x,y,z)
 const ct=cos(pic.tilt),st=sin(pic.tilt)
 const light=winter?'#bcc8d2':'#c6b8a4'
 c.save()
 for(let n=0;n<16;n++){
  const f=(n/16+t*.31)%1,spread=.088+f*.42
  const offset=size*f*(.32+wind*3.3*f)
  const dx=offset*cos(angle)+sin(n*5.7+t*.96+f*10)*spread*size
  const depth=offset*sin(angle),height=size*f*3.04
  const q=[a+dx,b+depth*st-height*ct,d+depth*ct+height*st]
  if(occluded(pic,q,.22))continue
  const r=size*(.18+f*.84+.055*sin(n*16+3*t))
  soft(c,light,q[0],q[1],r,.32*(1-f),1.25)
  soft(c,'#55483e',q[0]+r*.14,q[1]+r*.18,r*.91,.14*(1-f)*(1-f))
 }
 c.restore()
}
function camp(c,v,pic,s,focus,time){
 const t=time+v.id*.063,wind=s.w.wind,damp=1-.28*s.w.rain
 const k=pic.k
 const torch=(x,y,z,sz)=>hearth(c,pic,x*k,y*k,z*k,sz*k,t+x+12,wind*cos(focus.angle),damp)
 const plume=(x,y,z,sz,phase=0)=>chimney(c,pic,x*k,y*k,z*k,sz*k,t+phase,wind,focus.angle,s.w.winter)
 const role=v.norse||v.viking
 if(role==='tower'){
  plume(0,5.01,1.22,.56)
  torch(0,4.77,1.22,.58)
  return
 }
 if(role==='grove'){
  for(const x of [-1.83,1.83]){
   plume(x,1.12,1.75,.41,x+2)
   torch(x,.96,1.75,.76)
  }
  aura(c,pic,project(pic,0,2.1*k,0),t,1.54*k)
  return
 }
 if(role!=='hall'){
  for(const d of [-1,1]){
   if(role==='konungr'){
    torch(d*1.339,1.071,3.972,.69)
    plume(d*1.339,1.321,3.972,.37,d+1)
   }
   if(role==='gullinn'||role==='stave')torch(d*2.528,2.307,3.176,.58)
   if(role==='rikets'||role==='valdemar')torch(d*1.72,1.841,4.049,.6)
  }
  return
 }
 if(v.attachment==='smith'){
  torch(3.63,1.125,1.29,.94)
  plume(3.56,3.1,-.27,.85,1.1)
 }
 if(v.boosted)aura(c,pic,project(pic,0,5.66*k,0),t,.97*k)
 plume(0,6.08,-.946,1.08)
 plume(-3.149,.85,2.244,.53,3)
 const door=project(pic,0,.72*k,3.05*k)
 if(!occluded(pic,door,.3)&&cos(pic.yaw)>.2){
  c.save()
  c.globalCompositeOperation='lighter'
  soft(c,'#ff8426',door[0],door[1],1.36,.18+.022*sin(7*t),1.2)
  c.restore()
 }
 torch(-3.149,.426,2.244,1.18)
 for(const x of [-1.065,1.065])torch(x,1.942,3.144,.47)
}
function aura(c,pic,q,t,r){
 if(occluded(pic,q,.55))return
 c.save()
 c.globalCompositeOperation='lighter'
 soft(c,'#19f4dd',q[0],q[1],r,.36+.17*sin(4*t))
 for(let i=0;i<14;i++){
  const a=t*1.68+i*2.39,f=(i*.382+.43*t)%1
  const x=q[0]+sin(a)*r*(.5+.47*sin(7*i))
  const y=q[1]+r*(.7-f*1.68+cos(a)*.38*sin(pic.tilt))
  soft(c,i%3?'#3effda':'#ffce75',x,y,r*.084,.8*sin(f*PI),1.42)
 }
 c.restore()
}
function streak(c,x,y,dx,dy,width,tint,alpha){
 c.lineWidth=width;c.strokeStyle=tint;c.globalAlpha=clamp(alpha,0,1)
 c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke()
}
function spark(c,x,y,t,n,color){
 const fade=(1-t)**2
 for(let k=0;k<n;k++){
  const a=turn*k/n+.243*sin(k*31)
  const reach=(.11+t*(1.72+.35*cos(k*16)))
  const dx=cos(a),dy=sin(a)*.87
  streak(c,x+dx*reach,y+dy*reach+t*t*1.17,dx*.14*(1-t),dy*.14*(1-t),.034,color,fade)
 }
}
function guard(c,pic,t){
 // Show the impact along the shield rim and let individual sparks arc
 // off the boss. The brighter flash dies before the metal afterglow.
 const q=pic.guardAt?project(pic,...pic.guardAt):project(pic,0,1.21,.17),fade=1-t
 if(occluded(pic,q,.39))return
 const x=q[0],y=q[1]
 c.globalCompositeOperation='lighter'
 soft(c,'#fff6bb',x,y,.78,fade**3*.82)
 soft(c,'#73bcff',x,y,.63,fade*.33)
 c.save()
 c.translate(x,y)
 c.rotate(.28*sin(pic.yaw))
 c.scale(.56+.44*abs(cos(pic.yaw+.45)),.94)
 c.lineWidth=.017+.031*fade;c.strokeStyle='#a8e7ff'
 for(let j=0;j<2;j++){
  const a=1.4*t+j*PI
  c.globalAlpha=fade*(.78+.18*sin(12*t))
  c.beginPath();c.arc(0,0,.49+.18*t,a,a+PI*.76);c.stroke()
 }
 c.restore()
 spark(c,x,y,t,10,'#fff4bf')
}
function battle(c,v,pic,s,time){
 const guardTime=v.shieldUntil-s.time,left=Math.max(v.skillUntil||0,v.furyUntil||0)-s.time
 c.lineCap='round'
 if(guardTime>0)guard(c,pic,clamp(1-guardTime/.65,0,1))
 if(v.viking==='volur'&&pic.tool)aura(c,pic,project(pic,...pic.tool),time,left>0?.68:.33)
 if(!(left>0))return
 const rage=v.viking==='axe',charge=v.viking==='berserk',bow=v.viking==='bow'
 const t=clamp(1-left/(rage?4:v.furyUntil>s.time?6:charge?3:.85),0,1)
 const fade=(1-t)**2
 const fr=sin(pic.yaw),fc=cos(pic.yaw),st=sin(pic.tilt)
 if(charge&&v.action==='walk'){
  for(let n=0;n<7;n++){
   const k=(time*1.8+n*.14)%1,d=.17+k*1.75,dx=(n%2?1:-1)*.22
   soft(c,s.w.winter?'#d7efff':'#bd9566',d*fr+dx*fc,(dx*fr-d*fc)*st-k*.35,.14+k*.31,
    .4*(1-k)*Math.min(1,left*3))
  }
 }
 c.globalCompositeOperation='lighter'
 if(rage||charge){
  const cycle=time+v.id*.36
  const heat=Math.min(1,left*3)*(.37+.065*sin(cycle*12))
  const [x,y]=project(pic,0,1.28,0)
  soft(c,'#eb410a',x,y,.85,heat,1.18)
  for(let j=0;j<8;j++){
   const k=(j*.127+cycle*1.2)%1
   const spread=.44*sin(17*j+3.2*k)
   streak(c,x+spread+k*fr*.43,y+.67-k*1.51,-.03*sin(j+k*6),-.08,.025,'#ff9b27',heat*(1-k)*2)
  }
 }else if(bow){
  const [x,y]=project(pic,0,1.36,.67)
  soft(c,'#ffe7a4',x,y,.51,fade*.58)
  for(let n=-1;n<=1;n++){
   const a=pic.yaw+n*.11,f=.38+t*2.1
   streak(c,x-sin(a)*f,y+cos(a)*st*f,-sin(a)*.43,cos(a)*st*.43,.031,'#ffda82',fade*.88)
  }
 }else if(v.viking==='carl'){
  const r=.8+(1-(1-t)**3)*1.87
  c.save();c.scale(1,st)
  for(let j=0;j<3;j++){
   c.strokeStyle=j?'#ffa543':'#fff3c7';c.lineWidth=j?.034:.099
   c.globalAlpha=fade*(j?.53:.84)
   c.beginPath();c.arc(0,0,r-.11*j,pic.yaw-1.9+t*3,pic.yaw+2.42+t*3);c.stroke()
  }
  c.restore()
  spark(c,0,-.34,t,12,'#ffc554')
 }else if(pic.tool&&v.viking!=='volur'){
  const [x,y]=project(pic,...pic.tool)
  const blue=v.viking==='bondi'||v.viking==='maiden'||v.viking==='skane'
  const color=blue?'#8fdbff':'#ffca56'
  soft(c,color,x,y,.54,fade*.9)
  streak(c,x-.16,y,.32,0,.03,color,fade)
  streak(c,x,y-.22,0,.44,.03,color,fade)
  spark(c,x,y,t,7,color)
 }
}
function vessel(c,v,pic,s,time){
 const k=pic.k,now=s.time
 c.lineCap='round'
 if(v.nettedUntil>now){
  // Nets follow the hull, even while the target turns to escape.
  const alpha=clamp(v.nettedUntil-now,0,1)*(.78+.14*sin(time*6))
  for(let n=-4;n<=4;n++)for(const side of [-1,1]){
   const [x,y]=project(pic,-k,.79*k,(n*.38-.8*side)*k)
   const [a,b]=project(pic,k,.79*k,(n*.38+.8*side)*k)
   streak(c,x,y,a-x,b-y,.061,'#342621',alpha*.8)
   streak(c,x,y-.018,a-x,b-y,.025,'#ffdea4',alpha)
  }
 }
 if(s.w.winter)return
 if(v.action==='walk'){
  const fast=v.sailsUntil>now
  for(let j=0;j<20;j++){
   const f=(j*.321+time*.74)%1
   const side=j%2?1:-1
   const [x,y]=project(pic,side*k*(.38+1.48*f),.03,k*(2.62-f*5.96))
   const [a,b]=project(pic,side*k*(.48+1.48*f),.02,k*(2.29-f*5.96))
   streak(c,x,y,a-x,b-y,.041,fast?'#c3f5ff':'#e0e5e8',sin(PI*f)*(fast?.85:.43))
  }
 }
 if(v.skillUntil>now){
  const f=clamp((v.skillUntil-now)/.85,0,1)
  const [a,b]=project(pic,0,.97,2.48)
  soft(c,'#ffc477',a,b,.88,f*.73)
  spark(c,a,b,1-f,8,'#ffdd9b')
 }
}
export function vikingCanvas(ctx,s,el,scale,focus,time){
 const {v,pic,q}=el
 if(!pic||v.site)return
 const ship=v.kind==='u'&&items[v.def].ship
 if(!ship&&v.kind==='u'&&v.viking!=='volur'&&!(v.shieldUntil>s.time||v.skillUntil>s.time||v.furyUntil>s.time))return
 ctx.save();ctx.translate(q.x,q.y);ctx.scale(scale,scale)
 if(v.kind==='b')camp(ctx,v,pic,s,focus,time)
 else if(ship)vessel(ctx,v,pic,s,time)
 else battle(ctx,v,pic,s,time)
 ctx.restore()
}
