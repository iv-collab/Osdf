import * as T from 'three'

// Slice a tilted joint through a stack of fluted limestone columns. The
// shoulders are broken at different heights to keep individual peaks clear
// of one another. Only the toe of a headland is close to the play area.
const {sin,cos,abs,min,max,PI,hypot}=Math
const TAU=2*PI
const edge=(c,b)=>c.clone().multiplyScalar(b)
export function stoneFacet(p,q,t){
 const a=q[0]-p[0],b=q[1]-p[1],c=q[2]-p[2],d=t[0]-p[0],e=t[1]-p[1],f=t[2]-p[2]
 const x=b*f-c*e,y=c*d-a*f,z=a*e-b*d,l=hypot(x,y,z)||1
 return [x/l,y/l,z/l]
}

// Both sides of the joint use the same height and dip. A narrow, recessed
// band has darker stone under a projecting lip, giving real shadowed ledges.
function buttress(b,map,R,x,z,w,h,color,azimuth,detail){
 const side=cos(azimuth),along=sin(azimuth),depth=.57+R()*.33,slope=.34+.72*R()
 const N=detail?11:6,phase=R()*TAU,dip=.13*sin(x*.14+z*.11),top=map.height(x,z)+h
 const tiltX=cos(phase)*w*.16,tiltZ=sin(phase)*w*.16
 const seam=.34+.29*R()
 const profile=detail?[[-.4,1,.32],[seam-.053,.89,.83],[seam,.80,.41],[seam+.04,.93,.92],[.82,.8,1],[1,.58,1.08]]:[[-.52,1,.31],[.73,.85,.85],[1,.61,1.07]]
 const rings=[]
 for(let i=0;i<N;i++){
  const a=TAU*(i+.22*R())/N
  const dx=w*cos(a)*(.66+.34*R()),dz=w*sin(a)*depth*(.7+.3*R())
  const xc=dx*side-dz*along,zc=dx*along+dz*side
  const fault=.069*sin(a+phase)+.095*(R()-.5),chipped=.02+R()*.11
  const ring=[]
  for(let k=0;k<profile.length;k++){
   const [f,d]=profile[k],cap=k===profile.length-1,foot=!k
   const breakage=k===profile.length-2?.85*chipped:cap?.22*chipped:0
   const u=d+(R()-.5)*(cap?.31:.14)
   const sx=x+u*xc+tiltX*f,sz=z+u*zc+tiltZ*f
   const y=top-h*(1-f+breakage-fault*(cap?.91:slope))+(sx-x)*dip+(sz-z)*.08
   ring.push([sx,foot?min(map.height(sx,sz)-3.4,y):y,sz])
  }
  rings.push(ring)
 }
 const centre=[x+tiltX,top+h*.032,z+tiltZ]
 for(let i=0;i<N;i++){
  const p=rings[i],q=rings[(i+1)%N],base=edge(color,.73+.42*R())
  for(let k=1;k<p.length;k++){
   const n=stoneFacet(p[k-1],p[k],q[k]),t=stoneFacet(p[k-1],q[k],q[k-1])
   const nx=n[0]+t[0],ny=n[1]+t[1],nz=n[2]+t[2],mag=hypot(nx,ny,nz)||1
   const nn=[nx/mag,ny/mag,nz/mag]
   const col=edge(base,profile[k][2]),under=edge(base,profile[k-1][2])
   b.v(p[k-1],nn,under)
   b.v(p[k],nn,col)
   b.v(q[k],nn,col)
   b.v(q[k-1],nn,under)
   b.quad()
  }
  const cap=profile.length-1
  const n=stoneFacet(p[cap],centre,q[cap]),up=edge(color,1.05+R()*.12)
  const j=b.v(p[cap],n,up)
  b.v(centre,n,edge(color,1.11))
  b.v(q[cap],n,up)
  b.ix.push(j,j+1,j+2)
 }
}

