import {bankStones} from './riverbank.js'
import {rand,clamp} from './world.js'
const {min,max,sin,cos,PI,floor}=Math

// Match the 3D shore layout. Index once, then shade into the existing
// terrain cache, including stones that straddle a texture seam.
export function bankPainter(map){
 const bins=new Map()
 for(const v of bankStones(map)){
  if(v.r<.105)continue
  const k=floor(v.z/16)
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(v)
 }
 return (g,x0,z0,L,S)=>{
  const x1=x0+L,z1=z0+L
  for(let k=floor((z0-2)/16);k<=floor((z1+2)/16);k++)for(const v of bins.get(k)||[]){
   const {x,z,w,r,angle,color}=v
   if(x<x0-2||z<z0-2||x>x1+2||z>z1+2||r*S<.82)continue
   g.save();g.translate(x,z);g.rotate(-angle);g.scale(w,r)
   g.fillStyle='#1923298a';g.beginPath();g.ellipse(.4,.14,1.29,1.14,0,0,PI*2);g.fill()
   const p=g.createRadialGradient(-.47,-.51,0,0,0,1.28)
   const R=color>>16,G=(color>>8)&255,B=color&255
   p.addColorStop(0,'rgb('+(R+46)+','+(G+43)+','+(B+31)+')')
   p.addColorStop(.52,'#'+color.toString(16).padStart(6,'0'))
   p.addColorStop(.98,'#29353c')
   g.fillStyle=p;g.beginPath();g.moveTo(-.92,-.38);g.lineTo(-.57,-.93);g.lineTo(.46,-.99);g.lineTo(.93,-.42)
   g.lineTo(.88,.4);g.lineTo(.3,1);g.lineTo(-.56,.84);g.lineTo(-1,.34);g.closePath();g.fill()
   g.fillStyle='#f8eed14a';g.beginPath();g.moveTo(-.78,-.37);g.lineTo(-.48,-.89);g.lineTo(.56,-.88);g.lineTo(.11,-.54);g.fill()
   g.restore()
  }
 }
}

// The ice is anchored in world coordinates. Keep one clipped set of
// visible fissures, independent of resolution, even at the largest map size.
export function frozenChannel(ctx,art,first,end,scale){
 const m=art.map
 if(!art.frost||art.frost.first!==first||art.frost.end!==end){
  const seams=new Path2D(),chips=new Path2D(),banks=new Path2D()
  for(let c=first-1;c<=end;c++){
   const random=rand(m.seed^Math.imul(c,45613))
   for(let j=0;j<20;j++){
    const z=c*32+random()*32,x=m.river(z)+(2*random()-1)*m.half(z)
    let u=x,v=z,angle=random()*PI*2
    for(let i=0;i<5;i++){
     angle+=(random()-.5)*1.5
     const l=random()*.91+.29,dx=l*cos(angle),dz=l*sin(angle)
     seams.moveTo(u,v);seams.lineTo(u+dx,v+dz)
     if(i===2){seams.lineTo(u+dx-dz*.53,v+dz+dx*.53)}
     if(i===0&&j%3===0){chips.moveTo(u,v);chips.lineTo(u+dx,v+dz);chips.lineTo(u+dx-dz*.41,v+dz+dx*.41);chips.closePath()}
     u+=dx;v+=dz
    }
   }
   for(const sign of [-1,1])for(let i=0;i<=128;i++){
    const z=c*32+i*.25,x=m.river(z)+sign*(m.half(z)-.16+.11*sin(z*3.1))
    if(i===0)banks.moveTo(x,z);else banks.lineTo(x,z)
   }
  }
  art.frost={first,end,seams,chips,banks}
 }
 const {seams,chips,banks}=art.frost
 ctx.save();ctx.fillStyle='#63aac298';ctx.fill(art.river)
 ctx.strokeStyle='#e2f5fc9e';ctx.lineWidth=.85;ctx.stroke(banks)
 ctx.strokeStyle='#ffffffae';ctx.lineWidth=.24;ctx.stroke(banks)
 ctx.fillStyle='#ffffff56';ctx.fill(chips)
 ctx.strokeStyle='#386d8861';ctx.lineWidth=max(.045,.76/scale);ctx.stroke(seams)
 ctx.translate(-.031,-.052);ctx.strokeStyle='#ffffffd2';ctx.lineWidth=max(.026,.64/scale);ctx.stroke(seams)
 ctx.restore()
}

