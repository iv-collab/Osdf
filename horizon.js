import * as T from 'three'

// A distant landscape for low, wide lenses. The feet of the hills emerge from
// the same mist that covers the last playable ground. Nothing here participates
// in pathfinding, targeting, collision, picking or the tactical shadow map.
function generator(seed){
 let x=(seed|0)^17583251
 return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)
}
function noiseSource(R){
 const samples=new Uint8Array(256*256)
 for(let i=0;i<samples.length;i++)samples[i]=R()*256
 const tex=new T.DataTexture(samples,256,256,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 const ease=x=>x*x*(3-2*x)
 function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),a=ease(x-i),b=ease(z-j)
  const l=i&255,r=(i+1)&255,u=(j&255)<<8,d=((j+1)&255)<<8
  return ((samples[l+u]*(1-a)+samples[r+u]*a)*(1-b)+(samples[l+d]*(1-a)+samples[r+d]*a)*b)/255
 }
 return {tex,noise}
}
const common=/* glsl */ `
 uniform sampler2D randomField;
 uniform vec3 mist,solar;
 uniform float winter,autumn,overcast,storm,desert,alpine,elapsed;
 float grain(vec2 p) {return texture2D(randomField,(p+.5)/256.).r;}
 float directSun(){return (1.-.84*overcast)*(1.-.88*storm);}
 float warmth(){return (1.-smoothstep(.15,.83,solar.y))*directSun();}
`
const skyVertex=/* glsl */`
 varying vec3 ray;
 void main(){
  vec2 slope=position.xy / vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  ray=vec3(slope,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,1.,1.);
 }
`
const skyFragment=common+/* glsl */`
 varying vec3 ray;
 float density(vec2 p){
  mat2 r=mat2(1.71,1.18,-1.18,1.71);
  float n=.54*grain(p);
  p=r*p+16.; n+=.258*grain(p);
  p=r*p-23.; n+=.122*grain(p);
  p=r*p+8.; n+=.06*grain(p);
  p=r*p-3.; return n+.032*grain(p);
 }
 void main(){
  vec3 r=normalize(ray);
  float a=clamp(dot(r,solar),0.,1.);
  float y=max(.0,r.y);
  float sun=directSun();
  float warm=warmth();
  vec3 zenith=mix(vec3(.095,.305,.667),vec3(.07,.18,.362),warm);
  vec3 blue=mix(mist,zenith,smoothstep(.005,.5,pow(y,.73)));
  blue=mix(blue,mist*.73,overcast*.74);
  vec3 flare=mix(vec3(1.,.945,.849),vec3(1.,.64,.27),warm);
  blue+=flare*sun*(.16*pow(a,9.)+.36*pow(a,60.));
  // Drifting stratocumulus seen from below. A second sample towards the
  // sun separates the dark cloud base from the backlit silver edge.
  vec2 p=r.xz/(y+.112)*vec2(2.89,3.34)-vec2(.055,-.015)*elapsed;
  vec2 flow=p*.25+vec2(.002)*elapsed;
  p+=vec2(grain(flow),grain(flow+19.))*2.4;
  float n=density(p)+.188*overcast;
  float cover=smoothstep(.484,.664,n)*smoothstep(.036,.16,y);
  float darker=density(p+solar.xz*.78+vec2(.002,.003)*elapsed);
  float shade=clamp(.37+1.12*(n-.56)+1.62*(darker-n),0.,1.);
  vec3 cloud=mix(vec3(1.,.995,.973)*flare,vec3(.35,.449,.578),shade);
  cloud=mix(cloud,vec3(.14,.201,.259),.65*storm+.13*overcast);
  vec3 sky=mix(blue,cloud,cover*.94);
  float cirrus=density(r.xz*vec2(1.86,8.5)/(y+.17)+vec2(.017,.002)*elapsed);
  sky+=.096*smoothstep(.52,.75,cirrus)*sun*smoothstep(.01,.26,y);
  sky+=sun*flare*(1.-cover*.83)*(7.*smoothstep(.999852,.999962,a)+1.15*pow(a,530.));
  gl_FragColor=vec4(sky,1.);
  #include <colorspace_fragment>
 }
`
const mountainVertex=/* glsl */`
 varying vec3 ridgePos;
 varying vec3 ridgeNormal;
 varying float belt;
 attribute float layer;
 void main(){
  ridgePos=position;
  ridgeNormal=normal;
  belt=layer;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
const mountainFragment=common+/* glsl */`
 varying vec3 ridgePos,ridgeNormal;
 varying float belt;
 void main(){
  vec3 n=normalize(ridgeNormal);
  vec2 p=ridgePos.xz+ridgePos.y*vec2(.51,-.82);
  float y=ridgePos.y;
  float range=length(ridgePos.xz);
  float distant=clamp((range-147.)/675.,0.,1.);
  float detail=.51*grain(.19*p)+.31*grain(.63*p)+.18*grain(1.35*p);
  float shelf=grain(p*.058);
  float fluting=grain(ridgePos.xz*.44+n.xz*2.7+.17*detail);
  float joint=grain(vec2(.21*p.x,.85*y+detail));
  float sun=directSun();
  float light=dot(n,solar)*.92+.25*(fluting-.5)+.28*(joint-.5);
  float lambert=smoothstep(-.19,.96,light);
  float steep=1.-clamp(n.y,0.,1.);
  float woods=smoothstep(.44,.67,detail*.56+shelf*.43+.12);
  float high=smoothstep(.18,.74,steep+.33*(detail-.45)+.31*belt);
  vec3 grass=mix(vec3(.175,.212,.08),vec3(.033,.077,.046),woods);
  grass=mix(grass,vec3(.21,.105,.026)*(.5+detail),autumn*.66);
  grass=mix(grass,vec3(.387,.246,.135),desert);
  vec3 granite=mix(vec3(.076,.097,.141),vec3(.285,.258,.234),shelf);
  vec3 hill=mix(grass,granite,high)*(.73+.32*detail+.33*fluting+.23*(joint-.5));
  // Snow persists on convex ridges but falls away from steep rock faces.
  float limit=mix(87.,11.,winter)-18.*alpine*(1.-winter)+47.*desert;
  float drift=y-limit+(39.*(shelf-.46)+23.*(detail-.47)+19.*(fluting-.58))*(1.-winter*.86);
  float snow=smoothstep(-6.,7.,drift)*(1.-smoothstep(.13,.64,steep+.20*(joint-.52)));
  hill=mix(hill,vec3(.86,.917,.962),snow);
  vec3 lightTint=mix(vec3(.95,.972,1.),vec3(1.,.795,.49),warmth());
  vec3 shaded=hill*(vec3(.27,.349,.525)+lambert*lightTint*(.21+.74*sun));
  shaded*=.84+.19*smoothstep(.36,.61,shelf*.58+detail*.42);
  vec3 air=mix(vec3(.095,.167,.278),mist,clamp(.13+.59*distant+.16*overcast,0.,1.));
  float scatter=clamp(.31+.41*distant+.23*overcast,.0,.91);
  vec3 color=mix(shaded,air,scatter);
  // Bands of mist collect at the bottom of the range. At sea level this is
  // exactly the fog at the back of the playable terrain.
  float visibility=smoothstep(.15,13.+distant*27.,y+4.*(shelf-.5));
  color=mix(mist,color,visibility*(1.-storm*.83));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }
