// Original village costumes, articulated tools and fitted anatomy, in metres.
// One indexed, two-weight skin for the entire body. The software renderer
// can use its colours, normals and bone matrices without any custom shaders.
import * as T from 'three'
const {sin,cos,PI,max,min,abs}=Math,turn=PI*2
const lerp=(a,b,f)=>a+(b-a)*f,clamp=x=>max(0,min(1,x))
const C=(v,k=1)=>new T.Color(v).multiplyScalar(k)
const blend=(v,q,t)=>new T.Color(v).lerp(new T.Color(q),t)
const V=a=>new T.Vector3(a[0],a[1],a[2])
const sheen=0xfce4a0,old=0x9e6024,gold=0xe6b65d,lining=0xf4ddae,
 ink=0x201818,loam=0x492c21,strap=0x7d4426,oak=0x9a5e31,lip=0xcb8850,
 metal=0x667380,edge=0xccd6d7
let broadcloth
function textile(){
 if(broadcloth)return broadcloth
 // A balanced twill with crosswise slubs. The last row is reserved for
 // jewellery, exposed skin, and lacquer, which use their own vertex tints.
 const size=256,texels=new Uint8Array(size*size*4)
 let seed=62523
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const i=(y*size+x)*4,weft=sin(x*1.57+y*1.57)*11+sin(y*3.14+.7)*4
  const lint=y>248?249:Math.round(222+weft+(seed/4294967296-.5)*24+sin(y*.19+x*.013)*4)
  texels[i]=texels[i+1]=texels[i+2]=lint;texels[i+3]=255
 }
 const map=new T.DataTexture(texels,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.anisotropy=4
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 broadcloth=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,map,specular:0x151414,shininess:27})
 return broadcloth
}
function atelier(low,rig,slots,anchors){
 const xyz=[],rgb=[],uv=[],bind=[],wt=[],tri=[],seams=[]
 let joint,paint,grain
 const use=n=>{joint=slots[n]}
 function tint(c,fabric=false){paint=c?.isColor?c:C(c);grain=fabric}
 function put(a,u=0,v=0){
  const [x,y,z,shade=1,other,j=0]=a,f=j?clamp(j):0
  xyz.push(x,y,z);rgb.push(paint.r*shade,paint.g*shade,paint.b*shade)
  if(grain)uv.push(u*2.7,.05+v*.85)
  else uv.push(.5,.982)
  bind.push(joint,f?slots[other]:0,0,0);wt.push(1-f,f,0,0)
 }
 function surface(c,n,m,fn,wrap=false,fabric=false,flip=false){
  const base=xyz.length/3,step=n+1
  tint(c,fabric)
  for(let j=0;j<=m;j++){
   if(wrap)seams.push(xyz.length/3,xyz.length/3+n)
   for(let i=0;i<=n;i++){
    const u=i/n,v=j/m
    put(fn(u,v,i,j),u,v)
    if(i===n||j===m)continue
    const a=base+i+j*step,b=a+1,d=a+step,e=d+1
    if(flip)tri.push(a,d,b,b,d,e)
    else tri.push(a,b,d,b,e,d)
   }
  }
 }
 function shell(c,rows,n=12,deform=null,fabric=false){
  surface(c,n,rows.length-1,(u,v,i,j)=>{
   const [y,rx,rz,x=0,z=0,shade=1,other,w=0]=rows[j],t=u*turn
   const pt=[x+rx*sin(t),y,z+rz*cos(t),shade,other,w]
   return deform?deform(pt,t,v,j):pt
  },true,fabric)
 }
 function oval(c,x,y,z,rx,ry,rz,n=low?6:11){
  surface(c,n,max(3,Math.floor(n*.61)),(u,v)=>{
   const t=u*turn,w=v*PI,s=sin(w)
   return [x+rx*s*sin(t),y-ry*cos(w),z+rz*s*cos(t),.95-.17*cos(w)]
  },true)
 }
 // Sweep a closed section along a polyline. Propagate its frame through
 // bends so thin straps and the spiral on the healer’s rod never twist.
 function rope(c,path,radius,n=low?5:7,caps=true){
  if(path.length<2)return
  let side=null
  const frames=[]
  for(let i=0;i<path.length;i++){
   const dir=V(path[min(i+1,path.length-1)]).sub(V(path[max(0,i-1)])).normalize()
   if(!side)side=new T.Vector3(abs(dir.x)<.8?1:0,abs(dir.x)<.8?0:1,0)
   const face=new T.Vector3().crossVectors(side,dir).normalize()
   side=new T.Vector3().crossVectors(dir,face).normalize()
   frames.push([side,face])
  }
  const ends=+caps
  surface(c,n,path.length-1+2*ends,(u,v,i,j)=>{
   const k=max(0,min(path.length-1,j-ends)),p=path[k],[s,f]=frames[k]
   const r=j-ends===k?(Array.isArray(radius)?radius[k]:radius):.00001
   const a=r*sin(u*turn),b=r*cos(u*turn)
   return [p[0]+a*s.x+b*f.x,p[1]+a*s.y+b*f.y,p[2]+a*s.z+b*f.z,.91+.11*sin(u*turn)]
  },true)
 }
 function box(c,x,y,z,w,h,d){
  // Square-section tool fittings have individual face normals.
  const a=w/2,b=h/2,e=d/2
  for(const s of [-1,1]){
   surface(c,1,1,(u,v)=>[x+a*s*(2*u-1),y+b*(2*v-1),z+s*e])
   surface(c,1,1,(u,v)=>[x+a*s,y+b*(2*v-1),z-e*s*(2*u-1),.85])
   surface(c,1,1,(u,v)=>[x+a*(2*u-1),y+b*s,z-e*s*(2*v-1),s>0?1.13:.77])
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [name,arr,width] of [['position',xyz,3],['color',rgb,3],['uv',uv,2],['skinWeight',wt,4]])
   g.setAttribute(name,new T.Float32BufferAttribute(arr,width))
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bind,4))
  g.setIndex(tri);g.computeVertexNormals()
  const normal=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
  for(let i=0;i<seams.length;i+=2){
   const k=seams[i],j=seams[i+1]
   a.fromBufferAttribute(normal,k).add(b.fromBufferAttribute(normal,j)).normalize()
   normal.setXYZ(k,a.x,a.y,a.z);normal.setXYZ(j,a.x,a.y,a.z)
  }
  g.computeBoundingSphere();g.boundingSphere.radius*=1.6
  return g
 }
 return {low,rig,anchors,surface,shell,oval,rope,box,use,finish}
}
function tailoring(p){
 const m=clamp(p.muscle??.46),b=clamp(p.mass??.47),f=+!!p.female
 const medic=p.role==='medic',worker=p.role==='worker',builder=p.role==='builder'
 const look=p.outfit||0,era=p.era||1,rank=p.rank||0
 const dye=p.cloth||'#487084',team=p.team||'#245398',trim=p.trim||'#d89d43'
 const shirt=medic?blend(lining,dye,.18):dye
 const skin=p.skin||'#ca8764',leather=builder?0x844022:0x68351f
 const piping=rank>=2?gold:blend(trim,lining,.19)
 const chest=.159+.044*m+.031*b-.013*f
 const chestD=.101+.029*m+.033*b+.008*f
 const waist=.122+.022*m+.059*b-.012*f
 const waistD=.092+.019*m+.072*b-.007*f
 const hip=.152+.021*m+.033*b+.011*f
 const thick=.81+.31*m+.17*b-.12*f
 const shoulder=chest-.003+.005*m
 const elbow=shoulder+.044+.012*b
 const wrist=elbow+.016
 const leg=.088+.013*b+.011*f+.007*m
 const hem=medic?.402:look===1?.535:look===2?.606:look===3?.566:.619
 const sash=look===2?trim:medic?dye:team
 const sleeves=medic||look===3||era>4
 return {m,b,f,medic,worker,builder,look,era,rank,dye,team,trim,shirt,skin,leather,piping,chest,chestD,waist,waistD,hip,thick,shoulder,elbow,wrist,leg,hem,sash,sleeves}
}
export function folkBody(profile,lod=0){
 const k=tailoring(profile),rig={},slots={},anchors={},stack=[],group=new T.Group()
 const bone=(name,parent,x,y,z)=>{
  const t=rig[name]=new T.Bone()
  slots[name]=stack.length;stack.push(t);t.name=name
  t.position.set(x,y,z);anchors[name]=t.position.clone()
  if(parent){t.position.sub(anchors[parent]);rig[parent].add(t)}
 }
 bone('waist',null,0,.81,0)
 bone('body','waist',0,.955,0)
 bone('head','body',0,1.4,.015)
 bone('drape','body',0,1.285,-k.chestD)
 bone('satchel','waist',k.hip*.92,.943,k.waistD*.55)
 for(const s of [-1,1]){
  bone('leg'+s,'waist',s*k.leg,.81,0)
  bone('shin'+s,'leg'+s,s*(k.leg+.011),.446,.013)
  bone('foot'+s,'shin'+s,s*(k.leg+.016),.105,0)
  bone('arm'+s,'body',s*k.shoulder,1.286,0)
  bone('elbow'+s,'arm'+s,s*k.elbow,1.005,-.015)
  bone('hand'+s,'elbow'+s,s*k.wrist,.79,.016)
 }
 bone('tool','hand-1',-k.wrist,.716,.038)
 const cut=atelier(lod>0,rig,slots,anchors)
 const tool=implement(profile,k)
 Object.assign(k,{tool})
 boots(cut,k);tunic(cut,k);sleeves(cut,k);regalia(cut,k);implementsOfTrade(cut,k)
 const geometry=cut.finish(),mesh=new T.SkinnedMesh(geometry,textile())
 mesh.name='Village costume';mesh.add(rig.waist);group.add(mesh)
 mesh.bind(new T.Skeleton(stack))
 mesh.boundingSphere=geometry.boundingSphere.clone()
 mesh.castShadow=mesh.receiveShadow=true
 group.userData.folkBody={shoulder:k.shoulder,waist:k.waist,chest:k.chest,depth:k.chestD,hip:k.hip,tool}
 group.userData.dispose=()=>{mesh.skeleton.dispose();geometry.dispose()}
 return {group,rig}
}
function implement(p,k){
 // Preview and work orders override the default tools of a profession.
 if(p.job==='heal')return 'staff'
 if(p.job==='build')return 'hammer'
 if(['stone','iron','gold','mine'].includes(p.job))return 'pick'
 if(p.job==='food'||p.job==='harvest')return 'sickle'
 if(p.job==='wood')return 'axe'
 if(k.medic)return 'staff'
 if(k.builder)return 'hammer'
 if(k.worker)return 'axe'
 return p.job==='attack'?'dagger':''
}
function boots(a,k){
 const {low,use,shell,rope,oval}=a
 const {f,leg,thick,shirt,leather,rank,piping,era,builder,medic}=k
 const stout=.84+.16*thick+.08*k.b,n=low?8:18
 const hose=blend(medic?0x393e40:0x413029,shirt,.14),boot=C(leather,.66)
 for(const s of [-1,1]){
  const h=s*leg,v=s*(leg+.011),x=s*(leg+.016)
  use('leg'+s)
  shell(hose,[
   [.36,.064*stout,.063*stout,v,.003,.5,'shin'+s,1],
   [.419,.065*stout,.078*stout,v,.013,.78,'shin'+s,.88],
   [.446,.071*stout,.076*stout,v,.013,1,'shin'+s,.49],
   [.48,.071*stout,.075*stout,v,.019,.87,'shin'+s,.08],
   [.535,.082*stout,.089*stout,v,.005,.99],
   [.637,.089*stout,.102*stout,(h+v)/2,.002,.96],
   [.762,.075*stout,.084*stout,h,-.008,.7,'waist',.3],
   [.84,.051,.056,h,0,.68,'waist',1]
  ],n,([x,y,z,t,o,w],u,j)=>[x,y+.008*sin(u*3+j*8),z,t*(.94+.08*cos(u*5-j)),o,w],true)
  use('shin'+s)
  shell(boot,[
   [.067,.056,.06,x,0,.73,'foot'+s,.9],
   [.11,.051,.056,x,-.003,.94,'foot'+s,.4],
   [.131,.06,.062,x,-.006,.75],
   [.15,.055,.061,x,-.005,1.08],
   [.211,.059*stout,.066*stout,x,-.003,1.03],
   [.269,.065*stout,.073*stout,x,-.004,1],
   [.324,.069*stout,.077*stout,v,-.003,.91],
   [.359,.075*stout,.08*stout,v,.003,.79],
   [.393,.07*stout,.074*stout,v,.003,.81]
  ],n,([x,y,z,t,o,w],u,j)=>[x,y+.006*cos(u*2+j*4),z,t*(.96+.06*cos(u*3+j*5)),o,w])
  const tilt=([x,y,z,t],u)=>[x,y+.013*cos(u),z,t]
  shell(leather,[[.339,.077*stout,.081*stout,v,0,.62],[.35,.076*stout,.08*stout,v,.002,1.07],[.385,.08*stout,.085*stout,v,.002,1],[.391,.074*stout,.078*stout,v,.002,.83]],n,tilt)
  shell(rank>1?piping:lip,[[.375,.081*stout,.086*stout,v,.002],[.383,.081*stout,.086*stout,v,.002]],n,tilt)
  if(!low){
   for(const direction of [-1,1]){
    const path=[]
    for(let i=0;i<34;i++){
     const a=direction*(i*.382-.35),r=(.066+.00056*i)*stout
     path.push([x+r*sin(a),.149+.00595*i,-.003+r*1.093*cos(a)])
    }
    rope(C(lip,.85),path,.005,5)
   }
   for(let j=0;j<3;j++)oval(rank?gold:old,v+.063*s*stout,.378-j*.012,.054*stout,.006,.007,.006,6)
  }
  use('foot'+s)
  // Narrow heel and broad forefoot, toe sweeps outwards slightly.
  const pad=([X,y,z,t],u)=>[X+s*max(0,z)*.105,y+.024*max(0,z),z,t]
  shell(ink,[[.001,.001,.001,x,.063],[.002,.067,.135,x,.063,.76],[.022,.069,.14,x,.064,1]],n,pad)
  shell(C(leather,.85),[[.022,.069,.139,x,.064,.89],[.028,.07,.137,x,.063,1.08],[.033,.067,.137,x,.063,.7]],n,pad)
  shell(boot,[[.032,.067,.136,x,.063,.84],[.06,.067,.13,x,.062],[.079,.066,.107,x,.044],[.108,.059,.067,x,.009],[.136,.055,.052,x,0,.94],[.143,.01,.01,x,0,.74]],n,pad)
  if(!low){
   for(let j=0;j<2;j++){
    const path=[]
    for(let i=-6;i<=6;i++){
     const u=i*.241
     path.push([x+.065*sin(u)+s*.013,.04+(.043+.012*j)*cos(u),.124-.032*j])
    }
    rope(j===1&&builder?piping:leather,path,j?.006:.004,6)
   }
  }
 }
}

