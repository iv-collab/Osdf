// The regalia are part of the skinned figure. Each part uses the original
// skeleton and atlas, including the cloth joints and mounted offsets.
import {Color} from 'three'
const gilt=0xe0a44c,light=0xffd675,bronze=0xad743c,deep=0x61351b,ivory=0xfff6dc
const navy=0x162745,wine=0x730d24,slate=0x384459,dark=0x1d1b25,steel=0x8797a6
const sides=[-1,1],pi=Math.PI
const shade=(c,f)=>new Color(c).multiplyScalar(f)
const stone=k=>({Fire:0xe32b20,Ice:0x50cbee,Power:0xac64fc})[k.gem]||(k.obsidian&&k.female?0xb070ed:k.north?0x159da7:k.east?0x239675:0xb51b3d)
const rich=k=>k.east?0x144449:k.north?0x183853:k.female?0x4c193d:navy
const stud=(b,c,x,y,z,r,d=1)=>b.egg(c,x,y,z,r,r,r*d,null,5)
function gem(b,x,y,z,r,c){
 b.box(bronze,x,y,z,r,r,.31*r,[0,0,pi/4])
 b.box(light,x,y,z+.12*r,.85*r,.85*r,.19*r,[0,0,pi/4])
 b.egg(c,x,y,z+.22*r,.77*r,r,.61*r,null,7)
 stud(b,ivory,x-.12*r,y+.21*r,z+.49*r,.112*r)
}
function coronet(b,k){
 const {egg,shell,tube,rod}=b
 const color=stone(k),cap=k.n==='Sovereign'||k.female?wine:rich(k)
 const at=(a,h,r)=>[r*Math.sin(a),h,.008+r*Math.cos(a)]
 b.finishAs(0)
 shell(cap,[[1.605,.147,.147,0,.008],[1.68,.161,.161,0,.008],[1.736,.156,.156,0,.008],[1.785,.128,.128,0,.008],[1.814,.084,.084,0,.008],[1.825,.001,.001,0,.008]],48,8,.046)
 b.finishAs(6)
 tube(gilt,0,1.635,.008,.179,.17,.072,32)
 b.finishAs(1)
 for(const h of [1.604,1.665])tube(light,0,h,.008,.18,.176,.01,40)
 for(let i=0;i<8;i++){
  const a=i*pi/4
  const arch=t=>at(a,1.675+.163*Math.sin(t*pi/2),.178*Math.cos(t*pi/2))
  for(let j=0;j<7;j++){
   rod(j%2?light:gilt,arch(j/7),arch((j+1)/7),.011,.011,5)
   stud(b,ivory,...at(a,arch(j/7)[1]+.011,.188*Math.cos(j*pi/14)),.017)
  }
  for(const s of sides){
   const f=(t,h,r)=>at(a+s*t,h,r)
   b.panel(gilt,[f(0,1.666,.18),f(.09,1.666,.18),f(.29,1.713,.18),f(.133,1.7,.18),f(0,1.745,.182)])
   rod(light,f(.29,1.713,.18),f(.027,1.68,.189),.004,.005,4)
  }
  stud(b,light,...at(a,1.711,.184),.032)
  stud(b,light,...at(a,1.634,.179),.045)
  stud(b,i%2?0x2785a7:color,...at(a,1.634,.191),.03)
  for(let j=1;j<=3;j++)stud(b,ivory,...at(a+j*pi/16,1.632,.178),.014)
 }
 gem(b,0,1.65,.204,.047,color)
 tube(gilt,0,1.838,.008,.035,.025,.021,12)
 stud(b,light,0,1.864,.008,.051)
 tube(bronze,0,1.866,.008,.027,.027,.006,12)
 b.box(light,0,1.905,.007,.012,.059,.013)
 b.box(light,0,1.913,.007,.044,.012,.013)
 b.finishAs(-1)
}
export function royalHead(b,k){
 const {egg,rod,shell}=b
 const f=k.female,skin=k.east?0xb7744a:k.north?0xd89a71:0xcb865c
 const hair=k.north?0x763e23:k.east?0x291e1a:f?0x533020:0x47312b
 const tint=f?0xb36a48:k.north?0xc88959:0xa79981
 b.finishAs(3)
 // Recessed sockets, broad cheeks, sloping forehead, projecting chin.
 shell(skin,[[1.37,.029,.03,0,.091],[1.384,f?.064:.078,.072,0,.062],[1.42,f?.088:.104,.102,0,.043],[1.461,.113,.121,0,.03],[1.485,.121,.129,0,.024],[1.507,.122,.123,0,.02],[1.532,.126,.132,0,.022],[1.569,.127,.134,0,.019],[1.61,.126,.129,0,.018],[1.652,.074,.09,0,.02],[1.663,.001,.001]],32)
 egg(hair,0,1.525,-.06,.291,.268,.192,null,16)
 for(const s of sides){
  const pt=(x,y,z)=>[x*s,y,z]
  egg(skin,...pt(.123,1.482,.006),.044,.076,.044,[0,0,-s*.2],10)
  egg(shade(skin,.56),...pt(.135,1.486,.022),.019,.044,.012,null,7)
  const tilt=[0,.344*s,.07*s]
  egg(0x743f32,...pt(.049,1.511,.136),.062,.026,.014,tilt,12)
  egg(0xedd3ae,...pt(.049,1.51,.14),.045,.014,.013,tilt,12)
  egg(0x36413f,...pt(.049,1.511,.147),.017,.016,.009,tilt,10)
  egg(dark,...pt(.049,1.511,.15),.009,.012,.005,tilt,8)
  stud(b,ivory,.049*s-.003,1.514,.153,.0032)
  rod(hair,pt(.018,1.527,.153),pt(.065,1.535,.141),f?.005:.009,f?.007:.011,7)
  rod(hair,pt(.065,1.535,.141),pt(.099,1.528,.105),f?.007:.011,.003,7)
  rod(shade(skin,.53),pt(.028,1.497,.151),pt(.072,1.49,.129),.0014,.0023,4)
  if(!f)for(let i=0;i<3;i++)rod(shade(skin,.55),pt(.075,1.51,.128),pt(.097,1.513-.009*i,.108),.001,.001,4)
  egg(skin,...pt(.017,1.462,.163),.028,.02,.025,null,9)
  egg(0x643a2d,...pt(.015,1.457,.175),.012,.006,.007,null,7)
  rod(f?0x9f3a30:0x813b30,pt(0,1.431,.148),pt(.035,1.426,.143),.007,.003,7)
  rod(0x57251e,pt(0,1.425,.152),pt(.036,1.426,.143),.0015,.001,4)
  if(k.obsidian)continue
  for(let i=0;i<5;i++){
   const a=.009*i
   const c=!f&&i===2?shade(tint,.54):i%2?shade(hair,1.53):hair
   egg(c,...pt(.096+.008*i,1.585-.008*i,.099-.013*i),.037,.091+a,.044,[.31,0,s*.419],7)
  }
  for(let j=0;j<7;j++){
   const a=j*.395,x=.129*Math.cos(a),z=.014-.133*Math.sin(a)
   const len=.163+j*.009
   egg(j%2?shade(hair,1.47):hair,x*s,1.545-len*.39,z,.069,len,.08,[.21,0,s*.044],9)
   rod(j<2?tint:shade(hair,1.93),pt(x,1.574,z+.034),pt(x+.012,1.49,z+.039),.004,.0015,4)
  }
  if(f){
   for(let j=0;j<8;j++){
    const x=(.138+.009*j)*s,z=-.05+.034*j
    egg(j%2?hair:shade(hair,1.65),x,1.477-j*.04,z,.064,.091,.069,[.31,0,s*.22],9)
   }
   stud(b,light,...pt(.136,1.447,.06),.022)
   egg(ivory,...pt(.136,1.422,.06),.023,.039,.023,null,8)
   stud(b,gilt,...pt(.205,1.202,.202),.054)
  }else{
   // Tapered carved locks, with a streak of silver from each temple.
   for(let i=0;i<12;i++){
    const q=(i+.5)/12,a=q*1.52
    const x=.119*Math.sin(a),z=.017+.135*Math.cos(a)
    const high=1.414+.088*q*q,low=1.315+.079*q*q+.012*Math.sin(12*q)
    const point=t=>pt(x*(1-.41*t*t),high+(low-high)*t,z+.022+.029*Math.sin(t*2.35))
    const color=i===8||i===10?shade(tint,.61):shade(hair,1+.6*Math.sin(i*28))
    rod(color,point(-.094),point(.2),.002,.017,7)
    rod(color,point(.2),point(.66),.017,.017,7)
    rod(color,point(.66),point(1),.017,.002,7)
    if(i%2===0)rod(tint,pt(x,high-.014,z+.049),pt(x*.79,low+.02,z+.067),.0025,.001,4)
   }
   for(let i=0;i<3;i++){
    const y=1.443+.004*i
    rod(i?hair:shade(tint,.47),pt(0,y,.158),pt(.042,y-.008,.151),.007,.011,7)
    rod(hair,pt(.042,y-.008,.151),pt(.082,y-.039,.141),.011,.005,6)
   }
  }
 }
 shell(skin,[[1.455,.01,.012,0,.166],[1.465,.022,.023,0,.166],[1.477,.016,.025,0,.161],[1.518,.012,.017,0,.147],[1.537,.012,.012,0,.141]],16)
 egg(f?0xb54841:0xc57959,0,1.42,.146,.057,.011,.014,null,11)
 if(!f&&!k.obsidian)shell(hair,[[1.32,.031,.042,0,.113],[1.361,.087,.081,0,.087],[1.402,.121,.121,0,.034],[1.443,.121,.084,0,.02]],22,9,.04)
 b.finishAs(-1)
 if(k.obsidian)corinthian(b,k)
 else coronet(b,k)
}
function lion(b,x,y,z,r){
 const {egg,rod}=b
 const p=(u,v,d)=>[x+r*u,y+r*v,z+r*d]
 egg(bronze,x,y,z,1.66*r,1.83*r,.55*r,null,12)
 for(let i=0;i<13;i++){
  const a=i*pi*2/13,at=(l,d)=>p(l*Math.sin(a),l*Math.cos(a),d)
  rod(i%2?light:gilt,at(.59,.16),at(1,.08),r*.197,r*.035,6)
 }
 egg(gilt,...p(0,.1,.36),1.25*r,1.34*r,.61*r,null,10)
 for(const s of sides){
  stud(b,light,...p(s*.5,.57,.45),.35*r)
  rod(light,p(s*.08,.14,.67),p(s*.5,.37,.52),r*.096,r*.065,5)
  stud(b,deep,...p(s*.248,.1,.62),.17*r)
  egg(light,...p(s*.17,-.22,.62),r*.42,r*.42,r*.42,null,7)
 }
 egg(deep,...p(0,-.078,.82),r*.26,r*.17,r*.1,null,7)
 rod(gilt,p(0,-.4,.51),p(0,-.8,.29),r*.28,.004,7)
}
export function royalShoulder(b,k,s){
 if(k.obsidian)return darkShoulder(b,k,s)
 const x=s*(k.mount?.349:.312)
 b.finishAs(1)
 for(let j=0;j<3;j++){
  const u=x-.013*s*j,y=1.145+j*.073,r=.132+.015*j
  b.shell(j===2?bronze:slate,[[y,r,.152,u,.02],[y+.033,r,.155,u,.02],[y+.1,.82*r,.141,u-.021*s,.016],[y+.139,.55*r,.095,u-.038*s,.009],[y+.145,.004,.004,u-.047*s,.012]],20,9,.042)
  b.shell(j===2?light:gilt,[[y-.003,r+.01,.161,u,.02],[y+.013,r+.009,.163,u,.02]],20,9,.042)
  for(let i=-1;i<=2;i++)stud(b,light,u+s*r*Math.sin(i*.48),y+.031,.021+.156*Math.cos(i*.48),.017)
 }
 lion(b,x,1.326,.181,.094)
 b.finishAs(-1)
}
export function royalCuff(b,k,s,elbow,hand){
 const v=t=>elbow.map((n,j)=>n+(hand[j]-n)*t)
 b.finishAs(1)
 if(k.obsidian){
  for(let i=0;i<4;i++){
   const a=.12+.18*i,r=.109-.007*i
   b.rod(i%2?graphite:k.metal,v(a),v(a+.21),r,r-.009,16)
   b.rod(i===3?gilt:brass,v(a+.181),v(a+.209),r-.005,r-.007,16)
  }
  b.finishAs(-1);return
 }
 b.rod(gilt,v(.24),v(.81),.103,.084,12)
 b.rod(slate,v(.34),v(.74),.101,.092,12)
 for(const t of [.27,.77])b.rod(light,v(t),v(t+.04),.11-t*.02,.112-t*.02,12)
 const [x,y,z]=v(.54)
 b.box(light,x,y+.095,z,.07,.017,.07,[0,.78,0])
 b.egg(stone(k),x,y+.108,z,.049,.043,.066,null,7)
 b.finishAs(-1)
}
export function royalPlate(b,k){
 if(k.obsidian)return obsidianPlate(b,k)
 const {shell,rod,egg,panel,tube}=b
 const base=rich(k),ruby=stone(k)
 b.finishAs(1)
 shell(slate,[[.986,.215,.169],[1.09,.238,.174],[1.228,.278,.215,0,.01],[1.306,.274,.197],[1.35,.2,.17]],32,7,.037)
 for(let j=0;j<3;j++){
  const h=1+j*.043,r=.232+j*.008
  shell(j===1?navy:slate,[[h,r,r*.75],[h+.039,r,r*.738]],24)
  shell(gilt,[[h,r+.002,r*.77],[h+.009,r+.002,r*.77]],24)
 }
 b.finishAs(7)
 tube(steel,0,1.335,0,.161,.284,.105,18,null,.77)
 b.finishAs(1)
 for(const s of sides){
  egg(ivory,.177*s,1.36,-.093,.304,.183,.344,[0,0,-s*.2],14)
  for(let i=0;i<8;i++)stud(b,i%3===0?dark:ivory,s*(.092+.021*i),1.413-.018*(i%3),-.016,.031)
  const pt=(t,j)=>[s*(.213-.201*t),1.333-.14*Math.sin(t*1.52)-j*.046*t,.16+.083*Math.sin(t*1.72)]
  for(let j=0;j<2;j++)for(let i=0;i<9;i++){
   const a=pt(i/9,j),d=pt((i+1)/9,j)
   rod(bronze,a,d,.009,.009,5)
   stud(b,j===0?light:i%2?gilt:ivory,...a,j===0?.033:.021,.89)
  }
  gem(b,.211*s,1.329,.172,.062,ruby)
  for(let i=0;i<5;i++){
   const a=.31+i*.238
   b.box(gilt,.227*s*Math.sin(a),.949,.177*Math.cos(a),.031,.055,.014,[0,s*a,0])
  }
 }
 egg(gilt,0,1.158,.24,.167,.167,.039,null,16)
 egg(deep,0,1.158,.259,.138,.138,.028,null,16)
 for(let j=0;j<12;j++)stud(b,light,.074*Math.sin(j*pi/6),1.158+.074*Math.cos(j*pi/6),.254,.016)
 gem(b,0,1.158,.276,.083,ruby)
 gem(b,0,.949,.215,.061,ruby)
 b.use('waist')
 b.finishAs(0)
 for(const s of sides){
  const at=(u,t,d=0)=>[s*(u*(.128+.056*t)+.014*t),.909-(k.mount?.154:.424)*t+.041*u*t,.191+.064*t-.03*u+.02*Math.sin(u*6)*t+d,t>=.89?'leg'+s:null]
  for(let j=0;j<10;j++){
   const u=j/10,v=u+.1
   const color=j===0||j===9?gilt:s===1?base:wine
   const strip=(a,z,c)=>panel(c,[at(u,a),at(v,a),at(v,z),at(u,z)])
   strip(0,.89,color);strip(.89,.939,light);strip(.939,1,color)
  }
  if(!k.mount){
   b.use('shin'+s)
   const z=s<0?.052:-.052,x=s*.156
   for(const y of [.242,.336]){
    tube(0x482522,x,y,z,.096,.095,.032,14)
    b.box(gilt,x+s*.036,y,z+.092,.044,.036,.018,[0,s*.26,0])
   }
   gem(b,s*.134,.448,z+.143,.057,ruby)
   b.use('waist')
  }
 }
 b.finishAs(-1)
 b.use('body')
 b.egg(k.color,0,1.314,-.135,.662,.201,.343,null,16)
 b.pivot('cape','body',0,1.322,-.14)
 const h=k.mount?.536:1.161
 b.pivot('train','cape',0,1.34-h*.78,-.391)
 b.use('cape')
 const drape=(x,t,d=0)=>[x*(.279+.19*t),1.37-h*t+.029*Math.cos(pi*x*3)*t*t,-.226-.3*h*t+.07*x*x+(.019+.023*t)*Math.cos(5*pi*x)-d,t>=.74?'train':'cape']
 for(let i=0;i<40;i++){
  const a=i/20-1,e=a+.05
  const strip=(u,v,c)=>panel(c,[drape(a,u),drape(e,u),drape(e,v),drape(a,v)])
  const c=[0,39].includes(i)?light:[1,38].includes(i)?base:shade(k.color,.74+.16*Math.cos(i*.725))
  b.finishAs(0)
  strip(0,.36,c);strip(.36,.74,c);strip(.74,.904,c)
  strip(.904,.922,gilt);strip(.922,.969,base);strip(.969,.984,light);strip(.984,1,wine)
 }
 // The central gold charge follows the pleats and upper cloak joint.
 b.finishAs(1)
 const flag=(u,t)=>drape(u,t,.008)
 // Embroider in narrow strips along the same pleat boundaries as the cloth.
 for(let i=-9;i<9;i++){
  const l=i*.05,r=l+.05
  const top=u=>.36-(.125-.052*Math.abs(Math.round(u/.3)))*(1-Math.abs(u/.15-2*Math.round(u/.3)))
  panel(gilt,[flag(l,top(l)),flag(r,top(r)),flag(r,.419),flag(l,.419)])
  panel(light,[flag(l,.437),flag(r,.437),flag(r,.473),flag(l,.473)])
 }
 b.finishAs(-1)
}
export function royalBlade(b,k,x,y,z){
 if(k.obsidian)return gladius(b,k,x,y,z)
 const {rod,panel}=b
 const at=(w,t,v=0)=>[x+w-.293*t,y+t,z+.198*t+v]
 rod(dark,at(0,-.17),at(0,.14),.031,.028,9)
 b.finishAs(1)
 for(let i=0;i<9;i++)rod(gilt,at(0,.03*i-.14),at(0,.03*i-.134),.033,.033,9)
 for(const s of sides){
  rod(gilt,at(0,.128),at(.126*s,.122),.03,.024,7)
  rod(light,at(.126*s,.122),at(.2*s,.174),.026,.007,7)
  stud(b,gilt,...at(.14*s,.136),.052)
  for(const d of sides){
   const v=(u,t)=>at(s*u*(.072-.043*t),t,d*.02*(1-u)*Math.min(1,(.923-t)/.155))
   panel(s===d?0x9caeca:0x68819a,[v(0,.152),v(.72,.152),v(.72,.768),v(0,.923)])
   panel(0xe7f3ff,[v(.72,.152),v(1,.152),v(1,.768),v(.72,.768)])
   panel(0xe7f3ff,[v(.72,.768),v(1,.768),v(0,.923)])
   panel(gilt,[v(.02,.167),v(.5,.197),v(.02,.392)])
  }
 }
 gem(b,...at(0,.134,.034),.082,stone(k))
 stud(b,gilt,...at(0,-.174),.093)
 gem(b,...at(0,-.174,.043),.047,stone(k))
 b.finishAs(-1)
}

