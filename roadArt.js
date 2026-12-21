import {rand,clamp} from './world.js'
import {roadTypes} from './roads.js'
import * as T from 'three'

// Shared world-space material strips, generated lazily so maps without
// player roads allocate nothing. Each swatch repeats every eight metres.
const widths=Object.fromEntries(Object.entries(roadTypes).map(([k,v])=>[k,v.width]))
const surfaces=new Map()
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
const TAU=Math.PI*2
function swatch(type){
 if(surfaces.has(type))return surfaces.get(type)
 const road=widths[type],R=rand(37879+road*100),P=96,L=8*P,H=Math.round(road*P),margin=36,N=H+2*margin
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
 c.width=L;c.height=N
 const box=(x,y,w,h,ink)=>{g.fillStyle=ink;g.fillRect(x,y,w,h)}
 const stroke=(x,y,a,b,w,ink)=>{
  g.strokeStyle=ink;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
 }
 const pebble=(x,y,w,h,ink,angle=0)=>{
  g.fillStyle=ink;g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fill()
 }
 const tone=(r,g,b,l)=>'rgb('+Math.round(r+l)+','+Math.round(g+l)+','+Math.round(b+l*.87)+')'
 g.translate(0,margin)
 // Soft contact darkening, irregular soil, chips and gravel at each edge.
 const base=g.createLinearGradient(0,-margin,0,H+margin)
 for(const [n,k] of [[0,'#74502700'],[.065,'#49341f59'],[.11,'#44301cf2'],[.32,'#967244'],[.72,'#89643a'],[.90,'#3b2b1ef2'],[.955,'#33291b77'],[1,'#73533100']])base.addColorStop(n,k)
 box(0,-margin,L,N,base)
 for(let j=0;j<1750;j++){
  const y=R()**2*27-5,x=R()*L,z=R()<.5?H+y:-y,a=.55+R()**3*3.1
  pebble(x+1,z+1,a*1.1,a*.82,'#26190558')
  pebble(x,z,a,a*.7,R()<.43?'#ccb589ac':'#876d4bbb')
 }
 if(type==='earth'){
  const track=g.createLinearGradient(0,-5,0,H+5)
  for(const [n,k] of [[0,'#a1763f00'],[.08,'#b78755a6'],[.14,'#bd9461'],[.28,'#ddb678'],[.5,'#c89e61'],[.75,'#dfb77d'],[.90,'#b48954'],[1,'#93683900']])track.addColorStop(n,k)
  box(0,-5,L,H+10,track)
  // Two worn cart channels wander independently through the sandy centre.
  for(const side of [.237,.75]){
   const rut=x=>H*side+2.6*Math.sin(x*TAU/L+side*7)+1.55*Math.cos(x*TAU*3/L)
   for(const [dy,w,c] of [[0,31,'#fadca73b'],[-1,13,'#5835144d'],[5,3,'#fce4b382'],[-2,5,'#7750266b'],[-3,1.3,'#714b2ca1']]){
    g.beginPath();for(let x=0;x<=L;x+=4)g.lineTo(x,rut(x)+dy+.73*(R()-.5))
    g.lineWidth=w;g.strokeStyle=c;g.stroke()
   }
   for(let x=0;x<L;x+=8+R()*14){
    const y=rut(x)+11+R()*5
    pebble(x,y,3.8,2.4,'#73442653',.47)
    pebble(x+.6,y+.6,2.9,1.6,'#ebc488a0',.47)
   }
  }
  for(let k=0;k<2500;k++){
   const x=R()*L,y=R()*H,a=R()**5*3+.4
   pebble(x,y,a,.73*a,R()<.56?'#ffebc775':'#55381e58',R()*2)
  }
  for(let k=0;k<290;k++){
   const y=H*.49+(R()-.5)*25
   pebble(R()*L,y,1+R()*4,.5+R()*3,R()<.5?'#a1a04450':'#62582034')
  }
 }else if(type==='timber'){
  // Split oak corduroy, iron dogs and side stringers. Across the grain
  // shadows project onto the next plank and alternate with worn edges.
  box(0,0,L,H,'#382618')
  const board=(x,y,w,h,base)=>{
   box(x,y,w,h,tone(155,102,58,base))
   box(x,y,w,1.8,'#ffecb196');box(x,y,1.9,h,'#ffe7a987')
   box(x+w-2.8,y,2.8,h,'#51321a96');box(x,y+h-2,w,2,'#4e301d8e')
   const eye=R()*h,off=.18+R()*.64
   for(let j=0;j<w*.68;j++){
    const u=R()*w,s=R()*.75*h,m=s+(h-s)*(.1+R()*.89)
    g.lineWidth=.4+R()*1.5;g.strokeStyle=R()<.37?'#ffda9049':'#45291b66';g.beginPath()
    for(let d=s;d<m;d+=3)g.lineTo(x+u+Math.sin(d*.12)*.41+Math.sign(u-w*off)*2*Math.exp(-((d-eye)**2)/105),y+d)
    g.stroke()
   }
   if(R()<.66){pebble(x+w*off,y+eye,2.3,4.6,'#ffdc9b70');pebble(x+w*off,y+eye,1.6,4,'#402416bf')}
  }
  for(let x=0;x<L;x+=24){
   const y=R()*3
   board(x+.9,y,22.2,H-y-R()*3,R()*48-19)
  }
  for(let s of [0,H-15]){
   box(0,s,L,19,'#381d159e')
   for(let j=0;j<6;j++){
    g.save();g.translate(j*128,s+14);g.rotate(-Math.PI/2)
    board(0,1,13,126,R()*18+9);g.restore()
   }
   for(let x=12;x<L;x+=48){
    pebble(x+.6,s+8,3.1,3.1,'#392415d6');pebble(x,s+7,2.4,2.4,'#4a4941')
    pebble(x-.5,s+6,1.15,.88,'#fddcab')
   }
  }
  for(let y of [H*.24,H*.75])for(let n=0;n<75;n++)pebble(R()*L,y+R()*17-9,15+R()*39,1+R()*3,'#ffdc8c13')
 }else{
  // Offset, chamfered granite setts between two warmer limestone kerbs.
  box(0,0,L,H,'#52483b')
  function block(x,y,w,h,edge){
   const k=R()*38-18,t=R()*19-8
   const color=edge?tone(205,186,148,k):tone(157+t,154+t*.33,143-t*.25,k)
   const lines=[[x+2,y],[x+w-3,y],[x+w,y+2],[x+w-.45,y+h-2],[x+w-3,y+h],[x+2,y+h-.3],[x,y+h-2],[x,y+2]]
   g.beginPath();for(const [a,b] of lines)g.lineTo(a+R()*.95,b+R()*.95)
   g.closePath();g.fillStyle=color;g.fill()
   stroke(x+2,y+2,x+w-2,y+2,2.8,'#fff6d2a8')
   stroke(x+1,y+2,x+1,y+h-2,1.65,'#ffe6b98c')
   stroke(x+w-1,y+2,x+w-1,y+h-2,1.96,'#322b245e')
   stroke(x+2,y+h-1,x+w-2,y+h-1,2.86,'#3f382c7f')
   for(let j=0;j<12;j++)pebble(x+R()*w,y+R()*h,.4+R()*1.6,.3+R(),R()<.45?'#fffbd851':'#29262043')
   if(R()<.15){let X=x+w*R()*.7;stroke(X,y,X+7,y+h*.32,1,'#352f2898');stroke(X+7,y+h*.32,X+3,y+h*.5,1,'#49372380')}
  }
  const kerb=17
  for(let j=0;j<8;j++){
   const y=kerb+(H-2*kerb)*j/8,h=(H-2*kerb)/8
   let x=j%2?-23:0
   while(x<L){
    let w=34+Math.floor(R()*25)
    if(x+w>L-20)w=L-x
    block(x+.6,y+.45,w-1.6,h-1.48,false);x+=w
   }
  }
  for(let y of [0,H-kerb]){
   box(0,y,L,kerb+3,'#1d231cae')
   for(let x=0;x<L;x+=64)block(x+1,y+.7,62.2,kerb-1,true)
  }
 }
 // Multi-scale pore texture, in the same colour space on both renderers.
 const pixels=g.getImageData(0,0,L,N),d=pixels.data
 for(let y=0;y<N;y++)for(let x=0;x<L;x++){
  const n=4*(y*L+x),grain=(R()+R()-1)*31+4*Math.sin(x*TAU*16/L+Math.sin(y*.5))+5*Math.sin(y*.09+x*TAU*3/L)
  d[n]+=grain;d[n+1]+=grain;d[n+2]+=grain
  const edge=Math.min(y,N-1-y)-margin
  if(type==='earth'){
   // An unsurfaced track erodes unevenly at its edges, exposing grass.
   const a=TAU*x/L,s=y<N*.5?1:-1
   const crumble=edge+8*Math.sin(3*a+s)+5*Math.cos(8*a)+3*Math.sin(29*a-s)+(R()-.5)*17
   const blend=clamp((crumble+24)/46,0,1)
   d[n+3]*=blend*blend*(3-2*blend)
  }else if(edge<0)d[n+3]*=Math.min(1,(edge+margin)*.056)*(R()*.28+.73)
 }
 g.putImageData(pixels,0,0)
 const art={image:c,span:N/H}
 surfaces.set(type,art)
 return art
}

