import {fortAssembly} from './fortmodel.js'
import {engineMount} from './engine-mount.js'
import {B} from './world.js'
export {engineMount}

const sides=[-1,1],tau=Math.PI*2
const sat=x=>Math.min(1,Math.max(0,x))
function ease(x){
 const q=sat(x)
 return q*q*(3-2*q)
}

// +Z is the front of the weapon, independent of the host's local front.
// The static structure ends in a bearing. Every part above it traverses.
function workshop(g,kind,ammo,rise,external){
 const {box,tube,frame,face,bolt,beam,finish,arms,STONE,IRON,OAK,oak,elm,dark,end,iron,black,brass,gold,bone,team}=g
 const steel='#9caeb7',wire='#d9bf85',fire=ammo==='fire',ice=ammo==='frost'
 const shot=fire?'#e65e1b':ice?'#74d8fe':'#50596b'
 const glow=fire||ice?Array(4).fill(ice?-2:-1):null
 function rim(y,z,r,c,h=.034){
  tube(0,y,z,r,h,r,c,IRON,14)
 }
 function decking(){
  // Cross-braced timber gantry for keeps and watchtowers, or a shallower
  // saddle bridging the front of the parapet without obstructing the walk.
  const floor=external?-3.3:0,w=external?.94:.755,d=external?.91:.58
  for(const s of sides){
   for(const k of sides){
    const x=s*(w-.12),z=k*(d-.09)
    box(x,floor-.13,z,.16,rise-floor+.04,.155,elm,OAK)
    if(external){
     box(x,floor-.39,z,.345,.57,.345,'#94795c',STONE)
     box(x,floor+.15,z,.291,.1,.288,'#ccbb96',STONE)
     box(x,-2.91,z,.195,.121,.194,iron)
    }
    box(x,rise-.318,z,.189,.096,.191,iron)
    bolt(x,rise-.27,z+.098,.027,brass)
   }
   const x=s*(w-.12)
   box(x,rise-.239,0,.181,.159,d*2+.22,dark,OAK)
   if(external){
    beam([x,-2.71,-d+.17],[x,-.178,d-.17],.137,oak)
    beam([x,-.178,-d+.17],[x,-2.71,d-.17],.142,elm)
    beam([x,-2.723,-d+.09],[-x,-.197,-d+.09],.126,elm)
    box(0,-1.62,s*(d-.09),w*2,.141,.174,dark,OAK)
    box(x,-1.625,0,.165,.141,d*2+.051,dark,OAK)
   }else{
    beam([x,.028,d-.11],[x,rise-.161,-d+.123],.112,oak)
   }
   box(0,rise-.206,s*d,2*w,.146,.119,elm,OAK)
   box(0,rise-.188,s*(d+.064),2*w,.063,.021,team)
  }
  for(let i=0;i<11;i++)box((i-5)*w*.19,rise-.101,0,.184*w,.101,d*2+.203,i%3?oak:elm,OAK)
  if(external){
   // A narrow wall-walk overlaps the rear curtain on broad castle plans.
   for(let j=0;j<7;j++)box(0,rise-.101,d+.205+j*.216,1.083,.095,.208,j%2?elm:oak,OAK)
   for(const s of sides){
    box(s*.414,rise-.233,d+.781,.121,.142,1.694,dark,OAK)
    beam([s*(w-.12),-1.487,d-.09],[s*.414,-.115,d+1.241],.131,oak)
   }
   frame(0,-.441,-d-.073,Math.PI,()=>arms(0,0,0,.59))
  }
 }
 if(external)frame(0,0,0,-Math.PI/2,decking)
 else if(rise>.1)decking()
 // The foot ring sits flush on the floor, no cantilever under drum guns.
 tube(0,rise-.096,0,.556,.142,.522,iron,IRON,16)
 rim(rise+.041,0,.502,brass,.048)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  tube(Math.cos(a)*.469,rise+.079,Math.sin(a)*.469,.023,.023,.023,steel,IRON,6)
 }
 finish('foundation')
 rim(.082,0,.394,black,.063)
 rim(.143,0,.455,elm,.116)
 rim(.247,0,.456,team)
 rim(.276,0,.426,brass,.024)
 for(const s of sides)box(.267*s,.291,0,.137,.116,1.006,dark,OAK)
 function charge(y,z,r){
  // Faceted metal or elemental shell. The same shader as the lanterns
  // carries glowing seams so lighting survives both SDR and HDR modes.
  tube(0,y-r,z,.037,r*.79,r*.986,shot,IRON,12)
  rim(y-.218*r,z,r,iron,.31*r)
  tube(0,y+.087*r,z,r,.61*r,r*.718,shot,IRON,12)
  tube(0,y+.694*r,z,.725*r,.306*r,.096*r,shot,IRON,12)
  const point=(a,t,h)=>[Math.sin(a)*r*t,y+r*h,z+Math.cos(a)*r*t]
  for(let i=0;i<12;i+=2){
   const a=tau*i/12,b=a+tau/12
   face(ice?'#ccfcff':fire?'#ffc03d':steel,point(a,1.04,.08),point(b,1.04,.08),point(b,.85,.774),point(a,.85,.774),IRON,.65,1,glow)
  }
 }
 if(kind==='springald'){
  // The tower's short torsion bow has inward arms. Keep its swept
  // radius under 90 cm so that guards can pass on either side.
  for(const s of sides){
   const x=s*.27
   for(const k of sides)beam([x,.351,.415*k],[x,.887,0],.106,elm)
   box(x,.801,0,.158,.092,.258,iron)
   bolt(x,.851,.132,.052,gold)
  }
  box(0,.801,0,.792,.092,.111,oak,OAK)
  finish('pivot')
  // An iron-bound rectangular yoke surrounds the two skeins. The rail
  // and windlass recoil with it while the swivel below stays planted.
  box(0,-.17,-.017,.222,.145,1.219,dark,OAK)
  for(const s of sides){
   box(s*.083,-.033,-.027,.047,.05,1.222,brass)
   const x=s*.601
   beam([x,-.183,.332],[s*.094,-.137,-.438],.084,elm)
   box(x,-.25,.297,.148,.516,.189,oak,OAK)
   for(const y of [-.22,.19])box(x,y,.297,.176,.093,.198,iron)
   for(let j=0;j<7;j++)tube(s*.471,-.154+.05*j,.297,.094,.051,.094,j%2?wire:bone,IRON,8)
   beam([s*.471,.033,.297],[s*.259,.033,0],.088,dark)
   tube(s*.259,-.036,0,.052,.129,.054,brass)
   box(s*.166,-.191,-.548,.067,.185,.134,iron)
   box(s*.327,-.216,-.551,.048,.221,.053,oak,OAK)
  }
  for(const y of [-.23,.188]){
   box(0,y,.297,1.461,.084,.162,elm,OAK)
   box(0,y+.016,.382,1.087,.053,.019,team)
   for(const s of sides)bolt(.466*s,y+.04,.398,.045,gold)
  }
  box(0,-.101,-.548,.697,.07,.07,brass)
  finish('rail')
  for(const s of sides)beam([s*.259,.033,0],[0,.033,-.546],.021,bone,IRON)
  finish('cord')
  box(0,.014,-.006,.052,.047,1.092,end,OAK)
  for(const s of sides){
   face(team,[0,.034,-.518],[.093*s,.033,-.55],[.067*s,.033,-.34],[0,.034,-.298])
   face(steel,[.105*s,.034,.467],[0,.031,.778],[0,.122,.525],null,IRON)
   face(iron,[.105*s,.034,.467],[0,-.056,.525],[0,.031,.778],null,IRON)
  }
  finish('payload')
 }else if(kind==='ballista'){
  for(const s of sides){
   const x=.269*s
   for(const k of sides){
    beam([x,.355,.404*k],[x,.887,0],.106,elm)
    box(x,.386,.397*k,.142,.063,.146,brass)
   }
   box(x,.812,0,.159,.124,.188,iron)
  }
  box(0,.801,0,.765,.092,.107,brass)
  finish('pivot')
  // Sliding rail, twin torsion bundles, iron-bound yoke and draw winch.
  box(0,-.176,-.024,.23,.161,1.431,elm,OAK)
  for(const z of [-.714,-.519,.655])box(0,-.189,z,.246,.167,.047,iron)
  for(const s of sides){
   box(s*.089,-.033,-.027,.049,.044,1.409,brass)
   box(s*.081,-.151,-.292,.095,.134,.456,team)
   const x=.394*s
   box(x,-.205,.293,.165,.402,.163,dark,OAK)
   for(let j=0;j<6;j++)tube(x,-.108+j*.045,.293,.117,.037,.117,j%2?wire:bone,IRON,10)
   for(const y of [-.227,.144]){
    box(x,y,.293,.227,.072,.227,iron)
    tube(x,y+.068,.293,.077,.037,.077,brass)
   }
   const mid=[s*.737,.033,.212],tip=[s*.939,.033,-.006]
   beam([x,.033,.293],mid,.091,oak)
   beam(mid,tip,.084,elm)
   tube(tip[0],-.024,tip[2],.062,.121,.058,brass)
   box(.179*s,-.149,-.617,.078,.095,.201,iron)
   bolt(.179*s,-.107,-.513,.037,gold)
  }
  box(0,-.192,.302,1.055,.111,.154,elm,OAK)
  box(0,-.138,-.639,.626,.063,.074,brass)
  for(const s of sides)box(.298*s,-.216,-.638,.044,.189,.05,dark,OAK)
  finish('rail')
  for(const s of sides)beam([.939*s,.033,0],[0,.033,-.645],.019,bone,IRON)
  finish('cord')
  box(0,.014,.028,.046,.048,1.353,end,OAK)
  for(const s of sides){
   face(team,[0,.034,-.606],[.086*s,.033,-.639],[.061*s,.033,-.452],[0,.034,-.409])
   face(shot,[.132*s,-.044,.599],[0,.029,.943],[0,.128,.666],null,IRON,.84,1,glow)
   face(steel,[.132*s,-.044,.599],[0,-.067,.69],[0,.029,.943],null)
  }
  finish('payload')
 }else{
  const oil=kind==='oil',x=oil?.524:.321
  for(const s of sides){
   box(x*s,.32,0,.114,.576,.117,elm,OAK)
   box(.352*s,.306,0,.414,.106,.133,dark,OAK)
   for(const k of sides)beam([s*.263,.365,.424*k],[s*x,.819,0],.097,oak)
   box(s*x,.787,0,.146,.154,.167,iron)
   box(s*x,.844,0,.161,.035,.178,brass)
   bolt(s*x,.862,.091,.036,steel)
  }
  box(0,.823,0,2*x+.323,.078,.086,brass)
  finish('pivot')
  if(oil){
   // Riveted kettle hinged at the lip, with a forged pouring spout.
   tube(0,-.424,0,.269,.132,.404,black,IRON,16)
   tube(0,-.293,0,.404,.37,.449,iron,IRON,16)
   rim(-.312,0,.412,brass,.045);rim(-.174,0,.432,black,.039)
   rim(.073,0,.473,brass,.059);rim(.119,0,.423,black,.019)
   for(let j=0;j<16;j++){
    const a=j*tau/16,b=(j+1)*tau/16
    const p=t=>[.386*Math.sin(t),.141,.386*Math.cos(t)]
    face('#f7721a',p(a),p(b),[0,.144,0],null,IRON,.85,1,[-1,-1,-1])
    tube(.401*Math.sin(a),.138,.401*Math.cos(a),.022,.03,.021,steel,IRON,6)
   }
   for(const s of sides)beam([.147*s,.143,.354],[.067*s,.135,.546],.059,brass,IRON)
   box(0,.099,.445,.187,.041,.19,iron)
   box(0,-.193,-.548,.085,.08,.381,dark,OAK)
   box(0,-.206,-.741,.427,.117,.091,brass)
   finish('kettle')
   for(let j=-1;j<2;j++){
    const x=j*.039
    face('#f59a31',[x-.03,0,0],[x+.032,0,0],[x+.05,-.57,.428],[x-.021,-.59,.398],IRON,.56,1,[-1,-1,-1,-1])
   }
   finish('pour')
  }else{
   // Mangonel lever travels about its trunnion. A weighted shoe on the
   // short end counterbalances the sling and bronze-lined throwing cup.
   box(0,-.069,-.259,.154,.143,1.247,oak,OAK)
   for(const z of [.302,.079,-.149,-.536])box(0,-.086,z,.179,.178,.072,iron)
   box(0,-.115,.339,.321,.234,.205,elm,OAK)
   for(const s of sides)box(s*.112,-.124,.339,.049,.251,.223,brass)
   tube(0,.038,-.744,.128,.147,.233,iron,IRON,12)
   rim(.172,-.744,.247,brass,.044);rim(.212,-.744,.208,black,.009)
   finish('arm')
   charge(.272,-.744,.197)
   finish('payload')
  }
 }
}

