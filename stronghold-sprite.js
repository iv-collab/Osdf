import {strongholdModel} from './stronghold-model.js'
import {Group} from 'three'
import {clamp} from './world.js'
const {abs,cos,sin,floor,round,min,max,PI}=Math

// Keep the castle in metres. Only rigid surfaces are baked. The arches,
// parapets and battlement gaps contribute true per-pixel garrison depth.
export function strongholdLayer(raster){
 const views=new Map()
 function sprite(s,u,cam){
  const color=s.players[u.team].color,style=u.style&3
  const sector=round((cam.angle-(u.angle||0))*72/PI),pitch=round(cam.tilt*32)
  const damage=floor(3*clamp(1-u.hp/u.max,0,1))
  const key=[u.id,color,style,sector,pitch,damage,s.w.winter].join('/')
  if(views.has(key)){
   const cached=views.get(key)
   cached.pose(s,u)
   return cached
  }
  const root=strongholdModel(style,color),flags=[],moving=new Group()
  const burners=[{x:-1.99,h:2.243,z:5.08,oil:true},{x:1.99,h:2.243,z:5.08,oil:true}]
  for(const part of [...root.children]){
   if(part.name==='lamp'||part.name==='smoke')part.visible=false
   if(part.name==='drawbridge'){
    root.userData.spriteBounds=[]
    for(const x of [-1.57,1.57])for(const h of [-.1,2.62])root.userData.spriteBounds.push([x,h,7.36])
   }
   if(part.name==='beacon'){
    const {x,y,z}=part.position
    burners.push({x,h:y,z})
    part.visible=false
   }
   if(['westDoor','eastDoor','windlass','westPot','eastPot','drawbridge','westChain','eastChain'].includes(part.name))moving.add(part)
   if(part.name==='flag'){
    const a=part.geometry.attributes.position
    let width=0
    for(let i=0;i<a.count;i++)width=max(width,a.getX(i))
    flags.push({x:part.position.x,y:part.position.y,z:part.position.z,w:width})
    part.visible=false
   }
  }
  const yaw=sector*PI/72,tilt=pitch/32
  const pic=raster(root,yaw,tilt,44,u.angle||0,true,false,damage/3,s.w.winter)
  if(!pic)return
  Object.assign(pic,{yaw,tilt,k:1,color,flags,burners})
  relief(pic)
  moving.name='Stronghold mechanism'
  const draw=()=>raster(moving,yaw,tilt,44,u.angle||0,true,true,damage/3,s.w.winter)
  pic.pose=mechanism(pic,root.userData.tick,draw)
  pic.pose(s,u)
  pic.dispose=root.userData.dispose
  if(views.size>=7){
   const old=views.keys().next().value
   views.get(old).dispose?.()
   views.delete(old)
  }
  views.set(key,pic)
  return pic
 }
 sprite.clear=()=>{
  for(const entry of views.values())entry.dispose?.()
  views.clear()
 }
 return sprite
}

// The moving assembly has its own small raster. Restore only its previous
// rectangle, then depth-test against the stone. Archers and approaching
// units see the new depth of the moving doors on the same frame.
function mechanism(pic,tick,draw){
 const {img,depth,ppm}=pic,w=img.width,ctx=img.getContext('2d')
 let last,prior
 return (s,u)=>{
  const t=s.time,open=round((u.open||0)*16)/16
  const shot=t-u.boltAt,pour=t-u.oilAt
  const active=(shot>=0&&shot<.72)||(pour>=0&&pour<1.53)
  const aimed=shot>=0&&shot<3.41&&Number.isFinite(u.boltYaw)
  const stamp=open+'-'+(active?floor(t*12):aimed?'aim'+u.boltYaw:'still')
  if(last===stamp)return
  last=stamp
  tick(active?t:0,s.w.wind,s.w.winter?1:0,s.w.rain,{...u,open,boltAt:active?u.boltAt:-10,oilAt:active?u.oilAt:-10})
  const layer=draw()
  if(!layer)return
  if(prior){
   const {x,y,base,z}=prior
   ctx.putImageData(base,x,y)
   for(let j=0;j<base.height;j++)depth.set(z.subarray(j*base.width,(j+1)*base.width),x+(y+j)*w)
  }
  const x=round((layer.x-pic.x)*ppm),y=round((layer.y-pic.y)*ppm),{width,height,data}=layer.pixels
  if(x<0||y<0||x+width>w||y+height>img.height){prior=null;return}
  const z=new Int16Array(width*height)
  prior={x,y,z,base:ctx.getImageData(x,y,width,height)}
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const k=i+j*width,l=x+i+(y+j)*w
   z[k]=depth[l]
   if(layer.depth[k]>depth[l])depth[l]=layer.depth[k]
   else data[k*4+3]=0
  }
  layer.img.getContext('2d').putImageData(layer.pixels,0,0)
  ctx.drawImage(layer.img,x,y)
 }
}

