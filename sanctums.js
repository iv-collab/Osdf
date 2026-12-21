import {pointGap} from './plots.js'
import {stones} from './stones.js'
import {exposed} from './caldera.js'
import {items,rand} from './world.js'
import {canPack,bagSize,vaultSize,packLevel,mint,wares,autoFit,grantStone} from './treasure.js'
import {catalogue,sample} from './stock.js'

// Sites use metres and the same 10 Hz clock as the rest of the simulation.
// Nothing here advances the combat, map, or AI random number streams.
export const reach=5
export const siteForms={
 wing:['Shrine of the Winged Staff',2.24,'An old waystation. Travellers left coins beneath the wings in the hope of crossing the river safely.'],
 urn:['Shrine of the Vine',2.3,'An amphora stands in a painted niche. The wine is long gone, but the bowl still fills at dusk.'],
 war:['Sanctuary of Spears',2.28,'A bronze helmet watches over a forgotten battlefield. Spear points and shields lie at the foot of the altar.'],
 harvest:['Altar of the First Grain',2.27,'Farmers brought the first fruit of each harvest to this stone table. The gilding has outlasted the village.'],
 gate:['The Broken Gate',2.52,'Only the entrance to a hill temple remains. A band of gold marks the line of the vanished roof.'],
 columns:['Fallen Colonnade',2.36,'The fluted drums of the pillars lie where they fell. Moss has begun to cover the old processional way.'],
 bones:['The Bone Field',1.22,'Bleached ribs and skulls mark an old watering place. Few animals venture here now.'],
 cache:['Sealed Offering',1.25,'A cache of offerings was sealed here before the road fell into disuse. A faint pulse stirs beneath it.'],
 wreck:['The Lost Caravan',1.69,'A ruined wagon and scattered cargo mark the end of a trader’s last journey.']
}
export const siteName=a=>siteForms[a?.form]?.[0]||'Ancient ruin'
const signs={
 fire:[['Cinder curse','Lose 1.2% of maximum life every 3 seconds.','#ff8353'],['Flame oath','Attacks deal 24% more damage and set buildings alight.','#ffbd67']],
 frost:[['Winter’s grasp','Move 32% slower and take 20% longer between attacks.','#9fc3ff'],['Ice mantle','Resist 18% of incoming strikes. Hits chill enemies for 3 seconds.','#8eeaff']],
 poison:[['Bitter venom','Lose 0.6% of maximum life every 3 seconds. Attack and work speed fall 18%.','#c6df65'],['Adder’s gift','Recover 0.6% of life every 3 seconds. Strikes poison troops for 6 seconds.','#81ec99']]
}
export function omenInfo(o){
 const [name,desc,color]=signs[o.element][+!!o.positive]
 return {name,desc,color}
}
export const ringRadius=reach
const sq=(x,z)=>x*x+z*z
const gap=(a,b)=>sq(a.x-b.x,a.z-b.z)
const lane=(v,a,b)=>{
 const dx=b.x-a.x,dz=b.z-a.z
 const f=Math.max(0,Math.min(1,((v.x-a.x)*dx+(v.z-a.z)*dz)/(sq(dx,dz)||1)))
 return sq(v.x-a.x-f*dx,v.z-a.z-f*dz)
}
const cell=(x,z)=>(Math.floor(x/12)+Math.floor(z/12)*2048)
function buckets(points){
 const bins=new Map()
 for(const v of points){
  const k=cell(v.x,v.z)
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(v)
 }
 return bins
}
const lookups=new WeakMap()
const neighbourhood=[-2049,-2048,-2047,-1,0,1,2047,2048,2049]
export function nearestSite(s,x,z,distance=Infinity){
 if(!s.sites?.length)return null
 let result=null,limit=distance**2
 if(distance>12||s.sites.length<14){
  for(const a of s.sites){const d=sq(x-a.x,z-a.z);if(d<=limit){limit=d;result=a}}
  return result
 }
 let refs=lookups.get(s.sites)
 if(!refs||refs.length!==s.sites.length){
  refs={length:s.sites.length,bins:buckets(s.sites)}
  lookups.set(s.sites,refs)
 }
 const k=cell(x,z)
 for(const i of neighbourhood){
  const bin=refs.bins.get(k+i)
  if(bin)for(const a of bin){const d=sq(x-a.x,z-a.z);if(d<=limit){limit=d;result=a}}
 }
 return result
}
function randomSite(id,form,seed,x,z,angle){
 const rng=rand(seed)
 return {kind:'sanctum',form,id,r:siteForms[form][1],x,z,angle,seed,element:['fire','frost','poison'][Math.floor(rng()*3)],
  duration:120+Math.floor(rng()*61),lifetime:120+Math.floor(rng()*61),positive:rng()<.54,revealed:false,claimed:false}
}
function validGround(m,v,r){
 if(v.x<6||v.z<6||v.x>m.size-6||v.z>m.size-6)return false
 if(exposed(m,v,5))return false
 if(Math.abs(v.x-m.river(v.z))<m.half(v.z)+r+1.6||m.dry?.(v.x,v.z,r+1.35)===false)return false
 for(let j=-5;j<=5;j++){
  const z=v.z+j
  if(Math.abs(v.x-m.river(z))<m.half(z)+Math.sqrt(25-j*j)+.45)return false
 }
 return true
}
function slope(m,v){
 const h=m.height(v.x,v.z)
 let diff=0
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,r=v.r*1.1
  diff=Math.max(diff,Math.abs(m.height(v.x+r*Math.sin(a),v.z+r*Math.cos(a))-h))
 }
 return diff
}
function shuffle(arr,rng){
 for(let j=arr.length-1;j>0;j--){
  const k=Math.floor(rng()*(j+1));[arr[k],arr[j]]=[arr[j],arr[k]]
 }
 return arr
}
// A few permanent sites conceal a second find. Keep one in the player's
// opening scouting range and spread the rest over more distant ruins. The
// chest itself, including its discovery and claim, is part of the save.
function buryCoffers(s){
 if(s.sites.some(v=>v.coffer))return
 const home=s.map.bases[0],rng=rand(s.cfg.seed^0x7d631ab7)
 const keys=shuffle(Object.keys(catalogue).filter(k=>catalogue[k].legendary),rng)
 // Keep the introductory shrine and sites already under a unit clear of
 // competing prompts. Revealing a chest should take some exploration.
 const troops=s.things.filter(u=>u.team===0&&u.hp>0&&canPack(u))
 const eligible=s.sites.filter((v,j)=>j>0&&!v.salvage&&!troops.some(u=>gap(v,u)<15**2))
 eligible.sort((a,b)=>gap(a,home)-gap(b,home))
 const count=Math.min(keys.length,eligible.length,1+Math.ceil(s.map.mapScale/2))
 for(let i=0;i<count;i++){
  const first=i?Math.floor(i*eligible.length/count):0
  const end=i?Math.floor((i+1)*eligible.length/count):Math.min(5,Math.floor(eligible.length/count))
  const v=eligible[first+Math.floor((end-first)*rng())]
  v.coffer={key:keys[i],seen:false,taken:false}
 }
}
// A stone has its own site, independent of both the weapon loot table and
// the site's timed offering. Retain the record after collection on save/load.
export const siteCache=v=>v?.stone||v?.coffer
const stoneKeys=Object.keys(stones)
function hideStone(s){
 if(s.sites.some(v=>v.stone))return
 const home=s.map.bases[0],rng=rand(s.cfg.seed^0x19986d4f)
 const free=s.sites.filter(v=>!v.salvage&&!v.coffer)
 const troops=s.things.filter(u=>u.team===0&&u.hp>0&&canPack(u))
 const clear=free.filter(v=>v!==s.sites[0]&&!troops.some(u=>gap(v,u)<15**2))
 // Stay within a scouting expedition of home even on the largest maps.
 const choices=(clear.length?clear:free).sort((a,b)=>gap(a,home)-gap(b,home))
 const site=choices[Math.floor(rng()*Math.min(10,choices.length))]
 if(site)site.stone={key:stoneKeys[Math.floor(rng()*stoneKeys.length)],seen:false,taken:false}
}
const cofferLists=new WeakMap()
function scoutCoffers(s,u,message){
 let caches=cofferLists.get(s.sites)
 if(!caches){
  caches=s.sites.filter(a=>siteCache(a)?.taken===false)
  cofferLists.set(s.sites,caches)
 }
 const sight=s.w.kind==='Fog'?8.4:s.w.kind==='Blizzard'?6:12
 for(const a of caches){
  if(siteCache(a).taken)continue
  const d=gap(u,a)
  if(d<=sight**2)openCoffer(s,u,a,d,message)
 }
}
function openCoffer(s,u,a,d,message){
 const c=siteCache(a),p=s.players[0]
 if(!c.seen){
  c.seen=true
  if(d>reach**2)message(s,(a.stone?wares[c.key].name:'Hidden coffer')+' at '+siteName(a)+' · Approach within 5 m')
 }
 if(d>reach**2)return
 const bag=u.bag??=[]
 const destination=a.stone?grantStone(s,p,u,c.key):bag.length<bagSize(u)?'bag':p.vault.length<vaultSize(p)?'vault':''
 if(!destination){
  if(!c.retry||s.tick>=c.retry){
   c.retry=s.tick+180
   message(s,(a.stone?wares[c.key].name:'Legendary weapon')+' · Make room in your bag or vault')
  }
  return
 }
 c.taken=true;c.opened=s.time;delete c.retry
 const target=destination==='bag'?bag:p.vault
 if(a.stone){
  target.at(-1).origin=siteName(a)
  message(s,wares[c.key].name+(destination==='bag'?' → bag · Bearer protected from old age':' → vault · Transfer to a unit’s bag to activate'))
  return
 }
 const t=Object.assign(mint(s,c.key),sample(c.key,s),{origin:siteName(a)})
 target.push(t)
 if(target===bag&&u.autoEquip)autoFit(u)
 const to=target===p.vault?'vault':u.worn?.weapon===t?'equipped':'bag'
 message(s,'Legendary · '+wares[t.key].name+' → '+to+' · Lv '+t.level)
}