function route(v){
 const dx=v.b.x-v.a.x,dz=v.b.z-v.a.z,length=Math.hypot(dx,dz)
 const type=widths[v.type]?v.type:'earth',w=v.width||widths[type]
 return {x:v.a.x,z:v.a.z,width:w,length,type,c:dx/(length||1),s:dz/(length||1),
   x0:Math.min(v.a.x,v.b.x)-w,x1:Math.max(v.a.x,v.b.x)+w,z0:Math.min(v.a.z,v.b.z)-w,z1:Math.max(v.a.z,v.b.z)+w}
}

// Draw only the terrain triangles meeting the strip. Their original vertex
// positions, normals and winding survive, including steep banks and mobile
// LOD changes. The tiny polygon offset prevents z-fighting without a floating
// ribbon. The end-cap distance keeps the texture perspective-correct.
function projected(tile,paths){
 const g=tile.geometry,pos=g.attributes.position.array,norm=g.attributes.normal.array,indices=g.index.array
 const xyz=[],normal=[],st=[],ends=[]
 for(const r of paths){
  const half=r.width*.5*swatch(r.type).span,len=r.length
  for(let i=0;i<indices.length;i+=3){
   const a=3*indices[i],b=3*indices[i+1],d=3*indices[i+2]
   const x0=pos[a]-r.x,z0=pos[a+2]-r.z,x1=pos[b]-r.x,z1=pos[b+2]-r.z,x2=pos[d]-r.x,z2=pos[d+2]-r.z
   const u0=x0*r.c+z0*r.s,u1=x1*r.c+z1*r.s,u2=x2*r.c+z2*r.s
   if(Math.min(u0,u1,u2)>len+half||Math.max(u0,u1,u2)<-half)continue
   const v0=z0*r.c-x0*r.s,v1=z1*r.c-x1*r.s,v2=z2*r.c-x2*r.s
   if(Math.min(v0,v1,v2)>half||Math.max(v0,v1,v2)<-half)continue
   for(let j=i;j<i+3;j++){
    const k=indices[j]*3
    xyz.push(pos[k],pos[k+1],pos[k+2]);normal.push(norm[k],norm[k+1],norm[k+2])
    ends.push(len,r.width)
   }
   st.push(u0/8,.5+v0/(2*half),u1/8,.5+v1/(2*half),u2/8,.5+v2/(2*half))
  }
 }
 if(!xyz.length)return null
 const geo=new T.BufferGeometry()
 for(const [key,data,size] of [['position',xyz,3],['normal',normal,3],['uv',st,2],['limits',ends,2]])geo.setAttribute(key,new T.Float32BufferAttribute(data,size))
 return geo
}
function makeMaterial(type,U){
 const {image,span}=swatch(type),tex=new T.CanvasTexture(image)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.flipY=false;tex.anisotropy=4
 const mat=new T.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.22,polygonOffsetUnits:-2})
 mat.customProgramCacheKey=()=> 'madeRoad'
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{roadSpan:{value:span},roadSnow:U.uSnow,roadRain:U.uRain})
  shader.vertexShader='attribute vec2 limits; varying vec2 vEnds;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vEnds=limits;')
  shader.fragmentShader='uniform float roadSpan,roadSnow,roadRain; varying vec2 vEnds;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float d=vMapUv.x*8.;
   float h=abs(vMapUv.y-.5)*roadSpan*vEnds.y;
   float outside=length(vec2(max(0.,max(-d,d-vEnds.x)),h));
   float r=.5*vEnds.y;
   if(d<0.||d>vEnds.x)diffuseColor.a*=1.-smoothstep(r-.09,r+.14,outside);
   if(diffuseColor.a<.02 || vMapUv.y<=0. || vMapUv.y>=1.)discard;
   float snow=roadSnow*(.28+.46*smoothstep(r*.53,r+.05,h));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.80,.83),snow);
   diffuseColor.rgb*=1.-roadRain*.28;
  `)
 }
 return mat
}
function inLane(r,x,z,margin){
 const a=x-r.x,b=z-r.z,u=a*r.c+b*r.s,v=b*r.c-a*r.s
 return v*v+Math.max(0,-u,u-r.length)**2<(r.width*.5+margin)**2
}
function clearGrasses(mesh,paths){
 // A billboard is two triangles. Remove both, including the shadow pass.
 // Keep original seed geometry to permit road removal and map restoration.
 const g=mesh.geometry,ix=g.index,pts=g.attributes.position.array
 if(!g.userData.originalRoadGrass&&!paths.length)return
 const orig=g.userData.originalRoadGrass??=ix.array.slice()
 let count=0
 for(let i=0;i<orig.length;){
  const a=orig[i]*3,b=orig[i+1]*3,d=orig[i+2]*3,quad=orig[i+3]===orig[i]&&orig[i+4]===orig[i+2]
  const x=(pts[a]+pts[b]+pts[d])/3,z=(pts[a+2]+pts[b+2]+pts[d+2])/3
  const stop=i+(quad?6:3)
  if(paths.some(r=>inLane(r,x,z,.27)))i=stop
  else while(i<stop)ix.array[count++]=orig[i++]
 }
 ix.needsUpdate=true;g.setDrawRange(0,count)
}
export function roadLayer(group,U){
 const mats=new Map(),painted=new Map()
 let seen=[],routes=[]
 function remove(tile){
  const old=painted.get(tile)
  if(old){for(const m of old){tile.remove(m);m.geometry.dispose()}painted.delete(tile)}
 }
 function refresh(tile,changed){
  if(tile.name!=='Meadows'&&tile.name!=='Reeds & grasses')return
  const g=tile.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  const {min:a,max:b}=g.boundingBox
  const touches=r=>r.x1>=a.x&&r.x0<=b.x&&r.z1>=a.z&&r.z0<=b.z
  if(changed&&!changed.some(touches))return
  const paths=routes.filter(touches)
  if(tile.name==='Reeds & grasses'){clearGrasses(tile,paths);return}
  remove(tile)
  if(!paths.length)return
  const meshes=[]
  // At intersections, durable paving overlaps the older wooden or dirt road.
  for(const [j,key] of ['earth','timber','stone'].entries()){
   const batch=paths.filter(v=>v.type===key)
   if(!batch.length)continue
   const geo=projected(tile,batch)
   if(!geo)continue
   if(!mats.has(key))mats.set(key,makeMaterial(key,U))
   const mesh=new T.Mesh(geo,mats.get(key))
   mesh.name='Road · '+key;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.renderOrder=-15+j
   tile.add(mesh);meshes.push(mesh)
  }
  if(meshes.length)painted.set(tile,meshes)
 }
 const add=e=>{if(routes.length)refresh(e.child)},drop=e=>remove(e.child)
 // Streaming a distant terrain tile into the scene follows the exact same
 // code path as loading a saved map or extending the live road network.
 group.addEventListener('childadded',add)
 group.addEventListener('childremoved',drop)
 return {
  update(paths=[]){
   if(same(seen,paths))return
   const oldCount=seen.length
   const extended=paths.length>oldCount&&seen.every((road,n)=>paths[n]===road)
   seen=paths.slice();routes=seen.map(route).filter(r=>r.length>.01)
   const changed=extended?routes.slice(oldCount):null
   for(const tile of group.children)refresh(tile,changed)
  },
  dispose(){
   group.removeEventListener('childadded',add);group.removeEventListener('childremoved',drop)
   for(const tile of painted.keys())remove(tile)
   for(const mat of mats.values()){mat.map.dispose();mat.dispose()}
  }
 }
}

// Software drawing retains the same dimensions, paving hierarchy and relief.
// The parent canvas already carries the camera's affine ground transform.
export function softwareRoads(){
 let seen=[],routes=[]
 return (ctx,s,focus,scale)=>{
  const list=s.roads||[]
  if(!same(seen,list)){
   seen=list.slice();routes=seen.map(route).filter(r=>r.length>.01).sort((a,b)=>a.width-b.width)
  }
  if(!routes.length)return
  const radius=Math.hypot(innerWidth,innerHeight/Math.sin(focus.tilt))/(scale*2)+4
  for(const r of routes){
   if(r.x0>focus.x+radius||r.x1<focus.x-radius||r.z0>focus.z+radius||r.z1<focus.z-radius)continue
   const {image,span}=swatch(r.type),w=r.width*span
   const f=(focus.x-r.x)*r.c+(focus.z-r.z)*r.s
   const lo=Math.max(-1,Math.floor((f-radius)/2)),hi=Math.min(r.length+w,f+radius)
   ctx.save();ctx.translate(r.x,r.z);ctx.rotate(Math.atan2(r.s,r.c))
   // Every two metres sample the terrain once and cache the elevation.
   // The projected centre follows unit positions even on steep slopes.
   const slope=Math.cos(focus.tilt)/Math.sin(focus.tilt),sa=Math.sin(focus.angle),ca=Math.cos(focus.angle)
   const X=-(sa*r.c+ca*r.s)*slope,Y=(sa*r.s-ca*r.c)*slope
   const heights=r.heights??=[]
   const elevation=i=>heights[i+1]??=(Math.max(.02,s.map.land(r.x+i*2*r.c,r.z+i*2*r.s))-.85)
   const cap=r.width*.5+.09
   for(let j=lo;j*2<hi;j++){
    const dx=j*2,h=elevation(j),dh=(elevation(j+1)-h)/2
    ctx.save()
    ctx.transform(1+X*dh,Y*dh,0,1,X*(h-dh*dx),Y*(h-dh*dx))
    if(dx<0||dx+2>r.length){
     ctx.beginPath();ctx.roundRect(-cap,-w*.5,r.length+2*cap,w,cap);ctx.clip()
    }
    const p=((j+4)%4)*image.width/4
    ctx.drawImage(image,p,0,image.width/4,image.height,dx-.012,-w*.5,2.024,w)
    if(s.w.rain>.01){
     ctx.fillStyle='rgba(20,30,40,'+clamp(.24*s.w.rain,0,.26)+')'
     ctx.fillRect(dx,-r.width*.5,2,r.width)
    }
    ctx.restore()
   }
   ctx.restore()
  }
 }
}

// Project the planned road onto the terrain rather than a screen-space
// line. Endpoint footprints communicate width at any camera pitch.
export function drawRoadPlan(ctx,r,project,scale){
 if(!r?.a||!r.b)return
 const spec=route({...r,type:r.type||r.kind}),{x,z,c,s,length:L,width:w}=spec
 if(!Number.isFinite(L))return
 const bad=!!(r.issue||r.error),tone=bad?'#ff785f':'#ffdf84',radius=w/2
 const pt=(d,o)=>project(x+d*c-s*o,z+d*s+c*o,.04)
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round'
 function trace(points,fill,edge,weight){
  ctx.beginPath();for(const p of points)ctx.lineTo(p.x,p.y);ctx.closePath()
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  ctx.strokeStyle='#191212ba';ctx.lineWidth=weight+1.6;ctx.stroke()
  ctx.strokeStyle=edge;ctx.lineWidth=weight;ctx.stroke()
 }
 if(L>.04){
  const h=Math.min(300,Math.max(2,Math.ceil(L/.65))),poly=[]
  for(let j=0;j<=h;j++)poly.push(pt(L*j/h,radius))
  for(let j=h;j>=0;j--)poly.push(pt(L*j/h,-radius))
  trace(poly,tone+'49',tone,1.55)
  ctx.strokeStyle=tone+'bf';ctx.lineWidth=1.35;ctx.beginPath()
  const step=Math.max(.6,8/scale,L/130)
  for(let d=radius+.1;d<L-radius;d+=step){
   let a,b
   if(spec.type==='earth'){a=pt(d,0);b=pt(d+step*.5,0)}
   else {a=pt(d,-radius*.8);b=pt(d,radius*.8)}
   ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)
   if(spec.type==='stone'){const mid=pt(d,(Math.round(d/step)%2-.5)*radius*.8),end=pt(d+step,(Math.round(d/step)%2-.5)*radius*.8);ctx.moveTo(mid.x,mid.y);ctx.lineTo(end.x,end.y)}
  }
  ctx.stroke()
 }
 for(const v of L>.04?[r.a,r.b]:[r.a]){
  const p=project(v.x,v.z,.05),points=[]
  for(let i=0;i<36;i++){const a=i*TAU/36;points.push(project(v.x+radius*Math.cos(a),v.z+radius*Math.sin(a),.04))}
  trace(points,tone+'60',tone,2)
  ctx.fillStyle='#211c16';ctx.beginPath();ctx.arc(p.x,p.y,3.8,0,TAU);ctx.fill()
  ctx.fillStyle=tone;ctx.beginPath();ctx.arc(p.x,p.y,2.4,0,TAU);ctx.fill()
 }
 ctx.restore()
}
