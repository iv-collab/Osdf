// The same indexed, joint-weighted mesh supplies field models, close-ups
// and software sprites. Coordinates below are in the soldier's bind pose.
import * as T from 'three'
const {sin,cos,PI}=Math,sides=[-1,1]
const walnut=0x6f341c,elm=0xb36732,cord=0xffdb9c,boot=0x43251c,brass=0xc28138,gold=0xffcf6e,
 steel=0x7087a0,edge=0xd0dce8,iron=0x354256,blue=0x202431,cream=0xfff1cf
const goldwork=k=>k.gear>=2||k.noble?gold:brass
const lacquer=k=>k.viking?0x233d47:k.east||k.mount?0x982e1f:walnut

// A sewn leather vambrace, archer's wrist guard and laced cuff.
export function bracer(b,k,s,elbow,hand){
 const p=t=>elbow.map((v,i)=>v+(hand[i]-v)*t)
 if(k.paddedBow){
  // The rolled edges overlap towards the wrist. White linen shows at both ends.
  b.rod(cream,p(-.04),p(.93),.084,.068,10)
  for(let i=0;i<4;i++){
   const t=.115+i*.172,w=.099-.005*i
   b.rod(i%2?0xa9bbc9:0x879db1,p(t),p(t+.172),w-.008,w,12)
   b.rod(edge,p(t+.149),p(t+.179),w+.001,w+.001,12)
   b.rod(iron,p(t+.179),p(t+.19),w,w,12)
  }
  b.rod(boot,p(.837),p(.911),.08,.074,10)
  return
 }
 const accent=goldwork(k),metal=k.cross||k.heavy||k.gear>1
 const paint=k.gun?k.cloth:s>0?metal?steel:boot:walnut
 b.rod(paint,p(.09),p(.93),.087,.069,10)
 for(const t of [.12,.76]){
  b.rod(k.dark,p(t),p(t+.136),.094-.016*t,.09-.016*t,9)
  b.rod(k.gun?cream:accent,p(t),p(t+.041),.095-.016*t,.094-.016*t,9)
 }
 if(!k.gun){
  const outside=t=>{
   const a=p(t);a[0]+=s*(.083-.015*t)
   return a
  }
  b.rod(accent,outside(.25),outside(.78),.011,.008,5)
  for(const t of [.254,.478,.73])b.egg(gold,...outside(t),.029,.026,.026,null,5)
 }
}

// The archer's coat covers a mail skirt. Bind the small silver rivets to
// the same two bones as the cloth so the rows flex with each leg.
function bowCoat(b,k){
 const {use,rod,panel,shell,finishAs}=b
 function studs(y,w,d,hem){
  finishAs(1)
  for(let j=0;j<16;j++){
   const a=(j+.5)*PI/8,x=w*sin(a),z=d*cos(a)
   shell(edge,[[y-.012,.004,.004,x,z],[y,.014,.014,x,z],[y+.012,.004,.004,x,z]],5,0,0,hem)
  }
  finishAs(-1)
 }
 use('waist')
 const skirt=[[.551,.275,.223],[.62,.266,.214],[.70,.257,.206],[.78,.245,.198],[.86,.236,.19],[.94,.214,.161]]
 shell(k.cloth,skirt,32,16,.012,true)
 for(const [y,w,d] of skirt.slice(1,-1))studs(y,w,d,true)
 shell(boot,[[.54,.277,.225],[.56,.277,.225]],32,0,0,true)
 shell(k.color,[[.562,.277,.225],[.59,.272,.222]],32,0,0,true)

 // The draw hand reaches down to a leather case on the right hip.
 const hip=t=>[-.284-.033*t,.533+.418*t,-.218+.257*t]
 rod(boot,hip(0),hip(1),.072,.09,10)
 for(const [a,d,c] of [[.031,.109,walnut],[.146,.815,0x985230],[.832,.932,walnut],[.944,.999,goldwork(k)]])
  rod(c,hip(a),hip(d),.075+.018*a,.075+.018*d,10)
 for(let i=0;i<7;i++){
  const a=i*2.39,l=.026+.007*i,h=.181+.038*cos(i*5)
  const f=(t,w=0)=>[-.317+l*sin(a)*(1+.63*t)+w,.951+t*h,.039+l*cos(a)*(1+.59*t)+.104*t+w*(i%2?.65:-.65)]
  rod(elm,f(-.19),f(1.05),.009,.008,5)
  for(const s of sides)panel(s===1?0xef3431:0xad1d27,[f(.46),f(.69,s*.031),f(1,s*.034),f(.93)])
  rod(cream,f(.437),f(.515),.01,.01,4)
 }

 use('body')
 const coat=[[.966,.214,.16],[1.028,.234,.163],[1.105,.238,.174],[1.182,.257,.191],[1.259,.283,.199],[1.318,.285,.186],[1.375,.136,.119]]
 shell(k.cloth,coat,32,16,.012)
 for(const [y,w,d] of coat.slice(1,-2))studs(y,w,d,false)
 finishAs(7)
 shell(0x9ca8b7,[[1.27,.289,.207],[1.318,.293,.194],[1.368,.198,.176],[1.409,.163,.136]],28,8,.03)
 finishAs(-1)
 shell(iron,[[1.261,.291,.211],[1.281,.294,.211]],28,8,.03)
 shell(cream,[[1.349,.239,.193],[1.382,.203,.182],[1.399,.155,.164]],24,10,.023)
}

