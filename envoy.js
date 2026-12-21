import {button,esc,ico,badge} from './ui.js'
import {emblem} from './council.js'
import {R} from './world.js'
import {tradeOffers} from './independent.js'
import {hostile,hireReason,HIRE_COST,HIRE_COUNT} from './alliance.js'
const amount=n=>Math.floor(n).toLocaleString('en-US')
function money(stock){
 return Object.entries(stock).map(([k,n])=>'<span class="eMoney">'+emblem(R.indexOf(k))+amount(n)+' '+esc(k)+'</span>').join(' ')
}
export function status(s,t){
 if(t.dead)return 'Fallen'
 if(hostile(s,0,t.id))return 'At war'
 if(t.contract?.employer===0)return 'Allied'
 return 'Neutral'
}
const num=t=>-t.id
export function freeCities(s,p,t,warn){
 const key=num(t),state=status(s,t),closed=t.dead||state==='At war'
 const visit=(!warn&&!t.dead&&t.borough?button('ledger-'+key,ico('grain')+' Economy','eLocate','Open city accounts'):'')+button('tour-'+key,ico('target')+' Locate','eLocate','Center on '+t.name)
 const sell=tradeOffers(s,p,t)
 const contracts=s.players.filter(v=>v.id>0&&!v.dead)
 const troops=s.things.filter(v=>v.team===t.id&&v.kind==='u'&&!v.hired&&v.hp>0&&v.atk>0).length
 const cost=money({gold:HIRE_COST})
 const active=t.contract
 let offer=''
 if(active)offer='<div class="eMission"><b>'+esc(active.phase)+' · '+esc(s.players[active.target]?.nation||'Campaign')+'</b><span>'+active.count+' warriors · '+active.superCount+' rare skills</span>'+button('watchhost-'+key,ico('target')+' Follow','eLocate','Show the company')+'</div>'
 else if(!contracts.length)offer='<p>No rival armies remain to attack.</p>'
 else offer=contracts.map(a=>{
   const reason=hireReason(s,p,t,a)
   return '<div class="eDeal">'+badge(a.nation)+'<b>'+esc(a.nation)+'</b><small>'+esc(reason||'Ready for orders')+'</small><button data-act="hirehost-'+a.id+'" '+(reason?'disabled':'')+'>'+ico('battle')+' Hire</button></div>'
 }).join('')
 let panel=closed?'<div class="eClosed">'+ico('shield')+'<h3>'+(t.dead?'Keep destroyed':'Trade suspended')+'</h3><p>'+(t.dead?'This settlement has fallen.':'This town will fight your forces. Its market and alliance are closed to you.')+'</p></div>':
 '<div class="eBody"><section><h3>'+ico('coin')+' Town market</h3><p>Military units within 10 m draw fire. Keep troops clear of the walls when trading.</p><div class="eMarket">'+sell.map((v,j)=>'<button data-act="swapgoods-'+j+'" aria-label="'+esc(v.label)+'" '+(v.lock?'disabled':'')+'>'+money(v.cost)+'<i>→</i>'+money(v.receive)+'</button>').join('')+'</div></section>'+
 '<section><h3>'+ico('battle')+' Paid alliance</h3><div class="eGuards" role="img" aria-label="Free city guards at the castle gates"></div><div class="ePrice">'+cost+'<small>One attack</small></div><p>Send '+HIRE_COUNT+' warriors against one rival. Each company draws a new mix of skills, including rare healing, rally and shield abilities.</p>'+offer+
 (!active&&t.lastContract?'<p>Last campaign · '+esc(t.lastContract.result)+'</p>':'')+'<p class="eNote">The garrison pursues up to 20 m after a breach. Declaring war ends your alliance and closes the market.</p></section></div>'
 if(warn)panel='<div class="eClosed">'+ico('battle')+'<h3>Attack '+esc(t.name)+'?</h3><p>The garrison will retaliate. Trade and any alliance with this town will end.</p><div class="eWarning">'+button('envoy-'+key,'Keep peace')+button('declarewar-'+key,'Attack town','primary')+'</div></div>'
 return '<article class="envoy"><header><div><small>Diplomacy</small><h2>Free cities</h2></div><b>'+money({gold:p.stock.gold})+'</b>'+button('endenvoy',ico('close'),'eClose','Close diplomacy')+'</header>'+
 '<nav>'+s.towns.map(a=>button('envoy-'+num(a),ico(a.wood?'wall':'keep')+esc(a.name),'eSeat'+(a===t?' selected':''))).join('')+'</nav>'+
 '<div class="eStatus"><div><b class="'+(closed?'eEnemy':'')+'">'+state+'</b><span> · '+(t.wood?'Timber stockade':'Stone castle')+' · '+troops+' guards</span></div>'+visit+'</div>'+
 '<div class="eScroll">'+panel+'</div></article>'
}
