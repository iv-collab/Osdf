import {digging,oreShare,isMine} from './goldfields.js'
import {cart,mineSprite} from './gold-canvas.js'
import {fjordStyle} from './fjord.js'
import {hasSpringald} from './stone-combat.js'
import {previewBay} from './stone-preview.js'
import {lotSize} from './lot-sizes.js'
import {batteryLayer,paintBattery} from './engine-sprite.js'
import {villageLayer} from './village-sprite.js'
import {strongholdLayer,strongholdDetails} from './stronghold-sprite.js'
import {bankPainter,frozenChannel,currents,boatFoam} from './river-canvas.js'
import {bagModel,dropTier,sackRadius} from './drop-bag.js'
import {readyWall,shieldStride} from './shield-rig.js'
import {royalModel} from './glory.js'
import {vents} from './caldera.js'
import {relicLayer,relicLight,omenLight} from './relic-canvas.js'
import {dress,outfitKey} from './worn.js'
import {attackPhase} from './attack-motion.js'
import {rangedFamily} from './ranged.js'
import {gait} from './heroMotion.js'
import {byzantineKey} from './byzantineStyle.js'
import {districtStyle} from './burgh.js'
// Orthographic software renderer for devices without WebGL2.
// Mesh silhouettes, vertex paint and the shared masonry atlas come from the game assets.
import * as T from 'three';
import {addWild,paintWild,fishWork,fishingSprite} from './wildCanvas.js';
import {canopy,treeMotion,drawTree} from './canopy2d.js';
import {windPressure} from './grove-wind.js'
import {B,items,rand,clamp,main,orderKnights} from './world.js';
import {bridgeLights} from './flames.js';
import {bespoke,modelFor} from './companyModels.js';
import {nativeHorse,rideModel} from './mounts.js';
import {building} from './buildings.js';
import {character} from './units.js';
import {folkModel} from './folk-model.js';
import {folkRole,folkKey} from './folk-profile.js';
import {folkAction} from './folk-motion.js';
import {castPose} from './riverMotion.js';
import {looseModel,graze} from './courser.js';
import {bridges} from './bridges.js';
import {isFort,isGate,deckHeight} from './walls.js';
import {fortModel,damageMerlon} from './fortmodel.js';
import {stoneWear,fracture,fallenStone,litPanes} from './stone-canvas.js';
import {stonePart} from './stone-kit.js';
import {contactPrint,groundCover,outcrop,sunlight} from './valeGround2d.js'
import {buildingScale,footprint,unitScale,horseScale,wildlifeScale,rungPitch,storeyHeightFactor} from './scale.js';
import {softwareRoads} from './roadArt.js'
import {roadMask} from './streets.js';
import {volcanoCanvas} from './volcanoCanvas.js';
import {vikingCanvas,driftSnow} from './vikingCanvas.js';
import {vikingShip,isNorthShip} from './vikingShip.js';
import {isVikingFigure} from './vikingModels.js';

