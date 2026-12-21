import {hostile} from './alliance.js'
// Keep the diplomatic colors distinct from red enemy pips. The city cloth
// stays its own color when its company enters our service.
export function townTint(s,id){
 const p=s.players[id]
 if(hostile(s,0,id))return '#ff805b'
 if(p?.contract?.employer===0)return '#91ebae'
 return p?.wood?'#ffcd70':'#78e0d2'
}
export function charterMark(ctx,s,keep,point,unit,focus){
 const p=s.players[keep.team]
 if(!p||p.dead||keep.hp<=0)return
 const war=hostile(s,0,p.id),employed=!war&&p.contract?.employer===0
 const accent=townTint(s,p.id),gold=focus?'#ffeba0':'#d7ae65'
 const x=Math.round(point.x),y=Math.max(26*unit,Math.round(point.y)-22*unit)
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(unit,unit)
 ctx.font='700 14px "Alegreya Sans", Georgia, serif'
 const W=Math.ceil(ctx.measureText(p.name).width*.5)+24
 const plate=[[0,6],[-5,1],[-W+6,1],[-W-1,-6],[-W-1,-17],[-W+5,-22],[W-5,-22],[W+1,-17],[W+1,-6],[W-6,1],[5,1]]
 function path(points){
  ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.closePath()
 }
 ctx.lineJoin='round';ctx.lineCap='round'
 const shade=ctx.createLinearGradient(0,-22,0,1)
 shade.addColorStop(0,focus?'#73502f':'#373631');shade.addColorStop(.35,focus?'#472e13':'#202324');shade.addColorStop(1,'#0e1114')
 path(plate)
 ctx.fillStyle=shade
 ctx.strokeStyle='#211607';ctx.lineWidth=3.2;ctx.stroke()
 ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=1.1;ctx.stroke()
 ctx.fillStyle=accent
 path([[0,4],[-3,0],[0,-3],[3,0]]);ctx.fill()
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillStyle=focus?'#fff5ce':'#f9e9c7'
 ctx.fillText(p.name,9,-10)
 ctx.translate(-W+13,-10)
 ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2)
 ctx.fillStyle=war?'#772e27':employed?'#155237':p.wood?'#68411e':'#18484a';ctx.fill()
 ctx.strokeStyle=accent;ctx.lineWidth=1;ctx.stroke()
 ctx.strokeStyle='#ffe2a2';ctx.fillStyle=accent
 function line(...points){ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);ctx.stroke()}
 if(war){
  ctx.lineWidth=1.55
  for(const d of [-1,1]){
   line([-d*4.6,4.6],[d*4.4,-4.4]);line([-d*1.1,4.5],[-d*4.5,1.1])
  }
 }else if(employed){
  path([[-5,-4],[0,-5.7],[5,-4],[4,2],[0,6],[-4,2]]);ctx.fill()
  ctx.strokeStyle='#164930';ctx.lineWidth=1.44;line([-2.3,-1],[-.5,1],[2.5,-2])
 }else{
  line([-5,-3],[5,-3]);line([0,-5],[0,4]);line([-2.4,4],[2.4,4])
  for(const x of [-4,4]){
   line([x-2,1],[x,-3],[x+2,1])
   ctx.beginPath();ctx.arc(x,1,2.1,0,Math.PI);ctx.fill()
  }
 }
 ctx.restore()
 return {keep,x,y:y-10*unit,rx:(W+3)*unit,ry:15*unit}
}
