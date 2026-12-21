import {mineralShader} from './stonework.js'
import {windGLSL,windPressure} from './grove-wind.js'
import {rand} from './world.js'
import * as T from 'three'
const {cos,sin,PI}=Math,turn=2*PI
const at=(p,dx,dy,dz)=>[p[0]+dx,p[1]+dy,p[2]+dz]
const color=(n,t=1)=>new T.Color(n).multiplyScalar(t)
const v3=p=>new T.Vector3(...p)

// Atlas coordinates use 1024-pixel units. Leave the left half to reeds,
// minerals and conifers. The two broadleaf sprays have different silhouettes.
export function groveAtlas(g,R){
 function spray(x0,droop){
  g.save();g.translate(x0+256,253)
  g.beginPath();g.rect(-251,-249,502,502);g.clip()
  const ink=(v,c=0)=>'rgb('+[v+c,v,v-c].join(',')+')'
  const blade=(x,y,a,l,s,t)=>{
   g.save();g.translate(x,y);g.rotate(a);g.scale(l,s)
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.26,-.59,.48,-.58,1,-.06)
   g.bezierCurveTo(.58,.42,.3,.65,0,0)
   g.fillStyle=ink(t*.58,-8);g.fill()
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.26,-.59,.48,-.58,1,-.06)
   g.fillStyle=ink(t*1.19,13);g.fill()
   g.beginPath();g.moveTo(0,0);g.lineTo(.86,-.05);g.strokeStyle=ink(t*1.23,7);g.lineWidth=.052;g.stroke()
   g.restore()
  }
  function stick(x,y,tx,ty,w){
   g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.strokeStyle='#79654b';g.lineWidth=w;g.stroke()
  }
  // Radial scaffold, forked branchlets, then pairs of leaves and a terminal bud.
  const sprigs=[]
  for(let i=0;i<(droop?17:24);i++){
   const a=i*2.4,r=i<12?125+R()*28:30+109*R(),x=r*cos(a),y=r*sin(a)
   stick(0,-29,x*.57,y*.47,5);stick(x*.57,y*.47,x,y,3)
   const light=64+R()*118+37*r/153
   for(let j=0;j<5;j++){
    const u=a+(j-2.5)*.8+R()*.48,d=32+R()*30
    sprigs.push([x,y,u,d,light+R()*29])
   }
  }
  // Overlap dark inner leaves first and reserve the very brightest
  // facets for the outside shoots. Smaller gaps break up the silhouette.
  sprigs.sort((a,b)=>a[4]-b[4])
  for(const [x,y,a,d,t] of sprigs){
   const dx=d*cos(a),dy=d*sin(a)
   stick(x,y,x+dx,y+dy,1.9)
   for(let j=0;j<5;j++){
    let f=.12+j*.208,l=14+17*R(),w=(droop?.49:.64)*l
    blade(x+f*dx,y+f*dy,a+(j===4?0:(j%2?1:-1)*(.57+.65*R()))+(droop?.57*cos(a):0),l,w,t+R()*67-30)
   }
  }
  g.restore()
 }
 spray(1024,false);spray(1536,true)
 // Bark fissures, knots and pale birch lenticels, no per-tree textures.
 for(let n=0;n<2;n++){
  g.save();g.translate(1024+n*512,512)
  g.beginPath();g.rect(0,0,512,512);g.clip()
  g.fillStyle=n?'#ede7d6':'#bcb3a6';g.fillRect(0,0,512,512)
  for(let i=0;i<3800;i++){
   let x=R()*520-4,y=R()*536-24,d=R()**3*120+5,k=R()*12
   g.beginPath();g.moveTo(x,y)
   if(n&&i%3===0)g.lineTo(x+d*.66,y+R()*5)
   else g.bezierCurveTo(x+k,y+d*.21,x-k,y+d*.6,x+k*.31,y+d)
   g.strokeStyle=i%4?'#302319':'white';g.globalAlpha=n?(i%3===0?R()*.65:R()*.086):.09+R()*.37
   g.lineWidth=R()**3*7+.65;g.stroke()
  }
  g.restore()
 }
}

