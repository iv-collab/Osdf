import {button,esc,ico} from './ui.js'
import {maps} from './world.js'
import {hostile,canFight} from './alliance.js'
import {isWall,clearance,span,width} from './walls.js'

const boxMark='<svg class="ico" viewBox="0 0 64 64" aria-hidden="true" stroke-width="4"><path d="M7 23V8h16M40 8h16v15M56 40v16H40M23 56H7V40"/><path fill="currentColor" d="M22 22l25 11-11 4-5 11Z"/></svg>'
const mapButton=(a,i,t)=>button(a,ico(i),'mapButton',t)
const pin=(a,i,t,tip)=>button(a,ico(i)+'<span>'+t+'</span>','chartPin',tip||t)

export function fieldMap(s,phone){
 const bar=phone?'':'<nav class="mapbar">'+button('base','','nameBadge','Return to manor · H').replace('<button','<button id="nameplate"')+
   mapButton('river','river','Visit next bridge · O / Riverbank · Shift + O')+mapButton('zoomOut','minus','Zoom out')+
   mapButton('zoomIn','plus','Zoom in')+mapButton('expand','fullscreen','Expand or shrink map · V')+'</nav>'
 const opener=phone?button('expand','','pMapTap','Open the battlefield map'):button('spin','↻','spin','Rotate map 45 degrees')
 const scale=[1,2,4].map(z=>'<button type="button" data-act="chartScale-'+z+'" aria-pressed="'+(z===1)+'" aria-label="Map zoom '+z+' times">'+z+'×</button>').join('')
 const keys=pin('cityView','keep','City','Show your city and keep the selection')+pin('mapFocus','target','Selection','Fit selected units in view')+
   pin('walls','wall','Gates')+pin('barracks','battle','Barracks')+pin('river','river','Bridge','Visit next bridge')+pin('waterline','river','Riverbank','Visit next riverbank')
 const hints=phone?'Tap to travel. Drag to pan the view.':'Click to travel. Drag to pan. Scroll to zoom the map.'
 return '<section class="cartography" aria-label="Battlefield map">'+bar+'<div class="pChart">'+
   '<div class="minibox"><div class="compass"><canvas id="mini" width="600" height="600" aria-label="Battlefield map"></canvas></div>'+
   button('orient','N','north',phone?'Face north':'Reset camera to north')+opener+
   '<button type="button" class="chartBox" data-act="selectbox" aria-label="Box select troops" data-tip="Box select · Drag around troops" aria-pressed="false">'+boxMark+'<span>Box select</span></button></div>'+
   '<aside class="chartTools"><header><h2>'+esc(maps[s.cfg.biome])+'</h2>'+button('expand',ico('close'),'pX','Back to battle')+'</header>'+
   '<div class="chartOptions"><div class="chartScale" role="group" aria-label="Map zoom">'+scale+'</div>'+
   button('orient','↑ N','chartNorth','Reset camera and map to north')+button('spin','↻ 45°','chartSpin','Rotate map 45 degrees')+'</div>'+
   '<p class="chartHint">'+hints+'</p>'+chartLegend()+
   '<div class="chartScroll" tabindex="0" aria-label="Map destinations"><h3>Jump to</h3><nav class="pSpots">'+keys+'</nav>'+
   '<h3>Settlements &amp; sites</h3><nav class="mapKey" aria-label="Jump to settlement"></nav></div>'+
   '<div class="chartCamera"><div><strong>Camera</strong><span class="chartReadout"></span></div>'+
   button('zoomOut',ico('minus'),'chartLens','Zoom camera out')+button('zoomIn',ico('plus'),'chartLens','Zoom camera in')+
   button('expand','View here','chartView','View this location')+'</div></aside></div></section>'
}

// Camera navigation and orders share the same inverse of the map transform.
// The crop remains fixed through a drag. Recenter it only on release or zoom.
export function chartWindow(size,scale,focus){
 const width=size/scale,edge=size-width
 return {scale,width,x:Math.min(edge,Math.max(0,focus.x-width/2)),z:Math.min(edge,Math.max(0,focus.z-width/2))}
}
export function chartPoint(canvas,e,angle,crop){
 const box=canvas.getBoundingClientRect(),c=Math.cos(angle),s=Math.sin(angle)
 const side=box.width/(Math.abs(c)+Math.abs(s))
 const dx=(e.clientX-box.left-box.width/2)/side,dz=(e.clientY-box.top-box.height/2)/side
 return {x:crop.x+(.5+dx*c+dz*s)*crop.width,z:crop.z+(.5+dz*c-dx*s)*crop.width,side:side*crop.scale}
}

