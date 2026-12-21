import * as T from 'three'
import {items,B} from './world.js'
import {deckHeight,isFort} from './walls.js'

const {PI,sin,cos,min,max,abs,sqrt}=Math
const TAU=2*PI,sat=x=>min(1,max(0,x))
function random(seed){
  let n=seed|0
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
}

// Two small material swatches share one texture. The right half has
// longitudinal grain, the left has mineral flecks and small dark cavities.
function surfaces(){
  const N=128,texels=new Uint8Array(2*N*N*4),rand=random(333)
  for(let y=0;y<N;y++)for(let x=0;x<2*N;x++){
    const u=x+.9*sin(y*.052)+.6*cos(y*.093+x*.15)
    const k=x>=N?210+21*sin(u*.77)+14*cos(3*u)+10*rand()
      :216+12*sin(x*.13+y*.28)+11*cos(x*.62-y*.17)+29*rand()-(rand()<.036?65:0)
    const i=4*(y*N*2+x)
    texels[i]=texels[i+1]=texels[i+2]=min(255,k);texels[i+3]=255
  }
  const t=new T.DataTexture(texels,2*N,N)
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
  return t
}

// Faceted ashlar blocks with worn arrises, or split palisade poles with
// a lighter, irregular end grain. All fragments share these two meshes.
function pieceGeometry(wood,low){
  const pos=[],rgb=[],uv=[]
  function triangle(a,b,c,k){
    pos.push(...a,...b,...c)
    for(let p of [a,b,c]){
      rgb.push(k,k,k*(wood?.88:1))
      uv.push((wood?.75:.25)+p[0]*.27-p[2]*.17,.5+p[1]*.70+p[2]*.18)
    }
  }
  const plan=wood
    ? Array.from({length:7},(_,i)=>[cos(i*TAU/7)*.51,sin(i*TAU/7)*.51])
    : [[-.39,-.5],[.4,-.5],[.5,-.4],[.5,.32],[.34,.5],[-.4,.5],[-.5,.41],[-.5,-.36]]
  const levels=wood?[[-.5,.85],[-.39,1],[.39,.94],[.5,.72]]
    :low?[[-.5,.94],[.5,.94]]:[[-.5,.86],[-.425,1],[.4,1],[.5,.82]]
  const rings=levels.map(([h,r])=>plan.map(([x,z],i)=>[
    x*r,h+(wood&&abs(h)===.5?.046*sin(i*22.2):0),z*r
  ]))
  for(let i=0;i<plan.length;i++){
    let j=(i+1)%plan.length
    for(let n=1;n<rings.length;n++){
      const a=rings[n-1],b=rings[n]
      const k=wood ? n===2?.73+.26*cos(i*12.3):1.23 : n===1&&!low?.68:n===3?1.12:.9+.065*sin(i*4.8)
      triangle(a[i],b[i],b[j],k);triangle(a[i],b[j],a[j],k)
    }
    const a=rings[0],b=rings[rings.length-1]
    triangle([0,-.5,0],a[i],a[j],wood?1.23:.68)
    triangle([0,.5,0],b[j],b[i],wood?1.84:1.04)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  return g
}

// An irregular translucent contact shadow follows the remains. Grouping
// small patches along the span keeps them close to a sloping riverbank.
function sootGeometry(){
  const p=[],c=[]
  const edge=a=>[cos(a)*(1+.12*sin(7*a)),0,sin(a)*(1+.16*cos(5*a))]
  for(let i=0;i<22;i++){
    p.push(0,0,0,...edge((i+1)*TAU/22),...edge(i*TAU/22))
    c.push(1,1,1,.59,1,1,1,0,1,1,1,0)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,4))
  return g
}

