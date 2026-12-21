// The yard, rig and foliage are authored in metres. Only the outer group
// is normalized for the same building scale as the grain field.
import * as T from 'three'

const {sin,cos,PI}=Math,turn=2*PI
const line=i=>(i-2.5)*1.13
const stop=i=>-1.22+i*1.14
const rows=[2,4,5,3,1,0]
const smooth=(a,b,x)=>{
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
const blend=(a,b,t)=>a+(b-a)*t
const browns=['#855337','#9b6442','#a4764c','#815135','#95603d']
const greens=['#678839','#86a644','#799646','#a7b855','#456b39']
const gold=['#eda645','#ffd271','#ffb54b','#f2bf59']
const wood='#9d6336',edge='#d49656',walnut='#643721',oil='#352f2a'
const linen='#fff3c8',shade='#ddc694',blouse='#4a9253',leaf='#296547',skin='#ffb87b'

// Shared, depth-tested glow. Two actual point lights per farm would make
// the cost of shading the entire village depend on its crop selection.
function lamplight(){
 const pixels=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const falloff=Math.max(0,1-Math.hypot(i%64-31.5,(i>>6)-31.5)/32)
  pixels.set([255,139,36,Math.round(255*falloff**2)],4*i)
 }
 const map=new T.DataTexture(pixels,64,64)
 map.colorSpace=T.SRGBColorSpace
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 return new T.SpriteMaterial({map,blending:T.AdditiveBlending,opacity:.57,depthWrite:false,transparent:true,toneMapped:false})
}