export function chartGrid(ctx,size,crop){
 ctx.save()
 ctx.lineWidth=crop.width/940
 ctx.strokeStyle='#ffedbd40'
 ctx.beginPath()
 const pitch=size/(8*crop.scale)
 for(let n=pitch;n<size-.01;n+=pitch){
  ctx.moveTo(n,0);ctx.lineTo(n,size);ctx.moveTo(0,n);ctx.lineTo(size,n)
 }
 ctx.stroke()
 ctx.restore()
}

// Labels scale in screen pixels and stay upright through a 45 degree turn.
// Prefer capitals and leave space around the viewport marker.
export function chartLabels(m,s,focus,crop,angle,pixels,colors,alarms){
 const ratio=crop.width/pixels
 const font=Math.min(17,Math.max(11,Math.round(pixels*.026)))
 const bounds=[],c=Math.cos(angle),sn=Math.sin(angle)
 const project=v=>{
  const dx=(v.x-crop.x-crop.width/2)/ratio,dz=(v.z-crop.z-crop.width/2)/ratio
  return [dx*c-dz*sn,dx*sn+dz*c]
 }
 // Leave the warning symbol and halo unobscured, even at the manor.
 for(const group of alarms)for(const v of group){
  const [x,z]=project(v)
  bounds.push({x,z,w:36})
 }
 const [cx,cz]=project(focus)
 const label=(v,text,color)=>{
  if(!v)return
  const w=Math.ceil(m.measureText(text).width)+font,h=font*1.52
  const x=(v.x-crop.x)/ratio,y=(v.z-crop.z)/ratio
  const pad=angle?(w+h)*.36:0
  if(x<=2||x>=pixels-2||y<=2||y>=pixels-2)return
  const [a,b]=project(v)
  for(const off of [-1.85,1.85,-3.45,3.45]){
   const dy=off*font,left=x+dy*sn,top=y+dy*c
   if(left<pad+(angle?0:w/2)+2||left>pixels-pad-(angle?0:w/2)-2||
      top<pad+(angle?0:h/2)+2||top>pixels-pad-(angle?0:h/2)-2)continue
   if(Math.abs(a-cx)<w*.5+14&&Math.abs(b+dy-cz)<h*.5+14)continue
   if(bounds.some(t=>Math.abs(a-t.x)<(t.w+w)/2+4&&Math.abs(b+dy-t.z)<h+4))continue
   bounds.push({x:a,z:b+dy,w})
   m.save();m.translate(v.x,v.z);m.rotate(-angle);m.scale(ratio,ratio)
   m.fillStyle='#061320e8';m.strokeStyle=color;m.lineWidth=1.1
   m.fillRect(-w/2,dy-h/2,w,h);m.strokeRect(-w/2,dy-h/2,w,h)
   m.fillStyle='#fff4dc';m.fillText(text,0,dy)
   m.restore();return
  }
 }
 m.save()
 m.font='bold '+font+'px "Alegreya Sans",sans-serif';m.textAlign='center';m.textBaseline='middle'
 for(const p of s.players)if(!p.dead)label(s.map.bases[p.id],p.id?p.nation:'Home',colors[p.id])
 for(const t of s.towns)if(!t.dead)label(t,t.name,colors[t.id])
 for(const c of s.strongholds||[])if(!c.dead)label(c,c.name+(c.ruined?' · '+c.garrison.length+' left':''),colors[c.id])
 for(const v of s.villages||[])label(v,v.name+(v.capture?' · '+(v.capture.team===0?'Yours':s.players[v.capture.team].nation):v.links[0]?' +1/s':''),colors[v.id])
 m.translate(focus.x,focus.z);m.rotate(-focus.angle);m.scale(ratio,ratio)
 m.beginPath();m.moveTo(0,-11);m.lineTo(7,7);m.lineTo(0,4);m.lineTo(-7,7);m.closePath()
 m.lineWidth=2;m.strokeStyle='#08121c';m.fillStyle='#ffe9a8';m.stroke();m.fill()
 m.restore()
}

