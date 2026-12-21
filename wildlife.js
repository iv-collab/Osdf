import * as T from 'three'
import {wildlifeScale} from './scale.js'

// One indexed mesh per animal. Joint ranges let the field model animate with
// a single draw and keep the same pose available to the canvas renderer.
const {sin,cos,PI,max,min,abs,sqrt}=Math,tau=PI*2,sides=[-1,1]
export function animal(species,id=0,showcase=false){
 const deer=species==='deer',buck=deer&&id%2===0,ram=!deer&&id%2===0,hi=!!showcase
 let seed=(id|0)*983+2177
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const hue=rnd(),phase=tau*rnd(),V=(...v)=>new T.Vector3(...v)
 const cream=0xf6e6c6,dark=0x34211c,nose=0x221b1d,jet=0x100d0b,sand=0xdfae77,
   red=hue<.35?0xac5627:hue<.66?0xb3642e:0x9d5429,umber=0x773c1e,
   fleece=hue<.24?0xeed6aa:hue<.68?0xf9eed6:0xf6e3c1,
   mask=hue<.52?0x594139:0x735145,coat=deer?red:fleece,
   eye=0x6a371c,rose=deer?0xc57959:0xca8374
 const world=new T.Group(),rig=new T.Group(),joints=[],pos=[],col=[],ix=[]
 world.name=deer?buck?'Stag':'Doe':ram?'Ram':'Ewe'
 function part(parent,name,x=0,y=0,z=0){
  const bone=new T.Group();bone.name=name;bone.position.set(x,y,z);parent.add(bone)
  joints.push({bone,start:pos.length})
  return bone
 }
 const colors=new Map()
 function color(c){
  if(c.isColor)return c
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c)
 }
 const mix=(c,d,t)=>color(c).clone().lerp(color(d),max(0,min(1,t)))
 function point(x,y,z,c,l=1){
  const a=color(c)
  pos.push(x,y,z);col.push(a.r*l,a.g*l,a.b*l)
 }
 function surface(n,h,fn,wrap=true){
  const start=pos.length/3,m=wrap?n:n+1
  for(let j=0;j<=h;j++)for(let i=0;i<m;i++){
   fn(tau*i/n,j/h,j,i)
   if(!j||!i&&!wrap)continue
   const d=start+j*m+i,c=i?d-1:d+m-1
   ix.push(c-m,d-m,d,c-m,d,c)
  }
 }
 function ball(x,y,z,rx,ry,rz,c,n=hi?11:6,h=hi?7:4,slant=0){
  surface(n,h,(a,t)=>{
   const u=PI*(t-.5),r=cos(u),k=sin(u)
   point(x+rx*sin(a)*r,y+ry*k+slant*cos(a)*r,z+rz*cos(a)*r,c,.83+.17*k)
  })
 }
 // A lengthwise loft with a continuous countershaded belly.
 function body(rows,c,n=hi?32:10,belly=cream,edge=.82){
  surface(n,rows.length-1,(a,f,j)=>{
   const [z,y,w,h,light=1]=rows[rows.length-1-j],top=cos(a),k=max(0,(-top-edge)/(1-edge))
   const fur=deer?.008*sin(a*12+j):.043*sin(12*a+j*2)+.035*cos(7*a+j*4)
   if(rows===bodyRows&&deer){
    // Longer guard hairs along the spine. The cinnamon saddle grades into a
    // pale haunch and a narrow, warm flank stripe above the cream underside.
    const saddle=max(0,(top-.62)/.38),fawn=max(0,1-abs(top+.39)*6)
    const hide=mix(mix(c,0x522917,saddle*(buck?.76:.53)),0xd68c4e,fawn*.38)
    const grain=1+.035*sin(132*a+31*z)+.039*sin(88*a-52*z)
    point(sin(a)*w*(1+fur),y+top*h*(1+fur),z,mix(hide,belly,k*.92),light*grain*(.95+.13*top+fur))
    return
   }
   point(sin(a)*w*(1+fur),y+top*h*(1+fur),z,mix(c,belly,k*.72),light*(.94+.08*top+fur))
  })
 }
 // Vertical profile for neck, shoulder, hock and fetlock.
 function column(rows,c,n=hi?16:6,throat=null){
  surface(n,rows.length-1,(a,f,j)=>{
   const [y,z,w,d,k=1]=rows[j]
   point(sin(a)*w,y,z+cos(a)*d,throat?mix(c,throat,(cos(a)-.61)*2):c,k)
  })
 }
 function twig(points,c,end=c,n=hi?9:4){
  const u=V(),v=V(),axis=V(),right=V(1,0,0),front=V(0,0,1)
  surface(n,points.length-1,(a,t,j,i)=>{
   const p=points[j]
   if(!i){
    axis.fromArray(points[min(points.length-1,j+1)]).sub(u.fromArray(points[max(0,j-1)])).normalize()
    u.crossVectors(axis,abs(axis.z)>.94?right:front).normalize()
    v.crossVectors(u,axis)
   }
   const x=p[3]*sin(a),z=p[3]*cos(a)
   point(p[0]+u.x*x+v.x*z,p[1]+u.y*x+v.y*z,p[2]+u.z*x+v.z*z,mix(c,end,t),.86+.14*cos(a*3))
  })
 }
 function wool(x,y,z,w,h,d){
  const tint=mix(fleece,0xc0a37a,.16*rnd()),p=rnd()*tau
  surface(hi?11:6,hi?8:4,(a,t)=>{
   const b=(t-.5)*PI,swirl=4*a+p+sin(b*3)*1.75+2*b
   const f=1+.112*sin(swirl)*cos(b)+.065*sin(8*b+p)+.039*sin(5*a-b+p)
   a+=.29*sin(b*3+p)
   point(x+w*cos(b)*sin(a)*f,y+h*sin(b)*f,z+d*cos(b)*cos(a)*f,tint,(.83+.17*sin(b))*(.94+.113*cos(swirl)+.061*sin(7*b+p)))
  })
 }
 const torso=part(rig,'Torso')
 const hip=deer?.94:.596,baseY=deer?1.035:.696
 const bodyRows=deer?[
 [-.77,1.077,.026,.067,.75],[-.72,1.054,.151,.208,.85],[-.59,1.057,.235,.293],
 [-.45,1.048,.249,.29],[-.25,1.032,.225,.264],[-.06,1.015,.247,.277],
 [.17,.994,.266,.312],[.36,1.008,.263,.336],[.49,1.036,.233,.31],[.59,1.022,.135,.234],[.636,1.02,.04,.113]
 ]:[[-.682,.702,.03,.075],[-.63,.694,.203,.283],[-.492,.702,.312,.35],
 [-.33,.68,.362,.377],[-.089,.68,.381,.39],[.141,.674,.38,.379],[.369,.68,.33,.365],[.501,.706,.249,.306],[.59,.712,.11,.216]]
 body(bodyRows,coat,hi?76:24,cream,deer?.45:.7)
 if(!deer){
  // Fleece follows the rib cage, opening around the legs and brisket.
  const rings=hi?12:6,n=hi?17:9
  for(let j=0;j<rings;j++)for(let i=0;i<n;i++){
   const k=j/(rings-1),a=((i+.5*(j%2))/n-.5)*4.85
   const z=-.57+1.01*k+.045*(rnd()-.5),w=.206+.125*sin(k*PI),
    radius=(hi?.074:.12)+.037*rnd()
   wool(w*sin(a),.684+(.271+.061*sin(k*PI))*cos(a),z,radius*1.09,radius*1.07,radius*1.19)
   if(hi&&j>0&&j<rings-1&&rnd()<.63){
    const l=.026+.021*rnd(),rise=radius*.89
    wool((w+rise)*sin(a),.684+(.271+.061*sin(k*PI)+rise)*cos(a),z+.023,l,l,l*1.14)
   }
  }
  for(const z of [-.57,.452])for(let i=0;i<5;i++){
   const a=tau*i/5;wool(.153*sin(a),.688+.17*cos(a),z,.123,.14,.123)
  }
 }else{
  // Paint irregular markings and tapered hairs tangent to the animal's
  // flank. They stay flush against the loft instead of protruding as beads.
  function hide(row,t,a,side,d){
    const r=bodyRows[row],s=bodyRows[row+1]
    const z=r[0]+(s[0]-r[0])*t,w=r[2]+(s[2]-r[2])*t
    const h=r[3]+(s[3]-r[3])*t,y=r[1]+(s[1]-r[1])*t
    const A=a*side
    const u=1+.008*((1-t)*sin(A*12+bodyRows.length-row-1)+t*sin(A*12+bodyRows.length-row-2))
    return [sin(A)*(w*u+d),y+cos(A)*(h*u+d),z]
  }
  for(const k of sides){
   for(let j=0;j<(hi?45:16);j++){
    const row=1+Math.floor(rnd()*(bodyRows.length-4)),t=.19+.62*rnd()
    const a=1.28-.68*rnd(),d=.011+rnd()*.016
    const tone=mix(0xd99860,cream,rnd()*(buck?.65:1))
    surface(hi?9:5,1,(angle,f)=>{
      const dz=d*f*cos(angle)/(bodyRows[row+1][0]-bodyRows[row][0])
      point(...hide(row,t+dz,a+d*2.7*f*sin(angle),k,hi?.0016:.0038),tone)
    })
   }
   for(let j=0;j<(hi?1500:90);j++){
    const row=1+Math.floor(rnd()*(bodyRows.length-3)),t=.13+.77*rnd(),a=.22+1.98*rnd()
    const h=.003+.011*rnd(),l=.09+.16*rnd(),tone=mix(0x632f19,0xe39752,rnd())
    const offset=hi?.0014:.003
    const index=pos.length/3
    for(const [u,v] of [[t,a-h],[t,a+h],[t-l,a+h*2.9]])point(...hide(row,u,v,k,offset),tone)
    ix.push(index,index+1,index+2)
   }
   ball(k*.092,1.061,-.698,.088,.163,.052,cream)
  }
 }
 const tail=part(torso,'Tail',0,deer?1.217:.874,deer?-.68:-.55)
 twig([[0,0,0,.048],[0,-.071,-.105,.073],[0,-.166,-.146,.053],[0,-.22,-.167,.002]],deer?umber:fleece,cream,hi?13:6)
 if(deer)ball(0,-.126,-.094,.069,.056,.073,cream,hi?12:6,hi?7:4,.054)
 const legs=[]
 const len=deer?.465:.298,ankle=deer?.073:.059
 for(const end of sides)for(const side of sides){
  const front=end>0,leg=part(torso,'Upper leg',side*(deer?.159:.195),hip,
    deer?(front?.418:-.526):front?.344:-.403)
  const colour=deer?red:mask
  if(deer){
   column(front?[[-len,0,.049,.048],[-.34,-.021,.052,.059],[-.23,-.032,.068,.084],[-.109,-.06,.096,.132],[.061,-.023,.113,.132],[.208,-.02,.052,.081],[.245,0,.004,.008]]:
   [[-len,0,.048,.057,.79],[-.368,.038,.058,.081],[-.246,.092,.095,.134],[-.122,.086,.128,.176],[.056,.022,.121,.19],[.24,0,.087,.11],[.314,.01,.004,.013]],red,hi?16:7)
  }else{
   column([[-len,0,.049,.055],[-.21,0,.066,.059],[-.081,0,.07,.07],[.1,0,.06,.065]],mask)
   ball(0,-.053,0,.113,.188,.128,fleece)
  }
  const lower=part(leg,'Cannon',0,-len,0)
  column([[-len,0,.031,.034,.75],[-len+.058,-.023,.036,.048],[-len*.44,-.018,.027,.039],[-.07,0,.035,.038],[0,-.005,.046,.054],[.053,-.007,.014,.017]],deer?0xb36a40:colour,hi?12:5,deer?sand:null)
  const hoof=part(lower,'Hoof',0,-len,0)
  column([[-ankle,.026,.052,.071],[-ankle+.025,.018,.049,.065],[.007,.002,.033,.036],[.021,0,.02,.025]],dark,hi?12:6)
  // Split toes, horn rim and dewclaws behind each fetlock.
  for(const k of sides){
   ball(k*.024,-ankle+.021,.071,.025,.02,.041,0x352523,hi?10:5,hi?6:3,-.004)
   ball(k*.025,.016,-.031,.012,.02,.014,0x4a3026,hi?8:4,hi?5:3)
  }
  legs.push({leg,lower,hoof,side,end})
 }
 const anchorY=deer?1.01:.741,neckH=deer?.636:.249,neckZ=deer?.36:.313
 let bell
 const neck=part(torso,'Neck',0,anchorY,deer?.439:.375)
 if(deer){
  column([[-.09,0,.183,.126,.8],[.058,.061,.215,.215],[.203,.138,.189,.198],[.346,.222,.145,.173],[.502,.297,.126,.151],[.609,.36,.13,.149],[.686,.366,.076,.084]],buck?0x81401e:0x9e542d,hi?28:10,sand)
  for(let j=0;j<(hi?45:9);j++){
   const t=rnd(),x=(rnd()-.5)*.181,y=.187+.367*t,z=.355+.112*t-.49*abs(x)
   twig([[x,y,z,.023],[x,y-.053,z+.022,.026],[x,y-.116,z+.009,.002]],0xba7647,j%2?sand:0xb77545,3)
  }
 }else{
  ball(0,.085,.148,.213,.231,.26,fleece)
  for(let i=0;i<(hi?12:6);i++){
   const a=tau*i/(hi?12:6)
   wool(.168*sin(a),.106-.115*cos(a),.173+.117*cos(a),.108,.118,.099)
  }
  // Leather collar and a riveted brass bell.
  surface(hi?22:14,1,(a,t)=>point(.196*sin(a),.16-.155*cos(a)+.045*t,.23+.126*cos(a)+.03*t,dark))
  bell=part(neck,'Bell',0,-.002,.412)
  column([[-.147,0,.063,.058,.55],[-.14,0,.065,.057],[-.127,0,.059,.051],[-.112,0,.053,.05,.79],[-.101,0,.047,.045],[-.056,0,.037,.036],[-.036,0,.031,.029],[.002,0,.01,.01]],0xe9a945,hi?18:9)
  ball(0,-.153,0,.022,.028,.022,0x6f3a18)
  column([[-.132,0,.065,.057],[-.124,0,.061,.055]],0xffdb79,hi?18:9)
 }
 const head=part(neck,'Skull',0,neckH,neckZ)
 const face=deer?0xa66031:mask
 body(deer?[[-.149,.028,.03,.045],[-.111,.041,.117,.127],[-.032,.039,.159,.165],[.066,.028,.154,.155],[.136,-.007,.131,.126],[.216,-.057,.094,.1],[.312,-.11,.079,.077],[.388,-.138,.061,.062],[.402,-.144,.034,.034]]:
 [[-.154,.015,.045,.073],[-.114,.013,.147,.147],[-.02,.013,.181,.177],[.095,-.005,.166,.166],[.163,-.043,.134,.137],[.234,-.107,.11,.106],[.308,-.15,.079,.069],[.336,-.163,.044,.049]],face,hi?32:11,deer?cream:0xac8875,.52)
 const tip=deer?.393:.321,dy=deer?-.124:-.143
 const jaw=part(head,'Jaw',0,dy-.033,tip-.139)
 ball(0,-.013,.081,deer?.081:.095,.057,.102,deer?cream:0xba9082)
 for(let k of sides)twig([[k*.018,-.024,.175,.006],[k*.051,-.028,.156,.006],[k*.081,-.03,.069,.002]],dark)
 part(head,'Muzzle')
 ball(0,dy,tip,.074,.044,.046,nose)
 const eyes=[]
 for(let k of sides){
  const ex=deer?.132:.148,ey=deer?.052:.021,ez=.092
  ball(k*ex,ey-.014,ez,.029,.053,.077,deer?0xf3cb98:0xac8c6b,hi?13:6,hi?7:3,-.017)
  const lid=part(head,'Eyelid',0,ey,0)
  eyes.push(lid)
  ball(k*(ex+.014),0,ez,.029,.039,.056,dark)
  ball(k*(ex+.026),.001,ez+.012,.022,.027,.04,jet)
  if(hi){
   ball(k*(ex+.032),0,ez+.024,.017,.024,.025,eye)
   ball(k*(ex+.04),0,ez+.029,.012,.014,.021,jet)
  }
  ball(k*(ex+.045),.012,ez+.042,.008,.009,.009,0xfffcf8,hi?8:4,hi?4:2)
  part(head,'Cheek')
  ball(k*.038,dy+.009,tip+.034,.019,.011,.01,jet)
  if(deer)twig([[k*.061,.103,.155,.01],[k*.117,.102,.116,.017],[k*.157,.08,.021,.005]],0xce8f5b,sand)
  else twig([[k*.073,.102,.136,.011],[k*.119,.081,.127,.013],[k*.167,.066,.081,.003]],0x684334,0xbc8e65)
  if(hi)for(let j=0;j<14;j++){
   const h=tip-.026-.055*rnd(),x=.042+.013*rnd()
   twig([[k*x,dy-.011,h,.002],[k*(x+.059),dy-.041,h+.041,.0004]],0x7f4e3b,cream,3)
  }
 }
 if(!deer){
  for(let j=0;j<(hi?22:7);j++){
   const a=j*2.39,b=sqrt(rnd())
   wool(.138*cos(a)*b,.155+.05*(1-b),.122*sin(a)*b,.078,.073,.076)
  }
 }
 if(ram)for(const k of sides){
  // Ridged spiral horns wrap around the cheek, with a pale growing tip.
  const stations=hi?86:39
  surface(hi?16:8,stations,(a,t)=>{
   const u=5.1*t,r=.154-.082*t,x=.111+.172*t+.043*sin(PI*t)
   const ridge=.89+.091*cos(2*PI*t*(hi?18:9))
   const w=(.065*(1-t)**.68+.005)*ridge
   point(k*(x+w*sin(a)),.044+(r+w*cos(a))*cos(u),-.023-(r+w*cos(a))*sin(u),
    mix(0x593320,0xe6bf7d,t**.74),ridge**2)
  })
 }
 if(buck)for(let k of sides){
  const horn=(arr,start=.038)=>twig(arr.map(([x,y,z,d])=>[x*k,y,z,d*start]),0x71442b,0xf3d79a,hi?12:5)
  horn([[.091,.139,-.04,1.27],[.126,.235,-.075,1.09],[.196,.321,-.145,1.04],[.278,.439,-.249,.91],[.346,.568,-.271,.82],[.396,.71,-.214,.58],[.444,.855,-.177,.075]])
  horn([[.134,.236,-.084,.74],[.167,.296,.045,.62],[.192,.38,.153,.36],[.179,.461,.187,.055]])
  horn([[.254,.41,-.216,.82],[.29,.523,-.107,.65],[.272,.655,-.024,.41],[.247,.74,.012,.08]])
  horn([[.338,.553,-.26,.78],[.291,.644,-.304,.55],[.23,.786,-.318,.042]])
  horn([[.387,.69,-.216,.52],[.348,.788,-.165,.33],[.324,.908,-.131,.075]])
  ball(k*.123,.211,-.074,.057,.033,.059,0x8c5c37)
  if(hi)for(let j=0;j<18;j++){
   const a=j*tau/18
   ball(k*(.119+.054*sin(a)),.212+.009*cos(a*3),-.074+.057*cos(a),.009,.014,.009,0xb18a5e)
  }
 }
 const ears=[]
 for(const k of sides){
  const ear=part(head,'Ear',k*.115,.096,ram?-.142:-.055)
  const width=deer?.078:.073,L=deer?.305:.242
  surface(hi?16:7,hi?9:5,(a,t)=>{
   const w=.009+width*(sin(t*PI)**.81),x=sin(a)*w,z=.032*cos(a)*sin(PI*t)+.012*t
   point(x,L*t,z,deer?red:mask)
  })
  surface(hi?9:4,hi?7:4,(a,t)=>{
   const u=t*.82+.074,w=width*(sin(PI*t)**.7)
   point((a/tau-.5)*w*1.5,L*u,.035*sin(u*PI)+.012*u,jitterRose(a,t))
  },false)
  ears.push({ear,k})
 }
 function jitterRose(a,t){return mix(dark,rose,Math.min(1,t+.4))}

 const geometry=new T.BufferGeometry()
 const xyz=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',xyz);geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));geometry.setIndex(ix)
 geometry.computeVertexNormals()
 const normals=geometry.attributes.normal.setUsage(T.DynamicDrawUsage),restN=normals.array.slice()
 const restP=xyz.array.slice()
 // The pose solver only needs compact rest positions and normals. Release
 // procedural construction arrays after the mesh has copied its channels.
 pos.length=col.length=ix.length=0
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const mesh=new T.Mesh(geometry,mat)
 mesh.castShadow=mesh.receiveShadow=true
 world.add(mesh)
 geometry.boundingSphere=new T.Sphere(V(0,baseY,0),deer?2.16:1.55)
 function apply(){
  rig.updateMatrixWorld(true)
  const P=xyz.array,N=normals.array
  for(let i=0;i<joints.length;i++){
   const {bone,start}=joints[i],end=joints[i+1]?.start??restP.length,e=bone.matrixWorld.elements
   for(let j=start;j<end;j+=3){
    const x=restP[j],y=restP[j+1],z=restP[j+2],a=restN[j],b=restN[j+1],c=restN[j+2]
    P[j]=x*e[0]+y*e[4]+z*e[8]+e[12];P[j+1]=x*e[1]+y*e[5]+z*e[9]+e[13];P[j+2]=x*e[2]+y*e[6]+z*e[10]+e[14]
    N[j]=a*e[0]+b*e[4]+c*e[8];N[j+1]=a*e[1]+b*e[5]+c*e[9];N[j+2]=a*e[2]+b*e[6]+c*e[10]
   }
  }
  xyz.needsUpdate=normals.needsUpdate=true
 }
 function pose(time,action='idle',graze=action==='graze'?1:0){
  const run=action==='run',moving=action==='walk'||run,down=action==='harvest'
  const t=time+phase,stride=time*tau/(run?.52:.86)+phase
  const bite=.5-.5*cos(t*(deer?6.6:7.8)+.39*sin(t*3))
  const chew=down?0:(graze+.21*(1-graze))*bite
  jaw.rotation.x=.027+.186*chew
  jaw.position.x=.009*chew*sin(t*4.8)
  for(const lid of eyes)lid.scale.y=down?.056:1-.92*max(0,sin(t*1.923))**230
  if(bell){
   bell.rotation.x=.15+.47*(moving?sin(stride*2-.5):.21*sin(t*3))-.49*graze
   bell.rotation.z=(moving?.34:.084)*sin(moving?stride:t*3.4)
  }
  const rest=down?(deer?.69:.29):0,up=run?.052*max(0,sin(stride)):(moving?.022:.004)*sin(moving?stride*2:t*2.7)
  const bob=down?-rest:up
  torso.position.y=bob
  torso.rotation.z=down?0:(moving?.018*sin(stride):.004*sin(t*2.41))
  torso.rotation.x=run?-.055*cos(stride):moving?.013*sin(stride*2):0
  torso.scale.x=1+.011*sin(2.84*t)
  for(const {leg,lower,hoof,side,end} of legs){
   // The foot stays planted through stance. During swing it lifts clear,
   // with front and rear knees bending in opposite directions.
   const a=stride+(run?(side+1)*.34+(end+1)*1.46:(side+1)*PI*.5+(end+1)*PI*.25)
   // The ground travels exactly speed × stance time below the hips. Lift
   // through the return stroke, with a shorter contact during the bound.
   const fraction=a/tau-Math.floor(a/tau),duty=run?.37:.56
   const swing=max(0,(fraction-duty)/(1-duty)),lift=sin(PI*swing)
   const arc=run?3.2*.52:(deer?.82:.54)*.86,travel=arc*duty
   const z=down?.024*end:moving?travel*(fraction<=duty?.5-fraction/duty:swing*swing*(3-2*swing)-.5):.031*side
   const y=max(.07,hip+bob-ankle-end*.43*torso.rotation.x-(moving?(run?.292:.13)*lift:0))
   const bend=Math.acos(min(1,Math.hypot(y,z)/(2*len))),aim=-Math.atan2(z,y)
   leg.rotation.x=aim-end*bend;lower.rotation.x=2*end*bend
   hoof.rotation.x=-aim-end*bend-torso.rotation.x+(moving?.43*lift:0)
  }
  const alert=run?-.12:moving?.19:.035*sin(t*1.6)
  neck.position.z=deer?.439:.375+(down?.075:.112*graze)
  neck.rotation.x=down?(deer?.997:.948):alert*(1-graze)+graze*((deer?1.893:1.65)+.024*sin(t*4.6))
  neck.rotation.y=down?.38:(.16+.055*graze)*sin(t*1.09)*(moving?.16:1)
  head.rotation.x=(down?.82:(deer?.891:.878)*graze+(run?.16*cos(stride):.023*cos(2*t)))-neck.rotation.x
  head.rotation.y=down?.12:.134*sin(1.89*t)*(moving?.3:1)
  head.rotation.z=down?.36:.036*sin(2.1*t)+graze*.11*sin(t*2.6)
  head.rotation.x-=.065*chew
  for(const {ear,k} of ears){
   const flick=down?0:Math.pow(max(0,sin(t*3.1+k)),14)
   ear.rotation.z=-k*((deer?.94:1.82)+flick*.43+(run?.28:0))
   ear.rotation.x=(deer?-.28:.11)+.13*flick
  }
  tail.rotation.x=down?0:run?1.39+.28*sin(stride):.49*max(0,cos(4*t))
  tail.rotation.y=down?0:.45*sin(5*t)*max(0,sin(2.7*t))
  apply()
 }
 world.userData.tick=pose
 world.userData.dispose=()=>{geometry.dispose();mat.dispose()}
 pose(0)
 return world
}