// One shared, deterministic terrain mesh. The crowns of the furrows have
// their own light, coarse clods and little broken edges against the turf.
function yard(g){
 const {face,local,box,tube,beam,animated,oval,rand,WO,BL}=g
 const pick=colors=>colors[Math.floor(rand()*colors.length)]
 const noise=r=>(rand()-.5)*r
 const grass=['#647338','#657b3a','#667837','#63753a']
 function tuft(x,z,h){
  for(let k=0;k<4;k++){
   const a=rand()*turn,r=h*(.18+rand()*.45)
   const X=x+noise(.14),Z=z+noise(.14)
   face(pick(greens),[X-.017,.015,Z-.012],[X+.017,.015,Z+.012],[X+sin(a)*r,.05+h*(.6+.5*rand()),Z+cos(a)*r],null,BL,.31,1.38)
  }
 }
 const floor=[]
 for(let i=0;i<=20;i++){
  const slice=[]
  for(let j=0;j<=18;j++){
   const dx=i/10-1,dz=j/9-1
   const x=dx*(3.74-.32*dz**6)+noise(.14),z=dz*(3.36-.19*dx**6)+noise(.12)
   const border=i===0||j===0||i===20||j===18
   slice.push([x,border?-.07:.05+noise(.018),z])
   if(border||rand()<.11)tuft(.95*x,.95*z,.13+rand()*.14)
   if(i&&j)face(pick(grass),floor[i-1][j-1],floor[i-1][j],slice[j],slice[j-1],BL,.85,.98)
  }
  floor.push(slice)
 }
 for(let r=0;r<6;r++){
  const x=line(r)
  let prev
  for(let j=0;j<=34;j++){
   const t=j/34,z=-1.91+t*4.83,edge=smooth(0,.1,t)*smooth(1,.9,t)
   const width=.395+noise(.052),points=[]
   for(let i=0;i<=8;i++){
    const a=PI*i/8
    points.push([x+cos(a)*width*(.72+.28*edge)+noise(.035),.039+(.187+noise(.044))*sin(a)**1.4*edge,z+noise(.062)])
    if(i&&prev){
     const shade=.48+.68*sin(a)
     face(pick(browns),prev[i-1],prev[i],points[i],points[i-1],BL,shade,shade+.12)
    }
   }
   prev=points
  }
  for(let j=0;j<93;j++){
   const x1=noise(.91),z=-1.82+rand()*4.67
   const y=.046+.17*Math.max(0,1-(x1/.36)**2)*smooth(-1.88,-1.38,z)*smooth(2.84,2.42,z)
   const d=.016+rand()**2*.049
   oval(x+x1,y,z,d,d*.73,d*(.7+rand()*.55),j%13?pick(browns):'#d6b883',5,2)
  }
  for(let j=0;j<17;j++)tuft(x+(j%2?1:-1)*(.4+rand()*.14),noise(4.5)+.46,.06+rand()*.095)
 }
 function crate(x,z,tilt,filled){
  local(x,0,z,tilt,()=>{
   box(0,.051,0,.61,.038,.49,walnut,WO)
   for(let side of [-1,1]){
    for(let d of [-1,1])box(side*.29,.086,d*.23,.047,.39,.048,edge,WO)
    for(let k=0;k<3;k++){
     box(0,.091+k*.123,side*.26,.635,.109,.032,k===2?'#b47a45':wood,WO)
     box(side*.32,.091+k*.123,0,.033,.109,.54,k===1?'#864728':wood,WO)
    }
    for(let d of [-1,1])box(side*.264,.37,d*.282,.015,.017,.007,oil)
   }
   if(filled)for(let k=0;k<12;k++)oval(noise(.44),.38+rand()*.065,noise(.34),.073,.054,.084,pick(gold),6,3)
  })
 }
 const glow=lamplight()
 for(const x of [-1.83,1.39]){
  const z=-2.65
  for(let s of [-1,1]){
   for(let d of [-1,1])box(x+s*1.015,-.056,z+d*.291,.111,.91,.111,walnut,WO)
   box(x,.664,z+s*.294,2.21,.117,.086,wood,WO)
   beam([x+s*1.015,.29,z+.292],[x+s*.745,.738,z+.292],.083,wood,.068,WO)
   box(x+s*1.02,.683,z,.089,.111,.64,wood,WO)
  }
  for(let j=0;j<5;j++){
   const Z=z+(j-2)*.173
   box(x,.773+noise(.006),Z,2.39+noise(.035),.096,.167,['#bc8958','#a96f43','#c09366','#ca9766','#a57044'][j],WO)
   for(let s of [-1,1])tube(x+s*1.02,.869,Z,.017,.007,.015,oil,BL,5)
  }
  for(let s of [-1,1])crate(x+.443*s,z+.085,s*.061,false)
  crate(x+1.395,z+.19,.12,x>0)
  const X=x+.832,Z=z-.103
  tube(X,.871,Z,.133,.044,.135,oil,BL,8)
  tube(X,.91,Z,.114,.034,.101,edge,BL,8)
  for(let k=0;k<4;k++){
   const a=PI*.5*k+PI/4
   box(X+cos(a)*.097,.933,Z+sin(a)*.097,.019,.233,.019,oil)
  }
  tube(X,1.142,Z,.137,.039,.127,walnut,BL,8)
  tube(X,1.18,Z,.131,.079,.049,oil,BL,8)
  tube(X,1.253,Z,.022,.03,.021,edge)
  for(let k=0;k<8;k++){
   const pt=i=>[X+.062*cos(PI*i/8),1.275+.071*sin(PI*i/8),Z]
   beam(pt(k),pt(k+1),.012,oil)
  }
  const light=animated('lamp',X,1.045,Z,()=>{
   tube(0,-.106,0,.09,.211,.09,'#ffb132',BL,6)
   oval(0,0,0,.093,.092,.093,'#fff2a1',7,4)
  })
  const halo=new T.Sprite(glow)
  halo.position.y=.044
  halo.scale.setScalar(1.13)
  light.add(halo)
 }
}

