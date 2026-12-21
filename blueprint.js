import {plotFor,existingPlot,corners,plotGap,lane,epsilon} from './plots.js'
import {exposed} from './caldera.js'

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const metres=n=>String(Number(n.toFixed(2)))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const mid=(a,b)=>({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5})
const step=(a,b,d)=>{
 const t=d/Math.max(.001,dist(a,b))
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
}

// For disjoint rectangles the shortest segment has an endpoint at a
// vertex. Average ties to put a ruler midway along parallel facing edges.
function closest(a,b){
 let best=Infinity,n=0,ax=0,az=0,bx=0,bz=0
 function measure(v,outline,reverse){
  for(const p of v)for(let i=0;i<4;i++){
   const q=outline[i],r=outline[(i+1)%4]
   const x=r.x-q.x,z=r.z-q.z
   const t=clamp(((p.x-q.x)*x+(p.z-q.z)*z)/(x*x+z*z),0,1)
   const u=q.x+x*t,w=q.z+z*t,d=(u-p.x)**2+(w-p.z)**2
   if(d>best+1e-7)continue
   if(d<best-1e-7){best=d;n=ax=az=bx=bz=0}
   ax+=reverse?u:p.x;az+=reverse?w:p.z
   bx+=reverse?p.x:u;bz+=reverse?p.z:w;n++
  }
 }
 measure(a,b,false);measure(b,a,true)
 return [{x:ax/n,z:az/n},{x:bx/n,z:bz/n}]
}

function neighbours(s,plot){
 const nearby=[],reach=Math.hypot(plot.w,plot.d)*.5+9
 for(const b of s.things){
  if(b.kind!=='b'||b.hp<=0||Math.abs(b.x-plot.x)>reach+16||Math.abs(b.z-plot.z)>reach+16)continue
  const other=existingPlot(s,b)
  if(!other)continue
  const gap=plotGap(plot,other)
  if(gap<=9)nearby.push({gap,outline:corners(other)})
 }
 return nearby.sort((a,b)=>a.gap-b.gap)
}

