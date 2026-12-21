// Late campaign equipment, all in the same one-draw articulated rig as the levy.
const sides=[-1,1],pi=Math.PI,wood=0x875032,leather=0x5c3523,pitch=0x20232b,bronze=0xad743c,brass=0xebbb61,
 iron=0x424e56,steel=0x74818a,light=0xa7b0ad,cream=0xffefc6,canvas=0xbfa877,khaki=0x797553,olive=0x53583d
export function fieldKit(b,k){
 const {tube,rod,box,egg,use}=b,{color,dark,era,n,mount,gear}=k
 const modern=era>=8,engineer=/Sapper|engineer/i.test(n),scout=/Scout|Ranger/i.test(n),strap=modern?canvas:leather
 use('body')
 tube(dark,0,1.359,.011,.13,.166,.076,11,null,.85)
 for(let i=0;i<5;i++)egg(brass,0,1.037+i*.067,.134+i*.01,.03,.032,.03,null,6)
 for(const s of sides){
  // Shoulder boards, leather braces and cartridge boxes.
  box(dark,.209*s,1.369,0,.175,.038,.143,[0,0,-s*.145])
  box(gear||mount?brass:cream,.274*s,1.362,0,.038,.044,.148,[0,0,-s*.145])
  rod(strap,[s*.157,1.348,.128],[s*.128,.975,.134],.026)
  for(let i=0;i<2;i++){
   const x=s*(.088+i*.078),z=.183-i*.035
   box(leather,x,.994,z,.084,.144,.078,[0,s*.394,0])
   box(wood,x,1.035,z+.017,.087,.059,.074,[0,s*.394,0])
   egg(brass,x,1.022,z+.057,.021,.022,.021,null,5)
  }
  if(!mount){
   use('shin'+s)
   const z=-s*.035
   for(let j=0;j<4;j++)tube(modern?j%2?khaki:0x938762:j%2?pitch:0x393133,.14*s,.203+j*.053,z,.081+j*.003,.079+j*.003,.055,8)
   use('body')
  }
 }
 if(!mount){
  const high=engineer?1.39:1.291
  box(modern?khaki:leather,0,1.115,-.216,.384,.384,.193)
  box(modern?olive:wood,0,1.218,-.301,.39,.166,.069)
  rod(scout?dark:canvas,[-.216,high,-.24],[.216,high,-.24],.083)
  for(const s of sides){
   box(strap,s*.121,1.11,-.341,.034,.328,.017)
   box(brass,s*.119,1.12,-.357,.049,.048,.024)
   const x=s*.133
   rod(leather,[x-.02,high,-.24],[x+.02,high,-.24],.091)
  }
  if(engineer){
   // Entrenching spade and pick strapped across the pack.
   rod(wood,[-.226,.802,-.372],[.21,1.513,-.381],.026)
   box(steel,-.196,.843,-.379,.143,.216,.038,[0,0,-.55])
   box(wood,.203,1.493,-.38,.134,.034,.05,[0,0,-.55])
   rod(wood,[.238,.834,-.404],[-.212,1.431,-.413],.031)
   rod(iron,[-.354,1.292,-.407],[-.229,1.431,-.411],.01,.058)
   rod(iron,[-.229,1.431,-.411],[-.079,1.513,-.413],.058,.01)
   for(let i=0;i<3;i++)tube(modern?iron:0xaa4131,.233,.994,-.24+i*.085,.042,.044,.22,7)
  }else if(scout){
   for(const s of sides)rod(iron,[s*.051,1.218,.228],[s*.063,1.102,.242],.035,.053)
  }else{
   tube(dark,0,1.118,-.366,.084,.08,.157,8,[pi/2,0,0])
   egg(brass,0,1.122,-.451,.066,.066,.021)
  }
 }else{
  rod(leather,[.15,.924,.157],[.472,.345,-.232],.043)
  rod(brass,[.114,.998,.19],[.179,.874,.128],.06)
  // Regimental saddle rolls.
  for(const s of sides)box(wood,s*.358,.774,-.364,.164,.308,.304)
  rod(dark,[-.346,.996,-.445],[.346,.996,-.445],.108)
 }
}
export function serviceCap(b,k){
 const {tube,egg,box,rod}=b,{color,dark,era,n,mount}=k
 const modern=era>=8,engineer=/Sapper|engineer/i.test(n),scout=/Scout|Ranger/i.test(n),marks=/Marksman|Sharpshooter/i.test(n)
 const shell=engineer?iron:mount?dark:modern?olive:dark
 if(modern&&!scout||engineer||mount){
  const brim=modern&&!engineer?.263:.214
  egg(shell,0,1.666,.018,.403,.294,.437,null,13)
  tube(shell,0,1.611,.017,.19,brim,.071,15,null,1.06)
  tube(pitch,0,1.577,.017,brim,brim,.018,15,null,1.06)
  tube(color,0,1.661,.016,.195,.205,.048,13,null,1.045)
  egg(brass,0,1.661,.228,.069,.078,.024)
  for(const s of sides)rod(leather,[s*.151,1.581,.067],[s*.051,1.39,.121],.013)
  if(mount||!modern){
   egg(modern?iron:brass,0,1.783,.013,.081,.178,.382,[.11,0,0])
   rod(color,[0,1.828,-.084],[0,1.617,-.336],.081,.031)
  }else if(marks){
   for(let i=-5;i<=5;i++)box(i%2?khaki:olive,.206*Math.sin(i*.62),1.721,.024+.196*Math.cos(i*.62),.1,.133,.037,[.28,i*.62,i*.14])
  }
 }else if(scout){
  tube(modern?olive:khaki,0,1.701,.005,.143,.193,.181,11)
  tube(dark,0,1.631,0,.186,.193,.056,12)
  tube(k.east?canvas:modern?olive:khaki,0,1.604,.006,.178,modern?.253:.321,.042,15,[0,0,.06])
  egg(brass,0,1.632,.189,.062,.067,.041)
  if(!modern)rod(color,[-.154,1.651,.055],[-.23,1.903,-.1],.049,.011)
 }else{
  // Steam-age kepi, patent peak and braided officer band.
  tube(marks?dark:color,0,1.721,0,.2,.17,.235,13,[.103,0,0])
  tube(pitch,0,1.626,.019,.182,.183,.068,13)
  tube(brass,0,1.651,.019,.186,.185,.019,13)
  egg(pitch,0,1.592,.166,.354,.055,.239,[.13,0,0])
  egg(brass,0,1.704,.203,.072,.089,.045)
 }
 if(engineer){
  box(leather,0,1.526,.179,.31,.098,.037)
  for(const s of sides){
   const a=[s*.073,1.526,.18]
   rod(brass,a,[a[0],a[1],.229],.066,.062,10)
   rod(0x497e87,[a[0],a[1],.23],[a[0],a[1],.231],.051,.051,10)
   egg(cream,a[0]-.018,1.548,.236,.029,.016,.011,null,6)
  }
  if(modern){
   egg(olive,0,1.437,.16,.244,.148,.154)
   rod(iron,[0,1.44,.184],[0,1.384,.288],.062,.085,10)
   rod(pitch,[0,1.384,.288],[0,1.38,.294],.067)
  }
 }
}
export function firearm(b,k,[x,y,z]){
 const {rod,box,egg,panel}=b,{n,era,mount}=k
 const scope=/Marksman|Sharpshooter/i.test(n),bayonet=/infantry|rifleman|musketeer/i.test(n)&&!scope
 const bronzeAge=/hand[- ]?gonn|hand[- ]?cannon|swivel/i.test(n)
 const modern=k.service&&era>=8,hunt=/jaeger/i.test(n),gilt=modern?steel:brass
 const L=bronzeAge?.435:scope?.749:mount?.385:bayonet?.684:hunt?.651:.514
 const p=(u,v=0,w=0)=>[x+v,y+.021+w,z+u]
 // A timber tiller under a short banded tube distinguishes the oldest
 // gunner at strategy scale. Ring highlights pick out the hollow mouth.
 b.pivot('stock','hand1',x,y,z)
 if(bronzeAge){
  rod(wood,p(-.598),p(.208),.037,.058,9)
  for(const u of [-.56,-.39,-.09,.027])rod(brass,p(u),p(u+.023),.059,.061,9)
  rod(bronze,p(-.192,0,.063),p(L,0,.063),.084,.055,12)
  for(const d of [-.187,-.144,.017,.24,L-.054])rod(brass,p(d,0,.063),p(d+.026,0,.063),d<0?.092:.08,d<0?.091:.076,12)
  rod(pitch,p(L,0,.063),p(L+.005,0,.063),.042,.042,12)
  rod(iron,p(-.19,-.032,.109),p(-.209,-.042,.156),.014,.018,6)
  egg(0xff9d42,...p(-.21,-.043,.161),.033,.029,.037,null,6)
  return
 }
 const stock=modern?0x5d4031:hunt?0xb1723e:0x874624
 rod(stock,p(-.52,0,-.032),p(-.301),.071,.041,9)
 box(stock,...p(-.457,0,-.049),.086,.096,.134,[-.186,0,0])
 box(modern?iron:gilt,...p(-.532,0,-.044),.103,.144,.031)
 rod(stock,p(-.328),p(L*.69),.054,.031,9)
 rod(iron,p(-.298,0,.042),p(L,0,.042),.036,.025,10)
 rod(steel,p(-.329,0,.046),p(-.091,0,.046),.042,.036,10)
 rod(pitch,p(L,0,.042),p(L+.009,0,.042),.018,.018,10)
 for(const d of [-.313,-.087,L*.613,L-.063])rod(gilt,p(d,0,.04),p(d+.024,0,.04),d>0?.034:.044,d>0?.034:.044,10)
 for(const s of sides){
  // Chased side plates and blued foresight.
  const a=(u,t=0)=>p(u,s*.047,t)
  panel(gilt,[a(-.323,.031),a(-.09,.028),a(-.167,-.009),a(-.274,-.016)])
  for(const t of [-.248,-.193])egg(pitch,...a(t,.019),.012,.013,.012,null,5)
  rod(gilt,p(-.302,0,-.031),p(-.26,s*.024,-.085),.009,.008,5)
  rod(gilt,p(-.26,s*.024,-.085),p(-.207,0,-.034),.009,.008,5)
 }
 box(iron,...p(L-.043,0,.077),.017,.043,.033)
 if(k.service){
  box(iron,...p(-.102,0,-.048),.059,.11,.095,[.09,0,0])
  rod(steel,p(-.245,.033,.059),p(-.23,.081,.099),.012,.014,7)
  egg(iron,...p(-.23,.081,.099),.047,.048,.045,null,7)
 }else{
  rod(gilt,p(-.263,-.024,.042),p(-.267,-.036,.125),.019,.011,7)
  box(iron,...p(-.264,-.033,.128),.05,.026,.057)
  rod(wood,p(-.027,0,-.046),p(L-.03,0,-.046),.012,.011,5)
  rod(gilt,p(L-.092,0,-.046),p(L-.039,0,-.046),.015,.017,6)
 }
 if(scope){
  for(const d of [-.241,.059])box(iron,...p(d,0,.096),.046,.072,.042)
  rod(pitch,p(-.332,0,.125),p(.192,0,.125),.036,.038,9)
  rod(iron,p(.103,0,.125),p(.237,0,.125),.043,.055,10)
  for(const d of [-.342,-.253,.054,.209])rod(gilt,p(d,0,.125),p(d+.029,0,.125),d>.19?.056:.04,d>.19?.057:.04,10)
  rod(0x235766,p(.238,0,.125),p(.243,0,.125),.045,.045,12)
  egg(0xa6f1dd,...p(.247,-.015,.141),.026,.018,.009,null,6)
  rod(iron,p(-.133,0,.125),p(-.133,0,.187),.033,.031,9)
 }else if(bayonet){
  rod(iron,p(L-.133),p(L,0,-.027),.023)
  rod(light,p(L,0,-.027),p(L+.272,0,-.028),.036,.002,4)
 }else if(hunt)rod(gilt,p(.1,0,.078),p(.294,0,.078),.008,.006,5)
}
export function industrialVehicle(b,k,jewel){
 const {n,gear,color,dark}=k,{box,tube,panel,egg,rod,pivot,use}=b
 const ship=k.ship=!/howitzer/i.test(n),heavy=k.armoured=/Heavy|cruiser/i.test(n)
 const metal=gear>1?light:heavy?steel:iron,gilt=gear===3?0xffdb70:gear===2?light:bronze
 pivot('base',null,0,0,0)
 function flag(x,y,z,w,anchor){
  rod(iron,[x,anchor,z],[x,y+.058,z],.025)
  egg(jewel||brass,x,y+.08,z,.095,.131,.095)
  pivot('flag','base',x,y,z)
  const p=(u,v)=>[x+.12*Math.sin(6*u),y-w*(v*.57+.175*u),z-w*u]
  for(let i=0;i<6;i++)for(let v of [0,.82]){
   const u=i/6,r=(i+1)/6,t=v?1:.82
   panel(v?brass:i%3===0?dark:color,[p(u,v),p(r,v),p(r,t),p(u,t)])
  }
  use('base')
 }
 if(!ship){
  const radius=heavy?.58:.643,axle=.28
  box(metal,0,.628,axle,1.582,.188,.19)
  box(color,0,.787,.154,1.232,.244,.93)
  box(iron,0,.954,.192,.947,.144,.785)
  for(const s of sides){
   const x=s*.834
   // Split trail carriage, earth spades, elevating screws and ammunition cases.
   rod(heavy?dark:wood,[s*.3,.675,.25],[s*.644,.154,-1.62],.143,.106)
   box(iron,s*.65,.124,-1.612,.287,.174,.314,[.31,0,0])
   rod(bronze,[s*.344,.712,.015],[s*.619,.249,-1.474],.044)
   box(metal,s*.403,1.061,.12,.124,.456,.393)
   rod(gilt,[s*.391,1.213,.151],[s*.548,1.213,.151],.107)
   box(heavy?olive:wood,s*.426,.659,-.684,.312,.238,.462)
   for(const v of sides)box(gilt,s*.426,.656,-.684+v*.152,.319,.254,.039)
   if(heavy){
    box(color,s*.728,1.183,.659,.886,.823,.076,[.135,.19*s,0])
    box(iron,s*.732,1.583,.724,.894,.043,.082,[.135,.19*s,0])
    box(dark,s*.698,.888,.616,.857,.102,.094,[.135,.19*s,0])
    box(cream,s*.776,1.248,.708,.241,.077,.034,[.135,.19*s,0])
    for(let i=0;i<4;i++)egg(light,s*1.117,.958+i*.175,.594+.021*i,.041,.046,.039,null,6)
   }
  }
  pivot('wheels','base',0,radius,axle)
  for(const s of sides){
   const x=s*.812
   const pt=(a,d,r)=>[x+d,radius+Math.sin(a)*r,axle+Math.cos(a)*r]
   for(let i=0;i<16;i++){
    const a=pi*i/8,t=a+pi/8
    for(const d of sides)panel(heavy?pitch:wood,[pt(a,.103*d,radius),pt(t,.103*d,radius),pt(t,.103*d,radius-.115),pt(a,.103*d,radius-.115)])
    panel(heavy?pitch:iron,[pt(a,.103,radius),pt(t,.103,radius),pt(t,-.103,radius),pt(a,-.103,radius)])
    panel(iron,[pt(a,.103,radius-.115),pt(t,.103,radius-.115),pt(t,-.103,radius-.115),pt(a,-.103,radius-.115)])
    if(i%2===0)rod(heavy?steel:wood,[x,radius,axle],pt(a,0,radius-.067),.043,.051,6)
   }
   rod(metal,[x-.16,radius,axle],[x+.16,radius,axle],heavy?.368:.139,undefined,12)
   rod(color,[x+.162*s,radius,axle],[x+.184*s,radius,axle],heavy?.265:.102,undefined,12)
   rod(gilt,[x+.18*s,radius,axle],[x+.221*s,radius,axle],.099)
  }
  pivot('recoil','base',0,1.2,.14)
  const tip=heavy?[0,2.15,1.94]:[0,1.85,1.55],d=heavy?.211:.183
  const p=t=>[0,1.2+(tip[1]-1.2)*t,.14+(tip[2]-.14)*t]
  rod(iron,p(-.31),p(.99),d*1.51,d,14)
  for(const a of [-.32,-.205,.09,.19,.55,.909])rod(a===.09||a===.909?gilt:metal,p(a),p(a+.061),d*(1.59-.44*a),undefined,14)
  rod(pitch,p(.98),p(1),d*.68,undefined,12)
  box(metal,0,.948,-.403,.497,.443,.319,[-.42,0,0])
  flag(-.62,1.641,-.771,.653,.706)
  return
 }
 const L=heavy?3.92:3.205,W=heavy?1.061:1.034,deck=heavy?.856:.547
 const edge=(u,s,v=1,scale=1)=>[s*scale*W*(.041+.959*Math.pow(1-Math.abs(u)**2.4,.74)),-.224+(deck+.224+.139*u**4)*v,u*L]
 for(const s of sides){
  const layers=[[0,.66,0x752621],[.242,.91,pitch],[.333,.963,iron],[.54,.998,color],[.705,1,metal],[.898,1,gilt],[.949,1,iron],[1,1]]
  for(let i=-9;i<9;i++){
   const a=i/9,t=(i+1)/9
   for(let j=0;j<layers.length-1;j++){
    const [v,f,c]=layers[j],[v1,f1]=layers[j+1]
    panel(c,[edge(a,s,v,f),edge(t,s,v,f),edge(t,s,v1,f1),edge(a,s,v1,f1)])
   }
   panel(heavy?0xa48964:0x715741,[edge(a,s,1,0),edge(t,s,1,0),edge(t,s),edge(a,s)])
   const point=edge(a,s)
   rod(light,point,edge(t,s),.027)
   if(i>-8&&i<8){
    const P=edge(a,s,.815)
    rod(brass,P,[P[0]+s*.03,P[1],P[2]],.063)
    rod(pitch,[P[0]+s*.029,P[1],P[2]],[P[0]+s*.042,P[1],P[2]],.045)
   }
   if(heavy){
    const rail=u=>{const [x,y,z]=edge(u,s);return [x,y+.169,z]}
    rod(light,point,rail(a),.014)
    rod(light,rail(a),rail(t),.012)
   }
  }
 }
 function funnel(z,top){
  tube(iron,0,top-.699,z,.215,.269,1.336,13)
  tube(heavy?0xc7ac6e:color,0,top-.552,z,.231,.259,.831,13)
  tube(pitch,0,top-.109,z,.233,.231,.219,13)
  tube(brass,0,top-.21,z,.239,.242,.043,13)
  tube(light,0,top-.027,z,.242,.24,.048,13)
  tube(0x151514,0,top,z,.194,.194,.012,13)
 }
 function turret(z,y,dir,rad,nGuns){
  tube(iron,0,y+.106,z,rad*.96,rad,.215,12)
  tube(metal,0,y+.317,z,rad*.695,rad*.956,.247,12)
  tube(dark,0,y+.224,z,rad*.971,rad*.979,.054,12)
  for(let i=0;i<nGuns;i++){
   const x=(i-(nGuns-1)*.5)*.331,pt=u=>[x,y+.271+u*.098,z+u*dir]
   rod(iron,pt(.183),pt(1.379),.096,.069)
   rod(gilt,pt(1.279),pt(1.36),.083)
   rod(pitch,pt(1.37),pt(1.396),.051)
  }
 }
 if(heavy){
  funnel(-1.195,2.76);funnel(-.335,2.76)
  box(metal,0,1.076,-.266,1.31,.467,2.712)
  box(light,0,1.517,.683,.941,.513,.95)
  box(pitch,0,1.76,.683,1.001,.195,.945)
  box(cream,0,1.921,.683,1.229,.114,1.096)
  for(let i=-2;i<=2;i++)box(steel,.181*i,1.774,1.165,.038,.187,.041)
  for(const s of sides){
   box(color,s*.662,1.112,-.31,.044,.144,2.543)
   for(let j=-1;j<=1;j++){
    const z=-.354+j*.942
    tube(iron,s*.795,.991,z,.191,.222,.266)
    rod(steel,[.827*s,1.062,z],[1.317*s,1.129,z+.101],.047)
   }
   egg(cream,s*.661,1.511,-.849,.296,.26,1.43)
   egg(wood,s*.661,1.578,-.849,.221,.192,1.349)
   for(const z of [-1.305,-.393])rod(iron,[s*.54,1.41,z],[s*.793,1.701,z],.025)
  }
  turret(-2.51,.931,-1,.607,2)
  turret(1.687,.896,1,.514,2)
  turret(2.789,.941,1,.459,1)
 }else{
  funnel(-.33,2.35)
  // Sloping iron casemate with vertical battens and recessed broadside ports.
  tube(iron,0,1.256,.737,.232,.235,.73,10)
  tube(pitch,0,1.576,.737,.242,.248,.085,10)
  tube(color,0,1.669,.737,.278,.278,.115,10)
  const P=(s,t,u)=>[s*(.868-.224*u),.537+.612*u,t*(1.944-.412*u)]
  for(const s of sides){
   panel(steel,[P(s,-1,0),P(s,1,0),P(s,1,1),P(s,-1,1)])
   panel(iron,[P(-1,s,0),P(1,s,0),P(1,s,1),P(-1,s,1)])
   for(let i=-5;i<=5;i++)rod(iron,P(s,.196*i,0),P(s,.196*i,1),.023)
   for(let j=-1;j<=1;j++){
    box(pitch,s*.794,.811,.934*j,.076,.299,.32,[0,0,s*.341])
    rod(iron,[s*.77,.798,.934*j],[s*1.227,.854,.934*j],.081,.067)
   }
   rod(light,P(s,-1,1),P(s,1,1),.041)
   box(color,s*.657,1.057,.001,.076,.137,3.151)
   box(pitch,0,.834,s*1.754,.502,.338,.084,[-.57*s,0,0])
   rod(iron,[0,.844,s*1.601],[0,.937,s*2.636],.128,.104)
  }
  panel(iron,[P(-1,-1,1),P(-1,1,1),P(1,1,1),P(1,-1,1)])
 }
 const top=heavy?3.64:2.418,z=heavy?.516:-1.38
 flag(0,top,z,heavy?1.084:.804,deck)
 rod(light,[-.624,top-.416,z],[.624,top-.416,z],.026)
 for(const s of sides){
  rod(iron,[0,top-.182,z],[s*.764,deck,z-.361],.012,undefined,5)
  rod(iron,[0,top-.246,z],[0,deck+.102,s*L*.869],.013,undefined,5)
 }
}
export function motorTick(r,k,seed){
 let last,angle=0
 return (time,state,phase=0)=>{
  const t=time+seed
  r.flag.rotation.y=.238*Math.sin(t*5.61)+.068*Math.sin(t*8)
  if(k.ship){
   r.base.position.y=.044*Math.sin(t*1.512)
   r.base.rotation.set(.019*Math.cos(t*1.296),0,.031*Math.sin(t*1.419))
  }else{
   if(state==='walk')angle=(angle+Math.min(.091,Math.max(0,time-(last??time)))*3.29)%(pi*2)
   last=time
   r.wheels.rotation.x=angle
   const recoil=state==='attack'?Math.max(0,1-phase*3.25)**2:0
   r.recoil.position.set(0,1.2-recoil*.19,.14-recoil*.383)
  }
 }
}