// Cache these layers with the resource map. Sample the live banks on both
// sides so lake mouths, winter ice and bridge positions agree with the field.
export function chartTerrain(m,s,ink){
 const {size,river,half,bridges}=s.map,winter=s.w.winter
 const coast=[],bands=640
 const land=m.createLinearGradient(0,0,size,size)
 const tones=winter?['#a2b3c2','#c9d1c8','#8e9ba8']:s.cfg.biome==='oasis'?['#857153','#b4925b','#8e7754']:['#536243','#818059','#415c49']
 tones.forEach((v,n)=>land.addColorStop(n/2,v))
 m.save()
 m.fillStyle=land;m.fillRect(0,0,size,size)
 const pitch=size/122
 for(let row=0;row<122;row++)for(let col=0;col<122;col++){
  const x=col*pitch,z=row*pitch
  const shade=Math.sin(col*.8+row*.7)*.011+Math.sin(col*.51-row*.29)*.013+Math.sin(col*.21-row*.13)*.031
  m.fillStyle='#192223';m.globalAlpha=Math.min(.39,Math.max(0,.085+shade+s.map.height(x,z)*.038))
  m.fillRect(x,z,pitch,pitch)
 }
 m.restore()
 for(let n=0;n<=bands;n++){
  const z=n*size/bands,x=river(z),r=half(z)
  coast.push([z,x-r,x+r])
 }
 m.save()
 m.beginPath()
 for(const [z,left] of coast)m.lineTo(left,z)
 for(let n=bands;n>=0;n--){const [z,,right]=coast[n];m.lineTo(right,z)}
 const water=m.createLinearGradient(0,0,0,size)
 water.addColorStop(0,winter?'#aacbd0':'#194758')
 water.addColorStop(.52,winter?'#cce2e5':'#275970')
 water.addColorStop(1,winter?'#a1c8e0':'#143648')
 m.fillStyle=water;m.fill()
 m.lineJoin='round'
 for(const [color,width] of [['#18291938',1.64],['#ead39c93',.72],['#fff2c485',.18]]){
  m.strokeStyle=color;m.lineWidth=width*ink;m.stroke()
 }
 m.clip()
 m.strokeStyle='#9adde65e';m.lineWidth=.11*ink;m.beginPath()
 for(const [z,l,r] of coast){
  const n=z/size*bands
  if(Math.round(n)%5)continue
  const x=l+(r-l)*(.5+Math.sin(4.385*n)*.39)
  m.moveTo(x,z);m.lineTo(x+(.56+.46*Math.cos(n))*ink,z)
 }
 m.stroke();m.restore()
 for(const z of bridges){
  const x=river(z),w=half(z)+.88
  m.fillStyle='#382718';m.fillRect(x-w,z-2.1,2*w,4.2)
  m.fillStyle='#d5bc8a';m.fillRect(x-w,z-1.82,2*w,3.64)
  m.fillStyle='#8c6c47b3'
  for(let n=x-w+.48;n<x+w;n+=.76)m.fillRect(n,z-1.82,.12,3.64)
  m.fillStyle='#614327';m.fillRect(x-w,z-1.65,w*2,.24);m.fillRect(x-w,z+1.4,w*2,.24)
 }
 const palette={wood:'#223e32',stone:'#bdbfb5',gold:'#ffd554',food:'#a4352f',iron:'#784835'}
 for(const v of s.nodes)if(v.amount>0){
  const r=v.r*ink
  m.fillStyle=palette[v.type]||'#ad8863'
  m.beginPath();m.arc(v.x,v.z,r,0,7);m.fill()
  m.fillStyle='#fff7c91e'
  m.beginPath();m.arc(v.x-.2*r,v.z-.21*r,.68*r,0,7);m.fill()
 }
}

