import {B,dist} from './world.js'
import {footprint} from './scale.js'
import {clanLot} from './clan-growth.js'

const landmarks=['baugr','konungr','valdemar','gullinn','rikets','cathedral','stave']
// Reuse existing definitions for work, defence, rendering and training.
// Each line gives the minimum resident population and the building index.
const works=[
 [8,10,'lumber'],[10,4,'market'],[10,13,'quarry'],[12,27,'archery'],
 [12,26,'barracks'],[14,7,'farm'],[15,30,'dock'],[16,28,'stable'],
 [18,14,'mine'],[18,41,'sanctum'],[20,29,'siege'],[20,35,'monastery'],
 [22,8,'mill'],[24,31,'forge'],[26,32,'armoury'],[28,56,'gate'],
 [30,39,'university'],[36,42,'outpost'],[45,0,'town'],[55,47,'keep']
]
const names={monastery:'Monastery',university:'University',town:'Town Centre',keep:'Keep',mine:'Mining Camp'}
const milestone={baugr:20,konungr:24,valdemar:34,gullinn:38,rikets:48,cathedral:52,stave:75}

// Only completed, surviving buildings confer a benefit. First-time royal
// musters belong to the clan, not the building, so demolition cannot repeat
// the grant. The regular recruitment system enforces the 100-unit limit.
function tribute(s,p,g,buildings){
 const n=p.norse
 for(const key of landmarks)n[key]=false
 n.docks=0
 for(const b of buildings){
  if(b.def===B[30].id)n.docks++
  if(!landmarks.includes(b.norse))continue
  n[b.norse]=true
  if(b.norse==='konungr'){
   if(!n.called){n.called=true;n.callPending=1+g.halls.length}
   b.feastAt??=s.time+60
   if(s.time>=b.feastAt){p.stock.food+=10+5*g.halls.length;b.feastAt+=60}
  }
  if(b.norse==='rikets'&&!n.retinueCalled){
   n.retinueCalled=true;n.riketsGuard=10
  }
  if(b.norse==='cathedral'){
   b.titheAt??=s.time+30
   b.parish??=22
   if(s.time>=b.titheAt){
    const count=g.halls.filter(h=>dist(h,b)<=b.parish+(n.procession?15:0)).length
    p.stock.gold+=Math.min(count,20)*12.5
    b.parish=Math.min(s.map.size*1.5,b.parish+3)
    b.titheAt+=30
   }
  }
 }
}
function produce(s,p,g,built,dt){
 const hours=g.workers.length*dt,bank=p.stock
 const has=j=>built.has(B[j].id)
 // Settlers can collect loose stone by hand. Workshops add income only
 // with workers ashore and stop paying as soon as the building falls.
 bank.stone+=hours*(has(13)?.27:.11)
 if(has(10))bank.wood+=hours*.105
 if(has(4))bank.gold+=hours*.12
 if(has(14))bank.iron+=hours*.07
 if(has(7)&&!s.w.winter)bank.food+=hours*(has(8)?.14:.1)*(s.w.rain?1.25:s.w.kind==='Drought'?.7:1)
 if(has(35))bank.faith+=dt*.35
 if(has(0))bank.gold+=dt*.45
}
function advance(s,p,b,dt){
 if(!(b?.hp>0)||b.team!==p.id||!b.site||b.kind!=='b'||!b.clanSite||!(b.duration>0))return
 const next=Math.min(1,b.site+dt/b.duration)
 b.hp=Math.min(b.max,b.hp+b.max*.85*(next-b.site))
 b.site=next
 if(next<1)return true
 b.site=0
 if(b.max-b.hp<1e-7)b.hp=b.max
 if(b.clanSite==='gate')s.nav=null
 p.norse.districtAt=s.time+4
}
function place(s,p,spawn,item,key,cost,post,landmark){
 for(const k in cost)p.stock[k]-=cost[k]
 for(const v of post.clear)v.amount=0
 const b=spawn(s,p,item,post.x,post.z)
 if(post.scale<1){b.r*=post.scale;b.townScale=post.scale}
 Object.assign(b,{angle:post.angle,clanSite:key,site:.01,duration:item.seconds,
  hp:b.max*.1585,nickname:landmark?.name||p.banner+' '+(names[key]||item.title)})
 if(landmark)b.norse=key
 if(key==='dock')b.berth=post.berth
 if(key==='gate'){b.span=5.6;b.palisade=true;delete p.norse.gateLot}
 if(key==='valdemar'||key==='rikets'){
  b.atk=key==='rikets'?31:24
  b.range=18
 }
 p.norse.districtId=b.id
 s.nav=null
 return b
}

export function clanDistricts(s,p,g,spawn,sites,dt=1){
 if(p.dead||!p.norse||!g.capital||p.id>-3)return
 const n=p.norse,hands=g.workers.length
 const buildings=g.own.filter(u=>u.kind==='b'&&u.hp>0&&!u.site)
 const built=new Set(buildings.map(b=>b.def))
 tribute(s,p,g,buildings)
 produce(s,p,g,built,dt)
 if(hands>=20||p.pop>=60)p.era=Math.max(4,p.era)
 if(!hands)return
 if(n.districtId){
  if(advance(s,p,s.index.get(n.districtId),dt))return
  delete n.districtId
 }
 if(hands<6||n.districtAt>s.time)return
 const reserve={wood:g.halls.length<4?120:50,gold:80}
 const affordable=cost=>Object.keys(cost).every(k=>p.stock[k]>=cost[k]+(reserve[k]||0))
 const count=buildings.filter(v=>landmarks.includes(v.norse)).length
 // One live construction project at a time. Never spend the Longhouse
 // reserve or bank a free building if all surrounding lots are blocked.
 n.districtAt=s.time+12
 const cramped=s.map.mapScale===1
 let searched=false,failedRadius=Infinity
 for(const landmark of sites){
  const {item,key,cost}=landmark
  if(!milestone[key]||built.has(item.id)||p.pop<milestone[key]||!affordable(cost))continue
  if(key==='stave'&&(p.era<4||count<3))continue
  if(footprint(item)>=failedRadius)continue
  const q=clanLot(s,p,g.capital,'district',item)
  if(q)return place(s,p,spawn,item,key,cost,q,landmark)
  searched=true
  failedRadius=footprint(item)
 }
 // Reuse a failed radius check for larger work sites. The dock uses
 // a shoreline search and the gate must join a paid palisade section.
 for(const [pop,id,key] of works){
  const item=B[id]
  if(p.pop<pop||built.has(item.id)||!affordable(item.fee))continue
  // Avoid using the last large plots for a second administrative centre
  // or a generic keep before the clan has raised its own royal district.
  if((key==='town'||key==='keep')&&count<3)continue
  const kind=key==='dock'||key==='gate'?key:'district'
  if(kind==='district'&&footprint(item)>=failedRadius)continue
  const anchors=kind==='gate'?buildings.filter(v=>v.def===B[43].id):[g.capital]
  for(const anchor of anchors){
   const q=clanLot(s,p,anchor,kind,item)
   if(q)return place(s,p,spawn,item,key,item.fee,q)
   searched=true
  }
  if(kind==='district')failedRadius=footprint(item)
 }
 if(searched)n.districtAt=s.time+(cramped?48:30)
}