// Team-coloured shoulder yoke, articulated brigandine strips and baldric.
export function harness(b,k){
 if(k.paddedBow)return bowCoat(b,k)
 const {use,rod,box,egg,panel,shell}=b
 const {n,gear,mount,color,cross,gun,era,heavy}=k
 const accent=goldwork(k),hide=mount?0x843622:cross?0x733c28:0x5d3525
 use('body')
 if(!k.service&&!k.viking&&!k.heavy){
  const plate=cross||mount||gear>0||gun&&era<=5,old=era<=2||mount
  b.finishAs(plate?old?4:7:3)
  shell(gun&&era===6?k.dark:plate?cross?iron:steel:hide,[[.997,.222,.164],[1.095,.237,.172],[1.248,.276,.202],[1.311,.272,.177],[1.352,.183,.148]],20,8,.014)
  b.finishAs(-1)
  for(let i=0;i<3;i++){
   const h=1.008+.065*i,w=.233+i*.015
   shell(i===0?accent:k.dark,[[h,w,.171+.01*i],[h+.017,w,.172+.01*i]],18)
  }
  for(const d of sides){
   for(let j=0;j<4;j++){
    const a=d*(.368+j*.219)
    egg(accent,.261*sin(a),1.187,.196*cos(a),.024,.026,.023,null,5)
   }
  }
 }
 if(!k.service){
  for(const s of gun?sides:[1]){
   const at=(t,w=0,z=0)=>[s*(.158-.329*t)+w,.979+.364*t,.159+.066*sin(t*PI)+z+(heavy?.011:0)]
   for(let i=0;i<8;i++){
    const t=i/8,v=t+.125
    for(const [a,d,c] of [[-.037,.037,gun&&era>=6?cream:boot],[-.029,.029,gun&&era>=6?0xd9c298:elm]])panel(c,[at(t,a,d*.1),at(t,d,d*.1),at(v,d,d*.1),at(v,a,d*.1)])
   }
   box(accent,...at(.74,0,.012),.101,.082,.022,[0,0,.72*s])
   box(boot,...at(.74,0,.027),.056,.043,.013,[0,0,.72*s])
   if(gun&&s===1&&era<=5)for(let j=0;j<6;j++){
    const a=at(.07+j*.1,.024,.044),d=[a[0],a[1]-.069,a[2]+.01]
    rod(walnut,a,d,.018,.02,6)
    rod(gold,a,[a[0],a[1]+.018,a[2]],.019,.016,6)
   }
  }
  shell(color,[[1.272,.311,.201],[1.317,.295,.185],[1.367,.193,.162],[1.395,.142,.135]],20,11,.05)
  b.finishAs(6)
  shell(mount?gold:k.dark,[[1.258,.312,.202],[1.285,.313,.208]],20,11,.05)
  b.finishAs(-1)
  egg(brass,.167,1.278,.181,.101,.1,.049,null,9)
  egg(gold,.167,1.279,.201,.066,.068,.026,null,8)
  egg(color,.167,1.279,.218,.042,.044,.023,null,7)
 }
 if(k.sling){
  egg(hide,-.207,.887,.061,.176,.208,.182,null,8)
  for(let i=0;i<4;i++)egg(iron,-.213+.063*cos(i*1.6),.975,.069+.058*sin(i*1.6),.068,.068,.062,null,6)
 }else if(!gun){
  if(k.viking)return // Nordic fur mantle carries its own arrow case.
  const behind=/Pavise/i.test(n)||k.civic==='arbalist'
  // Bolts hang from the belt. A case fixed to the shoulders swings over
  // the head when the crossbowman puts his foot through the stirrup.
  if(cross)b.use('waist')
  const center=t=>cross?[-.284-.054*t,.535+.417*t,.063+.069*t]:behind?[-.274-.067*t,.693+.433*t,-.067-.018*t]:
   [.071-.328*t,.829+.612*t,-.254-(heavy||k.noble||k.north?.163-.107*t:0)]
  const width=cross?.077:.104
  rod(boot,center(-.014),center(1),width*.8,width,10)
  for(const [a,d,c] of [[0,.057,accent],[.098,.214,hide],[.239,.698,color],[.694,.744,accent],[.774,.918,hide],[.924,1,gold]]){
   rod(c,center(a),center(d),width*(.85+.22*a),width*(.85+.22*d),10)
  }
  const [x,y,z]=center(1)
  for(let i=0;i<7;i++){
   const d=i*2.39,l=.026+.009*i,h=(cross?.19:.253)+.035*cos(i*5)
   const f=(t,w=0)=>[x+sin(d)*l*(1+t*.58)-t*(behind||cross?.028:.135)+w,y+t*h,z+cos(d)*l*(1+t*.48)+w*(i%2?.84:-.84)]
   rod(elm,f(-.21),f(1.05),.009,.008,5)
   for(const s of sides)panel(i%3?cream:color,[f(.53),f(.74,s*.031),f(1,s*.034),f(.92)])
   rod(brass,f(.45),f(.535),.011,.011,4)
  }
  if(cross)b.use('body')
 }else if(!k.service){
  const flask=[-.229,.972,-.148]
  egg(walnut,...flask,.197,.224,.128,null,10)
  rod(accent,flask,[-.304,1.125,-.177],.05,.023,7)
  rod(boot,[-.301,1.122,-.177],[-.311,1.144,-.181],.028,.029,6)
  box(boot,.067,1.024,-.226,.298,.186,.148,[0,-.17,.23])
  box(hide,.067,1.054,-.288,.303,.107,.041,[0,-.17,.23])
  egg(accent,.083,1.016,-.323,.036,.045,.033,null,6)
 }
}

