import {armour,complexion} from './heroSurface.js'
import {gait,stepLeg,hipDrop,impact,cloakMotion,eyelids} from './heroMotion.js'
import * as T from 'three'
import {sit,reach} from './riding.js'

// Spartan shield bearer. Each moving part is a single indexed mesh. All the
// fabric, tooling, heraldry and metalwork are generated at load time.
export function spartan(color='#224e92',showcase=false,mounted=false){
 const high=showcase,{sin,cos,PI,abs,sqrt,pow}=Math,tau=PI*2,ss=[-1,1]
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rgb=x=>new T.Color(x)
 const gold=0xc39858,bronze=0x9b7754,rim=0xd4b582,steel=0x878888,iron=0x544d49,plate=0x473b35,
   leather=0x422b24,hide=0x714431,ink=0x1d1617,skin=0xc38362,warm=0x914d3b,
   red=0xb31122,crimson=0x921320,scarlet=0xe02027,oxblood=0x53141c,team=rgb(color)
 let seed=2047
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const world=new T.Group();world.name='Spartan'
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
   if(c===skin&&P.name==='Corinthian helm')complexion(clr,q,.164)
   xyz.push(...q);colors.push(clr.r,clr.g,clr.b);finish.push(m,.815-m*.78,c===skin?1:c===leather||c===hide?2:m===.17?3:0)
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
 function loft(rows,c,m=0,n=high?32:8,shape=null){
   grid(n,rows.length-1,(u,t,i,j)=>{
     let [y,rx,rz,x=0,z=0,shade=1]=rows[j],a=tau*u
     let q=[x+rx*sin(a),y,z+rz*cos(a)]
     if(shape)q=shape(q,a,t,j)
     pt(q,c,m,shade)
   },true)
 }
 function oval(x,y,z,rx,ry,rz,c,m=0,n=high?15:6,h=high?10:4){
   grid(n,h,(u,t)=>{
     const a=tau*u,b=(t-.5)*PI
     pt([x+rx*sin(a)*cos(b),y+ry*sin(b),z+rz*cos(a)*cos(b)],c,m)
   },true)
 }
 function cyl(A,B,r,R,c,m=0,n=high?10:6){
   const a=v(...A),b=v(...B),d=b.clone().sub(a).normalize()
   const x=d.clone().cross(abs(d.z)>.94?Y:Z).normalize(),z=x.clone().cross(d)
   // Do not cap the tiny joined segments of field-model cords.
   if(!high&&Math.max(r,R)<.011){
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
 function rod(a,b,r,c,m=0,n){if(high||r>=.003)cyl(a,b,r,r,c,m,high?n:4)}
 function path(arr,r,c,m=0,n=6){for(let i=1;i<arr.length;i++)rod(arr[i-1],arr[i],r,c,m,n)}
 function ribbon(path,w,c,m=0){
   grid(1,path.length-1,(u,t,i,j)=>{
     const a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)],d=path[j],dx=b[0]-a[0],dy=b[1]-a[1]
     const f=(u-.5)*w/Math.max(.0001,Math.hypot(dx,dy))
     pt([d[0]+dy*f,d[1]-dx*f,d[2]],c,m)
   })
 }
 function band(x,y,z,a,b,h,c,m=0,n=high?26:8){
   loft([[-.5,.95,.56],[-.39,1,.91],[.36,1,1],[.5,.95,1.14]].map(([k,r,l])=>[y+h*k,a*r,b*r,x,z,l]),c,m,n)
 }
 function gem(x,y,z,r,c,m=.58){
   if(!high&&r<.0064)return
   oval(x,y,z,r,r,r*.79,c,m,high?9:4,high?6:2)
 }
 function poly(arr,c,m=0,k=1){
   const j=xyz.length/3;for(const q of arr)pt(q,c,m,k)
   for(let i=2;i<arr.length;i++)indices.push(j,j+i-1,j+i)
 }
 function trim(points,r,c,m=.3,sides=5){
  const pts=points.map(a=>v(...a)),strips=pts.map((p,j)=>{
   const d=pts[Math.min(j+1,pts.length-1)].clone().sub(pts[Math.max(j-1,0)]).normalize()
   const x=d.clone().cross(abs(d.z)>.94?Y:Z).normalize(),z=x.clone().cross(d)
   return [x,z]
  })
  grid(sides,pts.length-1,(u,t,i,j)=>{
   const [x,z]=strips[j],k=tau*u
   pt(pts[j].clone().addScaledVector(x,r*sin(k)).addScaledVector(z,r*cos(k)).toArray(),c,m)
  },true)
 }
 const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const trunk=part(world,'Bell cuirass',0,.96,0)
 const kilt=part(world,'Pleated tunic',0,.96,0)
 const fold=(a,t)=>sin(a*16+.68*t)*.018+sin(a*29-t)*.007+sin(a*6+t)*.008
 const linen=(a,t,tint=0)=>{
  let w=fold(a,t)*(.81-.63*t)+tint
  return [(w+.324-.193*t-.022*sin(t*3.1))*sin(a),-.273+.378*t-.029*cos(a*3.1)*(1-t),(.235+w-.196*t)*cos(a)]
 }
 grid(high?160:28,high?12:3,(u,t)=>pt(linen(u*tau,t),crimson,0,.81+fold(u*tau,t)*12+.12*t),true)
 if(high)for(const h of [.031,.096])grid(136,1,(u,t)=>pt(linen(u*tau,h+t*.012,.0013),h>.07?oxblood:red),true)
 if(high)grid(320,1,(u,t)=>pt(linen(u*tau,.065+t*.01+.017*sin(40*u*tau),.0014),oxblood),true)
 part(trunk,'Breastplate')
 loft([[-.103,.195,.143],[.024,.189,.138],[.15,.161,.123],[.244,.173,.127],[.375,.224,.151],[.501,.235,.130],[.573,.178,.117],[.622,.101,.084]],plate,.34,high?64:12,([x,y,z],a)=>{
  const front=Math.max(0,cos(a))
  return [x,y+.037*front**6*(y<.12?-1:1),z+.009*sin(a*12)*front]
 })
 // A composite breastplate with paired muscle panels, embossed arches and belted waist.
 for(let k of ss){
  const shape=(u,t)=>{
   const x=u*.204+.003,z=.16*sqrt(1-.93*u*u)+.014+.031*sin(PI*t)*sin(PI*u)
   return [k*x,.355-.034*sin(PI*u)-.015*u+(.206+.032*sin(PI*u))*t,z-.029*t*t]
  }
  grid(high?20:7,high?11:3,(u,t)=>pt(shape(u,t),plate,.45,.82+.21*t))
  trim(seq(high?21:6,u=>shape(u,0)),.005,bronze,.54)
  if(high){
   trim(seq(18,u=>shape(u,.047)),.002,hide,.33)
   for(let h of [0,.83])gem(...shape(.815,.11+h),.006,gold)
  }
 }
 for(const [h,r,c] of [[.157,.179,iron],[.116,.186,ink],[.062,.193,leather],[.011,.2,iron],[-.027,.202,bronze]]){
  const w=h===-.027?.013:.062
  loft([[h-w*.5,r,r*.767,0,0,.65],[h-w*.33,r+.002,r*.777],[h+w*.5,r-.004,r*.75]],c,c===iron?.54:.27,high?44:12,([x,y,z],a)=>[x,y-.079*Math.max(0,cos(a))**4,z])
 }
 if(high){
   const line=(u,t)=>{
    let a=(u-.5)*3.2
    return [.214*sin(a),-.021-.066*cos(a)**4-.032*t,.166*cos(a)]
   }
   for(let h of [0,1]){
    trim(seq(31,u=>line(u,h)),.004,bronze,.54)
   }
   grid(44,1,(u,t)=>pt(line(u,t),iron,.58))
 }
 if(high)for(let i=-6;i<=6;i++){let a=i*.20;gem(.194*sin(a),.059-.079*cos(a)**4,.154*cos(a),.0045,bronze)}
 loft([[.515,.113,.1],[.636,.083,.086],[.723,.088,.086]],skin)
 // Folded scarlet chlamys pinned with a bronze brooch.
 const drape=(a,t)=>{
  const f=Math.max(0,cos(a)),w=.105+t*.256+.007*cos(a*8-t*4)
  return [sin(a)*w,.642-.097*t-.052*f**5*t+.009*sin(a*7-4*t)+.06*sin(t*PI)+.008*cos(t*33+a*6),cos(a)*(.115+.089*t+.011*cos(a*9+7*t))+.01*f**6]
 }
 grid(high?90:18,high?28:4,(u,t)=>pt(drape(u*tau,t),red,0,.83+.14*sin(t*28+u*12*PI)),true)
 oval(0,.497,.213,.039,.039,.017,ink,.24)
 oval(0,.498,.222,.035,.035,.013,gold,.57)
 oval(0,.498,.229,.027,.027,.011,bronze,.56)
 if(high)for(let j=0;j<20;j++)gem(.031*sin(tau*j/20),.498+.031*cos(tau*j/20),.232,.0027,rim)
 const cloak=part(trunk,'Scarlet cloak',0,.596,-.139)
 const cloth=(u,t)=>{
  const x=u*2-1,w=(.23+.151*t+.049*sin(t*PI)),a=x*4.76+.74*sin(t*3+1.6*x)
  const rip=t**14*(.023*cos(11*a)+.021*sin(8*a)+.019*sin(26*a))
  if(mounted)return [x*w+.076*sin(t*2.7)*t,-t*.47+.034*x*x+t*.033*cos(a*1.5)+rip,-.035-.621*t-.089*sin(t*PI)+(.015+.028*t)*sin(a*3.5)+.013*sin(a*7)-.022*x*x]
  return [x*w+.076*sin(t*2.7)*t,-t*1.324+.034*x*x+t*.033*cos(a*1.5)+rip,-.035-.213*t-.089*sin(t*PI)+(.015+.028*t)*sin(a*3.5)+.013*sin(a*7)-.022*x*x]
 }
 grid(high?109:16,high?40:6,(u,t)=>pt(cloth(u,t),red,0,.69+.21*sin(u*31+.4*t)+.079*sin(t*12)))
 if(high)for(const h of [.92,.934])grid(90,1,(u,t)=>{
  let [x,y,z]=cloth(u,h+t*.003);pt([x,y,z-.001],crimson)
 })
 const legs=[]
 for(const k of ss){
  const thigh=part(world,'Thigh',k*.112,.962,0)
  loft([[-.491,.039,.06],[-.455,.073,.077],[-.407,.077,.084,0,.008],[-.354,.079,.095,0,-.004],[-.284,.093,.106,-.004*k],[-.207,.083,.086,-.033*k,-.011],[-.154,.047,.048,-.073*k],[.001,.036,.035,-.079*k]],skin,0,high?25:9)
  oval(0,-.426,.057,.061,.056,.031,skin)
  const shin=part(thigh,'Greave',0,-.432,0)
  loft([[-.466,.043,.041],[-.414,.047,.056],[-.283,.052,.069,0,-.005],[-.185,.071,.084,0,-.014],[-.087,.076,.081,0,-.014],[0,.071,.073]],skin,0,high?20:7)
  const ridge=(a,t)=>{
   const w=.055+.029*sin(.722*t*PI)+.009*cos(t*PI*3)
   return [sin(a)*w,t*.38-.446+.056*Math.max(0,cos(a))**5*t+.016*(1-t)*cos(a),cos(a)*(w+.009)+.014*Math.max(0,cos(a))**9]
  }
  grid(high?33:8,high?13:4,(u,t)=>pt(ridge((u-.5)*3.95,t),plate,.51))
  for(let t of [0,1])trim(seq(high?30:8,u=>ridge((u-.5)*3.95,t)),.004,bronze,.52)
  for(const [h,x,z] of [[-.101,.089,.111],[-.212,.095,.113],[-.352,.071,.096]]){
   band(0,h,-.007,x,z,.038,leather)
   if(high){
    band(0,h+.016,-.007,x+.001,z+.0015,.004,hide)
    gem(x*k*.994,h,.008,.006,bronze)
   }
  }
  // Sole, arch, toe straps, cross-wraps at the ankle.
  const foot=part(shin,'Sandals',0,-.434,0)
  loft([[-.092,.071,.153,0,.059],[-.089,.079,.159,0,.059],[-.066,.077,.16,0,.06],[-.062,.067,.153,0,.059]],leather,.04,high?35:10)
  oval(0,-.047,.051,.069,.042,.131,skin)
  oval(0,-.02,.024,.054,.068,.082,skin)
  if(high)for(let j=0;j<5;j++)oval(k*(j*.029-.057),-.053,.175-.004*j,.017,.021-j*.001,.034,skin)
  for(const [h,dz,w] of [[.026,.061,.021],[.079,-.04,.02],[.141,.003,.022]])grid(high?18:6,1,(u,t)=>{
   const a=(u-.5)*PI
   pt([.079*sin(a),-.065+(.128-.5*h)*cos(a),h+t*w+u*dz],leather)
  })
  legs.push({k,thigh,shin,foot})
 }
 const eyes=[]
 const head=part(trunk,'Corinthian helm',0,.638,.017)
 loft([[.031,.045,.054,0,.048],[.048,.066,.071,0,.039],[.101,.092,.097,0,.022,.7],[.147,.099,.098,0,.016,.47],[.171,.093,.094,0,.011,.59],[.212,.101,.106],[.245,.087,.092],[.27,.05,.058]],skin)
 if(high){
  oval(0,.098,.113,.034,.013,.012,warm)
  oval(0,.074,.115,.029,.006,.006,warm)
  oval(0,.079,.119,.027,.0029,.005,ink)
  oval(0,.056,.097,.045,.031,.019,skin)
 }
 for(let k of ss){
  const lids=xyz.length
  oval(k*.043,.166,.091,.031,.015,.015,ink)
  if(high){
   oval(k*.043,.163,.098,.019,.005,.008,0x846143)
   oval(k*.043,.164,.105,.008,.007,.003,0x231716)
   gem(k*.043,.166,.109,.0017,0xf4eee2)
  }
  eyes.push([lids,xyz.length,.163,k])
 }
 const shell=([x,y,z],a)=>[x,y+.039*abs(sin(a))*Math.max(0,cos(a))*(y<.23?1:0),z+Math.max(0,cos(a))**16*.018]
 loft([[.174,.122,.136],[.19,.123,.14],[.237,.123,.131],[.278,.113,.117],[.31,.091,.092],[.335,.054,.062],[.346,.001,.001]],0xb0814b,.61,high?55:15,shell)
 for(const k of ss){
  // Brow fold and cheekpiece, offset eye openings, turned lower edges.
  const brow=(u,t)=>{
   const a=u*1.35
   return [k*.126*sin(a),.177+.034*sin(a*1.29)+t*(.105-.06*sin(a)),.141*cos(a)+.018*(1-u)**7-.015*t]
  }
  grid(high?23:6,2,(u,t)=>pt(brow(u,t),bronze,.64,.65+.21*t))
  trim(seq(high?19:5,u=>brow(u,0)),.0037,0xb49973,.62)
  trim(seq(high?21:5,u=>brow(u,1)),.0032,rim,.57)
  const cheek=(u,t)=>{
   const a=.238+u*(PI-.238)-.072*(1-t)
   const top=.143+.022*sin(Math.min(u*4,1)*PI*.44)+Math.min(u*3,1)*.063
   const bottom=-.009+.081*Math.min(1,u*2.39)+.012*sin(a*3)
   return [k*(.123+.002*t)*sin(a),bottom+(top-bottom)*t,(.149-.011*t)*cos(a)-.013]
  }
  grid(high?37:11,high?8:3,(u,t)=>pt(cheek(u,t),0xad7844,.6,.77+.18*sin(PI*t)))
  trim(seq(high?23:7,u=>cheek(u,0)),.0038,bronze,.53)
  trim(seq(high?14:4,u=>cheek(.35*u,1)),.004,rim,.49)
  trim(seq(4,t=>cheek(0,t)),.0038,bronze,.59)
  for(let j=0;j<6;j++){
    const line=(u,t)=>{
     const q=cheek(.025+.018*j+.025*u,.224+.066*j+.28*u+.034*t)
     q[2]+=.0028
     return q
    }
    grid(high?9:4,1,(u,t)=>pt(line(u,t),j%2?gold:rim,.58))
  }
  if(high)for(let a of [.49,.75,.93])gem(...cheek(a,.52),.004,bronze)
 }
 const nasal=[[0,.101,.154],[.013,.111,.151],[.016,.158,.146],[.022,.186,.15],[.026,.256,.139],[0,.282,.127]]
 for(let k of ss)grid(2,nasal.length-1,(u,t,i,j)=>{
  const [x,y,z]=nasal[j]
  pt([k*u*x,y,z+.014*(1-u)],0xb48651,.63,.94-.15*u)
 })
 // A raised ridge catches the sun across the nasal.
 for(const k of ss)trim([[0,.111,.169],[k*.012,.16,.157],[k*.015,.201,.156],[0,.259,.153]],.0022,rim,.61)
 gem(0,.228,.161,.008,oxblood,.25)
 // Curved crest with alternating locks of horsehair, a bronze mount and individual flyaways.
 const plume=(u,t,x)=>{
  const a=-.64+u*2.44
  const w=.179+t*(.128+.022*cos(u*4)+.018*sin(u*9)+.094*u**4)
  return [x+.009*sin(u*8.6)*t,.191+w*cos(a)-.02*t*u,-w*sin(a)-.075*t*t]
 }
 for(let k of ss){
  grid(high?28:10,2,(u,t)=>pt(plume(u,-.319+.379*t,k*.017),bronze,.62))
  trim(seq(high?26:9,u=>plume(u,.063,k*.018)),.005,gold,.52)
  grid(high?85:13,high?12:3,(u,t)=>pt(plume(u,t,k*(.014+.021*t**.75)),crimson,0,.36+.45*t+rnd()*.36))
 }
 grid(high?109:12,high?19:3,(u,t)=>pt(plume(u,high?.96+.072*rnd():1,(t-.5)*.069),red,0,.61+rnd()*.49))
 for(let i=0;i<(high?265:45);i++){
   const u=(i+.5)/(high?265:45),k=i%2?1:-1
   grid(1,high?12:3,(v,t)=>pt(plume(u+(v-.5)*.006-.012*t*t,t*(.95+.075*sin(i)),k*(.016+t*.029)),i%5?crimson:scarlet,.05,.43+.62*t))
 }
 if(high)for(let i=0;i<720;i++){
   const h=.98+.11*rnd(),eta=rnd(),x=(rnd()-.5)*.073
   grid(1,2,(u,t)=>pt(plume(eta-t*.009,.92+t*(h-.92),x+.003*u),i%4?crimson:scarlet,0,.42+.45*rnd()))
 }
 if(high)for(let i=0;i<380;i++){
   const k=i%2?-1:1,theta=rnd(),h=.8+.36*rnd(),x=rnd()*.025+.015
   grid(1,9,(u,t)=>pt(plume(theta+(u-.5)*.008*(1-t),t*h,k*(.012+t*x)),i%3===0?scarlet:crimson,0,.32+t*.74))
 }
 const arms=[]
 for(const k of ss){
  const upper=part(trunk,'Shoulder',k*.232,.542,0)
  loft([[-.345,.055,.057],[-.317,.059,.069],[-.238,.066,.081],[-.169,.078,.092],[-.12,.071,.085],[-.062,.085,.098],[.013,.074,.081],[.033,.048,.045],[.051,.022,.035]],skin,0,high?24:8)
  oval(0,-.153,.049,.061,.096,.043,skin)
  band(0,-.137,0,.083,.105,.038,team)
  band(0,-.176,0,.08,.096,.014,leather)
  if(high)band(0,-.119,0,.084,.106,.006,gold,.5)
  const fore=part(upper,'Vambrace',0,-.32,0)
  loft([[-.274,.043,.039],[-.205,.045,.042],[-.096,.069,.069],[-.018,.059,.065],[.025,.05,.051]],skin,0,high?24:8)
  loft([[-.265,.046,.048],[-.22,.053,.054],[-.095,.071,.072],[-.061,.073,.071],[-.023,.072,.077]],plate,.34,high?24:8,([x,y,z],a)=>[x,y+(y>-.06?.023*cos(a):0),z])
  for(let h of [0,1,2,3]){
   const y=-.245+h*.054,w=.054+h*.0068
   band(0,y,0,w,w,.022,h%3===0?leather:hide)
   if(high){
    band(0,y+.01,0,w+.001,w+.001,.004,bronze,.48)
    gem(k*w,y,.005,.0046,bronze)
   }
  }
  const hand=part(fore,'Hand',0,-.314,0)
  oval(0,.007,0,.051,.071,.05,skin)
  for(let i=0;i<4;i++)oval(-k*.022,-.036,.042-i*.026,.042,.035-i*.003,.017,skin)
  oval(-k*.045,.005,.036,.023,.041,.025,skin)
  arms.push({upper,fore,hand})
 }
 const sword=part(arms[0].hand,'Kopis',.028,0,0)
 cyl([0,0,-.123],[0,0,.095],.024,.02,ink,.1)
 if(high)for(let i=0;i<17;i++)cyl([0,0,-.11+.012*i],[0,0,-.106+.012*i],.025,.025,hide,.05)
 oval(0,0,-.124,.033,.039,.028,bronze,.59)
 oval(0,0,.093,.033,.084,.013,gold,.56)
 const blade=(u,t)=>{
  const w=.027+.006*cos(PI*t*3)+.017*t
  const end=1-t**6
  return [.005-.086*t*t,.042*sin(PI*t)-.055*t*t+(u-.5)*2*w*end,.103+.601*t]
 }
 for(const k of ss){
  grid(5,high?28:9,(u,t,i)=>{
   const p=blade(u,t)
   p[0]+=k*.011*(1-t**4)*[0,.62,1,.99,.3,.2][i]
   pt(p,i===0||i===5?0xcbd6d6:i===3?0x5c6266:steel,.68)
  })
 }
 const shield=part(arms[1].hand,'Lambda aspis',.018,.025,.092)
 const R=.423
 const face=(x,y,z=0)=>[x*R,y*R,.151*(1-x*x-y*y)+z]
 const ring=(a,r,z)=>face(sin(a)*r,cos(a)*r,z)
 // The broad bronze bowl is dished on both sides, with a folded rim and painted chevron.
 grid(high?124:24,high?39:6,(u,t)=>{
  t=.09+t*.91
  const dep=high?.0015*(rnd()-.5):0
  pt(ring(tau*u,t,dep*t**.25),0x976543,.61,high?.62+.48*rnd()*t**.125:.95)
 },true)
 const dome=high?124:24,start=pt(face(0,0,.0001),0x976543,.61,.85)
 for(let i=0;i<dome;i++)pt(ring(tau*i/dome,.106,.0007),0x976543,.61,.84)
 for(let i=0;i<dome;i++)indices.push(start,start+1+i,start+1+(i+1)%dome)
 grid(high?60:16,high?14:4,(u,t)=>pt(ring(tau*u,t,-.018),leather,.21,.6+t*.47),true)
 const bead=[[.945,0],[.952,.005],[.961,.011],[.984,.01],[1,.002],[1,-.019],[.992,-.023],[.962,-.024],[.945,-.018]]
 grid(high?100:24,bead.length-1,(u,t,i,j)=>pt(ring(tau*u,...bead[j]),j===2?bronze:iron,.58),true)
 if(high)for(let i=0;i<32;i++){
   let a=tau*i/32
   gem(...ring(a,.967,.012),.005,bronze)
   gem(...ring(a,.967,-.025),.005,iron)
 }
 for(let k of ss){
  grid(high?9:3,high?46:10,(u,t)=>{
   const x=k*t*(.668-.148*u), y=.411-.238*u-t*(1.061-.099*u)
   pt(face(x,y,high?.0034:.009),high?0xaa1018:0xe31520,.17,high?.72+.38*rnd():1)
  })
 }
 // Meander border and repoussé boss around the red lambda.
 for(const radius of [.796,.922])grid(high?148:45,1,(u,t)=>pt(ring(tau*u,radius+t*.012,.0078),rim,.58))
 for(let i=0;i<24;i++){
   const pattern=[[0,.812],[.8,.812],[.8,.898],[.19,.898],[.19,.852],[.55,.852]]
   const point=([a,r])=>ring(tau*(i+a)/24,r,.009)
   for(let j=1;j<pattern.length;j++){
    const [u,r]=pattern[j-1],[v,t]=pattern[j]
    const du=u===v?.056:0,dr=r===t?.013:0
    poly([point([u,r]),point([v,t]),point([v+du,t+dr]),point([u+du,r+dr])],rim,.61)
   }
 }
 for(let k of ss)for(let b of [0,1])grid(1,high?28:10,(u,t)=>{
   const x=k*t*(.668-.148*b),y=.411-.238*b-t*(1.061-.099*b)
   pt(face(x+.013*k*u,y,.011),gold,.5)
 })
 if(high)for(let i=0;i<470;i++){
   const theta=rnd()*tau,len=rnd()**6*.19+.003,r=rnd()**.34*.91
   const [x,y,d,p]=[r*cos(theta),r*sin(theta),rnd()*tau,.0007+rnd()*.0033],sh=rnd()>.36?0x302927:0xc2beab
   grid(1,3,(u,t)=>{
    const l=len*(t-.5),w=(u-.5)*p*(1.1-.7*t)
    pt(face(x+l*cos(d)+w*sin(d),y+l*sin(d)-w*cos(d),.0041),sh,.41)
   })
 }
 cyl([0,-.126,-.094],[0,.121,-.094],.013,.013,hide)
 for(let k of ss)cyl([0,k*.119,-.094],[0,k*.119,.126],.012,.013,bronze,.39)
 pack()
 if(mounted)sit(legs)
 const blink=eyelids(head,eyes,1.64)
 const ripple=cloakMotion(cloak,mounted)
 world.userData.tick=(time,action='idle',phase=(time*1.35)%1,locomotionSeconds=time)=>{
   const walk=action==='walk'||action==='climb',attack=action==='attack'||action==='strike'
   const breathe=sin(2.42*time),g=gait(locomotionSeconds,mounted),w=walk?sin(g):0
   const hit=attack?impact(phase,.166):0
   blink(time)
   ripple(time,walk,g,hit)
   const swing=attack?sin(phase*tau):0
   if(mounted){
     kilt.scale.set(1.05,.44,1.06)
     trunk.position.y=.96+.003*breathe+(walk?.009*cos(g*2):0)
     trunk.rotation.set(.044+.043*walk+.192*hit,-.09+.042*w+.254*hit,0)
     head.rotation.set(-.044+.022*sin(time*2.35)-hit*.092,-trunk.rotation.y+.034+.068*sin(time*1.31),.016*cos(time*1.68))
     cloak.rotation.x=.044*sin(time*2.38)+walk*.206+hit*.117
     cloak.rotation.z=.032*sin(time*1.39)
     reach(arms[0],-.516+.124*hit-.094*swing,.389+.128*swing-.129*hit,.193+.339*hit,-.814-.423*swing+1.353*hit+.028*w,-.297+.173*hit,-.147)
     reach(arms[1],.547,.299+.018*w,.223+.039*hit,-.038,1.179+.068*hit,0)
     return
   }
   const dip=walk?hipDrop(g):-.026*hit
   for(const {k,thigh,shin,foot} of legs){
     thigh.position.y=.95+dip
     if(walk){stepLeg(k,thigh,shin,foot,g,.092);continue}
     thigh.rotation.z=k*(.159)
     thigh.rotation.x=-k*(.131+hit*.134)-.086
     shin.rotation.x=.138+.152*hit
     foot.rotation.x=-thigh.rotation.x-shin.rotation.x
     foot.rotation.y=k*(.24)
     foot.rotation.z=-thigh.rotation.z
   }
   // Keep the waist over the hips as the chest twists. Let the forward thigh
   // lift and carry the pleats during a lunge.
   kilt.position.y=.96+dip
   kilt.rotation.x=-.048-.153*hit
   kilt.rotation.y=-.095-.11*hit+.055*w
   kilt.scale.z=walk?1.41:1.04+.125*hit
   trunk.position.x=walk?.022*cos(g):0
   trunk.rotation.z=walk?.031*cos(g):0
   trunk.position.y=.96+dip+.003*breathe
   trunk.rotation.y=-.095+.085*w+.52*hit
   trunk.rotation.x=.021+.023*walk+.115*hit
   head.rotation.y=-trunk.rotation.y+.034+.068*sin(time*1.31)
   head.rotation.x=-.044+.022*sin(time*2.35)-hit*.092
   head.rotation.z=.016*cos(time*1.68)
   cloak.rotation.x=.044*sin(time*2.38)+walk*.206+hit*.117
   cloak.rotation.z=.032*sin(time*1.39)
   const [right,left]=arms
   right.upper.rotation.z=-.262-.225*swing
   right.upper.position.y=.542-.044*hit
   right.upper.rotation.x=.021+.037*breathe+.33*w-hit*1.43-swing*.51
   right.fore.rotation.x=-.32-.192*w+.14*hit-.64*swing
   sword.rotation.order='YXZ'
   sword.rotation.x=1.211-.39*hit-.217*swing-.262*w
   sword.rotation.y=-.745+.697*hit-.46*swing
   sword.rotation.z=-1.42
   left.upper.rotation.x=.237-.092*w+.18*hit
   left.upper.rotation.z=.357
   left.fore.rotation.x=-1.482+.053*breathe+.093*hit
   shield.rotation.order='ZXY'
   shield.rotation.x=1.268+.024*w-.147*hit
   shield.rotation.y=.633+.025*breathe+.25*hit
   shield.rotation.z=-.211
 }
 world.userData.dispose=()=>{for(const g of parts)g.dispose();mat.dispose()}
 world.userData.tick(0)
 return world
}