const {sin,cos,min,max,abs,round,floor,PI}=Math,tau=PI*2,shapes=new Map(),assets=new Map(),tints=new WeakMap();
let memory=0,last;
// Low meadow, sunlit patches, deep and shallow water, cart road, wildflowers.
const landscapes={
 amber:[[100,104,53],[178,129,53],[36,109,108],[109,162,132],[194,151,98],['#efa233','#fea748','#b44724']],
 alpine:[[53,94,74],[120,146,101],[34,89,127],[108,173,187],[165,147,122],['#d2daee','#cfacfa','#efefee']],
 delta:[[36,92,62],[122,153,76],[32,99,86],[102,153,109],[159,132,90],['#ffe275','#dbe986','#adbe92']],
 steppe:[[137,116,53],[228,187,86],[43,112,113],[132,161,124],[202,159,102],['#fff2bf','#edcb68','#d34423']],
 sakura:[[70,111,52],[153,180,85],[35,103,127],[114,175,168],[202,164,126],['#ffe6e6','#f4acb5','#ffe7b6']]
};
function paper(width,height){
 const c=document.createElement('canvas');
 c.width=width;c.height=height;
 return c.getContext('2d',{alpha:true,willReadFrequently:true});
}
// Bake streets into the visible terrain tiles once and after construction.
function streetArt(s){
 const m=s.map,lines=[],mask=roadMask(m,s.nodes,(...p)=>lines.push(p));
 const tile=paper(96,96),R=rand(m.seed+421);
 tile.fillStyle='#867059';tile.fillRect(0,0,96,96);
 for(let y=0;y<32;y++)for(let x=-1;x<16;x++){
   const k=floor(R()*28)-14,i=x*6+(y%2)*3;
   tile.fillStyle='rgb('+(188+k)+','+(164+k)+','+(127+k)+')';
   tile.fillRect(i,y*3,5.6,2.52);
   tile.fillStyle='#ffefd53b';tile.fillRect(i,y*3,5.6,.65);
 }
 const paving=tile.createPattern(tile.canvas,'repeat');
 paving.setTransform(new DOMMatrix().scale(28/256));
 const land=new Path2D();
 land.rect(-40,-40,m.size+80,m.size+80);
 for(const side of [-1,1])for(let i=0;i<=m.size*4;i++){
   const z=side===-1?i/4:m.size-i/4,x=m.river(z)+side*(m.half(z)+.54);
   if(side===-1&&!i)land.moveTo(x,z);else land.lineTo(x,z);
 }
 land.closePath();
 let lastId=-1;
 function sync(){
   if(lastId===s.id)return;
   lastId=s.id;
   mask.expansion(s.things);
 }
 function pave(entry,x0,z0,L){
   if(lines.length===entry.painted)return;
   entry.painted=lines.length;
   const local=lines.filter(([x,z,u,v,w])=>max(x,u)+w>x0&&min(x,u)-w<x0+L&&max(z,v)+w>z0&&min(z,v)-w<z0+L);
   if(!local.length)return;
   const {ctx}=entry;
   ctx.save();ctx.clip(land,'evenodd');ctx.lineCap='round';
   for(const [color,factor] of [['#8d714f',1.62],['#e3cfaa',1.5],['#967b5f',1.35],[paving,1.18]]){
     ctx.strokeStyle=color;
     for(const [x,z,u,v,w] of local){
       ctx.lineWidth=w*factor;ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(u,v);ctx.stroke();
     }
   }
   ctx.restore();
 }
 return {sync,pave,value:mask.value}
}
// Draw a fixed number of 256px tiles around the camera. One texel of shared
// edge data on every side keeps rotated views seamless. Neither the raster
// budget nor time to first paint grow with the area of the battlefield.
function mapArt(s){
 const m=s.map,R=rand(m.seed),N=258,margin=40,tiles=new Map();
 const {biome}=m,palette=landscapes[biome],alpine=biome==='alpine',steppe=biome==='steppe',delta=biome==='delta';
 const [green,gold,deep,shallow,road,flowers]=palette||[null,null,[41,116,129],[89,170,155],[194,158,106],['#ffe9ac','#f6d051']];
 const reeds=[],lilies=[],petals=[];
 const streets=streetArt(s),stoneBanks=bankPainter(m);
 const noise=Float32Array.from({length:65536},()=>R()-.5);
 function sample(x,z,k){
  const i=floor(x/(1<<k)),j=floor(z/(1<<k)),a=(x-(i<<k))/(1<<k),b=(z-(j<<k))/(1<<k);
  const a0=(i&255)+((j&255)<<8),a1=((i+1)&255)+((j&255)<<8);
  return ((1-a)*noise[a0]+a*noise[a1])*(1-b)+(noise[(a0+256)&65535]*(1-a)+noise[(a1+256)&65535]*a)*b;
 }
 if(delta||m.lakes?.length){
  for(let side of [-1,1])for(let z=0;z<m.size;z+=.10+R()*.36){
   if(!delta&&!m.lakes.some(l=>abs(z-l.z)<l.rz*.95))continue;
   if(m.bridges.some(b=>abs(b-z)<3.15)||sin(z*1.57)+cos(z*.293)<-.87)continue;
   const x=m.river(z)+side*(m.half(z)+R()*1.08-.41);
   reeds.push({x,z,r:.57+R()*.78,phase:tau*R()});
   if(R()<.17)for(let k=0;k<8;k++)lilies.push({x:x-side*(1+R()*1.76),z:z+R()*.86,bloom:k===3});
  }
 }
 if(biome==='sakura'||biome==='amber')for(const tree of s.nodes)if(tree.type==='wood')petals.push(tree);
 const M=34,heights=new Float32Array(M*M),hill=m.biome==='highlands',sand=m.biome==='oasis';
 const crests=alpine&&new Float32Array(M*M);
 function bake(ctx,tx,tz,step){
  const S=256/(28*step),px=tx*256-1,pz=tz*256-1,X=px/S,Z=pz/S;
  ctx.setTransform(S,0,0,S,-px,-pz);
  const im=ctx.createImageData(N,N),c=im.data;
  for(let j=0;j<M;j++)for(let i=0;i<M;i++){
   const x=X+i*8/S,z=Z+j*8/S;
   heights[j*M+i]=clamp((m.height(x-1,z+.8)-m.height(x+1,z-.8))*18,-30,37);
   if(alpine)crests[j*M+i]=m.height(x,z);
  }
  for(let y=0;y<N;y++){
   const z=Z+y/S,ny=(pz+y)*step,x0=m.river(z),w=m.half(z),drift=steppe?12*sin(z*.49)+2*sin(z*1.85):0;
   for(let x=0;x<N;x++){
    const k=(y*N+x)*4,wx=X+x/S,nx=(px+x)*step,bank=abs(wx-x0)-w;
    const a=sample(nx,ny,6),b=sample(nx,ny,3),h=sample(nx,ny,2),d=sample(nx,ny,1);
    const stripe=steppe?sample(nx*.144+144,ny+.15*nx+drift,3):0;
    const v=a+.412*b+.147*h+.56*stripe,grain=11*b+12*h+16*d+noise[((nx&255)+((ny&255)<<8))^42681]*19+19*stripe;
    let r,g,bl;
    if(bank<.47+d*.15){
     const t=clamp((bank+(delta?3.5:2.42))*(delta?.24:.34)+.18*b+.12*a,0,1);
     r=deep[0]+(shallow[0]-deep[0])*t+grain;g=deep[1]+(shallow[1]-deep[1])*t+grain;bl=deep[2]+(shallow[2]-deep[2])*t+grain;
     // Refracted bands over the shallow shelf, baked with the bed so
     // their position stays fixed while the ripples pass overhead.
     const glint=clamp(1-abs(bank+1.62)*.39,0,1)*clamp(1-abs(b+h*.46+a*.6)*11,0,1)
     const depth=clamp((-bank-1.6)*.32,0,1)
     r+=24*glint-21*depth;g+=39*glint-20*depth;bl+=27*glint-9*depth
     if(w>9){
      const basin=clamp((w-9)/5,0,1),t=-bank+3*a+1.6*b;
      const shelf=basin*clamp(1-abs(t-3)*.22,0,1),abyss=basin*clamp((t-5)/10,0,1);
      r-=8*shelf+12*abyss;g+=29*shelf-22*abyss;bl+=14*shelf+3*abyss;
     }
     if(bank>.15+b*.3){r+=63;g+=42;bl+=27}
    }else{
     const j=(y>>3)*M+(x>>3),u=(x&7)*.125,vv=(y&7)*.125;
     const shade=(heights[j]*(1-u)+heights[j+1]*u)*(1-vv)+(heights[j+M]*(1-u)+heights[j+M+1]*u)*vv;
     const trail=wx>=-7&&wx<=m.size+7&&z>=-7&&z<=m.size+7?streets.value(wx,z):0;
     const path=clamp(trail*1.14+.27*h+.19*d+.22*b,0,1),coast=clamp((1.37-bank)*1.17+.31*b,0,1);
     const dry=clamp((sand?.98:hill?.10:steppe?.65:.33)+v+.17*b+trail*.255,0,1);
     const micro=noise[(((px+x)&255)+(((pz+y)&255)<<8))^32967];
     const brightness=grain+shade+9*a+(step<1?28:12)*micro+sample(nx,ny,8)*24;
     if(palette){
      r=green[0]+dry*(gold[0]-green[0]);
      g=green[1]+dry*(gold[1]-green[1]);
      bl=green[2]+dry*(gold[2]-green[2]);
      if(alpine){
       const elevation=(crests[j]*(1-u)+crests[j+1]*u)*(1-vv)+(crests[j+M]*(1-u)+crests[j+M+1]*u)*vv;
       const scree=clamp((elevation-2.25)*.36+.65*v+.5*h+abs(shade)*.013,0,1);
       const frost=clamp((elevation-4.4)*.68+.54*v+.6*b,0,.92);
       r+=(107-r)*scree;g+=(111-g)*scree;bl+=(119-bl)*scree;
       r+=(201-r)*frost;g+=(220-g)*frost;bl+=(224-bl)*frost;
      }else if(delta&&bank<4){
       const damp=clamp((4-bank)*.26+b*.5,0,1);
       r+=(63-r)*damp;g+=(103-g)*damp;bl+=(74-bl)*damp;
      }
     }else{
      r=(hill?68:92)+dry*(sand?119:82);
      g=(hill?107:127)+dry*(sand?55:33);
      bl=(hill?68:59)+dry*(sand?41:11);
     }
     const dirt=max(path,coast);
     r+=(road[0]-r)*dirt+brightness;g+=(road[1]-g)*dirt+brightness;bl+=(road[2]-bl)*dirt+brightness*.83;
    }
    const outside=max(-wx,-z,wx-m.size,z-m.size);
    if(outside>0){
     // Cool the distant slopes and merge them with the mist beyond the playable valley.
     const haze=clamp((outside+v*5)/35,0,1);
     const ridge=clamp((outside+v*11-1)*.142,0,.81);
     if(bank>1){
      const shade=clamp(110+grain+v*105,34,168);
      r+=(shade*.88-r)*ridge;g+=(shade-g)*ridge;bl+=(shade*.91-bl)*ridge;
     }
     r+=(185-r)*haze;g+=(199-g)*haze;bl+=(195-bl)*haze;
    }
    c[k]=r;c[k+1]=g;c[k+2]=bl;c[k+3]=255;
   }
  }
  ctx.putImageData(im,0,0);
  const L=N/S;
  stoneBanks(ctx,X,Z,L,S);
  // Deterministic flower patches, including clusters crossing tile edges.
  for(let row=max(0,floor(tz*step)-1);row<=(tz+1)*step;row++)
  for(let col=max(0,floor(tx*step)-1);col<=(tx+1)*step;col++){
   const R=rand(m.seed+Math.imul(col+row*101,103741));
   for(let i=0;i<(step>2?24:94);i++){
    const x=(col+R())*28,z=(row+R())*28,seed=R()*4294967296;
    if(streets.value(x,z)>.21||x>m.size||z>m.size||x<X-1||x>X+L+1||z<Z-1||z>Z+L+1||abs(x-m.river(z))<m.half(z)+.9)continue;
    scatter(x,z,rand(seed));
   }
  }
  function scatter(x,z,R){
   const col=flowers[floor(R()*flowers.length)];
   for(let j=0;j<14;j++){
    const u=x+(R()-.5)*1.48,v=z+(R()-.5)*.898;
    ctx.fillStyle=(!j||j%3===0)?col:steppe?'#c1984ccc':'#5e732f93';ctx.fillRect(u,v,.085+R()*.133,.07+R()*.096);
   }
  }
  if(reeds.length){
   ctx.fillStyle='#213f3170';
   for(const {x,z} of reeds)if(x>X-1&&x<X+L+1&&z>Z-1&&z<Z+L+1)cast(ctx,x,z,.64,.31);
   for(const {x:u,z:v,bloom} of lilies)if(u>X-1&&u<X+L+1&&v>Z-1&&v<Z+L+1){
     ctx.fillStyle=bloom?'#ffc9ca':'#8ba049';cast(ctx,u,v,.15,.116);
     ctx.fillStyle='#b9cc75';cast(ctx,u+.036,v-.022,.061,.041);
   }
  }
  for(const tree of petals)if(tree.x>X-4&&tree.x<X+L+4&&tree.z>Z-4&&tree.z<Z+L+4){
    const R=rand(m.seed+tree.id*613);
    for(let j=0;j<20;j++){
     const u=tree.x+(R()-.35)*4.7,v=tree.z+(R()-.5)*4.1;
     if(abs(u-m.river(v))<=m.half(v))continue;
     ctx.fillStyle=flowers[j%2]+'bc';cast(ctx,u,v,.06+R()*.077,.04+R()*.05);
    }
  }
 }
 function terrain(ctx,focus,scale){
   const a=abs(cos(focus.angle)),b=abs(sin(focus.angle));
   const w=innerWidth/(2*scale),h=(innerHeight/(2*scale)+1)/sin(focus.tilt);
   const xReach=w*a+h*b,zReach=w*b+h*a;
   let step=scale>38&&Math.hypot(w,h)<32?.5:1;
   while(Math.hypot(w,h)>70*step)step*=2;
   const L=28*step,pad=L/256,extent=(a+b)*L*.5;
   const lo=(center,reach)=>floor(max(-margin,center-reach)/L);
   const hi=(center,reach)=>floor(min(m.size+margin,center+reach)/L);
   for(let j=lo(focus.z,zReach);j<=hi(focus.z,zReach);j++)for(let i=lo(focus.x,xReach);i<=hi(focus.x,xReach);i++){
     const x=i*L,z=j*L,dx=x+L*.5-focus.x,dz=z+L*.5-focus.z;
     if(abs(dx*cos(focus.angle)-dz*sin(focus.angle))>w+extent||abs(dx*sin(focus.angle)+dz*cos(focus.angle))>h+extent)continue;
     const key=step+'/'+i+'/'+j;
     let entry=tiles.get(key);
     if(entry)tiles.delete(key);
     else{
       if(tiles.size>=52){
         const first=tiles.keys().next().value;
         entry=tiles.get(first);tiles.delete(first);
       }else entry={ctx:paper(N,N)};
       entry.painted=0;
       bake(entry.ctx,i,j,step);
     }
     tiles.set(key,entry);
     streets.pave(entry,x-pad,z-pad,L+2*pad);
     ctx.drawImage(entry.ctx.canvas,x-pad,z-pad,L+2*pad,L+2*pad);
   }
 }
 const lights=bridgeLights(m);
 const spans=bridges(m).children.map((q,id)=>{
  let {x,z}=q.position;q.position.set(0,0,0);
  return {x,z,id,model:q,kind:'bridge',r:9,angle:0,lights:lights.slice(id*2,id*2+2)};
 });
 return {map:m,terrain,cover:groundCover(s,streets),spans,forts:new Map(),reeds,streets,drawRoads:softwareRoads()};
}
function fortAsset(item,era,nation,color,span,bastion,armed){
 const pool=last.forts,key=[item.id,era,nation,color,span,bastion,armed].join('/');
 if(pool.has(key))return pool.get(key);
 const model=fortModel(item,era,nation,color,span,bastion,armed);
 if(stonePart(item))model.userData.curtain={span,gate:isGate(item)};
 pool.set(key,model);
 if(pool.size>16){
  const first=pool.keys().next().value;
  pool.get(first).userData.dispose?.();pool.delete(first);
 }
 return model;
}
function atlasOf(mesh,landmark){
 const img=mesh.material.map?.image;
 if(landmark&&img?.data&&img.data.length===img.width*img.height*4){
  return {data:img.data,width:img.width,height:img.height,repeat:mesh.material.map.wrapS===T.RepeatWrapping};
 }
 if(!img?.getContext)return;
 if(!tints.has(img))tints.set(img,img.getContext('2d').getImageData(0,0,img.width,img.height));
 return tints.get(img);
}
// Both soldiers and villagers bind at the origin with at most two weights.
// Bone matrices already include the model transform. Skin the normals too,
// so highlights follow a raised weapon or a moving sleeve.
function skinAt(a,matrices,i,p,n){
 const joints=a.skinIndex.array,weights=a.skinWeight.array;
 const pos=a.position.array,normal=a.normal.array,j=i*3;
 const x=pos[j],y=pos[j+1],z=pos[j+2],dx=normal[j],dy=normal[j+1],dz=normal[j+2];
 p.set(0,0,0);n.set(0,0,0);
 for(let k=i*4;k<i*4+2;k++){
  const w=weights[k];if(!w)continue;
  const b=joints[k]*16,m=matrices;
  p.x+=w*(x*m[b]+y*m[b+4]+z*m[b+8]+m[b+12]);
  p.y+=w*(x*m[b+1]+y*m[b+5]+z*m[b+9]+m[b+13]);
  p.z+=w*(x*m[b+2]+y*m[b+6]+z*m[b+10]+m[b+14]);
  n.x+=w*(dx*m[b]+dy*m[b+4]+dz*m[b+8]);
  n.y+=w*(dx*m[b+1]+dy*m[b+5]+dz*m[b+9]);
  n.z+=w*(dx*m[b+2]+dy*m[b+6]+dz*m[b+10]);
 }
 n.normalize();
}
// The order soldiers use the eight-lane unit atlas. In the software pass
// the same brush of reflected sky should travel across steel as a sword
// swings, while mail has a broader glint and the tabard stays matte.
function armourLight(n,light,eye,halfway,lane){
 const facing=n.dot(eye),edge=1-abs(facing);
 if(lane!==1&&lane!==4&&lane!==7)return light+.12*edge*edge;
 const soft=lane===7;
 const horizon=2*facing*n.y-eye.y;
 const sky=clamp(.5+horizon*2.7,0,1);
 const gleam=max(0,1-abs(horizon-.2)*(soft?2:4.7));
 const spot=max(0,n.dot(halfway));
 const bounce=.44*gleam*gleam+.33*edge**3+.88*spot**20;
 return light*(.74+.28*sky)+.09+(soft?.43:1)*bounce;
}
// Rasterize only on a change of viewing sector or equipment. Cached sprites then cost one drawImage.
function renderAsset(root,yaw,tilt,ppm,ownerYaw,fort=false,unit=false,damage=0,winter=false,norseHall=false,landmark=false,portrait=null,overlay=false){
 root.updateMatrixWorld(true);
 const ca=cos(yaw),sa=sin(yaw),ct=cos(tilt),st=sin(tilt),meshes=[],p=new T.Vector3(),n=new T.Vector3();
 const sun=portrait?new T.Vector3(-.78,1,1.08).normalize().applyAxisAngle(new T.Vector3(0,1,0),yaw):
  new T.Vector3(-1.01,1,.41).normalize().applyAxisAngle(new T.Vector3(0,1,0),-ownerYaw);
 const rim=portrait&&new T.Vector3(.82,.43,-1).normalize().applyAxisAngle(new T.Vector3(0,1,0),yaw);
 const order=unit&&root.userData.orderFinish;
 const eye=order&&new T.Vector3(sa*ct,st,ca*ct),halfway=order&&sun.clone().add(eye).normalize();
 let x0=1e5,x1=-1e5,y0=1e5,y1=-1e5;
 root.traverseVisible(obj=>{
  if(!obj.isMesh||!obj.geometry.attributes.normal||!obj.geometry.attributes.color)return;
  const geom=obj.geometry,a=geom.attributes,material=atlasOf(obj,landmark||order),tr=new T.Matrix3().getNormalMatrix(obj.matrixWorld);
  const lanes=order&&material&&a.uv?.array;
  const vert=new Float32Array(a.position.count*4);
  const skin=obj.isSkinnedMesh;
  if(skin)obj.skeleton.update();
  const snowRoof=winter&&!unit&&!fort&&root.name!=='Masonry bridge';
  const color=snowRoof?a.color.array.slice():a.color.array;
  for(let i=0,j=0;i<a.position.count;i++,j+=4){
   if(skin)skinAt(a,obj.skeleton.boneMatrices,i,p,n);
   else{
    if(obj.isSkinnedMesh)obj.getVertexPosition(i,p);else p.fromBufferAttribute(a.position,i);
    if(fort&&damage&&a.sail?.array[i]<-3)damageMerlon(p,a.sail.array[i],damage);
    p.applyMatrix4(obj.matrixWorld);
    n.fromBufferAttribute(a.normal,i).applyMatrix3(tr).normalize();
   }
   if(norseHall||fort||root.name==='Masonry bridge')p.y=max(-.05,p.y); // Clip foundations at water or ground.
   if(snowRoof)driftSnow(color,i*3,p,n);
   let dz=p.x*sa+p.z*ca;
   const u=(p.x*ca-p.z*sa)*ppm,v=(dz*st-p.y*ct)*ppm;
   x0=min(x0,u);x1=max(x1,u);y0=min(y0,v);y1=max(y1,v);
   vert[j]=u;vert[j+1]=v;vert[j+2]=(dz*ct+p.y*st)*ppm;
   vert[j+3]=portrait?.483+.147*n.y+1.02*max(0,n.dot(sun))+1.46*max(0,n.dot(rim))**2:
    .429+.137*n.y+.862*max(0,n.dot(sun));
   if(lanes)vert[j+3]=armourLight(n,vert[j+3],eye,halfway,floor(8*lanes[2*i+1]));
   if(fort){
    const wear=sin(4.1*p.x+6.5*p.y)*cos(3.2*p.z+8.8*p.y);
    vert[j+3]*=(1-.31*max(0,1-p.y*1.35))*(1-damage*(.23+.14*wear));
    if(winter&&n.y>.65)vert[j+3]*=1.48;
    if(a.sail?.array[i]===-1)vert[j+3]+=1.7*(1-damage);
   }
  }
  meshes.push({a,color,vert,index:geom.index?.array,material});
 });
 // Reserve room for moving parts which can swing outside the static silhouette.
 if(root.userData.spriteBounds)for(const [x,y,z] of root.userData.spriteBounds){
  const u=(x*ca-z*sa)*ppm,v=((x*sa+z*ca)*st-y*ct)*ppm;
  x0=min(x0,u);x1=max(x1,u);y0=min(y0,v);y1=max(y1,v);
 }
 x0=portrait?portrait.x:floor(x0)-2;y0=portrait?portrait.y:floor(y0)-2;
 const W=portrait?portrait.width:Math.ceil(x1-x0)+2,H=portrait?portrait.height:Math.ceil(y1-y0)+2;
 if(!(W>0&&H>0&&W*H<3000000))return;
 const ctx=overlay?null:portrait?.ctx||paper(W,H),pix=overlay?new ImageData(W,H):portrait?.image||ctx.createImageData(W,H),dst=pix.data;
 const dep=(portrait?.depth||new Float32Array(W*H)).fill(-1e9);
 if(portrait)dst.fill(0);
 for(let {a,color:C,vert:P,index:I,material:tex} of meshes){
  const L=I?I.length:a.position.count,U=a.uv?.array;
  for(let j=0;j<L;j+=3){
   const ia=I?I[j]:j,ib=I?I[j+1]:j+1,ic=I?I[j+2]:j+2,A=ia*4,B=ib*4,D=ic*4;
   const ax=P[A]-x0,ay=P[A+1]-y0,bx=P[B]-x0,by=P[B+1]-y0,cx=P[D]-x0,cy=P[D+1]-y0;
   const ab=bx-ax,ac=cx-ax,db=by-ay,dc=cy-ay,area=ab*dc-ac*db;
   if(abs(area)<.007)continue;
   const left=max(0,Math.ceil(min(ax,bx,cx))),right=min(W-1,floor(max(ax,bx,cx)));
   const top=max(0,Math.ceil(min(ay,by,cy))),bottom=min(H-1,floor(max(ay,by,cy)));
   if(right<left||bottom<top)continue;
   const L0=P[A+3],L1=P[B+3],L2=P[D+3],u0=ia*3,u1=ib*3,u2=ic*3;
   const R=Math.sqrt((C[u0]*L0+C[u1]*L1+C[u2]*L2)/3)*272;
   const G=Math.sqrt((C[u0+1]*L0+C[u1+1]*L1+C[u2+1]*L2)/3)*264;
   const Bl=Math.sqrt((C[u0+2]*L0+C[u1+2]*L1+C[u2+2]*L2)/3)*250;
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    const v=((x-ax)*dc-(y-ay)*ac)/area,w=((y-ay)*ab-(x-ax)*db)/area,u=1-v-w;
    if(u<-.001||w<-.001||v<-.001)continue;
    const at=y*W+x,z=u*P[A+2]+v*P[B+2]+w*P[D+2];
    if(dep[at]>z)continue;
    let f=1;
    if(tex&&U){
     const sx=floor((u*U[ia*2]+v*U[ib*2]+w*U[ic*2])*tex.width);
     if(tex.repeat){
      // Procedural stone textures are linear DataTextures with wrapping UVs.
      const sy=floor((u*U[ia*2+1]+v*U[ib*2+1]+w*U[ic*2+1])*tex.height);
      const x1=(sx%tex.width+tex.width)%tex.width,y1=(sy%tex.height+tex.height)%tex.height;
      f=.5+tex.data[(y1*tex.width+x1)*4]/510;
     }else{
      const x1=clamp(sx,0,tex.width-1);
      const y1=clamp(floor((1-u*U[ia*2+1]-v*U[ib*2+1]-w*U[ic*2+1])*tex.height),0,tex.height-1);
      f=.14+tex.data[(y1*tex.width+x1)*4]*.00346;
     }
    }
    const p=at*4;
    if(portrait||order){
     // Smooth shading on portrait faces and the curved plates of great helms.
     const a=u*L0,b=v*L1,c=w*L2;
     dst[p]=Math.sqrt(C[u0]*a+C[u1]*b+C[u2]*c)*264*f;
     dst[p+1]=Math.sqrt(C[u0+1]*a+C[u1+1]*b+C[u2+1]*c)*256*f;
     dst[p+2]=Math.sqrt(C[u0+2]*a+C[u1+2]*b+C[u2+2]*c)*250*f;
    }else{
     dst[p]=R*f;dst[p+1]=G*f;dst[p+2]=Bl*f;
    }
    dst[p+3]=255;dep[at]=z;
   }
  }
 }
 // Subtle pen lines and contact shading emphasize architectural details at strategy zoom.
 for(let i=W+1;i<dep.length-W-1;i++){
  const d=dep[i];if(d<-1e6)continue;
  let a=0;
  if(dep[i-1]>d+2.5)a++;if(dep[i+1]>d+2.5)a++;
  if(dep[i-W]>d+2.5)a++;if(dep[i+W]>d+2.5)a++;
  if(dep[i-W-1]<-1e6||dep[i+W+1]<-1e6)a++;
  const f=1-(portrait?.046:.114)*a;
  for(let k=0;k<3;k++)dst[i*4+k]*=f;
 }
 const curtain=root.userData.curtain;
 const lanterns=curtain&&litPanes(meshes,dep,W,x0,y0,ppm);
 if(curtain&&damage)fracture(dst,dep,W,x0,y0,ppm,ca,sa,ct,st,damage,curtain.span,curtain.gate);
 if(!overlay)ctx.putImageData(pix,0,0);
 if(portrait)return;
 // Preserve depth at sprite resolution for individual troops behind crenels or inside arches.
 let depth;
 if(fort||unit||norseHall){
  depth=new Int16Array(dep.length);
  for(let i=0;i<depth.length;i++)depth[i]=dep[i]<-1e6?-32768:round(dep[i]*512/ppm);
 }
 if(overlay)return {x:x0/ppm,y:y0/ppm,pixels:pix,depth};
 let roof;
 if(!unit&&root.name!=='Masonry bridge'){
  // Keep opaque bounds for each screen column. Flames sit on the roof or
  // parapet even when the sprite's highest point is a mast or mill sail.
  roof=new Int16Array(W*2);
  for(let i=0;i<W;i++){
   let top=H,end=-1;
   for(let j=0;j<H;j++)if(dst[(i+W*j)*4+3]){
    if(j<top)top=j;
    end=j;
   }
   roof[i*2]=top;roof[i*2+1]=end;
  }
 }
 const print=(unit||ppm<=48||landmark||root.userData.contact)&&tilt>.1&&root.name!=='Masonry bridge'&&root.name!=='Stronghold mechanism'?contactPrint(meshes,ppm,yaw+ownerYaw,st,ct,unit||landmark&&ppm>=48):null;
 return {img:ctx.canvas,print,lanterns,x:x0/ppm,y:y0/ppm,w:W/ppm,h:H/ppm,depth,roof,ppm,pixels:unit?pix:null};
}
export function rasterFolk(model,yaw,tilt,ppm,viewport){
 renderAsset(model,yaw,tilt,ppm,0,false,true,0,false,false,true,viewport);
}
const looseImages=new Map()
function looseImage(v,cam,time){
 const moving=v.action==='walk',t=time+v.id*1.639
 const angle=(round((cam.angle-(v.angle||0))*24/tau)%24+24)%24,tilt=round(cam.tilt*9)
 const frame=moving?floor(t*(v.spd||2.8)/(4.25*horseScale)*10.46*6/tau)%6:round(5*graze(t))
 const key=[v.id%3,angle,tilt,moving,frame,round(cam.angle*24/tau)].join('/')
 if(looseImages.has(key))return looseImages.get(key)
 const m=looseModel(v.id)
 m.userData.tick(frame*.33,moving?'walk':'idle',moving?0:frame/5,frame*tau/(6*10.46))
 m.scale.multiplyScalar(horseScale)
 const pic=renderAsset(m,angle*tau/24,tilt/9,58,v.angle||0,false,true)
 m.userData.dispose()
 if(pic){
  if(looseImages.size>=48)looseImages.delete(looseImages.keys().next().value)
  looseImages.set(key,pic)
 }
 return pic
}
// Distance in model space drives the same foot plants as the accelerated
// renderer. Don't advance a stride while blocked, or count teleports.
const strideClocks=new WeakMap()
function strideSeconds(u,x,z,t,mounted=false){
 let a=strideClocks.get(u)
 if(!a||t-a.t>.57||t<a.t){
  a={x,z,t,value:0}
  strideClocks.set(u,a)
 }
 const d=Math.hypot(x-a.x,z-a.z)
 if(u.action==='walk'&&d<.42+(t-a.t)*18)a.value+=d/((mounted?4.25:2.85)*unitScale(items[u.def],u))
 a.x=x;a.z=z;a.t=t
 return a.value
}
// The crossbow spends most of its actual cycle in the short phase range
// 0–.385. Concentrate samples around the stirrup, draw, and bolt hand-off.
const bolts=[0,.026,.05,.074,.10,.123,.146,.169,.192,.216,.237,.26,.282,.296,.312,.33,.349,.365,.385,.46,.52,.58,.645,.713,.98]
const arrows=[0,.033,.066,.098,.13,.166,.20,.236,.27,.305,.34,.369,.393,.46,.525,.59,.65,.716,.775,.84,.97]
const rangerShot=[0,.056,.112,.168,.224,.28,.336,.392,.448,.504,.56,.61,.653,.685,.72,.755,.79,.825,.86,.895,.93,.965,1]
function strikeSample(u,item,time,custom){
 const mira=custom&&item.artKey==='ranger'
 const phase=attackPhase(u,time,custom,mira),family=rangedFamily(item,u)
 const keys=mira?rangerShot:family==='crossbow'?bolts:family==='bow'?arrows:null
 if(!keys)return round(12*phase)/12
 // Do not sample the released arrow early. Ordinary rigs wrap to zero
 // exactly on release, whereas Mira launches at .653 within her clip.
 let j=0
 while(j+1<keys.length&&phase>=(keys[j]+keys[j+1])*.5)j++
 return mira&&keys[j]===.653&&phase<.653-1e-8?.61:keys[j]
}
// Civilian appearances belong to individuals. Keep a small, scene-local
// pool of dressed rigs to avoid sculpting a new mesh on every footfall.
// View-dependent sprites have an independent pixel budget so a large
// procession never pushes the buildings and trees out of their cache.
function villagers(){
 const models=new Map(),frames=new Map()
 let pixels=0
 function rig(key,u,p){
  let model=models.get(key)
  if(model)models.delete(key)
  else{
   model=folkModel(u,p,1)
   dress(model,u)
   model.scale.multiplyScalar(unitScale(items[u.def],u))
   if(models.size>=40){
    const first=models.keys().next().value
    models.get(first).userData.dispose?.()
    models.delete(first)
   }
  }
  models.set(key,model)
  return model
 }
 function draw(s,u,cam,t,x,z,scale){
  const p=s.players[u.team],walk=strideSeconds(u,x,z,t)*11.85/tau
  const fish=u.action==='work'&&u.task==='gather'&&s.index.get(u.target)?.species==='fish'
  const action=fish?'fish':folkAction(u,t)
  // Sample the same motion and attack clocks as the accelerated renderer.
  let cycle=t*1.15
  if(action==='walk'||action==='carry')cycle=walk
  else if(action==='climb'){
   const post=s.index.get(u.post)
   cycle=((u.lift||0)-(post?deckHeight(items[post.def]):0))/(2*rungPitch)
  }
  else if(action==='idle'||action==='watch')cycle=t/3.5+u.id*.57
  else if(action==='heal')cycle=t*.72
  else if(action==='loot')cycle=u.lootUntil>t?1-(u.lootUntil-t)/.85:t*.84
  else if(fish)cycle=t/2.27+u.id*.177
  const steps=action==='attack'||fish?12:6
  const frame=action==='attack'?round(steps*attackPhase(u,t,false,false))%steps:floor((cycle-floor(cycle))*steps)
  const phase=frame/steps
  const sectors=24,owner=round((u.angle||0)*sectors/tau),view=round(cam.angle*sectors/tau)
  const yaw=((view-owner)%sectors+sectors)%sectors,tilt=round(cam.tilt*9)
  const id=[folkKey(u,p),u.livery||p.color,outfitKey(u)].join('/')
  const ppm=scale>66?112:70
  const key=[id,action,action==='carry'&&(u.occupation||u.job),frame,yaw,tilt,owner,ppm].join('/')
  let pic=frames.get(key)
  if(pic){
   frames.delete(key);frames.set(key,pic)
   return pic
  }
  const model=rig(id,u,p),angle=yaw*tau/sectors,pitch=tilt/9
  model.userData.tick(phase*3.5,fish?'idle':action,phase,phase*tau/11.85,u.occupation||u.job)
  if(fish){
   const {thrust,haul,hook}=castPose(phase),lift=haul+.67*hook
   model.getObjectByName('tool')?.scale.setScalar(.0001)
   model.getObjectByName('arm-1').rotation.set(-.32-.433*lift+.153*thrust,-.147,-.092)
   model.getObjectByName('body').rotation.set(.122*thrust-.125*lift,-.085-.095*thrust,0)
  }
  pic=renderAsset(model,angle,pitch,ppm,owner*tau/sectors,false,true)
  if(!pic)return
  if(fish){
   const m=model.getObjectByName('hand-1').matrixWorld.elements
   pic.grip=[m[12]*cos(angle)-m[14]*sin(angle),(m[12]*sin(angle)+m[14]*cos(angle))*sin(pitch)-m[13]*cos(pitch)]
  }
  pic.k=model.scale.x;pic.yaw=angle;pic.tilt=pitch
  pic.cost=pic.img.width*pic.img.height
  while(frames.size&&(frames.size>=448||pixels+pic.cost>3400000)){
   const first=frames.keys().next().value
   pixels-=frames.get(first).cost;frames.delete(first)
  }
  pixels+=pic.cost;frames.set(key,pic)
  return pic
 }
 function clear(){
  for(const model of models.values())model.userData.dispose?.()
  models.clear();frames.clear();pixels=0
 }
 return {draw,clear}
}
function sprite(s,v,cam,time,prefs,x=v.x,z=v.z,scale=0){
 const bridge=v.kind==='bridge',unit=v.kind==='u',p=s.players[v.team];
 const item=unit?rideModel(items[v.def],v):v.keep&&p.nation!=='Ukraine'&&!byzantineKey(prefs,p,items[v.def],v)?B[47]:items[v.def];
 const armed=v.kind==='b'&&!v.site&&(!!v.emplacement||hasSpringald(v));
 const fallen=v.kind==='ruin'&&stonePart(item);
 const fort=fallen||v.kind==='b'&&isFort(item),gate=fort&&!fallen&&isGate(item),span=fort?round((v.span||5.6)*100)/100:0;
 // Use smaller angular steps for adjacent curtains to avoid cracks in long runs.
 const sectors=fort?120:armed?72:24,pitches=fort||armed?24:9;
 const unitAngle=round((v.angle||0)*16/tau),view=round((cam.angle-(unit?unitAngle*tau/16:v.angle||0))*sectors/tau);
 const angle=((view%sectors)+sectors)%sectors,tilt=round(cam.tilt*pitches);
 const marching=!!(unit&&v.wallMarch&&v.wallAtSlot&&v.wallPose)
 const action=!unit?'idle':marching&&v.action!=='attack'?'walk':v.action
 const moving=action==='walk',working=action==='work'||action==='attack',climb=action==='climb',watch=action==='watch';
 const hull=unit&&isNorthShip(v.viking),raider=unit&&isVikingFigure(v.viking);
 const imperial=v.kind==='b'&&byzantineKey(prefs,p,item,v);
 const style=!unit&&(v.norse||v.viking||fjordStyle(v)),north=!!style||hull||raider,custom=unit&&!north&&bespoke(item);
 const articulated=unit&&!hull&&!item.ship&&!item.siege&&item.i!=='wagon';
 const mounted=articulated&&(raider?(v.riding??v.viking==='knight'):(item.rideOverride??nativeHorse(item))||item.i==='ox'||item.i==='camel'||item.i==='elephant');
 const rate=custom?gait(1,mounted):item?.i==='elephant'?5.4:mounted?10.46:11.85;
 const knight=articulated&&orderKnights.includes(items[v.def]),close=knight&&scale>54;
 const steps=mounted?6:close?12:8;
 // Sample a reversible two-second rest so breath and the cape don't jump
 // at the wrap. At strategy zoom an entire rank shares a single idle pose.
 const idleKnight=close&&!v.wallPose&&action==='idle'&&prefs?.effects!==false;
 const rest=idleKnight?abs(8-floor(time*4+(v.id||0)*.57)%16):0;
 // Match the formation's shared travel to this interpolated position.
 // Independent troops keep their own stride clocks and footfall offsets.
 const gaitTime=articulated&&!marching?strideSeconds(v,x,z,time,mounted):0
 const cycleDistance=marching?max(0,(v.wallTravel||0)-Math.hypot(v.x-x,v.z-z)):0
 const gaitFrame=round((marching?cycleDistance/shieldStride:gaitTime*rate/tau+(v.id||0)*.618034)*steps)%steps
 const guard=raider?clamp(Math.ceil((v.shieldUntil-s.time||0)*3/.65),0,3):0;
 const fury=raider&&(v.furyUntil>s.time||v.skillUntil>s.time&&(v.viking==='axe'||v.viking==='berserk'));
 const potatoes=item===B[7]&&v.crop==='potato';
 const mill=item?.title==='Mill'||item===B[7]&&!potatoes&&v.era>=3,howitzer=unit&&item.siege&&/howitzer/i.test(item.n);
 const works=v.kind==='b'&&['Coal yard','Steamworks','Royal Foundry'].includes(item.title);
 // Eleven samples keep six- and eight-spoke wheels from aliasing to a standstill.
 const rotations=11;
 const post=climb&&s.index.get(v.post);
 const cycle=climb?((v.lift||0)-(post?deckHeight(items[post.def]):0))/(2*rungPitch):0;
 const frame=climb?floor((cycle-floor(cycle))*6):watch?floor((time+v.id*.57)*1.2)%6:
  mill?floor(time*(1.4+s.w.wind*3.1))%10:works?floor(time*1.35*rotations/tau)%rotations:
  articulated&&moving?gaitFrame:hull&&moving?floor(time*3.76*6/tau+v.id)%6:moving?floor(time*5.7+v.id)%4:
  action==='attack'?strikeSample(v,item,time,custom):working?floor(time*5.6+v.id)%5:0;
 const gatePhase=gate?round((v.open||0)*6):0,damage=!fort||fallen?0:stonePart(item)?stoneWear(v):floor(3*(1-v.hp/v.max))/3;
 // The bow draw and the legs can have different phases. Cache both when
 // firing on the move, independently of stationary archers and loose ranks.
 const pose=marching?['wall',gaitFrame,action,frame,guard,fury].join(':'):v.sheltering?'refuge':potatoes?v.crop:imperial?imperial+(floor(time*3.3)%5)+s.w.winter:raider||hull?[action,frame,guard,fury].join(':'):north?'camp'+s.w.winter:fort?[fallen?'ruin'+v.id%3:'fort',span,gatePhase,damage,s.w.winter].join(':'):
  mill?'mill'+frame:works?'steam'+frame:moving&&howitzer?'wheel'+frame:moving&&articulated?'march'+frame:working||climb||watch?action+frame:idleKnight?'rest'+rest:'rest';
 const key=bridge?['bridge',s.map.biome,s.map.seed,s.map.size,v.id,angle,tilt].join('/'): [v.def,!!v.bastion,armed,armed&&v.r,v.viking,style,v.attachment,v.stones,v.onboard,v.gunners,v.spears,!!v.keep,v.townKeep,v.timber,v.townScale,v.plotVersion,v.plot,v.vineyard,v.era,p.nation,p.color,v.gear,outfitKey(v),v.gem||'',v.female,v.royalStyle,v.livery,v.wallPose,v.wallFront,v.wallStyle,v.wallPose&&v.supplyKit,item===main&&p.court?.crown,v.riding,angle,tilt,close?'close'+pose:pose,!unit&&s.w.winter,round(cam.angle*sectors/tau)].join('/');
 let pic=assets.get(key);
 if(pic){
  if(assets.size>150||memory>11000000){assets.delete(key);assets.set(key,pic)}
  return pic;
 }
 const root=bridge?v.model:hull?vikingShip(v.livery||p.color,v.onboard,v.viking,v.gunners,v.spears):custom?modelFor(item,v.livery||p.color,false):unit?character(royalModel(item,v),v.era,p.nation,v.livery||p.color,v.gear,v.gem,v.female,articulated?0:undefined,raider?v.viking:undefined):
  fallen?fallenStone(v,span,p.color):fort?fortAsset(item,v.era,p.nation,p.color,span,!!v.bastion,armed):building(item,v.era,p.nation,p.color,item===main?p.court?.crown?2:1:0,style?'viking-'+style:districtStyle(v,item)||imperial,v.attachment,v.stones,v.crop,armed,!!v.sheltering);
 if(armed||v.bastion)root.userData.contact=true
 if(knight)root.userData.orderFinish=true
 if(unit){dress(root,v);if(v.wallPose)readyWall(root,v,v.livery||p.color,unitScale(items[v.def],v))}
 if(!unit&&!bridge&&!fort){
  const radius=armed&&v.r&&!v.viking&&!v.norse&&!v.town&&!v.plotVersion&&s.cfg.layout!==2?v.r:item.radius*buildingScale(item)*(v.townScale||1);
  root.scale.multiplyScalar(v.keep&&(!v.plotVersion||item===B[47])?6.55:radius*(v.plotVersion?lotSize(item).scale:1));
  root.scale.y*=storeyHeightFactor(item,v)
  if(root.userData.gunDeck)root.scale.y=root.userData.gunDeck
 }
 if(fort)root.userData.tick?.(time,s.w.wind,s.w.winter?.85:0,s.w.rain,gatePhase/6,damage);
 else if(potatoes){
  root.userData.tick(0,0,s.w.winter?.85:0,0,{plantedAt:0},s.w.winter)
  root.userData.farmer.visible=false
  root.userData.plants.visible=false
 }
 else if(imperial)root.userData.tick?.((floor(time*3.3)%5)/3.3,.7,s.w.winter?.85:0,s.w.rain);
 else if((articulated||hull)&&moving){
  const phase=frame/(hull?6:steps),stepTime=phase*tau/(hull?3.76:rate);
  root.userData.tick?.(stepTime,'walk',phase,stepTime,v);
 }
 else if(unit&&(climb||watch||action==='attack'))root.userData.tick?.(watch?frame*5/6:.45,action,action==='attack'?frame:frame/6,undefined,v);
 else if(idleKnight)root.userData.tick?.(rest*.25,'idle',0,0,v);
 else if(!bridge)root.userData.tick?.(works?frame*tau/(1.35*rotations):.45,unit?(working?action:'idle'):.63,working?frame*.21:0);
 if(raider&&(guard||fury))root.userData.norse?.(0,{shieldUntil:guard*.65/3,skillUntil:fury?1:0},false)
 if(mill&&item===B[7])root.userData.tick?.(frame*.12,.7,s.w.winter?.85:0,s.w.rain)
 if(mill){
  const blade=root.getObjectByName('mill');
  if(blade)blade.rotation.z=.54+frame*PI/20;
 }
 if(moving&&howitzer){
  root.userData.tick?.(0,'walk',0);
  const stepTime=frame*.081;
  for(let n=1;n<=frame;n++)root.userData.tick?.(n*stepTime/frame,'walk',n/4);
 }
 if(v.wallPose)root.userData.wall?.(moving||marching?gaitFrame*tau/(8*steps):0,action,action==='attack'?attackPhase(v,time,false,false):0,marching?gaitFrame*shieldStride/steps:undefined)
 if(unit)root.scale.multiplyScalar(unitScale(items[v.def],v));
 const ppm=knight?(close?136:78):bridge?28:hull?34:raider?82:north?48:unit?64:works?32:armed||v.bastion?54:41;
 pic=renderAsset(root,angle*tau/sectors,tilt/pitches,ppm,v.angle||0,fort,unit,damage,s.w.winter,armed||!!imperial||north&&!unit);
 if(pic){pic.k=root.scale.x;pic.yaw=angle*tau/sectors;pic.tilt=tilt/pitches}
 if(pic&&raider){
  const cross=v.viking==='skane',wallTool=root.getObjectByName('Formation weapon'),tool=wallTool||root.getObjectByName(cross?'stock':'tool')
  if(tool){
   const h=v.viking==='volur'?.82:v.viking==='maiden'?.744:v.viking==='bondi'?.93:v.viking==='knight'?(v.riding?1.49:.93):.59
   pic.tool=tool.localToWorld(wallTool?new T.Vector3(0,.47,.026):cross?new T.Vector3(.185,.062,.374):new T.Vector3(0,h,.08)).toArray()
  }
 }
 if(pic&&guard){
  const buckler=root.getObjectByName('Formation shield')||root.getObjectByName('buckler');
  // Anchor the deflection to the shield boss even during a running strike.
  if(buckler)pic.guardAt=buckler.localToWorld(new T.Vector3(0,0,.17)).toArray();
 }
 if(pic&&v.kind==='b'&&!fort&&!north&&(potatoes||imperial||v.townKeep||item.req>=7||v.era>=7||item===B[71])){
  pic.details=[];
  for(const part of root.children){
   if(!['lamp','beacon','smoke'].includes(part.name))continue;
   const loc=part.position.clone();
   if(part.name!=='smoke'&&part.geometry){
    if(!part.geometry.boundingBox)part.geometry.computeBoundingBox();
    loc.add(part.geometry.boundingBox.getCenter(new T.Vector3()));
   }
   pic.details.push([part.name,loc.x*pic.k,loc.y*root.scale.y,loc.z*pic.k]);
  }
 }
 if(!fort||fallen)root.userData.dispose?.();
 if(!pic)return;
 const cost=pic.cost=pic.img.width*pic.img.height*(unit?2.5:fort||north||imperial?1.5:1);
 while((memory+cost>13500000||assets.size>415)&&assets.size){
  const key=assets.keys().next().value;
  memory-=assets.get(key).cost;assets.delete(key);
 }
 memory+=cost;assets.set(key,pic);return pic;
}
// Bake the soil, tools and benches once in sprite(). A whole field for each
// stride would displace hundreds of troop sprites. Instead place small crops
// and the worker independently, using the farm's own planting clock.
function potatoRows(){
 const field=building(B[7],1,undefined,undefined,0,'','',0,'potato')
 field.scale.setScalar(1)
 field.updateMatrixWorld(true)
 const {farmer,plants,tick}=field.userData,frames=new Map()
 return (ctx,{v,pic,q},weather,time,scale)=>{
  const {yaw,tilt,k}=pic,c=cos(yaw),d=sin(yaw),st=sin(tilt),ct=cos(tilt)
  const parts=[],t=max(0,time-(v.plantedAt||0))%12,frame=floor(t*10)
  tick(time,weather.wind,0,weather.rain,v,false)
  function part(m,number,person=false){
   if(!m.visible)return
   const {x,y,z}=m.position,size=person?1:m.scale.x
   const key=[yaw,tilt,v.angle,person?'worker':'plant',number].join('/')
   let a=frames.get(key)
   if(!a){
    const saved=m.scale.clone()
    m.position.set(0,0,0)
    if(!person)m.scale.setScalar(1)
    a=renderAsset(m,yaw,tilt,person?74:56,v.angle||0)
    m.position.set(x,y,z);m.scale.copy(saved)
    if(!a)return
    if(frames.size>=144)frames.delete(frames.keys().next().value)
   }else frames.delete(key)
   frames.set(key,a)
   const u=x*c-z*d,depth=x*d+z*c
   parts.push({a,size,person,depth,x:q.x+u*k*scale,y:q.y+(depth*st-y*ct)*k*scale})
  }
  for(let i=0;i<plants.children.length;i++)part(plants.children[i],i)
  // Four stops along each bed share the same 2.4 s digging movement.
  // On the return walk, separate the turns into viewing sectors.
  part(farmer,(t<8.8?frame%24:frame)+':'+round(farmer.rotation.y*16/tau),true)
  parts.sort((a,b)=>a.depth-b.depth)
  for(const {a,size,person,x,y} of parts){
   const r=size*scale*k,w=r*(person?.56:.49)
   ctx.drawImage(shadowHalo,x-w,y-w*st,2*w,2*w*st)
   ctx.drawImage(a.img,x+r*a.x,y+r*a.y,r*a.w,r*a.h)
  }
 }
}
function satchelSprite(v,focus){
 const tier=dropTier(v),sector=round(focus.angle*24/tau),tilt=round(focus.tilt*9)
 const key=['satchel',tier,sector,tilt].join('/')
 if(!shapes.has(key)){
  const pic=renderAsset(bagModel(tier),sector*tau/24,tilt/9,144,0,false,true)
  if(shapes.size>=138)shapes.delete(shapes.keys().next().value)
  shapes.set(key,pic)
 }
 return shapes.get(key)
}
function resource(type,id,season,biome){
 if(type==='wood')return canopy(id,season,biome)
 const mine=type==='gold'||type==='iron',snow=season==='Winter'
 const seed=id%(mine?6:11),key=type+'/'+seed+'/'+snow
 if(shapes.has(key))return shapes.get(key)
 if(shapes.size>=138)shapes.delete(shapes.keys().next().value)
 const R=rand(9283+seed*79)
 if(mine){
  const pic=mineSprite(paper,R,snow,type==='iron')
  shapes.set(key,pic)
  return pic
 }
 const bush=type==='food',rock=!bush,g=paper(180,174)
 function dot(x,y,r,c,q=1){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*q,0,0,tau);g.fill();
 }
 if(bush){
  const [dark,mid,sun,high]=['#283f23','#486c32','#77a036','#acc75a']
  const base=91,count=19
  const clusters=[];
  for(let i=0;i<count;i++){
   const t=i*2.39,l=Math.sqrt(R());
   clusters.push([90+cos(t)*l*55,base+sin(t)*l*31,16+R()*19]);
  }
  clusters.sort((a,b)=>a[1]-b[1]);
  for(let [x,y,r] of clusters)dot(x,y,r,dark,1.15);
  for(let [x,y,r] of clusters){
   const shade=x*.0045+(y-base)*.004+R()*.41;
   const body=shade>.79?dark:shade>.47?mid:sun;
   for(let i=0;i<84;i++){
    const t=i*2.37,l=Math.sqrt(R())*r;
    let dx=cos(t)*l,dy=sin(t)*l;
    const lit=(dx+dy)/r<-.57+R()*.37;
    const c=lit?(snow?'#dbe3da':shade>.77?mid:shade>.43?sun:high):body;
    const lobe=1+R()*3.5;
    dot(x+dx,y+dy,lobe,c,1.18);
    dot(x+dx-lobe*.13,y+dy-.6*lobe,lobe*.56,lit?'#fffca633':'#233c263f',.47);
    if(i%4===0)dot(x+dx-.74,y+dy-lobe,lobe*.41,lit?'#e7e793ca':'#9eb049b0',.79);

   }
   for(let i=0;i<4;i++){
    const u=x+R()*25-12,v=y+R()*29-14;
    g.fillStyle='#387339';g.beginPath();g.ellipse(u+2,v-3,6,2.3,-.48,0,tau);g.fill()
    dot(u+.4,v+.9,4.36,'#531b1c');dot(u,v,3.91,'#b72720')
    dot(u-.58,v-.9,2.86,'#fc4932');dot(u-1.42,v-1.8,1.12,'#ffc980')
   }
  }
 }else{
  outcrop(g,type,R,snow)
 }
 const sprite={img:g.canvas,x:-1.38,y:rock?-1.31:-1.68,w:2.76,h:2.53};
 shapes.set(key,sprite);return sprite;
}
function cast(ctx,x,y,r,w){
 ctx.beginPath();ctx.ellipse(x,y,r,w,0,0,tau);ctx.fill();
}
let shadowHalo;
function shade(ctx,v,q,r,size,pic,st,motion,light){
 if(!shadowHalo){
  const g=paper(96,96),grad=g.createRadialGradient(48,48,1,48,48,48);
  grad.addColorStop(0,'#1f1b119d');grad.addColorStop(.61,'#201e154e');grad.addColorStop(1,'#281e0c00');
  g.fillStyle=grad;g.fillRect(0,0,96,96);shadowHalo=g.canvas;
 }
 if(v.kind==='bridge'){
  ctx.save();
  ctx.globalAlpha=.171;
  ctx.transform(1,0,-.44,.95,q.x+size*.81,q.y+size*.124);
  if(!pic.shadow){
   const g=paper(floor(pic.img.width/2),floor(pic.img.height/2));
   g.drawImage(pic.img,0,0,g.canvas.width,g.canvas.height);g.globalCompositeOperation='source-in';g.fillStyle='#183d44';
   g.fillRect(0,0,g.canvas.width,g.canvas.height);pic.shadow=g.canvas;
  }
  ctx.drawImage(pic.shadow,pic.x*size,pic.y*size,pic.w*size,pic.h*size);
  ctx.restore();return;
 }
 const w=r*(v.type==='wood'?1.93:v.kind==='u'?.97:1.482);
 ctx.drawImage(shadowHalo,q.x-w,q.y-st*w,2*w,st*w*2);
 if(!pic||v.site||v.kind==='corpse'||v.kind==='ruin'&&!stonePart(items[v.def]))return;
 if(pic.print){
  const {img,x,y,w,h}=pic.print
  ctx.save()
  ctx.globalAlpha=light.strength*(v.kind==='u'||v.kind==='horse'?.58:.46)
  ctx.drawImage(img,q.x+x*size,q.y+y*size,w*size,h*size)
  ctx.restore()
  return
 }
 if(!pic.shadow){
  const g=paper(max(4,floor(pic.img.width*.53)),max(4,floor(pic.img.height*.53)));
  g.drawImage(pic.img,0,0,g.canvas.width,g.canvas.height);
  g.globalCompositeOperation='source-in';g.fillStyle='#1f2216';
  g.fillRect(0,0,g.canvas.width,g.canvas.height);pic.shadow=g.canvas;
 }
 if(motion){
  ctx.save();ctx.globalAlpha=motion.cast
  ctx.transform(-light.dy/st,st*light.dx,-light.dx-motion.x*.21,-light.dy-motion.y*.21,q.x,q.y)
  ctx.drawImage(pic.shadow,pic.x*size,pic.y*size,pic.w*size,pic.h*size)
  ctx.restore();return
 }
 ctx.save();ctx.globalAlpha=light.strength*(v.kind==='node'?.31:.28);
 ctx.transform(-light.dy/st,st*light.dx,-light.dx,-light.dy,q.x,q.y);
 ctx.drawImage(pic.shadow,pic.x*size,pic.y*size,pic.w*size,pic.h*size);
 ctx.restore();
}
function drawGround(ctx,art,s,project,scale,focus,time,effects){
 const m=art.map,sa=sin(focus.angle),ca=cos(focus.angle),st=sin(focus.tilt),ct=cos(focus.tilt);
 const b=m.bases[0],origin=project(b.x,b.z,.85-m.land(b.x,b.z));
 ctx.fillStyle='#b9c7c3';ctx.fillRect(0,0,innerWidth,innerHeight);
 ctx.save();ctx.translate(origin.x,origin.y);ctx.transform(scale*ca,scale*sa*st,-scale*sa,scale*ca*st,0,0);
 ctx.translate(-b.x,-b.z);
 art.terrain(ctx,focus,scale);
 art.drawRoads(ctx,s,focus,scale);
 if(s.w.winter||s.w.season==='Autumn'||s.w.season==='Summer'){
  // Tint the viewport at any map size, including rotated views at the edges.
  ctx.save();ctx.resetTransform();
  ctx.fillStyle=s.w.winter?'#e7eff0cd':s.w.season==='Autumn'?'#d9883431':'#ebbf5f26';
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.restore();
 }
 ctx.lineWidth=.23;ctx.strokeStyle='#e2c4829c';ctx.strokeRect(0,0,m.size,m.size);ctx.restore();
 art.cover(ctx,focus,scale,time);
 if(art.reeds.length){
  const snow=s.w.winter,zReach=(innerWidth*abs(sa)+innerHeight*abs(ca)/st)/(2*scale)+10;
  // Batch blades with nearly identical widths instead of issuing hundreds
  // of individual strokes on a reed-lined bank.
  const strokes=[new Map(),new Map()];
  for(const reed of art.reeds){
   if(abs(reed.z-focus.z)>zReach)continue;
   const pos=project(reed.x,reed.z),size=scale*reed.r;
   if(pos.x< -size||pos.x>innerWidth+size||pos.y< -size||pos.y>innerHeight+size)continue;
   const sway=effects?s.w.wind*(.132*windPressure(reed.x,reed.z,time)+.041*sin(time*2.35+reed.phase)):0;
   for(let layer=0;layer<2;layer++){
    const weight=max(.78,round(size*(layer?.041:.071)*8)/8);
    let path=strokes[layer].get(weight);
    if(!path)strokes[layer].set(weight,path=new Path2D());
    for(let n=-2;n<=2;n++){
     const x=pos.x+size*(n*.083+layer*.07),height=size*(.39+.32*sin(reed.phase+2.7*n))*ct;
     path.moveTo(x,pos.y);path.lineTo(x+size*(sway+n*.072),pos.y-height);
    }
   }
  }
  for(let layer=0;layer<2;layer++){
   ctx.strokeStyle=layer?(snow?'#d4dfca':'#acb15a'):'#345933';
   for(const [weight,path] of strokes[layer]){ctx.lineWidth=weight;ctx.stroke(path)}
  }
 }
}
// Draw a low-resolution mirror into the river polygon. Each strip samples
// a different phase of the current, so silhouettes break up across ripples.
let mirror,ripples;
function water(ctx,art,s,focus,scale,time,draws,project,effects){
 const m=art.map,ice=s.w.winter,wind=s.w.wind,rain=effects?s.w.rain:0;
 const st=sin(focus.tilt),ct=cos(focus.tilt),sa=sin(focus.angle),ca=cos(focus.angle);
 const b=m.bases[0],origin=project(b.x,b.z,.85-m.land(b.x,b.z));
 const width=innerWidth,height=innerHeight;
 const flow=time*.71;
 const factor=width<960?min(.65,760/height):min(.91,1720/width,972/height),W=Math.ceil(width*factor),H=Math.ceil(height*factor);
 const zReach=(width*abs(sa)+height*abs(ca)/st)*.5/scale+3;
 const z0=max(-32,focus.z-zReach),z1=min(m.size+32,focus.z+zReach);
 const first=floor(z0/32),end=Math.ceil(z1/32);
 // Cache only the visible stretch of bank, snapped to the wave cells.
 // A full river clip on a 1,440 m map would span over 7,000 vertices.
 if(!art.river||art.first!==first||art.end!==end){
  art.first=first;art.end=end;
  const start=max(-40,first*32-8),stop=min(m.size+40,end*32+8);
  art.river=new Path2D();
  art.left=m.size;art.right=0;
  for(let sign of [-1,1])for(let i=0;i<=(stop-start)*2.5;i++){
   const z=sign<0?start+i*.4:stop-i*.4,x=m.river(z)+sign*(m.half(z)+.144);
   art.river.lineTo(x,z);
   art.left=min(art.left,x);art.right=max(art.right,x);
  }
  art.river.closePath();
 }
 const xReach=(width*abs(ca)+height*abs(sa)/st)*.5/scale+2;
 if(focus.x+xReach<art.left||focus.x-xReach>art.right)return;
 ctx.save();
 const screen=ctx.getTransform();
 ctx.translate(origin.x,origin.y);ctx.transform(scale*ca,scale*sa*st,-scale*sa,scale*ca*st,0,0);
 ctx.translate(-b.x,-b.z);
 const world=ctx.getTransform();
 ctx.clip(art.river);
 if(ice){
  frozenChannel(ctx,art,first,end,scale);
  ctx.restore();return
 }
 // Broad sky reflected in the water, with a warmer horizon and deeper
 // blue beneath the camera. The precise bank polygon clips the gradient.
 const sky=ctx.createLinearGradient(focus.x-14*sa,focus.z-14*ca,focus.x+14*sa,focus.z+14*ca);
 sky.addColorStop(0,'#c6ecff58');sky.addColorStop(.52,'#389eae14');sky.addColorStop(1,'#0e395047');
 ctx.fillStyle=sky;ctx.fill(art.river);

 if(!mirror||mirror.canvas.width!==W||mirror.canvas.height!==H)mirror=paper(W,H);
 const g=mirror;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
 g.setTransform(factor,0,0,-factor,0,0);
 let top=height,bottom=0,x0=width,x1=0;
 for(const {v,pic,q,r,lift=0,motion} of draws){
  if(!pic||v.site)continue;
  const bridge=v.kind==='bridge',size=v.kind==='node'?r:scale;
  if(!bridge&&abs(v.x-m.river(v.z))-m.half(v.z)>5+size*(pic.w+pic.h)/scale)continue;
  // Site sprites omit lift, so the default above keeps their reflected
  // bounds finite. For bridges sample the underside of each arch.
  const p=bridge?sprite(s,v,{angle:focus.angle,tilt:-focus.tilt},time)||pic:pic;
  const y=q.y+scale*ct*(bridge?.95:2*(max(.02,m.land(v.x,v.z))+lift));
  const left=q.x+p.x*size,up=y-size*(p.y+p.h);
  if(left>width||left+p.w*size<0||up>height||up+size*p.h<0)continue;
  top=min(top,up);bottom=max(bottom,up+size*p.h);
  x0=min(x0,left);x1=max(x1,left+p.w*size);
  if(motion)drawTree(g,p,q.x,-y,size,motion)
  else g.drawImage(p.img,left,-y+p.y*size,size*p.w,size*p.h);
  if(bridge)for(const [x,z] of v.lights){
   const dx=x-v.x,dz=z-v.z;
   const u=q.x+scale*(dx*cos(p.yaw)-dz*sin(p.yaw));
   const h=y+scale*(-(dx*sin(p.yaw)+dz*cos(p.yaw))*sin(p.tilt)+2.22*cos(p.tilt));
   g.fillStyle='#ffae3d';cast(g,u,-h,scale*.21,scale*(.45+.12*sin(time*11+x)));
  }
 }
 ctx.setTransform(screen);
 const a=max(0,floor(x0*factor)),n=min(W,Math.ceil(x1*factor))-a;
 if(n>0&&bottom>top){
  // Distort the small mirror first. A single clipped blit avoids applying
  // an antialiased bank mask to hundreds of full-resolution scanlines.
   if(!ripples||ripples.canvas.width!==W||ripples.canvas.height!==H)ripples=paper(W,H);
   ripples.clearRect(0,0,W,H);
   const strip=max(1,round(scale*factor*.057),floor(H/350)),wave=(.94+wind+rain)*scale*factor*.065;
   for(let row=max(0,floor(top*factor));row<min(H,bottom*factor);row+=strip){
    const k=(row/factor-origin.y)/scale;
    const chop=sin(k*6.7+flow*3)+.77*sin(k*19.1-flow*4.2)+.54*cos(k*43+flow);
    ripples.globalAlpha=clamp(.66-.127*wind+.083*chop-.09*rain,.24,.8);
    ripples.drawImage(g.canvas,a,row,n,strip,chop*wave+a,row,n,strip);
   }
  ctx.drawImage(ripples.canvas,0,0,W/factor,H/factor);
 }
 ctx.setTransform(world);
 currents(ctx,m,first,end,z0,z1,time,scale,wind,rain);
 for(let layer=0;layer<5;layer++){
  ctx.globalAlpha=layer===0?.12:.17+.102*layer;
  ctx.strokeStyle=layer===0?'#142e40':layer===1?'#91d5cd':'#edfff8';
  ctx.lineWidth=layer===0?.127:.041+wind*.021;
  ctx.beginPath();
  for(let cell=first;cell<end;cell++)for(let j=layer;j<240;j+=5){
   const i=cell*240+j,side=sin(i*2.3999+sin(i*1.684)*8.252),z=cell*32+(j*.279+flow*(1-.55*side*side))%32;
   if(z<z0||z>z1)continue;
   const x=m.river(z)+side*m.half(z)*.984;
   const ax=x-b.x,az=z-b.z,u=origin.x+(ax*ca-az*sa)*scale,h=origin.y+(ax*sa+az*ca)*scale*st;
   if(u< -scale||u>width+scale||h< -scale||h>height+scale)continue;
   const crest=.54+.46*sin(flow*2+i*19);
   const length=(.23+((i*17)%47)/47)*crest*(layer>2?.48:1.04);
   const dy=.112*cos(i*.212);
   ctx.moveTo(x,z);ctx.quadraticCurveTo(x+.49*length,z+dy-.065,x+length,z+dy);
  }
  ctx.stroke();
 }
 {
  ctx.lineWidth=.064;ctx.strokeStyle='#c9ede9';ctx.globalAlpha=.6;
  ctx.setLineDash([.38,.69,.12,1.3,1,.44]);ctx.lineDashOffset=-flow;
  for(const sign of [-1,1]){
   ctx.beginPath();
   for(let z=floor(z0);z<=z1;z+=.29){
    const bank=m.river(z)+sign*(m.half(z)-.17+.115*sin(3.21*z+flow*1.7));
    ctx.lineTo(bank,z);
   }
   ctx.stroke();
  }
  ctx.setLineDash([]);
  for(const {v,q} of draws)if(v.kind==='u'&&items[v.def].ship&&v.action==='walk'&&!(v.frozen>s.time)){
   boatFoam(ctx,v,q,screen,scale,ca,sa,st,time,items[v.def].req>=7||isNorthShip(v.viking))
  }
  if(rain>.01){
   ctx.lineWidth=.058;ctx.strokeStyle='#dcfcff';
   for(let cell=first;cell<end;cell++)for(let j=0;j<88*rain;j++){
    const i=cell*88+j,t=(time*1.85+i*.167+100)%1,z=cell*32+(j*17.91)%32,x=m.river(z)+sin(i*23.77)*m.half(z);
    ctx.globalAlpha=.69*(1-t);
    ctx.beginPath();ctx.arc(x,z,t*.44,0,tau);ctx.stroke();
   }
  }
 }
 ctx.restore();
}
// Composite a garrison at the soldier's resolution. Only the few soldiers whose
// screen footprints cross a wall need any extra pixel work, even at 4K.
let soldierMask;
function behindStone(el,near){
 const {pic,left,top,z}=el;
 const width=pic.img.width,height=pic.img.height;
 let cut,rgba;
 for(const w of near){
  const wall=w.pic,step=wall.ppm/pic.ppm;
  const ux=(left-w.left)*wall.ppm,uy=(top-w.top)*wall.ppm;
  const start=max(0,Math.ceil(-ux/step)),end=min(width,Math.ceil((wall.img.width-ux)/step));
  const startY=max(0,Math.ceil(-uy/step)),endY=min(height,Math.ceil((wall.img.height-uy)/step));
  const delta=round((w.z-z)*512);
  for(let y=startY;y<endY;y++){
   const row=floor(uy+y*step)*wall.img.width;
   for(let x=start;x<end;x++){
    const at=y*width+x;
    if(pic.depth[at]===-32768)continue;
    const d=wall.depth[row+floor(ux+x*step)];
    if(d===-32768||d+delta<=pic.depth[at])continue;
    if(!cut){
     if(!soldierMask||soldierMask.canvas.width<width||soldierMask.canvas.height<height)
      soldierMask=paper(max(320,width),max(320,height));
     cut=soldierMask.createImageData(width,height);
     cut.data.set(pic.pixels.data);
     rgba=new Uint32Array(cut.data.buffer);
    }
    rgba[at]=0;
   }
  }
 }
 if(!cut)return pic.img;
 soldierMask.putImageData(cut,0,0);
 return soldierMask.canvas;
}

