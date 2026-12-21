import {orderKit,orderCoat,orderHead,orderSleeve} from './knight-art.js'
import {rangedFamily} from './ranged.js'
import {royalHead,royalPlate,royalShoulder,royalCuff,royalBlade,obsidianShield} from './royal-art.js'
import {harness,rangedCap,warBow,sling,arbalest,aimStock,windSling,bracer} from './ranged-kit.js'
import {civicKit,civicHead} from './cityGuard.js'
import * as T from 'three';
import {isVikingFigure,norseKit,norseHead,norseMantle,norseArms,norseMotion} from './vikingModels.js';
import { vehicle } from './vehicle.js';
import { fieldKit, serviceCap, firearm, industrialVehicle, motorTick } from './industrial.js';

// A single indexed mesh for each figure, with an independent articulated skeleton.
// Coordinates used by the sculpting functions are metres in the rig's resting pose.
const cache=new Map(), tintCache=new Map(), primitiveCache=new Map();
const sides=[-1,1], pi=Math.PI, yAxis=new T.Vector3(0,1,0);
const oak=0x87512c,hide=0x66371f,boot=0x382727,coal=0x201c22,brass=0xe0a44c,gold=0xffd675,linen=0xffeed0,ivory=0xfff6dc,steel=0x8898ab,iron=0x415065,silver=0xc6d4e4;
const mix=(c,k)=>new T.Color(c).multiplyScalar(k);
// One common texture sheet and gloss map for all soldiers, mounts and vehicles.
// The top sheet carries twill, steel, wood and hide. The extension adds
// hand-overlapped scale, painted planks, embossed trim and chain mail. It
// remains a single atlas and each articulated soldier draws in one pass.
function finishes(siege=false,extended=false){
 // Work in the original 256 × 128 UV lanes at either resolution. Each
 // sample is evaluated analytically, including the sub-thread highlights.
 const scale=globalThis.fineScans?4:1,w=256*scale,lane=128*scale,h=extended?8*lane:4*lane;
 const pixels=new Uint8ClampedArray(w*h*4),gloss=new Uint8Array(w*h);
 const reflectance=[24,217,46,57,195,57,130,148],relief=[.002,.0008,.001,.0012,.0038,.0011,.002,.0032];
 let seed=8772;
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296-.5}
 for(let iy=0;iy<h;iy++){
  const y=iy/scale,band=y>>7,r=y%128,row=noise(),b=r*pi/64;
  for(let ix=0;ix<w;ix++){
   const x=ix/scale,i=iy*w+ix,a=x*pi/128,n=noise();
   let v=224+21*n;
   switch(band){
    case 0:{
     const crease=Math.sin(a*6+.67*Math.sin(2*b+a*3));
     v+=19*crease-15*crease**4+11*Math.sin(x*1.6)+7*Math.sin(r*2.7)+9*Math.sin((x+y)*.96)+5*row;
     const weave=Math.min((r+x)%32,(r-x+256)%32);
     v+=weave<1?-47:weave<2?24:7*Math.sin(weave*pi/32);
     v-=21*Math.exp(-((r-12)**2)*.07)+22*Math.exp(-((r-116)**2)*.07);
     if(((r|0)===14||(r|0)===114)&&x%8<5)v+=27;
     if(scale>1){
      // Alternating twill ridges with a twist in each visible thread.
      const cross=((x+r)&3)<2;
      v+=cross?13*Math.sin(256*a+.55*Math.sin(64*b)):11*Math.sin(128*b+.44*Math.cos(128*a));
     }
     break;
    }
    case 1:
     v+=13*Math.cos(a*4+b)+5*Math.sin(2*b)+16*row;
     const scratch=(x*.12+r*.83+Math.sin(.19*x))%19;
     if(scratch<.8&&Math.cos(a*2.2+b)>0)v+=scratch<.39?-34:18;
     if(noise()>.489)v-=54;
     if(Math.sin(x*.17+r*.59)>.987&&Math.cos(a*2+b*4)>.16)v+=19;
     if(scale>1)v+=6*Math.cos(165*b+.92*Math.sin(a*4))+3*Math.sin(101*b+6*a);
     break;
    case 2:{
     const grain=19*a+2.67*Math.sin(b*.69+a*3)+.19*Math.sin(b*4+a*9);
     v+=19*Math.sin(grain)+9*Math.sin(3*grain)+8*Math.sin(a*6)+16*n;
     if(scale>1)v+=8*Math.sin(grain*12+.7*Math.sin(b*23));
     break;
    }
    case 3:{
     const pores=Math.sin(a*13+1.6*Math.cos(9*b))+.52*Math.cos(23*b+3*Math.sin(a*7));
     v+=6*Math.sin(a*5+b*2)+7*Math.sin(3*b+2*a)+9*n-17*Math.max(0,pores);
     if(scale>1)v-=19*Math.max(0,Math.sin(163*a-4*pores)+Math.sin(122*b+3*pores)-1.05);
     break;
    }
    case 4:{
     // Alternate the seams of adjoining rows. The lip is a bright bevel
     // sitting above a dark gap, with a scratched and domed scale centre.
     const j=Math.floor(r/15),u=(x+8*(j%2))%16-8;
     const f=r%15-7*Math.pow(Math.abs(u)/8,1.56);
     const d=(f+15)%15;
     v=145+84*Math.max(0,1-Math.abs(u+2)/10)+n*28+14*Math.sin(j+a*1.5);
     if(d<1.6)v=255;else if(d>12.6)v=63+39*n;else v-=d*3;
     if(Math.abs(u)<1&&f>3&&f<10)v+=35;
     if(scale>1)v+=d<.5?-58:d>1.3&&d<2?27:6*Math.cos(6.6*f+u*.88);
     break;
    }
    case 5:{
     v=211+21*Math.sin(a*23+b*.15)+19*Math.sin(17*a-.25*Math.sin(2*b))+14*Math.sin(a*6+b*.42)+42*n;
     if(x%32<2)v-=62;
     else if(x%32<3)v+=31;
     if(scale>1)v+=9*Math.sin(a*251+1.3*Math.sin(a*17+b*.7));
     const nick=(x*.48+.63*r+3*Math.sin(a+2*b))%17;
     if(nick<1&&Math.sin(a*3+2*b)>.41)v+=nick<.4?60:-74;
     break;
    }
    case 6:{
     const u=x%32-16,curve=32*Math.sin(pi*u/16),d=Math.abs(Math.abs(r-64)-Math.abs(curve));
     v+=d<4?39:d<9?-94:r<21||r>107?-81:18*n;
     if(r<17||r>111)v+=57;
     if(scale>1&&d<5)v+=18*Math.cos(4.2*d);
     break;
    }
    case 7:{
     const u=(x+8*(Math.floor(r/8)%2))%16-8,d=Math.hypot(u,(r%8-4)*1.6);
     v=d<3.6?82:Math.abs(d-5.3)<1.9?187+45*Math.cos(.4*u+(r%8)*.46):114;
     if(scale>1)v+=Math.abs(d-4.3)<.34?33:Math.abs(d-6.73)<.31?-27:0;
     v+=26*n;break;
    }
   }
   pixels[4*i]=v;pixels[4*i+1]=v;pixels[4*i+2]=v;pixels[4*i+3]=255;
   const shine=reflectance[band]+19*n;
   gloss[i]=scale===1?shine:Math.min(255,Math.max(0,shine+(v-212)*(band===0?.12:.29)));
   if(siege&&band===2){
    // Along-grain boards with a rubbed arris, forged straps and domed nails.
    const end=Math.min(x,256-1/scale-x),edge=Math.min(r,128-1/scale-r);
    const knot=Math.hypot((x-92)*.26,r-81);
    const fibre=r+.82*Math.sin(x*.074+r*.17)+6*Math.exp(-knot*.092)*Math.cos(knot*.17);
    let light=224+16*Math.sin(fibre*.66)+21*Math.sin(fibre*1.94)+24*n+16*row;
    if(knot<8)light-=64-17*Math.sin(knot*3);
    if(edge<6)light+=edge<2?-78:28;
    if(scale>1)light+=10*Math.sin(fibre*6.4+.5*Math.sin(3*a));
    if(end<3||(end|0)===11)light*=.58;
    if(end>=4&&end<11){
     const dx=end-7,dy=edge-32;
     light=dx< -2?159:dx>=3?55:82+30*n;
     if(dx*dx+dy*dy*.034<7)light=182-25*dx-4*dy;
     gloss[i]=209;
     pixels[4*i]=light*.55;pixels[4*i+1]=light;pixels[4*i+2]=light*1.87;
    }else pixels.fill(light,i*4,i*4+3);
   }
  }
 }
 function map(bytes,mode){
  const t=new T.DataTexture(bytes,w,h,mode);
  t.anisotropy=scale;
  t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;return t;
 }
 const m=new T.MeshPhongMaterial({vertexColors:true,shininess:33,specular:0x77756f,
  map:map(new Uint8Array(pixels.buffer),T.RGBAFormat),specularMap:map(gloss,T.RedFormat)});
 // One shared emboss map for the entire army. Mail rings and scales have a
 // much steeper relief than the brushed grain on a polished breastplate.
 const emboss=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x),band=Math.floor(y/lane);
  const depth=relief[band]*(scale>1?1.52:1);
  const dx=(pixels[4*(y*w+(x+1)%w)]-pixels[4*(y*w+(x+w-1)%w)])*depth;
  const dy=(pixels[(y+1)%lane?i+4*w:i]-pixels[y%lane?i-4*w:i])*depth;
  const d=127/Math.sqrt(1+dx*dx+dy*dy);
  emboss[i]=128-d*dx;emboss[i+1]=128-d*dy;emboss[i+2]=128+d;emboss[i+3]=255;
 }
 m.normalMap=map(emboss,T.RGBAFormat);
 m.onBeforeCompile=shader=>{
  // Use world-space reflections so the skyline slides across curved plates
  // as the camera or the fighter turns. Cloth and hides stay matte.
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float plate=smoothstep(.35,.86,specularStrength);
   vec3 eye=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
   vec3 reflected=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
   float skyline=smoothstep(-.075,.14,reflected.y);
   float sheen=pow(max(0.,1.-abs(dot(eye,normal))),2.6);
   float streak=1.-smoothstep(.0,.11,abs(reflected.y-.195));
   vec3 sky=mix(vec3(.24,.175,.115),vec3(.39,.63,.94),skyline);
   sky+=vec3(.79,.81,.97)*(streak*.64+.56*sheen);
   outgoingLight=mix(outgoingLight,outgoingLight*(.51+.31*skyline)+sky*diffuseColor.rgb*.48,plate);
   outgoingLight+=diffuseColor.rgb*sheen*.099;
   #include <opaque_fragment>`);
 };
 m.color.setRGB(1.134,1.134,1.134);return m;
}
// Galleries and Canvas previews can precede a match of a different quality.
// The vehicle and soldier materials share the same textures and GPU uploads.
const atlases=new Map();
function surfaceFor(vehicle=false,siege=false){
 const key=(globalThis.fineScans?4:0)+(siege?2:vehicle?1:0);
 if(!atlases.has(key)){
  let m;
  if(vehicle&&!siege){
   const main=surfaceFor();
   m=main.clone();m.onBeforeCompile=main.onBeforeCompile;
  }else m=finishes(siege,!siege);
  if(vehicle)m.side=T.DoubleSide;
  atlases.set(key,m);
 }
 return atlases.get(key);
}
function band(c){
 if(typeof c==='string'||c.isColor)return 0;
 if(c===oak||c===0x875032||c===0x865024||c===0x734127)return 2;
 if(c===gold||c===brass||c===0xad743c||c===0xebbb61)return 1;
 if(c===linen||c===ivory||c===0xbfa877||c===0x797553)return 0;
 const r=c>>16,b=c&255;
 return Math.abs(r-b)<42?1:3;
}
function plankUV(g,u){
 // Locate the rectangular box faces in each batched part. Cylinder rims,
 // sails and banners keep their original UVs. No extra meshes or draws.
 const p=g.attributes.position,c=g.attributes.color,index=g.index.array;
 const a=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
 for(let i=0;i<index.length;i+=6){
  const j=index[i];
  if(index[i+1]!==j+2||index[i+2]!==j+1||index[i+3]!==j+2||index[i+4]!==j+3||index[i+5]!==j+1)continue;
  if(c.getX(j)<1.55*c.getY(j)||c.getY(j)<2*c.getZ(j)||c.getZ(j)<.009)continue;
  a.fromBufferAttribute(p,j);
  const width=v.fromBufferAttribute(p,j+1).sub(a).length(),height=w.fromBufferAttribute(p,j+2).sub(a).length();
  if(Math.max(width,height)<.54||Math.abs(v.dot(w))>.001)continue;
  for(let n=0;n<4;n++){
   const x=n&1,y=n>>1;
   u[2*(j+n)]=.002+.996*(width>height?x:y);
   u[2*(j+n)+1]=.501+.248*(width>height?y:x);
  }
 }
}
// A carriage can be previewed in two eras. Share its vertex/index buffers,
// but keep the plank and general vehicle atlas coordinates independent.
const vehicleLayouts=[new WeakMap(),new WeakMap()];
function weatherVehicle(model,siege,boat,seed){
 const finish=surfaceFor(true,siege),layout=vehicleLayouts[siege?1:0];
 model.traverse(o=>{
  if(!o.isMesh)return;
  const original=o.geometry;
  if(!layout.has(original)){
   const g=new T.BufferGeometry();
   for(const name in original.attributes)g.setAttribute(name,original.attributes[name]);
   g.setIndex(original.index);g.boundingSphere=original.boundingSphere;
   const {position:p,color:c}=g.attributes,u=[];
   for(let i=0;i<p.count;i++){
    const r=c.getX(i),v=c.getY(i),b=c.getZ(i),lane=r>v*1.45&&v>b*2?2:Math.abs(r-b)<.14&&Math.abs(v-b)<.12?1:0;
    u.push(p.getX(i)*.56+p.getZ(i)*.62,(lane+.5+.40*Math.sin(p.getY(i)*3.1+p.getZ(i)*.42))*(siege?.25:.125));
   }
   if(siege)plankUV(g,u);
   g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
   layout.set(original,g);
  }
  o.geometry=layout.get(original);
  o.material=finish;
 });
 if(!boat)carriageMotion(model.userData,model.children[0],seed);
 return model;
}
// Motion stays in the chassis frame, leaving root placement, shafts, wheel
// travel and the projectile release phase in the original rig's control.
function carriageMotion(driver,chassis,seed,wheels){
 const animate=driver.tick;
 driver.tick=(time,state,phase=0,travel)=>{
  animate(time,state,phase,travel);
  if(wheels&&travel!=null)wheels.rotation.x=(travel*2.85/wheels.position.y)%(2*pi);
  const roll=state==='walk'?((travel??time)+seed)*6.92:0;
  const kick=state==='attack'?Math.sin(phase*23)*Math.exp(-phase*8):0;
  chassis.rotation.x=.007*Math.sin(roll)+.003*Math.sin(roll*2.7)-.034*kick;
  chassis.rotation.z=.005*Math.sin(roll*.73)+.003*Math.sin(roll*1.9);
 }
}
function sculpt(){
 const pts=[],norm=[],col=[],bones=[],ids=[],joint=[],idx=[],uv=[];
 let active=0,offsetY=0,offsetZ=0,laneOverride=-1;
 function finishAs(n){laneOverride=n}
 const vec=new T.Vector3(),nrm=new T.Vector3(),q=new T.Quaternion(),m=new T.Matrix4(),mn=new T.Matrix3(),temp=new T.Vector3(),ang=new T.Euler();
 function pivot(name,parent,x,y,z){
  active=joint.length;
  joint.push({name,parent,x,y:y+offsetY,z:z+offsetZ});
 }
 function use(name){active=joint.findIndex(j=>j.name===name)}
 function offset(y,z=0){offsetY=y;offsetZ=z}
 function add(g,c,x,y,z,w,h,d,rot){
  const first=pts.length/3,a=g.attributes.position,b=g.attributes.normal,u=g.attributes.uv,lane=laneOverride<0?band(c):laneOverride;
  const reps=Math.max(1,Math.round((g.isBoxGeometry?Math.max(w,d):w*3.4)*1.5));
  if(!c.isColor&&!tintCache.has(c))tintCache.set(c,new T.Color(c));
  const color=c.isColor?c:tintCache.get(c);
  if(rot?.isQuaternion)q.copy(rot);else if(rot)q.setFromEuler(ang.set(...rot));else q.identity();
  m.compose(vec.set(x,y+offsetY,z+offsetZ),q,nrm.set(w,h,d));mn.getNormalMatrix(m);
  for(let i=0;i<a.count;i++){
   vec.fromBufferAttribute(a,i).applyMatrix4(m);nrm.fromBufferAttribute(b,i).applyMatrix3(mn).normalize();
   pts.push(vec.x,vec.y,vec.z);norm.push(nrm.x,nrm.y,nrm.z);
   uv.push(u.getX(i)*(lane===4||lane===7?2.5:reps)+.019*x,(lane+.069+.862*u.getY(i))*.125);
   const v=.95+.17*nrm.y+.11*a.getY(i);
   col.push(color.r*v,color.g*v,color.b*v);
   bones.push(active,0,0,0);ids.push(1,0,0,0);
  }
  for(const i of g.index.array)idx.push(i+first);
 }
 const cube=new T.BoxGeometry();
 function box(c,x,y,z,w,h,d,r){add(cube,c,x,y,z,w,h,d,r)}
 function egg(c,x,y,z,w,h,d,r,n=9){
  const key='e'+n;
  if(!primitiveCache.has(key))primitiveCache.set(key,new T.SphereGeometry(.5,n,Math.max(3,Math.floor(n*.62))));
  add(primitiveCache.get(key),c,x,y,z,w,h,d,r);
 }
 function tube(c,x,y,z,rt,rb,h,n=9,r,depth=1){
  const radius=Math.max(rt,rb),t=Math.round(100*rt/radius),b=Math.round(100*rb/radius),key=n+'|'+t+'|'+b;
  if(!primitiveCache.has(key))primitiveCache.set(key,new T.CylinderGeometry(t*.01,b*.01,1,n));
  add(primitiveCache.get(key),c,x,y,z,radius,h,radius*depth,r);
 }
 function rod(c,start,end,ra,rb=ra,n=7,endJoint){
  const [x,y,z]=start,[u,v,w]=end;
  const first=pts.length;
  temp.set(u-x,v-y,w-z);const len=temp.length();
  q.setFromUnitVectors(yAxis,temp.normalize());
  tube(c,(x+u)*.5,(y+v)*.5,(z+w)*.5,rb,ra,len,n,q);
  if(endJoint){
   // A bowstring connects two moving joints. Bind each end cap separately.
   const endBone=joint.findIndex(j=>j.name===endJoint);
   for(let i=first;i<pts.length;i+=3){
    if((pts[i]-x)*temp.x+(pts[i+1]-y-offsetY)*temp.y+(pts[i+2]-z-offsetZ)*temp.z>len*.5)bones[i/3*4]=endBone;
   }
  }
 }
 // The same mesh carries both faces of each thin cloth or embossed metal panel.
 function panel(c,points){
  const rgb=c.isColor?c:new T.Color(c),lane=laneOverride<0?band(c):laneOverride;
  const a=points[0],b=points[1],d=points[2];
  vec.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  temp.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);
  nrm.crossVectors(vec,temp).normalize();
  for(const sign of sides){
   const start=pts.length/3,shade=.97+.1*nrm.y*sign;
   for(const [x,y,z,anchor] of points){
    pts.push(x,y+offsetY,z+offsetZ);norm.push(nrm.x*sign,nrm.y*sign,nrm.z*sign);
    uv.push(x+z*.713,(lane+.5+.405*Math.sin(y*2.36+z*.13))*.125);
    col.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);
    bones.push(anchor?joint.findIndex(j=>j.name===anchor):active,0,0,0);
    ids.push(1,0,0,0);
   }
   for(let j=2;j<points.length;j++)idx.push(start,start+j-(sign>0?1:0),start+j-(sign>0?0:1));
  }
 }
 // Indexed shells follow cross sections from low to high. Half-widths,
 // fore/aft radii and centres vary independently to fit the body beneath.
 function shell(c,rows,N=16,flutes=0,depth=0,hem=false){
  const rgb=c.isColor?c:new T.Color(c),lane=laneOverride<0?band(c):laneOverride;
  const start=pts.length/3,step=2*pi/N;
  function point(j,a){
   const [y,rx,rz,x=0,z=0]=rows[j],amp=1+depth*Math.cos(a*flutes);
   return [x+rx*amp*Math.sin(a),y,z+rz*amp*Math.cos(a)];
  }
  for(let j=0;j<rows.length;j++)for(let i=0;i<=N;i++){
   const a=step*i,p=point(j,a);
   const v=point(j,a-.023),w=point(j,a+.023),l=point(Math.max(0,j-1),a),h=point(Math.min(j+1,rows.length-1),a);
   vec.set(w[0]-v[0],0,w[2]-v[2]);
   temp.set(h[0]-l[0],h[1]-l[1],h[2]-l[2]);
   nrm.crossVectors(vec,temp).normalize();
   pts.push(p[0],p[1]+offsetY,p[2]+offsetZ);
   norm.push(nrm.x,nrm.y,nrm.z);
   uv.push(i/N*(lane===7?2.5:1),(lane+.062+.876*j/(rows.length-1))*.125);
   const tone=.95+.182*nrm.y+.064*Math.cos(a*flutes);
   col.push(rgb.r*tone,rgb.g*tone,rgb.b*tone);
   if(hem){
    const influence=Math.max(0,Math.min(.86,(.89-p[1])*3.45));
    bones.push(active,joint.findIndex(j=>j.name===(p[0]>.0001?'leg1':'leg-1')),0,0);
    ids.push(1-influence,influence,0,0);
   }else{bones.push(active,0,0,0);ids.push(1,0,0,0)}
   if(i&&j){const t=start+j*(N+1)+i;idx.push(t-N-2,t-N-1,t,t-N-2,t,t-1)}
  }
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [name,arr,width] of [['position',pts,3],['normal',norm,3],['color',col,3],['skinWeight',ids,4],['uv',uv,2]])
   g.setAttribute(name,new T.Float32BufferAttribute(arr,width));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
  g.setIndex(idx);g.computeBoundingSphere();g.boundingSphere.radius*=1.33;
  return {g,joint};
 }
 return {pivot,use,offset,box,egg,tube,rod,panel,shell,finishAs,finish};
}
function kit(item,era,nation,color,gear,gem,female){
 const n=item.n,role=item.m?.Role||'',icon=item.i||'';
 const hero=role==='hero',civ=item.s==='civilians'||/herder|militia/.test(role),healer=/Medic/.test(n),priest=/Priest/.test(n),drummer=/drum|field band/i.test(n),horn=/horn|skald/i.test(n);
 const ox=icon==='ox',camel=icon==='camel',elephant=icon==='elephant';
 const service=era>=7&&item.s==='warriors';
 const horse=!(ox||camel||elephant)&&(item.rideOverride??(/cav/.test(role)||icon==='horse'||service&&/Lancer|Dragoon/.test(n)));
 const mount=ox||camel||elephant||horse;
 const east=/Egypt|Persia|Caliphate|India/.test(nation)||/Mamluk|Desert|Immortal|Camel/.test(n);
 const north=/Vikings|Rus|Ukraine/.test(nation)||/Hall-guard|Skerry|maiden|Skald|Sea raider/.test(n);
 const sahel=/Sahel/.test(n),greek=/Hellenic|hoplite|Iberian|caetratus/i.test(n);
 const roman=greek||(!north&&!east&&!sahel&&era===1);
 const noble=gear>=2||hero||item.s==='unique'||/guard|knight|retinue|officer|plumed|centurion/i.test(n);
 const family=rangedFamily(item);
 const gun=family?family==='rifle'||family==='gun':service?!/Lancer/.test(n):/gunpowder/.test(role)||/gunner|arquebus|dragoon|line infantry|musketeer|grenadier guard/i.test(n)||icon==='musket';
 const bow=family?!gun:!gun&&(icon==='bow'||/horse archer|camel archer/i.test(n)), cross=family?family==='crossbow':bow&&/crossbow/i.test(n);
 const spear=!gun&&!bow&&!civ&&(icon==='spear'||elephant||/lanc|hussar|hoplite|horseman|rider|knight|spear|Gendarme|Clibanarius|Cataphract|Mamluk|Velites|Equites|Immortal|pikeman|scutatus/i.test(n));
 const heavy=!service&&(gear>=2&&!civ&&!gun&&!bow||/heavy|shock|hero/.test(role)||/Legionary|Comitatenses|hoplite|Druzhina|guard|knight|halberd|pikeman|spearman|brigandine|Shield/.test(n));
 const banner=/Banner sergeant/.test(n);
 const royal=n==='Sovereign'||n==='Landed lord',western=!east&&!north&&!sahel&&!roman,medieval=western&&era>=2&&era<=5;
 const shield=royal||!(service||gun||bow||civ||drummer||horn||banner||/shock|musician/.test(role)||/flail|berserk|halberd|axe|pikeman|bombs|duellist|elephant|caetratus|Landsknecht/i.test(n));
 const skin=sahel?0x97512d:east?0xc27a49:north?0xe9ad76:0xe8a36a;
 const hair=sahel||east?0x2d1f1b:north?0x8e4523:0x5e3421;
 const metal=gear===3?0xf9cd7d:gear===2?0x9aafc9:greek||/Praetorian|Cloaked centurion/.test(n)?brass:steel;
 const paddedBow=item.artKey==='rangedBow';
 const cloth=paddedBow?(nation==='France'?0x2257b2:0xb92236):healer||priest?linen:sahel?0x41497d:color;
 return {loose:!!item.loose,paddedBow,n,role,era,nation,gear,gem,female,service,royal,western,medieval,hero,civ,healer,priest,drummer,horn,ox,camel,elephant,horse,mount,east,north,sahel,greek,roman,noble,gun,bow,cross,spear,heavy,banner,shield,skin,hair,metal,cloth,color,dark:mix(color,.42)};
}
// One folded sheet covers the breast and both quarters. Each rib describes
// its widest point, the hem below it and the high seam over the back.
function caparison(b,k){
 const {panel,rod,egg,box}=b,{color,dark}=k;
 const ribs=[
  [0,.974,.705,0,1.42,.939],
  [.226,.895,.806,.186,1.436,.86],
  [.332,.767,.768,.276,1.453,.707],
  [.397,.664,.804,.25,1.507,.573],
  [.409,.458,.696,.24,1.55,.381],
  [.402,.251,.817,.22,1.581,.225],
  [.416,.166,.791,.208,1.591,.155],
  [.396,-.095,.862,.224,1.585,-.125],
  [.409,-.236,.77,.234,1.602,-.276],
  [.413,-.48,.65,.225,1.59,-.501],
  [.404,-.702,.761,.202,1.551,-.676],
  [.344,-.798,.721,.226,1.51,-.738],
  [.221,-.922,.784,.151,1.445,-.876],
  [0,-.979,.716,0,1.435,-.92]
 ];
 const bright=mix(color,1.34),shade=mix(color,.75);
 for(const side of sides){
  const at=(i,t)=>{
   const [x,z,y]=ribs[i];
   return [side*x*(1+.155*(1-t)),y+(1.317-y)*t,z*(1+.046*(1-t))];
  };
  const top=i=>[side*ribs[i][3],ribs[i][4],ribs[i][5]];
  const ridge=i=>[0,ribs[i][4]+.058,ribs[i][5]];
  for(let i=0;i<ribs.length-1;i++){
   const j=i+1,c=i===5||i===7?dark:i===1||i===10?shade:i%2?color:bright;
   const band=(a,t,d)=>panel(a,[at(i,t),at(j,t),at(j,d),at(i,d)]);
   band(dark,0,.052);band(gold,.052,.123);band(shade,.123,.192);
   band(brass,.192,.212);band(c,.212,.945);band(shade,.945,.968);band(gold,.968,1);
   // Rhombus embroidery stays inside the hem even where it slopes.
   const stitch=(u,t)=>{
    const a=at(i,t),d=at(j,t);
    return [side*.004+a[0]*(1-u)+u*d[0],a[1]*(1-u)+u*d[1],a[2]*(1-u)+u*d[2]+.005*Math.sign(a[2])];
   };
   for(let q=0;q<3;q++){
    const u=(q+.5)/3;
    panel(ivory,[stitch(u-.079,.156),stitch(u,.128),stitch(u+.079,.156),stitch(u,.184)]);
   }
   panel(c,[at(i,1),at(j,1),top(j),top(i)]);
   panel(i%2?shade:color,[top(i),top(j),ridge(j),ridge(i)]);
   if(i===2||i===5||i===7||i===10){
    const seam=(v,t)=>{
     const a=at(i,t),q=at(j,t);
     return [a[0]*(1-v)+v*q[0]+side*.008,a[1]*(1-v)+v*q[1],a[2]*(1-v)+v*q[2]];
    };
    panel(gold,[seam(.29,.196),seam(.54,.196),seam(.54,1),seam(.29,1)]);
   }
  }
  // White charges stay outside the cloth as the skirt flares over each leg.
  for(const z of [-.48,.455]){
   const w=z>0?.18:.207;
   armsOfHouse(b,k,(u,v)=>[side*(.452-.022*v),1.065+.199*v,z+u*w],dark);
   armsOfHouse(b,k,(u,v)=>[side*(.457-.022*v),1.079+.193*v,z+u*w],ivory);
  }
  // Double leather breast collar with gilded settings.
  const path=[[0,1.176,1.012],[side*.222,1.275,.926],[side*.354,1.368,.75],[side*.34,1.426,.524]];
  for(let j=1;j<path.length;j++){
   rod(boot,path[j-1],path[j],.041,.039,6);
   egg(brass,...path[j],.091,.091,.092,null,6);
  }
  // Stitched saddle rolls, with the stirrup leathers tucked beneath the knee.
  rod(hide,[side*.253,1.606,-.344],[side*.398,1.34,-.151],.052,.041);
  rod(boot,[side*.395,1.342,-.151],[side*.458,1.043,.05],.031,.02);
  egg(gold,side*.4,1.346,-.15,.067,.067,.079,null,6);
  for(const dz of [-.416,.162]){
   const a=[0,1.718,dz],c=[side*.227,1.653,dz+.018],d=[side*.319,1.521,dz+.012];
   rod(hide,a,c,.057,.063);rod(hide,c,d,.063,.045);
   rod(brass,[0,1.759,dz],[side*.228,1.702,dz+.018],.022,.025,6);
   egg(gold,side*.223,1.689,dz+.022,.071,.074,.072,null,6);
  }
 }
 egg(boot,0,1.608,-.116,.591,.166,.709,null,10);
 box(hide,0,1.645,-.132,.405,.071,.403);
 egg(brass,0,1.18,1.015,.181,.196,.083,null,9);
 egg(dark,0,1.18,1.053,.127,.144,.04,null,8);
 box(gold,0,1.18,1.076,.084,.093,.017,[0,0,pi/4]);
}
// Move the neck plates and brow with the horse's head. The reins alone are
// skinned between this bone and the saddle, keeping the bit connected.
function chanfron(b,k,fur,mane){
 const {egg,rod,panel,tube}=b,{color,dark}=k;
 rod(fur,[0,1.243,.508],[0,1.661,.705],.316,.206,9);
 rod(fur,[0,1.638,.691],[0,1.914,.865],.21,.139,9);
 rod(mane,[0,1.536,.332],[0,2.025,.812],.106,.094,8);
 egg(fur,0,1.89,.967,.399,.436,.553,[-.48,0,0],10);
 rod(fur,[0,1.901,.998],[0,1.557,1.315],.191,.125,10);
 egg(mane,0,1.528,1.343,.297,.224,.266,[-.48,0,0],9);
 rod(boot,[0,1.704,1.183],[0,1.596,1.283],.164,.147,10);
 rod(brass,[0,1.672,1.224],[0,1.643,1.249],.165,.163,10);
 for(const side of sides){
  // Overlapping neck lames with raised gold beading on the crest.
  const neck=(t,u,w=0)=>[side*(.315-.158*t+.025*Math.sin(pi*t)-.105*(u-.5)**2+w),1.525+.54*t-.313*u,.345+.457*t+(.554-.277*t)*u];
  for(let j=0;j<4;j++){
   const t=j/4,f=t+.25;
   for(let i=0;i<2;i++){
    const u=i*.5,v=u+.5;
    panel(i?iron:steel,[neck(t,u),neck(t,v),neck(f,v),neck(f,u)]);
    panel(j%2?brass:gold,[neck(t,u,.005),neck(t,v,.005),neck(t+.037,v,.005),neck(t+.037,u,.005)]);
   }
   const center=h=>[0,1.212+.54*h,.94+.18*h];
   panel(iron,[neck(t,1),neck(f,1),center(f),center(t)]);
   panel(dark,[neck(t,0),neck(f,0),[0,2.09-(1-f)*.535,.73-(1-f)*.46],[0,2.09-(1-t)*.535,.73-(1-t)*.46]]);
   panel(gold,[neck(t,0,.005),neck(f,0,.005),neck(f,.041,.005),neck(t,.041,.005)]);
   egg(brass,...neck(t+.092,.135,.009),.023,.035,.038,null,5);
  }
  const cheek=side*.19;
  rod(fur,[side*.102,2.004,.923],[side*.157,2.25,.857],.064,.006,7);
  panel(hide,[[side*.142,2.069,.961],[side*.093,2.065,.962],[side*.156,2.214,.885]]);
  egg(boot,cheek,1.907,1.07,.05,.077,.095,null,7);
  egg(coal,side*.207,1.911,1.073,.033,.052,.073,null,7);
  egg(ivory,side*.219,1.925,1.094,.009,.014,.017,null,4);
  egg(coal,side*.093,1.559,1.431,.063,.039,.049,[.48,side*.5,0],6);
  const bit=[side*.167,1.599,1.263];
  rod(boot,[side*.171,2.047,.925],[side*.216,1.85,.981],.025);
  rod(hide,[side*.216,1.85,.981],bit,.028);
  const loop=[side*.331,1.602,.852];
  rod(boot,bit,loop,.013,.013,5);
  rod(boot,loop,[side*.248,1.656,.17],.013,.014,5,'beast');
  egg(gold,...bit,.058,.113,.109,null,6);
  egg(boot,side*.194,1.6,1.263,.026,.06,.062,null,5);
  // Tapered ridged face plate, flared above the eye.
  const edge=[[.159,2.007,.878],[.182,1.99,1.104],[.097,1.894,1.204],[.072,1.71,1.341]];
  const ridge=[[0,2.15,.92],[0,2.095,1.133],[0,1.95,1.263],[0,1.721,1.394]];
  for(let j=0;j<3;j++){
   const a=edge[j],q=edge[j+1],e=[side*a[0],a[1],a[2]],f=[side*q[0],q[1],q[2]];
   panel(j===0?color:side>0?steel:silver,[e,ridge[j],ridge[j+1],f]);
   rod(brass,e,f,.016,.013,5);
   if(side>0)rod(gold,ridge[j],ridge[j+1],.017,.014,5);
  }
 }
 egg(brass,0,2.019,1.202,.113,.129,.072,[-.58,0,0],7);
 egg(color,0,2.036,1.227,.079,.087,.054,[-.58,0,0],7);
 if(!(k.bow||k.gun||k.loose)){
  tube(brass,0,2.134,.981,.037,.048,.12,8);
  b.pivot('horseCrest','muzzle',0,2.175,.981);
  for(let i=-2;i<=2;i++){
   const feather=(t,u)=>[i*.073*t+u,2.175+(.234-.037*Math.abs(i))*Math.sin(t*2.72)-.56*Math.abs(u),.979-.368*t*t];
   for(let j=0;j<5;j++){
    const a=j*.2,f=a+.2,w=t=>.006+.04*Math.sin(pi*t);
    for(const s of sides)panel(i?mix(color,s===1?1.26:.81):ivory,[feather(a,0),feather(a,s*w(a)),feather(f,s*w(f)),feather(f,0)]);
   }
  }
 }
}
function fourLegs(b,k){
 const {pivot,egg,rod,box,tube}=b,{elephant,ox,camel,horse,heavy,noble,color,dark}=k;
 const fur=elephant?0x807d76:ox?0x9a5430:camel?0xd9aa67:noble?0xe7d6ba:heavy?0x593426:0x9f5533;
 const mane=elephant?0x716b64:camel?0x734127:ox?0xd4b284:0x322528;
 const rootHeight=elephant?1.54:camel?1.4:ox?.95:1.15;
 const x=elephant?.46:ox?.25:.207,z=elephant?.77:camel?.6:.51;
 const saddle=elephant?2.36:camel?1.99:ox?1.44:1.6;
 pivot('beast',null,0,rootHeight,0);
 egg(fur,0,rootHeight,0,elephant?1.54:ox?.86:.72,elephant?1.7:camel?.8:ox?.96:.92,elephant?2.68:1.85,null,12);
 if(camel)egg(fur,0,1.77,-.15,.62,.75,.98,[.25,0,0]);
 if(!elephant)egg(fur,0,rootHeight+.04,-.5,.74,.85,.82);
 for(const side of sides){
  for(const fore of sides){
   const limb='animal'+side+'x'+fore,y=rootHeight+.035,h=elephant?.21:ox?.114:.096;
   const a=[x*side,y,z*fore],mid=[x*side,y*.49,(z+(horse?fore>0?.18:.213:.04))*fore],foot=[x*side,.125,z*fore];
   pivot(limb,'beast',...a);
   egg(fur,...a,h*2.35,h*4.6,h*3.3);
   rod(fur,a,mid,h*1.35,h*.86,horse?7:9);
   pivot(limb+'k',limb,...mid);
   rod(fur,mid,foot,h*.9,h*.66);
   if(horse){
    egg(fur,...mid,.174,.209,.191,null,7);
    const shin=t=>[x*side,mid[1]+(foot[1]-mid[1])*t,mid[2]+(foot[2]-mid[2])*t];
    rod(iron,mid,shin(.59),.095,.079,7);
    rod(brass,mid,shin(.117),.1,.097,7);
    rod(brass,shin(.54),shin(.61),.086,.081,7);
    pivot('hoof'+side+'x'+fore,limb+'k',...foot);
    tube(boot,x*side,.084,z*fore+.019,.075,.096,.131,8,[-.171,0,0],1.27);
    tube(coal,x*side,.025,z*fore+.026,.098,.101,.038,8,null,1.245);
    egg(mane,x*side,.159,z*fore,.153,.161,.151,null,7);
   }else{
    rod(elephant?0xa9a08c:!camel?boot:mane,[foot[0],.02,foot[2]+.025],[foot[0],.18,foot[2]],h*1.01,h*.75);
    if(ox)tube(noble?iron:linen,x*side,.225,z*fore,.078,.073,.105,7);
   }
  }
 }
 b.use('beast');
 if(horse){
  caparison(b,k);
  // No rider covers the stirrups. Keep the bronze irons suspended below the leathers.
  if(k.loose)for(const d of sides){
    const x=d*.46
    rod(hide,[x,1.05,.05],[x,.973,.036],.021)
    for(const z of [-1,1])rod(brass,[x,.982,.036],[x,.829,.036+z*.084],.014)
    box(brass,x,.826,.036,.082,.022,.184)
  }
 }
 else if(ox){
  box(oak,0,1.32,.42,1.43,.125,.18);
  for(const side of sides){
   box(iron,side*.54,1.32,.42,.12,.134,.2);
   rod(hide,[side*.38,1.37,.42],[side*.24,.67,.5],.045);
  }
  for(let i=-1;i<=1;i++)rod(oak,[i*.16,1.48,-1.02],[i*.16,1.48,.3],.1);
  box(color,0,1.592,-.35,.61,.038,.39);box(gold,0,1.615,-.35,.1,.016,.39);
 }else{
  const w=elephant?1.38:.73,h=saddle-.055;
  box(boot,0,h,-.135,w,.18,elephant?1.38:.9);
  box(color,0,h+.026,-.49,w+.064,.115,.319);box(gold,0,h-.031,-.59,w+.069,.039,.135);
  for(const side of sides){
   const drop=elephant?.77:.51,sz=elephant?1.43:1.02;
   box(color,side*w*.467,h-drop*.5,-.13,.071,drop,sz,[0,0,side*.09]);
   box(gold,side*w*.502,h-drop+.046,-.13,.082,.056,sz,[0,0,side*.09]);
   box(brass,side*w*.537,h-drop*.46,-.41,.061,drop*.33,drop*.33,[pi/4,0,0]);
   rod(hide,[side*.18,h+.08,.19],[side*w*.5,h-.45,.11],.032);
   rod(fur,[side*x,rootHeight+.28,.5],[side*.15,rootHeight+.43,.6],.085);
   if(!elephant){
    rod(hide,[side*.312,rootHeight+.211,.521],[side*.205,rootHeight+.029,.797],.047);
    rod(hide,[side*.205,rootHeight+.029,.797],[0,rootHeight+.009,.899],.047);
    egg(gold,side*.205,rootHeight+.029,.817,.083,.086,.084,null,6);
   }
   if(elephant){
    box(oak,side*.55,h+.14,-.095,.12,.24,1.18);box(gold,side*.55,h+.28,-.095,.14,.045,1.18);
    for(const z1 of [-.69,.5])tube(brass,side*.55,h+.14,z1,.062,.07,.45);
   }
  }
  if(elephant)box(oak,0,h+.14,-.67,1.21,.23,.1);
  else egg(brass,0,rootHeight+.009,.912,.125,.139,.064,null,7);
 }
 const tailZ=elephant?-1.24:horse?-.946:-.82;
 pivot('tail','beast',0,rootHeight+.18,tailZ);
 if(horse){
  for(let i=-1;i<=1;i++){
   const h=i?0x2d2424:mane,a=[i*.052,1.12,-1.167],c=[i*.067,.612,-1.221];
   rod(h,[i*.019,1.346,tailZ],a,.042,.071,6);
   rod(h,a,c,.071,.061,6);
   rod(h,c,[i*.084,.31+.072*i,-1.113+.062*i],.061,.003,6);
  }
 }else{
  rod(mane,[0,rootHeight+.18,tailZ],[0,rootHeight-.53,tailZ-.32],.061,ox?.02:.085);
  rod(mane,[0,rootHeight-.52,tailZ-.32],[0,rootHeight-.78,tailZ-.27],.09,.028);
 }
 pivot('muzzle','beast',0,rootHeight+.18,z);
 if(horse)chanfron(b,k,fur,mane);
 else if(elephant){
  egg(fur,0,1.89,1.04,1.2,1.25,1.25,null,12);
  for(const s of sides){
   egg(mane,s*.59,1.73,1.05,.46,1.03,.82,[0,-s*.55,0]);
   rod(ivory,[s*.22,1.5,1.43],[s*.38,1.32,1.89],.1,.066);
   rod(ivory,[s*.38,1.32,1.89],[s*.39,1.55,2.24],.068,.002);
   egg(coal,s*.33,1.92,1.535,.092,.094,.084);
   rod(gold,[s*.57,2.02,1.15],[s*.35,2.2,1.49],.04);
  }
  egg(color,0,2.3,1.22,.96,.53,.9);box(gold,0,2.1,1.666,.2,.2,.05,[0,0,pi/4]);
  pivot('trunk','muzzle',0,1.85,1.49);
  rod(fur,[0,1.82,1.45],[0,.77,1.67],.248,.135,11);
  rod(mane,[0,.78,1.67],[0,.52,1.96],.137,.105,11);
  rod(fur,[0,.52,1.96],[0,.72,2.14],.11,.087);
 }else{
  const y=camel?2.18:ox?1.07:1.84;
  if(camel){
   rod(fur,[0,1.4,.51],[0,1.54,1.04],.32,.188,10);
   rod(fur,[0,1.5,1.03],[0,2.18,.92],.195,.132,10);
  }else{
   rod(fur,[0,rootHeight,.45],[0,y,.82],.346,.186,11);
   if(!ox)rod(mane,[0,1.58,.36],[0,y+.105,.8],.125,.105,8);
  }
  const dh=ox?.38:camel?.155:.345;
  egg(fur,0,y,.91,ox?.58:.429,ox?.59:.491,.57,[-.48,0,0],10);
  rod(fur,[0,y+.03,.93],[0,y-dh,1.26],.205,.132,10);
  egg(ox?0xcc8f76:camel?fur:mane,0,y-dh,1.27,.316,.242,.292,[-.45,0,0]);
  rod(noble?brass:hide,[0,y-dh*.72,1.15],[0,y-dh*.83,1.185],.17,.169,9);
  for(const s of sides){
   rod(fur,[s*.107,y+.12,.896],[s*.175,y+.359,.826],.076,.007);
   egg(coal,s*(ox?.241:.179),y+.015,1.049,.058,.061,.084);
   if(ox){
    rod(ivory,[s*.21,y+.14,.878],[s*.505,y+.21,.96],.084,.055);
    rod(ivory,[s*.5,y+.21,.96],[s*.622,y+.41,1.035],.058,.01);
   }else{
    rod(hide,[s*.14,y+.192,.826],[s*.151,y-dh*.68,1.132],.025);
    rod(hide,[s*.151,y-dh*.68,1.132],[s*.23,saddle+.125,.19],.015);
    egg(brass,s*.165,y-dh*.68,1.132,.056,.076,.087);
   }
  }
  if(heavy&&!ox){
   egg(color,0,y+.156,.96,.418,.275,.384,[-.33,0,0]);
   rod(brass,[0,y+.22,1.087],[0,y-.103,1.25],.057,.029);
  }
 }
 return saddle-.775;
}
function outfit(b,k){
 const {pivot,egg,tube,rod,box}=b;
 const {n,role,cloth,color,dark,hero,noble,heavy,mount,bow,gun,era,skin,metal,civ,north,east,greek,roman,priest,healer}=k;
 const robe=priest||healer||role==='musician',draped=!k.service&&(hero||noble||north||heavy&&!bow&&era<=3);
 const livery=!k.paddedBow&&!k.royal&&k.medieval&&era<=4&&!civ&&!robe&&!mount&&!hero&&!gun&&!k.drummer&&!k.horn;
 pivot('waist',mount?'beast':null,0,.81,0);
 for(const s of sides){
  const upper='leg'+s,f=s<0?.052:-.052;
  const hip=[s*.1,.811,f*.4],knee=[s*(mount?.439:.134),mount?.626:.448,mount?.224:f],foot=[s*(mount?.463:.157),mount?.321:.115,mount?.14:f];
  const hose=k.obsidian?0x12131a:roman?skin:civ?0x77583e:heavy?iron:dark;
  pivot(upper,'waist',...hip);rod(hose,hip,knee,.102,.083,8);
  pivot('shin'+s,upper,...knee);
  egg(heavy?metal:hose,...knee,.178,.184,.174,null,7);
  rod(roman&&!heavy?skin:heavy?metal:boot,knee,foot,.09,.064,8);
  rod(heavy?brass:hide,knee,[knee[0],knee[1]-.065,knee[2]-.01],.099,.098,8);
  const [x,y,z]=foot;
  b.shell(boot,[[y-.044,.071,.077,x,z+.003],[y+.033,.074,.08,x,z],[y+.067,.081,.083,x,z],[y+.103,.073,.079,x,z]],10);
  if(heavy){
   const h=knee[1],u=knee[0],v=knee[2];
   b.shell(k.obsidian?0x141720:iron,[[h-.082,.087,.085,u,v],[h-.016,.111,.111,u,v+.012],[h+.047,.094,.1,u,v+.006]],12,5,.052);
   egg(metal,u,h,v+.088,.146,.126,.112,[-.12,0,0],9);
   for(const a of sides)egg(brass,u+.093*a,h-.01,v+.053,.031,.034,.034,null,5);
  }
  if(!mount)pivot('foot'+s,'shin'+s,...foot);
  // A welted, shaped boot. Bind straps to the leg and sole to the ankle.
  if(heavy&&!roman)b.shell(boot,[[y-.092,.085,.141,x,z+.062],[y-.061,.084,.144,x,z+.061],[y+.008,.069,.089,x,z+.014],[y+.046,.061,.066,x,z]],12);
  else egg(boot,x,y-.042,z+.057,.168,.135,.316,[-.085,s*.105,0],10);
  tube(coal,x,y-.093,z+.066,.084,.085,.036,10,[0,s*.105,0],1.74);
  tube(hide,x,y-.072,z+.066,.083,.086,.009,10,[0,s*.105,0],1.72);
  if(heavy&&!roman){
   // Flexible overlapping sabaton plates above the sole.
   const toe=(t,u)=>[x+(.09-.026*t*t)*Math.sin(u),y+.058-.084*t-.048*(1-Math.cos(u)),z-.006+t*(.226-.038*(1-Math.cos(u)))];
   for(let j=0;j<4;j++)for(let u=-2;u<2;u++){
    const a=u*.653,v=a+.653,t=j/4,f=t+.25;
    b.panel(j%2||k.obsidian?metal:steel,[toe(t,a),toe(t,v),toe(f,v),toe(f,a)]);
    b.panel(j===3?brass:k.obsidian?0x171820:iron,[toe(f-.038,a),toe(f-.038,v),toe(f,v),toe(f,a)].map(([x,y,z])=>[x,y+.003,z]));
   }
  }
  if(!mount){
   b.use('shin'+s);
   tube(hide,x,y+.077,z,.079,.081,.027,9,[0,0,s*.094]);
   box(brass,x+s*.036,y+.079,z+.071,.029,.026,.008,[0,.44*s,0]);
   for(const side of sides){
    rod(heavy?iron:0x98603c,[x+side*.046,y+.104,z+.057],[x-side*.039,y+.219,z+.076],.009,.008,4);
   }
   if(heavy){
    const p=(a,h,d)=>[x+a,y+h,z+d];
    for(const side of sides)b.panel(mix(metal,side===1?1.14:.88),[p(0,.27,.112),p(side*.074,.255,.064),p(side*.059,.098,.054),p(0,.113,.09)]);
    egg(brass,x,y+.241,z+.112,.019,.019,.013,null,5);
   }
   b.use('foot'+s);
  }
  if(mount){
   rod(iron,[x,.687,.02],[x,y-.103,z+.02],.017);
   box(brass,x,y-.116,z+.026,.188,.034,.075);
  }
 }
 b.use('waist');
 if(k.order)return orderCoat(b,k)
 const skirtTop=.955,skirtBottom=k.paddedBow?.479:mount?.769:k.obsidian?.661:k.service?.716:k.viking==='volur'?.51:robe?.225:east||era===6?.479:.625;
 if(k.paddedBow)b.finishAs(7);
 else if(heavy&&!gun&&!k.obsidian)b.finishAs(roman||east?4:7);
 const skirtWidth=mount?.29:robe?.298:.246;
 b.shell(k.paddedBow?steel:k.obsidian?0x12131b:heavy&&!gun?(roman||east?brass:steel):cloth,[
  [skirtBottom,skirtWidth,.76*skirtWidth],[skirtBottom+.035,skirtWidth*.988,.74*skirtWidth],
  [(skirtTop+skirtBottom)*.5,skirtWidth*.92,skirtWidth*.72],[skirtTop,.201,.151]],28,9,.033,!mount&&!robe);
 b.finishAs(6);
 b.shell(k.obsidian?0x211c22:noble||heavy?gold:dark,[[skirtBottom-.002,skirtWidth+.006,.78*skirtWidth],[skirtBottom+.029,skirtWidth+.005,.776*skirtWidth]],28,9,.033,!mount&&!robe);
 b.finishAs(-1);
 if(livery){
  // Split skirt hangs from the waist, with each lower corner following a thigh.
  for(const s of sides){
   const leg='leg'+s,hem=bow?.596:.554;
   const point=(u,t)=>[s*(u*(.128+.056*t)+.014*t),.923+(hem-.923)*t+.044*u*t,.203+.067*t-.028*u,t===1?leg:null];
   b.panel(s===1?color:mix(color,.79),[point(.01,0),point(.9,0),point(.9,1),point(.01,1)]);
   b.panel(noble?gold:ivory,[point(.9,0),point(1,0),point(1,1),point(.9,1)]);
  }
 }
 if(heavy&&roman)for(let i=-3;i<=3;i++){
  const a=i*.415;box(i%2?hide:boot,.209*Math.sin(a),.764,.164*Math.cos(a),.052,.325,.025,[-.164,a,0]);
 }
 pivot('body','waist',0,.954,0);
 b.shell(cloth,[[.908,.18,.132],[.991,.205,.135],[1.024,.224,.153],[1.05,.212,.149],
  [1.124,.225,.161],[1.238,.261,.183],[1.302,.277,.167],[1.339,.231,.159],[1.369,.134,.112]],22,7,.037);
 if(heavy&&!gun&&!k.royal){
  if(roman||east||/brigandine|lamellar|scale/i.test(n)){
   b.finishAs(4);
   tube(metal,0,1.142,0,.289,.216,.349,18,null,.722);
   b.finishAs(-1);
   // Crossing baldric sewn over the warm gold scales.
   for(const s of sides){
    const point=(t,w)=>{
     const x=.315*t-.154+w,r=.216+.073*t;
     return [s*x,.971+t*.343,.722*Math.sqrt(Math.max(0,r*r-x*x))+.011+(s>0?.009:0)];
    };
    for(let i=0;i<6;i++){
     const a=i/6,c=(i+1)/6;
     b.panel(boot,[point(a,-.028),point(c,-.028),point(c,.028),point(a,.028)]);
    }
    const [x,y,z]=point(.9,0);
    egg(brass,x,y,z,.059,.059,.022,null,8);
    egg(gold,x,y,z+.014,.03,.03,.014,null,6);
   }
   egg(brass,0,1.139,.207,.069,.069,.028,null,8);
   egg(gold,0,1.139,.223,.04,.04,.017,null,6);
  }else if(era>=4||k.gear>0){
   b.shell(metal,[[.973,.21,.157],[1.058,.222,.168],[1.089,.227,.162],[1.193,.27,.198,0,.013],
    [1.262,.277,.205,0,.011],[1.306,.254,.189],[1.347,.193,.151]],20,9,.025);
   for(let j=0;j<3;j++){
    const h=.997+.044*j,r=.231+j*.008;
    b.shell(j%2?iron:steel,[[h,r,r*.75],[h+.025,r-.003,r*.731],[h+.049,r-.015,r*.701]],16);
    b.shell(noble?brass:silver,[[h-.006,r,r*.753],[h+.009,r+.002,r*.755]],16);
   }
   if(!livery){
    for(const s of sides){
     const q=(u,t)=>[s*u*(.041+.094*t),1.109+t*.19,.173+.056*Math.sin(pi*.84*t)-u*.046*t];
     b.panel(mix(metal,s===1?1.12:.9),[q(.024,0),q(1,1),q(.01,1)]);
     rod(brass,q(.045,0),q(1,1),.01,.012,5);
    }
    egg(gold,0,1.257,.231,.106,.114,.025,null,7);
    box(color,0,1.257,.251,.051,.051,.019,[0,0,pi/4]);
   }
  }else if(!livery&&!k.viking){
   box(linen,0,1.182,.161,.053,.346,.015);
   box(linen,0,1.231,.166,.35,.049,.015);
  }
 }
 if(livery&&!bow){
  const chest=heavy?.244:.204;
  for(const s of sides){
   const front=(u,v)=>[s*(.106+.084*v)*u,.994+v*.335,chest-.036*u-.032*(1-v)];
   b.panel(s>0?color:mix(color,.79),[front(0,0),front(.88,0),front(.88,1),front(0,1)]);
   b.panel(noble?gold:ivory,[front(.88,0),front(1,0),front(1,1),front(.88,1)]);
  }
  armsOfHouse(b,k,(a,c)=>[.116*a,1.163+.112*c,chest+.021+.009*c]);
 }
 if(!k.service&&!k.ranged&&(gun||bow||civ||role==='musician')){
  rod(gun?linen:hide,[-.164,1.301,.129],[.133,.953,.108],.038);
  if(gun)rod(linen,[.14,1.31,.13],[-.126,.95,.119],.038);
  if(healer){
   box(color,0,1.193,.17,.047,.19,.018);box(color,0,1.192,.174,.144,.052,.022);
  }
 }
 if(civ&&!robe){
  b.shell(linen,[[1.272,.233,.185,0,.032],[1.326,.25,.19,0,.027],[1.365,.174,.141],[1.392,.137,.118]],20,8,.048);
  for(const s of sides){
   b.panel(s<0?linen:ivory,[[s*.127,1.332,.188],[s*.036,1.349,.223],[s*.021,1.202,.221],[s*.093,1.239,.201]]);
   const p=t=>[s*(.199-.087*t),1.315-t*.358,.128+.036*Math.sin(t*pi)+.031*t];
   rod(hide,p(0),p(1),.025,.032,5);
   box(brass,...p(.46),.08,.088,.034,[0,0,.24*s]);
   box(boot,...p(.46).map((v,i)=>i===2?v+.018:v),.045,.055,.018,[0,0,.24*s]);
  }
  for(const s of sides){
   const q=(a,t)=>[s*a*(.133+t*.076),.916-.304*t+.036*a*t,.185+.071*t-.035*a,t===1?'leg'+s:null];
   b.panel(s===1?0x945537:0x864528,[q(0,0),q(1,0),q(1,1),q(0,1)]);
   b.panel(0xb77b50,[q(.92,0),q(1,0),q(1,1),q(.92,1)].map(([x,y,z,bone])=>[x,y,z+.004,bone]));
   egg(brass,s*.092,.887,.162,.024,.024,.016,null,6);
  }
  box(hide,.161,.889,.095,.134,.161,.126,[0,.78,0]);
  rod(0x9f6739,[-.013,.893,-.216],[-.027,1.303,-.206],.168,.155,8);
  for(const s of sides)tube(oak,0,1.082+s*.126,-.22,.169,.171,.037,8);
  tube(coal,-.024,1.309,-.204,.126,.133,.018,8);
  for(let i=0;i<3;i++)tube(0x865024,-.016,.972+i*.092,-.216,.168,.17,.025,8);
  rod(0xe4c18b,[-.136,1.335,-.234],[.136,1.335,-.234],.062);
  for(const s of sides)rod(boot,[s*.064,1.335,-.234],[s*.093,1.335,-.234],.069);
 }
 if(/Pavise/i.test(n)||k.civic==='arbalist'){
  pavise(b,k,-.09,1,-.298);
 }
 if(k.ranged)harness(b,k)
 tube(east?color:boot,0,.951,.002,.223,.222,.086,16,null,.753);
 for(const d of sides)tube(hide,0,.951+d*.039,.002,.224,.224,.008,16,null,.759);
 box(brass,0,.953,.176,.093,.083,.045);box(boot,0,.953,.201,.064,.05,.011);
 box(gold,.015,.953,.208,.058,.011,.006);
 if(!mount&&!k.service&&!robe&&!k.obsidian&&!k.paddedBow){
  // Scabbard with chased locket and chape, and a leather coin purse.
  const x=.207,y=.898,z=.107;
  egg(hide,x,y-.033,z,.152,.173,.108,null,8);
  box(0x84472c,x,y,z+.032,.151,.078,.073,[0,.23,0]);
  box(boot,x,y-.023,z+.072,.033,.068,.017);
  egg(gold,x,y-.035,z+.083,.02,.02,.014,null,5);
  if(!civ){
   const sc=t=>[-.225-.095*t,.924-.391*t,.081-.32*t];
   rod(boot,sc(0),sc(1),.047,.031,7);
   rod(hide,sc(-.315),sc(0),.025,.027,7);
   rod(brass,sc(0),sc(.074),.056,.048,7);rod(brass,sc(.91),sc(1.05),.036,.016,7);
   rod(gold,[-.224,.891,.187],[-.224,.974,.009],.015,.014,5);
   egg(brass,...sc(-.345),.062,.062,.062,null,6);
  }
 }
 tube(skin,0,1.382,.014,.1,.104,.168,9);
 tube(priest||healer?color:dark,0,1.344,.003,.149,.238,.091,10,null,.833);
 if(k.royal)return royalPlate(b,k)
 if(draped&&!civ){
  egg(color,0,1.337,-.093,.611,.163,.311);
  egg(gold,-.167,1.341,.143,.087,.089,.043,null,6);
  pivot('cape','body',0,1.322,-.14);
  const high=1.354,low=mount?.89:hero?.244:.634,mid=(high+low)*.5;
  // Pleated cloak with contrast piping. The lower corners follow the
  // second cloth joint, one beat behind the shoulder motion.
  pivot('train','cape',0,low+.17,-.28);
  b.use('cape');
  const clothPoint=(x,t)=>[x*(.244+.118*t),high+(low-high)*t+.033*Math.cos(pi*x*2)*t*t,
   -.216-.24*(high-low)*t+.053*x*x+(.019+.017*t)*Math.cos(5*pi*x),t>=.88?'train':'cape'];
  for(let i=0;i<24;i++){
   const a=i/12-1,f=a+1/12;
   const band=(d,e,c)=>b.panel(c,[clothPoint(a,d),clothPoint(f,d),clothPoint(f,e),clothPoint(a,e)]);
   band(0,.63,i%5===0?mix(color,.79):color);
   band(.63,.888,i%5===0?mix(color,.74):color);
   band(.888,.924,dark);band(.924,.963,noble?gold:brass);band(.963,1,dark);
  }
  // Embroider the rear of the cloak so ranks and factions remain legible on a march.
  const z=-.256-.124*(high-low),y=mid+(hero?.056:0),r=mount?.104:.138;
  function stroke(u,v,width,height,rot=0,c=gold){
   box(c,u,y+v,z+.24*v,width,height,.025,[.235,0,rot]);
  }
  if(k.nation==='England'||k.nation==='Normans'){
   stroke(0,0,r*.54,r*2.35,0,ivory);stroke(0,.026,r*2.19,r*.54,0,ivory);
  }else if(k.east){
   stroke(0,0,r*1.41,r*1.41,pi*.25);stroke(0,0,r*1.41,r*1.41,0);
   box(dark,0,y,z-.023,r*.709,r*.709,.018,[.235,0,pi*.25]);
  }else if(k.north){
   stroke(0,0,r*.31,r*2.32);stroke(-r*.405,r*.28,r*.33,r*1.47,-.717);stroke(r*.405,r*.28,r*.33,r*1.47,.717);
  }else{
   stroke(0,0,r*1.435,r*1.435,pi*.25);stroke(0,0,r*.307,r*2.62);
  }
 }
 if(/Winged/.test(n)){
  b.use('body');
  for(const s of sides){
   rod(brass,[s*.18,.825,-.264],[s*.318,1.961,-.573],.041);
   for(let i=0;i<8;i++)rod(ivory,[s*(.225+i*.012),1.251+.099*i,-.37-i*.028],[s*(.299+.019*i),1.37+.114*i,-.67-.027*i],.052,.018,6);
  }
 }
}
function head(b,k){
 const {pivot,egg,tube,box,rod}=b;
 const {n,era,hero,civ,skin,hair,color,dark,healer,priest,heavy,noble,metal,roman,east,north,sahel,greek,gun,bow}=k;
 const ranger=bow&&k.medieval&&era<=4&&!k.mount&&!k.cross;
 const isHood=healer||priest||ranger||bow&&era===3&&!east&&!north;
 const isHat=sahel||!east&&civ&&!isHood;
 const visor=(heavy||k.gear>0)&&!k.royal&&!roman&&!east&&era>=3&&era<=5&&!gun&&!north&&!civ&&!bow&&!k.horn&&!k.drummer;
 const beard=!k.female&&!visor&&!isHood&&!/maiden/i.test(n)&&(north||east||hero||civ);
 pivot('head','body',0,1.392,.015);
 if(k.order)return orderHead(b,k)
 if(k.royal)return royalHead(b,k)
 // A tapered jaw, broad cheekbones and recessed sockets give the face
 // distinct planes under the helmet even in the orthographic battle view.
 b.finishAs(3);
 b.shell(skin,[[1.374,.041,.046,0,.087],[1.389,.078,.073,0,.081],[1.421,.106,.102,0,.056],
  [1.459,.121,.121,0,.038],[1.495,.136,.136,0,.026],[1.524,.134,.127,0,.023],
  [1.548,.139,.14,0,.024],[1.59,.138,.139,0,.022],[1.653,.086,.093,0,.023],[1.671,.015,.025]],18);
 b.finishAs(-1);
 egg(hair,0,1.565,-.015,.317,.307,.29,null,9);
 if(beard){
  b.shell(hair,[[1.331,.031,.045,0,.102],[1.377,.094,.091,0,.089],[1.429,.128,.116,0,.056],[1.464,.122,.088,0,.038]],18,7,.046);
  for(let j=-3;j<=3;j++){
   const x=j*.027;
   b.panel(mix(hair,j%2?1.31:.87),[[x-.017,1.41,.174-.024*Math.abs(j)/3],[x+.017,1.416,.174-.024*Math.abs(j)/3],[x*.75,1.312+.012*Math.abs(j),.143]]);
  }
 }
 for(const s of sides){
  egg(skin,s*.141,1.488,.007,.062,.088,.061,null,6);
  // Angled sclerae and brow ridges follow the curved cheek.
  egg(0x754736,s*.055,1.526,.15,.076,.039,.022,[0,s*.36,s*.07],7);
  egg(linen,s*.055,1.524,.155,.058,.019,.018,[0,s*.36,s*.07],7);
  egg(0x332622,s*.052,1.525,.164,.022,.021,.013,null,7);
  egg(ivory,s*.049,1.528,.171,.006,.006,.003,null,4);
  egg(mix(skin,.61),s*.151,1.492,.023,.029,.048,.019,null,5);
  b.panel(mix(skin,.77),[[s*.113,1.512,.109],[s*.08,1.515,.153],[s*.043,1.512,.16],[s*.08,1.507,.15]]);
  if(!visor&&!isHood)for(let j=0;j<3;j++){
   b.panel(mix(hair,j%2?1.3:.84),[[s*.134,1.593,.067-j*.025],[s*.15,1.567,.031-j*.026],[s*.142,1.504-j*.012,.065-j*.035]]);
  }
  b.panel(hair,[[s*.019,1.542,.174],[s*.082,1.563,.145],[s*.101,1.552,.133],[s*.031,1.535,.17]]);
  if(beard)rod(hair,[s*.11,1.539,.079],[s*.104,1.417,.109],.023,.041,6);
 }
 b.shell(skin,[[1.461,.019,.01,0,.169],[1.474,.028,.026,0,.17],[1.494,.018,.02,0,.166],[1.551,.013,.011,0,.153]],8);
 for(const side of sides)egg(0x864531,side*.016,1.466,.185,.012,.007,.01,null,4);
 egg(mix(skin,.89),0,1.48,.187,.041,.026,.026,null,7);
 if(!k.female){
  egg(0x854234,0,1.435,.164,.079,.014,.013,null,7);
  egg(0xc57a59,0,1.427,.161,.066,.009,.011,null,7);
  if(beard)for(const side of sides)rod(hair,[0,1.45,.17],[side*.053,1.435,.164],.013,.009,5);
 }
 if(k.female){
  // Braids, a gold hairpin and visible earrings under the circlet.
  egg(hair,0,1.485,-.101,.336,.394,.214,[.129,0,0],10);
  for(const s of sides){
   egg(hair,.144*s,1.504,-.021,.096,.309,.231,[.171,0,s*.119]);
   for(let j=0;j<7;j++){
    const u=s*(.157+.008*j),y=1.479-.046*j,z=.021+.033*j;
    egg(j%2?hair:mix(hair,1.59),u,y,z,.082,.107,.079,[.36,0,-s*.289],7);
   }
   tube(gold,s*.206,1.204,.218,.048,.045,.031,7);
   egg(gold,s*.143,1.457,.113,.038,.057,.032,null,6);
   egg(ivory,s*.143,1.425,.117,.037,.045,.033,null,6);
  }
  box(0x9d473b,0,1.433,.151,.078,.018,.018);
 }
 if(k.civic){civicHead(b,k);return}
 if(k.viking){norseHead(b,k);return}
 if(k.service){serviceCap(b,k);return}
 if(k.ranged&&rangedCap(b,k))return
 if(k.medieval&&k.spear&&!k.mount&&!k.noble&&!k.gear){
  // Kettle helm over a linked mail collar, with the nose and cheek straps left open.
  b.finishAs(7);tube(steel,0,1.429,-.014,.141,.198,.176,12,null,.67);b.finishAs(-1);
  for(const side of sides){
   rod(iron,[.141*side,1.575,.045],[.125*side,1.396,.042],.041,.055,7);
   rod(hide,[.136*side,1.553,.092],[.038*side,1.39,.123],.016);
  }
  egg(steel,0,1.636,.006,.37,.277,.386,null,13);
  tube(iron,0,1.582,.009,.222,.241,.032,14,null,1.08);
  tube(silver,0,1.614,.009,.166,.243,.054,14,null,1.08);
  tube(boot,0,1.646,.009,.183,.189,.026,14);
  if(era<=4){
   tube(brass,0,1.576,.009,.244,.247,.014,14,null,1.08);
   tube(color,0,1.666,.007,.176,.184,.023,14);
  }
  egg(silver,0,1.691,.004,.046,.169,.341,null,9);
  for(let i=-2;i<=2;i++){
   const a=i*.612;egg(brass,.183*Math.sin(a),1.647,.008+.184*Math.cos(a),.019,.021,.022,null,5);
  }
  if(era===2)box(metal,0,1.535,.184,.039,.127,.039);
 }else if(visor){
  // Mail under the bevor, a swept sallet and a split ridged visor.
  b.finishAs(7);
  b.shell(iron,[[1.296,.224,.182],[1.348,.186,.155],[1.476,.151,.139]],18);
  b.finishAs(-1);
  b.shell(iron,[[1.405,.137,.111,0,.029],[1.493,.158,.17,0,.032],[1.591,.176,.187,0,.014]],16);
  b.shell(metal,[[1.55,.18,.223,0,-.039],[1.605,.186,.204,0,-.018],[1.684,.16,.177,0,-.016],[1.741,.092,.102],[1.755,.006,.009]],20,8,.014);
  b.shell(brass,[[1.577,.184,.223,0,-.023],[1.593,.189,.218,0,-.023],[1.603,.187,.209,0,-.019]],20);
  b.shell(color,[[1.602,.187,.214,0,-.018],[1.636,.18,.204,0,-.018]],20);
  b.shell(metal,[[1.387,.125,.11,0,.039],[1.422,.144,.146,0,.044],[1.503,.167,.148,0,.04],[1.524,.161,.14,0,.038]],20);
  b.shell(gold,[[1.401,.144,.139,0,.041],[1.412,.149,.146,0,.042]],16);
  for(const s of sides){
   const face=(u,v,d=0)=>[s*u*.172,1.407+v*.154+.041*u, .241-.158*u*u-.033*(1-v)+d];
   for(let j=0;j<5;j++){
    const a=j/5,h=(j+1)/5;
    b.panel(s>0?metal:silver,[face(a,.065),face(h,.065),face(h,.752),face(a,.752)]);
    b.panel(coal,[face(a,.738),face(h,.738),face(h,.961),face(a,.961)]);
    b.panel(silver,[face(a,.949,.004),face(h,.949,.004),face(h,1.089,.013),face(a,1.089,.013)]);
    b.panel(brass,[face(a,1.076,.016),face(h,1.076,.016),face(h,1.158,.006),face(a,1.158,.006)]);
    if(j<4)b.panel(iron,[face(a+.063,.29,.009),face(a+.122,.29,.009),face(a+.142,.616,.009),face(a+.083,.616,.009)]);
   }
   egg(iron,s*.179,1.55,.053,.064,.11,.094,null,7);
   egg(gold,s*.202,1.55,.053,.045,.073,.073,null,7);
   egg(brass,s*.219,1.55,.054,.021,.038,.038,null,6);
  }
  rod(silver,[0,1.425,.209],[0,1.58,.255],.015,.022,6);
  rod(gold,[0,1.59,.251],[0,1.609,.196],.013,.017,7);
  for(let i=-3;i<=3;i++)egg(brass,.043*i,1.665,.17-.009*i*i,.019,.019,.016,null,5);
 }else if(isHood){
  egg(color,0,1.562,-.035,.379,.457,.357);
  for(const s of sides)rod(color,[s*.127,1.661,.083],[s*.16,1.353,.016],.053,.066);
  rod(color,[-.101,1.668,.095],[.111,1.668,.095],.075);
  if(ranger){
   // A folded liripipe and a contrasting edge distinguish bowmen at wall height.
   rod(color,[0,1.687,-.072],[0,1.608,-.318],.125,.038,8);
   rod(dark,[0,1.61,-.312],[0,1.454,-.37],.041,.008,6);
   for(const s of sides){
    rod(ivory,[0,1.733,.139],[s*.157,1.634,.128],.018,.021,6);
    rod(ivory,[s*.157,1.634,.128],[s*.148,1.393,.091],.021,.024,6);
   }
   tube(color,0,1.36,-.021,.153,.294,.103,12,null,.817);
   tube(linen,0,1.307,-.021,.294,.304,.019,12,null,.817);
  }
 }else if(isHat){
  const straw=sahel?0xc68a41:0xdcaa5c;
  b.shell(straw,[[1.602,.318,.305],[1.619,.32,.308],[1.654,.239,.226],[1.681,.183,.16],[1.709,.157,.148],[1.764,.145,.131],[1.799,.092,.084],[1.805,.004,.004]],24,8,.013);
  b.shell(0x865425,[[1.602,.322,.312],[1.616,.324,.313]],24);
  b.shell(color,[[1.678,.19,.172],[1.69,.184,.169],[1.727,.161,.154]],20);
  b.shell(linen,[[1.72,.163,.156],[1.728,.161,.153]],20);
  for(let i=0;i<3;i++)b.panel(i===1?ivory:0x916335,[[.133,1.687,.084],[.196+.016*i,1.822+i*.011,.014],[.12,1.694,.108]]);
  egg(brass,.129,1.695,.116,.048,.045,.047,null,7);
 }else if(east){
  egg(color,0,1.627,.008,.394,.227,.378);
  tube(noble?gold:ivory,0,1.617,.015,.19,.179,.077,12,[0,0,.172]);
  tube(era>3?color:metal,0,1.731,.01,.051,.157,.161,11);
  if(!civ)tube(gold,0,1.856,.01,.003,.043,.155,8);
  egg(gold,0,1.628,.202,.057,.089,.031,null,6);
 }else if(roman){
  egg(metal,0,1.619,.013,.354,.269,.352,null,11);
  for(const s of sides)box(metal,s*.127,1.486,.084,.056,.206,.153,[-.245,s*.238,0]);
  b.finishAs(6);
  tube(brass,0,1.592,.023,.182,.199,.043,16,null,1.048);
  b.finishAs(-1);
  for(const s of sides){
   rod(brass,[s*.109,1.539,.171],[s*.101,1.404,.143],.012,.013,6);
   egg(gold,s*.135,1.507,.168,.027,.027,.013,null,5);
  }
  if(greek||heavy)rod(brass,[0,1.604,.197],[0,1.482,.207],.026,.018);
  box(iron,0,1.503,-.121,.317,.076,.154,[.32,0,0]);
  if(!bow){
   const transverse=hero||/Praetorian/.test(n);
   box(brass,0,1.746,.004,transverse?.314:.07,.086,transverse?.064:.294);
   for(let i=-11;i<11;i++){
    const point=(i,r,a)=>{
     const depth=Math.sin(i*.085)*r,h=1.645+r*Math.cos(i*.085);
     return transverse?[depth,h,a]:[a,h,depth];
    }
    const r=(hero?.357:.302)+.007*Math.cos(2.4*i);
    for(const s of sides){
     const u=point(i,.16,.033*s),v=point(i+1,.16,.033*s),p=point(i+1,r,.048*s),q=point(i,r,.047*s);
     b.panel(i%2?color:mix(color,1.36),[u,v,p,q]);
     if(s>0)b.panel(k.dark,[q,p,point(i+1,r,-.048),point(i,r,-.047)]);
    }
   }
  }
 }else if(era===6&&!north){
  tube(coal,0,1.68,0,.149,.171,.159,10);
  tube(brass,0,1.629,0,.182,.187,.029,11);
  if(/Grenadier/.test(n))tube(color,0,1.792,0,.066,.173,.316,10);
  else{
   for(let i=0;i<3;i++){
    const a=pi+2*pi*i/3;
    box(coal,.158*Math.sin(a),1.655,.158*Math.cos(a),.443,.151,.044,[0,a,0]);
    box(gold,.158*Math.sin(a),1.733,.158*Math.cos(a),.441,.022,.042,[0,a,0]);
   }
  }
 }else{
  egg(metal,0,1.61,.011,.358,.269,.361);
  if(north||era<=2){
   tube(metal,0,1.693,0,.014,.169,.191,10);
   tube(brass,0,1.598,0,.186,.185,.041,10);
   box(iron,0,1.533,.189,.04,.136,.034);
   if(north)for(const s of sides)rod(iron,[s*.128,1.529,.139],[s*.023,1.495,.167],.023);
  }else{
   tube(metal,0,1.611,.008,.158,.238,.061,12);
   tube(brass,0,1.59,0,.228,.234,.015,12);
   if(era>=5)egg(metal,0,1.725,.004,.094,.216,.317);
  }
 }
 if(hero&&!roman){
  tube(gold,0,1.697,.002,.198,.186,.089,12);
  for(let i=0;i<8;i++)tube(gold,.157*Math.sin(i*pi/4),1.786,.157*Math.cos(i*pi/4),.004,.054,.143,5);
 }else if(!roman&&!isHat&&!civ&&!ranger&&(noble||era>=4||heavy&&!north||k.horse&&!isHood&&!gun)){
  tube(brass,0,1.748,0,.039,.047,.07,8);
  for(let i=-2;i<=2;i++){
   const feather=(t,x=0)=>[.03*t+.042*i*t+x,1.768+.21*Math.sin(t*2.79)-.017*Math.abs(i)*t-(k.horse?.79*Math.abs(x):0),-.36*t*t+.029*i*t];
   for(let j=0;j<5;j++){
    const t=j/5,f=t+.2,w=.008+.03*Math.sin(t*pi),v=.008+.03*Math.sin(f*pi);
    for(const side of sides)b.panel(k.horse&&i===0?ivory:i%2?mix(color,side>0?1.6:1):side>0?color:k.dark,[feather(t),feather(t,side*w),feather(f,side*v),feather(f)]);
   }
  }
 }
}
// Paint heraldic charges in local shield or fabric coordinates.
function armsOfHouse(b,k,point,dye){
 const face=(c,...xy)=>b.panel(dye??c,xy.map(([x,y])=>point(x,y)));
 if(k.royal){
  face(gold,[-.76,-.55],[.76,-.55],[.84,-.35],[-.84,-.35]);
  face(gold,[-.74,-.29],[.74,-.29],[.77,-.054],[-.77,-.054]);
  for(let i=-1;i<=1;i++){
   const a=i*.6;
   face(gold,[a-.226,-.093],[a+.219,-.093],[i*.819,i?.581:.837]);
   const x=i*.819,y=i?.553:.81;
   face(ivory,[x-.113,y],[x,y+.128],[x+.113,y],[x,y-.128]);
  }
  return;
 }
 if(k.nation==='France'){
  face(gold,[0,.99],[.229,.518],[0,-.535],[-.229,.518]);
  face(gold,[0,-.038],[.216,-.545],[0,-.886],[-.216,-.545]);
  for(const s of sides){
   face(gold,[s*.072,-.28],[s*.264,.242],[s*.57,.396],[s*.811,.184]);
   face(gold,[s*.811,.184],[s*.606,-.158],[s*.486,.075]);
  }
  face(ivory,[-.415,-.156],[.415,-.156],[.415,-.293],[-.415,-.293]);
 }else if(k.nation==='England'||k.nation==='Normans'){
  face(ivory,[-.215,.948],[.215,.948],[.215,-.918],[-.215,-.918]);
  face(ivory,[-.941,.058],[-.941,.451],[.941,.451],[.941,.058]);
 }else if(k.east||k.nation==='Poland'){
  for(let i=0;i<8;i++){
   const a=i*pi/4;
   face(gold,[0,0],[.49*Math.sin(a-.49),.49*Math.cos(a-.49)],[.994*Math.sin(a),.994*Math.cos(a)],[.49*Math.sin(a+.49),.49*Math.cos(a+.49)]);
  }
 }else{
  for(const s of sides)face(gold,[0,.89],[s*.842,.214],[s*.842,-.181],[0,.447]);
  for(const s of sides)face(ivory,[0,.049],[s*.64,-.395],[s*.624,-.713],[0,-.274]);
 }
}
// Long ridged pavise. The painted quarters follow the bend of the boards.
function pavise(b,k,x,y,z){
 const {panel,rod,egg}=b;
 const rim=[[-.34,.403],[-.135,.458],[0,.476],[.135,.458],[.34,.403],[.327,-.417],[.287,-.584],[0,-.655],[-.287,-.584],[-.327,-.417]];
 const place=(a,c,d=0)=>[x+a,y+c,z+.088-.268*Math.abs(a)+d];
 const edge=([a,c],s,d)=>place(s*a,s*c,d);
 for(let i=0;i<rim.length;i++){
  const p=rim[i],q=rim[(i+1)%rim.length];
  panel(hide,[place(0,0,-.057),edge(p,1,-.057),edge(q,1,-.057)]);
  panel(iron,[edge(p,1,-.057),edge(q,1,-.057),edge(q,1,0),edge(p,1,0)]);
  panel(brass,[edge(p,1,0),edge(q,1,0),edge(q,.925,.001),edge(p,.925,.001)]);
  const field=i===4||i===5||i===9||i===8?k.color:k.dark;
  b.finishAs(5);panel(field,[place(0,0),edge(p,.938,0),edge(q,.938,0)]);b.finishAs(-1);
  panel(brass,[edge(p,.885,.003),edge(q,.885,.003),edge(q,.86,.004),edge(p,.86,.004)]);
  const length=Math.hypot(q[0]-p[0],q[1]-p[1]),count=Math.floor(length/.108);
  for(let j=1;j<=count;j++) {
   let t=j/(count+1);
   const v=edge([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],.952,.005);
   egg(silver,...v,.016,.016,.014,null,4);
  }
  egg(silver,...edge(p,.958,.008),.024,.027,.026,null,5);
 }
 const mark=(a,c)=>place(a,c,.009);
 for(const side of sides){
  panel(linen,[mark(0,.381),mark(side*.307,.179),mark(side*.297,.039),mark(0,.235)]);
  panel(linen,[mark(0,-.298),mark(side*.288,-.119),mark(side*.283,-.278),mark(0,-.466)]);
  panel(k.dark,[mark(0,-.018),mark(side*.282,.015),mark(side*.27,-.071),mark(0,-.101)]);
 }
 rod(gold,place(0,.42,.012),place(0,-.565,.012),.013);
 armsOfHouse(b,k,(a,c)=>place(a*.161,c*.18-.024,.029));
}
function heater(b,k,x,y,z){
 const {panel,egg,rod}=b;
 const h=/Norman/.test(k.n)||k.nation==='Normans'?.638:.546;
 const ring=[[-.327,.343],[-.183,.321],[0,.368],[.183,.321],[.327,.343],[.303,-.075],[.235,-.262],[0,-h],[-.235,-.262],[-.303,-.075]];
 // Royal shields are carried outboard, leaving the mantle and chain visible.
 const point=(u,v,d)=>k.royal?[x+.07+.657*u+.42*d,y-.091+.826*v,z-.38*u+.79*d]:[x+u,y+v,z+d];
 const vertex=([a,c],s,depth)=>point(a*s,c*s,depth-.63*(a*s)**2);
 const core=vertex([0,0],1,.076),rear=vertex([0,0],1,-.005);
 for(let i=0;i<ring.length;i++){
  const p=ring[i],q=ring[(i+1)%ring.length],split=k.nation==='Normans'||k.nation==='Poland';
  panel(hide,[rear,vertex(p,1,-.005),vertex(q,1,-.005)]);
  panel(k.noble?brass:iron,[vertex(p,1,-.005),vertex(q,1,-.005),vertex(q,1,.073),vertex(p,1,.073)]);
  panel(k.noble?gold:silver,[vertex(p,1,.073),vertex(q,1,.073),vertex(q,.916,.073),vertex(p,.916,.073)]);
  b.finishAs(5);panel(split&&i>=5&&i<=8?k.dark:k.color,[core,vertex(p,.926,.073),vertex(q,.926,.073)]);b.finishAs(-1);
  if(k.era<=4)panel(k.noble?ivory:gold,[vertex(p,.855,.079),vertex(q,.855,.079),vertex(q,.817,.079),vertex(p,.817,.079)]);
  egg(gold,...vertex(p,.923,.081),.026,.027,.023,null,5);
 }
 const field=(a,c)=>point(.239*a,.035+.237*c,.097-.021*a*a);
 armsOfHouse(b,k,field);
 if(k.era<=4)for(const s of sides){
  const a=vertex([.243*s,.236],1,-.017),c=vertex([.191*s,-.202],1,-.017);
  rod(boot,a,c,.026,.027,5);
  rod(oak,a,vertex([0,.208],1,-.028),.02,.024,5);
 }
 for(const s of sides)rod(gold,field(0,-1.47),field(s*.612,-.872),.012,.013,5);
}
function pennant(b,k,x,h,z){
 const {panel,pivot}=b,large=k.banner;
 const len=large?1.079:k.mount?.696:.539,height=large?.724:k.mount?.264:.205;
 const joints=large?4:2;
 function corner(u,v,d=0){
  const fly=large?1:.997-.62*u;
  const hinge=Math.max(0,Math.min(joints,Math.round(u*joints)));
  return [x-u*len+.057*v*height,h-.08-height*(v*fly+.307*u*(large?.23:1))+.039*Math.sin(6*u),z-.025-.076*v*height+len*.059*Math.sin(u*8)+d,'silk'+hinge];
 }
 for(let i=0;i<=joints;i++)pivot('silk'+i,i?'silk'+(i-1):'tool',...corner(i/joints,.41).slice(0,3));
 const rows=large?[0,.069,.916,1]:[0,.725,1];
 for(let i=0;i<joints*3;i++){
  const a=i/(joints*3),u=(i+1)/(joints*3);
  for(let j=0;j<rows.length-1;j++){
   const r=rows[j],t=rows[j+1];
   const color=j===rows.length-2||large&&j===0?gold:(i%4>1?k.color:mix(k.color,.75));
   panel(color,[corner(a,r),corner(u,r),corner(u,t),corner(a,t)]);
  }
 }
 if(large){
  // Keep the royal device on the hoist, where the cloth has the least bend.
  for(const side of sides)armsOfHouse(b,k,(a,c)=>{
   const u=.265-.131*a,v=.504-.275*c;
   const out=corner(u,v,side*.048);out[3]='silk1';return out;
  });
 }
 b.use('tool');
}
function arms(b,k){
 const {pivot,egg,box,tube,rod}=b;
 const {n,gun,bow,cross,civ,priest,healer,mount,cloth,heavy,metal,skin,drummer,horn,color,dark,spear,hero,noble,shield,roman,greek,east,north,era,banner}=k;
 const ranged=gun||bow,a=mount?.436:.359,longbow=bow&&!cross&&!k.sling;
 const left=longbow?[.04,1.323,.624]:ranged?[.101,1.269,.48]:drummer?[.21,1.257,.316]:shield?[a-.049,1.063,.341]:[a,.841,mount?.306:.097];
 const right=longbow?[.04,1.323,.376]:ranged?[-.087,1.223,.261]:drummer?[-.214,1.238,.35]:horn?[-.089,1.38,.338]:[-a,1.009,.279];
 const drawElbow=k.paddedBow?[-.196,1.006,.255]:[-.275,1.01,.176];
 for(const s of sides){
  const shoulder=[s*.263,1.287,.008],hand=s>0?left:right;
  const elbow=longbow?(s<0?drawElbow:[.29,1.117,.287]):
   [s*a,ranged||drummer||horn?1.091:1.027,ranged&&s<0?.055:ranged?.235:.035];
  pivot('arm'+s,'body',...shoulder);
  if(k.order)orderSleeve(b,k,s,shoulder,elbow)
  else{
  rod(k.paddedBow?ivory:cloth,shoulder,elbow,k.paddedBow?.109:.121,.081,8);egg(heavy&&!gun?metal:cloth,...shoulder,.234,.239,.23,null,7);
  if(civ&&!priest&&!healer){
   const sleeve=t=>shoulder.map((v,i)=>v+(elbow[i]-v)*t);
   rod(dark,sleeve(.316),sleeve(.61),.129,.116,9);
   rod(linen,sleeve(.616),sleeve(.716),.114,.105,9);
   rod(ivory,sleeve(.731),sleeve(.81),.106,.102,9);
  }
  if(k.paddedBow){
   const sleeve=t=>shoulder.map((v,i)=>v+(elbow[i]-v)*t);
   rod(cloth,sleeve(0),sleeve(.35),.126,.122,12);
   rod(color,sleeve(.35),sleeve(.44),.123,.12,12);
   rod(iron,sleeve(.44),sleeve(.48),.121,.119,12);
   egg(ivory,...elbow,.174,.172,.18,null,9);
  }else if(!k.obsidian&&era<=4&&!civ&&!priest&&!healer&&!mount){
   const sleeve=t=>shoulder.map((v,i)=>v+(elbow[i]-v)*t);
   rod(color,sleeve(.255),sleeve(.548),.126,.111,8);
   rod(noble?gold:ivory,sleeve(.548),sleeve(.648),.113,.104,8);
  }
  if(k.royal)royalShoulder(b,k,s)
  else if((heavy||k.gear)&&!civ&&!k.service&&!gun){
   // Shoulder lames overlap from upper arm to collar. Roll each edge in
   // brass and carry the rivets on the same bone as the plate.
   const edging=k.gear>=2||noble?gold:brass;
   for(let j=0;j<3;j++){
    const x=(.324-.024*j+(mount?.025:0))*s,y=1.149+.066*j,z=.018;
    const r=.115+.012*j;
    b.shell(j===2?metal:j?steel:iron,[[y,r,.138,x,z],[y+.043,r+.001,.137,x-.012*s,z],
     [y+.09,r-.023,.116,x-.026*s,z],[y+(j===2?.143:.112),.012,.011,x-.043*s,z]],12,5,.022);
    b.shell(edging,[[y-.005,r+.003,.141,x,z],[y+.012,r+.006,.143,x-.003*s,z]],12);
    for(const u of [.14,1.05])egg(brass,x+s*Math.sin(u)*r,y+.03,z+.139*Math.cos(u),.026,.028,.03,null,5);
   }
  }
  }
  pivot('elbow'+s,'arm'+s,...elbow);
  rod(heavy?iron:skin,elbow,hand,.079,.055,7);
  const mid=elbow.map((v,i)=>v*.539+hand[i]*.461);
  rod(heavy?metal:civ?cloth:hide,mid,hand,.082,.059);
  const trim=elbow.map((v,i)=>v*.225+hand[i]*.775);
  rod(noble?brass:dark,trim,hand,.066,.059);
  if(heavy&&!gun&&!k.service){
   egg(iron,...elbow,.174,.171,.178,null,8);
   egg(metal,elbow[0]+s*.065,elbow[1],elbow[2],.109,.169,.165,null,7);
   const p=t=>elbow.map((v,i)=>v+(hand[i]-v)*t);
   rod(metal,p(.33),p(.825),.089,.074,9);
   for(const t of [.32,.714,.82])rod(t===.714?iron:brass,p(t),p(t+.055),.098-.02*t,.098-.02*t,8);
  }
  if(k.royal)royalCuff(b,k,s,elbow,hand)
  else if(k.ranged)bracer(b,k,s,elbow,hand)
  pivot('hand'+s,'elbow'+s,...hand);
  const handTone=heavy?boot:skin;
  egg(handTone,...hand,.143,.16,.133,null,8);
  if(!drummer&&!horn){
   for(let i=-1;i<3;i++)egg(heavy?hide:skin,hand[0]+.008*s,hand[1]+i*.029-.014,hand[2]+.057,.078,.031,.048,[0,.05,.04*s],5);
   egg(heavy?hide:skin,hand[0]-.042*s,hand[1]+.025,hand[2]+.055,.046,.086,.043,[0,0,s*.34],6);
  }
  if(longbow&&k.paddedBow&&s===1){
   for(let j=0;j<4;j++)egg(skin,hand[0]-.053,hand[1]+.028*j-.039,hand[2]+.024,.053,.041,.093,[0,-.29,0],7)
  }
  if(heavy&&!gun){
   egg(metal,hand[0]+s*.043,hand[1],hand[2],.092,.145,.124,null,7);
   for(let j=0;j<3;j++)box(j===0?brass:iron,hand[0]+s*.057,hand[1]-.041+.038*j,hand[2]+.051,.053,.013,.028,[0,s*.21,0]);
  }
  if(drummer)rod(oak,hand,[s*.072,1.193,.438],.017,.024);
 }
 if(k.cross)return arbalest(b,k,left)
 if(gun)return firearm(b,k,left)
 if(k.sling)return sling(b,right)
 if(longbow)return warBow(b,k,left,right)
 if(k.viking&&k.viking!=='villager'){norseArms(b,k,left,right);return}
 const [lx,ly,lz]=left;
 if(shield){
  pivot('buckler','hand1',...left);
  const face=lz+.115,scutum=roman&&!greek&&heavy;
  if(k.obsidian){
   obsidianShield(b,k,lx,ly,face)
  }else if(k.medieval&&k.spear&&!mount&&!k.noble){
   pavise(b,k,lx,ly,face);
  }else if(k.medieval||k.royal){
   heater(b,k,lx,ly,face);
  }else if(scutum){
   for(let i=-1;i<=1;i++){
    const x=lx+i*.189,z=face-.037*Math.abs(i);
    box(brass,x,ly,z,.209,.914,.085,[0,i*.374,0]);
    b.finishAs(5);box(color,x,ly,z+.033,.196,.855,.047,[0,i*.374,0]);b.finishAs(-1);
    for(const d of sides)for(const u of sides)egg(ivory,x+u*.068,ly+d*.441,z+.047-i*u*.025,.021,.02,.02,null,4);
    box(gold,x,ly,z+.058,.18,.04,.019,[0,i*.374,0]);
    box(gold,x,ly,z+.058,.047,.79,.015,[0,i*.374,0]);
   }
   for(const s of sides)for(const d of sides)box(linen,lx+.156*s,ly+.17*d,face+.053,.061,.307,.029,[0,s*.374,-s*d*.62]);
  }else{
   const r=heavy?.395:.287;
   tube(gold,lx,ly,face,r,r,.075,16,[pi*.5,0,0]);
   b.finishAs(5);tube(color,lx,ly,face+.048,r-.036,r-.036,.036,16,[pi*.5,0,0]);b.finishAs(-1);
   for(let i=0;i<16;i++){
    const p=(n,h,offset=0)=>[lx+Math.sin(n*pi/8)*h,ly+Math.cos(n*pi/8)*h,face+.069+offset];
    egg(iron,...p(i,r-.017,-.025),.029,.029,.023,null,4);
    if(k.north||k.east)b.panel(i%2===0?brass:k.dark,[p(i-.5,r*.31),p(i+.5,r*.31),p(i,r*.827)]);
   }
   for(let i=0;i<4;i++){
    const t=i*pi*.5;
    box(gold,lx+Math.sin(t)*r*.58,ly+Math.cos(t)*r*.58,face+.078,.057,r*.48,.029,[0,0,-t]);
   }
  }
  if(!k.medieval&&!k.royal)egg(gold,lx,ly,face+.074,.174,.179,.172,null,8);
 }
 if(drummer){
  b.use('body');tube(color,0,.996,.351,.256,.256,.353,12);
  for(const s of sides)tube(gold,0,.997+.167*s,.351,.264,.264,.043,12);
  tube(linen,0,1.192,.351,.251,.251,.019,12);
 }else if(horn){
  pivot('horn','hand-1',...right);rod(gold,[0,1.458,.157],[-.188,1.371,.629],.021,.067);
  rod(brass,[-.188,1.371,.629],[-.221,1.48,.802],.06,.116);
 }else{
  const [x,y,z]=right;
  pivot('tool','hand-1',x,y,z);
  if(k.royal)return royalBlade(b,k,x,y,z)
  if(civ){
   rod(oak,[x,y-.359,z-.081],[x,y+.551,z+.133],.028);
   const p=[x,y+.532,z+.135];
   for(let j=0;j<5;j++){
    const u=j*.04-.291;
    rod(hide,[x,y+u,z+.239*u],[x,y+u+.034,z+.239*(u+.034)],.034,.033,6);
   }
   rod(brass,[x,y+.422,z+.104],[x,y+.461,z+.113],.035,.037,7);
   if(priest||healer){
    rod(oak,p,[x,y+.937,z+.202],.03);
    egg(gold,x,y+.89,z+.193,.162,.166,.11);
    if(healer){
     box(color,x,y+.906,z+.25,.052,.291,.051);box(color,x,y+.91,z+.249,.212,.051,.056);
    }
   }else if(/Grave/i.test(n))box(iron,x,y+.68,z+.165,.166,.287,.056,[.237,0,0]);
   else if(/Builder|Engineer/.test(n))box(iron,...p,.143,.186,.344,[.232,0,0]);
   else if(/Herder|levy/i.test(n)){
    box(iron,...p,.297,.035,.035);
    for(const s of [-1,0,1])rod(iron,[x+s*.131,y+.534,z+.136],[x+s*.131,y+.815,z+.202],.017,.006);
   }else{
    rod(iron,p,[x,y+.545,z-.073],.064,.026);
    box(iron,x,y+.491,z+.246,.065,.185,.236,[.27,0,0]);
    for(const s of sides){
     const v=(a,t)=>[x+s*(.038-.035*t),y+.48+(.165+.149*t)*(a-.5)-.031*t,z+.307+.119*t+.047*Math.sin(a*pi)];
     for(let j=0;j<4;j++){
      const a=j*.25,f=a+.25;
      b.panel(s>0?silver:steel,[v(a,0),v(f,0),v(f,1),v(a,1)]);
     }
    }
    rod(iron,[x,y+.448,z+.113],[x,y+.603,z+.146],.059,.063,8);
   }
  }else if(banner||spear){
   const h=banner?2.619:/pike/i.test(n)?3.145:mount?2.781:2.262;
   const tip=[x-.111,h,z+.19];
   rod(oak,[x+.044,.191,z-.124],tip,.027,.021);
   rod(gold,[x-.1,h-.182,z+.161],tip,.036,.034);
   // Double-edged leaf head, with a ridged steel fuller and socket.
   for(const a of sides)for(const v of sides){
    const root=[x-.111,h-.018,z+.19],center=[x-.113,h+.077,z+.205+.025*v],top=[x-.121,h+.296,z+.231];
    const edge=[x-.113+.077*a,h+.074,z+.203],mid=[x-.119+.043*a,h+.193,z+.222];
    b.panel(v*a>0?steel:silver,[root,center,edge]);
    b.panel(v*a>0?steel:silver,[edge,center,top,mid]);
    b.panel(ivory,[edge,mid,top,[x-.119+.035*a,h+.19,z+.222+.003*v]]);
   }
   rod(iron,[x-.104,h-.089,z+.178],tip,.025,.039,8);
   if(/halberd/i.test(n)){
    for(const s of sides){
     const edge=(t,f)=>[x-.102+s*(.031-.026*f),h-.162+.32*t,z+.193+f*(.226+.041*Math.sin(t*pi))];
     for(let j=0;j<4;j++){
      const a=j/4,f=a+.25;
      b.panel(j%2?metal:steel,[edge(a,0),edge(f,0),edge(f,.81),edge(a,.81)]);
      b.panel(silver,[edge(a,.81),edge(f,.81),edge(f,1),edge(a,1)]);
     }
     b.panel(iron,[[x-.123+.034*s,h-.125,z+.172],[x-.119+.033*s,h+.034,z+.218],[x-.126,h+.072,z-.033]]);
    }
    rod(gold,[x-.106,h-.161,z+.167],[x-.11,h+.052,z+.197],.041,.039,7);
   }
   for(const t of [.45,.71,.83]){
    const f=u=>[x+.044-.155*u,.191+(h-.191)*u,z-.124+.314*u];
    rod(brass,f(t),f(t+.013),.032,.031,7);
   }
   if(mount||hero||banner||noble||spear&&!greek)pennant(b,k,tip[0],h,tip[2]);
   if(k.medieval&&spear){
    rod(iron,[x-.105,h-.216,z+.161],[x-.104,h-.176,z+.167],.035);
    rod(hide,[x+.044,.191,z-.124],[x+.034,.332,z-.105],.032,.03);
    for(let j=0;j<4;j++)rod(j%2?iron:brass,[x+.018-.009*j,y-.18+.078*j,z-.032+.012*j],[x+.009-.009*j,y-.103+.078*j,z-.02+.012*j],.032,.032,5);
   }
  }else if(/axe|berserk|raider/i.test(n)){
   rod(oak,[x,y-.242,z-.014],[x,y+.746,z+.181],.034);
   const bit=(a,t,s)=>[x+s*(.047-.043*t),y+.64+(.17+t*.257)*(a-.5)-.082*t,z+.146+.157*t+.188*t*Math.sin(.33+2.42*a)];
   for(const s of sides)for(let j=0;j<5;j++){
    const a=j*.2,f=a+.2;
    b.panel(iron,[bit(a,0,s),bit(f,0,s),bit(f,.83,s),bit(a,.83,s)]);
    b.panel(silver,[bit(a,.83,s),bit(f,.83,s),bit(f,1,s),bit(a,1,s)]);
   }
   box(brass,x,y+.64,z+.157,.105,.174,.075,[.234,0,0]);
   rod(hide,[x,y-.224,z-.01],[x,y+.082,z+.05],.046,.044);
  }else if(/mace|flail|bombs/i.test(n)){
   rod(oak,right,[x,y+.493,z+.101],.032);
   egg(iron,x,y+.553,z+.114,.181,.227,.187);
   for(let j=0;j<8;j++){
    const at=(d,u)=>[x+d*Math.sin(j*pi/4),y+.553+u,z+.114+d*Math.cos(j*pi/4)];
    b.panel(j%2?silver:metal,[at(.059,-.119),at(.16,-.058),at(.16,.064),at(.05,.119)]);
   }
   tube(brass,x,y+.433,z+.098,.081,.047,.056,8);
   tube(brass,x,y+.691,z+.122,.013,.067,.088,8);
  }else{
   const length=heavy&&!shield?1.015:.759,curve=east||/falx|blade/i.test(n);
   const grip=t=>[x-.024*t,y+t,z+.283*t];
   rod(boot,grip(-.175),grip(.154),.038,.036,8);
   for(let j=-4;j<4;j++)rod(j===-4||j===3?gold:hide,grip(.036*j),grip(.036*j+.013),.041,.042,6);
   egg(brass,...grip(-.171),.101,.113,.1,null,8);
   egg(color,x+.003,y-.168,z+.006,.059,.059,.022,null,6);
   const blade=(u,t,v)=>{
    const w=(.063-.019*t)*(1-ease((t-.805)/.195));
    return [x-.007-.075*t+u*w,y+.142+length*t,z+.039+.243*t+(curve?.216*t*t*t:0)+v*(1-Math.abs(u))*.021*(1-t*t)];
   };
   for(const s of sides){
    rod(brass,grip(.136),[x+s*.161,y+.107,z+.042],.043,.021,7);
    egg(gold,x+s*.163,y+.107,z+.042,.041,.044,.045,null,5);
    for(const v of sides)for(let j=0;j<6;j++){
     const a=j/6,f=a+1/6;
     b.panel(v*s>0?steel:metal,[blade(0,a,v),blade(s*.76,a,v),blade(s*.76,f,v),blade(0,f,v)]);
     b.panel(silver,[blade(s*.76,a,v),blade(s,a,v),blade(s,f,v),blade(s*.76,f,v)]);
    }
   }
   rod(brass,blade(0,.014,1),blade(0,.135,1),.012,.003,5);
  }
 }
}
const jewels={Fire:new T.Color(3.6,.084,.013),Ice:new T.Color(.021,1.45,3.8),Power:new T.Color(1.63,.092,2.77)};
function adorn(b,k){
 const {gear:tier,gem,ox,color,dark,nation,mount,shield,metal}=k,{box,tube,rod,egg,use}=b;
 const jewel=jewels[gem],edging=tier===3?gold:tier===2?silver:brass;
 if(ox){
  b.offset(0);use('beast');
  egg(jewel||edging,0,1.647,-.355,.19,.15,.19,null,6);return;
 }
 if(tier){
  for(const s of sides){
   use('arm'+s);
   if(!k.service&&!k.civ&&!k.gun)continue;
   tube(metal,.274*s,1.276,.009,.111,.14,.12,8,[0,0,.224*s]);
   tube(edging,.29*s,1.218,.009,.14,.143,.032,8,[0,0,.224*s]);
   if(tier>1){
    egg(metal,.278*s,1.327,.003,.258,.172,.256);
    for(let i=0;i<3;i++)egg(edging,(.262+i*.048)*s,1.279,.148-.012*i,.041,.039,.037,null,5);
   }
   if(tier>2&&!k.service){
    rod(edging,[.305*s,1.359,.016],[.41*s,1.487,-.022],.055,.004,6);
    rod(edging,[.27*s,1.082,.047],[.289*s,1.04,.074],.083,.076,7);
   }
  }
  use('body');
  tube(edging,0,1.332,.005,.176,.238,.063,10,null,.83);
  for(let i=0;i<tier;i++)tube(edging,0,.985+i*.046,0,.204+i*.011,.209+i*.011,.015,11,null,.804);
  if(tier>=2){
   use('head');
   tube(edging,0,1.611,.009,.188,.186,.033,11);
   if(tier===3&&!k.roman&&!k.civ&&!k.service){
    rod(edging,[0,1.716,-.011],[0,1.916,-.093],.049,.057);
    rod(color,[0,1.914,-.093],[.018,2.033,-.253],.073,.093);
    rod(color,[.018,2.033,-.253],[.024,1.896,-.499],.093,.009);
    rod(gold,[-.011,2.062,-.239],[.024,1.951,-.426],.035,.006);
   }
  }
 }
 if(!jewel)return;
 use('body');
 box(gold,0,1.241,.22,.134,.134,.049,[0,0,pi/4]);
 egg(jewel,0,1.24,.267,.131,.163,.087,null,6);
 use('head');
 egg(jewel,0,1.635,.209,.081,.088,.079,null,6);
 if(shield){
  use('buckler');
  egg(jewel,(mount?.436:.359)-.049,1.063,.605,.155,.16,.126,null,7);
 }
 for(const s of sides){
  use('arm'+s);
  egg(jewel,.276*s,1.399,.026,.097,.088,.108,null,6);
 }
}
const smiths=new WeakMap();
function upgradeVehicle(figure,gear,gem){
 if(!gear&&!gem)return figure;
 // Gild fittings and inlay the timberwork without increasing draw calls.
 const dye=jewels[gem],key=gear+'|'+gem,brassTint=new T.Color(0xf6d68d);
 figure.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const g=mesh.geometry;
  if(!smiths.has(g))smiths.set(g,new Map());
  const variants=smiths.get(g);
  if(!variants.has(key)){
   const upgraded=new T.BufferGeometry();
   for(const name in g.attributes)upgraded.setAttribute(name,g.attributes[name]);
   upgraded.setIndex(g.index);upgraded.boundingSphere=g.boundingSphere;
   const c=g.attributes.color.clone(),rgb=new T.Color();
   for(let i=0;i<c.count;i++){
    rgb.fromBufferAttribute(c,i);
    if(rgb.r<.17&&rgb.b>rgb.r*.93&&rgb.g<.19)rgb.lerp(brassTint,.105*gear);
    if(rgb.r>.62&&rgb.g<.68&&rgb.r>1.3*rgb.g&&rgb.b<.17){
     if(dye)rgb.lerp(dye,.68);
     else rgb.multiplyScalar(1+gear*.21);
    }
    c.setXYZ(i,rgb.r,rgb.g,rgb.b);
   }
   upgraded.setAttribute('color',c);variants.set(key,upgraded);
  }
  mesh.geometry=variants.get(key);
 });
 return figure;
}
// Two-link inverse kinematics, in the local space of the torso or pelvis.
// The end joint counter-rotates so the boot or weapon retains its own orientation.
const axis=new T.Vector3(),hinge=new T.Vector3(),basis=new T.Vector3(),inverse=new T.Quaternion();
const handPoint=new T.Vector3(),footPoint=new T.Vector3(),handLeft=new T.Vector3(),handRight=new T.Vector3();
export function reach(upper,lower,end,target,px,py,pz){
 const a=lower.position.length(),b=end.position.length();
 axis.subVectors(target,upper.position);
 const d=Math.min(a+b-.0001,Math.max(Math.abs(a-b)+.0001,axis.length()));
 axis.normalize();
 const along=(a*a+d*d-b*b)/(2*d);
 hinge.set(px,py,pz).addScaledVector(axis,-hinge.dot(axis)).setLength(Math.sqrt(Math.max(0,a*a-along*along))).addScaledVector(axis,along);
 upper.quaternion.setFromUnitVectors(basis.copy(lower.position).normalize(),hinge.normalize());
 inverse.copy(upper.quaternion).invert();
 target.copy(upper.position).addScaledVector(axis,d);
 axis.multiplyScalar(d).addScaledVector(hinge,-a).applyQuaternion(inverse).normalize();
 lower.quaternion.setFromUnitVectors(basis.copy(end.position).normalize(),axis);
 end.quaternion.copy(lower.quaternion).invert().multiply(inverse);
}
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function climb(r,k,phase,t){
 // Each foot advances by two .306 m rungs, planted for half the cycle.
 // Negative phases reverse the same path for a controlled descent.
 const spin=phase*2*pi,sway=Math.sin(spin);
 r.waist.position.x=.034*sway;
 r.waist.position.y=.676-.014*Math.cos(spin*2);
 r.body.rotation.set(.19+.025*Math.cos(spin*2),-.044*sway,.035*sway);
 r.head.rotation.set(-.42+.04*Math.sin(t*5),.09*sway,0);
 if(r.cape){r.cape.rotation.x=-.13+.045*Math.cos(spin);r.train.rotation.set(0,.144*sway,0)}
 const bodyY=r.waist.position.y+r.body.position.y;
 const center=r.waist.position.x;
 for(const s of sides){
  const f=phase+(s>0?.5:0),p=f-Math.floor(f),h=p<.5?p+.5:p-.5;
  const footLift=p>.5?Math.sin(2*pi*(p-.5)):0,handLift=h>.5?Math.sin(2*pi*(h-.5)):0;
  footPoint.set(.141*s-center,.377+.612*(ease(2*p-1)-p)-r.waist.position.y,.319-.104*footLift);
  reach(r['leg'+s],r['shin'+s],r['foot'+s],footPoint,.49*s,0,1);
  r['foot'+s].rotateX(.17*footLift);
  handPoint.set(.198*s-center,1.465+.612*(ease(2*h-1)-h)-bodyY,.447-.117*handLift);
  handPoint.applyQuaternion(inverse.copy(r.body.quaternion).invert());
  reach(r['arm'+s],r['elbow'+s],r['hand'+s],handPoint,.82*s,-.79,-.29);
  // Sling equipment on the back instead of swinging it with the arms.
  if(s<0){
   if(r.tool){
    r.tool.position.set(-.304,.028,-.324).sub(handPoint);
    r.tool.rotation.set(k.spear||k.banner?-.236:-.41,.03,.256);
   }
   if(r.sling){r.sling.position.set(-.205,-.26,-.304).sub(handPoint);r.sling.rotation.set(-.52,0,.7);r.shaft.scale.setScalar(.0001)}
   if(r.horn){r.horn.position.set(-.206,.045,-.204).sub(handPoint);r.horn.rotation.set(-1.55,0,.08)}
  }else{
   if(r.buckler){
    r.buckler.position.set(.048,.1,-.217).sub(handPoint);
    r.buckler.rotation.set(-.19,pi,.17);
   }
   if(r.stock){
    r.stock.position.set(-.024,.028,-.37).sub(handPoint);
    r.stock.rotation.set(-1.318,.032,.839);
    if(r.nock){
     r.nock.position.z=-.29;r.shaft.scale.setScalar(.0001);
     r.shaft.position.set(0,0,0);r.shaft.quaternion.identity();
     r.limb1.rotation.y=r['limb-1'].rotation.y=0;
    }
   }
   if(r.bow){
    r.bow.position.set(-.133,.06,-.34).sub(handPoint);
    r.bow.rotation.set(-.15,pi,.46);
    r.nock.position.z=-.257;r.shaft.scale.setScalar(.0001);
    r.limb1.rotation.x=r['limb-1'].rotation.x=0;
   }
  }
 }
}
function archery(r,attack,watch,phase,t,scan,stride,horse,hipQuiver){
 // At the phase wrap the string flies forwards but the draw hand continues
 // backwards past the cheek. The bow arm stays extended through the shot.
 const recover=attack?1-ease((phase-.048)/.177):0,load=attack?ease((phase-.385)/.427):0;
 const fetch=attack?ease((phase-.073)/.136)*(1-ease((phase-.237)/.158)):0;
 const loose=attack?ease(phase/.05)*(1-ease((phase-.094)/.108)):0;
 const ready=load+recover,draw=load+(attack?1-ease(phase/.054):0);
 const torso=(horse?.035:.32)+ready*.376,turn=watch?.154*scan:0;
 const pitch=(watch?.135:.236)*(1-ready)-.063*ready+.065*stride+.017*Math.sin(t*2.7);
 const kick=attack?Math.sin(phase*67)*Math.exp(-phase*19):0;
 const depth=.257+.399*draw-.035*kick;
 const flex=.312*draw-.084*kick;
 r.limb1.rotation.x=-flex;r['limb-1'].rotation.x=flex;
 r.body.rotation.set(.042+.047*Math.abs(stride)-.057*ready,-torso+turn-.047*loose,0);
 r.head.rotation.y=torso-.087+(watch?.44*scan:attack?0:.086*Math.sin(t*.91))-.57*fetch;
 r.head.rotation.x=.037-.083*ready+.022*Math.sin(t*2.212);
 r.head.rotation.z=.074*ready;
 r.bow.rotation.set(pitch-.062*kick+.068*loose,torso,-.142*(1-ready)+.043*kick,'YXZ');
 // Draw alongside the neck so the lower limb clears the horse's crest.
 handLeft.set(horse?.294-.112*ready:(watch?-.077:-.031)-.101*ready,.309+.208*ready+.03*stride,.526+.231*ready).applyAxisAngle(yAxis,torso);
 reach(r.arm1,r.elbow1,r.hand1,handLeft,1,-1,.1);
 r.nock.position.z=-depth;
 const anchor=attack&&phase<.22?.257+.399*recover:depth;
 handRight.set(-.102*loose,.017*loose,-anchor-.098*loose).applyQuaternion(r.bow.quaternion).add(handLeft);
 if(fetch)handRight.lerp(hipQuiver?basis.set(-.332,.115,.114):basis.set(-.359,.613,-.194),fetch);
 // On a hip draw, keep the elbow outside the chest as the hand rises.
 const elbowY=hipQuiver?-1.14+ready*1.14-fetch*.25:-1.14+ready*1.16+fetch*.98;
 const elbowZ=hipQuiver?.12-.24*fetch:horse?.89-ready*.38:-.38-ready*.77;
 reach(r['arm-1'],r['elbow-1'],r['hand-1'],handRight,-.84,elbowY,elbowZ);
 r.shaft.scale.setScalar(attack?Math.max(.0001,ease((phase-.293)/.092)):1);
}

