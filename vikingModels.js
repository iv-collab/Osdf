import * as T from 'three'

// These shapes are painted in the standard soldier's bind pose. Sharing its
// skin palette, skeleton and draw call keeps full warbands practical.
const {PI,sin,cos,sqrt,max,min}=Math,tau=2*PI,sides=[-1,1]
const iron=0x415065,rim=0x222531,steel=0x8898ab,edge=0xc6d4e4,bronze=0xad743c,brass=0xe0a44c,gold=0xffd675,
 boot=0x382727,oak=0x87512c,ivory=0xfff6dc,red=0xb62923,oxblood=0x681b21
const mix=(c,f)=>new T.Color(c).multiplyScalar(f)
const clamp=v=>min(1,max(0,v))
const types={
 shield:['Shield Bearer',0x9d1c24,0x96602f,0x6b5843,.467,1.08],
 axe:['Axeman',0x6c3634,0xab4a22,0x4c3b32,.335,1.05],
 berserk:['Berserker',0xa32219,0x713a21,0x39271f,0,1.15],
 bow:['Raven Archer',0x29414a,0x68411e,0x51565b,0,1.02],
 carl:['Housecarl',0x912127,0xbd8c48,0x9c9587,.412,1.13],
 bondi:['Bondi Spearman',0x972d25,0x944922,0x726050,.392,1.025],
 hird:['Hirdman',0x851928,0xad6e34,0x443738,.395,1.095],
 volur:['Völur',0x465577,0xcac0b4,0xb5ab9e,0,1.005],
 maiden:['Shield Maiden',0xb22520,0xc5763d,0xc9bbad,.371,1.035],
 knight:['Jylland Knight',0x932724,0x694523,0x544e44,.337,1.055],
 skane:['Skåne Crossbowman',0x375058,0xae5e29,0x4c4946,0,1.03],
 villager:['Nordic Settler',0xa05432,0xdd914e,0x534138,0,.98]
}
export const isVikingFigure=kind=>Object.hasOwn(types,kind)
export function norseKit(k,kind,ride){
 const [n,dye,hair,fur,radius,scale]=types[kind]
 const color=k.color==='#864a2e'?dye:k.color
 const female=kind==='volur'||kind==='maiden'
 const heavy=kind==='maiden'||kind==='hird'||kind==='knight'
 const mount=ride??(kind==='knight')
 const cloth=kind==='berserk'?0xad795c:kind==='bow'?0x485153:kind==='volur'?0x294854:kind==='villager'?0x966d42:kind==='bondi'?0x736047:0x494447
 Object.assign(k,{viking:kind,n,color,cloth,hair,fur,radius,scale,dark:mix(color,.42),metal:kind==='hird'?iron:steel,
  era:3,north:true,bow:kind==='bow'||kind==='skane',spear:kind==='bondi'||kind==='knight'||kind==='maiden',shield:!!radius,heavy,noble:kind==='knight',hero:false,mount,horse:mount,
  civ:kind==='villager'||kind==='volur',priest:kind==='volur',service:false,
  east:false,western:false,medieval:false,gun:false,cross:kind==='skane',roman:false,gear:0,female})
}