const timber=[0x865530,0x684026,0x83512c,0x976138,0xa47446,0x643e23,0x533521]
const stone=[0xbcae94,0x988c79,0xb6ab98,0xcdbea5,0x968b79,0x918877,0xb1a389,0x797065]
function fragments(u,low){
  const i=items[u.def],wood=i===B[43]||i===B[50]||i===B[56],gate=i===B[56]||i===B[45]
  const height=deckHeight(i),span=u.span||5.6,angle=u.angle||0
  const C=cos(angle),S=sin(angle),rand=random(u.id*79321+u.def*283+u.era*19)
  const bits=[],dust=[]
  const X=(x,z)=>u.x+C*x+S*z,Z=(x,z)=>u.z-S*x+C*z
  const choose=a=>a[Math.floor(rand()*a.length)]
  // Fragments follow independent ballistic arcs. Releases ripple from the
  // impact at the centre, then the loosened sides tumble into the gap.
  function add(w,x,y,z,sx,sy,sz,turn=0,chip=false,color=0){
    const h=sat(y/height),side=z<0?-1:1,edge=sat(abs(x)*2/span)
    const thrown=chip||rand()<.13
    const force=(thrown?1.28:.73)*(.47+.79*h)
    const dx=((rand()-.5)*2.6+Math.sign(x)*.37)*force
    const dz=(.22+rand()**1.8*2.85)*side*force
    const vy=(thrown?1.2+rand()*2.5:rand()*1.38)*force
    const start=.034+edge*.21+(1-h)*.09+rand()*.16
    const gravity=9.81
    const flight=min(1.57,(vy+sqrt(vy*vy+2*gravity*max(.06,y-.16)))/gravity)
    const tint=color||choose(w?timber:stone)
    bits.push({
      w,x:X(x,z),y,z:Z(x,z),ex:X(x+dx,z+dz),ez:Z(x+dx,z+dz),
      sx,sy,sz,start,flight,vy,tint,
      rx:(w?PI/2:0)+(rand()-.5)*(w?.34:.94),
      ry:angle+(rand()-.5)*(w?3.7:5.7),
      rz:(rand()-.5)*(w?.36:.87),
      turn,spin:(thrown?TAU:PI)*(rand()-.5)*2.7,
      restitution:(w?.20:.105)*(chip?1.31:1)*(.75+.46*rand()),scale:chip?1:w?.95:(.60+rand()*.19)*(.84+.3*edge),
      radius:w?sx*.67:min(sx,sz)*.42,
      tip:!w&&edge>.63&&!thrown,chip
    })
  }
  if(!wood){
    const courses=low?4:5,columns=max(4,Math.round(span/(low?1.02:.82)))
    for(let r=0;r<=courses;r++){
      let row=columns+(r%2),a=span/row,h=height/courses
      for(let j=0;j<row;j++){
        const x=(j+.5)*a-span*.5
        if(gate&&abs(x)<span*.18&&r<courses-1||r===courses&&j%2)continue
        for(const side of [-1,1]){
          add(false,x,(r+.5)*h,.5*side,a*.99,h*.983,.958,0,false,r===courses?0xcebfa7:0)
        }
      }
    }
    if(i===B[51]||gate)for(const side of [-1,1])for(let n=0;n<6;n++)
      add(false,side*(span*.34+rand()*.38),height+n*.23,(rand()-.5)*1.95,.68,.49,.59)
  }
  if(wood||gate){
    const wide=wood?span:span*.39,num=Math.max(5,Math.round(wide/(low?.42:.335)))
    for(let j=0;j<num;j++){
      const x=wide*((j+.5)/num-.5),h=(wood?height+.39:height*.77)*(.92+rand()*.17)
      const r=wide/num*.97
      const split=.26+rand()*.41
      add(true,x,split*h*.5,.35,r,h*split,r)
      add(true,x,(1+split)*h*.5,.35,r,h*(1-split),r)
      if(wood&&i!==B[43]&&!(j%2))add(true,x,h*.45,-.58,r,h*.9,r)
    }
    for(const s of [-1,1])for(let j=0;j<4;j++)
      add(true,wide*((j+.5)/4-.5),height*(s<0?.29:.78),s*.61,.17,wide/4,.17,PI*.5)
  }
  const count=low?18:42
  for(let n=0;n<count;n++){
    const r=.075+rand()*.23
    add(wood,(rand()-.5)*span,height*(.25+.84*rand()),(rand()-.5)*1.92,r,wood?r*2.23:r*.79,r*.89,0,true)
  }
  bits.sort((a,b)=>a.start+a.flight-b.start-b.flight)
  // Layer overlapping pieces in the order they land. A little compression
  // lets smaller chips settle into the gaps and keeps the breach passable.
  for(let k=0;k<bits.length;k++){
    const a=bits[k]
    let pile=0
    for(let j=0;j<k;j++){
      const b=bits[j]
      if(b.chip||(a.ex-b.ex)**2+(a.ez-b.ez)**2>(a.radius+b.radius)**2*.67)continue
      pile=max(pile,b.top)
    }
    a.rest=min(pile,a.tip?.62:.23)
    a.top=a.rest+(a.w?a.sx:a.sy)*a.scale*.61
  }
  for(let n=0;n<(low?14:29);n++){
    const x=(rand()-.5)*span,z=(rand()-.5)*1.7
    const burst=n%3===0
    dust.push({x:X(x,z),z:Z(x,z),h:burst?height*(.45+rand()*.52):.18,
      begin:burst?rand()*.27:.44+rand()*.63,life:1.04+rand()*.69,
      drift:rand()*1.95-.98,dz:(rand()-.5)*2.84,r:.71+.79*rand(),spark:n%2===0})
  }
  return {bits,dust,wood,angle,span,C,S}
}