export function woodland(Patch,R,kind,fast,form=0){
 const far=fast==='far',b=new Patch(),birch=kind==='birch',pink=kind==='cherry',pine=kind==='pine'
 const wood=birch?0xd9d3ba:pink?0x684039:0x916540,tex=birch?1.5:1
 // Consecutive sections share rings, including the flare at ground level.
 function limb(points,sides,cap=false){
  const first=b.c.length/3,axis=v3(points.at(-1)).sub(v3(points[0])).normalize()
  const e=axis.clone().cross(new T.Vector3(1,0,0)).normalize(),f=axis.clone().cross(e)
  for(let j=0;j<points.length;j++){
   const p=points[j],r=p[3]
   for(let i=0;i<=sides;i++){
    const a=turn*i/sides,n=e.clone().multiplyScalar(cos(a)).addScaledVector(f,sin(a))
    const pt=v3(p).addScaledVector(n,r*(1+.09*sin(3*a)))
    const shade=(.84+.13*cos(a*3))*(p[1]<.2?.53:1)
    let ix=b.v(pt.toArray(),n.toArray(),color(wood,shade),0,5,tex+.009+.48*i/sides,.51+.48*j/(points.length-1))
    if(i&&j){let o=ix-sides-1;b.ix.push(o-1,o,ix,ix,o-1,ix-1)}
   }
  }
  if(cap){
   let p=points.at(-1),origin=b.v(p.slice(0,3),[0,1,0],color(0xe4b879))
   for(let i=0;i<=sides;i++){
    let ix=first+(points.length-1)*(sides+1)+i
    b.v(b.xyz.slice(3*ix,3*ix+3),[0,1,0],color(i%2?0xa47643:0xb98c58))
    if(i)b.ix.push(origin,origin+i,origin+i+1)
   }
  }
 }
 const stump=kind==='stump',r=birch?.143:pine?.169:.224
 for(let i=0;i<5;i++){
  const a=i*2.4,d=r*(2.05+R()*1.08)
  if(far||fast&&!stump&&i>=3)continue
  limb([[0,.35,0,r*.52],[d*.55*cos(a),.085,d*.55*sin(a),r*.37],[d*cos(a+.16),-.04,d*sin(a+.16),.017]],4)
 }
 if(stump){limb([[0,-.2,0,.37],[0,.12,0,.24],[.018,.42,0,.2]],9,true);return b.finish()}
 if(pine){
  // Alternate a compact spruce, a taller fir, and a storm-bent pine.
  const H=[5.55,6.85,5.83][form],drift=[.02,-.122,.38][form],bottom=[1.54,1.96,2.38][form]
  const axis=t=>[drift*t*t,.51+t*(H-.51),-.13*sin(3*t)]
  limb([[0,-.21,0,.285],[0,.46,0,.165],[...axis(.52),.105],[...axis(1),.012]],fast?5:8)
  // Decimate a single silhouette across detail levels instead of choosing
  // entirely new branches when the camera crosses a cluster boundary.
  const tiers=10
  for(let j=0;j<tiers;j++){
   const q=j/(tiers-1),d=.23+[1.33,.94,1.45][form]*(1-q)**(.69+.19*(form===1)),y=bottom+(H-bottom)*q,arms=8
   const root=axis((y-.51)/(H-.51))
   for(let i=0;i<arms;i++){
    const a=i*turn/arms+j*1.35+R()*.33,x=cos(a),z=sin(a),l=d*(.71+.52*R()),w=d*(.48+.23*R())
    let drop=(.18+.28*l+.45*R())*(.87+.28*form)
    const top=at(root,0,.24*R()-.12,0)
    const tint=R(),raise=.1+.19*R()
    if(far?(i%2||j%2&&j!==tiers-1):fast&&(i%4===3||j===1||j===5||j===7))continue
    const end=at(top,l*x,-drop,l*z),mid=at(top,l*.64*x,-drop*.37,l*.64*z)
    if(!fast&&j<5&&i%2===0)limb([[...root,.031],[...mid,.015]],3)
    const col=color(form===1?0x4e8071:form===2?0x648952:0x588657,.54+q*.48+tint*.36)
    const side=(p,t)=>at(p,-z*t,0,x*t)
    const n=[x*.59,.8,z*.59]
    b.card(side(top,-w*.31),side(top,w*.31),side(end,w*1.09),side(end,-w*1.09),n,col,.83,2,[.504,.006,.996,.496],.72,1.31,.04)
    // Needle fans emerge along the bough, at a different angle to the tip.
    if(!far&&(!fast||i%3===0)){
     const s=i%2?1:-1,point=side(at(mid,.31*l*x,raise,.31*l*z),w*.56*s)
     b.card(side(top,-w*.21),side(top,w*.21),side(point,w*.69),side(point,-w*.69),[x*.22,1,z*.22],col,.41,2,[.504,.006,.996,.496],.76,1.59,.16)
    }
   }
  }
  return b.finish()
 }
 const lean=birch?.073:pink?-.23:[.164,-.28,.071][form],H=birch?5.91:pink?3.77:[4.89,4.14,5.71][form]
 const joint=f=>[lean*sin(f*6),H*f,.097*sin(f*5)]
 limb([[0,-.19,0,r*1.57],[.01,.26,0,r],[...joint(.34),r*.76],[...joint(.65),r*.56],[...joint(.92),.047]],fast?6:9)
 // Smooth normals represent the volume of each cluster. The leaf tips bend
 // independently while the branch ends follow the main trunk's displacement.
 function spray(p,a,span,rise,reach,col,phase,omit=false){
   const x=cos(a),z=sin(a),u=birch||R()<.33?1.5:1,kind=(pink?8:birch?9:6)+.41*R(),first=b.xyz.length/3
   if(omit)return
   for(let k=0;k<4;k++){
     const s=k===1||k===2?1:-1,t=k>1?1:-1,dx=x*(.16+reach*t)-s*z,dz=z*(.16+reach*t)+s*x
     const pt=at(p,dx*span,rise*t+.13*s,dz*span)
     const n=new T.Vector3(dx+.26*pt[0],.72+.67*t,dz+.26*pt[2]).normalize()
     const shade=col.clone().multiplyScalar(t>0?1.29:.61)
     if(t<0&&!pink)shade.multiply(new T.Color(.55,.87,1.3))
     b.v(pt,n.toArray(),shade,phase*(t>0?1:.27),kind,u+(s>0?.497:.003),t>0?.497:.003)
   }
   if(fast){b.quad();return}
   // Push the centre of each leaf spray outwards so the edge bends down
   // over the bough. A separate normal catches light along its ridge.
   const normal=new T.Vector3(x*.47+.19*p[0],1.13,z*.47+.19*p[2]).normalize()
   const mid=b.v(at(p,x*.24*span,.28*span,z*.24*span),normal.toArray(),
     col.clone().multiplyScalar(1.13),phase*.61,kind,u+.25,.25)
   for(let k=0;k<4;k++)b.ix.push(first+k,first+(k+1)%4,mid)
 }
 const branches=birch?10:pink?9:[11,13,12][form]
 const seed=Math.floor(R()*4294967296)
 for(let i=0;i<branches;i++){
  if(far&&i%2&&i!==branches-1)continue
  R=rand(seed^Math.imul(i+1,0x9e3779b1))
  const q=i/(branches-1),a=i*2.399+R()*.58,x=cos(a),z=sin(a)
  const radiusByHeight=birch?1-q**2:form===1?.85+.25*sin(q*PI)-.82*q**8:1-q**3.8
  const d=(.88+.77*R())*(birch?.68:pink?1.02:[1.13,1.29,.87][form])*radiusByHeight
  const h=H*(.48+.54*q)+R()*.56-.22,p=[x*d+lean,h,z*d],v=joint(.26+q*.5)
  let m=[x*d*.66+lean,v[1]+(h-v[1])*.35,z*d*.6]
  limb([[...v,r*.43],[...m,r*.275],[...p,.026]],fast?3:5)
  const col=color(pink?0xffa3bf:birch?0xb7bd54:[0x78a744,0x6a9753,0x77963b][form],.62+q*.57+R()*.39)
  const radius=(.67+R()*.54)*(birch?.83:1),size=radius*(pink?.57:birch?.9:form===1?.63:.89)
  const count=6
  for(let j=0;j<count;j++){
   const angle=a+turn*j/count+R()*.38
   const off=.27+.22*R(),delta=R()*.52-.23,rise=size*(.58+.64*R()),reach=.25+R()*.61,flex=.54+R()*.42
   const omit=far?j%2:fast&&(j===1||j===3)
   spray(at(p,off*cos(angle),delta,off*sin(angle)),angle,radius,rise,reach,col,flex,omit)
  }
  spray(at(p,0,.33,0),a,radius,.16,.99,col,1)
  // Forked terminal branches remain visible when broadleaf trees shed.
  for(let j=0;j<(far?0:fast?2:4);j++){
    const phi=a+j*2.396,dx=.71*cos(phi),dz=.71*sin(phi)
    const to=at(p,dx,.32+R()*.57,dz)
    limb([[...p,.026],[...to,.009]],3)
    if(!fast){
      const fork=at(to,.32*dx-.22*dz,.32,.32*dz+.22*dx)
      limb([[...to,.013],[...fork,.004]],3)
    }
  }
  if(!fast){
   const end=at(p,.82*x-.35*z,-.17,.82*z+.35*x)
   limb([[...m,.04],[...end,.013]],3)
   const tips=col.clone().multiplyScalar(1.24)
   for(let j=0;j<3;j++)spray(end,a+j*1.61,.62*radius,size*.58,.56,tips,1.13)
   // Exposed twigs hold smaller, loosely spaced leaves above the crown.
   for(let j=0;j<3;j++){
     const bough=a+j*2.36,dx=.86*cos(bough),dz=.86*sin(bough)
     spray(at(p,dx,.37+R()*.35,dz),bough,.42+.14*R(),.25,.78,tips,1.35)
   }
  }
 }
 return b.finish()
}

