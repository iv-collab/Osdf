import * as T from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {B,rand} from './world.js'

// One immutable, metre-scale layout for reflection, foam and both renderers.
// Clumps follow the channel tangent. Explicit landings and bridge throats stay bare.
const banks=new WeakMap()
const grey=[0x95948c,0x939390,0x626e73,0x847e76,0xb6aca0,0x796f63,0x6d7376]
const sand=[0xbc996d,0xbd9678,0xd3b88a,0x847a70,0xb99f79,0xd0b79b]
const slate=[0x818994,0x677789,0x868589,0x959ca1,0x696e73,0xb9b9b2]
export function bankStones(map){
 if(banks.has(map))return banks.get(map)
 const rocks=[],R=rand(map.seed^0x642fac87),pick=a=>a[Math.floor(R()*a.length)]
 const ports=(map.lakes||[]).flatMap(l=>l.berths||[])
 const palette=/oasis|steppe|crag/.test(map.biome)?sand:/alpine|highlands/.test(map.biome)?slate:grey
 const density=map.biome==='delta'?.73:map.biome==='crag'?1.18:1
 for(const side of [-1,1]){
  const edge=z=>map.river(z)+side*map.half(z)
  for(let at=.65+R();at<map.size;at+=(1.2+R()*3.5)/density){
   const lead=.24+.39*R()**1.25,head=pick(palette),dry=R()<.21
   const n=6+Math.floor(R()*9)
   for(let j=0;j<n;j++){
    const r=j===0?lead:j<4?lead*(.32+.36*R()):.04+.092*R()
    const z=at+(j?(R()-.5)*(j<4?1.95:3.4):0)
    if(z<r||z>map.size-r||map.bridges.some(b=>Math.abs(z-b)<4.2+r))continue
    if(ports.some(v=>side===v.side&&Math.abs(z-v.z)<3.8+r))continue
    const d=j===0?(dry?.41:(R()-.58)*r*.58):-.28+R()*.94
    const x=edge(z)+side*d,w=r*(.55+R()*.41),h=r*(.46+.47*R())
    // Partially bury the lower body on the steep foreshore. Don't leave
    // isolated gravel below the bed or level a patch of terrain for it.
    const y=map.height(x,z)+h*(R()*.24-.14)
    if(y+h<.01)continue
    const angle=Math.atan((edge(z+.32)-edge(z-.32))/.64)+(R()-.5)*1.62
    rocks.push({x,y,z,side,r,w,h,angle,color:R()<.47?head:pick(palette)})
   }
  }
 }
 banks.set(map,rocks)
 return rocks
}

// A rounded but imperfect profile. Weld before calculating the normals so
// the quartz vein and glossy wet edge flow over the triangular silhouette.
function cobble(detail){
 const src=new T.IcosahedronGeometry(1,detail)
 src.deleteAttribute('normal');src.deleteAttribute('uv')
 const geo=mergeVertices(src),pos=geo.attributes.position
 src.dispose()
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
  const form=1+.09*Math.sin(x*4.3+y*3.7-z*.6)+.06*Math.sin(z*5.25+x*2.7+y)
  const shape=v=>Math.sign(v)*Math.pow(Math.abs(v),.83)*form
  pos.setXYZ(j,shape(x)+.09*y,shape(y)*.94-.08*x,shape(z)-.085*y)
 }
 geo.computeVertexNormals()
 return geo
}

