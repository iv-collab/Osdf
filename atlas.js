import {vents} from './caldera.js'
import {maps,geography,spawnNodes,rand} from './world.js'
import {esc} from './ui.js'

const regions={
 valley:['Crown Valley','Guard the central crossing.','92a958','bcbd71','35919f','234829','528342','a5b958','oak'],
 highlands:['The Highlands','Scout the passes before advancing.','6a805b','adb097','4f8d9e','1e3c36','406345','94a75f','pine'],
 oasis:['Sunlit Oasis','Guard the scattered palm groves.','c09552','f1d191','2aabad','3c4828','6a8a39','b6c858','palm'],
 amber:['Amberwood','Protect your woodland flanks.','947442','d69b50','488d91','602814','b54e1e','ffbb43','oak'],
 alpine:['Frostpeak Pass','Post sentries at the bridges.','91b3c5','edf4ed','277594','173538','366057','cedbd5','fir'],
 delta:['Reedwater Delta','Hold the wide river’s bridgeheads.','588c60','a8ad67','258c99','183e35','38754f','91b967','reed'],
 steppe:['Golden Steppe','Send cavalry across open ground.','ae8c40','e8c879','539a9d','4a4829','797d38','cdba5c','scrub'],
 crag:['Crowncliff','Control the coastal paths.','87966a','d9c696','337e9d','1f4236','40683d','abc374','pine'],
 weald:['Hartwood','Watch the wooded approaches.','638247','bcc06a','367f74','1d3d22','487c40','bad659','oak'],
 sakura:['Blossom Vale','Scout the orchard paths.','719a64','babe84','4c99aa','6b3747','d27489','ffd4cc','oak']
}
const rgb=hex=>[0,2,4].map(k=>parseInt(hex.slice(k,k+2),16))
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const cache=new Map()
function surface(w,h){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 return el.getContext('2d')
}
function dot(c,color,x,y,rx,ry=rx,a=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fill()
}
function poly(c,color,...points){
 c.fillStyle=color;c.beginPath()
 for(let n=0;n<points.length;n+=2)c.lineTo(points[n],points[n+1])
 c.closePath();c.fill()
}
function brush(r,p,index){
 const c=surface(60,74),[shade,leaf,light]=p.slice(5,8).map(x=>'#'+x),kind=p[8]
 const pine=kind==='fir'||kind==='pine'
 c.translate(28,57)
 dot(c,'#18241aa0',8,2,20,7,.17)
 dot(c,'#212011a8',4,1,13,4)
 c.fillStyle='#59422a';c.fillRect(-2,-24,5,26)
 if(pine){
  for(let i=0;i<5;i++){
   const h=-6-i*8,a=19-i*3
   poly(c,shade,-a,h,1,h-18,a,h+2,1,h+6)
   poly(c,leaf,-a,h,1,h-18,3,h+2)
   poly(c,light,-a,h,1,h-18,0,h-7,-a*.45,h-7)
  }
 }else if(kind==='palm'){
  for(let i=0;i<9;i++){
   const a=i/9*Math.PI*2,x=Math.cos(a)*25,y=Math.sin(a)*19
   poly(c,shade,0,-26,x*.5-5,-35+y*.4,x,-23+y,x*.5+4,-34+y*.4)
   poly(c,i%3?leaf:light,0,-27,x*.5-5,-36+y*.4,x,-24+y,x*.56,-32+y*.4)
  }
 }else{
  const deep=index===0?shade:leaf,hi=index===1?leaf:light
  dot(c,shade,0,-18,20,17)
  for(let k=0;k<23;k++){
   let x=r()*28-14,y=-32+r()*22
   dot(c,y>-19||x>9?shade:deep,x,y,5+r()*6)
  }
  for(let k=0;k<24;k++){
   let x=r()*28-17,y=-36+r()*19
   dot(c,r()>.36?deep:hi,x,y,2+r()*5,3+r()*4)
  }
  for(let k=0;k<13;k++)dot(c,light,r()*24-17,-41+r()*18,1+r()*2)
 }
 return c.canvas
}
// Samples of the playable heightfield with a fine, seeded watercolour grain.
// The relief is illuminated from the upper left and inked along the banks.
function relief(c,map,key,p,r){
 const w=273,h=157,s=map.size,H=new Float32Array(w*h),cloud=new Float32Array(w*h)
 const floor=rgb(p[2]),top=rgb(p[3]),water=rgb(p[4]),shoal=blend(water,[227,242,196],.52)
 for(let z=0,i=0;z<h;z++)for(let x=0;x<w;x++,i++)H[i]=map.height(s*x/w,s*z/h)
 for(let q=1;q<=32;q*=2){
  const n=Math.ceil(w/q)+1,vals=Float32Array.from({length:n*(Math.ceil(h/q)+1)},()=>r()-.5)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=Math.floor(x/q)+Math.floor(y/q)*n,u=(x%q)/q,v=(y%q)/q
   cloud[x+y*w]+=((vals[k]*(1-u)+vals[k+1]*u)*(1-v)+(vals[k+n]*(1-u)+vals[k+n+1]*u)*v)*(.65+.09*Math.sqrt(q))
  }
 }
 const temp=surface(w,h),data=temp.createImageData(w,h),pixels=data.data
 for(let y=0;y<h;y++){
  const z=s*y/h,river=map.river(z),half=map.half(z)
  for(let x=0;x<w;x++){
   const i=x+y*w,grain=cloud[i],level=H[i],bank=Math.abs(s*x/w-river)-half+grain*.36
   const rise=H[Math.min(w*h-1,i+w+1)]-H[Math.max(0,i-w-1)]
   let shade=Math.max(.56,Math.min(1.38,1+.73*rise/map.mapScale+grain*.108)),a=floor,b=top,t=Math.min(1,Math.max(0,.27+level*.144+grain*.27))
   if(bank<0){
    a=water;b=shoal;t=Math.pow(Math.max(0,1+bank/half),3)
    shade=.72+.27*t+grain*.12
    if(bank>-.51)shade=1.36
   }else if(bank<1.38){
    a=top;b=shoal;t=.35;shade=bank<.66?.72:1.04
   }else if(bank<5&&key==='oasis'){a=[124,139,71];t=bank/5}
   if(bank>=0&&level>2.66&&['highlands','alpine'].includes(key)){
    a=key==='alpine'?[94,111,125]:[113,105,87];b=key==='alpine'?[246,249,251]:[205,195,166]
    t=Math.min(1,(level-2.66)*.37+Math.abs(grain)*.19)
   }
   for(let j=0;j<3;j++)pixels[4*i+j]=(a[j]+(b[j]-a[j])*t)*shade
   pixels[4*i+3]=255
  }
 }
 temp.putImageData(data,0,0)
 c.drawImage(temp.canvas,0,0,s,s)
}
function mountain(c,x,y,u,ice){
 c.save();c.translate(x,y);c.scale(u,u)
 dot(c,'#372f262b',1.8,1,8,2)
 poly(c,ice?'#53677b':'#6c685b',-7,1,-1,-10,2,-6,3,-7,8,1,3,3)
 poly(c,ice?'#a6bac7':'#bdac8f',-8,2,-1,-10,0,-5,-3,-1,-1,-2)
 poly(c,ice?'#fbf8eb':'#e0d1b3',-5,-3,-1,-10,2,-6,3,-7,5,-3,3,-5,2,-4,-1,-7,-2,-4,-2,-6)
 poly(c,ice?'#dce4e4':'#cdb89d',-1,-9,-.6,-5,-4,1,-1,-5)
 c.restore()
}
function fort(c,x,y,ally){
 c.save();c.translate(x,y);c.scale(.79,1.31)
 const coat=ally?'#245ba3':'#a02d21',gold='#ffd994'
 c.shadowColor='#120b05dc';c.shadowBlur=5;c.shadowOffsetY=1
 poly(c,'#25160e',-5,-4.8,0,-6,5,-4.8,5,1.4,3.8,4,0,6.7,-3.8,4,-5,1)
 c.shadowColor='transparent'
 poly(c,gold,-4.6,-4.46,0,-5.56,4.6,-4.46,4.6,1,3.44,3.7,0,6.14,-3.44,3.7,-4.6,1)
 poly(c,coat,-4,-4,0,-4.94,4,-4,4,.9,3,3.3,0,5.42,-3,3.3,-4,.9)
 poly(c,'#fff2c9',-2.52,2,-2.52,-2,-1.62,-2,-1.62,-1,-.75,-1,-.75,-2.76,.75,-2.76,.75,-1,1.62,-1,1.62,-2,2.52,-2,2.52,2,.63,2,.63,.24,0,-.19,-.63,.24,-.63,2)
 c.restore()
}
function paint(canvas,cfg,key,w){
 const tag=[key,w,cfg.seed,cfg.foes,cfg.defences,cfg.mapScale,cfg.volcanoLayout,cfg.volcanoCount,cfg.waterLayout,cfg.era].join('.'),p=regions[key]||regions.valley
 canvas.width=w;canvas.height=Math.round(w*.575)
 const c=canvas.getContext('2d',{alpha:false})
 if(cache.has(tag)){c.drawImage(cache.get(tag),0,0);return}
 const map=geography({...cfg,biome:key}),s=map.size,r=rand((map.seed||574)+key.charCodeAt(0)*193+key.length*277)
 c.scale(w/s,canvas.height/s)
 relief(c,map,key,p,r)
 const brushes=[0,1,2,3,4].map(i=>brush(r,p,i))
 for(let i=0;i<2600;i++){
  const y=r()*s,x=r()*s,d=Math.abs(x-map.river(y))-map.half(y)
  if(d<-.45){
   if(r()<.7)dot(c,'#cef7ed4f',x,y,r()*1.14+.15,.085)
  }else if(d<2.8&&key==='delta'){
   const a=r()*2.49+.94
   poly(c,r()<.5?'#bdb946':'#525824',x-.46,y,x-.19,y-a,x+.13,y,x+.59,y-a*.88,x+.31,y+.36)
  }else if(d>2)dot(c,r()<.5?'#fff8bc20':'#48341716',x,y,.17+r()*.68,.09+r()*.36)
 }
 const peaks=key==='alpine'||key==='highlands'
 if(peaks)for(let y=0;y<s+3;y+=3.8)for(let x=1;x<s;x+=4.2){
  const l=map.height(x,y)
  if(l>2.95&&r()>.39)mountain(c,x+r()*3,y,Math.min(1.6,l*.231),key==='alpine')
 }
 c.lineCap='round'
 for(const [a,b,size] of map.routes||[]){
  c.beginPath();c.moveTo(a.x,a.z);c.lineTo(b.x,b.z)
  c.strokeStyle='#6b441a50';c.lineWidth=size*1.52;c.stroke()
  c.strokeStyle='#f0ce929e';c.lineWidth=size*.92;c.stroke()
 }
 const nodes=spawnNodes(map).sort((a,b)=>a.z-b.z)
 for(const node of nodes){
  const {x,z,type}=node
  if(type==='wood'){
   const a=(1.97+r()*2.2)*Math.sqrt(map.mapScale)*(key==='steppe'?.67:key==='delta'?.8:key==='amber'?1.26:1)
   c.drawImage(brushes[Math.floor(r()*5)],x-a*.47,z-a*1.41,a,a*1.83)
  }else if(type!=='food'){
   const rock=type==='gold'?'#f2c56f':type==='iron'?'#6a6057':'#d2c9a8'
   dot(c,'#34292185',x+.37,z+.21,1.3,1)
   poly(c,rock,x-.88,z+.39,x-.24,z-1.6,x+.67,z-.92,x+1,z+.41)
  }
 }
 for(const z of map.bridges){
  const x=map.river(z),a=map.half(z)+2.21
  c.fillStyle='#34251b';c.fillRect(x-a,z-2.13,2*a,4.99)
  c.fillStyle='#916038';c.fillRect(x-a,z-1.68,2*a,3.65)
  for(let i=-a;i<a-.4;i+=1.07){
   c.fillStyle=r()<.5?'#ebbf80':'#d8a364';c.fillRect(x+i,z-1.46,.92,3.25)
  }
  for(const d of [-1,1]){
   c.fillStyle='#f8dca8';c.fillRect(x-a,z+d*1.96-.19,2*a,.47)
   for(let k=-1;k<=1;k++)dot(c,'#4e3729',x+(a-.41)*k,z+d*1.93,.48,.74)
  }
 }
 const factor=map.mapScale
 const edge=c.createRadialGradient(s/2,s/2,36*factor,s/2,s/2,99*factor)
 edge.addColorStop(0,'#00000000');edge.addColorStop(.64,'#21170525');edge.addColorStop(1,'#0c090586')
 c.fillStyle=edge;c.fillRect(0,0,s,s)
 c.save();c.scale(factor,factor)
 map.bases.forEach(({x,z},i)=>fort(c,x/factor,z/factor,i===0))
 for(const v of vents(map)){
  c.save()
  const x=v.x/factor,z=v.z/factor
  c.translate(x,z-(factor>=10?6.7:2));c.scale(.93,1.52)
  dot(c,'#472d20bf',0,2,6,2)
  poly(c,'#221818',-6,2,-2,-5,2,-5,6,2)
  poly(c,'#f16928',-5,2,-2,-5,2,-5,4,0,1,-2,0,1,-1,-2)
  dot(c,'#ffe19a',0,-5,2.2,.9)
  for(let i=0;i<3;i++)dot(c,'#2a252592',i*.66,-7-i*1.35,1+i*.36,1.25)
  c.restore()
 }
 c.restore()
 if(cache.size>=10)cache.delete(cache.keys().next().value)
 const copy=surface(canvas.width,canvas.height)
 copy.drawImage(canvas,0,0)
 cache.set(tag,copy.canvas)
}