// In both shaders we compute the same displacement in world metres and
// transform it back into the instance basis. Random yaw never turns a gust
// into headwind. All vertices in the trunk share a single bend curve.
const wind=/* glsl */ `
  mat4 basis=modelMatrix;
  #ifdef USE_INSTANCING
   basis=modelMatrix*instanceMatrix;
  #endif
  vec3 root=basis[3].xyz;
  vec3 spot=(basis*vec4(position,1.)).xyz;
  float part=floor(flora.y);
  float q=dot(spot.xz,vec2(.45,.32));
  float flutter=0.,gust=0.;
  if(part>.5&&part<9.5){
   vec3 drift=vec3(0.);
   // Follow a passing front at ground level. At the crown a slight lag
   // and the faster local eddies give each tree a different response.
   gust=windPressure(part==4.?spot.xz:root.xz,uTime);
   float pressure=(.106+.894*uBreeze)*gust;
   if(part==4.){
    float tremor=sin(dot(spot.xz,vec2(2.87,-1.34))-7.2*uTime);
    flutter=sin(1.34*spot.x+1.11*spot.z-4.9*uTime+.54*tremor);
    vec2 force=vec2(.275*pressure+.048*flutter,.062*flutter+.039*tremor*pressure);
    drift.xz=force*flora.x;
    // Shorten the vertical projection of the bent stem. Root vertices
    // have zero bend weight and stay embedded even in strong gusts.
    drift.y=-.63*dot(force,force)*flora.x-uSnow*1.64;
    #ifdef LAND_FOLIAGE
     // Follow footprints as new buildings and their side streets are made.
     float cleared=textureLod(uSplat,(spot.xz+8.)/(uSize+16.),0.).r;
     drift.y-=smoothstep(.19,.46,cleared)*1.75;
    #endif
   } else {
    float h=max(spot.y-root.y-.24,0.);
    float phase=dot(root.xz,vec2(.61,.41))-uTime*2.48;
    float flex=min(h,5.7)*(.002+.009*uBreeze);
    vec2 slope=vec2(.93*gust+.27*sin(phase+.12*h),.27*sin(phase*.74-.3));
    drift.xz=h*flex*slope;
    drift.y=-.6*h*flex*flex*dot(slope,slope);
    if(part!=5.){
     float ripple=dot(spot,vec3(2.42,1.9,-1.68));
     flutter=sin(6.88*uTime-ripple)*.67+cos(11.13*uTime+q*7.37+spot.y)*.33;
     float amp=flora.x*(.022+.077*pressure);
     drift+=amp*vec3(.71*sin(phase*1.8-spot.y*.79)+.5*flutter,.57*flutter,.58*sin(3.92*uTime-q*3.1)+.21*flutter);
     // Snow-laden conifer boughs droop at the tip, not at the trunk.
     if(part==2.)drift.y-=.118*uSnow*flora.x;
    }
   }
   vec3 square=vec3(dot(basis[0].xyz,basis[0].xyz),dot(basis[1].xyz,basis[1].xyz),dot(basis[2].xyz,basis[2].xyz));
   transformed+=(drift*mat3(basis))/max(square,vec3(.00001));
  }`
