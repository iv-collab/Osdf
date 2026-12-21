import {bankFlow,waveSlopes} from './river-detail.js'
import {vents} from './caldera.js'
import {siteWear} from './relic-ground.js'
import {stoneFacet,headlands as escarpment} from './stonework.js'
import {scannedTerrain,scanUniforms,sampleGround} from './scannedTerrain.js'
import {paving,turf,setts,meadowAtlas,vergeAtlas,forestFloor,coverDetail} from './meadow.js'
import {windGLSL} from './grove-wind.js'
import {woodland,groveAtlas,vegetationMaterial,leafFall} from './grove.js'
import * as T from 'three';
import {bridges} from './bridges.js';
import {items} from './world.js';
import {roadLayer} from './roadArt.js'
import {roadMask} from './streets.js';

const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, max=Math.max, min=Math.min, abs=Math.abs;
function seeded(seed){
 let x=(seed|0)||7;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296};
}
const sat=t=>min(1,max(0,t)), smooth=t=>sat(t)*sat(t)*(3-2*sat(t));
const rgb=(hex,k=1)=>new T.Color(hex).multiplyScalar(k);
function dataTexture(data,N,tile=false){
 let t=new T.DataTexture(data,N,N);
 t.magFilter=T.LinearFilter;
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;
 if(tile)t.wrapS=t.wrapT=T.RepeatWrapping;
 t.needsUpdate=true;
 return t;
}
// Independent tileable fields, sampled on different axes to break up repeats.
function fields(){
 const N=512,R=seeded(9128);
 const buf=new Uint8ClampedArray(N*N*4),base=Float32Array.from({length:N*N},()=>R()-.5);
 function f(x,y,s){
  x/=s;y/=s;
  let ix=x|0,iy=y|0,a=smooth(x-ix),b=smooth(y-iy),m=N/s-1;
  let x0=ix&m,x1=(ix+1)&m,y0=(iy&m)*N,y1=((iy+1)&m)*N;
  return (base[y0+x0]*(1-a)+base[y0+x1]*a)*(1-b)+(base[y1+x0]*(1-a)+base[y1+x1]*a)*b;
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=4*(y*N+x);
  let a=f(x,y,2),b=f(x,y,4),c=f(x,y,8),d=f(x,y,16),e=f(x,y,32),g=f(x,y,64);
  buf[i]=128+130*(.7*base[i>>2]+a+b*.67+c*.4);
  buf[i+1]=128+170*(g+.57*e+.33*d+.22*c+.13*b+.09*a);
  buf[i+2]=128+183*(f(x+N+5*b+9*d,y+N+6*e+3*c,8)+.5*b+.2*a);
  buf[i+3]=128+175*(d+.5*c+.3*b+.14*a);
 }
 return dataTexture(new Uint8Array(buf.buffer),N,true);
}
// A tiling crack pattern, fixed in world coordinates after the river freezes.
function frost(){
 const N=512,m=16,R=seeded(2817),points=Array.from({length:m*m},()=>[R(),R(),R()]),bytes=new Uint8ClampedArray(N*N*4);
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    let u=x*m/N,v=z*m/N,a=u|0,b=v|0,d0=8,d1=8,shade=0;
    for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
      const p=points[((j+m)%m)*m+(i+m)%m],d=(u-i-p[0])**2+(v-j-p[1])**2;
      if(d<d0){d1=d0;d0=d;shade=.11+p[2]*.74-.34*(u-i-p[0])-.14*(v-j-p[1])}else if(d<d1)d1=d;
    }
    const idx=4*(z*N+x);
    const rim=Math.sqrt(d1)-Math.sqrt(d0)
    bytes[idx]=255*smooth(1-11*rim);bytes[idx+1]=255*shade*(.46+.54*smooth(6*rim));
 }
 waveSlopes(bytes,N,R)
 return dataTexture(new Uint8Array(bytes.buffer),N,true);
}
function roadMap(map,nodes){
 const paved=paving(map),mask=roadMask(map,nodes,paved.paint),tex=dataTexture(mask.pix,mask.N);
 return {tex,paved,
   value(x,z,channel=0){
     const v=mask.value(x,z,channel)
     return !channel&&paved.value(x,z)>.06?1:v;
   },
   expansion(things){if(mask.expansion(things))tex.needsUpdate=true},
   refresh(){mask.refresh();tex.needsUpdate=true}
 };
}
function fieldMaterial(U,map,water=false){
 const mat=new T.MeshLambertMaterial(),scans=!water&&U.uScanReady;
 mat.customProgramCacheKey=()=>water?'valley-water':scans?'valley-scans':'valley-grass';
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,U);
   shader.vertexShader='uniform float uSize; attribute float flow; attribute float relicWear; varying float vRelicWear; varying vec3 vTerrain; varying vec2 vCoast; attribute vec2 coast;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vTerrain=position; vCoast=coast; vRelicWear=relicWear;
    ${water?'vTerrain.y=flow;':`
    // Beyond the last headland, trail the decorative map rim down into
    // the valley. The playable surface and the strategy view stay intact.
    if(projectionMatrix[2][3]<-.5){
      vec2 margin=max(-position.xz,position.xz-vec2(uSize));
      float rim=smoothstep(23.,55.,max(margin.x,margin.y));
      transformed.y=mix(transformed.y,min(.18,transformed.y),rim);
      vTerrain.y=transformed.y;
    }`}`);
   shader.fragmentShader=`
    ${scans?scanUniforms:''}
    ${water?'':windGLSL}
    varying float vRelicWear;
    varying vec3 vTerrain;
    varying vec2 vCoast;
    uniform sampler2D uSplat,uField,uFrost,uMirror,uTurf,uPaving,uStoneFlow;
    uniform vec4 uBases[4];
    uniform mat4 uReflect;
    uniform float uShine,uRun,uGrazing;
    uniform vec4 uPiers[3];
    uniform vec4 uBoats[8];
    uniform int uSailing;
    uniform vec2 uDistort,uLook;
    uniform vec3 uDayLight;
    uniform vec3 uGrassTint,uWaterTint,uSunTint,uTrailTint;
    uniform float uAlpine,uPetal,uCrag,uWeald;
    uniform float uTime,uBreeze,uRain,uSnow,uSummer,uFall,uSand,uHigh,uSize;
   `+shader.fragmentShader.replace('#include <color_fragment>',water?`
     vec2 p=vTerrain.xz;
     float time=uTime*uRun;
     // Reconstruct half the width from the signed transverse position
     // and bank distance. In open basins the wind dominates the current.
     float lake=smoothstep(9.,14.,abs(vTerrain.y)+vCoast.x);
     float shoal=1.-smoothstep(.0,3.55+lake*1.8,vCoast.x);
     // Flow follows the channel as it bends. The two superposed currents
     // shear apart along each bank, where the slower boundary layer curls.
     vec2 streamUV=vec2(vTerrain.y,p.y);
     float current=sin(p.y*1.7-time*1.32+vCoast.x*3.)*shoal;
     vec4 roll=texture2D(uField,vec2(streamUV.x*.028,streamUV.y*.049-time*.038));
     vec4 swell=texture2D(uField,streamUV*vec2(.044,.094)-vec2(.002,.058)*time+.026*(roll.ag-.5));
     vec4 ripple=texture2D(uField,p*vec2(.097,.205)+vec2(.011,-.083)*time+.024*(swell.gb-.5)+.003*current);
     float gust=.13+.87*smoothstep(.15,.94,uBreeze)+.3*uRain;
     // Capillary wavelets travel obliquely to the current. Their short
     // crests disturb the sun path without blurring the distant bank.
     vec2 windUV=mat2(.91,-.41,.41,.91)*p;
     vec4 wavelet=texture2D(uField,windUV*vec2(.045,.273)+vec2(.003,-.077)*time+.008*(swell.bg-.5));
     vec4 wave=texture2D(uField,windUV*vec2(.034,.12)+time*vec2(.003,-.036)+.03*(wavelet.rg-.5));
     swell=mix(swell,wave,.7*lake);
     // A second moving wave spectrum supplies correlated slope pairs.
     // Sample in the channel frame so the crests follow each bend.
     vec2 flowUV=streamUV+.11*(roll.gb-.5);
     vec4 rock=texture2D(uStoneFlow,vec2(.5*step(0.,vTerrain.y)+clamp((1.+vCoast.x)/12.,.001,.499),p.y/uSize));
     rock*=1.-smoothstep(2.,4.7,vCoast.x);
     float deflect=(rock.b-.502)*(1.-smoothstep(1.7,2.,vCoast.x));
     flowUV.x+=.22*deflect;
     vec2 surge=texture2D(uFrost,flowUV*vec2(.067,.098)-time*vec2(.001,.067)).ba-.5;
     vec2 chop=texture2D(uFrost,windUV*vec2(.127,.206)+time*vec2(.011,-.078)+.018*surge).ba-.5;
     vec2 slope=(roll.ba-.5)*.24+(swell.ba-.5)*.28+(ripple.ab-.5)*(.07+.14*gust)+(wavelet.ba-.5)*(.10+.20*gust);
     slope+=surge*vec2(.29,.53)+chop*vec2(.26,.41)*(.42+gust)+vec2(.23*deflect,0.);
     // Interference around the upstream nose and the widening V behind it.
     vec4 pier=abs(p.y-uPiers[0].y)<abs(p.y-uPiers[1].y)?uPiers[0]:uPiers[1];
     if(abs(p.y-uPiers[2].y)<abs(p.y-pier.y))pier=uPiers[2];
     float bay=clamp(floor((p.x-pier.x)/pier.z+.5),1.,pier.w-1.);
     vec2 abut=p-vec2(pier.x+bay*pier.z,pier.y);
     float tail=max(0.,abut.y-3.);
     float xPier=abs(abut.x+.19*sin(4.5*tail-time*4.3)*min(tail,1.));
     float wake=(1.-smoothstep(.0,.44+.1*tail,abs(xPier-.32-.235*tail)))*smoothstep(2.7,3.4,abut.y)*(1.-smoothstep(.12,5.6,tail));
     float nose=length(vec2(abut.x,(abs(abut.y)-2.82)*.77));
     float seam=1.-smoothstep(.0,.29,abs(nose-.65-.11*sin(time*4.+abut.x*5.)));
     float curl=max(seam,wake);
     // Disturbed water at each moving hull spreads into two divergent wakes
     // and a less distinct, turbulent strip behind the rudder.
     for(int boat=0;boat<8;boat++){
       if(boat>=uSailing)break;
       vec4 pose=uBoats[boat];
       vec2 delta=p-pose.xy;
       float stern=-dot(delta,pose.zw);
       float beam=abs(dot(delta,vec2(pose.w,-pose.z)));
       float line=abs(beam-(.73+.235*stern+.28*(swell.r-.5)));
       float bow=(1.-smoothstep(.05,max(.24,.46+.03*stern),line))*smoothstep(-2.87,-1.59,stern);
       float churn=(1.-smoothstep(.13,1.1,beam))*smoothstep(1.7,3.54,stern)*(.35+.56*ripple.b);
       float comet=1.-smoothstep(.09,.37,abs(beam-(.92+.176*stern+.07*cos(stern*7.-time*6.))));
       comet*=smoothstep(.4,2.4,stern)*smoothstep(.21,.67,ripple.r)*.72;
       curl=max(curl,max(comet,max(churn,bow))*(1.-smoothstep(1.2,8.9,stern)));
     }
     curl=max(curl,max(rock.r,rock.g*.89));
     slope+=curl*((ripple.rg-.5)*.44+chop*.24);
     // A film of entrained bubbles lags the fast current. At the edges
     // blend toward a slower backwash rather than stretching one UV over time.
     vec2 washUV=flowUV*vec2(.123,.094)+.019*surge+.009*chop;
     vec4 film=texture2D(uField,washUV-time*vec2(-.003,.045));
     vec4 eddy=texture2D(uField,washUV*1.35+.021*(swell.gb-.5)-time*vec2(.001,.022));
     film=mix(film,eddy,shoal*.7);
     float frothGrain=film.b*.4+film.a*.33+film.r*.27;
     float foam=curl*(.14+.96*smoothstep(.33,.71,frothGrain+.12*curl))*(.67+.34*gust);
     float wash=vCoast.x+.32*(swell.g-.5)+.22*surge.y+.084*current;
     foam+=(.28+.47*gust)*(1.-smoothstep(.0,.24,abs(wash-.14)))*smoothstep(.34,.66,frothGrain);
     foam+=.25*gust*(1.-smoothstep(.01,.17,abs(wash-.62)))*smoothstep(.5,.8,film.a);
     foam+=.38*rock.r+.13*smoothstep(.66,.78,frothGrain)*gust;
     float rings=0.;
     if(uRain>.012){
       // Each droplet has an independent impact time, location and radius.
       for(int n=0;n<2;n++){
         vec2 cell=p*(n==0?.72:1.04)+vec2(13.71,7.53)*float(n);
         vec2 id=floor(cell);
         float seed=fract(52.982*fract(dot(id,vec2(.06711,.005837))));
         float tick=uTime*(1.68+.46*seed)+seed*39.;
         float age=fract(tick);
         vec2 center=.5+.3*(fract((id.yx+floor(tick))*vec2(.676,.421)+seed*23.)-.5);
         vec2 offset=fract(cell)-center;
         float d=length(offset),radius=age*(.26+.1*seed);
         float grain=max(.012,.69*fwidth(d));
         float ring=(1.-smoothstep(.0,grain,abs(d-radius)))*(1.-age);
         float echo=(1.-smoothstep(.0,grain,abs(d-radius+.049)))*age*(1.-age);
         float drop=(1.-smoothstep(.0,.047,d))*(1.-smoothstep(.04,.18,age));
         float rain=(ring+.83*echo+1.02*drop)*smoothstep(.0,.35,uRain+.13-seed*1.04);
         rings+=rain;
         slope+=offset*rain*1.9;
       }
     }
     // The bed is anchored to the ground beneath the moving surface.
     vec2 refraction=slope*(.122+.085*gust)*smoothstep(-.05,1.3,vCoast.x)*(1.-smoothstep(.21,.76,uSnow));
     vec4 bed=texture2D(uField,(p+refraction)*.114);
     vec2 gravelUV=(p+refraction)*vec2(.278,.367)+.019*(bed.ab-.5);
     vec2 pebble=texture2D(uFrost,gravelUV).rg;
     vec2 gravel=texture2D(uFrost,gravelUV*2.83+.01*bed.rg).rg;
     pebble=mix(pebble,gravel,.72*smoothstep(.34,.67,bed.g));
     float shingle=smoothstep(.1,.94,pebble.y+.18*(bed.b-.5));
     vec3 silt=mix(vec3(.051,.062,.059),vec3(.409,.337,.218),shingle);
     silt*=.87+.28*bed.r-.46*pebble.x+.16*(gravel.y-.5);
     float bedDepth=max(0.,vCoast.x+(.84*(bed.g-.5)+.35*(bed.b-.5))*smoothstep(0.,1.4,vCoast.x));
     float optical=bedDepth*(.85+.11*uAlpine-.31*lake);
     vec3 transmission=exp(-vec3(1.34,.83,.69)*optical);
     vec3 glacial=mix(vec3(.008,.144,.146),vec3(.006,.038,.071),smoothstep(.45,6.45,optical));
     glacial*=.72+.54*roll.g+.15*surge.y;
     float focusRay=abs(.69*surge.y+.33*chop.x+.18*(ripple.a-.5));
     float caustic=(1.-smoothstep(.003,.051,focusRay))*smoothstep(.07,.84,bedDepth)*(.28+.72*bed.g);
     silt*=1.+caustic*.87;
     vec3 pool=mix(glacial,silt,transmission)*mix(vec3(1.),uWaterTint,.46);
     pool+=vec3(.004,.035,.025)*exp(-abs(optical-2.1));
     pool*=1.-.66*rock.a;
     float facet=smoothstep(-.17,.23,slope.y);
     // Intersect a reflected viewing ray with the drifting cloud deck.
     vec3 viewDir=isOrthographic?vec3(uLook.x,uGrazing-1.,uLook.y):normalize(vec3(p.x,0.,p.y)-cameraPosition);
     float grazing=pow(max(0.,1.+viewDir.y),2.);
     vec2 upper=p+viewDir.xz*(14./max(.17,-viewDir.y))+slope*(.7+1.4*gust);
     vec2 cloudUV=upper*vec2(.0054,.0081)-uTime*vec2(.0014,-.00028);
     vec4 cirrus=texture2D(uField,cloudUV);
     vec4 wisp=texture2D(uField,cloudUV*2.7+.028*cirrus.ag+vec2(.00043,.00013)*uTime);
     float clouds=smoothstep(.47,.735,cirrus.g*.67+cirrus.a*.09+wisp.g*.21+wisp.b*.06+.33*uRain);
     vec3 sky=mix(vec3(.038,.105,.188),vec3(.218,.341,.466),grazing);
     vec3 vapor=mix(vec3(.42,.52,.603),vec3(.16,.196,.231),uRain);
     float capillary=wavelet.a*.54+wavelet.b*.32+ripple.r*.14-.5;
     sky=mix(sky,vapor,clouds*(.48+.23*wisp.g))*(.71+.46*facet+.45*capillary);
     float ice=0.;
     vec3 sheet=vec3(0.);
     if(uSnow>.0){
       vec2 iceUV=p*.056;
       vec4 still=texture2D(uField,iceUV);
       vec2 cracks=texture2D(uFrost,iceUV+.011*still.ba+.028*bed.ga).rg;
       cracks.x*=smoothstep(.21,.62,still.g+.15*still.a);
       ice=smoothstep(.32,.74,uSnow+.24*shoal+.43*(still.g-.5));
       float frost=smoothstep(.15,.83,still.g*.53+cracks.y*.09+shoal*.27+cracks.x*.25+bed.g*.25);
       sheet=mix(vec3(.159,.287,.36),vec3(.62,.745,.814),frost);
       vec2 fracture=texture2D(uFrost,iceUV*.49+.012*still.ag+.003*bed.ba).rg;
       float rim=texture2D(uFrost,iceUV*.49+.012*still.ag+.003*bed.ba+.002).r;
       float veining=smoothstep(.19,.62,still.g+.15*still.a);
       sheet*=1.-(.19*cracks.x+.46*fracture.x)*veining;
       sheet+=.21*rim*veining+.116*(bed.r-.5)+.052*(bed.a-.5);
       sheet+=vec3(.13,.21,.23)*rock.r;
       slope=mix(slope,(still.ba-.5)*.027,ice);
     }
     vec4 reflection=vec4(0.);
     if(uShine>.0){
       vec4 m=uReflect*vec4(p.x,0.,p.y,1.);
       // Distortion in metres keeps arches legible at every zoom level.
       vec2 uv=(m.xy/max(m.w,.0001))*.5+.5+(slope+vec2(.11,.35)*capillary*(1.-ice))*uDistort*vec2(.215,.47)*(.52+gust+.40*curl);
       reflection=texture2D(uMirror,clamp(uv,.002,.998));
     }
     vec3 mirrorRGB=reflection.rgb*vec3(.819,.874,.907);
     mirrorRGB+=max(vec3(0.),reflection.rgb-.58)*.25;
     vec3 image=sky*(1.-reflection.a)+mirrorRGB;
     float fresnel=pow(clamp(1.+viewDir.y-.49*dot(viewDir.xz,slope),.0,1.),4.);
     float shine=mix(.182+.092*facet+.58*fresnel,.634+.084*facet+.38*fresnel,reflection.a*uShine);
     shine=clamp(shine-.045*uRain-.155*shoal*(1.-grazing),.08,.94)*(1.-.84*ice);
     // Broken glints change with the view, sun path and surface chop.
     float sunAim=smoothstep(.08,1.,dot(viewDir.xz,normalize(uDayLight.xz)));
     vec3 rippleNormal=normalize(vec3(slope.x*.49,1.,slope.y*.56));
     float blaze=max(0.,dot(reflect(viewDir,rippleNormal),uDayLight));
     float facing=abs(dot(normalize(vec2(.44,.9)),slope))+.16*abs(chop.y);
     float footprint=max(length(dFdx(p)),length(dFdy(p)));
     float feather=.025+min(.084,.57*footprint);
     float glitter=smoothstep(.385-.05*sunAim-feather,.402-.05*sunAim+feather,facing);
     float sparkle=glitter*smoothstep(.44,.68,swell.b+.08*wavelet.r)*(.89+.41*gust+1.4*sunAim);
     sparkle+=pow(blaze,420.)*4.8+pow(blaze,78.)*.45+pow(blaze,14.)*.048;
     sparkle*=(1.-.73*clouds)*(1.-.84*reflection.a)*(1.-.86*rock.a);
     float shadow=1.-.68*vCoast.y;
     pool=mix(pool,sheet,ice);
     float exposureWater=(1.-ice)*shadow;
     vec3 froth=vec3(.71,.889,.865)*min(1.,foam*1.36)+vec3(.32,.43,.48)*rings;
     vec3 sunlight=mix(vec3(1.,.74,.44),vec3(.93,.975,1.),smoothstep(.34,.94,uDayLight.y))*sparkle*(1.-uRain*.95);
     diffuseColor.rgb=pool*(1.-shine)*shadow*(1.-.12*uRain)+froth*exposureWater*.47;
     totalEmissiveRadiance+=image*shine*(.68+.32*shadow)+(froth*.16)*exposureWater;
   `:`
     vec2 p=vTerrain.xz;
     vec4 broad=texture2D(uField,p*.0068);
     vec4 small=texture2D(uField,p*.043+vec2(.0,.23));
     vec4 fine=texture2D(uField,p*.132);
     vec4 tracks=texture2D(uSplat,(p+8.+(small.ar-.5)*.64+(broad.rb-.5)*.45)/(uSize+16.));
     float detail=(fine.r-.5)*.86+(small.r-.5)*.75+(small.a-.5)*.28+(broad.r-.5)*.23+(fine.b-.5)*.46;
     float pool=(broad.g-.5)*.95+(broad.a-.5)*.54+(small.g-.5)*.19+(small.a-.5)*.16;
     float cloud=texture2D(uField,p*.006+vec2(-.0014*uTime,.00028*uTime)).g;
     float high=smoothstep(3.,11.,vTerrain.y+pool*2.7+detail);
     float path=smoothstep(.18,.75,tracks.r+.38*detail+.14*pool);
     float coast=1.-smoothstep(.1,1.1,vCoast.x+detail*.36+pool*.4);
     float damage=tracks.a*.72+uSummer*.19+uFall*.30+uSand*.51;
     float dry=clamp(.42+pool*.88+damage+.22*detail,0.,1.);
     vec3 field=mix(vec3(.039,.153,.045),vec3(.294,.384,.078),dry);
     field=mix(field,vec3(.555,.408,.115),clamp((dry-.64)*1.29+uSummer*.27+uFall*.43,0.,1.)*.75);
     field=mix(field,vec3(.055,.185,.092),uHigh*(1.-dry)*.78);
     field=mix(field,mix(vec3(.343,.234,.098),vec3(.802,.61,.296),smoothstep(.12,1.05,.59+pool)),uSand*smoothstep(.7,11.,vCoast.x+pool*4.));
     field=mix(field,vec3(.265,.178,.076),tracks.a*(.42+.27*detail));
     vec3 soil=mix(vec3(.33,.191,.079),vec3(.617,.404,.205),clamp(.63+.62*pool+.12*detail,0.,1.));
     soil*=1.-min(.3,2.25*tracks.b)*(1.-smoothstep(.15,.26,tracks.b));
     vec4 grit=texture2D(uField,p*.39);
     soil*=.9+.20*grit.b;
     soil+=vec3(.18,.15,.12)*smoothstep(.73,.88,grit.r);
     float straw=smoothstep(.35,.76,dry+.3*(grit.a-.5));
     field=mix(field,vec3(.49,.327,.105),straw*.49);
     field*=.84+grit.r*.32;
     float gravel=smoothstep(.71,.89,fine.r+.2*(small.a-.5))*.46;
     soil+=vec3(.39,.31,.241)*gravel;
     field*=mix(uGrassTint,uSunTint,clamp(dry*.81+.42*detail+.19,0.,1.));
     soil*=uTrailTint;
     if(uPetal>0.){
       float scatter=smoothstep(.57,.74,grit.r+.3*(small.b-.5))*smoothstep(.15,.87,tracks.g);
       field=mix(field,vec3(.98,.56,.63),scatter*uPetal*(1.-uFall*.88));
     }
     vec3 ground=mix(field,soil,path*.91);
     ground=mix(ground,vec3(.59,.483,.26),.8*coast);
     ground=mix(ground,vec3(.21,.194,.145)+vec3(.12,.128,.145)*pool,high*.89);
     if(uCrag>.0){
       float bank=vCoast.x+pool*3.2+detail*.74;
       float beach=(1.-smoothstep(2.7,5.9,bank))*(1.-path*.63);
       float damp=1.-smoothstep(.0,1.24,vCoast.x+detail*.2);
       float vein=sin(vTerrain.y*10.+pool*9.+small.r*2.7);
       vec3 strata=vec3(.445,.38,.285)*(.96+.15*vein+.46*detail);
       float stone=smoothstep(1.82,4.2,vTerrain.y+1.2*detail+pool*1.72);
       ground=mix(ground,strata,stone);
       vec3 sand=mix(vec3(.77,.61,.364),vec3(.34,.24,.14),damp);
       sand*=.91+.18*grit.b+.08*sin(bank*6.2+small.b*5.2);
       ground=mix(ground,sand+gravel*.28,beach);
     }else if(uWeald>.0){
       float sward=smoothstep(.32,.68,broad.g+.38*(small.b-.5)+.22*(grit.a-.5));
       float clearing=(1.-tracks.g)*(1.-path)*(1.-coast)*(1.-uFall*.81);
       vec3 clover=mix(vec3(.055,.175,.038),vec3(.346,.439,.092),sward);
       clover+=vec3(.56,.43,.28)*smoothstep(.78,.93,grit.r)*sward;
       ground=mix(ground,clover,clearing*.66);
     }
     // Directional sheen travels with the actual grass tips. Keep the
     // texture coordinates of roots, soil and fallen leaves stationary.
     float gust=windPressure(p,uTime)-.85;
     vec4 grassInk=texture2D(uTurf,p*.155+vec2(.014*small.g,.008*small.a));
     vec4 stray=texture2D(uTurf,mat2(.31,.18,-.18,.31)*p);
     float lawn=(1.-path)*(1.-coast)*(1.-high*.94)*(1.-.84*uSand)*(1.-tracks.g*.62);
     float hair=(grassInk.g-.55)*.95+(stray.r-.51)*.57;
     float hazel=smoothstep(.42,.88,grassInk.r)*smoothstep(.2,.8,small.r);
     vec3 pasture=ground*mix(vec3(.64,.83,1.05),vec3(.99,1.23,.81),smoothstep(.17,.8,small.b));
     float sweep=gust*uBreeze*(1.-uRain*.43);
     pasture*=.98+hair+.21*(small.g-.5)+.24*sweep;
     pasture+=vec3(.12,.115,.029)*hazel*(1.+.98*sweep);
     pasture=mix(pasture,pasture*vec3(1.43,.86,.72),uFall*.81);
     ground=mix(ground,pasture,lawn);
     ${setts}
     float snow=max(uSnow*(1.-.45*path-.22*coast),smoothstep(10.,17.,vTerrain.y+3.*pool)*(.65+.25*uHigh));
     if(uAlpine>.0){
       float ledge=smoothstep(2.5,6.1,vTerrain.y+1.6*pool+.78*detail);
       vec3 slate=vec3(.21,.225,.23)*(.8+.34*small.g+.24*sin(vTerrain.y*8.+6.*pool));
       ground=mix(ground,slate,ledge*.88);
       snow=max(snow,smoothstep(5.41,8.1,vTerrain.y+2.1*pool+.65*detail)*.94);
     }
     ground=mix(ground,vec3(.804,.844,.88)+.22*pool,snow*.94);
     ground*=1.+(.51-.27*snow-.09*path)*detail+.13*pool;
     ${scans?sampleGround:''}
     ${forestFloor}
     // Grass and packed earth give way to a worn entrance. Local grain
     // breaks up the mask so the clearing has no regular perimeter.
     float ritual=vRelicWear+.17*(grit.r-.5)+.22*detail;
     float rubble=smoothstep(.04,.82,ritual)*smoothstep(.0,.32,vRelicWear);
     ground=mix(ground,soil*vec3(.70,.76,.82)*(.76+.35*grit.b+.42*detail),rubble*.83*(1.-snow));
     ground*=1.-.47*smoothstep(.57,1.02,ritual)*rubble;
     ground*=1.-tracks.g*.81;
     ground*=1.-.13*smoothstep(.34,.72,tracks.g+detail*.29);
     ground+=vec3(.094,.06,.02)*smoothstep(.7,.92,grassInk.r)*smoothstep(.24,.56,tracks.g)*(1.-uSnow);
     ground*=1.-.21*smoothstep(.54,.93,cloud)-uRain*(.13+.14*path);
     float wet=0.;
     if(uRain>.04){
      wet=uRain*smoothstep(.22,.62,path*.42+pool+.22-.26*detail)*(1.-high)*(1.-snow);
      // A slanted lattice, jittered impact centres and unequal lifetimes
      // keep droplets off a visible grid. Suppress subpixel rings at distance.
      vec2 cell=mat2(1.11,-.73,.73,1.11)*p;
      vec3 seed=fract(vec3(floor(cell).xyx)*vec3(.1031,.1030,.0973));
      seed+=dot(seed,seed.yzx+33.33);
      vec3 jitter=fract((seed.xxy+seed.yzz)*seed.zyx);
      vec2 radial=fract(cell)-.32-.36*jitter.xy;
      float radius=length(radial);
      float pulse=fract(uTime*(1.44+.59*jitter.y)+jitter.z);
      float line=radius-.30*pulse;
      float ripple=(1.-smoothstep(.0,.037,abs(line)))*(1.-pulse);
      ripple*=1.-smoothstep(.055,.20,fwidth(radius));
      ground=mix(ground,vec3(.135,.185,.21)+.10*cloud,wet*.61)+wet*ripple*.19;
      ${scans?'scanXY=mix(scanXY,scanXY*.32+radial*ripple*sign(line)*1.6,wet);':''}
     }
     ground*=1.-.34*smoothstep(.06,.68,-vTerrain.y);
     diffuseColor.rgb=max(vec3(.003),ground);
   `);
   // Reuse the directional Lambert solve, including real shadows from
   // sails and foliage. No second shadow-map lookup at the glint frequency.
   if(water)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
     #include <lights_fragment_end>
     float litWater=reflectedLight.directDiffuse.g/max(.0001,diffuseColor.g);
     totalEmissiveRadiance+=sunlight*exposureWater*smoothstep(.026,.59,litWater);
   `);
   if(scans)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     normal=normalize(normal+mat3(viewMatrix)*vec3(scanXY.x,0.,scanXY.y));
   `).replace('#include <lights_fragment_end>',`
     #include <lights_fragment_end>
     if(wet>.01){
       vec3 eye=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
       vec3 halfSun=normalize(eye+mat3(viewMatrix)*uDayLight);
       float sky=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
       float sheen=pow(max(0.,dot(halfSun,normal)),42.);
       float exposed=clamp(reflectedLight.directDiffuse.g/max(.001,diffuseColor.g),0.,1.);
       totalEmissiveRadiance+=wet*vec3(.68,.81,.94)*(.12*sky+.17*sheen*exposed);
     }
   `);
 };
 return mat;
}
// The atlas is painted once into a canvas. Each quadrant is a different branch silhouette.
function leafAtlas(){
 const c=document.createElement('canvas'),R=seeded(444);
 c.width=2048;c.height=1536;
 const g=c.getContext('2d');
 function ink(i){let j=i|0;return 'rgb('+j+','+j+','+j+')'}
 function blade(x,y,dx,dy,w,v){
   const s=w/Math.hypot(dx,dy),bx=x+.5*dx,by=y+.5*dy;
   g.fillStyle=ink(v);g.beginPath();g.moveTo(x,y);
   g.quadraticCurveTo(bx-dy*s,by+dx*s,x+dx,y+dy);
   g.quadraticCurveTo(bx+dy*s,by-dx*s,x,y);g.fill();
 }
 function line(x,y,tx,ty,w,light){
   g.strokeStyle=ink(light);g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.stroke();
 }
 g.save();g.beginPath();g.rect(0,0,512,512);g.clip();
 for(let i=0;i<41;i++){
  const a=R()*TAU,r=R()**.52*174,x=256+cos(a)*r,y=256+sin(a)*r*.98,k=116+.04*(256-y)+R()*108;
  if(i<110)line(256,279,x,y,6,137);
  for(let j=0;j<28;j++){
    const u=a+R()*5-2.5,d=R()*55,px=x+cos(u)*d,py=y+sin(u)*d;
    if(j<5)line(x,y,px,py,2.4,k*.9);
    blade(px,py,cos(u)*35,sin(u)*28+9,16+R()*10,k+R()*82-27);
  }
 }
 g.restore();
 g.save();g.translate(512,0);
 // Spruce bough, shaded at the crown shaft and pale at its tips.
 line(256,5,256,500,11,151);
 for(let i=0;i<12;i++)for(let s of [-1,1]){
    let f=(i+.52*R())/13,y=4+f*476,w=(117+R()*127)*(1-f)**.49,
        h=min(476-y,41+f*65+R()*73),v=88+f*71+R()*87;
    line(256,y,256+w*s,y+h,6,v);
    for(let j=0;j<32;j++){
       const t=R(),x=256+w*t*s,b=y+h*t,L=min(500-b,15+R()*57);
       blade(x,b,s*(10+R()*45),L,3+R()*7,v+R()*33);
    }
 }
 for(let i=0;i<90;i++)blade(256,R()*469,54-108*R(),44,14,145+R()*71);
 g.restore();
 g.save();g.translate(0,512);
 line(256,3,256,500,6,136);
 for(let i=1;i<110;i++)for(let s of [-1,1]){
    const f=i/110,k=(sin(Math.PI*f)**.57)*174+28,y=f*436;
    blade(256,y,s*k*(.87+.28*R()),61*(.72+.35*R()),8+R()*12,126+R()*65+f*71);
 }
 g.restore();
 g.save();g.translate(512,512);
 g.fillStyle='#fff';g.fillRect(0,0,200,200);
 // Cleavage planes, seams and grain for the exposed mineral faces.
 const rock=g.createImageData(264,199),noise=seeded(709);
 for(let y=0;y<199;y++)for(let x=0;x<264;x++){
   const k=(y*264+x)*4,b=x*.077+2.7*sin(x*.016+y*.029),f=1.5*sin(b)+.35*sin(.24*x+y*.076);
   const vein=y*.31+x*.091+f*.42+sin(y*.17)*.72;
   const band=cos(vein*.42)+.72*sin(.93*vein+f*.86);
   const v=218+42*(noise()-.5)+band*12+(sin(vein)<-.98?-48:sin(vein)<-.86?19:0);
   rock.data[k]=rock.data[k+1]=rock.data[k+2]=v;rock.data[k+3]=255;
 }
 g.putImageData(rock,751,520);
 g.restore();
 meadowAtlas(g,seeded(610115));
 groveAtlas(g,seeded(897));
 vergeAtlas(g,seeded(871329));
 let tex=new T.CanvasTexture(c);tex.flipY=false;tex.repeat.y=2/3;tex.anisotropy=2;return tex;
}
const UP=[0,1,0];

const add=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
class Patch{
 constructor(){this.xyz=[];this.n=[];this.c=[];this.f=[];this.uv=[];this.ix=[];}
 v(p,n,c,b=0,k=0,u=.61,v=.61){
   this.xyz.push(...p);this.n.push(...n);this.c.push(c.r,c.g,c.b);this.f.push(b,k);this.uv.push(u*.5,v);return this.c.length/3-1;
 }
 quad(i=this.c.length/3-4){this.ix.push(i,i+1,i+2,i,i+2,i+3)}
 card(a,b,c,d,normal,clr,bend,k=1,tex=[.002,.002,.498,.498],g0=.68,g1=1.05,dy=0){
   const [u,v,x,y]=tex,top=clr.clone().multiplyScalar(g1),base=clr.clone().multiplyScalar(g0);
   this.v(a,normal,base,dy*bend,k,u,v);this.v(b,normal,base,dy*bend,k,x,v);
   this.v(c,normal,top,bend,k,x,y);this.v(d,normal,top,bend,k,u,y);this.quad();
 }
 // Tapered logs with shaded fluting.
 trunk(p,q,r,s,ca,cb,count=6,cap=false){
    let axis=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize(),t=new T.Vector3(1,0,0).cross(axis).normalize(),h=axis.clone().cross(t);
    const start=this.c.length/3;
    for(let i=0;i<count;i++){
      let a=TAU*i/count,n=t.clone().multiplyScalar(cos(a)).addScaledVector(h,sin(a)).toArray(),shade=.7+i%2*.3;
      this.v(p.map((m,j)=>m+n[j]*r),n,ca.clone().multiplyScalar(shade));
      this.v(q.map((m,j)=>m+n[j]*s),n,cb.clone().multiplyScalar(shade));
      let j=start+2*i,o=start+2*((i+1)%count);
      this.ix.push(j,o,o+1,j,o+1,j+1);
    }
    if(cap)for(let i=0;i<count;i++){
      let a=TAU*i/count;
      this.v(q.map((m,j)=>m+s*(t.getComponent(j)*cos(a)+h.getComponent(j)*sin(a))),UP,rgb(0xe4b577));
      if(i>=2)this.ix.push(start+2*count,start+2*count+i-1,start+2*count+i);
    }
 }
 finish(compact=false,cliff=false){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
   // Keep world positions at full precision. Local material data can use
   // half floats, preserving bright highlights above 1 and exact plant IDs.
   const local=(data,width)=>{
     if(!compact)return new T.Float32BufferAttribute(data,width);
     const a=new T.Float16BufferAttribute(data.length,width);
     for(let i=0;i<data.length;i++)a.array[i]=T.DataUtils.toHalfFloat(data[i]);
     return a;
   };
   geo.setAttribute('normal',local(this.n,3));
   geo.setAttribute('color',local(this.c,3));
   if(!cliff){
     geo.setAttribute('flora',local(this.f,2));
     geo.setAttribute('uv',local(this.uv,2));
   }
   geo.setIndex(this.ix);
   return geo;
 }
}
// Clusters of leaf fans have curved normals so individual quads don't read at a distance.
function crown(b,R,x,y,z,w,h,color,bend=1,fast=false){
 for(let i=0;i<(fast?4:8);i++){
   let a=i*TAU/(fast?3.9:5.37)+3.*x,dx=cos(a),dz=sin(a),hw=w*(.73+.26*R()),off=w*(i<5?.28:.0),v=y+(i<5?.0:.26)*h;
   const skew=fast?-.37:i<5?-.12:-.61,hh=(i<5?.81:.58)*h;
   const left=add([x,v,z],dx*off-hw*dz,0,dz*off+hw*dx),right=add([x,v,z],dx*off+hw*dz,0,dz*off-hw*dx);
   b.card(add(left,-dx*w*skew,-hh,-dz*w*skew),add(right,-dx*w*skew,-hh,-dz*w*skew),
          add(right,dx*w*skew,hh,dz*w*skew),add(left,dx*w*skew,hh,dz*w*skew),
          [dx*.23,.965,dz*.23],color,bend,1,undefined,i<5?.53:.63,i<5?1.32:1.39,.76);
 }
}
function tree(R,kind,fast,form=0){
 if(kind!=='palm')return woodland(Patch,R,kind,fast,form)
 const b=new Patch(),bark=rgb(0x865834),shadow=rgb(0x492c1c);
 {
   const p=[.1,1.8,0],q=[.34,3.9,.05];
   b.trunk([0,-.19,0],p,.21,.157,shadow,bark,7);
   b.trunk(p,q,.16,.19,bark,rgb(0xb9804e),7);
   // Attach palm fronds to the same bending trunk as the broadleaf trees.
   for(let j=1;j<b.f.length;j+=2)b.f[j]=5;
   for(let i=0;i<(fast?9:13);i++){
     const a=i*2.402,dx=cos(a),dz=sin(a),rise=.33+R()*.46,len=1.84+R()*.45,hw=.55;
     const m=add(q,dx*len*.6,rise,dz*len*.6),t=add(q,dx*len,rise-.6-R()*1.04,dz*len);
     const P=(u,w)=>add(u,w*dz,0,-w*dx),c=rgb(i%2?0x649640:0x7baf49);
     b.card(P(q,-.22),P(q,.22),P(m,hw),P(m,-hw),[dx*.21,1,dz*.21],c,.8,3,[.002,.502,.498,.77],.6,1.04,0);
     b.card(P(m,-hw),P(m,hw),P(t,.29),P(t,-.29),[dx*.67,.69,dz*.67],c,1.42,3,[.002,.77,.498,.998],1.04,.73,.8/1.42);
   }
 }
 return b.finish();
}
function lump(b,R,x,y,z,w,h,color,sides=6,vein=null,part=0,axis=null){
 // Convex, tilted chips. The main break follows one bedding angle across
 // the host stone, while loose chips at the foot take their own orientation.
 const twirl=R()*TAU,d=.52+R()*.45,step=TAU/sides
 const az=axis??twirl,ux=cos(az),uz=sin(az),points=[]
 const ledge=part>=10&&w>.2,polish=!part&&w>.24
 const pivot=[x+.14*w*ux,y+h,z+.14*w*uz]
 const material=part||(polish?14:0)
 for(let i=0;i<sides;i++){
   const a=step*(i+.33*R()),ux1=cos(a),uz1=sin(a)*d
   const radii=.81+.19*R(),cut=.42+R()*.31,f=.34+R()*.27
   const dx=w*radii*(ux1*ux-uz1*uz),dz=w*radii*(ux1*uz+uz1*ux)
   const slope=.89+.17*ux1+.57*(radii-.92)
   const shoulder=ledge?.67+.35*(f-.4):f
   points.push([[x+dx,y-.81*h-.14*w,z+dz],
     [x+dx*.92,y+h*shoulder,z+dz*.92],
     [pivot[0]+dx*cut,y+h*slope,pivot[2]+dz*cut]])
 }
 function face(p,n,c){
   const dx=(p[0]-x)/w,dy=(p[1]-y)/h,dz=(p[2]-z)/w
   const u=.862+.047*(dx+.49*dz-.3*dy),v=.612+.033*(.71*dz+dy-.38*dx)
   return b.v(p,n,c,0,material?material+twirl*.067:0,u,v)
 }
 for(let i=0;i<sides;i++){
   const p=points[i],q=points[(i+1)%sides]
   const n=stoneFacet(p[0],p[1],q[1]),m=stoneFacet(p[1],p[2],q[2])
   const rock=color.clone().multiplyScalar(.89+.41*R())
   const lip=vein&&R()<.37?vein:rock
   const under=rock.clone().multiplyScalar(.24),edge=lip.clone().multiplyScalar(1.13)
   face(p[0],n,under);face(p[1],n,rock);face(q[1],n,rock);face(q[0],n,under);b.quad()
   face(p[1],m,lip);face(p[2],m,edge);face(q[2],m,edge);face(q[1],m,lip);b.quad()
   const cap=stoneFacet(p[2],pivot,q[2])
   const j=face(p[2],cap,edge);face(pivot,cap,color);face(q[2],cap,edge);b.ix.push(j,j+1,j+2)
 }
}
// Branchlets, fruit and foliage share the existing wind and snow pass.
// Each berry has a dark underside and a pale sun-facing facet. Shared ring
// vertices keep the individual fruit legible without dozens of draw calls.
function thicket(b,R,fast){
 const leaf=rgb(0x9aca49),wood=rgb(0x62422c),stem=rgb(0x899635)
 const fruit=[0xdc1735,0xff4a34,0xb70c34,0xf32120],n=fast?5:6
 function berry(p,r,tone){
   const c=rgb(tone),tip=c.clone().lerp(rgb(0xffcd94),.34)
   const top=b.v(add(p,0,r,0),UP,tip,.17,3)
   b.v(add(p,0,-r,0),[0,-1,0],c.clone().multiplyScalar(.23),.17,3)
   const sides=fast?4:6
   for(let j=0;j<sides;j++){
     const a=j*TAU/sides,x=cos(a),z=sin(a)
     b.v(add(p,r*x,0,r*z),[x,.16,z],c,.17,3)
     const u=top+2+j,v=top+2+(j+1)%sides
     b.ix.push(top,v,u,top+1,u,v)
   }
 }
 function spray(p,a,L,c,k=1){
   const x=L*cos(a),z=L*sin(a),h=L*.34
   const j=b.v(p,UP,c.clone().multiplyScalar(.55),.14,k)
   b.v(add(p,x*.46-z*.31,h*.56,z*.46+x*.31),[-.23,.94,.11],c,.31,k)
   b.v(add(p,x,h,z),UP,c.clone().multiplyScalar(1.34),.48,k)
   b.v(add(p,x*.46+z*.31,h*.14,z*.46-x*.31),[.22,.92,-.17],c,.31,k)
   b.quad(j)
 }
 for(let i=0;i<n;i++){
   const a=TAU*i/(n-1)+R()*.23,d=i?.365+R()*.061:0
   const x=cos(a)*d,z=sin(a)*d,y=(i?.282:.441)+R()*.073
   const c=rgb([0x4c8838,0x598f33,0x33763f,0x78a933][i%4])
   const branch=[x,y+.107,z]
   b.trunk([x*.46,-.18,z*.46],branch,.04,.021,wood,stem,4)
   crown(b,R,x,y,z,i?.383:.353,.406,c,.31,fast)
   for(let j=0;j<3;j++){
     const v=a+j*2.094,h=.122+R()*.073
     const p=add(branch,.189*cos(v),h-.109,.189*sin(v))
     if(!fast)b.trunk(branch,p,.014,.009,wood,stem,3)
     spray(p,v+.5,.262,leaf)
     spray(p,v-1.09,.231,c)
     for(let k=0;k<(fast?2:3);k++){
       const t=v+2.094*k
       berry(add(p,.056*cos(t),k===2?.111:.037,.056*sin(t)),.055+R()*.019,fruit[(i+j+k)%4])
     }
   }
   if(!fast){
     const p=add(branch,.131*cos(a),.173,.131*sin(a))
     for(let k=0;k<5;k++)spray(p,k*TAU/5,.089,rgb(0xfff6d7),3)
     berry(add(p,0,.026,0),.037,0xffbd3f)
   }
 }
}

// Both outcrops use a single bedding direction. Sections split along
// tilted planes with a recessed seam, bevelled shoulder and exposed cap.
// Material 10 catches lichen, 12 has iron inclusions, and 13 marks the
// freshly fractured mineral rather than the weathered parent rock.
function outcrop(b,R,iron,fast){
 const colors=iron?[0x344351,0x536278,0x4a4249,0x374156]:[0xb4bdc4,0xcac8c0,0xa0abb8,0x89969f]
 const seams=iron?[0xf57a37,0xc74722,0xe56429]:[0xf8efdd,0xdbe5ec,0xf5ebd4]
 const material=iron?12:10
 function slab(x,z,w,d,h,tilt,accent){
   const angle=tilt+(R()-.5)*.24,dx=cos(angle),dz=sin(angle)
   const main=rgb(colors[Math.floor(4*R())]),vein=rgb(seams[Math.floor(3*R())])
   const shift=iron?.175:.078,cap=iron?.53:.79,split=.43+.19*R()
   const profile=fast?[[1,-.28,.32],[.98,split,.75],[.91,split+.139,1],[.87,.84,.96],[cap,1,1.31]]:
     [[1,-.31,.27],[.98,split-.045,.78],[.91,split,.48],[.96,split+.13,1.13],[.89,.864,.87],[cap,1,1.31]]
   const part=R()*.38
   const corners=fast?[[1,.46],[.28,1],[-1,.68],[-.77,-.84],[.58,-1]]:
     [[1,.47],[.69,1],[-.71,.89],[-1,.54],[-.93,-.75],[-.46,-1],[.61,-.87],[1,-.46]]
   const rings=corners.map(([u,v])=>{
     const chip=R()*.13,fault=.093*(R()-.5)+u*(iron?.12:.071)+v*.032
     return profile.map(([width,height])=>{
       const a=w*(u*(width-chip)+shift*height),c=d*v*(width-chip)
       return [x+dx*a-dz*c,h*(height+fault),z+dz*a+dx*c]
     })
   })
   const point=(p,n,c,layer)=>{
     const u=.862+.047*(p[0]-.48*p[1]),v=.612+.043*(p[2]+.35*p[1])
     return b.v(p,n,c,0,layer+part,u,v)
   }
   const top=profile.length-1,centre=[x+w*dx*shift,h*1.013,z+w*dz*shift]
   for(let j=0;j<rings.length;j++){
     const p=rings[j],q=rings[(j+1)%rings.length]
     const face=main.clone().multiplyScalar(.81+.37*R())
     for(let k=1;k<=top;k++){
       const ore=accent&&(k===top-2||k===top&&j%3===0)
       const layer=ore||iron&&k<top?13:material,col=ore?vein:face
       const low=col.clone().multiplyScalar(profile[k-1][2])
       const high=col.clone().multiplyScalar(profile[k][2])
       const normal=stoneFacet(p[k-1],p[k],q[k])
       point(p[k-1],normal,low,layer);point(p[k],normal,high,layer)
       point(q[k],normal,high,layer);point(q[k-1],normal,low,layer);b.quad()
     }
     const normal=stoneFacet(p[top],centre,q[top])
     const cut=accent&&iron&&(j===0||j===Math.floor(rings.length/2))
     const layer=cut?13:material,lip=(cut?vein:face).clone().multiplyScalar(1.42)
     const i=point(p[top],normal,lip,layer)
     point(centre,normal,cut?vein:main,layer);point(q[top],normal,lip,layer)
     b.ix.push(i,i+1,i+2)
   }
 }
 const blocks=iron?[
   [-.136,-.143,.314,.331,.965,-.36,true],[.281,.118,.254,.321,.681,-.43,true],
   [-.431,.247,.232,.202,.537,-.19,true],[.247,-.442,.222,.187,.432,-.31,false],
   [-.094,.504,.263,.167,.319,-.49,true],[-.506,-.29,.168,.184,.307,-.3,false]
 ]:[
   [-.206,-.146,.412,.311,.827,.19,true],[.362,-.171,.277,.317,.583,.08,false],
   [.17,.349,.378,.251,.409,.22,true],[-.429,.297,.231,.21,.492,.17,false],
   [-.035,-.539,.276,.145,.372,.03,true],[-.65,-.102,.125,.213,.264,.17,false]
 ]
 for(const spec of blocks)slab(...spec)
 // Scree, mica chips and rusted fragments anchor the upright faces. The
 // coarse mesh keeps the same silhouette and drops only the finer gravel.
 for(let i=0;i<(fast?14:26);i++){
   const a=i*2.399,r=.51+.281*R(),w=min(.894-r,.061+.14*R())
   const chip=i%3===0
   const tint=chip?seams[i%2]:colors[i%4]
   lump(b,R,r*cos(a),-.014,r*sin(a),w,w*(.54+R()*.91),rgb(tint),fast?4:5,null,chip?13:material)
 }
}
function deposit(R,kind,fast){
 const b=new Patch()
 if(kind==='food')thicket(b,R,fast)
 else if(kind==='stone'||kind==='iron')outcrop(b,R,kind==='iron',fast)
 else{
   // Untouched gold ore is still used in the illustrated terrain gallery.
   // The live map draws the working gold mine in its own render pass.
   const colors=[0x826b52,0x64554c,0x594a40]
   const count=fast?8:14
   for(let i=0;i<count;i++){
     const a=i*2.4,r=Math.sqrt(i/count),w=(fast?.21:.16)+.31*(1-r)+R()*.16
     const h=w*(.71+.97*R())*(i===0?1.13:1)
     lump(b,R,r*cos(a),-.035,r*sin(a),w,h,rgb(colors[i%3]),fast?5:7,null,11)
   }
   for(let i=0;i<(fast?8:15);i++){
     const a=i*2.4,r=.17+.74*R(),w=(fast?.089:.063)+.072*R(),h=.21+.39*(1-r)+R()*.17
     lump(b,R,r*cos(a),0,r*sin(a),w,h,rgb(i%2?0xd88c19:0xffcf48,1.14),5,null,13)
   }
   for(let i=0;i<(fast?8:25);i++){
     const a=i*2.399,r=.89+R()*.29,w=.034+R()**2*.099,chip=i%5===0
     lump(b,R,r*cos(a),-.012,r*sin(a),w,w*(.48+.65*R()),rgb(chip?0xf9b124:colors[i%3]),4,null,chip?13:10)
   }
 }
 return b.finish()
}
function renderTrees(group,map,nodes,R,mat,roads,fast,sources){
 const sets=new Map(),templates=new Map(),farTrees=new Map(),clusters=[],watch=[],dummy=new T.Object3D();
 const biome=map.biome;
 const pines=({crag:.56,weald:.13,highlands:.78,alpine:1.035,amber:.035,delta:-.5,steppe:.24,sakura:.14})[biome]??.42;
 const all=nodes.slice(),quarries=new Map(),stride=Math.ceil(map.size/8)+8;
 const quarryCell=(x,z)=>Math.floor(x/8)+stride*Math.floor(z/8);
 // Register mines in neighbouring cells, so sapling growth stays a local
 // query even on the largest map.
 for(const n of nodes)if(n.type==='gold'||n.type==='iron'||n.type==='stone'){
   const key=quarryCell(n.x,n.z);
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
     const k=key+i+j*stride;
     if(!quarries.has(k))quarries.set(k,[]);
     quarries.get(k).push(n);
   }
 }
 // Young trees on rocky ground frame the workings without hiding resource seams.
 function growth(x,z){
   let gap=8;
   for(const q of quarries.get(quarryCell(x,z))||[]){
     if(abs(x-q.x)>8||abs(z-q.z)>8)continue;
     gap=min(gap,Math.hypot(x-q.x,z-q.z)-q.r);
   }
   for(const q of map.bases)gap=min(gap,map.layout===2?Math.hypot(x-q.x-3.55,z-q.z-12.25)-4.34:Math.hypot(x-q.x-1,z-q.z-9)-2.4);
   return .5+.5*smooth((gap-1.6)/3.2);
 }
 for(let i=0;i<(fast?248:600)*(map.mapScale||1);i++){
   let a=R()*(map.size+32)-16,z=-1.9-R()*14,side=i%4;
   if(side>1)z=map.size-z;
   let node=side%2?{x:z,z:a}:{x:a,z:z};
   if(abs(node.x-map.river(node.z))>map.half(node.z)+1.4)all.push({...node,type:'wood',amount:1,r:.8+R()*.47});
 }
 function entry(cell,k,node,matrix,col,cut=false){
   // Vary crown habit independently of position and player resource RNG.
   const form=k==='pine'||k==='oak'?Math.floor(1.5+1.48*sin(node.x*1.82+node.z*3.47)):0;
   const variant=k+form,id=cell+'_'+variant;
   if(!sets.has(id)){
     if(!templates.has(variant)){
       const modelSeed=seeded(map.seed^Math.imul(76543,k.charCodeAt(0)+k.length*73));
       templates.set(variant,['oak','pine','palm','stump','cherry','birch'].includes(k)?tree(modelSeed,k,fast,form):deposit(modelSeed,k,fast));
     }
     if(!farTrees.has(variant)&&['pine','oak','birch','cherry'].includes(k)){
       const r=seeded(map.seed^Math.imul(76543,k.charCodeAt(0)+k.length*73));
       farTrees.set(variant,tree(r,k,'far',form));
     }
     sets.set(id,{geo:templates.get(variant),far:farTrees.get(variant),batch:[],cut,k});
   }
   sets.get(id).batch.push({node,matrix,col});
 }
 for(const n of all){
  const {x,z,type,r}=n;
  if(type==='gold'||type==='iron'){
    // Keep the ground mask in sync when a separately drawn mine depletes.
    let open=n.amount>0
    watch.push(()=>{const active=n.amount>0,changed=active!==open;open=active;return changed})
    continue
  }
  const R=seeded(map.seed^Math.imul(Math.round(31*x),1997107)^Math.imul(Math.round(53*z),20091231));
  const y=map.height(x,z),cell=Math.floor(x/32)+Math.floor(z/32)*(Math.ceil(map.size/32)+3);
  const wood=type==='wood',mix=R()+.19*sin(z*.32)+.17*cos(x*.3);
  const k=wood?(biome==='oasis'||biome==='delta'&&mix<.18?'palm':mix<pines?'pine':biome==='sakura'&&mix<.92?'cherry':biome!=='amber'&&R()<.21?'birch':'oak'):type;
  // Outside the board, the rolling ground is tessellated at 3 m.
  // Sink the foot into that coarser slope to avoid floating root flares.
  const skirt=wood&&(x<0||x>map.size||z<0||z>map.size);
  dummy.position.set(x,y-(skirt?.37:.04),z);
  const sapling=wood?growth(x,z):1,span=r*(.4+.6*sapling);
  dummy.rotation.y=R()*TAU;
  // The outer wood is older and taller than the woodlots beside homes.
  let mature=wood?sapling:0,hedge=1;
  if(wood)for(const b of map.bases){
    const dx=abs(x-b.x),dz=abs(z-b.z)
    mature=min(mature,sapling*smooth((max(dx,dz)-23)/9))
    // Keep approaches within view on both sides of the town wall.
    const clearance=min(max(dx-3,abs(dz-22)-2),max(dz-4,abs(dx-21)-2))
    hedge=min(hedge,.69+.31*smooth(clearance/4))
  }
  const spread=wood?.99+.13*sin(x*3.47+z*2.76):1;
  dummy.scale.set(span*spread,sapling*r*(.82+.31*R()),span*(2-spread));
  if(wood){
    dummy.scale.x*=(.98+.10*mature)*hedge;dummy.scale.z*=(.98+.10*mature)*hedge;
    dummy.scale.y*=hedge*(1+.33*mature+.11*sin(z*1.1+x*2.95)+.065*cos(x*.62-z*.28));
  }
  dummy.updateMatrix();
  if(!wood){
    // Fit the base to the local slope without moving the selection centre
    // or tipping tall seams sideways into the next plot. Only Y changes.
    const d=.65*r,e=dummy.matrix.elements
    const sx=(map.height(x+d,z)-map.height(x-d,z))/(2*d)
    const sz=(map.height(x,z+d)-map.height(x,z-d))/(2*d)
    e[1]=sx*e[0]+sz*e[2];e[9]=sx*e[8]+sz*e[10]
  }
  if(wood&&(biome==='alpine'||biome==='steppe')){
    const narrow=biome==='alpine'?.85:.78;
    dummy.scale.x*=narrow;dummy.scale.z*=narrow;
    dummy.scale.y*=biome==='alpine'?1.26:1.13;
    dummy.updateMatrix();
  }
  const tint=R();
  const color=wood?new T.Color().setRGB(.59+.63*tint,.68+.46*tint,.69+.51*R()):new T.Color(1,1,1);
  if(k==='birch')color.setRGB(.91+.42*tint,.88+.27*tint,.71+.23*tint);
  if(k==='cherry')color.setRGB(1+.26*tint,.74+.85*tint,.72+.66*tint);
  if(k==='oak'&&biome==='amber'){
    const autumn=[0xd44119,0xcf6720,0xf5ab33,0xea821a,0xa4341f,0xcac043];
    const c=rgb(autumn[Math.min(5,Math.floor(tint*6))]);
    color.setRGB(c.r/.19,c.g/.35,c.b/.082);
  }else if(wood&&biome==='alpine'){
    color.multiply(new T.Color().setRGB(.63,.91,1.96));
    if(y>4)color.lerp(new T.Color(2.3,1.55,3.8),smooth((y-3.8)/4));
  }else if(wood&&biome==='steppe')color.multiply(new T.Color().setRGB(1.76,.92,.6));
  else if(wood&&biome==='crag')color.multiply(new T.Color().setRGB(.83,.82,1.63));
  else if(wood&&biome==='weald')color.multiply(new T.Color().setRGB(.74,.97,1.07));
  else if(wood&&biome==='delta')color.multiply(new T.Color().setRGB(.73,.88,1.62));
  entry(cell,k,n,dummy.matrix.clone(),color);
  if(k==='oak'||k==='cherry'||k==='birch'){
    let a=R()*TAU
    sources.push({tree:n,y,h:dummy.scale.y*(2.5+.82*R()),dx:span*sin(a)*1.12,dz:span*cos(a)*1.12,seed:R(),petal:k==='cherry'})
  }
  if(wood&&n.id!=null)entry(cell,'stump',n,dummy.matrix.clone(),new T.Color(1,1,1),true);
 }
 for(let {geo,batch,cut,k,far} of sets.values()){
    const mesh=new T.InstancedMesh(geo,mat,batch.length);
    mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false;
    mesh.customDepthMaterial=mat.userData.depth;mesh.castShadow=mesh.receiveShadow=true;mesh.name=k;group.add(mesh);
    clusters.push({mesh,geo,far,close:true});
    let first=true;
    watch.push(()=>{
     let next=0,dirty=first;
     for(let i=0;i<batch.length;i++){
       let v=batch[i],alive=(v.node.amount<=0)===cut;
       if(v.active!==alive){dirty=true;v.active=alive}
       if(alive)next++;
     }
     if(!dirty)return false;
     first=false;mesh.count=next;
     let j=0;
     for(let {node,matrix,col} of batch){
       if((node.amount<=0)!==cut)continue;
       mesh.setMatrixAt(j,matrix);mesh.setColorAt(j++,col);
     }
     mesh.visible=!!next;
     if(next){
       mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
       mesh.geometry=geo;
       mesh.computeBoundingSphere();mesh.boundingSphere.radius+=1.24;
     }
     return true;
    })
 }
 watch.forEach(f=>f());
 const sync=()=>{let changed=false;for(let f of watch)if(f())changed=true;if(changed)roads.refresh()};
 // Use the nearest edge of a cluster and distance hysteresis. Distant
 // canopies keep the same trunks, colour, footprint, wind and snow state.
 sync.frame=focus=>{
   const cam=focus.pano,eye=cam?.position||focus,range=cam?.userData.range||150;
   const near=fast?38:54;
   for(const chunk of clusters){
     const {mesh,geo,far}=chunk,box=mesh.boundingSphere
     if(!mesh.count||!box)continue;
     const dx=eye.x-box.center.x,dz=eye.z-box.center.z
     const d=Math.sqrt(dx*dx+dz*dz)-box.radius
     mesh.visible=!cam||d<range
     if(far&&mesh.visible){
       chunk.close=d<(chunk.close?near+6:near)
       mesh.geometry=chunk.close?geo:far
     }
   }
 };
 // Retain both LODs for the life of the terrain, even when every cluster
 // of a particular species lies beyond the current view.
 mat.addEventListener('dispose',()=>{
   for(const g of farTrees.values())g.dispose()
   for(const g of templates.values())g.dispose()
 });
 return sync;
}
function land(group,map,U,fast,wear){
 const S=map.size,mat=fieldMaterial(U,map),pool=fieldMaterial(U,map,true);
 const nCols=(fast?32:56)*(map.mapScale||1),stream=map.mapScale>5;
 const rows=[],tiles=[],layers=new Set();
 // Keep the banks at their original metre spacing. Only their control points
 // are stored per row. The meadows on either side interpolate to the map edge.
 for(let z=-96;z<=S+96;z+=z<0||z>=S?3:fast?1.5:.75){
   const r=map.river(z),w=map.half(z),a=r-w,b=r+w;
   const shade=map.bridges.reduce((v,t)=>max(v,smooth((3.72-abs(z-t-.6))/1.18)),0);
   rows.push({z,r,w,shade,
     channel:[a-1,a,a+.7,a+2,r,b-2,b-.7,b,b+1],
     bank:[a-1.4,a-.92,a-.6,a-.36,a,a+.4,a+.82,a+1.35,r,
           b-1.35,b-.82,b-.4,b,b+.36,b+.6,b+.92,b+1.4]});
 }
 const columns=2*nCols+83;
 function xAt(row,i,water){
   if(water)return row.channel[i];
   if(i<32)return -96+i*3;
   i-=32;
   if(i<=nCols)return (row.r-row.w-2.2)*i/nCols;
   i-=nCols+1;
   if(i<17)return row.bank[i];
   i-=17;
   if(i<=nCols)return S+(row.r+row.w+2.2-S)*(nCols-i)/nCols;
   return S+3*(i-nCols);
 }
 // Each tile owns its 16-bit indices. Add a one-cell halo while computing
 // normals, then draw only the interior. Adjacent edges match even when
 // their strip has been unloaded and rebuilt in a different order.
 function build({lo,hi,from,to,water}){
   const left=max(0,lo-1),right=min(water?8:columns-1,hi+1);
   const first=max(0,from-1),last=min(rows.length-1,to+1);
   const n=right-left+1,count=(last-first+1)*n,geo=new T.BufferGeometry();
   const attr=(name,k)=>{
     const a=new T.BufferAttribute(new Float32Array(count*k),k);
     geo.setAttribute(name,a);return a;
   };
   const pos=attr('position',3),coast=attr('coast',2),flow=water&&attr('flow',1),soil=attr('relicWear',1);
   for(let j=first;j<=last;j++){
     const row=rows[j],{z,r,w,shade}=row;
     for(let i=left;i<=right;i++){
       const x=xAt(row,i,water),dist=abs(x-r)-w,k=(j-first)*n+i-left;
       pos.setXYZ(k,x,water?0:map.height(x,z),z);
       coast.setXY(k,water?-dist:dist,shade);
       if(water)flow.setX(k,x-r);else soil.setX(k,wear(x,z));
     }
   }
   const index=new Uint16Array((last-first)*(n-1)*6);
   let offset=0;
   function triangles(l,h,start,end){
     for(let j=start;j<end;j++)for(let i=l;i<h;i++){
       const a=(j-first)*n+i-left;
       index[offset++]=a;index[offset++]=a+n;index[offset++]=a+n+1;
       index[offset++]=a;index[offset++]=a+n+1;index[offset++]=a+1;
     }
   }
   triangles(lo,hi,from,to);
   const visible=offset;
   triangles(left,right,first,from);triangles(left,right,to,last);
   triangles(left,lo,from,to);triangles(hi,right,from,to);
   geo.setIndex(new T.BufferAttribute(index,1));geo.computeVertexNormals();
   geo.setIndex(new T.BufferAttribute(index.subarray(0,visible),1));
   const obj=new T.Mesh(geo,water?pool:mat);
   obj.matrixAutoUpdate=false;obj.receiveShadow=true;obj.name=water?'River':'Meadows';
   group.add(obj);layers.add(obj);
   return obj;
 }
 for(let from=0,to;from<rows.length-1;from=to){
   to=from+1;
   while(to+1<rows.length&&rows[to+1].z-rows[from].z<=40)to++;
   build({from,to,lo:0,hi:8,water:true});
   const middle=rows[(from+to)>>1];
   for(let lo=0,hi;lo<columns-1;lo=hi){
     hi=lo+1;
     while(hi<columns-1&&xAt(middle,hi)-xAt(middle,lo)<40)hi++;
     if(!stream){build({from,to,lo,hi});continue}
     let x0=Infinity,x1=-Infinity;
     for(let j=from;j<=to;j++){
       x0=min(x0,xAt(rows[j],lo));x1=max(x1,xAt(rows[j],hi));
     }
     const z0=rows[from].z,z1=rows[to].z;
     tiles.push({from,to,lo,hi,x:(x0+x1)/2,z:(z0+z1)/2,dx:(x1-x0)/2,dz:(z1-z0)/2,
       elevation:x0<0||x1>S||z0<0||z1>S?62:16,mesh:null});
   }
 }
 // The 10× field has 2.4 million vertices in full detail. Project tile
 // bounds into the view, including slope height and a small prefetch band.
 // A larger eviction distance prevents churn while panning at a boundary.
 function prepare(focus,half,top){
   if(!stream)return;
   const c=cos(focus.angle),s=sin(focus.angle),st=sin(focus.tilt),ct=cos(focus.tilt);
   for(const tile of tiles){
     const x=tile.x-focus.x,z=tile.z-focus.z;
     const h=abs(c*x-s*z)-half-abs(c)*tile.dx-abs(s)*tile.dz;
     const v=(abs(s*x+c*z)-abs(s)*tile.dx-abs(c)*tile.dz)*st-top-tile.elevation*abs(ct);
     const gap=max(h,v);
     if(!tile.mesh&&gap<9)tile.mesh=build(tile);
     else if(tile.mesh&&gap>23){
       group.remove(tile.mesh);layers.delete(tile.mesh);tile.mesh.geometry.dispose();tile.mesh=null;
     }
   }
 }
 return {layers,prepare,mat,pool};
}
function grasses(group,map,R,mat,roads,fast,wear){
 const dry=map.biome==='oasis',delta=map.biome==='delta',prairie=map.biome==='steppe';
 const crag=map.biome==='crag',weald=map.biome==='weald';
 const swatch=({crag:[0xa0a762,0xbfb172],weald:[0x74aa42,0xacbf4c],steppe:[0xe6bf6e,0xc6924b],alpine:[0x5c9766,0xa5ad78],amber:[0xac8d44,0xd99037],delta:[0x649b45,0x84a154],sakura:[0x8ebe61,0xb7d26c]})[map.biome]||[0x7ca736,0xb5bf41];
 const cells=Math.ceil(map.size/24),peaks=vents(map),ports=(map.lakes||[]).flatMap(l=>l.berths||[]);
 // A clump can scatter 1.2 m from its centre before blade width and wind.
 const bare=(x,z)=>{
  for(const v of peaks)if((x-v.x)**2+(z-v.z)**2<(v.r+2.4)**2)return true
  return wear(x,z)>.43
 };
 const patches=new Map();
 function patch(ox,oz,R,ground,bank){
   const b=new Patch(),base=b.ix,fine=[],cuts=[0];
   // Patches follow bands of moisture and shade, not a regular distribution.
   // Bake the low foliage into streamed tiles to avoid draw calls per stalk.
   const tufts=[.51,.992,.99,.73],sedge=[.504,1.497,.996,1.004]
   const field=(x,z)=>sin(x*.63+.51*cos(z*.74))+cos(.91*z-.29*x)+.67*sin(.32*x+.47*z)
   function clump(pt,a,w,h,col,tex,bend,lift=.72,tip=1.28){
     const x=cos(a),z=sin(a),dx=x*w,dz=z*w
     if(!fast&&h>.51&&b.ix===fine){
       // Give taller plants a stiff base, then bow the blade above the
       // middle of the stem. Both triangles share the same hinge vertices.
       const [u,v,s,t]=tex,initial=b.xyz.length/3
       for(const y of [0,.54,1]){
         const weight=y*y,shade=col.clone().multiplyScalar(lift+(tip-lift)*y)
         const tilt=.05+.38*y,normal=[-z*tilt,1-.08*y,x*tilt]
         for(const d of [-1,1]){
           const vertex=add(pt,d*dx-.11*z*weight,h*y,d*dz+.11*x*weight)
           b.v(vertex,normal,shade,bend*weight,4,d<0?u:s,v+(t-v)*y)
         }
       }
       for(let i=initial;i<initial+4;i+=2)b.ix.push(i,i+1,i+3,i,i+3,i+2)
       return
     }
     b.card(add(pt,-dx,0,-dz),add(pt,dx,0,dz),add(pt,dx-.11*z,h,dz+.11*x),
       add(pt,-dx-.11*z,h,-dz+.11*x),[-z*.19,.98,x*.19],col,bend,4,tex,lift,tip)
   }
   function fern(p,size){
     const long=.45+R()*.33,n=fast?5:9,phase=R()*TAU
     const tint=rgb(R()<.5?0x9aca59:0x75af54,1.3)
     for(let i=0;i<n;i++){
       const a=i*2.4+phase,x=cos(a),z=sin(a),s=size*(.87+.28*R())
       const len=long*s*(1-i/n*.58),h=(.31+.46*i/n)*s
       const at=(d,u,span)=>add(p,x*d*len-z*span*s,u*h,z*d*len+x*span*s)
       const mid=i>n/2?.9:.73
       b.card(at(0,0,-.116),at(0,0,.116),at(.46,1,.175),at(.46,1,-.175),
         [-x*.41,.9,-z*.41],tint,.21,4,[.003,1.498,.497,1.245],.34,1.18)
       b.card(at(.46,1,-.175),at(.46,1,.175),at(1,mid,.147),at(1,mid,-.147),
         [x*.35,.94,z*.35],tint,.56,4,[.003,1.245,.497,1.003],1.18,1.46,.375)
     }
   }
   if(ground)for(let j=0;j<(fast?134:422);j++){
    const x=ox+R()*24,z=oz+R()*24,shade=roads.value(x,z,1),lane=roads.value(x,z),
          dist=abs(x-map.river(z))-map.half(z);
    if(bare(x,z)||dist<.78||crag&&dist<4.2&&R()<.89||lane>.22||shade>.65||dry&&dist>6&&R()<.8)continue;
    const moisture=field(x,z),lush=smooth((moisture+1.24)/2.75)
    const favoured=shade>.115||dist<2.8
    if(favoured&&!prairie&&!dry&&R()<.36){
      b.ix=j%3?fine:base
      fern([x,map.height(x,z)-.028,z],.7+.55*R())
    }
    const blend=smooth(.6-.33*moisture+R()*.52-.28)
    const c=rgb(dry?0xcfb465:swatch[0]).lerp(rgb(swatch[1]),blend).multiplyScalar(.69+R()*.42)
    const n=2+R()*3+3*lush
    const seed=field(x*.47+19,z*.47-13)
    const flower=!dry&&R()<(weald?.26:.15)*(.25+.32*lush+.81*smooth((seed+1)*.92))
    const spike=seed>.4,fox=sin(x*.32+z*.16)+R()*.41>.16
    const blossom=rgb((map.biome==='sakura'?[0xffcded,0xff85be,0xfff4f1,0xbc93ef]:[0xffcf44,0xfffcf4,0xb79bff,0xd94722])[R()*4|0]);
    for(let k=0;k<n;k++){
      const tx=x+R()*1.7-.85,tz=z+R()*1.7-.85,ty=map.height(tx,tz)-.055;
      if(ty<.45||wear(tx,tz)>.51||roads.value(tx,tz)>.25||abs(tx-map.river(tz))<map.half(tz)+.41)continue;
      let a=R()*TAU,w=.36+R()*.29,h=(.23+R()*.22+.26*lush)*(prairie?1.46:1)
      const p=[tx,ty,tz]
      b.ix=k%3?fine:base
      clump(p,a,w,h,c,R()<.37?tufts:sedge,h*1.34,.34,1.64)
      if(!fast&&lush>.56){
        b.ix=fine
        clump(p,a+1.52,w*.91,h*.82,c,sedge,h*1.16,.41,1.44)
      }
      b.ix=k%3?fine:base
      if(flower&&spike){
        const height=h*.85+.22+R()*.31
        if(k%2===0)for(let side=0;side<2;side++)clump(p,a+side*1.46,.38,height,
            rgb(0xffffff),fox?[1.505,1.497,1.996,1.006]:[1.005,1.497,1.496,1.006],height*1.12,.51,1.44)
      }else if(flower)for(let l=0;l<(fast?2:3);l++){
        const xx=tx+R()*.55-.28,zz=tz+R()*.55-.28,yy=ty+.14+h*.66+R()*.22,f=.044+R()*.052;
        const bend=(yy-ty)*1.25,dx=cos(a+l)*.11,dz=sin(a+l)*.11
        b.card([xx-dx,ty,zz-dz],[xx+dx,ty,zz+dz],[xx+dx,yy,zz+dz],[xx-dx,yy,zz-dz],
          UP,c,bend,4,[.504,.693,.589,.594],.46,1.08);
        b.card([xx-f,yy-.021,zz+f],[xx+f,yy-.018,zz+f],[xx+f,yy+.03,zz-f],[xx-f,yy+.019,zz-f],
          UP,blossom,bend,4,[.505,.587,.589,.504],1,1.22,1);
      }
    }
    if(j%14===0)cuts.push(fine.length)
   }
   b.ix=base
   if(ground)for(let j=0;j<(fast?4:23);j++){
     let x=ox+R()*24,z=oz+R()*24,y=map.height(x,z);
     if(bare(x,z)||y<.3||roads.value(x,z)>.6)continue;
     let w=.09+R()*.23;
     lump(b,R,x,y-.03,z,w,.45*w,rgb(R()<.5?0x968775:0x9c9884),5)
   }
   if(bank)for(let j=0;j<(fast?46:178)*(delta?1.92:1);j++){
    const z=oz+R()*24,s=R()>.5?1:-1,r=map.river(z),w=map.half(z),
     x=r+s*(w+R()*.85-.54),y=map.height(x,z);
    if(map.bridges.some(b=>abs(z-b)<4.2)||ports.some(v=>s===v.side&&abs(z-v.z)<3.8))continue;
    if(R()>=(delta?.2:crag?.86:.55)){
      const k=(.48+R()*.58)*(delta?1.57:1);
      for(let j=0;j<4;j++){
        const p=[x+R()-.5,max(y,-.18)-.04,z+R()-.5],a=j*2.35,dx=.55*cos(a),dz=.55*sin(a);
        b.card(add(p,dx,0,dz),add(p,-dx,0,-dz),add(p,.18-dx,k,-dz),add(p,.18+dx,k,dz),UP,rgb(0x9baa3c),1,4,[.51,.992,.99,.73],.44,1.15);
      }
    }
   }
   // Keep the banks, stones and a sparse layer of every clearing at all
   // distances. Additional clumps append in seeded order to the same draw.
   const first=base.length
   if(!first&&!fine.length)return null;
   cuts.push(fine.length)
   b.ix=base.concat(fine)
   const mesh=new T.Mesh(b.finish(true),mat);
   mesh.name='Reeds & grasses';mesh.receiveShadow=true;
   mesh.castShadow=!fast;mesh.customDepthMaterial=mat.userData.depth;mesh.matrixAutoUpdate=false;
   if(ground)patches.set(mesh,{x:ox+12,z:oz+12,first,cuts})
   group.add(mesh);
   return mesh;
 }
 function detail(focus,half){
   for(const [mesh,v] of patches){
     const level=coverDetail(v.x,v.z,focus,half,fast)
     const cut=v.cuts[Math.round(level*(v.cuts.length-1))]
     mesh.geometry.setDrawRange(0,v.first+cut)
     mesh.castShadow=!fast&&level>.14
   }
 }
 // Retain the original seeded ground cover on the classic board.
 if(cells===6){
   for(let i=0;i<cells*cells;i++)patch(i%cells*24,Math.floor(i/cells)*24,R,true,i%cells===2);
   return detail;
 }
 // The river winds across tile boundaries independently of the meadows.
 for(let j=0;j<cells;j++)patch(0,j*24,R,false,true);
 // Generate fine grass and pebbles only near the camera. Tile-local seeds
 // keep every clump in place after crossing the map and coming back.
 const cache=new Map();
 let lastX=Infinity,lastZ=Infinity;
 function stream(focus){
   if(abs(focus.x-lastX)+abs(focus.z-lastZ)<4)return;
   lastX=focus.x;lastZ=focus.z;
   const radius=fast?66:76;
   for(const [key,mesh] of cache){
     const dx=key%cells*24+12-lastX,dz=Math.floor(key/cells)*24+12-lastZ;
     if(dx*dx+dz*dz<(radius+12)**2)continue;
     if(mesh){patches.delete(mesh);group.remove(mesh);mesh.geometry.dispose()}
     cache.delete(key);
   }
   const cx=Math.floor(lastX/24),cz=Math.floor(lastZ/24);
   for(let j=max(0,cz-4);j<=min(cells-1,cz+4);j++)for(let i=max(0,cx-4);i<=min(cells-1,cx+4);i++){
     const key=i+j*cells,dx=i*24+12-lastX,dz=j*24+12-lastZ;
     if(cache.has(key)||dx*dx+dz*dz>radius*radius)continue;
     cache.set(key,patch(i*24,j*24,seeded(map.seed^Math.imul(key+1,0x9e3779b1)),true,false));
   }
 };
 return (focus,half)=>{
   stream(focus.pano?.position||focus)
   detail(focus,half)
 }
}
export function terrain(scene,map,nodes,fast=false,sites=[],fine=false){
 const wear=siteWear(sites);
 const R=seeded(map.seed),group=new T.Group(),roads=roadMap(map,nodes),atlas=leafAtlas();
 group.name='World';
 const palette={
   crag:[[.87,.88,.68],[1.09,.92,.78],[.55,1.25,1.7],[1.24,1.18,1.2]],
   weald:[[.5,.95,.77],[.93,1.12,.84],[.8,1.04,.83],[.85,.9,.88]],
   amber:[[1.65,.87,.61],[1.32,.81,.72],[1.21,.86,.61],[1.18,.88,.68]],
   alpine:[[.58,.95,1.69],[.66,.86,1.52],[.76,1.14,1.47],[.83,.92,1.24]],
   delta:[[.54,.9,1.54],[.73,.99,1.17],[1.54,1.13,.77],[.81,.77,.71]],
   steppe:[[2.81,1.21,.79],[1.73,1.12,.92],[1.05,.95,.77],[1.25,1.14,.91]],
   sakura:[[.76,1.16,1.24],[.75,1.14,1.14],[.92,1.17,1.38],[1.08,.97,.99]]
 }[map.biome];
 const tint=k=>({value:new T.Vector3(...(palette?.[k]||[1,1,1]))});
 const piers=map.bridges.map(b=>{
   let x0=Infinity,x1=-Infinity;
   for(let j=-12;j<=12;j++){
     let z=b+j*.25;
     x0=min(x0,map.river(z)-map.half(z));x1=max(x1,map.river(z)+map.half(z));
   }
   const w=x1-x0+2.8,n=max(3,Math.round(w/4.7));
   return new T.Vector4(x0-1.4,b,w/n,n);
 });
 const U={uRun:{value:map.biome==='alpine'?1.29:map.biome==='delta'?.75:1},uPiers:{value:piers},uDistort:{value:new T.Vector2()},uGrazing:{value:0},uMirror:{value:null},uReflect:{value:new T.Matrix4()},uShine:{value:0},uTime:{value:0},uBreeze:{value:0},uRain:{value:0},uSummer:{value:0},uSnow:{value:0},uFall:{value:0},
  uSubject:{value:new T.Vector3()},uDayLight:{value:new T.Vector3(-.7,.7,.1)},uLook:{value:new T.Vector2()},uBoats:{value:Array.from({length:8},()=>new T.Vector4())},uSailing:{value:0},
  uGrassTint:tint(0),uSunTint:tint(1),uWaterTint:tint(2),uTrailTint:tint(3),
  uCrag:{value:map.biome==='crag'?1:0},uWeald:{value:map.biome==='weald'?1:0},
  uAlpine:{value:map.biome==='alpine'?1:0},uPetal:{value:map.biome==='sakura'?1:0},
  uSize:{value:map.size},uSand:{value:map.biome==='oasis'?1:0},uHigh:{value:map.biome==='highlands'?1:0},
  uTurf:{value:turf()},uPaving:{value:roads.paved.texture},uBases:{value:roads.paved.bases},
  uStoneFlow:{value:bankFlow(map,fast)},uField:{value:fields()},uSplat:{value:roads.tex},uFrost:{value:frost()}};
 const scans=fast?null:scannedTerrain(U,map.biome,fine);
 const mat=vegetationMaterial(U,atlas);
 const surface=land(group,map,U,fast,wear);
 const sources=[],sync=renderTrees(group,map,nodes,R,mat,roads,fast,sources);
 const leaves=leafFall(group,sources,fast);
 const cover=grasses(group,map,R,mat,roads,fast,wear);
 const customRoads=roadLayer(group,U);
 const clipCliffs=escarpment(group,map,seeded,U,fast,Patch);
 group.add(bridges(map,U));
 scene.add(group);
 const {layers,prepare}=surface;
 const mirrorOrtho=new T.OrthographicCamera(),mirrorLens=new T.PerspectiveCamera(),clear=new T.Color(),drawSize=new T.Vector2();
 // Cache the water strip. Orthographic camera bounds are cropped in its own
 // basis, so a river at the edge of a wide formation costs very little.
 const strip=[];
 let riverLo=Infinity,riverHi=-Infinity;
 for(let z=-96;z<=map.size+96;z+=1.5){
   const x=map.river(z),r=map.half(z);
   riverLo=min(riverLo,x-r);riverHi=max(riverHi,x+r);
   strip.push([x,z,r]);
 }
 const test=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Box3();
 const wakeDistance=new Float32Array(8);
 let mirror,last=-1,ready=false,previous=null;
 return {
  prepare,
  reflect(renderer,scene,camera,focus,half,winter,playerRoads,light){
    const lens=!!camera.isPerspectiveCamera,range=camera.userData.range||150;
    const reflected=lens?mirrorLens:mirrorOrtho;
    if(light)U.uDayLight.value.copy(light);
    if(lens){
      U.uSubject.value.copy(camera.userData.subject);
      // Stream the frustum through the distant shore, including on the largest map.
      prepare({x:camera.position.x,z:camera.position.z,tilt:1.55,angle:0},range,range)
    }else prepare(focus,half,camera.top);
    // Effects can be disabled, in which case tick has no camera focus.
    cover(focus,half);
    clipCliffs(focus);
    sync.frame(focus);
    customRoads.update(playerRoads);
    U.uShine.value=0;
    const now=U.uTime.value;
    const height=lens?range:camera.top,angle=focus.angle,tilt=focus.tilt;
    const sn=sin(angle),cs=cos(angle),st=sin(tilt),ct=cos(tilt);
    U.uGrazing.value=1.-st;
    U.uLook.value.set(-sn*ct,-cs*ct);
    const reach=lens?range:half*abs(cs)+(height+1)*abs(sn)/max(.18,st)+3;
    const at=lens?camera.position.x:focus.x;
    if(at+reach<riverLo||at-reach>riverHi)return;
    if(lens){
      if(fast)return;
      // Do not render a second city when the water lies behind the camera.
      test.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      let water=false;
      for(const [x,z,r] of strip){
        if(abs(camera.position.z-z)>range+2||abs(at-x)>range+r+2)continue;
        bounds.min.set(x-r-1.6,-.3,z-1.15);bounds.max.set(x+r+1.6,.38,z+1.15);
        if(test.intersectsBox(bounds)){water=true;break}
      }
      if(!water)return;
      if(previous?.lens&&now>=previous.t&&now-previous.t<.096&&previous.x===focus.x&&
        previous.z===focus.z&&angle===previous.angle&&tilt===previous.tilt&&half===previous.half&&
        previous.y===camera.position.y&&previous.aspect===camera.aspect){
         U.uShine.value=1;return;
      }
    }
    const delay=(fast?.132:.028)*(winter?3:1);
    // Reprojection uses the saved matrix, including when the game is paused.
    if(!lens&&previous&&!previous.lens&&now>=previous.t&&now-previous.t<delay&&
       abs(focus.x-previous.x)+abs(focus.z-previous.z)<(fast?.39:.018)&&
       abs(angle-previous.angle)+abs(tilt-previous.tilt)<.001&&half===previous.half&&height===previous.height){
      U.uShine.value=1;return;
    }
    if(lens){
      // Mirror a perspective lens at the water plane. An oblique near plane
      // clips submerged geometry without changing the model materials.
      const forward=camera.getWorldDirection(new T.Vector3())
      reflected.copy(camera)
      reflected.position.y=-camera.position.y
      reflected.lookAt(reflected.position.clone().add(forward.setY(-forward.y)))
      reflected.updateMatrixWorld()
      const plane=new T.Plane(new T.Vector3(0,1,0),-.004).applyMatrix4(reflected.matrixWorldInverse)
      const pc=new T.Vector4(...plane.normal.toArray(),plane.constant)
      const corner=new T.Vector4(Math.sign(pc.x),Math.sign(pc.y),1,1).applyMatrix4(reflected.projectionMatrixInverse)
      pc.multiplyScalar(2/pc.dot(corner))
      const q=reflected.projectionMatrix.elements
      q[2]=pc.x;q[6]=pc.y;q[10]=pc.z+1;q[14]=pc.w
      reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert()
      U.uReflect.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
      U.uDistort.value.set(.6/max(9,half),.7/max(6,half/camera.aspect))
    }else{
    let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
    for(const [x,z,r] of strip){
      const vx=(x-focus.x)*cs-(z-focus.z)*sn;
      const vy=((x-focus.x)*sn+(z-focus.z)*cs)*st+.95*ct;
      const dx=r*abs(cs)+1.62,dy=r*abs(sn)*st+1.62;
      if(abs(vx)>half+dx||abs(vy)>height+dy)continue;
      left=min(left,vx-dx);right=max(right,vx+dx);
      bottom=min(bottom,vy-dy);top=max(top,vy+dy);
    }
    if(!Number.isFinite(left))return;
    reflected.copy(camera);
    reflected.position.y=-camera.position.y;
    reflected.lookAt(focus.x,-.95,focus.z);
    reflected.updateMatrixWorld();
    reflected.left=left=max(left,-half)-.85;reflected.right=right=min(right,half)+.85;
    reflected.bottom=bottom=max(bottom,-height)-.85;reflected.top=top=min(top,height)+.85;
    reflected.updateProjectionMatrix();
    // In a reflected ortho camera the Y coordinate increases along every ray.
    // Use it as the depth coordinate, clipping foundations at the waterline
    // without rebuilding each model's shaders with global clipping planes.
    const world=reflected.matrixWorld.elements,proj=reflected.projectionMatrix.elements;
    for(let i=0;i<16;i+=4)proj[i+2]=world[i+1]/19;
    proj[14]-=1.0003;
    reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert();
    U.uReflect.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
    U.uDistort.value.set(1/(right-left),1/(top-bottom));
    }
    renderer.getDrawingBufferSize(drawSize);
    const n=fast?352:drawSize.x>2950?1536:drawSize.x>2050?1344:896;
    if(!mirror){
      const hdr=!fast&&renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear');
      mirror=new T.WebGLRenderTarget(n,n,{type:hdr?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
      mirror.texture.name='River reflections';
    }else if(mirror.width!==n)mirror.setSize(n,n);
    const bg=scene.background,shadows=renderer.shadowMap.enabled,alpha=renderer.getClearAlpha(),target=renderer.getRenderTarget();
    renderer.getClearColor(clear);
    scene.background=null;renderer.setClearColor(0,0);
    renderer.shadowMap.enabled=false;
    for(const obj of layers)obj.visible=false;
    try{
      renderer.setRenderTarget(mirror);
      renderer.render(scene,reflected);
    }finally{
      renderer.setRenderTarget(target);
      for(const obj of layers)obj.visible=true;
      renderer.shadowMap.enabled=shadows;
      renderer.setClearColor(clear,alpha);
      scene.background=bg;
    }
    U.uMirror.value=mirror.texture;U.uShine.value=1;
    previous={lens,y:camera.position.y,aspect:camera.aspect,t:now,x:focus.x,z:focus.z,tilt,angle,half,height};
  },
  tick(t,wind,rain,season,things,focus=null,half=0){
    leaves(t,wind,season,focus,half);
    const ease=ready?1-Math.exp(-max(.001,t-U.uTime.value)*.54):1;
    U.uShine.value=0;
    U.uTime.value=t;U.uBreeze.value=wind;U.uRain.value=rain;
    U.uSnow.value+=((season==='Winter'?1:0)-U.uSnow.value)*ease;
    scans?.tick(season==='Winter'||U.uSnow.value>.04);
    U.uSummer.value+=((season==='Summer'?1:0)-U.uSummer.value)*ease;
    U.uFall.value+=((season==='Autumn'?1:0)-U.uFall.value)*ease;
    let sailing=0;
    if(things&&season!=='Winter')for(const v of things){
      if(v.kind!=='u'||v.action!=='walk'||!items[v.def]?.ship)continue;
      // A fleet on the other side of a big map must not consume the
      // eight hull slots when a boat passes directly under the camera.
      const distance=focus?(v.x-focus.x)**2+(v.z-focus.z)**2:0;
      if(sailing===8&&distance>=wakeDistance[7])continue;
      let slot=min(sailing,7);
      while(slot>0&&distance<wakeDistance[slot-1]){
        wakeDistance[slot]=wakeDistance[slot-1];
        U.uBoats.value[slot].copy(U.uBoats.value[slot-1]);
        slot--;
      }
      wakeDistance[slot]=distance;
      U.uBoats.value[slot].set(v.x,v.z,sin(v.angle),cos(v.angle));
      sailing=min(sailing+1,8);
    }
    U.uSailing.value=sailing;
    if(t-last>.3||t<last){last=t;sync();roads.expansion(things);U.uStoneFlow.value.userData.update(things)}
    ready=true;
  },
  dispose(){
    customRoads.dispose();scans?.dispose();mirror?.dispose();scene.remove(group);
    let all=new Set([surface.mat,surface.pool,roads.tex,U.uPaving.value,U.uTurf.value,U.uField.value,U.uFrost.value,U.uStoneFlow.value,atlas]);
    group.traverse(o=>{if(o.isMesh){all.add(o.geometry);all.add(o.material);if(o.isInstancedMesh)all.add(o)}});
    for(let o of all)o.dispose();
  }
 };
}
export {tree,deposit,leafAtlas,vegetationMaterial};
