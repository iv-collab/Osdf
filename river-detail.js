import * as T from 'three'
import {B} from './world.js'
import {bankStones} from './riverbank.js'

// A pair of narrow, unwrapped bank strips. RG carries the rock silhouette
// and its lee, B the transverse deflection and A the contact shadow. This
// only changes if a dock is built or destroyed. No extra rendering pass.
export function bankFlow(map,fast){
 const w=fast?64:128,h=Math.min(4096,Math.ceil(map.size*(fast?5:12)))
 const a=new Uint8ClampedArray(w*h*4),dx=12/w,dz=map.size/h
 const tex=new T.DataTexture(new Uint8Array(a.buffer),w,h)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
 let previous
 tex.userData.update=things=>{
  const docks=(things||[]).filter(v=>v.kind==='b'&&v.def===B[30].id&&v.hp>0)
  const tag=docks.map(d=>d.id).join(',')
  if(tag===previous)return
  previous=tag
  a.fill(0)
  for(let i=2;i<a.length;i+=4)a[i]=128
  for(const rock of bankStones(map)){
   const {x,z,y,side,r,w:short,h:height,angle}=rock
   if(r<.11||y-height>.035||docks.some(d=>(d.x-x)**2+(d.z-z)**2<((d.r||3)+r+.95)**2))continue
   const cut=Math.sqrt(Math.max(.12,1-(y/height)**2))
   const sn=Math.sin(angle),cs=Math.cos(angle),start=side>0?w/2:0
   for(let j=Math.max(0,Math.floor((z-r-.3)/dz));j<Math.min(h,Math.ceil((z+r+2.6)/dz));j++){
    const row=(j+.5)*dz,edge=map.river(row)+side*map.half(row)
    for(let i=0;i<w/2;i++){
     const u=edge+side*(1-(i+.5)*dx)-x,v=row-z
     const radius=Math.hypot((u*cs-v*sn)/short,(u*sn+v*cs)/r)
     const gap=(radius-cut)*short
     const t=Math.max(0,v),lee=Math.abs(u)-(.78*r+.17*t)
     const wake=Math.max(0,1-Math.abs(lee)/(.14+.1*t))*Math.max(0,1-t/(1+3*r))*Math.min(1,t*3)
     const k=(j*w+start+i)*4
     a[k]=Math.max(a[k],255*(1-Math.min(1,Math.abs(gap-.05)/.18)))
     a[k+1]=Math.max(a[k+1],228*wake)
     a[k+2]+=Math.sign(u)*97*Math.max(0,1-gap/.52)*Math.min(1,Math.abs(u)/r)
     a[k+3]=Math.max(a[k+3],255*(1-Math.min(1,Math.max(0,gap)/.39))**2)
    }
   }
  }
  tex.needsUpdate=true
 }
 tex.userData.update()
 return tex
}

// Pack analytically differentiated wave trains alongside the ice texture.
// Integer wave numbers tile exactly. The component headings fan out around
// the current, producing long transverse crests fragmented by short ripples.
export function waveSlopes(bytes,N,R){
 const dx=new Float32Array(N*N),dz=new Float32Array(N*N)
 const table=Float32Array.from({length:N},(_,i)=>Math.cos(i*Math.PI*2/N))
 for(let i=0;i<24;i++){
  const k=4+Math.floor(i*i*.103),x=Math.round((R()-.5)*k*1.36),z=k+(R()*4|0),phase=R()*N|0
  const scale=16/Math.sqrt(1+k*.035)
  for(let j=0;j<N;j++){
   let c=j*z+phase
   for(let u=0,b=j*N;u<N;u++,b++,c+=x){
    const v=table[c&(N-1)]*scale
    dx[b]+=v*x/z;dz[b]+=v
   }
  }
 }
 for(let i=0;i<N*N;i++){
  bytes[4*i+2]=128+dx[i]*2.1
  bytes[4*i+3]=128+dz[i]*1.18
 }
}
