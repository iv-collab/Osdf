import * as T from 'three'

const {PI,sin,cos,min,max,abs}=Math,turn=2*PI,sides=[-1,1]
const rolling=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const add=([x,y,z],[dx,dy,dz],k=1)=>[x+dx*k,y+dy*k,z+dz*k]
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const unit=([x,y,z])=>{const f=1/(Math.sqrt(x*x+y*y+z*z)||1);return [x*f,y*f,z*f]}
const color=c=>c instanceof T.Color?c:new T.Color(c)
const tint=(c,k)=>color(c).clone().multiplyScalar(k)

// A seamless stone surface with vein inclusions, hairline fractures and pores.
// Use data rather than a canvas so the same material can be built offscreen.
let stoneBytes
function patina(){
 const n=256
 if(!stoneBytes){
  const r=rolling(43905)
  const field=Float32Array.from({length:65536},r)
  const at=(x,y)=>field[((x&255)+((y&255)<<8))]
  function noise(x,y,sc){
   const a=x/sc,b=y/sc,i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j
   const c=at(i*sc,j*sc),d=at(i*sc+sc,j*sc),e=at(i*sc,j*sc+sc),k=at(i*sc+sc,j*sc+sc)
   return c*(1-f)*(1-g)+d*f*(1-g)+e*(1-f)*g+k*f*g
  }
  stoneBytes=new Uint8Array(4*n*n)
  for(let y=0,p=0;y<n;y++)for(let x=0;x<n;x++){
   const grain=r(),a=noise(x,y,32),b=noise(x,y,8),c=noise(x,y,4),d=noise(x,y,64)
   const fracture=Math.abs(d+.18*(b-.5)+.047*(c-.5)-.68)
   const fissure=fracture<.006?135:fracture<.012?58:fracture<.022?-28:0
   const v=max(0,108+68*a+37*b+28*c+66*grain-fissure-(r()<.12?74:0))
   stoneBytes[p++]=min(255,v+3)
   stoneBytes[p++]=min(255,v)
   stoneBytes[p++]=min(255,max(0,v-6+8*b))
   stoneBytes[p++]=255
  }
 }
 const map=new T.DataTexture(stoneBytes,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.anisotropy=4;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
}

// Build the complete sanctuary as a single indexed mesh. Vertex shading is
// baked at course boundaries so recessed carvings read even in shadow.
export function shrineModel(site,lod=0){
 const low=!!lod,form=site.form,wing=form==='wing',urn=form==='urn',war=form==='war',harvest=form==='harvest'
 const r=rolling((site.seed|0)^0x3c3a04),j=()=>r()*2-1
 const pos=[],col=[],nor=[],uv=[],indices=[]
 const cream=0xe6d4ad,champagne=0xf5dfab,stone=0xb9a588,weather=0x9d8b72
 const umber=0x725440,shadow=0x463630,dark=0x2d1f1c
 const gold=0xe5a745,light=0xffdb81,bronze=0xb57c42,copper=0x945731,oxidised=0x557268
 const terra=0xb75532,red=0x99432e,slate=0x526467
 const gem={fire:0xeb5625,poison:0x8ab53f,frost:0x51c4ec}[site.element]||0xcf825d
 const enamel=wing?0x31686b:urn?0x703448:war?0x9d3126:0x507e63
 const tile=wing?0xb27550:urn?0xc36840:war?0x824035:0x55755b
 const core=wing?0xb75639:urn?0x9f4334:war?0xc5ad87:0xaa976e
 function poly(c,a,b,d,e){
  const o=pos.length/3,normal=unit(cross(add(b,a,-1),add(d,a,-1)))
  const ax=abs(normal[0])>abs(normal[1])&&abs(normal[0])>abs(normal[2]),ay=abs(normal[1])>abs(normal[2])&&!ax
  const shade=color(c)
  for(const [x,y,z] of e?[a,b,d,e]:[a,b,d]){
   pos.push(x,y,z);nor.push(...normal)
   const exposure=max(.44,min(1,.46+y*.87))
   const roofShade=!harvest&&y>2.66&&y<3.86?.99-.31*(y-2.66):1
   const runoff=1-.07*(.5+.5*cos(x*8.6+z*13.4+sin(y*.57)))*max(0,1-y*.26)
   const k=exposure*roofShade*runoff
   col.push(shade.r*k,shade.g*k,shade.b*k)
   uv.push((ax?z:x)*.389+.0003*y,(ay?z:y)*.389)
  }
  indices.push(o,o+1,o+2)
  if(e)indices.push(o,o+2,o+3)
 }
 function box(x,y,z,w,h,d,c,bevel=0){
  const a=w/2,b=h/2,f=d/2,lip=low?0:min(bevel,b*.8,a*.75,f*.75)
  const rect=(dy,i=0)=>[[x-a+i,y+dy,z-f+i],[x-a+i,y+dy,z+f-i],[x+a-i,y+dy,z+f-i],[x+a-i,y+dy,z-f+i]]
  const A=rect(-b),B=rect(b-lip),C=lip?rect(b,lip):B
  poly(c,...C);poly(tint(c,.6),...A.reverse());A.reverse()
  for(let i=0;i<4;i++){
   const k=(i+1)%4
   poly(c,A[i],A[k],B[k],B[i])
   if(lip)poly(tint(c,1.14),B[i],B[k],C[k],C[i])
  }
 }
 // Revolved profiles turn the foot, shaft, lip and hollow interior in one pass.
 function turner(x,y,z,profile,c,N=14,axis='y'){
  const n=low?max(5,N>>1):N
  const point=([a,b],angle)=>axis==='y'?[x+b*cos(angle),y+a,z+b*sin(angle)]:[x+b*cos(angle),y-b*sin(angle),z+a]
  let prev=null
  for(const ring of profile){
   const next=Array.from({length:n},(_,i)=>point(ring,i*turn/n))
   if(prev)for(let i=0;i<n;i++){
    const k=(i+1)%n,cl=ring[2]||c
    if(!ring[1])poly(cl,prev[k],prev[i],next[i])
    else if(prev[i][0]===prev[k][0]&&prev[i][1]===prev[k][1]&&prev[i][2]===prev[k][2])poly(cl,prev[i],next[i],next[k])
    else poly(cl,prev[k],prev[i],next[i],next[k])
   }
   prev=next
  }
 }
 function medallion(x,y,z,rad,c=gold,center=enamel){
  turner(x,y,z,low?[[0,rad],[rad*.18,rad],[rad*.2,0,center]]:[[0,rad],[rad*.14,rad],[rad*.21,rad*.92,light],[rad*.19,rad*.75,c],[rad*.11,rad*.7,bronze],[rad*.2,0,center]],c,16,'z')
 }
 function oval(x,y,z,w,h,d,c,n=8){
  const N=low?5:n,levels=low?2:max(3,Math.floor(n/2))
  const at=(a,b)=>[x+w*cos(a)*sin(b),y+h*cos(b),z+d*sin(a)*sin(b)]
  for(let i=0;i<N;i++)for(let k=0;k<levels;k++){
   const a=i*turn/N,b=(i+1)*turn/N,u=k*PI/levels,v=(k+1)*PI/levels
   if(!k)poly(c,at(a,u),at(b,v),at(a,v))
   else if(k===levels-1)poly(c,at(a,u),at(b,u),at(a,v))
   else poly(c,at(a,u),at(b,u),at(b,v),at(a,v))
  }
 }
 function beam(a,b,radius,c,n=6,end=radius){
  const v=unit(add(b,a,-1)),side=unit(cross(v,abs(v[1])<.9?[0,1,0]:[1,0,0])),up=cross(v,side),N=low?4:n
  const pt=(o,s,t)=>add(add(o,side,s*cos(t)),up,s*sin(t))
  for(let i=0;i<N;i++){
   const t=i*turn/N,u=t+turn/N,p=pt(a,radius,t),q=pt(a,radius,u),m=pt(b,end,t),k=pt(b,end,u)
   if(end)poly(c,p,q,k,m)
   else poly(c,p,q,b)
  }
 }
 function path(points,radius,c,n=5){
  for(let i=1;i<points.length;i++)beam(points[i-1],points[i],radius,c,n)
 }
 function steps(){
  box(0,-.17,0,4.08,.66,3.8,weather,.058)
  if(!low){
   for(let i=-3;i<=3;i++){
    box(i*.581,.13,1.895,.574,.229,.108,tint(stone,.71+r()*.3),.028)
    for(const s of sides)box(s*2.013,.126,i*.526,.124,.218,.519,tint(stone,.65+r()*.32),.036)
   }
  }
  box(0,.248,-.088,3.83,.18,3.51,stone,.033)
  box(0,.356,-.32,3.61,.14,2.77,cream,.028)
  box(0,.496,-.467,3.32,.16,2.45,stone,.034)
  box(0,.604,-.467,3.38,.077,2.49,cream,.026)
  for(const [z,y,w] of [[2.029,.073,1.98],[1.84,.22,1.85],[1.625,.374,1.76],[1.405,.527,1.68]]){
   box(0,y-.095,z,w,.19,.47,tint(cream,.83+.17*r()),.025)
   if(!low)box(0,y-.012,z+.21,w+.024,.036,.078,champagne,.009)
  }
  for(const s of sides){
   box(s*1.35,.392,1.236,.77,.17,.887,weather,.032)
   box(s*1.35,.512,1.236,.859,.094,.971,cream,.026)
  }
  // Random stone chips at the exposed edges, with occasional moss stains.
  if(!low)for(let i=0;i<50;i++){
   const s=r()>.5?1:-1,z=j()*1.7,x=s*(2.03+r()*.22),w=.015+r()*.09
   oval(x,.03,z,w,.04+r()*.071,w*.85,r()>.7?0x757844:weather,5)
  }
 }
 function vessel(x,y,z,k,c,handles=true){
  const profile=low?[[0,.17],[.4,.31],[.6,.18],[.8,.18],[.8,0,dark]]:
   [[0,.22],[.06,.23],[.095,.185,bronze],[.2,.252],[.39,.31],[.5,.3],[.545,.285,gold],[.6,.26],[.697,.147],[.78,.14],[.813,.20,gold],[.84,.19],[.835,.139,light],[.74,0,dark]]
  turner(x,y,z,profile.map(([a,b,col])=>[a*k,b*k,col]),c,10)
  if(handles&&!low)for(const s of sides)path([[x+s*.28*k,y+.47*k,z],[x+s*.386*k,y+.616*k,z],[x+s*.324*k,y+.74*k,z],[x+s*.13*k,y+.746*k,z]],.031*k,bronze)
 }
 function bowl(x,y,z,k){
  const profile=low?[[0,.34],[.08,.24],[.24,.32],[.41,.56],[.46,0,bronze]]:
   [[0,.345],[.07,.383],[.1,.268],[.18,.19],[.225,.295],[.29,.385,bronze],[.415,.548],[.45,.58,light],[.5,.571,gold],[.502,.513,cream],[.399,0,umber]]
  turner(x,y,z,profile.map(([a,b,col])=>[a*k,b*k,col]),stone,18)
  if(low)return
  for(let i=0;i<28;i++){
   const a=i*turn/28
   beam([x+.326*cos(a)*k,y+.264*k,z+.326*sin(a)*k],[x+.535*cos(a)*k,y+.424*k,z+.535*sin(a)*k],.018*k,gold,4,.034*k)
  }
 }
 function offerings(){
  turner(0,.5,1.023,[[0,.69],[.091,.708],[.145,.627],[.167,0]],cream,20)
  bowl(0,.667,1.023,1.1)
  for(const s of sides){
   if(wing)bowl(s*1.35,.563,1.236,.58)
   else vessel(s*1.35,.563,1.236,.57,s>0?terra:bronze)
   if(!low){
    vessel(s*(1.68+.12*j()),.066,1.991,.28+r()*.21,terra)
    vessel(s*(1.12+.09*j()),.099,2.015,.263,bronze)
    vessel(s*1.785,.337,.716,.36,slate)
   }
  }
  if(!low&&wing)for(const s of sides)for(let i=0;i<8;i++)oval(1.35*s+.15*j(),.839,.131*j()+1.236,.051,.022,.059,i%2?gold:light,5)
  if(!low)for(let i=0;i<42;i++){
   const a=r()*turn,v=.482*Math.sqrt(r()),x=cos(a)*v,z=1.023+sin(a)*v,y=1.257-.13*v+r()*.04
   const c=wing||war?(r()>.5?gold:light):[0xb73427,0xd18d37,0x939336,0x6a3645][i%4]
   oval(x,y,z,.075,wing||war?.019:.066,.072,c,5)
  }
 }


 function column(x,z){
  box(x,.746,z,.692,.222,.69,weather,.032)
  box(x,.899,z,.722,.096,.706,cream,.027)
  const shaft=wing||war?cream:red
  turner(x,.93,z,low?[[0,.326],[.19,.25],[2.65,.21],[2.81,.32]]:
    [[0,.346],[.072,.343],[.094,.3],[.164,.314],[.202,.258],[.241,.259,bronze],[.27,.254,cream],[2.54,.21],[2.574,.224,gold],[2.61,.216,bronze],[2.687,.286,cream],[2.793,.315]],shaft,16)
  if(!low){
   // Cut concave reeds along the shaft, above a tarnished annulus.
   const N=wing||war?16:12
   for(let i=0;i<N;i++){
    const a=turn*i/N
    const base=1.204+r()*.02,top=3.47
    const pt=(t,s,y)=>[x+cos(t)*s,y,z+sin(t)*s]
    const flute=urn?0xb85a43:0xd9c298
    const u=a+.39*turn/N,v=a-.39*turn/N
    poly(tint(flute,.96),pt(a,.265,base),pt(v,.249,base),pt(v,.21,top),pt(a,.219,top))
    poly(tint(flute,.87),pt(u,.249,base),pt(a,.265,base),pt(a,.219,top),pt(u,.21,top))
    const dx=Math.cos(a),dz=Math.sin(a)
    beam([x+dx*.22,3.535,z+dz*.22],[x+dx*.31,3.707,z+dz*.31],.027,bronze,4,.059)
   }
   for(const a of [0,PI/2,-PI/2]){
    const x0=x+.24*sin(a),z0=z+.24*cos(a)
    for(const s of sides)oval(x0+.195*s*cos(a),3.734,z0-.195*s*sin(a),.108,.099,.107,stone,6)
   }
   for(const s of sides)medallion(x+.201*s,3.734,z+.346,.087,cream,bronze)
   medallion(x,.757,z+.346,.095,bronze,red)
  }
  box(x,3.805,z,.664,.145,.673,cream,.027)
 }
 function alcove(x,y,z,w,h,body){
  const n=low?8:16,at=(i,r,z0)=>[x+r*cos(i*PI/n),y+h+r*sin(i*PI/n),z0]
  box(x,y+h/2,z,w*2,h,.06,body)
  for(const s of sides){
   box(x+s*(w+.068),y+h/2,z+.045,.14,h,.148,stone,.022)
   box(x+s*(w+.068),y+h-.036,z+.064,.205,.117,.198,cream,.024)
  }
  for(let i=0;i<n;i++){
   const k=i+1,c=i===n/2?champagne:tint(cream,.83+.17*r())
   poly(body,[x,y+h,z],at(i,w,z),at(k,w,z))
   const a=at(i,w,z+.102),b=at(k,w,z+.102),p=at(i,w+.143,z+.102),q=at(k,w+.143,z+.102)
   poly(c,a,p,q,b)
   poly(umber,a,b,at(k,w,z),at(i,w,z))
   poly(stone,p,at(i,w+.143,z),at(k,w+.143,z),q)
  }
  box(x,y+h+w+.061,z+.11,.131,.207,.142,bronze,.013)
 }
 function frieze(y,width,z,n){
  box(0,y,-.55,width,.283,2*(z+.55),enamel)
  if(low)return
  for(let i=0;i<=n;i++){
   const x=(i/n-.5)*(width-.21),a=y-.086,z0=z+.015
   const c=i%2?stone:bronze
   poly(c,[x-.1,y,z0],[x,a,z0],[x+.1,y,z0],[x,y+.086,z0])
   poly(tint(c,1.3),[x-.083,y,z0+.001],[x,y-.071,z0+.001],[x+.082,y,z0+.001],[x,y+.071,z0+.001])
   poly(enamel,[x-.048,y,z0+.003],[x,y-.052,z0+.003],[x+.048,y,z0+.003],[x,y+.052,z0+.003])
   if(i<n&&i%2===0)box(x+.079,y-.231,z-.012,.079,.077,.102,champagne,.009)
  }
  for(const s of sides)for(let k=0;k<8;k++)box(s*width*.5,y,-1.47+.254*k,.039,.159,.084,bronze,.009)
 }
 function facade(){
  box(0,2.214,-1.253,2.93,3.165,.799,core)
  box(0,.801,-1.14,3.031,.312,1.052,stone,.056)
  box(0,.939,-1.139,3.087,.112,1.053,cream,.022)
  if(!low){
   for(let t=0;t<7;t++)for(let i=0;i<5;i++){
    const w=i===0||i===4?.458:.643
    const x=i===0?-1.203:i===4?1.203:(i-2)*.647
    box(x,min(3.63,1.144+t*.406),-1.651,w,.392,.075,tint(core,.76+r()*.3),.015)
   }
  }
  for(const s of sides){
   box(s*1.306,2.251,-1.033,.408,3.184,.995,weather,.036)
   for(let i=0;i<(low?1:7);i++){
    const h=low?2.59:.37
    box(s*1.309,1.05+(i+.5)*h,-1.112,.44,h-.007,1.105,tint(cream,.75+r()*.24),.023)
   }
   column(s*1.201,.087)
  }
  alcove(0,.974,-.844,.846,1.692,dark)
  if(!low){
   for(let i=0;i<20;i++){
    const a=i/20*turn
    beam([.335*cos(a),2.395+.335*sin(a),-.733],[.76*cos(a),2.395+.76*sin(a),-.733],.025,bronze,4,.004)
   }
  }
  box(0,3.887,-.55,3.154,.187,2.144,cream,.028)
  box(0,4,-.55,3.227,.078,2.189,bronze,.018)
  frieze(4.151,3.158,.546,16)
  box(0,4.309,-.55,3.294,.096,2.302,stone,.024)
  box(0,4.383,-.55,3.44,.102,2.408,cream,.024)
 }
 function roof(){
  // Barrel-vaulted wing sanctuary and pitched, capped tile courses.
  const start=4.426,H=wing?.977:.733,A=1.683,D=2.331,z0=-1.711
  const p=(s,u,z)=>wing?[s*A*sin(u*PI*.5),start+H*cos(u*PI*.5),z]:[s*A*u,start+H*(1-u),z]
  const n=low?(wing?5:1):8,N=low?1:8
  for(const s of sides){
   for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    const c=war?red:wing?enamel:terra
    const x=p(s,u,.509),y=p(s,v,.509),o=[0,start,.509]
    if(s>0)poly(c,o,y,x)
    else poly(c,o,x,y)
    if(s>0)poly(terra,[0,start,z0],p(s,u,z0),p(s,v,z0))
    else poly(terra,[0,start,z0],p(s,v,z0),p(s,u,z0))
    const mat=tint(tile,.8+r()*.34)
    for(let k=0;k<N;k++){
     const a=z0+k*D/N,b=z0+(k+1)*D/N
     const P=p(s,u,a),Q=p(s,u,b),R=p(s,v,b),S=p(s,v,a)
     if(s>0)poly(tint(mat,.89+r()*.22),P,Q,R,S)
     else poly(tint(mat,.89+r()*.22),P,S,R,Q)
     if(!low&&k>0){
      const offset=[0,.03,0]
      beam(add(P,offset),add(S,offset),.055,tint(tile,.8+r()*.25),6)
      beam(S,R,.025,tint(tile,.72),4)
     }
    }
    beam(p(s,u,.567),p(s,v,.567),.104,champagne,7)
    if(!low){
     beam(p(s,u,z0),p(s,v,z0),.067,stone,7)
     beam(add(p(s,u,.546),[0,-.106,0]),add(p(s,v,.546),[0,-.106,0]),.038,gold,5)
    }
   }
   if(!low){
    box(s*1.56,4.475,.508,.182,.218,.2,cream,.025)
    medallion(s*1.56,4.526,.592,.149,stone,bronze)
    turner(s*1.555,4.489,.489,[[0,.116],[.122,.096],[.262,.025],[.316,0,light]],gold,7)
   }
  }
  beam([0,start+H,z0-.024],[0,start+H,.711],.102,terra,9)
  const y=start+.335
  medallion(0,y,.572,.257,champagne,enamel)
  medallion(0,y,.636,.146,gold,gem)
  if(!low)for(const s of sides)for(let i=0;i<5;i++){
   const x=s*(.38+i*.178)
   const Y=y-(wing?0:.036*i)-.095
   beam([x,Y-.061,.559],[x+s*.1,Y+.12*(1-i*.11),.555],.064,bronze,5,0)
  }
 }


 function iconWing(){
  beam([0,.951,-.151],[0,2.973,-.151],.057,gold,9)
  oval(0,3.126,-.152,.152,.162,.151,light)
  for(const s of sides){
   // Paired tapering fillets wrap the central staff.
   const N=low?11:27
   for(let i=0;i<N;i++){
    const pt=t=>[s*(.074+.15*t)*sin(t*PI*3.9),1.146+t*1.52,-.151+s*.123*cos(t*PI*3.9)]
    beam(pt(i/N),pt((i+1)/N),.022+i/N*.029,i%3?champagne:gold,6)
   }
   oval(.126*s,2.686,-.163,.09,.062,.054,bronze)
   feather(s,0,2.766,-.161,1.049)
  }
  turner(0,.614,-.132,[[0,.356],[.115,.35],[.238,.141],[.346,.183],[.408,0]],bronze)
  box(0,5.47,-.558,.456,.189,.394,cream,.033)
  oval(0,5.738,-.506,.181,.235,.184,bronze)
  for(const s of sides)feather(s,0,5.7,-.5,.642)
 }
 function feather(s,x,y,z,k){
  for(let i=0;i<(low?3:7);i++){
   const t=i/(low?2:6)
   const Y=y+k*(.494-.454*t),X=x+s*k*(1-.513*t)
   const p=[x+s*.083*k,y+k*(.201-.149*t),z]
   const q=[X,Y,z-.09],m=[x+s*(.549-.166*t)*k,y+k*(.213-.275*t),z+.115]
   const l=add(m,[0,-.106*k,-.045])
   if(s>0){poly(gold,p,l,q,m);poly(light,p,m,q)}
   else {poly(gold,p,m,q,l);poly(light,p,q,m)}
   beam(add(p,[0,0,.03]),q,.052*k,i===0?light:bronze,5,.008*k)
  }
 }
 function iconUrn(){
  box(0,.821,-.068,1.151,.357,.913,weather,.05)
  box(0,1.041,-.068,1.274,.095,1.004,cream,.019)
  vessel(0,1.073,-.064,2.358,copper)
  medallion(0,2.028,.667,.278,bronze,enamel)
  if(!low){
   for(const s of sides){
    const leaves=[]
    for(let i=0;i<13;i++){
     const a=i/12
     const y=2.843-.868*a,x=s*(.24+.32*sin(a*PI*.93)),z=.366+.23*a-.088*sin(a*PI)
     leaves.push([x,y,z])
     if(i%2===0)oval(x,y-.033,z,.112,.048,.077,i%4?oxidised:olive,6)
    }
    path(leaves,.024,gold)
    for(let row=0;row<3;row++)for(let i=0;i<3-row;i++)
     oval(s*(.339+.089*(i-.5*(2-row))),2.088-row*.09,.627,.059,.067,.067,tint(0x5e3545,.83+r()*.4),5)
   }
  }
  for(const s of sides)vessel(1.448*s,4.59,-.518,.647,bronze)
  turner(0,5.15,-.545,[[0,.244],[.114,.227],[.145,0]],cream,12)
  vessel(0,5.3,-.545,.825,bronze)
 }
 function iconWar(){
  box(0,.81,-.093,1.185,.361,.901,stone,.03)
  const z=-.08
  // Crested helmet and cheek pieces above two crossed javelins.
  turner(0,2.247,z,[[0,.519],[.063,.481],[.208,.45],[.431,.341],[.535,.125],[.546,0]],bronze,17)
  for(const s of sides){
   beam([s*.38,1.833,.092],[s*.413,2.275,.104],.123,bronze,6,.16)
   beam([s*.276,1.883,.292],[s*.346,2.211,.219],.058,gold,6,.124)
   beam([s*.779,.708,.253],[-s*.834,2.403,.446],.032,champagne,7)
   beam([-s*.834,2.403,.446],[-s*.995,2.616,.508],.08,cream,6,0)
  }
  beam([0,2.254,.408],[0,1.924,.416],.07,gold,6,.029)
  if(!low){
   turner(0,2.232,z,[[0,.506],[.043,.531,gold],[.109,.486,bronze],[.118,.483,light]],gold,20)
   for(let i=0;i<12;i++){
    const a=turn*i/12
    oval(.474*cos(a),2.382,z+.474*sin(a),.024,.027,.024,light,5)
   }
  }
  oval(0,2.196,-.177,.372,.374,.292,dark)
  for(let k=0;k<11;k++){
   const t=k*.162-.81
   beam([0,2.388+.397*cos(t),z+.397*sin(t)],[0,2.388+.88*cos(t),z+.781*sin(t)],.054,red,6,.102)
  }
  medallion(0,1.274,.452,.647,bronze,red)
  medallion(0,1.274,.604,.278,gold,gem)
  if(!low)for(let i=0;i<18;i++){
   const a=turn*i/18
   beam([.287*cos(a),1.274+.287*sin(a),.592],[.423*cos(a),1.274+.423*sin(a),.559],.056,gold,4,0)
  }
  box(0,5.202,-.558,1.037,.117,.702,cream,.037)
  // Seated heraldic lion.
  oval(0,5.579,-.613,.41,.281,.264,gold)
  oval(.25,5.809,-.516,.277,.314,.248,bronze)
  oval(.286,5.882,-.381,.207,.19,.175,gold)
  for(const s of sides){
   oval(.286+s*.134,6.022,-.346,.069,.083,.05,bronze,5)
   for(const v of sides)beam([.257*v,5.283,-.564+s*.211],[.25*v,5.606,-.597+s*.138],.065,bronze,6,.114)
  }
  oval(.286,5.809,-.206,.098,.067,.067,champagne,6)
  if(!low){
   for(let i=0;i<12;i++){
    const a=turn*i/12
    beam([.272+.12*cos(a),5.852+.11*sin(a),-.413],[.272+.321*cos(a),5.852+.298*sin(a),-.465],.079,copper,5,.018)
   }
   for(const s of sides){
    oval(.286+s*.08,5.898,-.208,.028,.021,.022,dark,5)
    oval(.286+s*.066,5.826,-.198,.064,.043,.041,gold,5)
    beam([.286+s*.021,5.941,-.197],[.286+s*.134,5.958,-.249],.02,light,4,.028)
   }
   oval(.286,5.851,-.145,.044,.026,.031,dark,5)
  }
  path([[-.274,5.528,-.605],[-.568,5.417,-.595],[-.634,5.691,-.595],[-.573,5.798,-.597]],.034,bronze)
 }
 const olive=0x938e43
 function iconHarvest(){
  box(0,1.354,-.392,3.441,1.47,2.05,weather,.053)
  box(0,.785,-.417,3.633,.277,2.133,cream,.031)
  for(let i=-1;i<=1;i++){
   alcove(i*1.09,.911,.637,.364,.552,shadow)
   vessel(i*1.09,.94,.717,.638,i?copper:bronze)
  }
  box(0,2.09,-.402,3.669,.213,2.277,cream,.038)
  frieze(2.311,3.573,.724,17)
  box(0,2.505,-.402,3.713,.167,2.317,stone,.034)
  box(0,2.601,-.402,3.81,.086,2.393,cream,.027)
  for(const s of sides)for(const q of sides){
   const x=s*1.473,z=q*.732-.388
   turner(x,2.642,z,[[0,.217],[.079,.226],[.121,.168],[.415,.103],[.516,.153],[.567,0]],stone,10)
   oval(x,3.19,z,.155,.138,.17,gold,6)
   if(!low)for(let i=0;i<7;i++){
    const a=turn*i/7
    beam([x,3.163,z],[x+.199*cos(a),3.491,z+.199*sin(a)],.064,light,4,.008)
   }
  }
  turner(0,2.644,-.37,[[0,.612],[.094,.637],[.149,.532,bronze],[.293,.318,stone],[.46,.242],[.543,.341,gold],[.814,.671],[1.127,.779],[1.361,.791],[1.42,.84,gold],[1.477,.726,light],[1.446,0,umber]],bronze,20)
  if(!low)for(let i=0;i<22;i++){
   const a=turn*i/22,x=cos(a),z=sin(a)
   path([[.35*x,3.171,-.37+.35*z],[.693*x,3.463,-.37+.693*z],[.813*x,3.896,-.37+.813*z]],.022,gold,5)
  }
  turner(0,4.026,-.37,[[0,.312],[.095,.291],[.122,0]],stone,16)
  // A robed guardian, one hand holding a long bronze sheaf.
  turner(0,4.148,-.37,[[0,.236],[.661,.134],[.735,.164],[.804,.114,bronze],[1.049,.191],[1.118,.076]],champagne,12)
  oval(0,5.374,-.352,.135,.165,.128,champagne)
  oval(0,5.445,-.391,.152,.127,.146,bronze)
  path([[.132,5.138,-.371],[.24,4.816,-.274],[.337,4.813,-.244]],.065,champagne)
  path([[-.138,5.138,-.366],[-.236,4.826,-.344],[-.226,4.573,-.264]],.065,champagne)
  if(!low){
   for(const s of sides)oval(s*.046,5.397,-.244,.016,.011,.014,umber,5)
   oval(0,5.376,-.225,.022,.028,.021,cream,6)
   turner(0,5.415,-.368,[[0,.151],[.038,.154]],gold,13)
   path([[.106,5.193,-.283],[-.137,4.959,-.252],[-.113,4.761,-.244]],.03,bronze)
   for(let i=0;i<9;i++){
    const a=turn*i/9
    beam([.223*sin(a),4.161,-.37+.223*cos(a)],[.124*sin(a),4.886,-.37+.124*cos(a)],.029,cream,4,.017)
   }
  }
  beam([.26,4.128,-.251],[.409,5.498,-.251],.031,bronze)
  for(let n=-2;n<=2;n++)beam([.388,5.31,-.251],[.426+.092*n,5.769-.047*abs(n),-.251],.043,gold,5,.004)
 }
 steps()
 if(harvest)iconHarvest()
 else{
  facade();roof()
  if(wing)iconWing()
  else if(war)iconWar()
  else iconUrn()
 }
 offerings()
 const g=new T.BufferGeometry()
 for(const [name,array,size] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]]){
  g.setAttribute(name,new T.Float32BufferAttribute(array,size))
 }
 g.setIndex(indices);g.computeBoundingSphere()
 const map=low?null:patina()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.78,metalness:.085,vertexColors:true}))
 m.name='Sanctuary · '+form;m.castShadow=true;m.receiveShadow=true
 m.userData.altar=[0,1.3,1.023]
 m.userData.dispose=()=>{g.dispose();m.material.dispose();map?.dispose()}
 return m
}