function visibleFeet(el,scale){
 const {q,near}=el;
 if(!near)return false;
 for(const w of near){
  const {img,ppm,depth}=w.pic;
  const x=floor((q.x/scale-w.left)*ppm),y=floor((q.y/scale-w.top)*ppm);
  if(x>=0&&y>=0&&x<img.width&&y<img.height&&w.z+depth[x+y*img.width]/512>el.z+.25)return false;
 }
 return true;
}

function rubble(ctx,v,s,project,scale,time){
 const rng=rand(v.id*1037+11),ca=cos(v.angle),sa=sin(v.angle),span=v.span||5.6;
 const timber=deckHeight(items[v.def])<3;
 const sides=timber?['#32251b','#503624','#4c3120']:['#545049','#766d60','#605b56'];
 const tops=timber?['#936131','#c3945b','#9c744b']:['#bcb195','#a49b88','#928876'];
 const age=clamp((time-v.at)*1.7,0,1);
 for(let k=0;k<38;k++){
  const dx=(rng()-.5)*span,dz=(rng()-.5)*2.1,sz=(.1+rng()*.25)*scale,h=sz*(.39+rng()*.51);
  const q=project(v.x+ca*dx+sa*dz,v.z-sa*dx+ca*dz,.045);
  const length=timber?sz*(1.4+rng()*1.7):sz*(.75+rng()*.65);
  ctx.save();ctx.translate(q.x,q.y);
  ctx.globalAlpha=.52*age;ctx.fillStyle='#241706';cast(ctx,sz*.2,h*.2,length*.88,h*.94);
  ctx.globalAlpha=age;ctx.rotate(rng()*2.2-1.1);
  ctx.fillStyle=sides[k%3];ctx.fillRect(-length*.5,-h*.5,length,h);
  ctx.fillStyle=tops[k%3];ctx.fillRect(-length*.47,-h*.48,length*.94,h*.6);
  ctx.restore();
 }
}

