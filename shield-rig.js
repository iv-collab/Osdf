// The shield shell is a shared mesh in map metres. Attack poses, grip and
// crouch are solved on the soldier's own skeleton, including custom heroes.
import * as T from 'three'
import {shieldKit} from './shield-kit.js'
import {casting} from './worn.js'
import {reach,placeBoot} from './units.js'
// One complete left–right cycle, measured on the map rather than in rig units.
export const shieldStride=1.1
const brass=0xcb8433,gold=0xf5c15b,ivory=0xffefbb,shadow=0x392020,oak=0x79402c,
 blue=0x243450,iron=0x3f495a,steel=0xc9d2d3,red=0xaa191e
const {PI,sin,cos}=Math,tau=2*PI,sides=[-1,1]
const surface=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x393433,shininess:29})
const stock=new Map()
function ornament(b,at){
 const segment=(c,a,z,w=.01,h=.008)=>{
  const dx=z[0]-a[0],dy=z[1]-a[1],d=w*.5/Math.hypot(dx,dy)
  const p=(u,s)=>at(u[0]-dy*d*s,u[1]+dx*d*s,h)
  b.patch(c,p(a,-1),p(z,-1),p(z,1),p(a,1))
 }
 const polygon=(c,pts,h=.012)=>{
  const front=pts.reduce((a,p,i)=>a+p[0]*pts[(i+1)%pts.length][1]-p[1]*pts[(i+1)%pts.length][0],0)>0
  for(let i=2;i<pts.length;i++)b.triangle(c,at(...pts[0],h),at(...pts[front?i-1:i],h),at(...pts[front?i:i-1],h))
 }
 return {segment,polygon}
}
function boss(b,at,round=false){
 const rings=[[.143,.008],[.136,.032],[.114,.033],[.094,.019],[.081,.051],[.069,.074],[.038,.088],[0,.098]]
 const tones=round?[iron,steel,iron,0x243244,iron,steel,iron]:[shadow,gold,brass,shadow,iron,0x8e949c,brass]
 for(let i=0;i<24;i++){
  const a=i*tau/24,d=(i+1)*tau/24
  const p=(t,j)=>at(rings[j][0]*cos(t),rings[j][0]*sin(t),rings[j][1])
  for(let j=0;j<7;j++)b.patch(tones[j],p(a,j),p(d,j),p(d,j+1),p(a,j+1))
  if(i%3===0)b.stud(...at(.124*cos(a),.124*sin(a),.032),.009,round?brass:ivory,1,6)
 }
}
function legion(b,team){
 // Bent horizontal laminae carry the paint, bevels and wooden inner face.
 const at=(x,y,h=0)=>[x,y,.019-.65*x*x+h]
 const {polygon,segment}=ornament(b,at)
 for(let i=0;i<22;i++){
  const l=(i-11)*.0385,r=l+.0385
  const p=(x,t,h=0)=>at(x,t*(.532-.036*(x/.424)**8),h)
  const strip=(y,z,h,d,c,f)=>b.patch(c,p(l,y,h),p(r,y,h),p(r,z,d),p(l,z,d),f)
  strip(-1,1,-.047,-.047,oak,i%2?.84:1)
  strip(-1,1,0,0,i===0||i===21?brass:red,.97+.059*cos(i*4))
  for(const s of sides){
   strip(.896*s,.93*s,.002,.003,team)
   strip(.937*s,.952*s,.003,.003,gold)
   strip(.952*s,.994*s,.003,.015,brass)
   strip(.994*s,1*s,.015,.006,ivory)
   strip(1*s,1*s,.006,-.047,shadow)
  }
 }
 for(const s of sides){
  const x=s*.4235
  b.patch(brass,at(x,-.496),at(x,.496),at(x,.496,-.047),at(x,-.496,-.047))
  segment(gold,[s*.39,-.49],[s*.39,.49],.012)
  segment(brass,[s*.36,-.46],[s*.36,.46],.009)
  for(let i=-4;i<=4;i++)b.stud(...at(s*.403,i*.111,.007),.009,ivory,1,5)
  for(const d of sides){
   // Paired eagle wings and split lightning marks radiate from the umbo.
   const wing=(u,v)=>[u*s,v*d]
   for(let j=0;j<6;j++){
    const x=.064+j*.048,y=.161+.011*j,tip=.37+.076*(j/6)**2
    const a=wing(x,y),z=wing(x+.046,y+.006),f=wing(x+.071,tip-.034),g=wing(x+.082,tip+.012)
    polygon(j%2?gold:0xffda73,[a,z,f,g])
    polygon(brass,[a,wing(x+.022,y),g],.014)
   }
   for(let j=0;j<5;j++){
    const a=wing(.061+j*.055,.152+j*.01),z=wing(.097+j*.056,.158+j*.01)
    segment(ivory,a,z,.029,.015)
   }
   polygon(gold,[[.146,.053],[.267,.128],[.228,.061]].map(v=>wing(...v)))
   polygon(gold,[[.214,.065],[.346,.089],[.178,.012]].map(v=>wing(...v)))
   segment(brass,wing(.024,.158),wing(.024,.358),.016)
   polygon(gold,[wing(.024,.444),wing(.054,.357),wing(0,.325)])
  }
 }
 const rim=(r,c,h)=>{
  for(let j=0;j<8;j++){
   const l=(j-4)*r/4,z=l+r/4
   b.patch(c,at(l,-r,h),at(z,-r,h),at(z,r,h),at(l,r,h))
  }
 }
 rim(.16,brass,.019);rim(.148,shadow,.022)
 for(const s of sides)for(const d of sides)b.stud(...at(.131*s,.131*d,.026),.012,gold,1,6)
 boss(b,(x,y,h=0)=>at(x,y,h+.024))
}
function round(b,team){
 const at=(x,y,h=0)=>[x,y,h+.02-.14*(x*x+y*y)]
 const polar=(a,r,h=0)=>at(r*cos(a),r*sin(a),h)
 const {polygon,segment}=ornament(b,at)
 for(let i=0;i<48;i++){
  const a=i*tau/48,d=(i+1)*tau/48
  const ring=(r,k,h,f,c)=>b.patch(c,polar(a,r,h),polar(a,k,f),polar(d,k,f),polar(d,r,h))
  b.triangle(oak,at(0,0,-.041),polar(d,.46,-.041),polar(a,.46,-.041))
  const field=Math.floor(i/6)%2?blue:team
  b.triangle(field,at(0,0),polar(a,.458),polar(d,.458),i%2?.96:1.04)
  ring(.46,.46,-.041,.008,iron)
  ring(.446,.46,.017,.008,steel)
  ring(.408,.446,.01,.017,iron)
  ring(.394,.408,.008,.01,gold)
  if(i%2===0)b.stud(...polar(a,.428,.016),.011,steel,1,6)
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8
  const pt=(x,y)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]
  for(const d of sides){
   polygon(d===1?ivory:gold,[pt(.373,0),pt(.258,.061*d),pt(.29,0)])
   segment(brass,pt(.11,0),pt(.311,0),.026)
   segment(gold,pt(.196,0),pt(.158,d*.044),.015)
   segment(gold,pt(.236,0),pt(.199,d*.049),.015)
  }
 }
 boss(b,at,true)
}
function kite(b,team){
 const at=(x,y,h=0)=>[x,y,.034-.247*x*x-.055*y*y+h]
 const {polygon,segment}=ornament(b,at)
 const ring=[[-.42,.364],[-.315,.396],[0,.466],[.315,.396],[.42,.364],[.41,.006],[.35,-.197],[.212,-.419],[0,-.656],[-.212,-.419],[-.35,-.197],[-.41,.006]]
 for(let i=0;i<ring.length;i++){
  const a=ring[i],d=ring[(i+1)%ring.length]
  const p=(u,f,h)=>at(...u.map(v=>v*f),h)
  const rim=(l,r,c,h=0,z=.012)=>b.patch(c,p(a,l,h),p(d,l,h),p(d,r,z),p(a,r,z))
  b.triangle(i===2||i===3||i===4||i>=8&&i<11?team:0xf0dcaa,at(0,0),p(d,.94,0),p(a,.94,0))
  b.triangle(oak,at(0,0,-.055),p(a,1,-.055),p(d,1,-.055))
  rim(1,1,shadow,-.055,.006);rim(1,.971,brass,.006,.02);rim(.971,.913,iron,.02,.023);rim(.913,.892,gold,.023,.024)
  b.stud(...p(a,.949,.023),.012,ivory,1,6)
 }
 for(const s of sides){
  segment(iron,[0,0],[.386*s,0],.075,.019)
  segment(gold,[0,0],[.386*s,0],.026,.028)
  for(const d of sides){
   const q=(x,y)=>[s*x,d*y]
   const c=d===s?gold:team
   for(const e of sides){
    polygon(c,[q(.196,.331),q(.196+e*.05,.229),q(.196,.144)])
    polygon(c,[q(.186,.203),q(.196+e*.095,.231),q(.196+e*.077,.18)])
   }
   segment(c,q(.196,.094),q(.196,.225),.024)
  }
 }
 segment(iron,[0,-.592],[0,.419],.071,.029)
 segment(gold,[0,-.592],[0,.419],.021,.034)
 boss(b,(x,y,h=0)=>at(x,y,h+.031))
}
function shield(style,color){
 const key=style+color
 if(!stock.has(key)){
  const b=casting()
  if(style==='round')round(b,color)
  else if(style==='kite')kite(b,color)
  else legion(b,color)
  // Deep crossbar and shanks stay behind the boss, within reach of both hands.
  b.band(oak,[[-.185,.018,.018,0,-.111],[.182,.018,.018,0,-.111]],8)
  for(const s of sides){
   b.patch(iron,[-.021,s*.164,-.113],[.021,s*.164,-.113],[.021,s*.164,0],[-.021,s*.164,0])
   b.patch(iron,[s*.165,.023,-.18],[s*.165,-.023,-.18],[s*.165,-.023,-.034],[s*.165,.023,-.034])
  }
  b.patch(shadow,[-.165,.024,-.18],[.165,.024,-.18],[.165,-.024,-.18],[-.165,-.024,-.18])
  stock.set(key,b.bake())
 }
 return new T.Mesh(stock.get(key),surface)
}
const point=()=>new T.Vector3(),down=new T.Vector3(0,-1,0)
const aim=point(),elbow=point(),wrist=point(),matrix=new T.Matrix4(),pelvis=new T.Matrix4()

