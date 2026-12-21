import {formations,spacing,facing,arm,localSlots,arrange,centre} from './formations.js'
import {button,esc,ico} from './ui.js'
import {items} from './world.js'
const roles={
 spear:['Infantry','spear','#ffe8a6'],bow:['Archers','ranger','#9bd7a4'],horse:['Cavalry','knight','#acd9ff'],
 engine:['Siege','outpost','#e8a799'],support:['Support','hero','#dfc6f7'],ship:['Fleet','raven-ship','#b8e4ea']
}
const samples={
 spear:[10,5,0],horse:[4,3,8],bow:[3,12,0],mixed:[7,4,4]
}
function example(type){
 return samples[type].flatMap((n,i)=>Array.from({length:n},(_,j)=>({arm:['spear','bow','horse'][i],x:j,z:1})))
}
function sign(name){
 const pts=localSlots(name,12),x=Math.max(...pts.map(v=>Math.abs(v[0]))),y=Math.max(...pts.map(v=>Math.abs(v[1]))),k=Math.min(9,24/x,14/y)
 return '<svg viewBox="-28 -18 56 36" aria-hidden="true">'+pts.map(([x,y])=>'<circle cx="'+x*k+'" cy="'+y*k+'" r="1.94" fill="currentColor"/>').join('')+'</svg>'
}
export function emblemFor(name){return '<i class="fBadge">'+sign(name)+'</i>'}
const key=(a,title,selected=false)=>'<button data-act="'+a+'" aria-pressed="'+selected+'" class="ft'+(selected?' picked':'')+'">'+title+'</button>'
function field(config,group){
 const c=centre(group),pts=arrange(config,group,{x:c.x,z:c.z-10})
 const max=(i)=>Math.max(1,...pts.map(p=>Math.abs(p[i])))
 const scale=Math.min(36,289/max(0),100/max(1))
 const counts={},pieces=group.map((u,j)=>{
  const role=arm(u),i=items[u.def]
  counts[role]=(counts[role]||0)+1
  const [name,pic,color]=roles[role]
  const [x,y]=pts[j],size=Math.min(68,Math.max(13,scale*1.63)),sprite=u.viking?'raven-'+u.viking:u.riding?'knight':i?.artKey||pic
  return {x:320+x*scale,y:147+y*scale,size,sprite,color,label:i?.title||name}
 }).sort((a,b)=>a.y-b.y)
 const army=pieces.map(({x,y,size,sprite,color,label})=>'<div class="ftPiece" style="left:'+x/6.4+'%;top:'+y/2.7+'%;width:'+size/6.4+'%;color:'+color+'" title="'+esc(label)+'"><i class="ftFigure '+sprite+'"></i></div>').join('')
 const legend=Object.entries(counts).map(([k,n])=>'<span style="color:'+roles[k][2]+'">'+n+' '+roles[k][0]+'</span>').join('')
 return '<div class="ftField" role="img" aria-label="Formation preview with '+group.length+' troops"><div class="ftCompass" style="transform:rotate('+Math.max(0,config.facing-1)*45+'deg)">↑</div>'+army+'</div><div class="ftLegend">'+legend+'</div>'
}
export function tactician(cfg,selection){
 const [name,copy,type]=formations.find(([name])=>name===cfg.formation)||formations[0]
 const own=selection.length>1&&!cfg.sample
 const opts=formations.map(([f],i)=>key('ftype-'+i,sign(f)+f,f===name)).join('')
 return '<section class="rPanel ftPanel" role="dialog" aria-label="Army formations">'+
 '<header>'+emblemFor(name)+'<div><small>Field orders &nbsp; / &nbsp; '+(selection.length||'None')+' selected</small><h2>Formations</h2></div>'+button('cancel',ico('close'),'rClose','Close without changing formation')+'</header>'+
 '<div class="rScroll"><div class="ftGrid"><nav class="ftLayout" aria-label="Choose formation">'+opts+'</nav><article>'+
 '<div class="ftBar"><h3>'+name+'</h3>'+(selection.length>1?key('fsample',own?'View example':'Use selection'):'')+'<span>'+(own?'Your troops':'Sample army')+'</span></div>'+
 field(cfg,own?selection:example(type))+'<p>'+copy+'</p></article></div>'+
 '<div class="ftTools"><div><b>Spacing</b>'+spacing.map((t,i)=>key('fspace-'+i,t,cfg.spacing===i)).join('')+'</div>'+
 '<div><b>Facing</b>'+key('fface-left','↶')+key('fface-auto',cfg.facing?facing[cfg.facing]:'Travel',!cfg.facing)+key('fface-right','↷')+'</div></div>'+
 '<div class="ftNote">Travel turns the front toward your destination. Use the arrows to fix a compass direction. Select the direction to reset it.</div></div>'+
 '<footer>'+button('cancel','Cancel','rAction')+(selection.length>1?button('fapply-here',ico('target')+'Form here','rAction'):'')+button('fapply-move',ico('banner')+'Use on move','rAction ftCommit')+'</footer></section>'
}