export function drawBlueprint(ctx,s,ui,project,scale){
 if(!ui.plan||!ui.point||ui.cinema)return
 const {x,z}=ui.point,plot=plotFor(ui.plan,x,z,ui.angle||0)
 if(!plot)return
 const world=corners(plot),toScreen=p=>project(p.x,p.z,.06),pts=world.map(toScreen)
 if(pts.some(p=>!Number.isFinite(p.x+p.y)||p.x===-1e4&&p.y===-1e4))return
 const canvas=ctx.canvas
 const w=canvas.clientWidth||canvas.width/(ctx.getTransform?.().a||1)
 const h=canvas.clientHeight||canvas.height/(ctx.getTransform?.().d||1)
 const left=Math.min(...pts.map(p=>p.x)),right=Math.max(...pts.map(p=>p.x))
 const top=Math.min(...pts.map(p=>p.y)),bottom=Math.max(...pts.map(p=>p.y))
 if(left>w||right<0||top>h||bottom<0)return
 const f=clamp(Math.min(w/1330,h/805),.9,2.1),compact=w<710||h<465
 const lots=neighbours(s,plot),gap=lots[0]?.gap
 const blocks=d=>d<lane-epsilon
 const invalid=!!ui.issue||blocks(gap)
 const warning=!invalid&&s.map&&exposed(s.map,ui.point)
 const ink=invalid?'#ff7c68':'#8ef4ca',bright=invalid?'#ffcac0':'#e2fff0'
 const brass='#ffde97',night='#081925',red='#ff8067'
 const cos=Math.cos(plot.angle),sin=Math.sin(plot.angle)
 const at=(u,v)=>project(x+u*cos+v*sin,z+v*cos-u*sin,.06)
 const W=plot.w,D=plot.d,X=W*.5,Z=D*.5
 ctx.save()
 ctx.lineCap=ctx.lineJoin='round'
 ctx.globalAlpha=1
 ctx.setLineDash([])
 function path(points,closed=false){
  ctx.beginPath();ctx.moveTo(points[0].x,points[0].y)
  for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y)
  if(closed)ctx.closePath()
 }
 function paint(color){ctx.fillStyle=color;ctx.fill()}
 function stroke(color,width,halo=0){
  if(halo){ctx.lineWidth=(width+halo)*f;ctx.strokeStyle='#071923bd';ctx.stroke()}
  ctx.strokeStyle=color;ctx.lineWidth=width*f;ctx.stroke()
 }
 function segment(a,b){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)}
 // Lines originate at the back and left lot edges, never at the camera.
 // A one-cell apron shows the clear strip that another lot must leave.
 const snap=ui.snap!==false
 const grid=(pad,alpha)=>{
  ctx.beginPath()
  for(let i=0;i<=W+.0001;i++){
   if(!pad&&(i===0||i===W))continue
   segment(at(i-X,-Z-pad),at(i-X,Z+pad))
  }
  for(let i=0;i<=D+.0001;i++){
   if(!pad&&(i===0||i===D))continue
   segment(at(-X-pad,i-Z),at(X+pad,i-Z))
  }
  ctx.globalAlpha=alpha
  stroke(bright,.8)
  ctx.globalAlpha=1
 }
 path(pts,true);paint(invalid?'#ff4a3016':'#57eab20b')
 if(scale>3.5*f){
  if(snap){
   const rim=[at(-X-1,-Z-1),at(X+1,-Z-1),at(X+1,Z+1),at(-X-1,Z+1)]
   path(rim,true);ctx.setLineDash([3*f,4*f]);stroke(ink+'aa',1);ctx.setLineDash([])
  }
  grid(snap?1:0,snap?.23:.12)
 }
 // Delineate adjacent lots, hatching only the intersecting area. Keep
 // the roofs visible so the player can identify what blocks construction.
 const guides=[],sides=new Set()
 for(const lot of lots){
  const obstruction=blocks(lot.gap)
  if(!obstruction&&guides.length>=(compact?2:3))break
  const other=lot.outline.map(toScreen)
  if(other.some(p=>p.x===-1e4&&p.y===-1e4))continue
  if(obstruction){
   path(other,true);ctx.setLineDash([6*f,4*f]);stroke(red,1.5,2);ctx.setLineDash([])
   if(lot.gap<-epsilon){
    ctx.save()
    path(other,true);ctx.clip()
    path(pts,true);ctx.clip();paint('#fd643a18')
    ctx.beginPath()
    for(let i=left-(bottom-top);i<right;i+=10*f){
     ctx.moveTo(i,bottom);ctx.lineTo(i+bottom-top,top)
    }
    stroke('#ffb38d9e',1.25)
    ctx.restore()
    continue
   }
  }
  const [a,b]=closest(world,lot.outline)
  const dx=b.x-a.x,dz=b.z-a.z,u=dx*cos-dz*sin,v=dx*sin+dz*cos
  const side=Math.abs(u)>Math.abs(v)?u>0?1:3:v>0?2:0
  if(!obstruction&&sides.has(side))continue
  sides.add(side)
  const p=toScreen(a),q=toScreen(b),len=dist(p,q)
  if(len<3*f)continue
  const color=obstruction?red:brass
  const tx=-(q.y-p.y)/len,ty=(q.x-p.x)/len
  const tick=(c,r)=>segment({x:c.x-r*tx,y:c.y-r*ty},{x:c.x+r*tx,y:c.y+r*ty})
  ctx.beginPath()
  segment(p,q);tick(p,4*f);tick(q,5*f)
  stroke(color,1.2,2)
  guides.push({p,q,len,color,gap:lot.gap})
 }
 path(pts,true);stroke(ink,1.85,2.9)
 // Heavy surveyor's brackets make the exact corners readable on snow,
 // foliage, stone and water even when the interior grid is barely visible.
 ctx.beginPath()
 pts.forEach((p,i)=>{
  const a=pts[(i+3)%4],b=pts[(i+1)%4]
  const len=Math.min(13*f,dist(a,p)*.25,dist(b,p)*.25)
  const from=step(p,a,len),to=step(p,b,len)
  ctx.moveTo(from.x,from.y);ctx.lineTo(p.x,p.y);ctx.lineTo(to.x,to.y)
 })
 stroke(bright,3.3,2)
 // Local +z is the entrance. Keep the arrow outside the doors and adapt
 // its size in screen pixels so a small plot remains orientable.
 const front=at(0,Z),centre=at(0,0),tip=step(front,centre,-clamp(scale*1.12,14*f,24*f))
 const a=Math.atan2(tip.y-front.y,tip.x-front.x),r=dist(tip,front)
 ctx.save();ctx.translate(front.x,front.y);ctx.rotate(a)
 ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r*.18,-r*.48);ctx.lineTo(r*.41,0);ctx.lineTo(r*.18,r*.48);ctx.closePath()
 paint(invalid?red:brass);stroke(night,1.65)
 ctx.restore()

 // Keep the summary clear of the model, with the baseline below the plot
 // whenever possible. Move to the side near the bottom command panels.
 const dims=metres(W)+' × '+metres(D)+' m'
 const spacing=gap<-epsilon?'Overlap':(gap<lane-.005?metres(gap):'<'+lane)+' m · need '+lane+' m'
 const detail=ui.issue?String(ui.issue):blocks(gap)?spacing:warning?'Inside lava zone'
  :gap!=null?metres(gap)+' m gap':snap?'1 m grid':'Free placement'
 const fs=14*f
 ctx.font='bold '+fs+'px Alegreya, Georgia, serif'
 const dw=ctx.measureText(dims).width
 ctx.font='600 '+12*f+'px Arial, sans-serif'
 const tw=Math.min(ctx.measureText(detail).width,(compact?146:225)*f)
 const bw=Math.min(w-12,dw+tw+55*f),bh=28*f,margin=9*f
 const cx=clamp((left+right)/2,bw/2+6,w-6-bw/2)
 // The phone's build controls occupy more of a landscape viewport than
 // the desktop dock. Both overlays render at CSS pixel scale.
 const hud=canvas.ownerDocument?.getElementById('hud')
 const dock=hud?.querySelector('.blueprint:not([hidden])')||hud?.querySelector('.bottomHub,.pFoot')
 const bound=dock?.getBoundingClientRect()
 const limit=bound?.height>0&&bound.top>h*.25?bound.top-6:h*.79
 const under=Math.max(bottom,tip.y)+margin,sideY=clamp(.65*bottom+.35*top-bh/2,h*.11,limit-bh)
 let bx=cx-bw/2,by=under
 if(under+bh>limit){
  if(Math.max(right,tip.x)+margin+bw<w-6){bx=Math.max(right,tip.x)+margin;by=sideY}
  else if(Math.min(left,tip.x)-margin-bw>6){bx=Math.min(left,tip.x)-margin-bw;by=sideY}
  else by=Math.max(6,top-bh-margin*2)
 }
 const badges=[{x:bx,y:by,w:bw,h:bh}]
 function plate(x,y,width,height,edge,cut){
  ctx.beginPath()
  ctx.moveTo(x+cut,y);ctx.lineTo(x+width-cut,y);ctx.lineTo(x+width,y+cut)
  ctx.lineTo(x+width,y+height-cut);ctx.lineTo(x+width-cut,y+height)
  ctx.lineTo(x+cut,y+height);ctx.lineTo(x,y+height-cut);ctx.lineTo(x,y+cut);ctx.closePath()
  paint('#091929ed');stroke(edge,1)
 }
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(const {p,q,color,len,gap:g} of guides){
  const word=metres(g)+' m',width=ctx.measureText(word).width+11*f,height=18*f
  const m=mid(p,q),x=m.x-width/2,y=m.y-height/2
  if(len<width*Math.abs(q.x-p.x)/len+height*Math.abs(q.y-p.y)/len+8*f)continue
  if(x<4||x+width>w-4||y<4||y+height>h-4||dist(m,tip)<width*.75)continue
  if(badges.some(b=>x+width>b.x-4&&x<b.x+b.w+4&&y+height>b.y-4&&y<b.y+b.h+4))continue
  badges.push({x,y,w:width,h:height})
  plate(x,y,width,height,color+'a0',3*f)
  ctx.fillStyle=color;ctx.fillText(word,m.x,m.y+.75*f)
 }
 plate(bx,by,bw,bh,invalid?red:'#c9a778',5*f)
 const cy=by+bh*.5,icon=bx+14*f
 ctx.beginPath()
 if(invalid){
  ctx.moveTo(icon-3*f,cy-3*f);ctx.lineTo(icon+3*f,cy+3*f)
  ctx.moveTo(icon+3*f,cy-3*f);ctx.lineTo(icon-3*f,cy+3*f)
 }else if(warning){
  ctx.moveTo(icon,cy-5*f);ctx.lineTo(icon,cy+f)
  ctx.moveTo(icon,cy+4*f);ctx.lineTo(icon,cy+4.4*f)
 }else{
  ctx.moveTo(icon-4*f,cy);ctx.lineTo(icon-f,cy+3*f);ctx.lineTo(icon+4*f,cy-3*f)
 }
 stroke(warning?brass:ink,1.9)
 const separator=bx+33*f+dw
 ctx.beginPath();ctx.moveTo(separator,cy-7*f);ctx.lineTo(separator,cy+7*f);stroke('#c9a77888',1)
 ctx.font='bold '+fs+'px Alegreya, Georgia, serif'
 ctx.fillStyle='#ffe2a4';ctx.fillText(dims,bx+24*f+dw/2,cy+.6*f)
 ctx.font='600 '+12*f+'px Arial, sans-serif'
 ctx.fillStyle=invalid?'#ffafa0':warning?brass:ink
 ctx.fillText(detail,separator+(bw-(separator-bx))/2,cy+.7*f,Math.max(1,bw-dw-47*f))
 ctx.restore()
}