// Mantles and leather wraps retain the national colours. Plumes are split
// down the rachis so a change of viewing angle catches both vanes.
export function rangedCap(b,k){
 const {shell,egg,rod,panel}=b,{color,dark,era}=k
 if(k.paddedBow){
  // Open, draped aventail with stitched leather chin straps below a rolled kettle brim.
  b.finishAs(7)
  shell(0x99aabe,[[1.34,.182,.128,0,-.045],[1.44,.169,.128,0,-.047],[1.603,.184,.146,0,-.038]],22,8,.02)
  for(const d of sides)rod(steel,[d*.136,1.58,.037],[d*.128,1.378,.023],.054,.064,10)
  b.finishAs(-1)
  for(const d of sides)rod(boot,[d*.136,1.574,.11],[d*.052,1.393,.136],.013,.014,6)
  shell(iron,[[1.555,.256,.269],[1.573,.259,.27],[1.64,.177,.188]],32)
  shell(edge,[[1.563,.259,.271],[1.575,.26,.273]],32)
  shell(0x899caf,[[1.575,.26,.273],[1.605,.211,.223],[1.634,.182,.191],[1.687,.165,.173],[1.732,.124,.144],[1.758,.069,.094],[1.769,.001,.004]],32)
  shell(iron,[[1.622,.197,.206],[1.649,.183,.194]],32)
  for(let j=0;j<14;j++){
   const a=j*PI/7
   egg(edge,.191*sin(a),1.636,.202*cos(a),.019,.02,.02,null,5)
  }
  egg(edge,0,1.692,0,.032,.17,.369,null,12)
  return true
 }
 const frontier=k.mount&&!k.north&&!k.east,early=k.roman&&!k.greek
 if(k.east||k.north||k.sahel||k.greek)return false
 if(frontier){
  shell(iron,[[1.588,.183,.18],[1.68,.176,.166],[1.751,.10,.118],[1.835,.01,.01]],20,8,.045)
  shell(0x513524,[[1.553,.189,.19],[1.589,.212,.211],[1.657,.189,.183]],24,12,.06)
  shell(gold,[[1.644,.198,.191],[1.657,.197,.187]],20)
  for(const s of sides)rod(iron,[s*.157,1.567,.014],[s*.166,1.362,-.041],.053,.055,7)
  egg(color,0,1.819,0,.094,.185,.102)
 }else if(k.cross||k.gun&&era<6){
  const peak=k.gun?1.864:1.757
  shell(steel,[[1.574,.235,.259],[1.62,.182,.194],[1.689,.164,.173],[peak-.022,.061,.092],[peak,.011,.036]],22,6,.035)
  shell(iron,[[1.563,.243,.271],[1.589,.234,.254],[1.608,.216,.233]],22)
  shell(gold,[[1.562,.246,.274],[1.574,.246,.268]],22)
  shell(color,[[1.608,.214,.233],[1.649,.183,.195]],22)
  if(k.gun)egg(iron,0,1.757,-.015,.057,.253,.336,[.08,0,0],10)
  for(let i=-5;i<=5;i++)egg(gold,.208*sin(i*.27),1.621,.226*cos(i*.27),.02,.022,.023,null,5)
  for(const s of sides)rod(boot,[s*.144,1.561,.065],[s*.08,1.38,.115],.017,.014,5)
 }else if(early){
  shell(brass,[[1.577,.194,.207],[1.655,.177,.177],[1.732,.124,.141],[1.766,.022,.071],[1.768,.001,.004]],18,10,.02)
  shell(color,[[1.599,.192,.201],[1.649,.18,.184]],18)
  shell(gold,[[1.575,.199,.218],[1.602,.199,.206]],18)
  for(const s of sides){
   egg(brass,s*.153,1.502,.057,.048,.213,.162,[-.17,s*.35,0],8)
   rod(gold,[s*.139,1.574,.124],[s*.119,1.422,.129],.011,.008,5)
  }
 }else return false
 for(let i=-1;i<=1;i++){
  const p=(t,w=0)=>[.145+t*(.112+i*.095)+w,1.652+t*.201+.113*sin(t*PI)-i*.04*t,-.011-t*t*.323]
  for(let j=0;j<7;j++){
   const a=j/7,z=a+1/7,L=t=>.008+.036*sin(t*PI)
   for(const s of sides)panel(i===0?cream:s===1?color:dark,[p(a),p(a,s*L(a)),p(z,s*L(z)),p(z)])
   rod(brass,p(a),p(z),.004,.003,4)
  }
 }
 egg(gold,.159,1.644,-.011,.061,.071,.056,null,6)
 return true
}