`
const treeVertex=/* glsl */`
 attribute vec3 crown;
 varying vec3 tip;
 varying vec3 foot;
 void main(){
  tip=crown;
  foot=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
const treeFragment=common+/* glsl */`
 varying vec3 tip,foot;
 void main(){
  float i=tip.z;
  float y=tip.y;
  float point=y*.89+.04;
  float roundTop=1.-sqrt(max(.0,1.-pow(max(.0,y-.45)*1.78,2.)));
  float limit=1.-mix(roundTop,point,step(.56,i));
  float broken=grain(foot.xz*4.8+vec2(y*18.,i*67.));
  if(abs(tip.x)>limit*(.6+.44*broken))discard;
  float cone=.45*i+.38*y+.22*broken;
  vec3 leaf=mix(vec3(.036,.07,.07),vec3(.13,.175,.057),cone);
  leaf=mix(leaf,vec3(.161,.079,.033),autumn*step(i,.55));
  leaf=mix(leaf,vec3(.63,.71,.76),winter*clamp(y*.8+broken-.51,0.,.66));
  float lambert=max(.0,dot(normalize(foot.xz),-solar.xz))*.45+.49*cone;
  float distant=clamp((length(foot.xz)-132.)/600.,0.,1.);
  vec3 air=mix(vec3(.087,.15,.265),mist,.142+.62*distant+.16*overcast);
  vec3 color=mix(leaf*(.39+lambert*directSun()),air,.26+.39*distant+.19*overcast);
  gl_FragColor=vec4(mix(mist,color,smoothstep(.18,13.+distant*27.,foot.y)*(1.-storm*.83)),1.);
  #include <colorspace_fragment>
 }
`

// Cylindrical grids sample continuous two-dimensional ridge fields. Each
// band has a different wavelength and rock profile. Shared seams close at
// the same bearing regardless of the initial camera orientation.
function rangeMeshes(map,low,R,noise){
 const peak={alpine:1.01,crag:.9,delta:.43,steppe:.58,oasis:.73,highlands:.94,weald:.68}[map.biome]||.77
 const vertices=[],layers=[],triangles=[],forest=[],crowns=[],branches=[]
 const sectors=low?320:560
 const bands=[[241,338,34,10],[299,443,55,14],[396,659,108,25],[567,887,160,28]]
 let rowStart=0
 for(let k=0;k<4;k++){
  const [near,far,height,steps]=bands[k],rows=low?Math.ceil(steps*.56):steps
  const C=sectors*(k>1?1.5:1),offset=R()*188,crag=k>1
  for(let j=0;j<=rows;j++){
   const u=j/rows,dist=near+(far-near)*u
   for(let i=0;i<C;i++){
    const a=2*Math.PI*i/C,dx=Math.sin(a),dz=Math.cos(a)
    const x=dx*dist/height+offset,z=dz*dist/height-offset
    let amp=crag?.41:.31,freq=crag?.94:.87
    let mass=0
    const base=noise(x*.65,z*.65)
    const crest=.53+.34*(noise(dx*7+offset,dz*7-offset)-.5)
    const flank=(u-crest)/(u>crest?1.-crest:crest)
    const envelope=1.-Math.abs(flank)**(crag?1.15:1.61)
    for(let o=0;o<(crag?6:4);o++){
     const n=noise(x*freq+o*31,z*freq-o*19)
     mass+=amp*(crag?1.-Math.abs(n*2-1):n)
     amp*=.53;freq*=2.09
    }
    const relief=.045+.44*base+mass
    const y=height*peak*(envelope*relief)-3.4
    vertices.push(dx*dist,y,dz*dist);layers.push(k/3)
    const col=rowStart+i,nxt=rowStart+(i+1)%C
    if(j<rows)triangles.push(col,col+C,nxt,nxt,col+C,nxt+C)
    if(crag||!j||j===rows||map.biome==='oasis'||y<1||R()<.19)continue
    const grove=noise(.22*x*height,.22*z*height)
    if(grove<.3||map.biome==='steppe'&&grove<.78)continue
    const copies=low?3:4
    for(let stem=0;stem<copies;stem++){
     const jitter=(R()-.5)*8,tx=dx*dist+dz*jitter,tz=dz*dist-dx*jitter
     const pine=map.biome==='alpine'?.59+.41*R():R()
     const h=2.1+R()*3.2,w=(pine>.56?.39:.49)*h
     const n=forest.length/3,top=y+h,bottom=y-2.2
     for(const [across,v] of [[-1,0],[1,0],[-1,1],[1,1]]){
      forest.push(tx+dz*across*w,v?top:bottom,tz-dx*across*w)
      crowns.push(across,v,pine)
     }
     branches.push(n,n+1,n+2,n+2,n+1,n+3)
    }
   }
   rowStart+=C
  }
 }
 const land=new T.BufferGeometry(),trees=new T.BufferGeometry()
 const attr=(data,n=3)=>new T.Float32BufferAttribute(data,n)
 land.setAttribute('position',attr(vertices));land.setAttribute('layer',attr(layers,1))
 land.setIndex(triangles);land.computeVertexNormals()
 trees.setAttribute('position',attr(forest));trees.setAttribute('crown',attr(crowns));trees.setIndex(branches)
 return [land,trees]
}
export function horizon(scene,map,low){
 let group,noiseTexture
 const uniforms={}
 for(const [key,value] of Object.entries({
  randomField:null,mist:new T.Color(),solar:new T.Vector3(),winter:0,autumn:0,elapsed:0,storm:0,overcast:0,desert:+(map.biome==='oasis'),alpine:+(map.biome==='alpine')
 }))uniforms[key]={value}
 function build(){
  group=new T.Group();group.name='Beyond the valley';scene.add(group)
  const R=generator(map.seed),{noise,tex}=noiseSource(R)
  noiseTexture=uniforms.randomField.value=tex
  function layer(geometry,vertexShader,fragmentShader,name,sky=false){
   const shader=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide,depthWrite:!sky})
   const mesh=new T.Mesh(geometry,shader)
   mesh.renderOrder=sky?204:202
   mesh.frustumCulled=false;mesh.name=name;group.add(mesh)
  }
  const [land,trees]=rangeMeshes(map,low,R,noise)
  layer(land,mountainVertex,mountainFragment,'Distant ranges')
  if(trees.index.count)layer(trees,treeVertex,treeFragment,'Tree line')
  else trees.dispose()
  const sky=new T.BufferGeometry()
  sky.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  layer(sky,skyVertex,skyFragment,'Cloud deck',true)
 }
 let lastTime
 function tick(camera,sun,weather,t,enabled){
  if(!enabled||!camera.isPerspectiveCamera){if(group)group.visible=false;return}
  if(!group)build()
  group.visible=true
  // The near foothills move more than the high peaks as the lens orbits.
  // Limit parallax on tenfold maps so the horizon stays beyond the mist.
  const shift=v=>v-19*Math.tanh((v-.5*(map.size||144))/273)
  group.position.set(shift(camera.position.x),0,shift(camera.position.z))
  const u=uniforms,w=weather
  const k=lastTime===undefined||t<lastTime?1:1-Math.exp(-(t-lastTime)*.65)
  const approach=(key,x)=>u[key].value+=k*(x-u[key].value)
  lastTime=t
  u.elapsed.value=t
  u.mist.value.copy(scene.fog.color)
  u.solar.value.subVectors(sun.position,sun.target.position).normalize()
  const rain=w.rain||0,snow=w.snow||0
  approach('storm',w.kind==='Fog'?.92:w.kind==='Blizzard'?.9:.69*rain+.34*snow)
  approach('overcast',Math.min(1,1.45*rain+1.21*snow+(w.kind==='Fog'?.8:0)))
  approach('winter',+(w.season==='Winter'))
  approach('autumn',+(w.season==='Autumn'))
 }
 function dispose(){
  if(!group)return
  scene.remove(group)
  for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose()}
  noiseTexture.dispose();group=null
 }
 return {tick,dispose}
}