function tunic(a,k){
 const {low,use,shell,surface,oval,rope}=a
 const {f,b,m,waist,waistD,hip,chest,chestD,hem,rank,era,shirt,leather,team,sash,trim,skin,look,builder,medic,piping}=k
 const pleats=low?5:12,n=low?14:48
 const upper=[
  [.908,waist+.004,waistD+.001,0,0,.54,'waist',1],
  [.962,waist,waistD,0,0,.71,'waist',.65],
  [.999,waist+.008,waistD+.007,0,0,.81,'waist',.18],
  [1.029,waist+.013,waistD+.019,0,.002,1],
  [1.081,waist+.011,waistD+.015,0,.003,1.05],
  [1.134,lerp(waist,chest,.66),lerp(waistD,chestD,.8),0,.003,.88],
  [1.202,chest-.003,chestD+.005,0,.007+.006*f,.97],
  [1.252,chest,chestD+.008,0,.005,1.06],
  [1.293,chest+.008,chestD-.005,0,.003,1.045],
  [1.331,chest-.016,chestD-.016,0,0,1.06],
  [1.355,.099,.085,0,0,.95],
  [1.365,.074,.073,0,0,.79]
 ]
 function chestFold([x,y,z,sh,other,w],u,v){
  const front=max(0,cos(u)),dia=sin(pleats*u+v*2+sin(2*u)*1.3),notch=1-dia*dia
  const drape=.0035*dia+.003*notch
  const volume=max(0,1-abs(y-1.216)*11)*front*(.006+.008*f)*sin(3*u)**2
  return [x+sin(u)*drape,y+sin(5*u+y*12)*.004,z+cos(u)*drape+volume,sh*(.96+dia*.078),other,w]
 }
 use('body')
 shell(shirt,upper,n,chestFold,true)
 // The same torso cross-sections are sampled for each crossing band.
 // These offsets keep the diagonal border outside every build of the tunic.
 function drapePoint(y,angle,offset){
  let j=0
  while(j<upper.length-2&&upper[j+1][0]<y)j++
  const from=upper[j],to=upper[j+1],f=clamp((y-from[0])/(to[0]-from[0]))
  const x=lerp(from[1],to[1],f)*sin(angle)
  const z=lerp(from[2],to[2],f)*cos(angle)+lerp(from[4],to[4],f)
  const [X,Y,Z,t]=chestFold([x,y,z,lerp(from[5],to[5],f)],angle,(j+f)/(upper.length-1))
  const R=offset+.005
  return [X+R*sin(angle),Y,Z+R*cos(angle),t,'waist',clamp((1.04-y)*8)]
 }
 const yoke=look===1
 const cross=(u,v,offset=0)=>{
  const left=yoke?-.645: -1.037
  const right=yoke?-.49: .789
  const angle=lerp(left,right,v)+(yoke?.157:look===2?.636:.376)*(u*2-1)+(yoke?-.04:sin(PI*v)*-.17)
  const y=.944+v*.402
  return drapePoint(y,angle,offset+.009+.004*cos(6*PI*u+v*2))
 }
 const crossColor=yoke?leather:sash
 if(yoke){
  const apron=(u,v)=>drapePoint(.967+.262*v,(2*u-1)*(.761-.243*v),.009)
  surface(leather,low?6:20,low?4:11,apron)
  surface(C(leather,1.37),low?6:20,1,(u,v)=>drapePoint(1.218+v*.014,(2*u-1)*.52,.012))
  surface(leather,low?3:6,low?8:22,(u,v)=>{
   const [x,y,z,t,...b]=cross(1-u,v,.003)
   return [-x,y,z,t,...b]
  })
 }
 surface(crossColor,low?4:14,low?9:27,(u,v)=>cross(u,v,yoke?.003:.004),false,!yoke)
 for(const i of [0,1]){
  const at=i?.885:.074
  surface(yoke?lip:piping,1,low?9:27,(u,v)=>cross(at+u*.036,v,.009))
  if(!low&&!yoke)surface(C(crossColor,.48),1,27,(u,v)=>cross(at+u*.023+(i?-.033:.055),v,.009))
 }
 if(yoke){
  for(const s of [-1,1]){
   const [x,y,z]=cross(.5,.714,.013)
   oval(gold,s*x,y,z,.011,.011,.01,8)
   if(!low){
    const patch=(u,v)=>drapePoint(1.053+v*.102,(u*.425+.047)*s,.022)
    surface(C(leather,.67),6,4,patch)
    surface(lip,6,1,(u,v)=>patch(u,.93+.08*v))
   }
  }
 }
 if(!yoke&&look!==3&&!medic&&rank!==3){
  const [x,y,z]=cross(.48,.84,.018)
  oval(old,x,y,z,.042,.044,.017)
  oval(k.rank===3?gold:piping,x,y,z+.01,.038,.039,.015)
  oval(C(team,.8),x,y,z+.022,.024,.024,.008)
  oval(sheen,x-.004,y+.006,z+.03,.01,.011,.006)
  if(!low)for(let i=0;i<8;i++){
   const t=i*turn/8
   oval(gold,x+.03*sin(t),y+.031*cos(t),z+.019,.004,.004,.004,6)
  }
 }
 // Neck and rolled collar, single continuous fold around the nape.
 const neck=.065+.009*m+.008*b-.008*f
 use('body')
 shell(skin,[[1.31,neck+.027,.082],[1.36,neck+.007,.073,0,.004,.82,'head',.17],[1.4,neck,.065,0,.01,.92,'head',.65],[1.455,neck+.004,.07,0,.012,.82,'head',1],[1.491,.042,.043,0,.01,.83,'head',1]],low?9:20)
 const curve=([x,y,z,t],u)=>[x,y-.012*cos(u),z,t]
 shell(medic?shirt:sash,[[1.316,.133,.122,0,.011,.67],[1.345,.117,.106,0,.009,1.03],[1.361,.115,.092,0,.011,.82],[1.38,.096,.088,0,.01,1.04],[1.383,neck,.072,0,.01,.87]],n,curve,true)
 shell(piping,[[1.361,.118,.098,0,.01],[1.368,.112,.094,0,.01]],n,curve)
 // Tunic skirt. Each panel follows its nearest hip, fading to the belt
 // over the upper third, so cloth travels with a stride rather than floating.
 use('waist')
 const skirt=(t,v,d=0)=>{
  const y=lerp(hem,.932,v),flex=sin(t),front=cos(t),s=flex<0?-1:1
  const fold=sin(pleats*t+.8*v+sin(t*3)*.51)+.38*sin(2*pleats*t-1.2*v)
  const ripple=fold*(.009-.007*v)
  const x=(lerp(hip+.053,waist+.009,v*v)+ripple+d)*flex
  const z=(lerp(.154+.048*b,waistD+.019,v*v)+ripple+d)*front
  const flare=(.016*sin(3*t-.58)+.009*fold)*(1-v)
  const side=clamp(abs(flex)*3.1)
  return [x,y+flare,z,(.81+.16*fold+.12*v)*(1-.18*max(0,(v-.86)*7)),'leg'+s,clamp((.88-v)*1.76)*(.39+.61*side)]
 }
 const long=medic||look===3
 surface(long?shirt:blend(shirt,ink,.19),n,low?3:10,(u,v)=>skirt(turn*u,v),true,true)
 const stripe=(c,y,h,d)=>surface(c,n,1,(u,v)=>skirt(turn*u,y+v*h,d),true)
 stripe(sash,0,long?.112:.16,.003)
 stripe(piping,.02,.025,.004)
 if(!low){
  stripe(piping,long?.084:.124,.013,.005)
  for(let i=0;i<16;i++){
   const t=(i+.5)*turn/16
   surface(i%2?piping:lining,2,2,(u,v)=>skirt(t+(u-v)*.059,(u+v-1)*.036+(long?.063:.082),.006))
  }
 }
 if(yoke||builder||medic||look===2){
  const apron=(u,v,d=0)=>{
   const hemLift=yoke?.13:medic?.035:look===2?.038+.38*u:.15
   const angle=(2*u-1)*(yoke?.692:medic?.386:.521)+(look===2&&!yoke?.335:0)
   return skirt(angle,hemLift+(1-hemLift)*v,.018+d)
  }
  surface(yoke||builder&&look!==2?leather:medic?team:sash,low?7:22,low?3:8,(u,v)=>apron(u,v),false,!yoke)
  surface(yoke?lip:piping,low?7:22,1,(u,v)=>apron(u,.017+.032*v,.004))
  if(!low){
   for(const s of [0,1])surface(yoke?lip:piping,1,8,(u,v)=>apron(s?.953+.016*u:.023+.016*u,v,.004))
   if(yoke)for(let j=0;j<5;j++){
    const [x,y,z]=apron(.1+.2*j,.135,.007)
    oval(old,x,y,z,.006,.006,.006,6)
   }
  }
 }
}