// On ore and smaller stones, orient snow and moss in world space even for
// rotated and non-uniformly scaled resource instances. Gold stays legible.
export const mineralShader=/* glsl */`
  float up=clamp(dot(normalize(vNormal),viewMatrix[1].xyz),0.,1.);
  float pores=.65*grit+.35*quartz;
  float crust=.5+.24*sin(dot(rock,vec3(7.32,5.3,4.4))+1.9*span)
               +.2*sin(rock.x*6.8-rock.z*5.7+grain)+1.4*(pores-.85);
  if(part<10.5||part>13.5){
    float lichen=smoothstep(.57,.84,crust)*(.17+.71*up);
    vec3 sage=mix(vec3(.065,.092,.032),vec3(.30,.345,.10),smoothstep(.65,.94,quartz));
    diffuseColor.rgb=mix(diffuseColor.rgb,sage*(.57+.57*grit),lichen);
    diffuseColor.rgb+=vec3(.085,.075,.05)*smoothstep(.85,.96,crust)*flake;
  }
  if(part>13.5){
    float wet=1.-smoothstep(.04,.28,rock.y+.15*(pores-.8));
    diffuseColor.rgb*=1.-wet*.34;
  }
  float snowpack=uSnow*smoothstep(.29,.83,up+(pores-.85)*.94);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.82,.87)*(.83+grit*.21),
                        snowpack*((part>10.5&&part<13.5)?.28:.93));
`