// Choose clearings near lanes, tree lines and valley edges. Project the entrance
// toward the nearest route, and leave the lane and full approach navigable.
export function setupSites(s){
 if(!s.players.length)return
 if(s.sites?.length){buryCoffers(s);hideStone(s);return}
 const m=s.map,rng=rand((s.cfg.seed^0xb84d312f)>>>0),sites=s.sites=[]
 const nodes=buckets(s.nodes.filter(v=>v.amount>0&&!v.species))
 const structures=s.things.filter(v=>v.kind==='b'&&v.hp>0||v.kind==='ruin')
 const paths=[...m.routes,...s.roads.map(v=>[v.a,v.b,v.width])]
 const count=Math.round(9+3.9*m.mapScale**2),forms=Object.keys(siteForms)
 const home=m.bases[0]
 function candidate(form,near,relax){
  const a=rng()*Math.PI*2,d=27+rng()*22,r=siteForms[form][1]
  const x=near?home.x+Math.cos(a)*d:6+rng()*(m.size-12)
  const z=near?home.z+Math.sin(a)*d:6+rng()*(m.size-12)
  const v={x,z,r}
  if(!validGround(m,v,r))return
  for(const b of m.bases)if(gap(v,b)<(relax?20:25)**2)return
  if(structures.some(b=>gap(v,b)<(r+b.r+2.35)**2))return
  const spread=relax?12:Math.min(28,16+1.2*m.mapScale)
  if(sites.some(b=>gap(v,b)<spread**2))return
  const k=cell(x,z)
  let trees=0
  for(const i of neighbourhood){
   const bin=nodes.get(k+i)
   if(bin)for(const b of bin){
    const d=gap(v,b)
    if(d<(r+b.r+(relax?.6:1.55))**2)return
    if(b.type==='wood'&&d<105)trees++
   }
  }
  let angle=rng()*Math.PI*2,road=Infinity
  for(const [a,b,w] of paths){
   const d=lane(v,a,b)
   if(d<(r+w*.65+1)**2)return
   if(d<road){
    road=d
    const u=b.x-a.x,t=b.z-a.z,sign=(x-a.x)*t-(z-a.z)*u>0?-1:1
    angle=Math.atan2(sign*t,-sign*u)
   }
  }
  const tilt=slope(m,v)
  if(tilt>(relax?.42:.28))return
  const door=(road<450?angle:rng()*Math.PI*2)+(rng()-.5)*.62
  const score=(road<180?.85:0)+Math.min(.7,trees*.22)-tilt*2+rng()
  return {x,z,score,angle:door}
 }
 let cycle=[]
 for(let j=0;j<count;j++){
  if(j%forms.length===0)cycle=shuffle([...forms],rng)
  if(!j){const q=cycle.findIndex(f=>forms.indexOf(f)<4);[cycle[0],cycle[q]]=[cycle[q],cycle[0]]}
  const form=cycle[j%forms.length]
  let best=null,attempts=0
  for(let n=0;n<240;n++){
   const v=candidate(form,j===0&&n<160,n>=90)
   if(!v)continue
   if(!best||v.score>best.score)best=v
   if(++attempts>=5)break
  }
  if(best)sites.push(randomSite(j+1,form,Math.floor(rng()*4294967296),best.x,best.z,best.angle))
 }
 s.siteSeq=count;s.nav=null
 buryCoffers(s);hideStone(s)
}
// Only substantial, completed buildings can reveal relics. Rubble never
// replaces a rebuilt structure, roads, or living settlements.
export function uncoverSite(s,v){
 if(!s.sites||v.r<2.1||v.site||v.def==null||items[v.def]?.ship)return
 const seed=(s.cfg.seed^Math.imul(v.id,0x9e3779b9))>>>0,rng=rand(seed)
 if(rng()>.34||!validGround(s.map,v,2)||nearestSite(s,v.x,v.z,12))return
 if(s.things.some(b=>b.hp>0&&b.kind==='b'&&gap(v,b)<(b.r+3.1)**2))return
 if(s.roads.some(b=>lane(v,b.a,b.b)<(b.width*.5+2.6)**2))return
 if(s.map.routes.some(([a,b,w])=>lane(v,a,b)<(w*.5+2.2)**2))return
 if(s.nodes.some(n=>n.amount>0&&gap(v,n)<(n.r+2.25)**2))return
 if(slope(s.map,v)>.45)return
 const form=rng()<.5?'columns':'cache'
 const a=randomSite(++s.siteSeq,form,Math.floor(rng()*4294967296),v.x,v.z,v.angle||0)
 a.salvage=true
 s.sites.push(a);s.nav=null
 return a
}
export function overlapsSite(s,x,z,r){
 return s.sites?.some(a=>!a.salvage&&sq(a.x-x,a.z-z)<(a.r+r+.4)**2)
}
export function clearSalvage(s,x,z,r,lot){
 const remove=a=>a.salvage&&(lot?pointGap(lot,a)<a.r+.4:sq(a.x-x,a.z-z)<(a.r+r+.4)**2)
 if(s.sites?.some(remove)){
  s.sites=s.sites.filter(a=>!remove(a))
  s.nav=null
 }
}