export function engineModel(u,color){
 const builtIn=u.def===B[51].id&&!u.emplacement
 const kind=builtIn?'springald':u.emplacement,ammo=builtIn?'iron':kind==='oil'?'oil':u.ammo||'iron'
 const {x,y,z,rise}=engineMount(u),external=x>0
 const key=[kind,ammo,rise,external].join(':')
 const model=fortAssembly(key,color,g=>workshop(g,kind,ammo,rise,external))
 model.position.set(x,y,z)
 const {tick}=model.userData
 const {pivot,arm,payload,rail,cord,kettle,pour}=Object.fromEntries(model.children.map(m=>[m.name,m]))
 function pose(piece,yaw,height,tilt=0,offset=0){
  piece.rotation.set(tilt,yaw,0,'YXZ')
  piece.position.set(offset*Math.sin(yaw),rise+height,offset*Math.cos(yaw))
 }
 model.userData.tick=(t,wind,snow=0,rain=0,b=u)=>{
  tick(t,wind,snow,rain,0,b.max?1-b.hp/b.max:0)
  const yaw=Number.isFinite(b.batteryYaw)?b.batteryYaw-(b.angle||0):external?Math.PI/2:Math.PI
  const age=Number.isFinite(b.batteryAt)?t-b.batteryAt:Infinity
  const elapsed=age<0?Infinity:age
  pose(pivot,yaw,0)
  if(rail){
   const kick=elapsed<.5?Math.sin(sat(elapsed/.1)*Math.PI*.52)*(1-ease((elapsed-.098)/.38)):0
   const rear=-.116*kick,tilt=-.068-.051*kick
   for(const piece of [rail,cord,payload])pose(piece,yaw,1.006,tilt,rear)
   cord.scale.z=.067+.933*ease((elapsed-.148)/1.31)
   payload.visible=elapsed>1.46
  }else if(arm){
   const windup=elapsed<.32?1+.087*Math.sin(elapsed*18):1
   const tilt=.095+1.862*windup*(1-ease((elapsed-.37)/1.49))
   pose(arm,yaw,.862,tilt)
   pose(payload,yaw,.862,tilt)
   payload.visible=elapsed>1.86
  }else{
   const tipped=1-ease((elapsed-.538)/.629),tilt=.075+1.18*tipped
   pose(kettle,yaw,.862,tilt)
   pour.visible=tipped>.49
   if(pour.visible){
    const c=Math.cos(tilt),s=Math.sin(tilt)
    pose(pour,yaw,.862+.135*c-.534*s,0,.534*c+.135*s)
    pour.scale.y=.74+.25*Math.sin(t*21)
   }
  }
 }
 model.userData.tick(0,.5,0,0,u)
 return model
}
