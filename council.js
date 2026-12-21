import {R,items,dist} from './world.js'
import {order,owned,fieldInfo} from './sim.js'
import {button,cap,ico,esc,timeStr} from './ui.js'
import {account} from './food-account.js'
const emblems=[
'<path fill="#f3bf52" d="M7 29L25 5M14 20Q3 18 7 11Q16 13 14 20M18 15Q10 10 14 5Q21 8 18 15M18 16Q24 9 29 13Q26 20 18 16M14 21Q19 16 25 21Q22 26 14 21M21 11Q19 4 27 2Q29 9 21 11"/>',
'<path fill="#a76938" d="M3 17L17 4Q27 1 29 15L15 27Z"/><path stroke="#e8aa67" d="M10 15L21 5M16 20L27 10"/><ellipse cx="10" cy="21" rx="7" ry="7" fill="#efb87b"/><circle cx="10" cy="21" r="3" fill="#b4723e"/>',
'<path fill="#90979c" d="M2 23L6 10L18 4L27 9L30 21L19 28Z"/><path fill="#e0e0ce" d="M6 10L18 4L27 9L16 15Z"/><path fill="#b2b4ab" d="M2 23L6 10L16 15L19 28Z"/>',
'<path fill="#627792" d="M2 19L6 12L22 5L28 9L31 17L13 27Z"/><path fill="#e5f5ff" d="M6 12L22 5L28 9L13 17Z"/><path fill="#9baec3" d="M2 19L6 12L13 17V27Z"/>',
'<ellipse cx="14" cy="20" rx="12" ry="8" fill="#c58018"/><ellipse cx="14" cy="16" rx="12" ry="8" fill="#ffcc47"/><circle cx="20" cy="12" r="10" fill="#ffe389"/><circle cx="20" cy="12" r="7" fill="#e69720"/><path fill="#fff2b0" d="M20 6L23 12L20 18L17 12Z"/>',
'<path fill="#ee703c" d="M16 1Q33 20 21 28Q4 32 6 13L11 17Z"/><path fill="#ffdf8a" d="M16 12Q26 27 16 28Q7 27 16 12"/>',
'<path fill="#ac72ca" d="M7 5Q18 0 28 7L24 13L29 20Q15 16 7 21Z"/><path fill="#ffdb83" d="M4 3H8V30H4ZM16 7L20 11L16 15L12 11Z"/>']
export const emblem=j=>'<svg class="ico token" viewBox="0 0 32 32" stroke="#57361f" stroke-linejoin="round" stroke-width="1.25">'+emblems[j]+'</svg>'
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
