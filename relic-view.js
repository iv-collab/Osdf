import {legendDrawing,weaponTilt} from './legend-art.js'
import {art} from './treasure-art.js'

// Coordinates follow the weapon spine. Keep polish, chips and the elemental
// halo on the working end of the implement, independently of grip length.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const shadow='#201718',deep='#47301e',glint='#fff4c9'
const paint=c=>c[0]==='#'||c==='none'?c:'url(#@'+c+')'
const path=(d,c='none',s=shadow,w=1)=>'<path d="'+d+'" fill="'+paint(c)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"/>'
const line=(d,s=glint,w=1)=>path(d,'none',s,w)
const oval=(x,y,r,h,c,s=shadow,w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+paint(c)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"/>'
const group=(t,b)=>'<g transform="'+t+'">'+b+'</g>'
const mirrored=a=>a+group('scale(-1 1)',a)
const bolt=(x,y,r=3)=>oval(x,y,r,r,'dome',deep,.75)+oval(x-.3*r,y-.38*r,.28*r,.22*r,glint,'none')
const gem=(x,y,r)=>group('translate('+x+' '+y+') scale('+r/10+')',
  oval(0,0,10,12,'gold')+path('M0-10L7 0 0 10 -7 0Z','jewel')+path('M0-10L-7 0 0-2Z',glint,'none')+line('M0-2L7 0 0 9Z','#fffad5',.5))
const band=(y,r=10,h=4,c='gold')=>group('translate(0 '+y+') scale('+r/10+' '+h/4+')',
  path('M-10-2Q0-4 10-2V2Q0 4-10 2Z',c,shadow,.8)+line('M-9-1.6Q-2-3 5-2',glint,.65))
const gradient=(id,colors,a='x2="100%" y2="0%"')=>{
 const parts=colors.split(' ')
 return '<linearGradient id="@'+id+'" '+a+'>'+parts.map((c,i)=>'<stop offset="'+i/(parts.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>'
}
const defs=ec=>gradient('gold','64351e fbd37e fff2b3 d59242 945327 603517 a56632 feda84 783d24')+
 gradient('bronze','f9e3aa ca8949 754421 3a231a 8d4a20 c48238 ffdb94','x1="0%" y1="0%" x2="95%" y2="85%"')+
 gradient('edge','ffffff d0dae7 677387 c3d5e0 fdfdec 909fb4 414662 b7c4c6','x1="0%" x2="65%" y2="100%"')+
 gradient('steel','b2bfcc 5b616c 303544 abb5c2 686c7b 323036 606974','x1="0%" x2="75%" y2="100%"')+
 gradient('silver','22202b 747686 deeaf0 fffff4 838d9d 3e4152 9196a0 313542')+
 gradient('wood','23141d 9b5231 c07e3f 6e351d 48201b 24151a 9f6141')+
 gradient('wrap','211a1b 745440 a16b4a 5e382d 2b1919 130f12 4c2b21')+
 gradient('wine','570e10 d34229 921d1a 4f0e16 250f1a 6b1a1e')+
 gradient('jewel','9bfcff '+(ec||'3dc5e4')+' 121826','x2="20%" y2="100%"')+
 '<radialGradient id="@dome" cx="30%" cy="24%" r="80%"><stop stop-color="#fffdd5"/><stop offset=".37" stop-color="#e3ac60"/><stop offset=".8" stop-color="#70341a"/><stop offset="1" stop-color="#e49840"/></radialGradient>'+
 '<pattern id="@rings" patternUnits="userSpaceOnUse" width="8" height="9"><rect width="8" height="9" fill="#22202a"/>'+oval(4,3,3.8,2.7,'none','edge',1.45)+oval(0,7.5,3.8,2.7,'none','edge',1.45)+oval(8,7.5,3.8,2.7,'none','edge',1.45)+'</pattern>'

function grip(y,heavy=false){
 const h=heavy?15:11
 return path('M-9 '+y+'H9V161H-9Z','wood')+
 repeat(h,i=>group('translate(0 '+(151-i*6)+')',path('M-10-5L10-1V5L-10 1Z','wrap',shadow,.7)+line('M-9-4.3L3-2','#ca9173',.65)))+
 band(154,12)+band(159,12)+oval(0,169,13,10,'gold')+band(169,14,2,'bronze')+bolt(0,168,4)+band(179,6,3)+
 band(151-h*6,11)+band(146-h*6,11,2)
}
function blade(k){
 const short=['pugio','falx','stiletto'].includes(k),curve=k==='falx'||k==='dawn',point=k==='stiletto'
 const base=short?46:68
 const h=base+186
 const body=curve?'M-21 0Q-16-29 -22-55C-44-142 15-166 35-235C43-143 1-142 19-60L22 0Z':
 point?'M-14 0L-8-109 0-235 9-109 14 0Z':
 'M-24 0Q-15-72 -22-146L-20-177 0-249 20-177 22-146Q15-72 24 0Z'
 const mid=curve?'M0 0C11-116 -19-94 35-235C25-155 0-132 15-64L18 0Z':
 point?'M0 0V-235L6-109 11 0Z':'M0 0V-249L16-174Q9-58 18 0Z'
 const narrow=point?.55:1
 return grip(base-3)+group('translate(0 '+base+') scale('+(short?1.18:1)+' '+(h/249)+')',
  path(body,k==='dawn'?'bronze':'edge','#ffefd2',1.4)+path(mid,'steel','#cee1eb',.7)+
  (!point&&!curve?path('M-17 0Q-11-97-15-165L0-240V0Z','edge','steel',.75)+
  path('M0-173L5-109 2-38 0-26 -2-38 -5-109Z','silver','#68767f',.7)+line('M-17-174L-1-240M-18-149L-15-101','#ffffff',1.4):'')+
  group('scale('+narrow+' 1)',mirrored(
   path('M0 0L4-12Q20-21 17-44L12-32 12-51 8-38 0-60Z','bronze',deep,.6)+
   line('M3-6Q18-25 11-27Q7-29 8-22Q14-27 4-13M3-39L0-54','#ffe7a4',1.15)+
   line('M0-65L2-77 0-119','#815329',.8))))+
  group('translate(0 '+base+')',
   k==='gladius'?oval(0,4,36,13,'gold')+band(-6,37)+band(9,28,2)+mirrored(repeat(4,i=>bolt(12+i*5,1,1.9))):
   mirrored(path('M0-6Q17 2 38-6C51-17 36-22 34-13Q25-20 40-24C63-26 56 13 0 10Z','bronze')+line('M6 4Q48 4 46-17Q44-21 40-18','#ffdf97',1.6)+bolt(39,-14,3))+
   band(12,15,3)+band(17,12,2))+
  gem(0,base,12)+
  (short?group('translate(0 61) scale(1 0.9)',repeat(5,i=>band(5+i*4,11,3,'silver'))):'')
}
function haft(k){
 const spear=['pilum','hasta','pike'].includes(k),pilum=k==='pilum'
 const top=pilum?-137:-93
 const shaft=grip(top,true)+band(top+7)+band(top,11)+band(top+15,9,2)+
  repeat(4,i=>band(-65+i*30,9,1.5,'bronze'))+line('M-5-82V47','#cf9254',1)
 if(spear)return shaft+group('translate(0 '+(pilum?-92:-58)+') scale('+(pilum?.53:1)+' '+(pilum?.74:1)+')',
  path('M-11 0L-13-22 -27-13 -21-80 0-132 21-80 27-13 13-22 11 0Z','edge','#eafaff',1)+
  path('M0-130L18-80 23-22 8-45 0-18Z','steel','none')+path('M-6 0L0-120 6 0Z','silver')+
  mirrored(path('M0-18Q24-60 13-84L10-66 6-73 0-25Z','gold',deep,.7))+
  band(0,13)+gem(0,-14,8))
 if(k==='greataxe'||k==='axe')return shaft+group('translate(0-103)',mirrored(
  path('M0-30Q74-26 89-79C128-23 116 38 66 66Q85 13 0 11Z','edge','#fffcd9',1)+
  path('M0-27Q74-24 88-67C105-19 97 14 76 41Q72 10 0 9Z','steel')+
  line('M6-20Q75-19 87-54Q102 3 76 30Q66 3 5 2','bronze',4)+
  line('M13-17Q61-15 85-46Q95-5 75 24Q65 1 11-1M60-10C82-32 91-6 76 4Q59 7 70-12Q82-16 76-5','#ffdc91',1.5)+
  repeat(5,i=>bolt(18+i*9,-9-.4*i*i,2.5)))+
  path('M0-72L19-24 14 25 0 42 -14 25 -19-24Z','gold')+band(-30,19)+band(21,16)+gem(0,-6,16))
 if(k==='mace'||k==='greatmaul'||k==='hammer')return shaft+group('translate(0-119) scale('+(k==='mace'?.59:1)+' 1)',
  mirrored(path('M0-31L62-38 69-46 88-46 92-37V37L88 46 69 46 62 38 0 31Z','steel','#bacada',2)+
  path('M64-44H85V44H64Z','silver')+line('M60-38V38M12-24L54-30V30L12 24Z','bronze',5)+
  repeat(5,i=>bolt(74,-33+i*16.5,3.5))+gem(34,0,12))+
  band(-38,17,7)+band(38,17,7)+path('M0-62L17-27V27L0 55 -17 27V-27Z','gold')+gem(0,0,17))
 return shaft+group('translate(0-87)',mirrored(
  path('M0 24C95-25 23-59 46-91Q8-65 25-43Q48-18 7-11Z',k==='thorn'?'silver':'dome')+
  line('M3 11Q53-12 33-41Q21-63 40-82',glint,1.4)+
  repeat(5,i=>bolt(17+4*i,-2-5*i,2)))+
  (k==='thorn'?repeat(9,i=>group('rotate('+(i-4)*23+') scale(1 '+(1-i%2*.25)+')',
  path('M0 4L-11-54 0-102 11-54Z','jewel','#c9fbff',1)+path('M0-102L11-54 0-9Z','edge','none'))):
  oval(0,-43,26,26,'jewel','#ffe9b0',3)+oval(-8,-53,7,5,glint,'none')+
  path('M3-9C-24-20-48-49-21-76L-5-90 12-81 19-71 8-66 -9-71Q-39-48 5-19Z','dome')+
  gem(1,-78,5))+
  gem(0,-3,15)+band(22,14)+band(29,12,3))
}
function bow(){
 return line('M-51-164V164','#bc9e74',1.8)+
 group('rotate(-90)',mirrored(group('rotate(90)',
 path('M7 0C4-103 -84-126 -39-175C-95-145-12-97-23-33L-10 0Z','wood')+
 line('M0 0C-8-106-78-122-46-166','#cf923c',2)+
 path('M-44-92Q-15-69-22-21L6-23 -4-69 -12-52Q-16-75-44-92Z','gold')+
 gem(-11,-37,10)+band(-20,13)+band(-26,12))))+
 repeat(7,i=>band(-17+i*5,10,5,'wrap'))+band(17,12)
}
function armour(k){
 if(k==='scutum'||k==='aegis'||k==='shield'){
  const round=k!=='scutum',rim='M-105-141Q0-167 105-141V141Q0 167-105 141Z'
  return (round?oval(0,0,142,142,'bronze')+oval(0,0,125,125,'steel')+repeat(32,i=>group('rotate('+11.25*i+')',bolt(0,133,4))):
   path(rim,'gold')+group('scale(.924 .95)',path(rim,'wine'))+mirrored(repeat(11,i=>bolt(-94,-129+26*i,3.8))))+
   repeat(4,i=>group('scale('+(i%2?-1:1)+' '+(i<2?1:-1)+')',
     repeat(7,j=>group('translate('+(-j*2)+' '+(j*11)+')',path('M21-36Q51-28 85-80L76-60Q58-37 21-27Z','dome')))+
     path('M0-29L12-76 6-67 13-118 0-98Z','gold')))+
   oval(0,0,43,43,'bronze')+oval(0,0,32,32,'dome')+
   repeat(16,i=>group('rotate('+22.5*i+')',bolt(0,37,2.4)))+gem(0,0,16)
 }
 if(k==='galea'||k==='helm')return path('M-111-87C-73-204 73-204 111-87L67-60Q0-131-67-60Z','wine')+
  repeat(41,i=>group('rotate('+(-54+i*2.7)+' 0-24)',line('M0-157V-104','#b83720',2)))+
  oval(0,-29,89,71,'silver')+mirrored(
  path('M81-37L111 64 79 66 64 128 25 144 51 24 21 21 20-29Z','steel')+
  path('M84-28L96 63 75 58 60 124 31 137 57 21Z','edge')+
  path('M7-11L74-26 77 17 42 17 27 3 6 11Z','#1a1518')+
  path('M3-38L85-43 99-26 78-25 16 1 4-5Z','bronze')+
  line('M33 126L54 113 69 36','#f6dc95',4)+bolt(61,56,6)+bolt(77,-29,6))+
  path('M0-101Q-16-71-17-20L-9 58 0 73 9 58 17-20Q16-71 0-101Z','gold')+gem(0,-29,12)
 if(k==='manica')return repeat(10,i=>group('translate(0 '+(-126+i*27)+') scale('+(1-.045*i)+',1)',
  path('M-82-12Q0-38 82-12L77 22Q0 43-77 22Z',i===0||i===9?'gold':'silver')+
  line('M-76 17Q0 38 76 17','bronze',4)+mirrored(bolt(65,8,5))))+gem(0,-82,15)
 if(k==='hamata'||k==='mail')return mirrored(path('M0-128L65-134 134-108 163-15 110 3 93-23 96 127Q68 145 0 143Z','rings')+
  path('M94-115L71-87 67 19 89 92 61 101 40 15 43-105Z','wrap')+repeat(6,i=>bolt(56,-84+i*17,4))+
  path('M0 44L93 36V68L0 75Z','wine')+line('M0 47L91 40M0 72L91 65','gold',3))+
  oval(0,-122,49,26,'wrap','bronze',7)+oval(0,-125,45,19,'#110f13')+gem(0,57,20)
 return group('translate(-161 -161) scale(5.03)',art(k).replace('class="treasure-art"',''))
}
const hues={fire:'ff7622',frost:'7ceeff',storm:'339fff',poison:'aed43a',drain:'9960ff',spirit:'ffe059',blood:'ff1e4a'}
const stoneTints={immortal:'#ff4f17',immortalFrost:'#38c5ff',immortalRose:'#ff69ad'}
let seq=0
export function showRelic(container,item,animation=''){
 const k=item.key,stone=stoneTints[k],e=stone?null:hues[item.element],tint=stone||'#'+(e||'ffce79')
 const edged=['starfang','sabre','gladius','pugio','stiletto','falx','dawn','blade'].includes(k)
 const long=['hatchet','flail','halberd','warpick','wildfire','bellhammer','frostspine','staff','thorn','mace','greataxe','greatmaul','pilum','hasta','axe','hammer','pike'].includes(k)
 const arch=['nightbloom','arbalest','warbow','bow'].includes(k)
 const charge=Math.max(.25,Math.min(1,Number(item.conversion)||.25))
 const angle=weaponTilt[k]||(edged?36:long?(k==='greataxe'||k==='greatmaul'?22:32):arch?29:0)
 const shape=legendDrawing(k,true)||(edged?blade(k):long?haft(k):arch?bow():armour(k))
 const id='rv'+(++seq)+'-'
 const frame=document.createElement('div')
 frame.style.cssText='position:relative;width:100%;height:100%;isolation:isolate;pointer-events:none;overflow:hidden'
 frame.setAttribute('aria-hidden','true')
 frame.innerHTML=('<svg style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(3px 7px 5px #000b)" xmlns="http://www.w3.org/2000/svg" viewBox="-180 -180 360 360" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs(e)+
  '<linearGradient id="@tint" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="'+tint+'" stop-opacity="'+(.27+.6*charge)+'" /><stop offset="'+(long?.31:.61)+'" stop-color="'+tint+'" stop-opacity="0"/></linearGradient>'+
  '<linearGradient id="@polish" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-30" y2="30"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".46" stop-color="#fff7d9" stop-opacity=".33"/><stop offset=".51" stop-color="#fff" stop-opacity=".93"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
  '<g id="@metal">'+shape+'</g><mask maskUnits="userSpaceOnUse" mask-type="alpha" x="-185" y="-190" width="370" height="380" id="@mask"><use href="#@metal"/></mask></defs><g transform="rotate('+angle+')"><use href="#@metal"/><g mask="url(#@mask)" style="mix-blend-mode:screen">'+(e?'<rect x="-175" y="-187" width="350" height="370" fill="url(#@tint)"/>':'')+
  '<rect x="-180" y="-230" width="360" height="460" fill="url(#@polish)"/></g></g></svg><canvas style="position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:screen"></canvas>').replaceAll('@',id)
 container.replaceChildren(frame)
 const canvas=frame.querySelector('canvas'),ctx=canvas.getContext('2d')
 if(long||k==='galea')for(const el of frame.children)el.style.transform='scale('+(['greataxe','axe','greatmaul','hammer','thorn'].includes(k)?.866:.93)+')'
 const sheen=frame.querySelector('#'+id+'polish')
 const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let last=-100,raf,live=true
 function render(now){
  if(!live)return
  if(!reduced)raf=requestAnimationFrame(render)
  if(now-last<30||document.hidden)return
  last=now
  const w=frame.clientWidth,h=frame.clientHeight
  if(!w||!h)return
  const dpr=Math.min(2,window.devicePixelRatio||1)
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  }
  ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
  const t=(now-start)/1000,p=Math.min(1,t/1.03),craft=animation&&p<1
  const y=craft?155-p*336:((t+1.4)%5)*206-722
  sheen.setAttribute('gradientTransform','translate(0 '+y+') rotate(-19)')
  const scale=Math.min(canvas.width,canvas.height)/360
  ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(scale,scale);ctx.rotate(angle*Math.PI/180)
  function glow(x,y,r,c,a){
   const g=ctx.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,c);g.addColorStop(1,c+'00')
   ctx.globalAlpha=Math.max(0,Math.min(a,1));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  ctx.globalCompositeOperation='lighter'
  if(stone){
   const pulse=.5+.5*Math.sin(t*3.8)
   // Each stone carries its own light, reflected independently by its facets.
   if(k==='immortal'){
    glow(-3,0,61,'#ff1906',.18+.16*pulse)
    for(let i=0;i<32;i++){
     const v=(i*.618+t*(.45+.19*(i%3)))%1,side=i%2?1:-1
     const x=side*(39+73*Math.abs(Math.sin(i*3.78))+13*Math.sin(v*8+i))
     const y=95-237*v+28*Math.sin(i*.72),a=Math.sin(v*Math.PI)**2
     glow(x,y,7+i%8,i%3?'#ed2812':'#ffb328',a*.7)
     ctx.globalAlpha=a;ctx.strokeStyle=i%4?'#ff8b21':'#fff8cb';ctx.lineWidth=1+i%3*.42
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2*Math.cos(v*8+i),y+3+i%7);ctx.stroke()
    }
   }else if(k==='immortalFrost'){
    glow(-5,-6,57,'#036dff',.31+.3*pulse)
    // An arc leaps between the crack in the middle and a changing outer tip.
    for(let j=0;j<3;j++){
     const phase=t*2.39+j*.332,amp=Math.sin(phase*Math.PI)**8
     if(amp<.02)continue
     const n=Math.floor(phase)*5+j,side=n%2?1:-1
     const x0=side===1?45:-24,y0=side===1?-24:6
     const x1=side*(113+24*Math.sin(n)),y1=124*Math.cos(n*4.3)
     ctx.beginPath();ctx.moveTo(x0,y0)
     for(let i=1;i<=13;i++){
      const q=i/13,m=18*Math.sin(q*Math.PI),a=Math.floor(t*11)+i*21.6
      ctx.lineTo(x0+(x1-x0)*q+Math.cos(a*4.1)*m,y0+(y1-y0)*q+Math.sin(a)*m)
     }
     for(const [w,c,a] of [[6,'#005aff',.46],[2.5,'#36cdff',.8],[1.2,'#eeffff',1]]){
      ctx.strokeStyle=c;ctx.globalAlpha=amp*a;ctx.lineWidth=w;ctx.stroke()
     }
     glow(x1,y1,23,tint,amp*.52)
    }
   }else{
    glow(0,5,71,'#ff328e',.43+.32*pulse)
    for(let i=0;i<13;i++){
     const a=t*.47+i*2.4,x=123*Math.sin(a),cy=102*Math.cos(a)
     const flicker=(.5+.5*Math.cos(t*3.3+i*8))**5
     if(flicker<.05)continue
     glow(x,cy,17,'#ff9bdf',flicker*.75)
     ctx.globalAlpha=flicker;ctx.strokeStyle='#ffefff';ctx.lineWidth=1.5
     ctx.beginPath();ctx.moveTo(x-5,cy);ctx.lineTo(x+5,cy);ctx.moveTo(x,cy-9);ctx.lineTo(x,cy+9);ctx.stroke()
    }
   }
  }
  if(e){
   const power=.12+charge*.33
   for(let i=0;i<8;i++)glow(Math.sin(i*.65+t*3)*6,-145+i*(long?9:24),46+Math.sin(t*5+i)*8,tint,power*.71)
   if(item.element==='storm'){
    for(let b=0;b<(charge>.5?2:1);b++){
     ctx.beginPath()
     for(let i=0;i<21;i++){
      const a=i/20,off=Math.sin(i*1.7+Math.floor(t*13))*8+30*Math.cos(4*a+t*7+b*3.14)
      ctx.lineTo(off*Math.sin(a*Math.PI),-156+a*(long?90:192))
     }
     ctx.globalAlpha=(.4+charge*.6)*(.62+.36*Math.sin(7*t+b*3))
     ctx.shadowBlur=6;ctx.shadowColor=tint;ctx.lineWidth=2;ctx.strokeStyle=tint;ctx.stroke()
     ctx.lineWidth=.9;ctx.strokeStyle='#e3faff';ctx.stroke();ctx.shadowBlur=0
    }
   }else if(item.element==='fire'){
    for(let i=0;i<10+charge*20;i++){
     const a=(i*.2481+t*(.73+.15*(i%4)))%1,x=Math.sin(i*2.347)*17-27*a,fy=-28-(long?56:0)-i%9*(long?5:12)-34*a
     ctx.globalAlpha=Math.sin(a*Math.PI)**2*(.22+.46*charge)
     ctx.fillStyle=i%4?'#fb4811':'#ffb416'
     ctx.beginPath();ctx.moveTo(x,fy);ctx.quadraticCurveTo(x-16,fy-12,x-8,fy-34);ctx.quadraticCurveTo(x+7,fy-9,x,fy);ctx.fill()
    }
   }else if(item.element==='frost'||item.element==='poison'){
    for(let i=0;i<18;i++){
     const a=(i*.481+t*.4)%1,x=Math.sin(i*7.7+t*.74)*26-19*a,fy=-22-(long?64:0)-i%7*(long?5:17)-50*a
     glow(x,fy,10+26*a,tint,Math.sin(a*Math.PI)**2*(.09+.19*charge))
     if(item.element==='poison'){
      ctx.globalAlpha=Math.sin(a*Math.PI)**2*.54;ctx.strokeStyle=tint
      ctx.beginPath();ctx.arc(x,fy,.5+(i%4),0,Math.PI*2);ctx.stroke()
     }
    }
   }else{
    for(let i=0;i<3;i++){
     ctx.strokeStyle=tint;ctx.lineWidth=1+i*.36
     ctx.beginPath()
     for(let j=0;j<=32;j++){
      const a=j/32,b=i*2.08+a*5+t*(item.element==='blood'?-3:3)
      ctx.lineTo(27*Math.sin(a*Math.PI)*Math.cos(b),-164+a*(long?95:193)+Math.sin(b)*8)
     }
     ctx.globalAlpha=power*(.77+.22*Math.sin(t*7+i));ctx.stroke()
    }
   }
  }
  for(let i=0;i<(e?16+charge*32:41);i++){
   const a=(i*.618+t*(i%3+1)*.14)%1,n=Math.sin(i*90.4)
   const x=n*(e?40:126)+Math.cos(a*4+i)*11
   const oy=e?-60+Math.sin(i*2.7)*(long?42:90):120*Math.sin(i*3.5)
   const alpha=Math.sin(a*Math.PI)**2*(e?1:.52)
   const v=oy-90*a,r=.8+(i%3)*.29
   glow(x,v,r*3.1,tint,.66*alpha);ctx.globalAlpha=alpha;ctx.fillStyle=tint;ctx.fillRect(x,v,r,r)
  }
  if(craft){
   const a=Math.sin(p*Math.PI)
   if(animation==='convert'){
    for(let i=0;i<4;i++){
     ctx.beginPath();ctx.ellipse(0,y+i*7,60+i*6,12+i*4,.07,0,Math.PI*2)
     ctx.strokeStyle=tint;ctx.globalAlpha=a*(1-i*.22);ctx.lineWidth=2;ctx.stroke()
    }
   }else{
    for(let i=0;i<60;i++){
     const life=(i*.62+t*2.8)%1
     ctx.globalAlpha=(1-life)*a;ctx.strokeStyle=i%2?'#ff8b1b':'#ffdc72'
     ctx.beginPath();ctx.moveTo(5+100*life*Math.cos(i),y+90*life*(1+Math.sin(i)))
     ctx.lineTo(5+(100*life+14)*Math.cos(i),y+(90*life+15)*(1+Math.sin(i)));ctx.stroke()
    }
   }
   glow(0,y,93,tint,a);glow(0,y,39,'#fffada',a)
  }
  const blink=Math.pow(.5+.5*Math.cos(t*2.95),12)
  const x=stone?-14:edged?-14:long?0:30,gy=stone?4:edged?-91:long?-104:-64
  glow(x,gy,17,'#ffffee',blink*.77)
  ctx.globalAlpha=blink*.83;ctx.fillStyle='#fff9df'
  ctx.beginPath();ctx.moveTo(x,gy-19);ctx.lineTo(x+1.4,gy-1.6);ctx.lineTo(x+12,gy);ctx.lineTo(x+1.4,gy+1.6);ctx.lineTo(x,gy+19);ctx.lineTo(x-1.4,gy+1.6);ctx.lineTo(x-12,gy);ctx.lineTo(x-1.4,gy-1.6);ctx.fill()
 }
 render(start)
 return ()=>{live=false;cancelAnimationFrame(raf);frame.remove()}
}
