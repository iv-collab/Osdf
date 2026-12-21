import {B,items,clamp} from './world.js'
import {width,isGate,isReady} from './walls.js'

// Same clear opening as the navigation grid. The owner can route through
// an automatic gate before the bars have started moving. An enemy never can.
const opening=1.22
const raiseRate=1.45,lowerRate=1.12
function traffic(s,b,locking){
 const a=b.angle||0,c=Math.cos(a),q=Math.sin(a),depth=width(b)
 for(const u of s.things){
  if(u.kind!=='u'||u.team!==b.team||!(u.hp>0)||u.dead||u.hidden||u.embarked||u.fall||
     (u.post&&u.phase!=='approach')||items[u.def]?.ship)continue
  const dx=u.x-b.x,dz=u.z-b.z
  const across=Math.abs(dx*c-dz*q),along=dx*q+dz*c
  // Check a body's overlap with the actual throat, including a large
  // engine whose centre has passed the arch but whose tail is still in it.
  const radius=u.r||.46
  const edge=Math.max(0,across-opening),end=Math.max(0,Math.abs(along)-depth)
  if(edge*edge+end*end<=radius*radius+1e-8)return true
  if(locking||across>opening+1e-8)continue
  // At the simulation's ten ticks per second, give fast cavalry enough
  // lead to lift the bars. A stationary unit off to one side stays clear.
  const prior=((u.oldX??u.x)-b.x)*q+((u.oldZ??u.z)-b.z)*c
  const closing=Math.min(9,Math.max(0,(Math.abs(prior)-Math.abs(along))*10))
  if(end<=Math.max(3.2,closing*(1/raiseRate+.1)+radius)+1e-8)return true
 }
 return false
}

export function setGateMode(s,p,b,mode){
 if(!p||p.dead||s.result||s.players[p.id]!==p||!isReady(b)||!isGate(items[b.def])||
    b.team!==p.id||s.index.get(b.id)!==b)return 'Select a finished gate you own'
 if(mode!=='open'&&mode!=='locked'&&mode!=='auto')return 'Choose a gate mode'
 if(mode==='open'&&b.def!==B[45].id)return 'Only stone gates can be held open'
 const locked=mode==='locked',hold=mode==='open'
 if(locked&&!b.locked&&traffic(s,b,true))return 'Wait for the passage to clear'
 if(locked!==!!b.locked){
  s.nav=null
  s.paths.clear()
 }
 b.locked=locked
 b.holdOpen=hold
 return locked?'Gate locked':hold?'Gate held open for friendly troops':'Gate opens for friendly troops'
}

export function gateTick(s,b,dt){
 if(!isReady(b)||!isGate(items[b.def]))return
 const active=!b.locked&&(b.holdOpen&&b.def===B[45].id||traffic(s,b,false))
 const prior=clamp(b.open||0,0,1)
 b.open=clamp(prior+dt*(active?raiseRate:-lowerRate),0,1)
 if((active&&prior===0)||(!active&&prior===1))s.gateSound={t:s.time,x:b.x,z:b.z}
}