// Beard bundles taper into two brass-bound braids. The helmet's brow, cheek
// loops and central nasal sit clear of the eyelids. No ornamental horns.
export function norseHead(b,k){
 const {egg,rod,shell,panel}=b,{hair,viking,fur}=k
 const lord=viking==='carl'||viking==='knight'||viking==='hird',wild=viking==='berserk',archer=viking==='bow'
 if(!k.female)for(const s of sides){
  for(let i=0;i<5;i++){
   const x=s*(.012+.022*i),y=1.255+.015*i,z=.217-.013*i
   const c=mix(hair,.76+.165*((i+2)%4))
   const a=[x,1.425,.178-.009*i],f=[.81*x,1.359,z],g=[x*.59+.015*s,y,z+.016]
   rod(c,a,f,.034,.027,6);rod(c,f,g,.027,.003,6)
  }
  rod(mix(hair,1.43),[.007*s,1.455,.183],[.103*s,1.413,.18],.021,.009)
  const tip=j=>[s*(.048+.009*cos(j*PI)),1.354-.026*j,.235+.009*sin(j*1.71)]
  for(let j=0;j<5;j++)rod(j===3?brass:mix(hair,.8+.41*(j%2)),tip(j),tip(j+1),.023,j===4?.001:.02,6)
 }
 if(viking==='villager'){
  // Turned woven cap, with contrast stitching around the brim.
  shell(k.color,[[1.554,.162,.178],[1.624,.167,.171],[1.702,.116,.106,.011,-.023],[1.73,.014,.026,.031,-.04]],18,6,.046)
  shell(fur,[[1.541,.169,.181],[1.603,.176,.187]],18,6,.051)
  shell(ivory,[[1.594,.178,.189],[1.606,.178,.189]],18)
  return
 }
 if(k.female){
  // The seer carries a circlet of worked antler above her white braids.
  // The spear thrower has an open cheek helm with a woven horsehair crest.
  if(viking==='volur'){
   shell(k.cloth,[[1.565,.175,.183],[1.636,.174,.165],[1.745,.115,.104,0,-.045],[1.781,.035,.038,0,-.095]],16,7,.035)
   for(const s of sides){
    const base=[s*.121,1.594,.09],tip=[s*.208,1.78,.026]
    rod(ivory,base,tip,.027,.014)
    rod(ivory,tip,[s*.172,1.9,-.08],.014,.003)
    rod(ivory,[s*.175,1.713,.049],[s*.276,1.782,.103],.014,.002)
    rod(ivory,[s*.189,1.84,-.032],[s*.235,1.909,.001],.01,.002)
   }
  }else{
   shell(steel,[[1.564,.169,.181],[1.62,.166,.178],[1.692,.122,.136],[1.751,.038,.058]],20)
   for(let j=0;j<12;j++){
    const a=PI*j/17
    rod(j%3?k.color:k.dark,[0,1.564+.167*cos(a),-.146*sin(a)],[0,1.56+.268*cos(a),-.241*sin(a)],.027,.023,6)
   }
   for(const s of sides)rod(iron,[s*.16,1.575,.062],[s*.139,1.469,.095],.034,.018)
  }
  shell(brass,[[1.548,.177,.196],[1.587,.178,.197]],22)
  for(let j=0;j<13;j++)egg(gold,.18*sin(j*tau/13),1.564,.197*cos(j*tau/13),.022,.023,.019,null,5)
  b.box(viking==='volur'?0x69e4cd:k.color,0,1.573,.209,.062,.062,.026,[0,0,PI/4])
  return
 }
 if(viking==='skane'){
  shell(iron,[[1.547,.231,.225],[1.588,.179,.17],[1.684,.145,.154],[1.732,.064,.071],[1.742,.015,.022]],18)
  shell(brass,[[1.546,.235,.229],[1.563,.215,.21]],18)
  shell(k.color,[[1.601,.18,.176],[1.646,.167,.172]],16)
  return
 }
 if(viking==='bondi'){
  shell(iron,[[1.562,.171,.189],[1.616,.163,.173],[1.73,.069,.081],[1.762,.012,.014]],16)
  shell(boot,[[1.551,.176,.191],[1.599,.178,.191]],16)
  rod(steel,[0,1.711,.094],[0,1.473,.21],.018,.021)
  return
 }
 if(wild||archer){
  // A pelt hood and the archer's turned wool cowl have different profiles.
  const c=wild?fur:0x26373e
  shell(c,[[1.384,.184,.128,0,-.074],[1.56,.189,.19,0,-.028],[1.685,.15,.152,0,-.037],[1.758,.05,.083,0,-.094],[1.78,.008,.001,0,-.16]],18,10,.068)
  for(const s of sides){
   rod(mix(c,1.41),[s*.139,1.437,.102],[s*.121,1.588,.149],.038,.033)
   rod(mix(c,1.17),[s*.121,1.588,.149],[0,1.615,.188],.033,.043)
   if(wild){
    // Worn winter bear cap with rounded ears, nose leather and ivory teeth.
    egg(0x51392a,s*.134,1.725,-.046,.125,.141,.073,[-.3,0,-s*.43],7)
    egg(0x2a211e,s*.134,1.729,-.02,.079,.095,.052,null,6)
    egg(0x2b211b,s*.102,1.669,.125,.056,.031,.042,[0,s*.31,s*.23],6)
    rod(ivory,[s*.093,1.615,.168],[s*.106,1.55,.181],.019,.001)
   }
  }
  if(wild){
   egg(0x73513a,0,1.649,.142,.219,.119,.197,null,10)
   egg(0x241d1c,0,1.66,.225,.117,.072,.062,null,8)
  }
  return
 }
 const cap=lord?iron:steel,trim=lord?gold:brass
 shell(cap,[[1.563,.17,.182,0,.011],[1.615,.169,.181,0,.011],[1.684,.141,.151,0,.009],[1.744,.078,.084],[1.782,.01,.011]],22)
 for(let j=0;j<6;j++){
  const a=j*PI/3
  const p=(r,y)=>[sin(a)*r,y,.011+cos(a)*r*1.09]
  rod(lord?bronze:iron,p(.172,1.579),p(.142,1.687),.011,.012,5)
  rod(trim,p(.142,1.687),p(.079,1.746),.012,.011,5)
  rod(trim,p(.079,1.746),p(.004,1.781),.011,.008,5)
 }
 shell(bronze,[[1.55,.176,.194,0,.01],[1.592,.177,.193,0,.01]],24)
 shell(trim,[[1.582,.18,.196,0,.01],[1.596,.178,.194,0,.01]],24)
 for(let i=0;i<16;i++)egg(trim,.175*sin(i*PI/8),1.565,.01+.196*cos(i*PI/8),.017,.018,.017,null,4)
 for(const s of sides){
  const q=(x,y,z)=>[x*s,y,z]
  const eye=[q(.012,1.53,.184),q(.049,1.487,.181),q(.096,1.491,.155),q(.142,1.54,.12)]
  for(let i=0;i<3;i++)rod(lord?trim:iron,eye[i],eye[i+1],.011,.012,5)
  panel(iron,[q(.153,1.565,.067),q(.174,1.56,-.074),q(.16,1.342,-.08),q(.132,1.401,.062)])
  rod(bronze,q(.147,1.56,.074),q(.129,1.406,.066),.012)
  panel(lord?trim:steel,[q(0,1.569,.23),q(.026,1.561,.201),q(.012,1.462,.212),q(0,1.449,.223)])
 }
}

