import {items,rank,ranks,rankSteps,clamp} from './world.js'

// A named hero starts with a star. Reaching the rank named "Hero" does not
// change a regular soldier's insignia or grant a named hero's abilities.
export function canRank(u){
 if(u?.kind!=='u'||!(u.hp>0)||u.dead||u.gone||u.hidden||u.embarked||u.royal)return false
 const i=items[u.def]
 return !!(i&&!i.civ&&!i.ship&&!i.siege&&i.n!=='Sovereign'&&(u.atk??parseFloat(i.m?.Attack))>0)
}
export function rankHint(u){
 if(!canRank(u))return ''
 const tier=rank(u),remaining=rankSteps[tier+1]-(u.kills||0)
 const marks=u.hero?(tier+1)+'/6 stars':tier+'/5 chevrons'
 const next=tier===ranks.length-1?'Maximum rank':remaining+(remaining===1?' kill':' kills')+' to '+ranks[tier+1].n
 return ranks[tier].n+' · '+marks+' · '+next
}

// Both the field and the unit sheet use the same silhouettes and bevels. One
// 14 px cell leaves a narrow gap around every point, even when shrunk to fit.
const star={
 face:'M7 1 8.86 4.85 13.15 5.41 10 8.37 10.77 12.62 7 10.53 3.23 12.62 4 8.37 .85 5.41 5.14 4.85Z',
 light:'M7 1 7 7 .85 5.41 5.14 4.85Z M7 7 8.86 4.85 13.15 5.41Z M7 7 7 10.53 3.23 12.62Z',
 shade:'M7 7 10 8.37 10.77 12.62 7 10.53Z M7 7 7 1 8.86 4.85Z M.85 5.41 7 7 4 8.37Z'
}
const arrow={
 face:'M1 7 7 1.5 13 7 13 12.5 7 7.5 1 12.5Z',
 light:'M1 7 7 1.5 13 7 13 8.8 7 3.85 1 8.8Z',
 shade:'M7 3.85 13 8.8 13 12.5 7 7.5Z'
}
const bronze={face:'#ffd04c',light:'#fff8b6',shade:'#ed8e20'}
const steel={face:'#c2ebff',light:'#ffffff',shade:'#6bb6e8'}
const crimson={face:'#ffad88',light:'#fff3d4',shade:'#f06c4e'}
const dark='#0c1522',ghost='#85929f'
export function rankBadge(u){
 const hint=rankHint(u)
 if(!hint)return ''
 const shape=u.hero?star:arrow,palette=u.hero?bronze:steel
 const total=u.hero?6:5,earned=rank(u)+(u.hero?1:0),width=total*14
 let cells=''
 for(let i=0;i<total;i++){
  const lit=i<earned
  cells+='<g transform="translate('+14*i+' 0)" stroke-linejoin="round">'+
   '<path d="'+shape.face+'" stroke="'+(lit?dark:ghost)+'" stroke-width="'+(lit?1.5:1.15)+'" fill="'+(lit?palette.face:dark)+'"/>'+
   (lit?'<path d="'+shape.light+'" fill="'+palette.light+'"/><path d="'+shape.shade+'" fill="'+palette.shade+'"/>':'')+'</g>'
 }
 return '<svg class="battleRank" role="img" aria-label="'+hint+'" width="'+width+'" height="14" viewBox="0 0 '+width+' 14" xmlns="http://www.w3.org/2000/svg"><title>'+hint+'</title>'+cells+'</svg>'
}

