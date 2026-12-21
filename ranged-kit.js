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

// Team-coloured shoulder yoke, articulated brigandine strips and baldric.
export function harness(b,k){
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
  const center=t=>behind?[-.274-.067*t,.693+.433*t,-.067-.018*t]:
   [.071-.328*t,.829+.612*t,-.254-(heavy||k.noble||k.north?.163-.107*t:0)]
  const width=cross?.077:.104
  rod(boot,center(-.014),center(1),width*.8,width,10)
  for(const [a,d,c] of [[0,.057,accent],[.098,.214,hide],[.239,.698,color],[.694,.744,accent],[.774,.918,hide],[.924,1,gold]]){
   rod(c,center(a),center(d),width*(.85+.22*a),width*(.85+.22*d),10)
  }
  const [x,y,z]=center(1)
  for(let i=0;i<7;i++){
   const d=i*2.39,l=.026+.009*i,h=(cross?.19:.253)+.035*cos(i*5)
   const f=(t,w=0)=>[x+sin(d)*l*(1+t*.58)-t*(behind?.028:.135)+w,y+t*h,z+cos(d)*l*(1+t*.48)+w*(i%2?.84:-.84)]
   rod(elm,f(-.21),f(1.05),.009,.008,5)
   for(const s of sides)panel(i%3?cream:color,[f(.53),f(.74,s*.031),f(1,s*.034),f(.92)])
   rod(brass,f(.45),f(.535),.011,.011,4)
  }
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
 const long=/longbow/i.test(k.n),horse=k.mount||k.east,recurve=!long&&(horse||k.era<3)
 const L=horse?.544:long?.926:k.viking?.787:.686
 const wood=long?elm:lacquer(k),cap=goldwork(k)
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
  panel(s>0?k.color:cream,[arrow(.017),arrow(.034,s*.029),arrow(.103,s*.031),arrow(.157)])
  panel(edge,[arrow(.718),arrow(.721,s*.03),arrow(.852),arrow(.763,0,.014)])
  panel(iron,[arrow(.718),arrow(.721,0,s*.029),arrow(.852),arrow(.763,.013)])
 }
}

export function arbalest(b,k,[x,y,z]){
 const {pivot,rod,panel,box,egg}=b
 const p=(u,v=0,w=0)=>[x+v,y+.032+w,z+u]
 const L=k.mount?.356:k.civic||/Pavise/i.test(k.n)?.541:.476
 const cap=goldwork(k),inlay=k.viking?0x55b89f:k.civic?edge:k.color
 pivot('stock','hand1',x,y,z)
 rod(lacquer(k),p(-.542),p(.356),.057,.042,10)
 rod(boot,p(-.537,0,-.015),p(-.382,0,-.014),.067,.056,8)
 for(const t of [-.54,-.411,-.359,.106,.284])rod(cap,p(t),p(t+.024),.063,.06,8)
 box(iron,...p(-.271,0,-.074),.034,.095,.044,[.31,0,0])
 for(const s of sides){
  rod(steel,p(-.349,s*.023,.051),p(.374,s*.021,.051),.01,.009,5)
  rod(cap,p(.305,s*.067),p(.49,s*.078),.016,.01,5)
  rod(steel,p(.49,s*.078),p(.544),.011,.011,5)
  egg(gold,...p(-.245,s*.058),.018,.032,.039,null,6)
 }
 pivot('nock','stock',...p(-.29,0,.077))
 for(const s of sides){
  b.use('stock')
  const h=t=>p(.315-.19*t*t,s*t*L,.056+.013*t)
  for(let j=0;j<10;j++){
   const d=j/10,w=.043-.028*d
   if(j===4)pivot('limb'+s,'stock',...h(d))
   rod(j===2||j===8?cap:j===7?inlay:iron,h(d),h(d+.1),w,w-.003,7)
   const top=t=>{const a=h(t);a[1]+=.036-.029*t;return a}
   rod(edge,top(d),top(d+.1),.01,.007,4)
  }
  rod(cream,h(1),p(-.29,0,.077),.006,.006,5,'nock')
 }
 pivot('shaft','nock',...p(-.29,0,.077))
 rod(elm,p(-.288,0,.077),p(.388,0,.077),.013,.011,6)
 rod(edge,p(.385,0,.077),p(.512,0,.077),.026,.001,4)
 for(const s of sides)panel(inlay,[p(-.26,0,.078),p(-.21,s*.039,.098),p(-.12,s*.026,.109),p(-.1,0,.078)])
}

// Firearms and crossbows share the forward palm's pivot. The trigger arm
// follows the action independently through the reload and return to aim.
const palm=new T.Vector3(),trigger=new T.Vector3(),axis=new T.Vector3(0,1,0)
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function aimStock(r,k,reach,attack,watch,phase,t,scan,stride){
 const cross=k.cross,scope=/Marksman|Sharpshooter/i.test(k.n)
 const snap=attack?sin(Math.min(1,phase/.137)*PI)*Math.exp(-5*phase):0
 const reload=attack?smooth((phase-.108)/.214)*(1-smooth((phase-.543)/.291)):0
 const ready=attack?1-reload:watch?.49:0
 const turn=(k.mount?.205:.447)+ready*.145
 const pitch=(cross?.283:.387)*(1-ready)-.032*ready-(cross?.049:scope?.09:.174)*snap+.043*stride+.017*sin(t*2.35)
 r.body.rotation.set(.053-.053*ready-.054*snap,-turn+(watch?.27*scan:0),-.039*stride)
 r.head.rotation.set(.036+.198*reload-.027*ready,turn+(watch?.15*scan:.042*sin(t*1.41)),.073*ready)
 r.stock.rotation.set(pitch,turn+(1-ready)*.366,-.092*(1-ready),'YXZ')
 palm.set(k.mount?.222:-.015-.066*ready,.246+(scope?.123:.194)*ready+.019*stride,.472+.066*ready-.049*snap).applyAxisAngle(axis,turn)
 reach(r.arm1,r.elbow1,r.hand1,palm,.74,-1,.16)
 const handle=(u,v,w)=>trigger.set(u,v,w).applyQuaternion(r.stock.quaternion).add(palm)
 const pull=cross?.393*(1-smooth((phase-.239)/.292)):0
 if(cross&&r.nock){
  r.nock.position.z=-.29+(attack?pull:0)
  for(const s of sides)r['limb'+s].rotation.y=s*(.11-.263*pull)
  r.shaft.scale.setScalar(attack?Math.max(.0001,smooth((phase-.531)/.116)):1)
 }
 const travel=smooth((phase-.137)/.106)*(1-smooth((phase-.346)/.276))
 handle(-.014-.047*reload,-.014+.109*reload,-.29+reload*(cross?pull:.145*travel))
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