export function norseMantle(b,k){
 const {rod,egg,panel,shell}=b,{viking,fur}=k,lord=viking==='carl',wild=viking==='berserk'
 b.use('body')
 if(viking==='villager')return
 if(viking!=='bow'&&!wild&&!k.priest&&viking!=='bondi'){
  b.finishAs(7)
  shell(lord?steel:iron,[[.961,.224,.176],[1.085,.237,.179],[1.248,.276,.189],[1.34,.254,.178]],24,7,.024)
  b.finishAs(-1)
  for(const s of sides){
   rod(boot,[s*.196,1.341,.143],[-s*.149,1.03,.168],.036,.027)
   for(let j=0;j<3;j++)egg(bronze,s*(.145-.036*j),1.294-.034*j,.192,.019,.017,.024,null,5)
  }
 }
 // Locks of wool over a continuous collar. Stagger the two layers so the
 // tips break the silhouette even when viewed from above.
 egg(fur,0,1.356,-.061,.722,.211,.491,null,12)
 for(let j=0;j<2;j++)for(let n=0;n<27;n++){
  const a=(n+j*.47)*tau/27,r=.262+j*.065
  const x=sin(a)*r,z=.69*r*cos(a)-.043
  if(z>.08&&Math.abs(x)<.115)continue
  const y=1.416-.057*j+.014*sin(n*34)
  const tip=[x*1.26,y-(wild?.216:.142)-.061*sin(a*7+n),z*1.29-.052]
  const c=mix(fur,.7+.18*((n*37+j)%5))
  const l=[x-.057*cos(a),y-.036,z+.039*sin(a)],m=[x*1.16,y+.016,z*1.14],rgt=[x+.057*cos(a),y-.036,z-.039*sin(a)]
  panel(c,[l,m,tip]);panel(mix(c,.75),[m,rgt,tip]);panel(mix(c,1.09),[l,rgt,m])
 }
 for(const s of sides){
  egg(boot,s*.196,1.314,.175,.138,.141,.042,null,8)
  egg(brass,s*.196,1.316,.19,.111,.113,.039,null,9)
  egg(lord?red:iron,s*.196,1.316,.211,.069,.069,.018,null,7)
  // Dyed wool puttees crossed over leather boots.
  if(k.mount)continue
  b.use('shin'+s)
  for(let j=0;j<5;j++){
   const x=s*.148,y=.223+.034*j,z=-.052*s
   b.tube(j%2?k.color:boot,x,y,z,.082+.003*j,.082+.003*j,.03,8,[0,0,s*.109])
  }
  b.use('body')
 }
 if(viking==='volur'){
  // Framed tablet-woven apron, double bead string and belted key.
  b.use('waist')
  const hem=(u,v)=>[u*(.086+.079*v),.918-.387*v,.188+.069*v-.017*u*u]
  panel(k.color,[hem(-1,0),hem(1,0),hem(1,1),hem(-1,1)])
  for(const d of sides){
   rod(gold,hem(d,0),hem(d,1),.012,.013,6)
   for(let j=0;j<4;j++)rod(ivory,hem(0,.64+j*.082),hem(d*.79,.58+j*.082),.01,.01,5)
  }
  b.use('body')
  for(let row=0;row<2;row++)for(let j=-7;j<=7;j++){
   const x=j*.026
   egg(j%2?(row?ivory:0x45bba2):gold,x,1.135+.054*row+x*x*4.12,.225-.51*x*x,.031,.034,.038,null,5)
  }
 }
 if(viking==='skane'){
  rod(boot,[-.214,.906,-.183],[-.273,1.129,-.14],.083,.095,9)
  rod(brass,[-.269,1.105,-.145],[-.273,1.127,-.14],.096,.096,9)
  for(let j=0;j<6;j++){
   const x=-.284+.046*sin(j),z=-.132+.046*cos(j)
   rod(oak,[x,1.112,z],[x-.027,1.266,z],.007,.007,4)
   rod(ivory,[x-.02,1.215,z],[x-.026,1.27,z],.011,.016,4)
  }
 }
 if(viking==='maiden'){
  // Two spare throwing spears in a leather loop behind the off shoulder.
  for(const s of sides){
   const q=t=>[.104+.092*t+s*.049,.699+t,-.27-.085*t]
   rod(oak,q(0),q(.933),.017,.014,6)
   rod(brass,q(.858),q(.935),.02,.022,6)
   rod(steel,q(.926),q(1.122),.036,.001,5)
  }
  rod(boot,[.111,1.208,-.299],[.214,1.208,-.299],.054,.051)
 }
 if(viking==='bow'){
  rod(boot,[.012,.944,-.265],[.244,1.458,-.277],.086,.092)
  rod(brass,[.232,1.426,-.277],[.249,1.471,-.277],.102,.1)
  for(let j=0;j<7;j++){
   const x=.26+.044*cos(j*2.7),h=1.674+.062*sin(j*4),z=-.278+.051*sin(j*2.7)
   rod(oak,[x-.051,1.424,z],[x+.035,h,z],.007)
   panel(j%2?ivory:rim,[[x+.022,h-.092,z],[x+.035,h,z],[x+.071,h-.023,z],[x+.052,h-.087,z]])
  }
 }
}

