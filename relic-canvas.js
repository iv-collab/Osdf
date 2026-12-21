// Orthographic relics use the same sculpture, broken masonry and bones as
// the 3D renderer. Cache baked views locally, never in the save or map data.
import {shrineModel} from './shrine-model.js'
import {remainsModel} from './remains-model.js'
import {rand} from './world.js'
import {cofferState,attachCoffer} from './relic-coffer.js'
import {siteCache} from './sanctums.js'
const {min,max,sin,cos,round,floor,PI}=Math,turn=2*PI
const shrines=new Set(['wing','urn','war','harvest'])
const glints={
 gold:['#ff940e','#ffcc48','#ffffcd'],
 immortal:['#fa0602','#ff2820','#ffb438'],
 immortalFrost:['#005bde','#1d99ff','#9befff'],
 immortalRose:['#e4006c','#ff20bc','#ffa5e6'],
 fire:['#ff6b10','#ffb43e','#ffe7ac'],
 frost:['#208cec','#60d8ff','#eaffff'],
 poison:['#5da50c','#adf539','#e5ff83']
}
const flares={}
function canvas(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c.getContext('2d',{alpha:true,willReadFrequently:true})
}
function ellipse(g,x,y,w,h,tone,angle=0){
 g.fillStyle=tone;g.beginPath();g.ellipse(x,y,w,h,angle,0,turn);g.fill()
}
function glimmer(key){
 if(!flares[key]){
  const [ink,mid,tip]=glints[key],g=canvas(80,80)
  const c=g.createRadialGradient(40,40,0,40,40,40)
  c.addColorStop(0,tip+'dd');c.addColorStop(.14,mid+'a8')
  c.addColorStop(.41,ink+'68');c.addColorStop(.77,ink+'17');c.addColorStop(1,ink+'00')
  g.fillStyle=c;g.fillRect(0,0,80,80)
  flares[key]=g.canvas
 }
 return flares[key]
}

// Irregular mats of trampled soil, chippings, shrubs and seasonal flowers.
// Render a few local variations into a tiny atlas and plant in world space.
function verge(seed,dry,snow,autumn){
 const R=rand(seed*311+581),g=canvas(384,384)
 g.scale(1.5,1.5)
 const grass=snow?['#6d7660','#a4a996','#e0e6dc','#f8f6e8']:
  dry||autumn?['#635224','#90722b','#b89c4c','#dfc57d']:['#233918','#416125','#7e9939','#b4c361']
 const petals=snow?'#ffffff':autumn?'#ff9b36':R()>.5?'#bc96ef':'#ffecbb'
 const soil=g.createRadialGradient(128,128,40,128,128,123)
 soil.addColorStop(0,snow?'#a6a69c88':'#835f3a90');soil.addColorStop(.6,snow?'#b8b8b875':'#b8a07478');soil.addColorStop(1,'#96857000')
 g.fillStyle=soil;g.fillRect(0,0,256,256)
 for(let i=0;i<620;i++){
  const a=turn*R(),d=Math.sqrt(R())*105
  const x=128+d*sin(a),y=128+d*cos(a)
  const w=(.38+R()**3*1.6)*(i%7===0?2.45:1)
  ellipse(g,x+.5,y+.2,w*1.22,w*.98,'#28201558',a)
  ellipse(g,x,y,w,w*.69,snow?'#eceeeeda':i%3?'#ae967acc':'#dec7a4be',a)
 }
 for(let i=0;i<23;i++){
  const a=R()*turn,d=63+R()*40,x=128+d*cos(a),y=128+d*sin(a)
  ellipse(g,x+3,y+1,19,10,'#242b1555',a)
  const blooms=R()<.33
  for(let n=0;n<65;n++){
   const k=R()*turn,v=R()*15,h=x+v*sin(k),j=y+v*cos(k)
   const ink=grass[min(3,floor(R()*2+n/33))]
   ellipse(g,h,j,1+R()*3,.63+R(),ink,k+R())
   if(blooms&&n>53)ellipse(g,h+1,j,1.22,.91,petals,k)
  }
 }
 return g.canvas
}
function drawFloor(g,el,scale,focus,time){
 const {v,q,mat,span}=el,st=sin(focus.tilt)
 const a=focus.angle-v.angle,ca=cos(a),sa=sin(a)
 g.save()
 g.transform(scale*ca,scale*sa*st,-scale*sa,scale*ca*st,q.x,q.y)
 g.drawImage(mat,-span,-span,span*2,span*2)
 // Thin veins of light travel through the cracks between paving fragments.
 const flare=glimmer(v.element),t=time*.97+(v.seed%709)*.32
 g.globalCompositeOperation='lighter'
 for(let i=0;i<6;i++){
  const b=i*turn/6+v.seed%5,r=span*(.57+.073*sin(i*12.113))
  const x=r*cos(b),z=r*sin(b)
  g.globalAlpha=.32+.16*sin(t*2+i)
  g.drawImage(flare,x-.73,z-.61,1.46,1.22)
 }
 g.restore()
}
const roundAngle=(v,n)=>((round(v/turn*n)%n+n)%n)*turn/n

