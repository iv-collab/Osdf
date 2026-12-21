// Procedural finish for the building atlas. All the textures share a packed
// UV layout so the same paint also works in the CPU sprite rasterizer.
export function layStone(g,s,rand,c,kind){
 const brick=kind===2,paved=kind===7,rough=kind===10
 const rows=rough?9:brick?18:paved?14:13,step=s/rows
 const mortar=brick?184:paved?97:rough?85:121
 g.fillStyle=c(mortar);g.fillRect(0,0,s,s)
 function line(a,b,v,width,alpha){
  g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c(v,alpha);g.lineWidth=width;g.stroke()
 }
 for(let j=0;j<rows;j++){
  const y=j*step,w0=step*(rough?1.52:brick?2.45:paved?1.35:2.05)
  for(let x=rand()*w0-w0;x<s;){
   const w=w0*(brick?.92+.16*rand():.74+.52*rand())
   const t=brick?1.36:rough?2.24:1.04,H=step-2*t
   const shade=(rough?162:paved?172:brick?173:189)+rand()*(rough?85:brick?75:57)
   const cut=()=>.4+rand()*(rough?6.7:brick?1.6:3.3),tint=rand()
   const left=x+t,right=x+w-t,top=y+t,bottom=top+H
   const pts=[[left+cut(),top],[right-cut(),top],[right,top+cut()],[right,bottom-cut()],[right-cut(),bottom],[left+cut(),bottom],[left,bottom-cut()],[left,top+cut()]]
   g.save();g.beginPath();for(let p of pts)g.lineTo(...p);g.closePath();g.clip()
   const rgb=tint<.17?[.9,.968,1]:tint<.36?[1,.957,.869]:tint<.47?[.97,1,.958]:[1,.996,.966]
   g.fillStyle='rgb('+rgb.map(v=>Math.round(v*shade)).join(',')+')'
   g.fillRect(x,y,w,step)
   const grad=g.createLinearGradient(x,y,x+2,y+step)
   grad.addColorStop(0,c(251,.44));grad.addColorStop(.24,c(246,.067))
   grad.addColorStop(.76,c(110,.03));grad.addColorStop(1,c(42,.42))
   g.fillStyle=grad;g.fillRect(x,y,w,step)
   for(let i=0;i<8;i++){
    const bright=i===0||i>4
    line(pts[i],pts[(i+1)%8],bright?255:45,2+rand()*3,bright?.69:.29)
   }
   for(let i=0;i<(rough?11:5);i++){
    const X=x+rand()*w,Y=y+rand()*step
    line([X,Y],[X+1+rand()*H*.19,Y+1-rand()*3],i%2?70:254,.8+rand()*2.2,.31)
   }
   if(!brick&&rand()<.21){
    let X=x+w*rand(),Y=y
    for(let i=0;i<5;i++){
     let X1=X+(rand()-.48)*11,Y1=Y+rand()*.28*H
     line([X,Y],[X1,Y1],66,1.31,.45);line([X-1,Y],[X1-1,Y1],255,.9,.42)
     X=X1;Y=Y1
    }
   }
   g.restore();x+=w
  }
 }
}

// Rows of barrel tiles. The dark gap between successive courses and the
// two curved edges of each lip remain visible at medium mipmap levels.
export function layClay(g,s,rand,c){
 const n=14,w=s/n,h=s/11
 g.fillStyle=c(89);g.fillRect(0,0,s,s)
 for(let row=10;row>=-1;row--)for(let i=0;i<n;i++){
  const x=i*w,y=row*h,tone=rand(),drop=rand()*2.4
  const rgb=tone<.15?[1,.9,.83]:tone<.29?[1,.96,.8]:tone<.42?[.87,.91,.98]:[1,.98,.95]
  const pigment=179+rand()*66
  g.save();g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y)
  g.lineTo(x+w,y+h*1.04+drop);g.bezierCurveTo(x+.79*w,y+1.23*h,x+.61*w,y+1.23*h,x+.43*w,y+1.09*h+drop)
  g.quadraticCurveTo(x+w*.23,y+h*1.16+drop,x,y+h*1.04);g.closePath()
  g.fillStyle='rgb('+rgb.map(v=>Math.round(v*pigment)).join(',')+')';g.fill()
  g.strokeStyle=c(29,.72);g.lineWidth=1.6;g.stroke();g.clip()
  const gr=g.createLinearGradient(x,0,x+w,0)
  ;[[0,26,.42],[.12,59,.16],[.27,255,.18],[.4,22,.58],[.49,88,.23],[.62,255,.61],[.78,229,.13],[.93,49,.46],[1,30,.66]].forEach(([p,v,a])=>gr.addColorStop(p,c(v,a)))
  g.fillStyle=gr;g.fillRect(x,y,w,h*1.31)
  const lip=g.createLinearGradient(0,y,0,y+h*1.26)
  lip.addColorStop(.07,c(24,.54));lip.addColorStop(.35,c(39,.01));lip.addColorStop(.76,c(255,.028))
  lip.addColorStop(.83,c(253,.35));lip.addColorStop(.87,c(58,.19));lip.addColorStop(1,c(25,.68))
  g.fillStyle=lip;g.fillRect(x,y,w,h*1.3);g.restore()
 }
}