function sleeves(a,k){
 const {low,use,shell,oval,rope,surface}=a
 const {thick:t,shoulder,elbow,wrist,skin,shirt,leather,team,sash,piping,rank,builder,medic}=k
 const n=low?8:20
 for(const s of [-1,1]){
  const h=s*shoulder,e=s*elbow,w=s*wrist
  const arm='arm'+s,lower='elbow'+s,hand='hand'+s
  use(arm)
  const long=k.sleeves,cover=builder&&k.rank>=2
  const cloth=long?blend(shirt,lining,.22):skin
  // Blend the skin to the lower arm at the elbow and meet the pivot at the wrist.
  shell(cloth,[
   [.761,.037*t,.045*t,w,.019,.91,hand,1],
   [.799,.034*t,.038*t,w,.015,1,lower,1],
   [.837,.038*t,.042*t,w,.008,.94,lower,1],
   [.908,.052*t,.057*t,(e+w)*.5,-.001,1,lower,1],
   [.957,.053*t,.057*t,e,-.009,1.04,lower,1],
   [1.004,.045*t,.05*t,e,-.015,.82,lower,.55],
   [1.043,.05*t,.055*t,e,-.009,.94,lower,.08],
   [1.113,.062*t,.067*t,lerp(e,h,.33),.001,1],
   [1.187,.068*t,.072*t,lerp(e,h,.71),.002,1.03],
   [1.277,.06*t,.067*t,h,0,.79]
  ],n,null,long)
  const guard=cover||rank>0||k.look===3||medic
  const y=k.sleeves?.961:builder?1.099:1.115
  const x=s*lerp(shoulder,elbow,clamp((1.286-y)/.28))
  const fold=([x,y,z,sh,other,w],u,v)=>{
   const r=.0026*sin((low?4:8)*u+v*1.9)
   return [x+r*sin(u),y+.009*cos(u*3+v*3),z+r*cos(u),sh*(.96+r*37),other,w]
  }
  shell(shirt,[
   [y,.066*t,.069*t,x,long?-.01:0,.74,lower,long?1:0],
   [y+.031,.074*t,.075*t,x,long?-.013:0,.91,lower,long?.74:0],
   [y+.063,.078*t,.078*t,x,long?-.013:0,.98,lower,long?.32:0],
   [1.178,.073*t,.084*t,lerp(h,e,.4),0,.87],
   [1.244,.086*t,.094*t,lerp(h,e,.15),0,.97],
   [1.286,.084*t,.087*t,h,-.005,1.07,'body',.15],
   [1.326,.062*t,.068*t,h*.92,-.004,1.03,'body',.43],
   [1.336,.027*t,.036*t,h*.82,0,.97,'body',.8],
   [1.329,.001,.001,h*.765,0,.96,'body',1]
   ].slice(0,guard?5:9),n,fold,true)
  const roll=(c,from,to,r)=>{
   const rows=[]
   for(const a of [from,to]){
    const f=clamp(a/.051)
    rows.push([y+a,r*t,(r+.005)*t,x,long?-.011:0,.9+f*.23,lower,long?1-.56*f:0])
   }
   shell(c,rows,n,([x,y,z,sh,o,b],u)=>[x,y+.006*cos(u*2),z,sh,o,b])
  }
  roll(sash,-.004,.041,.08)
  roll(piping,.004,.014,.081)
  if(!low)roll(C(sash,.51),.031,.037,.082)
  if(guard){
   // Mantle fastener and reinforced shoulder facing follow the upper arm.
   const c=medic?sash:k.look===3?C(shirt,.70):cover?leather:team
   shell(c,[[1.226,.092*t,.105*t,lerp(h,e,.2),0,.72],[1.257,.094*t,.103*t,h*.998,0,1.03],[1.307,.087*t,.092*t,h,-.005,1],[1.343,.074*t,.076*t,h*.92,0,.96,'body',.41],[1.358,.05*t,.049*t,h*.808,0,.93,'body',.8],[1.35,.001,.001,h*.788,0,.95,'body',.91]],n,([X,Y,Z,t,o,b],u)=>[X,Y-.016*s*sin(u),Z,t,o,b])
   shell(piping,[[1.226,.096*t,.109*t,lerp(h,e,.2),0],[1.239,.096*t,.11*t,lerp(h,e,.14),0]],n,([X,Y,Z,t],u)=>[X,Y-.016*s*sin(u),Z,t])
   for(let i=0;i<rank;i++){
    const y=1.255+i*.018
    surface(i===2?sheen:gold,low?3:8,1,(u,v)=>{
     const q=.43+1.12*u
     return [h+s*.099*t*sin(q),y-.021*abs(u-.5)+v*.008,.108*t*cos(q)]
    })
   }
  }
  use(lower)
  const armGuard=builder||rank>1||k.worker
  const base=(v,r)=>[v,r*t,(r+.002)*t,lerp(w,e,(v-.79)/.215),lerp(.016,-.015,(v-.79)/.215)]
  shell(armGuard?leather:sash,[base(.806,.042),base(.824,.047),base(.876,.057),base(.91,.061)],n)
  for(const [a,b,r] of [[.806,.819,.047],[.895,.91,.063]]){
   shell(rank?piping:armGuard?lip:lining,[base(a,r),base(b,r+.002)],n)
  }
  if(!low){
   const cord=[0,1,2,3,4,5,6].map((j)=>{
    const [y,r,d,x,z]=base(.824+.011*j,.052+j*.002)
    return [x+sin(.7*j)*.016,y,z+d]
   })
   rope(armGuard?lip:team,cord,.003,5)
  }
  use(hand)
  const c=builder&&rank>0?leather:skin,close=s<0&&!!k.tool
  // The thumb projects toward the palm and overlaps the index for a grip.
  shell(c,[[.687,.019,.029,w,.027,.79],[.714,.03,.044,w,.022,.96],[.749,.029,.045,w,.022,1],[.782,.028,.039,w,.016,1],[.812,.033,.036,w,.012,.91]],n)
  if(!low){
   for(let j=0;j<4;j++){
    const z=.059-.023*j,y=.718-.005*sin(j*PI/3),len=[.068,.075,.069,.056][j]
    const path=close?[[w+s*.017,y+.009,z],[w+s*.022,.695,z],[w-s*.009,.688,z],[w-s*.023,.709,z]]:
     [[w+s*.014,y+.003,z],[w+s*.012,y-.037,z+.003],[w-s*.002,y-len+.008,z+.01],[w-s*.014,y-len,z+.014]]
    rope(c,path,[.014,.012,.011,.008],7)
    const end=path[path.length-1]
    oval(c,end[0],end[1],end[2],.009,.009,.009,6)
    if(!close&&!builder)oval(blend(c,lining,.26),end[0]+s*.007,end[1]+.004,end[2],.003,.009,.006,5)
   }
  }else if(!close)oval(c,w,.684,.029,.026,.041,.042)
  rope(c,[[w,.768,.041],[w-s*.023,.75,.062],[w-s*.035,.721,close?.045:.077],[w-s*.029,.708,close?.032:.073]],[.018,.017,.015,.012],low?5:8)
 }
}

