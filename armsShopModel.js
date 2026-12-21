// The open smithy faces local +Z, the same side as the customer approach.
// All still pieces share the world's masonry batch. Only wind, sparks and
// the fire use additional animated batches.
export function armsShopModel({
 face,local,box,tube,disc,beam,animated,barrel,rand,smoke,WO,RU,PA,BL,SL,ST,team,
 arch,pennant,hanging,windowAt,stairs,PL,BR,bouquet,oval,pad,hip
}){
 const dark='#322226',timber='#6d3e2e',oak='#b26b39',brass='#e9a14e',gold='#ffdc78'
 const cream='#f4ddba',slate='#53687f',ash='#706564',red='#b31d32',blue='#16384d'
 const iron='#3d495b',steel='#9dbecc',edge='#edf8ff'
 const sides=[-1,1]
 // Faceted blades are also used as the irons of the shop's swinging sign.
 function blade(x,y,z,length,lean=0){
  const pt=(u,v,k=0)=>[x+length*(u*Math.cos(lean)+v*Math.sin(lean)),y+length*(v*Math.cos(lean)-u*Math.sin(lean)),z+k]
  for(const s of sides)face(s<0?edge:steel,pt(0,.27,.02),pt(.065*s,.27),pt(.044*s,.84),pt(0,1,.02))
  beam(pt(0,0),pt(0,.27),.066*length,timber)
  beam(pt(-.146,.24),pt(.146,.24),.056*length,gold)
  const [a,b]=pt(0,.235)
  disc(a,b,z+.042,.041*length,brass,8)
  disc(x,y,z+.04,.05*length,gold,8)
 }
 function buckler(x,y,z,r,c){
  disc(x,y,z,r,dark,20)
  disc(x,y,z+.009,r*.95,brass,20)
  disc(x,y,z+.018,r*.81,c,20)
  for(let n=0;n<8;n++){
   const a=n*Math.PI/4,b=a+Math.PI/8
   disc(x+r*.88*Math.sin(a),y+r*.88*Math.cos(a),z+.025,r*.039,gold,6)
   const p=(u,t)=>[x+r*t*Math.sin(u),y+r*t*Math.cos(u),z+.028]
   face(n%2?brass:gold,p(b-.3,.24),p(b,n%2?.54:.77),p(b+.3,.24),null)
  }
  disc(x,y,z+.035,r*.32,gold,12)
  oval(x,y,z+.04,r*.24,r*.24,r*.17,steel,10,4)
 }
 pad(5.62,4.36,PA,'#b09a80')
 box(0,.07,-.67,4.95,.49,2.52,ash,RU)
 box(0,.48,-.67,4.84,2.13,2.41,cream,PL)
 for(const y of [.5,2.28,2.51])box(0,y,-.67,4.98,.12,2.59,timber,WO)
 for(const s of sides){
  for(const z of [.54,-.58,-1.89]){
   box(2.42*s,.1,z,.143,2.44,.15,timber,WO)
   box(2.42*s,.08,z,.25,.58,.235,'#c7b099',ST)
  }
  box(.73*s,.12,.554,.14,2.47,.16,dark,WO)
  local(2.42*s,0,-.7,s*Math.PI/2,()=>{
   windowAt(.04,.97,.034,.58,.86,true)
   for(const a of sides)beam([1.13*a,.62,.053],[.66*a,2.26,.053],.085,timber)
  })
 }
 local(0,0,-1.91,Math.PI,()=>{
  for(const s of sides){
   box(.71*s,.14,0,.14,2.35,.12,timber,WO)
   windowAt(1.51*s,1,.032,.6,.81,true)
  }
  hanging(0,2.35,.06,.94,1.35)
  for(const s of sides)blade(-s*.474,.545,.154,1.27,s*.84)
  buckler(0,.962,.21,.342,red)
 })
 // Steep, copper-ribbed slate roof over an open stone arch.
 hip(0,2.66,-.67,5.02,2.67,1.39,slate,.56,timber)
 pennant(-1.36,4.05,-.67,1.17)
 stairs(0,.58,.19,1.48,.67,3)
 arch(0,.19,.55,1.09,1.99,'#ead3b1','#8c4a29',true)
 box(0,2.3,.33,1.83,.5,1.51,timber,WO)
 face(blue,[-.915,2.8,1.097],[.915,2.8,1.097],[0,4.15,1.097],null,PL)
 for(const s of sides){
  const a=[s*1.03,2.71,1.33],b=[0,4.23,1.33]
  face(slate,a,[a[0],a[1],-.96],[0,4.23,-.96],b,SL)
  beam(a,b,.137,timber)
  beam([s*1.03,2.71,1.41],[0,4.23,1.41],.055,brass)
  beam([s*.72,1.73,.63],[s*.72,2.36,1.16],.11,timber)
 }
 box(0,4.17,.155,.13,.115,2.43,brass)
 box(0,3.8,1.37,.68,.076,.14,gold)
 beam([0,3.79,1.38],[0,3.8,.87],.11,timber)
 animated('armsSign',0,3.79,1.42,()=>{
  disc(0,-.681,.018,.546,dark,20)
  disc(0,-.681,.03,.521,brass,20)
  disc(0,-.681,.04,.475,blue,20)
  for(const s of sides){
   box(.21*s,-.55,0,.031,.55,.031,brass)
   blade(-s*.565,-1.243,.064+s*.006,1.61,s*.78)
  }
  buckler(0,-.681,.109,.297,red)
 })
 // Striped linen valance above the counter.
 box(-1.624,.68,.566,1.59,1.54,.086,dark,WO)
 for(let n=0;n<5;n++)blade(-2.282+n*.305,.911,.657,1.036+.126*(n%2),.037)
 for(const x of [-2.49,-.837]){
  box(x,.09,1.64,.092,2.12,.093,timber,WO)
  tube(x,2.074,1.64,.077,.2,0,gold,BL,6)
  beam([x,2.49,.55],[x,2.099,1.79],.087,oak)
 }
 box(-1.668,2.039,1.733,1.92,.1,.1,timber)
 for(let j=0;j<9;j++){
  const a=-2.626+.214*j,b=a+.214,c=j%2?cream:red
  face(c,[a,2.097,1.813],[b,2.097,1.813],[b,2.22,1.131],[a,2.22,1.131],PL)
  face(c,[a,2.22,1.131],[b,2.22,1.131],[b,2.53,.511],[a,2.53,.511],PL)
  face(c,[a,2.097,1.813],[b,2.097,1.813],[b,1.969,1.813],[a,1.969,1.813],PL)
  face(c,[a,1.969,1.813],[b,1.969,1.813],[(a+b)/2,1.873,1.817],null,PL)
 }
 box(-1.658,.089,1.651,1.62,.756,.52,oak,WO)
 box(-1.658,.776,1.651,1.81,.125,.624,timber,WO)
 for(const x of [-2.327,-.988])box(x,.119,1.931,.08,.658,.077,iron)
 for(let j=0;j<3;j++){
  buckler(-2.165+j*.5,.472,1.982,.283,j===1?team:red)
  // Nasal helms with cheek guards on the counter.
  const x=-2.142+j*.475,z=1.664
  oval(x,1.109,z,.163,.189,.162,j===1?brass:steel)
  tube(x,1.008,z,.179,.046,.169,gold,BL,10)
  box(x,.923,z+.153,.038,.15,.043,brass)
  for(const s of sides)box(x+.129*s,.909,z+.057,.045,.155,.138,iron)
 }
 // Brick smoke hood, arched firebox and a cut-stone hearth.
 local(1.742,0,.463,0,()=>{
  box(0,.111,0,1.329,1.975,.888,'#ba6951',BR)
  box(0,2.06,0,1.431,.142,.961,'#e1c49d',ST)
  box(0,2.2,-.07,1.18,.38,.772,'#ad634e',BR)
  box(0,2.58,-.161,.858,.34,.702,'#a85b47',BR)
  box(0,2.903,-.211,.638,1.69,.564,'#b16a50',BR)
  for(const y of [2.841,3.984,4.488])box(0,y,-.211,.756,.128,.704,cream,ST)
  box(0,4.624,-.211,.513,.043,.423,dark)
  smoke(0,4.691,-.211,.82)
  arch(0,.703,.447,.994,1.081,'#daa484','#301819',false,false)
  box(0,.153,.376,1.386,.446,.988,ash,RU)
  box(0,.587,.437,1.42,.155,1.036,'#79615a',ST)
  box(0,.736,.589,1.031,.057,.486,'#732514')
  for(let n=0;n<12;n++)oval((rand()-.5)*.844,.791,.58+rand()*.21,.086,.084,.085,n%3?iron:'#d9481a',5,3)
  animated('lamp',0,.774,.595,()=>{
   for(let j=-3;j<=3;j++){
    const h=.32+.34*rand()-.052*Math.abs(j)
    const tongue=(u,v,z)=>[j*.119+u+.061*Math.sin(6*v+2*j),v*h,z]
    for(let k=0;k<3;k++){
     const w=.13-k*.028,top=1-k*.19,z=k*.066
     for(let v=0;v<4;v++){
      const a=v/4,b=(v+1)/4
      face(['#ff6015','#ffbf2c','#fff79a'][k],tongue(-w*(1-a),a*top,z),tongue(w*(1-a),a*top,z),tongue(w*(1-b),b*top,z),tongue(-w*(1-b),b*top,z))
     }
    }
   }
  })
  animated('smithSparks',0,1.091,.705,()=>{
   for(let j=0;j<9;j++)box((rand()-.5)*.64,rand()*.39,rand()*.14,.021,.051,.021,j%2?gold:'#ff8e1c')
  })
 })
 // Anvil, hot workpiece and tongs beside the hearth.
 local(1.281,0,1.744,-.184,()=>{
  tube(0,.059,0,.365,.482,.328,oak,WO,10)
  for(const h of [.153,.433])tube(0,h,0,.37,.056,.355,iron,BL,10)
  box(0,.548,0,.514,.089,.37,steel)
  tube(0,.631,0,.22,.187,.144,iron,BL,6)
  box(0,.802,0,.625,.184,.314,iron)
  box(0,.959,0,.645,.043,.322,steel)
  face(steel,[-.314,.99,.157],[-.314,.99,-.157],[-.676,.96,0],null)
  for(const s of sides)face(iron,[-.314,.99,s*.157],[-.676,.96,0],[-.311,.821,s*.145],null)
  box(.09,1.005,0,.473,.048,.082,'#ef591f')
  for(const s of sides)beam([.241,1.041,s*.041],[.678,1.072,-s*.105],.032,iron)
 })
 // A freestanding rack of pila, polished and ready for sale.
 box(2.293,.103,1.769,.648,.161,.345,timber,WO)
 for(const s of sides)box(2.293+s*.277,.23,1.728,.073,.9,.084,oak,WO)
 box(2.293,1.021,1.77,.648,.086,.132,timber)
 for(let j=-1;j<2;j++){
  const x=2.293+j*.194,y=1.766-.205*Math.abs(j)
  tube(x,.218,1.829,.031,y-.218,.028,oak,BL,6)
  tube(x,y,1.829,.038,.224,.024,iron,BL,6)
  tube(x,y+.22,1.829,.073,.293,0,steel,BL,4)
  tube(x,y-.021,1.829,.044,.063,.045,gold,BL,6)
 }
 barrel(-2.354,.971,.631)
 bouquet(-2.664,.097,.238)
 bouquet(2.641,.093,-1.419)
}