function shield(b,k,[x,y,z]){
 const {egg,tube,rod,panel}=b,R=k.radius,lord=k.viking==='carl'
 b.pivot('buckler','hand1',x,y,z)
 const disc=(color,r,d,w)=>tube(color,x,y,z+d,r,r,w,36,[PI/2,0,0])
 disc(boot,R,.106,.064);disc(iron,R,.136,.019);disc(lord?gold:brass,R-.014,.145,.009)
 disc(boot,R-.026,.15,.009)
 // Each plank spans its two circle intersections. A shallow V in the paint
 // distinguishes the jarl's household from the striped front rank.
 const outer=R-.032,F=z+.157
 for(let j=0;j<10;j++){
  const c=j%4<2?ivory:lord?0x224658:k.color
  const p=(a,t)=>[x+outer*a,y+sqrt(max(0,1-a*a))*outer*t,F]
  b.finishAs(5)
  for(let n=0;n<3;n++){
   const a=-1+j*.2+n/15,d=a+1/15
   panel(mix(c,j%2?.94:1.04),[p(a,-1),p(d,-1),p(d,1),p(a,1)])
  }
  b.finishAs(-1)
  if(j>0){
   const a=-1+j*.2
   rod(boot,p(a,-1),p(a,1),.0025,.0025,4)
  }
 }
 for(let j=0;j<16;j++){
  egg(j%2?edge:brass,x+(R-.012)*sin(j*PI/8),y+(R-.012)*cos(j*PI/8),z+.146,.026,.026,.022,null,5)
  const p=(u,v)=>[x+u*R,y+v*R,F+.005]
  if(lord&&j<4){
   const sign=j%2?1:-1,d=j<2?1:-1
   panel(oxblood,[p(0,.274*d),p(.62*sign,.44*d),p(.68*sign,.29*d),p(.03*sign,.07*d)])
  }
 }
 if(k.heavy){
  // Inlaid stave pattern with studs at the tips.
  const count=k.viking==='hird'?6:k.viking==='maiden'?8:4
  for(let i=0;i<count;i++){
   const angle=i*tau/count
   const pt=(d,r)=>[x+R*r*sin(angle+d),y+R*r*cos(angle+d),F+.01]
   panel(k.viking==='maiden'?brass:iron,[pt(-.23,.3),pt(-.12,.69),pt(.065,.87),pt(.024,.55)])
   rod(gold,pt(-.23,.3),pt(-.12,.69),.006,.007,4)
   egg(gold,...pt(.065,.87),.026,.03,.024,null,5)
  }
 }
 disc(boot,R*.326,.165,.016);disc(bronze,R*.29,.171,.011)
 egg(iron,x,y,z+.167,R*.487,R*.487,R*.46,null,14)
 egg(steel,x,y,z+.2,R*.425,R*.425,R*.368,null,12)
 for(let j=0;j<8;j++)egg(gold,x+R*.264*cos(j*PI/4),y+R*.264*sin(j*PI/4),z+.179,.02,.02,.017,null,5)
}

