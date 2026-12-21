import {auraRadius} from './gear-bonus.js'

// The field follows the ground, including when a bearer stands on a rampart.
// Use the same horizontal distance, team and visibility rules as legendAura.
const tones={
 attack:{line:'#ffc162',light:'#fff2ba',shade:'#65310d',name:'Damage'},
 guard:{line:'#71ddff',light:'#dcfaff',shade:'#0d4969',name:'Protection'}
}
const allied=v=>v?.kind==='u'&&v.team===0&&v.hp>0&&!v.dead&&!v.hidden&&!v.embarked
const clipped=p=>p.x===-1e4&&p.y===-1e4
const turn=Math.PI*2
function diamond(g,x,y,r){
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.75,y);g.lineTo(x,y+r);g.lineTo(x-r*.75,y)
 g.closePath();g.fill();g.stroke()
}
function boundary(g,s,scene,v,tone,scale,crowded){
 const steps=scale<14?40:scale<40?64:96
 const perimeter=new Path2D(),corners=[]
 for(let j=0;j<steps;j++){
  const a=turn*j/steps
  const p=scene.project(v.x+auraRadius*Math.sin(a),v.z+auraRadius*Math.cos(a),.08)
  // The perspective camera can cut through a circle. Never join its
  // near-plane sentinel to the opposite edge of the screen.
  if(clipped(p))return
  perimeter.lineTo(p.x,p.y)
  if(j%(steps/4)===0)corners.push(p)
 }
 perimeter.closePath()
 g.save()
 const pulse=.5+.5*Math.sin(s.time*2.35)
 g.globalAlpha=crowded?.53:.96
 if(!crowded){
  g.fillStyle=tone.line+'0b';g.fill(perimeter)
 }
 g.strokeStyle='#10151ed6';g.lineWidth=3.35;g.stroke(perimeter)
 g.strokeStyle=tone.line;g.lineWidth=1.55;g.stroke(perimeter)
 g.setLineDash([6,20]);g.lineDashOffset=-s.time*6;g.lineWidth=2;g.strokeStyle=tone.light;g.stroke(perimeter)
 g.setLineDash([]);g.lineWidth=1;g.strokeStyle=tone.shade;g.fillStyle=tone.light
 if(!crowded)for(const p of corners)diamond(g,p.x,p.y,3.8+pulse)
 g.restore()
}
function insignia(g,x,y,kind){
 g.save();g.translate(x,y)
 g.fillStyle=tones[kind].light
 g.beginPath()
 if(kind==='guard'){
  g.moveTo(0,-6.8);g.lineTo(5.6,-4.8);g.quadraticCurveTo(6,3,0,6.6)
  g.quadraticCurveTo(-6,3,-5.6,-4.8);g.closePath();g.fill()
  g.fillStyle=tones.guard.shade;g.beginPath();g.moveTo(0,-4.9);g.lineTo(3.9,-3.6)
  g.quadraticCurveTo(3.8,1.2,0,4.35);g.closePath();g.fill()
 }else{
  g.rotate(.73)
  g.moveTo(0,-8);g.lineTo(1.9,-5);g.lineTo(1.35,1.2);g.lineTo(-1.35,1.2);g.lineTo(-1.9,-5)
  g.closePath();g.fill();g.fillRect(-4.3,1.7,8.6,1.6);g.fillRect(-.9,3,1.8,4);g.fillRect(-1.55,6.7,3.1,1.5)
 }
 g.restore()
}
function badge(g,scene,v,w,h,size,occupied){
 const {kind,power}=v.worn.weapon.aura,tone=tones[kind]
 const top=scene.anchor(v,scene.heightOf(v)+((v.hero||v.royal) ? .25 : 0))
 if(clipped(top)||top.x<0||top.x>w||top.y>h+38)return
 const text=tone.name+' +'+power+'%'
 const width=Math.ceil(g.measureText(text).width)+43,r=width*.5
 const x=Math.round(Math.max(r*size+4,Math.min(w-r*size-4,top.x)))
 const y0=top.y-(v.hero||v.royal?54:31)-(v.riding?7:0)-(v.up?7:0)
 let y=Math.round(y0)
 // Avoid covering other percentage labels in tight groups.
 for(let lane=0;lane<5;lane++){
  if(y<13*size||occupied.some(p=>Math.abs(p.x-x)<(r+p.r+3)*size&&Math.abs(p.y-y)<26*size)){
   y=Math.round(y0-(lane+1)*26*size);continue
  }
  occupied.push({x,y,r})
  g.save();g.translate(x,y);g.scale(size,size)
  const bg=g.createLinearGradient(-r,0,r,0)
  bg.addColorStop(0,tone.shade);bg.addColorStop(.31,'#101d2af5');bg.addColorStop(1,'#111821ed')
  g.beginPath();g.moveTo(-r,0);g.lineTo(-r+8,-11);g.lineTo(r-6,-11);g.lineTo(r,0);g.lineTo(r-6,11);g.lineTo(-r+8,11);g.closePath()
  g.lineWidth=3;g.strokeStyle='#0a0c12bd';g.stroke();g.fillStyle=bg;g.fill()
  g.lineWidth=1;g.strokeStyle=tone.line;g.stroke()
  insignia(g,-r+15,0,kind)
  g.fillStyle=tone.light;g.fillText(text,-r+28,.5)
  g.fillStyle=tone.line;g.fillRect(-r+23,-6,.8,12)
  g.restore()
  return
 }
}

export function markLegends(s,scene,canvas,selection){
 if(!selection?.length)return
 const fields=[]
 const w=globalThis.innerWidth||canvas.width,h=globalThis.innerHeight||canvas.height
 for(const v of selection){
  const aura=v?.worn?.weapon?.aura
  if(!aura||!tones[aura.kind]||!allied(v))continue
  const p=scene.anchor(v)
  if(clipped(p)||p.x<0||p.x>w||p.y<0||p.y>h)continue
  fields.push(v)
 }
 if(!fields.length)return
 const g=canvas.getContext('2d'),scale=scene.scale(),size=Math.max(.94,Math.min(1.68,h/840))
 const occupied=[]
 g.save()
 g.lineJoin='round';g.lineCap='round';g.setLineDash([])
 for(const v of fields)boundary(g,s,scene,v,tones[v.worn.weapon.aura.kind],scale,fields.length>3)
 // One pair of small markers per ally at most. Overlapping sources of
 // the same kind never suggest a second, stacking benefit.
 g.lineWidth=1.1;g.strokeStyle='#142031'
 for(const u of s.things){
  if(!allied(u))continue
  let attack=false,guard=false
  for(const v of fields){
   if(v===u||(u.x-v.x)**2+(u.z-v.z)**2>auraRadius**2)continue
   if(v.worn.weapon.aura.kind==='attack')attack=true
   else guard=true
   if(attack&&guard)break
  }
  if(!attack&&!guard)continue
  const p=scene.anchor(u)
  if(p.x<0||p.x>w||p.y<0||p.y>h)continue
  const y=p.y+Math.max(7,scale*(u.r+.13)*.75)+4*size
  if(attack){g.fillStyle=tones.attack.line;diamond(g,p.x-(guard?4*size:0),y,4*size)}
  if(guard){g.fillStyle=tones.guard.line;diamond(g,p.x+(attack?4*size:0),y,4*size)}
 }
 g.font='bold 13px Alegreya, sans-serif';g.textAlign='left';g.textBaseline='middle'
 fields.sort((a,b)=>b.worn.weapon.aura.power-a.worn.weapon.aura.power)
 for(const v of fields)badge(g,scene,v,w,h,size,occupied)
 g.restore()
}