// Flow threads follow the channel tangent. The sheltered margins move
// slowly, the main current carries long glints and a few patches of foam.
export function currents(ctx,m,first,end,z0,z1,t,scale,wind,rain){
 const dark=new Path2D(),light=new Path2D(),sun=new Path2D()
 const count=scale<12?52:109
 for(let c=first;c<end;c++)for(let n=0;n<count;n++){
  const i=c*109+n,side=.965*sin(i*9.769+2.6*cos(i))
  const speed=.7-.43*side*side
  const z=c*32+(n*21.783+speed*t+32)%32
  if(z<z0||z>z1)continue
  const x=m.river(z)+side*m.half(z),l=.55+.47*sin(2.28*i+t*.7)
  const dx=m.river(z+l)+side*m.half(z+l)-x
  const sway=.05*sin(i+t*2.7),g=n%3?dark:light
  g.moveTo(x,z);g.quadraticCurveTo(x+.5*dx+sway,z+.42*l,x+dx,z+l)
  if(scale>11&&cos(t*3+i*8.21)>.46){
   const r=.31+.23*sin(t*4.4+i*.742)
   sun.moveTo(x,z);sun.quadraticCurveTo(x+.4*r,z-.056,x+r,z)
   sun.moveTo(x+.15*r,z+.075);sun.lineTo(x+.46*r,z+.097)
  }
 }
 ctx.save()
 ctx.lineWidth=.07;ctx.strokeStyle='#13375629';ctx.stroke(dark)
 ctx.lineWidth=.041;ctx.strokeStyle='#adf6e860';ctx.stroke(light)
 if(scale>11){
  ctx.lineWidth=.15;ctx.strokeStyle='#fff5bd29';ctx.stroke(sun)
  ctx.strokeStyle='#fffbe2';ctx.globalAlpha=.72-.27*rain;ctx.lineWidth=max(.037,.82/scale);ctx.stroke(sun)
 }
 ctx.restore()
}

// Draw the wake relative to the projected, interpolated hull rather than
// the last simulation tick. The two Kelvin arms open away from the keel.
export function boatFoam(g,v,q,screen,scale,ca,sa,st,t,large){
 g.save();g.setTransform(screen);g.translate(q.x,q.y)
 g.transform(scale*ca,scale*sa*st,-scale*sa,scale*ca*st,0,0)
 g.rotate(-v.angle)
 const size=large?1:.74,phase=t*1.04+v.id*.178
 g.scale(size,size)
 g.fillStyle='#d9f4f3';g.strokeStyle='#d9f4f3'
 for(const sign of [-1,1]){
  g.beginPath();g.moveTo(0,2.7);g.quadraticCurveTo(sign*.84,2,sign*1.08,-1.2)
  g.quadraticCurveTo(sign*1.4,-3.6,sign*2.48,-7.2)
  g.lineTo(sign*.8,-3.35);g.lineTo(0,1.4);g.closePath()
  g.globalAlpha=.15;g.fill()
 }
 for(let j=0;j<16;j++){
  const u=(phase*.34+j/16)%1,z=2.7-11.6*u,w=.25+2.6*u+.32*min(1,8*u)
  g.globalAlpha=.75*(1-u)**1.45;g.lineWidth=.046+.081*(1-u)
  g.beginPath()
  for(const sign of [-1,1]){
   const r=w+.09*sin(u*91+sign*7+t*3)
   g.moveTo(sign*r,z)
   g.quadraticCurveTo(sign*(r+.18),z-.11,sign*(r+.28),z-.64)
   const b=.62*r+.27*cos(u*278+j)
   g.moveTo(sign*b,z-.3);g.lineTo(sign*b+.12*sign,z-.51)
  }
  g.stroke()
 }
 g.restore()
}