// Bitmap strips are shared across soldiers. Ordinary frames need one blit
// per visible mark, no text measurement, shape construction or per-unit DOM.
const strips=new Map()
function strip(hero,count,full,enemy,valor,fold){
 const key=count+(hero?8:0)+(full?16:0)+(enemy?32:0)+(valor?64:0)+(fold?128:0)
 let sheet=strips.get(key)
 if(sheet)return sheet
 const slots=full?(hero?6:5):Math.max(1,count),cols=fold?Math.ceil(slots/2):slots,w=14*cols+6,h=fold?34:20
 sheet=document.createElement('canvas')
 sheet.width=w*3;sheet.height=h*3
 const g=sheet.getContext('2d')
 g.scale(3,3)
 g.lineJoin='round'
 if(slots>1){
  g.beginPath();g.moveTo(0,h/2)
  for(const [x,y] of [[4,1],[w-4,1],[w,h/2],[w-4,h-1],[4,h-1]])g.lineTo(x,y)
  g.closePath()
  g.fillStyle='#07121ee8';g.fill()
  g.lineWidth=1.25;g.strokeStyle=enemy?'#d35039':hero?'#c8953e':'#758fa2';g.stroke()
 }
 const tone=hero?bronze:enemy?crimson:steel,shape=hero?star:arrow
 const face=new Path2D(shape.face),high=new Path2D(shape.light),low=new Path2D(shape.shade)
 g.translate(3,3)
 for(let j=0;j<slots;j++,g.translate(14,0)){
  if(fold&&j===cols)g.translate(-7*slots,14)
  const lit=j<count
  g.strokeStyle=lit&&enemy?'#6a160f':dark;g.lineWidth=slots===1?4:1.8;g.stroke(face)
  g.fillStyle=lit?tone.face:dark;g.fill(face)
  if(lit){
   g.fillStyle=valor?'#fffffd':tone.light;g.fill(high)
   g.fillStyle=valor?'#ffe989':tone.shade;g.fill(low)
  }else{
   g.lineWidth=slots===1?1.85:1.35
   g.strokeStyle=slots===1?(enemy?'#ff9b80':'#c0d8e6'):ghost;g.stroke(face)
  }
 }
 strips.set(key,sheet)
 return sheet
}

export function rankLayer(){
 // Reuse marker records. Start with one row and fold it in two only where
 // neighbours would overlap. A hovered unit always gets a full-size row.
 const lanes=[[],[],[],[],[]],pool=[],visible=[],bands=[]
 let used=0
 function add(u,head,bars,selected,hover){
  const hero=!!u.hero,count=rank(u)+(hero?1:0)
  const lane=hover?4:selected?3:hero?2:count?1:0
  const p=pool[used]??(pool[used]={})
  used++
  // Health starts 11 px above the head. Horse / upgrade bars add 7 px each.
  p.x=head.x;p.y=head.y-(bars?6+7*bars:2)
  p.u=u;p.count=count;p.gap=Infinity
  visible.push(p);lanes[lane].push(p)
 }
 function paint(ctx,scale,t,width,height){
  if(!used)return
  const base=clamp(5.3+scale*.122,7,13)
  // Scan left to right. Only the nearest previous marker in each of the
  // adjacent height bands can constrain this one, even for large armies.
  visible.sort((a,b)=>a.x-b.x)
  for(const p of visible){
   if(p.y<=0||p.y>height+30)continue
   const band=Math.floor(p.y/16)
   for(let j=Math.max(0,band-1);j<=band+1;j++){
    const q=bands[j]
    if(!q||Math.abs(q.y-p.y)>18)continue
    const gap=p.x-q.x
    p.gap=Math.min(p.gap,gap);q.gap=Math.min(q.gap,gap)
   }
   bands[band]=p
  }
  visible.length=bands.length=used=0
  ctx.save()
  ctx.imageSmoothingEnabled=true
  // Draw recruits first and the hovered soldier last.
  for(let lane=0;lane<lanes.length;lane++){
   const queue=lanes[lane]
   for(const p of queue){
    const {x,y,u,count}=p
    p.u=null
    if(x< -65||x>width+65||y<=0||y>height+30)continue
    const hero=!!u.hero,full=lane>=3
    const slots=full?(hero?6:5):Math.max(1,count)
    let size=base+(hero?1.8:0)+(slots===1?2:0)+(full?1.8:0)
    const gap=lane===4?Infinity:p.gap
    const fold=slots>=4&&gap<(slots+.43)*size*.87
    const sheet=strip(hero,count,full,!!u.team,hero&&u.valor>t,fold)
    size=Math.min(size,fold?8.5:Infinity,Math.max(6.3,(gap-2)*42/sheet.width))
    const w=Math.round(sheet.width*size/42),h=Math.round(sheet.height*size/42)
    ctx.drawImage(sheet,Math.round(x-w/2),Math.round(y-h),w,h)
   }
   queue.length=0
  }
  ctx.restore()
 }
 return {add,paint}
}