// A foot travels backwards at world speed throughout support. Its sole
// rolls from the heel to the toes about a fixed contact point. The cubic
// swing returns it to the next heel strike with matching ground velocity.
export function placeBoot(out,p,s,length,stance,run,weight){
 const q=Math.max(0,(p-stance)/(1-stance));
 const heel=-.183-.062*run,push=.345+.168*run;
 const pitch=p<stance?heel*(1-ease(p/(stance*.19)))+push*ease((p/stance-.72)/.28):
  push+(.192+.318*run)*ease(q/.25)-(push+.192+.318*run-heel)*ease((q-.25)/.642);
 const pivot=pitch>0?.212:-.081,cos=Math.cos(pitch),sin=Math.sin(pitch);
 const clearance=(.086+.139*run)*Math.sin(q*pi)**2*(1.16-.32*q);
 out.x=s*(.157-(.022+.018*run)*weight);
 out.y=.115+weight*(clearance+.113*(cos-1)+pivot*sin);
 out.z=-s*.052*(1-weight)+weight*(length*(stance*.5-p+ease(q))+pivot*(1-cos)+.113*sin);
 out.pitch=pitch*weight;
}

function animate(r,k,seed){
 const {mount,horse,ox,elephant,bow,gun,spear,drummer,horn,shield,banner}=k;
 const hooves=[];
 if(horse)for(const side of sides)for(const fore of sides){
  const suffix=side+'x'+fore,name='animal'+suffix;
  hooves.push({upper:r[name],lower:r[name+'k'],hoof:r['hoof'+suffix],fore,beat:side*fore});
 }
 const shift=r.waist?.position.y,lift=r.beast?.position.y;
 // One pair of temporary contact points per rig, never per frame.
 const march=!mount&&!k.civ;
 const boots=march?[{},{}]:null;
 const cadence=11.85+.313*Math.sin(seed*6.37),length=2.85*2*pi/cadence;
 const carriage=1+.088*Math.sin(seed*11.87);
 const lungRate=1.89+.166*Math.sin(seed*17),glanceRate=.59+.068*Math.cos(seed*13);
 let wasClimbing=false;
 const stowed=[r.tool,r.buckler,r.bow,r.stock,r.horn,r.sling].filter(Boolean);
 // The stance part of each stride travels backwards at precisely world
 // speed. A smooth return arc matches that same velocity at both contacts.
 const beat=(p,opposite)=>{const a=p+(opposite?.5:0);return a-Math.floor(a)};
 function tick(time,state='idle',phase,locomotionSeconds,unit,motion){
  const climbing=state==='climb'&&!mount,watch=state==='watch'&&!mount;
  if(phase==null)phase=climbing?time*1.65/.612:state==='work'?time%1:0;
  const walk=state==='walk',idle=state==='idle',work=state==='work',attack=state==='attack'||work,
    t=time+seed,rate=mount?(elephant?5.4:10.46):11.85,
    step=((locomotionSeconds??time)+seed)*(march?cadence:rate),cycle=step/(2*pi),
    moving=march&&(walk||idle),
    speed=motion?.speed??(walk?2.85:0),
    weight=moving?(motion?.walk??(walk?1:0))*ease(speed/.58):0,
    still=moving?1-weight:idle?1:0,
    run=moving?ease((speed-1.42)/1.92):0,
    stance=.493-.087*run,angle=step-pi*stance,
    stride=moving?-Math.sin(angle)*weight:walk?Math.cos(step):0,
    support=moving?Math.cos(angle)*weight:walk?Math.sin(step):0,
    breath=still?still*Math.sin(t*lungRate+.26*Math.sin(t*lungRate)):0,
    spring=walk?Math.abs(support)*.039:idle?.005*breath:Math.sin(t*2.67)*.005,
    swing=attack?Math.sin(pi*phase):0,impact=swing*swing;
  // Look, hold, and return. Feet stay rooted as the pelvis transfers
  // weight and the shoulders follow the glance by a fraction of a beat.
  const gaze=still?Math.sin(t*glanceRate):0;
  const glance=still?still*Math.sign(gaze)*ease((Math.abs(gaze)-.743)/.214):0;
  const lean=still&&!mount?.033*still*Math.sin(t*.737+.41*Math.sin(t*.825)):0;
  // Combat lands at the simulation hit, phase zero. Tools follow a slower
  // overhead work stroke followed by a weighted recovery.
  const part=attack?(work?phase:(phase+.62)%1):0;
  const raise=ease(part/.36)*(1-ease((part-.38)/.226));
  const contact=ease((part-.385)/.235)*(1-ease((part-.662)/.338));
  const follow=ease((part-.616)/.164)*(1-ease((part-.78)/.22));
  const melee=attack&&!bow&&!gun&&!drummer&&!horn&&!banner;
  const recoil=attack?Math.sin(Math.min(1,phase/.155)*pi)*Math.exp(-5*phase):0;
  if(mount){
   r.beast.position.y=lift+spring;
   r.beast.rotation.x=stride*.039+.068*swing;
   r.muzzle.rotation.x=stride*.084+Math.sin(t*1.72)*.042-.112*swing+.041*breath;
   r.muzzle.rotation.y=Math.sin(t*1.418)*.04-.119*glance;
   if(r.horseCrest)r.horseCrest.rotation.set(.118*stride+.068*Math.sin(t*5.387),.094*support,.089*Math.cos(t*4.77));
   r.tail.rotation.z=Math.sin(t*3.23)*.142+.121*support;
   r.tail.rotation.x=.066*Math.cos(t*2.21)+(walk?.24+.101*stride:0);
   if(elephant){
    r.trunk.rotation.x=-.2*stride-.634*swing+.097*breath;
    r.trunk.rotation.z=idle?.12*Math.sin(t*1.36):.061*support;
   }
   if(horse){
    // A diagonal pair of feet stays planted while the opposite pair swings
    // through. Solve each knee in the moving frame of the horse's body.
    r.beast.position.y=lift+(walk?-.052-.066*Math.cos(step*2+.47):spring);
    r.beast.rotation.x=.013*stride+.023*contact;
    r.beast.rotation.z=.013*support;
    r.muzzle.rotation.x+=.048*Math.sin(step*2)*(walk?1:0)-.055*contact;
    for(const {upper,lower,hoof,fore,beat} of hooves){
     const u=cycle+(beat>0?0:.5),p=u-Math.floor(u),swingTime=Math.max(0,(p-.425)/.575);
     const liftFoot=walk?Math.sin(swingTime*pi):0;
     const dz=walk?4.25*(2*pi/rate)*(.2125-p+ease(swingTime)):0;
     footPoint.set(upper.position.x,.125+.202*liftFoot-r.beast.position.y,upper.position.z+dz);
     footPoint.applyQuaternion(inverse.copy(r.beast.quaternion).invert());
     reach(upper,lower,hoof,footPoint,0,0,fore);
     hoof.rotateX(-r.beast.rotation.x+.389*liftFoot);
     hoof.rotateZ(-r.beast.rotation.z);
    }
   }else for(const s of sides)for(const d of sides){
    const name='animal'+s+'x'+d;
    r[name].rotation.x=stride*s*d*(elephant?.227:.387);
    r[name+'k'].rotation.x=walk?Math.max(0,Math.cos(step)*s*d)*.416:0;
   }
   if(k.loose){
    const lower=phase
    r.muzzle.rotation.x+=lower*(1.46+.039*Math.sin(t*5.86))
    r.muzzle.position.y=.18-.246*lower
    r.muzzle.position.z=.51+.13*lower
    r.muzzle.rotation.y+=Math.sin(t*1.17)*(.124-.06*lower)
    r.tail.rotation.z+=.334*Math.sin(t*5.73)*Math.max(0,Math.sin(t*.8))**5
    return
   }
   if(ox)return;
  }
  if(wasClimbing&&!climbing){
   for(const anchor of stowed){anchor.position.set(0,0,0);anchor.quaternion.identity()}
   for(const s of sides)for(const part of ['foot','shin','elbow','hand'])r[part+s].quaternion.identity();
   r.waist.position.x=0;r.body.rotation.z=0;
  }
  wasClimbing=climbing;
  for(let i=0;r['silk'+i];i++){
   const cloth=r['silk'+i];
   cloth.rotation.y=.222*Math.sin(t*4.62-i*1.67)+.085*stride;
   cloth.rotation.z=.063*Math.sin(t*3.48-i*1.35);
  }
  r.waist.rotation.set(0,0,0);
  r.body.rotation.z=0;
  if(climbing){climb(r,k,phase,t);return}
  const scan=watch?Math.sin(t*1.24+.391*Math.sin(t*2.48)):0;
  const braced=!mount&&(watch||attack);
  if(moving){
   r.waist.position.x=(.041-.022*run)*support+lean;
   const bob=Math.cos(2*angle+.18);
   const height=shift-.048-.029*run+(.031-.059*run)*bob;
   let y=(shift-.013)*still+.005*breath+height*weight;
   // Solve both contacts before posing either leg. Lower the pelvis where
   // needed so neither leg snaps straight or drags the sole off the ground.
   for(const s of sides){
    const target=boots[s<0?0:1],hip=r['leg'+s].position;
    placeBoot(target,beat(cycle,s<0),s,length,stance,run,weight);
    const x=target.x-r.waist.position.x-hip.x,z=target.z-hip.z;
    const ceiling=target.y-hip.y+Math.sqrt(Math.max(0,.697**2-x*x-z*z));
    const gap=Math.max(0,.03-Math.abs(ceiling-y));
    y=Math.min(y,ceiling)-gap*gap/.12;
   }
   r.waist.position.y=y;
   // The chest counter-rotates against the advancing thigh. A little roll
   // towards the loaded leg keeps the head above the supporting boot.
   r.body.rotation.x=.017-.027*breath+(carriage*(.046+.153*run)+.019*Math.sin(angle*2-.55))*weight;
   r.body.rotation.y=(.105+.094*run)*stride+.034*support+.049*glance;
   r.body.rotation.z=-(.041+.029*run)*support+.78*lean;
  }else{
   r.waist.position.x=walk&&!mount?.027*support:lean;
   r.waist.position.y=shift+(mount?.12*spring:walk?-.056-.04*Math.cos(2*step+.248):spring-(braced?.034+.049*contact:idle?.013:0));
   const saddle=walk&&horse?.036*Math.sin(2*step-.39):0;
   r.body.rotation.x=(walk?.089:.017)+(idle?-.027*breath:.019*Math.sin(t*2.8))+saddle+(melee?(work?.49:.174)*contact-.088*raise:gun?-.116*recoil:.082*impact);
   r.body.rotation.y=.122*stride+.049*glance+(melee?.284*contact-.369*raise-.149*follow:gun?-.296-.064*recoil:-.07*swing);
   r.body.rotation.z=-.048*support+.78*lean+(melee?.084*contact-.116*raise:0);
  }
  const look=.087*Math.sin(t*.91)+.124*Math.sin(t*.438)**9;
  r.head.rotation.y=look*(attack?0:1)+.243*glance-.72*r.body.rotation.y;
  r.head.rotation.x=-r.body.rotation.x*.51+.026*Math.cos(t*2)-.048*Math.abs(glance)+(work?.326*contact:0);
  r.head.rotation.z=-r.body.rotation.z*.48;
  if(watch){
   r.body.rotation.set(.061+.013*Math.cos(t*2.2),.16*scan-(gun||k.cross?.373:0),0);
   r.head.rotation.set(.117+.068*Math.cos(t*2.48),.472*scan+(gun||k.cross?.363:0),0);
  }
  if(r.cape){
   r.cape.rotation.x=.131*stride+.038*Math.sin(t*3.5)+(moving?.026+(.205+.146*run)*weight:walk?.308:.026)+.11*contact;
   r.train.rotation.x=(moving?.05+.12*weight:walk?.17:.05)*Math.sin(4.5*t-.43)+.093*support;
   r.train.rotation.y=.123*Math.cos(3.76*t)+.079*stride;
  }
  for(const s of sides){
   const thigh=r['leg'+s],calf=r['shin'+s],ankle=r['foot'+s];
   if(moving){
    const target=boots[s<0?0:1];
    footPoint.set(target.x-r.waist.position.x,target.y-r.waist.position.y,target.z);
    reach(thigh,calf,ankle,footPoint,s*(.16-.105*weight),0,1);
    ankle.rotateX(target.pitch);
    ankle.rotateY(s*(.088-.064*weight));
   }else if(!mount&&walk){
    const p=beat(cycle,s<0),q=Math.max(0,(p-.454)/.546);
    const dz=2.85*(2*pi/rate)*(.227-p+ease(q)),sweep=Math.sin(q*pi);
    const liftFoot=.122*sweep*(1.17-.37*q);
    footPoint.set(s*.141-r.waist.position.x,.115+liftFoot-r.waist.position.y,thigh.position.z+dz);
    reach(thigh,calf,ankle,footPoint,.118*s,0,1);
    ankle.rotateX(.344*Math.sin(q*2*pi)+.146*sweep);
   }else if(idle&&!mount){
    footPoint.set(s*.157-lean,.115-r.waist.position.y,-s*.052);
    reach(thigh,calf,ankle,footPoint,.16*s,0,1);
    ankle.rotateY(s*.088);
   }else if(braced){
    const forward=melee?.077*contact:0;
    footPoint.set(s*.177,.115-r.waist.position.y,s*.162+forward*(s>0?1:0));
    reach(thigh,calf,ankle,footPoint,.207*s,0,1);
    ankle.rotateY(s*.157);
   }else{
    thigh.rotation.set(mount?0:s*.052,0,0);
    calf.quaternion.identity();ankle?.quaternion.identity();
   }
   if(r.bow||r.stock||r.sling)continue;
   const lifted=bow||gun||drummer||horn;
   const a=lifted?.041:mount?.063:shield||s<0?.207:.361;
   const arm=r['arm'+s],elbow=r['elbow'+s],hand=r['hand'+s];
   arm.rotation.set(s*stride*a+.018*Math.sin(t*2.87+.28*s),0,s*(walk?.041:.013));
   elbow.rotation.set(walk&&!lifted?-.065-.089*Math.max(0,-stride*s):0,0,0);
   hand.quaternion.identity();
   if(moving&&!lifted){
    const guarding=s>0&&r.buckler,gripping=s<0&&r.tool;
    const pulse=s*(stride+.171*support),pump=guarding?.151+.077*run:gripping?.316+.163*run:.511+.259*run;
    arm.rotation.x=pulse*pump*carriage+.018*Math.sin(t*2.87+.28*s);
    arm.rotation.y=s*(.059+.08*run)*weight;
    arm.rotation.z=s*(.013+(.058+.041*run)*weight);
    // Keep the forearm bent on the drive. The wrist absorbs the swing so
    // shields protect the chest and long shafts do not whip back and forth.
    elbow.rotation.x=-(guarding?.033:gripping?.096+.177*run:.29+.603*run)*weight+
      (guarding?.052:gripping?.142:.186)*pulse;
    hand.rotation.x=-.855*elbow.rotation.x-(guarding?.914:gripping?.693:.331)*arm.rotation.x*weight;
    if(guarding)hand.rotation.y=.157*weight-.53*r.body.rotation.y;
   }
   if(drummer)arm.rotation.x+=Math.sin(t*11.142)*s*.23;
   if(horn&&s<0)elbow.rotation.x=-.051+.047*Math.sin(t*2.7);
   if(watch){
    if(gun||k.cross)arm.rotation.x=.157+.021*Math.sin(t*2.81);
    else if(shield&&s>0){arm.rotation.x=-.205;arm.rotation.y=-.22}
    else if(s<0&&!banner&&!horn){arm.rotation.x=-.25;arm.rotation.z=-.096}
   }
   if(attack){
    if(s<0&&!banner){
     if(spear){
      arm.rotation.set(.269*raise-.889*contact,-.213*contact,-.188*raise);
      elbow.rotation.x=-.331*raise+.269*contact;
     }else{
      arm.rotation.set(-1.144*raise-.703*contact+.39*follow,-.388*raise+.316*contact,-.47*raise+.18*contact);
      elbow.rotation.x=-.284*raise+.414*contact;
     }
    }else if(s>0){
     arm.rotation.x-=shield?.203*raise+.106*contact:.216*raise-.22*contact;
     arm.rotation.y=shield?.27*contact:-.262*raise;
    }
   }
  }
  if(r.stock)aimStock(r,k,reach,attack,watch,phase,t,scan,stride);
  if(r.sling)windSling(r,reach,attack,phase,t,stride);
  if(r.bow)archery(r,attack,watch,phase,t,scan,stride,mount,k.paddedBow);
  if(moving&&(r.stock||r.bow||r.sling)){
   const bend=(.036+.096*run)*weight;
   r.body.rotation.x+=bend;
   r.body.rotation.y+=.057*stride;
   r.body.rotation.z-=.043*support;
   r.head.rotation.x-=.62*bend;
   r.head.rotation.y-=.051*stride;
  }
  if(r.tool){
   const lower=spear?(watch?.692:mount?.392:.078):.096;
   r.tool.rotation.x=banner?0:spear?lower+.65*raise+(mount?1.619:1.901)*contact:.047-.14*raise+1.528*contact+.456*follow;
   r.tool.rotation.y=melee?-.046*raise+.151*contact:0;
   r.tool.rotation.z=k.civ?.196:melee?.31*raise-.187*contact:0;
   if(moving&&!banner){
    r.tool.rotation.x+=(spear?.152:.216)*run*weight+.039*support;
    r.tool.rotation.z+=.119*weight+.046*stride;
   }
   if(work&&k.civ&&!k.priest&&!k.healer&&!mount){
    // Both hands meet the handle: the left braces the heel of the shaft.
    r.tool.rotation.set(.356-.874*raise+1.399*contact,0,.187);
    handRight.set(-.088,.091+.412*raise-.292*contact,.449-.124*raise+.042*contact);
    reach(r['arm-1'],r['elbow-1'],r['hand-1'],handRight,-1,-.77,.16);
    handLeft.set(0,-.185,-.04).applyQuaternion(r.tool.quaternion).add(handRight);
    reach(r.arm1,r.elbow1,r.hand1,handLeft,1,-.86,.24);
   }
  }
 }
 return tick;
}
let serial=0;
export function character(item,era=1,nation='France',color='#b42829',gear=0,gem=null,female=false,phaseSeed,viking){
 if(!isVikingFigure(viking))viking=undefined;
 const engine=/howitzer|ironclad|armoured cruiser/i.test(item.n);
 if(!engine&&(item.s==='ships'||item.s==='machines'||(item.s==='newunits'&&['wagon','cannon','fish','ship','flame'].includes(item.i)))){
  const boat=item.s==='ships'||['ship','fish','flame'].includes(item.i);
  const model=upgradeVehicle(vehicle(item,era,nation,color,phaseSeed),gear,gem);
  return weatherVehicle(model,item.s==='machines'&&era<=4,boat,phaseSeed??(++serial*1.67)%17);
 }
 female=Boolean(female&&(item.n==='Landed lord'||item.n==='Sovereign'));
 const key=[item.n,era,nation,color,gear,gem,female,item.rideOverride,viking,item.royalStyle,item.artKey].join('|');
 if(!cache.has(key)){
  const b=sculpt(),k=kit(item,era,nation,color,gear,gem,female);
  if(k.royal){k.roman=false;k.metal=[0x56637b,0x899aa7,0xaabbd2,0xe6b459][gear]||steel}
  if(k.royal&&item.royalStyle==='obsidian'){
   k.obsidian=true;k.metal=[0x262934,0x2a2e3b,0x343a47,0x3c404b][gear]||0x252731
   k.cloth=0x171820;k.dark=0x12141a;k.heavy=true
  }
  orderKit(k,item.artKey)
  if(item.civic)civicKit(k,item.civic)
  if(viking)norseKit(k,viking,item.rideOverride)
  k.sling=k.bow&&/sling/i.test(k.n)
  k.ranged=!k.civ&&!k.royal&&(k.bow||k.gun)
  if(engine)industrialVehicle(b,k,jewels[gem]);
  else{
   if(k.mount)b.offset(fourLegs(b,k),k.elephant?-.17:-.131);
   if(!k.ox&&!k.loose){outfit(b,k);head(b,k);arms(b,k);if(k.service)fieldKit(b,k);if(k.viking)norseMantle(b,k)}
   if(!k.royal&&!viking&&!k.order&&(gear||gem))adorn(b,k);
  }
  cache.set(key,{...b.finish(),k});
  if(cache.size>108)cache.delete(cache.keys().next().value);
 }
 const {g,joint,k}=cache.get(key),group=new T.Group(),mesh=new T.SkinnedMesh(g,surfaceFor()),rig={},stack=[];
 group.name=item.n;group.add(mesh);
 for(const {name,parent,x,y,z} of joint){
  const bone=rig[name]=new T.Bone();stack.push(bone);
  bone.name=name;bone.position.set(x,y,z);
  if(parent){
   const bind=joint.find(j=>j.name===parent);
   bone.position.sub(new T.Vector3(bind.x,bind.y,bind.z));rig[parent].add(bone);
  }else mesh.add(bone);
 }
 mesh.bind(new T.Skeleton(stack));
 mesh.boundingSphere=g.boundingSphere.clone();mesh.castShadow=mesh.receiveShadow=true;
 // Canvas supplies a fixed phase when baking a sequence of gait sprites.
 // tick sets these bone angles from scratch each frame, including at pause.
 if(!engine&&rig.body&&rig.head)group.userData.react=(t,tired,hit,side,rally,cold,resting,guarded)=>{
  const breath=.5+.5*Math.sin(t*4.3),shiver=cold&&resting?.018*Math.sin(t*18.5)*Math.max(0,Math.cos(t*2.6)):0
  rig.body.rotation.x+=(resting?.116:.044)*tired+.046*tired*breath-.115*rally-.082*hit+(guarded?.059:0)
  rig.body.rotation.y+=.154*hit*side+shiver
  rig.head.rotation.z+=.128*hit*side+shiver
  rig.head.rotation.x+=.145*tired+.122*hit-.133*rally
  if(resting)rig.head.rotation.y+=.25*Math.sin(t*.89)*Math.max(0,Math.sin(t*.45))
 }
 const seed=phaseSeed??(++serial*1.67)%17;
 group.userData.tick=(engine?motorTick:animate)(rig,k,seed);
 if(engine&&!k.ship)carriageMotion(group.userData,rig.base,seed,rig.wheels);
 group.userData.dispose=()=>mesh.skeleton.dispose();
 if(viking)norseMotion(group,rig,k,reach)
 group.userData.tick(0,'idle',0);
 return group;
}