export function chartPiece(m,u,r,ink,color){
 m.fillStyle=color;m.strokeStyle='#0c1920';m.lineWidth=.37*ink
 const x=u.x,z=u.z
 if(u.kind==='b'){
  m.fillRect(x-r,z-r,r*2,r*2)
  m.strokeRect(x-r,z-r,r*2,r*2)
  m.beginPath();m.moveTo(x-r,z+r);m.lineTo(x-r,z-r);m.lineTo(x+r,z-r);m.lineTo(x,z)
  m.fillStyle='#ffffe035';m.fill()
  m.beginPath();m.moveTo(x-r,z+r);m.lineTo(x+r,z+r);m.lineTo(x+r,z-r);m.lineTo(x,z)
  m.fillStyle='#040e244d';m.fill()
 }else{
  m.beginPath();m.arc(x,z,r*.84,0,Math.PI*2);m.fill();m.stroke()
 }
}

// Shapes are shared by the canvas and the interactive key. A raid that
// reaches the town centre must still be identifiable without colour.
const watch=[
 {title:'Attack',range:'6 s',hint:'Recent enemy strikes on your forces',color:'#ff5349',base:'#a7111a',
  badge:'M0 -12L10 -7V7L0 12L-10 7V-7Z',symbol:'M-6 -6L-3 -5L4 2L5 1L6 2L4 4L6 6L5 7L3 5L2 6L1 5L2 4L-5 -3Z M6 -6L5 -3L-2 4L-1 5L-2 6L-3 5L-5 7L-6 6L-4 4L-6 2L-5 1L-4 2L3 -5Z'},
 {title:'Wall',range:'20 m',hint:'Enemies within 20 m of a wall or gate',color:'#ffc948',base:'#a34c0c',
  badge:'M-10 -9H10V0Q10 7 0 12Q-10 7 -10 0Z',symbol:'M-6 -5H-3V-2H-1V-5H1V-2H3V-5H6V0L5 1V5H2V3A2 2 0 0 0 -2 3V5H-5V1L-6 0Z'},
 {title:'Building',range:'10 m',hint:'Enemies within 10 m of a building',color:'#ff9aff',base:'#7b257b',
  badge:'M0 -12L12 0L0 12L-12 0Z',symbol:'M-7 0L0 -6L7 0H5V5H1V1H-1V5H-5V0Z'}
]
function chartLegend(){
 return '<nav class="chartAlarms" aria-label="Enemy warnings. Choose an active warning to visit it.">'+watch.map((w,n)=>
  '<button data-act="chartAlert-'+n+'" data-tip="'+w.hint+'" disabled style="--alarm:'+w.color+'">'+
  '<svg viewBox="-14 -14 28 28" aria-hidden="true"><path fill="'+w.base+'" stroke="'+w.color+'" stroke-width="1.8" d="'+w.badge+'"/><path fill="#fff9db" d="'+w.symbol+'"/></svg>'+
  '<span>'+w.title+'<small>'+w.range+'</small></span></button>').join('')+'</nav>'
}

// Index the expanded footprint of each standing structure. A moving unit
// touches at most four grid cells, regardless of the size of the city.
export function chartThreats(s){
 const hits=[],walls=[],buildings=[],byTarget=new Set()
 for(const a of s.mapAttacks||[]){
  if(!a.team||s.time<a.at||s.time-a.at>=6)continue
  // A strike remains visible at its impact point after its source dies.
  // Stop tracking a raiding party after a peace deal.
  if(a.team<0&&!hostile(s,a.team,0)&&!s.players[a.team]?.dead){
   const source=s.index?.get(a.id),target=s.index?.get(a.target)
   if(!source||target?.team!==0||!canFight(s,source,target))continue
  }
  hits.push(a)
 }
 hits.sort((a,b)=>b.at-a.at)
 const strikes=hits.filter(a=>!byTarget.has(a.target)&&byTarget.add(a.target))
 const grid=new Map(),cell=v=>Math.floor(v/24),key=(x,z)=>x+z*65536
 for(const b of s.things){
  if(b.team!==0||b.kind!=='b'||!(b.hp>0)||b.dead||b.gone)continue
  const wall=isWall(b),range=wall?20+Math.hypot(span(b)/2,width(b)):10+b.r
  const entry={b,wall}
  for(let x=cell(b.x-range);x<=cell(b.x+range);x++)for(let z=cell(b.z-range);z<=cell(b.z+range);z++){
   const k=key(x,z)
   if(!grid.has(k))grid.set(k,[])
   grid.get(k).push(entry)
  }
 }
 for(const u of s.things){
  if(u.kind!=='u'||!u.team||!(u.hp>0)||u.dead||u.gone||u.hidden||u.embarked||!s.players[u.team]||!hostile(s,0,u.team))continue
  const r=u.r||0
  let nearWall=false,nearBuilding=false
  scan:for(let x=cell(u.x-r);x<=cell(u.x+r);x++)for(let z=cell(u.z-r);z<=cell(u.z+r);z++){
   const list=grid.get(key(x,z))
   if(!list)continue
   for(const {b,wall} of list){
    // A town's hired company may be hostile while its local guards aren't.
    if(u.team<0&&!canFight(s,u,b))continue
    if(wall){
     if(!nearWall&&clearance(b,u)<=20+r+1e-6)nearWall=true
    }else if((b.x-u.x)**2+(b.z-u.z)**2<=(10+r+b.r+1e-6)**2)nearBuilding=true
    if(nearBuilding&&nearWall)break scan
   }
  }
  if(nearWall)walls.push(u)
  if(nearBuilding)buildings.push(u)
 }
 return [strikes,walls,buildings]
}

