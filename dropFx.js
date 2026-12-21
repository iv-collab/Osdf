import {dropTier} from './drop-bag.js'
// A small, reusable marker texture per quality. The gold drawstring, the
// stone on its clasp and the outer rim still read at strategy zoom.
const tints=['#f7e5c1','#6fe9ff','#cd95ff','#ffba43']
const sprites=[]
function sack(tier){
 if(sprites[tier])return sprites[tier]
 const c=document.createElement('canvas'),ink='#1b120d',color=tints[tier]
 c.width=c.height=128
 const g=c.getContext('2d')
 g.translate(64,64);g.scale(2,2);g.lineJoin=g.lineCap='round'
 function path(d,fill,edge,width=1){
  const p=new Path2D(d)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(p)}
 }
 function blend(...colors){
  const paint=g.createLinearGradient(-9,-27,9,27)
  colors.forEach((v,i)=>paint.addColorStop(i/(colors.length-1),v))
  return paint
 }
 function disk(r,paint){
  g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=paint;g.fill()
 }
 disk(31,ink)
 disk(29,blend('#fffae5',color,'#533f37',color))
 disk(26,blend('#242831','#101019','#453025'))
 disk(23,color+'18')
 path('M-7 -10L-14 -20Q-11 -22 -5 -20Q0 -25 4 -21L13 -20L7 -10Q23 3 17 14Q14 20 1 21Q-17 21 -18 13Q-21 2 -7 -10Z',
      blend('#ffedab','#b86a2f','#d88d47','#7e3b1a','#381b13'),ink,2.4)
 path('M-6 -9Q-19 6 -13 14Q-9 17 -4 17Q-14 10 -6 -9Z','#ffcb71')
 path('M8 -8Q21 5 13 14L6 17Q13 10 8 -8Z','#511b10')
 path('M-4 -21L-1 -12L-7 -18M4 -12L8 -19L4 -17','#713720')
 path('M-10 -10Q-4 -7 9 -10M-8 -7Q-2 -5 9 -7M9 -9Q18 -11 17 -6Q16 -3 10 -5L18 3',null,ink,4)
 path('M-10 -10Q-4 -7 9 -10M-8 -7Q-2 -5 9 -7M9 -9Q18 -11 17 -6Q16 -3 10 -5L18 3',null,'#fbd687',2.2)
 path('M0 -7L11 5L0 18L-11 5Z','#f8c674',ink,2.2)
 path('M0 -4L8 5L0 15L-8 5Z',color,ink,1.3)
 path('M0 -4L-1 6L-8 5Z','#fffbe7')
 path('M-1 6L8 5L0 15Z','#230b3988')
 path('M-8 5L-1 6L0 15Z','#2609333f')
 return sprites[tier]=c
}
function star(g,x,y,r){
 g.beginPath();g.moveTo(x,y-r)
 g.lineTo(x+r*.24,y-r*.21);g.lineTo(x+r*.85,y)
 g.lineTo(x+r*.24,y+r*.21);g.lineTo(x,y+r)
 g.lineTo(x-r*.24,y+r*.21);g.lineTo(x-r*.85,y)
 g.lineTo(x-r*.24,y-r*.21);g.closePath();g.fill()
}
function badge(g,b,t,effects){
 const {q,x,y,r,v,tier,hot}=b,tint=tints[tier]
 const wave=effects?Math.sin(t*3.2+v.id):0
 g.save()
 // The foot of the shaft stays anchored to the item when an icon sits
 // to one side to keep a warrior selectable.
 const dx=x-q.x,dy=y-q.y,len=Math.hypot(dx,dy)
 g.translate(q.x,q.y);g.rotate(Math.atan2(dx,-dy))
 const beam=g.createLinearGradient(0,0,0,-len)
 beam.addColorStop(0,tint+'fa');beam.addColorStop(.28,tint+'7f');beam.addColorStop(1,tint+'00')
 g.fillStyle=beam;g.beginPath();g.moveTo(0,0);g.lineTo(-r*.54,-len);g.lineTo(r*.54,-len);g.fill()
 g.strokeStyle=beam;g.lineWidth=1.5;g.beginPath();g.moveTo(0,0);g.lineTo(0,-len);g.stroke()
 g.fillStyle=tint;star(g,0,0,r*.27)
 if(effects){
  for(let i=0;i<3;i++){
   const k=(t*.74+Math.abs(v.id)*.37+i/3)%1
   g.globalAlpha=Math.sin(k*Math.PI)
   star(g,Math.sin(k*6+i*2)*r*.38,-len*k,.8+.083*r)
  }
 }
 g.restore()
 g.save();g.translate(x,y)
 if(hot||effects&&tier>0){
  const light=g.createRadialGradient(0,0,r*.72,0,0,r*1.72)
  light.addColorStop(0,tint+(hot?'dd':'98'));light.addColorStop(1,tint+'00')
  g.fillStyle=light;g.fillRect(-2*r,-2*r,4*r,4*r)
 }
 if(hot){
  g.beginPath();g.arc(0,0,r+2,0,Math.PI*2)
  g.lineWidth=1.4;g.strokeStyle='#fffbda';g.stroke()
 }
 g.drawImage(sack(tier),-r,-r,r*2,r*2)
 if(v.kind==='drop'&&v.spoils.length>1){
  const n=v.spoils.length>99?'99+':String(v.spoils.length),size=Math.max(9,r*.8)
  const pad=size*(n.length===1?.59:n.length===2?.76:1.04)
  b.countBox={x:x+r*.54-pad,y:y+r*.24,w:2*pad,h:size*1.19}
  g.fillStyle='#211821';g.fillRect(r*.54-pad,r*.24,pad*2,size*1.19)
  g.strokeStyle=tint;g.lineWidth=1;g.strokeRect(r*.54-pad,r*.24,pad*2,size*1.19)
  g.fillStyle='#fff9dd';g.font='bold '+size+'px sans-serif';g.textAlign='center';g.textBaseline='middle'
  g.fillText(n,r*.54,r*.24+size*.63)
 }
 if(effects){
  g.fillStyle='#fffee9'
  star(g,r*.57,-r*.66,r*(.27+.19*wave))
 }
 g.restore()
}