const seasons=/* glsl */ `
  if(part==5.){
   vColor.rgb=color.rgb;
   vColor.rgb=mix(vColor.rgb,vec3(.76,.85,.96),.93*uSnow*smoothstep(.04,.74,normal.y));
  } else if(part>.5&&part<9.5){
   float snow=.74;
   if(part==1.||part==6.||part==9.){
    float stain=.5+.5*sin(root.x*3.73+root.z*1.71+q*.22);
    vColor.rgb=mix(vColor.rgb,vColor.rgb*vec3(1.13,.91,.85),uSummer*.69);
    vec3 fall=mix(vec3(2.5,1.13,.18),vec3(2.06,.31,.053),stain);
    vColor.rgb=mix(vColor.rgb,vColor.g*fall,uFall*(.92-.66*smoothstep(.87,1.,stain)));
    snow=.91;
   }else if(part==8.){
    vColor.rgb=mix(vColor.rgb,vColor.r*vec3(1.08,.32,.052),uFall*.88);
   }else if(part==4.){
    float seedHead=smoothstep(.02,.84,flora.x);
    vColor.rgb=mix(vColor.rgb,vColor.g*vec3(1.49,.89,.26),uFall*.79+uSummer*(.24+.32*seedHead));
    vColor.rgb*=mix(vec3(.77,.87,.96),vec3(1.14,1.04,.89),seedHead);
    vColor.rgb*=1.+seedHead*uBreeze*(.42*(gust-.85)+.071*flutter);
    snow=.62;
   }
   float coat=part==2.?mix(.31,1.,smoothstep(.15,.83,flora.x)):.91;
   vColor.rgb=mix(vColor.rgb,vec3(.69,.78,.85)*(.5+vColor.g),uSnow*snow*coat);
   if(part!=4.){
     float crown=smoothstep(.86,5.1,spot.y-root.y);
     float sunFleck=smoothstep(.28,.92,.52+.27*sin(dot(spot,vec3(3.21,1.04,.84)))+.22*flutter);
     vec3 under=vec3(.96,.99,1.18);
     vec3 edge=vec3(1.28,1.29,1.04);
     vColor.rgb*=mix(under,edge,crown*.84+sunFleck*.23);
     vColor.rgb*=1.+.17*flora.x*flutter;
     vColor.rgb+=vec3(.039,.052,.011)*flora.x*sunFleck*crown;
     if(part==2.)vColor.rgb*=mix(vec3(1.),vec3(1.23,1.16,.85),1.-uSnow);
    }
  }`