function axe(b,[x,y,z],ancestor,length,twinned=false){
 const {rod,panel,box}=b
 b.pivot(twinned?'hatchet':'tool',ancestor,x,y,z)
 const hand=u=>[x,y+u,z+.18*u]
 rod(oak,hand(-.296),hand(length+.032),.029,.026,8)
 rod(boot,hand(-.137),hand(.147),.038,.036,7)
 for(const i of [-.271,-.135,.121,length-.14])rod(brass,hand(i),hand(i+.019),.037,.039)
 const h=y+length-.071,t=z+.18*length
 box(iron,x,h,t,.115,.143,.16,[.174,0,0])
 box(bronze,x,h,t,.121,.046,.16,[.174,0,0])
 // Broad bearded blade, flared steel edge and a chased bronze inlay.
 const blade=(u,v,d)=>[x+d*(.046-.044*v),h+.158*(u-.5)+v*(.312*(u-.5)-.085+.051*sin(u*PI)),
  t+.043+v*(.193+.105*sin(.22+2.34*u)-.062*u)]
 for(const d of sides)for(let j=0;j<9;j++){
  const a=j/9,f=(j+1)/9
  for(const [v,w,c] of [[0,.22,iron],[.22,.276,brass],[.276,.817,steel],[.817,1,edge]]){
   panel(c,[blade(a,v,d),blade(a,w,d),blade(f,w,d),blade(f,v,d)])
  }
 }
}
function spear(b,k,[x,y,z]){
 const cavalry=k.viking==='knight'&&k.mount,light=k.viking==='maiden'
 const start=light?-.619:-.865,end=cavalry?1.624:light?.719:.974
 const p=(u,w=0,d=0)=>[x+w,y+u,z+.084*u+d]
 b.rod(oak,p(start),p(end),.024,.019,8)
 b.rod(iron,p(start-.072),p(start+.043),.009,.029,6)
 b.rod(boot,p(-.165),p(.135),.031,.03,7)
 for(const i of [start+.045,-.157,.112,end-.123,end-.036])b.rod(brass,p(i),p(i+.024),.03,.03,6)
 b.rod(steel,p(end-.092),p(end),.026,.034,7)
 for(const s of sides)for(const d of sides){
  const h=light?.21:.303
  b.panel(d*s>0?edge:steel,[p(end,0,.03*d),p(end+.076,.061*s),p(end+h),p(end+.088,0,.024*d)])
 }
 if(cavalry){
  b.panel(k.color,[p(end-.351),p(end-.104),p(end-.172,0,-.483),p(end-.224,0,-.311),p(end-.402,0,-.487)])
  b.rod(gold,p(end-.104),p(end-.172,0,-.483),.01,.006)
 }
}

