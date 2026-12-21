import * as T from 'three'
import {rungPitch} from './scale.js'
import {prepareMasonryScans,masonryFinish} from './masonryScans.js'

// All measures are in world metres. +Z is the protected face, +X runs along the wall.
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, max=Math.max, min=Math.min
const clamp=x=>max(0,min(1,x))
const STONE=0,OAK=1,IRON=2,PAVING=3
function source(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}

// A shared relief atlas. Masonry joints are modelled separately so that
// the courses cast shadows and the stones can be staggered around round towers.
let atlas,users=0
function grain(){
 if(typeof document==='undefined')return null
 const s=512,c=document.createElement('canvas'),r=source(17199)
 c.width=c.height=s*2
 const g=c.getContext('2d'),img=g.createImageData(2*s,2*s),d=img.data
 for(let i=0;i<4;i++){
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
   const k=((x+(i%2)*s)+(y+(i>>1)*s)*s*2)*4
   const U=x*.5,V=y*.5
   const wave=sin(U*.057+sin(V*.064))+cos(V*.103-.7*sin(U*.13))
   let v=228+14*wave+8*sin(12*wave)+52*(r()-.5),tint=0
   if(i===OAK){
    const dx=(U%59)-30,dy=(V%108)-52
    const knot=Math.sqrt(dx*dx+.39*dy*dy)
    const t=U+4*sin(V*.038+U*.024)+sin(V*.113+U*.16)+dx*6/(knot+1)*max(0,1-knot/19)
    v=210+sin(t*.72)*22+11*sin(2.08*t)-49*max(0,sin(.404*t))**13+32*(r()-.5)
    if(knot<8)v-=(1-knot/8)*(85+40*sin(4*knot))
    tint=6*wave
   }else if(i===IRON)v=240+4*wave+23*(r()-.5)
   else if(i===PAVING){
    const row=Math.floor(V/27),u=(U+24*row)%48,b=V%27
    v+=14*cos(2.2*Math.floor((U+24*row)/48)+row)
    if(u<1||b<1)v=98
    else if(u<2||b<2)v=247
    else if(u>=46||b>=25)v*=.77
    tint=10*sin(3.21*row+Math.floor((U+24*row)/48))
   }else{
    const vein=sin(.095*U+.113*V+1.23*wave+.15*sin(U*.39))
    v-=32*max(0,vein)**14
    if(r()<.043)v*=.56
    tint=5*vein+4*wave
   }
   d[k]=v+tint;d[k+1]=v;d[k+2]=v-tint;d[k+3]=255
  }
 }
 g.putImageData(img,0,0)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
const climate={value:new T.Vector4()}
// The sail channel also carries lamp colours (-1, -2) and the damage
// threshold of each vulnerable merlon (below -3). The deck never sinks.
// Canvas projects these vertices on the CPU. Both GPU passes use the
// matching displacement, including the shadows cast by broken stone.
export function damageMerlon(p,sail,damage){
 if(sail>=-3)return
 const loss=clamp((damage+sail+3)*10)
 p.y-=max(0,p.y-3.52)*loss*(.78+.17*sin(5*p.x+7*p.z))
}
function fly(shader,hurt){
 shader.uniforms.uAir=climate
 shader.uniforms.uHurt=hurt
 shader.vertexShader='uniform vec4 uAir; uniform float uHurt; attribute float sail;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  if(sail< -3.){
   float loss=clamp((uHurt+sail+3.)*10.,0.,1.);
   transformed.y-=max(0.,position.y-3.52)*loss*(.78+.17*sin(5.*position.x+7.*position.z));
  }else if(sail>0.){
   float t=uAir.x*4.75+.66*modelMatrix[3].x+.14*modelMatrix[3].z+position.x*.57;
   float ripple=sin(sail*7.9-t+position.y);
   float gust=.84+.16*sin(.39*t);
   transformed.z+=sail*(.037+.218*uAir.y)*gust*(ripple+.21*sin(sail*15.-1.74*t));
   transformed.y+=sail*((.012+.036*uAir.y)*sin(t*1.6-sail*4.)-.24*(1.-uAir.y));
   transformed.x-=sail*.062*(1.+cos(t-sail*4.2));
  }
 `)
}
function surface(hurt){
 const scans=!!prepareMasonryScans()
 const mat=new T.MeshStandardMaterial({map:atlas,bumpMap:atlas,bumpScale:.023,roughness:.87,vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>scans?'fort_scans':'fort_atlas'
 mat.onBeforeCompile=s=>{
  fly(s,hurt)
  s.vertexShader='varying vec3 vBlock; varying float vRise,vLamp;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vBlock=position+modelMatrix[3].xyz*vec3(.633,0.,.157);vRise=normal.y;
   vLamp=0.;
   if(sail<0.&&sail>=-2.){
    float t=uAir.x*9.6+vBlock.x*1.6;
    vLamp=(1.+.17*sin(t)+.15*cos(1.73*t))*(sail< -1.5?-1.:1.);
   }
   #include <project_vertex>
  `)
  s.fragmentShader=`
   varying vec3 vBlock; varying float vRise,vLamp;
   uniform vec4 uAir;
   uniform float uHurt;
   float blockHash(vec2 q){
    vec3 a=fract(vec3(q.xyx)*vec3(.117,.109,.094));
    a+=dot(a,a.yzx+32.11);return fract((a.x+a.y)*a.z);
   }
   float blockNoise(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(blockHash(i),blockHash(i+vec2(1.,0.)),f.x),mix(blockHash(i+vec2(.0,1.)),blockHash(i+vec2(1.)),f.x),f.y);
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=vBlock.xz+vBlock.yy*vec2(.37,-.91);
   float patina=blockNoise(p*3.16);
   float moss=1.-smoothstep(-.05,.82,vBlock.y-.48*patina);
   vec2 runoff=vBlock.xz*vec2(4.5,4.1)+vBlock.yy*vec2(.13,.21);
   float stain=smoothstep(.56,.94,blockNoise(runoff)+.12*patina)*(1.-smoothstep(2.6,3.2,vBlock.y));
   diffuseColor.rgb*=mix(vec3(1.),vec3(.41,.54,.32),moss)*(.91+.21*patina-.29*stain);
   if(uHurt>.05){
    float wear=.54*blockNoise(p*1.23)+.32*patina+.14*blockNoise(p*11.);
    float scorch=smoothstep(.72,.99,wear+.42*uHurt)*min(1.,uHurt*3.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.059,.035,.021),scorch*.91);
    // Fractures follow rough mortar seams, fading into the scorched
    // surface when the wall projects to just a handful of pixels.
    if(vMapUv.y>.5&&vMapUv.x<.5&&uHurt>.22){
     float drift=(vBlock.x+vBlock.z)*.41+.38*patina+.19*wear+.101*vBlock.y;
     float fault=abs(fract(drift)-.5);
     float split=1.-smoothstep(.002,.003+.022*uHurt,fault);
     diffuseColor.rgb*=1.-split*.84*smoothstep(.22,.64,uHurt)*smoothstep(.26,.64,wear);
    }
   }
   diffuseColor.rgb*=1.-uAir.w*(.14+.09*max(0.,vRise));
   if(uAir.z>.01&&vRise>.18){
    float flake=.61*blockNoise(p*1.48)+.22*patina+.17*blockNoise(p*14.);
    float ice=smoothstep(.03,.38,uAir.z+.24*vRise-.94*flake-.08)*smoothstep(.17,.65,vRise);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.79,.86)*(.89+.18*flake),ice);
   }
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=(vec3(1.6,.50,.056)*max(0.,vLamp)+vec3(.11,.87,1.9)*max(0.,-vLamp))*(1.-uHurt);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float forged=step(vMapUv.y,.5)*step(vMapUv.x,.5);
   roughnessFactor=(roughnessFactor-.31*forged)*(1.-.52*uAir.w);
  `)
  if(scans)masonryFinish(s,true)
 }
 return mat
}