// Laminated, hinged bow limbs and independently weighted bowstring ends.
// Horse bows have a short reflex tip. A war bow is taller than its archer.
export function warBow(b,k,left,right){
 const {pivot,rod,panel}=b,[x,y,z]=left
 const long=/longbow/i.test(k.n),horse=k.mount||k.east,recurve=!long&&(k.paddedBow||horse||k.era<3)
 const L=horse?.544:long?.926:k.viking?.787:.686
 const wood=k.paddedBow?0xeabc78:long?elm:lacquer(k),cap=goldwork(k)
 pivot('bow','hand1',...left)
 pivot('nock','bow',...right)
 for(const s of sides){
  const pt=(t,w=0,d=0)=>[x+w,y+s*t*L,z-.257*t**2-(recurve?.107*Math.max(0,sin((t-.623)*8.34)):0)+d]
  b.use('bow')
  rod(boot,pt(0),pt(.167),.038,.036,8)
  for(let j=0;j<4;j++)rod(j===3?cap:elm,pt(.034+j*.035),pt(.051+j*.035),.039,.039,8)
  for(let j=2;j<14;j++){
   const a=j/14,d=a+1/14
   if(j===8)pivot('limb'+s,'bow',...pt(a))
   const w=.039-.025*a
   rod(j===3||j===8||j===12?cap:wood,pt(a),pt(d),w,w-.001,7)
   rod(recurve?cream:k.viking?steel:boot,pt(a,0,w*.91),pt(d,0,w*.91),.008,.007,4)
   if(j===3||j===12)rod(gold,pt(a),pt(a+.015),w+.002,w+.002,7)
   if(j===6||j===11)rod(k.color,pt(a),pt(d),w+.001,w+.001,7)
  }
  rod(cream,pt(1),right,.005,.005,4,'nock')
 }
 pivot('shaft','nock',...right)
 const arrow=(d,h=0,xoff=0)=>[right[0]+xoff,right[1]+h,right[2]+d]
 rod(elm,arrow(.01),arrow(.749),.011,.01,6)
 rod(brass,arrow(.69),arrow(.729),.015,.014,7)
 for(const s of sides){
  panel(k.paddedBow?0xe2312e:s>0?k.color:cream,[arrow(.017),arrow(.034,s*.029),arrow(.103,s*.031),arrow(.157)])
  panel(edge,[arrow(.718),arrow(.721,s*.03),arrow(.852),arrow(.763,0,.014)])
  panel(iron,[arrow(.718),arrow(.721,0,s*.029),arrow(.852),arrow(.763,.013)])
 }
}