export function chartWatch(s,root){
 const controls=Array.from(root.querySelectorAll('.chartAlarms button'))
 const icons=watch.map(w=>[new Path2D(w.badge),new Path2D(w.symbol)])
 let cached,stamp=-1,lastHit,hitCount,lastJump=[null,null,null]
 function sample(){
  const attacks=s.mapAttacks,last=attacks?.[attacks.length-1]?.at
  if(cached&&s.time>=stamp&&s.time-stamp<.25&&last===lastHit&&hitCount===attacks?.length)return cached
  cached=chartThreats(s);stamp=s.time;lastHit=last;hitCount=attacks?.length
  controls.forEach((btn,i)=>{
   const count=cached[i].length
   if(btn.dataset.count===String(count))return
   btn.dataset.count=count;btn.disabled=!count
   const label=watch[i].hint+(count?' · '+count+' · Jump to location':' · None')
   btn.dataset.tip=label;btn.setAttribute('aria-label',label)
  })
  return cached
 }
 function next(i){
  const list=sample()[i]
  if(!list?.length)return
  const index=list.findIndex(v=>(i?v.id:v.target)===lastJump[i])
  const pick=list[(index+1)%list.length]
  lastJump[i]=i?pick.id:pick.target
  return pick
 }
 function paint(m,crop,angle,pixels,large){
  const groups=sample()
  if(!groups.some(t=>t.length))return
  const extent=large?Math.min(14,Math.max(9,pixels/53)):Math.min(8,Math.max(6,pixels/19))
  const unit=crop.width/pixels,scale=extent*unit/12
  const marks=[],margin=extent*unit,spacing=2.24*margin
  // Highest priority wins if markers would obscure each other. Zooming
  // in separates individual groups without changing the warning ranges.
  for(const i of [0,2,1])for(const v of groups[i]){
   if(v.x<crop.x||v.z<crop.z||v.x>crop.x+crop.width||v.z>crop.z+crop.width)continue
   const x=Math.max(crop.x+margin,Math.min(v.x,crop.x+crop.width-margin))
   const z=Math.max(crop.z+margin,Math.min(v.z,crop.z+crop.width-margin))
   if(marks.some(t=>(t.x-x)**2+(t.z-z)**2<spacing**2))continue
   marks.push({x,z,i})
  }
  for(const {x,z,i} of marks){
   const w=watch[i],t=s.time*(i ? .7 : 1.04)%1
   m.save();m.translate(x,z);m.rotate(-angle);m.scale(scale,scale)
   m.beginPath();m.arc(0,0,13+14*t,0,2*Math.PI)
   m.globalAlpha=.92*(1-t);m.lineWidth=large?2.5:4;m.strokeStyle=w.color;m.stroke()
   m.globalAlpha=1;m.lineJoin='round'
   m.strokeStyle='#1b0b17';m.lineWidth=large?4.6:6;m.stroke(icons[i][0])
   m.fillStyle=w.base;m.fill(icons[i][0]);m.strokeStyle=w.color;m.lineWidth=2;m.stroke(icons[i][0])
   m.fillStyle='#fffbe6';m.fill(icons[i][1]);m.restore()
  }
 }
 return {next,paint,sample}
}
