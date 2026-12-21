import {building} from './buildings.js'
const {sin,cos,PI}=Math,sides=[-1,1]
const dark='#4b2b21',oak='#9c5e33',sawn='#d39855',rock='#a49179',sand='#e2c697',lime='#ffebba',iron='#39434c',gold='#e8ac40'
const slate='#415a75',tile='#bf5731',straw='#d8a24e',rye='#e3b954'

// The four walkers share a paved ring. Their offset, gait and pace vary,
// but their phase never crosses that of another walker.
export function villageWalk(i,time){
 const t=time*.344+i*PI*.5
 const a=t+.211*sin(3*t+i),r=1.27+.11*sin(4*a+i)
 const dr=.44*cos(4*a+i),s=sin(a),c=cos(a)
 return {x:r*s,z:r*c,angle:Math.atan2(r*c+dr*s,dr*c-r*s),stride:a*19+i}
}

// Use a single draw for each civilian. Only the two legs and sleeves move.
// Keep the cached rest pose read-only, including during simultaneous views.
function rig(mesh,i){
 const rest=mesh.geometry,copy=rest.clone(),{position,normal}=copy.attributes
 const p=rest.attributes.position.array,n=rest.attributes.normal.array
 mesh.geometry=copy
 let frame=-1
 function hinge(joint,turn){
  const [a,b,y]=joint,s=sin(turn),c=cos(turn)
  for(let j=a*3;j<b*3;j+=3){
   const Y=p[j+1]-y,Z=p[j+2]
   position.array[j+1]=y+c*Y-s*Z
   position.array[j+2]=s*Y+c*Z
   normal.array[j+1]=c*n[j+1]-s*n[j+2]
   normal.array[j+2]=s*n[j+1]+c*n[j+2]
  }
 }
 return time=>{
  const {x,z,angle,stride}=villageWalk(i,time)
  mesh.position.set(x,.063+.012*cos(2*stride),z)
  mesh.rotation.set(.019,angle,.038*cos(stride),'YXZ')
  mesh.scale.setScalar([1,.92,1.076,.956][i])
  const next=Math.floor(time*30)
  if(frame===next)return
  frame=next
  const {joints}=rest.userData,swing=sin(stride)
  for(let j=0;j<4;j++)hinge(joints[j],j%2?swing*[.16,.34,.23,.12][i]*(j>1?1:-1):swing*.489*(j>1?-1:1))
  position.needsUpdate=normal.needsUpdate=true
 }
}
export function villageModel(color='#235db6',scale=1){
 const root=building({s:'villages',n:'Village green',draw:hamlet},3,'France',color)
 root.scale.setScalar(scale)
 const {tick,dispose}=root.userData
 const folk=root.children.filter(m=>m.name.startsWith('settler'))
 const stride=folk.map(rig),crop=root.getObjectByName('grain')
 root.userData.tick=(t,wind=.55,snow=0,rain=0,u)=>{
  tick(t,wind,snow,rain,u)
  const localTime=t+((u?.id||0)*.73451%18)
  for(const step of stride)step(localTime)
  crop.scale.y=1-.71*Math.min(1,snow*1.877)
 }
 root.userData.dispose=()=>{dispose();for(const m of folk)m.geometry.dispose()}
 root.userData.tick(0)
 return root
}
function resident({animated,oval,box,tube,count,beam,BL},i){
 const skin=['#c37a48','#845136','#eba76b','#dc925e'][i],apron=['#285a79','#d58129','#6f963a','#c44846'][i]
 const hair=['#533324','#21191c','#bc9a73','#83432a'][i],cloth=i%2?'#f7daa1':'#dfc5a1'
 const joints=[]
 const actor=animated('settler'+i,0,0,0,()=>{
  tube(0,.176,0,.082,.099,.063,apron,BL,8)
  tube(0,.272,0,.065,.092,.089,apron,BL,8)
  tube(0,.365,0,.089,.036,.047,cloth,BL,8)
  tube(0,.257,0,.074,.022,.074,dark,BL,8)
  box(0,.258,.072,.032,.018,.009,gold)
  if(i%2)box(0,.169,.074,.093,.092,.009,cloth)
  oval(0,.437,0,.062,.07,.063,skin,8,5)
  oval(0,.469,-.009,.068,.052,.064,hair,8,4)
  box(0,.429,.058,.018,.016,.018,skin)
  for(const s of sides)box(s*.026,.445,.054,.014,.009,.012,dark)
  if(i===2||i===0)oval(0,.402,.033,.052,.043,.039,hair,7,3)
  if(i===0){
   tube(0,.483,0,.113,.017,.114,straw,BL,11)
   tube(0,.499,0,.061,.055,.047,rye,BL,9)
   tube(0,.503,0,.064,.012,.063,dark,BL,9)
  }else if(i===3||i===1){
   oval(0,.491,0,.075,.052,.074,i===3?cloth:apron,8,4)
   oval(0,.477,-.069,.042,.044,.051,hair,6,4)
   box(0,.381,.066,.059,.044,.024,apron)
  }
  if(i===3){
   tube(0,.287,.104,.057,.091,.077,oak,BL,9)
   tube(0,.365,.104,.083,.012,.084,sawn,BL,9)
   for(let j=-1;j<2;j++)oval(.038*j,.383,.104,.022,.026,.025,j?tile:'#abbf41',6,3)
  }
  for(const s of sides){
   const a=count(),X=.039*s
   tube(X,.052,0,.023,.172,.037,cloth,BL,6)
   tube(X,.025,0,.029,.065,.03,dark,BL,6)
   box(X,.001,.012,.059,.034,.093,dark)
   const b=count()
   joints.push([a,b,.213])
   oval(.083*s,.358,0,.044,.058,.048,cloth,6,4)
   const end=[s*.105,i===3?.321:.231,i===3?.101:.021]
   beam([s*.09,.354,0],end,.044,skin)
   oval(...end,.027,.029,.029,skin,6,3)
   joints.push([b,count(),.359])
  }
 })
 actor.geometry.userData.joints=joints
}
function hamlet(g){
 const {face,local,box,tube,disc,beam,animated,oval,barrel,crate,rand,smoke,WO,RU,PA,BL,SL,TH,ST,TI,PL,BR,team,arch,cypress,hay,glazing}=g
 const beamWood=(a,b,w=.059,c=oak)=>beam(a,b,w,c,w,WO)
 const post=(x,z,h,w=.075,y=0,c=oak)=>box(x,y,z,w,h,w,c,WO)
 const beamLine=(x,y,z,w,d=.062,c=dark)=>box(x,y,z,w,d,d,c,WO)
 const lane='#b09263'
 // Meandering lanes, worn edges and a little grass by the doors.
 function path(x,z,X,Z,width){
  const L=Math.hypot(X-x,Z-z),angle=Math.atan2(X-x,Z-z)
  local(x,0,z,angle,()=>{
   let last=0
   for(let j=0;j<7;j++){
    const a=L*j/7,b=L*(j+1)/7,next=width*.21*sin(j*1.3)
    const p=(s,Z,x)=>[x+s*width*(.43+.146*rand()),.017,Z]
    face(lane,p(-1,a,last),p(1,a,last),p(1,b,next),p(-1,b,next),RU,.842,.99)
    for(const s of sides){
     const x=next+s*width*.43
     tube(x,.006,b,.05,.024,.044,j%3?rock:sand,BL,6)
     if(j%2)face('#84913f',[x-.044,.015,b],[x+.036,.015,b],[x+.072,.177,b+.043],null)
    }
    last=next
   }
  })
 }
 tube(0,-.077,0,1.918,.102,1.839,lane,RU,32)
 for(let j=0;j<36;j++){
  const t=j*PI/18
  local(1.289*sin(t),.027,1.289*cos(t),t,()=>box(0,0,0,.196,.011,.175+rand()*.198,j%4?lane:sand,PA))
 }
 for(const v of [[0,0,0,-2.36,.898],[.67,.745,2.553,4.292,.724],[-.44,.9,-1.15,4.859,.578],[-.78,.139,-3.33,.916,.665],[.97,0,4.899,-.363,.663],[-1,-1,-2.341,-2.698,.541],[.49,-1,1.143,-4.839,.438]])path(...v)
 function roof(w,d,y,h,c,m,closed=true){
  const a=w/2,b=d/2
  for(const s of sides){
   const W=s*a
   face(c,[W,y,-b],[W,y,b],[0,y+h,b],[0,y+h,-b],m,.635,1.136)
   box(W,y-.044,0,.095,.105,d,oak,WO)
   if(closed)face(lime,[-a,y,s*(b-.117)],[a,y,s*(b-.117)],[0,y+h,s*(b-.117)],null,PL,.74,1)
   for(const k of sides)beamWood([W,y,k*b],[0,y+h,k*b],.079,m===SL?rock:dark)
   if(m===TH){
    for(let i=0;i<38;i++){
     const z=b-d*(i+.33)/38
     face(i%3?rye:straw,[W*.81,y+h*.21,z],[W,y-.097-rand()*.094,z-.034],[W*1.053,y-.06,z+.031],null,BL,.985,.62)
    }
   }else for(let j=1;j<6;j++){
    const x=W*(1-j/6)
    box(x,y+h*j/6-.016,0,.026,.036,d,m===SL?'#60738a':'#d86f46')
   }
  }
  box(0,y+h-.028,0,.116,.111,d+.112,m===TH?oak:c,WO)
 }
 function cottage(x,z,angle,stubble){
  local(x,0,z,angle,()=>{
   box(0,-.116,0,1.689,.466,1.537,rock,RU)
   box(0,.301,0,1.588,.826,1.418,lime,PL)
   arch(-.224,.134,.752,.407,.83,sand,dark,true)
   for(const s of sides){
    const t=s*.773
    for(let y of [.302,1.044])beamLine(0,y,t,1.725,.093)
    for(const k of [-1,0,1])post(k*.778,t,1.084,.081,.127,dark)
    beamWood([t,.336,.781],[s*.448,.732,.781],.053,dark)
    beamWood([t,1.132,.781],[0,1.764,.781],.076,dark)
    beamWood([t,.331,-.722],[t,1.049,.684],.062,dark)
    local(t,0,.082,s*PI/2,()=>arch(0,.512,.041,.332,.455,sand,'#322837'))
   }
   roof(1.925,1.85,1.142,.741,stubble?straw:tile,stubble?TH:TI)
   glazing(.393,.541,.731,.326,.355,true)
   box(.39,.472,.785,.412,.082,.178,oak,WO)
   for(const s of sides)box(.399+s*.206,.551,.748,.082,.351,.089,team,WO)
   box(.39,.517,.761,.023,.391,.034,oak)
   box(.386,.743,.761,.367,.021,.027,oak)
   disc(0,1.375,.825,.117,dark,10)
   disc(0,1.375,.831,.071,team,8)
   for(let n=0;n<3;n++)box(-.224,0,.842+n*.126,.605,.155-n*.043,.157,rock,ST)
   box(.43,1.425,-.167,.276,.664,.263,tile,BR)
   box(.43,2.045,-.167,.337,.11,.342,rock,ST)
   box(.43,2.149,-.167,.227,.03,.203,dark)
   smoke(.43,2.184,-.167,.42)
  })
 }
 cottage(-2.152,-2.561,.478,true)
 cottage(2.779,2.105,-.636,false)
 // Stone chapel, pointed slate campanile and a freely swinging bronze bell.
 local(0,0,-3.123,0,()=>{
  box(0,-.214,0,1.746,.521,2.273,rock,RU)
  box(0,.301,0,1.61,1.16,2.107,lime,ST)
  roof(1.862,2.466,1.421,.911,slate,SL)
  for(const s of sides){
   for(let j=0;j<4;j++)box(.804*s,.147,.97-j*.647,.161,1.192,.114,sand,ST)
   for(let j=-1;j<2;j++)local(.812*s,0,.643*j,s*PI/2,()=>arch(0,.556,0,.244,.634,sand,'#322837'))
   arch(s*.573,.522,1.073,.17,.588,sand,'#322837')
  }
  box(0,.058,1.049,.849,2.212,.787,sand,ST)
  arch(0,.15,1.458,.453,.877,lime,oak,true)
  for(let k=0;k<3;k++)box(0,0,1.5+.109*k,.597,.153-.042*k,.127,rock,ST)
  for(let y of [1.207,2.143,2.89])box(0,y,1.049,.974,.112,.951,rock,ST)
  disc(0,1.698,1.451,.293,rock,16)
  disc(0,1.698,1.463,.225,'#24476c',16)
  disc(0,1.698,1.477,.072,gold,10)
  for(let j=0;j<8;j++){
   const A=j*PI/4
   beam([0,1.698,1.485],[.23*cos(A),1.698+.23*sin(A),1.485],.018,sand)
  }
  for(const s of sides)for(const k of sides)post(s*.344,1.049+k*.324,.714,.135,2.217,lime)
  beamLine(0,2.775,1.059,.764,.074)
  animated('porchBell',0,2.778,1.047,()=>{
   tube(0,-.35,0,.21,.128,.136,gold,BL,12)
   tube(0,-.222,0,.136,.217,.078,'#bb7321',BL,12)
   tube(0,-.393,0,.227,.061,.215,gold,BL,12)
   oval(0,-.414,0,.059,.058,.06,iron)
  })
  const pin=(j,r,y)=>[sin(j*PI/4)*r,y,1.049+cos(j*PI/4)*r]
  for(let j=0;j<8;j++){
   face(slate,pin(j,.658,2.997),pin(j+1,.658,2.997),pin(j+1,.418,3.172),pin(j,.418,3.172),SL,.71,1.06)
   face(slate,pin(j,.418,3.172),pin(j+1,.418,3.172),pin(j,0,3.978),null,SL,.67,1.16)
   beamWood(pin(j,.418,3.172),pin(j,0,3.978),.016,'#7e96a4')
  }
  post(0,1.049,.359,.032,3.89,gold)
  beamLine(0,4.118,1.049,.226,.029,gold)
 })
 // Corner post mill with sailcloth panels sewn into an oak lattice.
 local(-3.286,0,.113,0,()=>{
  tube(0,-.298,0,.842,.703,.773,rock,RU,12)
  tube(0,.394,0,.741,1.811,.486,lime,PL,12)
  for(const y of [.358,.948,2.109])tube(0,y,0,.858-.14*y,.096,.859-.14*y,oak,WO,12)
  tube(0,2.196,0,.729,.593,.079,tile,TI,12)
  tube(0,2.759,0,.078,.197,0,gold,BL,8)
  for(let j=0;j<8;j++)local(0,0,0,j*PI*.25,()=>{
   beamWood([.251,.412,.666],[.193,2.15,.455],.074,dark)
   if(j%2)arch(0,1.241,.6,.235,.43,sand,'#322837')
  })
  arch(0,.091,.734,.307,.653,sand,oak,true)
  beamWood([0,2.094,.33],[0,2.094,.826],.152)
  animated('mill',0,2.094,.812,()=>{
   for(let j=0;j<4;j++){
    const a=PI*.5*j
    const p=(u,v,z=0)=>[cos(a)*u-sin(a)*v,sin(a)*u+cos(a)*v,z]
    beamWood(p(0,0),p(1.354,0),.066,dark)
    face(lime,p(.342,0),p(1.328,0),p(1.328,.295),p(.342,.183),PL,.763,1.061)
    beamWood(p(.312,.177,.019),p(1.328,.302,.019),.025)
    for(let k=0;k<9;k++)beamWood(p(.342+.122*k,-.045,.034),p(.342+.122*k,.211+k*.014,.034),.021)
    face(team,p(1.05,.026,.004),p(1.176,.026,.004),p(1.176,.272,.004),p(1.05,.249,.004))
   }
   disc(0,0,.056,.127,iron)
   disc(0,0,.066,.081,gold)
  })
 })
 // Well stones have real inner sides and a lowered water level.
 for(let layer=0;layer<3;layer++)for(let j=0;j<14;j++){
  const t=(j+.5*layer)*PI/7
  local(.394*sin(t),0,.394*cos(t),t,()=>box(0,.115*layer,0,layer===2?.178:.166,.113,layer===2?.193:.163,(j+layer)%4?sand:rock,ST))
 }
 tube(0,.186,0,.324,.012,.324,'#2d7a80',BL,18)
 for(const s of sides)post(s*.408,0,.851,.079,.173,dark)
 beamLine(0,.832,0,1.095,.072)
 beamLine(0,1.009,0,1.067,.111)
 animated('wellBucket',0,.848,0,()=>{
  post(0,0,.289,.019,-.342)
  tube(0,-.492,0,.097,.171,.129,oak,WO,9)
  for(const y of [-.472,-.361])tube(0,y,0,.123,.021,.124,iron,BL,9)
 })
 local(0,0,0,PI/2,()=>roof(.886,.986,1.025,.23,tile,TI,false))
 // Produce stall. The alternately dyed strips follow a curved canvas awning.
 local(2.816,0,-.035,-.793,()=>{
  for(const s of sides)for(const k of sides)post(.883*s,.41*k,k===1?.976:1.168)
  for(let j=0;j<9;j++){
   const p=(u,v)=>[(u-4.5)*.229,1.202-.211*v-.076*sin(v*PI),v*1.217-.558]
   const cloth=j%2?lime:team
   for(let k=0;k<5;k++)face(cloth,p(j,k/5),p(j+1,k/5),p(j+1,(k+1)/5),p(j,(k+1)/5),PL,.892,1.033)
   const A=p(j+.5,1)
   face(cloth,p(j,1),p(j+1,1),[A[0],.842,A[2]],null)
  }
  box(0,.117,.354,1.812,.267,.446,oak,WO)
  box(0,.36,.354,1.921,.067,.527,sawn,WO)
  for(let j=-2;j<3;j++){
   const x=j*.359
   box(x,.416,.355,.343,.066,.378,dark,WO)
   for(let i=0;i<8;i++)oval(x+(i%3-1)*.098,.524+rand()*.04,.251+Math.floor(i/3)*.094,.053,.065,.063,['#b1b94c','#aa231c','#ef8e2a','#71883d','#734261'][j+2],6,3)
  }
  barrel(-1.019,.318,.354)
  crate(.833,.745,.312)
 })
 // Open hay shed, pegged rafters, stacked firewood and a handcart.
 local(.081,0,3.479,-.18,()=>{
  for(const s of sides)for(const j of sides)post(s*.898,j*.422,1.112)
  for(let y of [.205,.55,.932])beamLine(0,y,-.418,1.903)
  local(0,0,0,PI/2,()=>roof(1.421,1.984,1.041,.445,straw,TH,false))
  for(const s of sides)beamWood([s*.892,.642,.421],[s*.462,1.059,.421],.069)
  for(let i=0;i<9;i++){
   const x=-.744+(i%3)*.163,y=.117+Math.floor(i/3)*.144
   beamWood([x,y,-.388],[x,y,.447],.151,dark)
   disc(x,y,.452,.077,sawn,8)
  }
  hay(.212,.087,.373);hay(.622,.141,.231)
  box(.189,.147,.797,.787,.214,.427,oak,WO)
  for(let j=0;j<3;j++)beamLine(.189,.337+j*.064,.976,.763,.044,sawn)
  disc(.19,.198,1.052,.196,dark,14);disc(.19,.198,1.054,.155,sawn,12)
  for(let j=0;j<5;j++)beamWood([.19,.198,1.072],[.19+.166*cos(j*1.257),.198+.166*sin(j*1.257),1.072],.024,dark)
 })
 for(const s of sides){
  const x=s*2.452,z=-s*2.376
  box(x,0,z,2.076,.042,2.055,'#805536',RU)
  for(let j=0;j<7;j++)box(x+(j-3)*.281,.033,z,.228,.027,1.967,'#986035',RU)
  for(let j=0;j<3;j++){
   const a=PI*.5*(j+(s<0?2:0))
   local(x+sin(a)*1.074,0,z+cos(a)*1.074,a,()=>{
    if(j===0)return
    for(const n of [-1,0,1])post(n*.992,0,.378,.051)
    for(const y of [.116,.261])beamLine(0,y,0,2.094,.051,sawn)
   })
  }
 }
 animated('grain',0,.046,0,()=>{
  for(const s of sides)for(let j=0;j<7;j++)for(let k=0;k<26;k++){
   const x=2.452*s+(j-3)*.282+.092*(rand()-.5),z=-2.376*s+.073*(k-12.5)
   const h=.347+.189*rand(),c=k%3?rye:straw
   for(let i=0;i<3;i++){
    const a=2.1*i+rand(),X=x+.131*cos(a),Z=z+.129*sin(a)
    face(i?'#b09a35':c,[x-.034,0,z-.023],[x+.036,0,z+.023],[X,h*.83,Z],null,BL,.461,1.034)
   }
   face(c,[x-.014,0,z],[x+.017,0,z],[x+.06,h,z],[x+.018,h,z],BL,.58,1.053)
   face('#ffe291',[x+.025,h-.122,z],[x+.075,h-.044,z+.031],[x+.042,h+.042,z],[x-.003,h-.048,z-.025])
  }
 })
 for(const [x,z] of [[-4.37,-.742],[-3.819,-1.69],[-1.171,-4.082],[1.121,-4.191],[4.173,.842],[1.674,4.036],[-4.12,1.64]])cypress(x,0,z,1.121+rand()*.944,.276)
 for(let j=0;j<4;j++)resident(g,j)
}
