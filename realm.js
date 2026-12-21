import {incomeFactor,recordVacancy} from './succession.js'
import {invest} from './glory.js'
import {settle,survey,feed,offerSettlement,enactSettlement,steward} from './settlement.js'
import {items,main,by,warrior,nations,dist,clamp} from './world.js'
export const faces=['Aldric','Isolde','Konrad','Milena','Eirik','Ardashir','Amina','Vikram','Yusuf']
export const defaultFace=n=>[0,1,2,3,4,3,2,6,5,8,7,4,0][nations.indexOf(n)]??0
export const isLady=face=>[1,3,6].includes(+face)
export const title=d=>isLady(d.face)?(d.crown?'Queen':'Lady'):(d.crown?'King':'Lord')
export const sovereign=by('newunits','Sovereign'),lord=by('newunits','Landed lord')
export const alive=(s,p)=>{let u=s.index.get(p.court?.lord);return u?.hp>0&&u.kind==='u'?u:null}
const seat=(s,p)=>s.things.find(u=>u.team===p.id&&u.hp>0&&u.def===main.id&&!u.site)
export const guard=(s,p)=>s.things.filter(u=>u.team===p.id&&u.hp>0&&u.guard)
export const structures=p=>Object.values(p.counts||{}).reduce((a,b)=>a+b,0)
export const faceOf=cfg=>faces[cfg.face]?+cfg.face:defaultFace(cfg.nation)
export const identity=cfg=>String(cfg.ruler||'').trim().slice(0,20)||faces[faceOf(cfg)]
export const provinces=[
 {name:'Northwood',icon:'log',bonus:{wood:.5,food:.8}},
 {name:'Kingsford',icon:'coin',bonus:{gold:.5,influence:.18}},
 {name:'Iron Vale',icon:'pick',bonus:{iron:.5,stone:.5}}
]
export function region(s,j){
 const z=s.map.bridges[j],x=s.map.river(z)
 const id=s.claims?.[j]??-1,owner=s.players[id]?.dead?-1:id
 const forces=s.players.map(()=>0)
 for(let v of s.things)if(v.team>=0&&v.hp>0&&v.kind==='u'&&!v.refuge&&!items[v.def].civ&&!s.players[v.team].dead&&(v.x-x)**2+(v.z-z)**2<144)forces[v.team]++
 const high=Math.max(...forces)
 const lead=high&&forces.indexOf(high)===forces.lastIndexOf(high)?forces.indexOf(high):-1
 return {x,z,owner,forces,lead,blocked:owner>=0&&high>forces[owner]}
}
function install(s,p,spawn){
 const b=seat(s,p);if(!b)return
 const i=s.cfg.mode==='regicide'?sovereign:lord
 const u=spawn(s,p,i,b.x+1.6,b.z+b.r+.85)
 u.royal=true;u.female=isLady(p.court.face);p.court.lord=u.id
 p.court.rulerBase=i.m.HP
 p.court.incomeLoss=0
 invest(s,p)
}
function restoreReign(s,p){
 const d=p.court,u=alive(s,p)
 if(!u){recordVacancy(s,p);return}
 // Upgrade pre-700 HP saves once, retaining earned bonuses and the
 // fraction of health remaining. A fallen ruler is never respawned.
 const i=items[u.def],base=d.rulerBase??(i===sovereign?600:420)
 if(base!==i.m.HP){
  const fraction=u.hp/u.max,scale=1+(p.mods?.health||0)
  u.max=u.max===Math.round(base*scale)?Math.round(i.m.HP*scale):u.max*i.m.HP/base
  u.hp=fraction*u.max
 }
 d.rulerBase=i.m.HP
 d.incomeLoss=0
 invest(s,p)
}
export function inaugurate(s,p,spawn){
 s.claims??=[-1,-1,-1]
 if(p.court){settle(p.court);restoreReign(s,p);return}
 const face=p.id?defaultFace(p.nation):faceOf(s.cfg)
 const crown=s.cfg.realm==='kingdom'
 p.court={face,name:p.id?faces[face]:identity(s.cfg),crown,tax:1,approval:62,purse:110,edict:0,feast:0,works:0,mend:0,wait:0}
 settle(p.court)
 const old=s.things.find(u=>u.team===p.id&&u.hp>0&&u.kind==='u'&&items[u.def]===(s.cfg.mode==='regicide'?sovereign:lord))
 if(old){old.royal=true;old.female=isLady(face);p.court.lord=old.id;restoreReign(s,p)}
 else if(!p.dead)install(s,p,spawn)
}
export const taxes=[['Relief',0,14],['Tithe',.08,0],['Levy',.19,-29]]
export const residentTax=(p,rate)=>rate*(p.counts.Courthouse?1.1:1)*incomeFactor(p)
export const policies=[['Commerce','stall','+25% gold income'],['Marshal','battle','+20% unit training speed'],['Wardens','tower','+30% tower and manor attack']]
export const materialRate=p=>p.court.approval>=75?1.15:p.court.approval<45?.75:1
export function forecast(s,p){
 const d=p.court,stats=survey(s,p),cold=s.w.winter&&p.stock.wood<60
 const target=clamp(62+taxes[d.tax][2]+stats.modifier+(p.counts.Market?5:0)+(p.counts.Temple?6:0)+(p.counts.Tavern?5:0)-(cold?15:0)+Math.min(8,p.kills*.5)+(d.feast>s.time?14:0)-(!alive(s,p)?12:0),10,100)
 const tax=stats.residents*residentTax(p,taxes[d.tax][1])
 const wages=guard(s,p).length*.1
 return {...stats,target,tax,wages,efficiency:materialRate(p),cold,incomeLoss:d.incomeLoss||0}
}
export function govern(s,p,inc,credit,spawn){
 const d=p.court
 if(credit&&p.id&&spawn&&s.tick>=300&&s.tick%300===p.id*10)steward(s,p,code=>decree(s,p,code,spawn))
 const stats=forecast(s,p)
 if(d.crown&&d.edict===0)inc.gold*=1.25
 if(!d.crown)inc.food*=1.15
 inc.food*=stats.efficiency
 if(d.crown){
  for(let j=0;j<3;j++)if(s.claims[j]===p.id&&!region(s,j).blocked){
   for(const [key,amt] of Object.entries(provinces[j].bonus))inc[key]+=amt
  }
 }
 inc.influence+=d.approval>=65?.12:0
 // Gross production is reduced before rations are charged in full.
 const factor=incomeFactor(p)
 if(factor!==1)for(const k in inc)inc[k]*=factor
 feed(s,p,inc,credit,stats,spawn)
 if(credit){
  const old=d.approval
  d.approval+=clamp(stats.target-old,-.48,.38)
  d.purse=Math.max(0,d.purse+stats.tax-stats.wages)
  if(!p.id&&old>=50&&d.approval<50){
   s.logs.unshift({time:s.time,msg:'Low loyalty · Review taxes and rations in court (L)'})
   s.logs.length=Math.min(8,s.logs.length)
  }
 }
 return stats
}
export const worksRate=(s,p)=>(p.court.crown?1:1.2)*(p.court.works>s.time?1.6:1)
export function proposals(s,p,farm){
 const d=p.court,u=alive(s,p),b=seat(s,p),g=guard(s,p),rows={}
 const add=(code,label,icon,desc,cost={},lock='',active=false)=>{
 let shortage=Object.entries(cost).filter(([k,n])=>(k==='purse'?d.purse:p.stock[k])<n).map(([k,n])=>Math.ceil(n-(k==='purse'?d.purse:p.stock[k]))+' '+(k==='purse'?'personal gold':k))
 rows[code]={code,label,icon,desc,cost,lock:lock||(shortage.length?'Need '+shortage.join(', '):''),active}
 }
 const cooldown=n=>n>s.time?Math.ceil(n-s.time)+'s left':''
 const absent=!b?'Rebuild the manor':!u?'Appoint a successor':''
 taxes.forEach(([name,rate,mod],j)=>add('tax'+j,name,'coin',residentTax(p,rate).toFixed(d.incomeLoss?5:p.counts.Courthouse?3:2)+' gold per resident/s · '+(mod===0?'neutral':(mod>0?'+':'')+mod+' loyalty'),{},'',d.tax===j))
 offerSettlement(s,p,add,cooldown,farm)
 add('feast','Hold a feast','mug','Gain 12 loyalty and raise the target by 14 for 60s.',{food:90,gold:25},cooldown(d.feast))
 add('works','Public works','hammer','Builders work 60% faster for 60s.',{wood:65,gold:35},cooldown(d.works))
 const damaged=s.things.filter(v=>v.team===p.id&&v.kind==='b'&&v.hp>0&&!v.site&&v.hp<v.max)
 add('mend','Repair walls','wall','Restore 30% health to all damaged buildings.',{stone:75,wood:50},cooldown(d.mend)||(!damaged.length?'No damage':''))
 add('crown','Claim the crown','monument','Gain 10–30% Glory for damage and protection. Unlock royal powers and policies.',{influence:18,purse:60},d.crown?'Already crowned':absent||(structures(p)<10?'Finish '+(10-structures(p))+' more buildings':d.approval<65?'Reach 65% loyalty':''))
 policies.forEach(([name,icon,desc],j)=>add('edict'+j,name,icon,desc,{},!d.crown?'Requires a crown':absent||cooldown(d.wait),d.crown&&j===d.edict))
 provinces.forEach(({name,icon,bonus},j)=>{
 const r=region(s,j)
 add('charter'+j,name,icon,Object.entries(bonus).map(([k,v])=>'+'+v+' '+k+'/s').join(' · '),{purse:30,influence:12},!d.crown?'Requires a crown':absent||(r.owner===p.id?'Already held':r.owner>=0&&r.lead!==p.id||r.owner<0&&Math.max(...r.forces)>0&&r.lead!==p.id?'Outnumber rivals within 12 m':''),r.owner===p.id)
 })
 const cap=d.crown?6:3
 add('hire','Recruit a guard','shield','One elite infantryman · 1 population · 0.1 gold/s.',{purse:45},absent||(g.length>=cap?'Retinue full':p.pop+p.queued>=p.cap?'Build a house':''))
 add('heir','Appoint successor','banner','Seat '+faces[(d.face+1)%faces.length]+' at the manor.',{gold:90},u?'Ruler is alive':!b?'Rebuild the manor':s.cfg.mode==='regicide'?'Regicide':'')
 add('gift','Fund the city','bag','Transfer 40 personal gold to the city treasury.',{purse:40})
 add('rest','Household physician','cross','Heal the ruler and guards by 40% of full health.',{purse:20},absent||([u,...g].some(v=>v.hp<v.max)?'':'All healthy'))
 return rows
}
export function decree(s,p,code,spawn,farm){
 const d=p.court,r=proposals(s,p,farm)[code]
 if(!r||r.lock||r.active||p.dead||s.result)return r?.lock||'Order unavailable'
 const failure=enactSettlement(s,p,code,spawn,farm)
 if(failure)return failure
 for(const [k,n] of Object.entries(r.cost))if(k==='purse')d.purse-=n;else p.stock[k]-=n
 const j=+code.at(-1)
 if(code.startsWith('tax'))d.tax=j
 if(code.startsWith('edict')){d.edict=j;d.wait=s.time+45}
 if(code.startsWith('charter'))s.claims[j]=p.id
 if(code==='crown'){d.crown=true;invest(s,p)}
 if(code==='gift')p.stock.gold+=40
 if(code==='heir'){d.face=(d.face+1)%faces.length;d.name=faces[d.face];install(s,p,spawn)}
 if(code==='feast'){d.approval=Math.min(100,d.approval+12);d.feast=s.time+60}
 if(code==='works')d.works=s.time+60
 if(code==='mend'){for(let v of s.things)if(v.team===p.id&&v.kind==='b'&&v.hp>0&&!v.site)v.hp=Math.min(v.max,v.hp+v.max*.3);d.mend=s.time+45}
 if(code==='rest')for(let v of [alive(s,p),...guard(s,p)]){v.hp=Math.min(v.max,v.hp+v.max*.4);v.sick=0;v.exposure=null}
 if(code==='hire'){
 const b=seat(s,p),count=guard(s,p).length
 const v=spawn(s,p,p.era>=3&&p.era<7?by('newunits','Retinue heavy knight'):warrior(p.era,4),b.x-2.8+count%3*1.35,b.z+b.r+.9+Math.floor(count/3)*1.25)
 v.guard=true;v.max=Math.max(175,Math.ceil(v.max*1.2));v.hp=v.max;v.gear=1
 }
}
