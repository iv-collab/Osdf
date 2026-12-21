// Orthographic wall detail for the software renderer. Work here happens
// when a sprite is baked and does not run on the per-frame draw path.
import {B,items,rand} from './world.js'
import {fortAssembly} from './fortmodel.js'

const {min,max,abs,floor}=Math

// A new site starts at 15% HP. Don't chip the coping until it is finished.
export function stoneWear(v){
 if(v.site||!(v.max>0))return 0
 const loss=1-v.hp/v.max
 return loss>=.84?.94:loss>=.57?.66:loss>=.28?.34:0
}

// Invert the sprite's orthographic projection with the saved depth of
// each pixel. This keeps fractures fixed on the wall as the camera turns
// without painting them across the opening or in front of the gate bars.
export function fracture(pixels,depth,w,x0,y0,ppm,ca,sa,ct,st,loss,span,gate){
 const branch=[0,.07,-.04,.08,.105,-.027,-.17,-.08,-.14,-.12,.02,-.05,.05,-.05,.08,.04,.16]
 const offset=gate?span*.25+.665:span*.15
 for(let i=0;i<depth.length;i++){
  if(depth[i]<-1e6)continue
  const y=(floor(i/w)+y0)/ppm,h=depth[i]*st/ppm-y*ct
  if(h<.13||h>3.18)continue
  const z=depth[i]*ct/ppm+y*st,x=(i%w+x0)*ca/ppm+z*sa
  if(gate&&abs(x)<1.32)continue
  const sign=x<0?-1:1
  if(sign<0&&loss<.5)continue
  const t=(3.18-h)*5,j=floor(t),u=t-j
  const jag=branch[j]+(branch[j+1]-branch[j])*u
  const d=abs(x)-offset+(gate?.43:1)*(jag*sign+(t-7)*.026)
  const radius=(.028+.048*loss)*min(1,(h+.24)*.86)
  const split=t>5&&t<12&&loss>.5?abs(d-.088*(t-5)+.57*jag):2
  const dist=min(abs(d),split*1.65)
  if(dist>radius*3.4)continue
  const shade=dist<radius?.23:dist<radius*1.57&&d>0?1.26:.73+.077*dist/radius
  const at=i*4
  pixels[at]*=shade;pixels[at+1]*=shade;pixels[at+2]*=shade
 }
}

// After the moving blocks from breach.js settle, leave two low shoulders
// of masonry and a traversable centre. Shared meshes keep camera turns cheap.
export function fallenStone(v,span,color){
 const i=items[v.def],seed=v.id%3,r=rand(721*seed+v.def)
 return fortAssembly('breach/'+[i.id,span,seed].join('/'),color,({box,frame,beam,finish,STONE,IRON,team})=>{
  const edge=span/2,depth=i===B[51]?1.76:1.08
  const stone=['#827668','#a89983','#b5a685','#cebeaa','#a09b91']
  for(let k=0;k<55;k++){
   const sign=k%2?-1:1,x=sign*edge*(1-r()**1.67)*.92,z=(r()-.5)*depth*2.35
   const size=(.125+r()*.48)*min(1,.35+abs(x)*.63)
   frame(x,0,z,r()*3,()=>box(0,0,0,size,size*(.31+r()*.38),size*.69,stone[k%5],STONE))
  }
  for(const sign of [-1,1]){
   for(let j=0;j<4;j++){
    const x=sign*(edge-.34-r()*.27),z=(j-1.5)*.49
    frame(x,0,z,r()*.3,()=>{
     box(0,0,0,.68,.26,.48,stone[j],STONE)
     if(r()>.46)box(0,.27,0,.59,.19,.41,stone[j+1],STONE)
    })
   }
   if(i===B[45])for(let n=0;n<3;n++)beam([sign*(edge-.38),.36,.41*n-.7],[sign*.84,.069,.25*n-.95],.086,'#382e28',IRON)
  }
  frame(edge-.95,.27,.54,.42,()=>box(0,0,0,.61,.09,.19,team,IRON))
  finish('breach')
 })
}

// A small, warm reflection follows each lantern's glass, even on an
// unusually short gate. Ignore panes on the hidden side of the rampart.
export function litPanes(meshes,depth,w,x0,y0,ppm){
 const lights=[]
 for(const {a,vert} of meshes){
  const marks=a.sail?.array
  if(!marks)continue
  for(let i=0;i<marks.length;i++){
   if(marks[i]!==-1)continue
   const j=i*4,u=vert[j],v=vert[j+1]
   if(depth[Math.round(u-x0)+w*Math.round(v-y0)]>vert[j+2]+.16*ppm)continue
   const x=u/ppm,y=v/ppm
   const lamp=lights.find(p=>abs(p.x-x)<.4&&abs(p.y-y)<.4)
   if(!lamp)lights.push({x,y,n:1})
   else{lamp.n++;lamp.x+=(x-lamp.x)/lamp.n;lamp.y+=(y-lamp.y)/lamp.n}
  }
 }
 return lights
}