const batches=new Map()
function make(item,era,nation,team,L,bastion,armed,draw){
 const name=item.n||item.title
 const gate=/gate/i.test(name),drum=name==='Wall tower',timber=/palisade/i.test(name),heavy=timber&&name!=='Palisade'
 const east=/Egypt|Persia|Caliphate|India/.test(nation),northern=/Vikings|Rus|Ukraine/.test(nation)
 const deck=timber?2.15:3.25,R=L*.5,X=gate&&!timber?-max(1.615,.31*L):-.31*L
 const limestone=east?'#e4bc88':northern?'#c6c2b9':'#dbccaf',cap=east?'#ffde9e':'#f2e3c9'
 const brown=east?'#ac603b':'#9d876f',mortar=east?'#88634b':'#7c7770'
 const elm=northern?'#a16a42':'#ad7141',oak='#d99955',dark='#633a25',end='#e7b774'
 const iron='#45505a',black='#262528',gold='#ffd46d',brass='#cd8742',bone='#fff0c8'
 const rand=source(Math.round(L*127)+era*177+name.length*441)
 const colors=new Map(),parts=[],sides=[-1,1]
 let pos=[],uv=[],tint=[],index=[],sail=[]
 let origin=[0,0,0,1,0]
 const point=(x,y,z)=>[origin[0]+x*origin[3]+z*origin[4],origin[1]+y,origin[2]+z*origin[3]-x*origin[4]]
 function frame(x,y,z,theta,f){
  const was=origin,s=sin(theta),c=cos(theta)
  origin=[...point(x,y,z),c*was[3]-s*was[4],c*was[4]+s*was[3]]
  f();origin=was
 }
 function finish(label){
  const g=new T.BufferGeometry()
  g.setIndex(index)
  for(const [k,a,n] of [['position',pos,3],['uv',uv,2],['color',tint,3],['sail',sail,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
  g.computeVertexNormals();g.computeBoundingSphere()
  parts.push({g,label})
  pos=[];uv=[];tint=[];index=[];sail=[]
 }
 function face(c,a,b,d,e,mat=IRON,q=.89,Q=1,wind=null){
  if(!colors.has(c))colors.set(c,new T.Color(c))
  const rgb=colors.get(c),i=pos.length/3,turn=mat===OAK&&Math.abs(a[1]-b[1])<.01&&Math.hypot(a[0]-b[0],a[2]-b[2])>Math.abs(d[1]-b[1])
  const span=mat===STONE?1.38:mat===PAVING?3.2:mat===OAK?.86:1
  const w=min(.944,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/span),h=min(.944,Math.hypot(d[0]-b[0],d[1]-b[1],d[2]-b[2])/span)
  const u=(mat%2)+.028+rand()*(.944-(turn?h:w)),v=1-(mat>>1)+.028+rand()*(.944-(turn?w:h))
  function vertex(p,U,V,shade,j){
   const [x,y,z]=point(...p)
   pos.push(x,y,z)
   tint.push(rgb.r*shade,rgb.g*shade,rgb.b*shade)
   if(mat===PAVING&&!e)uv.push(.75+x*.113,.25-z*.113)
   else uv.push((u+(turn?V:U))*.5,(v+(turn?U:V))*.5)
   sail.push(wind?wind[j]:0)
  }
  vertex(a,0,0,q,0);vertex(b,w,0,q,1);vertex(d,e?w:w*.5,h,Q,2)
  index.push(i,i+1,i+2)
  if(e){vertex(e,0,h,Q,3);index.push(i,i+2,i+3)}
 }
 function box(x,y,z,w,h,d,c,mat=IRON,q=.76,Q=1){
  const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,Y=y+h
  const A=[a,y,r],B=[b,y,r],C=[b,Y,r],D=[a,Y,r],E=[a,y,l],F=[b,y,l],G=[b,Y,l],H=[a,Y,l]
  face(c,A,B,C,D,mat,q,Q);face(c,B,F,G,C,mat,q,Q);face(c,F,E,H,G,mat,q,Q);face(c,E,A,D,H,mat,q,Q)
  face(c,D,C,G,H,mat,Q,Q)
  if(y>0)face(c,A,E,F,B,mat,q*.65,q*.65)
 }
 function tube(x,y,z,r,h,R,c,mat=IRON,n=8){
  const p=(a,b,Y)=>[x+b*sin(a),Y,z+b*cos(a)]
  for(let i=0;i<n;i++){
   const a=TAU*i/n,b=TAU*(i+1)/n,A=p(a,r,y),B=p(b,r,y),C=p(b,R,y+h),D=p(a,R,y+h)
   face(c,A,B,C,R?D:null,mat,.68,1)
   if(R)face(mat===OAK?end:c,D,C,[x,y+h,z],null,mat===OAK?STONE:mat)
  }
 }
 function beam(a,b,w,c,mat=OAK,d=w){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],m=Math.hypot(dx,dz),l=Math.hypot(m,dy)
  const u=m?[dz/m,0,-dx/m]:[1,0,0],v=[dy*u[2]/l,(dz*u[0]-dx*u[2])/l,-dy*u[0]/l]
  const p=(o,i,j)=>o.map((k,r)=>k+(i*w*u[r]+j*d*v[r])*.5)
  const A=p(a,-1,-1),B=p(a,1,-1),C=p(a,1,1),D=p(a,-1,1),E=p(b,-1,-1),F=p(b,1,-1),G=p(b,1,1),H=p(b,-1,1)
  face(c,A,B,F,E,mat);face(c,B,C,G,F,mat);face(c,C,D,H,G,mat);face(c,D,A,E,H,mat)
  face(c,E,F,G,H,mat);face(c,A,D,C,B,mat)
 }
 function bolt(x,y,z,r,c=brass){
  face(c,[x-r,y,z],[x,y-r,z],[x+r,y,z],[x,y+r,z],IRON,.54,1.24)
 }
 // Painted field, gilt border and regional device.
 function arms(x,y,z,size){
  frame(x,y,z,0,()=>{
   for(const [k,c,t] of [[1,black,0],[.94,gold,.008],[.84,team,.017]]){
    const w=k*size/2,v=k*size
    face(c,[-w,-v*.22,t],[w,-v*.22,t],[w,v*.53,t],[-w,v*.53,t])
    face(c,[w,-v*.22,t],[-w,-v*.22,t],[0,-v*.64,t],null,IRON,.94,.64)
   }
   const s=size*.205
   if(nation==='France'){
    bolt(0,.74*s,.028,s*.73,gold)
    bolt(0,-.86*s,.028,s*.54,gold)
    for(const i of sides){
     bolt(i*s*.94,.22*s,.028,s*.54,bone)
     face(gold,[0,-.57*s,.03],[i*s*.28,-.48*s,.03],[i*s*1.11,.22*s,.03],[i*s*.68,.27*s,.03])
    }
    face(gold,[-s*.83,-s*.59,.034],[s*.83,-s*.59,.034],[s*.83,-s*.31,.034],[-s*.83,-s*.31,.034])
   }else if(east){
    face(gold,[-s,-s,.026],[s,-s,.026],[s,s,.026],[-s,s,.026])
    bolt(0,0,.029,s*1.42,bone)
    bolt(0,0,.033,s*.94,team)
    bolt(0,0,.037,s*.45,brass)
   }else{
    bolt(0,0,.026,s*1.32,gold)
    for(const i of sides)bolt(i*s*.98,.045*size,.029,s*.42,bone)
    bolt(0,.018,.034,.42*s,brass)
   }
  })
 }
 function standard(x,y,z,H,span,fork=false){
  tube(x,y,z,.057,H,.037,elm,OAK)
  for(const dy of [.1,H-.7,H-.08])tube(x,y+dy,z,.068,.07,.068,brass)
  tube(x,y+H,z,.09,.19,0,gold)
  const p=(u,v)=>[x+span*u*(1-(fork?.32*(1-Math.abs(2*v-1)):0)),y+H-.083-.68*v-.048*sin(u*6),z+.066*sin(u*8.15)]
  // Split each strip exactly at the lozenge's edges. All colours follow
  // the same folded surface so the embroidered device cannot float off it.
  const N=16
  const rows=i=>{
   const outer=.082*max(0,4-Math.abs(i-7)),inner=.082*max(0,2-Math.abs(i-7))
   return [0,.09,.5-outer,.5-inner,.5,.5+inner,.5+outer,.91,1]
  }
  for(let i=0;i<N;i++){
   const a=i/N,b=(i+1)/N,A=rows(i),B=rows(i+1)
   for(let j=0;j<A.length-1;j++){
    const c=!j||j===7||i===15?gold:i===1?bone:j===2||j===5?gold:team
    if(A[j]===A[j+1]&&B[j]===B[j+1])continue
    if(A[j]===A[j+1])face(c,p(a,A[j]),p(b,B[j+1]),p(b,B[j]),null,IRON,.94,1,[a,b,b])
    else if(B[j]===B[j+1])face(c,p(a,A[j+1]),p(b,B[j]),p(a,A[j]),null,IRON,.94,1,[a,b,a])
    else face(c,p(a,A[j+1]),p(b,B[j+1]),p(b,B[j]),p(a,A[j]),IRON,.94,1,[a,b,b,a])
   }
  }
 }
 function ladder(x,z,theta){
  frame(x,0,z,theta,()=>{
   const p=y=>.055-.067*y/deck
   for(const s of sides){
    const u=.29*s
    beam([u,-.28,p(0)],[u,deck+.48,p(deck)],.097,oak)
    for(const y of [.27,deck-.29,deck+.34])box(u,y,p(y),.119,.09,.121,iron)
    for(const y of [.47,deck-.28])box(u,y,-.134,.082,.084,.269,dark,OAK)
   }
   for(let y=deck-.065;y>-.12;y-=rungPitch)box(0,y-.045,p(y)+.037,.69,.077,.089,end,OAK)
  })
 }
 // The glass panes share the wall draw call. A negative sail value marks
 // glass for the lantern shader and leaves it rigid in the wind pass.
 function lantern(x,y,z){
  frame(x,y,z,0,()=>{
   box(0,.022,.035,.109,.254,.073,iron)
   beam([0,.075,.035],[0,.299,.221],.049,brass,IRON)
   box(0,.278,.154,.059,.055,.338,iron)
   tube(0,.182,.276,.027,.123,.027,black,IRON,5)
   tube(0,.097,.276,.151,.113,.039,iron,IRON,6)
   tube(0,.073,.276,.157,.031,.157,brass,IRON,6)
   const p=(a,y)=>[.122*sin(a),y,.276+.122*cos(a)]
   for(let i=0;i<6;i++){
    const a=TAU*i/6,b=TAU*(i+1)/6
    face('#ff9c3e',p(a,-.187),p(b,-.187),p(b,.079),p(a,.079),IRON,.77,1,[-1,-1,-1,-1])
    if(i%2===0)beam(p(a,-.202),p(a,.08),.032,black,IRON)
   }
   tube(0,-.223,.276,.148,.037,.148,brass,IRON,6)
   tube(0,-.318,.276,.029,.097,.143,iron,IRON,6)
  })
 }

 function slit(x,y,z){
  // Cut back the four returns of a splayed opening around a dark cross loop.
  frame(x,y,z,0,()=>{
   const p=(u,v,d)=>[u,v,d]
   for(const k of sides){
    const l=.061*k,r=.136*k
    face(k<0?brown:limestone,p(l,-.32,.004),p(r,-.36,.097),p(r,.36,.097),p(l,.32,.004),STONE,.54,.79)
    face(cap,p(-.061,.32*k,.004),p(.061,.32*k,.004),p(.136,.36*k,.097),p(-.136,.36*k,.097),STONE)
    box(k*.177,-.36,.021,.085,.72,.154,limestone,STONE)
    box(0,.39*k-.045,.024,.522,.09,.19,cap,STONE)
   }
   face('#17171a',p(-.062,-.325,.005),p(.062,-.325,.005),p(.062,.325,.005),p(-.062,.325,.005))
   face(black,p(-.202,.04,.101),p(.202,.04,.101),p(.202,.091,.101),p(-.202,.091,.101))
  })
 }
 // A quoin bonded to the core has no visible rear or underside.
 function block(x,y,z,w,h,d,c,shade,batter=0){
  const u=x-w/2,v=x+w/2,k=Math.sign(z),r=z+k*d,Y=y+h
  const a=[u,y,r],b=[v,y,r],f=[v,Y,r-k*batter],g=[u,Y,r-k*batter]
  face(c,a,b,f,g,STONE,shade*.82,shade)
  face(c,[u,y,z],a,g,[u,Y,z],STONE,.61,.8)
  face(c,b,[v,y,z],[v,Y,z],f,STONE,.61,.8)
  if(k>0)face(c,g,f,[v,Y,z],[u,Y,z],STONE,shade,shade)
  else face(c,f,g,[u,Y,z],[v,Y,z],STONE,shade,shade)
 }
 function spur(x){
  frame(x,0,0,Math.PI,()=>{
   for(let j=0;j<9;j++){
    const d=.266-j*.009
    block(0,j*.316,.939,.44+(j%2)*.1,.307,d,j<2?brown:limestone,.86+.18*rand())
   }
   for(const [y,w,d] of [[.592,.584,.293],[1.847,.538,.261],[2.812,.596,.267],[2.947,.666,.277]]){
    box(0,y,.94+d/2,w,.124,d,cap,STONE)
   }
  })
 }
 let crenel=0
 function merlon(w,depth=.41,h=.78){
  const first=sail.length
  box(0,.27,0,w,.085,depth,cap,STONE)
  box(0,.355,0,w*.925,h-.4,depth*.94,limestone,STONE)
  box(0,h-.065,0,w*.95,.079,depth,brown,STONE)
  box(0,h,0,w,.106,depth+.045,cap,STONE)
  if(east)box(0,h+.1,0,w*.66,.132,depth*.89,limestone,STONE)
  if(era>=3){
   const z=depth*.47+.001
   for(const k of sides){
    face(k>0?brown:cap,[-w*.416,.361,k*z],[w*.416,.361,k*z],[w*.31,.419,k*z],[-w*.31,.419,k*z],STONE,.61,.92)
    if(east)bolt(0,.356+(h-.4)*.5,k*(z+.002),min(.103,w*.24),'#248682')
   }
  }
  // Alternate intact and chipped coping. A fraction of the parapet
  // remains standing even on a section at the brink of collapse.
  if(origin[1]===deck){
   const threshold=[.51,0,.225,.77,.44,0,.26][crenel++%7]
   if(threshold)sail.fill(-3-threshold,first)
  }
 }
 // The walk projects beyond the ashlar. A row of recessed arches
 // beneath it keeps a dark underside between the carrying corbels.
 function gallery(a,b,k){
  const W=b-a,n=max(1,Math.round(W/.89)),pitch=W/n
  for(let i=0;i<n;i++){
   const x=a+(i+.5)*pitch
   const c=east&&i%2?brown:limestone
   const l=x-pitch*.5,r=x+pitch*.5
   const half=.33*pitch
   const u=1.156*k,t=.947*k
   const arch=[[l,2.58],[x-half,2.58],[x-half,2.716],[x-half*.67,2.862],[x,east?3.014:2.931],
    [x+half*.67,2.862],[x+half,2.716],[x+half,2.58],[r,2.58]]
   for(let j=0;j<8;j++){
    const [x0,y0]=arch[j],[x1,y1]=arch[j+1]
    if(x1>x0)face(c,[x0,y0,u],[x1,y1,u],[x1,3.088,u],[x0,3.088,u],STONE,.7,1.08)
    face(brown,[x0,y0,t],[x1,y1,t],[x1,y1,u],[x0,y0,u],STONE,.35,.72)
   }
  }
  for(const x of [a,b])face(limestone,[x,2.58,k*.947],[x,2.58,k*1.156],[x,3.088,k*1.156],[x,3.088,k*.947],STONE)
 }
 function curtain(a,b){
  const W=b-a,x=(a+b)*.5
  if(W<=.025)return
  box(x,-1,0,W,4.145,1.904,mortar,STONE)
  box(x,-1,0,W,1.13,2.359,brown,STONE)
  for(const k of sides){
   for(let j=0;j<7;j++){
    const step=.326,wide=j<2?.893:.66
    for(let i=a;i<b-.01;){
     let w=wide*((i===a&&j%2)?.57:.85+rand()*.32)
     if(b-i-w<.31)w=b-i
     const c=j<2?brown:rand()<.11?cap:limestone,shade=.81+rand()*.31
     const depth=j<2?.224-.067*j:.065+.021*rand()
     block(i+w/2,.132+j*step,k*.946,w-.014,step-.014,depth,c,shade,j<2?.065:0)
     i+=w
    }
   }
   block(x,.706,k*.949,W,.092,.166,limestone,.92,.034)
   block(x,2.322,k*.948,W,.081,.121,brown,.91)
   block(x,2.406,k*.948,W,.147,.116,team,1.13)
   block(x,2.551,k*.948,W,.067,.141,cap,1)
   gallery(a,b,k)
  }
  // Recess the wings by 4 mm where the round tower floor overlaps.
  box(x,3.07,0,W,drum?.176:.18,2.4,cap,PAVING)
 }
 function parapet(a,b,k){
  const w=b-a,x=(a+b)/2
  if(w<.07)return
  const n=max(1,Math.round(w/1.055))
  const narrow=armed&&!drum&&k===1
  const edge=narrow?1.062:.98*k
  box(x,deck,edge,w,.275,narrow?.232:.398,limestone,STONE)
  box(x,deck+.221,edge,w,.058,narrow?.253:.434,cap,STONE)
  for(let i=0;i<n;i++){
   if(armed&&!drum&&k<0&&Math.abs(a+(i+.5)*w/n)<1.07)continue
   const h=k<0?.944:.715
   frame(a+(i+.5)*w/n,deck,edge,0,()=>merlon(min(.702,w/n*.598),narrow?.226:.392,h))
  }
 }
 // Pendants identify the owner on both sides of the fortified approach.
 // Folded stripes and the fringe follow the same cloth profile.
 function pendant(size){
  const p=(u,v)=>[u*size,v*size,.036*cos(u*13)-v*.023]
  const stripe=[-.5,-.455,-.416,-.288,-.094,.094,.288,.416,.455,.5]
  for(let j=1;j<stripe.length;j++){
   const a=stripe[j-1],b=stripe[j]
   const hem=u=>-1.024+.71*Math.abs(u)
   const thread=j===2||j===8
   face(thread?gold:team,p(a,hem(a)),p(b,hem(b)),p(b,.74),p(a,.74),IRON,.74,1.18)
   face(gold,p(a,hem(a)-.071),p(b,hem(b)-.071),p(b,hem(b)),p(a,hem(a)))
  }
  box(0,.747*size,.029,size+.17,.061,.092,brass)
  arms(0,.065,.063,size*.671)
 }
 function arch(){
  const r=1.275,m=15
  const p=(a,z,o=0)=>[(r+o)*sin(a),1.955+(.722+o)*cos(a),z]
  for(let i=0;i<m;i++){
   const a=(i/m-.5)*Math.PI,b=((i+1)/m-.5)*Math.PI
   const x=r*sin(a),X=r*sin(b)
   face(brown,p(a,-1),p(b,-1),p(b,1),p(a,1),STONE,.56,.58)
   for(const k of sides){
    const l=a+.006,h=b-.006,t=k*(i===7?1.218:1.133),o=i===7?.41:.293
    face(limestone,p(a,k),p(b,k),[X,3.112,k],[x,3.112,k],STONE)
    const c=i===7?brass:east&&i%2?brown:cap
    face(c,p(l,t),p(h,t),p(h,t,o),p(l,t,o),STONE,.75+rand()*.25,1.12)
    face(c,p(l,k),p(l,t),p(h,t),p(h,k),STONE,.49,.79)
    face(c,p(l,t,o),p(h,t,o),p(h,k,o),p(l,k,o),STONE)
   }
  }
  for(const k of sides){
   for(const s of sides){
    for(let j=0;j<6;j++){
     const w=j%2?.288:.353
     box(s*(r+w*.5),.01+.32*j,k*.948,w,.308,.21,east&&j%2?brown:cap,STONE)
    }
    box(s*(r+.172),1.89,k*.967,.36,.119,.23,brown,STONE)
   }
  }
  box(0,3.07,0,2*r,.18,2.4,cap,PAVING)
 }
 function gateFrame(){
  if(timber){
   const h=2.76,z=-1.108
   for(const s of sides){
    const x=1.382*s
    box(x,-.64,z,.18,h+.64,.223,dark,OAK)
    box(x,-.09,z-.088,.124,h+.07,.096,elm,OAK)
    box(x,h,z,.239,.116,.281,iron)
    frame(x,0,z-.118,Math.PI,()=>lantern(0,1.836,0))
    tube(x,h+.116,z,.098,.192,0,brass,IRON,4)
    for(const y of [.23,1.597,h-.28]){
     box(x,y,z,.214,.152,.252,iron)
     bolt(x,y+.075,z-.134,.045,gold)
    }
   }
   box(0,h-.265,z,2.83,.23,.231,elm,OAK)
   box(0,h-.217,z-.114,2.77,.118,.053,team)
   box(0,h-.039,z,2.86,.079,.296,iron)
   frame(0,h-.125,z-.159,Math.PI,()=>arms(0,0,0,.58))
   lantern(1.411,1.488,.844)
  }else{
   const z=-1.259
   // Gatehouse lintel and overhanging shield above the keystone.
   box(0,3.108,z+.118,2.71,.133,.36,brown,STONE)
   box(0,3.233,z+.114,2.77,.076,.4,cap,STONE)
   box(0,3.305,z+.135,2.75,.171,.392,team)
   box(0,3.478,z+.115,2.76,.069,.407,cap,STONE)
   frame(0,3.46,z-.159,Math.PI,()=>arms(0,0,0,.699))
   lantern(1.503,2.359,1.021)
  }
 }
 function bars(){
  const h=timber?2.143:2.759,z=timber?-1.114:-.785
  for(let i=-5;i<=5;i++){
   const x=i*.237
   box(x,.139,z,.107,h-.15,.106,timber?elm:iron,timber?OAK:IRON)
   tube(x,-.076,z,.001,.293,.081,timber?end:iron,IRON,4)
  }
  for(const y of [.25,h*.382,h*.675,h-.148]){
   box(0,y,z-.045,2.64,.114,.127,timber?dark:black,timber?OAK:IRON)
   for(let i=-5;i<=5;i++)bolt(i*.237,y+.056,z-.116,.039,brass)
  }
  for(const s of sides)beam([s*1.23,.278,z-.113],[0,h-.106,z-.113],.079,timber?oak:iron,timber?OAK:IRON)
  finish('portcullis')
 }
 function sentryRoof(x,y,z,r){
  // Open guard gallery, with distinct overhanging copper and timber roofs.
  const N=10,R=r+.165,Y=y+.419
  const p=(i,d,k)=>[x+d*sin(TAU*i/N),k,z+d*cos(TAU*i/N)]
  const frameColor=east?cap:northern?'#874526':dark
  tube(x,y,z,r+.023,.388,r+.028,'#352932',IRON,N)
  for(let i=0;i<N;i++){
   const a=p(i,r+.026,y)
   beam(a,p(i,r+.039,Y),.071,frameColor,east?STONE:OAK)
   beam(p(i,r+.024,y+.15),p(i,R-.04,Y),.048,frameColor,east?STONE:OAK)
   if(east)face(i%2?team:bone,p(i,R-.018,Y-.168),p(i+1,R-.018,Y-.168),p(i+1,R-.018,Y),p(i,R-.018,Y))
  }
  tube(x,Y-.05,z,R-.052,.088,R,frameColor,east?STONE:OAK,N)
  tube(x,Y+.039,z,R+.008,.043,R+.008,brass,IRON,N)
  const color=east?'#23998a':northern?'#a44730':era>=4?'#468786':'#506b8b'
  const rib=east?gold:northern?oak:'#e4ae76'
  const H=east?R*1.02:R*1.477
  const tiers=east?6:9
  const radius=t=>R*(east?cos(t*Math.PI*.5):1-.934*t-.083*sin(Math.PI*t))
  const top=t=>Y+.083+H*(east?sin(t*Math.PI*.5):t)
  for(let j=0;j<tiers;j++){
   const a=j/tiers,b=(j+1)/tiers
   for(let i=0;i<N;i++){
    const d=radius(a)+.019,D=radius(b)
    face(color,p(i,d,top(a)),p(i+1,d,top(a)),p(i+1,D,top(b)),p(i,D,top(b)),northern?OAK:IRON,.78+rand()*.21,1.17)
    if(i%2===0){
     face(rib,p(i-.038,d+.013,top(a)),p(i+.038,d+.013,top(a)),p(i+.038,D+.03,top(b)),p(i-.038,D+.03,top(b)),IRON,.81,1.2)
    }
   }
  }
  tube(x,top(1)-.115,z,.125,.211,.066,rib,IRON,N)
  standard(x,top(1)+.09,z,1.325,1.27,true)
 }
 function flankingTurret(x,r){
  // Polygonal flanking bays project outwards, leaving the full wall walk open.
  const z=-1.291
  tube(x,-.64,z,r+.058,1.108,r+.013,brown,STONE,10)
  tube(x,.463,z,r,3.682,r,mortar,STONE,10)
  const p=(a,d,y)=>[x+d*sin(a),y,z+d*cos(a)]
  for(let j=0;j<11;j++)for(let i=0;i<10;i++){
   const a=(i+(j%2)*.5)*TAU/10+.018,b=a+TAU/10-.032,d=r+.046,y=.48+j*.329
   face(rand()<.21?brown:limestone,p(a,d,y),p(b,d,y),p(b,d,y+.312),p(a,d,y+.312),STONE,.68,.85+rand()*.21)
  }
  for(const [y,h,c,d] of [[.42,.106,cap,.069],[2.68,.112,brown,.095],[2.792,.13,team,.09],[3.89,.144,cap,.092],[4.028,.116,brown,.108]]){
   tube(x,y,z,r+d,h,r+d,c,c===team?IRON:STONE,10)
  }
  for(let i=0;i<10;i++){
   const a=TAU*i/10
   frame(...p(a,r,3.666),a,()=>{
    box(0,0,.026,.153,.254,.166,brown,STONE)
    box(0,.123,.064,.179,.122,.177,cap,STONE)
    if(era<3&&i&&i%2===0)merlon(r*.79,.28,.785)
   })
  }
  frame(x,1.74,z-r-.052,Math.PI,()=>slit(0,0,0))
  frame(x,2.382,z-r-.036,Math.PI,()=>lantern(0,0,0))
  if(era>=3)sentryRoof(x,4.14,z,r)
  else standard(x,4.104,z,1.846,1.27,true)
 }
 function stoneWall(){
  if(gate){
   curtain(-R,-1.275);curtain(1.275,R);arch()
  }else curtain(-R,R)
  parapet(-R,X-.434,1);parapet(X+.434,R,1);parapet(-R,R,-1)
  if(gate){
   gateFrame()
   for(const s of sides){
    const x=(R+1.275)*.5*s
    flankingTurret(x,min(.47,(R-1.275)*.39))
    if(s>0)slit(x,1.68,1.035)
   }
  }else{
   for(const k of sides)spur(k*(R-.505))
   frame(0,1.802,-1.119,Math.PI,()=>pendant(.933))
   for(const s of sides)frame(s*L*.296,1.7,-1.038,Math.PI,()=>slit(0,0,0))
   slit(R*.488,1.725,1.04)
  }
  ladder(X,1.35,0)
 }
 function tower(){
  // Join the curtain at deck level. The circular drum has clear routes at both ends.
  for(const s of sides){
   const len=R-1.719
   if(len>0){
    frame(s*(1.719+len*.5),0,0,s===1?0:Math.PI,()=>{
     const start=-len/2,end=len/2
     curtain(start,end)
     if(len>.625){
      parapet(start+.135,end,s)
      if(s>0)parapet(start+.135,end,-s)
      else if(len>1.02)parapet(start+.46,end,-s)
     }
    })
   }
  }
  const radius=bastion?2.05:min(2.05,R)
  const p=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
  function ring(n,y,h,r,inner,c,offset=0,joints=false,walk=false){
   for(let i=0;i<n;i++){
    const a=offset+i*TAU/n+(joints?.004:0),b=offset+(i+1)*TAU/n-(joints?.004:0)
    const A=p(a,r,y),B=p(b,r,y),C=p(b,r,y+h),D=p(a,r,y+h)
    const q=joints?.79+.29*rand():1
    face(c,A,B,C,D,c===team?IRON:STONE,q*.81,q)
    if(inner){
     const E=p(a,inner,y),F=p(b,inner,y),G=p(b,inner,y+h),H=p(a,inner,y+h)
     face(c,D,C,G,H,STONE)
     face(c,E,A,D,H,STONE);face(c,B,F,G,C,STONE)
     if(!joints)face(c,F,E,H,G,STONE)
    }else if(walk)face(c,D,C,[0,y+h,0],null,PAVING)
   }
  }
  ring(32,-1,1.319,radius-.026,0,brown)
  ring(32,.314,2.81,radius-.211,0,mortar)
  for(let j=0;j<8;j++){
   ring(20,.323+j*.337,.322,radius-(j?.112:.068),radius-.271,j===0?cap:limestone,(j%2)*Math.PI/20,true)
  }
  ring(32,.598,.132,radius-.023,0,limestone)
  ring(32,.731,.051,radius-.05,0,cap)
  ring(28,2.611,.11,radius-.078,0,brown)
  ring(28,2.72,.16,radius-.081,0,team)
  ring(28,2.879,.052,radius-.054,0,cap)
  ring(32,2.994,.087,radius+.049,0,brown)
  if(bastion){
   // Cantilevered gallery extending over the corbelled masonry drum. Its
   // walking surface shares the exact wall datum, even on a short span.
   ring(32,3.075,.085,2.185,0,dark)
   for(let j=-12;j<=12;j++){
    const z=j*.178,w=2*Math.sqrt(2.27**2-z*z)
    box(0,3.16,z,w,.09,.177,j%3?elm:oak,OAK)
    for(const side of sides)tube(side*(w*.5-.109),3.25,z,.019,.012,.017,iron,IRON,5)
   }
   for(let i=0;i<24;i++){
    const a=TAU*i/24
    if(Math.abs(Math.cos(a))<.5||i===21||i===22)continue
    frame(...p(a,2.096,deck),a,()=>{
     box(0,0,0,.555,.284,.307,limestone,STONE)
     box(0,.044,.151,.539,.106,.039,team)
     bolt(0,.096,.173,.038,gold)
     if(i%2===0)merlon(.482,.345,.873)
     box(0,-.353,-.051,.235,.251,.372,brown,STONE)
     box(0,-.219,0,.288,.102,.456,cap,STONE)
    })
   }
   for(const side of sides){
    if(side>0)standard(1.614,deck,-1.28,2.62,1.24,true)
    // Open arrow tubs flank the crenels, leaving the central socket free.
    frame(side*.542,deck,1.858,side*.312,()=>{
     tube(0,0,0,.119,.404,.141,elm,OAK)
     for(const y of [.04,.338])tube(0,y,0,.149,.04,.147,iron)
     tube(0,.399,0,.121,.011,.121,black)
     for(let j=-1;j<3;j++){
      const x=j*.046-.017,z=(j%2)*.049,h=.782-.061*(j%3)
      beam([x,.403,z],[x*1.48,h,z*1.6],.021,end)
      face(j<1?bone:team,[x*1.48-.044,h,z*1.6],[x*1.48+.044,h,z*1.6],[x*1.48,h-.145,z*1.6],null)
     }
    })
   }
   for(const a of [-2.45,2.45])frame(...p(a,1.982,1.507),a,()=>{
    box(0,-.781,0,.595,1.575,.073,team)
    for(const k of sides)box(k*.247,-.781,.04,.035,1.537,.022,gold)
    box(0,.753,0,.751,.079,.114,brass)
    arms(0,.006,.053,.425)
   })
  }else ring(32,3.075,.175,radius+.103,0,cap,0,false,true)
  for(let i=0;i<24;i++){
   const a=TAU*i/24
   if(Math.abs(cos(a))<.51)continue
   frame(...p(a,radius-.076,2.415),a,()=>{
    box(0,0,-.013,.16,.46,.172,brown,STONE)
    box(0,.409,0,.204,.107,.232,limestone,STONE)
    box(0,.514,.041,.271,.104,.275,cap,STONE)
   })
  }
  if(!bastion)for(let i=0;i<20;i++){
   const a=i*TAU/20
   if(Math.abs(cos(a))<.555)continue
   frame(...p(a,radius-.216,deck),a,()=>{

    if(i===18||i===17)return
    box(0,0,0,.585,.322,.36,limestone,STONE)
    box(0,.294,0,.59,.056,.392,cap,STONE)
    if((i%2===0&&i!==2)||i===3)merlon(.63,.39,.96)
   })
  }
  for(const i of [1,3,7,9,11,13,19]){
   const a=i*TAU/20;frame(...p(a,radius-.094,1.818),a,()=>slit(0,0,0))
  }
  for(const s of sides){
   frame(0,1.848,s*(radius+.001),s<0?Math.PI:0,()=>pendant(.948))
  }
  ladder(-1.26,bastion?1.91:1.81,-.608)
  // The inward ladder defines the right side. Keep a single standard
  // on the rim, clear of the rotating machinery and both deck entrances.
  if(!bastion)standard(1.438,deck,-1.096,2.56,1.26,true)
  for(const i of [2,8,12]){
   const a=i*TAU/20
   frame(...p(a,radius-.094,1.93),a,()=>lantern(0,0,0))
  }
 }
 function timberWall(){
  function logs(a,b){
   const W=b-a,n=max(2,Math.round(W/(heavy?.271:.234))),step=W/n,x=(a+b)*.5
   box(x,-1,-.885,W,2.967,.164,dark,OAK)
   for(let i=0;i<n;i++){
    const u=a+(i+.5)*step,h=deck+(armed&&Math.abs(u)<.9?.125:(i%4<2?.692:.345)+.141*rand()),base=step*.499
    tube(u,-1,-.902,base,h+1,base*.974,rand()<.52?elm:oak,OAK,7)
    tube(u,h,-.902,base,.256+.086*rand(),0,rand()<.5?oak:end,OAK,7)
    if(heavy){
     tube(u,h-.165,-.902,base+.001,.132,base+.001,iron,IRON,7)
     tube(u,h+.154,-.902,base*.54,.167,0,iron,IRON,7)
    }
   }
   for(const y of [.29,1.46,2.253]){
    box(x,y,-1.002,W,.156,.098,y>2?team:heavy?iron:dark,y>2||heavy?IRON:OAK)
    for(let i=0;i<n;i+=2)bolt(a+(i+.5)*step,y+.081,-1.056,.038,brass)
   }
   // Scarfed outer braces, pegged through the lower and upper stringers.
   const bays=max(1,Math.round(W/1.82))
   for(let j=0;j<bays;j++){
    const l=a+(j+.07)*W/bays,r=a+(j+.93)*W/bays
    const u=j%2?r:l,v=j%2?l:r
    beam([u,.35,-1.079],[v,1.556,-1.079],.127,heavy?dark:elm,OAK,.116)
    bolt(u,.35,-1.145,.052,iron);bolt(v,1.556,-1.145,.052,iron)
   }
   if(heavy)box(x,-1,-.904,W,1.296,.373,brown,STONE)
   const posts=max(1,Math.round(W/1.524)),dx=(W-.27)/posts
   for(let i=0;i<=posts;i++){
    const u=a+.135+i*dx,z=.748
    box(u,-1,z,.212,3.04,.21,elm,OAK)
    box(u,.142,z,.248,.16,.245,heavy?iron:dark)
    box(u,1.746,z,.242,.11,.244,iron)
    box(u,1.853,0,.233,.158,1.922,dark,OAK)
    beam([u,.85,z],[u,1.951,-.343],.136,oak)
    if(i<posts){
     beam([u,.356,z-.045],[u+dx,1.863,z-.045],.114,oak)
     if(heavy)beam([u,1.863,z+.059],[u+dx,.356,z+.059],.119,elm)
    }
   }
   for(const y of [.56,1.76])box(x,y,.792,W,.151,.142,dark,OAK)
   if(heavy){
    const count=Math.ceil(W/1.3)
    for(let i=0;i<count;i++){
     const u=a+(i+.5)*W/count
     box(u,-.28,-1.005,.213,2.484,.181,elm,OAK)
     for(const y of [.418,1.431,2.018]){
      box(u,y,-1.044,.238,.126,.159,iron)
      bolt(u,y+.053,-1.134,.043,brass)
     }
    }
   }
  }
  if(gate){logs(-R,-1.275);logs(1.275,R);gateFrame()}
  else logs(-R,R)
  const n=Math.round(L/.258)
  box(0,1.945,0,L,.094,1.933,dark,OAK)
  for(let i=0;i<n;i++){
   const x=-R+(i+.5)*L/n
   box(x,2.033,.013,L/n,.117,2.034,rand()<.52?elm:oak,OAK)
  }
  for(const z of [-.968,.969])box(0,1.94,z,L,.129,.144,elm,OAK)
  function rail(a,b){
   const n=max(1,Math.round((b-a)/1.262)),Z=.892
   for(let i=0;i<=n;i++){
    const x=a+.08+(b-a-.16)*i/n
    box(x,2.097,Z,.133,.749,.137,elm,OAK)
    box(x,2.717,Z,.158,.09,.157,heavy?iron:dark)
    box(x,2.838,Z,.134,.025,.137,end)
    if(heavy)bolt(x,2.757,Z+.086,.034,brass)
   }
   box((a+b)*.5,2.629,Z,b-a,.123,.123,oak,OAK)
   box((a+b)*.5,2.334,Z,b-a,.081,.099,heavy?team:dark,heavy?IRON:OAK)
  }
  rail(-R,X-.391);rail(X+.391,R)
  if(gate){
   for(const s of sides){
    const x=1.582*s
    box(x,-.21,-1.158,.183,3.782,.18,elm,OAK)
    for(const y of [.29,1.55,2.49,3.31]){
     box(x,y,-1.158,.232,.119,.23,iron)
     bolt(x,y+.055,-1.287,.039,brass)
    }
    beam([x,2.755,-1.16],[.864*s,3.438,-1.16],.14,oak)
    standard(x,3.537,-1.15,1.458,1.124,true)
   }
   box(0,3.395,-1.165,3.596,.167,.218,dark,OAK)
   box(0,3.463,-1.281,3.502,.056,.031,team)
  }
  else frame(0,1.78,-1.153,Math.PI,()=>arms(0,0,0,.565))
  ladder(X,1.2,0)
 }
 if(draw){
  draw({box,tube,frame,face,bolt,beam,finish,arms,STONE,IRON,OAK,oak,elm,dark,end,iron,black,brass,gold,bone,team})
  return {parts,users:0}
 }
 if(timber)timberWall()
 else if(drum)tower()
 else stoneWall()
 finish('rampart')
 if(gate)bars()
 return {parts,users:0,lift:timber?2.034:2.735}
}

export function fortModel(item,era=1,nation='France',color='#2a6dab',length=5.6,bastion=false,armed=false){
 return assemble(item,era,nation,color,length,bastion,armed)
}
// Small mechanical assemblies share the same weather, texture atlas and
// lifetime as rampart geometry. A separate cache key isolates each loadout.
export function fortAssembly(key,color,draw){
 return assemble({n:'Engine '+key},1,'France',color,5.6,false,false,draw)
}
function assemble(item,era,nation,color,length,bastion,armed,draw){
 const L=Number.isFinite(length)?max(4,length):5.6
 const id=[item.n||item.title,era,nation,color,L,bastion,armed].join('|')
 if(!batches.has(id))batches.set(id,make(item,era,nation,color,L,bastion,armed,draw))
 const batch=batches.get(id),model=new T.Group(),hurt={value:0}
 if(!users)atlas=grain()
 users++;batch.users++
 const mat=surface(hurt)
 let gate=null,depth=null,disposed=false
 for(const {g,label} of batch.parts){
  const piece=new T.Mesh(g,mat)
  piece.name=label;piece.castShadow=piece.receiveShadow=true
  if(label==='portcullis')gate=piece
  if(label==='rampart'&&/wall|tower|gate/i.test(item.n||item.title)){
   depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
   depth.onBeforeCompile=s=>fly(s,hurt)
   piece.customDepthMaterial=depth
  }
  model.add(piece)
 }
 model.userData.tick=(t,wind=.55,snow=0,rain=0,gateOpen=0,damage=0)=>{
  climate.value.set(t,clamp(wind),clamp(snow),clamp(rain))
  if(gate){
   gate.position.y=batch.lift*clamp(gateOpen)
   gate.scale.y=1-.68*clamp(gateOpen)
  }
  hurt.value=clamp(damage)
 }
 model.userData.dispose=()=>{
  if(disposed)return
  disposed=true
  mat.dispose();depth?.dispose()
  if(--batch.users===0){
   for(const part of batch.parts)part.g.dispose()
   batches.delete(id)
  }
  if(--users===0){atlas?.dispose();atlas=null}
 }
 return model
}