// Mipmapped stone grain stays stable in both overhead and grazing views.
function grit(){
 const size=128,rng=rand(39815)
 const data=new Uint8Array(size*size*4)
 for(let i=0;i<data.length;i++)data[i]=rng()*256
 const tex=new T.DataTexture(data,size,size)
 tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.needsUpdate=true
 return tex
}
function mineral(frost,noise,low){
 const mat=low?new T.MeshLambertMaterial():new T.MeshStandardMaterial({roughness:.72})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uFrostStone=frost
  shader.uniforms.uStoneField={value:noise}
  const varying='varying vec3 vBankPoint; varying float vRockCap;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vBankPoint=(instanceMatrix*vec4(position,1.)).xyz;
   vRockCap=normal.y*.68+position.y*.32;
  `)
  shader.fragmentShader=varying+'uniform float uFrostStone; uniform sampler2D uStoneField;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=vBankPoint;
    vec2 bedding=p.xz+vec2(.31,-.67)*p.y;
    vec4 fleck=texture2D(uStoneField,bedding*1.72);
    vec4 mass=texture2D(uStoneField,bedding*.037);
    float wet=1.-smoothstep(.026,.165,p.y+.046*(mass.a-.5));
    float seam=sin(dot(p,vec3(3.21,8.4,-1.47))+.58*mass.g);
    float vein=(1.-smoothstep(.025,.105,abs(seam)))*smoothstep(.38,.75,mass.b);
    vec3 mineralTint=diffuseColor.rgb*(.62+mass.r*.38+fleck.g*.35)+vec3(.16,.146,.11)*vein;
    float moss=smoothstep(.57,.84,mass.a+.15*fleck.b)*smoothstep(.13,.5,vRockCap);
    mineralTint=mix(mineralTint,mineralTint*vec3(.57,.83,.33),moss*(1.-wet)*.85);
    mineralTint*=mix(vec3(1.),vec3(.49,.57,.64),wet);
    float crust=1.-smoothstep(.019,.066,abs(p.y)+.018*mass.r);
    float crown=smoothstep(.29,.69,vRockCap+.47*(mass.g-.5)+.19*(fleck.g-.5));
    float cover=uFrostStone*max(crust,crown);
    vec3 snow=vec3(.77,.87,.96)*(.86+.18*fleck.b);
    diffuseColor.rgb=mix(mineralTint,snow,cover);
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(.75,.23+.08*fleck.r,wet*(1.-uFrostStone));
   `)
 }
 return mat
}

export function riverbank(scene,s,low=false){
 const bank=new T.Group(),tiles=new Map(),noise=grit(),frost={value:s.w?.winter?1:0}
 const material=mineral(frost,noise,low),shapes=[cobble(0),cobble(low?1:2)]
 const pieces=bankStones(s.map)
 bank.name='River shingle'
 scene.add(bank)
 for(const p of pieces){
  if(low&&p.r<.126)continue
  const fine=p.r<.15
  const key=Math.floor(p.z/32)*4+(p.side>0?2:0)+(fine?1:0)
  if(!tiles.has(key))tiles.set(key,[])
  tiles.get(key).push(p)
 }
 const temp=new T.Object3D(),tone=new T.Color()
 const pose=(p,i,mesh)=>{
  temp.position.set(p.x,p.y,p.z)
  temp.rotation.set(.21*Math.sin(p.x*24+p.z),p.angle+(Math.sin(p.x*7.7+p.z*11)>0?Math.PI:0),.14*Math.sin(p.z*29),'YXZ')
  temp.scale.set(p.w,p.h,p.r);temp.updateMatrix()
  mesh.setMatrixAt(i,temp.matrix)
  mesh.setColorAt(i,tone.setHex(p.color).multiplyScalar(.98+.14*Math.sin(p.x*35+p.z*34)))
 }
 for(const [key,rocks] of tiles){
  const gravel=key%2===1,mesh=new T.InstancedMesh(shapes[gravel?0:1],material,rocks.length)
  mesh.name=gravel?'Bank gravel':'Waterline boulders'
  mesh.receiveShadow=true;mesh.castShadow=!low&&!gravel;mesh.matrixAutoUpdate=false
  rocks.forEach((p,i)=>pose(p,i,mesh))
  mesh.computeBoundingSphere()
  bank.add(mesh)
 }
 // Docks can be built and destroyed during play. Repack only affected
 // reaches and retain their original bounds for later restoration.
 let last=-1,previous=''
 function update(winter){
  frost.value=winter?1:0
  if(s.tick===last)return
  last=s.tick
  const docks=s.things.filter(v=>v.kind==='b'&&v.def===B[30].id&&v.hp>0)
  const sig=docks.map(v=>v.id).join(',')
  if(previous===sig)return
  previous=sig
  let j=0
  for(const rocks of tiles.values()){
   const mesh=bank.children[j++],bounds=mesh.boundingSphere
   const near=docks.filter(d=>Math.abs(bounds.center.z-d.z)<bounds.radius+6)
   if(!near.length&&mesh.count===rocks.length)continue
   let count=0
   for(const p of rocks){
    if(near.some(d=>(d.x-p.x)**2+(d.z-p.z)**2<((d.r||3)+p.r+.95)**2))continue
    pose(p,count,mesh)
    count++
   }
   mesh.count=count
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
  }
 }
 update(s.w?.winter)
 return {update,dispose(){
  scene.remove(bank)
  for(const mesh of bank.children)mesh.dispose()
  for(const geo of shapes)geo.dispose()
  material.dispose();noise.dispose()
 }}
}
