import {armour,complexion} from './heroSurface.js'
import {gait,stepLeg,hipDrop,impact,cloakMotion,eyelids} from './heroMotion.js'
import * as T from 'three'
import {sit} from './riding.js'

// Mira of the greenwood. The body and facial tooling use the same material
// and indexed, joint-local meshing as the spear captain.
export function ranger(color='#254d87',showcase=false,mounted=false){
 const high=showcase,{sin,cos,PI,abs,sqrt,pow}=Math,tau=PI*2,ss=[-1,1]
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rgb=x=>new T.Color(x)
 const gold=0xd49d50,polish=0xffdb87,brass=0xc38543,
   silver=0xd0d8d1,iron=0x394251,
   leather=0x623b28,hide=0x844737,boot=0x362520,ink=0x1b1416,cloth=0x263737,
   flax=0xdbc2a1,hair=0x8c4a2b,skin=0xcf9272,
   azure=rgb(color)
 let seed=2047
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const world=new T.Group();world.name='Mira'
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
   if(c===skin&&P.name==='Hood and braid')complexion(clr,q,.116)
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
 function oval(x,y,z,rx,ry,rz,c,m=0,n=high?14:6,h=high?9:4){
   grid(n,h,(u,t)=>{
     const a=tau*u,b=(t-.5)*PI
     pt([x+rx*sin(a)*cos(b),y+ry*sin(b),z+rz*cos(a)*cos(b)],c,m)
   },true)
 }
 function cyl(A,B,r,R,c,m=0,n=high?10:6){
   const a=v(...A),b=v(...B),d=b.clone().sub(a).normalize()
   const x=d.clone().cross(abs(d.z)>.94?Y:Z).normalize(),z=x.clone().cross(d)
   grid(n,high?3:1,(u,t,i,j)=>{
    if(!high)j+=1
    const l=j===1?r:j===2?R:r*.0001,p=j<2?a:b,k=tau*u
    pt([p.x+l*(x.x*sin(k)+z.x*cos(k)),p.y+l*(x.y*sin(k)+z.y*cos(k)),p.z+l*(x.z*sin(k)+z.z*cos(k))],c,m,j===0?.8:1)
   },true)
 }
 function rod(a,b,r,c,m=0,n){if(high||r>=.003)cyl(a,b,r,r,c,m,high?n:4)}
 // Use a continuous tubular profile for cords, braid and gold trim. Frames
 // are parallel transported so a bend creates neither a seam nor a twist.
 function path(arr,r,c,m=0,n=6){
   if(!high&&r<.003)return
   const points=arr.map(q=>v(...q));let x,z
   grid(high?n:4,arr.length-1,(u,t,i,j)=>{
     if(i===0){
       const d=points[Math.min(arr.length-1,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize()
       if(!x)x=d.clone().cross(abs(d.z)>.94?Y:Z).normalize()
       else x.addScaledVector(d,-x.dot(d)).normalize()
       z=x.clone().cross(d)
     }
     pt(points[j].clone().addScaledVector(x,r*sin(u*tau)).addScaledVector(z,r*cos(u*tau)).toArray(),c,m)
   },true)
 }
 function ribbon(path,w,c,m=0){
   grid(1,path.length-1,(u,t,i,j)=>{
     const a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)],d=path[j],dx=b[0]-a[0],dy=b[1]-a[1]
     const f=(u-.5)*w/Math.max(.0001,Math.hypot(dx,dy))
     pt([d[0]+dy*f,d[1]-dx*f,d[2]],c,m)
   })
 }
 function band(x,y,z,a,b,h,c,m=0,n=high?26:12){
   if(!high){loft([[y-.5*h,a,b,x,z,.83],[y+.5*h,a,b,x,z]],c,m,Math.min(n,9));return}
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

 const fir=0x106353, pine=0x133939,leaf=0x3c8d75,sea=0x54d9ba,fur=0x776154,amber=0xca7844
 const mix=(a,b,t)=>a.map((p,j)=>p+(b[j]-p)*t)
 const trail=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 const torso=part(world,'Forester’s jack',0,.93,0)
 const body=[[-.166,.212,.156],[-.045,.179,.146],[.102,.132,.11],[.157,.13,.106],[.245,.143,.121],[.34,.174,.132,0,.009],[.402,.187,.134,0,.013],[.485,.195,.112],[.527,.207,.109],[.561,.178,.1],[.613,.057,.058]]
 loft(body,pine,.12)
 function profile(y){
   let i=1;while(i<body.length-1&&body[i][0]<y)i++
   const a=body[i-1],b=body[i],t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])))
   return [1,2,4].map(k=>(a[k]||0)*(1-t)+(b[k]||0)*t)
 }
 function shell(a,y,d){
   const [rx,rz,z]=profile(y);return [(rx+d)*sin(a),y,(rz+d)*cos(a)+z]
 }
 // Embossed, overlapping leather leaf plates laced to a padded jack.
 for(let j=0;j<6;j++){
   const h=.058,y=.168+j*h
   for(let i=0;i<16;i++){
    const a=tau*(i+.5*(j%2))/16,plate=(x,t,d)=>shell(a+x*.193,y+t*h,d)
    const corner=[[-.96,.34],[0,-.17],[.96,.34],[.93,1.14],[-.93,1.14]],tone=.82+.29*rnd()
    for(let k=0;k<5;k++){
      const A=corner[k],B=corner[(k+1)%5],p=([x,t])=>plate(x,t,.014-.007*t)
      poly([p(A),p(B),plate(0,.48,.023)],k===4?hide:k===2?0x724532:leather,.21,tone)
      if(k<2)rod(p(A),p(B),.00155,brass,.48,4)
    }
    if(cos(a)>0)gem(...plate(0,.31,.022),.0035,gold)
   }
 }
 // The diagonal baldric carries the quiver. A sunburst clasp holds it at the chest.
 const strap=t=>shell((.89-1.86*t),.128+.399*t,.038)
 ribbon(trail(19,strap),.052,boot)
 for(const k of ss)path(trail(16,t=>strap(t).map((a,i)=>a+k*[.017,.01,.004][i])),.0022,brass,.49,4)
 for(let i=1;i<10;i++)gem(...strap(i/10),.0042,polish)
 function clasp(x,y,z,r){
   for(let i=0;i<8;i++){
     let a=tau*i/8
     const Q=(u,k)=>[x+r*k*sin(a+u),y+r*k*cos(a+u),z]
     poly([Q(-.43,.57),Q(0,1.16),Q(.43,.57)],i%2?gold:brass,.55)
   }
   disc(x,y,z+.001,r*.75,r*.75,polish,.62);disc(x,y,z+.002,r*.61,r*.61,iron,.45)
   oval(x,y,z+.006,r*.41,r*.41,r*.26,sea,.38)
 }
 clasp(...strap(.6).map((n,i)=>n+(i===2?.007:0)),.033)
 // Brocade riding split, with the faction's colour on both side panels.
 for(let k of ss){
   const skirt=(a,t,d=0)=>{
    let b=(.036+.58*t+2.94*a-.55*t*a)*k
    const fold=.013*sin(30*a+4*t)*t
    return [(.176+.116*t+fold+d)*sin(b),.025-(mounted?.135:.264+.178*a+.042*cos(5*PI*a))*t,(.157+.114*t+fold+d)*cos(b)-.018*t]
   }
   grid(high?40:19,8,(u,t)=>pt(skirt(u,t),u>.2?fir:azure,.03,.87+.11*cos(30*u+4*t)))
   for(let a of [.033,.184])grid(1,8,(u,t)=>pt(skirt(a+.017*u,t,.003),gold,.52))
   for(let d of [.901,.971])grid(high?40:19,1,(u,t)=>pt(skirt(u,d+.018*t,.003),gold,.52))
 }
 const tail=(x,t)=>[x*(.065+.025*t),.036-(mounted?.138:.314)*t+.083*t*t*abs(x),.169+.019*sin(x*5)*t+.038*t]
 grid(11,7,(u,t)=>pt(tail(u*2-1,t),pine,0,.95+.11*sin(10*u)))
 for(let k of ss)path(trail(8,t=>tail(.94*k,t)),.004,gold,.5)
 path(trail(12,u=>tail(u*2-1,1)),.005,gold,.54)
 for(let j=0;j<3;j++)for(let k of ss)path(trail(5,t=>tail(.66*k*t,.82-.16*j-.124*t).map((n,i)=>n+(i===2?.003:0))),.004,j===1?leaf:gold,.34)
 band(0,.076,0,.172,.143,.149,leather)
 for(let y of [.028,.106]){
   band(0,y,0,.183,.156,.051,boot)
   for(let k of ss)band(0,y+k*.024,0,.184,.157,.004,brass,.5)
   for(let k of ss){
     rod([.032*k,y-.024,.159],[.032*k,y+.024,.159],.005,gold,.62)
     rod([-.032,y+k*.024,.159],[.032,y+k*.024,.159],.005,polish,.57)
     for(let i=2;i<7;i++)gem(.184*sin(.177*i)*k,y,.157*cos(.177*i),.0049,brass)
   }
   rod([0,y,.156],[.034,y,.162],.0042,gold,.57)
 }
 for(let k of ss){
   const cx=.181*k
   oval(cx,-.047,.063,.062,.083,.061,leather)
   oval(cx,-.006,.066,.059,.038,.061,hide)
   rod([cx,.022,.111],[cx,-.054,.129],.012,boot)
   gem(cx,-.047,.135,.009,polish)
   for(let j=0;j<4;j++)rod([cx-.017+j*.011,-.038,.12],[cx-.036+j*.018,-.203+.014*j,.154],.0032,j%2?leather:gold,.22)
 }
 loft([[.48,.06,.062],[.56,.066,.053],[.686,.05,.052]],skin)
 // Soft fur over a folded wool gorget, short guard hairs catching the rim light.
 for(let j=0;j<3;j++){
   grid(high?43:16,5,(u,t)=>{
    const a=u*tau,r=.179-.029*j+.02*sin(PI*t)+.006*sin(6*a+j)
    pt([r*sin(a),.502+.035*j+.078*t-.047*cos(a)+.019*sin(2*a+j),r*.92*cos(a)],j===0?fir:pine,.04,.57+.43*sin(t*PI))
   },true)
 }
 for(let k of ss){
  oval(.173*k,.521,.005,.108,.072,.139,fur,.03)
  const count=high?147:26
  for(let i=0;i<count;i++){
   let x=.14+rnd()*.113,a=tau*rnd(),z=.14*cos(a),y=.516+.058*sin(a)
   const tip=[k*(x+.035+rnd()*.024),y-.025-.083*rnd(),z*1.14]
   const root=[k*x,y+.017,z],mid=mix(root,tip,.45)
   mid[1]+=.024
   const c=[0x48342a,0x63483a,0xba9569,0x947761,0x9a775a][i%5]
   const edge=(q,s)=>q.map((d,j)=>d+s*[.009,.006*cos(a),-.014*sin(a)][j])
   for(let side of ss)poly([edge(root,side),edge(mid,side),tip,mid,root],c,.02,.78+.43*rnd())
  }
  clasp(.153*k,.497,.151,.044)
 }
 // Quiver above the right shoulder, with separate wooden shafts and fletching.
 const quiver=part(torso,'Quiver',.083,.076,-.26);quiver.rotation.z=.44;quiver.rotation.x=.066
 cyl([0,0,0],[0,.54,0],.068,.092,leather,.04)
 for(let i=0;i<12;i++){
  const a=i/12*tau
  rod([.069*cos(a),0,.069*sin(a)],[.093*cos(a),.54,.093*sin(a)],.0036,boot)
 }
 for(let y of [.015,.099,.411,.494,.538]){
   let r=.074+y*.044
   band(0,y,0,r,r,.025,boot)
   band(0,y+.008,0,r+.001,r+.001,.007,gold,.56)
 }
 for(let j=0;j<9;j++){
  const a=j*tau/9,x=.064*cos(a),z=.064*sin(a),h=.683+.121*rnd()
  cyl([x*.72,.518,z*.72],[x,h,z],.0051,.0051,0x9f6a38,.06,6)
  for(const k of ss)poly([[x,h-.014,z],[x+k*.017,h-.007,z+k*.009],[x+.014*k,h-.071,z+.006*k],[x,h-.111,z]],j%3===0?amber:flax)
  band(x,h-.087,z,.0059,.0059,.017,azure,.17,6)
 }
 // Slightly flared leather mantle, pinned along the shoulders.
 const mantle=part(torso,'Mantle',0,.54,-.055)
 function drape(u,t){
   let a=(u-.5)*3.25
   if(mounted)return [(.251+.121*t)*sin(a),-.405*t+.034*t*cos(9*u),.01-(.163+.021*t)*cos(a)-.554*t+.025*sin(44*u+2*t)*(.44+t)]
   return [( .251+.121*t)*sin(a),-1.159*t+.064*t*cos(9*u)+.244*t*abs(sin(a)),.01-(.163+.226*t)*cos(a)-.107*t+.025*sin(44*u+2*t)*(.44+t)]
 }
 grid(high?48:24,high?15:6,(u,t)=>pt(drape(u,t),fir,0,.81+.12*sin(44*u+2*t)))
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
 const head=part(torso,'Hood and braid',0,.65,.023)
 const face=[
 [0,.011,.021,0,.042,.74],[.008,.031,.042,0,.031,.85],[.025,.05,.056,0,.02],
 [.044,.061,.068,0,.012],[.064,.071,.074,0,.006],[.078,.077,.081],[.092,.081,.086],[.102,.084,.085],[.113,.083,.081],[.123,.083,.081],
 [.136,.084,.085],[.174,.082,.084],[.204,.071,.074],[.23,.04,.055],[.245,.001,.001]]
 const plane=(q,a)=>{
   const [,y]=q
   if(cos(a)<0)return q
   q[2]+=Math.min(.95,y/.048)*(.011*pow(sin(2*a),2)+.003*pow(sin(3*a),2))
   return q
 }
 loft(face,skin,0,high?42:16,plane)
 for(let k of ss){
   let x=.032*k
   const eye=(u,t)=>{
    let a=u*2-1,q=1-a*a
    return [x+k*.016*a,.116+.0028*a+.0053*q*t,.091-.003*a+.003*q]
   }
   const lids=xyz.length
   grid(12,2,(u,t)=>pt(eye(u,2*t-1),0xffead3))
   oval(x,.116,.094,.0061,.0065,.002,0x348582)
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
   path([[.011*k,.131,.091],[.028*k,.135,.093],[k*.044,.138,.089],[k*.061,.132,.075]],.00255,0x562b1f)
   if(high){
    path(trail(12,u=>eye(u,-1)),.00076,0x80362c)
    path(trail(12,u=>eye(u,1.73)),.00062,0x743f32)
    for(let i=0;i<8;i++){
     const x=.021+.032*rnd(),y=.083+.017*rnd(),a=Math.asin(x/.081)
     const [xx,yy,zz]=plane([x*k,y,.086*cos(a)],a)
     oval(xx,yy,zz,.0009,.00085,.00115,0x975639,0,4,3)
    }
   }
   oval(k*.009,.077,.092,.008,.005,.006,skin)
   oval(k*.009,.075,.095,.003,.0019,.003,0x723431)
 }
 loft([[.072,.002,.006,0,.093,.65],[.076,.009,.009,0,.096],[.081,.011,.014,0,.095],[.091,.008,.011,0,.091],[.132,.006,.003,0,.087]],skin)
 for(let k of ss)ribbon([[0,.054,.084],[k*.007,.055,.084],[k*.014,.054,.083],[k*.022,.052,.082]],.005,0x8c423e)
 path([[-.022,.052,.081],[0,.05,.087],[.022,.052,.081]],.0018,0x623129)
 oval(0,.0465,.082,.019,.0043,.0036,0xc67361)
 // Swept copper hair and the gold welt framing the open hood.
 oval(0,.122,-.048,.096,.137,.071,hair)
 for(let k of ss){
   for(let j=0;j<(high?13:4);j++){
     let t=j/(high?13:4)
     path([[-.028,.193,.07],[(k<0?-.066:.015),.173+.035*t,.079],[k*.077,.147+.015*t,.057],[k*.086,.06,.052-t*.054],[k*.076,-.023,.018]],.0125,[hair,0x743824,0x9a5333][j%3])
   }
 }
 // The crown is pulled up and forward to shade the brow.
 const hoodRows=[[-.103,.174,.159,-.012,.98],[-.045,.139,.149,-.021,.76],[.022,.127,.148,-.021,.68],[.12,.119,.146,-.004,.69],[.171,.116,.153,.009,.53],[.186,.108,.159,.01,.27],[.196,.099,.156,.01,0],[.236,.091,.131,0,0],[.265,.065,.092,-.008,0],[.282,.039,.043,-.021,0],[.287,0,0,-.013,0]]
 function hood(u,j,d=0){
   const [y,x,z,o,gap]=hoodRows[j],a=(u*2-1)*(PI-gap),fold=.005*cos(11*a+.53*j)
   return [(x+fold+d)*sin(a),y-.016*cos(a)*sin(j*.8),o-(z+fold+d)*cos(a)]
 }
 grid(high?58:21,10,(u,t,i,j)=>pt(hood(u,j),fir,.018,.82+.16*cos(u*63+j*.5)))
 for(let k of ss){
   for(let [d,w,c] of [[0,.007,leather],[.009,.0034,gold],[.029,.0026,leaf]]){
    path(Array.from({length:7},(_,j)=>hood(.5+k*(.5-d),j,.003)),w,c,.34)
   }
   // A leafy embroidered vine fits into the narrow rolled hood edging.
   for(let j=0;j<6;j++){
     const a=hood(.5+k*.447,j,.005),b=hood(.5+k*.447,j+1,.005)
     for(let i=0;i<3;i++){
      const leafPoint=(t,v)=>{
       const q=mix(a,b,(i+t)/3)
       q[0]+=k*.003*sin(t*PI)
       q[2]+=(v-.5)*.021*sin(t*PI)+.013*t*(i%2?1:-1)
       return q
      }
      grid(2,high?6:2,(u,t)=>pt(leafPoint(t,u),u>.5?0x6da693:gold,.34))
     }
   }
   if(high)for(let j=0;j<6;j++){
     let a=hood(.5+.48*k,j,.005),b=hood(.5+.48*k,j+1,.005)
     for(let i=0;i<5;i++)gem(...mix(a,b,i/5),.0025,brass)
   }
 }
 clasp(0,.214,.151,.021)
 oval(0,.216,.139,.014,.018,.016,brass,.41)
 const braid=t=>[-.075-.046*sin(PI*t),.072-.345*t,.011+.195*sin(t*1.58)]
 for(let k=0;k<3;k++){
   let chain=trail(high?63:21,t=>{
    let [x,y,z]=braid(t),a=t*21+tau*k/3
    return [x+.015*cos(a),y,z+.012*sin(2*a)]
   })
   path(chain,.014,[hair,0x7d4227,0x995132][k],0,9)
   if(high)for(let i=0;i<5;i++){
     let a=tau*i/5
     path(chain.map(([x,y,z])=>[x+.012*sin(a),y,z+.012*cos(a)]),.0025,i%2?amber:0x552711,0,4)
   }
 }
 const [bx,by,bz]=braid(1)
 band(bx,by,bz,.031,.029,.028,gold,.52)
 for(let i=0;i<6;i++)cyl([bx,by-.012,bz],[bx+.013*(i-2),by-.075+.019*rnd(),bz+.006*i],.013,.002,i%2?hair:amber)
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
  oval(0,-.02,.067,.053,.06,.025,fir,.54)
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
 for(let k of ss){
   const upper=part(world,'Sleeve')
   loft([[-.34,.039,.042],[-.278,.068,.071],[-.206,.059,.065],[-.094,.082,.083],[-.026,.091,.091],[.027,.073,.073],[.062,.015,.022]],azure,.05)
   for(let j=0;j<3;j++){
    band(0,-.12-j*.037,0,.082-j*.005,.085-j*.005,.037,j===0?fir:leather,.21)
    band(0,-.135-j*.037,0,.084-j*.005,.087-j*.005,.005,brass,.51)
   }
   const fore=part(world,'Archer’s bracer')
   oval(0,-.012,0,.063,.071,.064,pine)
   loft([[-.324,.038,.039],[-.246,.045,.045],[-.11,.063,.064],[-.061,.071,.071],[-.035,.056,.055]],leather,.19)
   for(let [y,r] of [[-.065,.073],[-.105,.068],[-.233,.049],[-.264,.047]]){
    band(0,y,0,r,r,.021,pine)
    band(0,y+.008,0,r+.001,r+.001,.005,gold,.51)
   }
   for(let m of ss)path(trail(high?52:24,t=>{
    let a=t*tau,r=.059+m*.011*cos(6*a)
    return [r*sin(a),-.17+.053*m*cos(6*a),r*cos(a)]
   }),.0031,brass,.42)
   const glove=part(world,'Bow glove')
   oval(0,0,-.009,.046,.054,.041,boot)
   for(let i=0;i<4;i++){
    const y=.031-i*.021
    oval(-.014*k,y,.018,.032,.013,.024,leather)
    if(high)band(.001,y,.004,.034,.033,.0032,hide,.05)
   }
   oval(-.037*k,.012,.003,.018,.029,.021,hide)
   arms.push({k,upper,fore,glove})
 }
 // Recurved yew limbs flex around their reinforced roots. The string runs
 // between their actual moving tips, meeting at the arrow's nock.
 const bow=part(world,'Yew bow')
 cyl([0,-.125,0],[0,.125,0],.017,.017,boot)
 for(let j=-5;j<=5;j++)band(0,j*.018,0,.019,.019,.011,j%4?leather:gold,.34)
 const limbs=[]
 for(let k of ss){
   const limb=part(bow,'Carved limb',0,.103*k,0)
   const curve=[[0,0],[.056,.023],[.126,.044],[.21,.042],[.327,.001],[.449,-.064],[.548,-.106],[.601,-.114],[.649,-.09],[.673,-.071]]
   const edge=(x,i,d=0)=>{
    let [y,z]=curve[i]
    return [x*(.027-.00175*i),k*y,z+d*(.022-.0014*i)]
   }
   for(let j=0;j<9;j++){
    for(let s of ss){
     poly([edge(s,j,-1),edge(s,j+1,-1),edge(s,j+1,1),edge(s,j,1)],j<2?pine:j===8?gold:hide,.21)
     poly([edge(-1,j,s),edge(-1,j+1,s),edge(1,j+1,s),edge(1,j,s)],j>6?brass:leather,.19)
     rod(edge(s,j,1),edge(s,j+1,1),.0035,gold,.53)
     rod(edge(s,j,.0),edge(s,j+1,0),.0031,brass,.43)
    }
   }
   // Laminate the yew limbs with spiralling gilt bindings and ivory nocks.
   for(let i=1;i<=8;i++)for(let side of ss){
     for(let stripe=0;stripe<3;stripe++){
       const base=(stripe+.12)/3
       grid(1,high?9:3,(u,t)=>{
         const s=(base+.105*u+.127*t)
         const a=edge(1,i,.99*side),b=edge(1,i+1,.99*side)
         const p=mix(a,b,s)
         p[0]*=1-2*t
         p[2]+=.002*side
         pt(p,stripe===1?flax:gold,.42)
       })
     }
   }
   for(let j of [1,3,7,9])gem(...edge(0,j,1),j===1?.021:.011,j<4?gold:polish)
   const string=part(bow,'Bowstring')
   rod([0,0,0],[0,-.325,0],high?.0016:.0032,flax)
   limbs.push({k,limb,string,tip:v(...edge(0,7))})
 }
 const arrow=part(bow,'Nocked arrow')
 rod([0,0,0],[0,0,.802],.0053,0xba8d56)
 cyl([0,0,.786],[0,0,.856],.016,.0001,silver,.64)
 for(let k of ss){
   poly([[0,0,.019],[0,k*.018,.011],[0,k*.014,.082],[0,0,.107]],flax)
   poly([[0,0,.019],[k*.018,0,.011],[k*.014,0,.082],[0,0,.107]],amber)
 }
 pack()
 if(mounted)sit(legs)
 const down=v(0,-1,0)
 function link(part,from,to){
   const axis=to.clone().sub(from)
   part.position.copy(from)
   part.scale.y=axis.length()/.325
   part.quaternion.setFromUnitVectors(down,axis.normalize())
 }
 const ease=t=>t<0?0:t>1?1:t*t*(3-2*t)
 const blink=eyelids(head,eyes,3.31)
 const ripple=cloakMotion(mantle,mounted)
 world.userData.tick=(time,state='idle',phase=(time*1.33)%1,locomotionSeconds=time)=>{
   const walk=state==='walk'||state==='climb',shoot=state==='attack',g=gait(locomotionSeconds,mounted),w=walk?sin(g):0
   const aim=shoot?ease(phase/.338)*ease((1-phase)/.275):0
   blink(time)
   ripple(time,walk,g,aim)
   const draw=aim*ease((phase-.164)/.35),release=ease((phase-.613)/.037)
   const tension=draw*(1-release),breathe=sin(2.26*time),dip=mounted?(walk?.009*cos(g*2):0):walk?hipDrop(g):0
   if(!mounted)for(const {k,upper,lower,ankle} of legs){
     upper.position.y=.919+dip
     if(walk){stepLeg(k,upper,lower,ankle,g,.102);continue}
     ankle.rotation.set(0,0,0)
     upper.rotation.z=k*(.092+aim*.08)
     upper.rotation.x=k*(.084+aim*.135)-.063
     lower.rotation.x=.083+.07*aim
     lower.rotation.y=aim*k*.36
     if(!walk){
       // Ground the sole on both sides of the stance, even at full draw.
       const rotation=upper.quaternion.clone().multiply(lower.quaternion)
       const heel=v(0,-.435,0).applyQuaternion(upper.quaternion).y
       const cuff=v(0,-.384,0).applyQuaternion(rotation).y
       ankle.quaternion.copy(rotation).invert().multiply(new T.Quaternion().setFromAxisAngle(Y,aim*k*.36))
       upper.position.y=-heel-cuff+.102
     }else ankle.rotation.set(0,0,0)
   }
   torso.position.x=walk?.019*cos(g):0
   torso.rotation.z=walk?.032*cos(g):0
   torso.position.y=.93+dip+.003*breathe
   torso.rotation.y=.076*w-.081-(mounted?.794:1.177)*aim
   head.rotation.y=-torso.rotation.y+.061*sin(time*1.41)-.24*aim
   head.rotation.x=-.051+.024*sin(time*2.35)-aim*.025
   head.rotation.z=.016*cos(time*1.68)-aim*.11
   mantle.rotation.x=.031*sin(time*2.38)+walk*.19+aim*.11
   mantle.rotation.z=.025*sin(time*1.55)
   if(mounted){
     // Cant the lower limb out to the bow side to clear the neck and crest.
     bow.position.set(.537,1.245+dip+.009*breathe+.027*w,.356+.049*w).lerp(v(.115,1.59,.768),aim)
     bow.rotation.set(-.064+.056*w,.045+.068*(1-aim),.062+.781*aim+.03*w)
   }else{
   bow.position.set(.352,1.039+dip+.009*breathe+.034*w,.344+.17*w).lerp(v(-.069,1.577,.788),aim)
   bow.rotation.set((-.119+.14*w)*(1-aim),(.35+.04*breathe)*(1-aim),-.375+.31*aim+.034*w)
   }
   // An archer initially raises both hands together, extending the bow arm during the draw.
   bow.position.z-=.218*aim*(1-draw)*(1-release)
   const nock=v(-.018,.048,-.119-.55*tension)
   for(const {k,limb,string,tip} of limbs){
     limb.rotation.x=k*(-.222*tension+.02*sin(phase*159)*draw*release)
     link(string,tip.clone().applyQuaternion(limb.quaternion).add(limb.position),nock)
   }
   arrow.position.copy(nock)
   // Elastic recoil damps as the bow is lowered.
   bow.rotation.x+=.028*sin(phase*146)*Math.exp(-24*Math.max(0,phase-.65))*release
   arrow.visible=shoot&&phase>.268&&phase<.653
   for(const {k,upper,fore,glove} of arms){
     const S=v(k*.196,.505,.005).applyQuaternion(torso.quaternion).add(torso.position)
     const H=glove.position
     if(k===1)H.copy(bow.position)
     else H.set(mounted?-.083:-.253,(mounted?1.077:.99)+dip,mounted?.355:.199-.188*w).lerp(v(-.018,.048,-.119-.55*draw-.035*release).applyQuaternion(bow.quaternion).add(bow.position),aim+(1-aim)*(shoot?ease(phase/.25)*(1-release):0))
     const axis=H.clone().sub(S),L=axis.length();axis.normalize()
     const bend=v(k,-1,-1).lerp(k<0?v(-.91,.07,-1):v(.46,-1,-.28),aim)
     bend.addScaledVector(axis,-bend.dot(axis)).normalize().multiplyScalar(sqrt(Math.max(0,.325**2-L*L/4)))
     const E=S.clone().lerp(H,.51).add(bend)
     link(upper,S,E);link(fore,E,H)
     glove.rotation.z=k>0?bow.rotation.z:-.14+.27*aim
   }
 }
 world.userData.dispose=()=>{for(const g of parts)g.dispose();mat.dispose()}
 world.userData.tick(0)
 return world
}