export function relicLayer(renderAsset){
 const images=new Map(),mats=new Map(),models=new Map()
 let pixels=0
 function clear(){
  for(const root of models.values())root.userData.dispose?.()
  models.clear();images.clear();mats.clear();pixels=0
 }
 function prepare(v,s,focus,scale){
  const shrine=shrines.has(v.form)
  const small=v.form==='bones'||v.form==='cache'||v.form==='wreck'
  const lod=scale>=21?0:1,far=scale<9
  const ppm=far?16:lod?29:scale>=50?82:48
  const turnSteps=far?12:lod?20:36,tiltSteps=far?6:lod?10:17
  const yaw=roundAngle(focus.angle-v.angle,turnSteps)
  const sun=v.angle,tilt=round(focus.tilt*tiltSteps)/tiltSteps
  // A site's seed sets which side collapsed, species and individual details.
  const modelKey=[v.form,v.seed,v.element,lod,cofferState(v)].join('/')
  const key=[modelKey,ppm,yaw,sun,tilt,!!s.w.winter].join('/')
  let pic=images.get(key)
  if(pic)images.delete(key)
  else{
   let root=models.get(modelKey)
   if(!root){
    root=(shrine?shrineModel:remainsModel)(v,lod)
    root.userData.chest=attachCoffer(root,v,s.map,lod)
   }
   else models.delete(modelKey)
   if(models.size>=6){
    const first=models.keys().next().value
    models.get(first).userData.dispose?.();models.delete(first)
   }
   models.set(modelKey,root)
   pic=renderAsset(root,yaw,tilt,ppm,sun,false,false,0,s.w.winter,true,true)
   if(!pic)return
   pic.yaw=yaw;pic.tilt=tilt;pic.altar=root.userData.altar
   pic.chest=root.userData.chest
   pixels+=pic.img.width*pic.img.height
   // Budget pixels rather than landmarks. The number of offscreen ruins
   // has no effect on cache size or the amount of sculpture work.
   while((pixels>3450000||images.size>110)&&images.size){
    const first=images.keys().next().value,img=images.get(first).img
    pixels-=img.width*img.height;images.delete(first)
   }
  }
  images.set(key,pic)
  const variant=v.seed&3,matKey=s.w.season+variant
  if(!mats.has(matKey))mats.set(matKey,verge(variant,['oasis','steppe'].includes(s.map.biome),s.w.winter,s.w.season==='Autumn'))
  return {pic,mat:mats.get(matKey),span:shrine?4.65:small?3.25:4.85}
 }
 function add(g,v,s,q,draws,walls,scale,focus,time){
  const edge=scale*5.2
  if(q.x< -edge||q.x>innerWidth+edge||q.y< -edge||q.y>innerHeight+scale*8)return
  const ready=prepare(v,s,focus,scale)
  if(!ready)return
  const {pic}=ready
  const el={v,q,...ready,r:scale*ready.span*.46,y:q.y,
   left:q.x/scale+pic.x,top:q.y/scale+pic.y,
   z:(v.x*sin(focus.angle)+v.z*cos(focus.angle))*cos(focus.tilt)+max(.02,s.map.land(v.x,v.z))*sin(focus.tilt)}
  drawFloor(g,el,scale,focus,time)
  draws.push(el)
  if(pic.depth)walls.push(el)
 }
 return {add,clear}
}

