import * as T from 'three'
import {rand} from './world.js'
// Bank plants use metre coordinates. Keep each reach small enough for normal
// frustum culling to skip the far side of the valley.
export function riverLife(scene,map,low){
 const R=rand(map.seed^7351),pi=Math.PI,S=Math.sin,C=Math.cos
 const margin=new T.Group(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 margin.name='River plants'
 let pos=[],col=[],wig=[]
 function flush(){
  if(!pos.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  const colors=new T.Float16BufferAttribute(col.length,3)
  for(let i=0;i<col.length;i++)colors.array[i]=T.DataUtils.toHalfFloat(col[i])
  geo.setAttribute('color',colors)
  geo.setAttribute('flex',new T.Uint8BufferAttribute(wig,1))
  geo.computeVertexNormals()
  const normals=geo.attributes.normal.array
  const packed=new Int8Array(normals.length)
  for(let i=0;i<packed.length;i++)packed[i]=Math.round(normals[i]*127)
  geo.setAttribute('normal',new T.BufferAttribute(packed,3,true))
  const section=new T.Mesh(geo,mat)
  section.receiveShadow=true;margin.add(section)
  pos=[];col=[];wig=[]
 }
 function tri(a,b,c,shade,flex){
  const tone=new T.Color(shade).multiplyScalar(.8+R()*.38)
  for(const p of [a,b,c]){pos.push(...p);col.push(tone.r,tone.g,tone.b);wig.push(flex)}
 }
 function pad(x,z,r,seed,flower){
  const y=.018+seed*.002
  let center=[x,y,z]
  const N=low?9:15,leaf=['#52813b','#486531','#759447','#4f7126'][Math.floor(R()*4)]
  const end=a=>[x+r*C(a),y+.015*(1+S(5*a)),z+r*S(a)]
  for(let i=0;i<N;i++){
   const a=seed+i*5.87/N,b=a+5.87/N
   const e=end(a),d=end(b)
   tri(center,d,e,leaf,1)
   if(!low&&i%3===0)tri(center,[e[0]-.009,y+.011,e[2]],[e[0]+.009,y+.011,e[2]+.01],'#93a051',1)
  }
  if(flower&&!low){
   // Folded petals, rose-tinted inner whorl and a saffron seed head.
   for(let j=0;j<15;j++){
    const a=seed+j*2.399963,reach=j<9?.142:.104,h=j<9?.097:.145
    const at=(d,k,l)=>[x+d*C(a+k),y+l,z+d*S(a+k)]
    const root=at(.017,0,.027),l=at(.085,-.45,h*.58),q=at(.085,.45,h*.58)
    const tip=at(reach,0,h),mid=at(.071,0,h*.36)
    const c=j<9?'#efcad5':'#ffd9b6'
    tri(root,l,mid,c,1);tri(root,mid,q,c,1)
    tri(l,mid,tip,'#fff4ed',1);tri(q,mid,tip,'#fff2e4',1)
    if(j<8)tri(root,at(.027,.42,.072),at(.044,0,.126),'#efae2b',1)
   }
  }else if(flower)for(let k=0;k<12;k++){
   let a=k*2.4,g=k<6?.12:.071,u=[x+.033*C(a-1),y+.034,z+.033*S(a-1)],v=[x+.033*C(a+1),y+.034,z+.033*S(a+1)]
   tri(u,v,[x+g*C(a),y+(k<6?.12:.18),z+g*S(a)],k<6?'#f1f0cf':'#f6c68b',1)
  }
 }
 // Small wet outcrops on the lake shelf, with a pale top facet and moss
 // on their landward edge. Keep every cluster out of the sailing lane.
 function skerry(x,z,r){
  const n=low?5:7,h=r*(.45+R()*.73),sand=map.biome==='oasis'
  const top=sand?'#c9ac85':'#969480',lip=sand?'#7b6250':'#585651',moss=R()<.28?'#677145':top
  const rim=[],base=[],apex=[x+r*.08,h,z-r*.14]
  for(let i=0;i<n;i++){
   const a=2*pi*i/n,d=r*(.69+.38*R())
   rim.push([x+d*C(a)*.64,h*(.35+.53*R()),z+d*S(a)*.71])
   base.push([x+d*C(a),-.063,z+d*S(a)])
  }
  for(let j=0;j<n;j++){
   const i=(j+1)%n
   tri(rim[j],apex,rim[i],j<2?moss:top,0)
   tri(base[j],rim[j],rim[i],lip,0);tri(base[j],rim[i],base[i],lip,0)
  }
 }
 for(const lake of map.lakes||[])for(const side of [-1,1]){
  for(let z=lake.z-.75*lake.rz;z<lake.z+.75*lake.rz;z+=5+R()*5){
   if(R()>.69)continue
   const n=low?3:6
   for(let j=0;j<n;j++){
    const t=z+(R()-.5)*1.48,r=(j?.092:.28)+R()*(j?.19:.14)
    skerry(map.river(t)+side*(map.half(t)-.07-R()*.44),t,r)
   }
  }
  flush()
 }
 for(const side of [-1,1]){
  let end=48
  for(let z=2;z<map.size;z+=R()*2.9+1.6){
   if(z>=end){flush();end+=48}
   if(map.bridges.some(b=>Math.abs(b-z)<4.4))continue
   const edge=z=>map.river(z)+side*map.half(z)
   for(let j=0;j<(low?3:7);j++){
    let t=z+R()*1.8-1,x=edge(t)-side*(R()*.6+.02),h=.44+R()*.74
    for(let i=0;i<5;i++){
     let a=R()*2*pi,l=.06+R()*.5,w=.022+R()*.017,b=h*(R()*.52+.48),end=[x+C(a)*l,b,t+S(a)*l]
     let u=[x-C(a)*w,-.08,t-S(a)*w],v=[x+C(a)*w,-.08,t+S(a)*w],k=[x+C(a)*l*.24+w,b*.56,t+S(a)*l*.24+w]
     tri(u,v,k,'#617032',2);tri(u,k,end,i%2?'#9ca44f':'#a49344',2)
    }
    if(j%3===0)for(let k=0;k<2;k++){
     const a=[x-k*.012,0,t-(1-k)*.012],b=[x+k*.012,0,t+(1-k)*.012]
     tri(a,b,[x+.04,h+.16,t],'#9c7d40',2)
     tri([x+.048,h,t],[x+.02+k*.056,h+.19,t+(1-k)*.04],[x+.056,h+.25,t-.03],'#703d24',2)
     if(!low){
      const offset=k?.041:-.039
      tri([x+.047,h+.016,t],[x+.063+offset,h+.096,t-offset],[x+.053+offset,h+.224,t-offset],'#97603e',2)
      tri([x+.053+offset,h+.224,t-offset],[x+.049,h+.25,t-.03],[x+.05,h+.027,t],'#ad7541',2)
      tri([x+.052,h+.222,t-.022],[x+.066,h+.224,t-.023],[x+.061,h+.329,t-.035],'#d2ba77',2)
     }
    }
   }
   if(R()<(map.biome==='delta'?.84:.56)){
    let depth=.56+R()*1.14
    for(let i=0,n=4+R()*6;i<n;i++){
     let t=z+R()*2.1-1,x=edge(t)-side*(depth+.87*R())
     pad(x,t,.083+.166*R(),R()*6,i===0&&R()>.36)
    }
   }
  }
  flush()
 }
 let time={value:0},gust={value:0}
 mat.onBeforeCompile=shader=>{
 shader.uniforms.lifeTime=time;shader.uniforms.lifeWind=gust
 shader.vertexShader='uniform float lifeTime,lifeWind; attribute float flex;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  vec3 transformed=position;
  float ph=lifeTime*1.41+position.z*1.35+.64*position.x;
  if(flex<.5){}
  else if(flex<1.5){transformed.y+=.012*sin(ph);transformed.x+=.028*sin(ph*.7);}
  else transformed.x+=max(.0,position.y)*(.024+.14*lifeWind)*(.63+sin(ph)+.28*sin(ph*1.47));
 `)
 }
 scene.add(margin)
 const rings=new T.Group();scene.add(rings)
 const insects=damselflies(scene,map,low,time)
 // A 1,440 m river can have about 900 ripples. Animate paired rings
 // together in 48 m reaches so the CPU only updates the shared clock.
 const ripple=new T.MeshBasicMaterial({color:0xe9f9ff,transparent:true,opacity:.56,depthWrite:false})
 ripple.onBeforeCompile=shader=>{
   shader.uniforms.lifeTime=time
   shader.vertexShader='uniform float lifeTime; attribute vec3 cycle; varying float fade;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     float a=mod(lifeTime+cycle.x,cycle.y)-cycle.z;
     fade=a>0.&&a<1.93?1.-a/1.93:0.;
     vec3 transformed=fade>0.?vec3(position.x*(.12+.46*a)+.067*a,0.,position.z*(.13+.5*a)+.14*a):vec3(0.);
   `)
   shader.fragmentShader='varying float fade;\n'+shader.fragmentShader.replace('#include <color_fragment>','diffuseColor.a*=fade;')
 }
 const reaches=new Map()
 for(let i=0;i<Math.floor((map.size-10)/3.18);i++){
  const z=5+(i+R())*3.18
  if(map.bridges.some(b=>Math.abs(b-z)<3.15))continue
  const x=map.river(z)+(2*R()-1)*(map.half(z)-2.15),key=Math.floor(z/48)
  if(!reaches.has(key))reaches.set(key,[])
  reaches.get(key).push({x,z,phase:R()*15,cycle:7+R()*6})
 }
 const pose=new T.Matrix4()
 for(const spots of reaches.values()){
   const geo=new T.RingGeometry(.943,1,44).rotateX(-pi/2)
   const clocks=new T.InstancedBufferAttribute(new Float32Array(spots.length*6),3)
   geo.setAttribute('cycle',clocks)
   const mesh=new T.InstancedMesh(geo,ripple,spots.length*2)
   let i=0
   for(const p of spots)for(let j=0;j<2;j++){
     mesh.setMatrixAt(i,pose.makeTranslation(p.x,.011,p.z))
     clocks.setXYZ(i++,p.phase,p.cycle,j*.31)
   }
   mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.7
   mesh.matrixAutoUpdate=false;rings.add(mesh)
 }
 return {
  tick(t,w,focus,half){
   time.value=t;gust.value=w.wind
   insects.tick(t,w,focus,half)
   rings.visible=margin.visible=!w.winter
  },
  dispose(){
   scene.remove(margin,rings);insects.dispose()
   for(const mesh of margin.children)mesh.geometry.dispose()
   for(const mesh of rings.children){mesh.geometry.dispose();mesh.dispose()}
   mat.dispose();ripple.dispose()
  }
 }
}

// A small local swarm uses one instance buffer, even on the longest river.
// Pairs of veined wings beat out of phase around their thorax.
function damselflies(scene,map,low,clock){
 const positions=[],colors=[],wing=[],P=Math.PI,C=Math.cos,S=Math.sin
 const vert=(p,c,w=0)=>{
  const rgb=new T.Color(c)
  positions.push(...p);colors.push(rgb.r,rgb.g,rgb.b);wing.push(w)
 }
 const tri=(a,b,c,tone,w=0)=>{vert(a,tone,w);vert(b,tone,w);vert(c,tone,w)}
 for(const sign of [-1,1])for(const end of [-1,1]){
  const n=end===1?1:-1,z=.019*n
  const root=[0,.006,z],p=[.12*sign,.011,z+.049*n],q=[.173*sign,.007,z+.04*n]
  const mid=[.117*sign,.006,z+.008*n],rib=[.144*sign,.008,z+.037*n]
  tri(root,p,mid,0x93d4d7,n);tri(mid,p,q,0xb0ece9,n)
  tri(root,p,[p[0],p[1]+.002,p[2]-.009*n],0x275659,n)
  tri(q,[mid[0],mid[1],mid[2]+.01*n],rib,0x325c60,n)
 }
 function segment(z,d,r,tone){
  const a=[0,.006,z+d],b=[0,.006,z-d]
  for(let i=0;i<5;i++){
   const k=i*2*P/5,l=k+2*P/5
   const x=[r*S(k),r*C(k)+.006,z],y=[r*S(l),r*C(l)+.006,z]
   tri(a,x,y,tone);tri(b,y,x,tone)
  }
 }
 segment(.048,.026,.026,0x1e5052);segment(.004,.043,.019,0x24b6ce)
 for(let i=0;i<7;i++)segment(-.042-.019*i,.014,.013-i*.00081,i%3===0?0x0b4656:0x42c8ee)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('wing',new T.Float32BufferAttribute(wing,1))
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.lifeTime=clock
  shader.vertexShader='uniform float lifeTime; attribute float wing;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   if(wing!=0.){
    float angle=.29+.58*sin(53.*lifeTime+wing*.82+float(gl_InstanceID)*1.733);
    transformed.y+=abs(position.x)*sin(angle);
    transformed.x*=cos(angle);
   }`)
 }
 const insects=new T.InstancedMesh(geo,mat,low?5:12),pose=new T.Object3D()
 insects.name='Blue damselflies';insects.visible=false;insects.frustumCulled=false
 insects.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(insects)
 const R=rand(map.seed^958721),spots=[]
 for(let z=6;z<map.size-5;z+=7+R()*6){
  if(map.bridges.some(b=>Math.abs(b-z)<4))continue
  const side=R()<.5?1:-1
  spots.push({x:map.river(z)+side*(map.half(z)-1.9),z,phase:R()*6.28})
 }
 return {
  tick(t,w,f,half){
   insects.count=0;insects.visible=false
   if(!f||w.winter||w.rain>.36||half>(low?21:34))return
   const radius=half*2.7+4
   for(const p of spots){
    if(insects.count>=insects.instanceMatrix.count)break
    if(Math.abs(p.x-f.x)>radius||Math.abs(p.z-f.z)>radius)continue
    const a=t*.95+p.phase,b=a+.46*S(a*1.95)+.19*S(a*4.1)
    const x=p.x+.63*S(b),z=p.z+.95*C(b)+.19*S(a*2)
    pose.position.set(x,.39+.17*C(b*.84)+.054*S(4*a),z)
    pose.rotation.set(-.135*C(a),Math.atan2(.63*C(b),-.95*S(b)),.33*C(b),'YXZ')
    pose.updateMatrix();insects.setMatrixAt(insects.count++,pose.matrix)
   }
   insects.visible=insects.count>0
   if(insects.visible)insects.instanceMatrix.needsUpdate=true
  },
  dispose(){scene.remove(insects);insects.dispose();geo.dispose();mat.dispose()}
 }
}