function staff(b,k,[x,y,z]){
 const p=(u,v=0,w=0)=>[x+v,y+u,z+.05*u+w]
 b.rod(boot,p(-.971),p(.713),.023,.033,9)
 for(const i of [-.972,-.766,-.135,.121,.494,.625])b.rod(brass,p(i),p(i+.037),.037,.039,7)
 for(const side of sides){
  for(let j=0;j<8;j++){
   const q=i=>p(.657+i*.047,side*.123*sin(i*PI/8))
   b.rod(j%3===0?ivory:brass,q(j),q(j+1),.018,.017,6)
  }
  b.rod(gold,p(.802,side*.123),p(.936,side*.198),.016,.005)
  b.rod(gold,p(.754,side*.091),p(.588,side*.146),.011,.005)
  b.egg(0x55dfbf,...p(.582,side*.146),.052,.078,.052,null,6)
 }
 b.egg(0x5ee6d7,...p(.828),.13,.185,.126,null,9)
 b.rod(iron,p(1.015),p(1.144),.036,.002,6)
}

export function norseArms(b,k,left,right){
 if(k.cross){
  const [x,y,z]=left
  b.pivot('stock','hand1',x,y,z)
  const p=(u,v=0,w=0)=>[x+.414*u+.91*v,y+.019*u+w,z+.91*u-.414*v]
  b.rod(boot,p(-.564),p(.368),.054,.04,8)
  for(const t of [-.5,-.443,-.38,.188,.31])b.rod(t<0?brass:iron,p(t),p(t+.033),.058,.057,7)
  for(const d of sides){
   b.rod(iron,p(.31),p(.309,d*.213),.038,.023,7)
   b.rod(steel,p(.309,d*.213),p(.215,d*.452),.023,.012,7)
   b.rod(ivory,p(.215,d*.452),p(-.286,0,.051),.006,.005,4)
   b.rod(brass,p(.32,d*.05),p(.446,d*.053),.012,.011,4)
   b.rod(brass,p(.446,d*.053),p(.47),.011,.011,4)
   b.panel(k.color,[p(-.262,0,.069),p(-.143,0,.069),p(-.151,d*.036,.087),p(-.245,d*.036,.098)])
  }
  b.rod(oak,p(-.287,0,.067),p(.407,0,.067),.013,.011,7)
  b.rod(edge,p(.405,0,.067),p(.537,0,.067),.029,.001,5)
  return
 }
 if(k.shield)shield(b,k,left)
 if(k.viking==='berserk')axe(b,left,'hand1',.564,true)
 if(k.spear||k.priest){
  b.pivot('tool','hand-1',...right)
  if(k.priest)staff(b,k,right)
  else spear(b,k,right)
  return
 }
 if(k.viking!=='shield'&&k.viking!=='hird'){
  axe(b,right,'hand-1',k.viking==='carl'?.849:.683)
  return
 }
 const [x,y,z]=right
 b.pivot('tool','hand-1',x,y,z)
 const forged=k.viking==='hird',width=forged?1.32:1
 const point=(u,w=0,d=0)=>[x+w*width,y+u,z+u*.285+d]
 if(forged){
  b.rod(brass,point(.106,-.119),point(.106,.119),.035,.035,8)
  for(const i of [-2,-1,0,1,2])b.egg(gold,...point(-.169,.024*i),.045,.076,.057,null,6)
  for(let j=0;j<8;j++){
   const h=.175+j*.029
   b.rod(iron,point(h,-.012,.021),point(h+.014,.013,.021),.006,.006,4)
  }
  b.rod(iron,point(.424,0,.022),point(.716,0,.017),.008,.005,4)
 }
 b.rod(boot,point(-.164),point(.126),.034)
 b.box(brass,...point(.111),.31,.036,.055,[.27,0,0])
 b.egg(gold,...point(-.174),.112,.077,.089,null,8)
 for(const s of sides)for(const d of sides){
  b.panel(d*s>0?edge:steel,[point(.13,0,.019*d),point(.13,.05*s),point(.784,.034*s),point(.8,0,.013*d)])
  b.panel(edge,[point(.8,0,.013*d),point(.784,.034*s),point(.919)])
 }
}

