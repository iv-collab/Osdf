import {byzantineCenter} from './byzantineCenter.js'
import {byzantineBarracks} from './byzantineBarracks.js'
import {burgh} from './burgh.js'
import * as T from 'three'
import {cityBuilding} from './cityModels.js'
import {armsShopModel} from './armsShopModel.js'
import {royalRefugeModel} from './royal-refuge-model.js'
import {vikingHall} from './vikingHall.js'
import {fjordHouse} from './fjord-houses.js'
import {charterHall} from './charterHall.js'
import {rural} from './rural.js'
import {estate} from './estate.js'
import {potatoField,potatoAnimation} from './potato-field.js'
import {westernPlan} from './west.js'
import {westBarracks} from './west-barracks.js'
import {westHomes} from './west-homes.js'
import {ukrainianKey} from './ukraine.js'
import {ukrainianCourt} from './ukraine-court.js'
import {ukrainianChurch} from './ukraine-church.js'
import {ukrainianFarm} from './ukraine-farm.js'
import {ukrainianForge} from './ukraine-forge.js'
import {buildingScale,footprint} from './scale.js'
import {towerDeck} from './tower-deck.js'
import {layStone,layClay} from './masonry.js'
import {prepareMasonryScans,masonryFinish} from './masonryScans.js'

// Shared atlas. All masonry, shingles, floor and timber are drawn locally.
// A shade at the foot of each wall and under the eaves keeps the silhouettes legible at RTS zoom.
const PL=0, ST=1, BR=2, WO=3, TI=4, SL=5, TH=6, PA=7, LO=8, CI=9, RU=10, BL=11
function atlas(){
 if(typeof document==='undefined')return null
 const a=document.createElement('canvas'),s=512
 a.width=s*4;a.height=s*3
 const g=a.getContext('2d',{willReadFrequently:true})
 let r=17
 const rand=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296)
 function c(v,alpha=1){v=v|0;return 'rgba('+v+','+v+','+v+','+alpha+')'}
 function block(x,y,w,h,t,alpha=1){g.fillStyle=c(t,alpha);g.fillRect(x,y,w,h)}
 for(let j=0;j<12;j++){
  g.save();g.translate(j%4*s,Math.floor(j/4)*s);g.beginPath();g.rect(0,0,s,s);g.clip()
  block(0,0,s,s,237)
  if(j===SL){
   // Fish-scale slate. The courses are laid from the eaves to the ridge
   // so each new row casts a dark lip onto the one below.
   const w=s/17,h=s/20
   block(0,0,s,s,88)
   for(let k=21;k>=0;k--)for(let i=-1;i<18;i++){
    const x=(i+.5*(k%2))*w,y=(k-1)*h,v=176+rand()*74
    const a=rand(),stripe=k===17||k===12&&!(i%2)||k===11&&i%2
    const rgba=stripe?[1.21,1.18,1.14]:k===16?[.76,.81,.88]:a<.08?[1.1,.9,.76]:a<.31?[.79,1,1]:[.97,.985,1]
    g.save()
    g.beginPath();g.moveTo(x+1,y);g.lineTo(x+w-1,y);g.lineTo(x+w-1,y+h)
    g.quadraticCurveTo(x+w*.5,y+h*1.94,x+1,y+h);g.closePath()
    g.fillStyle='rgb('+rgba.map(u=>Math.floor(u*v)).join(',')+')'
    g.fill();g.lineWidth=2;g.strokeStyle=c(32,.79);g.stroke();g.clip()
    const gr=g.createLinearGradient(x,y,x,y+h*1.5)
    gr.addColorStop(0,c(28,.74));gr.addColorStop(.47,c(35,.22));gr.addColorStop(.86,c(255,.22));gr.addColorStop(.96,c(54,.29))
    g.fillStyle=gr;g.fillRect(x,y,w,h*1.5)
    g.beginPath();g.moveTo(x+2,y+h-.91);g.quadraticCurveTo(x+w*.5,y+h*1.91-2,x+w-2,y+h-.91);g.strokeStyle=c(255,.74);g.lineWidth=1.5;g.stroke()
    g.restore()
   }
  }else if(j===TI){
   layClay(g,s,rand,c)
  }else if(j===ST||j===BR||j===PA||j===RU){
   layStone(g,s,rand,c,j)
  }else if(j===WO||j===LO||j===TH){
   const pitch=j===LO?36:j===TH?8:20
   for(let x=0;x<s;x+=pitch){
    block(x,0,pitch,s,206+rand()*48);block(x,0,j===TH?.5:2,s,77,j===TH?.25:.75);block(x+3,0,1.65,s,249,.75)
    if(j===LO){
     const gr=g.createLinearGradient(x,0,x+pitch,0)
     gr.addColorStop(0,c(64,.82));gr.addColorStop(.3,c(220,.15));gr.addColorStop(.75,c(255,.38));gr.addColorStop(1,c(69,.83))
     g.fillStyle=gr;g.fillRect(x,0,pitch,s)
    }
   }
   for(let i=0;i<(j===TH?6200:3600);i++)block(rand()*s,rand()*s-60,rand()*2,rand()*85,rand()<.5?255:52,.04+rand()*.27)
   if(j!==TH)for(let i=0;i<23;i++){
    const x=rand()*s,y=rand()*s
    for(let r=1;r<5;r++){
     g.beginPath();g.ellipse(x,y,1+r*1.8,3+r*5,.057*sn(i),0,TAU)
     g.strokeStyle=c(45,.5/r);g.lineWidth=r===1?4:1.4;g.stroke()
    }
   }
  }else if(j===CI){
   block(0,0,s,s,142);for(let y=0;y<s;y+=64)for(let x=0;x<s;x+=32){
    let u=x+14*Math.sin(y*.13)
    block(u,y,30,62,220+rand()*28);block(u+2,y,1,62,255)
   }
  }
  g.restore()
 }
 const z=g.getImageData(0,0,a.width,a.height),d=z.data
 for(let k=0;k<d.length;k+=4){
  const x=k/4%a.width,y=Math.floor(k/4/a.width)
  if(x>=3*s&&y>=2*s){d[k]=d[k+1]=d[k+2]=255;continue}
  const b=14*Math.sin(.035*x+Math.sin(y*.072))*Math.cos(.04*y+.8*Math.cos(x*.06))+7*Math.cos(x*.22)*Math.cos(y*.18)
  const noise=b+43*(rand()-.5)
  d[k]+=noise;d[k+1]+=noise;d[k+2]+=noise
 }
 g.putImageData(z,0,0)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