// Use the depth buffer from the sprite for soft occlusion inside the yard,
// under lintels and behind the staircases. Cached once for each camera sector.
function relief(pic){
 const {img,depth,ppm,yaw,tilt}=pic,w=img.width,h=img.height
 const ctx=img.getContext('2d'),image=ctx.getImageData(0,0,w,h),rgba=image.data
 const st=sin(tilt),ct=cos(tilt),sa=sin(yaw),ca=cos(yaw)
 const reach=.41*ca-1.01*sa
 const ticks=[.13,.32,.61,.97,1.53,2.4,3.8].map(t=>({
  dx:round(-t*(ca*1.01+sa*.41)*ppm),dy:round(t*(reach*st-ct)*ppm),
  slope:512*(t*(reach*ct+st)+.085)
 }))
 for(let y=2;y<h-2;y++){
  for(let x=2;x<w-2;x++){
   const j=y*w+x,d=depth[j]
   if(d===-32768)continue
   const high=d*st/512-(pic.y+y/ppm)*ct
   let occ=0
   for(let i=0;i<ticks.length;i++){
    const step=ticks[i]
    if(x+step.dx<0||x+step.dx>=w||y+step.dy<0||y+step.dy>=h)break
    const gap=depth[j+step.dx+w*step.dy]-d-step.slope
    if(gap>0&&gap<1800){occ+=.24;if(occ>.63)break}
   }
   const k=j*4,f=1-occ*.27-.12*max(0,1-high*.83)
   rgba[k]*=f;rgba[k+1]*=f+.02*occ;rgba[k+2]*=f+.069*occ
  }
 }
 ctx.putImageData(image,0,0)
}

function pennant(ctx,project,cloth,color,t,wind){
 const {x,y,z,w}=cloth
 const point=(u,v)=>{
  const wave=sin(8.7*u-t*5.1+z)+.35*sin(14*u-t*9.1+x)
  return project(x+u*w*(.83+.14*wind),y-w*(.555*v+.14*u*(1-wind)+.044*u*wave),
   z+u*w*(.082+.047*wind)*wave)
 }
 const stripe=(a,b,c,d,paint)=>{
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y)
  ctx.closePath();ctx.fillStyle=paint;ctx.fill()
 }
 const gold='#ffdc87'
 for(let i=0;i<18;i++){
  const u=i/18,v=u+.059,tone=.13+.12*sin(8.7*u-t*5.1+z)
  if(!point(u,.5).lit)continue
  const a=point(u,0),b=point(v,0),c=point(v,1),d=point(u,1)
  stripe(a,b,c,d,color)
  stripe(a,b,point(v,.06),point(u,.06),gold)
  stripe(d,c,point(v,.94),point(u,.94),gold)
  const diamond=f=>max(0,.35-abs(f-.39)*1.76)
  if(diamond(u)||diamond(v))stripe(point(u,.5-diamond(u)),point(v,.5-diamond(v)),point(v,.5+diamond(v)),point(u,.5+diamond(u)),gold)
  stripe(a,b,c,d,'rgba(24,16,24,'+tone+')')
 }
}