// Billow over the offering bowl or drift between the standing stones.
// Skip particles occulted by the rear wall when the camera orbits a shrine.
export function relicLight(g,el,scale,time,full){
 const {v,q,pic}=el,{element}=v
 const st=sin(pic.tilt),ct=cos(pic.tilt),ca=cos(pic.yaw),sa=sin(pic.yaw)
 const [,mid,tip]=glints[element],flare=glimmer(element)
 const poison=element==='poison',fire=element==='fire'
 const t=time+(v.seed%1531)*.063
 const [ax,base,z]=pic.altar
 function visible(x,y,d){
  const u=floor((x-pic.x)*pic.ppm),j=floor((y-pic.y)*pic.ppm)
  if(u<0||j<0||j>=pic.img.height||u>=pic.img.width)return true
  return pic.depth[j*pic.img.width+u]<(d+.22)*512
 }
 const x=ax*ca-sa*z,y=(ax*sa+ca*z)*st-base*ct,front=visible(x,y,(ax*sa+ca*z)*ct+base*st)
 g.save();g.translate(q.x,q.y);g.scale(scale,scale)
 g.globalCompositeOperation='lighter'
 if(pic.chest){
  const cache=siteCache(v),lift=cache.taken?max(0,time-cache.opened):0
  const c=pic.chest,px=c.x*ca-sa*c.z,depth=c.x*sa+ca*c.z
  const py=depth*st-(c.y+lift)*ct
  if(lift<1.6&&visible(px,py,depth*ct+(c.y+lift)*st)){
   const gold=glimmer(v.stone?cache.key:'gold'),k=(1-lift/1.6)*(.74+.22*sin(t*4.15))
   g.globalAlpha=k
   g.drawImage(gold,px-.97,py-1.6,1.94,2.44)
   if(full)for(let i=0;i<18;i++){
    const phase=(time*.57+i*.618)%1,angle=t+i*2.39
    const r=.48+lift*.51,h=px+cos(angle)*r,j=py+sin(angle)*st*r-phase*ct*1.83
    const size=max(.045,.76/scale)
    g.globalAlpha=k*sin(phase*PI)
    ellipse(g,h,j,size*1.48,size*.32,v.stone?glints[cache.key][1]:'#fff5a2')
    ellipse(g,h,j,size*.32,size*2.07,'#ffffe4')
   }
  }
 }
 if(front){
  const r=1.13+.14*sin(t*4.4)+.04*sin(t*16)
  g.globalAlpha=.69;g.drawImage(flare,x-r,y-r,2*r,2*r)
  g.globalAlpha=.46;g.drawImage(flare,x-.46,y-.57,.92,.99)
 }
 if(full&&scale>8){
  const count=scale<16?9:24
  for(let i=0;i<count;i++){
   const life=t*(fire?.65:poison?.31:.24)+i*.618033
   const age=life-floor(life),a=i*2.39+age*2.6-t*.23
   const radius=fire?.27+.52*age:poison?.48+.97*age:.47+.51*age
   const lx=ax+sin(a)*radius,lz=z+cos(a)*radius
   const h=base+(fire?age*1.84:poison?age*1.25:(1-age)*1.69)+.15*sin(i+t)
   const px=lx*ca-lz*sa,forward=lx*sa+lz*ca,py=forward*st-h*ct
   if(!visible(px,py,forward*ct+h*st))continue
   const pulse=sin(age*PI),w=.01+max(.019,.5/scale)*pulse
   g.globalAlpha=.81*pulse
   if(poison){
    g.globalAlpha=.21*pulse;g.drawImage(flare,px-.56,py-.38,1.12,.76)
    g.lineWidth=w*.58;g.strokeStyle=mid;g.globalAlpha=.86*pulse
    g.beginPath();g.arc(px,py,w*2.1,0,turn);g.stroke()
    ellipse(g,px-w,py-w,w*.72,w*.72,tip)
   }else if(fire){
    ellipse(g,px,py,w,w*(2.5-age),age<.46?tip:mid,.35*sin(i+t*2))
    if(i%3===0){g.globalAlpha=.42*pulse;g.drawImage(flare,px-.22,py-.63,.44,.84)}
   }else{
    ellipse(g,px,py,w*.62,w*3.4,tip,a)
    ellipse(g,px,py,w*.56,w*2.94,tip,a+PI/2)
    if(i%2===0){g.globalAlpha=.22*pulse;g.drawImage(flare,px-.36,py-.36,.72,.72)}
   }
  }
 }
 // The small golden glints represent unclaimed spoils. The elemental
 // field remains active for other travellers after the cache is opened.
 if(!v.claimed&&front){
  const phase=.5+.5*cos(time*2.9+v.id),w=.03+.08*phase
  g.globalAlpha=.45+.55*phase
  ellipse(g,x+.29,y-.19,w,.018,'#ffec99')
  ellipse(g,x+.29,y-.19,.016,w*1.39,'#ffffdb')
 }
 g.restore()
}
export function omenLight(g,v,q,scale,time,st,ct,s){
 const active=v.omen?.until>s.time
 const field=active?v.omen:s.sites?.find(a=>a.id===v.vigil?.id)
 if(!field)return
 // A vigil hints at the element. Do not disclose a boon or curse before it ends.
 const {element}=field,positive=!active||field.positive
 const intensity=active?min(1,(field.until-s.time)*1.5):.42+.58*min(1,v.vigil.elapsed/field.duration)
 const [,mid,tip]=glints[element],flare=glimmer(element)
 const t=time+v.id*1.375
 const radius=min(.84,max(.42,v.r*1.15))
 g.save();g.translate(q.x,q.y);g.scale(scale,scale)
 g.globalCompositeOperation='lighter'
 g.globalAlpha=intensity*(.48+.1*sin(t*3))
 g.drawImage(flare,-radius*1.5,-radius*st*1.28,radius*3,radius*st*2.56)
 const n=scale<13?3:active?9:5
 for(let i=0;i<n;i++){
  const a=t*1.36+i*turn/n,age=(t*.66+i*.73)%1
  const h=positive?age:1-age
  const x=radius*sin(a),y=radius*cos(a)*st-h*(active?1.52:.89)*ct
  g.globalAlpha=intensity*sin(age*PI)
  const w=max(.025,.81/scale)
  g.drawImage(flare,x-.17,y-.16,.34,.32)
  ellipse(g,x,y,w,w*1.78,positive?tip:mid,a*.25)
 }
 g.restore()
}