// A radial crown of curled compound leaves, central veins, stems and tiny
// violet potato flowers. All 24 bushes share one set of vertex buffers.
function potatoPlant({animated,local,face,beam,oval,rand,BL}){
 return animated('haulm',0,0,0,()=>{
  for(let i=0;i<10;i++){
   const a=i*2.4,r=i<6?.375+rand()*.102:.25+rand()*.086,h=i<6?.22+rand()*.113:.37+rand()*.113
   const c=greens[i%greens.length]
   local(0,0,0,a,()=>{
    beam([0,-.06,0],[0,h*.88,r*.48],.016,'#779039')
    function blade(x,y,z,phi,L,w,lift){
     local(x,y,z,phi,()=>{
      const pt=(t,s)=>[s*w*sin(PI*t)**.66,L*(lift*t+.18*sin(PI*t)-.085*t**4)-Math.abs(s)*.022,L*t]
      for(let j=0;j<4;j++){
       const t=j*.25,T=t+.25
       for(let s of [-1,1])face(c,pt(t,0),pt(T,0),pt(T,s),pt(t,s),BL,.74+.21*t+.1*s,1.17+.12*s)
      }
      beam([0,.007,0],[0,.007+L*(lift*.49+.18),L*.51],.008,'#aec55a')
     })
    }
    blade(0,h*.83,r*.39,0,r*.66,.099,.12)
    for(const s of [-1,1])blade(0,h*.63,r*.29,s*.995,r*.55,.071,.38)
   })
  }
  for(let j=0;j<3;j++){
   const x=sin(j*3.94)*.117,z=cos(j*3.94)*.12,y=.448+.05*cos(j*3.94)
   beam([0,.17,0],[x,y,z],.011,'#90ab4e')
   for(let k=0;k<5;k++)local(x,y,z,k*turn/5,()=>face('#e1b4f7',[0,0,0],[-.022,.025,.023],[0,.032,.054],[.022,.025,.023]))
   oval(x,y+.018,z,.017,.022,.017,'#ffc635',5,2)
  }
 })
}

export function potatoField(group,g){
 yard(g)
 g.finish('masonry')
 const plant=potatoPlant(g)
 const plants=new T.Group()
 plants.name='potatoRows'
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const m=i||j?plant.clone():plant
  m.position.set(line(i),.212,stop(j))
  m.rotation.y=g.rand()*turn
  plants.add(m)
 }
 group.add(plants)
 const farmer=new T.Group()
 farmer.name='farmer'
 configureFarmer(g,farmer)
 group.add(farmer)
}
export function potatoAnimation(group){
 const farmer=group.userData.farmer=group.getObjectByName('farmer')
 const plants=group.userData.plants=group.getObjectByName('potatoRows')
 const lights=group.children.filter(m=>m.name==='lamp')
 const pose=animateFarmer(farmer)
 return (now,wind,start,winter)=>{
  const t=Math.max(0,now-start)%72,row=Math.floor(t/12),phase=t%12
  const current=rows[row],next=rows[(row+1)%6],ahead=rows[(row+2)%6]
  farmer.visible=plants.visible=!winter&&!group.userData.frame
  for(let i=0;i<2;i++)lights[i].scale.y=.995+.032*sin(8.7*now+i)+.021*sin(14*now+i)
  if(!farmer.visible)return
  for(let i=0;i<24;i++){
   const m=plants.children[i],r=i>>2,j=i%4
   // A scattering of tender shoots on the next ridge grows into a full
   // canopy just as the picker reaches the end of the current one.
   const sprout=j%2?.28:.59
   const size=r===current?1-smooth(.4,.68,phase-j*2.4)
    :r===next?blend(sprout,1,smooth(6.5+.55*j,10.05+.47*j,phase))
    :r===ahead?sprout*smooth(7.5+.55*j,11.9,phase):0
   m.visible=size>.018
   if(m.visible){
    const scale=size*(.95+.07*cos(i*3.47))
    m.scale.set(scale,scale*size,scale)
    m.rotation.z=.074*wind*sin(now*2.44+i)
    m.rotation.x=.067*wind*cos(now*3.82+i)
   }
  }
  pose(t,current,next,phase)
 }
}

