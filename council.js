import {R,items,dist} from './world.js'
import {order,owned,fieldInfo} from './sim.js'
import {button,cap,ico,esc,timeStr} from './ui.js'
import {account} from './food-account.js'
import {emblem} from './resource-icons.js'
export {emblem}
const free=u=>!u.up&&(!u.task||u.task==='idle')
const job=(s,u)=>u.task==='drop'?s.index.get(u.harvest)?.type:u.task==='gather'?u.job:null
export function staff(s,people,k,plus){
 const key=R[k],workers=people.filter(u=>!u.up)
 if(!plus){
 const u=workers.find(u=>job(s,u)===key)
 if(!u)return 'No worker assigned'
 order(s,[u],null);return
 }
 const available=workers.filter(free)
 if(!available.length)return 'Release a worker with − first'
 // Prefer a nearby unclaimed source over overcrowding the same vein.
 const busy=new Set(workers.filter(u=>job(s,u)===key).map(u=>u.task==='drop'?u.harvest:u.target))
 let score=Infinity,best,target
 for(const n of s.nodes)if(n.type===key&&n.amount>0)for(const u of available){
 const cost=dist(n,u)+.6*dist(n,s.map.bases[0])+(key!=='food'&&busy.has(n.id)?42:0)
 if(cost<score){score=cost;best=u;target=n}
 }
 if(!target)return 'No deposits left'
 order(s,[best],target)
}
export function council(s,p,people,pic,weatherKey){
 let w=s.w,buildings=owned(s,p,u=>u.kind==='b')
 const rows=R.map((k,j)=>{
 let n=people.filter(u=>job(s,u)===k).length
 return '<div class="ledger" data-good="'+k+'">'+emblem(j)+'<b>'+cap(k)+'</b><strong>'+Math.floor(p.stock[k])+'</strong><span>'+((p.inc?.[k]||0)>=0?'+':'')+(p.inc?.[k]||0).toFixed(2)+'/s</span><div>'+(j<5?button('release-'+j,'−','','Release one '+k+' worker')+n+button('assign-'+j,'+','','Gather '+k):'Passive')+'</div></div>'
 }).join('')
 return '<article class="council"><div class="outlook">'+ico(weatherKey[w.kind])+'<div><b>'+w.season+' · '+w.kind+'　 →　'+Math.round(w.wind*32)+' km/h</b><p>'+w.text+'</p><small>Next in '+timeStr(Math.ceil(w.until))+'　'+w.next+'</small></div></div>'+account(s,p)+'<h3>Workforce　·　'+people.filter(free).length+' idle of '+people.length+'</h3><div class="ledger labels"><i></i><span>Goods</span><span>Stock</span><span>Net / s</span><span>Workers</span></div>'+rows+'<h3>Production　·　'+buildings.length+' structures</h3>'+buildings.map(u=>{
 let q=u.queue[0],txt=u.site?'Construction':q?items[q.def].title+' · '+Math.ceil(q.t)+'s'+(u.queue.length>1?' +'+(u.queue.length-1):''):'Ready'
 if(!u.site&&!q&&fieldInfo(s,u))txt=fieldInfo(s,u)
 return button('inspect-'+u.id,pic(items[u.def])+'<b>'+esc(items[u.def].title)+'</b><span>'+esc(txt)+'</span>','facility','Go to '+items[u.def].title)
 }).join('')+'</article>'
}
