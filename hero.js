import {armour,complexion} from './heroSurface.js'
import {gait,stepLeg,hipDrop,impact,cloakMotion,eyelids} from './heroMotion.js'
import * as T from 'three'
import {sit,reach} from './riding.js'

// Aveline of the Mere. Each moving part is a single indexed mesh. All the
// fabric, tooling, heraldry and metalwork are generated at load time.
export function champion(color='#224e92',showcase=false,mounted=false){
 const high=showcase,{sin,cos,PI,abs,sqrt,pow}=Math,tau=PI*2,ss=[-1,1]
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rgb=x=>new T.Color(x)
 const gold=0xd49d50,polish=0xffdb87,bronze=0x9d602d,brass=0xc38543,
   steel=0x8798a7,silver=0xd0d8d1,iron=0x394251,night=0x142036,navy=0x202c45,
   leather=0x5d3529,hide=0x844737,boot=0x432725,ink=0x1b1416,cloth=0x343a44,
   flax=0xdbc2a1,hair=0x4d2922,skin=0xd39272,rose=0xb36751,paint=0x264478,
   azure=rgb(color),wool=azure.clone().lerp(rgb(night),.80)
 let seed=2047
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const world=new T.Group();world.name='Aveline'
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
   if(c===skin&&P.name==='Swan helm')complexion(clr,q,.116)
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
   oval(x,y,z,r,r,r*.79,c,m,high?9:4,high?6:2)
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
 const torso=part(world,'Scale coat',0,.93,0)
 const body=[
  [-.193,.204,.149,0,0,.68],[-.17,.202,.15],[-.028,.165,.135],[.09,.129,.114],
  [.187,.132,.115],[.314,.17,.138,0,.01],[.392,.185,.149,0,.015],[.464,.196,.134],
  [.531,.214,.112],[.58,.116,.089],[.599,.031,.064]
 ]
 loft(body,0x513524,.22)
 // Individually creased scales, riveted to a dark leather backing.
 function profile(y){
   let i=1;while(i<body.length-1&&body[i][0]<y)i++
   const a=body[i-1],b=body[i],t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])))
   return [1,2,4].map(k=>(a[k]||0)*(1-t)+(b[k]||0)*t)
 }
 function shell(a,y,d){
   const [rx,rz,z]=profile(y);return [(rx+d)*sin(a),y,(rz+d)*cos(a)+z]
 }
 for(const [low,top,count] of [[-.17,.048,high?5:3],[.118,.526,high?9:6]]){
   const h=(top-low)/count
   for(let j=0;j<count;j++){
     let y=low+j*h,w=high?25:16
     for(let i=0;i<w;i++){
       const a=tau*(i+j*.5)/w,f=PI/w,brightness=.76+rnd()*.41
       const plate=(x,Y,depth)=>shell(a+x*f,y+Y*h,depth)
       const t0=pt(plate(0,-.32,.014),polish,.58,brightness)
       pt(plate(-.96,.29,.012),brass,.58,brightness)
       pt(plate(-.96,.97,.002),bronze,.54,.67)
       pt(plate(0,1.06,.006),bronze,.54,.84)
       pt(plate(.96,.97,.002),bronze,.54,.67)
       pt(plate(.96,.29,.012),gold,.59,brightness)
       pt(plate(0,.35,.024),j%3===0?polish:gold,.61,brightness)
       for(let f=0;f<6;f++)indices.push(t0+6,t0+(f+1)%6,t0+f)
       if(high&&cos(a)>.1){
         const q=plate(0,.4,.024);gem(...q,.0026,polish)
       }
     }
   }
 }
 band(0,-.195,0,.212,.159,.024,leather)
 band(0,-.204,0,.213,.16,.005,polish,.53)
 // Four hanging tabard panels continue the scale coat over the legs.
 if(!mounted)for(const x of [-.16,-.058,.058,.16]){
  const front=x=>.195-abs(x)*.39
  const p=(u,t)=>[x*(1+.1*t)+u*.047,-.187-t*(.146-abs(x)*.28)+.025*abs(u)*t,front(x+u*.046)+.014*t+.004*sin(u*4)]
  grid(10,4,(u,t)=>pt(p(u*2-1,t),abs(x)>.1?night:azure))
  for(let k of ss)rod(p(k,0),p(k,1),.0035,gold,.4)
  path([p(-1,1),p(0,1),p(1,1)],.0045,polish,.43)
 }
 // Diagonal leather baldrics with gilt edging, silver cloak pins and sapphires.
 for(const k of ss){
   const arr=[]
   for(let i=0;i<=16;i++){
     const t=i/16,y=.116+.407*t,X=k*(t*2-1)*.142
     const [a,b,z]=profile(y)
     arr.push([X,y,z+(b+.026)*sqrt(1-Math.min(.965,X*X/(a+.017)**2))+.012+(k+1)*.003])
   }
   ribbon(arr,.044,boot)
   for(let side of ss)path(arr.map(([x,y,z])=>[x+side*.017,y-.011*side*k,z+.001]),.00135,brass,.45,4)
   for(let j=1;j<=15;j+=3)gem(...arr[j],.0042,gold)
   let x=k*.167,y=.517
   disc(x,y,.112,.049,.048,iron,.6)
   disc(x,y,.116,.043,.043,polish,.66)
   disc(x,y,.118,.037,.037,steel,.6)
   for(let n=0;n<10;n++){
     let a=tau*n/10
     gem(x+.029*cos(a),y+.029*sin(a),.12,.004,silver)
   }
   gem(x,y,.122,.021,bronze)
   gem(x,y,.128,.018,azure,.25)
 }
 // Belt plates and punched studs
 band(0,.082,0,.159,.145,.136,leather)
 for(let y of [.022,.138])band(0,y,0,.161,.147,.009,gold,.5)
 band(0,.078,0,.17,.151,.062,boot)
 for(let i=0;i<15;i++){
   const a=tau*i/15
   for(let s=0;s<2;s++)grid(3,1,(u,t)=>{
     const r=a+(u-.5)*(s?.312:.383),d=s?.173:.172
     pt([sin(r)*d,.078+(t-.5)*(s?.046:.056),cos(r)*(d-.018)],s?bronze:polish,.58)
   })
   gem(.174*sin(a),.078,.159*cos(a),.008,polish)
 }
 band(0,.016,0,.183,.16,.034,0x39211e)
 for(let k of ss){
   let x=.164*k,y=-.062
   oval(x,y,.094,.069,.075,.05,leather)
   oval(x,y+.019,.105,.068,.042,.049,hide)
   rod([x,.014,.135],[x,y,.15],.011,boot)
   gem(x,y,.156,.01,gold)
 }
 loft([[.48,.06,.062],[.56,.066,.053],[.686,.05,.052]],skin)
 // Layered scarf. Bias-cut folds sweep diagonally from shoulder to throat.
 for(let i=0;i<4;i++){
   const wrap=(u,t,edge=0)=>{
     const a=u*tau,b=.017*sin(2*a+.94*i)+.009*cos(3*a+1.4*t)
     const x=.149-.017*i+.014*sin(PI*t)+b*.18+edge
     return [x*sin(a),.516+.032*i+.053*t+.015*sin(a+i*.93)-.023*cos(a)-.008*cos(3*a+1.2*i),(.875*x+.01*sin(4*a+i))*cos(a)]
   }
   grid(high?44:14,high?6:3,(u,t)=>pt(wrap(u,t),i%2?0x3c465a:0x30374a,.02,.72+.26*sin(t*PI)),true)
   if(i===0||i===3)grid(high?44:14,1,(u,t)=>pt(wrap(u,.77+.064*t,.002),brass,.3),true)
 }
 // Slightly flared leather mantle, pinned along the shoulders.
 const mantle=part(torso,'Mantle',0,.54,-.055)
 function drape(u,t){
   let a=(u-.5)*3.94
   if(mounted)return [(.251+.119*t)*sin(a),-.413*t+.044*t*cos(9*u),.01-(.14+.025*t)*cos(a)-.61*t+.025*sin(44*u+2*t)*(.44+t)]
   return [( .251+.121*t)*sin(a),-.935*t+.064*t*cos(9*u)+.156*t*abs(sin(a)),.01-(.14+.205*t)*cos(a)-.107*t+.025*sin(44*u+2*t)*(.44+t)]
 }
 grid(high?48:24,high?15:6,(u,t)=>pt(drape(u,t),wool,0,.81+.12*sin(44*u+2*t)))
 for(let i=0;i<2;i++)grid(high?48:24,1,(u,t)=>pt(drape(u,.955+i*.027+t*.012).map((a,j)=>j===2?a-.004:a),gold,.48))
 for(let i of [0,1])path(Array.from({length:14},(_,k)=>drape(i,k/13)),.008,gold,.42)
 // A double chevron stitched to the back of the mantle.
 for(let k of ss)for(let j=0;j<3;j++){
   grid(18,1,(u,t)=>{
     const a=.5+k*.135*u,b=.535+.032*j-.152*u+t*.01
     const [x,y,z]=drape(a,b)
     pt([x,y,z-.006],j===1?polish:gold,.34)
   })
 }
 // Face profile and pigment bands. All facial features move with the head joint.
 const eyes=[]
 const head=part(torso,'Swan helm',0,.65,.023)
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
 // Blue warpaint around the eyes, framed by cheekguard and brow.
 for(let k of ss){
   let x=.035*k
   grid(14,5,(u,t)=>{
     const a=.016+u*1.27
     const y=.094+.021*pow(u,.48)+.025*t-.007*sin(u*6)+.0018*sin(41*u)
     pt(plane([.084*sin(a)*k,y,.086*cos(a)+.002],a),paint,.06)
   })
   for(let m of [1,2])rod([k*(.043+m*.012),.119,.087-m*.004],[k*(.047+m*.011),.084+.009*m,.082-.006*m],.0035,paint)
   // The blue strokes taper below each eye over the curved cheek.
   for(let j=0;j<3;j++){
    const start=.023+.009*j
    grid(2,7,(u,t)=>{
      const x=start+.007*t+.0055*(u-.5)*(1-.9*t),a=Math.asin(x/.081)
      const y=.103-(.022+.007*j)*t
      pt(plane([x*k,y,.087*cos(a)-.003*t*t],a),j===1?0x447597:paint,.04)
    })
   }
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
 // The hair is a cap with separately carved curling locks.
 oval(0,.091,-.051,.105,.133,.085,hair)
 for(let i=0;i<18;i+=high?1:2){
   let a=.39+2.36*i/17,k=cos(a),x=.096*k,z=-.118*sin(a)+.003,r=.018+.009*rnd(),H=.27+rnd()*.093
   loft(Array.from({length:9},(_,j)=>{
     let t=j/8
     return [.16-H*t,r*(1.11-t*t),r*(1.1-t*t),x*(1+.38*t)+.008*sin(j+i),z-.045*t*t+.008*sin(i+j),1.19-.5*t]
   }),i%3?hair:0x673623,.07,high?8:5)
 }
 loft([[.141,.124,.125],[.177,.111,.111],[.215,.096,.098],[.247,.061,.063],[.261,.003,.004]],bronze,.54,high?40:18)
 band(0,.148,0,.126,.133,.029,iron,.6)
 band(0,.153,0,.128,.136,.013,polish,.64)
 for(let i=0;i<10;i+=high?1:2){
   let a=tau*i/10
   path([[.116*sin(a),.164,.12*cos(a)],[.098*sin(a),.212,.101*cos(a)],[.063*sin(a),.247,.066*cos(a)],[0,.263,0]],.0042,gold,.56)
   gem(.116*sin(a),.17,.117*cos(a),.006,polish)
 }
 cyl([0,.253,0],[0,.299,0],.021,.0015,gold,.59)
 for(let k of ss){
    const cheek=[[.1,.143,.078],[.069,.132,.093],[.063,.093,.084],[.048,.052,.081],[.056,.026,.067],[.099,.054,.051],[.112,.105,.033]].map(([x,y,z])=>[x*k,y,z])
    const center=[.087*k,.093,.082]
    for(let i=0;i<cheek.length;i++)poly([cheek[i],cheek[(i+1)%cheek.length],center],i%3?steel:0x8597ae,.58)
    path([...cheek,cheek[0]],.0039,polish,.58)
    // Chased feather motifs and an inset enamel border on each cheekpiece.
    if(high)for(let j=0;j<5;j++){
     const x=.059+j*.0076,y=.054+j*.009
     path([[k*x,y,.086],[k*(x+.004),y+.013,.087],[k*(x+.002),y+.021,.087]],.0015,polish,.57,4)
    }
    gem(.103*k,.111,.064,.013,gold)
    gem(.104*k,.111,.071,.007,polish)
    // Each plume has a curved spine, blue shadow and individually cut vanes.
    for(let i=0;i<10;i+=high?1:2){
      const n=i/9,H=.205-.134*n,W=.078+.055*n+.035*sin(PI*.96*n)
      const feather=(u,t)=>{
        let f=.0141*pow(Math.max(.00001,sin(PI*t)),.68)*u*(1-.12*sin(44*t+i))
        return [k*(.091+W*t-.011*sin(PI*t)+f),.164+H*t-f*(.31+n),.052-.073*n-.029*t*t-.009*u*u]
      }
      grid(high?4:2,high?10:5,(u,t)=>pt(feather(2*u-1,t),u>.5?0x7d9bb4:0xf5ebca,.46,.49+t*.81))
      if(high){
        path(Array.from({length:7},(_,j)=>feather(0,j/6)),.00093,polish,.46,4)
        for(let l of ss)for(let f=.22;f<.83;f+=.077)rod(feather(l*.13,f),feather(l*.885,f+.069),.00056,silver,.23,3)
      }
    }
    gem(.106*k,.171,.061,.024,gold)
    gem(.106*k,.171,.073,.018,steel)
    gem(.106*k,.171,.081,.013,azure)
    for(let n=0;n<12;n++){
      const a=k*(.23+n*.228)
      gem(.127*sin(a),.15,.135*cos(a),.0019,iron)
    }
 }
 poly([[-.03,.168,.126],[0,.221,.104],[.03,.168,.126],[0,.143,.141]],polish,.5)
 gem(0,.175,.131,.012,azure,.3)
 // Gilded arches, each set with a lapis stud.
 for(let k of ss)for(let j=0;j<4;j++){
  const arc=(t,d=0)=>{
   const a=k*(.211+.29*(j+t)),y=.163+.026*sin(PI*t)
   return [sin(a)*(.121-.012*sin(PI*t)+d),y,cos(a)*(.125-.012*sin(PI*t)+d)]
  }
  grid(high?15:6,1,(u,t)=>{const a=arc(u,.003);a[1]+=.004*t;pt(a,polish,.53)})
  if(high)gem(...arc(.5,.004),.0037,azure)
 }
 // Leg joints, boot welts, greaves, straps and laces.
 const legs=[]
 for(let k of ss){
  const upper=part(world,'Leg',k*.093,.919,0)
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
   const upper=part(torso,'Pauldron',k*.199,.51,.001)
   const end=[.114*k,-.289,.033]
   cyl([0,.012,0],end,.082,.062,wool,.01,high?18:9)
   oval(0,0,0,.088,.077,.102,iron,.52)
   for(let j=0;j<3;j++){
     let x=.014*k*j,y=-.037*j
     band(x,y,0,.098-.003*j,.102-.004*j,.049,steel,.48)
     band(x,y-.023,0,.096-.003*j,.104-.004*j,.009,gold,.5)
     for(let i=0;i<5;i++){
       let a=-.28+i*.54
       gem(x+k*(.097-.003*j)*sin(a),y,(.102-.004*j)*cos(a),.0045,polish)
     }
   }
   for(let j=0;j<3;j++)band(k*(.054+.019*j),-.156-.037*j,.018,.071,.074,.035,j===1?navy:azure)
   oval(...end,.07,.07,.071,navy)
   const fore=part(upper,'Vambrace',...end)
   const hand=k<0?[-.12,.044,.305]:[.052,-.189,.251]
   cyl([0,0,0],hand,.06,.044,wool,.018)
   const L=u=>hand.map(d=>d*u)
   cyl(L(.21),L(.84),.066,.046,leather,.04)
   for(let j=0;j<6;j++){
     let t=.18+j*.124,r=.068-j*.0038
     cyl(L(t),L(t+.069),r,r-.0028,j===0||j===5?gold:boot,j===0||j===5?.49:.07)
   }
   const grip=part(fore,'Gauntlet',...hand)
   oval(0,0,0,.041,.046,.048,boot)
   for(let j=0;j<4;j++){
     let y=.031-j*.02
     oval(0,y,.025,.038,.011,.022,hide)
     oval(k*.018,y,.026,.018,.009,.023,brass,.41)
   }
   cyl([-.028*k,.021,.01],[-.008*k,-.012,.045],.016,.013,leather)
   arms.push({upper,fore,grip})
 }
 const spear=part(arms[0].grip,'Alder spear')
 const base=-1.13,tip=1.177
 cyl([0,base,0],[0,.91,0],.017,.0145,leather,.04,high?15:7)
 for(let j=0;j<6;j++){
   let a=j*PI/3
   rod([.017*sin(a),base,.017*cos(a)],[.014*sin(a),.90,.014*cos(a)],.0013,j%2?hide:boot,.13,4)
 }
 cyl([0,base,0],[0,base-.042,0],.02,.002,steel,.5)
 for(let i of [base,base+.058,-.221,.218,.76,.799,.823,.859,.881])cyl([0,i,0],[0,i+.018,0],.02,.021,i>.81?polish:gold,.57)
 for(let j=0;j<18;j++)cyl([0,-.196+j*.022,0],[0,-.175+j*.022,0],.019,.018,j%2?ink:boot)
 cyl([0,.774,0],[0,.899,0],.019,.022,iron,.5)
 const bladeRows=[[.832,.011,.012],[.882,.046,.014],[.905,.06,.017],[.951,.057,.015],[1.042,.034,.01],[tip,.001,.001]]
 for(let side of ss)for(let k of ss){
   for(let j=1;j<bladeRows.length;j++){
    const [y,a,f]=bladeRows[j-1],[y2,b,g]=bladeRows[j]
    const patch=(u,v,c)=>poly([[a*k*u,y,side*f*(1-u)],[b*k*u,y2,side*g*(1-u)],[b*k*v,y2,side*g*(1-v)],[a*k*v,y,side*f*(1-v)]],c,.62)
    patch(0,.64,side*k>0?steel:0x51677e)
    patch(.64,.74,polish)
    patch(.74,1,silver)
   }
   path([[.011*k,.84,0],[.055*k,.857,0],[.081*k,.882,0]],.006,polish,.64)
 }
 gem(0,.906,.02,.014,gold)
 gem(0,.906,.029,.009,azure,.37)
 // Branching silver inlay runs up both sides of the leaf blade.
 if(high)for(const side of ss)for(const k of ss){
   for(let i=0;i<5;i++){
    const y=.92+.027*i,w=.041-.004*i,z=side*(.018-i*.0014)
    path([[0,y,z],[k*w*.46,y+.014,z*.76],[k*w*.76,y+.034,z*.51]],.00194,polish,.63,4)
   }
 }
 for(const k of ss)grid(1,high?132:38,(u,t)=>{
   const a=t*57+PI*k*.5+.42*u
   pt([.017*cos(a),.25+t*.476,.017*sin(a)],k>0?gold:azure,.32)
 })
 const pennant=part(spear,'Spear ribbon',0,.756,0)
 grid(high?6:3,high?23:9,(u,t)=>pt([-.023*t-.032*sin(4*t)+.002*sin(10*u),-.329*t+.032*t*u,(u-.5)*.064-.063*t+.006*cos(6*t)],u<.1||u>.9?gold:azure,.06))
 const shield=part(arms[1].grip,'Shield',0,-.276,.091)
 rod([0,.17,-.049],[0,.365,-.049],.019,leather)
 for(let y of [.17,.365])rod([0,y,-.049],[0,y,.014],.0145,iron,.4)
 const sx=.302,sy=.532
 const S=(a,r,d=0)=>[sx*r*sin(a),sy*r*cos(a),.013+.071*(1-r*r)+d]
 const N=high?72:24
 grid(N,high?12:5,(u,t)=>pt(S(tau*u,t,-.024),leather,.14,.67+t*.38),true)
 grid(N,1,(u,t)=>pt(S(tau*u,1,-.027+t*.039),iron,.58),true)
 for(const j of [.78,.936])grid(N,1,(u,t)=>pt(S(tau*u,j+.018*t,-.029),bronze,.54),true)
 for(let k of ss){
   const b=[k*.185,-.15,-.011],c=[k*.164,.186,-.017]
   rod(b,c,.0145,boot)
   for(let q of [c,b])gem(...q,.019,gold)
 }
 for(const [a,b,z,col] of [[.98,1,.008,steel],[.962,.98,.014,polish],[.886,.962,.012,iron],[.87,.886,.015,brass],[.858,.87,.014,polish]]){
  grid(N,2,(u,t)=>pt(S(tau*u,a+(b-a)*t,z+.004*sin(PI*t)),col,.57),true)
 }
 for(let i=0;i<(high?42:25);i++)gem(...S(tau*i/(high?42:25),.924,.018),.0077,polish)
 const sc=high?86:28
 grid(sc,high?14:6,(u,t)=>{
   const a=tau*u,r=t*.864
   pt(S(a,r,.005),sin(2*(a+.19))>=0?0x203158:0xc38d3f,.21,.93+.07*cos(22*a))
 },true)
 // A gilt laurel wreath frames the enamel quartering.
 for(let n=0;n<40;n++){
   const a=n*tau/40
   for(const side of ss){
     grid(2,high?6:2,(u,t)=>{
       const q=S(a+.109*t,.738+side*(.062*t+.018*sin(PI*t)*(u*2-1)),.013+.007*sin(PI*u)*sin(PI*t))
       pt(q,u<.5?polish:gold,.55,.72+.45*t)
     })
   }
 }
 // Overlay the quartering with a fine gilded knot at the rim.
 if(high)for(let k of ss)grid(sc*2,1,(u,t)=>{
   const a=tau*u
   pt(S(a,.792+k*.039*sin(a*22)+t*.009,.011),k>0?gold:brass,.43)
 },true)
 for(let i=0;i<4;i++){
   let a=i*PI/2-.19
   const c=tau=>S(a+tau,.527,.02)
   path([S(a,.02,.017),S(a,.41,.018),S(a,.85,.017)],.008,gold,.45)
   // Eight-pointed compass rose with an enamel eye.
   let [x,y,z]=c(.78),col=i%2?night:polish
   const rune=(n,l)=>[x+l*sin(n*PI/8),y+l*cos(n*PI/8),z]
   for(let n=0;n<16;n++){
     const rad=j=>j%2?.026:j%4?.05:.07
     poly([[x,y,z+.012],rune(n,rad(n)),rune(n+1,rad(n+1))],col,.41,n%2?.76:1.04)
   }
   gem(x,y,z+.012,.011,i%2?polish:azure)
 }
 for(let k of ss){
   grid(high?6:3,high?14:6,(u,t)=>{
    let y=t*.49*k,w=.054*pow(1-t,2)+.012*t
    pt([(u-.5)*2*w,y,.119-.074*(y/sy)**2+.004*sin(PI*u)],u<.15||u>.85?polish:steel,.6)
   })
 }
 oval(0,0,.092,.116,.124,.041,iron,.58,high?32:16)
 oval(0,0,.113,.1,.108,.038,polish,.57,high?32:16)
 oval(0,0,.122,.087,.094,.064,bronze,.6,high?32:16)
 for(let i=0;i<16;i++)gem(.076*sin(i*tau/16),.081*cos(i*tau/16),.154,.006,polish)
 gem(0,0,.176,.031,gold)
 gem(0,0,.196,.018,azure,.29)
 for(let j=0;j<16;j++){
   const a=j*tau/16
   grid(2,high?6:2,(u,t)=>{
    const d=.025+t*.054,h=a+.199*(u-.5)*sin(t*PI)
    pt([d*sin(h),d*1.08*cos(h),.19-.029*t*t+.004*sin(u*PI)],u<.5?polish:gold,.61)
   })
 }
 pack()
 if(mounted)sit(legs)
 shield.rotation.y=.266
 // Locomotion and thrusts keep the equipment parented to the hands.
 const blink=eyelids(head,eyes,0.71)
 const ripple=cloakMotion(mantle,mounted)
 world.userData.tick=(time,action='idle',phase=(time*1.35)%1,locomotionSeconds=time)=>{
   const walk=action==='walk'||action==='climb',attack=action==='attack'||action==='strike'
   const breathe=sin(2.26*time),g=gait(locomotionSeconds,mounted),w=walk?sin(g):0
   const hit=attack?impact(phase,.24):0
   blink(time)
   ripple(time,walk,g,hit)
   const sweep=attack?sin(phase*tau):0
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
     // Lower the lance outside the shoulder, then extend through the target.
     reach(arms[0],-.537+.075*hit,.39+.048*sweep+.029*w,.224+.344*hit,.708+.997*hit+.033*w,-.037,0)
     reach(arms[1],.54,.293+.013*w,.256+.048*hit,-.02,1.175+.043*hit,.024)
     shield.rotation.y=0
     pennant.rotation.x=.132*sin(time*4)+.48*walk-.85*hit
     pennant.rotation.z=.12*sin(time*2.85)
     return
   }
   arms[0].upper.rotation.x=.08+.029*breathe+.39*w-hit*1.49+sweep*.14
   arms[0].fore.rotation.x=hit*1.51-.208*w
   arms[1].upper.rotation.x=-.09-.12*w-.31*hit
   arms[1].fore.rotation.x=-.03-.04*breathe+.12*hit
   spear.rotation.z=.102+.016*breathe-hit*.12
   spear.rotation.x=-.10+1.56*hit-.135*w-.017*breathe+.56*walk
   spear.rotation.y=-.328*hit
   spear.position.y=walk?.054:.012+.025*hit
   pennant.rotation.x=.132*sin(time*4)+.48*walk-.85*hit
   pennant.rotation.z=.12*sin(time*2.85)
 }
 world.userData.dispose=()=>{for(const g of parts)g.dispose();mat.dispose()}
 world.userData.tick(0)
 return world
}