// A small articulated rig built from the same material library as the rest
// of the settlement. Choose a level crate and two independently moving hands.
function configureFarmer(g,farmer){
 const {face,box,tube,beam,animated,oval,WO,BL}=g
 function part(name,fn,parent=farmer){
  const m=animated(name,0,0,0,fn)
  parent.add(m)
  return m
 }
 // Cloth profiles have radii in x,z and an optional longitudinal pleat.
 function seam(c,y,Y,r,R,d,D,pleat=0,N=16){
  function pt(i,h,x,z){
   const a=turn*i/N,k=1+pleat*cos(a*8)
   return [sin(a)*x*k,h,cos(a)*z*k]
  }
  for(let i=0;i<N;i++)face(c,pt(i,y,r,d),pt(i+1,y,r,d),pt(i+1,Y,R,D),pt(i,Y,R,D),BL,.84,1.05)
 }
 part('skirt',()=>{
  seam(shade,.085,.109,.274,.273,.245,.244,.065,32)
  seam(leaf,.109,.131,.274,.272,.245,.243,.065,32)
  seam(linen,.131,.165,.271,.266,.241,.240,.065,32)
  seam('#b99354',.165,.178,.267,.265,.241,.237,.065,32)
  seam(linen,.178,.497,.265,.198,.237,.159,.06,32)
  seam(linen,.497,.713,.198,.139,.159,.119,.06,32)
  // Two split side panels leave the pale pleated apron visible at front.
  for(let sign of [-1,1]){
   const pt=(a,y,r,z)=>[sign*sin(a)*r,y,cos(a)*z]
   for(let i=0;i<9;i++){
    const a=.91+i*.221,b=a+.221
    face(i%2?leaf:blouse,pt(a,.265,.276,.239),pt(b,.265,.276,.239),pt(b,.706,.157,.129),pt(a,.706,.157,.129))
    face('#f4be5c',pt(a,.255,.277,.24),pt(b,.255,.277,.24),pt(b,.272,.277,.24),pt(a,.272,.277,.24))
   }
  }
 })
 for(let sign of [-1,1]){
  part('boot'+sign,()=>{
   oval(0,.068,.018,.062,.063,.133,walnut,8,4)
   tube(0,.073,-.015,.057,.146,.069,'#653d2c',BL,7)
   oval(0,.03,.021,.065,.028,.137,'#392622',8,3)
  })
 }
 const body=part('bodice',()=>{
  seam(leaf,-.028,.105,.148,.135,.128,.116,.018)
  seam(blouse,.105,.266,.135,.174,.116,.146,.018)
  seam(blouse,.266,.344,.174,.167,.146,.105)
  seam(leaf,.344,.381,.167,.082,.105,.068)
  seam(walnut,-.007,.043,.156,.141,.135,.129)
  box(0,.001,.137,.064,.04,.019,'#ebaf4f')
  box(0,.011,.147,.039,.018,.005,walnut)
  for(const s of [-1,1]){
   beam([s*.042,.052,.125],[s*.075,.265,.138],.019,leaf)
   for(let j=0;j<4;j++)beam([s*.049,.072+j*.04,.129+j*.005],[-s*.052,.101+j*.04,.132+j*.005],.009,'#d9b469')
   face(linen,[0,.236,.153],[s*.141,.344,.085],[s*.069,.391,.046],[0,.365,.071])
   oval(s*.168,.312,0,.066,.071,.089,blouse,8,4)
  }
  oval(0,.247,.155,.026,.026,.01,'#f2b946',7,3)
  tube(0,.35,0,.067,.117,.059,skin,BL,10)
 })
 const hair='#894127'
 const head=part('coif',()=>{
  oval(0,0,.012,.123,.149,.124,skin,14,9)
  oval(0,-.045,.047,.097,.097,.095,skin,12,6)
  oval(0,.025,-.054,.151,.164,.135,linen,14,7)
  oval(0,-.027,-.139,.115,.084,.085,shade,9,5)
  for(let s of [-1,1]){
   oval(s*.123,.014,-.001,.032,.118,.074,linen,9,6)
   oval(s*.096,.045,.066,.027,.077,.034,hair,8,4,.4)
   oval(s*.062,.086,.084,.068,.039,.043,hair,9,4,-.14)
   oval(s*.045,.002,.131,.019,.012,.007,'#482920',7,4)
   oval(s*.044,.006,.136,.004,.004,.004,linen,5,3)
   beam([s*.023,.029,.139],[s*.067,.033,.119],.009,walnut)
   oval(s*.119,-.052,.049,.015,.017,.015,'#ffc549',6,3)
   face(linen,[s*.065,-.038,-.135],[s*.003,-.063,-.183],[s*.064,-.237,-.177],[s*.108,-.209,-.156])
   beam([s*.104,-.041,.019],[s*.037,-.141,.088],.016,shade)
  }
  oval(0,.137,.019,.131,.061,.118,'#fff6d8',14,6,-.23)
  oval(0,-.023,.139,.018,.034,.023,skin,7,5,-.35)
  oval(0,-.067,.135,.032,.008,.009,'#a74e3f',7,3)
 },body)
 head.position.set(0,.505,.017)
 for(const s of [-1,1]){
  part('sleeve'+s,()=>{
   tube(0,0,0,.061,.42,.073,blouse)
   tube(0,.42,0,.073,.39,.065,blouse)
   tube(0,.81,0,.067,.065,.067,edge)
   tube(0,.875,0,.066,.125,.061,leaf)
  })
  part('cuff'+s,()=>{
   tube(0,-.125,0,.046,.16,.063,linen)
   tube(0,.035,0,.063,.16,.06,shade)
   tube(0,.195,0,.056,.084,.058,linen)
   tube(0,.279,0,.046,.675,.029,skin)
  })
  part('hand'+s,()=>{
   oval(0,0,0,.041,.048,.045,skin,7,5)
   oval(-s*.033,.008,.014,.019,.028,.024,skin,6,3)
  })
 }
 part('trug',()=>{
  box(0,-.222,0,.368,.035,.356,walnut,WO)
  for(const s of [-1,1]){
   for(const a of [-1,1])box(s*.174,-.218,a*.163,.029,.226,.03,edge,WO)
   for(let j=0;j<3;j++){
    box(0,-.197+j*.072,s*.191,.436,.062,.028,j===2?edge:wood,WO)
    box(s*.202,-.197+j*.072,0,.031,.062,.358,j===2?edge:wood,WO)
   }
   for(const a of [-1,1])box(s*.166,-.044,a*.208,.018,.017,.009,oil)
   beam([s*.189,-.028,0],[s*.12,.111,0],.024,walnut)
  }
  box(0,.096,0,.27,.03,.029,wood,WO)
  for(let i=0;i<5;i++)oval(.12*sin(i*2.39),-.157,.094*cos(i*2.39),.057,.05,.068,gold[i%4],7,4)
 })
 for(let i=0;i<4;i++)part('gathered'+i,()=>{
  const x=i%2?.084:-.084,z=i<2?-.08:.08
  oval(x,-.068,z,.081,.064,.068,gold[i],8,5,.34)
  oval(x*.61,-.033,z*.38,.053,.051,.056,gold[(i+2)%4],7,4)
 },farmer.getObjectByName('trug'))
 part('tuber',()=>{
  oval(0,0,0,.07,.058,.081,gold[1],9,5,.3)
  oval(-.03,.026,.067,.01,.009,.009,wood,5,3)
 })
}