function stow(model){
 // The standard soldier is one skinned mesh. Stow the old shield and
 // conflicting long weapons on THIS skeleton, never its cached geometry.
 const skin=model.children.find(m=>m.isSkinnedMesh)?.skeleton
 if(skin)skin.bones.forEach((bone,i)=>{
  if(/^(buckler|hatchet|tool|stock|horn|sling|bow|nock|shaft|silk\d+|limb-?1)$/.test(bone.name)){
   skin.boneInverses[i]=new T.Matrix4().makeScale(0,0,0)
   bone.visible=false
  }
 })
 model.traverse(o=>{
  if(['Shield','Lambda aspis','Equipped shield','Slung shield','Alder spear','Kopis','Sunburst mace','Yew bow'].includes(o.name))o.visible=false
 })
}
function armsOf(root,torso){
 const joint=(name,s)=>torso.children.find(o=>name.test(o.name)&&Math.sign(o.position.x)===s)
 const named=(name,s)=>root.children.filter(o=>o.name===name)[s>0?1:0]
 return sides.map(s=>{
  const upper=joint(/^(arm-?1|Pauldron|Shoulder|Arm|Pauldrons)$/,s)
  const lower=upper?.children.find(o=>/^(Vambrace|elbow-?1)$/.test(o.name))
  const end=lower?.children.find(o=>/^(Hand|Gauntlet|hand-?1)$/.test(o.name))
  if(end)return (dest,high)=>{
   aim.copy(dest).applyMatrix4(matrix)
   reach(upper,lower,end,aim,s*.82,high?.15:-.82,high?.55:-.32)
   // reach clamps to arm length. Carry the weapon at the actual grip,
   // including when a short-armed soldier extends over a high board.
   dest.copy(aim).applyQuaternion(torso.quaternion).add(torso.position)
   if(torso.parent?.name==='waist')dest.add(torso.parent.position)
   if(root.name==='Ostap'&&s<0)end.rotation.y=-PI/2
  }
  if(upper){
   // The elite's gauntlet and pauldron share a single rigid assembly.
   const grip=s===1?point().set(.083,-.583,.106):point().set(-.219,.156,.107)
   grip.normalize()
   return dest=>upper.quaternion.setFromUnitVectors(grip,aim.copy(dest).applyMatrix4(matrix).sub(upper.position).normalize())
  }
  const sleeve=named('Sleeve',s),fore=named('Archer’s bracer',s),glove=named('Bow glove',s)
  if(sleeve&&fore&&glove)return dest=>{
   const start=sleeve.position
   start.set(.196*s,.505,.005).applyQuaternion(torso.quaternion).add(torso.position)
   const dir=aim.subVectors(dest,start),length=Math.min(.645,dir.length())
   dir.normalize()
   wrist.copy(start).addScaledVector(dir,length)
   elbow.set(s,-.72,.1).addScaledVector(dir,-elbow.dot(dir)).setLength(Math.sqrt(.325**2-.25*length**2))
   elbow.add(start).addScaledVector(dir,.5*length)
   fore.position.copy(elbow);glove.position.copy(wrist)
   sleeve.quaternion.setFromUnitVectors(down,aim.subVectors(elbow,start).normalize())
   fore.quaternion.setFromUnitVectors(down,aim.subVectors(wrist,elbow).normalize())
  }
  return ()=>{}
 })
}
const plant=.525
function stance(root,torso,waist,scale,support){
 const legs=[]
 const kilt=root.getObjectByName('Pleated tunic')
 for(const thigh of (waist||root).children){
  if(!/^(leg-?1|Leg|Cuisses|Thigh)$/.test(thigh.name))continue
  const calf=thigh.children.find(o=>/^(shin-?1|Greaves?|Boot)$/.test(o.name))
  const foot=calf?.children.find(o=>/^(foot-?1|Ankle pivot|Sandals)$/.test(o.name))
  if(foot)legs.push({thigh,calf,foot,s:Math.sign(thigh.position.x),y:thigh.position.y,
    sole:waist?.115:foot.name==='Sandals'?.092:.102,length:calf.position.length()+foot.position.length()-.003,boot:{}})
 }
 const hip=waist||torso,h=hip.position.y,hem=kilt?.position.y
 return (dip,step,load,cycle,strike)=>{
  const moving=cycle!=null
  const sway=.022*load
  // Plant each supporting foot at world speed, even when the upper body
  // changes to an attack. Limit hip height to the reach of the shorter leg.
  if(moving)for(const {thigh,s,y,sole,length,boot} of legs){
   const beat=cycle+(s<0?.5:0)
   placeBoot(boot,beat-Math.floor(beat),s,shieldStride*scale,plant,0,1)
   boot.y+=sole-.115
   const x=boot.x-thigh.position.x-(waist?sway:0),z=boot.z-thigh.position.z
   const high=boot.y+Math.sqrt(Math.max(0,length*length-x*x-z*z))
   dip=Math.max(dip,y+(waist?h:0)-high)
  }
  if(waist||!support){
   hip.position.set(sway,h-dip,hip.position.z)
   if(kilt)kilt.position.y=hem-dip
  }
  if(!support)torso.rotation.set(.138+.026*step+.058*strike,.05*step+.158*strike,-.024*load)
  for(const {thigh,calf,foot,s,y,boot,sole} of legs){
   if(!waist)thigh.position.y=y-dip
   if(moving)aim.set(boot.x-(waist?sway:0),boot.y,boot.z)
   else aim.set(s*.174,sole,s*.106)
   if(waist)aim.y-=hip.position.y
   reach(thigh,calf,foot,aim,(moving?.12:.43)*s,0,1)
   if(moving)foot.rotateX(boot.pitch)
   foot.rotateY((moving?.035:.14)*s)
  }
  if(support)return
  matrix.compose(torso.position,torso.quaternion,torso.scale).invert()
  if(waist)matrix.multiply(pelvis.makeTranslation(-waist.position.x,-waist.position.y,-waist.position.z))
 }
}
function thrust(spear){
 // Thrust over the high rim of the shield. The short counterweight keeps
 // clear of the soldier behind, even at full extension.
 const key=spear?'spear':'blade'
 if(!stock.has(key)){
  const b=casting(),h=spear?.915:.132
  b.band(oak,[[-.223,.022,.022],[h,.018,.018]],8)
  for(const y of [-.208,.073,h-.029,h])b.band(gold,[[y,.027,.027],[y+.021,.027,.027]],10)
  const w=spear?.05:.045,t=spear?.224:.434
  b.band(iron,[[h,.016,.016],[h+.032,w,.021],[h+t*.64,w*.78,.014],[h+t,.001,.001]],4)
  for(const s of sides)b.triangle(steel,[0,h+.032,.022],[w*s,h+.032,0],[0,h+t,.001])
  if(!spear)b.patch(brass,[-.099,h,.03],[.099,h,.03],[.099,h+.027,.03],[-.099,h+.027,.03])
  stock.set(key,b.bake())
 }
 return new T.Mesh(stock.get(key),surface)
}
export function readyWall(root,u,color,meters){
 if(!u.wallPose||u.kind!=='u')return
 const torso=['body','Scale coat','Forester’s jack','Ember harness','Bell cuirass','Gorget and cuirass'].map(n=>root.getObjectByName(n)).find(Boolean)
 if(!torso)return
 const style=u.wallStyle||'legion',s=1/(meters*root.scale.x)
 const support=u.wallPose==='support',waist=root.getObjectByName('waist'),move=stance(root,torso,waist,s,support)
 // The regular bow rig owns the shoulders, draw and release. Marching
 // replaces its footwork only, never the hands or the projectile clock.
 if(support){
  root.userData.wall=(t,state,phase,travel=u.wallTravel)=>{
   if(!u.wallMarch)return
   const cycle=(travel??t*1.6)/shieldStride,angle=tau*cycle-PI*plant
   move(.07+.026*cos(angle*2),-sin(angle),cos(angle),cycle,0)
  }
  return
 }
 const arms=armsOf(root,torso)
 const board=shield(style,color),blade=root.name==='Ostap'?null:thrust(shieldKit(u)?.weapon==='spear')
 board.name='Formation shield';board.receiveShadow=board.castShadow=true
 stow(root)
 root.add(board)
 if(blade){blade.name='Formation weapon';root.add(blade);blade.scale.setScalar(s)}
 const hand=point(),handle=point()
 root.userData.wall=(t,state,phase=0,travel=u.wallTravel)=>{
  const pose=u.wallPose,roof=pose==='roof',flank=pose==='left'?-1:pose==='right'?1:0
  const cycle=u.wallMarch?(travel??t*1.6)/shieldStride:state==='walk'?t*8/tau:null
  const angle=tau*cycle-PI*plant,step=cycle==null?0:-sin(angle),load=cycle==null?0:cos(angle)
  const front=pose==='front'&&u.wallFront!==false
  const strike=front&&state==='attack'?Math.max(0,cos(phase*tau))**3:0
  const bob=sin(t*3)*.006+.012*load*load
  const dip=(roof?.16:.11)+.013*strike-bob
  move(dip,step,load,cycle,strike)
  // Cant adjacent boards the same way so one rim laps over the next
  // without fighting for the same depth. Push the boss forward on impact.
  board.rotation.set(roof?-PI/2+.08:-.072+.035*strike,flank*PI/2+(roof?0:.113),roof?.095:step*.012,'YXZ')
  const h=roof?1.478:style==='kite'?.716:style==='round'?.654:.646
  board.scale.set(s*(flank?1.151:1),s*(roof&&style==='round'?1.09:1),s)
  board.position.set(flank*.398,h+bob-.023*strike,roof?.118:flank?.105:.441+.026*strike).multiplyScalar(s)
  const shieldSide=flank||1
  for(const d of sides){
   const holding=d===shieldSide||roof
   if(holding){
    handle.set(roof?d*.119:0,roof?0:.026,roof?-.18:-.117)
    handle.multiply(board.scale).applyQuaternion(board.quaternion).add(board.position)
    arms[d===1?1:0](handle,roof)
   }else{
    hand.set(d*.229,front?1.136+.058*strike+.01*step:.781+.031*step,.135+.16*strike).multiplyScalar(s)
    arms[d===1?1:0](hand,false)
   }
  }
  if(blade){
   blade.visible=!roof
   blade.position.copy(hand)
   blade.rotation.set(front?1.02+.428*strike:.172,flank*.076,(flank||1)*.029,'YXZ')
  }
 }
}
