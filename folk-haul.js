import * as T from 'three'

// One shared, vertex-coloured draw per loaded worker. Props are created only
// when a delivery actually starts. No private textures or render-to-sprite pass.
const cargoMeshes=new Map(),paint=new T.MeshPhongMaterial({
 vertexColors:true,side:T.DoubleSide,specular:0x201c15,shininess:13
})
const tau=2*Math.PI
function makeCargo(job){
 const vertices=[],colors=[]
 function tri(c,a,b,d,v=1){
  const k=new T.Color(c).multiplyScalar(v)
  vertices.push(...a,...b,...d)
  for(let n=0;n<3;n++)colors.push(k.r,k.g,k.b)
 }
 function quad(c,a,b,d,e,v){tri(c,a,b,d,v);tri(c,d,e,a,v)}
 function plank(c,x,y,z,w,h,d){
  const a=[x-w/2,y-h/2,z-d/2],b=[x+w/2,y-h/2,z-d/2],f=[x+w/2,y-h/2,z+d/2],g=[x-w/2,y-h/2,z+d/2]
  const top=([x,y,z])=>[x,y+h,z]
  const [A,B,F,G]=[a,b,f,g].map(top)
  quad(c,a,g,f,b,.68);quad(c,A,B,F,G,1.14)
  quad(c,a,b,B,A);quad(c,g,a,A,G,.87);quad(c,f,g,G,F);quad(c,b,f,F,B,.84)
 }
 const rind=[0x724324,0x96603b,0x794629,0x855937]
 if(job==='wood'){
  // Short firewood bundles lashed in two places, split sapwood visible on each end.
  for(const [k,[y,z,r,length]] of [[-.065,.066,.071,.335],[-.064,-.074,.07,.372],[.068,-.066,.070,.34],[.070,.07,.067,.37],[.142,.007,.046,.314]].entries()){
   const P=(x,j,s=1)=>[x,y+r*Math.cos(tau*j/10+1.3*k)*s,z+r*Math.sin(tau*j/10+1.3*k)*s]
   for(let j=0;j<10;j++){
    quad(rind[(j+2*k)%4],P(-length,j),P(-length,j+1),P(length,j+1),P(length,j))
    for(const dir of [-1,1]){
     const x=dir*length
     quad(0x51331e,P(x,j),P(x,j+1),P(x,j+1,.87),P(x,j,.87))
     quad(0xebbc76,P(x,j,.87),P(x,j+1,.87),P(x,j+1,.59),P(x,j,.59))
     tri(j===2?0xa35d31:0xcf8947,P(x,j,.59),P(x,j+1,.59),[x,y,z])
    }
   }
  }
  for(const side of [-.155,.155]){
   const rope=[[.19,0],[.134,.109],[.092,.14],[-.097,.142],[-.14,.083],[-.14,-.095],[-.096,-.144],[.086,-.145],[.13,-.114]]
   for(let i=0;i<rope.length;i++){
    const a=rope[i],b=rope[(i+1)%rope.length]
    for(const dx of [-.009,.009]){
     const x=side+dx
     quad(dx<0?0xcfa45a:0xaa783c,[x-.008,...a],[x+.008,...a],[x+.008,...b],[x-.008,...b])
    }
   }
  }
 }else{
  // Open fruit tray or ore box. Handles sit beneath the top rail.
  plank(0x684229,0,-.116,0,.512,.027,.275)
  for(const dir of [-1,1]){
   for(let k=0;k<4;k++){
    const y=-.083+k*.053
    plank(k%2?0xa46e41:0x89532d,0,y,.142*dir,.505,.05,.019)
    plank(k%2?0x9f6231:0x84522f,.248*dir,y,0,.018,.05,.267)
   }
   for(const side of [-1,1]){
    plank(0x613f29,.218*side,-.008,.158*dir,.033,.24,.018)
    for(const h of [-.085,.067])plank(0xdcb468,.218*side,h,.169*dir,.014,.014,.009)
   }
   plank(0x4c3021,.266*dir,-.021,0,.035,.038,.127)
   plank(0xb58047,.287*dir,-.021,0,.014,.032,.136)
   plank(0xc89359,0,.10,.142*dir,.53,.021,.027)
   plank(0xb17a3c,.249*dir,.10,0,.031,.021,.267)
  }
  for(let i=0;i<11;i++){
   const k=i%4,x=(k-(i>=8?1:1.5))*.114,y=(i>7?.156:.087)+.009*Math.sin(5*i),z=i>=8?0:(i>=4?.056:-.056)
   if(job==='food'){
    const c=[0xc84a24,0xd9901b,0x89a028,0xa92616,0xba3b18][i%5]
    const P=(j,s,h)=>[x+Math.cos(j*tau/8)*s,y+h,z+Math.sin(j*tau/8)*s]
    for(let j=0;j<8;j++){
     quad(c,P(j,.043,-.043),P(j+1,.043,-.043),P(j+1,.062,.015),P(j,.062,.015))
     quad(c,P(j,.062,.015),P(j+1,.062,.015),P(j+1,.035,.05),P(j,.035,.05),1.2)
     tri(c,P(j,.035,.05),P(j+1,.035,.05),[x,y+.042,z],1.3)
    }
    plank(0x603315,x,y+.055,z,.008,.031,.008)
    quad(0x698521,[x,y+.063,z],[x+.029,y+.068,z+.014],[x+.061,y+.057,z],[x+.031,y+.06,z-.017])
   }else{
    const c=job==='gold'?0xd5a64d:job==='iron'?0x9d6d49:0x99978c
    const peak=[x+.027*Math.cos(i),y+.061+.02*Math.sin(i*9),z+.025*Math.cos(i*2)]
    const P=(j,s,h)=>[x+Math.cos(j*tau/5+i)*s,y+h,z+Math.sin(j*tau/5+i)*s]
    for(let j=0;j<5;j++){
     quad(c,P(j,.04,-.048),P(j+1,.04,-.048),P(j+1,.08,0),P(j,.08,0),.7+.05*j)
     tri(c,P(j,.08,0),P(j+1,.08,0),peak,.8+.13*((j+i)%5))
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
export function cargoModel(job){
 const key=['wood','stone','gold','iron'].includes(job)?job:'food'
 if(!cargoMeshes.has(key))cargoMeshes.set(key,makeCargo(key))
 const m=new T.Mesh(cargoMeshes.get(key),paint)
 m.name='Village delivery';m.castShadow=m.receiveShadow=true
 return m
}