const TAU=Math.PI*2,pi=Math.PI, cs=Math.cos,sn=Math.sin
const cache=new Map(),pal=new Map()
const luminous=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
let material,activeScans=false
const breeze={value:.5}, clock={value:0}
let chimneyMaterial,fieldMaterial
function smokeSurface(){
 if(chimneyMaterial)return chimneyMaterial
 const m=new T.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide,color:0xfff9ec})
 m.forceSinglePass=true
 m.onBeforeCompile=shader=>{
  shader.uniforms.uWind=breeze;shader.uniforms.uClock=clock
  shader.vertexShader='uniform float uWind,uClock; varying vec2 puff; varying float soft; attribute vec2 smokeData;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   float alive=fract(uClock*.248+smokeData.x+.321*modelMatrix[3].x+.129*modelMatrix[3].z);
   float phase=smokeData.x*87.4+.37*uClock;
   float intensity=smokeData.y;
   float dist=length(modelMatrix[0].xyz);
   float drift=(.83+3.44*uWind)*alive*alive;
   vec3 path=vec3(drift+.18*sin(phase)*alive,3.54*alive-.052,.21*cos(phase*1.1)*alive);
   vec4 mvPosition=viewMatrix*(modelMatrix*vec4(0.,0.,0.,1.)+vec4(path*dist*intensity,0.));
   float r=.18+alive*.82;
   puff=uv*2.-1.;
   mvPosition.xy+=puff*dist*intensity*(.21+1.01*r);
   soft=pow(1.-alive,1.35)*smoothstep(0.,.09,alive)*smoothstep(.72,.99,length(modelMatrix[1].xyz)/max(.0001,dist));
   gl_Position=projectionMatrix*mvPosition;
  `)
  shader.fragmentShader='varying vec2 puff; varying float soft;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   float edge=max(0.,1.-dot(puff,puff));
   diffuseColor.a*=soft*edge*edge*.57;
  `)
 }
 chimneyMaterial=m;return m
}
const roofSnow={value:0},wetness={value:0}
function weatherSurface(shader){
 shader.uniforms.uSnow=roofSnow;shader.uniforms.uRain=wetness;shader.uniforms.uHearth=clock
 shader.vertexShader='varying vec3 vMasonry; varying float vRise;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
  #include <beginnormal_vertex>
  vMasonry=position+modelMatrix[3].xyz*vec3(.11,0.,.071);
  vRise=abs(normal.y);
 `)
 shader.fragmentShader=`
  uniform float uSnow,uRain,uHearth;
  varying vec3 vMasonry;
  varying float vRise;
  float driftCell(vec2 p){
   vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
  }
  float driftNoise(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   float a=mix(driftCell(i),driftCell(i+vec2(1.,0.)),f.x);
   float b=mix(driftCell(i+vec2(0.,1.)),driftCell(i+vec2(1.,1.)),f.x);
   return mix(a,b,f.y);
  }
 `+shader.fragmentShader
 .replace('#include <color_fragment>',`
  #include <color_fragment>
  float patina=driftNoise(vMasonry.xz*4.2+vMasonry.yy*2.7);
  float footing=1.-smoothstep(.02,.72,vMasonry.y-.37*patina);
  diffuseColor.rgb*=.94+.115*patina;
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.51,.61,.45),footing*.7);
  if(uRain>0.) diffuseColor.rgb*=1.-uRain*(.13+.14*vRise);
  if(uSnow>.001 && vRise>.21){
   vec2 drift=vMasonry.xz*1.27+vec2(.17,.39)*vMasonry.y;
   float clumps=.54*driftNoise(drift)+.29*driftNoise(drift*3.1)+.17*driftNoise(drift*16.);
   float dust=smoothstep(.04,.31,1.08*uSnow+.21*vRise-.95*clumps-.038);
   float cap=dust*smoothstep(.27,.63,vRise)*smoothstep(-.05,.26,vMasonry.y);
   vec3 frost=vec3(.69,.78,.85)*(.84+.21*clumps);
   diffuseColor.rgb=mix(diffuseColor.rgb,frost,cap*.95);
  }
 `)
 .replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  #ifdef USE_MAP
   vec2 atlasCell=floor(vMapUv*vec2(4.,3.));
   if(atlasCell.y==1. && atlasCell.x<2.)roughnessFactor*=atlasCell.x==1.?.74:.83;
   if(atlasCell.y==0. && atlasCell.x==1.)roughnessFactor*=.51;
   if(atlasCell.y==0. && atlasCell.x==3. && vColor.r>vColor.b*2.7 && vColor.g>.19)roughnessFactor*=.52;
  #endif
  roughnessFactor*=1.-.56*uRain;
 `)
 .replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  #ifdef USE_MAP
   // The unused inset of the white atlas tile stores a per-window phase.
   if(vMapUv.x>.75 && vMapUv.y<.007){
    float phase=vMapUv.x*145.+dot(vMasonry.xz,vec2(.31,.28));
    float glow=.46+.089*sin(phase+uHearth*2.7)+.043*sin(phase*.23+uHearth*8.6);
    totalEmissiveRadiance+=vec3(1.,.345,.043)*glow*(.48+.38*vColor.r);
   }
  #endif
 `)
 .replace('#include <metalnessmap_fragment>',`
  #include <metalnessmap_fragment>
  #ifdef USE_MAP
   if(atlasCell.y==0. && atlasCell.x==1.)metalnessFactor=.31;
   if(atlasCell.y==0. && atlasCell.x==3. && vColor.r>vColor.b*2.7 && vColor.g>.19)metalnessFactor=.34;
  #endif
 `)
}
function grainSurface(){
 if(fieldMaterial)return fieldMaterial
 const m=material.clone()
 m.onBeforeCompile=shader=>{
  weatherSurface(shader)
  shader.uniforms.uWind=breeze;shader.uniforms.uClock=clock
  shader.vertexShader='uniform float uWind,uClock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float waves=sin(position.x*1.07-position.z*1.52-2.67*uClock)+.69*sin(-position.x*2.7-position.z+4.4*uClock);
   transformed.x+=max(0.,position.y-.35)*(.16+.48*waves)*(.42+uWind);
  `)
 }
 fieldMaterial=m;return m
}
let cloth,clothDepth
function flutter(shader){
  shader.uniforms.uWind=breeze;shader.uniforms.uClock=clock
  shader.vertexShader='uniform float uWind,uClock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float reach=max(0.,position.x), tension=clamp(.17+uWind,0.,1.14);
   float gust=uClock*3.86+dot(modelMatrix[3].xz,vec2(.39,.17));
   tension*=.91+.09*sin(.381*gust);
   gust+=.43*sin(.27*gust);
   float ripple=6.9*reach+.66*position.y-gust;
   transformed.z=reach*(.16*sin(ripple)+.054*sin(2.07*ripple-gust*.21))*tension;
   transformed.y+=reach*(.038*cos(ripple)-.29*(1.-tension));
   transformed.x-=reach*(.07*sin(ripple)*sin(ripple)+.061*(1.-tension));
  `)
}
function clothSurface(){
 if(cloth)return cloth
 cloth=material.clone()
 cloth.onBeforeCompile=shader=>{weatherSurface(shader);flutter(shader)}
 clothDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 clothDepth.onBeforeCompile=flutter
 return cloth
}
function makeModel(item,era,nation,color,seat,keep,attachment,stones,crop,deck=0,occupied=false){
 const n=item.n, key=item.x, set=item.s, look=(re)=>re.test(n)
 const east=(set!=='asiaset'&&/Egypt|Persia|Caliphate|India/.test(nation))||set==='sahelset'
 const slav=/^(Rus|Ukraine|Russia)$/.test(nation)||set==='russet'
 const norway=nation==='Vikings'||set==='norseset'
 const asian=set==='asiaset'
 const byz=set==='byzset'||era===2&&!slav&&!norway
 const italy=!east&&!slav&&!norway&&era<=2, mud= set==='sahelset', brick=set==='centset'||byz
 const tile=era>=7?(east?'#4d978c':era===7?'#495861':'#496d71'):asian?'#4c575c':norway?'#8a693b':slav?'#a15934':east?era>=3?'#3c9898':'#c86532':era>=4?'#50637b':era===3?'#915438':'#dc623a'
 const thatch='#e5b35b', slate='#53687f',gold='#ffd163', light='#ffe7bc', stone=east?'#e1ba86':'#dfcdb1'
 const cream=east?'#f7d8a0':era===6?'#f4d8ac':'#fff1c8', clay=mud?'#dca467':'#c56847'
 const plaster=era>=7?(east?'#deae86':'#b75f43'):slav||norway?'#b97d47':brick?clay:cream, siding=era>=7?BR:slav||norway?LO:brick?BR:PL
 const base='#978774', dark='#372728', ink='#241d20',wood='#955938',oak='#c28749',metal='#47545c'
 const team=color||'#2662aa',roofMap=(t)=>t===thatch?TH:t===slate||era>=4||asian?SL:t===wood||t===oak?WO:TI
 let seed=5;for(const c of n)seed=seed*31+c.charCodeAt(0)|0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const group=new T.Group()
 let off=[0,0,0,0], p=[],uv=[],col=[]
 function local(x,y,z,angle,f){
  const tmp=off
  off=[off[0]+x*cs(off[3])+z*sn(off[3]),off[1]+y,off[2]+z*cs(off[3])-x*sn(off[3]),off[3]+angle]
  f();off=tmp
 }
 function finish(kind,x=0,y=0,z=0){
  if(!p.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
  const mesh=new T.Mesh(g,kind==='grain'?grainSurface():kind==='flag'?clothSurface():kind==='lamp'||kind==='beacon'||kind==='rune'||kind==='embers'||kind==='smithSparks'?luminous:material)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.name=kind;mesh.position.set(x,y,z);group.add(mesh)
  p=[];uv=[];col=[]
 }
 function animated(kind,x,y,z,f){
  let P=p,C=col,U=uv,O=off
  p=[];col=[];uv=[];off=[0,0,0,0]
  f();finish(kind,O[0]+x*cs(O[3])+z*sn(O[3]),O[1]+y,O[2]+z*cs(O[3])-x*sn(O[3]))
  p=P;col=C;uv=U;off=O
  return group.children[group.children.length-1]
 }
 // Face with optional texture index, two end shades and horizontal grain.
 function face(c,a,b,d,e,t=BL,q=1,r=q,turn=false){
  if(!pal.has(c))pal.set(c,new T.Color(c))
  const rgb=pal.get(c),si=sn(off[3]),co=cs(off[3])
  const scale=t===BR?2.82:t===ST?2.98:t===RU?2.85:t===TI?2.78:t===SL?3.13:3.7
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)
  let w=Math.min(1,len/scale),h=e?Math.min(1,Math.hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2])/scale):1
  let left=0,right=e?1:.5
  if((t===TI||t===SL)&&len>.04&&!turn&&Math.abs(d[1]-a[1])>.07){
   // Project the ridge into the plane of the eave. Affine UVs avoid a
   // diagonal crease through every hipped roof, even on a steep pitch.
   const D=e||d,ux=D[0]-a[0],uy=D[1]-a[1],uz=D[2]-a[2]
   const shift=(ux*dx+uy*dy+uz*dz)/(len*len)
   const end=((d[0]-a[0])*dx+(d[1]-a[1])*dy+(d[2]-a[2])*dz)/(len*len)
   if(shift>-.002&&end<1.002&&end>=shift){
    left=shift;right=end
    h=Math.min(1,Math.hypot(ux-dx*shift,uy-dy*shift,uz-dz*shift)/scale)
   }
  }
  const u=t%4,v=2-Math.floor(t/4)
  // Offset each block of limestone independently along its coursing. The
  // vertical UV stays fixed so the mortar lines meet at the corners.
  const bias=(t===ST||t===BR||t===RU)&&w<.95?(1-w)*Math.abs(sn(9.71*(a[0]+off[0])+4.31*(a[2]+off[2]))):0
  function vert(V,l,j,shade){
   p.push(off[0]+V[0]*co+V[2]*si,off[1]+V[1],off[2]+V[2]*co-V[0]*si)
   col.push(rgb.r*shade,rgb.g*shade,rgb.b*shade)
   uv.push((u+.027+.946*(turn?j*h:l*w+bias))/4,(v+.027+.946*(turn?l*w:j*h))/3)
  }
  vert(a,0,0,q);vert(b,1,0,q);vert(d,right,1,r)
  if(e){vert(a,0,0,q);vert(d,right,1,r);vert(e,left,1,r)}
 }
 function box(x,y,z,w,h,d,c,t=BL,q=.82,r=1){
  const i=x-w/2,j=x+w/2,k=z-d/2,l=z+d/2,u=y+h,turn=t===LO||t===WO&&w>h
  const A=[i,y,l],B=[j,y,l],C=[j,u,l],D=[i,u,l],E=[i,y,k],F=[j,y,k],G=[j,u,k],H=[i,u,k]
  face(c,A,B,C,D,t,q,r,turn);face(c,B,F,G,C,t,q,r,t===LO||t===WO&&d>h);face(c,F,E,H,G,t,q,r,turn);face(c,E,A,D,H,t,q,r,t===LO||t===WO&&d>h)
  face(c,D,C,G,H,t===LO?WO:t,1,1);if(y>0)face(c,A,E,F,B,t,.58)
 }
 function tube(x,y,z,r,h,R,c,t=BL,N=10,offset=0){
  const v=(a,b,Y)=>[x+sn(a)*b,Y,z+cs(a)*b]
  for(let i=0;i<N;i++){
   const a=offset+i*TAU/N,b=a+TAU/N,A=v(a,r,y),B=v(b,r,y),C=v(b,R,y+h),D=v(a,R,y+h)
   face(c,A,B,C,R?D:null,t,.71,1,t===LO)
   if(R)face(c,D,C,[x,y+h,z],null,t)
  }
 }
 function beam(a,b,w,c,d=w,t=BL){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],dist=Math.hypot(x,y,z)||1,length=Math.hypot(x,z)||1
  const u=length&&x===0&&z===0?[1,0,0]:[z/length,0,-x/length]
  const v=[y*u[2]/dist,(z*u[0]-x*u[2])/dist,-y*u[0]/dist]
  const pt=(o,i,j)=>o.map((k,l)=>k+i*u[l]*w*.5+j*v[l]*d*.5)
  let A=pt(a,-1,-1),B=pt(a,1,-1),C=pt(a,1,1),D=pt(a,-1,1),E=pt(b,-1,-1),F=pt(b,1,-1),G=pt(b,1,1),H=pt(b,-1,1)
  face(c,A,B,F,E,t);face(c,B,C,G,F,t);face(c,C,D,H,G,t);face(c,D,A,E,H,t);face(c,E,F,G,H,t);face(c,A,D,C,B,t)
 }
 function disc(x,y,z,r,c,N=10){
  for(let i=0;i<N;i++){
   let a=i*TAU/N,b=a+TAU/N
   face(c,[x,y,z],[x+r*cs(a),y+r*sn(a),z],[x+r*cs(b),y+r*sn(b),z],null)
  }
 }
 function band(x,z,y,w,d,c=stone,t=ST,h=.11){box(x,y,z,w,h,d,c,t)}
 function stairs(x,z,y,w,d,steps=4,c=stone){
  for(let i=0;i<steps;i++)box(x,-.1,z+(i+.5)*d/steps,w,.1+y*(1-i/steps),d/steps+.01,c,ST)
 }
 function pennant(x,y,z,h=1.5){
  const w=h*.82
  tube(x,y-.05,z,h*.021,h,h*.018,oak,BL,7);tube(x,y+h,z,h*.056,h*.13,0,gold,BL,6)
  animated('flag',x,y+h*.94,z,()=>{
   // Sew the emblem into the same strips as the field. Its edges now
   // follow the folds from hoist to fly as the wind changes.
   const p=(u,v)=>[u*w,(-v*.45-.065*u+.033*sn(7*u))*h,.082*sn(8.5*u)*w]
   for(let i=0;i<16;i++){
    const u=i/16,v=u+.0625
    const radius=t=>Math.max(0,.343-.343*Math.abs(t-.375)/.1875)
    const A=radius(u),B=radius(v)
    const stripe=(a,b,c,d,paint)=>face(paint,p(u,a),p(v,b),p(v,c),p(u,d),PL,.8,1.22)
    stripe(0,0,.052,.052,gold)
    stripe(.052,.052,.5-B,.5-A,team)
    if(A+B)stripe(.5-A,.5-B,.5+B,.5+A,gold)
    stripe(.5+A,.5+B,.948,.948,team)
    stripe(.948,.948,1,1,gold)
   }
  })
 }
 function crest(x,y,z,w,h){
  const k=nation,a=w*.5,b=h*.5
  const p=(u,v)=>[x+u*a,y+v*b,z]
  const line=(u,v,U,V,t=.066)=>beam(p(u,v),p(U,V),w*t,gold,.013)
  const kite=(u,v,r=.35,s=.47)=>face(gold,p(u-r,v),p(u,v+s),p(u+r,v),p(u,v-s),BL)
  if(/England|Normans/.test(k)){
   line(0,-.55,0,.61,.112);line(-.56,.214,.56,.214,.127)
   if(k==='Normans'){line(-.54,-.54,.54,.52);line(.54,-.54,-.54,.52)}
  }else if(k==='France'){
   kite(0,.248,.18,.429);kite(-.33,.16,.22,.209);kite(.33,.16,.22,.209)
   line(0,.42,0,-.36,.117);line(-.337,.116,0,-.166,.088);line(.337,.116,0,-.166,.088);line(-.412,-.19,.412,-.19,.107)
   kite(0,-.341,.14,.196)
  }else if(/Germany|Poland/.test(k)){
   kite(0,-.05,.224,.505)
   for(let i of [-1,1]){
    line(0,.039,i*.54,.5,.136)
    line(i*.56,.462,i*.509,-.156,.128)
    line(i*.314,.301,i*.279,-.325,.078)
   }
  }else if(east){
   const petals=k==='Egypt'?8:k==='India'?10:6
   for(let j=0;j<petals;j++){
    const a=TAU*j/petals
    face(gold,p(0,0),p(.21*sn(a-.64),.25*cs(a-.64)),p(.623*sn(a),.59*cs(a)),p(.21*sn(a+.64),.25*cs(a+.64)),BL)
   }
  }else if(norway){line(-.45,.54,0,-.43,.139);line(.45,.54,0,-.43,.139);kite(0,.35,.17,.26)}
  else if(slav){line(0,.58,0,-.58,.088);line(-.51,.34,.51,.34,.11);line(-.37,-.142,.37,-.142,.11);kite(0,-.376,.223,.181)}
  else kite(0,0,.53,.545)
 }
 function hanging(x,y,z,w,h){
  box(x,y-h,z,w,h,.055,team,BL,.75)
  box(x,y-.03,z,w+.14,.06,.12,oak)
  face(team,[x-w/2,y-h,z+.028],[x+w/2,y-h,z+.028],[x,y-h-w*.38,z+.028],null)
  for(let u of [-1,1])box(x+u*w*.41,y-h,z+.035,.035*w,h,.01,gold)
  crest(x,y-h*.447,z+.049,w,h)
 }
 // A semicircular lintel with individual voussoirs around the opening.
 function arch(x,y,z,w,h,trim=stone,c=ink,door=false,window=true){
  const r=w/2,Y=y+h-r,t=w*(door?.105:.128),N=door?11:7
  box(x,y,z+.01,w,h-r+.008,.08,c,door?WO:BL,.62)
  for(let s of [-1,1]){
   box(x+s*(r+.5*t),y,z+.035,t,h-r,.1,trim,ST)
   box(x+s*(r+.5*t),Y-t*.4,z+.042,t*1.6,t*.72,.15,trim)
  }
  for(let i=0;i<N;i++){
   const a=i*pi/N,b=(i+1)*pi/N,R=r+t*(i===(N-1)/2?1.55:1)
   const v=(u,k,a=.061)=>[x+k*cs(u),Y+k*sn(u),z+a]
   face(c,v(a,r),v(b,r),[x,Y,z+.061],null,door?WO:BL,.74)
   face(trim,v(a+.012,r,.086),v(a+.012,R,.086),v(b-.012,R,.086),v(b-.012,r,.086),ST,.68+rand()*.42)
  }
  if(door){
   box(x,y,z+.066,.024,h,.035,dark)
   for(let s of [-1,1]){
    for(let v of [.17,.52])box(x+s*r*.5,y+h*v,z+.07,w*.45,w*.048,.035,dark)
    disc(x+s*w*.091,y+h*.375,z+.096,w*.038,gold,7)
    if(w>.72){
     for(let v of [.192,.542])for(let u of [.12,.36,.78])disc(x+s*r*u,y+h*v-.008,z+.094,w*.012,brass,5)
     disc(x+s*w*.091,y+h*.342,z+.103,w*.046,brass,9)
     disc(x+s*w*.091,y+h*.342,z+.106,w*.027,dark,8)
    }
   }
  }else if(window){
   if(c===ink||c==='#322837'||c==='#392c2b')glazing(x,y,z+.055,w,h-r,cs(17*(x+off[0])+y+off[3])>.44)
   box(x,y-.07,z,w+3*t,.073,.18,trim);box(x,y,z+.071,.03,h*.92,.025,oak)
   box(x,Y-.05,z+.071,w,.033,.025,oak)
  }
 }
 function glazing(x,y,z,w,h,lit){
  const c=lit?'#ffb647':'#547380'
  const A=(u,v,d=0)=>[x+u*w,y+h*v,z+d]
  const first=uv.length
  face(c,A(-.47,.035),A(.47,.035),A(.47,.95),A(-.47,.95),BL,lit?1.77:.15,lit?.53:.63)
  if(lit){
   const phase=.868+.093*cs((off[0]+x)*27.12+(off[2]+z)*9.311+y*7.8)
   for(let i=first;i<uv.length;i+=2){uv[i]=phase;uv[i+1]=.0048}
  }
  for(let k of [-1,1]){
   const X=k*.253
   face(lit?'#ffd577':'#98bdba',A(X-.17,.78,.002),A(X,.914,.002),A(X+.17,.78,.002),A(X,.658,.002),BL,.33,.79)
   for(let b of [.061,.46])face(ink,[x+w*(X-.18),y+h*b,z+.003],[x+w*(X-.186),y+h*(b+.038),z+.003],[x+w*(X+.18),y+h*(b+.191),z+.003],[x+w*(X+.18),y+h*(b+.166),z+.003])
  }
 }
 function windowAt(x,y,z,w=.35,h=.55,shutters=false){
  const lit=rand()<.31
  box(x,y,z,w,h,.085,ink)
  glazing(x,y,z+.046,w,h,lit)
  for(let j of [-1,1])box(x+j*w*.49,y,z+.04,.033,h,.06,wood)
  box(x,y-.058,z+.025,w+.11,.074,.154,wood)
  box(x,y+h,z,w+.11,.075,.13,wood)
  if(shutters){
   box(x,y-.12,z+.14,w+.16,.112,.21,oak,WO)
   for(let j=-1;j<=1;j++){
    box(x+j*w*.34,y-.02,z+.19,.12,.092,.11,'#62753a')
    box(x+j*w*.34,y+.04,z+.21,.065,.078,.073,j?'#e96138':'#ffce60')
   }
  }
  if(shutters)for(let s of [-1,1]){
   box(x+s*w*.74,y,z+.017,w*.4,h,.079,oak,WO)
   for(let u of [.15,.79]){
    box(x+s*w*.74,y+h*u,z+.059,w*.38,h*.056,.021,metal)
    for(let b of [.62,.86])disc(x+s*w*b,y+h*(u+.028),z+.071,Math.min(w,h)*.029,brass,5)
   }
   for(let j of [-1,1])box(x+s*w*.74+j*w*.067,y,z+.057,w*.012,h,.005,dark)
  }
  box(x,y,z+.051,.035,h,.032,oak);box(x,y+h*.62,z+.051,w,.034,.025,oak)
 }
 function hip(x,y,z,w,d,h,c=tile,gable=.42,trim=wood,over=.17){
  const W=w/2+over,D=d/2+over,H=y+h,R=W*gable
  const A=[x-W,y,z+D],B=[x+W,y,z+D],C=[x+W,y,z-D],E=[x-W,y,z-D],L=[x-R,H,z],U=[x+R,H,z]
  const m=roofMap(c)
  if(asian){
   for(let s of [-1,1])for(let u of [-1,1]){
    beam([x+s*W*.72,y+.025,z+u*D],[x+s*(W+.203),y+.21,z+u*(D+.135)],.126,slate)
    face(slate,[x+s*W*.68,y,z+u*D],[x+s*(W+.203),y+.21,z+u*(D+.135)],[x+s*W,y,z+u*D*.69],null)
    tube(x+s*(W+.203),y+.225,z+u*(D+.135),.072,.19,0,gold,BL,5)
   }
  }
  band(x,z,y-.113,2*W,2*D,trim,WO,.138)
  face(c,A,B,U,L,m,.88,1.16);face(c,C,E,L,U,m,.88,1.16)
  face(c,B,C,U,null,m,.88,1.09);face(c,E,A,L,null,m,.88,1.09)
  const cap=c===thatch?oak:m===SL&&h>.65&&!asian?(era>=7?'#79aa9c':'#d18a58'):c
  for(const [a,b] of [[A,L],[B,U],[C,U],[E,L]])beam(a,b,.09,cap)
  if(R>0)box(x,H-.052,z,2*R+.25,.13,.14,cap,WO)
  if(h>.84&&m===SL&&w>2.42&&!asian){
   // Clipped copper gutter ends on projecting eaves.
   for(let side of [-1,1]){
    box(x,y-.075,z+side*D,2*W+.038,.058,.081,'#a46b46')
    for(let i=0;i<5;i++)box(x+(i-2)*W*.469,y-.134,z+side*(D-.014),.049,.14,.123,'#6d897e')
   }
  }
  if(h>.65)for(let s of [-1,1]){
   let v=.18
   beam([x-W*(1-v)-R*v,y+h*v,z+s*(D*(1-v)+.014)],[x+W*(1-v)+R*v,y+h*v,z+s*(D*(1-v)+.014)],.039,c===thatch?wood:c)
  }
 }
 function dome(x,y,z,r,c='#3f9f9e',golden=true){
  tube(x,y,z,r*1.045,.13,r*1.05,gold,BL,16)
  for(let i=0;i<5;i++){
   let a=i*pi/10,b=a+pi/10
   tube(x,y+.13+r*sn(a),z,cs(a)*r,r*(sn(b)-sn(a)),cs(b)*r,c,CI,16)
  }
  if(r>.54){
   // Meridional ribs follow the same five profiles as the domed shell.
   for(let j=0;j<8;j++){
    const a=TAU*j/8
    const V=k=>[x+sn(a)*(r+.014)*cs(k*pi/10),y+.136+(r+.013)*sn(k*pi/10),z+cs(a)*(r+.014)*cs(k*pi/10)]
    for(let k=0;k<5;k++)beam(V(k),V(k+1),.027,c===gold?'#b97c42':'#dcaf60')
   }
   tube(x,y+.098+r,z,.13,.115,.114,brass,BL,9)
  }
  if(golden)tube(x,y+.06+r,z,.098,.42,0,gold,BL,7)
 }
 function parapet(x,y,z,w,d,c=stone,t=ST){
  band(x,z,y-.19,w+.18,d+.18,c,t,.21)
  box(x,y+.002,z,w-.19,.024,d-.19,base,PA)
  for(let side of [-1,1]){
   const count=Math.ceil(w/.52),m=Math.ceil(d/.52)
   for(let i=0;i<=count;i++)box(x-w*.5+.055+(w-.11)*i/count,y,z+side*(d/2-.055),w/(count*1.67),.29,.21,c,t)
   for(let i=1;i<m;i++)box(x+side*(w/2-.055),y,z-d/2+d*i/m,.21,.29,d/(m*1.67),c,t)
  }
 }
 function smoke(x,y,z,intensity=1){
  const g=new T.BufferGeometry(),verts=[],tex=[],values=[]
  for(let i=0;i<10;i++){
   for(let j=0;j<6;j++){verts.push(0,0,0);values.push(i*.1,intensity)}
   tex.push(0,0,1,0,1,1,0,0,1,1,0,1)
  }
  g.setAttribute('smokeData',new T.Float32BufferAttribute(values,2));g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  // Geometry is positioned in the vertex shader. Do not expand the placement outline for the smoke.
  g.boundingBox=new T.Box3(new T.Vector3(-.2,-.08,-.2),new T.Vector3(.2,.15,.2))
  g.boundingSphere=new T.Sphere(new T.Vector3(0,2,0),5)
  const m=new T.Mesh(g,smokeSurface())
  m.position.set(off[0]+x*cs(off[3])+z*sn(off[3]),off[1]+y,off[2]+z*cs(off[3])-x*sn(off[3]))
  m.name='smoke'
  m.raycast=()=>{}
  group.add(m)
 }
 function chimney(x,y,z,h=1.55){
  box(x,y,z,.41,h,.48,clay,BR);box(x,y+h-.17,z,.49,.21,.55,stone,ST);box(x,y+h+.04,z,.37,.025,.41,ink);smoke(x,y+h+.052,z,.83)
 }
 function barrel(x,z,h=.63){
  tube(x,.05,z,.31*h,.47*h,.408*h,oak,WO,10)
  tube(x,.05+.47*h,z,.408*h,.53*h,.32*h,oak,WO,10)
  for(let v of [.13,.48,.844]){
   const r=h*(.422-.162*Math.abs(v-.5))
   tube(x,.05+v*h,z,r,.058*h,r,v===.48?metal:dark,BL,10)
  }
  tube(x,.05+.99*h,z,h*.341,.043*h,.34*h,wood,BL,10)
  tube(x,.05+1.033*h,z,h*.287,.007*h,.288*h,'#be874e',WO,10)
  tube(x+.12*h,.05+1.04*h,z-.055*h,h*.042,.025*h,h*.045,dark,BL,6)
 }
 function crate(x,z,s=.55,y=.05){
  box(x,y,z,s,s,s,oak,WO)
  for(let j of [0,.83])box(x,y+s*j,z,s+.055,.087,s+.055,wood)
  beam([x-s*.45,y+s*.12,z+s*.53],[x+s*.45,y+s*.9,z+s*.53],.07,wood)
 }
 function pole(x,y,z,h,c=stone,w=.23){
  tube(x,y,z,.58*w,h,.45*w,c,PL,12)
  for(let u of [0,h-.13])box(x,y+u,z,w*1.57,.14,w*1.57,c)
  if(h>1.4&&w>.145){
   tube(x,y+.13,z,w*.756,.059,w*.712,c,BL,12)
   tube(x,y+.189,z,w*.702,.052,w*.63,brass,BL,12)
   tube(x,y+h-.29,z,w*.62,.093,w*.708,c,BL,12)
   tube(x,y+h-.223,z,w*.695,.057,w*.822,gold,BL,12)
   for(let k=0;k<10;k++){
    const a=k*TAU/10,V=(t,R,Y)=>[x+w*sn(t)*R,y+Y,z+w*cs(t)*R]
    face(c,V(a,.611,.244),V(a+.231,.611,.244),V(a+.231,.51,h-.288),V(a,.51,h-.288),BL,.88,1.17)
   }
  }
 }
 function fence(x1,z1,x2,z2,h=.7,c=wood){
  const L=Math.hypot(x2-x1,z2-z1),N=Math.ceil(L/1.26)
  local(x1,0,z1,Math.atan2(z1-z2,x2-x1),()=>{
   for(let i=0;i<=N;i++)box(i*L/N,-.16,0,.115,h+.16,.12,c,WO)
   for(let i of [.25,.72])box(L*.5,h*i,0,L+.13,h*.145,.111,oak,WO)
  })
 }
 function yard(w=7,d=5,h=.66){
  for(let i of [-1,1]){
   fence(i*w/2,-d/2,i*w/2,d/2,h)
   fence(i*w/2,d/2,i,d/2,h)
  }
  fence(-w/2,-d/2,w/2,-d/2,h)
 }
 function pad(w,d,m=PA,c='#c8ad83'){
  box(0,-.43,0,w,.5,d,c,m)
 }
 // Sheet copper ribs run uninterrupted over each tier of glazed tiles.
 function fleche(x,y,z,r,h,paint=slate,N=10){
  const edge='#df9960', verdigris='#58968d'
  const ring=(a,R,Y)=>[x+r*R*sn(a),y+h*Y,z+r*R*cs(a)]
  tube(x,y-.07,z,r*.926,.076,r,edge,BL,N)
  tube(x,y,z,r,h*.14,r*.716,paint,SL,N)
  tube(x,y+.14*h,z,.732*r,h*.655,.169*r,verdigris,SL,N)
  tube(x,y+.794*h,z,r*.193,.206*h,.017*r,edge,BL,N)
  for(let i=0;i<N;i++){
   const a=i*TAU/N
   beam(ring(a,1,0),ring(a,.726,.14),.036,edge)
   beam(ring(a,.726,.14),ring(a,.171,.8),.034,i%2?edge:'#c27a49')
  }
  tube(x,y+.79*h,z,r*.207,.047,r*.207,edge,BL,N)
 }
 function turret(x,z,w,h,top='crenels',flag=false,c=stone,t=ST,round=false){
  if(round){
   const R=w*.5
   tube(x,-.25,z,R+.085,h+.25,R-.035,c,t,14)
   if(t!==LO&&w>1.17){
    tube(x,-.164,z,R+.16,h*.28,R+.066,base,RU,14)
    tube(x,h*.28-.163,z,R+.084,.136,R+.044,stone,ST,14)
    tube(x,h*.62,z,R+.015,h*.064,R+.086,light,ST,14)
    for(let i=0;i<7;i++)local(x,h*.62,z,i*TAU/7,()=>{
     box(0,-.17,R-.003,.16,.193,.153,stone,ST)
     box(0,-.066,R+.051,.207,.105,.151,light)
     box(0,-h*.273,R+.014,.067,h*.16,.033,ink)
     box(0,-h*.181,R+.022,.159,.044,.035,ink)
    })
   }
   for(let v of [.03,.68,.94])tube(x,h*v,z,R+.03,.13,R+.056,v===.68?team:c,t,14)
   for(let j=0;j<7;j++)local(x,h*.75,z,j*TAU/7,()=>box(0,0,R-.025,.105,h*.125,.061,ink))
   if(w>1.17&&t!==LO){
    // Armour bands low on the drum. Timber fighting galleries project from
    // the western towers. In the east the same ledge carries a tiled loggia.
    tube(x,h*.28-.036,z,R+.081,.174,R+.068,team,BL,14)
    tube(x,h*.28+.124,z,R+.069,.041,R+.07,brass,BL,14)
    if(top!=='crenels'){
     const eastern=top==='dome',paint=eastern?cream:'#673e2f'
     const Y=h*.765,D=R+.19,width=D*sn(pi/10)*2
     tube(x,Y-.05,z,D,.117,D,paint,eastern?ST:WO,10,-pi/10)
     tube(x,Y+.06,z,D-.063,h-Y-.092,D-.063,ink,BL,10,-pi/10)
     tube(x,h-.16,z,D,.154,D+.042,paint,eastern?ST:WO,10,-pi/10)
     tube(x,h-.033,z,D+.058,.064,D+.057,eastern?gold:brass,BL,10,-pi/10)
     for(let i=0;i<10;i++)local(x,Y,z,i*TAU/10,()=>{
      const Z=D*cs(pi/10),H=h-Y
      box(0,.039,Z,width,.218,.088,eastern?team:wood,eastern?BL:LO)
      box(0,.233,Z+.043,width,.055,.061,eastern?gold:oak)
      box(width*.492,-.008,Z-.018,.079,H,.107,paint,eastern?ST:WO)
      beam([0,-.309,Z-.179],[0,.008,Z+.017],.082,paint,.114,eastern?ST:WO)
      for(let d of [-1,1])beam([d*width*.473,.287,Z],[d*width*.271,H-.136,Z],.06,eastern?gold:oak)
     })
    }
   }
   if(top==='crenels'){
    for(let i=0;i<9;i++)local(x,h,z,i*TAU/9,()=>box(0,0,R-.05,w*.15,.27,.25,c,t))
   }else if(top==='dome')dome(x,h,z,R)
   else {
    if(t!==LO&&w>=1.15&&!east)fleche(x,h+.034,z,R+.292,w*1.065,top)
    else tube(x,h-.07,z,R+.15,w*1.1,0,top,roofMap(top),14)
    h+=w*1.04
   }
  }else{
   box(x,-.26,z,w,h+.26,w,c,t)
   band(x,z,-.11,w+.15,w+.15,base,ST,.44)
   for(let y of [.15,h*.66,h-.26])band(x,z,y,w+.12,w+.12,y===h*.66?team:light,ST,y===h*.66?.16:.108)
   for(let a=0;a<4;a++)local(x,0,z,a*pi/2,()=>{
    if(w>1.4&&t!==LO)for(let side of [-1,1]){
     box(w*.347*side,h-.587,w*.5,.146,.339,.15,base,ST)
     box(w*.347*side,h-.412,w*.5+.054,.176,.162,.178,light,ST)
    }
    for(let j of [-1,1])box(j*w*.205,h*.742,w*.5,.11,h*.132,.053,ink)
    box(0,h*.36,w*.5,.109,.42,.056,ink)
    if(w>1.82)for(let s of [-1,1])box(s*w*.44,.2,w*.5,.156,h-.58,.12,light,ST)
   })
   if(w>2.42&&t!==LO&&top!=='crenels'){
    for(let j=0;j<4;j++)local(x,0,z,j*pi/2,()=>{
     const Z=w*.5,Y=h*.685
     for(let s of [-1,1]){
      arch(s*w*.279,Y+.113,Z+.041,.329,.867,cream)
      hanging(s*w*.319,Y-.065,Z+.049,.423,.712)
     }
     box(0,h-.207,Z+.029,w+.12,.104,.11,brass)
     for(let k=-3;k<=3;k++)box(k*w*.141,h-.119,Z+.021,.107,.099,.156,wood)
     if(top!=='dome')gable(0,h+.191,Z+.113,1.016,1.21,.962,top,cream)
    })
   }
   if(top==='crenels')parapet(x,h,z,w+.095,w+.095,c,t)
   else if(top==='dome')dome(x,h,z,w*.51)
   else {hip(x,h,z,w,w,w*.84,top,0,c,.165);h+=w*.86}
  }
  if(flag)pennant(x,h-.035+(top==='dome'?w*.5+.132:0),z,w*.85+.49)
  else if(top!=='dome'&&top!=='crenels')tube(x,h-.12,z,.1,.42,0,gold,BL,5)
 }
 // Projecting, timber-framed gable. The upper window sits inside individual
 // braces, with a second layer of painted bargeboards along both roof slopes.
 function gable(x,y,z,w,h,d,roof,paint=cream){
  local(x,y,z,0,()=>{
   const W=w*.5, H=h*.46, M=roofMap(roof),timber='#60372a'
   box(0,0,-d*.5,w,H,d,paint,PL)
   box(0,-.076,-d*.5,w+.11,.099,d+.1,timber,WO)
   face(paint,[-W,H,.005],[W,H,.005],[0,h,.005],null,PL)
   box(0,H-.035,.039,w,.08,.094,timber)
   for(let s of [-1,1]){
    const a=[s*(W+.098),H-.048,.165],b=[0,h+.075,.165]
    face(roof,a,[a[0],a[1],-d-.06],[0,b[1],-d-.06],b,M,.8,1.08)
    beam(a,b,.104,timber)
    beam([a[0],a[1],.223],[0,h+.07,.223],.041,oak)
    beam([s*W,.006,.043],[s*W,H,.043],.073,timber)
    beam([s*(W-.032),.037,.04],[s*W*.52,H-.031,.04],.052,timber)
    beam([s*W*.59,H+.025,.053],[0,h*.904,.053],.051,timber)
    if(w>1.3)disc(s*W*.81,H*.36,.086,.038,gold,6)
   }
   box(0,H,.044,.067,h-H,.095,timber)
   box(0,h+.011,-d*.5,.118,.123,d+.47,roof)
   windowAt(0,H*.14,.021,w*.354,H*.67)
   disc(0,H+(h-H)*.32,.104,w*.079,gold,8)
   disc(0,H+(h-H)*.32,.113,w*.048,team,8)
  })
 }
 function lordSeat(){
  if(!east&&!slav&&!norway&&!asian&&era>=4&&era<=6)return guildManor()
  const royal=seat===2, north=norway||slav, ochre='#b17844'
  const rock=east?'#e7c591':royal?'#eee1ca':'#e0d9c9', trim=east?'#f8deb4':'#fff0d6'
  const roof=east?(royal?'#dc9f37':'#378d91'):north?(slav&&royal?'#3e7e78':'#82472e'):royal||era>3?'#3e5976':'#945334'
  const crown=nation==='France'&&!royal?slate:roof
  const frame='#603b2c', facade=north?'#a56542':cream, rm=north?LO:PL
  const X=5.07,Z=4.34, count=24, H=royal?1.26:1.04
  const rim=(a,r=0)=>[(X+r)*sn(a),(Z+r)*cs(a)]
  // An oval curtain wall follows the paved court. Leave two bays clear at the gate.
  for(let i=0;i<count;i++){
   const a=i*TAU/count,b=(i+1)*TAU/count,[x,z]=rim(a),[u,v]=rim(b)
   const L=Math.hypot(u-x,v-z)
   face('#d2b88a',[x,.052,z],[u,.052,v],[0,.052,0],null,PA)
   face(base,[x,-.44,z],[u,-.44,v],[u,.052,v],[x,.052,z],RU)
   if(i===0||i===count-1)continue
   local((x+u)*.5,0,(z+v)*.5,Math.atan2(z-v,u-x),()=>{
    if(!royal&&!east&&[4,5,11,12,18,19].includes(i)){
     box(0,-.309,0,L+.078,.669,.458,rock,ST)
     for(let k=0;k<6;k++){
      const A=((k+.5)/6-.5)*L,b=.89+.079*(k%2)
      box(A,.347,0,L/6-.014,b,.216,wood,WO)
      tube(A,.347+b,0,L*.086,.142,0,ochre,BL,5)
     }
     for(let y of [.458,1.05])box(0,y,.126,L+.072,.095,.104,frame,WO)
     return
    }
    box(0,-.31,0,L+.08,H+.31,.34,rock,ST,.5,1.03)
    box(0,-.14,.026,L+.116,.368,.468,base,RU)
    box(0,H-.131,0,L+.103,.143,.481,trim,ST)
    for(let j of [-1,1]){
     box(j*L*.25,H,0,L*.31,.302,.35,rock,ST)
     box(j*L*.25,H+.3,0,L*.325,.047,.385,trim)
    }
    if(!(i%2))box(0,.41,.178,.057,.341,.022,ink)
    if(i%3===0)box(-L*.4,-.01,.185,.156,H-.02,.171,stone,ST)
   })
  }
  // Open entrance. Each radiating stone has a front, soffit and courtyard face.
  const gateZ=4.19, ga=.704, spring=1.01, lintel=1.989
  local(0,0,gateZ,0,()=>{
   for(let s of [-1,1]){
    box(s*1.07,-.24,0,.736,lintel+.24,.88,rock,ST)
    box(s*.773,.015,.459,.157,spring,.149,trim,ST)
    box(s*1.178,.01,.418,.319,1.836,.303,stone,ST)
    hanging(s*1.17,1.804,.594,.36,.91)
    box(s*.76,spring-.092,.439,.239,.123,.209,trim)
    // Both doors swing into the courtyard, leaving the central road open.
    local(s*.663,.06,-.142,s*.137,()=>{
     box(0,0,-.294,.096,1.18,.73,wood,WO)
     for(let v of [.24,.948])box(0,v,-.289,.13,.064,.723,metal)
    })
   }
   for(let j=0;j<14;j++){
    const a=j*pi/14,b=(j+1)*pi/14
    const ring=(q,r,z)=>[cs(q)*r,spring+sn(q)*r,z]
    const cap=(q,z)=>[cs(q)*ga,lintel,z]
    for(let s of [-1,1]){
     face(rock,ring(a,ga,.44*s),ring(b,ga,.44*s),cap(b,.44*s),cap(a,.44*s),ST)
     face(j%2?trim:stone,ring(a+.005,ga,.535*s),ring(b-.005,ga,.535*s),ring(b-.005,ga+.158,.535*s),ring(a+.005,ga+.158,.535*s),ST)
    }
    face(base,ring(a,ga,.535),ring(b,ga,.535),ring(b,ga,-.535),ring(a,ga,-.535),ST)
   }
   box(0,lintel-.08,0,2.935,.18,1.063,trim,ST)
   if(royal){
    box(0,lintel+.08,0,2.75,.41,.885,team)
    for(let i=-4;i<=4;i++)disc(i*.278,lintel+.259,.46,.092,gold,4)
    if(east)parapet(0,lintel+.558,0,2.71,1.025)
    else hip(0,lintel+.5,0,2.848,.928,.745,roof,.684,frame,.121)
   }else for(let i=-2;i<=2;i++)box(i*.59,lintel+.077,0,.323,.32,.78,rock,ST)
  })
  box(0,.049,2.66,1.34,.056,4.27,'#c7aa7a',PA)
  box(0,-.08,4.85,1.546,.188,.548,base,WO)
  // Raised strip gardens have clipped hedges, flowering beds and a central walk.
  for(let s of [-1,1]){
   for(let j=0;j<3;j++){
    const x=s*(1.015+j*.487),d=2.24-.189*j
    box(x,.049,1.979,.442,.165,d,oak,WO)
    box(x,.204,1.979,.361,.088,d-.074,'#604633')
    for(let k=0;k<8;k++){
     let z=1.979+d*(k-3.5)/8,y=.252+rand()*.046
     tube(x,y,z,.132,.122,.184,j%2?'#426638':'#688239',PL,6)
     tube(x,y+.122,z,.184,.128,.071,j%2?'#79a244':'#88aa38',PL,6)
     for(let b=0;b<4;b++){
      const a=k*1.8+b*1.571,X=x+.121*cs(a),Z=z+.124*sn(a)
      face(b%2?'#a6bd57':'#598340',[x-.05,y,z],[x+.04,y,z],[X+.028,y+.23,Z],[X-.037,y+.211,Z],BL,.57,1.21)
      if(j!==1&&b%2===0)tube(X,y+.175,Z,.024,.098,.061,(k+b)%3===0?cream:j?gold:'#f14436',BL,5)
     }
    }
   }
   bouquet(2.816*s,.068,.736,s===1)
   barrel(s*3.707,.832,.627)
   if(s>0)crate(3.128,1.017,.419,.068)
   else barrel(s*3.333,.713,.561)
   cypress(2.578*s,.065,1.937,royal?1.824:1.52,.271)
   cypress(3.256*s,.065,1.449,1.21,.231)
   cypress(1.724*s,.065,3.271,.84,.186)
   // The royal enclosure adds flanking turrets and hanging standards.
   if(royal){
    turret(s*3.59,2.942,.996,1.845,east?'dome':roof,false,rock,ST,true)
    hanging(s*3.59,1.47,3.474,.416,.621)
    turret(s*3.686,-2.962,1.08,2.82,east?'dome':roof,false,rock,ST,true)
   }else{
    const x=4.879*s
    tube(x,-.193,-.17,.568,1.624,.519,rock,ST,10)
    tube(x,1.401,-.17,.586,.17,.59,trim,BL,10)
    for(let j=0;j<7;j++)box(x+.398*sn(j*TAU/7),1.558,-.17+.398*cs(j*TAU/7),.247,.271,.233,rock,ST)
   }
  }
  // A timber residence and service wing shelter the courtyard.
  for(let s of [-1,1]){
   const height=(s<0?2.492:1.84)+(royal?.377:0),w=s<0?2.44:2.156,X=s*2.39
   local(X,0,-.936,0,()=>{
    box(0,.041,0,w,.63,2.5,rock,RU)
    box(0,.665,0,w,height-.648,2.49,facade,rm)
    for(let v of [.647,height-.155])box(0,v,0,w+.123,.139,2.577,east?trim:frame,WO)
    if(!east){
     for(let j=-1;j<2;j++)box(j*(w/2-.06),.61,1.272,.119,height-.58,.113,frame)
     for(let j of [-1,1]){
      beam([w*.47*j,.72,1.268],[w*.32*j,height-.177,1.268],.081,frame)
      windowAt(w*.277*j,height-1.11,1.255,.308,.426)
     }
     hip(0,height,0,w,2.52,1.069,norway?thatch:nation==='France'?'#c96c46':roof,.735,frame,.188)
     gable(0,height-.32,1.466,1.319,1.429,1.361,crown,facade)
     for(let j of [-1,1])local(j*w*.5,0,0,j*pi*.5,()=>{
      for(let k of [-1,1])beam([k*1.17,.71,.023],[k*.368,height-.126,.023],.101,frame)
      windowAt(0,height-.839,.043,.384,.473,true)
     })
     if(s<0)chimney(-.584,height+.074,-.56,1.535)
    }else{
     for(let j of [-1,1])arch(j*w*.233,.704,1.267,.522,.927,trim)
     parapet(0,height,0,w,2.5,stone)
     dome(0,height+.075,0,.938,royal?'#299287':roof)
    }
   })
  }
  // Tall, square donjon, with an overhanging upper storey and a heraldic panel.
  const h=4.073+(royal?.696:0)+era*.053,w=royal?2.881:2.628
  local(0,0,-.953,0,()=>{
   box(0,-.12,0,w+.126,.827,w+.12,base,RU)
   box(0,.687,0,w,h-.689,w,rock,ST)
   const floor=h-1.422
   for(let y of [.643,floor-.222,h-.027])box(0,y,0,w+.267,.165,w+.267,trim,ST)
   box(0,floor-.058,0,w+.221,1.393,w+.221,royal?cream:facade,east?BR:rm)
   box(0,h-.19,0,w+.317,.191,w+.317,team)
   for(let y of [h-.199,h-.028])box(0,y,0,w+.337,.034,w+.337,brass)
   if(royal)box(0,h-.086,0,w+.364,.044,w+.364,gold)
   for(let j=0;j<4;j++)local(0,0,0,j*pi/2,()=>{
    const Z=w*.5+.132
    for(let s of [-1,1]){
     box(s*(w*.5-.103),.686,Z-.136,.235,floor-.89,.157,trim,ST)
     if(!east){
      for(let x of [.455,w*.5])box(s*x,floor-.017,Z,.118,1.302,.112,frame)
      beam([s*(w*.5-.019),floor+.031,Z],[s*.485,floor+1.236,Z],.081,frame)
     }
     arch(s*.842,floor+.204,Z+.053,.385,.814,east?light:wood)
     if(j===0)box(s*.856,1.728,Z-.106,.114,.581,.088,ink)
    }
    hanging(0,h-.143,Z+.084,.663,1.377)
   })
   const F=w*.5
   arch(0,.458,F+.018,.987,1.665,trim,wood,true)
   stairs(0,F+.047,.491,1.353,.709,4,trim)
   if(east){
    parapet(0,h+.25,0,w+.159,w+.159,rock)
    tube(0,h+.191,0,1.324,.544,1.237,stone,ST,12)
    dome(0,h+.74,0,1.32,roof)
    pennant(0,h+2.172,0,1.437)
   }else{
    const rise=royal?2.864:2.403
    hip(0,h+.221,0,w+.27,w+.27,rise,crown,north?.293:.079,frame,.144)
    tube(0,h+rise+.14,0,.196,.221,.112,brass,BL,10)
    tube(0,h+rise+.33,0,.12,.203,.052,gold,BL,8)
    for(let j=0;j<4;j++)local(0,0,0,j*pi/2,()=>{
     for(let k=-2;k<=2;k++){
      const x=k*w*.196
      box(x,floor-.415,w*.5+.056,.149,.211,.144,base,RU)
      box(x,floor-.291,w*.5+.107,.182,.119,.184,trim,ST)
     }
     if(royal||nation==='France')gable(0,h+.372,w*.5+.184,.938,1.079,1.037,crown)
     else if(!north){
      box(0,h+.232,w*.369,.561,.48,.483,trim,PL)
      for(let i=0;i<4;i++)box(0,h+.29+i*.083,w*.369+.246,.388,.058,.054,frame,WO)
      hip(0,h+.706,w*.369,.557,.586,.321,roof,.118,frame,.074)
     }
    })
    if(royal){
     for(let a of [-1,1])for(let b of [-1,1]){
      const x=a*w*.518,z=b*w*.518
      tube(x,h-.433,z,.257,1.038,.246,trim,ST,8)
      fleche(x,h+.585,z,.345,.926,roof,8)
      tube(x,h+1.443,z,.096,.289,0,gold,BL,6)
     }
     tube(0,h+rise+.12,0,.186,.335,.26,gold,BL,8)
    }
    pennant(0,h+rise+.174,0,royal?1.686:1.443)
   }
  })
 }
 // Leaded glass, with alternating colours behind a split stone lancet.
 function lancet(x,y,z,w,h,open=false){
  const apex=h-w*.69,pt=(a,b,d)=>[x+w*a,y+b,z+d]
  const flat=(colour,l,b,r,t,d)=>face(colour,pt(l,b,d),pt(r,b,d),pt(r,t,d),pt(l,t,d))
  flat('#232434',-.51,0,.51,apex,.014)
  const panes=['#3572ac','#bc443f','#e89143','#477ec2','#63397b','#61a4ad']
  for(let sign of [-1,1]){
   flat(light,.48*sign,0,.628*sign,apex,.066)
   if(!open)for(let k=0;k<4;k++){
    const c=panes[k+(sign>0?2:0)],H=apex*.25
    flat(c,sign*.074,k*H+.018,sign*.41,k*H+H-.016,.031)
   }
   const edge=(t,f)=>pt(sign*(.5-t*t*.5)*f,apex+w*(t*.89-t*t*.2)*f,.057)
   for(let j=0;j<4;j++){
    const a=j/4,b=a+.25
    face(open?'#352b2d':'#315486',edge(a,1),edge(b,1),pt(0,apex,.012),null)
    face(j===2?stone:light,edge(a,1),edge(a,1.26),edge(b,1.26),edge(b,1))
   }
  }
  flat(stone,-.046,0,.046,h*.96,.04)
  box(x,y-.07,z+.017,w*1.44,.083,.15,light,ST)
 }
 function rosette(x,y,z,r){
  const p=(a,k,v)=>[x+sn(a)*r*k,y+cs(a)*r*k,z+v]
  disc(x,y,z+.016,r,'#221f32',24)
  for(let j=0;j<12;j++){
   const a=j*pi/6,b=a+pi/6
   face(j%2?stone:light,p(a,1.08,.054),p(b,1.08,.054),p(b,.91,.054),p(a,.91,.054),ST)
   face(j%2?'#3775bd':'#c64747',p(a+.26,.21,.03),p(a+.455,.58,.03),p(a+.26,.865,.03),p(a+.066,.58,.03))
   face('#ffbf55',p(a-.12,.75,.03),p(a+.12,.75,.03),p(a,.865,.03),null)
   face('#d2b88b',p(a+.049,.24,.048),p(a-.049,.24,.048),p(a-.021,.92,.048),p(a+.021,.92,.048))
  }
  disc(x,y,z+.064,r*.255,light,12)
  disc(x,y,z+.069,r*.18,'#3b5f96',10)
  disc(x,y,z+.075,r*.11,gold,6)
 }
 function cathedral(){
  const pale='#f0e2c9',cap='#ad8766',roof='#50718a',grand=look(/Cathedral/)
  pad(5.71,7.36,PA,'#b7ac97')
  box(0,.045,-.21,4.76,.48,6.12,base,RU)
  band(0,-.21,.48,4.87,6.25,light,ST,.132)
  box(0,.61,-.22,4.5,1.58,5.98,pale,ST)
  // The arcades and upper nave have separate steep slate roofs.
  local(0,0,-.21,pi/2,()=>{
   hip(0,2.2,0,6.04,4.5,1.08,roof,.92,base,.135)
   box(0,2.435,0,5.9,1.496,2.5,pale,ST)
   band(0,0,3.8,6.05,2.65,light,ST,.186)
   hip(0,4.035,0,6.11,2.54,1.196,roof,.9,stone,.113)
  })
  // Each nave bay is tied to a stepped pier by a flying arch.
  for(let sign of [-1,1])local(0,0,-.47,sign*pi/2,()=>{
   for(let j=0;j<4;j++){
    const x=(j-1.5)*1.13
    lancet(x,.855,2.25,.456,1.035)
    lancet(x,2.982,1.25,.318,.652)
    for(let o of [-1,1])box(x+o*.279,1.524,2.28,.046,.42,.099,pale)
   }
   for(let j=0;j<5;j++){
    const x=(j-2)*1.13
    for(let [b,l,w,d] of [[.06,1.11,.337,.59],[1.16,.84,.283,.43],[2,.52,.217,.34]]){
     box(x,b,2.377,w,l,d,pale,ST)
     box(x,b+l-.079,2.387,w+.055,.087,d+.065,light,ST)
    }
    tube(x,2.52,2.375,.185,.446,.016,pale,ST,5)
    box(x,2.64,1.26,.152,1.18,.176,light,ST)
    beam([x,2.302,2.37],[x,3.496,1.26],.145,pale,.188,ST)
    beam([x,2.414,2.39],[x,3.6,1.247],.171,light,.041)
    for(let k=0;k<5;k++){
     const f=t=>[x,2.097+Math.sqrt(1-(1-t)**2)*.928,2.35-t*1.14]
     beam(f(k/5),f((k+1)/5),.122,stone,.125,ST)
    }
   }
  })
  for(let side of [-1,1]){
   local(0,0,side>0?2.798:-3.24,side>0?0:pi,()=>{
    box(0,.503,-.04,2.58,3.718,.29,pale,ST)
    face(pale,[-1.29,4.218,.108],[1.29,4.218,.108],[0,5.282,.108],null,ST)
    for(let a of [-1,1]){
     beam([a*1.35,4.191,.125],[0,5.332,.125],.119,light)
     box(a*.885,.53,.174,.208,1.256,.28,pale,ST)
     beam([a*.987,1.699,.233],[0,2.583,.233],.149,light,.113)
    }
    if(side>0)arch(0,.571,.135,1.224,1.594,light,'#683b29',true)
    else {
     for(let k=-1;k<=1;k++)lancet(k*.472,.829,.111,.323,k?1.061:1.324)
     for(let a of [-1,1]){
      lancet(a*1.692,.88,.056,.413,1.105)
      box(a*2.166,.558,.073,.198,1.66,.238,light,ST)
      tube(a*2.166,2.218,.073,.159,.411,.025,light,ST,5)
     }
    }
    rosette(0,3.385,.114,.788)
    band(0,.14,4.265,2.55,.238,light,ST,.096)
    for(let j=-2;j<3;j++)lancet(j*.256,4.486,.11,.14,.536-Math.abs(j)*.173,true)
   })
  }
  stairs(0,2.99,.612,1.847,.905,6,pale)
  // Twin belfries, narrow buttress strips, and a slate spire over the crossing.
  for(let sign of [-1,1])local(sign*1.797,0,2.356,0,()=>{
   box(0,-.36,0,1.426,.992,1.631,base,RU)
   box(0,.588,0,1.36,4.88,1.49,pale,ST)
   for(let y of [.569,2.264,3.756,5.298])band(0,0,y,1.523,1.66,light,ST,.142)
   for(let j=0;j<4;j++)local(0,0,0,j*pi/2,()=>{
    const d=j%2?.68:.745
    if(!j)arch(0,.756,d,.714,1.236,light,'#643928',true)
    if(!j||sign===(j===1?1:-1)&&j%2)lancet(0,2.692,d,.485,.775)
    for(let a of [-1,1]){
     lancet(a*.238,4.178,d,.293,.874,true)
     box(a*(j%2?.651:.609),.594,d,.118,4.859,.126,light,ST)
     for(let q=0;q<3;q++)box(a*.238,4.277+q*.134,d+.048,.215,.041,.041,cap)
    }
   })
   hip(0,5.532,0,1.27,1.422,.394,roof,.466,pale,.078)
   for(let a of [-1,1])for(let b of [-1,1]){
    box(.648*a,5.4,.727*b,.19,.365,.19,pale,ST)
    tube(.648*a,5.755,.727*b,.124,.252,.023,light,ST,5)
   }
   hanging(0,3.916,.873,.267,.589)
  })
  const rise=grand?2.427:1.75
  tube(0,4.695,-1.155,.587,.963,.446,pale,ST,8)
  for(let j=0;j<8;j++)local(0,5.182,-1.155,j*pi/4,()=>{
   box(0,0,.462,.137,.336,.043,ink)
   box(.178,0,.457,.072,.46,.111,light,ST)
  })
  fleche(0,5.64,-1.155,.659,rise,roof,8)
  box(0,5.61+rise,-1.155,.042,.503,.046,gold)
  box(0,5.94+rise,-1.155,.272,.048,.049,gold)
  for(let side of [-1,1])for(let j of [-1,0,1,2])box(2.718*side,.091,j*.898-.986,.267,.343,.836,j%2?'#4c7339':'#5a7738',PL)
 }
 function guildManor(){
  const ivory='#f9ebce',lime='#eadcc9',timber='#743f29',roof='#65738c',copperRidge='#c78258',royal=seat===2
  pad(8.42,7.46,PA,'#c9b199')
  // An open, walled service court. Wheel ruts flank the unmetalled entry.
  for(let a of [-1,1]){
   box(a*.511,.071,2.369,.137,.018,2.8,base,PA)
   local(a*4.016,0,0,a*pi/2,()=>{
    box(0,-.225,0,7.363,1.015,.3,lime,ST)
    band(0,0,.782,7.415,.394,ivory,ST,.102)
    for(let i=0;i<5;i++)box((i-2)*1.689,.02,0,.42,.992,.429,light,ST)
   })
   local(a*2.569,0,3.519,0,()=>{
    box(0,-.276,0,2.948,1.18,.337,lime,ST)
    band(0,0,.88,2.99,.44,ivory,ST,.102)
    for(let i of [-1,1]){
     box(1.411*i,.012,0,.443,1.272,.461,lime,ST)
     box(1.411*i,1.275,0,.525,.117,.554,ivory,ST)
     tube(1.411*i,1.387,0,.14,.23,.033,gold,BL,6)
    }
    for(let i=-1;i<2;i++)box(i*.866,.082,.201,.283,.76,.14,lime,ST)
   })
   hanging(a*1.168,1.254,3.784,.355,.743)
   local(1.078*a,0,3.59,-a*.174,()=>{
    box(0,.084,-.556,.096,.896,1.127,timber,WO)
    for(let u of [.22,.84])box(0,u,-.556,.134,.075,1.136,metal)
   })
  }
  box(0,.01,-3.509,8.107,.821,.33,lime,ST)
  // Half-timbered upper floor on a massive stone arcade, with through tenons.
  box(0,.058,-1.288,6.382,.46,3.636,base,RU)
  box(0,.498,-1.288,6.221,1.511,3.416,lime,ST)
  band(0,-1.288,1.981,6.607,3.692,wood,WO,.179)
  box(0,2.131,-1.288,6.535,1.636,3.631,ivory,PL)
  for(let j=0;j<4;j++)local(0,0,-1.288,j*pi/2,()=>{
   const length=j%2?3.631:6.535,D=j%2?3.265:1.817,count=j%2?3:5,L=length/count
   for(let b=0;b<=count;b++){
    const x=(b-count*.5)*L
    box(x,2.099,D,.149,1.658,.128,timber,WO)
    box(x,1.774,D-.164,.187,.219,.246,lime,ST)
    if(b===count)break
    box(x+L*.48,1.944,D-.024,.125,.178,.254,oak,WO)
    if(!(j===0&&b===2)){
     windowAt(x+L*.5,2.613,D+.012,.413,.664)
     arch(x+L*.5,.769,D-.139,.501,.896,stone,'#322837')
    }
    for(let a of [-1,1])beam([x+L*(.5+.415*a),2.174,D+.016],[x+L*(.5+.164*a),2.553,D+.016],.082,timber)
   }
   for(let u of [2.484,3.566])box(0,u,D,length+.2,.121,.145,timber,WO)
  })
  hip(0,3.768,-1.288,6.56,3.664,1.914,roof,.561,timber,.22)
  for(let a of [-1,1]){
   gable(a*1.425,3.75,.71,1.041,1.337,1.244,roof,ivory)
   local(a*1.301,3.75,-3.22,pi,()=>gable(0,0,0,.957,1.294,1.414,roof,ivory))
  }
  chimney(-2.01,4.782,-1.885,1.434)
  // The circular stair turret and the shorter guard turret have different crowns.
  for(let a of [-1,1])local(a*2.904,0,.363,0,()=>{
   const H=a>0?(royal?5.465:4.752):3.849,R=a>0?.944:.767
   tube(0,-.288,0,R+.079,H+.288,R-.074,lime,ST,12)
   for(let y of [.393,1.99,H-1.446,H-.174])tube(0,y,0,R+.042,.163,R+.106,ivory,ST,12)
   for(let k=0;k<8;k++)local(0,0,0,k*pi/4,()=>{
    box(0,H-1.684,R-.032,.175,.273,.159,light,ST)
    box(0,H-1.531,R+.015,.225,.124,.173,ivory,ST)
    arch(0,H-1.125,R-.045,.267,.646,wood,'#392c2b')
    box(0,1.017,R+.032,.087,.445,.042,ink)
   })
   tube(0,H-.29,0,R+.039,.137,R+.039,team,BL,12)
   const top=H+R*1.986
   tube(0,H,0,R+.241,R*.468,R*.81,roof,SL,12)
   tube(0,H+.465*R,0,R*.812,R*1.519,.027,roof,SL,12)
   for(let j=0;j<12;j++){
    const C=cs(j*TAU/12),S=sn(j*TAU/12)
    beam([C*(R+.237),H,S*(R+.237)],[C*R*.815,H+.465*R,S*R*.815],.045,copperRidge)
    beam([C*R*.815,H+.465*R,S*R*.815],[0,top,0],.035,copperRidge)
   }
   tube(0,top-.128,0,.122,.491,.013,gold,BL,8)
   if(a>0)pennant(0,top+.066,0,1.52)
  })
  // Central porch with a suspended bell and steep, timbered dormer.
  arch(0,.506,.483,1.096,1.435,light,'#663629',true)
  stairs(0,.513,.539,1.538,.727,4,lime)
  for(let a of [-1,1]){
   box(a*.948,.091,1.37,.166,2.34,.163,timber,WO)
   box(a*.948,.091,1.37,.306,.386,.283,lime,ST)
   beam([a*.948,1.738,1.37],[a*.46,2.263,1.37],.109,timber)
   beam([a*.948,1.702,1.37],[a*.948,2.311,.789],.113,timber)
  }
  box(0,2.303,1.37,2.133,.182,.183,timber,WO)
  hip(0,2.492,1.027,2.211,1.064,.657,roof,.591,timber,.133)
  animated('porchBell',0,2.321,1.378,()=>{
   tube(0,-.541,0,.309,.126,.213,'#b67839',BL,16)
   tube(0,-.456,0,.232,.331,.164,'#dfa04b',BL,16)
   tube(0,-.186,0,.166,.137,.085,brass,BL,12)
   tube(0,-.481,0,.286,.041,.262,gold,BL,16)
   tube(0,-.618,0,.056,.643,.057,metal,BL,7)
   oval(0,-.623,0,.081,.078,.081,brass)
  })
  gable(0,3.09,.931,1.837,2.067,1.647,roof,ivory)
  if(era<5)hanging(0,3.91,.982,.733,.813)
  else {
   const Y=3.776
   disc(0,Y,1.132,.512,'#60372a',24);disc(0,Y,1.143,.469,brass,24)
   disc(0,Y,1.152,.417,team,24)
   for(let j=0;j<12;j++){
    const a=j*pi/6
    beam([.319*sn(a),Y+.319*cs(a),1.169],[.392*sn(a),Y+.392*cs(a),1.169],.033,gold)
   }
   animated('minute',0,Y,1.186,()=>box(0,-.041,0,.034,.357,.028,light))
   animated('hour',0,Y,1.218,()=>box(0,-.041,0,.056,.258,.032,gold))
   disc(0,Y,1.251,.069,brass,10)
  }
  for(let a of [-1,1]){
   cypress(a*3.547,.084,2.592,1.562,.234)
   barrel(a*2.34,1.991,.751);barrel(a*2.888,1.854,.604)
   crate(a*2.711,2.523,.452,.093)
   bouquet(a*1.607,.076,2.743,true)
  }
 }
 function palace(){
  if(!east&&!slav&&!norway&&!asian){
   if(look(/^Cathedral$/)||era>=4&&look(/^Temple \/ Church|Hall church with spire/))return cathedral()
   if(era>=4&&era<=6&&look(/^Main building/))return guildManor()
  }
  // Fortified three-wing palace, recessed audience hall and raised loggia.
  const church=look(/Cathedral|Basilica|Church|Temple|Scholarium|Hospice|wisdom/i)
  const grand=look(/Grand Palace|Heroes|Academy|palace|Arsenal|Cathedral/i)
  const ornate=era>=5||grand,top=slav||era>=4||nation==='England'&&era===3?slate:tile
  const w=5.75,h=3.14+era*.14+(grand?.42:0),c=brick?clay:slav&&era<4||norway?oak:east?cream:stone,t=brick?BR:slav&&era<4||norway?LO:ST
  pad(7.5,5.17,PA,stone)
  box(0,-.17,-.28,6.6,.64,4.52,base,RU);band(0,-.28,.455,6.8,4.68,light,ST,.146)
  box(0,.59,-.34,w,h-.57,3.8,c,t,.56)
  for(let i of [.66,1.92,h-.25])band(0,-.34,i,w+.19,3.95,i===1.92?cream:light,ST,.14)
  band(0,-.34,h-.38,w+.16,3.93,team,BL,.14)
  for(let s of [-1,1]){
   local(w*.5*s,0,-.34,s*pi*.5,()=>{
    for(let j=-1;j<2;j++){arch(j*.88,2.24,0,.4,.8,light);windowAt(j*.88,.99,0,.38,.55)}
   })
   local(0,0,-.34+s*1.9,s===1?0:pi,()=>{
    for(let j=-2;j<3;j++){
     arch(j*1.02,2.27,0,.45,.86,light)
     if(j!==0)arch(j*1.06,.87,0,.47,.86,light)
    }
   })
  }
  if(east||byz&&church||key==='palace'||key==='theme'){
   parapet(0,h,-.33,5.72,3.76)
   tube(.1,h,-.32,1.44,.63,1.42,cream,BR,16)
   for(let j=0;j<12;j++)local(.1,h,-.32,j*TAU/12,()=>windowAt(0,.13,1.39,.18,.38))
   dome(.1,h+.58,-.32,1.49,era>=5||nation==='India'?gold:'#389499')
   if(grand||church)for(let s of [-1,1])dome(1.97*s,h+.03,-.74,.72,'#e1a555')
  }else{
   hip(0,h,-.32,w,3.87,ornate?1.91:1.55,top,.59,wood,.215)
   if(ornate||era>=3)for(let x of [-1.77,0,1.37]){
    box(x,h,1.03,.69,.65,.53,cream);windowAt(x,h+.1,1.31,.27,.42)
    hip(x,h+.66,1.03,.69,.6,.35,top,.48,light,.04)
   }
  }
  const cap=east?'dome':italy&&!grand?'crenels':top
  turret(-2.44,-1.23,1.97,h+1.94,cap,true,c,t,east||era===4)
  turret(2.56,-1.07,1.65,h+.74,east?'dome':top,false,c,t,era>=3&&!slav)
  for(let s of [-1,1]){
   turret(s*2.85,1.24,1.27,2.72+(grand?.8:0),grand?top:'crenels',false,c,t,era===3||era===4)
   hanging(2.85*s,2.24,2.027,.55,.92)
  }
  // Formal entrance with paired columns, pediment or clock and embroidered drapery
  box(0,.49,2.14,3.49,.18,1.26,light,ST)
  arch(0,.64,1.586,1.08,1.56,light,wood,true)
  const H=church?3.13:2.48
  for(let x of [-1.55,-.78,.78,1.55])pole(x,.63,2.51,H-.63,light,.207)
  box(0,H,2.12,3.66,.25,1.39,light,ST)
  box(0,H+.071,2.823,3.58,.105,.032,gold)
  if(italy||grand&&!east){
   face(cream,[-1.85,H+.25,2.78],[1.85,H+.25,2.78],[0,H+1.1,2.78],null,PL)
   for(let s of [-1,1]){
    face(top,[0,H+1.1,2.78],[s*1.85,H+.25,2.78],[s*1.85,H+.25,1.51],[0,H+1.1,1.51],TI)
    beam([0,H+1.1,2.8],[s*1.85,H+.25,2.8],.142,light)
   }
   disc(0,H+.56,2.807,.238,gold,16);disc(0,H+.56,2.814,.169,team,16)
   crest(0,H+.557,2.824,.317,.334)
   for(let i=-8;i<=8;i++)box(i*.205,H+.209,2.811,.112,.102,.136,cream)
   for(let s of [-1,1]){
    beam([0,H+1.004,2.858],[s*1.604,H+.296,2.858],.047,brass)
    for(let k=0;k<6;k++){
     const x=s*(.267+k*.119),Y=H+.387+k*.044
     face(brass,[x,Y,2.814],[x+s*.017,Y+.093,2.821],[x+s*.123,Y+.146,2.814],[x+s*.092,Y+.029,2.819])
    }
    tube(s*1.767,H+.29,2.737,.084,.257,.008,gold,BL,6)
   }
  }else if(!east)hip(0,H+.25,2.1,3.6,1.37,.78,top,.69)
  else parapet(0,H+.32,2.04,3.53,1.27)
  for(let x of [-1.17,1.17])hanging(x,H-.05,2.56,.54,.91)
  stairs(0,2.73,.65,2.58,1.24,5)
  for(let s of [-1,1]){
   box(1.35*s,-.11,3.35,.17,.48,1.24,stone,ST)
   tube(1.35*s,.37,3.84,.13,.23,.09,gold)
  }
  if(church&&!east&&!look(/Scholarium|Hospice/)){
   // A faceted lantern above the crossing, with alternating bell openings.
   const Y=h+1.17,Z=-.846
   tube(0,h-.06,Z,1.126,1.31,1.097,brick?clay:cream,BR,8)
   tube(0,Y,Z,1.194,.164,1.177,light,ST,8)
   tube(0,Y+.154,Z,1.072,.944,1.072,clay,BR,8)
   for(let j=0;j<8;j++)local(0,Y,Z,TAU*(j+.5)/8,()=>{
    arch(0,.307,.996,.351,.555,cream,j%2?'#313c4b':'#eb9a3e')
    for(let s of [-1,1])box(s*.353,.17,1.013,.071,.819,.088,light,ST)
   })
   tube(0,Y+.991,Z,1.097,.142,1.198,light,ST,8)
   fleche(0,Y+1.165,Z,1.274,1.852,slate,8)
   box(0,Y+2.978,Z,.084,.646,.077,gold);box(0,Y+3.342,Z,.482,.084,.077,gold)
  }
  if(church&&east){
   for(let s of [-1,1]){
    const x=3.08*s,z=-1.988
    const h=5.86+(grand?.76:.17)
    tube(x,.06,z,.454,h,.321,stone,ST,10)
    for(let i of [.16,.83,.88])tube(x,h*i,z,.535,.145,.559,gold,BL,10)
    dome(x,h,z,.428,gold)
   }
  }
  if(ornate&&!east){
   const H=h+1.05
   disc(-2.44,H,-.216,.4,gold,16);disc(-2.44,H,-.202,.325,cream,16)
   beam([-2.44,H,-.179],[-2.44,H+.25,-.179],.037,dark);beam([-2.44,H,-.179],[-2.25,H-.088,-.179],.035,dark)
  }
  for(let s of [-1,1]){
   box(2.23*s,-.193,2.38,.67,.413,.63,light,ST)
   cypress(2.23*s,.22,2.38,1.61,.327)
   bouquet(1.672*s,.03,2.751)
  }
  if(look(/Arsenal|Admiralty/))for(let s of [-1,1]){
   const X=s*2.841
   beam([X,2.638,1.76],[X,2.887,2.816],.25,metal)
   disc(X,2.88,2.842,.184,gold);disc(X,2.88,2.865,.109,ink)
  }
  if(era===6&&look(/Grand Palace/)){
   tube(0,h+1.36,-.4,1.03,1.13,.983,light,ST,12)
   dome(0,h+2.436,-.4,1.026,gold)
  }
  if(!church)pennant(2.88,2.68+(grand?1.882:0),1.24,1.34)
 }
 function cottage(x,z,w,d,h,roof=tile,facade=plaster,t=siding,timber=!east&&!slav&&!norway,fire=true){
  // Keep the doorway and lintel clear of a standing worker, even on a low shed.
  h=Math.max(2.36,h)
  box(x,-.25,z,w+.13,.59,d+.14,base,RU);box(x,.32,z,w,h-.32,d,facade,t,.6,1.09)
  for(let side of [-1,1]){
   local(x,0,z+side*d*.5,side===1?0:pi,()=>{
    if(timber){
     for(let j=-2;j<=2;j++){
      const u=j*w*.209
      box(u,h-.329,.054,.096,.219,.138,wood,WO)
      box(u,h-.203,.127,.11,.092,.225,oak,WO)
     }
     for(let v of [-1,1])box(v*(w/2-.079),.29,0,.155,h-.26,.14,wood,WO)
     for(let v of [.35,h-.22])box(0,v,0,w,.145,.165,wood,WO)
     if(h>2.65){
      box(0,1.99,0,w+.12,.18,.19,wood,WO)
      for(let j=-2;j<3;j++)box(j*(w/5),2,0,.113,h-2,.14,wood,WO)
      for(let j of [-1,1])beam([j*w*.33,2.1,.07],[j*w*.18,h-.17,.07],.09,wood)
     }
    }
    const s=w>4?1:0
    if(side===1){
     const u=s?-.38:0
     arch(u,.201,.039,.866,1.827,east?stone:wood,wood,true)
     stairs(u,.055,.22,1.17,.6,2)
     box(u+.64,1.65,.147,.06,.073,.36,metal)
     tube(u+.64,1.50,.28,.14,.15,.035,metal,6)
     tube(u+.64,1.27,.28,.094,.23,.103,'#ffb937',BL,6)
     tube(u+.64,1.22,.28,.115,.057,.127,metal,6)
     for(let k of [-1,1])box(u+.64+.081*k,1.26,.34,.018,.25,.023,metal)
    }
    if(w>2.4)for(let i of [-1,1])windowAt(w*.32*i,.91,0,.42,.58,w>=4&&!east)
    if(h>2.9)for(let j of [-1,0,1])windowAt(w*.29*j,2.28,0,.43,.61)
   })
   local(x+side*w*.5,0,z,side*pi*.5,()=>{
    if(timber)for(let s of [-1,1]){box(s*(d/2-.071),.29,0,.17,h-.21,.17,wood);beam([s*(d/2-.11),.33,.012],[s*d*.1,Math.min(h,2.2)-.14,.012],.121,wood)}
    if(t===LO)for(let s of [-1,1])for(let j=0;j<(h-.34)/.264;j++)disc(s*(d/2-.11),.42+j*.264,.14,.121,'#e79852',6)
    windowAt(0,.9,0,.45,.54,true)
   })
  }
  if(east&&!asian){
   parapet(x,h,z,w,d,facade,t)
   if(era>=2||nation==='India')dome(x,h,z,Math.min(w,d)*.412,era>=5?gold:'#569da1')
  }else{
   hip(x,h,z,w,d,d*(roof===thatch?.545:.374),roof,norway?.94:slav?.85:.58,wood,.32)
   if(fire)chimney(x+w*.292,h-.42,z-d*.16,d*.46+.97)
   if(slav||norway)for(let i of [-1,1])for(let s of [-1,1]){
    const H=h+d*(roof===thatch?.545:.374),X=x+i*(w*.44+.23)
    beam([X,h,z+d*.52*s],[X,H+.38,z-d*.17*s],.108,oak)
   }
  }
 }
 // A flared limestone footing supports the enclosed lookout. All details,
 // including the individual scales on the spire, share the masonry batch.
 function borderOutpost(){
  const N=10,step=TAU/N,limestone='#e4d8c3',ash='#a49381',walnut='#612f20'
  const ring=(y,r,h,R,c,t=BL,sides=20)=>tube(0,y,0,r,h,R,c,t,sides,-pi/sides)
  ring(-.29,1.81,.68,1.76,ash,RU)
  ring(.38,1.75,1.14,1.53,'#bfac92',ST)
  ring(1.48,1.59,.13,1.55,limestone)
  ring(1.595,1.53,1.96,1.44,limestone,ST)
  ring(3.54,1.51,.19,1.49,team)
  ring(3.72,1.51,.085,1.56,brass)
  ring(3.80,1.57,.35,1.72,limestone,ST)
  ring(4.14,1.79,.15,1.84,ash)
  for(let i=0;i<N;i++)local(0,0,0,i*step,()=>{
   if(i%2===0){
    box(0,2.77,1.494,.18,.64,.04,ink)
    box(0,2.715,1.515,.35,.071,.11,ash)
    box(0,3.396,1.481,.32,.073,.105,limestone)
   }
   if(i===2||i===8)hanging(0,3.79,1.564,.58,.89)
   local(0,0,0,step*.5,()=>{
    box(0,3.85,1.6,.24,.31,.255,ash,ST)
    beam([0,3.88,1.65],[0,4.39,2.002],.146,walnut,.14,WO)
   })
  })
  // The door is recessed into a dressed surround, with a projecting landing.
  stairs(0,1.61,.704,1.315,.73,4,ash)
  arch(0,.71,1.754,1.014,1.79,limestone,'#8e4a2d',true)
  for(const side of [-1,1]){
   for(let j=0;j<5;j++)box(.551*side,.716+j*.252,1.59,.161,.24,.391,j%2?stone:limestone,ST)
   for(const y of [1.01,1.64])for(const x of [.15,.37])disc(x*side,y,1.854,.027,brass,6)
  }
  // Recessed mortar behind the voussoirs closes the arch into the drum.
  for(let j=0;j<11;j++){
   const point=(k,z)=>[.616*cs(k*pi/11),1.993+.616*sn(k*pi/11),z]
   face(ash,point(j,1.833),point(j,1.31),point(j+1,1.31),point(j+1,1.833),ST)
  }
  ring(4.265,2.03,.185,2.03,walnut,WO,N)
  ring(4.43,1.967,1.68,1.967,'#83472a',LO,N)
  ring(4.53,2.01,.068,2.01,team,BL,N)
  ring(5.036,2.015,.104,2.015,walnut,WO,N)
  ring(5.944,2.045,.18,2.06,walnut,WO,N)
  for(let i=0;i<N;i++)local(0,0,0,i*step,()=>{
   // Cross-shaped arrow loop with sloped sill and dark jambs.
   box(0,5.17,1.884,.143,.71,.027,ink)
   box(0,5.55,1.891,.646,.13,.024,ink)
   box(0,5.141,1.939,.396,.056,.165,oak,WO)
   box(0,5.491,1.91,.714,.052,.082,wood,WO)
   local(0,0,0,step*.5,()=>{
    box(0,4.297,1.98,.16,1.915,.147,walnut,WO)
    for(let y of [4.43,5.065,5.864]){
     box(0,y,1.99,.179,.116,.16,metal)
     disc(0,y+.056,2.081,.029,brass,6)
    }
   })
  })
  if(deck){
   // Remove the spire to expose an oak gun platform. Keep its opening
   // clear across the whole traverse, with the pole on a rear merlon.
   ring(6.11,2.1,.14,2.1,oak,WO,N)
   for(let i=0;i<N;i++)local(0,6.25,0,i*step,()=>{
    box(0,0,1.88,1.24,.177,.167,walnut,WO)
    box(0,.177,1.88,.59,.22,.21,oak,WO)
    box(0,.396,1.88,.63,.054,.237,brass)
   })
   pennant(sn(3*step)*1.88,6.61,cs(3*step)*1.88,2.5)
   group.userData.gunDeck=deck/6.25
   return
  }
  // Diamond copper shingles laid in staggered rows on each facet.
  const palette=['#bd7051','#c1875b','#9c5037','#e39a63','#6e998d','#59998f','#864838']
  const rim=2.239,rise=3.12,rows=9,width=rim*sn(step*.5),depth=rim*cs(step*.5)
  ring(6.09,2.16,.11,2.266,'#b86a3e',BL,N)
  ring(6.197,rim,.069,rim,brass,BL,N)
  ring(6.26,rim,rise,0,'#4e3027',BL,N)
  for(let i=0;i<N;i++)local(0,0,0,i*step,()=>{
   // Halve the columns at the shoulder where the facets narrow.
   const v=(j,k,d)=>[width*j*(1-k/rows),6.26+rise*k/rows,depth*(1-k/rows)+d]
   for(let tier=0;tier<2;tier++){
    const gap=tier?1:.5,first=tier?6:0,last=tier?rows:6
    for(let k=first;k<=last;k++)for(let j=-1+(k%2?0:gap);j<=1;j+=gap*2){
     const a=v(Math.max(-1,j-gap*.955),k,.023),b=v(Math.min(1,j+gap*.955),k,.023)
     const hue=palette[Math.floor(rand()*palette.length)]
     if(k<last)face(hue,a,b,v(j,k+.96,.011),null,PL,.72,1.08)
     if(k>first&&k<rows)face(hue,a,v(j,k-.96,.035),b,null,PL,.64,.86)
    }
   }
   beam(v(-1,6,.037),v(1,6,.037),.037,brass,.045)
   beam(v(1,0,.026),v(0,rows,.026),.053,'#dfa762',.044)
  })
  ring(8.99,.285,.44,.121,'#e1a45e',BL,N)
  ring(9.42,.155,.095,.193,gold,BL,N)
  ring(9.511,.193,.13,.078,brass,BL,N)
  ring(9.63,.085,.528,0,gold,BL,N)
  // Seat the staff in the timber ring below the overhanging copper eave.
  pennant(1.87,6.17,-.36,2.44)
 }
 function watch(x=0,z=0,w=2.6,h=4.6,flag=true){
  if(n==='Outpost'&&!east&&!asian&&!slav&&!norway)return borderOutpost()
  const post=w*(deck?.512:.46)
  for(let a=0;a<4;a++)local(x,0,z,a*pi/2,()=>{
   box(w*.39,-.27,w*.39,.24,h+.56,.24,wood,WO)
   for(let s of [-1,1])beam([s*w*.393,.33,w*.383],[-s*w*.393,h-.14,w*.383],.173,oak)
   box(0,h*.44,w*.39,w,.164,.174,wood,WO)
   box(post,h,post,.127,deck?.66:1.74,.127,wood,WO)
   box(0,h,w*.48,w,deck?.31:.69,.119,oak,WO)
   box(0,h+(deck?.29:.66),w*.49,w+.17,.128,.16,wood,WO)
  })
  box(x,h-.21,z,w+.15,.23,w+.15,wood,WO)
  hanging(x,h+(deck?.33:.68),z+w*.51,.77,1.2)
  if(deck){
   for(let j=-5;j<=5;j++)box(x,h+.019,z+j*w/11,w,.071,w*.089,j%3?oak:'#b27943',WO)
   pennant(x+post,h+.56,z-post,2.26)
   group.userData.gunDeck=deck/(h+.09)
   return
  }
  hip(x,h+1.64,z,w,w,w*.45,norway?thatch:tile,.03,wood,.29)
  if(flag){
   if(towerDeck(item))pennant(x+post,h+1.65,z-post,2.49)
   else pennant(x,h+1.58+w*.45,z,1.56)
  }
 }
 function barracks(){
  const archers=look(/Archery|archery/),horse=look(/stable|Stable|pasture|Stud Farm/),tower=key==='barracks1'||key==='barracks2'
  pad(7.57,5.66,PA,'#b7966c')
  cottage(0,-1.56,6.3,2.5,2.43,tower?thatch:tile,slav?oak:stone,slav?LO:ST,slav||era===3,false)
  for(let side of [-1,1]){
   if(horse||archers){fence(side*3.43,-1,side*3.43,2.74);fence(side*1.04,2.74,side*3.43,2.74);continue}
   box(2.89*side,.065,.75,1.6,1.7,3.4,plaster,siding)
   hip(2.89*side,1.77,.75,1.62,3.38,.79,tile,0)
   if(tower)watch(side*2.93,2.12,1.43,1.96,side===1)
   else turret(side*2.91,2.08,1.64,2.69,east?'dome':side>0?tile:'crenels',side>0)
   hanging(side*2.91,2.3,3.027,.686,1.04)
  }
  for(let i of [-1,1])hanging(i*1.15,2.18,-.154,.58,1.12)
  if(archers){
   for(let j of [-1,0,1]){
    let x=j*2.13
    box(x,.02,1.62,.131,1.29,.135,wood)
    for(let k=4;k>0;k--)disc(x,1.14,1.77-.03*k,.149*k,k%2?'#c23927':light,14)
   }
   watch(2.75,-1.34,1.57,2.61,true)
  }else if(horse){
   for(let s of [-1,1])local(s*1.686,0,1.41,-s*.54,()=>animal(0,0,false))
   box(0,.12,2.42,1.83,.41,.62,oak,WO);box(0,.531,2.42,1.65,.03,.43,thatch,TH)
   pennant(-3.48,.46,2.68,1.64)
  }else{
   box(0,.08,2.63,3.94,.39,.25,stone,ST)
   for(let x of [-1.7,-.85,.85,1.7]){
    const h=1.89+rand()*.45
    tube(x,.104,2.56,.042,h,.037,oak,BL,6)
    tube(x,h+.09,2.56,.122,.37,0,metal,BL,5)
    disc(x,.84,2.77,.398,gold,10);disc(x,.84,2.79,.335,team);disc(x,.84,2.811,.09,gold,7)
   }
   if(!tower)pennant(-2.91,east?3.56:2.68,2.04,1.68)
  }
 }
 // Western market loggia, with a masonry belfry and merchants under the nave.
 function coveredExchange(){
  const walnut='#703c2c',paint='#af5340',limestone='#e6d6c6',lead='#849099',copper='#d19363'
  const inkblue='#566474',rose='#bb765b',squares=['#8c4c43','#9b5647','#994e36','#9f6b60','#875551','#758499']
  function tiles(y,W,D,h,top,blue=false){
   const H=y+h,U=W-top
   const pt=(i,j,t=0,k=0)=>[i*(W-U*t),y+h*t+k,j*D*(1-t)]
   box(0,y-.123,0,W*2,.124,D*2,walnut,WO)
   for(let s of [-1,1]){
    face(blue?inkblue:rose,pt(-s,s),pt(s,s),pt(s,s,1),pt(-s,s,1),SL,.74,1)
    face(blue?inkblue:rose,pt(s,s),pt(s,-s),pt(s,s,1),null,SL,.84,1)
    if(!blue){
     for(let j=0;j<9;j++){
      const lo=j/9,hi=(j+1)/9,columns=7
      for(let k=0;k<columns;k++){
       const i=(k*2/columns-1)*s,end=i+s*2/columns
       const c=j===1||j===6?'#708098':squares[Math.floor(rand()*squares.length)]
       face(c,pt(i,s,lo,.068),pt(end,s,lo,.068),pt(end,s,hi,.014),pt(i,s,hi,.014),SL,1.14,.91)
      }
      face(j===1||j===6?'#657487':rose,pt(s,s,lo,.067),pt(s,-s,lo,.067),pt(s,-s,hi,.014),pt(s,s,hi,.014),SL,1.05,.78)
     }
    }
    for(let i of [-1,1])beam(pt(i,s,0,.074),pt(i,s,1,.057),.114,blue?copper:lead)
    box(0,y-.026,D*s,W*2+.04,.091,.081,lead)
    box(W*s,y-.026,0,.081,.091,D*2+.04,lead)
   }
   if(top)box(0,H,0,top*2+.1,.146,.145,lead)
  }
  pad(7.43,5.25,PA,'#b19e88')
  band(0,0,.044,6.83,4.23,base,ST,.102)
  band(0,0,.145,6.55,4.08,limestone,PA,.155)
  stairs(0,2.025,.294,2.12,.677,3)
  for(let s of [-1,1]){
   const z=1.745*s
   for(let j of [-3,-1,1,3]){
    const x=.986*j
    box(x,.3,z,.398,.347,.398,limestone,ST)
    box(x,.615,z,.422,.096,.422,base,ST)
    box(x,.695,z,.245,2.234,.245,walnut,WO)
    box(x,.776,z,.259,.323,.259,team)
    box(x,1.082,z,.272,.052,.272,copper)
    box(x,2.271,z,.289,.129,.288,paint)
    box(x,2.827,z,.36,.19,.365,walnut)
    for(let v of [-1,1])if(Math.abs(j+v)<3){
     beam([x,2.265,z],[x+.593*v,2.94,z],.17,walnut,.128,WO)
     beam([x+.224*v,2.543,z],[x+.706*v,2.901,z],.097,paint)
    }
    if(Math.abs(j)===3)beam([x,2.287,z],[x,2.91,z-.652*s],.159,walnut)
   }
   box(0,2.89,z,6.472,.231,.269,walnut,WO)
   box(0,3.051,z+s*.147,6.495,.108,.069,paint,WO)
   box(3.008*s,2.905,0,.247,.213,3.965,walnut,WO)
   for(let j=-6;j<=6;j++)box(.481*j,2.963,z+s*.218,.096,.125,.655,paint)
  }
  // Ship-lapped cloth and three bins of goods under the two side bays.
  for(let s of [-1,1]){
   const x=1.965*s
   local(x,.282,0,0,()=>{
    box(0,.01,1.466,1.694,.721,.662,wood,WO)
    for(let y of [.137,.588])box(0,y,1.816,1.693,.068,.07,oak,WO)
    for(let i=-1;i<=1;i++){
     box(.531*i,.711,1.516,.513,.145,.49,oak,WO)
     box(.531*i,.849,1.516,.457,.015,.424,walnut)
     for(let j=0;j<4;j++)oval(.531*i+(j%2-.5)*.212,.912,1.416+Math.floor(j/2)*.201,.104,.099,.111,[gold,'#ab3134','#839b45'][i+1],6,3)
    }
    for(let j=-3;j<=3;j++){
     let u=j*.246,col=j%2===0?(s>0?team:'#a63737'):cream
     const A=[u-.123,2.108,2.313],B=[u+.123,2.108,2.313]
     face(col,A,B,[u+.123,2.583,1.85],[u-.123,2.583,1.85],PL)
     box(u,1.947,2.313,.246,.161,.026,col)
     face(col,[u-.123,1.948,2.32],[u+.123,1.948,2.32],[u,1.817,2.32],null)
    }
    for(let i of [-1,1])beam([i*.816,2.138,2.315],[i*.816,1.785,1.772],.056,oak)
    barrel(-.161,-1.38,.992);barrel(.515,-1.26,.738)
    crate(-.616,-.43,.767);crate(.154,-.355,.683)
   })
  }
  tiles(3.197,3.57,2.253,1.72,1.351)
  // Lower belfry stool and clock lights.
  box(0,4.44,0,1.566,.991,1.565,stone,ST)
  box(0,4.901,0,1.736,.116,1.736,walnut,WO)
  for(let j=0;j<4;j++)local(0,0,0,j*pi/2,()=>{
   for(let a of [-1,0,1])box(.7*a,4.945,.794,.079,.52,.082,paint,WO)
   for(let a of [-1,1])beam([.666*a,4.972,.803],[.021*a,5.427,.803],.063,paint)
  })
  tiles(5.413,1.12,1.12,.617,0,true)
  box(0,5.712,0,1.305,1.431,1.305,limestone,ST)
  band(0,0,5.894,1.436,1.436,base,ST,.113)
  for(let j=0;j<4;j++)local(0,0,0,j*pi/2,()=>{
   for(let i of [-1,1])box(.578*i,5.965,.639,.153,1.117,.151,stone,ST)
   arch(0,6.118,.652,.547,.757,base,ink)
   for(let k=0;k<3;k++)box(0,6.214+k*.102,.751,.506,.052,.085,wood,WO)
   box(0,6.98,.647,1.439,.115,.214,limestone,ST)
  })
  band(0,0,7.088,1.56,1.56,walnut,WO,.128)
  tiles(7.222,.924,.924,.323,0,true)
  tube(0,7.249,0,.733,1.425,.055,inkblue,SL,8)
  for(let j=0;j<8;j++)beam([.738*cs(j*pi/4),7.26,.738*sn(j*pi/4)],[0,8.784,0],.039,copper)
  tube(0,8.583,0,.081,.812,0,gold,BL,7)
  oval(0,8.808,0,.105,.117,.105,gold,7,3)
  hanging(0,3.075,2.344,.694,.565)
  barrel(-3.353,2.108,.881);barrel(-2.8,2.292,.631)
  for(let j=0;j<3;j++){
   const x=-3.504,z=-.736+j*.553,k=.41+rand()*.189
   tube(x,.058,z,.173,k*.65,.246,'#ac8d5c',PL,8)
   tube(x,.058+k*.65,z,.246,.21,.076,'#d7c89f',PL,8)
   tube(x,.263+k*.65,z,.074,.044,.086,walnut,WO,8)
   tube(x,.3+k*.65,z,.081,.107,.116,'#dbce9d',PL,8)
  }
  crate(3.276,2.28,.668);crate(3.264,1.609,.584)
  bouquet(-3.361,0,-1.859);bouquet(3.35,0,-1.81)
 }
 function market(){
  if(n==='Market'&&era>=2&&era<=6&&!east&&!slav&&!norway&&!asian&&!mud){coveredExchange();return}
  pad(7.4,5.68,PA,'#debd8b')
  function stall(x,z,a,c,fruit){
   local(x,0,z,a,()=>{
    box(0,.05,.39,2.7,.73,.92,wood,WO)
    for(let y of [.16,.68])box(0,y,.39,2.83,.113,1.02,oak)
    for(let i of [-1,1])for(let j of [-1,1])box(i*1.26,0,j*.63,.097,2.071,.098,wood)
    box(0,2.38,-.12,2.96,.122,.13,wood,WO)
    for(let s of [-1,1]){
     box(0,2.003,s*.677,2.862,.071,.095,wood,WO)
     for(let q of [-1,1])beam([q*1.412,1.932,s*1.108],[q*1.412,2.39,-.124],.046,oak)
    }
    for(let i=0;i<7;i++){
     let cl=i%2?light:c,X=(i-3)*.417
     for(let s of [-1,1]){
      const z=1.11*s
      const V=(a,t)=>[X+a,2.55-.51*t-.098*sn(t*pi)+.031*cs(15*a)*(.3+.7*t),-.12+(z+.12)*t]
      for(let j=0;j<5;j++)for(let k=-1;k<1;k++){
       const A=k*.209,B=A+.209
       face(cl,V(A,j/5),V(B,j/5),V(B,(j+1)/5),V(A,(j+1)/5),PL,1,.92)
       for(let v of [.126,.873]){
        if(j)continue
        const stripe=(a,t)=>{const u=V(a,t);u[1]+=.008;return u}
        face(i%2?c:gold,stripe(A,v),stripe(B,v),stripe(B,v+.031),stripe(A,v+.031))
       }
      }
      box(X,1.85,z,.417,.194,.034,cl)
      box(X,1.98,z,.418,.027,.039,i%2?c:gold)
      face(cl,[X-.209,1.86,z],[X+.209,1.86,z],[X,1.687,z],null)
      if(s>0)disc(X,1.861,z+.022,.063,i%2?c:gold,4)
     }
    }
    for(let s of [-1,1]){
     beam([s*1.26,1.292,.628],[s*.769,2.053,.628],.073,oak)
     box(s*1.253,.134,.866,.119,.649,.128,wood)
     box(s*1.267,.706,.874,.151,.078,.152,gold)
    }
    box(0,.229,.863,2.433,.061,.092,oak)
    box(0,.384,.875,.681,.314,.092,team)
    for(let j=-1;j<2;j++)disc(.19*j,.541,.929,.064,gold,4)
    box(0,1.843,-.614,2.544,.073,.079,wood)
    for(let j=0;j<7;j++){
     let X=(j-3)*.338,H=.228+.116*(j%3)
     box(X,1.838-H*.6,-.613,.022,H*.9,.02,oak)
     tube(X,1.731-H,-.612,.102,.164,.057,fruit[j%3],BL,6)
    }
    for(let j of [-1,0,1]){
     box(j*.768,.79,.53,.694,.14,.62,oak,WO)
     box(j*.768,.934,.53,.625,.021,.562,wood)
     for(let i=0;i<6;i++)oval(j*.768+((i%3)-1)*.201,1.022,.53+Math.floor(i/3)*.218-.104,.106,.102,.104,fruit[(j+1)%fruit.length],6,3)
    }
   })
  }
  stall(-1.88,-1.22,.14,team,['#bf3328','#699442',gold])
  stall(1.83,-1.35,-.11,'#cc3c2a',[gold,'#8e5e84','#dd9c25'])
  stall(2.25,1.26,-.77,'#d79823',['#d3422c','#689248',gold])
  barrel(-3.01,.32,.98);crate(-2.42,1,.94);crate(-2,1.94,.84);crate(-2.54,1,.59,.99);barrel(-1.16,1.48,.89)
  bouquet(.88,.07,2.33);bouquet(-2.87,.072,2.147)
  // The town's weighing beam and two suspended copper pans.
  box(-.929,.148,2.218,.873,.414,.404,oak,WO)
  box(-.929,.542,2.218,.112,1.024,.112,wood,WO)
  animated('scales',-.929,1.446,2.283,()=>{
   box(0,-.045,0,1.113,.086,.084,gold)
   for(let s of [-1,1]){
    const x=s*.416
    for(let j of [-1,1])beam([x,-.015,0],[x+.164*j,-.461,0],.021,metal)
    tube(x,-.57,0,.11,.105,.208,'#dd9e4b',BL,9)
   }
  })
  // Glazed trade jars, a stack of rolled carpets and hanging pepper cords.
  for(let j=0;j<4;j++){
   const x=-2.273+.38*(j%2),z=2.521-.184*Math.floor(j/2),y=.274+.294*Math.floor(j/2)
   const d=[.229,-.076,.103,-.24][j]
   beam([x-.489,y,z+d],[x+.519,y,z-.092+d],.257,[team,clay,cream,'#498978'][j],.267,PL)
   for(let u of [-.38,.38])box(x+u,y-.139,z+d-.049-u*.092,.039,.282,.283,gold)
  }
  for(let j=0;j<3;j++){
   const x=-.081+j*.442,z=1.779+.396*(j%2),h=j===1?.93:.633,c=['#be6938','#338180','#c68c42'][j]
   tube(x,.066,z,.135,h*.62,.229,c,PL,10)
   tube(x,.066+h*.62,z,.23,.036,.235,light,BL,10)
   tube(x,.101+h*.62,z,.232,h*.32,.094,c,PL,10)
   tube(x,.101+h*.94,z,.095,.089,.129,brass)
   tube(x,.192+h*.94,z,.103,.009,.101,ink)
  }
  if(era>=3){
   box(0,.069,-1.876,1.13,3.338,1.076,east?stone:cream,ST)
   if(east)dome(0,3.39,-1.876,.624)
   else hip(0,3.423,-1.876,1.148,1.108,.983,tile,.013)
   hanging(0,3.275,-1.298,.693,.906)
  }
  pennant(-.72,.05,.66,2.8)
 }
 function oval(x,y,z,w,h,d,c,N=8,V=4,tilt=0){
  const pt=(i,j)=>{
   const a=i*TAU/N,b=(j/V-.5)*pi,B=h*sn(b),D=d*cs(a)*cs(b)
   return [x+w*sn(a)*cs(b),y+B*cs(tilt)-D*sn(tilt),z+D*cs(tilt)+B*sn(tilt)]
  }
  for(let j=0;j<V;j++)for(let i=0;i<N;i++){
   const a=pt(i,j),b=pt(i+1,j),d=pt(i+1,j+1),f=pt(i,j+1),q=.61+.46*j/V
   if(j===0)face(c,b,d,f,null,BL,q,q+.09)
   else if(j===V-1)face(c,a,b,d,null,BL,q,q+.09)
   else face(c,a,b,d,f,BL,q,q+.09)
  }
 }
 function animal(x,z,sheep,ox=false){
  const c=sheep?cream:ox?'#bf895e':x>0?'#ab5830':'#884127',b=sheep?'#492e23':dark
  const Y=sheep?.64:1
  oval(x,Y,z,.338,sheep?.32:.389,.816,c,10,5)
  for(let s of [-1,1])for(let i of [-1,1]){
   const X=x+s*.173,Z=z+i*.497,shift=i<0?.12:.057
   const leg=sheep?b:c
   oval(X,Y-.121,Z,.154,sheep?.128:.312,.17,leg,6,3)
   beam([X,Y-.129,Z],[X,.478*Y,Z-shift],sheep?.074:.137,leg)
   beam([X,.478*Y,Z-shift],[X,.14,Z],sheep?.061:.091,b)
   tube(X,.047,Z+.03,sheep?.057:.077,.123,sheep?.045:.067,ink,BL,6)
  }
  if(sheep){
   oval(x,Y+.106,z+.659,.187,.219,.248,b,7,4,.74)
   for(let s of [-1,1])oval(x+s*.194,Y+.164,z+.636,.123,.064,.061,b,5,3)
   return
  }
  const H=ox?1.392:1.75
  oval(x,Y+(ox?.133:.38),z+.565,.222,ox?.417:.563,.287,c,9,5,.31)
  if(!ox)oval(x,1.493,z+.389,.107,.46,.115,b,7,3,.36)
  oval(x,H,z+.809,.185,.347,.22,c,9,5,-.74)
  oval(x,H-.165,z+1.031,.15,.167,.172,b,8,4,-.79)
  beam([x,1.162,z-.632],[x,.838,z-.81],.108,b)
  oval(x,.647,z-.808,.124,.399,.089,b,6,3,-.08)
  for(let s of [-1,1]){
   oval(x+s*.151,H+.035,z+.893,.038,.045,.04,ink,5,3)
   oval(x+s*.101,H+.269,z+.702,.055,.124,.063,b,5,3,.38)
   if(ox){
    beam([x+s*.093,H+.11,z+.741],[x+s*.361,H+.23,z+.737],.073,light)
    tube(x+s*.36,H+.214,z+.739,.058,.147,0,light,BL,6)
   }else{
    beam([x+s*.174,H+.092,z+.662],[x+s*.153,H-.181,z+1.025],.045,wood)
    beam([x+s*.154,H-.197,z+1.039],[x+s*.19,H-.268,z-.139],.023,wood)
   }
  }
  if(!ox){
   oval(x,1.305,z-.116,.334,.114,.366,team,8,4)
   oval(x,1.372,z-.144,.224,.128,.294,wood,8,4)
  }
 }
 function field(){
  pad(7.72,6.06,PA,'#987142')
  yard(7.59,6,.47)
  animated('grain',0,0,0,()=>{
  // Closely spaced heads of grain emerge from darker planted rows.
  for(let i=0;i<16;i++){
   let x=(i-7.5)*.443
   for(let j=0;j<6;j++){
    const z=(j-2.5)*.882,h=.362+rand()*.082
    if(x>1.82&&z>1.09)continue
    box(x,.063,z,.361,h,.898,'#e2af39',TH,.42,.89)
    for(let k=0;k<19;k++){
     const a=x+(rand()-.5)*.346,b=z+(rand()-.5)*.877,H=h+rand()*.34
     const c=rand()<.5?'#ffe579':'#efb737'
     face(c,[a-.074,h,b-.04],[a+.069,h,b+.04],[a+.063,H+.06,b+.044],null,BL,.63,1.1)
     if(k%2===0)face(c,[a+.064,h,b-.08],[a-.063,h,b+.08],[a+.061,H+.077,b+.04],null,BL,.68,1.04)
    }
   }
  }
  })
  hay(2.42,1.92,.74);hay(1.63,2.25,.51)
 }
 function hay(x,z,r){
  tube(x,.05,z,r,r*.79,r*.78,thatch,TH,10)
  tube(x,.05+r*.79,z,r*.78,r*.941,.091,thatch,TH,10)
  tube(x,.04+r*.69,z,r*.839,.058,r*.824,wood,BL,10)
 }
 function mill(){
  tube(0,-.39,0,1.98,.97,1.89,base,RU,16)
  tube(0,.45,0,1.86,5.34,1.19,cream,ST,16)
  for(let y of [2.41,5.61])tube(0,y,0,1.98-y*.113,.22,1.98-y*.113,wood,WO,16)
  for(let a of [-1,0,1,2,3])local(0,0,0,a*1.28,()=>{
   windowAt(0,3.12,1.477,.43,.65,true)
   if(a)windowAt(0,1.034,1.73,.44,.77)
  })
  arch(0,.127,1.879,.936,1.887,stone,wood,true)
  tube(0,5.724,0,1.609,1.863,.12,tile,roofMap(tile),16)
  tube(0,7.53,0,.118,.374,0,gold)
  tube(0,5.697,0,1.609,.094,1.654,wood,WO,16)
  tube(0,5.772,0,1.652,.041,1.618,brass,BL,16)
  for(let j=0;j<16;j++)local(0,0,0,j*TAU/16,()=>{
   beam([0,5.789,1.609],[0,7.557,.119],.046,era>=4?'#ca9163':'#e5894c')
   beam([0,5.436,1.191],[0,5.701,1.535],.091,wood)
   // Through brackets, boards and rope rails on a partly open loading walk.
   const D=2.055,w=D*Math.tan(pi/16)
   box(0,2.45,1.793,w*1.997,.113,.52,'#ae7244',WO)
   beam([0,1.995,1.647],[0,2.477,2.012],.091,wood,.111,WO)
   box(w,2.441,D,.074,.539,.073,wood)
   box(0,2.543,D,2*w,.083,.086,dark)
   box(0,2.911,D,2*w,.061,.061,oak)
  })
  local(0,0,0,1.073,()=>{
   for(let s of [-1,1])beam([s*.27,.062,2.682],[s*.27,2.952,2.016],.073,wood)
   for(let i=0;i<9;i++)box(0,.179+.296*i,2.65-.068*i,.612,.059,.079,oak)
  })
  beam([0,5.27,1.03],[0,5.27,2.16],.37,wood)
  animated('mill',0,5.27,2.218,()=>{
   for(let i=0;i<4;i++){
    const A=i*pi*.5
    const V=(x,y,z=0)=>[x*cs(A)-y*sn(A),x*sn(A)+y*cs(A),z]
    beam(V(0,0),V(0,4.17),.162,wood)
    beam(V(.743,.86),V(.743,4.04),.079,oak)
    for(let j=0;j<8;j++){
     const y=.86+j*.397
     for(let k=0;k<4;k++){
      const P=(u,a)=>V(.053+.166*u,a,.008-.071*sn(u*pi/4))
      face(j===7?team:cream,P(k,y),P(k+1,y),P(k+1,y+.394),P(k,y+.394),PL,.82,1.11)
     }
     if(j===0||j===6)beam(V(.062,y+.083,.027),V(.701,y+.083,.027),.034,j?team:brass)
     beam(V(.724,y,.029),V(.763,y+.051,.029),.053,dark)
     beam(V(0,y,.04),V(.79,y,.04),.059,oak)
    }
   }
   for(let j=0;j<4;j++){
    const a=pi*.5*j
    beam([0,0,.303],[1.366*sn(a),1.366*cs(a),.041],.054,metal)
   }
   disc(0,0,.138,.376,wood,16);disc(0,0,.149,.27,metal,16)
   disc(0,0,.169,.188,brass,10);disc(0,0,.179,.104,dark,8)
   for(let j=0;j<8;j++)disc(.226*sn(j*pi/4),.226*cs(j*pi/4),.168,.023,gold,6)
  })
  hay(2.03,-.62,.82);hay(2.49,.56,.63);barrel(-1.58,1.19,1.09)
  bouquet(-.746,.042,1.979);bouquet(.74,.03,1.95)
  paving(0,1.92,.88,.86)
 }
 function bouquet(x,y,z,flowers=true){
  tube(x,y,z,.171,.282,.263,clay,BL,8);tube(x,y+.27,z,.27,.078,.27,oak,BL,8);tube(x,y+.34,z,.247,.017,.24,dark,BL,7)
  const tint=['#ef6143','#ffe8d9','#f6ba31','#8975a7'][Math.floor(rand()*4)]
  for(let i=0;i<14;i++){
   let a=i*TAU/14,v=.234+rand()*.16,b=x+v*sn(a),j=z+v*cs(a),r=y+.43+rand()*.34
   const c=i%2?'#8a9b45':'#58733b'
   face(c,[x,y+.32,z],[b+.107*cs(a),r-.106,j-.118*sn(a)],[b,r,j],[b-.103*cs(a),r-.078,j+.082*sn(a)],BL,.37,1.14)
   if(flowers&&i%2===0)tube(b,r-.04,j,.038,.061,.071,tint,BL,5)
  }
 }
 function paving(x,z,w,d){
  const count=3
  for(let i=0;i<count;i++){
   let a=x+(rand()-.5)*.24,b=z+i*d/count
   local(a,.037+i*.004,b,(rand()-.5)*.23,()=>box(0,0,0,w*(.65+rand()*.3),.039,d/(count*1.12),stone,RU))
  }
 }
 function cypress(x,y,z,h=1.84,r=.27){
  tube(x,y,z,r*.23,h*.47,r*.21,wood,BL,6)
  tube(x,y+h*.175,z,r*.66,h*.25,r,'#46632d',PL,8)
  tube(x,y+h*.425,z,r,h*.34,r*.76,'#66813b',PL,8)
  tube(x,y+h*.763,z,r*.76,h*.241,0,'#83a143',PL,8)
  for(let k=0;k<37;k++){
   const a=k*2.39,b=.191+.654*k/37,rho=(1-.84*Math.abs(b-.51))*r
   const pt=(v,u,R)=>[x+rho*R*sn(a+u),y+h*(b+v),z+rho*R*cs(a+u)]
   face(['#527939','#779b3e','#749342','#a2b94b'][k%4],pt(.017,0,.78),pt(.065,-.411,1.31),pt(.184,0,1.08),pt(.063,.357,1.24),PL,.48,1.14)
  }
 }
 // A split-board ridge shelters the straw lashings. The fenced yard and
 // everything in it belong to the same static mesh as the fabric of the house.
 function byre(){
  if(n!=='House (plot)'||era!==1||east||slav||norway||asian||mud)return false
  const bark='#57392b',fir='#926341',reed='#c09a64',ash='#a39885',clayPot='#b65233'
  const turf=['#939444','#7e833d','#a9a547','#84934a']
  function hen(x,z,a,tint,peck){
   local(x,.092,z,a,()=>{
    for(let i of [-1,1])box(i*.051,0,.03,.021,.147,.019,'#ce8727')
    oval(0,.222,0,.146,.15,.21,tint,7,4,peck?.32:-.14)
    oval(0,peck?.185:.348,.175,.094,.132,.093,tint,6,3,peck?.36:-.18)
    const y=peck?.119:.443
    oval(0,y,.247,.076,.082,.08,tint,6,3)
    tube(0,y+.056,.247,.052,.086,.038,'#b7311d',BL,5)
    face(gold,[-.047,y+.02,.308],[.047,y+.02,.308],[0,y-.034,.394],null)
    for(let i of [-1,1]){
     face('#4b382d',[i*.022,.2,-.08],[i*.125,.438,-.354],[i*.064,.466,-.218],null)
     face('#edbd85',[i*.149,.17,.062],[i*.127,.318,.041],[i*.089,.247,-.17],null)
    }
   })
  }
  box(0,-.43,.123,5.75,.5,5.028,'#b59868',PA)
  box(.922,.047,1.738,3.456,.029,1.655,'#ad8452',RU)
  local(0,0,-.726,0,()=>{
   box(0,-.437,0,4.97,.761,2.944,'#967c61',RU)
   box(0,.305,0,4.78,1.994,2.751,fir,WO,.57,.99)
   for(let s of [-1,1]){
    local(0,0,1.389*s,s===1?0:pi,()=>{
     const grain=['#9d754a','#ab8152','#a16b3d','#cb9863','#8e6241']
     for(let j=0;j<20;j++){
      const x=-2.379+j*.238
      face(grain[Math.floor(rand()*5)],[x,.29,0],[x+.23,.29,0],[x+.23,2.26,0],[x,2.26,0],WO,.63,.94)
     }
     box(0,.29,0,4.88,.146,.167,bark,WO)
     box(0,2.13,0,4.92,.17,.193,bark,WO)
     for(let i=0;i<5;i++){
      const x=(i-2)*1.165
      box(x,.269,.052,.135,2.04,.156,bark,WO)
      box(x,1.65,.116,.14,.561,.112,team)
      box(x,1.644,.144,.146,.055,.106,oak)
      beam([x,1.738,.08],[x,2.24,.42],.105,fir,.10,WO)
     }
     if(s>0){
      box(-1.673,.251,.049,1.064,1.879,.132,ink)
      box(-1.73,.255,.128,.923,1.815,.068,'#815333',WO)
      for(let y of [.425,1.785])box(-1.731,y,.171,.941,.103,.057,bark)
      beam([-2.107,.488,.182],[-1.315,1.809,.182],.085,fir,.091,WO)
      disc(-1.399,1.208,.227,.057,gold,7)
      for(let j=0;j<6;j++){
       const x=-2.291+.223*j
       beam([x,.253,.207],[x,.123,1.125],.211,j%2?ash:'#ad946c',.086,WO)
      }
      windowAt(.58,.994,.062,.5,.699,true)
      windowAt(1.76,1.076,.042,.383,.498)
     }else for(let t of [-1,1])windowAt(t*1.737,.98,.061,.55,.603,true)
    })
    local(s*2.39,0,0,s*pi*.5,()=>{
     face('#976b40',[-1.42,2.21,0],[1.42,2.21,0],[0,4.398,0],null,WO)
     box(0,2.139,0,3.21,.185,.217,bark,WO)
     box(0,2.25,0,.141,2.103,.14,bark,WO)
     for(let j of [-1,1]){
      beam([j*1.66,2.153,.086],[0,4.516,.086],.164,bark,.136,WO)
      beam([j*1.28,.327,.023],[j*.38,1.987,.023],.127,bark)
     }
     windowAt(0,1.053,.045,.484,.567,true)
     hanging(0,3.416,.139,.573,.692)
    })
   }
   for(let s of [-1,1]){
    const P=(u,t,lift=0)=>[u,2.229+2.254*t-.324*t*(1-t)+lift,s*(1-t)*1.836]
    face(bark,P(-2.772,0,-.082),P(2.772,0,-.082),P(2.772,1,-.12),P(-2.772,1,-.12),TH)
    for(let row=0;row<4;row++){
     const v=row/4,w=v+.25
     for(let j=0;j<19;j++){
      const x=-2.774+.292*j,y=x+.293,lift=.128*rand()
      const a=P(x,v,.09+lift*.35),b=P(y,v,.09+lift*.35)
      face(rand()>.36?reed:'#b08b5f',a,b,P(y,w),P(x,w),TH,1.2,.69)
      face('#8b6842',a,b,P(y,v,-.093),P(x,v,-.093),TH,.73,.41)
      for(let i=0;i<7;i++){
       const l=x+rand()*.273,drop=rand()*.147
       const q=P(l,v,.092),r=P(l+.034,v+.104,.126)
       face(i%2?'#ebd3a9':'#89603b',[q[0],q[1]-.071-drop,q[2]+s*.035],[q[0]+.026,q[1],q[2]+s*.016],r,null,TH,.61,1.15)
      }
     }
     for(let j=0;j<6;j++){
      const x=(j-3)*.919
      beam(P(x,v+.098,.131),P(x+.92,v+.093,.116),.039,'#845334')
     }
     for(let j of [-1,1])beam(P(j*2.79,v,-.01),P(j*2.79,w,-.052),.09,reed,.212,TH)
    }
    for(let j=0;j<19;j++){
     const x=-2.707+j*.3
     beam(P(x,1,.129),P(x,.903,.106+.027*rand()),.289,j%3?ash:'#c6bda8',.071,WO)
    }
    for(let j of [-1,1])beam([j*2.49,2.12,s*1.865],[j*2.49,4.522,0],.115,bark,.117,WO)
   }
   box(0,4.524,0,5.63,.105,.116,bark,WO)
   chimney(1.571,3.011,-.698,1.617)
  })
  // A low hen run with angled gate, hinges and two water pots.
  for(let [x,z,X,Z] of [[-.801,.895,-.858,2.482],[-.858,2.482,1.721,2.545],[1.721,2.545,2.672,2.344],[2.672,2.344,2.672,.727]]){
   fence(x,z,X,Z,.668,bark)
   if(x===1.721)beam([x,.119,z],[X,.48,Z],.075,wood)
  }
  hen(-.37,1.459,1.15,'#faf1d5',false)
  hen(.56,2.076,-.972,'#b96b3c',true)
  hen(1.55,1.744,1.983,'#e1ba7d',false)
  hen(.89,1.221,.37,'#faf0ce',true)
  for(let j=0;j<56;j++){
   const x=rand()*2.741-.625,z=rand()*1.19+1.171
   face('#ebc16b',[x,.084,z],[x+.042,.083,z],[x+.18,.08,z+.23*rand()-.11],null)
  }
  barrel(2.31,1.18,.76)
  crate(-2.16,2.287,.582)
  for(let i of [-1,1]){
   const x=-1.52+i*.191,z=2.187+.144*i
   tube(x,.056,z,.114,.217,.177,clayPot,PL,7)
   tube(x,.273,z,.179,.104,.115,clayPot,PL,7)
   tube(x,.38,z,.126,.032,.141,oak,BL,7)
   tube(x,.413,z,.114,.006,.114,ink,BL,7)
  }
  for(let i=0;i<53;i++){
   const x=(i%2?1:-1)*(2.617+rand()*.164),z=-2.29+rand()*4.424
   for(let j=0;j<3;j++)face(turf[i%4],[x,.055,z],[x+.055,.055,z-.048],[x+rand()*.37-.184,.156+rand()*.281,z+rand()*.178-.09],null,BL,.59,1.15)
  }
  return true
 }
 function home(){
  const upper=look(/Jettied|townhouse|Merchant|Townhouse/),h=(upper?3.65:2.31)+.052*era,straw=look(/Thatched|thatch|cottage/i)||era===1&&!east&&!brick
  pad(5.62,4.14,PA,'#bf9865')
  cottage(0,-.52,4.9,3.37,h,straw?thatch:tile)
  if(!east&&!asian){
   const frame='#613823',roof=straw?'#96613b':tile
   const timber=slav||norway
   const upperWall=upper||era>=3
   const W=upperWall?1.833:1.55,H=straw?1.891:1.55
   gable(-.38,h-.321,1.642,W,H,1.78,roof,timber?'#dca571':'#fff1c8')
   for(let s of [-1,1]){
    const x=-.38+s*W*.398
    beam([x,h-.742,1.201],[x,h-.401,1.607],.102,frame)
    for(let q of [-1,1]){
     const z=-.52+1.734*q
     if(!timber){
      beam([2.339*s,.435,z],[1.703*s,.835,z],.086,frame)
      beam([2.339*s,1.939,z],[1.746*s,1.545,z],.086,frame)
      box(s*1.026,.331,z,.118,Math.min(1.742,h-.434),.131,frame,WO)
     }
    }
   }
   if(upper){
    box(0,1.928,1.221,5,.16,.218,frame,WO)
    for(let j=-6;j<=6;j++)box(j*.362,1.817,1.267,.119,.116,.221,wood)
   }
  }
  local(-1.43,0,1.93,0,()=>{crate(0,0,.74);barrel(-.73,.19,.81);barrel(.5,.4,.59)})
  fence(2.77,-2.36,2.77,2.48);fence(2.77,2.48,1.14,2.48)
  local(1.71,.03,1.69,.06,()=>{
   for(let j=0;j<3;j++)bouquet((j-1)*.52,.045,.112*(j%2))
  })
  paving(0,1.708,1.18,.89)
  if(era>=4||upper)hanging(1.09,h-.14,1.22,.47,.74)
 }
 // The granary grows a second receiving shed and a tiled weather cap
 // when modernized. Both stages share the same open grain drum and yard.
 function granary(){
  const upper=era>=2,limestone='#f0d7ad',ashlar='#c8ad83',umber='#66391f',straw='#efbf57'
  const roof='#c6552c',tiles=['#ce592f','#dd6a38','#be492b','#e98048','#cb6137']
  const fired=()=>tiles[Math.floor(rand()*tiles.length)]
  const H=upper?4.7:4.08,ox=upper?0:-.42,oz=-.61
  function urn(x,z,s,c){
   local(x,.07,z,0,()=>{
    const lathe=(y,r,h,R,col)=>tube(0,y*s,0,r*s,h*s,R*s,col,PL,10)
    lathe(0,.154,.514,.306,c);lathe(.512,.306,.22,.123,c)
    lathe(.731,.123,.114,.137,c);lathe(.84,.159,.05,.156,'#ef9956')
    lathe(.89,.124,.004,.124,ink);lathe(.48,.307,.041,.311,cream)
    for(let d of [-1,1]){
     beam([d*.143*s,.806*s,0],[d*.322*s,.733*s,0],.062*s,c)
     beam([d*.322*s,.733*s,0],[d*.26*s,.54*s,0],.06*s,c)
    }
   })
  }
  function sacks(x,z,size){
   for(let j=0;j<3;j++){
    const dx=x+(j-1)*.434*size,dz=z+(j===1?-.394:.03)*size,h=size*(j===1?1.09:j===0?.85:.73)
    const c=j===1?'#e7d4a3':j===0?'#d1b073':'#f6d69d'
    tube(dx,.07,dz,.186*size,.36*h,.267*size,c,PL,8)
    tube(dx,.07+.36*h,dz,.267*size,.37*h,.085*size,c,PL,8)
    tube(dx,.07+.73*h,dz,.101*size,.04,.091*size,umber,WO,8)
    tube(dx,.11+.73*h,dz,.084*size,.088,.16*size,c,PL,8)
   }
  }
  function shed(x,z,angle){
   local(x,0,z,angle,()=>{
    const W=1.107,D=1.011,h=2.276
    box(0,.055,0,W*2,h,D*2,limestone,ST)
    box(0,.053,0,W*2+.117,.333,D*2+.116,ashlar,RU)
    for(let side of [-1,1]){
     box(side*(W-.11),.319,D,.232,h-.31,.23,cream,ST)
     box(side*(W-.11),h-.203,D,.287,.16,.3,ashlar)
     local(side*W,0,.39,side*pi*.5,()=>{
      windowAt(0,1.034,.018,.456,.675,true)
     })
    }
    arch(0,.129,D+.118,1.292,1.913,cream,wood,true)
    stairs(0,D+.083,.157,1.427,.3,2,ashlar)
    box(0,h-.065,0,2*W+.247,.197,2*D+.192,umber,WO)
    const A=W+.233,B=D+.183,Y=h+.104,R=Y+.983
    for(let side of [-1,1]){
     const v=(u,z,offset=0)=>[side*A*u,R+(Y-R)*u+offset,z]
     face(roof,v(1,B),v(1,-B),v(0,-B),v(0,B),TI)
     for(let j=-6;j<=6;j++)beam(v(1,j*.193,.052),v(0,j*.193,.052),.077,fired(),.077)
     for(let k=1;k<=4;k++)beam(v(k*.25,B,.014),v(k*.25,-B,.014),.033,'#e68247')
     face(cream,v(-1,B*side),v(1,B*side),v(0,B*side),null,PL)
     beam(v(1,B),v(0,B),.156,'#eb9c63')
     box(side*A,Y-.083,0,.137,.14,B*2,roof)
    }
    box(0,Y-.036,B,2.4,.15,.136,limestone)
    disc(0,Y+.318,B+.015,.208,umber,12)
    disc(0,Y+.318,B+.024,.151,team,12)
    crest(0,Y+.318,B+.035,.24,.254)
    beam([0,R+.047,-B],[0,R+.047,B+.066],.148,fired())
   })
  }
  function canvasStall(x,z,a,w){
   local(x,0,z,a,()=>{
    const h=upper?2.16:1.955,d=1.368,cols=upper?9:7
    for(let side of [-1,1]){
     const X=(w*.5-.099)*side
     box(X,.068,d-.11,.113,h+.066,.113,umber,WO)
     beam([X,h-.51,d-.11],[X,h+.161,d-.857],.082,oak)
     box(X,h-.058,d-.11,.134,.069,.136,brass)
    }
    box(0,h-.053,d-.117,w,.095,.105,wood,WO)
    // The bowed canopy has a cloth valance and a sewn gold edge.
    const pt=(j,k)=>[(j/cols-.5)*w,h+.093+.548*(1-k)+.117*sn(k*pi),d*k]
    for(let j=0;j<cols;j++){
     const c=j%2?'#fff1c8':team
     for(let k=0;k<5;k++)face(c,pt(j,k*.2),pt(j+1,k*.2),pt(j+1,k*.2+.2),pt(j,k*.2+.2),PL,.92,1.17)
     const A=pt(j,1),B=pt(j+1,1),C=[A[0],h-.149,d],D=[B[0],h-.149,d]
     face(c,C,D,B,A,PL)
     face(c,D,C,[(A[0]+B[0])/2,h-.225,d],null,PL)
     box((A[0]+B[0])*.5,h-.134,d,w/cols,.029,.019,gold)
    }
    sacks(.15,d-.196,.836)
   })
  }
  pad(6.39,5.641,PA,'#d7bb8d')
  local(ox,0,oz,0,()=>{
   const N=32,point=(j,r,y)=>[sn(j*TAU/N)*r,y,cs(j*TAU/N)*r]
   // Hollow stonework with a shaded inner wall and individually cut coping.
   const course=(y,r,h,R,c,t=ST,q=.78,Q=1)=>{
    for(let j=0;j<N;j++)face(c,point(j,r,y),point(j+1,r,y),point(j+1,R,y+h),point(j,R,y+h),t,q,Q)
   }
   course(-.24,2.225,.764,2.177,ashlar,RU)
   course(.511,2.134,H-.511,2.084,limestone)
   course(.443,2.214,.157,2.182,stone)
   course(H-.837,2.12,.172,2.118,team,BL)
   course(H-.674,2.14,.085,2.159,cream,BL)
   course(H-.784,1.89,.83,1.911,'#d6b990',ST,.38,.84)
   for(let j=0;j<N;j++){
    const a=j+.014,b=j+.986,c=j%3?limestone:'#f8eaca'
    face(c,point(a,2.178,H-.199),point(b,2.178,H-.199),point(b,2.178,H),point(a,2.178,H),ST)
    face(c,point(a,2.178,H),point(b,2.178,H),point(b,1.901,H),point(a,1.901,H),ST)
    if(upper){
     face(fired(),point(j,2.455,H-.345),point(j+1,2.455,H-.345),point(j+1,1.899,H+.108),point(j,1.899,H+.108),TI,.81,1.14)
     for(let k of [j,j+.5])beam(point(k,2.488,H-.348),point(k,1.892,H+.107),.074,fired())
    }
   }
   if(upper){
    course(H-.422,2.46,.092,2.46,'#9b4122',WO)
    course(H+.035,1.894,.076,1.913,'#e58d56',BL)
   }
   for(let j=0;j<12;j++)local(0,0,0,(j+.5)*TAU/12,()=>{
    if(upper)beam([0,H-.71,2.074],[0,H-.392,2.377],.087,umber)
    if(j===0||j===11)return
    box(0,H-1.6,2.101,.279,.541,.058,ink)
    for(let u of [H-1.632,H-1.078])box(0,u,2.122,.41,.068,.134,ashlar)
    for(let u of [-.066,.066])box(u,H-1.605,2.134,.034,.536,.071,wood,WO)
   })
   // The grain bed is low enough to expose the inside of the silo.
   course(H-.599,1.91,.307,1.456,straw,TH,.74,.98)
   course(H-.292,1.456,.202,.041,'#efbd59',TH,.95,1.17)
   tube(0,H-.104,0,.104,.026,0,'#ffd77b',PL,10)
   for(let k=0;k<475;k++){
    const a=rand()*TAU,r=Math.sqrt(rand())*1.861,y=H-.082-.138*r-Math.max(0,r-1.456)*.537+rand()*.028
    const x=r*sn(a),z=r*cs(a),q=rand()*TAU
    const point=(i,j)=>[x+i*cs(q)-j*sn(q),y,z+j*cs(q)+i*sn(q)]
    face(k%3?'#ffe89a':'#d59030',point(-.052,0),point(0,.026),point(.049,0),point(0,-.028),BL,.74,1.17)
   }
  })
  if(upper){
   for(let s of [-1,1])shed(s*1.909,.962,s*.415)
   canvasStall(0,1.42,0,2.127)
   for(let s of [-1,1]){
    urn(s*2.714,-.446,.961,'#c46c38')
    urn(s*2.212,-.859,.667,'#a94b2c')
    sacks(s*2.432,-1.778,.801)
   }
   urn(-1.061,2.968,.847,'#af5030')
   urn(-1.657,2.846,.604,'#da7934')
  }else{
   shed(-1.242,1.203,-.097)
   canvasStall(1.539,.723,.458,2.276)
   urn(2.449,-.639,1.231,'#bd582d')
   urn(2.167,-.018,.837,'#924628')
   sacks(2.174,-1.582,1.102)
   crate(-2.866,1.551,.686)
   barrel(-2.848,.691,.896)
   urn(1.876,2.46,1.062,'#dc7335')
   urn(2.464,2.211,.71,'#a44a29')
  }
  local(ox,0,oz,2.023,()=>{
   const X=2.082,Y=H+.838
   box(0,H-1.812,X,.16,2.712,.145,umber,WO)
   box(0,Y-.039,X,.154,.144,1.853,wood,WO)
   beam([0,Y-.703,X],[0,Y,X+.656],.112,oak)
   box(0,Y+.026,X-.782,.34,.128,.339,metal)
   for(let x of [-.818,.777])box(0,Y-.047,X+x,.184,.174,.059,brass)
   tube(0,Y-.172,X+.761,.088,.131,.091,dark,BL,8)
   // The cable and bucket are driven by one winch phase.
   animated('hoistRope',0,Y-.142,X+.761,()=>box(0,-1,0,.031,1,.031,oak))
   animated('hoistPail',0,Y-.142,X+.761,()=>{
    tube(0,-.699,0,.171,.414,.236,wood,WO,10)
    tube(0,-.291,0,.241,.043,.245,metal,BL,10)
    tube(0,-.646,0,.185,.049,.192,metal,BL,10)
    tube(0,-.25,0,.217,.015,.213,straw,TH,10)
    for(let s of [-1,1])beam([0,0,0],[s*.227,-.264,0],.022,metal)
   })
  })
  bouquet(-2.872,.068,-2.208)
  bouquet(2.819,.068,-2.266,false)
 }
 function workshop(){
  if(n==='Granary')return granary()
  const grain=look(/Granary|Bakery|Malthouse|Storehouse|Tithe barn/),beer=look(/Tavern|Brewery|Malthouse|Brewhouse/),smith=look(/Forge|smithy|Bloomery|workshop|Bakery|Brewery|Brewhouse/i),lumber=look(/Lumber|Sawpit|Woodcutter/),hunt=look(/Hunting/),medic=look(/Infirmary|Apothecary/),silk=look(/Weaver|Tailor|Cobbler|Tannery/),war=look(/Mercenary|Armoury|Siege|Imperial/)
  const size=grain?3.29:beer||medic||war?3.68:hunt||lumber?1.99:2.47
  pad(6.4,4.92,PA,'#bba181')
  cottage(-.61,-.87,4.8,2.78,size,hunt||lumber?thatch:tile,smith?clay:plaster,smith?BR:siding,true,smith||beer||medic)
  if(grain){
   const H=look(/Granary/)?3.52:2.11
   tube(2.07,.2,-.25,1.14,H,1.04,plaster,WO,10)
   tube(2.07,H+.17,-.25,1.32,1.41,.13,thatch,TH,10)
   for(let h of [.31,H*.91])tube(2.07,h,-.25,1.14,.167,1.16,wood,BL,10)
   crate(-2.44,1.22,.81);crate(-2.36,1.26,.62,.86);barrel(-1.69,1.45,.95);hay(-2.67,1.89,.63)
   if(!smith&&!look(/Storehouse/))hay(1.93,1.7,.78)
  }else if(!lumber&&!hunt){
   for(let i of [-1,1])box(i*2.83,.08,2.29,.146,2.15,.146,wood,WO)
   box(0,2.09,2.28,5.86,.148,.158,wood,WO)
   for(let i=0;i<9;i++){
    let X=i*.64-2.88
    const c=medic?i%2?'#7b2026':light:beer?i%2?thatch:light:war||smith?tile:i%2?team:cream
    face(c,[X,2.19,2.37],[X+.64,2.19,2.37],[X+.64,2.71,.41],[X,2.71,.41],smith?roofMap(tile):PL,.86,1)
    if(!smith)box(X+.32,1.987,2.35,.648,.219,.05,c)
   }
  }
  if(smith){
   const X=1.89
   box(X,.06,1.31,1.58,1.89,1.56,clay,BR)
   box(X,.07,2.18,1.74,.35,.46,stone,ST)
   tube(X,1.95,1.29,.964,1.02,.424,clay,BR,8)
   box(X,2.81,1.28,.75,2.08,.75,clay,BR)
   box(X,4.74,1.28,.88,.17,.88,stone,ST);box(X,4.91,1.28,.63,.03,.63,ink);smoke(X,4.932,1.28,1.19)
   arch(X,.406,2.108,.88,1.17,stone,'#5d180c')
   disc(X,.82,2.21,.39,'#e2531e');disc(X,.74,2.229,.29,'#ffb224');disc(X,.63,2.235,.19,'#ffec8c')
   if(!grain){
    tube(-1.56,.07,1.91,.413,.63,.342,wood,WO)
    box(-1.56,.69,1.91,.82,.22,.59,metal);box(-1.56,.89,1.91,.44,.28,.434,dark);box(-1.56,1.13,1.91,.94,.18,.44,metal)
    beam([-1.15,1.19,1.91],[-.83,1.25,1.91],.165,metal)
   }
  }
  if(lumber||hunt){
   fence(-3.01,-2.14,-3.01,2.3);fence(-3.02,2.31,-.7,2.31)
   for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
    const x=-2.68+(i+.5*j)*.45,y=.31+j*.38
    box(x,y-.209,1.51,.419,.43,1.75,wood,WO);disc(x,y,2.395,.198,oak,8);disc(x,y,2.409,.119,thatch,8)
   }
   if(!hunt)for(let j of [-1,1])box(1.736,.07,1.45+j*.45,1.47,.74,.12,wood,WO)
   if(hunt)for(let j of [-1,1])box(1.736+j*.52,.06,1.39,.12,2.09,.12,wood,WO)
   if(hunt)box(1.73,.42,1.39,1.08,1.67,.086,'#be7944',PL)
   else box(1.74,.825,1.42,1.29,.22,1.95,oak,WO)
  }
  if(beer||!grain&&!smith&&!hunt&&!lumber){
   barrel(-2.44,1.48,.98);barrel(-1.81,2.03,.82);crate(-1.27,1.61,.71)
   if(!smith){
    box(1.72,.1,1.99,1.78,.73,.77,oak,WO)
    box(1.72,.82,1.99,1.91,.13,.86,wood)
    for(let i=0;i<4;i++){
     let c=silk?[team,thatch,light,'#bf422a'][i]:look(/Gem/)?['#ac2136','#40ab9a','#2576c5',gold][i]:medic?'#6c9473':clay
     tube(1+i*.439,.95,1.98,.2,.29,.12,c,BL,7)
    }
   }
  }
  if(medic){
   bouquet(.46,.13,2.129);bouquet(-1.25,.78,1.622)
   box(-.49,2.61,.623,.795,.795,.09,cream)
   box(-.49,2.74,.7,.084,.535,.05,'#4e7043')
   face('#648649',[-.494,2.86,.728],[-.727,2.934,.728],[-.786,3.187,.728],[-.584,3.108,.728])
   face('#497446',[-.482,3.01,.728],[-.211,3.077,.728],[-.192,3.315,.728],[-.369,3.244,.728])
  }
  if(war||look(/Guildhall|Courthouse|Royal Road/)){
   pennant(-1.83,size+.83,-.87,1.99);hanging(-2.83,2.14,2.395,.52,.86)
  }
 }
 function mining(){
  const ore=look(/Mine/)
  pad(6.49,5,RU,'#9b7958')
  for(let j=0;j<24;j++){
   let x=rand()*4.6-2.3,z=rand()*2.2-1.6,h=(2.65-.41*Math.abs(x)-z*.49)*(.32+rand()*.7),r=rand()*.63+.51
   tube(x,.07,z,r,h,r*.34,ore?j%4?'#6b6661':'#9e7f54':j%4?stone:base,RU,5,.31*j)
  }
  local(.52,0,.86,0,()=>{
   box(0,.1,0,2.85,1.83,1.21,base,ST);box(0,.06,.63,1.76,1.67,.083,ink)
   for(let s of [-1,1]){
    box(s,.07,.69,.27,2.1,.28,wood,WO);box(s*.57,.09,1.13,.098,.176,1.56,metal)
    beam([s*.46,1.91,.83],[s,1.29,.83],.167,oak)
   }
   box(0,1.83,.71,2.93,.36,.33,oak,WO)
   for(let i=0;i<4;i++)box(0,.1,.76+i*.34,1.54,.114,.135,wood)
  })
  box(-2.17,0,.76,.35,3.98,.34,wood,WO);beam([-2.2,2.11,.76],[-.42,4.39,.78],.18,wood);beam([-2.65,3.63,.76],[.623,4.93,.81],.228,oak)
  box(.4,2.83,.85,.063,2,.065,dark);tube(.4,2.46,.85,.284,.464,.387,oak,WO,9)
  crate(-2.44,1.77,.76);barrel(-1.56,2.04,.81)
 }
 function crescentHarbour(){
  const marble='#f8edd5',honey='#ccb38c',bronze='#b57a38',basalt='#66615c',sail='#fff5d5'
  // Salt-weathered masonry on the landward side. The two piers run out
  // from the quayside in local +Z, leaving a berth for the courier.
  box(0,-.94,-1.23,7.44,1.15,3.54,base,ST)
  box(0,.21,-1.23,7.58,.22,3.63,honey,ST)
  box(0,.43,-1.23,7.66,.08,3.68,marble,PA)
  const arc=(a,r,y)=>[sn(a)*r,y,.53-cs(a)*r]
  // A continuous stone arcade with a fan of separate roof panels.
  const bays=14,step=2.58/bays
  for(let i=0;i<bays;i++){
   const a=-1.29+i*step,b=a+step
   for(const [inner,outer,y,h,c,t] of [
    [2.78,4.14,.02,.78,honey,ST],[2.67,4.2,.8,.123,marble,PA],
    [3.83,4.01,.92,1.72,'#b6a58c',ST],[2.79,4.13,2.64,.18,marble,ST],
    [2.76,4.16,2.82,.095,bronze,BL],[2.7,4.21,2.915,.125,marble,ST]
   ]){
    for(let r of [inner,outer])face(c,arc(a,r,y),arc(b,r,y),arc(b,r,y+h),arc(a,r,y+h),t,.7,1)
    if(!i||i===bays-1){
     const end=i===0?a:b
     face(c,arc(end,inner,y),arc(end,outer,y),arc(end,outer,y+h),arc(end,inner,y+h),t)
    }
    face(c,arc(a,inner,y+h),arc(b,inner,y+h),arc(b,outer,y+h),arc(a,outer,y+h),PA)
   }
   face('#b65427',arc(a,2.7,3.04),arc(b,2.7,3.04),arc(b,4.2,3.32),arc(a,4.2,3.32),TI)
   face(honey,arc(a,4.2,3.04),arc(b,4.2,3.04),arc(b,4.2,3.32),arc(a,4.2,3.32),ST)
   if(i===0||i===bays-1){
    const end=i===0?a:b
    face(marble,arc(end,2.7,3.04),arc(end,4.2,3.04),arc(end,4.2,3.32),null,ST)
   }
   beam(arc(a,4.2,3.32),arc(b,4.2,3.32),.072,marble)
   if(i%2===0)beam(arc(a,2.7,3.04),arc(a,4.2,3.32),.055,marble)
   if(i===6||i===7)continue
   const v=arc(a+step/2,3.8,.93)
   local(...v,-a-step/2,()=>{
    box(0,0,0,.49,1.46,.065,'#48403b',WO)
    box(0,1.47,0,.58,.065,.09,honey)
   })
  }
  function column(x,z,y,h,r){
   box(x,y,z,r*3.13,.14,r*3.13,marble,ST)
   tube(x,y+.14,z,r*1.35,.105,r,stone,BL,8)
   tube(x,y+.245,z,r,h-.485,r*.84,marble,BL,10)
   tube(x,y+h-.24,z,r*.86,.081,r,bronze,BL,8)
   tube(x,y+h-.16,z,r,.092,r*1.4,stone,BL,8)
   box(x,y+h-.068,z,r*3,.068,r*3,marble,ST)
  }
  for(let j=-7;j<=7;j++){
   if(Math.abs(j)<3)continue
   const [x,y,z]=arc(j*step,2.986,.92)
   local(x,y,z,-j*step,()=>column(0,0,0,1.72,.121))
  }
  // Magistrate's entrance, gold compass disk and gabled tile roof.
  box(0,.51,-1.79,2.71,.48,2.96,marble,ST)
  box(0,.99,-2.16,2.31,2.4,2.04,'#ebd9b8',ST)
  arch(0,.99,-1.112,1.06,2.05,marble,wood,true)
  for(const s of [-1,1]){
   column(s*.95,-.613,.99,2.21,.16)
   box(s*1.18,1.05,-2.6,.18,2.2,.32,marble,ST)
   for(let j=0;j<3;j++)box(s*1.215,3.38,-.97-j*.87,.165,.22,.21,honey)
  }
  stairs(0,-.352,.991,1.86,.97,6,marble)
  box(0,3.2,-1.83,2.74,.22,3.14,honey,ST)
  box(0,3.42,-1.83,2.95,.132,3.28,marble)
  for(const side of [-1,1]){
   const z=-1.83+side*1.598
   face(marble,[-1.42,3.55,z],[1.42,3.55,z],[0,4.395,z],null,PL)
   face(honey,[-1.15,3.604,z+side*.007],[1.15,3.604,z+side*.007],[0,4.29,z+side*.007],null,ST)
   face('#d76936',[1.48*side,3.55,-.18],[1.48*side,3.55,-3.48],[0,4.41,-3.48],[0,4.41,-.18],TI)
   for(const end of [-.18,-3.48])beam([1.51*side,3.53,end],[0,4.445,end],.107,marble)
   for(let j=0;j<9;j++)beam([side*1.481,3.57,-.432-j*.345],[0,4.424,-.432-j*.345],.043,'#f09155')
  }
  beam([0,4.43,-3.5],[0,4.43,-.17],.126,'#ecd0a2')
  disc(0,3.85,-.199,.204,bronze,16);disc(0,3.85,-.19,.166,team,16)
  for(let j=0;j<4;j++){
   let a=j*pi*.5
   face(gold,[.177*sn(a),3.85+.177*cs(a),-.179],[.052*cs(a),3.85-.052*sn(a),-.179],[-.052*cs(a),3.85+.052*sn(a),-.179],null)
  }
  for(let s of [-1,1]){
   // Two landing stages, oak fenders and bronze mooring cleats.
   const x=s*2.35
   box(x,-.11,2.42,1.21,.42,3.77,wood,WO)
   for(let k=0;k<16;k++)box(x,.31,.693+k*.233,1.32,.128,.223,k%4===0?'#b18c5a':'#cd995d',WO)
   for(let edge of [-1,1])for(let q=0;q<3;q++){
    const X=x+edge*.603,Z=.87+q*1.6
    tube(X,-.91,Z,.1,1.57,.097,wood,WO,7)
    tube(X,.622,Z,.11,.08,.113,basalt,BL,7)
    if(edge===-s)tube(X,.49,Z,.112,.066,.112,bronze,BL,7)
   }
   box(s*1.35,.51,.19,.432,.21,.43,marble,ST)
   cypress(s*1.35,.72,.19,1.29,.19)
  }
  for(let j=0;j<2;j++)crate(-2.44,.95+j*.49,.449,.438)
  crate(-2.43,1.17,.34,.889)
  local(0,.39,0,0,()=>{barrel(2.42,1.14,.63);barrel(2.34,1.68,.54);barrel(2.63,1.44,.51)})
  // Merchant's striped shade and a pair of tall wine amphorae.
  for(let j=0;j<7;j++){
   let x=-2.953+j*.206
   face(j%2?team:sail,[x,1.64,.91],[x+.206,1.64,.91],[x+.206,2.048,-.52],[x,2.048,-.52],PL)
   face(j%2?team:sail,[x,1.64,.91],[x+.206,1.64,.91],[x+.103,1.49,.936],null,PL)
  }
  for(const x of [-2.919,-1.55])box(x,.51,.91,.057,1.18,.063,oak)
  for(const x of [1.73,2.08]){
   tube(x,.51,.161,.084,.269,.18,'#c17043',PL,9)
   tube(x,.779,.161,.18,.146,.067,'#db9057',PL,9)
   tube(x,.925,.161,.068,.142,.077,clay,BL,8)
   tube(x,1.066,.161,.112,.048,.1,honey,BL,8)
  }
  // Double-ended hull, plank seams, curved cutwater, bronze ram and eyes.
  const rig=[]
  function rigPart(tag,draw){
   const first=p.length/3
   draw()
   rig.push([tag,first,p.length/3])
  }
  const stations=[[-1.7,.08,.78],[-1.42,.45,.574],[-.92,.599,.481],[.2,.63,.456],[.92,.592,.512],[1.55,.335,.674],[1.91,.042,.916]]
  for(const s of [-1,1]){
   for(let i=1;i<stations.length;i++){
    const [z0,r0,h0]=stations[i-1],[z1,r1,h1]=stations[i],z=2.428
    let prev=null
    for(const [v,r,c] of [[-.54,.32,wood],[.01,.824,'#744127'],[.219,.974,'#a86836'],[.321,1.008,team],[0,1.04,'#ac7041']]){
     const pair=[[s*r*r0,v===0?h0:v,z+z0],[s*r*r1,v===0?h1:v,z+z1]]
     if(prev)face(c,prev[0],prev[1],pair[1],pair[0],WO)
     prev=pair
    }
    beam(...prev,.078,'#efbb71')
    face('#b68a56',[0,.396,z+z0],[s*r0,.396,z+z0],[s*r1,.396,z+z1],[0,.396,z+z1],WO)
   }
   for(let j=0;j<7;j++){
    const z=1.647+j*.272
    rigPart(j+1,()=>{
     beam([s*.32,.56,z],[s*1.2,.054,z-.41],.035,oak)
     beam([s*1.2,.054,z-.41],[s*1.5,-.076,z-.548],.128,honey,.04,WO)
    })
    tube(s*.56,.407,z-.112,.046,.2,.04,metal,BL,5)
   }
   beam([s*.235,.56,4.083],[s*.23,.66,4.09],.095,sail)
   beam([s*.268,.58,4.104],[s*.267,.62,4.111],.053,ink)
  }
  for(let i=0;i<7;i++)box(0,.417,1.609+i*.284,1.071,.063,.151,'#6f3a22',WO)
  beam([0,.297,4.017],[0,1.16,4.455],.129,bronze)
  beam([0,1.15,4.45],[0,1.39,4.364],.13,gold)
  beam([0,1.39,4.364],[0,1.4,4.166],.137,bronze)
  beam([0,.228,4.11],[0,.254,4.81],.108,gold)
  beam([0,.44,.978],[0,.94,.717],.116,bronze)
  // Custom quadrilateral strips describe the billowing canvas and bolt ropes.
  tube(0,.445,2.21,.078,3.12,.046,wood,WO,8)
  tube(0,3.565,2.21,.093,.173,0,gold,BL,8)
  for(const end of [-1,1]){
   beam([0,3.5,2.21],[0,end<0?.967:1.168,2.21+end*(end<0?1.513:2.198)],.022,dark)
   beam([0,3.31,2.21],[end*.575,.542,1.568],.018,oak)
   beam([end*1.104,3.208,2.224],[end*.537,.543,3.4],.018,dark)
  }
  function cloth(u,t){return [u*(1.053-.105*sn(t*pi)),3.217-t*1.914+.156*u*u*(1-t),2.251+.44*sn(t*pi)*(1-.16*u*u)]}
  for(let j=0;j<9;j++){
   const a=j*2/9-1,b=a+2/9
   for(let k=0;k<6;k++){
    const c=k/6,d=c+1/6
    rigPart(8,()=>{
     face(j%2?sail:team,cloth(a,c),cloth(b,c),cloth(b,d),cloth(a,d),PL,.925,1.07)
     if(!j||j===8)beam(cloth(j?b:a,c),cloth(j?b:a,d),.028,gold)
    })
   }
  }
  beam([-1.22,3.385,2.264],[1.22,3.385,2.264],.066,wood)
  beam([-1.09,1.303,2.25],[1.09,1.303,2.25],.055,oak)
  for(let j=0;j<8;j++){
   const x=(j-3.5)*.24
   beam([x,3.383,2.248],[x,3.218+.15*x*x,2.248],.027,wood)
  }
  // Keep the entire quay in one draw. One byte per vertex distinguishes
  // the fixed stonework, the seven pairs of oars and the striped canvas.
  const tags=new Uint8Array(p.length/3)
  for(const [tag,start,end] of rig)tags.fill(tag,start,end)
  finish('masonry')
  const quay=group.children[group.children.length-1]
  quay.geometry.setAttribute('rigging',new T.BufferAttribute(tags,1))
  if(!makeModel.harbourMaterial){
   const surface=material.clone()
   surface.onBeforeCompile=shader=>{
    weatherSurface(shader)
    shader.uniforms.uWind=breeze;shader.uniforms.uClock=clock
    shader.vertexShader='attribute float rigging; uniform float uWind,uClock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     if(rigging>7.5){
      // The canvas and bolt ropes share the same travelling wave. Both
      // yardarms stay pinned, including the arched upper edge.
      float u=position.x/1.053;
      float v=clamp((position.y-1.303)/(1.914+.156*u*u),0.,1.);
      float air=.036+.106*clamp(uWind,0.,1.);
      float gust=sin(1.71*uClock-1.24*u+.88*v)+.31*sin(3.83*uClock-3.5*u-5.8*v);
      transformed.z+=air*gust*4.*v*(1.-v);
     }else if(rigging>.5){
      float side=sign(position.x);
      vec3 pin=vec3(side*.56,.422,1.535+(rigging-1.)*.272);
      vec3 o=position-pin;
      float phase=uClock*1.77-.069*rigging;
      float lift=side*.073*sin(phase),sweep=side*.095*cos(phase);
      o.xy=mat2(cos(lift),sin(lift),-sin(lift),cos(lift))*o.xy;
      o.xz=mat2(cos(sweep),sin(sweep),-sin(sweep),cos(sweep))*o.xz;
      transformed=pin+o;
     }
    `)
   }
   makeModel.harbourMaterial=surface
  }
  quay.material=makeModel.harbourMaterial
 }
 function docks(){
  if(n==='Dock')return crescentHarbour()
  const ship=look(/Dock|boathouse/),lighthouse=look(/Lighthouse/)
  box(0,-.32,-1,6.11,.69,3.44,oak,WO)
  for(let i of [-1,1]){
   box(i*2.11,-.19,1.84,1.32,.56,4.06,oak,WO)
   for(let j=0;j<5;j++)tube(i*2.61,-1.7,j*1.52-2.64,.16,2.448,.14,wood,WO,8)
  }
  if(lighthouse){
   for(let i=0;i<4;i++)tube(0,.32+i*1.34,-1.07,1.78-i*.212,1.36,1.57-i*.212,i%2===0?cream:clay,ST,10)
   arch(0,.37,.71,.852,1.72,stone,wood,true)
   tube(0,5.66,-1.07,1.35,.23,1.35,base,ST,12)
   tube(0,5.9,-1.07,.75,1.27,.68,gold,BL,8)
   for(let i=0;i<8;i++)local(0,5.9,-1.07,TAU*i/8,()=>pole(0,0,.97,1.39,stone,.17))
   tube(0,7.23,-1.07,1.3,1.26,0,tile,roofMap(tile),12)
  }else cottage(-.29,-1.05,4.21,2.44,2.23,ship?tile:thatch,oak,WO,true,false)
  if(!lighthouse){
   for(let i=0;i<7;i++){
    let w=Math.min(1.65,2.29-Math.abs(3-i)*.54)
    box(0,-.49,2.16+(i-3)*.51,w,.88,.57,wood,WO)
    box(0,.385,2.16+(i-3)*.51,w*.82,.091,.5,oak)
   }
   if(ship){
    box(0,.47,2.253,.134,3.86,.14,wood);box(0,3.98,2.25,2.39,.079,.13,oak)
    for(let j=-2;j<=2;j++){
     let x=j*.417
     face(j%2?team:light,[x-.209,1.81,2.35],[x+.209,1.81,2.35],[x+.209,3.98,2.25],[x-.209,3.98,2.25],PL)
    }
   }
  }
  crate(-2.04,2.31,.84,.38);crate(-2.07,1.49,.65,.38);pennant(2.48,.41,.81,2.12)
 }
 function shrine(){
  const grave=look(/Burial/),pit=look(/Burning/),well=look(/well|cistern/i)
  pad(6.4,4.76)
  if(grave){
   yard(6.24,4.66,.57)
   for(let i=0;i<12;i++){
    let x=i%4*1.44-2.16,z=Math.floor(i/4)*1.44-1.54
    box(x,.07,z,.775,.17,.99,base,RU)
    box(x,.24,z-.45,.47,.74,.18,stone,ST)
    box(x,.64,z-.45,.73,.173,.187,stone)
   }
  }else if(pit){
   for(let i=0;i<18;i++)local(0,0,0,i*TAU/18,()=>box(0,.07,1.84,.628,.53,.42,base,RU))
   tube(0,.09,0,1.75,.28,1.64,'#702714',BL,16)
   smoke(0,1.73,0,1.38)
  animated('fire',0,.32,0,()=>{
    for(let i=0;i<18;i++){
     let x=1.21*sn(i*2.12),z=1.21*cs(i*2.12)
     tube(x,0,z,.49,1+rand()*1.74,0,i%3?'#da4716':'#f48118',BL,6)
    }
    tube(0,0,0,1.11,3.64,0,'#ffc635',BL,8)
   })
  }else if(well){
   tube(0,.064,0,2.31,.39,2.28,stone,ST,12);tube(0,.45,0,1.89,.046,1.89,'#389baa',BL,12)
   for(let i=0;i<10;i++)local(0,.42,0,i*TAU/10,()=>pole(0,0,2.03,1.96,cream,.32))
   if(look(/cistern/i))dome(0,2.36,0,2.27)
   else tube(0,2.38,0,2.58,1.56,0,tile,roofMap(tile),10)
  }else{
   for(let j=0;j<4;j++)box(0,.07+j*.23,0,4-j*.57,.244,4-j*.57,stone,ST)
   tube(0,.96,0,1.05,3.49,.47,light,ST,4,pi*.25);tube(0,4.41,0,.521,.78,0,gold,BL,4,pi*.25)
   for(let s of [-1,1]){pennant(2.45*s,.07,1.19,2.44);tube(2.45*s,.08,1.19,.39,.57,.287,base,ST)}
  }
 }
 function wall(){
  const log=look(/palisade/i),gate=look(/gate|postern/i),h=log?2.16:2.58
  if(log){
   for(let j=-10;j<=10;j++){
    if(gate&&Math.abs(j)<3)continue
    let x=j*.317,H=h+rand()*.17+(look(/Fortified/)&&j%3===0?.34:0)
    tube(x,-.25,0,.192,H+.25,.173,wood,WO,7);tube(x,H,0,.17,.44,0,oak,BL,7)
    tube(x,H-.23,0,.184,.078,.184,metal,BL,7)
    tube(x,.69,0,.19,.228,.19,team,BL,7)
   }
   for(let s of [-1,1])for(let y of [.5,1.71])box(s*(gate?2.06:1.6),y,.156,gate?2.54:3.26,.18,.165,oak,WO)
  }else if(!gate){
   box(0,-.39,0,6.72,h+.39,1.27,stone,ST)
   for(let y of [.09,1.89])box(0,y,0,6.76,.24,1.44,y===.09?base:cream,ST)
   box(0,.51,0,6.76,.21,1.31,team)
   for(let j=-2;j<=2;j++){
    box(1.23*j,1.13,0,.082,.41,1.294,ink)
    box(1.23*j,1.39,0,.24,.064,1.296,ink)
    box(1.23*j,1.058,0,.31,.069,1.404,cream,ST)
   }
   parapet(0,h,0,6.77,1.39)
  }
  if(gate){
   for(let s of [-1,1]){
    if(log)watch(s*1.68,0,1.49,1.99,s>0)
    else turret(s*2.24,0,2.27,4.04,era>3?tile:'crenels',s>0)
   }
   box(0,2.39,0,2.66,.93,1.45,log?wood:stone,log?WO:ST)
   if(log)hip(0,3.32,0,2.79,1.52,.68,tile,.53)
   else parapet(0,3.32,0,2.45,1.5)
   for(let j=-4;j<=4;j++)box(j*.216,2.071,.55,.09,.63,.111,dark)
   for(let side of [-1,1]){
    box(side*1.056,.03,.69,.14,2.49,.192,wood,WO)
    for(let i=0;i<3;i++)box(side*1.056,.23+i*.9,.69,.18,.115,.24,metal)
    box(side*.93,1.87,.86,.161,.273,.17,'#ffb937')
    box(side*.93,2.14,.86,.216,.054,.21,metal)
   }
   hanging(0,3.32,.76,.721,.647)
  }
 }
 function fort(){
  const scheme=key||(/Star/.test(n)?'star':/Wooden/.test(n)?'wkremlin':/Stone Kremlin/.test(n)?'bkremlin':/Sich/.test(n)?'sich':/donjon/.test(n)?'donjon':'chateau')
  const logs=/castrum|ringfort|wkremlin|sich|burgus/.test(scheme),red=/gothic|bkremlin|palacefort|durg/.test(scheme)
  const c=logs?oak:red?clay:stone,t=logs?LO:red?BR:ST
  const orient=/qala|ribat|durg|citadel|palacefort/.test(scheme)||east
  const ramp=/star|bastion|residenz/.test(scheme),circle=/ringfort|motte|shell|sich|durg/.test(scheme),water=/water|concentric|sich/.test(scheme),wooden=/motte/.test(scheme)&&!look(/Norman/)
  const top=orient?'dome':logs?wood:/chateau|bkremlin|gothic|water|residenz/.test(scheme)?tile:'crenels'
  const round=/chateau|concentric|water|durg|qala|shell|ribat/.test(scheme)
  const yardH=/donjon|motte|shell|spur|citadel/.test(scheme)?.68:.136
  const keepH=ramp?2.54:logs?3.06:yardH>.2?5.01:4.34
  let sides=circle?12:ramp?12:4
  const radius=circle?4.03:ramp?5.1:4.44
  const pts=Array.from({length:sides},(_,i)=>{
   const a=(i-.5)*TAU/sides,r=radius*(ramp&&(i%2)?.68:1)
   return [sn(a)*r,cs(a)*r]
  })
  if(water||ramp)tube(0,-.35,0,5.25,.4,5.17,water?'#4c9798':'#928055',water?BL:RU,24)
  tube(0,-.29,0,radius+.56,.29+yardH,radius+.03,circle?'#ac9953':'#af906b',circle?RU:PA,sides,-pi/sides)
  const wallH=(ramp?1.35:logs?1.71:2.26)+yardH
  function stretch(A,B,h,gate=false){
   const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),thick=ramp?1.11:.47
   local(A[0],0,A[1],-Math.atan2(dz,dx),()=>{
    box(L/2,.01,0,L+.21,h,thick,c,t)
    if(!logs&&!ramp){
     box(L/2,-.12,0,L+.192,.632,thick+.176,base,RU)
     box(L/2,.475,0,L+.169,.112,thick+.219,stone,ST)
     for(let j=0;j<Math.floor(L/.68);j++){
      const x=(j+.5)*L/Math.floor(L/.68)
      if(gate&&Math.abs(x-L/2)<.91)continue
      box(x,h-.58,.5*thick,.115,.318,.156,base,ST)
      box(x,h-.404,.5*thick+.059,.167,.15,.154,stone,ST)
      if(j%2)box(x,h-.983,.5*thick,.065,.30,.043,ink)
     }
    }
    box(L/2,h-.27,0,L+.14,.26,thick+.12,logs?wood:base,t)
    if(!ramp)for(let k=0;k<L/.48;k++)box(.22+k*.48,h,0,.26,.27,thick-.039,c,t)
    if(gate){
     const w=Math.min(1.38,L*.5)
     box(L*.5,.014,thick*.36,w+.54,h+.49,thick,c,t)
     arch(L*.5,.1,thick*.87,w,Math.min(h,1.87),logs?wood:cream,wood,true)
     if(!ramp)hip(L*.5,h+.5,thick*.36,w+.54,thick,.46,tile,.68,wood,.14)
     box(L*.5,.052,thick+.94,w+.18,.128,2.1,wood,WO)
     if(!logs&&!ramp&&L>4){
      const X=L*.5,Z=thick*.87
      // Twin counterweight chains, iron bands and the team escutcheon.
      box(X,h-.341,Z+.05,w+.694,.423,.235,light,ST)
      box(X,h+.022,Z+.115,w+.851,.108,.238,brass)
      disc(X,h-.137,Z+.19,.317,brass,16)
      disc(X,h-.137,Z+.208,.273,team,16)
      crest(X,h-.137,Z+.215,.48,.48)
      for(let i of [-1,1]){
       const u=X+i*(w*.5+.187)
       box(u,-.11,Z+.062,.267,h+.137,.327,stone,ST)
       box(u,.01,Z+.074,.349,.378,.407,base,RU)
       box(u,h-.4,Z+.084,.351,.167,.381,light,ST)
       const end=X+i*(w*.5+.051)
       beam([u,1.608,Z+.199],[end,.211,thick+1.733],.042,metal)
       box(end,.178,thick+.986,.093,.076,2.061,dark,WO)
       for(let k=0;k<8;k++){
        box(end,.251,thick+.129+.243*k,.076,.026,.057,brass)
        const f=k/8
        box(u+(end-u)*f,1.583-f*1.397,Z+.199+(thick+1.733-Z-.199)*f,.059,.067,.071,'#8e928c')
       }
       hanging(X+i*1.573,h-.21,thick*.5+.127,.54,1.085)
      }
     }
    }
   })
  }
  pts.forEach((v,i)=>{
   stretch(v,pts[(i+1)%sides],wallH,i===0||circle&&i%3===0)
   if(!ramp&&(!circle||i%3===0&&scheme!=='ringfort')){
    const cap=logs&&scheme!=='wkremlin'?'crenels':top
    turret(v[0],v[1],circle?1.16:1.55,wallH+1.12+(i===2?.73:0),cap,i===1,c,t,round)
   }else if(ramp&&i%2===0)tube(v[0],-.13,v[1],1.22,wallH+.43,1.01,c,t,5)
  })
  if(scheme==='concentric')for(let j=0;j<4;j++)stretch(pts[j].map(k=>k*.72),pts[(j+1)%4].map(k=>k*.72),2.86)
  if(scheme==='ringfort'){
   for(let j=0;j<4;j++)local(0,.1,0,j*pi/2,()=>{
    box(-1.17,0,-1.47,2.16,1.55,1.74,oak,LO)
    hip(-1.17,1.52,-1.47,2.16,1.74,.94,thatch,.96)
   })
   pennant(0,.13,0,4)
  }else{
   const W=/towerhouse|burgus/.test(scheme)?1.82:2.86
   turret(0,-.68,W,keepH+yardH,orient?'dome':wooden?wood:top,false,wooden?oak:c,wooden?LO:t)
   if(!circle&&!ramp&&!logs&&top!=='crenels'&&!orient&&W>2){
    // Narrow stair pinnacles flank the keep above the lower ward roofs.
    for(let sx of [-1,1])for(let sz of [-1,1]){
     const x=sx*W*.491,z=sz*W*.491-.68,H=keepH+yardH
     tube(x,H-1.42,z,.124,.372,.283,light,ST,8)
     tube(x,H-1.052,z,.273,1.274,.261,cream,ST,8)
     tube(x,H+.188,z,.329,.124,.339,team,BL,8)
     fleche(x,H+.332,z,.398,1.151,slate,8)
     tube(x,H+1.459,z,.064,.209,0,gold,BL,6)
    }
   }
   if(orient)pennant(0,keepH+yardH+W*.46,-.68,1.78)
   else pennant(0,keepH+yardH+(top==='crenels'?0:W*.84),-.68,1.91)
   hanging(0,keepH+yardH-.42,W*.51-.594,.91,1.24)
   if(!circle&&!ramp)for(let i of [-1,1]){
    box(i*1.98,.058,.06,1.11,2.32,2.81,c,t)
    hip(i*1.98,2.36,.06,1.17,2.81,1.07,logs?wood:tile,.22)
   }
  }
 }
 function forum(){
  pad(7.5,5.82)
  for(let i=0;i<4;i++)box(0,.071+.16*i,0,7.23-.34*i,.16,5.57-.29*i,light,ST)
  box(0,.711,-.54,4.35,2.68,2.47,cream,ST)
  for(let s of [-1,1]){
   for(let i=-3;i<=3;i++)pole(i*.91,.711,s*1.94,2.65,light,.347)
   for(let i=-1;i<=1;i++)pole(s*2.73,.711,i*.947,2.65,light,.347)
  }
  arch(0,.725,.68,1.16,1.97,light,wood,true)
  band(0,0,3.36,6.45,4.74,light,ST,.45);band(0,0,3.48,6.48,4.76,team,BL,.18)
  local(0,0,0,pi*.5,()=>hip(0,3.85,0,4.79,6.42,1.44,tile,.94,light,.143))
  for(let s of [-1,1]){
   face(cream,[-3.39,3.85,s*2.538],[3.39,3.85,s*2.538],[0,5.29,s*2.538],null,PL)
   beam([3.43*s,3.83,2.56],[0,5.31,2.56],.164,light)
   hanging(s*1.34,3.31,2.01,.57,1.35)
  }
  disc(0,4.39,2.593,.414,gold,12);disc(0,4.39,2.601,.31,team)
 }
 function aqueduct(){
  // Open archways with solid wedge stones.
  for(let layer=0;layer<2;layer++){
   let H=layer?2.81:0,N=layer?6:3,L=8/N,h=layer?1.53:2.81,r=L*.386,d=layer?.744:.986
   for(let i=0;i<=N;i++)box(-4+i*L,H-.14,0,L*.228,h+.14,d,brick?clay:stone,BR)
   for(let i=0;i<N;i++){
    let X=-4+(i+.5)*L,b=H+h-.122
    for(let k=0;k<11;k++){
     let A=pi*k/11,B=pi*(k+1)/11
     const u=(a,z)=>[X+cs(a)*r,b-r+r*sn(a),z],v=(a,z)=>[X+cs(a)*r,b,z]
     for(let q of [-1,1])face(k%2?stone:cream,u(A,d*.5*q),u(B,d*.5*q),v(B,d*.5*q),v(A,d*.5*q),ST)
     face(base,u(A,-d*.5),u(B,-d*.5),u(B,d*.5),u(A,d*.5),ST)
    }
   }
   box(0,H+h-.165,0,8.74,.229,d+.16,light,ST)
  }
  box(0,4.39,0,8.69,.122,.87,'#4c9dba');for(let s of [-1,1])box(0,4.39,.51*s,8.71,.271,.155,stone,ST)
 }
 // Small-scale statuary, cast in bronze or carved from pale limestone.
 // Build in place to keep all stationary figures in the masonry batch.
 function champion(x,y,z,k,turn,marble=false){
  const skin=marble?'#faf0dc':'#ce9150',plate=marble?'#ddd4bf':'#af6632',overlay=marble?'#ffefd2':'#ffce70',lining=marble?'#988b79':'#604333'
  local(x,y,z,turn,()=>{
   const p=(a,b,c)=>[a*k,b*k,c*k]
   const limb=(a,b,w,shade=skin)=>beam(p(...a),p(...b),w*k,shade,.97*w*k)
   const ball=(x,y,z,w,h,d,c)=>oval(x*k,y*k,z*k,w*k,h*k,d*k,c)
   const cylinder=(h,R,H,r,c)=>tube(0,h*k,0,R*k,H*k,r*k,c,BL,10)
   cylinder(0,.438,.084,.418,plate)
   for(let s of [-1,1]){
    let Z=s*.166
    const ankle=[s*.249,.166,Z],knee=[s*.211,.518,Z+.094],hip=[s*.135,.966,0]
    ball(s*.249,.124,Z+.037,.091,.068,.168,skin)
    limb(ankle,knee,.127)
    limb(knee,hip,.175)
    ball(...knee,.103,.101,.108,overlay)
   }
   cylinder(.758,.309,.291,.192,plate);cylinder(.761,.317,.044,.318,overlay)
   for(let j=0;j<12;j++){
    const a=TAU*j/12
    limb([.309*sn(a),.791,.309*cs(a)],[.213*sn(a),1.042,.213*cs(a)],.032,skin)
   }
   cylinder(1.025,.189,.413,.321,skin)
   cylinder(1.042,.213,.086,.238,overlay)
   cylinder(1.413,.295,.088,.228,plate)
   cylinder(1.497,.135,.123,.114,skin)
   ball(0,1.688,0,.155,.199,.173,skin)
   ball(0,1.775,-.012,.186,.181,.197,overlay)
   ball(0,1.908,-.092,.039,.127,.234,plate)
   limb([0,1.761,.174],[0,1.652,.192],.032,overlay)
   for(let s of [-1,1]){
    limb([s*.111,1.787,.112],[s*.096,1.594,.137],.056,plate)
    ball(s*.306,1.424,0,.134,.116,.127,overlay)
    const elbow=[s*.467,s>0?1.321:1.115,-.024],hand=[s*.534,s>0?1.562:1.186,.234]
    limb([s*.306,1.391,0],elbow,.136)
    limb(elbow,hand,.107)
    ball(...hand,.078,.099,.085,skin)
   }
   // Lance, leaf-shaped blade and repoussé shield boss.
   limb([.495,.102,.231],[.559,2.257,.231],.035,overlay)
   limb([.555,2.203,.231],[.567,2.333,.231],.079,plate)
   tube(.565*k,2.324*k,.231*k,.067*k,.204*k,0,overlay,BL,5)
   for(let [r,c,b] of [[.391,overlay,.296],[.346,lining,.304],[.303,plate,.317],[.162,overlay,.324]])disc(-.428*k,1.134*k,b*k,r*k,c,16)
   ball(-.428,1.134,.304,.144,.144,.139,overlay)
   for(let i=0;i<12;i++){
    const a=i*TAU/12
    disc((-.428+.321*cs(a))*k,(1.134+.321*sn(a))*k,.332*k,.017*k,overlay,6)
    const petal=(q,R)=>p(-.428+cs(q)*R,1.134+sn(q)*R,.339)
    face(overlay,petal(a,.173),petal(a-.119,.218),petal(a,.289),petal(a+.119,.22),BL,.73,1.12)
   }
   for(let s of [-1,1]){
    limb([s*.085,1.715,.151],[s*.036,1.717,.172],.027,lining)
    limb([s*.078,1.564,.138],[s*.139,1.499,.031],.059,plate)
   }
  })
 }
 function votive(x,y,z){
  const bronze='#9c5e33'
  tube(x,y,z,.281,.123,.248,stone,ST,8)
  tube(x,y+.122,z,.146,.449,.122,bronze,BL,8)
  tube(x,y+.542,z,.155,.189,.346,bronze,BL,10)
  tube(x,y+.706,z,.349,.067,.348,gold,BL,10)
  tube(x,y+.773,z,.301,.025,.285,'#ed4d18',BL,10)
  animated('lamp',x,y+.785,z,()=>{
   for(let j=0;j<7;j++){
    const a=j*TAU/7,h=.34+rand()*.41,b=.18*sn(a),d=.18*cs(a)
    const v=(i,H,r,f)=>[b+r*sn(TAU*i/5)+f,H,d+r*cs(TAU*i/5)]
    for(let i=0;i<5;i++){
     face(j%2?'#ff8122':'#ff5922',v(i,0,.136,0),v(i+1,0,.136,0),v(i+1,h*.45,.09,-.048),v(i,h*.45,.09,-.048),BL,1.3,1)
     face('#ffa22d',v(i,h*.45,.09,-.048),v(i+1,h*.45,.09,-.048),v(i,h,0,.051),null)
    }
   }
   tube(0,0,0,.233,.811,.006,'#fff291',BL,6)
  })
  animated('fire',x,y+1.238,z,()=>{
   for(let j=0;j<4;j++)tube(.12*sn(j*1.6),.069+rand()*.444,.118*cs(j*1.6),.029,.11,.001,'#ffb932',BL,5)
  })
 }
 function hallOfChampions(){
  const ivory='#fcebc8',vein='#dac3a1',onyx='#423737',N=16,step=TAU/N
  // Ellipses viewed at an angle would make the bays unequal. Use chord lengths
  // from the same radius for the openings, steps and outer mouldings.
  const pt=(i,r,y)=>[r*sn(i*step),y,r*cs(i*step)]
  const ring=(r,R,y,h,c,t=ST,cut=false)=>{
   for(let i=0;i<N;i++){
    if(cut&&(i===N-1||i===0))continue
    const a=pt(i,r,y+h),b=pt(i+1,r,y+h),A=pt(i,R,y+h),B=pt(i+1,R,y+h)
    face(c,pt(i,r,y),pt(i+1,r,y),b,a,t,.59,.9)
    face(c,pt(i+1,R,y),pt(i,R,y),A,B,t,.56,.864)
    face(c,a,b,B,A,t,1,.97)
    if(cut&&(i===1||i===N-2)){
     const j=i===1?1:N-1
     face(c,pt(j,r,y),pt(j,R,y),pt(j,R,y+h),pt(j,r,y+h),ST,.68,1)
    }
   }
  }
  tube(0,-.418,0,4.35,.761,4.318,base,RU,N)
  tube(0,.331,0,4.284,.124,4.29,vein,PA,N)
  tube(0,.454,0,2.427,.02,2.423,'#c38d59',PA,N)
  ring(2.404,2.251,.474,.025,light)
  ring(1.827,1.78,.475,.034,onyx)
  for(let j=0;j<5;j++)ring(4.309,2.496+j*.339,.448+j*.255,.262,j%2?stone:ivory,ST,true)
  ring(4.346,3.951,.381,.159,light,ST,true)
  ring(4.391,4.014,1.612,.173,light,ST,true)
  ring(4.344,4.016,1.477,.098,team,BL,true)
  ring(4.354,3.872,3.022,.215,vein,ST,true)
  ring(4.426,3.793,3.181,.123,ivory,ST,true)
  ring(4.401,3.837,3.291,.073,gold,BL,true)
  for(let j=1;j<N-1;j++){
   // Cut through each bay. The lining remains visible when looking up
   // through the opposite ring of arches from inside the bowl.
   local(0,0,0,(j+.5)*step,()=>{
    const r=.596,Y=2.316,Z=4.031
    const q=(a,R,z)=>[R*cs(a),Y+sn(a)*R,Z+z]
    const qTop=(a,z)=>[r*cs(a),3.041,Z+z]
    for(let i=0;i<9;i++){
     let a=pi*i/9,b=a+pi/9
     for(let s of [-1,1]){
      const z=s*.162,R=i===4?.779:.71
      face(vein,q(a,r,z),q(b,r,z),qTop(b,z),qTop(a,z),ST)
      face(i===4?gold:i%2?ivory:stone,q(a+.009,r,z*1.1),q(b-.009,r,z*1.1),q(b-.009,R,z*1.1),q(a+.009,R,z*1.1),ST)
     }
     face('#b0987e',q(a,r,.18),q(b,r,.18),q(b,r,-.18),q(a,r,-.18),ST)
    }
    for(let s of [-1,1])box(s*.709,1.745,Z,.226,1.301,.333,vein,ST)
    for(let d=-1;d<=1;d++)box(d*.46,3.065,4.225,.083,.101,.058,light)
    if(j%2===0)hanging(0,1.691,4.284,.653,.806)
    else {
     arch(0,.536,4.248,.704,.828,light,onyx)
     for(let i=-1;i<=1;i++)box(.172*i,.542,4.337,.039,.718,.034,brass)
    }
   })
  }
  for(let i=1;i<N;i++)local(0,0,0,i*step,()=>{
   box(0,.418,4.199,.391,1.288,.362,ivory,ST)
   tube(0,1.731,4.282,.137,1.232,.119,light,ST,8)
   box(0,2.936,4.254,.331,.164,.357,ivory,ST)
   box(0,3.331,4.135,.338,.143,.344,ivory,ST)
   tube(0,3.474,4.135,.151,.199,.102,'#c37c39',BL,6)
   tube(0,3.671,4.135,.112,.419,0,gold,BL,6)
   if(i===4||i===8||i===12)pennant(0,3.4,3.891,1.343)
  })
  // Central gilded victor stands above the sand. Smaller figures flank the gate.
  for(let [y,r,h,c] of [[.474,1.157,.183,light],[.655,1.033,.162,stone],[.816,.852,.688,base],[1.488,.936,.159,ivory]])tube(0,y,0,r,h,r,c,ST,12)
  for(let j=0;j<8;j++)local(0,0,0,j*pi/4,()=>disc(0,1.18,.856,.21,gold,8))
  for(let j=0;j<24;j++){
   const a=j*TAU/24,f=(R,A,Y)=>[R*sn(A),Y,R*cs(A)]
   face(j%2?gold:brass,f(1.194,a,.49),f(1.45,a+.093,.492),f(1.75,a,.491),f(1.45,a-.093,.492))
  }
  for(let i=1;i<N;i++)local(0,0,0,i*step,()=>{
   tube(0,1.754,4.282,.163,.119,.149,gold,BL,8)
   tube(0,2.777,4.282,.149,.154,.172,brass,BL,8)
   for(let t of [-1,0,1])box(t*.084,1.839,4.401,.037,.986,.036,ivory)
  })
  champion(0,1.632,0,1.507,.18)
  stairs(0,4.041,.473,2.476,.974,4,ivory)
  for(let a of [-1,1]){
   const x=a*1.556
   box(x,-.238,4.058,.768,1.194,.84,stone,ST)
   band(x,4.058,.92,.898,.974,ivory,ST,.141)
   champion(x,1.062,4.058,.783,a*.168,true)
   votive(a*1.753,.476,1.414)
   votive(a*2.236,1.733,-3.058)
  }
 }
 function sunOracle(){
  const ivory='#fff3d4',gilt='#ecaa43',brass='#a9612f',vein='#d7c6a9',azure='#265c7a',N=12
  // Weathered rocks break the edge of a round, stepped foundation.
  tube(0,-.7,0,3.994,1.982,3.436,base,RU,18)
  for(let j=2;j<=26;j++)local(0,0,0,j*TAU/28,()=>{
   const r=.41+rand()*.417,H=1.231+rand()*.454
   const c=['#aca08b','#8b8077','#aa9b90','#756f63'][j%4]
   tube(0,-.399,3.634,r*1.153,H,r*.723,c,RU,5,j)
   tube(0,H-.403,3.634,r*.725,.19,.276*r,c,RU,5,j)
   if(j%2){
    tube(0,-.198,4.114,.488,.615,.301,c,RU,6)
    oval(0,.456,4.113,.351,.156,.237,'#84904b')
    if(j%4===1)cypress(0,.35,4.053,.968,.228)
   }
  })
  for(let i=0;i<4;i++){
   let R=3.626-.156*i
   tube(0,1.257+.139*i,0,R,.147,R,ivory,i===3?PA:ST,24)
  }
  stairs(0,2.85,1.819,1.998,2.348,10,ivory)
  for(let s of [-1,1]){
   for(let j=0;j<4;j++)box(1.13*s,-.133,3.199+j*.539,.237,2.092-j*.38,.563,stone,ST)
   box(1.309*s,-.253,4.789,.512,1.281,.522,base,RU)
   box(1.309*s,1.017,4.789,.632,.098,.648,ivory,ST)
   votive(1.309*s,1.118,4.789)
   local(s*2.444,1.629,2.47,s*.466,()=>{
    tube(0,-.556,0,.532,1.062,.492,vein,ST,8)
    tube(0,.497,0,.539,.12,.542,gilt,BL,8)
    champion(0,.61,0,.784,0,true)
   })
  }
  // Inner sanctuary, recessed bronze doors, and a peristyle of fluted shafts.
  tube(0,1.813,0,1.822,2.661,1.772,vein,ST,18)
  for(let j=0;j<6;j++)local(0,1.824,0,j*TAU/6,()=>{
   if(!j)arch(0,0,1.824,1.072,2.202,gold,'#764326',true)
   else {arch(0,.454,1.806,.726,1.42,light,azure);box(0,1.037,1.889,.644,.058,.049,gold)}
  })
  for(let j=0;j<N;j++)local(0,1.801,0,(j+.5)*TAU/N,()=>{
   const R=2.686
   box(0,.005,R,.551,.173,.551,ivory,ST)
   tube(0,.162,R,.293,.123,.23,gilt,BL,12)
   tube(0,.281,R,.209,2.05,.172,ivory,ST,12)
   for(let i=0;i<10;i++){
    const a=TAU*i/10
    beam([sn(a)*.214,.302,R+cs(a)*.214],[sn(a)*.171,2.308,R+cs(a)*.171],.039,ivory)
   }
   tube(0,2.291,R,.206,.187,.302,gilt,BL,10)
   box(0,2.467,R,.561,.154,.544,ivory,ST)
   if(j%3===0)hanging(0,2.517,R+.257,.494,.825)
  })
  for(let [y,r,h,c] of [[4.411,3.105,.18,ivory],[4.588,3.071,.341,azure],[4.911,3.175,.107,gold],[5.01,3.231,.136,ivory]])tube(0,y,0,r,h,r,c,ST,24)
  for(let j=0;j<24;j++)local(0,4.586,0,j*TAU/24,()=>{
   box(0,0,3.065,.164,.329,.127,gilt)
   disc(.399,.173,3.071,.117,gold,8)
   if(j%3===0)tube(0,.479,3.094,.109,.471,.009,gold,BL,6)
  })
  // Each gore's copper underside, brighter curved surface and raised seam
  // are separate faces, all sharing the same draw with the sanctuary.
  const cap=5.135,peak=7.24
  const p=(j,k,d=0)=>{const a=j*TAU/24,b=k*pi/14,r=(3.022+d)*cs(b)
   return [sn(a)*r,cap+(peak-cap+d)*sn(b),cs(a)*r]}
  for(let j=0;j<24;j++)for(let k=0;k<7;k++){
   const tone=j%3===1?'#eca342':j%3===2?'#fabe5f':'#e79b38'
   face(tone,p(j,k),p(j+1,k),p(j+1,k+1),k===6?null:p(j,k+1),CI,.814+k*.044,1+k*.048)
   beam(p(j,k,.019),p(j,k+1,.019),.048,j%2?brass:gold)
  }
  tube(0,peak-.083,0,.366,.129,.345,brass,BL,12)
  tube(0,peak+.03,0,.277,.234,.147,gold,BL,10)
  const Y=peak+.826
  oval(0,Y,0,.412,.412,.244,gilt,14,7)
  disc(0,Y,.246,.199,'#fff0ab',16)
  for(let j=0;j<16;j++){
   const a=j*TAU/16,ray=(q,r,Z=0)=>[sn(q)*r,Y+cs(q)*r,Z]
   for(let u of [-1,1])face(j%2?brass:gold,ray(a-.148,.383),ray(a,j%2?.635:.795),ray(a+.148,.383),ray(a,.341,u*.081))
  }
 }
 function stepped(){
  let cnt=key==='pagoda'?5:3
  for(let i=0;i<cnt;i++){
   let w=4.3-i*.55,z=1.97*i
   box(0,z-.19,0,w,1.61,w,key==='stave'?oak:cream,key==='stave'?WO:PL)
   for(let j=0;j<4;j++)local(0,z,w*0,pi*.5*j,()=>{
    for(let s of [-1,1])box(w*s*.43,0,w*.5,.165,1.45,.17,key==='stave'?wood:clay)
    windowAt(0,.383,w*.5,.63,.621)
   })
   hip(0,z+1.4,0,w,w,1.75,slate,.08,wood,.52)
  }
  tube(0,cnt*1.97+.99,0,.146,1.7,0,gold)
 }
 function paddock(){
  pad(6.7,5.6,PA,'#b4995f');yard(6.48,5.43)
  cottage(-.65,-1.23,4.2,2.51,2.03,thatch,oak,LO,false,false)
  for(let i=0;i<5;i++)local(-2.35+i*1.18,.08,.94+rand()*.36,(rand()-.5)*.89,()=>animal(0,0,true))
  hay(2.19,-1.13,.91)
 }
 function smallProps(){
  if(key==='banner'){tube(0,-.11,0,.59,.42,.31,base,ST);pennant(0,.26,0,2.51)}
  else if(key==='hitch'||look(/Hitching/)){
   animal(.41,.84,false,true);fence(-1.97,-.45,1.97,-.45,.96)
   box(-.91,.068,.92,.72,.48,1.44,oak,WO);box(-.91,.55,.92,.62,.074,1.29,thatch,TH)
  }else if(key==='hay'){hay(-.9,0,.72);hay(.73,.65,.92);hay(.68,-.76,.61);fence(-1.69,-1.58,1.68,-1.58)}
  else if(key==='rack'||key==='armourstand'){
   fence(-1.72,0,1.72,0,1.28)
   for(let j=-1;j<2;j++){
    box(j,.13,0,.11,2.05,.11,wood);tube(j,2.18,0,.163,.41,0,metal)
    disc(j,.936,.156,.52,gold);disc(j,.936,.162,.42,team)
   }
  }else if(key==='road'){pad(3,5);fence(1.35,-2.46,1.35,2.46)}
  else if(key==='cart'){box(0,.54,0,1.82,.64,2.42,wood,WO);hay(0,.92,.76);for(let i of [-1,1])disc(i*.78,.573,1.26,.53,base)}
  else{crate(0,0,.92);crate(.96,0,.87);crate(.42,0,.81,.97);barrel(-.48,.67,.67);barrel(.48,.91,.74)}
 }
 function earthen(){
  const pond=key==='compound',huts=key==='granary'||pond,gate=key==='gatehouse'
  pad(7.43,5.51,PA,'#dfba85')
  function post(x,z,h,w){
   tube(x,.033,z,w,h,w*.66,'#d5955f',PL,4,pi*.25)
   tube(x,h,z,w*.65,.47,.063,clay,PL,4,pi*.25)
   for(let j=0;j<Math.ceil(h*.94);j++){
    box(x,.57+j*.98,z,w*1.95,.081,.12,wood)
    box(x,.54+j*.98,z,.114,.082,w*1.93,wood)
   }
  }
  if(huts){
   for(let i=0;i<3;i++){
    let x=i===2?0:(i*2-1)*1.99,z=i===2?1.31:-.86
    let h=i===1?2.45:1.88
    tube(x,.065,z,1.14,h,1.17,'#e1aa6d',PL,12)
    tube(x,h,z,1.51,1.36,.097,thatch,TH,12)
    box(x,.3,z+1.145,.618,.972,.091,wood,WO)
    if(i===2)box(x,.329,z+1.197,.598,.57,.035,team)
   }
   if(pond){
    for(let s of [-1,1]){
     box(s*3.48,.06,0,.4,1.69,5.22,clay,PL)
     box(s*2.35,.067,2.52,2.66,1.67,.33,clay)
     post(s*1.35,2.5,2.33,.53);post(s*3.32,2.46,2.16,.54)
    }
   }else{crate(-2.44,1,.95);barrel(-1.6,1.29,.88)}
  }else if(gate){
   for(let i of [-1,1]){
    post(i*1.97,0,4.07,1.73);hanging(i*2,3.54,1.32,.82,1.55)
   }
   box(0,2.38,0,2.65,.83,1.96,wood,LO);box(0,0,0,1.7,2.62,.76,wood,WO)
  }else{
   box(0,.06,0,6.17,2.67,4.33,clay,PL)
   for(let j=-2;j<3;j++){
    const x=j*1.35
    post(x,2.05,3.48-Math.abs(j)*.34,.546)
    if(j>-2)arch(x-.684,.15,2.19,.686,1.46,clay)
   }
   for(let j of [-1,0,1]){
    post(j*2.18,.15,j?4:6.16,j?.94:1.5)
    hanging(j*2.18,j?3.43:5.48,j?.868:1.225,.59,.9)
   }
  }
 }
 function longhall(){
  const thing=key==='thing'||look(/Thing/),hall=thing||key==='nhall',W=hall?6.35:5.91
  pad(7.31,5,RU,'#997a58')
  box(0,.065,0,W,.52,3.59,base,RU);box(0,.51,0,W,1.58,3.44,oak,LO)
  hip(0,2.04,0,W,3.52,1.96,key==='longhouse'?'#6d853d':wood,.92,wood,.32)
  for(let i of [-1,1]){
   const X=i*(W*.482+.28)
   beam([X,2.03,-2.131],[X,4.36,.41],.148,oak)
   beam([X,2.03,2.131],[X,4.36,-.41],.148,oak)
   beam([X*.83,4.02,0],[X*1.18,4.34,0],.193,wood)
   tube(X*1.17,4.31,0,.118,.24,0,gold,BL,5)
   for(let j=0;j<3;j++){
    let x=i*(1.07+j*.764)
    box(x,.073,1.767,.129,1.98,.139,wood)
    disc(x,1.57,1.849,.331,oak);disc(x,1.57,1.876,.294,j%2?team:'#9d3322')
    disc(x,1.57,1.899,.085,gold,7)
   }
  }
  arch(0,.276,1.752,1.042,1.55,oak,dark,true)
  hip(0,1.955,1.91,1.35,.898,.767,wood,.082)
  stairs(0,1.91,.29,1.36,.811,2)
  if(thing){
   for(let s of [-1,1]){
    for(let i=0;i<3;i++)tube(s*(1.36+.98*i),.08,2.17,.302,1.28+rand()*.45,.195,base,RU,5)
    pennant(s*2.71,2.22,1.67,1.88)
   }
  }
  smoke(0,3.84,0,.93)
 }
 function hippodrome(){
  box(0,-.17,0,8.94,.39,4.87,'#d2a56b',PA)
  for(let i of [-1,1])for(let j=0;j<4;j++){
   box(0,.192,i*(1.77+j*.28),7.99,.23+j*.239,.34,brick?clay:stone,BR)
   box(0,.383+j*.239,i*(1.77+j*.28),8,.121,.34,light,ST)
  }
  box(0,.214,0,5.73,.183,.47,stone,ST)
  for(let j of [-1,1])tube(j*2.39,.38,0,.261,1.86,.038,gold,BL,4,pi*.25)
  box(0,1.18,-2.16,3.19,.23,1.58,light,ST)
  for(let x of [-1.4,-.48,.48,1.4])pole(x,1.39,-1.62,1.478,light,.216)
  box(0,1.36,-2.79,3.03,1.63,.19,brick?clay:stone,BR)
  hip(0,2.967,-2.19,3.08,1.42,.97,tile,.64)
  for(let x of [-1.74,1.74])pennant(x,1.21,-2.28,1.58)
 }
 function torii(){
  for(let s of [-1,1]){
   tube(s*1.57,-.19,0,.213,3.93,.178,'#ab3320',PL,10)
   tube(s*1.57,-.08,0,.265,.75,.256,slate,ST,10)
   box(s*1.57,3.63,0,.564,.19,.562,wood)
   beam([s*2.19,4.12,0],[s*2.98,4.36,0],.252,dark,.466)
  }
  box(0,3.78,0,5.02,.216,.433,'#ab3320')
  box(0,3.956,0,4.83,.24,.517,dark);box(0,2.986,0,4.442,.163,.234,'#ac3524')
  box(0,2.94,0,.466,.86,.27,gold)
  paving(0,-.81,1.74,2.41)
 }
 function pasture(){
  pad(6.88,5.49,PL,'#92a94d');yard(6.71,5.31,.84)
  for(let j of [-1,1]){
   box(j*1.91,.07,-1.09,.16,2.27,.166,wood)
   box(j*1.91,.07,-2.37,.16,2.27,.166,wood)
  }
  box(0,.05,-2.289,3.86,2.28,.188,oak,WO)
  hip(0,2.31,-1.63,4.09,1.91,1.08,thatch,.71)
  for(let j of [-1,1])local(j*1.72,.05,.6,-j*.837,()=>animal(0,0,false))
  hay(-2.36,-1.16,.896);hay(2.94,-1.62,.518)
 }
 function artisanDetails(){
  // Goods and tools displayed by each trade identify the building at a glance.
  if(look(/Village hall/)){
   turret(0,-.69,1.62,5.62,tile,true,stone,ST)
   disc(0,4.96,.14,.416,gold);disc(0,4.96,.18,.333,cream)
   beam([0,4.96,.196],[.17,5.021,.196],.051,dark)
   beam([0,4.96,.196],[0,5.19,.196],.047,dark)
  }
  if(look(/Tailor|Weaver|Tannery|Cobbler/)){
   box(0,1.918,2.352,5.64,.113,.126,oak)
   let c=look(/Tannery/)?'#a26334':look(/Cobbler/)?'#5d3823':look(/Weaver/)?'#a42b42':'#296082'
   for(let j=0;j<3;j++){
    const w=look(/Weaver/)?1.05:look(/Cobbler/)?.42:.741,x=(j-1)*w*1.31+.3,h=look(/Cobbler/)?1.15:1.94
    box(x,h-1,2.368,w,.922,.027,j%2?c:oak,PL)
    if(!look(/Tannery/))box(x,h-.875,2.389,w,.098,.021,light)
   }
   if(look(/Tannery/))for(let j of [-1,1])tube(.94*j,.08,2.466,.51,.51,.55,wood,WO,10)
   if(look(/Cobbler/))for(let j=0;j<3;j++){
    box(j*.449+.97,1.031,2.14,.242,.24,.473,wood)
    box(j*.449+.97,1.229,2.039,.212,.31,.217,wood)
   }
  }
  if(look(/Armoury|Mercenary/)){
   box(0,1.42,2.369,5.64,.169,.17,wood)
   for(let s of [-1,1])box(s*.972,0,2.34,.137,2.09,.14,wood)
  }
  if(look(/Armoury|Mercenary/))for(let j=0;j<4;j++){
   const x=j*.93-1.42,y=1.61-j%2*.29
   disc(x,y,2.47,.37,gold,10);disc(x,y,2.481,.319,j%2?team:'#9e3024',10);disc(x,y,2.49,.112,metal,8)
   if(look(/Armoury/))beam([x-.423,y-.72,2.458],[x+.494,y+.579,2.458],.073,metal)
  }
  if(look(/Tavern|Brewery/)){
   for(let j of [-1,1])barrel(j*.59,2.18,1.19)
   hanging(-.4,3.57,.583,.831,.903)
  }
  if(look(/Storehouse|Trading post/)){
   for(let i=0;i<4;i++)crate(look(/Trading/)?-.482+(i%2)*.76:1.81+(i%2)*.76,1.73,.71,.07+Math.floor(i/2)*.701)
   if(look(/Storehouse/))box(2.19,1.5,1.73,1.44,.15,.86,wood)
  }
  if(look(/Siege/)){
   disc(.044,.902,2.44,.913,wood,12);disc(.044,.902,2.456,.73,base,12)
   for(let i=0;i<6;i++)beam([0,.902,2.466],[.756*sn(i*TAU/6),.902+.756*cs(i*TAU/6),2.466],.092,oak)
   disc(0,.902,2.526,.213,dark)
  }
  if(look(/Sawpit/)){
   for(let j of [-1,1])box(1.736+j*.74,.08,1.53,.129,2.21,.145,wood)
   box(1.736,2.08,1.53,1.73,.156,.136,wood)
   box(1.736,1.796,1.53,1.43,.32,.073,metal)
   for(let j=0;j<8;j++)face(metal,[1.06+j*.17,1.794,1.535],[1.23+j*.17,1.794,1.535],[1.061+j*.17,1.604,1.535],null)
  }
  if(look(/Lumber/))box(1.66,1.04,1.62,1.31,.572,1.8,oak,LO)
  if(look(/Woodcutter/))chimney(.668,1.74,-.87,2.55)
  if(look(/Quarry/))for(let j=0;j<5;j++)box(2.18,.068+j*.244,1.98,1.32,.236,1.06,cream,ST)
  if(look(/Gem/)){
   for(let i=0;i<4;i++){
    let x=i*.487+1.04,c=['#47baac','#b74446','#4881cc',gold][i]
    tube(x,1.16,2.01,.172,.31,.161,c,BL,5);tube(x,1.463,2.01,.161,.324,0,c,BL,5)
   }
  }
  if(look(/Imperial Forge|Bloomery/)){
   tube(-1.71,.12,-.67,.791,4.08,.557,clay,BR,10);tube(-1.71,4.2,-.67,.693,.17,.69,stone,ST,10)
   tube(-1.71,4.37,-.67,.53,.012,.51,ink,BL,10);smoke(-1.71,4.38,-.67)
  }
  if(look(/Apothecary/))for(let j of [-1,1])cypress(j*2.44,.093,2.539,1.963,.292)
  if(look(/Guildhall|Courthouse|Royal Road/)){
   turret(1.67,-1.41,1.96,4.31,east?'dome':slate,false)
   if(!east){
    disc(1.67,3.41,-.38,.568,gold,12);disc(1.67,3.41,-.35,.466,light,12)
    beam([1.67,3.41,-.32],[1.67,3.81,-.32],.057,dark);beam([1.67,3.41,-.32],[1.92,3.32,-.32],.055,dark)
   }
  }
 }
 // Iron, cut stone, glazed vaults and copper work for the industrial eras.
 const iron='#263642', enamel='#316364', brass='#dc9b4d', copper='#548e81', glass='#84c5cc', soot='#252429'
 const brickwork=east?'#bf714a':slav?'#963e2d':'#ac5135'
 const industrial=look(/^(Coal yard|Steamworks|Rail depot|Power station|Telegraph office|Field hospital|Great Exhibition|Royal Foundry|Beacon Tower|World Assembly)$/)
 function lightPost(x,z){
  const c=era===8?'#dffff8':'#ffe6a5'
  tube(x,.032,z,.156,.39,.112,iron)
  tube(x,.403,z,.072,1.98,.049,iron,BL,7)
  tube(x,2.284,z,.056,.117,.209,brass,BL,7)
  tube(x,2.397,z,.209,.118,.165,iron,BL,7)
  tube(x,2.884,z,.232,.185,.021,iron,BL,7)
  for(const a of [-1,1])box(x+a*.167,2.497,z,.031,.41,.035,iron)
  animated('lamp',x,2.708,z,()=>{
   tube(0,-.224,0,.146,.452,.183,c,BL,8)
  })
 }
 function factoryHall(x,z,w,d,h,paint=brickwork,roof=slate,entrance=true){
  local(x,0,z,0,()=>{
   box(0,.034,0,w,h,d,paint,paint===brickwork?BR:ST)
   for(const [y,v,c] of [[.021,.39,base],[h-.283,.11,team],[h-.16,.144,light]])box(0,y,0,w+.123,v,d+.122,c,ST)
   for(let j=0;j<4;j++)local(0,0,0,j*pi/2,()=>{
    const W=j%2?d:w,Z=(j%2?w:d)*.5,count=W>5?5:W>3?3:2
    for(let i=0;i<count;i++){
     const cx=W*((i+.5)/count-.5),front=entrance&&i===(count>>1)&&j===0
     if(front){
      arch(cx,.184,Z,1.036,1.955,stone,oak,true)
      stairs(cx,Z+.052,.203,1.233,.43,2)
     }else{
      const k=W/count*.55,a=.615,H=h-.592-a
      box(cx,a,Z,k,H,.102,iron)
      box(cx,a+.072,Z+.034,k-.105,H-.147,.052,(j+i)%3?'#6da4ad':'#ffce77',BL,.52,1.14)
      box(cx,a-.091,Z+.035,k+.193,.088,.192,stone,ST)
      for(let y of [.34,.7])box(cx,a+H*y,Z+.076,k,.054,.047,iron)
      box(cx,a,Z+.077,.052,H,.047,iron)
     }
     if(i>0)box(cx-W/(2*count),.289,Z,.108,h-.38,.153,paint,BR)
    }
    for(let k of [-1,1])box(k*(W*.5-.088),.313,Z,.184,h-.382,.144,stone,ST)
   })
   hip(0,h,0,w,d,.799,roof,.76,iron,.144)
  })
 }
 function flue(x,z,H,r=.42,striped=false){
  box(x,.04,z,2.53*r,1.441,2.48*r,brickwork,BR)
  tube(x,.11,z,r*1.14,H-.11,r*.654,brickwork,BR,12)
  for(const h of [.28,.56,.81,.967]){
   const w=r*(1.217-.484*h)
   tube(x,h*H,z,w,.135,w,iron,BL,12)
   if(striped&&h>.5&&h<.9)tube(x,h*H+.141,z,w*.964,.416,w*.919,cream,BR,12)
  }
  tube(x,H-.134,z,r*.861,.201,r*.874,stone,ST,12)
  tube(x,H+.068,z,r*.644,.015,r*.644,ink,BL,12)
  smoke(x,H+.092,z,1.7)
 }
 function flywheel(x,y,z,r){
  animated('wheel',x,y,z,()=>{
   const p=(a,k,Z=0)=>[sn(a)*r*k,cs(a)*r*k,Z]
   for(let j=0;j<20;j++){
    const a=TAU*j/20,b=TAU*(j+1)/20
    beam(p(a,1),p(b,1),r*.178,iron,r*.148)
    beam(p(a,.997,.098),p(b,.997,.098),r*.044,brass,r*.064)
    if(!(j%2))beam([0,0,0],p(a,.992),.078,brass)
   }
   disc(0,0,.065,.247,iron);disc(0,0,.079,.157,gold)
   disc(0,.571*r,.144,.123,brass)
  })
 }
 function clockFace(x,y,z,r){
  disc(x,y,z,r,iron,16);disc(x,y,z+.016,r*.903,gold,16);disc(x,y,z+.028,r*.826,cream,16)
  for(let i=0;i<12;i++){
   let a=i*pi/6
   disc(x+r*sn(a)*.69,y+r*cs(a)*.69,z+.049,r*.054,iron,5)
  }
  beam([x,y,z+.06],[x+.301*r,y+.334*r,z+.06],.049,iron)
  beam([x,y,z+.06],[x-.58*r,y+.114*r,z+.06],.044,iron)
  disc(x,y,z+.095,.058,brass)
 }
 function track(z,w,gauge=.95){
  const n=Math.floor(w/.423)
  for(let j=0;j<n;j++)box((j+.5-n*.5)*w/n,.079,z,.169,.093,gauge+.498,wood,WO)
  for(let k of [-1,1]){
   box(0,.158,z+k*gauge*.5,w,.076,.085,metal)
   box(0,.223,z+k*gauge*.5,w,.017,.089,'#b3b8b2')
  }
 }
 function ore(x,y,z,r){
  tube(x,y,z,r,.475*r,r*.69,'#29282d',RU,9)
  tube(x,y+.473*r,z,r*.69,.367*r,r*.15,'#343541',RU,8)
  for(let j=0;j<31;j++){
   const k=rand()*.95,b=rand()*6.28,h=.133+.143*rand()
   tube(x+sn(b)*k*r,y+(.733-.65*k)*r,z+cs(b)*k*r,h,h,h*.356,j%3?soot:'#535457',RU,5)
  }
 }
 function coalYard(){
  pad(7.5,5.7,RU,'#928879')
  factoryHall(-1.83,-1.185,3.21,2.591,2.87)
  ore(-2.39,.097,.996,1.231);ore(-1.084,.097,1.198,.927)
  for(const s of [-1,1]){
   const X=1.818+s*.63
   for(const v of [-1,1])beam([X,.037,-.42+v*1.82],[X,4.846,-.81+.368*v],.182,oak)
   for(let j=0;j<4;j++){
    const Y=j*1.114,Z=1.39-.447*j
    beam([X,Y+.28,Z],[X,Y+1.394,-2.16+j*.242],.101,iron)
    beam([X,Y+.28,Z],[3.636-X,Y+1.394,Z-.444],.097,wood)
   }
  }
  box(1.818,4.327,-.795,1.84,.182,1.791,wood,WO)
  flywheel(1.818,5.040,-.705,.675)
  for(let s of [-1,1]){
   box(1.818+s*.795,4.507,-.781,.104,1.364,.16,iron)
   beam([1.818+.522*s,5.19,-.657],[1.818+.522*s,.121,-.657],.04,iron)
  }
  hip(1.818,5.833,-.786,1.72,1.166,.484,slate,.85,iron)
  track(2.224,7.56,.683)
  for(const x of [.713,2.324]){
   box(x,.532,2.227,1.26,.621,.896,iron)
   for(const h of [.582,.985])box(x,h,2.227,1.31,.066,.948,brass)
   for(const k of [-1,1])disc(x+.394*k,.434,2.693,.22,soot)
   ore(x,1.019,2.188,.53)
  }
  hanging(-2.963,2.689,.165,.556,1.201)
 }
 function steamworks(royal,power){
  pad(8.06,5.951,PA,'#9b9186')
  factoryHall(-.46,-1.164,6.16,2.717,royal?3.822:3.194,brickwork,power?enamel:slate)
  const Y=royal?4.296:3.672
  box(-.46,Y,-1.148,4.326,.558,.903,iron)
  for(let i=-5;i<=5;i++)box(-.46+i*.38,Y+.11,-1.147,.301,.349,.951,power?glass:'#ffbd53')
  box(-.46,Y+.531,-1.14,4.493,.121,1.207,slate,SL)
  flue(3.21,-1.883,royal?8.21:power?7.12:6.62,.487,power)
  if(royal||power)flue(3.21,-.544,royal?7.23:6.77,.423,power)
  for(let j=0;j<3;j++){
   const x=-2.72+j*1.105
   tube(x,.14,.94,.521,1.899,.519,power?metal:enamel,CI,14)
   for(const h of [.211,.881,1.751])tube(x,h,.94,.565,.119,.565,brass)
   tube(x,2.034,.94,.519,.246,.119,brass)
   tube(x,2.252,.94,.095,.493,.094,copper)
   beam([x,2.71,.94],[x,2.71,.112],.17,copper)
   disc(x,1.381,1.471,.206,iron);disc(x,1.381,1.481,.166,cream)
   beam([x,1.381,1.497],[x+.092,1.435,1.497],.035,clay)
  }
  if(power){
   // Porcelain insulators and catenary cables connect the transformer yard.
   for(const x of [.566,1.89,3.19]){
    box(x,.091,1.639,.911,1.591,1.213,metal)
    for(let j=-2;j<=2;j++)box(x+j*.177,.23,1.679,.074,1.265,1.392,iron)
    for(const s of [-1,1]){
     const z=1.639+s*.348
     tube(x,1.68,z,.057,.864,.046,brass,BL,7)
     for(let j=0;j<4;j++)tube(x,1.75+j*.167,z,.138,.108,.069,glass,BL,8)
    }
   }
   for(const j of [0,1])for(const s of [-1,1])cable(.566+j*1.31,2.53,1.639+s*.348,1.31,.279)
   mast(-2.43,2.09,5.677)
   animated('lamp',1.852,2.282,.296,()=>{
    for(let j=-1;j<2;j++)box(j*.13,0,0,.076,.436,.079,'#a2f4ff')
   })
  }else if(royal){
   for(const x of [.57,2.183]){
    box(x,.088,1.281,1.562,2.388,1.902,brickwork,BR)
    arch(x,.163,2.249,1.053,1.641,stone,'#c4420e')
    disc(x,.647,2.32,.478,'#ffb537')
    tube(x,2.474,1.281,.857,.924,.434,iron)
    tube(x,3.375,1.281,.47,.153,.474,brass)
    beam([x,3.451,1.281],[x,3.451,.127],.7,metal)
    box(x,.087,2.539,.973,.148,.739,iron)
    box(x,.224,2.548,.762,.058,.694,'#ff940d')
   }
   hanging(-2.983,3.627,.242,.639,1.269)
   flywheel(-1.682,1.106,1.977,.889)
   pennant(-3.16,4.13,-1,1.837)
  }else{
   box(1.441,.072,1.397,2.87,.481,1.784,base,ST)
   box(1.442,.541,1.037,1.923,.922,.754,iron)
   flywheel(1.431,1.57,1.94,1.217)
   box(-.989,.944,2.204,1.21,.713,.528,iron)
   animated('piston',.011,1.299,2.202,()=>box(0,0,0,1.725,.128,.145,brass))
   box(2.854,.123,.23,.884,2.08,.893,wood,WO)
   hanging(1.681,2.87,.258,.609,1.407)
  }
 }
 function railDepot(){
  pad(8.81,5.886,PA,'#9b9186')
  factoryHall(-.282,-1.352,6.943,2.273,2.942,brickwork,copper)
  box(-.273,2.764,-1.286,1.552,2.262,1.613,stone,ST)
  box(-.273,4.904,-1.286,1.732,.212,1.762,light,ST)
  hip(-.273,5.086,-1.286,1.641,1.64,1.258,copper,.021,iron)
  clockFace(-.273,4.164,-.463,.59)
  pennant(-.271,6.258,-1.272,1.296)
  for(const x of [-3.603,-1.363,.793,3.073]){
   box(x,.082,.942,.084,2.368,.104,iron)
   for(let j of [-1,1])beam([x,1.779,.942],[x+j*.57,2.383,.942],.061,iron)
  }
  box(-.274,2.362,.397,7.46,.171,1.574,enamel,SL)
  box(-.274,2.356,1.166,7.477,.075,.097,gold)
  for(let i=0;i<5;i++)crate(-3.265+.709*i,.349,.553)
  track(2.093,8.85,1.027)
  // Yard locomotive in profile. The boiler follows an octagonal jacket.
  const Z=2.084
  box(1.089,.661,Z,4.602,.344,1.234,'#9d3627')
  for(const s of [-1,1]){
   const z=Z+s*.591
   for(let j=0;j<4;j++){
    const x=-.566+j*1.092,r=j<3?.487:.402
    local(x,.698,z,s===1?0:pi,()=>{
     disc(0,0,.108,r,iron,14);disc(0,0,.124,r*.81,clay,14)
     for(let q=0;q<4;q++){
      const a=pi*q*.25,A=sn(a)*r*.744,B=cs(a)*r*.744
      beam([A,B,.139],[-A,-B,.139],.054,iron)
     }
     disc(0,0,.152,r*.212,brass)
    })
   }
   box(.516,.619,z+s*.181,2.317,.097,.058,light)
  }
  const p=(a,x,r)=>[x,1.484+r*sn(a),Z+r*cs(a)]
  for(let i=0;i<12;i++){
   const a=i*TAU/12,b=a+TAU/12
   face(iron,p(a,-.808,.552),p(a,2.15,.552),p(b,2.15,.552),p(b,-.808,.552),PL,.74,1)
   face(metal,p(a,-.811,.548),p(b,-.811,.548),[-.811,1.484,Z],null)
   for(const x of [-.658,.224,1.131])face(brass,p(a,x,.561),p(a,x+.079,.561),p(b,x+.079,.561),p(b,x,.561))
  }
  box(2.594,.984,Z,1.283,1.627,1.31,enamel)
  box(2.632,2.565,Z,1.59,.131,1.527,iron)
  for(const s of [-1,1])box(2.584,1.817,Z+s*.656,.749,.538,.033,'#ffd582')
  tube(-.317,1.953,Z,.187,.708,.241,iron);tube(-.317,2.59,Z,.244,.261,.349,brass)
  smoke(-.317,2.873,Z,1.107)
  tube(.833,1.987,Z,.198,.346,.183,brass)
  crate(-3.336,2.054,.72,.28);crate(-2.51,2.054,.713,.28)
 }
 function mast(x,z,h){
  tube(x,.056,z,.117,h,.068,wood,WO)
  for(const j of [0,1]){
   box(x,h-.313-j*.705,z,1.8,.125,.133,iron)
   for(const q of [-3,-1,1,3]){
    tube(x+q*.244,h-.19-j*.705,z,.086,.129,.054,glass,BL,7)
   }
  }
  for(const s of [-1,1])beam([x,h-.978,z],[x+s*.802,h-.26,z],.05,iron)
 }
 function cable(x,y,z,w,drop){
  const pt=t=>[x+t*w,y-drop*4*t*(1-t),z]
  for(let j=0;j<8;j++)beam(pt(j/8),pt((j+1)/8),.025,ink)
 }
 function telegraph(){
  pad(6.374,4.982)
  factoryHall(0,-.565,4.859,2.729,2.813,stone,copper)
  box(0,2.532,-.452,1.083,1.604,1.048,brickwork,BR)
  hip(0,4.107,-.452,1.092,1.062,.764,team,.153,iron,.108)
  clockFace(0,3.528,.096,.385)
  hanging(-.896,2.477,.866,.514,.901)
  for(const s of [-1,1]){
   mast(2.781*s,1.417,5.434)
   box(s*1.723,.12,1.047,.762,1.626,.55,team)
   box(s*1.723,1.335,1.339,.485,.127,.097,ink)
   box(s*1.723,1.739,1.047,.824,.135,.636,brass)
  }
  for(const x of [-.732,.246,.732])for(let j of [0,1])cable(x-2.781,5.356-j*.705,1.417,5.562,.321+j*.109)
  animated('lamp',0,2.371,.962,()=>{
   for(let j=-2;j<=2;j++)box(j*.156,0,0,.113,.156,.118,'#acfff5')
  })
 }
 function hospital(){
  pad(8.24,5.197,PA,'#ad9b7a')
  const linen='#fff3ce',teal='#11867a'
  for(let j=-1;j<2;j++){
   const x=j*2.569,Z=j?-.467:-.845,w=j?1.122:1.291,h=j?1.803:2.234
   local(x,0,Z,0,()=>{
    box(0,.085,0,w*1.84,h,2.853,j?linen:'#eadbb6',PL)
    box(0,.153,0,w*1.881,.327,2.901,teal)
    for(const s of [-1,1]){
     face(linen,[0,h+1.131,-1.567],[s*w,h,-1.567],[s*w,h,1.567],[0,h+1.131,1.567],PL)
     face(linen,[-w,h,s*1.559],[w,h,s*1.559],[0,h+1.13,s*1.559],null,PL)
     beam([s*w,h,1.588],[0,h+1.152,1.588],.086,oak)
     for(let q=-2;q<=2;q++){
      const z=q*.736
      beam([0,h+1.143,z],[s*w,h+.016,z],.054,cream)
     }
     box(s*(w-.094),.047,1.478,.081,h,.084,wood)
    }
    beam([0,h+1.148,-1.652],[0,h+1.148,1.652],.077,wood)
    if(j){
     box(0,.731,1.449,1.124,.608,.062,glass)
     for(const a of [-1,1])box(a*.249,.739,1.494,.069,.589,.05,linen)
    }else{
     box(0,.136,1.463,1.326,1.935,.134,dark)
     for(const s of [-1,1])face(linen,[s*.675,.122,1.552],[s*.901,2.053,1.552],[s*.103,2.053,1.552],null,PL)
     for(const [w,h] of [[.913,.279],[.296,.89]])box(0,2.509-h*.5,1.587,w,h,.056,teal)
    }
   })
  }
  for(const s of [-1,1]){
   const x=2.547*s
   for(const j of [-1,1])for(const k of [-1,1])box(x+j*.713,.071,1.829+k*.25,.072,.497,.071,wood)
   box(x,.514,1.829,1.888,.147,.687,cream)
   box(x+.648,.658,1.829,.494,.151,.616,linen)
  }
  lightPost(.986,1.921)
  pennant(-.131,3.266,-.876,1.719)
 }
 function beacon(){
  pad(7.927,7.927,PA,'#bca886')
  const levels=[[.182,2.526],[3.3,1.485],[6.472,.728],[9.055,.359]]
  for(let k=0;k<4;k++)local(0,0,0,k*pi*.5,()=>{
   const trim=k%2?team:enamel
   box(2.536,0,2.536,1.45,1.269,1.45,stone,ST)
   box(2.536,1.133,2.536,1.553,.181,1.553,light,ST)
   for(let j=0;j<3;j++){
    const [y,a]=levels[j],[Y,b]=levels[j+1]
    beam([a,y,a],[b,Y,b],.31-j*.054,enamel)
    for(let s of [-1,1]){
     beam([s*a,y,a],[-s*b,Y,b],.132-j*.021,trim)
     beam([s*a*.84,y,a],[s*b*.84,Y,b],.09,brass)
    }
    beam([a,Y,b],[-a,Y,b],.15,iron)
   }
   for(let i=0;i<8;i++){
    const u=i*pi/8,v=u+pi/8
    beam([2.077*cs(u),1.18+1.615*sn(u),2.117],[2.077*cs(v),1.18+1.615*sn(v),2.117],.117,enamel)
   }
   hanging(0,3.389,1.943,.812,1.318)
  })
  for(let j=1;j<4;j++){
   const [y,b]=levels[j],w=b*2+.918
   box(0,y-.131,0,w,.193,w,iron)
   box(0,y+.031,0,w+.047,.058,w+.047,gold)
   for(let k=0;k<4;k++)local(0,y,0,k*pi/2,()=>{
    box(0,.381,w*.495,w,.049,.048,brass)
    for(let i=-3;i<=3;i++)box(i*w*.15,.039,w*.495,.041,.356,.052,iron)
   })
  }
  tube(0,9.054,0,.922,.392,.889,iron)
  tube(0,9.358,0,.941,.131,.931,gold)
  animated('beacon',0,9.957,0,()=>{
   tube(0,-.466,0,.602,.925,.602,'#ffb947',CI,14)
   for(const s of [-1,1])local(0,0,0,s===1?0:pi,()=>{
    disc(0,0,.623,.469,'#fff093',14);disc(0,0,.643,.353,'#fffdee',14)
    for(const j of [-1,1])box(j*.508,-.513,0,.123,1.079,.127,iron)
   })
  })
  tube(0,10.433,0,.962,.667,.089,copper,CI,12)
  tube(0,11.021,0,.105,1.183,.024,gold)
  for(const s of [-1,1])lightPost(s*3.436,3.36)
 }
 function vault(x,h,z,w,d){
  const pt=(a,Z)=>[x+cs(a)*w*.5,h+sn(a)*w*.398,z+Z]
  for(let j=0;j<12;j++){
   const a=j*pi/12,b=a+pi/12
   for(const s of [-1,1]){
    const D=d*.499*s
    face(s===1?glass:enamel,pt(a,D),pt(b,D),[x,h,z+D],null,BL,.875,1.215)
    beam(pt(a,D),[x,h,z+D],.046,light)
   }
   face(j%3?'#8bc2cd':'#66a5ae',pt(a,-d/2),pt(a,d/2),pt(b,d/2),pt(b,-d/2),CI,.78,1.287)
   for(let k=-3;k<=3;k++)beam(pt(a,d*k/6),pt(b,d*k/6),k%3?.068:.103,light)
   beam(pt(a,-d/2),pt(a,d/2),.054,brass)
  }
 }
 function forumHall(expo){
  pad(9.817,7.283,PA,'#cec3b1')
  box(0,.055,-.49,8.874,.474,5.051,base,ST)
  for(const s of [-1,1]){
   const X=s*3.185
   box(X,.478,-.649,2.308,2.954,4.608,expo?glass:stone,expo?CI:ST)
   for(const y of [.51,3.198])box(X,y,-.645,2.563,.234,4.812,light,ST)
   for(let j=-1;j<2;j++)pole(X+j*.891,.642,1.914,2.661,light,.202)
   for(let j=-2;j<=2;j++){
    const z=-.642+j*1.014
    pole(s*4.443,.613,z,2.731,light,.207)
    if(!expo)box(s*4.348,1.01,z+.321,.06,1.718,.344,enamel)
   }
   if(expo)vault(X,3.451,-.658,2.41,4.625)
   else hip(X,3.517,-.655,2.412,4.662,.865,copper,.21,stone)
   hanging(X,3.284,2.055,.612,1.629)
   pennant(s*3.714,3.411,1.728,2.216)
   for(const x of [2.717,4.336])cypress(s*x,.082,2.813,1.736,.287)
  }
  box(0,.436,-.433,4.215,4.107,5.148,expo?glass:stone,expo?CI:ST)
  stairs(0,2.514,.695,4.349,1.099,5,light)
  arch(0,.592,2.172,1.37,2.214,cream,wood,true)
  for(const s of [-1,1])for(const x of [.96,1.823])pole(x*s,.502,2.465,3.231,light,.247)
  for(const y of [3.636,4.327])box(0,y,-.341,4.575,.199,5.974,light,ST)
  box(0,3.812,2.42,4.441,.489,.384,enamel)
  for(let k=-6;k<=6;k++)disc(k*.318,4.05,2.638,.066,gold,5)
  if(expo){
   vault(0,4.51,-.27,4.478,5.946)
   clockFace(0,5.216,2.745,.563)
   pennant(0,6.148,1.51,2.121)
  }else{
   tube(0,4.49,-.561,2.075,.94,2.034,stone,ST,20)
   for(let i=0;i<20;i++)local(0,4.586,-.561,i*TAU/20,()=>box(0,0,2.047,.241,.655,.079,metal))
   dome(0,5.431,-.561,2.232,copper)
   tube(0,7.64,-.561,.372,.563,.318,light,ST,10)
   dome(0,8.143,-.561,.39,gold)
   for(const s of [-1,1])beam([0,5.235,2.784],[2.477*s,4.357,2.784],.17,light)
   face(cream,[-2.418,4.361,2.736],[0,5.237,2.736],[2.418,4.361,2.736],null)
   disc(0,4.743,2.769,.352,gold);disc(0,4.743,2.789,.291,team)
   crest(0,4.751,2.813,.647,.653)
  }
  for(const j of [-1,1])lightPost(j*2.293,3.334)
 }
 function industry(){
  switch(n){
   case 'Coal yard':coalYard();break
   case 'Steamworks':steamworks(false,false);break
   case 'Rail depot':railDepot();break
   case 'Power station':steamworks(false,true);break
   case 'Telegraph office':telegraph();break
   case 'Field hospital':hospital();break
   case 'Great Exhibition':forumHall(true);break
   case 'Royal Foundry':steamworks(true,false);break
   case 'Beacon Tower':beacon();break
   case 'World Assembly':forumHall(false);break
  }
 }
 const farm=n==='Farm field'&&set==='buildings'
 if(farm&&crop==='potato'){
  potatoField(group,{face,local,box,tube,beam,animated,oval,finish,rand,WO,BL})
  group.scale.setScalar(1/(item.radius*buildingScale(item)))
  return group
 }
 const viking=typeof keep==='string'&&keep.startsWith('viking-')
 const district=typeof keep==='string'&&keep.startsWith('burgh-')
 const imperial=keep==='byzantine'||keep==='barracks'
 // Select a silhouette first and then dress it in era and regional materials.
 const northKit={face,local,box,tube,disc,beam,animated,barrel,crate,rand,smoke,LO,WO,RU,PA,BL,SL,TH,ST,team,arch,turret,hip,parapet,pennant,hanging,windowAt,stairs,cypress,hay}
 if(set==='strongholds'||set==='villages'){
  item.draw({...northKit,PL,TI,CI,BR,glazing,crest,oval,count:()=>p.length/3})
  finish('masonry')
  return group // Map landmarks and their occupants use metres.
 }
 const ua=!keep&&ukrainianKey(item,nation)
 const regional=!keep&&westernPlan(item,nation)
 const cottageDone=regional||ua||imperial||district||item.civic||viking||farm||byre()||(n!=='Granary'&&rural({item,era,nation,local,face,box,tube,disc,beam,barrel,crate,hay,bouquet,chimney,windowAt,crest,paving,team,rand,east,slav,norway}))
 if(ua||regional){
  const kit={...northKit,PL,TI,CI,BR,gable,bouquet,chimney,paving,crest,oval,fence,glazing,clockFace,fleche}
  if(regional?.kind==='barracks')westBarracks(nation,era,kit)
  else if(regional)westHomes(regional.kind,nation,era,kit)
  else if(ua==='church'||ua==='cathedral')ukrainianChurch(ua,era,kit)
  else if(ua==='manor'||ua==='council')ukrainianCourt(ua,era,kit)
  else if(ua==='forge'||ua==='barracks'||ua==='arsenal')ukrainianForge(ua,era,kit)
  else ukrainianFarm(ua,era,kit)
 }else if(imperial){
  const level=Math.max(1,Math.min(4,era))
  const build=keep==='byzantine'?byzantineCenter:byzantineBarracks
  build({...northKit,PL,TI,CI,BR,gable,bouquet,chimney,paving,crest,oval,fence},level)
 }else if(item.artKey==='royalRefuge')royalRefugeModel({...northKit,glazing},occupied)
 else if(item.artKey==='armsShop')armsShopModel({...northKit,PL,BR,bouquet,oval,pad})
 else if(item.civic)cityBuilding(item.civic,{...northKit,PL,TI,CI,BR,gable,bouquet,chimney,paving,crest})
 else if(district)burgh(item,keep.slice(6),{...northKit,PL,TI,CI,BR,bouquet,fence,oval,clockFace,fleche})
 else if(viking&&keep.startsWith('viking-fjord-'))fjordHouse(keep.slice(13),northKit)
 else if(viking)vikingHall(keep.slice(7),northKit,attachment,stones)
 else if(keep)charterHall(keep==='timber',{face,local,box,tube,disc,beam,animated,barrel,crate,arch,pennant,stairs,hay,windowAt,hanging,bouquet,rand,team,chimney,cypress,hip,gable,parapet,turret,PL,ST,LO,WO,RU,PA,BL,SL,oak,wood,cream,gold,metal,thatch})
 else if(farm)estate(Math.min(5,Math.max(1,era)),{face,local,box,tube,disc,beam,animated,barrel,crate,arch,paving,hay,windowAt,hanging,bouquet,rand,team})
 else if(industrial)industry()
 else if(seat>0&&look(/^Main building/))lordSeat()
 else if(n==='Hall of Glory'||n==='Hall of Heroes')hallOfChampions()
 else if(n==='Sun oracle')sunOracle()
 else if(mud&&key!=='market')earthen()
 else if(asian&&key==='gate')torii()
 else if((norway&&key==='longhouse')||key==='thing'||key==='nhall'||look(/Thing assembly hall/))longhall()
 else if(key==='hippodrome')hippodrome()
 else if(look(/Horse pasture/))pasture()
 else if(set==='castles'||look(/^Castle$|Star fort|Stone Keep|Tower Keep|Kremlin|Sich fortress|Stone donjon|Ring fortress|Theme fort|Norman stone donjon/))fort()
 else if(look(/Forum Maximus/))forum()
 else if(look(/Aqueduct/))aqueduct()
 else if(look(/pagoda|Tiered keep|Stave church/i))stepped()
 else if(look(/Hitching/)||set==='props'&&!['well','thatch'].includes(key))smallProps()
 else if(look(/Quarry|^Mine$/))mining()
 else if(look(/^Dock|Fishing hut|Lighthouse|boathouse/))docks()
 else if(look(/Burial|Burning|well|cistern|Sacred site|Rune stone|Hippodrome/i))shrine()
 else if(look(/palisade|wall$|^Gate |gate$|gatehouse/i))wall()
 else if(look(/Sheep farm|Poultry farmstead/))paddock()
 else if(look(/^Main building|Fortified manor|palace$|clock tower|Village hall|Basilica|Scholarium|Church|Heroes|Arsenal|Admiralty|Cathedral|Temple|Academy of Arts|Hospice|House of Wisdom|mosque|Thing assembly hall/i))palace()
 else if(look(/mill|Mill/))mill()
 else if(look(/barracks|range|archery|military academy|stable|stud farm|pasture/i))barracks()
 else if(look(/^Market|market$|Trading post/))market()
 else if(look(/Farm field/))field()
 else if(look(/Watchtower|Outpost|watchtower/))watch()
 else if(n==='Tower'&&towerDeck(item)){
  turret(0,0,3.6,6,east&&!deck?'dome':'crenels')
  if(deck){
   // A planked bearing bed sits inside the original stone parapet.
   for(let j=-5;j<=5;j++)box(0,6.025,j*.297,3.26,.075,.292,j%3?oak:'#b27943',WO)
   for(const side of [-1,1])hanging(side*1.1,4.14,1.888,.62,1.12)
   group.userData.gunDeck=deck/6.1
  }
  pennant(1.72,east&&!deck?6:6.18,-1.72,deck?2.36:2.86)
 }
 else if(look(/^Tower$|Wall tower|chain tower/))turret(0,0,3.6,6,east?'dome':'crenels',true)
 else if(look(/Storehouse|Granary|Bakery|Lumber|Sawpit|Woodcutter|Bloomery|Hunting|Weaver|Tailor|Tannery|Cobbler|Malthouse|Brewery|Tavern|workshop|Forge|Armoury|Gem cutter|Infirmary|Apothecary|Mercenary|Courthouse|Royal Road|Brewhouse|Guildhall|Tithe barn|smithy/i))workshop()
 else if(!cottageDone)home()
 if(stones&&!viking)vikingHall('stones',northKit,'',stones)
 if(!regional&&!ua&&!industrial&&!keep&&!item.civic)artisanDetails()
 if(!regional&&!ua&&!industrial&&!viking&&!imperial&&!district&&era>=7&&look(/^House \(plot\)|^Market|Storehouse|Village hall|Barracks|Tavern|Court|Armoury|Scholarium|Infirmary/))lightPost(-2.539,2.25)
 finish('masonry')

 let rad=0
 for(const m of group.children){
  if(m.name==='flag'||m.name==='smoke')continue
  const p=m.geometry.attributes.position
  for(let i=0;i<p.count;i++)rad=Math.max(rad,Math.hypot(m.name==='mill'?Math.hypot(p.getX(i),p.getY(i)):p.getX(i)+m.position.x,p.getZ(i)+m.position.z))
 }
 group.scale.setScalar(1/rad)
 if(viking&&keep.startsWith('viking-fjord-'))group.scale.x=group.scale.z=footprint(item)/(item.radius*buildingScale(item)*rad)
 // Leave enough daylight over the streets to see the next row of doors.
 // Mill rotors and clocks need uniform scale to keep their circular motion.
 const profile={'House (plot)':.955,Barracks:.925,'Archery range':.94,Market:era<2?1.04:.895,'Main building / Manor':.97,Castle:.93}
 // An open colonnade must clear the armoured infantry who use the courtyard.
 group.scale.y*=keep==='barracks'?1.16:profile[item.n]??1
 return group
}