export function vegetationMaterial(U,atlas){
 const shared={map:atlas,alphaTest:.37,side:T.DoubleSide}
 const mat=new T.MeshLambertMaterial({...shared,vertexColors:true})
 const depth=new T.MeshDepthMaterial({...shared,depthPacking:T.RGBADepthPacking})
 for(const m of [mat,depth]){
  m.customProgramCacheKey=()=>(m===mat?'grove-lambert-5':'grove-depth-5')+(U.uSplat?'ground':'book')
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,U)
   shader.vertexShader=windGLSL+'attribute vec2 flora; uniform float uTime,uBreeze,uSnow,uSummer,uFall;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+wind+(m===mat?seasons:''))
   if(U.uSplat)shader.vertexShader='#define LAND_FOLIAGE\nuniform sampler2D uSplat;uniform float uSize;uniform vec3 uSubject;\n'+shader.vertexShader
   // The colour and depth passes use exactly the same shedding threshold.
   // Preserve sparse twig tips under snow, never the shadow of a full crown.
   shader.vertexShader='varying float vLeaf;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLeaf=flora.y;')
   shader.fragmentShader='varying float vLeaf;uniform float uSnow;\n'+shader.fragmentShader
     .replace('#include <alphatest_fragment>',`
       #include <alphatest_fragment>
       if (vLeaf >= 6. && vLeaf < 9.5 && uSnow > .003 && fract(vLeaf) < .43*uSnow) discard;
     `)
   if(m===mat){
    // Keep an eye-level lens out of leaves. Cull a whole tree when the
    // camera is directly inside its trunk, and trim nearby overhanging
    // leaves in view space. Orthographic commands and cast shadows remain.
    if(U.uSplat)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       #ifdef USE_INSTANCING
        if(isPerspectiveMatrix(projectionMatrix) && part>=1. && part<9.5){
           // Trim only crowns between the eye and the near side of the
           // subject. Use the root for every vertex to keep branches intact.
           vec3 aim=uSubject-cameraPosition;
           float along=clamp(dot(root.xz-cameraPosition.xz,aim.xz)/max(.01,dot(aim.xz,aim.xz)),0.,.86);
           vec3 at=cameraPosition+aim*along;
           if(length(root.xz-at.xz)<mix(2.14,.81,along) && at.y-root.y<9.8)
              gl_Position=vec4(0.,0.,2.,1.);
        }
       #endif
    `)
    const link='varying vec4 vIsland;\n'
    shader.vertexShader=link+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vIsland=vec4(position,flora.y);')
    shader.fragmentShader=link+shader.fragmentShader
     .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal*=faceDirection;')
     .replace('#include <color_fragment>',`
       #include <color_fragment>
       float part=vIsland.w;
       if(part>=1. && part<9.5 && !isOrthographic && vViewPosition.z<1.28)discard;
       if(part>9.5){
        vec3 rock=vIsland.xyz;
        vec2 p=rock.xz+rock.y*vec2(.57,.74);
        // Fissures, flakes and fine speckle share the stone atlas swatch.
        vec2 ridge=p*vec2(1.83,.77);
        vec2 uv=fract(ridge);
        vec2 fleck=fract(p*4.92);
        // The rock swatch is in pixel coordinates. Grass cards can extend
        // the lower atlas without moving this material to another swatch.
        vec2 px=1./vec2(textureSize(map,0));
        vec2 tile=vec2(762.,527.)*px,width=vec2(241.,182.)*px;
        float grit=textureGrad(map,tile+uv*width,dFdx(ridge)*width,dFdy(ridge)*width).r;
        float quartz=textureGrad(map,tile+fleck*width,dFdx(p)*4.92*width,dFdy(p)*4.92*width).g;
        float grain=fract(part)*14.93;
        float crack=dot(rock,vec3(19.*cos(grain),8.+12.*sin(grain*3.),21.*sin(grain)));
        float span=sin(dot(rock,vec3(17.,8.,12.))+grain*3.);
        float seam=sin(crack+grain+1.3*span+.42*sin(rock.y*56.+rock.x*17.)+grit*4.7);
        float flake=smoothstep(.72,.93,quartz)*smoothstep(.72,.9,grit);
        diffuseColor.rgb*=max(.29,.98+1.23*(grit-.82)+.72*(quartz-.83));
        diffuseColor.rgb*=1.-.31*smoothstep(.87,1.,seam);
        if(part>10.5&&part<12.5){
          float ore=smoothstep(.59,.98,seam+.17*flake+.18*span)*smoothstep(.59,.83,grit);
          ore=max(ore,.86*smoothstep(.28,.92,span)*smoothstep(.18,.7,flake));
          ore*=smoothstep(.39,.91,quartz);
          vec3 mineral=part<11.5?vec3(1.,.51,.039):vec3(.58,.14,.044);
          diffuseColor.rgb=mix(diffuseColor.rgb,mineral*(.78+.76*flake),ore);
          totalEmissiveRadiance+=mineral*ore*flake*.17;
        }
        if(part>12.5&&part<13.5)diffuseColor.rgb*=.87+.42*flake+.23*seam;
        diffuseColor.rgb*=.5+.5*smoothstep(-.02,.16,rock.y);
        ${mineralShader}
       }else if(part>5.5||abs(part-2.)<.1){
         float light=sampledDiffuseColor.g;
         diffuseColor.rgb*=mix(vec3(.58,.68,.82),vec3(1.18,1.12,.96),smoothstep(.45,.93,light));
         totalEmissiveRadiance+=diffuseColor.rgb*vec3(.107,.078,.042)*smoothstep(.72,.94,light);
       }
     `)
   }
  }
 }
 mat.userData.depth=depth
 mat.addEventListener('dispose',()=>depth.dispose())
 return mat
}

// A single, bounded instance batch follows real broadleaf trees, so felling
// the source immediately stops the leaf fall. The tips rotate around the vein.
export function leafFall(group,sources,fast){
 if(!sources.length)return ()=>{}
 const leaf=new T.BufferGeometry()
 leaf.setAttribute('position',new T.Float32BufferAttribute([-.52,0,0,-.03,.21,.066,.58,0,0,-.03,-.21,.066,-.03,0,0],3))
 leaf.setIndex([0,4,1,1,4,2,2,4,3,3,4,0]);leaf.computeVertexNormals()
 const mesh=new T.InstancedMesh(leaf,new T.MeshLambertMaterial({side:T.DoubleSide}),fast?96:250)
 mesh.frustumCulled=false;mesh.name='Windblown leaves';group.add(mesh)
 const m=new T.Object3D(),col=new T.Color()
 return (time,wind,season,focus,half)=>{
  let count=0
  if(focus&&season!=='Winter'){
   const fall=season==='Autumn',range=half*1.6+10
   for(const v of sources){
    const {x,z,amount}=v.tree
    if(!amount||Math.abs(x-focus.x)>range||Math.abs(z-focus.z)>range)continue
    for(let i=0;i<(fall?3:1);i++){
     let f=(time*(.203+.051*v.seed)+v.seed*8+i*1.471)%1
     if(!fall&&!v.petal&&v.seed>.14+.3*wind)continue
     const phase=f*8+v.seed*46+2*i
     // Sample halfway through this leaf's flight, so an approaching gust
     // can carry several leaves from one tree along different paths.
     const pressure=windPressure(x+v.dx,z+v.dz,time-2.1*f)
     m.position.set(x+v.dx+f*(.74+wind*(2.1+1.58*pressure))+.34*sin(phase),v.y+.16+v.h*(1-f)+.14*sin(phase*1.6),z+v.dz+.58*cos(phase)+.44*sin(phase*1.63))
     m.rotation.set(phase*1.2,phase,cos(phase)*.93)
     m.scale.setScalar((v.petal?.144:.217)*Math.min(1,f*12,(1-f)*10))
     m.updateMatrix()
     col.setHex(fall?i%2?0xdf7431:0xefad37:v.petal?0xffcad9:v.seed<.2?0xb7d464:0x9ca847)
     mesh.setMatrixAt(count,m.matrix);mesh.setColorAt(count++,col)
    }
    if(count+3>mesh.instanceMatrix.count)break
   }
  }
  mesh.count=count;mesh.visible=!!count
  if(count)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
}
