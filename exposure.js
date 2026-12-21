import {B,items} from './world.js'
import {YEAR} from './caldera.js'
import {clearance,isReady} from './walls.js'

const HERO_RADIUS=12,WALL_MARGIN=2.5,DURATION=30
const isHero=u=>u.kind==='u'&&(u.hero||items[u.def].role==='hero')
const tower=u=>u.def===B[46].id||u.def===B[49].id
const structure=u=>u.kind==='b'&&!u.site&&(isReady(u)||tower(u))
const alive=u=>u.hp>0&&!u.dead
const medic=u=>['Medic','Infirmary','Stepwell','Apothecary'].includes(items[u.def].title)
const inRange=(u,v,d)=>(u.x-v.x)**2+(u.z-v.z)**2<=d*d
const soldier=u=>{
 const i=items[u.def]
 return u.kind==='u'&&u.atk>0&&!isHero(u)&&!i.civ&&!i.ship&&!i.siege
}

// The same geometry drives the visible shelter label and the damage rule.
// An approach order by itself cannot shelter a soldier across the battlefield.
export function shelter(s,u,nearby=s.things){
 if(!u||!alive(u))return ''
 if(u.refuge)return 'Royal refuge'
 if(isHero(u))return 'Hero'
 for(const v of nearby){
  if(v.team!==u.team||!alive(v))continue
  if(isHero(v)&&inRange(u,v,HERO_RADIUS))return 'Hero'
  if(!structure(v))continue
  if(u.wallAt===v.id||u.post===v.id&&u.phase!=='approach')return 'Wall'
  if(tower(v)?inRange(u,v,v.r+WALL_MARGIN):clearance(v,u)<=WALL_MARGIN+1e-8)return 'Wall'
 }
 return ''
}
export const weatherIll=u=>!!u?.exposure

// The two rain spells and the entire winter have distinct indices each year.
// Wind, rainfall intensity, and the change to blizzard do not start a new roll.
function conditions(s){
 const year=Math.floor((s.time+Number(s.cfg.front||0))/YEAR)
 if(s.w.winter)return {spell:year*3+3,kind:'Winter',risk:.30,loss:.50}
 if(s.w.kind==='Rain')return {spell:year*3+(s.w.season==='Autumn'?2:1),kind:'Rain',risk:.15,loss:.30}
}
function roll(seed,id,spell){
 // Per-unit rolls do not consume the shared combat random stream. Changing
 // unit iteration order or saving and reloading cannot change the result.
 let x=seed^Math.imul(id,0x9e3779b1)^Math.imul(spell,0x85ebca77)
 x=Math.imul(x^(x>>>16),0x7feb352d)
 x=Math.imul(x^(x>>>15),0x846ca68b)
 return ((x^(x>>>16))>>>0)/4294967296
}

export function exposureTick(s,message){
 const event=conditions(s)
 if(!event){
  for(const u of s.things)if(u.exposure)u.exposure=null
  return
 }
 const {spell,risk,loss,kind}=event
 const protection=[],care=[]
 for(const v of s.things)if(alive(v)&&!v.site){
  if(isHero(v)||structure(v))protection.push(v)
  if(medic(v)||v.def===B[63].id)care.push(v)
 }
 let cases=0
 for(const u of s.things){
  if(!alive(u)||s.players[u.team]?.dead||!soldier(u))continue
  if(u.exposureSpell!==spell&&u.exposure)u.exposure=null
  if(u.exposureSpell===spell&&!u.exposure)continue
  // Existing disease takes precedence. Do not charge both damage sources.
  if(u.sick>s.time){u.exposure=null;u.exposureSpell=spell;continue}
  if(shelter(s,u,protection))continue
  if(u.exposureSpell!==spell){
   u.exposureSpell=spell
   if(roll(s.cfg.seed,u.id,spell)>=risk)continue
   if(care.some(v=>v.team===u.team&&inRange(v,u,v.def===B[63].id?14:10)))continue
   u.exposure={kind,remaining:DURATION,damage:u.max*loss/DURATION}
   if(u.team===0)cases++
  }
  const illness=u.exposure
  if(!illness||illness.last===s.time)continue
  illness.last=s.time
  if(u.hp>1)u.hp=Math.max(1,u.hp-illness.damage)
  if(--illness.remaining<=0||u.hp<=1)u.exposure=null
 }
 if(cases)message?.(s,kind+' sickness · '+cases+(cases===1?' warrior':' warriors')+' · Shelter by a hero or wall')
}