const bowWidth=k=>k.mount?.356:k.civic||/Pavise/i.test(k.n)?.541:.476
export function arbalest(b,k,[x,y,z]){
 const {pivot,rod,panel,box,egg}=b
 const p=(u,v=0,w=0)=>[x+v,y+.032+w,z+u]
 const L=bowWidth(k)
 const cap=goldwork(k),inlay=k.viking?0x55b89f:k.civic?edge:k.color
 pivot('stock','hand1',x,y,z)
 rod(lacquer(k),p(-.542),p(.356),.057,.042,10)
 rod(boot,p(-.537,0,-.015),p(-.382,0,-.014),.067,.056,8)
 for(const t of [-.54,-.411,-.359,.106,.284])rod(cap,p(t),p(t+.024),.063,.06,8)
 box(iron,...p(-.271,0,-.074),.034,.095,.044,[.31,0,0])
 // Horn nut, tiller cheek plates, retaining spring and a flat stirrup.
 box(boot,...p(-.324,0,.053),.079,.054,.072)
 rod(brass,p(-.318,-.06,.044),p(-.318,.06,.044),.032,.032,8)
 rod(steel,p(-.367,0,.066),p(-.221,0,.101),.012,.008,5)
 rod(iron,p(.536,-.074),p(.536,.074),.016,.016,7)
 for(const s of sides){
  box(cap,...p(-.292,.05*s,.008),.013,.057,.142)
  rod(steel,p(-.349,s*.023,.051),p(.374,s*.021,.051),.01,.009,5)
  rod(cap,p(.305,s*.047),p(.387,s*.077),.017,.014,5)
  rod(steel,p(.387,s*.077),p(.536,s*.074),.014,.016,5)
  egg(gold,...p(-.245,s*.058),.018,.032,.039,null,6)
 }
 pivot('nock','stock',...p(-.29,0,.077))
 for(const s of sides){
  b.use('stock')
  const h=t=>p(.315-.19*t*t,s*t*L,.056+.013*t)
  for(let j=0;j<10;j++){
   const d=j/10,w=.043-.028*d
   if(j===4){
    pivot('limb'+s,'stock',...h(d))
    egg(cap,...h(d),.067,.07,.07,null,7)
   }
   rod(j===2||j===8?cap:j===7?inlay:iron,h(d),h(d+.1),w,w-.003,7)
   const top=t=>{const a=h(t);a[1]+=.036-.029*t;return a}
   rod(edge,top(d),top(d+.1),.01,.007,4)
  }
  egg(brass,...h(1),.04,.04,.04,null,6)
  rod(cream,h(1),p(-.29,0,.077),.006,.006,5,'nock')
 }
 b.use('nock')
 rod(boot,p(-.29,-.042,.077),p(-.29,.042,.077),.009,.009,5)
 pivot('shaft','nock',...p(-.29,0,.077))
 rod(elm,p(-.288,0,.077),p(.388,0,.077),.013,.011,6)
 rod(gold,p(-.28,0,.077),p(-.251,0,.077),.015,.015,6)
 rod(iron,p(.344,0,.077),p(.398,0,.077),.017,.022,6)
 rod(edge,p(.385,0,.077),p(.512,0,.077),.026,.001,4)
 for(const s of sides)panel(s>0?inlay:cream,[p(-.25,0,.078),p(-.21,s*.039,.098),p(-.12,s*.026,.109),p(-.1,0,.078)])
}

