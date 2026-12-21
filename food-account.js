import {button,ico,timeStr} from './ui.js'
import {rations,foodClass,unitFood} from './food.js'

const signed=x=>(x>=0?'+':'−')+Math.abs(x).toFixed(2)
function summary(s,p){
 const b=p.food
 if(!b)return ''
 const {net,gross,demand,starving}=b
 const range=net<0?Math.ceil(p.stock.food/-net):0
 const condition=starving?'Starvation · '+b.seconds+' s':net>=0?'Stores stable':range>=3600?'Over 1 h in store':'About '+timeStr(range)+' left'
 const warning=starving?'Units lose 0.5% of maximum health each second. '+(s.cfg.starveLeaders?'Heroes and kings can die too.':'Heroes and kings survive at 1 HP.'):''
 return '<div class="foodTitle">'+ico('bread')+'<b>Food per second</b><strong>'+condition+'</strong></div>'+
  '<div class="foodRates"><span>Produced <b>'+gross.toFixed(2)+'</b></span><span>Consumed <b>'+demand.toFixed(2)+'</b></span><span>Balance <b class="'+(net<0?'minus':'plus')+'">'+signed(net)+'</b></span></div>'+
  (warning?'<p>'+warning+'</p>':'')
}
function breakdown(s,p){
 const rows=new Map()
 function add(u){
  const n=unitFood(u,p)
  if(!n||u.team!==p.id)return
  const label=foodClass(u)
  const row=rows.get(label)||{n:0,cost:0}
  row.cost+=n;row.n++
  rows.set(label,row)
 }
 for(const u of s.things){
  if(u.kind!=='u'||u.team!==p.id||u.hp<=0)continue
  add(u)
  if(u.onboard)for(const v of u.cargo)add(v)
 }
 const detail=(label,value)=>'<div><span>'+label+'</span><b>'+value.toFixed(2)+'/s</b></div>'
 return [...rows].map(([label,v])=>detail(label+' × '+v.n,v.cost)).join('')+
  detail('Spare beds',p.food?.bedDemand||0)+
  '<p>Higher levels, ranks and mounts increase consumption. Food brought in by gatherers goes straight into stores.</p>'+
  (p.food?.lost?'<p>Units lost to hunger · '+p.food.lost+'</p>':'')
}
export function account(s,p){
 return '<section class="foodAccount'+(p.food?.starving?' hungry':'')+'"><div class="foodReport">'+summary(s,p)+'</div>'+
  '<footer><details><summary>Food use</summary><div class="foodDetail">'+breakdown(s,p)+'</div></details>'+
  button('courtpage-settlement',rations[p.court.ration??1][0]+' rations '+ico('forward'),'','Adjust rations in court')+'</footer></section>'
}
// Replace numbers only. The player can leave Food use open while the clock runs.
export function refreshAccount(s,p,drawer){
 const el=drawer.querySelector('.foodAccount')
 if(!el)return
 const report=el.querySelector('.foodReport')
 const next=summary(s,p)
 if(next!==report._last){
  report.innerHTML=next
  report._last=next
  el.classList.toggle('hungry',!!p.food?.starving)
 }
 if(el.querySelector('details').open&&el._tick!==s.tick){
  const content=el.querySelector('.foodDetail'),next=breakdown(s,p)
  if(content._last!==next){content.innerHTML=next;content._last=next}
  el._tick=s.tick
 }
 for(const row of drawer.querySelectorAll('.ledger[data-good]')){
  const k=row.dataset.good
  const qty=row.querySelector('strong'),rate=row.querySelector('span')
  const stock=String(Math.floor(p.stock[k])),income=signed(p.inc?.[k]||0)+'/s'
  if(qty.textContent!==stock)qty.textContent=stock
  if(rate.textContent!==income)rate.textContent=income
 }
}