let emberLight,ash;
const ovens=new Set([B[9],B[15],B[24],B[29],B[31],B[71]]);
function fire(ctx,s,el,project,scale,focus,time){
 const {q,v,pic}=el,ruin=v.kind==='ruin',item=v.keep?B[47]:items[v.def],gate=isGate(item);
 const bridge=v.kind==='bridge',foundry=item?.n==='Royal Foundry',oven=ovens.has(item)||item?.n==='Imperial Forge'||foundry;
 if(stonePart(item)&&!pic?.lanterns?.length)return;
 const blaze=stonePart(item)?0:ruin?clamp(1-(s.time-v.at)/15,0,1):v.burn??max(v.hp<v.max*.55?1-v.hp/v.max:0,clamp((v.burnUntil||0)-s.time,0,.84));
 if(!blaze&&!gate&&!pic?.lanterns?.length&&!bridge&&item!==main&&!oven&&item!==B[37])return;
 if(!emberLight){
  const haze=colors=>{
   const g=paper(80,80),grad=g.createRadialGradient(40,40,0,40,40,40);
   colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));
   g.fillStyle=grad;g.fillRect(0,0,80,80);return g.canvas;
  };
  emberLight=haze(['#ffed86','#ff8d16ac','#ff46083b','#ef260000']);
  ash=haze(['#282222d3','#504841b6','#73645a75','#80776600']);
 }
 const wind=s.w.wind*cos(focus.angle),rain=s.w.rain+.25*s.w.snow;
 function flame(x,y,h,seed,torch=false){
  const n=time+seed*.146,damp=1-.27*rain;
  const size=h*damp,drift=wind*.51;
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  if(!torch){
   for(let j=0;j<11;j++){
    const a=(time*.48+j*.091+seed*.054)%1,w=.62+1.68*a;
    const dx=drift*a*(1.14+2.65*a)+.14*sin(j*77+a*7.2);
    ctx.globalAlpha=blaze*.71*(1-a)*damp;
    ctx.drawImage(ash,dx-w*.5,-.35-2.67*a-w*.5,w,w);
   }
  }
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=(torch?.64:.52*blaze)*(.83+.17*sin(n*14));
  ctx.drawImage(emberLight,-1.13,-1.52,2.26,2.26);
  ctx.globalCompositeOperation='source-over';
  for(let i=0;i<5;i++){
   const a=n*7.2+i*11.42,dx=(i-2)*.14+.047*sin(a*.43);
   const H=(.88-abs(dx)*1.17)*(.85+.34*sin(a+seed)+.16*sin(a*2.39));
   const wob=.095*sin(a*1.41),tip=dx+drift*H+wob;
   for(let k=0;k<3;k++){
    const top=H*(1-k*.26),w=.176-k*.046;
    ctx.fillStyle=['#f44107','#ffa00f','#fff3a4'][k];
    ctx.globalAlpha=(torch?1:blaze)*(.83+.08*k);
    ctx.beginPath();ctx.moveTo(dx-w,0);
    ctx.bezierCurveTo(dx-w+wob,-.56*top,tip-.21,-.57*top,tip,-top);
    ctx.bezierCurveTo(tip-.05,-.51*top,dx+w*1.45,-.39*top,dx+w,0);
    ctx.quadraticCurveTo(dx,.077,dx-w,0);ctx.fill();
   }
  }
  ctx.fillStyle='#ffcf50';
  for(let i=0;i<(torch?4:11);i++){
   const t=(n*(.87+.28*cos(i))+i*.613)%1;
   ctx.globalAlpha=(torch?1:blaze)*(1-t);
   ctx.fillRect(.31*cos(i*11+t*4)+drift*t*1.92,-.46-1.6*t,.032,.069);
  }
  ctx.restore();
 }
 if(!ruin){
  const c=cos(pic.yaw),d=sin(pic.yaw),k=gate||bridge?1:pic.k;
  const light=(dx,h,dz,sz,seed,cup=true)=>{
   const u=scale*k;
   const x=q.x+u*(dx*c-dz*d);
   const y=q.y+u*((dx*d+dz*c)*sin(pic.tilt)-h*cos(pic.tilt))+(bridge?.984*scale*cos(focus.tilt):0);
   if(cup){
    ctx.fillStyle='#312b28';ctx.fillRect(x-u*.06,y,u*.12,u*.52);
    cast(ctx,x,y+.095*u,u*.194,u*.167);
    ctx.fillStyle='#b98134';ctx.fillRect(x-u*.212,y,u*.424,u*.055);
   }
   flame(x,y,sz*u,seed,true);
  };
  if(bridge&&c>-.3)for(const [x,z] of v.lights)light(x-v.x,1.84,z-v.z,1.12,x+z);
  if(pic.lanterns?.length){
   ctx.save()
   ctx.globalCompositeOperation='lighter'
   for(const lamp of pic.lanterns){
    const r=scale*.48
    ctx.globalAlpha=(.46+.085*sin(time*8.15+v.id+lamp.x))*(1-stoneWear(v))
    ctx.drawImage(emberLight,q.x+lamp.x*scale-r,q.y+lamp.y*scale-r,2*r,2*r)
   }
   ctx.restore()
  }
  if(item===B[56]&&c<.31)for(const j of [-1,1])light(j*1.83,deckHeight(item)+.45,-1.42,.86,v.id+j);
  if(item===main&&c>-.16)for(const j of [-1,1])light(j*1.23,1.69,5.13,.72,v.id+j);
  if(foundry&&c>.05)for(const x of [.57,2.183])light(x,.275,2.397,1.36,v.id+x,false);
  else if(item===B[71]){
   if(c>.12)light(1.742,.784,1.091,.67,v.id,false);
  }else if(oven&&c>.05)light(1.89,.456,2.284,.986,v.id,false);
  if(item===B[37])flame(q.x,q.y-.35*scale,3.54*scale,v.id,true);
 }
 if(blaze){
  const rng=rand(v.id*701+8),r=clamp(v.r,1.8,5.9);
  const h=ruin?.27:clamp(-pic.y*.48,.6,r*1.13),sz=(.84+r*.27)*(.56+.66*blaze);
  for(let i=0;i<2+floor(blaze*4);i++){
   let x=q.x+(rng()-.5)*scale*r*1.28,y=q.y+scale*(-h+(rng()-.5)*r*.59);
   if(pic?.roof){
    const col=2*floor(((x-q.x)/scale-pic.x)*pic.ppm),lo=pic.roof[col],hi=pic.roof[col+1];
    if(hi>lo)y=q.y+scale*(pic.y+(lo+(.23+.52*rng())*(hi-lo))/pic.ppm);
   }
   flame(x,y,scale*sz*(.74+.55*rng()),v.id*13+i);
  }
 }
}
// Separate softly animated steam, gunpowder, and lamp halos from baked
// machinery. All offsets are local to the same mesh and camera sector.
let vapor,coal,arcLight,gunlight;
function industry(ctx,s,el,scale,focus,time){
 const {q,v,pic}=el,i=items[v.def];
 if(!pic||v.site||!i||i.req<7&&!pic.details?.length)return;
 const firing=v.action==='attack'&&v.cd>0&&v.delay-v.cd<.68&&(i.siege||i.ship||i.i==='musket'||i.n==='Dragoon');
 if(!pic.details?.length&&!i.ship&&!firing)return;
 if(!vapor){
  const spot=cols=>{
   const g=paper(64,64),grad=g.createRadialGradient(32,32,0,32,32,32);
   cols.forEach((v,n)=>grad.addColorStop(n/(cols.length-1),v));
   g.fillStyle=grad;g.fillRect(0,0,64,64);return g.canvas;
  };
  vapor=spot(['#e6eff9d6','#d7dde4aa','#abb4bf73','#bccfd600']);
  coal=spot(['#534947ee','#605758c2','#7367658a','#aaa6a000']);
  arcLight=spot(['#fffffc','#c7fbff91','#87dcff41','#338cee00']);
  gunlight=spot(['#fffff0','#ffe186ee','#ff901075','#ff650000']);
 }
 const c=cos(pic.yaw),d=sin(pic.yaw),ct=cos(pic.tilt),st=sin(pic.tilt);
 const xAt=(x,z)=>q.x+scale*(c*x-d*z),yAt=(x,y,z)=>q.y+scale*((d*x+c*z)*st-y*ct);
 const wind=s.w.wind,sa=sin(focus.angle),ca=cos(focus.angle);
 const phase=time+v.id*.474;
 function stack(x,y,z,smog){
  const a=xAt(x,z),b=yAt(x,y,z),height=i.ship?2.16:i.req<7?1.76:3.29;
  for(let n=0;n<10;n++){
   const t=(phase*.54+n*.1+z*.073+100)%1,r=scale*(i.req<7?.14+t*.49:.25+t*.86);
   const drift=wind*(.88+t)*height*t,swirl=sin(t*7.9+phase*2+n*.76)*(.048+.29*t);
   ctx.globalAlpha=(.91-.28*s.w.rain)*(1-t*t)*(i.req<7?.71:1);
   ctx.drawImage(smog?coal:vapor,a+scale*(drift*ca+swirl)-r,b+scale*(drift*sa*st-height*t*ct)-r,2*r,2*r);
  }
 }
 ctx.save();
 if(i.ship){
  if(i.req===7)stack(0,2.35,-.33,true);
  else{stack(0,2.76,-1.195,true);stack(0,2.76,-.335,true)}
 }
 for(const [kind,x,y,z] of pic.details||[]){
  if(kind==='smoke'){stack(x,y,z,i.title==='Royal Foundry'||i.title==='Power station');continue}
  const beacon=kind==='beacon',u=xAt(x,z),w=yAt(x,y,z),r=scale*(beacon?1.24:.61);
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  if(beacon){
   const t=pic.yaw-time*1.49,L=r*5;
   const endX=u-L*sin(t),endY=w+L*st*cos(t);
   const gradient=ctx.createLinearGradient(u,w,endX,endY);
   gradient.addColorStop(0,'#fff6cab0');gradient.addColorStop(1,'#e3f9ff00');
   ctx.fillStyle=gradient;ctx.beginPath();
   ctx.moveTo(u,w);
   ctx.lineTo(endX+r*cos(t),endY+r*st*sin(t));
   ctx.lineTo(endX-r*cos(t),endY-r*st*sin(t));
   ctx.fill();
  }
  ctx.globalAlpha=(beacon?.8:.51)+.11*sin(phase*4.1+x);
  ctx.drawImage(v.townKeep||v.era===7||i===B[71]?gunlight:arcLight,u-r,w-r,r*2,r*2);
  ctx.restore();
 }
 if(firing){
  const t=clamp((v.delay-v.cd)/.68,0,1),big=i.siege||i.ship;
  const h=i.siege?i.req===7?1.85:2.15:i.ship?1.51:rideModel(i,v).horse?2.16:1.41;
  const muzzle=i.siege?i.req===7?1.55:1.94:i.ship?2.18:1.11;
  const u=xAt(0,muzzle),w=yAt(0,h,muzzle),r=scale*(big?.9:.43);
  if(t<.28){
   ctx.globalAlpha=1-t/.28;
   ctx.drawImage(gunlight,u-r,w-r,r*2,r*2);
  }
  for(let n=0;n<4;n++){
   const extent=(.25+t*1.15)*r,fwd=n*.20+t;
   const x=u+r*(ca*wind*t-d*fwd+.22*sin(n*34+t));
   const y=w+r*(sa*wind*t*st+c*st*fwd-t*ct*(1+.18*n));
   ctx.globalAlpha=.72*(1-t);
   ctx.drawImage(vapor,x-extent,y-extent,2*extent,2*extent);
  }
 }
 ctx.restore();
}
// A changing endpoint can describe a new span on every pointer movement.
// Keep the immediate wireframe in view.js, then reuse the exact wall sprite
// for every section once the cursor has settled. Use real time while paused.
function paintStonePlan(ctx,s,project,scale,focus,time,prefs,line){
 const part=line.parts?.[0]
 if(!part||!stonePart(items[part.def]))return
 const now=performance.now(),key=[part.def,round(part.span*100),round((focus.angle-part.angle)*120/tau),round(focus.tilt*24)].join('/')
 if(key!==last.previewKey){last.previewKey=key;last.previewAt=now}
 if(line.phase&&now-last.previewAt<85)return
 const sample=previewBay(s,line)
 const pic=sprite(s,sample,focus,time,prefs)
 if(!pic)return
 const engine=(sample.emplacement||hasSpringald(sample))&&last.batteries(s,sample,pic,scale)
 for(const t of line.parts){
  const q=project(t.x,t.z)
  ctx.globalAlpha=(line.issue||t.issue||t.valid===false)?.32:.76
  ctx.drawImage(pic.img,q.x+pic.x*scale,q.y+pic.y*scale,pic.w*scale,pic.h*scale)
  if(engine)paintBattery(ctx,{engine,q,v:sample},scale,time,false)
 }
}
export function fallback(ctx,s,project,scale,focus,time,blend=1,prefs,preview,line){
 if(!last||last.map!==s.map){
  if(last)for(const model of last.forts.values())model.userData.dispose?.();
  last?.relics?.clear();last?.villagers?.clear();last?.villages?.clear();last?.castles?.clear();last?.batteries?.clear();
  last=mapArt(s);
  last.villagers=villagers();
  last.relics=relicLayer(renderAsset);
  last.castles=strongholdLayer(renderAsset);
  last.batteries=batteryLayer(renderAsset);
  last.villages=villageLayer(renderAsset);
 }
 const st=sin(focus.tilt),ct=cos(focus.tilt),sa=sin(focus.angle),ca=cos(focus.angle);
 ctx.save();
 last.streets.sync();
 drawGround(ctx,last,s,project,scale,focus,time,prefs?.effects!==false);
 const draws=[],walls=[],troops=[],clearings=[];
 const working=digging(s,last.working??=new Set())
 // Discard distant resources before asking the terrain for their elevation.
 const halfWidth=innerWidth/(2*scale),halfHeight=innerHeight/(2*scale);
 const nearby=v=>{
   const x=v.x-focus.x,z=v.z-focus.z;
   return abs(ca*x-sa*z)<=halfWidth+5&&abs((sa*x+ca*z)*st)<=halfHeight+26;
 };
 function add(v){
  if(v.gone||v.amount<=0||v.hidden)return;
  const unit=v.kind==='u'||v.kind==='horse',castle=v.kind==='b'&&v.stronghold;
  const village=v.kind==='b'&&v.village,fort=castle||village||v.kind==='b'&&isFort(items[v.def]);
  const b=v.kind==='b'&&!fort;
  const r=scale*(b?footprint(items[v.def]):v.kind==='drop'?sackRadius:v.r);
  const edge=village?scale*6.2:castle?scale*8.9:v.kind==='horse'?scale*2.6:v.type==='wood'?r*5.4:fort?scale*((v.span||5.6)*.5+2):b?2*items[v.def].radius*buildingScale(items[v.def])*scale:r*2;
  let x=v.x,z=v.z,lift=0;
  if(unit){
   if(v.action==='climb'){x+=.1*sin(v.angle||0);z+=.1*cos(v.angle||0)}
   lift=(v.lift||0)*blend+(v.oldLift??v.lift??0)*(1-blend);
   if(v.rampart){
    const base=s.players[v.team]
    lift=v.rampart+max(.02,s.map.land(base.x,base.z))-max(.02,s.map.land(x,z))
   }
   if(v.action==='walk'||v.action==='climb'||v.wallMarch){
    x+=((v.oldX??x)-x)*(1-blend);z+=((v.oldZ??z)-z)*(1-blend);
   }
  }
  const q=project(x,z,lift);
  if(q.x<-edge||q.x>innerWidth+edge||q.y<-edge||q.y>innerHeight+max(edge*2,r*5.5))return;
  const el={v,q,r,lift,y:q.y+lift*ct*scale-(v.kind==='bridge'?r*1.24:0)};
  // Thin only the near-side canopy that crosses a mine, market or gate in
  // screen space. Keep the tree, its resource, motion and shadow intact.
  if(scale>9&&isMine(v))clearings.push({x:q.x,y:q.y-.4*r,rx:r*1.25,ry:r*1.28})
  if(scale>20){
   if(village)clearings.push({x:q.x,y:q.y-.39*ct*scale,rx:scale*2.7*(v.villageScale||1),ry:scale*1.9*(v.villageScale||1)})
   if(castle&&ca>.25)clearings.push({x:q.x-5*sa*scale,y:q.y+scale*(5*ca*st-ct),rx:scale*2.08,ry:scale*1.84})
  }
  const node=v.kind==='node';
  const resident=v.kind==='u'&&!v.riding&&folkRole(v)
  if(village)el.pic=last.villages(s,v,focus,time,scale,prefs?.effects!==false)
  else if(castle)el.pic=last.castles(s,v,focus)
  else if(v.kind==='drop')el.pic=satchelSprite(v,focus)
  else if(resident)el.pic=last.villagers.draw(s,v,focus,time,x,z,scale)
  else if(v.kind==='ruin'&&stonePart(items[v.def]))el.pic=sprite(s,v,focus,time,prefs);
  else if(v.kind!=='ruin'&&v.kind!=='corpse')el.pic=v.kind==='horse'?looseImage(v,focus,time):node?resource(v.type,v.id,s.w.season,s.map.biome):(fishingSprite(s,v,focus,time,(rig,...args)=>{rig.scale.multiplyScalar(unitScale(items[v.def],v));return renderAsset(rig,...args)})??sprite(s,v,focus,time,prefs,x,z,scale));
  if(v.type==='wood')el.motion=treeMotion(v,s.w,time,ca,sa*st)
  if(el.pic?.depth&&!v.site){
   if(v.kind==='u'&&items[v.def].ship){if(!s.w.winter)q.y+=scale*.075*sin(time*1.67+v.id)*ct;}
   el.left=q.x/scale+el.pic.x;el.top=q.y/scale+el.pic.y;
   el.z=(x*sa+z*ca)*ct+(max(.02,s.map.land(x,z))+lift)*st;
   if(fort||v.kind==='b'&&v.emplacement)walls.push(el);
   if(v.kind==='b'&&!v.site&&(v.emplacement||hasSpringald(v))&&!castle&&!village&&line?.refit!==v.id){
    const engine=el.engine=last.batteries(s,v,el.pic,scale)
    if(engine)walls.push({pic:engine,left:q.x/scale+engine.x,top:q.y/scale+engine.y,z:el.z,y:el.y})
   }
   if(unit||v.kind==='drop')troops.push(el);
  }
  draws.push(el);
 }
 for(const v of s.sites||[])if(nearby(v))last.relics.add(ctx,v,s,project(v.x,v.z),draws,walls,scale,focus,time);
 for(const v of last.spans)add(v);
 for(const v of s.nodes)if(nearby(v))add(v);
 addWild(draws,s,project,scale,focus,time,blend,renderAsset,nearby);
 for(const v of s.drops||[])if(v.spoils?.length&&nearby(v))add(v);
 for(const v of s.things)add(v);
 for(const v of s.horses||[])if(v.hp>0&&nearby(v))add(v);
 for(const u of troops)for(const w of walls){
  if(w.left+w.pic.w<=u.left||w.top+w.pic.h<=u.top||u.left+u.pic.w<=w.left||u.top+u.pic.h<=w.top)continue;
  if(!u.near)u.near=[];
  u.near.push(w);
  u.y=max(u.y,w.y+.01);
 }
 water(ctx,last,s,focus,scale,time,draws,project,prefs?.effects!==false);
 // Shared cone raster uses common radius and weather across the field.
 for(const volcano of vents(s.map)){
   const q=project(volcano.x,volcano.z),r=volcano.r*scale;
   if(q.x>-r&&q.x<innerWidth+r&&q.y>-r&&q.y<innerHeight+1.6*r){
    last.volcano??=volcanoCanvas(volcano,renderAsset);
    last.volcano.ground(ctx,s,q,scale,focus,time);
    draws.push({v:volcano,q,y:q.y,cone:true});
   }
 }
 draws.sort((a,b)=>a.y-b.y);
 // Budget transparent foliage layers by pixel coverage rather than map size.
 let canopyArea=0
 for(const d of draws)if(d.motion)canopyArea+=d.r*d.r*14
 const denseStand=canopyArea>innerWidth*innerHeight*1.35
 const light={dx:1.01*ca+.41*sa,dy:st*(1.01*sa-.41*ca),strength:1-.51*s.w.rain-.49*s.w.snow-(s.w.kind==='Fog'?.42:0)};
 for(const el of draws){
  const {v,q,r}=el,node=v.kind==='node';
  if(!el.cone&&!el.lift&&!v.species)shade(ctx,v,q,r,node?r:scale,el.pic,st,el.motion,light);
 }
 for(const el of draws){
  const {v,q,r,pic}=el;
  if(el.cone){last.volcano.draw(ctx,s,q,scale,focus,time);continue}
  const node=v.kind==='node',tree=v.type==='wood';
  if(v.kind==='corpse'){
   ctx.fillStyle='#6b322396';cast(ctx,q.x,q.y,r*1.51,r*.74);ctx.fillStyle=s.players[v.team].color;cast(ctx,q.x,q.y,r,r*.44);
   if(v.loot){ctx.fillStyle='#e7ae4b';ctx.fillRect(q.x+r*.19,q.y-.38*r,r*.54,r*.44)}
   continue;
  }
  if(v.kind==='ruin'){
   if(stonePart(items[v.def])&&pic){
    ctx.globalAlpha=clamp((time-v.at-.34)*1.48,0,1)
    ctx.drawImage(pic.img,q.x+pic.x*scale,q.y+pic.y*scale,pic.w*scale,pic.h*scale)
    ctx.globalAlpha=1
   }else if(isFort(items[v.def]))rubble(ctx,v,s,project,scale,time);
   else{
    const rock=resource('stone',v.id,s.w.season);
    ctx.globalAlpha=.72;ctx.drawImage(rock.img,q.x-r,q.y-r*.76,2*r,1.32*r);ctx.globalAlpha=1;
   }
   if(s.time-v.at<15)fire(ctx,s,el,project,scale,focus,time);
   continue;
  }
  if(v.species){paintWild(ctx,el,s,scale*wildlifeScale(v.species),focus,time);continue}
  if(!pic)continue;
  const size=node?r:scale;
  const x=q.x;
  const y=q.y+(v.kind==='bridge'?.984*ct*scale:0);
  const fraction=v.site?.155+v.site*.845:1;
  if(el.lift>1.8&&v.action!=='climb'&&visibleFeet(el,scale)){
   ctx.drawImage(shadowHalo,x-r,y-r*.79*st,2*r,1.58*r*st);
  }
  if(v.site)ctx.globalAlpha=.79;
  // Reveal the future opening through the old curtain while refitting.
  else if(line?.refit&&line.refit===v.id&&!line.issue&&v.kind==='b')ctx.globalAlpha=.12;
  const img=el.near?behindStone(el,el.near):pic.img;
  if(tree){
   for(const c of clearings){
    if(y<c.y||abs(x-c.x)>c.rx+1.9*size)continue
    const d=Math.hypot((x-c.x)/(c.rx+size),(y+pic.y*size*.56-c.y)/(c.ry+1.78*size))
    ctx.globalAlpha=min(ctx.globalAlpha,max(.17,(d-.33)*1.47))
   }
   drawTree(ctx,pic,x,y,size,el.motion,denseStand||ctx.globalAlpha<1)
  }
  else ctx.drawImage(img,0,0,pic.img.width,pic.img.height,x+size*pic.x,y+size*pic.y*fraction,size*pic.w,size*pic.h*fraction);
  ctx.globalAlpha=1;
  if(node&&pic.glints)cart(ctx,pic,x,y,r,time,v.id,working.has(v.id),oreShare(v),prefs?.effects!==false)
  if(v.def===B[7].id&&v.crop==='potato'&&!v.site&&!s.w.winter){
   last.harvest??=potatoRows()
   last.harvest(ctx,el,s.w,time,scale)
  }
  if(el.engine)paintBattery(ctx,el,scale,time,prefs?.effects!==false)
  if(v.stronghold&&v.kind==='b'&&!v.site)strongholdDetails(ctx,el,s,scale,time,prefs?.effects!==false)
  if(v.kind==='sanctum'){relicLight(ctx,el,scale,time,prefs?.effects!==false);continue}
  if(v.kind==='u'&&prefs?.effects!==false&&(v.vigil||v.omen?.until>s.time)&&(!el.near||visibleFeet(el,scale)))omenLight(ctx,v,q,scale,time,st,ct,s)
  if((v.kind==='b'||v.kind==='bridge')&&!v.site)fire(ctx,s,el,project,scale,focus,time);
  if(v.village){if(prefs?.effects!==false)industry(ctx,s,el,scale,focus,time)}
  else if(v.viking||v.norse||v.nettedUntil>s.time)vikingCanvas(ctx,s,el,scale,focus,time);
  else if(v.kind==='u'||v.kind==='b')industry(ctx,s,el,scale*(v.kind==='u'?unitScale(items[v.def],v):1),focus,time);
  if(v.kind==='u'&&v.action==='work')fishWork(ctx,el,s,project,scale,focus,time);

 }
 if(prefs?.effects)sunlight(ctx,draws,focus,s.w,scale,light,time);
 if(line)paintStonePlan(ctx,s,project,scale,focus,time,prefs,line)
 // Reuse the live model cache for a translucent, to-scale planning view.
 if(preview){
  const pic=sprite(s,preview,focus,time,prefs),q=project(preview.x,preview.z)
  ctx.globalAlpha=preview.blocked?.29:.62
  ctx.drawImage(pic.img,q.x+pic.x*scale,q.y+pic.y*scale,pic.w*scale,pic.h*scale)
 }
 ctx.restore();
}

// A transparent close-up for the codex if hardware acceleration is unavailable.
export function softwarePortrait(group,yaw=.65,tilt=.46){
 const box=new T.Box3().setFromObject(group),size=box.getSize(new T.Vector3());
 const span=max(size.x,size.y,size.z,.01);
 const sprite=renderAsset(group,yaw,tilt,630/span,0);
 if(sprite)sprite.img.bounds={x:sprite.x,y:sprite.y,w:sprite.w,h:sprite.h};
 return sprite?.img;
}
