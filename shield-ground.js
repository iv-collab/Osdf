import {planWall} from './shield-wall.js'

// Draw in world space so the open (dashed) back always stays behind the
// formation, even after the camera or the ordered direction has rotated.
export function markShieldWalls(s,scene,canvas,selection,point,draft){
 if(!point&&!s.shieldWalls?.length)return
 const g=canvas.getContext('2d')
 function footprint(origin,face,slots,preview){
  if(!slots.length)return
  const a=(face-1)*Math.PI/4,c=Math.cos(a),r=Math.sin(a)
  const project=(x,z)=>scene.project(origin.x+x*c-z*r,origin.z+x*r+z*c,.075)
  const halfWidth=slots.reduce((max,v)=>Math.max(max,Math.abs(v.x)),0)+.56
  const depth=slots.reduce((max,v)=>Math.max(max,Math.abs(v.z)),0)+.64
  const head=project(0,-depth),tail=project(0,depth)
  if(head.behind||tail.behind||!Number.isFinite(head.x+head.y+tail.x+tail.y))return
  const line=(coords,color,dotted=false)=>{
   g.beginPath()
   for(const [x,z] of coords){
    const p=project(x,z)
    g.lineTo(p.x,p.y)
   }
   g.setLineDash(dotted?[5,4]:[])
   g.lineWidth=4;g.strokeStyle='#17120ecc';g.stroke()
   g.lineWidth=2;g.strokeStyle=color;g.stroke()
  }
  g.save()
  g.lineCap='round';g.lineJoin='round'
  const gold='#ffe190'
  line([[-halfWidth,-depth+.43],[-halfWidth,-depth],[halfWidth,-depth],[halfWidth,-depth+.43]],gold)
  line([[-.4,-depth-.28],[0,-depth-.78],[.4,-depth-.28]],gold)
  line([[-halfWidth,depth],[halfWidth,depth]],'#fa8564',true)
  g.setLineDash([])
  if(preview){
   const radius=Math.min(8,Math.max(3,scene.scale()*.21))
   for(const {x,z,pose} of slots){
    const p=project(x,z)
    g.beginPath();g.arc(p.x,p.y,radius,0,Math.PI*2)
    g.fillStyle=pose==='support'?'#ddd9c9':pose==='roof'?'#8dcfff':'#ffe190'
    g.strokeStyle='#201411';g.lineWidth=1.5;g.fill();g.stroke()
   }
  }
  g.restore()
 }
 if(point&&draft){
  footprint(point,draft.face,planWall(selection.filter(v=>v.team===0),draft).slots,true)
  return
 }
 const ids=new Set(selection.map(v=>v.wallOrder).filter(Boolean))
 if(!ids.size)return
 for(const w of s.shieldWalls||[]){
  if(!ids.has(w.id))continue
  const a=(w.face-1)*Math.PI/4,c=Math.cos(a),r=Math.sin(a)
  const slots=[]
  for(const id of w.ids){
   const u=s.index.get(id)
   if(u?.wallOrder!==w.id||!u.goal)continue
   const x=u.goal.x-w.x,z=u.goal.z-w.z
   slots.push({x:x*c+z*r,z:z*c-x*r})
  }
  footprint(w,w.face,slots,false)
 }
}