// Obsidian regalia. Forged ridges use the same metal atlas as the other
// armour. The cheek-guards are open around the actual face and eyes.
const graphite=0x20232b,jet=0x101118,brass=0xb48245,silver=0x91a0b2
function corinthian(b,k){
 const {rod,egg,panel,shell}=b
 b.finishAs(1)
 shell(k.metal,[[1.54,.157,.169,0,.009],[1.574,.168,.184,0,.009],[1.626,.166,.182,0,.01],[1.674,.143,.163,0,.002],[1.71,.104,.128,0,.002],[1.737,.046,.069,0,.003],[1.74,.005,.005,0,.003]],40)
 for(const s of sides){
  // Arched brows and a rolled return that protects the nape.
  const at=(a,h,r)=>[s*r*Math.sin(a),h,.009+r*1.092*Math.cos(a)]
  for(let i=0;i<24;i++){
   const a=i*pi/24,d=(i+1)*pi/24
   const brow=t=>at(t,1.52+.033*Math.sin(t*2.7),.165)
   const high=t=>at(t,1.562+.028*Math.sin(t*2.7),.172)
   panel(graphite,[brow(a),brow(d),high(d),high(a)])
   rod(i<6?gilt:brass,brow(a),brow(d),.004,.004,5)
   rod(i<6?silver:0x565969,high(a),high(d),.003,.003,4)
   if(i>=6){
    const hem=t=>at(t,1.375+.028*Math.sin(t*1.4),.178)
    panel(k.metal,[brow(a),brow(d),hem(d),hem(a)])
    rod(brass,hem(a),hem(d),.004,.004,4)
   }
  }
  const temple=[.116*s,1.549,.136]
  const top=[.032*s,1.488,.187],chin=[.046*s,1.34,.174]
  const outside=[.147*s,1.485,.09],rear=[.129*s,1.397,.127]
  const mid=[.089*s,1.439,.173],fold=[.058*s,1.492,.176]
  panel(graphite,[top,fold,mid,chin])
  panel(0x3c404a,[fold,temple,mid])
  panel(graphite,[temple,outside,rear,mid])
  panel(k.metal,[rear,mid,chin])
  panel(k.metal,[temple,outside,at(pi/4,1.395,.178)])
  for(const [a,d] of [[temple,fold],[fold,top],[top,chin],[chin,rear]])rod(gilt,a,d,.004,.004,6)
  rod(0x767c86,temple,mid,.004,.002,5)
  rod(0x858591,mid,chin,.002,.003,5)
  egg(brass,.164*s,1.519,.045,.02,.067,.067,[0,0,.3*s],12)
  egg(graphite,.176*s,1.519,.045,.015,.05,.05,null,10)
  stud(b,gilt,.184*s,1.519,.045,.021)
  const foot=[.019*s,1.459,.205],bridge=[.014*s,1.534,.192]
  panel(k.metal,[bridge,foot,[0,1.446,.215],[0,1.572,.201]])
  rod(gilt,bridge,foot,.0035,.0035,6)
  rod(silver,foot,[0,1.446,.215],.0025,.0025,5)
  // Chevrons catch the light along the brow line.
  rod(brass,[0,1.555,.203],[s*.093,1.61,.175],.006,.002,6)
  rod(0x717887,[0,1.58,.2],[s*.077,1.63,.179],.004,.0015,5)
 }
 rod(silver,[0,1.448,.216],[0,1.582,.204],.002,.003,5)
 if(k.female)for(const s of sides){
  const pt=(h,t)=>[s*(.035+.05*t),1.607+.021*t+h,.197-.019*t]
  for(let i=0;i<3;i++){
   const t=i*.36
   panel(gilt,[pt(0,t),pt(.026,t+.26),pt(.011,t+.32)])
   stud(b,light,...pt(0,t+.21),.007)
  }
 }
 gem(b,0,1.591,.198,k.female?.043:.026,stone(k))
 // A crest rail follows the helmet. Horsehair flows up, fans across the
 // rail, then drops to the shoulder blades in several overlapping layers.
 const rail=(t,x,r)=>[x,1.56+r*Math.cos(t),-.015-r*Math.sin(t)]
 for(let i=0;i<26;i++){
  const a=-1.05+i*.1,d=a+.1
  rod(jet,rail(a,0,.193),rail(d,0,.193),.046,.046,9)
  for(const s of sides){
   rod(brass,rail(a,s*.046,.19),rail(d,s*.046,.19),.006,.006,5)
   if(i%4===0)stud(b,gilt,...rail(a,s*.047,.19),.018)
  }
 }
 b.finishAs(0)
 for(let i=0;i<61;i++){
  const q=i/60,a=-1.13+q*2.72
  const spread=.055+.012*Math.sin(i*1.76)
  const lock=(u,s)=>[s*(.026+spread*u)*(.81+.19*Math.cos(a)),
   1.56+(.208+(.274+.014*Math.sin(i*2.24))*u)*Math.cos(a+.215*u)-.122*u*u*q*q,
   -.01-(.213+.244*u)*Math.sin(a+.215*u)-.108*u*u]
  for(const s of sides){
   const tone=[jet,0x15161e,0x1b1e29,0x090b0f,0x292c36][i%5]
   const root=lock(0,s),mid=lock(.64,s),tip=lock(1,s)
   rod(tone,root,mid,.021,.022,5)
   rod(tone,mid,tip,.023,.004,5)
   if(i%3===0)rod(0x424652,lock(.37,1.37*s),lock(.88,s*1.16),.004,.001,4)
  }
  if(i<60){
   const m=lock(.79,0)
   rod(jet,lock(0,0),m,.029,.052,6)
   for(let j=-1;j<2;j++){
    const u=j*.365+.063*Math.sin((3*j+1)*i)
    rod(j%2?jet:0x151721,lock(.68,u),lock(1.015+.025*Math.cos(i*5+j*7.123),u),.024,.008,5)
   }
  }
 }
 if(k.female)for(const s of sides){
  // Plaits drape over the cuirass, anchored below the neck joint.
  b.use('body')
  for(let i=0;i<8;i++){
   const h=i/7,x=s*(.157+.027*Math.sin(h*pi)-.059*h*h)
   const z=.032+.231*Math.sin(1.58*h)
   egg(i%2?0x362623:0x231e21,x,1.43-h*.219,z,.057,.086,.061,[.14,0,.32*s*(i%2?1:-1)],8)
   if(i===7){
    b.tube(gilt,x,1.185,z,.023,.024,.021,12)
    egg(jet,x,1.155,z,.042,.054,.047,null,7)
   }
  }
  b.use('head')
 }
 if(!k.female){
  b.finishAs(3)
  shell(0x513a32,[[1.361,.02,.031,0,.096],[1.381,.068,.071,0,.069],[1.404,.091,.087,0,.05],[1.414,.08,.096,0,.037]],20)
 }
 b.finishAs(-1)
}
function darkShoulder(b,k,s){
 b.finishAs(1)
 for(let j=0;j<4;j++){
  const y=1.118+.066*j,x=(.341-.018*j+(k.mount?.034:0))*s
  const r=.124+.008*j
  b.shell(j%2?k.metal:graphite,[[y,r,.152,x,.014],[y+.033,r,.152,x,.014],[y+.08,r*.82,.137,x-.017*s,.012],[y+.108,r*.48,.082,x-.033*s,.01],[y+.118,.006,.005,x-.039*s,.012]],24,9,.021)
  b.shell(j===3?gilt:brass,[[y-.001,r+.004,.154,x,.014],[y+.007,r+.005,.159,x,.014]],24)
  for(let n=0;n<3;n++)stud(b,brass,x+s*r*Math.sin(n*.56),y+.025,.016+.155*Math.cos(n*.56),.013)
 }
 b.finishAs(-1)
}
function obsidianPlate(b,k){
 const {panel,shell,rod,egg,tube}=b
 b.finishAs(1)
 shell(graphite,[[.961,.211,.17],[1.029,.227,.162],[1.114,.242,.183],[1.188,.268,.209],[1.259,.293,.206],[1.309,.27,.198],[1.361,.206,.164]],36)
 for(const s of sides){
  // Relief on a continuous dark cuirass. Elliptical sections taper
  // independently towards the sternum, ribs and the arm openings.
  shell(k.metal,[[1.165,.043,.028,s*.091,.188],[1.178,.106,.049,s*.113,.175],[1.212,.139,.073,s*.129,.161],[1.259,.136,.075,s*.13,.159],[1.310,.113,.057,s*.127,.163],[1.333,.035,.021,s*.085,.15]],24)
  for(let j=0;j<3;j++){
   const y=1.144-.054*j,z=.181-j*.01,r=.078-.005*j
   egg(j===1?0x2a2e36:k.metal,s*(r-.004),y,z,r*1.9,.069,.089,[.06,0,s*.081],14)
   egg(graphite,s*(.168-j*.004),y-.014,z*.59,.1,.066,.094,[0,.2*s,.43*s],11)
  }
  rod(brass,[s*.203,1.006,.094],[s*.106,.977,.174],.006,.005,6)
  rod(brass,[s*.106,.977,.174],[0,.971,.198],.005,.005,6)
 }
 tube(jet,0,.951,.003,.232,.228,.078,24,null,.798)
 for(const y of [.916,.984])tube(brass,0,y,.003,.231,.233,.009,24,null,.8)
 for(let i=-6;i<=6;i++){
  const a=i*.243
  stud(b,gilt,.232*Math.sin(a),.949,.01+.183*Math.cos(a),.024)
 }
 gem(b,0,.949,.205,.064,stone(k))
 b.use('waist')
 b.finishAs(0)
 // The leather tabs split at the hips and follow the two thighs.
 for(let i=0;i<22;i++){
  const a=(i+.5)*pi/11,s=Math.sin(a)>0?1:-1
  const rem=k.mount?.19:.336+.041*Math.cos(a)
  const strip=(u,t)=>[(.213+.103*t)*Math.sin(a+u),.919-t*rem+.024*Math.abs(u/.14)*t,
   (.17+.077*t)*Math.cos(a+u)+.007*t,t>.58?'leg'+s:null]
  for(const d of sides){
   const A=t=>strip(d*.13,t),B=t=>strip(d*.008,t)
   panel(d<0?0x24212a:jet,[A(0),B(0),B(.91),A(.91)])
   panel(brass,[A(.91),B(.91),B(.939),A(.939)])
   panel(0x18161d,[A(.939),B(.939),B(1),A(1)])
  }
  stud(b,brass,.232*Math.sin(a),.89,.187*Math.cos(a),.019)
 }
 if(!k.mount)for(const s of sides){
  b.use('shin'+s);b.finishAs(1)
  const z=s<0?.052:-.052,x=s*.156
  shell(graphite,[[.151,.074,.084,x,z],[.191,.086,.092,x,z],[.292,.093,.108,x,z],[.379,.105,.112,x,z]],16)
  for(const t of sides){
   panel(k.metal,[[x,.16,z+.09],[x+.062*t,.193,z+.058],[x+.085*t,.374,z+.079],[x,.413,z+.136]])
   rod(brass,[x+.085*t,.374,z+.079],[x,.413,z+.136],.005,.005,5)
  }
  rod(0x5f6470,[x,.161,z+.091],[x,.411,z+.137],.005,.007,5)
  tube(brass,x,.177,z,.089,.086,.009,16,null,1.06)
 }
 b.use('body')
 b.finishAs(0)
 egg(jet,0,1.344,-.065,.651,.194,.424,null,20)
 for(const s of sides){
  for(let j=0;j<4;j++){
   const path=t=>[s*(.234-.169*t),1.324+j*.014+.026*t,.166-.016*j+.015*Math.sin(t*pi)]
   for(let i=0;i<6;i++)rod(j%2?jet:graphite,path(i/6),path((i+1)/6),.023,.022,7)
  }
  b.finishAs(1)
  lion(b,.216*s,1.319,.2,.08)
  b.finishAs(0)
 }
 b.pivot('cape','body',0,1.322,-.14)
 const h=k.mount?.568:1.198
 b.pivot('train','cape',0,1.34-h*.78,-.391)
 b.use('cape')
 const drape=(x,t)=>[x*(.296+.19*t),1.37-h*t+.033*Math.cos(pi*x*3)*t*t+.14*x*x*t,
  -.224-.32*h*t+.07*x*x+(.023+.027*t)*Math.cos(5*pi*x),t>=.74?'train':'cape']
 for(let i=0;i<40;i++){
  const a=i/20-1,e=a+.05
  const strip=(u,v,c)=>panel(c,[drape(a,u),drape(e,u),drape(e,v),drape(a,v)])
  const c=[0,39].includes(i)?k.color:shade(0x171922,.89+.36*Math.cos(i*.743))
  strip(0,.36,c);strip(.36,.74,c);strip(.74,.933,c)
  strip(.933,.965,k.color);strip(.965,.978,brass);strip(.978,1,jet)
 }
 b.finishAs(-1)
}
export function obsidianShield(b,k,x,y,z){
 const {panel,rod}=b
 b.finishAs(1)
 const point=(u,v,h)=>[x+.092+.918*u+.396*h,y-.076+v,z+.918*h-.396*u]
 const p=(a,r,h)=>point(r*Math.sin(a),r*Math.cos(a),h)
 const rings=[[0,.166],[.051,.15],[.086,.118],[.094,.088],[.103,.088],[.109,.078],[.172,.068],[.271,.045],[.291,.042],[.298,.048],[.307,.049],[.317,.033],[.321,.01],[.318,-.011],[.301,-.023],[0,.008]]
 const colors=[k.metal,0x353c47,graphite,gilt,brass,jet,graphite,jet,brass,k.metal,graphite,brass,jet,0x423629,0x292126]
 for(let i=0;i<48;i++){
  const a=i*pi/24,d=(i+1)*pi/24
  for(let j=0;j<rings.length-1;j++){
   const r=rings[j],f=rings[j+1]
   panel(colors[j],[p(a,...r),p(a,...f),p(d,...f),p(d,...r)])
  }
  if(i%2===0)stud(b,gilt,...p(a,.303,.05),.014)
  if(i%4===0)stud(b,brass,...p(a,.134,.076),.014)
 }
 for(const s of sides){
  const at=(a,r,t=0)=>p(pi+s*a,r,.073-(r-.18)*.12+t)
  for(let i=0;i<14;i++){
   const a=.063+i*.192
   rod(brass,at(a,.214),at(a+.194,.214),.004,.004,4)
   for(const d of sides){
    const base=at(a,.214),tip=at(a+.174,.214+d*.051)
    const mid=at(a+.101,.214+d*.021,.009)
    panel(d>0?gilt:brass,[base,at(a+.039,.214+d*.034),tip,mid])
    panel(d>0?brass:light,[base,mid,tip,at(a+.119,.214+d*.011)])
   }
  }
  rod(gilt,at(0,.224),at(.126,.193),.006,.005,5)
  rod(0x392c22,point(.144*s,.116,-.024),point(.144*s,-.131,-.029),.025,.025,7)
 }
 b.finishAs(-1)
}
function gladius(b,k,x,y,z){
 const {panel,rod,egg}=b
 const at=(u,t,v=0)=>[x+u-.29*t,y+t,z+.193*t+v]
 b.finishAs(1)
 rod(jet,at(0,-.17),at(0,.127),.035,.035,11)
 for(let j=0;j<9;j++)rod(brass,at(0,j*.029-.141),at(0,j*.029-.136),.036,.036,10)
 egg(graphite,...at(0,-.151),.097,.099,.096,null,12)
 egg(k.metal,...at(0,.113),.231,.085,.118,[0,0,.26],16)
 rod(gilt,at(-.108,.104),at(.108,.151),.015,.015,8)
 for(const s of sides)for(const d of sides){
  const cut=(u,t)=>at(u*s*(t===.878?0:.064-.012*Math.sin(5.3*t)),t,.022*d*(1-u)*(t===.878?0:1))
  const steps=[.131,.406,.696,.878]
  for(let i=0;i<steps.length-1;i++){
   const a=steps[i],e=steps[i+1]
   panel(s===d?0x3e4655:graphite,[cut(0,a),cut(.813,a),cut(.813,e),cut(0,e)])
   panel(s===d?0xb6c1d0:0x78818e,[cut(.813,a),cut(1,a),cut(1,e),cut(.813,e)])
  }
  panel(brass,[cut(.025,.182),cut(.314,.21),cut(.025,.343)])
 }
 gem(b,...at(0,.126,.055),.043,stone(k))
 stud(b,gilt,...at(0,-.152,.046),.037)
 b.finishAs(-1)
}
