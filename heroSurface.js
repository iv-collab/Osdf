import * as T from 'three'

// One tile for the whole retinue. The four channels are hammered plate,
// quilted linen, leather grain and scratches, sampled in joint-local space.
// Build it lazily: the software sprite renderer never needs a GPU texture.
let tile
function surfaceMap(){
 if(tile)return tile
 const n=1024,pixels=new Uint8ClampedArray(n*n*4)
 let seed=217
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(x+y*n),a=x*Math.PI/512,b=y*Math.PI/512
  const p=noise(),q=noise(),stain=18*Math.cos(4*a+2*Math.sin(b*5))+10*Math.sin(13*b+5*a)
  const facet=Math.sin(45*a+1.1*Math.cos(32*b))*Math.cos(38*b+2*Math.sin(15*a))
  const u=(x+y)&127,v=(x-y)&127
  const seam=Math.min(u,v,128-u,128-v),stitch=((seam<3)&&(u+v)%13<8)
  const quilt=Math.sin(u*Math.PI/128)*Math.sin(v*Math.PI/128)
  const weave=Math.sin(256*a)*Math.cos(128*b)+Math.sin(256*b)*Math.cos(128*a)
  pixels[i]=132+stain+27*facet+33*p+12*Math.sin(a*109+b*88)
  pixels[i+1]=112+47*quilt+stain*.37+36*weave+41*p-(seam<6?47:0)+(stitch?83:0)
  pixels[i+2]=133+stain+46*q+15*Math.sin(67*a+6*Math.cos(11*b+3*Math.sin(a*5)))+22*facet
  pixels[i+3]=130+39*p+22*q+16*Math.sin(244*a+2*Math.sin(6*b))
 }
 for(let i=0;i<3500;i++){
   const x=(noise()+.5)*n,y=(noise()+.5)*n,angle=6.28*noise(),dx=Math.cos(angle),dy=Math.sin(angle)
   const length=3+82*(noise()+.5)**5
   for(let j=0;j<length;j++){
     const px=(x+dx*j)&1023,py=(y+dy*j)&1023,k=4*(px+n*py)+3
     const strength=Math.sin(j*Math.PI/length)
     pixels[k]-=117*strength
     pixels[4*((px+1)&1023)+4*n*((py+1)&1023)+3]+=91*strength
   }
 }
 tile=new T.DataTexture(new Uint8Array(pixels.buffer),n,n,T.RGBAFormat)
 tile.name='Hammer, stitch, leather, scoring'
 tile.generateMipmaps=true
 tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.needsUpdate=true
 return tile
}

export function armour(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,metalness:1})
 mat.onBeforeCompile=shader=>{
   shader.uniforms.uRetinue={value:surfaceMap()}
   const link='varying vec3 vFinish; varying vec2 vGrain;\n'
   shader.vertexShader=link+'attribute vec3 finish;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vFinish=finish; vGrain=uv;
   `)
   shader.fragmentShader=link+'uniform sampler2D uRetinue;\n'+shader.fragmentShader
    .replace('#include <metalnessmap_fragment>',`
      float metalnessFactor=clamp(vFinish.x*1.14,0.,.86);
    `)
    .replace('#include <roughnessmap_fragment>',`
      vec4 craft=texture2D(uRetinue,vGrain);
      float steelMask=smoothstep(.22,.48,vFinish.x);
      float skinMask=1.-smoothstep(.2,.48,abs(vFinish.z-1.));
      float woolMask=1.-smoothstep(.2,.48,abs(vFinish.z));
      float fibreMask=1.-smoothstep(.2,.48,abs(vFinish.z-3.));
      float score=craft.a-.5;
      float raised=mix(craft.b,craft.g,woolMask);
      raised=mix(raised,craft.a,fibreMask);
      raised=mix(raised,craft.r+score*.84,steelMask)-.5;
      float roughnessFactor=clamp(vFinish.y+raised*.18-score*.08,.20,.91);
      float thread=1.+raised*mix(.73,.24,skinMask);
      diffuseColor.rgb*=thread*mix(.87,.98,steelMask);
      diffuseColor.rgb+=vec3(.039,.032,.02)*steelMask*max(0.,-raised-.12);
    `)
    .replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Surface gradients produce relief without requiring tangent seams.
      vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
      vec3 fr1=cross(dp2,normal),fr2=cross(normal,dp1);
      float orient=dot(dp1,fr1);
      vec3 grainSlope=(fr1*dFdx(raised)+fr2*dFdy(raised))*sign(orient);
      float grainAmount=mix(.00068,.00034,steelMask)*(1.-skinMask*.79);
      normal=normalize(normal-grainAmount*grainSlope/max(abs(orient),.00000002));
    `)
    .replace('#include <opaque_fragment>',`
      vec3 viewDir=normalize(vViewPosition);
      vec3 refl=reflect(-viewDir,normal);
      float nv=abs(dot(normal,viewDir));
      float edge=pow(1.-min(1.,nv),3.);
      float sky=smoothstep(-.19,.47,refl.y);
      vec3 env=mix(vec3(.21,.132,.071),vec3(.51,.68,.94),sky);
      env+=vec3(.57,.48,.29)*exp(-abs(refl.y+.14)*12.);
      float windowLight=pow(max(0.,dot(refl,normalize(vec3(-.57,.52,.45)))),12.);
      float rimLight=pow(max(0.,dot(refl,normalize(vec3(.74,.49,-.25)))),18.);
      vec3 alloy=mix(vec3(1.),sqrt(max(diffuseColor.rgb,vec3(.006))),.79);
      outgoingLight+=vFinish.x*(alloy*env*(.76+edge*1.08)+alloy*(.88*windowLight+.86*rimLight));
      outgoingLight+=skinMask*diffuseColor.rgb*vec3(.26,.12,.08)*(.64+.36*edge);
      outgoingLight+=woolMask*sqrt(max(diffuseColor.rgb,vec3(0.)))*(.17*edge);
      #include <opaque_fragment>`)
 }
 return mat
}

// Paint warmth over the high cheeks and a cool shadow under the brow.
export function complexion(col,[x,y,z],eye){
 if(z<0)return
 const h=y/eye,u=Math.abs(x)/eye
 const cheek=Math.exp(-((u-.39)**2*13+(h-.68)**2*22))
 const shade=.97-.18*Math.exp(-((h-1.08)**2*38))-.16*Math.exp(-(h*h*20))
 col.multiplyScalar(shade)
 col.r*=1+.17*cheek
 col.g*=1-.14*cheek
 col.b*=1-.08*cheek
}