function regalia(a,k){
 const {low,use,shell,surface,oval,rope,box}=a
 const {medic,builder,worker,look,era,rank,team,sash,trim,shirt,leather,piping,chest,chestD,waist,waistD,hip}=k
 const n=low?14:38
 const belt=era>=5?0x352421:loam,medallion=rank>=2?gold:old
 use('waist')
 // The cloth girdle fills the lower edge of the crossing strap. Its top
 // blends into the ribcage during deep bends, keeping the outer belt level.
 const folded=([x,y,z,sh],u,v)=>[x,y+.01*sin(u+v*.31),z,sh,'body',clamp((y-.95)*10)]
 const girdle=(c,y,h,d)=>shell(c,[[y,waist+d,waistD+d,0,.002,.82],[y+h,waist+d,waistD+d,0,.002,1.02]],n,folded)
 girdle(sash,.88,.12,.038)
 girdle(piping,.88,.009,.039)
 girdle(C(sash,1.27),.981,.015,.04)
 girdle(belt,.909,.065,.044)
 girdle(era>=4?gold:lip,.912,.004,.046)
 girdle(era>=4?gold:lip,.965,.004,.046)
 const z=waistD+.046
 if(look===1||builder||era>=5){
  box(medallion,0,.943,z,.102,.069,.018)
  box(leather,0,.943,z+.014,.079,.049,.016)
  box(piping,.019,.943,z+.022,.062,.009,.009)
 }else{
  oval(medallion,0,.942,z,.055,.049,.021)
  oval(piping,0,.942,z+.01,.048,.045,.02)
  oval(C(team,.44),0,.942,z+.018,.035,.032,.02)
  oval(rank>1?0x5dd8b1:gold,0,.942,z+.027,.02,.021,.015)
 }
 if(!low)for(let i=-6;i<=6;i++){
  if(!i)continue
  const t=i*.395
  oval(medallion,(waist+.046)*sin(t),.947+.01*sin(t),(waistD+.047)*cos(t),.007,.007,.007,7)
 }
 // A functional field satchel. Two loops keep it clear of the arm swing.
 const x=hip*.787,d=waistD*.857+.04
 use('satchel')
 const twist=([X,y,Z,t])=>[x+(X-x)*.83+(Z-d)*.557,y,d+(Z-d)*.83-(X-x)*.557,t]
 const flap=(c,y,h,w,z0,r)=>shell(c,[[y,w,r,x,z0,.87],[y+h,w,r,x,z0,1.04]],low?9:18,twist)
 const bag=medic?0xe9ca96:strap
 shell(bag,[[.745,.022,.02,x,d,.63],[.755,.067,.041,x,d,.75],[.79,.084,.056,x,d,.87],[.844,.083,.051,x,d,1.02],[.883,.074,.046,x,d,.89],[.9,.05,.026,x,d,.76]],low?10:21,twist)
 flap(C(bag,.7),.824,.067,.087,d,.059)
 flap(medic?sash:lip,.824,.008,.088,d,.06)
 for(const i of [-1,1]){
  const t=twist([x+.043*i,0,d-.012,1])
  box(loam,t[0],.894,t[2],.023,.112,.023)
  oval(old,t[0]+.012,.906,t[2]+.024,.012,.014,.013)
 }
 const pin=twist([x,.833,d+.055,1])
 oval(medallion,pin[0],pin[1],pin[2],.018,.021,.017)
 oval(gold,pin[0]+.009,pin[1]+.002,pin[2]+.01,.012,.014,.013)
 if(!low)for(let i=-4;i<=4;i++){
  const t=i*.229,P=twist([x+.087*sin(t),.839,d+.061*cos(t),1])
  oval(lining,...P.slice(0,3),.0025,.0025,.0025,5)
 }
 // Guild-specific side equipment, gathered on the opposite side.
 use('waist')
 const bx=-hip*.77,bz=waistD*.88+.039
 if(medic){
  for(const i of [-1,1]){
   const X=bx+.033*i,Z=bz+.02*i
   rope(leather,[[X,.946,Z-.02],[X,.875,Z]],[.015,.009])
   shell(i<0?0x3e7568:0xb04b33,[[.787,.001,.001,X,Z,.78],[.792,.025,.025,X,Z,.77],[.835,.031,.031,X,Z],[.854,.019,.019,X,Z],[.867,.013,.013,X,Z]],low?7:14)
   shell(gold,[[.855,.018,.018,X,Z],[.878,.018,.018,X,Z]],8)
   oval(lining,X+.009,.838,Z+.023,.006,.011,.005,7)
  }
 }else if(builder){
  box(loam,bx,.86,bz,.086,.093,.041)
  for(const i of [-1,0,1]){
   const X=bx+i*.026,Y=.931-.012*abs(i)
   rope(i===0?metal:lip,[[X,.832,bz+.006],[X-.013*i,Y,bz+.018]],.012,6)
   rope(i===0?edge:lining,[[X-.013*i,Y,bz+.018],[X-.019*i,Y+.03,bz+.021]],[.011,.002],6)
  }
  box(rank>1?gold:lip,bx,.876,bz+.025,.094,.018,.013)
 }else if(worker){
  const ring=[]
  for(let i=0;i<=(low?12:37);i++){
   const t=i*turn/(low?12:37)
   ring.push([bx+.045*sin(t),.822+.091*cos(t),bz+.024*sin(t)+.008*sin(3*t)])
  }
  rope(0xc39560,ring,.014,low?5:8)
  if(!low){
   rope(lining,ring.map(([x,y,z])=>[x+.012,y,z+.01]),.008)
   rope(loam,[[bx-.046,.833,bz-.02],[bx+.043,.833,bz+.047]],.012)
  }
  box(strap,bx,.907,bz,.031,.068,.026)
 }
 if(look===3||medic||rank===3){
  // A shaped half-cloak with a rolled edge. Attach the top of the panel
  // to the body and the lower pleats to their own motion bone.
  use('drape')
  const long=look===3||medic
  const cloth=(u,v,d=0)=>{
   const w=u*2-1,fold=sin(u*turn*(low?3:6)+v*.42)
   const x=w*lerp(hip+.08,chest+.009,v)
   const y=lerp(long?.571:.848,1.323,v)-(.03*sin(PI*u)+.007*fold)*(1-v)
   const z=-lerp(max(chestD,waistD)+.136,chestD-.014,v)+.014*fold+.041*w*w-d
   return [x,y,z,(.92-.13*fold)*(1-.19*v),'body',clamp((v-.78)*5)]
  }
  const tone=medic?sash:C(look===3?shirt:team,.70)
  surface(tone,n,low?4:11,(u,v)=>cloth(u,v),false,true,true)
  surface(piping,n,1,(u,v)=>cloth(u,.033+.021*v,.004),false,false,true)
  if(!low)for(const i of [0,1])surface(piping,1,13,(u,v)=>cloth(i?.968+.017*u:.014+.017*u,v,.004),false,false,true)
  use('body')
  const stole=(u,v,d=0)=>{
   const t=u*turn,R=lerp(chest+.052,.089,v**3)+d,D=lerp(chestD+.057,.086,v**3)+d
   return [sin(t)*R,1.247+v*.142+.014*sin(t)**2-.035*cos(t)*(1-v),D*cos(t)+.011,.86+.084*sin(t*11)+.16*v]
  }
  surface(tone,n,low?4:9,(u,v)=>stole(u,v),true,true)
  surface(piping,n,1,(u,v)=>stole(u,.011+.069*v,.006),true)
  surface(piping,n,1,(u,v)=>stole(u,.879+.046*v,.009),true)
  if(!low){
   // A narrow embroidered garland around the mantle, stitched into
   // the mesh so its pattern also appears in the software renderer.
   surface(C(piping,.75),n*3,1,(u,v)=>stole(u,.18+.034*sin(u*turn*22)+v*.018,.006),true)
   for(let j=0;j<20;j++){
    const t=j/20
    surface(piping,2,2,(u,v)=>stole(t+(u-v)*.005,.34+(u+v-1)*.056,.009))
   }
  }
  oval(gold,0,1.25,chestD+.061,.036,.039,.023)
  oval(medic?0x62c8ad:team,0,1.25,chestD+.078,.023,.024,.016)
  if(medic&&!low){
   // The medic carries a matching single-serpent insignia and staff.
   box(gold,0,1.305,chestD+.064,.007,.084,.007)
   const arc=[]
   for(let i=0;i<=24;i++)arc.push([.021*sin(i*.36),1.275+i*.00284,chestD+.065+.01*cos(i*.36)])
   rope(sheen,arc,.0035,6)
  }
 }
}