const timed={axe:4,berserk:3,carl:.85,bow:.85,bondi:.85,hird:.85,knight:.85,maiden:.85,volur:.85,skane:.85}
export function norseMotion(group,rig,k,reach){
 const {viking,radius}=k,control=group.userData
 group.name=k.n;group.scale.setScalar(k.scale)
 const old=control.tick,dispose=control.dispose
 const cast=k.viking==='maiden'?new T.Vector3():null
 control.tick=(time,state,phase,stride)=>{
  old(time,state,phase,stride)
  if(state==='climb')return
  if(rig.buckler)rig.buckler.rotation.set(-.15,.42,.04*sin(time*2.7))
  if(k.priest){
   rig.tool.rotation.set(.138+.041*sin(time*2.83),0,.087)
   rig.arm1.rotation.x-=.33+.191*sin(time*1.78)
  }
  if(cast){
   rig.tool.scale.setScalar(1)
   if(state==='attack'){
    // Cock the spear behind the ear, thrust, then replace it after release.
    const f=phase??0,raise=clamp((f-.37)*3.05),release=clamp((f-.83)*5.9)
    const toss=raise-.93*release
    cast.set(-.381,.169+.412*toss,.21-.463*raise+.69*release)
    reach(rig['arm-1'],rig['elbow-1'],rig['hand-1'],cast,-1,.18,-.34)
    rig.tool.rotation.set(.19+1.062*raise+.313*release,0,-.024)
    rig.tool.scale.setScalar(.001+.999*clamp((f-.208)*9))
   }
  }
  if(rig.hatchet){
   const lift=state==='attack'?clamp(sin(PI*(phase??0)))**2:0
   rig.arm1.rotation.x-=.887*lift
   rig.hatchet.rotation.set(.38+lift,.11,-.23+.14*sin(time*3.1))
  }
 }
 let flare
 control.norse=(t,u,enabled)=>{
  const stopped=(u.shieldUntil||0)-t,fury=viking==='berserk'&&(u.furyUntil||0)>t,active=(fury?u.furyUntil:u.skillUntil||0)-t
  const blocking=stopped>0&&rig.buckler
  if(flare)flare.visible=false
  if(blocking){
   const f=clamp(stopped/.65)
   rig.buckler.rotation.y-=.42*f
   rig.buckler.rotation.x-=.21*sin(f*PI)
   rig.arm1.rotation.x-=.57*f
   rig.body.rotation.x-=.092*f
  }
  if(active>0){
   if(viking==='berserk')rig.body.rotation.x+=.239
   if(viking==='axe')rig.body.rotation.z+=.112*sin(t*12)
  }
  if(!enabled||(stopped<=0&&(active<=0||!timed[viking])))return
  // Created only when used. Attached to the moving hand, so a shield hit
  // or glowing axe always follows its actual owner through a turn.
  if(!flare){
   const geo=new T.RingGeometry(.87,1,40)
   const mat=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true})
   flare=new T.Mesh(geo,mat)
  }
  flare.visible=true
  if(blocking){
   const age=1-clamp(stopped/.65)
   const target=control.wall?group.getObjectByName('Formation shield'):rig.buckler
   if(flare.parent!==target)target.add(flare)
   flare.position.set(0,0,.197)
   flare.rotation.set(0,0,0)
   flare.scale.setScalar(radius*(.33+.94*sqrt(age)))
   flare.material.color.setHex(0x9de8ff);flare.material.opacity=.96*(1-age)
  }else if(stopped>0){
   // A nearby bearer also protects archers and berserkers. Show the
   // shared ward on the ground, without giving them a physical shield.
   const age=1-clamp(stopped/.65)
   if(flare.parent!==group)group.add(flare)
   flare.position.set(0,.088,0)
   flare.rotation.set(-PI/2,0,0)
   flare.scale.setScalar(.32+.39*sqrt(age))
   flare.material.color.setHex(0x9de8ff);flare.material.opacity=.88*(1-age)
  }else{
   const f=1-clamp(active/(fury?6:timed[viking]||.85))
   const wallTool=control.wall&&group.getObjectByName('Formation weapon')
   const parent=viking==='carl'?group:wallTool||(viking==='bow'?rig.bow:k.cross?rig.stock:rig.tool)
   if(parent!==flare.parent)parent.add(flare)
   if(viking==='carl'){
    flare.rotation.set(-PI/2,0,0)
    flare.position.set(0,.161,0)
    flare.scale.setScalar(.4+2.08*sqrt(f))
   }else{
    flare.rotation.set(k.bow?0:1.04-rig.tool.rotation.x,0,0)
    const y=k.priest?.829:k.spear?k.mount?1.493:viking==='maiden'?.744:.931:viking==='bow'?0:.592
    flare.position.set(0,y,k.spear||k.priest?.071:.154)
    if(k.cross)flare.position.set(.185,.062,.374)
    if(wallTool){flare.position.set(0,.47,.026);flare.rotation.set(.9,0,0)}
    flare.scale.setScalar(k.bow?.127+.41*f:.224+.023*sin(t*18))
   }
   flare.material.color.setHex(k.priest?0x75edcc:k.bow?0xf0faff:viking==='maiden'||viking==='bondi'?0x9de8ff:viking==='axe'||viking==='berserk'?0xff6e1d:0xffd469)
   flare.material.opacity=(1-f)*(.69+.19*sin(t*15))
  }
 }
 control.dispose=()=>{
  if(flare){flare.removeFromParent();flare.geometry.dispose();flare.material.dispose()}
  dispose()
 }
}