// Firearms and crossbows share the forward palm's pivot. The trigger arm
// follows the action independently through the reload and return to aim.
const palm=new T.Vector3(),trigger=new T.Vector3(),axis=new T.Vector3(0,1,0)
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const invBody=new T.Quaternion(),invStock=new T.Quaternion(),inHand=new T.Quaternion(),attitude=new T.Euler()
const foot=new T.Vector3(),socket=new T.Vector3(),fingers=new T.Vector3(),pitchAxis=new T.Vector3(1,0,0)

// Each half of the string has constant length. Solve for the rotation of
// the outer limb from its actual hinge and the sliding string centre.
function spanBow(r,k,z){
 const L=bowWidth(k),dx=.4*L,dz=.2846-z,vx=.6*L,vz=-.1596
 const a=dx*vx+dz*vz,b=dx*vz-dz*vx
 const c=(L*L+.015*.015-dx*dx-dz*dz-vx*vx-vz*vz)/(2*Math.hypot(a,b))
 const turn=Math.atan2(b,a)+Math.acos(Math.max(-1,Math.min(1,c)))
 r.nock.position.z=z
 r.limb1.rotation.y=turn
 r['limb-1'].rotation.y=-turn
}

// In the field, phase wraps from 1 to 0 on release. The slower part of
// the cycle (0–.385) belongs to the stirrup, draw, and bolt placement.
function aimCrossbow(r,k,reach,attack,watch,phase,t,scan,stride){
 const f=attack?phase:1
 const kick=sin(Math.min(1,f/.068)*PI)*Math.exp(-20*f)
 const aim=attack?1-smooth((f-.025)/.094)+smooth((f-.407)/.347):watch?.43:0
 const bend=smooth((f-.053)/.099)*(1-smooth((f-.222)/.122))
 const down=smooth((f-.037)/.106)*(1-smooth((f-.235)/.11))
 const pull=smooth((f-.152)/.088)
 const lift=smooth((f-.236)/.054),seat=smooth((f-.29)/.068)
 const loading=lift*(1-seat),pinch=smooth((f-.084)/.058)*(1-lift)
 const fold=k.mount?.31:1
 if(attack&&!k.mount){
  // Lower the hips above the forward foot, with both soles planted.
  r.waist.position.x=.036*bend
  r.waist.position.y=.775-.193*bend-.018*kick
  for(const s of sides){
   foot.set(.177*s-r.waist.position.x,.115-r.waist.position.y,.162*s)
   const ankle=r['foot'+s]
   reach(r['leg'+s],r['shin'+s],ankle,foot,.265*s,0,1)
   ankle.rotateY(s*.157)
  }
 }
 const yaw=(k.mount?.18:.344)+.22*aim-.122*bend
 const breath=.012*sin(t*2.35)
 r.body.quaternion.setFromEuler(attitude.set(.053+1.009*bend*fold-.046*kick,-yaw+.25*scan,
  .126*bend*fold+.028*aim-.037*stride,'YXZ'))
 r.head.rotation.set(.088+.249*loading-.14*bend*fold-.043*aim,
  yaw+.16*scan-.21*bend-.32*loading+.036*sin(t*1.41)*(1-aim),.123*aim-.05*bend)
 invBody.copy(r.body.quaternion).invert()
 // The stock aims in the world frame. Cancelling the torso's rotation
 // keeps the rail on the sight line even as the archer leans into it.
 const level=.121-.146*aim-.095*kick+.033*stride+breath
 const pitch=level+((k.mount?.83:1.602)-level)*down
 const sweep=(.927-.927*aim)*(1-down)+.31*scan+(k.mount?.36:-.051)*down
 const stock=r.stock.quaternion.setFromEuler(attitude.set(pitch,sweep,-.12*(1-aim)*(1-down),'YXZ')).premultiply(invBody)
 const carryX=k.mount?.301:.111-.22*aim,carryY=.089+.344*aim+.024*stride+breath,carryZ=.439+.104*aim-.055*kick
 palm.set(carryX+((k.mount?.39:.119)-carryX)*down,
  carryY+((k.mount?.042:.625-r.waist.position.y-r.body.position.y)-carryY)*down,
  carryZ+((k.mount?.40:.344)-carryZ)*down).applyQuaternion(invBody)
 reach(r.arm1,r.elbow1,r.hand1,palm,.79,-1,.083)

 const release=smooth(f/.023)
 const vibration=.028*sin((f-.023)*221)*Math.exp(-42*Math.max(0,f-.023))*release
 spanBow(r,k,-.29+(.4*release+vibration)*(1-pull))
 const handle=(x,y,z)=>socket.set(x,y,z).applyQuaternion(stock).add(palm)
 const settle=smooth((f-.358)/.027)
 trigger.copy(handle(-.043,-.044,-.277))
 trigger.lerp(handle(-.062,.105,r.nock.position.z),pinch)
 // The right hand leaves the latched string, dips to the bolt case,
 // lifts the fletching and seats it on the rail before finding the trigger.
 if(f>=.236&&f<.385){
  const grip=lift*(1-settle)
  trigger.lerp(handle(-.059,.124,-.226),grip)
  trigger.lerp(socket.set(-.416,.28,.134).applyQuaternion(invBody),loading)
  const fetch=4*lift*(1-lift)
  const arc=4*seat*(1-seat)
  trigger.add(socket.set(-.128*arc-.105*fetch,.199*arc,.122*arc).applyQuaternion(invBody))
 }
 reach(r['arm-1'],r['elbow-1'],r['hand-1'],trigger,-.98,-.84+.464*aim+.42*loading,-.29)
 r['hand-1'].rotateX(.89*pinch-.331*loading)
 r.shaft.scale.setScalar(Math.max(.0001,smooth((f-.282)/.025)))
 r.shaft.position.set(0,0,0)
 r.shaft.quaternion.identity()
 if(f>.282&&f<.358){
  // Parent the bolt to the pinching fingers in stock space, then transfer
  // it to the catch. It never stretches to bridge the hand and the rail.
  invStock.copy(stock).invert()
  inHand.setFromEuler(attitude.set(1.485,.32,0,'YXZ'))
  r.shaft.quaternion.copy(invStock).multiply(invBody).multiply(inHand)
  r.shaft.quaternion.slerp(inHand.identity(),1-loading)
  // Lift the point over the near limb before lowering it into the groove.
  r.shaft.quaternion.multiply(inHand.setFromAxisAngle(pitchAxis,-.35*sin(PI*seat)))
  fingers.set(.059,-.015,-.064).applyQuaternion(r.shaft.quaternion)
  r.shaft.position.copy(trigger).sub(palm).applyQuaternion(invStock).add(fingers).sub(r.nock.position)
 }
}
export function aimStock(r,k,reach,attack,watch,phase,t,scan,stride){
 if(k.cross)return aimCrossbow(r,k,reach,attack,watch,phase,t,scan,stride)
 const scope=/Marksman|Sharpshooter/i.test(k.n)
 const snap=attack?sin(Math.min(1,phase/.137)*PI)*Math.exp(-5*phase):0
 const reload=attack?smooth((phase-.108)/.214)*(1-smooth((phase-.543)/.291)):0
 const ready=attack?1-reload:watch?.49:0
 const turn=(k.mount?.205:.447)+ready*.145
 const pitch=.387*(1-ready)-.032*ready-(scope?.09:.174)*snap+.043*stride+.017*sin(t*2.35)
 r.body.rotation.set(.053-.053*ready-.054*snap,-turn+(watch?.27*scan:0),-.039*stride)
 r.head.rotation.set(.036+.198*reload-.027*ready,turn+(watch?.15*scan:.042*sin(t*1.41)),.073*ready)
 r.stock.rotation.set(pitch,turn+(1-ready)*.366,-.092*(1-ready),'YXZ')
 palm.set(k.mount?.222:-.015-.066*ready,.246+(scope?.123:.194)*ready+.019*stride,.472+.066*ready-.049*snap).applyAxisAngle(axis,turn)
 reach(r.arm1,r.elbow1,r.hand1,palm,.74,-1,.16)
 const handle=(u,v,w)=>trigger.set(u,v,w).applyQuaternion(r.stock.quaternion).add(palm)
 const travel=smooth((phase-.137)/.106)*(1-smooth((phase-.346)/.276))
 handle(-.014-.047*reload,-.014+.109*reload,-.29+reload*.145*travel)
 reach(r['arm-1'],r['elbow-1'],r['hand-1'],trigger,-1,-.82+.41*ready,-.31)
}