function animateFarmer(farmer){
 const node=name=>farmer.getObjectByName(name)
 const body=node('bodice'),head=node('coif'),skirt=node('skirt')
 const crate=node('trug'),tuber=node('tuber'),full=Array.from({length:4},(_,j)=>node('gathered'+j))
 const up=new T.Vector3(0,1,0),direction=new T.Vector3()
 function align(m,a,b){
  direction.subVectors(b,a)
  m.position.copy(a);m.scale.y=direction.length()
  m.quaternion.setFromUnitVectors(up,direction.normalize())
 }
 // Analytic elbow bend. The shoulder turns with the torso while the
 // supporting hand follows the handle and keeps the loaded crate upright.
 const arms=[-1,1].map(s=>{
  const shoulder=new T.Vector3(),elbow=new T.Vector3(),pole=new T.Vector3()
  const upper=node('sleeve'+s),lower=node('cuff'+s),hand=node('hand'+s),boot=node('boot'+s)
  return {s,boot,hand:hand.position,solve(){
   shoulder.set(.177*s,.315,.014).applyQuaternion(body.quaternion).add(body.position)
   const len=direction.subVectors(hand.position,shoulder).length()
   direction.normalize()
   pole.set(s*.35,-.65,-1)
   pole.addScaledVector(direction,-pole.dot(direction)).normalize()
   elbow.lerpVectors(shoulder,hand.position,.5).addScaledVector(pole,Math.sqrt(Math.max(.0005,.0625-len*len*.25)))
   align(upper,shoulder,elbow)
   align(lower,elbow,hand.position)
  }}
 })
 return (t,current,next,phase)=>{
  const j=Math.min(3,Math.floor(phase/2.4)),local=phase-j*2.4
  const bend=smooth(-.04,.39,local)*(1-smooth(.57,1.17,local))
  const carry=smooth(.55,1.1,local),release=smooth(1.11,1.46,local)
  const step=smooth(1.43,2.38,local)
  const walkHome=phase>=8.79,across=smooth(8.95,11.86,phase)
  const cx=line(current),nx=line(next)
  const stepZ=j===3?stop(3):blend(stop(j),stop(j+1),step)
  const travel=walkHome?across:step
  const speed=sin(PI*travel),stride=walkHome?5*across:step
  const swing=sin(turn*stride)*speed,bounce=Math.abs(sin(turn*stride))*speed
  const yaw=.73
  const turnOut=smooth(8.8,9.43,phase)-smooth(11.57,12,phase)
  const yawHome=Math.atan2(nx-cx,-3.42)
  const a=walkHome?blend(yaw,yawHome,turnOut):yaw*(1-.98*speed)
  farmer.position.set(blend(cx,nx,across)-.47,.066+.024*bounce,blend(stepZ,stop(0),across)-.29)
  farmer.rotation.y=a+.052*swing
  const hip=.692-.127*bend+.006*sin(t*turn/3.6)
  body.position.set(.03*swing,hip,-.108*bend)
  body.rotation.set(.053+1.062*bend+.093*speed,-.135*bend+.18*(carry-release),-.045*swing-.086*bend)
  head.rotation.x=.113-.308*bend+.183*(carry-release)
  head.rotation.y=.091*sin(2.42*t)-.272*(carry-release)
  skirt.scale.y=hip/.692
  skirt.position.z=-.064*bend
  skirt.rotation.z=-.031*swing
  skirt.rotation.y=.089*swing
  crate.position.set(-.285-.059*bend,.731-.144*bend+.024*swing,.196+.096*bend-.057*swing)
  crate.rotation.set(.055*swing,-.084+.062*swing,.04*swing)
  arms[0].hand.set(0,.12,0).applyQuaternion(crate.quaternion).add(crate.position)
  const offer=carry-release
  arms[1].hand.set(.23-.111*bend-.417*offer,.677-.36*bend+.239*offer,.212+.349*bend+.083*offer+.124*speed)
  for(const arm of arms){
   arm.solve()
   arm.boot.position.set(arm.s*.094,.049*Math.max(0,arm.s*cos(turn*stride))*speed,arm.s*(.193*swing+.063*bend))
  }
  tuber.visible=local>.465&&local<1.225
  tuber.position.copy(arms[1].hand)
  tuber.position.y-=.051+.068*smooth(1.08,1.225,local)
  tuber.position.x-=.036
  for(let i=0;i<4;i++)full[i].visible=phase>=i*2.4+1.21&&phase<11.68
 }
}