function cliffMaterial(U,fast){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>fast?'scarp-near':'scarp-weathered'
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{uField:U.uField,uSnow:U.uSnow,uRain:U.uRain})
  const link='varying vec3 vLedge; varying vec3 vStoneNormal;\n'
  shader.vertexShader=link+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vLedge=position;
    vStoneNormal=normal;
  `)
  shader.fragmentShader=link+'uniform sampler2D uField; uniform float uSnow,uRain;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    // The sediment runs through neighbouring blocks. Use all three planes
    // on high quality so vertical fissures stay sharp on every cliff face.
    vec3 weights=vStoneNormal*vStoneNormal;weights*=weights;
    weights/=max(dot(weights,vec3(1.)),.001);
    float up=clamp(vStoneNormal.y,0.,1.);
    vec2 h=vLedge.xz+.5*vLedge.y*vec2(.73,.85);
    vec4 cloud=texture2D(uField,h*.021);
    vec3 rock=vLedge*.22+vec3(cloud.gb,cloud.a)*.031;
    vec4 lint=${fast?'texture2D(uField,rock.xz+rock.y*vec2(.7,.82))':`weights.y*texture2D(uField,rock.xz)
         +weights.x*texture2D(uField,rock.zy)+weights.z*texture2D(uField,rock.xy)`};
    vec4 pore=texture2D(uField,h*.49+lint.ba*.012);
    float layer=vLedge.y*1.26+dot(vLedge.xz,vec2(.33,-.14))+cloud.g*2.83+lint.a*.39+.27*lint.g;
    float joint=dot(vLedge.xz,vec2(-.52,.68))+.21*vLedge.y+lint.g*.71+cloud.a*1.41;
    float seam=(1.-smoothstep(.008,.053+fwidth(layer),abs(fract(layer)-.48)))*smoothstep(.31,.78,lint.b+cloud.a*.16);
    float crack=(1.-smoothstep(.006,.045+fwidth(joint),abs(fract(joint)-.5)))*smoothstep(.31,.77,cloud.g);
    float grit=clamp(.97+.84*(lint.r-.5)+.71*(cloud.b-.5)+.49*(pore.a-.5)+.22*(pore.r-.5),.44,1.6);
    float fracture=clamp((.28*seam+.59*crack)*(1.32-lint.b*.67),0.,.77);
    float ledgeHeight=.077*lint.a+.017*lint.r+.009*pore.r-.069*fracture;
    vec3 tint=mix(vec3(.71,.75,.86),vec3(1.12,1.,.87),smoothstep(.19,.85,cloud.a+lint.a*.23));
    diffuseColor.rgb*=grit*tint*(1.-fracture)*(1.-uRain*.26);
    float lichen=cloud.a+.37*(lint.g-.5)+.35*(pore.a-.5)+.24*(lint.b-.5);
    float moss=smoothstep(.47,.73,lichen)*(.22+.89*up);
    vec3 mossTone=mix(vec3(.058,.081,.037),vec3(.25,.319,.075),smoothstep(.31,.76,lint.a));
    diffuseColor.rgb=mix(diffuseColor.rgb,mossTone*grit,min(.94,moss));
    float dust=smoothstep(.26,.86,up+(lint.a-.5)*.51+.16*(pore.r-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.87,.94)*mix(1.,grit,.24),uSnow*dust);
   `)
   .replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    ${fast?'':`
    // Differentiate the height field in view space, not on mesh UV seams.
    vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
    vec3 D1=cross(dpdy,normal),D2=cross(normal,dpdx);
    float det=dot(dpdx,D1);
    vec3 slope=sign(det)*(D1*dFdx(ledgeHeight)+D2*dFdy(ledgeHeight));
    normal=normalize(normal-slope/max(abs(det),.0000001)*(1.-uSnow*dust*.85));
    `}
   `)
 }
 return mat
}

export function headlands(group,map,seeded,U,fast,Patch){
 const R=seeded(map.seed^0x6bb2b273)
 const {biome,size}=map
 const high=biome==='alpine'||biome==='highlands',pale=biome==='crag'
 const flat=biome==='steppe'||biome==='delta'||biome==='oasis'
 const tones=pale?[0xcac8ba,0xbab9ad,0x939793,0xbbb5a9]:high?[0x82858a,0x7d7e81,0xa5a498,0x67696b]:flat?[0xb39772,0xaa8868,0x958679,0xc3aa82]:[0x98958a,0x7f827d,0x767975,0xa8a497]
 const segments=Math.ceil(size/46),len=size/segments
 let mat
 const sides=[[],[],[],[]]
 for(let side=0;side<4;side++)for(let segment=0;segment<segments;segment++){
   const b=new Patch(),along=segment*len
   // Leave valleys and occasional long, open shores between the spurs.
   if(R()>(pale?.98:high?.89:flat?.29:.56))continue
   const crest=along+len*(.3+.4*R()),extent=(pale?19:high?16:10)+R()*6
   const rise=(pale?7.2:high?8.3:flat?2.3:4.7)*(.58+R()*.71)
   const angle=R()*.58+(side<2?PI*.5:0),tone=tones[R()*tones.length|0]
   let chips=0
   const spur=(t,d,w,h,detail=false)=>{
    const rim=side%2?size+d:-d,x=side<2?rim:t,z=side<2?t:rim
    if(abs(x-map.river(z))<map.half(z)+w*1.8+1.6)return
    const base=R()<.52?tone:tones[R()*tones.length|0]
    // Give each stone its own stream. Reducing the number of facets on
    // mobile never moves or resizes an entire headland elsewhere.
    const facets=seeded(1+Math.floor(R()*2147483646))
    const azimuth=angle+R()*.61-.28
    if(detail||!fast||chips++<2)buttress(b,map,facets,x,z,w,h,new T.Color(base),azimuth,detail&&!fast)
   }
   for(let j=-extent;j<extent;j+=3.8+R()*2.2){
    const t=crest+j,power=.28+.72*(1-(j/extent)**2),h=rise*power
    const w=2.7+2.55*R(),d=w*1.3+(high?6.8:pale?4.7:8.2)+2.4*sin(j*.19)
    spur(t,d+2.8,w*1.24,h*(.78+R()*.61),true)
    spur(t+R()*1.8,d,w*.81,h*(.44+R()*.62),true)
    chips=0
    for(let i=0;i<5;i++){
      const radius=.49+R()**1.5*1.7
      spur(t+R()*5.4-2.7,radius*1.32+1.7+R()*5,radius,min(h*.6,radius*(.52+R()*.94)))
    }
   }
   if(!b.ix.length)continue
   const geo=b.finish(map.mapScale>2,true)
   const mesh=new T.Mesh(geo,mat??=cliffMaterial(U,fast))
   mesh.name=pale?'Limestone cliffs':high?'Mountain outcrop':'Weathered headland'
   mesh.castShadow=mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
   group.add(mesh);sides[side].push(mesh)
 }
 // At a grazing camera angle only cut the near rim. Far-side headlands
 // remain visible, including in the reflected water pass.
 return f=>{
   const dx=sin(f.angle),dz=cos(f.angle),near=[f.x,size-f.x,f.z,size-f.z]
   const toward=[-dx,dx,-dz,dz],reach=high?28:pale?21:15
   for(let side=0;side<4;side++){
    const clip=f.tilt<.54&&toward[side]>.04&&near[side]<reach*toward[side]/max(.15,Math.tan(f.tilt))
    for(const mesh of sides[side])mesh.visible=!clip
   }
 }
}