export function wildlife(scene,s,low){
 const active=new Map()
 return {
  tick(t,focus,half,blend=1){
   const aspect=typeof window==='undefined'?1:innerHeight/innerWidth
   const radius=Math.hypot(half,half*aspect/max(.29,sin(focus.tilt)))+9
   for(const n of s.wild||[]){
    if(n.species!=='sheep'&&n.species!=='deer')continue
    let a=active.get(n.id)
    if(!(n.amount>0)||n.gone||n.hidden){
     if(a){scene.remove(a.mesh);a.mesh.userData.dispose();active.delete(n.id)}
     continue
    }
    const dx=n.x-focus.x,dz=n.z-focus.z
    if(dx*dx+dz*dz>radius*radius){
    if(a){
     a.mesh.visible=false
     if(t-a.turnAt>3){scene.remove(a.mesh);a.mesh.userData.dispose();active.delete(n.id)}
    }
    continue
   }
    const x=n.x+((n.oldX??n.x)-n.x)*(1-blend),z=n.z+((n.oldZ??n.z)-n.z)*(1-blend)
    const detail=!low&&half<(a?.detail?16.8:14.5)&&dx*dx+dz*dz<(a?.detail?24*24:21*21)
    if(a&&a.detail!==detail){
     scene.remove(a.mesh);a.mesh.userData.dispose();active.delete(n.id);a=null
    }
    if(!a){
     const mesh=animal(n.species,n.id,detail)
     mesh.scale.multiplyScalar(wildlifeScale(n.species))
     scene.add(mesh);a={mesh,detail,last:-1,turnAt:t,graze:0,yaw:n.angle||0};active.set(n.id,a)
    }
    const {mesh}=a,dt=a.last<0?1:max(0,t-a.last)
    mesh.visible=true;mesh.position.set(x,max(.02,(s.map.land||s.map.height)(x,z)),z)
    const turn=(n.angle||0)-a.yaw
    a.yaw+=Math.atan2(sin(turn),cos(turn))*min(1,(t-a.turnAt)*9);mesh.rotation.y=a.yaw;a.turnAt=t
    if(dt>=1/(low?17:40)||a.last<0||a.action!==n.action){
     a.action=n.action
     const graze=n.action==='graze'?1:0
     a.graze+=(graze-a.graze)*min(1,dt*5.2)
     mesh.userData.tick(t,n.action,a.graze);a.last=t
    }
   }
  },
  dispose(){
   for(const {mesh} of active.values()){scene.remove(mesh);mesh.userData.dispose()}
   active.clear()
  }
 }
}
