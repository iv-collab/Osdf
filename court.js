import {powers,powerWait} from './glory.js'
import {taxes,residentTax,faceOf,identity,title,guard,alive,proposals,forecast,region,structures} from './realm.js'
import {shield} from './heraldry.js'
import {ico,esc,button} from './ui.js'
import {rank,ranks} from './world.js'
const crown='<svg class="ico diadem" viewBox="0 0 64 64" aria-hidden="true"><path fill="#d2a760" stroke="#ffe0a2" d="M6 17 20 29 32 9 44 29 58 17 52 46H12Z"/><path d="M13 53H51" stroke-width="5"/><path fill="#922e24" stroke="none" d="M32 22 37 32 32 40 27 32Z"/></svg>'
export const portrait=n=>'<span class="portrait" style="background-position:'+n%3*50+'% '+Math.floor(n/3)*50+'%"></span>'
export function rulerSetup(cfg){
 const face=faceOf(cfg),royal=cfg.realm==='kingdom'
 return button('portrait',portrait(face)+'<div><b>'+title({face,crown:royal})+' '+esc(identity(cfg))+'</b><small>'+ (royal?'Kingdom · 10–30% Glory and royal powers':'City · +20% building speed and +15% food')+'</small></div><em>Ruler &amp; arms '+ico('forward')+'</em>','rulerSetup')
}
export function rulerSeal(p){
 return '<span class="signet">'+portrait(p.court.face)+crown+'</span><span class="sealText"><b>'+title(p.court)+' '+esc(p.court.name)+'</b><span id="sealInfo"></span></span><kbd>L</kbd>'
}
const signed=n=>(n<0?'':'+')+n.toFixed(2)
export function courtPage(s,p,tab){
 const d=p.court,u=alive(s,p),g=guard(s,p),stats=forecast(s,p),rows=proposals(s,p)
 const cash=Math.floor(d.purse),name=title(d)+' '+esc(d.name),status=d.crown?'Kingdom':'City'
 function action(code,cls='',extra=''){
 const r=rows[code]
 const cost=Object.entries(r.cost).map(([k,v])=>v+' '+(k==='purse'?'personal gold':k)).join(' · ')
 const detail=r.active?(code.startsWith('charter')?'Chartered':'In force'):r.lock||cost
 return '<button class="decree '+cls+(r.active?' current':'')+'" data-act="decree-'+code+'" '+(r.active||r.lock?'disabled':'')+'><span class="decHead">'+ico(r.icon)+r.label+'</span><span class="decDesc">'+r.desc+'</span>'+extra+(detail?'<span class="decPrice'+(r.lock&&!r.active?' blocked':'')+'">'+esc(detail)+'</span>':'')+'</button>'
 }
 const heading=(text,meta='')=>'<div class="courtHeading"><h3>'+text+'</h3><span>'+meta+'</span></div>'
 const metric=(icon,label,value)=>'<span class="statBox">'+ico(icon)+'<span>'+label+'<b>'+value+'</b></span></span>'
 const row=(text,value)=>'<div class="houseLine"><span>'+text+'</span><strong>'+value+'</strong></div>'
 const badgeText=stats.efficiency>1?'+15% production':stats.efficiency<1?'−25% production':stats.incomeLoss?'No loyalty bonus':'Normal production'
 const vacancy=stats.incomeLoss?'<div class="royalNote">'+ico('banner')+'<div><strong>Taxes and income −'+stats.incomeLoss+'%</strong><p>Appoint a successor in Household to restore income. Wages and rations stay the same.</p></div></div>':''
 const limits=[['Buildings',structures(p),10],['Loyalty',Math.floor(d.approval),65],['Influence',Math.floor(p.stock.influence),18],['Personal gold',cash,60]]
 const pct=n=>Math.floor(n)+'%'
 const numberOf=(n,thing)=>n+' '+thing+(n===1?'':'s')
 const group=keys=>'<div class="courtGrid">'+keys.map(k=>action(k)).join('')+'</div>'
 const royalPowers=()=>heading('Royal powers',u?'Glory · '+d.glory+'%':'Awaiting succession')+
 '<div class="courtGrid"><div class="decree current"><span class="decHead">'+crown+' Glory</span><span class="decDesc">'+(u?'All your troops and buildings deal '+d.glory+'% more damage and take '+d.glory+'% less damage from attacks.':'Appoint a successor in Household to restore royal powers.')+'</span><span class="decPrice">10–30% per reign</span></div>'+
 Object.entries(powers).map(([key,power])=>{
  const wait=powerWait(s,u,key)
  return '<button class="decree" data-act="royal-'+key+'" '+(!u||u.refuge||wait?'disabled':'')+'><span class="decHead">'+ico(power.icon)+power.name+'</span><span class="decDesc">'+power.info+'</span><span class="decPrice">'+(!u?'Vacant throne':u.refuge?'Leave the refuge to use':wait?'Ready in '+wait+' s':'Activate · '+power.cd+' s cooldown')+'</span></button>'
 }).join('')+'</div>'
 const taxGuide=()=>heading('Resident tax',numberOf(stats.residents,'resident')+' · Personal '+signed(stats.tax)+'/s · City '+signed(p.inc.gold)+'/s')+
 '<div class="courtGrid">'+taxes.map(([,rate],j)=>action('tax'+j,'','<span class="taxReturn">'+signed(stats.residents*residentTax(p,rate))+' gold/s</span>')).join('')+'</div>'
 function settlement(){
  const {residents,beds,honor,honorRate,rank,nextRank,nextHonor,event,eventMod,migration,migrationIn,foodTypes,demand,expanded,households,turnips,potatoes,apples}=stats
  const projected=pct(stats.target)
  const meter=(progress,tick='')=>'<div class="civicMeter" aria-hidden="true"><i style="width:'+Math.min(100,Math.max(0,progress))+'%"></i>'+tick+'</div>'
  const moods=(stats.poor?'Below 60 food, immigration and food bonuses stop. ':'')+(stats.cold?'Store at least 60 wood. ':'')
  const atRisk=stats.target<=50
  const advice=atRisk&&!stats.poor?(d.tax?'Lower taxes in City to restore loyalty.':d.ration<2?'Raise rations to restore loyalty.':'Build a tavern or temple to restore loyalty.'):''
  const timed=migrationIn==null?'':(' in '+Math.max(1,migrationIn)+'s at current loyalty')
  const rankHint=nextRank?nextRank+' at '+nextHonor+' honor':'Highest rank'
  const food=foodTypes.length?foodTypes.map(esc).join(' · '):'No fresh supplies'
  const dairy=d.dairy?(!p.counts.Bakery||!p.counts['Sheep farm']?'Dairy paused · Restore bakery and sheep farm':stats.cheese?'Cheese in supply':'Cheese ready in '+(20-d.milk)+'s'):''
  return '<div class="civic">'+
   '<div class="civicSummary">'+
    '<section class="civicPeople">'+
     '<h3 aria-label="Loyalty '+pct(d.approval)+', target '+projected+'">'+ico('people')+'Loyalty <b'+(atRisk?' class="civicRisk"':'')+'>'+pct(d.approval)+' → '+projected+'</b></h3>'+
     meter(d.approval,'<span></span><em style="left:'+stats.target+'%"></em>')+
     '<strong>'+numberOf(residents,'resident')+' · '+numberOf(beds,'bed')+'</strong><p>'+esc(migration)+timed+'</p>'+
    '</section>'+
    '<section>'+
     '<h3>'+ico('banner')+esc(rank)+'<b>'+Math.floor(honor)+' honor</b></h3>'+
     meter(nextHonor?100*honor/nextHonor:100)+
     '<strong>'+esc(rankHint)+'</strong><p>'+signed(honorRate)+' honor/s · '+expanded+' of '+numberOf(households,'home')+' upgraded</p>'+
    '</section>'+
   '</div>'+
   '<div class="civicEvent">'+ico('sun')+'<span><b>'+esc(event)+'</b> '+(eventMod===0?'· No loyalty change':(eventMod>0?'+':'')+eventMod+' loyalty')+' · '+stats.nextEventIn+'s left</span><span>'+badgeText+'</span></div>'+
   '<p class="civicAdvice">'+moods+'Above 50% loyalty, settlers can fill open beds. Below 50%, workers leave. '+advice+'</p>'+
   heading('Rations',Math.floor(p.stock.food)+' food · '+demand.toFixed(2)+'/s consumed')+
   '<p class="courtFoot">Units '+stats.unitDemand.toFixed(2)+'/s · Spare beds '+stats.bedDemand.toFixed(2)+'/s. '+(s.cfg.starveLeaders?'Hunger can kill heroes and kings.':'Hunger leaves heroes and kings at 1 HP.')+'</p>'+
   group(['ration0','ration1','ration2'])+
   '<div class="civicFood">'+ico('bread')+'<div><strong>Food variety</strong> '+food+'</div><span>+'+stats.variety+' loyalty</span></div>'+
   heading('Homes &amp; fields','Grain '+stats.grain+' · Potatoes '+potatoes+' · Turnips '+turnips+' · Apples '+apples)+
   '<div class="courtGrid crops">'+['plantPotato','plantTurnip','plantApple','expand'].map(k=>action(k)).join('')+'</div>'+
   '<p class="courtFoot">Homes and hunting camps earn honor. Extra beds increase food demand.</p>'+
   heading('Settlement orders',dairy||'Borough rank attracts settlers faster')+
   group(['banquet','dairy','veteran'])+
   '<div class="courtEnd">'+button('courtpage-city',ico('coin')+' Set tax')+button('build',ico('hammer')+' Build')+'</div></div>'
 }
 const inner=tab==='settlement'?settlement():tab==='city'?
 taxGuide()+
 '<div class="royalNote">'+ico('people')+'<div><strong>Loyalty '+pct(d.approval)+' → '+pct(stats.target)+' · '+badgeText+'</strong><p>'+(stats.poor?'Food shortage. ':'')+(stats.cold?'Wood shortage. ':'')+'At 75%, food and materials rise 15%. Below 45%, both fall 25%. Keep loyalty above 50% to attract settlers.</p></div></div>'+
 heading('City orders',d.crown?'Royal capital':'+20% building speed · +15% food')+
 '<div class="courtGrid">'+['feast','works','mend'].map(k=>action(k)).join('')+'</div><div class="courtEnd">'+button('council',ico('people')+' Settlement council')+button('build',ico('hammer')+' Build')+'</div>':
 tab==='kingdom'?(d.crown?
 royalPowers()+heading('Royal policy',d.wait>s.time?'Change in '+Math.ceil(d.wait-s.time)+'s':'One policy · 45s between changes')+
 '<div class="courtGrid">'+[0,1,2].map(j=>action('edict'+j)).join('')+'</div>':
 heading('Coronation','From city to kingdom')+
 '<div class="coronation"><section><p>Claim 10–30% Glory for all troops and buildings. Unlock Lion’s Call, Sun Aegis, royal policies and six guard slots.</p><div>'+limits.map(([key,n,m])=>'<span class="'+(n>=m?'met':'')+'">'+(n>=m?'✓ ':'')+key+' '+n+'/'+m+'</span>').join('')+'</div></section>'+action('crown')+'</div>')+
 heading('Provincial charters','30 personal gold + 12 influence each')+
 '<div class="courtGrid">'+[0,1,2].map(j=>{
 const r=region(s,j),owner=r.owner===p.id?'Yours':r.owner<0?'Unclaimed':esc(s.players[r.owner].nation)
 return '<div class="province">'+action('charter'+j,'','<strong>'+owner+(r.blocked?' · Blockaded':'')+'</strong>')+button('visit-'+j,ico('target')+' View crossing','goBridge')+'</div>'
 }).join('')+'</div><p class="courtFoot">Outnumber rivals within 12 m of a bridge to seize their charter. A stronger enemy force interrupts provincial income.</p>':
 heading('Personal retinue',g.length+' / '+(d.crown?6:3)+' guards · '+stats.wages.toFixed(2)+' gold/s upkeep')+
 '<div class="courtGrid">'+[u?'hire':'heir','rest','gift'].map(k=>action(k)).join('')+'</div>'+
 '<div class="royalNote">'+ico('sword')+'<div><strong>'+(u?d.crown?'Glory · +'+d.glory+'% damage and protection':'Command aura · +10% attack within 12 m':'The seat is vacant')+'</strong><p>'+(u?d.crown?'Use Lion’s Call and Sun Aegis under Kingdom or select your ruler on the field.':'Select the ruler to see the command radius. Guards fight at half strength without pay.':'Appoint a successor at the manor to restore military leadership and royal powers.')+'</p></div></div>'+
 heading('Privy purse','25% of recovered loot')+
 '<div class="moneyRows">'+row('Tax income',signed(stats.tax)+'/s')+row('Guard wages',signed(-stats.wages)+'/s')+row('Net personal income',signed(stats.tax-stats.wages)+'/s')+'</div>'+
 '<div class="courtEnd">'+button('escort',ico('banner')+' Select household')+button('regroup',ico('shield')+' Rally guards')+'</div>'
 return '<section class="courtSheet'+(tab==='settlement'?' withSettlement':'')+'" role="dialog" aria-label="Ruler’s court">'+button('cancel',ico('close'),'close','Close court')+
 '<aside class="royalProfile"><div class="effigy">'+portrait(d.face)+shield(s.cfg.arms,p.nation)+'</div><div class="personal"><div class="royalRank">'+crown+status+' · '+esc(p.nation)+'</div><h2>'+name+'</h2>'+
 (u?'<div class="health"><div style="width:'+u.hp*100/u.max+'%"></div></div>'+row('Health',Math.ceil(u.hp)+' / '+Math.round(u.max))+row('Battle rank',esc(ranks[rank(u)].n))+row('Victories in combat',u.kills):'<p class="vacant">Fallen in battle</p>')+
 (u?button('king',ico('target')+(u.refuge?' Royal refuge':' Find ruler'),'soft'):button('courtpage-house','Succession','soft'))+'</div></aside>'+
 '<article class="govern"><header><div class="courtHeading"><h2>Ruler’s Court</h2><span>Time paused</span></div><div class="metrics">'+metric('coin','City gold',Math.floor(p.stock.gold))+metric('bag','Personal gold',cash)+metric('people','Loyalty',Math.floor(d.approval)+'%')+metric('banner','Influence',Math.floor(p.stock.influence))+'</div></header>'+
 '<nav aria-label="Court sections">'+[['city','house','City'],['settlement','people','Settlement'],['kingdom','keep','Kingdom'],['house','shield','Household']].map(([key,icon,name])=>'<button type="button" data-act="courtpage-'+key+'"'+(tab===key?' class="current" aria-current="page"':'')+'>'+ico(icon)+name+'</button>').join('')+'</nav><div class="courtBody">'+vacancy+inner+'</div></article></section>'
}
