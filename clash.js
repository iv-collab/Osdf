// Draw a tapered blade sweep leading into contact, then fragments in the
// outgoing direction. Sample simulation time so pauses freeze the entire arc.
export function clash(ctx,a,hit,t,project,scale,light){
 const age=t-a.t-(a.ranged?a.duration:0)
 if(age<0||age>.34||a.pending)return false
 const p=project(hit.x,hit.z,hit.ty)
 if(!Number.isFinite(p.x+p.y)||p.x< -80||p.y< -80||p.x>innerWidth+80||p.y>innerHeight+80)return false
 const q=project(a.x,a.z,a.y),k=age/.34,r=Math.min(42,Math.max(7,scale*.85))
 const metal=hit.material==='iron',color=a.flank?'#ff934a':metal?'#ffe6a2':hit.material==='stone'?'#d8d3c7':'#d8a36d'
 ctx.save()
 ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.y-q.y,p.x-q.x))
 ctx.scale(r,r)
 if(a.melee&&k<.62){
  ctx.globalAlpha=.68*(1-k/.62)
  ctx.fillStyle=a.flank?'#ffc06b':'#e2f5ff'
  ctx.scale(1,hit.sign)
  ctx.beginPath();ctx.moveTo(-.65,-.85)
  ctx.quadraticCurveTo(.18,-.56,.07,.16+k)
  ctx.quadraticCurveTo(-.03,-.56,-.65,-.85);ctx.fill()
  ctx.scale(1,hit.sign)
 }
 if(k<.4){
  ctx.globalAlpha=1-k/.4
  ctx.fillStyle=color
  ctx.beginPath();ctx.ellipse(0,0,.12,.22+k*.45,.52,0,Math.PI*2);ctx.fill()
 }
 ctx.globalAlpha=(1-k)**2
 ctx.strokeStyle=color;ctx.lineWidth=1.3/r;ctx.beginPath()
 for(let i=0;i<(light?4:9);i++){
  const theta=hit.seed+i*2.4,speed=.58+.34*Math.cos(i*7+hit.seed)
  const dx=Math.cos(theta)*speed+.32,dy=Math.sin(theta)*speed
  const l=k*1.42+.09
  ctx.moveTo(dx*l,dy*l+k*k*.52)
  ctx.lineTo(dx*(l+.16),dy*(l+.16)+k*k*.52)
 }
 ctx.stroke();ctx.restore()
 return true
}