function implementsOfTrade(a,k){
 const {low,use,shell,surface,rope,oval,box}=a
 const {tool,wrist,team,piping,rank,era}=k
 if(!tool)return
 use('tool')
 const x=-wrist,y=.716,z=.038
 const pos=(u,h=0,w=0)=>[x+w,y+u*.22+h,z+u]
 const shaft=(c,from,to,r=0.021,b=r,n=low?6:11)=>rope(c,[pos(from),pos(to)],[r,b],n)
 const weapon=rank>=2?old:metal
 const [from,to]=tool==='staff'?[-.84,.63]:tool==='hammer'?[-.13,.32]:tool==='sickle'||tool==='dagger'?[-.09,.18]:[-.21,.56]
 shaft(tool==='staff'?loam:oak,from,to,.017,.024)
 shaft(weapon,from-.013,from+.023,.025,.023)
 shaft(tool==='staff'?team:C(strap,.75),-.063,.086,.024)
 for(const h of [-.068,.086])shaft(rank?piping:lip,h,h+.014,.025)
 if(!low)for(let i=0;i<5;i++)shaft(lip,-.046+i*.023,-.043+i*.023,.025)
 if(tool==='staff'){
  // Carved crook and a wrapped serpent around an enamelled healing stone.
  shaft(old,.38,.609,.026,.032)
  shaft(gold,.389,.405,.032)
  shaft(gold,.537,.566,.034)
  const points=[]
  for(let i=0;i<=(low?16:42);i++){
   const u=i/(low?16:42)
   points.push(pos(.29+u*.31,.039*cos(13.45*u),.039*sin(13.45*u)))
  }
  rope(sheen,points,points.map((_,j)=>.003+.013*j/points.length),low?5:8)
  const head=points[points.length-1]
  oval(piping,...head,.023,.021,.027)
  const loop=[]
  for(let i=0;i<=24;i++)loop.push(pos(.68+.086*cos(i*turn/24),.018,.069*sin(i*turn/24)))
  rope(gold,loop,.011,low?5:9)
  oval(0x29544b,...pos(.685,.018),.048,.043,.052)
  oval(0x66ecb7,...pos(.689,.033),.042,.035,.045)
  oval(0xdfffe9,...pos(.696,.063,-.016),.009,.008,.015,7)
  shaft(piping,.744,.802,.023,.003)
  return
 }
 if(tool==='dagger'){
  rope(gold,[pos(.12,-.077),pos(.12,.078)],.014)
  for(const s of [-1,1]){
   const blade=(u,v)=>pos(.138+.359*v,s*u*(.042-.041*v*v),(.012-.011*u)*(1-.9*v))
   surface(edge,1,6,blade)
   surface(metal,1,6,(u,v)=>{const [w,h,d]=blade(u,v);return [2*x-w,h,d]})
  }
  return
 }
 if(tool==='sickle'){
  const arc=(u,v)=>pos(.146+.201*sin(v*PI*.93),.12-(.12+.043*u)*(1-v*.93)*cos(v*PI*1.14)-.035*u)
  surface(metal,1,low?9:20,arc)
  surface(edge,1,low?9:20,(u,v)=>arc(-.15+u*.15,v))
  shaft(old,.123,.174,.031)
  return
 }
 const eye=to-.057
 shaft(weapon,to-.148,to-.019,.028,.034)
 shaft(rank?gold:edge,to-.154,to-.13,.031)
 shaft(rank?old:loam,to-.006,to+.013,.028,.024)
 if(tool==='hammer'){
  const [u,h,d]=pos(eye)
  box(weapon,u,h,d,.103,.185,.092)
  box(edge,u,h+.094,d,.114,.03,.105)
  box(C(metal,.55),u,h+.108,d,.096,.008,.084)
  box(era>=3?metal:loam,u,h-.093,d,.082,.041,.067)
  for(const s of [-1,1])oval(gold,u+.05*s,h,d,.012,.02,.02,8)
  return
 }
 if(tool==='pick'){
  for(const s of [-1,1]){
   const path=[]
   for(let j=0;j<=8;j++)path.push(pos(eye-.069*(j/8)**2,j*.037*s))
   rope(weapon,path,path.map((p,j)=>.044-j*.0052),6)
   rope(edge,path.slice(-3),[.014,.009,.002],6)
  }
  return
 }
 // Bearded axe with a wedge-shaped eye, forged bevel and bright edge.
 const point=(u,v,s)=>{
  const t=(v-.5)*2
  return pos(eye+t*(.046+.079*u*u)-.015*u,.147*u+.026*u*sin(v*PI),s*(.035-.034*u))
 }
 for(const s of [-1,1]){
  surface(weapon,low?3:6,low?5:10,(u,v)=>point(u,v,s))
  surface(edge,1,low?5:10,(u,v)=>point(.823+.181*u,v,s*1.15))
  surface(C(metal,.6),3,1,(u,v)=>point(u,s<0?0:1,2*v-1))
  oval(gold,...pos(eye,.008,s*.041),.009,.012,.013,6)
 }
 box(C(weapon,.78),...pos(eye,-.036),.084,.089,.092)
}

