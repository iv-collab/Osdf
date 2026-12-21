import {YEAR} from './caldera.js'
import {CLAN_CAP,clanPopulation} from './clan-growth.js'

const PRICE=1000,UNLOCK=4,TERM=YEAR/4
// Pair-specific. A deal with one clan never disarms the other clans, or
// prevents the signatory from fighting another realm.
export const protectedRealm=(s,clan,id)=>id===0&&clan?.treaty?.until>s.time
function valid(s,c){
 return !!c&&c.id<=-3&&s.players[c.id]===c&&!c.dead&&s.index.get(c.hallId)?.hp>0
}
export function treatyStatus(s,clan){
 const p=s.players[0],active=protectedRealm(s,clan,0)
 const locked=p.era<UNLOCK,gold=Math.floor(p.stock.gold)
 return {active,auto:active&&!!clan.treaty.auto,remaining:active?Math.ceil(clan.treaty.until-s.time):0,
  cost:PRICE,gold,unlock:UNLOCK,locked,count:clanPopulation(s,clan),cap:CLAN_CAP,
  available:valid(s,clan)&&!s.result&&!p.dead&&!active&&!locked&&gold>=PRICE}
}
function pay(s,c){
 s.players[0].stock.gold-=PRICE
 c.stock.gold+=PRICE
}
function standDown(s,c){
 if(c.pendingVoyage?.target===0)c.pendingVoyage=null
 for(const u of s.things){
  if(!(u.hp>0)||u.team!==0&&u.team!==c.id)continue
  const other=u.team===0?c.id:0
  if(s.index.get(u.mark)?.team===other)u.mark=0
  if(s.index.get(u.enemy)?.team===other)u.enemy=0
  if(s.index.get(u.windTarget)?.team===other)u.windTarget=0
  if(u.task==='attack'&&s.index.get(u.target)?.team===other||u.team===c.id&&u.wave&&u.raidTarget===0){
   u.task='idle';u.target=0;u.goal=null
   s.paths.delete(u.id)
  }
  if(u.aimBurnTeam===other)delete u.aimBurnNext
 }
 // No projectile already on its way can break the new agreement.
 for(const a of s.fx)if(a.team===0&&a.victimTeam===c.id||a.team===c.id&&a.victimTeam===0)a.pending=false
 s.nav=null
}
export function clanTreaty(s,clan,toggle=false){
 const fail=note=>({ok:false,note})
 if(!valid(s,clan)||s.players[0].dead||s.result)return fail('Clan unavailable')
 const {locked,active,available}=treatyStatus(s,clan)
 if(locked)return fail('Diplomacy opens in Epoch IV')
 if(toggle){
  if(!active)return fail('Pay for one season first')
  clan.treaty.auto=!clan.treaty.auto
  return {ok:true,note:clan.name+' · '+(clan.treaty.auto?'Automatic renewal on':'Renewal off · Current term remains paid')}
 }
 if(active)return fail('This season is already paid')
 if(!available)return fail('Peace requires 1,000 gold')
 pay(s,clan)
 clan.treaty={until:s.time+TERM,auto:false}
 standDown(s,clan)
 return {ok:true,note:clan.name+' · Peace for one season'}
}
// Run before any orders on the expiry tick, including winter landings.
export function settleTreaties(s,clans,message){
 for(const c of clans){
  const deal=c.treaty
  if(!deal)continue
  if(!valid(s,c)||s.players[0].dead){delete c.treaty;continue}
  if(s.time<deal.until)continue
  if(deal.auto&&s.players[0].stock.gold>=PRICE){
   pay(s,c);deal.until=s.time+TERM
   message(s,c.name+' · Peace renewed for 1,000 gold')
  }else{
   delete c.treaty;s.nav=null
   message(s,c.name+(deal.auto?' · Peace ended · Not enough gold':' · Peace expired'))
  }
 }
}