let plank, timber
// One instanced draw per active construction site. The parent scales the building vertically
// as it rises, so the scaffolding varies its own height to stay ahead of the finished courses.
function construction(g,progress){
 let stage=g.userData.frame
 if(!(progress>0&&progress<1)){
  if(stage){
   g.remove(stage);stage.dispose();delete g.userData.frame
   for(let m of g.children)if(m.name!=='masonry'&&m.name!=='scaffold')m.visible=true
  }
  return
 }
 const rise=.12+.88*progress
 if(!stage){
  plank ||= new T.BoxGeometry()
  timber ||= new T.MeshLambertMaterial()
  let bounds=g.getObjectByName('masonry').geometry
  if(!bounds.boundingBox)bounds.computeBoundingBox()
  let b=bounds.boundingBox,w=b.max.x-b.min.x+.232,d=b.max.z-b.min.z+.24
  let h=Math.max(1.84,Math.min(5.82,b.max.y+.24)),girth=Math.min(.139,Math.max(.093,w*.019))
  const io=new T.Object3D(),up=new T.Vector3(0,1,0),vec=new T.Vector3(),paint=new T.Color()
  stage=new T.InstancedMesh(plank,timber,224)
  stage.castShadow=stage.receiveShadow=true;stage.name='scaffold'
  let j=0
  function joist(a,y,z,A,Y,Z,t=girth,c=0xa66637,D=t){
   vec.set(A-a,Y-y,Z-z)
   io.position.set((a+A)*.5,(y+Y)*.5,(z+Z)*.5)
   io.scale.set(t,vec.length(),D);io.quaternion.setFromUnitVectors(up,vec.normalize());io.updateMatrix()
   stage.setMatrixAt(j,io.matrix);stage.setColorAt(j++,paint.setHex(c))
  }
  for(let turn=0;turn<4;turn++){
   const C=cs(turn*pi/2),S=sn(turn*pi/2),W=turn%2?d:w,Z=(turn%2?w:d)*.5
   function post(a,y,z,A,Y,R,t,c,D){joist(a*C+z*S,y,z*C-a*S,A*C+R*S,Y,R*C-A*S,t,c,D)}
   let N=Math.max(2,Math.min(5,Math.round(W/1.94)))
   for(let i=0;i<N;i++){
    const a=-W*.5+i*W/N,A=a+W/N
    post(a,-.08,Z,a,h,Z,girth,0x765034)
    for(let k=0;k<2;k++){
     let y=h*(.1+k*.41),Y=h*(.46+k*.41)
     post(a,y,Z+.014,A,Y,Z+.014,girth*.66,0xbd8452)
     if((i+turn)%2===0)post(A,y,Z-.015,a,Y,Z-.015,girth*.66,0xb47c47)
    }
   }
   for(let y of [.15,h*.485,h*.866,h*.987])post(-W*.5-.128,y,Z,W*.5+.128,y,Z,girth*.842,0xcc986a)
   for(let y of [h*.464,h*.857]){
    const x=-W*.5-.138,X=W*.5+.138,offset=girth*1.17
    post(x,y,Z+offset,X,y,Z+offset,girth*.62,0x9b622f,girth*2)
    post(x,y,Z+offset*2.83,X,y,Z+offset*2.83,girth*.62,0xb97f42,girth*1.75)
   }
  }
  const ladderX=-w*.202,z=d*.5+.55
  for(let s of [-1,1])joist(ladderX+s*.31,.023,z+.66,ladderX+s*.31,h*.91,z-.17,girth*.66,0xe5b475)
  for(let t=.06;t<.9;t+=.33/h)joist(ladderX-.33,h*t,z+.66-t*.92,ladderX+.33,h*t,z+.66-t*.92,girth*.5,0xd1a16c)
  // A braced lifting jib sits opposite the access ladder. Its load and
  // rigging share this instanced draw, moving only as tradespeople work.
  const X=.28*w,Z=z+.39,Y=h+1.12
  joist(X,0,z-.53,X,Y,z-.53,girth*1.22,0x865331)
  joist(X,Y,z-.78,X,Y,Z+.17,girth,0xbd8452)
  joist(X,h-.16,z-.53,X,Y,Z-.21,girth*.74)
  joist(X,Y-.18,Z,X,Y+.07,Z,.123,0x47372e,.226)
  const fixed=j
  let previous=-1
  stage.userData.hoist=f=>{
   if(previous===f)return
   previous=f;j=fixed
   const cycle=f*8%1,level=.22+(.5-.5*cs(TAU*cycle))*(h-.26)
   joist(X,Y-.1,Z,X,level+.59,Z,.035,0x896233)
   for(let s of [-1,1]){
    joist(X,level+.59,Z,X+s*.411,level,Z,.027,0xa88755)
    joist(X+s*.228,level-.052,Z-.26,X+s*.228,level-.052,Z+.26,.069,0x583f30)
    joist(X+s*.178,level+.028,Z,X+s*.178,level+.225,Z,.318,0xc3b9a2,.382)
   }
   joist(X-.454,level,Z,X+.454,level,Z,.061,0xb67d48,.512)
   stage.count=j
   stage.instanceMatrix.needsUpdate=true
  }
  stage.userData.hoist(progress)
  stage.position.set((b.min.x+b.max.x)*.5,0,(b.min.z+b.max.z)*.5)
  g.add(stage);g.userData.frame=stage
  for(let m of g.children)if(m.name!=='masonry'&&m.name!=='scaffold')m.visible=false
 }
 stage.userData.hoist(progress)
 stage.scale.y=Math.min(1,.38+.77*rise)/rise
}
let potatoTemplate
export function building(item,era=1,nation='France',color='#2a6dab',seat=0,keep='',attachment='',stones=0,crop='',armed=false,sheltering=false){
 const scans=!!prepareMasonryScans()
 if(!material){
  material=new T.MeshStandardMaterial({map:atlas(),vertexColors:true,side:T.DoubleSide,roughness:.83,metalness:.015})
  material.bumpMap=material.map
  material.bumpScale=.038
  material.onBeforeCompile=shader=>{
   weatherSurface(shader)
   if(activeScans)masonryFinish(shader)
  }
  material.customProgramCacheKey=()=>activeScans?'building_scans':'building_atlas'
 }
 // Returning to a low-spec match must not upload cached scan maps into the
 // new renderer. Keep sampler declarations out of the low-quality program.
 if(scans!==activeScans){activeScans=scans;material.needsUpdate=true}
 if(crop==='potato'&&item.n==='Farm field'&&item.s==='buildings'){
  potatoTemplate??=makeModel(item,era,nation,color,seat,keep,attachment,stones,crop)
  const g=potatoTemplate.clone(),animate=potatoAnimation(g)
  g.userData.scaffold=progress=>construction(g,progress)
  g.userData.dispose=()=>construction(g,0)
  g.userData.tick=(now,wind=.55,snow=0,rain=0,state,winter=snow>0)=>{
   clock.value=now;breeze.value=wind;roofSnow.value=snow;wetness.value=rain
   animate(now,wind,state?.plantedAt||0,winter)
  }
  g.userData.tick(0)
  return g
 }
 seat=/^Main building/.test(item.n)?(seat===2?2:seat===1?1:0):0
 keep=keep||''
 const deck=armed&&!keep?towerDeck(item):0
 const occupied=item.artKey==='royalRefuge'&&!!sheltering
 const id=[item.s,item.n,era,nation,color,seat,keep,attachment,stones,deck,occupied].join('|')
 if(!cache.has(id)){
  if(cache.size>=128){
   const old=cache.keys().next().value
   cache.get(old).children.forEach(m=>m.geometry.dispose())
   cache.delete(old)
  }
  cache.set(id,makeModel(item,era,nation,color,seat,keep,attachment,stones,crop,deck,occupied))
 }
 const g=cache.get(id).clone(),moving=g.children.filter(m=>m.name!=='masonry')
 g.userData.scaffold=progress=>construction(g,progress)
 g.userData.dispose=()=>construction(g,0)
 for(const m of moving)if(m.name==='flag')m.customDepthMaterial=clothDepth
 let last,phase=0,work=0,activity=0
 g.userData.tick=(now,wind=.55,snow=0,rain=0,state)=>{
  clock.value=now;breeze.value=wind;roofSnow.value=snow;wetness.value=rain
  if(!moving.length)return
  // An individual phase keeps neighbouring workshops from moving in unison.
  // Integrate speed so a production order never snaps a crank into a new pose.
  if(last==null||now<last){
   phase=((Number(state?.id)||0)*.61803398875%1)*TAU
   work=now+phase;last=now
  }
  const dt=Math.min(.35,now-last),time=now+phase
  last=now
  const working=state?.queue?.length||state?.up>0
  activity+=((working?1:0)-activity)*(1-Math.exp(-dt*3.8))
  work+=dt*(1+.69*activity)
  for(let i=0;i<moving.length;i++){
   const m=moving[i]
   if(m.name==='labarum'){
    m.rotation.x=-(.053+.091*sn(time*3.11+i)+.039*sn(time*6.86+i))*wind
    m.rotation.z=.036*sn(2.42*time+i)*wind
   }
   if(m.name==='graze')m.rotation.x=.147+.37*sn(time*1.748+i)+.09*sn(time*7.31+i)
   if(m.name==='peck'){m.rotation.x=.12+.48*Math.pow(sn(time*2.39+i),4);m.rotation.y=.344*sn(time*1.677+i*1.248)}
   if(m.name==='pressWheel')m.rotation.x=-work*.83
   if(m.name==='cityWater')m.scale.y=.98+.05*sn(time*4)
   if(m.name==='quintain')m.rotation.y=work*1.72
   if(m.name==='wellBucket')m.rotation.z=.121*sn(time*2.39)*wind
   if(m.name==='minute')m.rotation.z=-now*TAU/44-.321
   if(m.name==='hour')m.rotation.z=-now*TAU/528-2.682
   if(m.name==='scales')m.rotation.z=.083*sn(work*1.64)+.027*cs(work*3.1)
   if(m.name==='armsSign'){
    m.rotation.x=-.117*sn(time*2.7)*wind
    m.rotation.z=.042*sn(time*2.7)*wind
   }
   if(m.name==='smithSparks'){
    const t=work*1.79%1
    m.position.y=1.008+.501*t
    m.position.x=1.742+.095*sn(time*4.38)*t
    m.scale.y=.25+sn(t*pi)*.92
    m.visible=t<.95&&!g.userData.frame
   }
   if(m.name==='hoistRope'||m.name==='hoistPail'){
    const reach=.5+.5*cs(work*.677)
    const cable=.392+2.813*reach*reach*(3-2*reach)
    if(m.name==='hoistRope')m.scale.y=cable
    else {
     m.userData.pivot??=m.position.y
     m.position.y=m.userData.pivot-cable
     m.rotation.z=.067*sn(work*2.166)
    }
   }
   if(m.name==='wheel')m.rotation.z=-work*1.35
   if(m.name==='porchBell'){
    const swing=time%14
    m.rotation.x=sn(swing*6.92)*(.047*wind+.89*Math.min(1,swing*4)*Math.exp(-swing*.71))
   }
   if(m.name==='piston')m.position.x=.011+sn(work*1.35)*.443
   if(m.name==='rune'){m.rotation.y=time*.93;m.position.y=2.1+.125*sn(time*2.1)}
   if(m.name==='swarm'){m.rotation.y=.23*sn(time*2.552);m.position.y=1.95+.212*sn(time*4.776)}
   if(m.name==='embers'){m.rotation.y=-time*.615;m.position.y=.17*sn(time*1.812)}
   if(m.name==='beacon')m.rotation.y=time*1.49
   if(m.name==='lamp'){
    m.scale.y=1+.058*sn(time*4.38+i)+.039*cs(time*9.7+i)
    if(typeof keep==='string'&&keep.startsWith('viking-')||item.n==='Hall of Glory'||item.n==='Hall of Heroes'||item.n==='Sun oracle'){
     m.rotation.z=-wind*(.184+.116*sn(time*4.16+i))
     m.rotation.y=time*1.547+i
    }
   }
   if(m.name==='grain'&&item.n==='Farm field'){
    const cycle=((time+36)%54)/54
    const growth=Math.min(1,cycle*1.61,(1-cycle)*10)
    m.scale.y=.043+.957*growth*(1-Math.min(1,snow*1.8))
   }
   if(m.name==='mill'){
    if(!m.userData.turning){m.rotation.z=.54+phase;m.userData.turning=true}
    m.rotation.z+=dt*(.24+wind*.77)*(.94+.06*sn(time*.79))
   }
   if(m.name==='fire'){
    m.scale.y=.98+sn(time*13)*.11+.056*sn(time*7)+.12*activity
    m.rotation.y=time*.48
   }
   if(m.name==='flag'){
    m.rotation.y=.15*sn(time*1.6+i)+.05*sn(time*4+i)
    m.rotation.z=-(1-wind)*.16+sn(time*4.4+i)*.075
    m.scale.x=.96+.025*sn(time*5+i)
   }
  }
 }
 return g
}
