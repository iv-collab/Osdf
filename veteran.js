import {armour,complexion} from './heroSurface.js'
import {gait,stepLeg,hipDrop,impact,cloakMotion,eyelids} from './heroMotion.js'
import * as T from 'three'
import {sit,reach} from './riding.js'

// Ostap of the Ember Steppe. Each moving part is a single indexed mesh. All the
// fabric, tooling, heraldry and metalwork are generated at load time.
export function veteran(color='#254d87',showcase=false,mounted=false){
 const high=showcase,{sin,cos,PI,abs,sqrt,pow}=Math,tau=PI*2,ss=[-1,1]
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rgb=x=>new T.Color(x)
 const gold=0xd49d50,polish=0xffdb87,bronze=0x9d602d,brass=0xc38543,
   steel=0x8798a7,silver=0xd0d8d1,iron=0x394251,night=0x142036,navy=0x202c45,
   leather=0x5d3529,hide=0x844737,boot=0x432725,ink=0x1b1416,cloth=0x60262c,
   flax=0xdbc2a1,hair=0xc4bdb2,skin=0xbf866b,rose=0x985e4c,paint=0x264478,
   azure=rgb(color),wool=azure.clone().lerp(rgb(night),.80)
 let seed=2047
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const world=new T.Group();world.name='Ostap'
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
   if(c===skin&&P.name==='Ostap')complexion(clr,q,.142)
   xyz.push(...q);colors.push(clr.r,clr.g,clr.b);finish.push(m,.815-m*.78,c===skin?1:c===leather||c===hide||c===boot?2:c===hair||m===.17?3:0)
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
 function loft(rows,c,m=0,n=high?28:12,shape=null){
   grid(n,rows.length-1,(u,t,i,j)=>{
     let [y,rx,rz,x=0,z=0,shade=1]=rows[j],a=tau*u
     let q=[x+rx*sin(a),y,z+rz*cos(a)]
     if(shape)q=shape(q,a,t,j)
     pt(q,c,m,shade)
   },true)
 }
 function oval(x,y,z,rx,ry,rz,c,m=0,n=high?14:7,h=high?9:5){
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
 function band(x,y,z,a,b,h,c,m=0,n=high?26:12){
   loft([[-.5,.95,.56],[-.39,1,.91],[.36,1,1],[.5,.95,1.14]].map(([k,r,l])=>[y+h*k,a*r,b*r,x,z,l]),c,m,n)
 }
 function gem(x,y,z,r,c,m=.58){
   if(!high&&r<.0064)return
   oval(x,y,z,r,r,r*.79,c,m,high?(r<.006?5:9):4,high?(r<.006?3:6):2)
 }
 function poly(arr,c,m=0,k=1){
   const j=xyz.length/3;for(const q of arr)pt(q,c,m,k)
   for(let i=2;i<arr.length;i++)indices.push(j,j+i-1,j+i)
 }
 function disc(x,y,z,rx,ry,c,m=0){
   const seg=high?24:12
   for(let i=0;i<seg;i++){
    const a=i/seg*tau,b=(i+1)/seg*tau
    poly([[x,y,z],[x+cos(a)*rx,y+sin(a)*ry,z],[x+cos(b)*rx,y+sin(b)*ry,z]],c,m)
   }
 }
 const red=0x9e3022,teal=0x247975,bone=0xe6d4ad,patina=0x375955,fur=0x493733,black=0x2d201e
 const linear=(a,b,t)=>a+(b-a)*t
 function sweep(arr,c,m=0,steps=high?10:4,width=high?7:4){
  const spline=new T.CatmullRomCurve3(arr.map(q=>v(...q.slice(0,3))),false,'catmullrom')
  const h=steps
  let axis,side,offset,o,p,k,r
  grid(width,h,(u,t,i)=>{
   if(!i){
    p=spline.getPoint(t)
    axis=spline.getTangent(t).normalize()
    if(!side)side=abs(axis.z)>.95?Y:Z
    offset=v().crossVectors(axis,side).normalize();side=v().crossVectors(offset,axis)
    o=t*(arr.length-1)
    k=Math.min(arr.length-2,Math.floor(o))
    r=linear(arr[k][3],arr[k+1][3],o-k)
   }
   const q=p.clone().addScaledVector(offset,cos(u*tau)*r).addScaledVector(side,-sin(u*tau)*r)
   pt(q.toArray(),c,m,.89+.18*u)
  },true)
 }
 function cord(arr,r,c,m=0,sub=12){
  if(high||r>=.004)sweep(arr.map(v=>[...v,r]),c,m,high?sub:5,high?5:3)
 }
 function ring(cx,cy,cz,rx,ry,r,c,m=.54){
  if(!high&&r<.004)return
  const n=high?18:9
  grid(n,high?6:3,(u,t)=>{
    let a=u*tau,b=t*tau
    pt([cx+(rx+cos(b)*r)*sin(a),cy+(ry+cos(b)*r)*cos(a),cz+sin(b)*r],c,m)
  },true)
 }
 const torso=part(world,'Ember harness',0,.93,0)
 const body=[[-.125,.216,.154],[-.045,.211,.157],[.042,.193,.14],[.175,.174,.132],[.239,.181,.137],[.32,.206,.145],[.423,.244,.157],[.523,.269,.171,0,.012],[.591,.28,.164,0,.009],[.656,.275,.14],[.693,.192,.117],[.725,.102,.096],[.73,.005,.005]]
 function profile(y,rows=body){
  let j=1;while(j<rows.length-1&&y>rows[j][0])j++
  const a=rows[j-1],b=rows[j],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])))
  return [1,2,4].map(i=>linear(a[i]||0,b[i]||0,t))
 }
 function plate(a,y,w=0){
  const [rx,rz,z]=profile(y)
  return [sin(a)*(rx+w),y,z+cos(a)*(rz+w)]
 }
 loft(body,0x443832,.31,high?48:20)
 loft([[.62,.105,.085],[.701,.097,.097],[.765,.082,.084],[.872,.096,.094]],skin)
 // Embossed, gilded strips over the lamellar vest
 for(let j=0;j<(high?20:14);j++){
  const n=high?20:14,A=j*tau/n,cell=(u,t,d=0)=>plate(A+(u-.5)*tau/n,.208+t*.463+.035*Math.abs(sin(A)),d)
  grid(high?6:3,high?12:6,(u,t)=>pt(cell(u,t,.005+.004*sin(u*PI)),u===0||u===1?bronze:j%2?0x5c4d42:0x56493f,.51,.5+.51*sqrt(t)))
  let V=high?5:3
  for(let i=0;i<V;i++){
   let f=(a,b,d)=>cell(a,(i+b)/V,d)
   let diamond=[[.5,.04],[.92,.5],[.5,.96],[.08,.5],[.5,.04]]
   for(let p=1;p<diamond.length;p++)
    rod(f(...diamond[p-1],.012),f(...diamond[p],.012),high?.0021:.003,gold,.58,4)
   if(high){
    for(let k of [-1,1])for(let q of [-1,1])gem(...f(.5+k*.104,.5+q*.111,.012),.0037,polish)
    gem(...f(.5,.5,.013),.004,iron)
   }
  }
 }
 for(const i of [0,1,2]){
  const y=.5+.032*i
  const loc=(u,d)=>plate(.52*u,y+.032*u*u,d)
  cord(Array.from({length:10},(_,i)=>loc(i/4.5-1,.026)),.0095,red)
  if(high)for(let k of ss){
   cord(Array.from({length:50},(_,i)=>plate(.52*(i/24.5-1),y+.032*(i/24.5-1)**2+.006*sin(1.46*i)*k,.026+.007*cos(1.46*i)*k)),.0032,k===1?0x601f1b:0xc65332,0,50)
  }
  for(const k of ss){
   const [x,b,z]=loc(k,.033)
   ring(x,b,z,.014,.014,.0038,polish)
   gem(x,b,z+.003,.008,gold)
  }
 }
 // Gold medallion and enamel boss at the throat, suspended on twin cords.
 for(let k of ss){
   const links=Array.from({length:13},(_,j)=>{
     const t=j/12
     return [k*(.15-.15*t),.563-.132*t*(2-t),.179+.034*sin(t*PI*.72)]
   })
   if(high){
    cord(links,.0049,gold,.57)
    for(let j=1;j<12;j+=2)ring(...links[j],.009,.008,.0018,polish)
   }
 }
 oval(0,.419,.197,.052,.059,.012,bronze,.6,high?26:7,high?15:3)
 oval(0,.419,.206,.039,.045,.013,teal,.29,high?23:7,high?13:3)
 for(let n=0;n<12;n++){
  const a=n*PI/6
  poly([[0,.419,.223],[.017*sin(a-.31),.419+.017*cos(a-.31),.222],[.033*sin(a),.419+.038*cos(a),.217],[.017*sin(a+.31),.419+.017*cos(a+.31),.222]],polish,.64)
 }
 // Layered embroidered riding skirt
 for(let n=0;n<11;n++){
  let a=tau*n/11
  let skirt=(u,t,d=0)=>{
   let A=a+(u-.5)*.64-.17*t,dr=.008*cos(29*A)+.007*sin(54*A)
   let length=mounted?.113:.305+.227*(1-cos(a))/2+.14*abs(sin(a))
   return [( .22+t*.12+d+dr)*sin(A),-.002-(length+.031*sin(4*u+a)-.051*cos(4*a))*t,(.163+.064*t+dr+d)*cos(A)-.081*t*(1-cos(A))*.5]
  }
  let tint=n===1||n===10?0x8c644c:n%2?boot:wool
  grid(high?10:4,high?8:4,(u,t)=>pt(skirt(u,t),tint,0,.81+.24*sin(u*9)))
  for(let t of [.86,.97])grid(high?10:5,1,(u,k)=>pt(skirt(u,t+.015*k,.004),brass,.3))
  if(high)for(let j of [0,1])for(let k=0;k<6;k++){
   let m=j?.88:.09,f=k*.122+.1
   path([skirt(m,f,.007),skirt(m+.055,f+.05,.007),skirt(m,f+.102,.007)],.0019,j?bronze:gold,.35,4)
  }
 }
 // Ivory sash and contrasting silk panels
 for(const k of [-1,1,0]){
  const length=mounted?.144:k===0?.37:.5
  const strip=(u,t,d=0)=>[(u-.5)*(k===0?.132:.062)+.046*t*t+.06*k,.059-length*t,.199+.074*sin(1.7*t)+.009*cos(7*u)+d-(k!==0?.027:0)]
  grid(high?12:5,6,(u,t)=>pt(strip(u,t),k===0?bone:azure,.01,.77+.15*cos(7*u)))
  for(let j=0;j<10;j++)rod(strip(j*.1,1),strip(j*.1,1.08+.07*rnd()),.003,k===0?flax:teal)
  for(const y of [.72,.85,.96]){
   grid(12,1,(u,t)=>pt(strip(u,y+.013*t,.003),k===0?hide:brass,.18))
   if(high)for(let i=0;i<5;i++){
    rod(strip(i/5,y-.064,.004),strip((i+.5)/5,y-.024,.004),.0014,bronze,.33,3)
    rod(strip((i+.5)/5,y-.024,.004),strip((i+1)/5,y-.064,.004),.0014,bronze,.33,3)
   }
  }
 }
 band(0,.141,0,.221,.179,.209,0x53332a)
 for(let y of [.035,.087,.103,.155,.171,.245])band(0,y,0,.225,.182,.008,brass,.39)
 for(let y of [.125,.192]){
  band(0,y,0,.229,.188,.041,boot)
  for(let k of ss)rod([.024*k,y-.019,.193],[.024*k,y+.019,.193],.0048,gold,.6)
  for(let k of ss)rod([-.024,y+.019*k,.193],[.026,y+.019*k,.193],.0048,gold,.6)
  rod([-.021,y,.194],[.029,y,.194],.004,polish,.58)
  for(let j=-4;j<=4;j++)if(j)gem(.228*sin(j*.227),y,.188*cos(j*.227),.005,bronze)
 }
 function baldric(a,b=0,w=0){return [(.242+w)*sin(a),.04-.077*sin(a)+b,(.193+w)*cos(a)]}
 grid(44,4,(u,t)=>pt(baldric(tau*u,(t-.5)*.074),hide,.09,t>.75?.65:1),true)
 for(let k of ss)grid(44,1,(u,t)=>pt(baldric(tau*u,.029*k+t*.004,.002),brass,.58),true)
 for(let i=-6;i<=6;i++){
  const a=.231*i
  gem(...baldric(a,0,.003),.008,polish)
  if(high)path([baldric(a+.03,0,.004),baldric(a+.12,.021,.004),baldric(a+.2,0,.004),baldric(a+.12,-.021,.004),baldric(a+.03,0,.004)],.0016,gold,.3,4)
 }
 cyl([0,.04,.194],[0,.04,.228],.044,.044,boot)
 ring(0,.04,.23,.042,.042,.005,gold)
 gem(0,.04,.232,.031,bronze)
 for(let i=0;i<8;i++)gem(.029*sin(i*.785),.04+.029*cos(i*.785),.244,.004,polish)
 // Engraved clasp and pouch with linked carrying rings
 for(const k of ss){
   path([[0,.067,.256],[k*.024,.04,.258],[0,.014,.256]],.0033,gold,.5)
   rod([k*.024,.063,.254],[-k*.024,.017,.254],.0021,gold,.5)
 }
 for(let j=0;j<6;j++)ring(.212+j*.005,-.014-j*.016,.083+j*.002,.01,.013,.004,j%2?bronze:brass)
 oval(.254,-.138,.061,.079,.084,.085,boot)
 oval(.257,-.11,.07,.083,.061,.091,leather)
 band(.254,-.11,.063,.088,.103,.015,hide)
 ring(.259,-.124,.164,.022,.021,.004,gold)
 gem(.259,-.124,.164,.013,brass)
 sweep([[.247,-.13,.027,.039],[.299,-.177,-.018,.048],[.317,-.208,-.201,.041],[.309,-.215,-.332,.034],[.298,-.199,-.434,.002]],leather)
 for(let i=0;i<3;i++){
   cyl([.309,-.205,-.13-.027*i],[.313,-.208,-.145-.027*i],.046,.046,i%2?brass:boot,.42)
 }
 // Drinking horn suspended from a brass chain
 for(let k=0;k<7;k++)ring(-.205-k*.006,.077-k*.02,.034+k*.009,.009,.014,.0038,k%2?gold:brass)
 sweep([[-.234,-.025,.159,.059],[-.279,-.114,.119,.052],[-.284,-.206,.047,.034],[-.249,-.24,-.046,.009],[-.215,-.206,-.078,.001]],bone,.08,16,high?20:9)
 for(let n of [0,1,2,3]){
  let x=-.234-n*.007,y=-.025-n*.013,z=.159-n*.006
  cyl([x,y,z],[x-.005,y-.01,z-.004],.062,.062,n%2?bronze:gold,.54,high?24:9)
 }
 cyl([-.234,-.025,.159],[-.232,-.021,.161],.052,.052,ink,.1,18)
 // Layered fur collar flows into the animal pelt at the back
 const mantle=part(torso,'Wolf pelt',0,.635,-.024)
 function cloak(u,t,d=0){
  let a=(u-.5)*3.29
  let z=.172+.067*t+.021*sin(27*u+1.48*t)
  if(mounted)return [(.333+.051*t+d)*sin(a),.022-(.498+.032*cos(a)+.045*sin(9*a))*t,-(z+d)*cos(a)-.481*t]
  return [(.333+.051*t+d)*sin(a),.022-(.66+.145*cos(a)+.045*sin(9*a))*t,-(z+d)*cos(a)-.039*t-.116*t*t]
 }
 grid(high?58:22,high?16:6,(u,t)=>pt(cloak(u,t),wool,0,.75+.25*cos(27*u+1.48*t)))
 for(let i of [.92,.97])grid(32,1,(u,t)=>pt(cloak(u,i+t*.013,.004),brass,.36))
 for(let i=0;i<(high?550:92);i++){
  let u=rnd(),t=rnd()*.82
  let a=tau*u
  const tuft=(s,b)=>{
   const q=cloak(u+(s-.5)*.046*(1-b)+b*.018*sin(a*8),t+b*(.15+.09*sin(i)),.018+.046*b+.014*sin(PI*s))
   return q
  }
  grid(high?3:2,high?3:1,(s,b)=>pt(tuft(s,b),[0x4b3935,0x372721,0x694e40,0x806450][i%4],.01,.57+.8*b))
 }
 for(let k of ss){
  oval(.186*k,.013,0,.166,.126,.147,fur,.02,high?22:9)
  for(let j=0;j<(high?260:52);j++){
   const a=tau*rnd(),p=PI*.73*rnd(),r=.11+rnd()*.051
   const fx=(u,t)=>[k*(.19+sin(p)*r*cos(a)+t*(.078+.026*sin(a))+.027*(u-.5)*(1-t)),.01+cos(p)*.121-.054*t*t+.019*sin(PI*t)+.018*(1-t)*sin(PI*u),.005+sin(p)*r*sin(a)*.87+t*.066*sin(a)+.042*(u-.5)*(1-t)]
   grid(high?3:2,high?3:2,(u,t)=>pt(fx(u,t),[0x523526,0x76513a,0x644939,0x432d24][j%4],0,.38+.85*t))
  }
 }
 // Combed guard hairs sit over darker tufts at the shoulders.
 for(let k of ss)for(let i=0;i<(high?490:17);i++){
   const a=PI*.92*i/(high?490:17)-.78
   const x=k*(.201+.121*sin(a)),z=.134*cos(a),h=.012+.084*sin(4.21*i)
   const tip=.144+.051*cos(9.1*i)
   grid(1,high?6:3,(u,t)=>{
    const l=.026*(1-t)*(u-.5)
    pt([x+k*.059*t+.013*k*sin(PI*t)+l,h-tip*t+.017*sin(t*5+i),z+.025*t+.033*sin(t*PI)+l],i%4?0x705238:0xb68f66,.08,.42+.78*t)
   })
 }
 // A close-cropped crown, high cheekbones and a squared jaw.
 const eyes=[]
 const head=part(torso,'Ostap',0,.741,.028)
 const face=[[-.005,.014,.025,0,.068,.51],[0,.044,.055,0,.041,.65],[.018,.066,.083,0,.023],[.043,.084,.093,0,.01],[.074,.095,.104],[.107,.097,.105],[.125,.103,.106],[.139,.105,.099,0,-.004],[.149,.104,.096,0,-.005,.67],[.163,.101,.103,0,-.002],[.178,.102,.107,0,-.002],[.214,.103,.114,0,-.012],[.226,.101,.112,0,-.014],[.238,.096,.107,0,-.015],[.249,.089,.101,0,-.016],[.26,.08,.092,0,-.016],[.269,.069,.081,0,-.016],[.278,.054,.066,0,-.016],[.283,.042,.051,0,-.016],[.287,.028,.034,0,-.016],[.29,.001,.001,0,-.016]]
 loft(face,skin,0,high?56:18,([x,y,z],a)=>[x,y,z+Math.max(0,cos(a))*sin(2*a)**2*(y<.178?.014:.006)])
 loft([[.084,.008,.01,0,.106,.57],[.094,.019,.02,0,.112],[.104,.017,.024,0,.112],[.123,.013,.017,0,.108],[.16,.012,.013,0,.1],[.18,.019,.008,0,.095]],skin,0,high?22:8)
 for(let k of ss){
   oval(k*.016,.097,.115,.011,.008,.012,skin)
   oval(k*.015,.092,.123,.006,.003,.004,0x522f26)
   oval(k*.099,.102,-.007,.019,.039,.023,skin)
   oval(k*.105,.106,.005,.011,.029,.012,rose)
   cord([[k*.105,.086,.013],[k*.114,.129,.011],[k*.099,.132,.007]],.0033,skin)
   // Port-wine sockets, upper and lower eyelids, irises under knitted brows.
   const q=(x,y,z)=>[x*k,y,z]
   oval(k*.04,.142,.093,.027,.014,.008,0x733e31)
   const lids=xyz.length
   oval(.04*k,.142,.096,.021,.007,.006,0xbaa890)
   oval(.037*k,.142,.101,.0073,.0073,.0025,0x1c2429)
   if(high){
    oval(.037*k,.141,.103,.0035,.0039,.001,ink)
    gem(.035*k,.144,.104,.0015,0xfffcdd,.05)
    cord([q(.016,.14,.101),q(.037,.148,.104),q(.064,.142,.096)],.0024,0x592c21)
    cord([q(.016,.14,.101),q(.037,.133,.103),q(.062,.14,.097)],.0036,skin)
   }
   eyes.push([lids,xyz.length,.141,k])
   if(high){
    cord([q(.02,.131,.105),q(.04,.126,.104),q(.073,.135,.087)],.0014,rose)
    for(let i=0;i<3;i++)cord([q(.059,.14,.095),q(.076,.137+.005*i,.084),q(.083,.134+.006*i,.072)],.0008,rose)
    cord([q(.019,.104,.117),q(.035,.087,.113),q(.047,.054,.099)],.0019,rose)
    cord([q(.015,.157,.111),q(.009,.17,.109),q(.005,.186,.106)],.0012,rose)
   }
   sweep([[k*.005,.16,.098,.009],[k*.023,.161,.1,.014],[k*.055,.17,.086,.013],[k*.074,.163,.072,.008],[k*.088,.155,.05,.002]],skin)
   sweep([[k*.011,.158,.11,.004],[k*.032,.16,.109,.007],[k*.059,.17,.098,.006],[k*.078,.159,.082,.001]],0x594638)
   if(high)for(let j=0;j<4;j++)cord([q(.015,.155+.002*j,.112),q(.042,.163+.002*j,.111),q(.073,.166+.001*j,.09)],.00095,j%2?0x967965:fur)
   // Individual tapering silver hairs make up both halves of the moustache.
   const whisker=(f,d=0)=>[[.004*k,.082,.112,.012],[k*(.025+f*.01),.075,.122+d,.015],[k*(.045+f*.01),.042,.118+d,.012],[k*(.05+f*.01),-.009,.126+d,.009],[k*(.045+f*.006),-.069+.008*f,.14+d,.004],[k*(.031+f*.007),-.112+.016*f,.15+d,.0002]]
   sweep(whisker(0),0xb2a599,0,high?21:8)
   for(let j=0;j<(high?35:4);j++){
    const f=rnd()*2-1,depth=Math.sqrt(1-f*f)*.012
    sweep(whisker(f,depth).map(([x,y,z,r],i)=>[x+(rnd()-.5)*.003,y+(rnd()-.5)*.01,z-.001*i,r*(high?.19:.39)]),[0xfff8dd,0xdedbc3,0xe9dfc8,0xb4a592][j%4],0,high?16:6,high?4:3)
   }
 }
 // A short healed cut interrupts the brow toward the left temple.
 if(high){
  cord([[-.068,.184,.086],[-.061,.17,.104],[-.054,.151,.101]],.0019,0xac6350)
  cord([[-.05,.133,.105],[-.044,.117,.112],[-.04,.111,.111]],.0015,0xeaa77a)
  for(let i=0;i<150;i++){
   const x=.063*sin(i*7.77),y=.009+.039*(i%13)/13,z=.105-.033*(x/.065)**2
   oval(x,y,z,.00082,.0016,.00097,0x815e4c,0,4,2)
  }
 }
 oval(0,.055,.103,.033,.007,.007,0x804538)
 oval(0,.052,.106,.025,.004,.006,0xa16655)
 ring(.108,.047,.005,.013,.023,.0038,gold)
 gem(.107,.067,.015,.006,polish)
 if(high) for(let j=0;j<3;j++){
  const y=.188+j*.012,z=.105-.001*j
  cord([[-.064,y+.007,z-.022],[-.031,y+.003,z-.004],[0,y,z],[.032,y+.004,z-.004],[.063,y+.006,z-.022]],.00087,rose)
 }
 const lock=(f,d=0)=>[[-.067,.234,-.025+f*.047,.002],[-.025,.29+d*.43,-.016+f*.046,.012],[.038,.286+d,.014+f*.051,.023],[.081+d,.248,.028+f*.048,.022],[.098+d,.176,.029+f*.04,.02],[.107+d,.096,.036+f*.036,.015],[.101+d,.017,.062+f*.023,.011],[.132+d,-.058+f*.035,.084+f*.014,.0003]]
 sweep(lock(0),hair,0,high?28:10)
 for(let j=0;j<(high?57:7);j++){
   const f=rnd()*2-1
   sweep(lock(f,.013+rnd()*.013-.015*f*f).map(([x,y,z,r])=>[x+(rnd()-.5)*.007,y+(rnd()-.5)*.011,z,r*(high?.2:.48)]),[0xd7d0c3,0xe7e2da,0xb2aa9e,0x938776][j%4],0,high?32:8,high?4:3)
 }
 // Leg joints, boot welts, greaves, straps and laces.
 const legs=[]
 for(let k of ss){
  const upper=part(world,'Leg',k*.114,.919,0)
  loft([[-.478,.057,.061],[-.424,.063,.071],[-.366,.084,.086],[-.214,.085,.092],[-.1,.09,.112],[.03,.073,.102]],cloth,0,high?20:9,([x,y,z],a,t)=>[x+.005*sin(6*a+t*3),y,z+.005*sin(8*a+4*t)])
  band(0,-.339,0,.086,.093,.033,leather)
  for(let j=0;j<4;j++){
    const y=-.409+.018*j
    grid(high?18:9,high?6:3,(u,t)=>{
      const a=tau*u,r=.07+.017*sin(PI*t)+j*.0015
      pt([r*sin(a),y+t*.029+.012*sin(2*a+.51*j),r*cos(a)*1.09],cloth,0,.7+.33*sin(t*PI))
    },true)
  }
  const lower=part(upper,'Boot',0,-.435,0)
  loft([[-.441,.062,.094,0,.044],[-.379,.053,.066],[-.315,.047,.061],[-.249,.063,.066],[-.16,.071,.082],[-.079,.066,.071],[-.019,.063,.072]],boot,.055)
  for(let m of ss)path([[m*.056,-.138,.049],[m*.052,-.175,.06],[m*.042,-.301,.043],[m*.041,-.339,.043]],.0037,hide)
  for(const [a,w,d] of [[-.08,.074,.08],[-.127,.075,.086],[-.341,.057,.069]]){
   band(0,a,0,w,d,.031,leather)
   band(0,a+.014,0,w+.001,d+.002,.005,brass,.39)
   gem(.046*k,a,.78*d,.01,polish)
  }
  oval(0,-.021,.05,.062,.074,.038,iron,.53)
  oval(0,-.02,.067,.053,.06,.025,steel,.54)
  gem(0,-.021,.092,.013,gold)
  for(const s of ss){
   for(let j=0;j<6;j++){
    const y=-.34+j*.033,z=.065+j*.004
    rod([s*.029,y,z],[-s*.029,y+.029,z+.002],.0025,hide)
    if(high)gem(s*.029,y,z,.0042,brass)
   }
  }
  // Repoussé shin guards
  const shin=(u,t,d=0)=>[(.06+.024*t)*sin(u),-.36+t*(.294+.025*cos(u)),(.075+.03*t+.012*sin(t*PI))*cos(u)+d]
  grid(10,6,(u,t)=>pt(shin(u*2.7-1.35,t),patina,.55,.63+.44*t))
  for(let m of ss){
   cord([shin(m*1.35,0),shin(m*1.35,.47),shin(m*1.35,1)],.004,brass,.61)
   cord([shin(0,.05,.004),shin(m*.61,.48,.005),shin(0,.91,.003)],.0036,gold,.57)
  }
  for(let m of ss){
   cord([shin(m*1.34,.975,.004),shin(m*.67,.98,.004),shin(0,.981,.004)],.003,gold,.42)
   cord([shin(m*1.34,.045,.004),shin(m*.67,.039,.004),shin(0,.042,.004)],.003,gold,.42)
   if(high){
    cord([shin(0,.17,.005),shin(m*.43,.48,.005),shin(0,.8,.005)],.0024,bronze,.57)
    for(let i=0;i<6;i++)gem(...shin(m*1.25,.14+.14*i,.005),.005,polish)
   }
  }
  for(const a of [.22,.29,.71,.78]){
    const y=-.36+.316*a
    band(0,y,-.007,.065+.024*a,.086+.034*a,.013,boot,.07)
    cord([shin(-1.35,a,.008),shin(-.7,a+.013,.008),shin(0,a-.014,.008),shin(.7,a-.006,.008),shin(1.35,a,.008)],.0053,brass,.39)
  }
  gem(0,-.199,.109,.012,brass)
  const ankle=part(lower,'Ankle pivot',0,-.384,0)
  part(ankle,'Boot sole',0,.384,0)
  loft([[-.486,.07,.131,0,.055,.47],[-.472,.073,.132,0,.056],[-.433,.069,.128,0,.054],[-.402,.058,.099,0,.027],[-.374,.052,.058]],boot)
  band(0,-.476,.055,.074,.134,.016,ink)
  band(0,-.463,.055,.073,.134,.007,leather)
  band(0,-.454,.055,.072,.134,.005,hide)
  // Tooled toecaps, ankle strap and buckle.
  grid(12,5,(u,t)=>{
    let a=(u-.5)*2.5
    pt([.071*sin(a),-.452+.061*t-.018*cos(a)*t,.061+(.131-.018*t*t)*cos(a)],0x50342e,.19,.76+t*.44)
  })
  for(let m of ss)rod([.064*m,-.376,0],[.049*m,-.411,.118],.008,boot)
  band(0,-.388,.014,.063,.078,.018,leather)
  gem(k*.058,-.388,.057,.008,brass)
  legs.push({k,upper,lower,ankle})
 }
 const arms=[]
 for(const k of ss){
  const upper=part(torso,'Arm',k*.254,.602,0)
  loft([[-.396,.001,.001],[-.387,.035,.038],[-.365,.054,.054],[-.337,.064,.064],[-.268,.065,.069],[-.21,.074,.08],[-.155,.076,.084],[-.101,.075,.078],[-.057,.091,.092],[0,.099,.098],[.052,.081,.087],[.084,.033,.039],[.087,.001,.001]],skin)
  oval(k*.009,-.185,.039,.061,.092,.057,skin)
  for(let j=0;j<(k>0?4:2);j++)band(0,-.116-j*.012,0,.082,.096,.012,k>0?gold:boot)
  if(k===1){
    for(let i=0;i<3;i++){
      const end=(u,t)=>[.073+t*(.098+.045*i),-.131-(.034+.016*i)*t+.041*sin(t*5-i*1.1)*t+.014*u,.03+.042*t*sin(6*t)+.024*u]
      grid(3,14,(u,t)=>pt(end(u,t),i%2?gold:0xc79531,0,.68+.23*cos(4*u)))
    }
  }
  const fore=part(upper,'Vambrace',0,-.34,0)
  loft([[-.336,.001,.001],[-.319,.032,.03],[-.273,.043,.039],[-.18,.051,.056],[-.115,.071,.07],[-.072,.075,.072],[0,.059,.059],[.032,.042,.044],[.049,.001,.001]],skin)
  loft([[-.293,.053,.054],[-.24,.05,.052],[-.192,.059,.058],[-.134,.071,.071]],boot)
  for(let j=0;j<12;j++){
    const f=j/12,r=.053+.018*f*f
    band(0,-.285+j*.013,0,r+.003,r+.003,.013,j===0||j===11?brass:j%3===0?leather:0x432821,.21,high?22:8)
  }
  const hand=part(fore,'Hand',0,-.303,0)
  const clenched=k<0
  oval(0,0,0,.059,.048,.045,skin,0,high?18:8)
  for(let j=0;j<4;j++){
   let x=(j-1.5)*.026,y=clenched?.013:-.015,z=.032
   sweep([[x,y,z,.015],[x,y-.025,.052,.016],[x,y-.052,.048,.014],[x,y-(clenched?.06:.074),clenched?.017:.04,.01],[x,y-(clenched?.057:.077),clenched?.007:.038,.004]],skin)
   if(high){
    oval(x,y-(clenched?.056:.068),clenched?.033:.053,.008,.01,.004,0xcc9079)
    rod([x-.009,y-.042,.064],[x+.009,y-.041,.064],.0012,rose)
   }
  }
  sweep([[-k*.037,.022,-.021,.024],[-k*.059,.006,.003,.021],[-k*.06,-.019,.032,.018],[-k*.042,-.031,.042,.014],[-k*.037,-.031,.044,.002]],skin)
  if(clenched){
    // Scimitar. An engraved curved blade and brass knuckle guard share the wrist transform.
    cyl([-.121,-.018,.005],[.096,-.018,.005],.019,.018,boot)
    oval(-.122,-.015,.005,.029,.028,.022,gold,.52)
    sweep([[-.131,-.018,.005,.021],[-.144,.017,.005,.015],[-.119,.053,.005,.002]],gold,.59)
    for(let s of ss){
     sweep([[.089,-.018,.005,.021],[.079,-.018+s*.043,.008,.014],[.054,-.018+s*.061,.01,.008],[.043,-.018+s*.054,.008,.002]],bronze,.54)
    }
    const edge=(u,t,z=0)=>[.087+u*1.17,-.017+.035*sin(PI*u)-Math.pow(u,6)*.152+(.5-t)*(.049+.023*u)*Math.sqrt(1-u**12),.005+z]
    for(let s of ss)grid(high?40:14,5,(u,t)=>pt(edge(u,t,s*.01*sin(t*PI)),t===1?silver:t===.6?iron:steel,.61,t===1?1.31:1))
    cord(Array.from({length:15},(_,j)=>edge(j/16,.33,.015)),.0025,polish,.48,28)
    // Damascene chevrons follow the actual curve of the sabre.
    if(high)for(let side of ss){
     for(let q=0;q<32;q++){
       const t=.034+q*.026
       cord([edge(t,.26,.011*side),edge(t+.009,.44,.012*side),edge(t+.018,.26,.011*side)],.00158,q%2?gold:polish,.57,5)
     }
     cord([edge(.023,.663,.011*side),edge(.21,.663,.011*side),edge(.54,.663,.011*side)],.0024,0x69757c,.63,14)
    }
    gem(.084,-.016,.03,.017,gold)
    gem(.084,-.016,.042,.01,teal)
  }
  arms.push({k,upper,fore,hand})
  const pad=part(torso,'Shoulder guard',k*.267,.602,.015)
  const guard=(u,t,h=0)=>[k*(u*.204-.098+t*.026),.156-.11*u*u-.131*t*t+h,.171*t-.011]
  grid(10,9,(u,t)=>pt(guard(u,t),u===0||u===1||t===1?teal:0x967451,.51))
  for(let s of [0,1]){
    cord([0,.25,.5,.75,1].map(t=>guard(s,t,.004)),.006,gold,.49)
    cord([0,.25,.5,.75,1].map(t=>guard(t,s,.004)),.006,gold,.49)
  }
  if(high){
    const chain=(u)=>[k*(-.058+.022*u),.094-.204*u,.124+.052*Math.sin(u*2.15)]
    for(let j=0;j<3;j++){
      cord(Array.from({length:11},(_,i)=>{let [x,y,z]=chain(i*.1);return [x+.006*sin(i*1.4+j*2),y,z+.005*cos(i*1.4+j*2)]}),.0046,j===1?red:leather,0,20)
    }
    ring(...chain(.12),.018,.017,.004,gold)
    ring(...chain(.74),.017,.017,.005,gold)
    gem(...chain(.93),.012,brass)
  }
  for(let j=0;j<4;j++){
    const x=(j%2)*.4+.3,z=Math.floor(j/2)*.46+.28
    path([[x-.184,z],[x,z+.2],[x+.184,z],[x,z-.2],[x-.184,z]].map(([u,t])=>guard(u,t,.008)),.0035,polish,.53)
    gem(...guard(x,z,.009),.007,gold)
    const p=guard(.176+j*.224,1)
    const strip=(u,t)=>[p[0]+k*(.039*(u-.5)+.035*t),p[1]-.121*t+.005*sin(PI*u),p[2]+.025*t]
    grid(4,4,(u,t)=>pt(strip(u,t),u===0||u===1?brass:bone,.15))
    gem(...strip(.5,.91),.009,gold)
    if(high){
     path([[.18,.41],[.5,.19],[.82,.41],[.5,.65],[.18,.41]].map(([u,t])=>strip(u,t)),.0021,red)
     for(let i=0;i<5;i++){
      const p=strip(.1+i*.2,1)
      rod(p,[p[0]+.003*k,p[1]-.046*rnd()-.021,p[2]+.005],.0023,flax)
     }
    }
  }
 }
 pack()
 if(mounted)sit(legs)
 const down=v(0,-1,0),pose=new T.Quaternion(),wrist=new T.Quaternion()
 const blink=eyelids(head,eyes,2.24)
 const ripple=cloakMotion(mantle,mounted)
 world.userData.tick=(time,action='idle',phase=(time*1.35)%1,locomotionSeconds=time)=>{
   const walk=action==='walk'||action==='climb',attack=action==='attack'||action==='strike'
   const breathe=sin(2.26*time),g=gait(locomotionSeconds,mounted),w=walk?sin(g):0
   const hit=attack?impact(phase,.15):0
   blink(time)
   ripple(time,walk,g,hit)
   const dip=mounted?(walk?.009*cos(g*2):0):walk?hipDrop(g):0
   if(!mounted)for(const {k,upper,lower,ankle} of legs){
     upper.position.y=.919+dip
     if(walk){stepLeg(k,upper,lower,ankle,g,.102);continue}
     ankle.rotation.set(0,0,0)
     upper.rotation.z=k*(.092)
     upper.rotation.x=k*(.084+hit*.135)-.063
     lower.rotation.x= .083+.07*hit
   }
   torso.position.x=walk?.019*cos(g):0
   torso.rotation.z=walk?.032*cos(g):0
   torso.position.y=.93+dip+.003*breathe
   torso.rotation.y=mounted?-.059+.038*w+.197*hit:.061+.075*w+.38*hit
   torso.rotation.x=mounted?.037+.046*walk+.137*hit:.021+.023*walk+.115*hit
   head.rotation.y=-torso.rotation.y+.088*sin(time*1.49)
   head.rotation.x=-.052+.032*sin(time*2.35)-hit*.112
   head.rotation.z=.016*cos(time*1.68)
   mantle.rotation.x=.031*sin(time*2.38)+walk*.19+hit*.11
   mantle.rotation.z=.025*sin(time*1.55)
   if(mounted){
     const arc=sin(PI*hit)
     reach(arms[0],-.537+.136*hit,.535+.125*arc-.242*hit+.021*w,.181+.371*hit,0,-2.337+.703*hit,.478+.667*arc-.793*hit+.028*w)
     reach(arms[1],.087,.122,.387,-.43,-.28,-.35)
     return
   }
   for(const {k,upper,fore,hand} of arms){
     const sword=k<0,arc=attack?Math.sin(PI*hit)*(phase<.49?1:.56):0
     const elbow=sword?v(-.311+.258*hit,-.116+.09*arc+.033*hit+.009*breathe,.105+.21*hit-.032*w):v(.143,-.262-.06*hit,.083+.035*w-.165*hit)
     const grip=sword?v(.033+.065*hit,.293-.352*hit,-.046+.367*hit+.032*w):v(-.192,-.133-.118*hit,.189-.065*hit)
     upper.quaternion.setFromUnitVectors(down,elbow.normalize())
     wrist.setFromUnitVectors(down,grip.normalize())
     fore.quaternion.copy(upper.quaternion).invert().multiply(wrist)
     const twist=sword?new T.Euler(0,.492-1.742*hit,1.3*arc-.18*hit-.045-.015*w-.014*breathe,'YXZ'):new T.Euler(-.45,-.28,-.45)
     hand.quaternion.copy(wrist).invert().multiply(pose.setFromEuler(twist))
   }
 }
 world.userData.dispose=()=>{for(const g of parts)g.dispose();mat.dispose()}
 world.userData.tick(0)
 return world
}
