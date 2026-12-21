import {armour,complexion} from './heroSurface.js'
import {saddleDrop,trotLeg,gait,stepLeg,hipDrop,impact,cloakMotion,eyelids} from './heroMotion.js'
import * as T from 'three'

// The Red Kites. Shapes are batched by joint using the champion's loft toolkit.
// The field model uses a simplified profile and retains the distinctive twin plumes.
export function elite(color='#254d87',showcase=false,mounted=false,passenger=null){
 const high=showcase,{sin,cos,PI,abs,sqrt,pow}=Math,tau=PI*2,ss=[-1,1]
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rgb=x=>new T.Color(x)

 const gold=0xd89857,polish=0xfbd490,bronze=0x9f542a,ink=0x170f14,skin=0xc4815e,hair=0x291913,
  leather=0x422122,black=0x241e26,plate=0x35272a,red=0xab061b,wine=0x730d24,flame=0xf32934
 let seed=2047
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const world=new T.Group();world.name=mounted?'Kite Cataphract':'Kite Guard'
 const mat=armour()
 const parts=[],Y=v(0,1,0),Z=v(0,0,1)
 let P,xyz,indices,colors,finish
 function pack(){
   if(!P||!xyz.length)return
   const geom=new T.BufferGeometry(),attr=(key,a,n)=>geom.setAttribute(key,new T.Float32BufferAttribute(a,n))
   attr('position',xyz,3);attr('color',colors,3);attr('finish',finish,3)
   let uv=[]
   for(let j=0;j<xyz.length;j+=3)uv.push((xyz[j]+xyz[j+2]*.36)*3.1,(xyz[j+1]+xyz[j+2]*.54)*3.1)
   attr('uv',uv,2);geom.setIndex(indices);geom.computeVertexNormals()
   const m=new T.Mesh(geom,mat);m.castShadow=m.receiveShadow=true;P.add(m);parts.push(geom)
 }
 function part(parent,name,x=0,y=0,z=0){
   pack()
   P=new T.Group();P.name=name;parent.add(P);P.position.set(x,y,z)
   xyz=[];indices=[];colors=[];finish=[]
   return P
 }
 function pt(q,c,m=0,k=1){
   const clr=rgb(c).multiplyScalar(k)
   if(c===skin&&P.name==='Kite helm')complexion(clr,q,.116)
   xyz.push(...q);colors.push(clr.r,clr.g,clr.b);finish.push(m,.815-m*.78,c===skin?1:c===leather?2:c===hair||m===.17?3:0)
   return xyz.length/3-1
 }
 function grid(n,h,fn,loop=false){
   const start=xyz.length/3,l=loop?n:n+1
   for(let j=0;j<=h;j++)for(let i=0;i<l;i++){
     fn(i/n,j/h,i,j)
     if(!j||(!loop&&!i))continue
     const d=start+j*l+i,c=i?d-1:d+l-1,a=c-l,b=d-l
     indices.push(a,b,d,a,d,c)
   }
 }
 // The profile rows run from bottom to top, with an optional lateral and
 // front/back offset. The hand-shaped surface of the face uses this too.
 function loft(rows,c,m=0,n=high?28:8,shape=null){
   grid(n,rows.length-1,(u,t,i,j)=>{
     let [y,rx,rz,x=0,z=0,shade=1]=rows[j],a=tau*u
     let q=[x+rx*sin(a),y,z+rz*cos(a)]
     if(shape)q=shape(q,a,t,j)
     pt(q,c,m,shade)
   },true)
 }
 function oval(x,y,z,rx,ry,rz,c,m=0,n=high?14:5,h=high?9:3){
   grid(n,h,(u,t)=>{
     const a=tau*u,b=(t-.5)*PI
     pt([x+rx*sin(a)*cos(b),y+ry*sin(b),z+rz*cos(a)*cos(b)],c,m)
   },true)
 }
 function cyl(A,B,r,R,c,m=0,n=high?10:5){
   const a=v(...A),b=v(...B),d=b.clone().sub(a).normalize()
   const x=d.clone().cross(abs(d.z)>.94?Y:Z).normalize(),z=x.clone().cross(d)
   if(!high){
     grid(n,1,(u,t)=>{
       const l=t?R:r,p=t?b:a,k=tau*u
       pt([p.x+l*(x.x*sin(k)+z.x*cos(k)),p.y+l*(x.y*sin(k)+z.y*cos(k)),p.z+l*(x.z*sin(k)+z.z*cos(k))],c,m)
     },true)
     return
   }
   grid(n,3,(u,t,i,j)=>{
    const l=j===1?r:j===2?R:r*.0001,p=j<2?a:b,k=tau*u
    pt([p.x+l*(x.x*sin(k)+z.x*cos(k)),p.y+l*(x.y*sin(k)+z.y*cos(k)),p.z+l*(x.z*sin(k)+z.z*cos(k))],c,m,j===0?.8:1)
   },true)
 }
 function rod(a,b,r,c,m=0,n){if(high||r>=.01)cyl(a,b,r,r,c,m,high?n:4)}
 function path(arr,r,c,m=0,n=6){for(let i=1;i<arr.length;i++)rod(arr[i-1],arr[i],r,c,m,n)}
 function ribbon(path,w,c,m=0){
   grid(1,path.length-1,(u,t,i,j)=>{
     const a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)],d=path[j],dx=b[0]-a[0],dy=b[1]-a[1]
     const f=(u-.5)*w/Math.max(.0001,Math.hypot(dx,dy))
     pt([d[0]+dy*f,d[1]-dx*f,d[2]],c,m)
   })
 }
 function band(x,y,z,a,b,h,c,m=0,n=high?26:7){
   loft([[-.5,.95,.56],[-.39,1,.91],[.36,1,1],[.5,.95,1.14]].map(([k,r,l])=>[y+h*k,a*r,b*r,x,z,l]),c,m,n)
 }
 function gem(x,y,z,r,c,m=.58){
   if(!high&&r<.018)return
   oval(x,y,z,r,r,r*.79,c,m,high?9:4,high?6:2)
 }
 function poly(arr,c,m=0,k=1){
   const j=xyz.length/3;for(const q of arr)pt(q,c,m,k)
   for(let i=2;i<arr.length;i++)indices.push(j,j+i-1,j+i)
 }

 const run=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const hooves=[]
 let steed,bridle,tail
 function trot(time,walk,g,a,breath,dip){
   for(const leg of hooves){
     if(walk){trotLeg(leg,g,dip);continue}
     const {thigh,shin,m,k}=leg
     thigh.position.y=1.222
     thigh.rotation.x=m*k*.113
     shin.rotation.x=-k*m*.032
   }
   bridle.rotation.x=.047*breath+.083*a+.037*walk*sin(g*2-.5)
   tail.rotation.z=.162*sin(time*2.61)+.14*a
   tail.rotation.x=walk?.13+.07*sin(2*g):0
   steed.position.y=dip
 }
 function dispose(){for(const g of parts)g.dispose();mat.dispose();passenger?.userData.dispose()}
 if(passenger){
   buildCourser()
   pack()
   world.name=passenger.name+' on horseback'
   passenger.position.set(0,passenger.name==='Spartan'?.76:.79,-.08)
   steed.add(passenger)
   world.userData.tick=(time,state='idle',phase,locomotionSeconds=time)=>{
     const walk=state==='walk'||state==='climb',g=gait(locomotionSeconds,true)
     trot(time,walk,g,walk?sin(g):0,sin(time*2.7),walk?saddleDrop(g):0)
     passenger.userData.tick(time,state,phase,locomotionSeconds)
   }
   world.userData.dispose=dispose
   world.userData.tick(0)
   return world
 }
 const seat=mounted?1.64:1
 const torso=part(world,'Gorget and cuirass',0,seat,0)
 const body=[[-.125,.19,.149],[0,.175,.131],[.164,.164,.136],[.27,.189,.148],[.37,.245,.173,0,.01],[.45,.25,.165,0,.016],[.52,.245,.123],[.56,.131,.105],[.617,.079,.081]]
 loft(body,black,.33)
 function profile(y){
   let i=1;while(i<body.length-1&&body[i][0]<y)i++
   const a=body[i-1],b=body[i],t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])))
   return [1,2,4].map(k=>(a[k]||0)*(1-t)+(b[k]||0)*t)
 }
 function shell(a,y,d){
   const [rx,rz,z]=profile(y);return [(rx+d)*sin(a),y,(rz+d)*cos(a)+z]
 }
 for(const k of ss){
   const line=(u)=>shell(k*(.01+.86*u),.324+.097*u,.015)
   if(high){
    grid(12,9,(u,t)=>pt(shell(k*(.07+.78*u),line(u)[1]+.125*t,.012+.007*sin(u*PI)*sin(t*PI)),plate,.44))
    path(run(14,line),.005,gold,.52)
    for(let m=0;m<3;m++){
      const f=u=>shell(k*(.051+.61*u+.097*m),.302+.12*u+.029*m,.021)
      path(run(7,f),.0025,gold,.52)
    }
    for(let i=0;i<13;i++){

      for(let j=0;j<7;j++){
       const a=.126*i+.063*(j%2),y=.26+.019*j
       if(y>.291+a*.085)continue
       const q=shell(k*a,y,.009)
       poly([shell(k*(a-.055),y+.015,.006),q,shell(k*(a+.055),y+.015,.006),shell(k*a,y+.035,.004)],(j+i)%2?plate:0x514139,.51)
       path([shell(k*(a-.055),y+.015,.006),q,shell(k*(a+.055),y+.015,.006)],.0011,bronze,.5)
      }
    }
    for(let i=0;i<5;i++)gem(...shell(k*(.13+.165*i),line(i/5)[1]+.015,.022),.005,polish)
   }
 }
 band(0,.122,0,.184,.158,.09,leather,.21)
 for(const y of [.083,.16,.253])band(0,y,0,y>.2?.193:.186,.159,.012,gold,.63)
 for(let i=0;i<16;i++){
   const a=tau*i/16
   gem(.184*sin(a),.12,.156*cos(a),.014,gold)
   if(high)gem(.186*sin(a),.12,.164*cos(a),.009,polish)
 }
 oval(0,.134,.16,.062,.047,.021,gold,.62)
 gem(0,.135,.18,.025,color,.38)
 if(high)for(let i=0;i<28;i++){
   let a=tau*i/28
   path([shell(a,.24,.005),shell(a+.106,.203,.007),shell(a,.166,.005)],.0024,gold,.56)
 }
 // A double-winged kite on the breastplate, picked out in chased gold.
 for(let k of ss)for(let j=0;j<6;j++){
   grid(2,high?13:5,(u,t)=>{
     const a=k*(.028+(.82-.079*j)*t)
     const y=.369-.015*j+.071*t+.032*t*t+.016*(u-.5)*sin(t*PI)
     pt(shell(a,y,.029+.004*sin(u*PI)*sin(t*PI)),u>.5?polish:gold,.62,.75+.37*t)
   })
 }
 oval(0,.337,.2,.043,.058,.021,gold,.58)
 oval(0,.341,.215,.029,.04,.016,red,.41)
 // Folded silk scarf, dipping across the breast.
 for(let i=0;i<5;i+=high?1:2){
   const f=i*.021
   loft(run(5,t=>[.496+f+t*.05,.205-f+.011*sin(PI*t),.17-f+.021*sin(PI*t),0,.017,.48+.72*sin(PI*t)]),
   i%2?red:0x971023,.11,high?42:10,(q,a)=>{q[1]-=(.087-f)*Math.max(0,cos(a+i*.26-.4))**3;return q})
 }
 const skirt=mounted?.126:.311
 loft(run(6,t=>[-skirt+t*(skirt+.067),.26-.08*t,.21-.061*t]),wine,0,high?96:18,
   (q,a)=>{q[2]+=.012*sin(16*a);return q})
 for(let i=0;i<(high?20:12);i++){
   const a=tau*i/(high?20:12),w=high?.136:.235
   const fringe=(u,t)=>{
     const h=a+w*(2*u-1),s=1-t
     return [(.198+.089*s)*sin(h),.069-t*(skirt+.05)+.017*abs(2*u-1),(.163+.07*s)*cos(h)]
   }
   grid(3,3,(u,t)=>pt(fringe(u,t),i%4?black:red,.17))
   gem(...fringe(.5,.91),.009,gold)
   if(high)path([fringe(0,0),fringe(0,1),fringe(.5,1),fringe(1,1),fringe(1,0)],.003,gold,.57)
 }
 const cape=part(torso,'Mantle',0,.52,-.08)
 const fold=(u,t)=>[(u*2-1)*(.205+.164*t),-t*(mounted?.53:1.04)+.04*cos(9*u)*t,
   -.035-t*(mounted?.74:.29)+(.026+.024*t)*sin(u*37)+.119*(2*u-1)**2]
 grid(high?64:14,high?24:4,(u,t)=>pt(fold(u,t),t>.95?gold:red,.07,.63+.35*cos(u*37)))
 for(const u of [.012,.988])path(run(high?18:4,t=>fold(u,t)),.009,polish,.51)
 grid(6,5,(u,t)=>{const a=fold(.405+u*.19,t*.81);a[2]-=.008;pt(a,color)})
 const eyes=[]
 const head=part(torso,'Kite helm',0,.631,.024)
 const face=[
 [0,.011,.021,0,.042,.74],[.008,.031,.042,0,.031,.85],[.025,.05,.056,0,.02],
 [.044,.062,.068,0,.012],[.064,.074,.076,0,.006],[.092,.083,.086],[.115,.083,.081],
 [.136,.084,.085],[.174,.082,.084],[.204,.071,.074],[.23,.04,.055],[.245,.001,.001]]
 const plane=(q,a)=>{
   const [x,y,z]=q,xx=abs(x)
   if(cos(a)<0)return q
   q[2]+=Math.min(.95,y/.048)*(.011*pow(sin(2*a),2)+.003*pow(sin(3*a),2))
   return q
 }
 loft(face,skin,0,high?42:16,plane)
 for(let k of ss){
   let x=.035*k
   const eye=(u,t)=>{
    let a=u*2-1,q=1-a*a
    return [x+k*.017*a,.116+.0028*a+.0069*q*t,.091-.003*a+.003*q]
   }
   const lids=xyz.length
   grid(12,2,(u,t)=>pt(eye(u,2*t-1),0xffead3))
   oval(x,.116,.094,.0061,.0065,.002,0x45736e)
   oval(x,.117,.096,.0037,.004,.0009,ink)
   if(high)gem(x-.002,.119,.097,.00145,0xfef5dd,.13)
   path(Array.from({length:8},(_,i)=>eye(i/7,1)),.00195,ink)
   if(high){
    for(let j=0;j<9;j++){
      const a=PI*(1.12+j*.09)
      oval(x+.0047*cos(a),.116+.0046*sin(a),.096,.00083,.00062,.00058,0xb7bd78,0,5,3)
    }
    path(Array.from({length:11},(_,i)=>eye(i/10,-1)),.00082,0x732f26)
    for(let j=0;j<4;j++){
      const [a,b,c]=eye(.77+.06*j,1)
      rod([a,b,c],[a+k*.004,b+.002,c+.001],.00049,ink)
    }
   }
   eyes.push([lids,xyz.length,.115,k])
   path([[.011*k,.131,.091],[k*.041,.138,.087],[k*.063,.132,.075]],.0026,hair)
   oval(k*.009,.077,.092,.008,.005,.006,skin)
   oval(k*.009,.075,.095,.003,.0019,.003,0x723431)
 }
 loft([[.072,.002,.006,0,.093,.65],[.076,.009,.009,0,.096],[.081,.011,.014,0,.095],[.091,.008,.011,0,.091],[.132,.006,.003,0,.087]],skin)
 for(let k of ss)ribbon([[0,.054,.084],[k*.007,.055,.084],[k*.014,.054,.083],[k*.022,.052,.082]],.005,0x8c423e)
 path([[-.022,.052,.081],[0,.05,.085],[.022,.052,.081]],.0018,0x623129)
 oval(0,.0465,.082,.019,.0043,.0036,0xc67361)
 head.scale.setScalar(1.13)
 loft([[-.071,.068,.07],[-.004,.067,.067],[.023,.053,.054]],skin)
 if(high)for(let k of ss){
   for(let j=0;j<18;j++){
    const u=j/18,x=k*(.005+.037*u)
    cyl([x,.07-.008*u,.088],[x*1.08,.054-.02*u-.004*rnd(),.082],.003,.002,j%3?hair:0x3e271d)
   }
 }
 loft([[-.028,.002,.006,0,.053],[.006,.049,.043,0,.043],[.032,.063,.059,0,.026],[.041,.065,.057,0,.024]],hair)
 for(const k of ss){
  cyl([0,.066,.085],[.036*k,.046,.077],.009,.008,hair)
  if(high)for(let j=0;j<20;j++){
    const a=j*.061
    cyl([k*.064*sin(a),.039,.025+.059*cos(a)],[k*.051*sin(a),-.023+rnd()*.021,.032+.048*cos(a)],.005,.001,j%4?hair:0x492f21)
  }
 }
 // The helm wraps around scalloped eye openings.
 loft([[.141,.106,.112],[.178,.106,.108],[.212,.09,.092],[.244,.053,.054],[.256,.001,.002]],gold,.59)
 for(const k of ss){
   const edge=[[0,.088,.123],[.012,.108,.115],[.016,.138,.114],[.032,.15,.11],[.055,.15,.103],[.072,.141,.095],[.073,.113,.09],[.049,.088,.087],[.046,-.014,.103],[.094,.001,.067],[.115,.019,.016],[.11,.039,-.055],[.064,.068,-.104],[0,.076,-.119]]
   const helm=(u,t)=>{
     const [x,y,z]=edge[Math.round(u*(edge.length-1))]
     const a=Math.atan2(x,z)
     return [k*((1-t)*x+t*.106*sin(a)),y+(.165-y)*t,z*(1-t)+.115*cos(a)*t]
   }
   grid(edge.length-1,4,(u,t)=>pt(helm(u,t),gold,.59,.79+.23*t))
   path(run(edge.length-1,u=>helm(u,0)),.0038,polish,.61)
   if(high){
    const brow=u=>sqrt(.108*.108-.079*.079*u*u)-.015*u
    path(run(15,u=>[.079*k*u,.169+.052*u,brow(u)+.006]),.004,polish,.61)
    path(run(15,u=>[.079*k*u,.176+.052*u,brow(u)+.004]),.002,bronze,.54)
    path(run(9,u=>helm((7+.02+u*.96)/(edge.length-1),.101)),.0018,bronze,.36)
    for(let i=0;i<8;i++){
      const u=i/8
      gem(...helm((7+.975*u)/(edge.length-1),.157),.003,polish)
    }
    for(let i=0;i<4;i++){
      const a=i*.38+.45
      path([[k*.105*sin(a),.171,.107*cos(a)],[k*.09*sin(a),.212,.092*cos(a)],[k*.053*sin(a),.244,.054*cos(a)],[0,.256,0]],.0015,bronze,.46)
    }
   }
   // Raised feather relief down the cheek guard. Each V follows the fold.
   for(let j=0;j<6;j++)grid(high?9:3,2,(u,t)=>{
     const q=helm((7+.09+u*1.76)/(edge.length-1),.16+j*.091+.021*t-.035*sin(u*PI))
     q[0]+=k*.003;q[2]+=.003
     pt(q,t>.5?polish:bronze,.52)
   })
   // Crescent-shaped gilded comb and horsehair fan.
   const wing=(u,t,z=0)=>{
     const a=(1-u)*1.48
     return [k*(.049+.138*cos(a)+(.113+.051*u)*sin(1.52*u+.22)*t),
       .371-.187*sin(a)-(.11+.061*u)*cos(1.36*u+.16)*t,z-.061*u+.014*t*sin(PI*u)]
   }
   grid(high?58:13,6,(u,t)=>pt(wing(u,t,.017*sin(t*PI)),red,.06,.36+.7*sin(PI*t)))
   for(let i=0;i<(high?260:16);i++){
     let u=rnd(),h=.82+rnd()*.24,z=.013+rnd()*.019
     grid(2,high?7:2,(a,t)=>pt(wing(u+(a-.5)*(high?.012:.073)*(1-.9*t*t)+.032*sin(t*3),h*t,z*(.5+.6*sin(PI*t))),i%5?i%2?red:wine:flame,.09,.45+.64*sin(PI*t)),false)
   }
   const comb=run(high?18:7,u=>wing(u,0,.016))
   path(comb,.014,gold,.68)
   if(high)for(let j=0;j<=12;j++)gem(...wing(j/12,0,.03),.0053,polish)
 }
 // Ruby diadem spanning the brow.
 for(let k of ss){
  poly([[0,.224,.098],[k*.024,.189,.118],[0,.145,.12]],polish,.56)
  poly([[0,.209,.113],[k*.013,.19,.124],[0,.163,.124]],red,.35)
 }
 const legs=[],shins=[],arms=[],ankles=[]
 let mace
 for(const k of ss){
   const thigh=part(world,'Cuisses',.118*k,seat-.035,.013)
   legs.push(thigh)
   cyl([0,0,0],[0,-.439,0],.115,.077,wine,.13)
   const shin=part(thigh,'Greaves',0,-.44,0)
   shins.push(shin)
   loft([[-.45,.045,.045],[-.335,.053,.064,0,-.016],[-.161,.077,.089,0,-.021],[-.062,.072,.076],[0,.068,.071]],plate,.34)
   oval(0,0,.051,.081,.099,.063,gold,.52)
   for(let j=0;j<4;j++)band(0,-.11-j*.098,-.018,.084-j*.009,.091-j*.008,.018,gold,.63)
   if(high)path([[0,-.393,.052],[0,-.11,.073],[0,0,.118]],.013,gold,.59)
   if(!mounted){
     const ankle=part(shin,'Ankle pivot',0,-.407,0)
     ankles.push(ankle);part(ankle,'Boot sole',0,.407,0)
   }
   oval(0,-.456,.048,.077,.069,.144,leather)
   band(0,-.496,.048,.079,.149,.032,black)
   oval(0,-.449,.118,.074,.054,.084,gold,.57)
   const arm=part(torso,'Pauldrons',.254*k,.465,0)
   arms.push(arm)
   const raised=k<0&&!mounted
   const elbow=raised?[-.156,-.144,.139]:[k*.071,-.261,.062]
   const grip=raised?[-.219,.156,.107]:mounted?(k>0?[-.155,-.295,.32]:[-.169,-.514,.221]):[.083,-.583,.106]
   cyl([0,0,0],elbow,.089,.059,red,.09)
   oval(...elbow,.068,.078,.073,wine)
   cyl(elbow,grip,.073,.043,black,.19)
   const mix=t=>elbow.map((a,i)=>a+(grip[i]-a)*t)
   cyl(mix(.13),mix(.84),.077,.054,gold,.61)
   for(let f of [.12,.47,.81])cyl(mix(f),mix(f+.052),.089-f*.034,.089-f*.034,polish,.62)
   oval(...grip,.063,.071,.061,leather,.05)
   if(high){
      const f=v(...grip).sub(v(...elbow)).normalize()
      const a=v().crossVectors(f,Y).normalize(),b=v().crossVectors(a,f)

      for(let i=0;i<13;i++){
         const u=tau*i/13
         const seg=t=>v(...mix(t)).addScaledVector(a,(.087-t*.033)*sin(u+t)).addScaledVector(b,(.087-t*.033)*cos(u+t)).toArray()
         path(run(6,u=>seg(.2+.603*u)),.0023,bronze,.51)
         gem(...seg(.331),.0042,polish)
      }
   }
   if(high)for(let f=-1.5;f<=1.5;f++)oval(grip[0]+k*.01,grip[1]+f*.023,grip[2]+.034,.052,.016,.028,0x842421)
   for(let i=0;i<3;i++){
    const x=k*.024*i,y=.031-.051*i,w=.107-.005*i
    oval(x,y,0,w,.091,.11,plate,.41)
    band(x,y,0,w+.006,.114,.015,gold,.6,high?26:9)
   }
   gem(k*.031,.068,.097,.034,gold)
   gem(k*.031,.068,.121,.019,color)
   if(high){
     for(let q=0;q<3;q++){
       const x=k*.024*q,y=.031-.051*q,w=.108-.005*q
       const loc=(u,h)=>[x+k*(w+.003)*sin(u),y+h,.112*cos(u)]
       for(let i=0;i<9;i++){
         const a=i*.34
         path([loc(a,.011),loc(a+.15,.032),loc(a+.29,.011)],.0026,gold,.59)
       }
     }
   }
   if(k===1)continue
   mace=part(arm,'Sunburst mace',...grip)
   cyl([0,-.293,0],[0,.859,0],.022,.026,leather,.14)
   for(const f of [-.29,-.108,.104,.722,.802])band(0,f,0,.029,.029,.035,gold,.58)
   loft([[-.364,.002,.001],[-.332,.042,.042],[-.31,.04,.04],[-.245,.02,.02]],gold,.66)
   for(let k of ss)grid(2,high?110:26,(u,t)=>{
    const a=PI*k*.5+tau*6*t+.54*u
    pt([.026*sin(a),.15+.545*t,.026*cos(a)],k>0?red:gold,.33)
   })
   loft([[.692,.023,.023],[.787,.062,.062],[.85,.074,.074],[.95,.072,.072],[1.028,.002,.002]],gold,.6)
   for(let j=0;j<(high?8:5);j++){
    const a=tau*j/(high?8:5)
    const facet=(r,y,b=0)=>[r*sin(a+b),y,r*cos(a+b)]
    const peak=facet(.118,.916)
    for(const dir of ss)poly([facet(.04,.75),facet(.068,.84,.35*dir),facet(.055,.972),facet(.094,.984),peak,facet(.078,.832)],gold,.61)
    path([facet(.035,.752),facet(.084,.836),peak,facet(.094,.983),facet(.03,1)],.008,polish,.68)
    gem(...facet(.092,.889),.017,bronze)
   }
 }
 function buildCourser(){
   // Other riders bring their own armour, tack colours and seated animation.
   const trim=passenger&&{
      Aveline:[0x867976,0x325480,0x21395e,0x779ecc],
      Ostap:[0x5e3226,0x905330,0x542a24,0xffbb60],
      Mira:[0x6a4830,0x136451,0x173b38,0x62baa0],
      Spartan:[0x412820,0xab061b,0x730d24,0xf32934]
   }[passenger.name]
   const [coat,red,wine,flame]=trim||[0x282528,0xab061b,0x730d24,0xf32934]

   steed=part(world,'Barded courser')
   const shine=0x3c302c
   // Centripetal interpolation preserves the rapid taper above each fetlock.
   function sculpt(rows,c=coat,m=.17,n=high?24:7){
     if(!high)return loft(rows.map(([y,w,d,z,b])=>[y,w,d,0,z,b]),c,m,n)
     const [profile,offset]=[0,1].map(f=>new T.CatmullRomCurve3(rows.map(([y,w,d,z=0,b=1])=>f?v(z,b,0):v(y,w,d))))
     loft(run(rows.length*3,t=>{
      const a=profile.getPoint(t),b=offset.getPoint(t)
      return [a.x,a.y,a.z,0,b.x,b.y]
     }),c,m,n)
   }
   function arc(arr,width,material,m=0,n=16){
     const curve=new T.CatmullRomCurve3(arr.map(a=>v(...a)))
     // A continuous tangent-frame tube avoids bright seams at the bit.
     const seg=high?n:5,frame=curve.computeFrenetFrames(seg,false)
     grid(high?8:4,seg,(u,t,i,j)=>{
        const point=curve.getPointAt(t)
        point.addScaledVector(frame.normals[j],width*sin(tau*u))
        point.addScaledVector(frame.binormals[j],width*cos(tau*u))
        pt(point.toArray(),material,m)
     },true)
   }
   oval(0,1.128,-.04,.351,.401,.828,coat,.16,high?38:9,high?24:6)
   oval(0,1.212,-.555,.339,.376,.39,coat,.16)
   oval(0,1.193,.474,.34,.399,.376,coat,.16)
   sculpt([[1.089,.289,.28,.519,.73],[1.339,.289,.348,.551],[1.509,.244,.381,.598],[1.664,.211,.356,.687],[1.836,.177,.308,.783],[1.996,.153,.279,.879],[2.074,.12,.19,.925],[2.114,.029,.03,.934]])
   // Riveted neck scales descend on both sides of the mane.
   for(const k of ss){
     const hide=(u,t)=>{
      const y=1.453+.485*t-.072*u
      const x=k*(.251-.095*t)*sin(u*1.178+.57)
      return [x*1.072,y,.261+.331*t+(.301-.032*t)*u]
     }
     grid(high?11:3,high?14:4,(u,t)=>pt(hide(u,t),plate,.31))
     if(high){
       for(let i=0;i<10;i++){
         const y=i/10
         path(run(6,u=>hide(u,y)),.004,bronze,.51)
         for(let j=0;j<6;j++)gem(...hide(j/6,y),.009,gold)
       }
     }
     path(run(10,t=>hide(0,t)),.018,black,.33)
     path(run(10,t=>hide(1,t)),.013,gold,.56)
   }
   // Saddle and split saddlecloth with brass studs.
   oval(0,1.563,-.064,.327,.105,.376,leather)
   for(const k of ss){
     // Tuck cloth beneath the greaves, then flare it over the hindquarters.
     const cloth=(u,t)=>{
       const rear=Math.min(1,Math.max(0,(u-.21)*3.2))
       const width=(passenger?.367:.437)+rear*(passenger?.131:.061)
       const arch=.064*rear*sin(PI*t)
       return [k*width*sin(t*2.08),1.698+arch-.571*t+.093*cos(tau*u)*t-.088*u**4,.339-u*1.29]
     }
     grid(high?46:10,high?22:5,(u,t)=>pt(cloth(u,t),t>.94?gold:red,.12,.76+.24*cos(65*u)))
     if(high){
       for(const y of [.634,.905,.959])arc(run(26,t=>cloth(t,y)),.006,gold,.57,32)
       for(let j=0;j<7;j++){
         const line=run(18,t=>cloth((j+t)/7,.786+.121*cos(PI*t*2)))
         arc(line,.012,black,.22)
       }
     }
     for(let j=0;j<8;j++)gem(...cloth(j/7,.765),.031,gold)
     // Heraldic saddle blanket with a double border and diamond rosettes.
     for(const edge of [.817,.887]){
       grid(high?64:20,1,(u,t)=>{
         const a=cloth(u,edge+t*.013)
         a[0]+=k*.004;pt(a,edge>.85?polish:gold,.47)
       })
     }
     for(let j=4;j<8;j++){
       grid(2,high?14:6,(u,t)=>{
         const a=cloth(.13*j+(u-.5)*.106*sin(PI*t),.427+.281*t)
         a[0]+=k*.006;pt(a,u>.5?gold:polish,.48)
       })
     }
     // Paired weapons leave the reins looped over the pommel.
     const grip=passenger&&passenger.name!=='Ostap'?[.018*k,1.746,.239]:[.087,1.826,.318]
     const reins=[grip,[k*.186,1.73,.405],[k*.327,1.595,.647],[k*.314,1.548,.863],[k*.213,1.559,1.164],[k*.116,1.604,1.389]]
     arc(reins,.012,leather,.21,26)
     if(high)arc(reins.map(([x,y,z])=>[x,y-.009,z]),.0036,bronze,.45,26)
     const strap=run(18,t=>[k*.359*sin(PI*t*.506+.034),1.073+.363*t,.895-.565*t*t])
     arc(strap,.047,leather,.24)
     for(let i=0;i<19;i+=2)gem(...strap[i],.036,gold)
     if(high){
       for(const f of [-1,1])arc(strap.map(([x,y,z])=>[x+k*.011,y+.044*f,z+.012]),.007,gold,.56,22)
     }
     if(high)for(let i=0;i<19;i+=2){
       let pt=strap[i]
       gem(pt[0]+k*.039,pt[1],pt[2]+.036,.022,gold)
     }
     grid(high?16:6,high?12:5,(u,t)=>pt([k*(.308-.063*t)*u,1.057-.377*t+.16*u,.855-.289*u*u-.143*t+.013*cos(46*u)],t>.94?gold:wine,.09))
   }
   if(passenger){
     oval(0,1.718,.239,.047,.061,.048,gold,.5)
     for(const k of ss){
       // A broad leather and brass stirrup supports each boot.
       const x=k*.488
       path([[k*.276,1.524,.083],[k*.397,1.256,.111],[x,1.113,.148]],.021,leather)
       const sole=passenger.name==='Spartan'?.964:1
       path([[x,1.128,.148],[x+k*.095,sole+.052,.148],[x+k*.087,sole,.148],[x-k*.087,sole,.148],[x-k*.095,sole+.052,.148],[x,1.128,.148]],.013,gold,.52)
     }
   }
   for(const k of ss){
     for(const z of [-.566,.522]){
      const front=z>0,m=front?1:-1
      const thigh=part(steed,'Haunch',k*.184,1.222,z)
      const reach=front?.047:-.176
      sculpt(front?[
       [-.637,.044,.048,.048,.62],[-.567,.07,.084,.051],[-.479,.064,.076,.031],[-.349,.088,.106,.011],
       [-.258,.119,.133,-.012],[-.159,.146,.214,-.024],[-.043,.156,.223,-.01],[.125,.111,.149,.026],[.163,.006,.009,.046]
      ]:[
       [-.641,.042,.043,-.19,.51],[-.567,.071,.089,-.178],[-.488,.066,.094,-.149],[-.386,.088,.138,-.077],
       [-.285,.115,.165,-.024],[-.175,.151,.221,.019],[-.062,.172,.252,.023],[.064,.165,.247,.037],[.212,.135,.18,.039],[.283,.048,.059,.069]
      ])
      const shin=part(thigh,front?'Carpus':'Hock',0,-.59,reach)
      sculpt([[-.569,.044,.051,.041,.58],[-.525,.052,.055,.029],[-.483,.056,.06,.003],[-.431,.065,.072,-.021],[-.37,.053,.064,-.018],[-.247,.044,.057,-.014],[-.11,.052,.061,-.012],[-.047,.063,.071,-.011],[.011,.076,front?.077:.094,front?0:-.014],[.084,.044,.057,front?-.011:.037]])
      band(0,-.126,-.013,.06,.067,.067,leather,.18)
      for(let y of [-.157,-.099])band(0,y,-.012,.063,.07,.013,gold,.57)
      gem(k*.062,-.129,-.014,.016,gold)
      sculpt([[-.631,.076,.104,.074,.62],[-.615,.078,.107,.07],[-.56,.071,.082,.052],[-.522,.058,.06,.033],[-.531,.052,.046,.021]],0x4c3b35,.27,high?20:8)
      band(0,-.625,.072,.077,.109,.013,ink,.18)
      hooves.push({thigh,shin,m,k})
     }
   }
   tail=part(steed,'Tail',0,1.422,-.884)
   sculpt([[-1.156,.009,.017,-.322],[-.914,.091,.092,-.304],[-.596,.102,.107,-.191],[-.262,.073,.098,-.133],[0,.087,.071]],ink,.09)
   if(high)for(let i=0;i<42;i++){
     let x=.096*sin(tau*i/42),z=.096*cos(tau*i/42),l=.88+rnd()*.344
     loft(run(12,u=>{
      const t=1-u,d=.021*(.11+sin(2.14*u))
      return [-t*l,d,d,x*(.5+.62*t)+.028*sin(i+t*6)*t*t,-.04-.264*t+z+.028*sin(PI*t*3+i)-.065*t*t,.75+.33*u]
     }),i%3?ink:coat,.14,6)
   }
   bridle=part(steed,'Chamfron',0,1.974,1.004)
   sculpt([[-.498,.031,.034,.422,.48],[-.47,.081,.099,.399],[-.428,.117,.127,.398],[-.376,.123,.149,.391],[-.298,.11,.152,.338],[-.233,.111,.19,.264],[-.166,.149,.224,.165],[-.113,.168,.247,.129],[-.023,.166,.23,.103],[.084,.151,.187,.081],[.141,.089,.129,.058],[.148,.015,.022,.049]],coat,.17,high?36:8)
   for(let j=0;j<(high?43:6);j++){
     const x=(rnd()-.5)*.177,l=.097*rnd()
     const curve=new T.CatmullRomCurve3([[x,.066,-.025],[x,.149,-.166],[x,.108-l,-.302],[x,-.018-l,-.426],[x,-.187-l,-.521],[x*1.79,-.415-l,-.696]].map(a=>v(...a)))
     loft(run(high?18:6,t=>{
       const a=curve.getPoint(1-t),w=(high?.023:.042)*Math.min(1,.03+5*t)
       return [a.y,w,w,a.x,a.z,.5+.61*t]
     }),j%3?ink:coat,.17,high?7:4)
   }
   const visor=(u,t)=>[(2*u-1)*(.163-.063*t-.04*sin(PI*t)**2),.108-.451*t,.264+.316*t-(2*u-1)**2*.082+.054*sin(t*PI)]
   grid(high?16:6,high?12:5,(u,t)=>pt(visor(u,t),gold,.59,.65+.34*abs(2*u-1)))
   for(let u of [0,.5,1])path(run(9,t=>visor(u,t)),.011,polish,.6)
   for(const k of ss){
    loft([[.045,.042,.061,k*.09,-.028],[.124,.061,.059,k*.133,-.045],[.226,.042,.037,k*.167,-.073],[.289,.005,.006,k*.191,-.093]],coat,.14)
    grid(high?6:3,high?9:3,(u,t)=>pt([k*(.131+.06*t+(2*u-1)*.039*sin(PI*t)),.108+.166*t,.021-.096*t-.014*(2*u-1)**2],ink))
    oval(k*.129,-.082,.222,.06,.063,.081,coat,.18)
    oval(k*.161,-.067,.257,.038,.03,.039,0x2d1f17,.44)
    oval(k*.176,-.068,.274,.022,.019,.027,ink,.4)
    gem(k*.186,-.057,.287,.006,polish)
    arc([[k*.178,-.084,.232],[k*.189,-.036,.248],[k*.164,-.029,.301],[k*.147,-.058,.33]],.011,shine,.28)
    oval(k*.081,-.387,.484,.038,.047,.049,ink)
    arc([[k*.115,-.394,.465],[k*.108,-.347,.479],[k*.088,-.348,.519],[k*.076,-.367,.531]],.012,shine,.13)
    arc([[k*.068,-.458,.49],[k*.108,-.428,.404],[k*.108,-.374,.332]],.006,ink)
    arc([[k*.127,.109,-.036],[k*.171,.048,.046],[k*.172,-.116,.162],[k*.159,-.199,.236],[k*.127,-.36,.397]],.018,leather,.13)
    arc([[k*.127,-.361,.397],[k*.125,-.314,.458],[k*.095,-.327,.508],[k*.079,-.342,.534]],.018,leather,.13)
    gem(k*.079,-.342,.534,.019,gold)
    if(high){
      arc([[k*.18,-.086,.16],[k*.189,-.009,.193],[k*.152,.029,.264],[k*.103,.014,.305]],.008,gold,.54)
      arc([[k*.102,-.326,.416],[k*.137,-.202,.328],[k*.159,-.128,.221],[k*.171,-.034,.149]],.011,gold,.57)
      arc(run(16,u=>visor(.5+.413*k,u)),.003,bronze,.42)
      for(let j=0;j<8;j++)gem(...visor(.5+.404*k,j/8),.009,polish)
    }
    gem(k*.121,-.365,.394,.033,gold)
    if(high)arc(run(13,t=>[k*.128,.045*sin(tau*t)-.366,.045*cos(tau*t)+.379]),.006,polish,.62)
   }
   const crown=(u,t)=>[0,.104+.283*sin(2.26*t)-.192*t*t*t*cos(3.12*u),.186-.291*u+t*(.294-.493*u)]
   for(const k of ss)grid(high?38:9,high?19:5,(u,t)=>{
      const q=crown(u,t);q[0]=k*(.032-.027*t+.009*sin(u*73))
      pt(q,wine,.13,.86+.22*sin(u*91))
   })
   for(let i=0;i<(high?178:18);i++){
     let u=rnd(),x=(rnd()-.5)*.112
     const f=(t,q)=>{const a=crown(u,t);a[0]=x*(.58+.42*t)+q*(.022-.019*t);a[1]+=.014*q;a[2]+=.017*q;return a}
     let extent=.95+.059*rnd()
     grid(2,high?8:4,(a,t)=>pt(f(t*extent,a*2-1),i%4?i%2?red:wine:flame,.09,.43+.62*sin(t*PI)))
   }
 }
 if(mounted)buildCourser()
 pack()
 const axis=v(0,1,0),carry=v(.91,.077,-.434).normalize(),drop=v(-.124,-.878,.48).normalize()
 const swing=v(-.16,-.25,1).normalize(),direction=v()
 const blink=eyelids(head,eyes,2.86)
 const ripple=cloakMotion(cape,mounted)
 world.userData.tick=(time,state='idle',phase=(time*1.35)%1,locomotionSeconds=time)=>{
   const walk=state==='walk'||state==='climb',attack=state==='attack'
   const g=gait(locomotionSeconds,mounted),a=walk?sin(g):0,h=attack?impact(phase,.16):0
   const breath=sin(time*2.7),dip=walk?(mounted?saddleDrop(g):hipDrop(g)):0
   blink(time)
   ripple(time,walk,g,h)
   torso.position.y=seat+dip+.004*breath
   torso.rotation.y=.061*a-.29*h
   torso.rotation.x=.021+.082*h
   head.rotation.y=.117*sin(time*1.74)+.275*h
   head.rotation.x=-.031+.025*breath
   cape.rotation.x=.061*sin(time*2.325)+.298*walk
   for(let i=0;i<2;i++){
     const k=ss[i],leg=legs[i]
     leg.position.y=seat-.035+dip
     if(walk&&!mounted){stepLeg(k,leg,shins[i],ankles[i],g,.118);continue}
     if(!mounted)ankles[i].rotation.set(0,0,0)
     leg.rotation.z=k*(mounted?.55:.1)
     leg.rotation.x=mounted?-1.039:.416*a*k-.043
     shins[i].rotation.x=mounted?.97:.075+(walk?.62*Math.max(0,k*cos(g)):0)
   }
   arms[0].rotation.x=mounted?-.095-.967*h:.025*breath-.33*h
   arms[1].rotation.x=mounted?-.053:.336*a+.031*breath
   // The guard lifts the mace clear of both plumes before the forward stroke.
   // The rider cuts down outside the bridle with the mace clear of the horse.
   direction.copy(mounted?drop:carry).lerp(swing,h)
   if(mounted){
      direction.y-=.807*h*h
      direction.x-=.33*sin(PI*h)
   }else{
      direction.y+=1.36*sin(PI*h)
      direction.z-=.36*sin(PI*h)
   }
   mace.quaternion.setFromUnitVectors(axis,direction.normalize())
   if(mounted)trot(time,walk,g,a,breath,dip)
 }
 world.userData.dispose=dispose
 world.userData.tick(0)
 return world
}