// Treasure is generated only when it can be placed. A full vault and bag
// leave the find sealed for a later visit without awarding a second omen.
const hoards={
 wing:['boots','cloak','pilum','warbow'],urn:['pendant','ring','staff','falx'],
 war:['gladius','scutum','galea','hamata','dawn'],harvest:['tools','gloves','shield','aegis'],
 gate:['greatmaul','greataxe','pike','hasta'],columns:['mace','manica','mail','axe'],
 bones:['stiletto','pugio','ruby','frost'],cache:['dawn','thorn','aegis','staff','hamata'],
 wreck:['bow','pilum','hammer','warbow','mail']
}
export function findTreasure(s,u,a){
 if(a.claimed||u.team!==0||!canPack(u))return ''
 const p=s.players[0],bag=u.bag??=[],vault=p.vault
 const dst=bag.length<bagSize(u)?bag:vault.length<vaultSize(p)?vault:null
 if(!dst)return 'Make room in your bag or vault'
 const roll=rand(a.seed^0x55fa312e),keys=hoards[a.form],key=keys[Math.floor(roll()*keys.length)]
 const spec=wares[key]
 const level=Math.min(12,Math.max(spec.level||1,packLevel(u)))
 const quality=Math.max(spec.quality||0,roll()<(a.form==='cache'?.38:.12)?3:roll()<.6?2:1)
 const item=mint(s,key,quality,level)
 if(spec.slot==='weapon'){
  item.element=a.element
  item.conversion=quality===3?.75:quality===2?.5:.25
 }
 item.origin=siteName(a)
 dst.push(item)
 a.claimed=true;a.find=key
 if(dst===bag&&u.autoEquip)autoFit(u)
 return spec.name+' → '+(dst===vault?'vault':u.worn?.[spec.slot]===item?'equipped':'bag')
}
export function attackOmen(u,now){
 return u.omen?.positive&&u.omen.until>now?u.omen.element:null
}
export function omenHit(s,u,v,shot){
 if(v.kind!=='u'||v.hp<=0)return
 const power=shot?shot.relic:attackOmen(u,s.time)
 if(power==='frost')v.frozen=Math.max(v.frozen||0,s.time+3)
 if(power==='poison'&&canPack(v)){
  // Multiple strikes refresh venom without postponing its next pulse.
  v.venom={until:s.tick+60,next:v.venom?.next??s.tick+10,source:u.id}
 }
}
function pulse(s,u,amount,destroy,byUnit){
 if(amount>0)u.hp=Math.min(u.max,u.hp+u.max*amount)
 else{
  u.hp+=u.max*amount;u.hurt=s.time+.26
  if(u.hp<=0)destroy(s,u,byUnit?.hp>0?byUnit:undefined)
 }
}
export function advanceSite(s,u,destroy,message){
 if(u.venom){
  if(s.tick>=u.venom.next){
   u.venom.next+=10
   pulse(s,u,-.005,destroy,s.index.get(u.venom.source))
   if(u.hp<=0)return
  }
  if(s.tick>=u.venom.until)delete u.venom
 }
 const o=u.omen
 if(o){
  if(o.next&&s.tick>=o.next){
   o.next+=30
   pulse(s,u,o.positive?.006:o.element==='fire'?-.012:-.006,destroy)
   if(u.hp<=0)return
  }
  if(s.time>=o.until)delete u.omen
 }
 if(!canPack(u)||u.embarked||u.hidden||u.post||u.fall||u.up||u.lift>.4||u.team<0){
  if(u.vigil)delete u.vigil
  return
 }
 if(u.team===0&&u.hp>0&&s.sites?.length)scoutCoffers(s,u,message)
 const a=nearestSite(s,u.x,u.z,reach)
 if(!a||sq(a.x-(u.oldX??u.x),a.z-(u.oldZ??u.z))>reach**2){
  if(u.vigil)delete u.vigil
  return
 }
 if(u.visitedSites?.includes(a.id)){
  if(u.vigil)delete u.vigil
  if(!a.claimed&&!u.team&&s.tick%10===0){
   const item=findTreasure(s,u,a)
   if(a.claimed)message(s,siteName(a)+' · '+item)
  }
  return
 }
 const visit=u.vigil?.id===a.id?u.vigil:(u.vigil={id:a.id,ticks:0,elapsed:0})
 visit.elapsed=++visit.ticks/10
 if(visit.ticks<a.duration*10)return
 delete u.vigil
 ;(u.visitedSites??=[]).push(a.id)
 a.revealed=true
 const next=a.element==='poison'||a.element==='fire'&&!a.positive?s.tick+30:0
 u.omen={id:a.id,element:a.element,positive:a.positive,until:(s.tick+10*a.lifetime)/10,next}
 if(!u.team){
  const found=findTreasure(s,u,a)
  message(s,(u.nickname||items[u.def].title)+' · '+omenInfo(a).name+' · '+a.lifetime+'s'+(found?' · '+found:''))
  s.lastOmen={at:s.time,unit:u.id,site:a.id,positive:a.positive,element:a.element}
 }
}