function oil(ctx,at,scale,x,age,t){
 ctx.save()
 ctx.lineCap='round'
 const first=max(0,(age-1.22)/.61),last=min(1,(age-.21)/.61)
 for(let j=-2;j<=2;j++){
  const h=j*.047
  ctx.lineWidth=max(.95,scale*(.066-.011*abs(j)))
  ctx.strokeStyle=['#a5320a','#ff9312','#ffe990','#ff7b13','#b3310e'][j+2]
  ctx.beginPath()
  let started=false
  for(let f=first;f<=last+.02;f+=.038){
   const a=at(x+h*(1-.63*f)+.047*sin(f*15-13*t+j*.36),2.29-2.27*f*f,5.296+f*(1.63+.22*sin(t*8-.3*j)))
   if(a.lit){if(started)ctx.lineTo(a.x,a.y);else ctx.moveTo(a.x,a.y)}
   started=a.lit
  }
  ctx.stroke()
 }
 // Embers recoil from the landing point, fading as they cool.
 if(age>.82){
  const z=6.9+.2*sin(t*8)
  const p=at(x,.05,z)
  if(p.lit){
   ctx.globalAlpha=min(1,(age-.82)*9,(1.86-age)*3)
   const spot=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,scale*.46)
   spot.addColorStop(0,'#ffec82')
   spot.addColorStop(.36,'#ff8913b3')
   spot.addColorStop(1,'#da370000')
   ctx.fillStyle=spot
   ctx.fillRect(p.x-.5*scale,p.y-.5*scale,scale,scale)
   for(let j=0;j<20;j++){
    const f=(age*2.7+j*.39)%1,theta=j*2.4
    const a=at(x+.56*f*cos(theta),.42*sin(f*PI)*(.6+.4*sin(5.1*j)),z+f*.42*sin(theta))
    if(!a.lit)continue
    ctx.fillStyle=j%3?'#ffcd56':'#ff9220'
    ctx.fillRect(a.x,a.y,scale*.031,scale*.049)
   }
  }
 }
 ctx.restore()
}

export function strongholdDetails(ctx,el,s,scale,time,effects){
 const {pic,q,v}=el,{depth,ppm,img}=pic
 const ca=cos(pic.yaw),sa=sin(pic.yaw),st=sin(pic.tilt),ct=cos(pic.tilt)
 function at(x,h,z){
  const u=x*ca-z*sa,w=x*sa+z*ca,b=w*st-h*ct
  const i=floor((u-pic.x)*ppm),j=floor((b-pic.y)*ppm)
  return {x:q.x+u*scale,y:q.y+b*scale,lit:i<0||j<0||i>=img.width||j>=img.height||depth[j*img.width+i]<(w*ct+h*st+.09)*512}
 }
 const phase=effects?time:0,wind=s.w.wind||.25
 ctx.save()
 for(const f of pic.flags)pennant(ctx,at,f,pic.color,phase,wind)
 if(!effects){ctx.restore();return}
 for(const burner of pic.burners){
  const {x,h,z}=burner,t=phase+x*1.36
  const since=burner.oil?s.time-v.oilAt:-1
  const angle=since>=0&&since<1.46?1.35*sin(since*PI/1.46)**2:0
  const light=at(x,h+(burner.oil?.142*cos(angle):.045),z+.142*sin(angle))
  if(since>.21&&since<1.86)oil(ctx,at,scale,x,since,t)
  if(!light.lit)continue
  const pulse=.94+.13*sin(t*9)+.09*sin(t*16)
  ctx.save()
  ctx.translate(light.x,light.y);ctx.scale(scale,scale)
  ctx.globalCompositeOperation='lighter'
  const halo=ctx.createRadialGradient(0,-.08,.015,0,0,.92*pulse)
  halo.addColorStop(0,'#ffb337b0');halo.addColorStop(.28,'#ff6d123a');halo.addColorStop(1,'#e6410000')
  ctx.fillStyle=halo;ctx.fillRect(-1.16,-1.23,2.32,2.46)
  ctx.fillStyle='#ff5a08';ctx.beginPath();ctx.ellipse(0,0,.215,.216*st,0,0,2*PI);ctx.fill()
  for(let k=0;k<6;k++){
   const u=(k-2.5)*.064,h=(.19+.108*sin(12*t+k*2.25))*(1.16-abs(u)),tip=u+.073*wind+.047*cos(t*10+k)
   ctx.fillStyle=k%2?'#ff8b21da':'#ffb548c4'
   ctx.beginPath();ctx.moveTo(u-.059,0);ctx.quadraticCurveTo(u-.064,-h*.5,tip,-h)
   ctx.quadraticCurveTo(u+.063,-h*.4,u+.063,0);ctx.fill()
   const age=(t*.93+k*.282+8)%1
   ctx.globalAlpha=1-age;ctx.fillStyle='#ffe585'
   ctx.fillRect(u+.16*wind*age+.063*sin(t*7+k),-age*.82,.023,.041)
   ctx.globalAlpha=1
  }
  ctx.restore()
 }
 ctx.restore()
}
