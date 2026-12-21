import {roadTypes,roadPlan,placeRoad} from './roads.js'
import {esc,ico} from './ui.js'

const types=Object.keys(roadTypes)
const costOf=cost=>Object.entries(cost).map(([k,v])=>v+' '+k).join(' · ')
const glyphs={
 earth:'<path d="M22 18l7 1m7 4h3m-17 8h4m4 8l6 1M14 45h3m24-1l4 2" stroke="#674428" stroke-width="2.6"/><path d="M28 10L20 49M36 10l8 39" stroke="#eec17e" stroke-width="3"/>',
 timber:'<path d="M22 15h20M20 20h24M17 26h30M14 33h36M11 41h42" stroke="#402815" stroke-width="2"/><path d="M21 18h21M19 23h26M16 29h32M13 36h38M10 44h44" stroke="#ebba70" stroke-width="1.8"/>',
 stone:'<path d="M22 16h20M19 23h26M16 31h32M12 40h40M32 9v7m-6 0v7m12-7v7m-6 0v8m-9 0l-2 9m20-9l2 9m-11 0v9" stroke="#42413e" stroke-width="2.4"/><path d="M22 18h20M19 25h26M16 33h32M12 42h40" stroke="#e8e4cf" stroke-width="1.6"/>'
}
export function pathIcon(type){
 const surface={earth:'#b48251',timber:'#b57536',stone:'#92908a'}[type]
 return '<svg class="roadGlyph" viewBox="0 0 64 58" aria-hidden="true"><path fill="#131b20" d="M1 52l19-43h24l19 43v4H1z"/><path fill="#748252" d="M1 51L19 9h26l18 42z"/><path fill="'+surface+'" stroke="#33251b" stroke-width="2" d="M8 50L23 9h18l15 41z"/>'+glyphs[type]+'<path d="M6 50L22 9h20l16 41z" fill="none" stroke="#fae2ad" stroke-width="1.5"/></svg>'
}
const choices=()=>types.map(key=>{
 const t=roadTypes[key]
 return '<button data-act="road-'+key+'" aria-label="'+esc(t.name+', '+costOf(t.rate)+' per metre, '+t.width+' metres wide')+'">'+pathIcon(key)+'<span><b>'+esc(t.name.split(' ')[0])+'</b><small>'+costOf(t.rate)+'/m</small></span></button>'
}).join('')
const bonus='<span>+20% speed · +30% in winter</span>'
export function roadCatalog(search,phone){
 if(search&&!('roads streets path earth timber stone paved '+types.map(k=>roadTypes[k].name).join(' ')).toLowerCase().includes(search))return ''
 return '<section class="roadList"><header><b>Roads</b>'+(!phone?'<kbd>R</kbd>':'')+bonus+'</header><div class="roadChoices">'+choices()+'</div></section>'
}

// Keep preview-only state outside the simulation. Only a confirmed segment is saved.
export function roadTools({s,p,ui,hud,phone,type,redraw,placed}){
 const bar=document.createElement('section')
 bar.className='roadTools'
 bar.setAttribute('aria-label','Road construction')
 bar.innerHTML='<header><b>Roads</b>'+bonus+'<span class="roadWidth"></span></header>'+
 '<div class="roadChoices">'+choices()+'</div>'+
 '<div class="roadControl"><button data-act="road-new">'+ico('target')+'New start</button>'+
 (phone?'<button data-act="road-build">Build</button>':'')+
 '<button data-act="cancel">Done '+ico('close')+'</button></div>'+
 '<div class="roadQuote" role="status"><span></span><b></b></div>'
 hud.append(bar)
 hud.classList.add('layingRoad')
 const find=q=>bar.querySelector(q),heading=find('.roadQuote span'),price=find('.roadQuote b'),build=find('[data-act="road-build"]'),clear=find('[data-act="road-new"]')
 let a=null,b=null,total=0
 function preview(){
   let plan=null
   if(a&&b)plan=roadPlan(s,p,type,a,b)
   const start=a||b
   ui.road=plan?{...plan,plan,kind:type,error:plan.issue}:start?{a:start,b:start,type,kind:type,width:roadTypes[type].width,error:'',issue:''}:null
   const desc=plan?(plan.issue|| (phone?'Tap Build to lay road':'Click to lay road')):!a?'Choose a start or drag a route':total?'Continue the road or choose Done':'Choose the end point'
   const tally=plan?plan.length.toFixed(1)+' m · '+costOf(plan.cost):total?total.toFixed(1)+' m built':phone?'2 m minimum':'R changes type · Esc exits'
   if(heading.textContent!==desc)heading.textContent=desc
   if(price.textContent!==tally)price.textContent=tally
   heading.classList.toggle('roadError',!!plan?.issue)
   clear.disabled=!a
   if(build)build.disabled=!plan||!!plan.issue
 }
 function change(kind){
   type=kind
   for(const k of types)find('[data-act="road-'+k+'"]').setAttribute('aria-pressed',String(k===type))
   find('.roadWidth').textContent=roadTypes[type].width+' m wide'
   preview();redraw()
 }
 function commit(){
   if(!a||!b)return
   const plan=roadPlan(s,p,type,a,b)
   if(plan.issue){preview();redraw();return}
   const issue=placeRoad(s,p,plan)
   if(issue){preview();redraw();return}
   total+=plan.length
   a=plan.b;b=null
   preview();placed()
 }
 function update(start,end){
   a=start;b=end
   preview();redraw()
 }
 change(type)
 return {
   snapshot:()=>({a,b}),
   restore:state=>update(state.a,state.b),
   hover:point=>update(a,point),
   drag:(origin,point)=>update(a||origin,point),
   choose(point,touch){
     if(!a){update(point,null);return}
     update(a,point)
     if(!touch)commit()
   },
   action(key){
     if(key==='build')commit()
     else if(key==='new')update(null,null)
     else if(key==='next')change(types[(types.indexOf(type)+1)%types.length])
     else if(types.includes(key))change(key)
   },
   refresh:preview,
   close(){bar.remove();hud.classList.remove('layingRoad');ui.road=null}
 }
}