const pending=v=>(v.kind==='corpse'||v.kind==='drop')&&!v.gone&&v.spoils?.length
const places=[[0,-1],[.85,-.52],[-.85,-.52],[1,0],[-1,0],[.8,.61],[-.8,.61],[0,1]]
export function spoilMarkers(){
 const jobs=[],shown=[],last=new WeakMap()
 function reset(){jobs.length=shown.length=0}
 function add(v,q,hot){
  jobs.push({v,q,hot,tier:dropTier(v)})
 }
 function draw(g,s,anchor,heightOf,scale,w,h,t,phone,effects){
  if(!jobs.length)return
  const r=Math.min(phone?17:20,Math.max(phone?12:7,7+scale*.23))
  const reach=r*1.63+Math.min(14,scale*.21)
  // Index only the screen space occupied by troops and previous badges.
  // Place the rarer items first. Reuse an unobstructed angle while panning.
  const cell=Math.max(r*2.15,scale*.51+r),grid=new Map()
  function reserve(x,y,gap){
   const key=Math.floor(x/cell)+65536*Math.floor(y/cell)
   let list=grid.get(key)
   if(!list){list=[];grid.set(key,list)}
   list.push({x,y,gap})
  }
  function free(x,y){
   if(x<r||x>w-r||y<r||y>h-r)return false
   const key=Math.floor(x/cell)+65536*Math.floor(y/cell)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const list=grid.get(key+i+j*65536)
    if(list)for(const p of list)if((x-p.x)**2+(y-p.y)**2<p.gap*p.gap)return false
   }
   return true
  }
  for(const u of s.things){
   if(u.kind!=='u'||u.hp<=0)continue
   const q=anchor(u,heightOf(u)*.42)
   if(q.x< -cell||q.y< -cell||q.x>w+cell||q.y>h+cell)continue
   reserve(q.x,q.y,Math.max(phone?14:10,r+scale*.36))
  }
  jobs.sort((a,b)=>b.tier-a.tier)
  for(const b of jobs){
   let i=last.get(b.v)||0
   // Dropping at the feet of a packed squad may block all eight inner
   // slots. A second ring lets the bag remain a distinct touch target.
   const pile=b.v.kind==='drop',slots=pile?places.length*2:places.length
   const gap=pile?reach+Math.max(0,scale*.31-r):reach
   for(let k=0;k<=slots;k++){
    const a=k?k-1:i
    if(k&&a===i)continue
    const p=places[a%places.length],d=a>=places.length?gap*1.72:gap
    const x=b.q.x+p[0]*d,y=b.q.y+p[1]*d
    if(!free(x,y))continue
    last.set(b.v,a);reserve(x,y,r*2.1)
    Object.assign(b,{x,y,r});shown.push(b)
    badge(g,b,t,effects)
    break
   }
  }
 }
 function pick(x,y){
  for(let i=shown.length-1;i>=0;i--){
   const b=shown[i],box=b.countBox
   if(!pending(b.v))continue
   if((x-b.x)**2+(y-b.y)**2<=b.r*b.r)return b.v
   if(box&&x>=box.x&&x<=box.x+box.w&&y>=box.y&&y<=box.y+box.h)return b.v
  }
 }
 return {reset,add,draw,pick}
}

// World-scaled, foreshortened traces separate a temporary skill from the
// solid selection halo. The last second fades with the simulation clock.
export function packAura(g,v,q,t,scale,tilt){
 const skill=v.skillCast,r=Math.min(76,Math.max(7,scale*(v.riding?.91:.72)))
 const hue=skill==='fury'?'#ff8b38':skill==='bastion'?'#74d8ff':'#8effc3'
 const fade=Math.min(1,Math.max(0,v.skillUntilPack-t))
 g.save();g.translate(q.x,q.y)
 g.scale(r,r*Math.max(.36,tilt))
 const light=g.createRadialGradient(0,0,.33,0,0,1.25)
 light.addColorStop(0,hue+'00');light.addColorStop(.66,hue+'67');light.addColorStop(1,hue+'00')
 g.fillStyle=light;g.globalAlpha=fade;g.fillRect(-1.25,-1.25,2.5,2.5)
 g.strokeStyle=hue;g.lineWidth=Math.max(.052,1.9/r)
 for(let j=0;j<3;j++){
  const a=t*(skill==='wind'?-2.3:skill==='bastion'?.56:1.55)+j*Math.PI*2/3
  g.beginPath();g.arc(0,0,.98,a,a+1.35);g.stroke()
 }
 g.restore()
 g.save();g.translate(q.x,q.y);g.fillStyle=hue
 for(let j=0;j<6;j++){
  const k=(j*.28+t*.83+v.id*.25)%1
  const a=j*2.4+t
  g.globalAlpha=fade*Math.sin(Math.PI*k)
  const x=Math.cos(a)*r*.88,y=r*(Math.sin(a)*tilt*.81-k*1.38)
  star(g,x,y,Math.max(1.65,r*.065))
 }
 g.restore()
}