export function sling(b,right){
 b.pivot('sling','hand-1',...right)
 const p=(t,w=0)=>[right[0]+w,right[1]+.555*t,right[2]]
 for(const s of sides){
  b.rod(cream,p(.02,s*.019),p(.947,s*.041),.008,.007,4)
  b.panel(boot,[p(.858),p(.948,s*.058),p(1.038,s*.044),p(1.067)])
 }
 b.pivot('shaft','sling',...p(.988))
 b.egg(steel,...p(.988),.111,.087,.084,null,7)
}
export function windSling(r,reach,attack,phase,t,stride){
 const lift=attack?smooth((phase-.071)/.315)*(1-smooth((phase-.861)/.139)):0
 const hurl=attack?smooth((phase-.827)/.173)+1-smooth(phase/.189):0
 r.body.rotation.y=.27*lift-.47*hurl
 palm.set(.311,.074+.153*lift,.224+.21*lift)
 reach(r.arm1,r.elbow1,r.hand1,palm,1,-1,.02)
 trigger.set(-.414,.052+.463*lift+.329*hurl,.167+.336*hurl-.168*lift)
 reach(r['arm-1'],r['elbow-1'],r['hand-1'],trigger,-.76,-.614,.23)
 r.sling.rotation.set(attack?phase*4*PI+1.57:PI-.176-.22*stride+.092*sin(t*3),0,attack?.74:.165)
 r.shaft.scale.setScalar(attack?Math.max(.0001,smooth((phase-.156)/.213)):1)
}