export function breachField(scene,low=false){
  const cache=new Map(),layers=[],M=new T.Matrix4(),rotation=new T.Euler(0,0,0,'YXZ')
  const color=new T.Color(),solid=scene&&new T.MeshLambertMaterial({vertexColors:true,map:scene&&!low?surfaces():null})
  const ash=scene&&new T.MeshBasicMaterial({vertexColors:true,color:0x271b15,transparent:true,depthWrite:false})
  function batch(k,n){
    let layer=layers[k]
    if(!layer){
      const shape=k===2?sootGeometry():pieceGeometry(k===1,low)
      layer=layers[k]={shape,size:0,mesh:null}
    }
    if(layer.size<n){
      if(layer.mesh){scene.remove(layer.mesh);layer.mesh.dispose()}
      layer.size=2**Math.ceil(Math.log2(max(n,16)))
      const m=layer.mesh=new T.InstancedMesh(layer.shape,k===2?ash:solid,layer.size)
      m.name=['Fallen masonry','Splintered timbers','Scorched earth'][k]
      m.frustumCulled=false;m.castShadow=k!==2&&!low;m.receiveShadow=k!==2
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(m)
    }
    return layer.mesh
  }
  function entry(u){
    let e=cache.get(u.id)
    if(!e){e=fragments(u,low);cache.set(u.id,e)}
    return e
  }
  function trim(ruins){
    if(cache.size<=ruins.length)return
    const alive=new Set(ruins.map(u=>u.id))
    for(const id of cache.keys())if(!alive.has(id))cache.delete(id)
  }
  const scaleVector=new T.Vector3()
  function pose(a,age,angle){
    const elapsed=age-a.start,flight=sat(elapsed/a.flight),after=max(0,elapsed-a.flight)
    const speed=max(0,(9.81*a.flight-a.vy)*a.restitution)
    const bounce=sat(after/max(.01,2*speed/9.81)),land=1-(1-bounce)**2
    const travel=flight*.91+land*.09,turn=travel
    const x=a.x+(a.ex-a.x)*travel,z=a.z+(a.ez-a.z)*travel
    const spring=2*speed*speed/9.81*bounce*(1-bounce)
    const shrink=1+(a.scale-1)*sat(after*5)
    rotation.set(a.rx*turn+spring,a.ry*turn+angle*(1-turn)+TAU*Math.round(a.spin/TAU)*turn,
      a.turn*(1-turn)+a.rz*turn+sin(PI*turn)*a.spin*.19-spring*.6,'YXZ')
    M.makeRotationFromEuler(rotation)
    M.scale(scaleVector.set(a.sx*shrink,a.sy*shrink,a.sz*shrink))
    const e=M.elements
    const radius=.434*(abs(e[1])+abs(e[5])+abs(e[9]))
    const y0=a.y*(1-flight)+(radius+a.rest)*flight
    const y=max(radius,y0+4.905*a.flight*a.flight*flight*(1-flight))+spring
    M.setPosition(x,y,z)
    return M
  }
  let signature='',moving=false
  function draw(t,ruins,ground){
    if(!scene)return
    const animated=ruins.some(u=>t-u.at<2.8)
    const key=ruins.map(u=>u.id).join('/')
    if(!animated&&!moving&&key===signature)return
    signature=key;moving=animated
    const counts=[0,0,0],n=[0,0,0]
    for(const u of ruins){
      const e=entry(u)
      for(const a of e.bits)counts[+a.w]++
      counts[2]+=5
    }
    trim(ruins)
    const meshes=counts.map((c,k)=>c?batch(k,c):layers[k]?.mesh)
    for(const u of ruins){
      const e=entry(u),age=max(0,t-u.at)
      for(const a of e.bits){
        if(a.chip&&age<a.start)continue
        const k=+a.w,mesh=meshes[k]
        const at=pose(a,age,e.angle).elements
        at[13]+=ground(at[12],at[14])-.017
        mesh.setMatrixAt(n[k],M);mesh.setColorAt(n[k]++,color.setHex(a.tint))
      }
      for(let j=-2;j<=2;j++){
        const d=e.span*j*.19,x=u.x+e.C*d,z=u.z-e.S*d
        M.makeRotationY(e.angle).scale(scaleVector.set(e.span*.33,1,e.wood?1.28:1.84))
        M.setPosition(x,ground(x,z)+.043,z)
        meshes[2].setMatrixAt(n[2]++,M)
      }
    }
    for(let k=0;k<3;k++){
      const m=meshes[k]
      if(!m)continue
      m.count=n[k];m.visible=!!m.count
      if(m.visible){
        m.instanceMatrix.needsUpdate=true
        if(m.instanceColor)m.instanceColor.needsUpdate=true
      }
    }
  }

  // Two cached dust sprites and a small bounded ring of recent impacts.
  // Camera movement, pausing and replaying a frame never spawn more debris.
  const plumes=[],seen=new WeakSet()
  const impacts=Array.from({length:low?14:35},()=>({end:-1}))
  let write=0
  function cloud(ctx,q,size,wood){
    const type=+wood
    let c=plumes[type]
    if(!c&&typeof document!=='undefined'){
      c=document.createElement('canvas');c.width=c.height=72
      const a=c.getContext('2d')
      if(a){
        const rand=random(721+type)
        for(let i=0;i<14;i++){
          const x=22+28*rand(),y=22+28*rand(),r=13+rand()*9
          const g=a.createRadialGradient(x,y,0,x,y,r)
          g.addColorStop(0,wood?'#a7835999':'#d7c6a999')
          g.addColorStop(.4,wood?'#b8996f59':'#cabba459')
          g.addColorStop(1,'#96896b00')
          a.fillStyle=g;a.fillRect(x-r,y-r,2*r,2*r)
        }
        plumes[type]=c
      }else c=null
    }
    if(c)ctx.drawImage(c,q.x-size,q.y-size,2*size,2*size)
    else{
      ctx.fillStyle=wood?'#a7856566':'#dfcdb566'
      ctx.beginPath();ctx.arc(q.x,q.y,.62*size,0,TAU);ctx.fill()
    }
  }
  function remember(s){
    for(const f of s.fx||[]){
      if(f.water||seen.has(f))continue
      seen.add(f)
      const u=s.index.get(f.end)
      if(!u||u.kind!=='b'&&u.kind!=='ruin')continue
      const i=items[u.def],wall=isFort(i)
      const wooden=!!(u.timber||u.viking==='hall'||i===B[43]||i===B[50]||i===B[56])
      const hit=impacts[write]
      write=(write+1)%impacts.length
      const bearing=Math.atan2(f.x-u.x,f.z-u.z),r=wall?.78:u.r*.48
      hit.x=u.x+sin(bearing)*r;hit.z=u.z+cos(bearing)*r
      hit.h=wall?deckHeight(i)*.67:min(3.55,u.r*(f.ranged?.87:.42))
      hit.angle=bearing;hit.wooden=wooden;hit.flame=f.flaming||u.burn>.38
      hit.heavy=f.heavy;hit.seed=u.id*2.319+f.t*3.12
      hit.at=f.t+(f.ranged?.87:.16)*f.duration
      hit.life=f.heavy?1.13:.77;hit.end=hit.at+hit.life
    }
  }
  function impactsAt(ctx,s,t,project,scale,wind){
    remember(s)
    const W=ctx.canvas.width,H=ctx.canvas.height,edge=scale*5
    const visible=q=>q.x>-edge&&q.y>-edge&&q.x<W+edge&&q.y<H+edge
    for(const hit of impacts){
      if(hit.end<t||t<hit.at)continue
      const age=t-hit.at,k=age/hit.life
      const q=project(hit.x,hit.z,hit.h+age*.87)
      if(!visible(q))continue
      ctx.globalAlpha=(hit.heavy?.63:.36)*(1-k)**1.4
      cloud(ctx,q,max(.1,scale*(.48+1.6*sqrt(k))*(hit.heavy?1:.59)),hit.wooden)
      const n=(hit.heavy?11:5)*(low?.53:1)
      for(let j=0;j<n;j++){
        const a=hit.angle+sin(hit.seed+j*7.81)*1.71
        const v=(hit.heavy?4.7:3.1)*(1+.52*cos(hit.seed-j*2.32))
        const speed=1.42+.36*j,vx=sin(a)*v+wind*.6,vz=cos(a)*v
        const height=hit.h+speed*age-4.905*age*age
        if(height<.04)continue
        const x=hit.x+vx*age,z=hit.z+vz*age
        const p=project(x,z,height),spark=hit.flame&&j%2
        const tail=spark?.089:hit.wooden?.096:.03
        const prev=project(x-vx*tail,z-vz*tail,height-(speed-9.81*age)*tail)
        ctx.globalAlpha=1-k*k
        ctx.strokeStyle=spark?k<.28?'#fff5b0':'#ee6813':hit.wooden?'#6e3c1c':j%2?'#d2b994':'#817264'
        ctx.lineWidth=max(.7,scale*(spark?.037:hit.wooden?.057:.116)*(1-k*.7))
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(prev.x,prev.y);ctx.stroke()
      }
    }
    for(const u of s.things){
      if(u.kind!=='ruin'||isFort(items[u.def]))continue
      const age=t-u.at
      if(age<0||age>4.1)continue
      const q=project(u.x,u.z)
      if(!visible(q))continue
      const i=items[u.def],r=u.r,wood=!!(u.timber||u.viking==='hall'||i===B[7])
      const ash=!!(u.scorch>.12||u.burn>.3)
      const count=low?8:15
      for(let j=0;j<count;j++){
        const seed=u.id*1.72+j*2.39996,dx=sin(seed),dz=cos(seed)
        const delay=(j%3===0?1.61:.09)+.067*j
        const life=1.25+.53*dx,k=(age-delay)/life
        if(k<0||k>=1)continue
        const spread=(.26+.54*sqrt(k))*r,x=u.x+dx*spread+wind*k*2,z=u.z+dz*spread
        const y=(1-k)*(j%3?.55:.21)*r+k
        const p=project(x,z,y)
        ctx.globalAlpha=(low?.64:.43)*min(1,k*9)*(1-k)**1.36
        cloud(ctx,p,max(.5,scale*r*(.23+.61*sqrt(k))),wood)
        if(!scene){
          const a=project(x,z,max(.08,r*(.66-.67*k*k)))
          ctx.globalAlpha=1-k;ctx.strokeStyle=wood?'#714527':'#866653'
          ctx.lineWidth=max(1,scale*.124)
          ctx.beginPath();ctx.moveTo(a.x,a.y)
          ctx.lineTo(a.x+scale*.61*sin(8*k+seed),a.y+scale*.45*cos(8*k+seed));ctx.stroke()
        }
        if(ash){
          const p=project(x+wind*k,z,y+3.1*k*(1-k))
          ctx.strokeStyle=k<.3?'#ffe77c':'#fa6d1b';ctx.globalAlpha=(1-k)**1.5
          ctx.lineWidth=max(.67,scale*.046)
          ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-scale*wind*.13,p.y+scale*.15*(1-2*k));ctx.stroke()
        }
      }
    }
  }
  function paint(ctx,t,ruins,project,scale,wind=0,effects=true,s){
    if(!scene)trim(ruins)
    if(!ruins.length&&(!effects||!s))return
    ctx.save()
    if(effects&&s)impactsAt(ctx,s,t,project,scale,wind)
    for(const u of ruins){
      const age=t-u.at
      if(age<0||age>2.8)continue
      const e=entry(u)
      if(!scene){
        const basis=project(u.x,u.z),px=project(u.x+.25,u.z),py=project(u.x,u.z,.25),pz=project(u.x,u.z+.25)
        const draw=[]
        for(const a of e.bits){
          if(age>a.flight+a.start+.48||a.chip&&age<a.start)continue
          const m=pose(a,age,e.angle).elements,o=project(m[12],m[14],m[13])
          const axis=a.w?4:0
          const dx=4*(m[axis]*(px.x-basis.x)+m[axis+2]*(pz.x-basis.x))
          const dy=4*(m[axis]*(px.y-basis.y)+m[axis+1]*(py.y-basis.y)+m[axis+2]*(pz.y-basis.y))
          draw.push({x:o.x,y:o.y,a,angle:Math.atan2(dy,dx),w:Math.hypot(dx,dy),h:scale*(a.w?a.sx:a.sy)})
        }
        draw.sort((a,b)=>a.y-b.y)
        for(const {x,y,a,angle,w,h} of draw){
          ctx.save();ctx.translate(x,y);ctx.rotate(angle)
          const b=max(h*.55,w)
          ctx.fillStyle='#37271d';ctx.fillRect(-b*.5,-h*.23,b,h*.78)
          ctx.fillStyle='#'+color.setHex(a.tint).getHexString()
          ctx.fillRect(-b*.5,-h*.46,b,h*.66)
          ctx.fillStyle='#ffedcd75';ctx.fillRect(-b*.5,-h*.46,b,h*.12)
          ctx.restore()
        }
      }
      if(!effects)continue
      for(const p of e.dust){
        const k=(age-p.begin)/p.life
        if(k<0||k>=1)continue
        const rise=1-(1-k)**2
        const q=project(p.x+p.drift*rise+wind*k*2.15,p.z+rise*p.dz,p.h+rise*(.57+p.r))
        const size=max(.1,scale*(.29+1.65*rise)*p.r)
        ctx.globalAlpha=min(1,k*11)*(1-k)**1.42*(low?.73:.51)
        cloud(ctx,q,size,e.wood)
        if(p.spark&&k<.75){
          const f=k/.75,fly=4*f*(1-f),x=p.x+p.drift*f*2.6,z=p.z+p.dz*f*2
          const a=project(x,z,p.h*(1-f)+p.r*fly*1.72),b=project(x-.12*p.drift,z-.09*p.dz,p.h*(1-f)+p.r*fly*1.72+(f-.5)*.49)
          ctx.globalAlpha=1-f;ctx.lineWidth=max(.7,scale*.06)
          ctx.strokeStyle=e.wood?'#ffc078':'#ffedbc'
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
        }
      }
    }
    ctx.restore()
  }
  function dispose(){
    if(scene){
      for(const a of layers)if(a){
        scene.remove(a.mesh);a.mesh.dispose();a.shape.dispose()
      }
      solid.map?.dispose();solid.dispose();ash.dispose()
    }
    cache.clear();plumes.length=0
  }
  return {draw,paint,dispose}
}
