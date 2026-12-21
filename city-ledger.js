import {button,esc,ico} from './ui.js'
import {boroughPanel} from './borough.js'
import {emblem} from './council.js'
import {isReady} from './walls.js'
const signed=n=>(n>0?'+':'')+n.toFixed(2)
function chest(s,t){
 const box=t.warChest,stored=box?.spoils?.length||0
 const materials=Object.values(box?.reagents||{}).reduce((a,b)=>a+b,0)
 let carried=0,searching=0
 for(const u of s.things)if(u.team===t.id&&u.hp>0&&u.lootRun){
  if(u.lootRun.target)searching++
  carried+=u.lootRun.cargo?.spoils?.length||0
 }
 return 'War chest · '+stored+' item'+(stored===1?'':'s')+' · '+(box?.loot||0)+' gold · '+materials+' materials'+
  (carried?' · '+carried+' in transit':'')+(searching?' · '+searching+' searching':'')
}
export function ledgerPage(s,t){
 const a=boroughPanel(s,t)
 if(!a)return ''
 const id=-t.id
 const walls=(t.plots||[]).filter(q=>q.span)
 const active=walls.filter(q=>isReady(s.index.get(q.id)))
 const posted=s.things.filter(u=>u.team===t.id&&u.hp>0&&u.sentry&&u.phase==='watch'&&u.wallAt)
 return '<article class="rPanel accounts"><header>'+ico(t.wood?'wall':'keep')+'<div><small>Free city · Economy</small><h2>'+esc(t.name)+'</h2></div>'+button('cancel',ico('close'),'rClose','Close')+'</header><div class="rScroll">'+
 '<div class="wStats">'+[['people','Residents',a.population+' / '+a.capacity],['shield','Guards',a.guards+' / '+a.limit],['banner','Loyalty',a.loyalty+'%'],['house','Settlement growth',a.growth+'%']].map(([key,title,value])=>'<div>'+ico(key)+'<strong>'+value+'</strong><span>'+title+'</span></div>').join('')+'</div>'+
 '<h3>City accounts</h3><p>'+a.workers+' producers · '+a.merchants+' merchants · '+a.trade+' trades with your realm</p>'+
 '<table><thead><tr><th>Trade</th><th>Staff</th><th>Stock</th><th>Made/s</th><th>Net/s</th></tr></thead><tbody>'+
 a.jobs.map((job,j)=>'<tr><th>'+emblem(j)+esc(job.name)+'</th><td>'+job.workers+'</td><td>'+Math.floor(t.stock[job.yield]).toLocaleString('en-US')+'</td><td>'+job.goods.toFixed(2)+'</td><td class="'+(a.net[job.yield]<0?'needs':'gain')+'">'+signed(a.net[job.yield])+'</td></tr>').join('')+
 '</tbody></table><p>Rates average the last minute of play. Net stock includes trade, food, taxes and recruitment.</p>'+
 '<div class="dispatch"><h3>City infirmary · '+a.infirmary+'</h3><p>Once per season, when the streets are safe, the infirmary cures sickness and restores wounded city soldiers at home to full health.</p></div>'+
 '<div class="dispatch"><h3>City watch · '+a.recruits+'</h3><p>Wall sections ready · '+active.length+' / '+walls.length+' · Sentries on watch · '+posted.length+'</p>'+
 '<p>Each season, 2–7 soldiers join if there is room. '+(t.alert?'Defending against '+t.intruders.length+' intruders. ':t.lastCombat?'Garrison returning or on watch. ':'Watching all approaches. ')+(t.breached?'Outer wall breached · Pursuit up to 20 m.':'Outer walls intact · Guards stay inside.')+' After combat, the treasury funds repairs and replacement troops.</p><p>'+chest(s,t)+'</p></div>'+
 '<div class="dispatch"><h3>Households</h3><p>Families eat '+a.demand.toFixed(2)+' food and pay '+a.tax.toFixed(2)+' gold per second. Workers carry supplies to the city depots.</p></div>'+
 '<div class="dispatch"><h3>From the town charter</h3><p>'+(t.wood?'Medieval charters often granted towns the right to hold a market on a particular day. Passing traders brought buyers, news and income to the settlement.':'In many medieval towns, guilds regulated a craft, trained apprentices and settled disputes about the quality of goods. Their members also helped defend the walls.')+'</p></div>'+
 '</div><footer>'+button('envoy-'+id,ico('back')+' Trade','rAction')+button('district-'+id,ico('stall')+' Market','rAction')+button('tour-'+id,ico('target')+' Visit','rAction')+'</footer></article>'
}