const compass='<svg class="atRose" aria-hidden="true" viewBox="-30 -30 60 60"><circle r="19" fill="none" stroke="currentColor"/><circle r="15" fill="none" stroke="currentColor" opacity=".5"/>'+Array.from({length:8},(_,n)=>'<g transform="rotate('+n*45+') scale('+(n%2?.59:1)+')"><path d="M0 -28 L5 -4 L0 0 Z" fill="currentColor"/><path d="M0 -28 L-5 -4 L0 0 Z" fill="#806343"/></g>').join('')+'<circle r="3" fill="#fff1c5"/></svg>'
export function openAtlas(veil,cfg,confirm,cancel){
 const old=document.activeElement,root=document.createElement('section')
 root.className='atStudio';root.tabIndex=-1;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Choose your battlefield')
 const keys=Object.keys(maps)
 let selected=keys.includes(cfg.biome)?cfg.biome:keys[0]
 root.innerHTML='<div class="atPage"><header><div class="atOrnament"><i></i>'+compass+'<i></i></div><h1>Choose your battlefield</h1></header>'+
 '<div class="atMaps" role="radiogroup" aria-label="Battlefields">'+keys.map(key=>'<button type="button" class="atCard" role="radio" data-at="'+esc(key)+'"><canvas aria-hidden="true"></canvas><span class="atCaption"><strong>'+esc(maps[key])+'</strong><span>'+esc(regions[key]?.[1]||'Secure the three crossings.')+'</span></span><i aria-hidden="true"></i></button>').join('')+'</div>'+
 '<footer><button class="atBack" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5l-7 7 7 7M2 12h20"/></svg>Back</button>'+
 '<div class="atKey"><span><i></i>Your stronghold</span>'+(cfg.foes?'<span><i></i>Rival stronghold'+(cfg.foes>1?'s':'')+'</span>':'')+'<span><b></b>Bridge</span>'+((cfg.volcanoCount??(cfg.mapScale>=3?1:0))?'<span class="volKey">Volcano</span>':'')+'</div>'+
 '<button type="button" class="primary atConfirm"><i class="jewel"></i>Confirm map<i class="jewel end"></i></button></footer></div>'
 veil.replaceChildren(root)
 const group=root.querySelector('.atMaps'),cards=[...group.children],back=root.querySelector('.atBack'),apply=root.querySelector('.atConfirm')
 function update(key,focus){
  selected=key
  for(const card of cards){
   const on=card.dataset.at===key
   card.setAttribute('aria-checked',on);card.tabIndex=on?0:-1
   if(focus&&on)card.focus()
  }
  apply.title='Choose '+maps[key]
 }
 update(selected)
 const width=Math.min(1080,Math.max(474,Math.round(cards[0].clientWidth*Math.min(2.5,devicePixelRatio*1.35))))
 let idx=0,frame
 function draw(){
  const start=performance.now()
  do{paint(cards[idx].firstChild,cfg,keys[idx],width);idx++}while(idx<cards.length&&performance.now()-start<13)
  if(idx<cards.length)frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
 group.onclick=e=>{const card=e.target.closest('.atCard');if(card)update(card.dataset.at)}
 back.onclick=()=>cancel();apply.onclick=()=>confirm(selected)
 root.onkeydown=e=>{
  const columns=getComputedStyle(group).gridTemplateColumns.split(' ').length
  const delta={ArrowDown:columns,ArrowUp:-columns,ArrowRight:1,ArrowLeft:-1}[e.key]
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel()}
  else if(delta){e.preventDefault();update(keys[(keys.indexOf(selected)+delta+keys.length)%keys.length],true)}
  else if(e.key==='Enter'&&e.target!==back&&e.target!==apply){e.preventDefault();confirm(selected)}
  else if(e.key==='Tab'){
   const first=cards[keys.indexOf(selected)]
   if(e.shiftKey&&(e.target===first||e.target===root)){e.preventDefault();apply.focus()}
   else if(!e.shiftKey&&e.target===apply){e.preventDefault();first.focus()}
  }
 }
 root.focus({preventScroll:true})
 return ()=>{cancelAnimationFrame(frame);root.remove();if(old?.isConnected)old.focus({preventScroll:true})}
}
