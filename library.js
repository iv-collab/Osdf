import * as T from 'three'
import {I,SECS} from './icons.js'
import {bespoke,modelFor} from './companyModels.js'
import {items,eras,nations,roman,isBuild,isUnit,warrior,rand,B} from './world.js'
import {tree,deposit,leafAtlas,vegetationMaterial} from './terrain.js'
import {stonePart} from './stone-combat.js'
import {isFort,isGate} from './walls.js'
import {fortModel} from './fortmodel.js'
import {building} from './buildings.js'
import {character} from './units.js'
import {softwarePortrait} from './fallback.js'
import data from './data.json'
import sources from './refs.json'

const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const svg=i=>'<svg class="lc-icon" aria-hidden="true" viewBox="0 0 64 64">'+(I[i]||I.star)+'</svg>'
const opt=(v,n)=>'<option value="'+esc(v)+'">'+esc(n)+'</option>'
const isBase=x=>isBuild(x)||x.s.endsWith('set')&&x.s!=='landset'
const isTerrain=x=>['landset','resources','seasons','Skirmish'].includes(x.s)
const groups=Object.fromEntries(SECS.map(([s,n])=>[s,n]))
const advice={
 Mill:'Increases food output by 30% for every friendly farm within 10 m. Additional mills covering the same field do not stack.',
 'House':'Expand a home in Court for three extra beds and six honor. Keep loyalty above 50%, store 60 food and leave room for a worker.',
 'Bakery':'The kitchen hosts banquets. Reach Village and add a sheep farm to make cheese.',
 'Granary':'A granary keeps turnips and potatoes available in winter. In Era II, modernize the granary to raise its farm bonus from 8% to 12%.',
 'Aveline':'Choose Hero to focus on Aveline. Rally gives nearby troops +18% attack for 15 seconds and recharges in 45 seconds.',
 'Hall of Glory':'Open Heroes to recruit Dorian for 4,500 gold or recall a fallen hero. This hall also trains elite troops.',
 'Farm field':'Select a finished farm and choose Potatoes for 15 wood. Change crops at Court under Settlement. Potatoes replace grain on that plot and supply the kitchen. Modernize for +10% base yield per level, up to 40%. Build within 10 metres of a mill for +30% yield and near water for a second bonus. Fields lie fallow in winter.',
 Food:'Send workers to berries, sheep, deer or river shoals. Boats catch 4 food per second until the river freezes. Workers can fish through ice. River farms earn 25% more food, or 50% more for Egypt.',
 Wood:'Build a lumber camp near the forest to shorten the workers’ return trip. Each tree supplies up to 0.5/s across all workers. A sawpit provides additional wood.',
 Stone:'Pale rock marks a stone deposit. High ground gives a 10% bonus, up to 0.5/s.',
 Iron:'Look for rust-coloured seams in dark rock. A mine and bloomery each add up to 0.5/s.',
 Gold:'Gold seams gleam yellow. The Caliphate gathers 10% more gold. Markets and trading posts add income.',
 Faith:'Temples, cathedrals and great temples produce faith for your nation.',
 Influence:'Each enemy unit defeated grants 2 influence. Courthouses and sacred sites provide a steady income.',
 Spring:'Rain boosts farms by 25% and mud slows movement by 10%.',
 Summer:'Sunlight raises farm output by 10%. A drought reverses that advantage.',
 Autumn:'Wind favours eastward fire. Autumn rain gives way to fog.',
 Winter:'Farm production stops and the river freezes. Troops move 15% slower unless they are from Rus.',
 Drought:'Farms yield 30% less and bodies decay faster.',
 'Heavy rain':'Farms yield 25% more. Ranged attacks lose 20% of their reach and units move 10% slower.',
 Blizzard:'Ranged attacks lose half their reach. Ice allows troops to cross away from bridges.',
 Fog:'Ranged attacks lose 30% of their reach.'
}
for(const i of B)if(isFort(i))advice[i.n]=stonePart(i)?i.m.Abilities+' Posted shooters gain 3 m of base range.':(isGate(i)?'Unlock to let friendly troops pass. Lock to bar the passage. ':'Connect sections by snapping their ends together. ')+'Right-click with infantry to take one of three posts. Archers gain 3 m of base range and cover reduces incoming arrow damage by 15%.'
const skirmish=[
 ['Sunlight','sun',advice.Summer,{Farms:'+10% yield',Seasons:'Spring and summer'}],
 ['Wind','leaf','Fire with the wind to engage first. Gusts affect ranged shots throughout the year.',{East:'Longer range',West:'Shorter range','North or south':'No change'}],
 ['Rain','rain',advice['Heavy rain'],{'Fire stone':'Attack bonus falls from 22% to 11%',Seasons:'Spring and autumn'}],
 ['Frozen river','snow',advice.Winter,{Crossings:'The ice opens new routes around defended bridges.',Blizzard:'Ranged attacks lose half their reach.'}],
 ['Mineral deposits','pick','All miners at one outcrop share up to 0.5/s. Spread workers across deposits and place a storehouse nearby.',{Stone:advice.Stone,Iron:advice.Iron,Gold:advice.Gold}],
 ['Forest camps','log',advice.Wood,{'Starting supply':'135 wood per tree','Drop-off points':'Lumber camp, storehouse or manor'}],
 ['Influence','banner',advice.Influence,{Courthouse:'+0.25 per second','Sacred site':'+0.5 per second','Thing assembly hall':'+10% passive income'}]
]
const seeAlso={
 Stone:4,Gold:4,Iron:4,Mine:4,Quarry:4,'Mountain pass':4,'Rolling hills':4,
 'Mixed forest':5,'Pine taiga':5,Wood:5,'Lumber camp':5,Influence:6,Courthouse:6,
 Food:0,'Farm field':0,'Meadow and farmland':0,Spring:2,Summer:0,Autumn:1,Winter:3,Blizzard:3,
 'River with ford':3,'Heavy rain':2,'Post windmill':1,Mill:1,'Steppe grassland':1
}
const extra={
 lH:['Helmets','shield'],lB:['Armour','shirt'],lS:['Shields','shield'],lW:['Weapons','sword']
}
function notes(){
 const entries=skirmish.map(([n,i,t,m])=>({n,i,t,m,s:'Skirmish',k:'Weather and resources'}))
 for(const [k,list] of Object.entries(data.gear)){
  const [s,i]=extra[k]
  for(const a of list) entries.push({s,i,n:a.n,k:'Equipment',e:a.e,m:{Weight:a.w+' kg',Protection:a.p,Damage:a.d}})
 }
 const {squad:S,diplo:D}=data
 const push=(s,i,n,m,t='')=>entries.push({s,i,n,k:s,m,t})
 push('Squads','banner','Unit counts',Object.fromEntries(Object.entries(S.size).map(([k,v])=>[k.replace(/-/g,' '),v])))
 for(const tier of S.perks)push('Squads','star','Tier '+tier.t+' perks',Object.fromEntries(tier.p.map(a=>[a.n,a.d])))
 push('Squads','worker','Soldier traits',Object.fromEntries(S.traits.map(a=>[a.n,a.d])))
 push('Squads','shirt','Personal details',{Accessories:S.acc.map(a=>a.n).join(', '),'Given names':S.names.join(', ')})
 push('Diplomacy','card','Letters',Object.fromEntries(D.rules.map((r,j)=>['Rule '+(j+1),r])))
 push('Diplomacy','aura','Relations',Object.fromEntries(D.att.map(([n,s])=>[s,n])))
 push('Diplomacy','relic','Foreign courts',Object.fromEntries(D.lords.map(l=>[l.n,l.p+' · '+l.d])))
 for(const cat of new Set(D.clauses.map(c=>c.g))){
  const m={}
  D.clauses.filter(c=>c.g===cat).forEach((c,j)=>m['Clause '+(j+1)]=c.t.replace(/{(\w+)}/g,(_,k)=>({n:'10',nation:'France',region:'the valley',goods:'grain'})[k]||k))
  push('Diplomacy','card',cat+' proposals',m,'Sample terms for a diplomatic letter.')
 }
 return entries
}

// Cutaway terrain samples reuse the scenery, vegetation shader and mineral
// meshes from the skirmish map. Their local buffers belong to the turntable.
function landscape(x,season,sky,atlas){
 const group=new T.Group(),n=x.n,has=re=>re.test(n),R=rand(753+n.length)
 const {sin,cos,hypot,max,min,abs,PI}=Math
 const sand=has(/Desert|Oasis/),ice=has(/glacier/),snow=season==='Winter'||ice,
 fall=season==='Autumn',dry=season==='Summer'||has(/Steppe|Drought/),
 forest=has(/forest|taiga|Wood|Forest/),mountain=has(/Mountain|glacier/),
 coast=has(/coast|shore/),cliff=has(/cliff/),oasis=has(/Oasis/),marsh=has(/Marsh/),
 river=has(/river|River/)||x.s==='seasons'||has(/Rain|Wind/),wet=river||coast||oasis||marsh,
 ore=has(/Stone|Iron|Gold|Mineral|Food/),road=has(/road|Siege|village|Cleared|Influence|Faith/),
 hill=has(/Hilltop/),terraces=has(/Vineyard/),scar=has(/scar/),plain=has(/Steppe|Open valley|Meadow/)
 const U={uTime:{value:0},uBreeze:{value:sky==='Wind'?.98:.32},uSnow:{value:+snow},uSummer:{value:+dry},uFall:{value:+fall}}
 const leaf=vegetationMaterial(U,atlas),local=new Set([leaf]),active=[]
 const own=v=>(local.add(v),v)
 function put(geo,material,x=0,y=0,z=0){
  const o=new T.Mesh(own(geo),material);o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);group.add(o);return o
 }
 const path=(x,z)=>abs(x+.16*z+.33*sin(z*.86))
 const bump=(x,z)=>sin(x*1.6+z)*.034+cos(z*2.7-x)*.044+sin(x*3.67-z*4.83)*.019
 function height(x,z){
  let t=1+bump(x,z)
  if(mountain)t+=max(0,3.8-hypot(x+2.55,z+1.4)*1.24,2.85-hypot(x-2.85,z+.64)*1.14)+bump(x*2,z*2)*2
  if(hill)t+=min(2.1,max(0,4.6-hypot(x+.9,z+.82)))
  if(terraces)t+=max(0,Math.floor((-z+3.6)*.66)*.35)
  if(sand&&!oasis)t+=.66*sin(.9*x+sin(z))+.21*sin(x+z*2.1)
  if(has(/Rolling|valley/))t+=.64+.46*cos(x*.74-z*.46)-.42*cos(x*.49+z)
  if(river)t+=max(-.82,min(.31,(abs(x-.8*sin(z*.7))-1.61)*.75))
  if(coast)t+=max(-.8,min(cliff?1.82:.22,(.88-z+.6*sin(1.05*x))*(cliff?2.45:.73)))
  if(marsh)t+=-.35+.27*sin(x*1.32+z*.48)+.22*cos(z*1.6)
  if(oasis)t+=max(-.78,min(.35,(hypot(x-.8,z-.7)-2.5)*.8))
  if(scar)t+=-.45*cos(1.16*hypot(x,z))*.7
  return max(.06,t)
 }
 const positions=[],colors=[],ix=[],N=112,L=40
 const palette=sand?0xeabc72:snow?0xd4e2eb:scar?0x514138:fall?0xa38b45:dry?0xb7ad51:0x7d9d41
 for(let j=0;j<=L+1;j++)for(let i=0;i<N;i++){
  const a=i*2*PI/N,r=min(L,j)*6/L,x=sin(a)*r,z=cos(a)*r,y=j>L?0:height(x,z)
  positions.push(x,y,z)
  const rough=R()*.23+.93+.085*sin(x*3+z*4)+.107*sin(x*2-z)
  let tint=palette
  if(mountain&&y>1.55||cliff&&y>1.32&&y<2.6)tint=0x938e7f
  if(wet&&y<.93)tint=marsh?0x647143:0xe6c682
  if(road&&path(x,z)<.69)tint=has(/Roman/)?0xbbb09a:0xb88454
  if(snow||mountain&&y>3.5+bump(x,z))tint=0xc9dce6
  const c=new T.Color(tint).multiplyScalar(rough)
  if(j>L)c.set(0x362619)
  colors.push(c.r,c.g,c.b)
  const k=j*N+i,l=j*N+(i+1)%N
  if(j)ix.push(k-N,k,l,l,l-N,k-N)
 }
 function geometry(p,c,indices){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  if(indices)g.setIndex(indices)
  g.computeVertexNormals()
  return g
 }
 const soil=own(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 put(geometry(positions,colors,ix),soil)
 if(wet){
  const wave=[],sea=[],deep=new T.Color(snow?0x95c1d9:marsh?0x376f66:0x205d78),shoal=new T.Color(snow?0xc0e2e8:marsh?0x71a47d:0x41bdb2)
  for(let j=0;j<positions.length;j+=3){
   const x=positions[j],z=positions[j+2],h=positions[j+1],edge=j>=3*N*(L+1)
   const tint=deep.clone().lerp(shoal,min(1,h*1.51)).multiplyScalar(edge?.4:.9+.18*R())
   wave.push(x*.9996,edge?0:.69+R()*.016,z*.9996);sea.push(tint.r,tint.g,tint.b)
  }
  const surface=put(geometry(wave,sea,ix),own(new T.MeshPhongMaterial({vertexColors:true,shininess:46,specular:0x547773})))
  surface.castShadow=false
  if(!snow){
   const edges=[]
   for(let j=0;j<260;j++){
    const x=R()*11.3-5.65,z=R()*11.3-5.65
    if(hypot(x,z)<5.55&&height(x,z)<.69)edges.push(x,.713,z,x+R()*.26+.064,.713,z+.036)
   }
   const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(edges,3))
   const lines=new T.LineSegments(g,own(new T.LineBasicMaterial({color:0xb4e4e6,opacity:.68,transparent:true})))
   group.add(lines)
   active.push(t=>{surface.position.y=.012*sin(t*1.7);lines.position.z=.19*sin(t*.71);lines.position.y=.012*sin(t*1.7)})
  }
 }
 const templates=new Map()
 function scenery(kind,x,z,scale,rot=R()*2*PI){
  if(!templates.has(kind))templates.set(kind,['pine','oak','palm','stump'].includes(kind)?tree(R,kind):deposit(R,kind))
  const o=put(templates.get(kind),leaf,x,height(x,z),z);o.customDepthMaterial=leaf.userData.depth
  o.rotation.y=rot;o.scale.setScalar(scale)
 }
 function place(item,x,z,r,spin=0){
  const o=building(item,3,'France','#255fa0')
  o.scale.multiplyScalar(r);o.position.set(x,height(x,z),z);o.rotation.y=spin;group.add(o)
  if(o.userData.tick)active.push(t=>o.userData.tick(t,U.uBreeze.value))
 }
 if(ore){
  const types=has(/Mineral/)?['stone','iron','gold']:[n.toLowerCase()]
  if(types.length>1){
   scenery('stone',-2.4,-1.7,2.26);scenery('iron',1.25,-2,2.1);scenery('gold',1.31,1.98,2.28)
  }else{
   scenery(types[0],.4,.4,3.22);scenery(types[0],-2.7,1.8,1.36);scenery(types[0],2.7,-2.05,1.63)
  }
 }
 if(hill)place(B[47],-.9,-.82,2.45)
 if(has(/village|Cleared/)){
  place(B[8],-2.32,-1.05,1.87);place(B[1],1.6,-2.55,1.65,-.5);place(B[1],2.9,-.1,1.8,-.25)
  place(B[7],-2.65,2.03,1.95)
 }
 if(has(/Faith|Influence/))place(B[has(/Faith/)?35:57],0,-1.13,3.54)
 if(has(/Meadow|Sunlight/)){place(B[8],-1.6,-1.92,1.77);place(B[7],1.25,1.2,2.74,.17)}
 if(has(/Siege/)){
  for(const a of [-2.9,0,2.9])place(B[a?44:45],a,-2,1.87)
  place(B[46],3.7,-1.14,1.22)
 }
 if(has(/Siege|Open valley|Roman/)){
  for(let j=0;j<6;j++){
   const red=has(/Open valley/)&&j>=3,
    u=character(warrior(1,3),1,'France',red?'#c73c28':'#255fa0'),
    x=has(/Roman/)?(j%2?-.31:.31):(j%3-1)*1.12,
    z=has(/Roman/)?1.9-Math.floor(j/2)*1.47:has(/Siege/)?1.25+Math.floor(j/3):red?-1.28:1.75
   u.scale.setScalar(.59);u.position.set(x,height(x,z),z);u.rotation.y=has(/Roman/)?-.17:red?0:PI
   group.add(u);active.push(t=>u.userData.tick?.(t,'idle',0))
  }
 }
 if(terraces)for(let j=0;j<5;j++)for(let i=-4;i<=4;i++){
  const z=j*1.48-3.18
  if(hypot(i,z)<5.35)scenery('food',i,z,.55)
 }
 if(has(/Wind/))place(B[8],-2.55,.14,1.8)
 const trees=[]
 for(let j=0;j<108&&!terraces&&!has(/Desert|scar/);j++){
  const a=R()*2*PI,r=5.1*Math.sqrt(R()),x=sin(a)*r,z=cos(a)*r
  if(r<(forest?0:plain?4.7:coast||river?2.8:3.85)||road&&path(x,z)<1.2||height(x,z)<.94||mountain&&height(x,z)>1.6)continue
  if(has(/village|Cleared/)&&z>0||has(/Siege|Wind/)&&x<0||hill&&z>0||plain&&z>0)continue
  if(trees.some(p=>hypot(p[0]-x,p[1]-z)<(forest?1.9:2.55)))continue
  if(!forest&&!oasis&&z>.1&&R()<.8)continue
  trees.push([x,z])
  const kind=oasis?'palm':has(/taiga|glacier/)||R()<(mountain?.88:.35)?'pine':'oak'
  scenery(kind,x,z,(forest?.68:.39)+R()*.42)
 }
 if(has(/Cleared|Forest/))for(let j=0;j<7;j++)scenery('stump',R()*4-2,R()*2+2.2,.73)
 const blades=[],leaves=[]
 for(let j=0;j<1250;j++){
  const a=R()*2*PI,r=Math.sqrt(R())*5.96,x=sin(a)*r,z=cos(a)*r,y=height(x,z)
  if(wet&&y<.68||road&&path(x,z)<.9)continue
  if(j%49===0)scenery('stone',x,z,.09+R()*.28)
  if(snow||sand&&(!oasis||y>1.07)||mountain&&y>1.65||scar)continue
  const h=(.13+R()*.2)*(marsh?1.9:1),c=new T.Color(dry||fall?0xd4b85e:0x8cb641).multiplyScalar(.7+R()*.64)
  for(let k=0;k<3;k++){
   const q=a+2*k,v=cos(q)*.056,w=sin(q)*.056
   blades.push(x-v,y-.03,z-w,x+v,y-.03,z+w,x+w*2,y+h,z-v*2)
   leaves.push(c.r*.25,c.g*.25,c.b*.25,c.r*.35,c.g*.35,c.b*.35,c.r,c.g,c.b)
  }
 }
 if(blades.length)put(geometry(blades,leaves),soil).castShadow=false
 if(['Rain','Snow','Blizzard'].includes(sky)){
  const count=sky==='Blizzard'?470:225
  const drops=new Float32Array(count*6),orig=Array.from({length:count},()=>{const a=R()*PI*2,r=R()**.5*5.5;return [sin(a)*r,cos(a)*r,R()*5]})
  const geo=own(new T.BufferGeometry()),rain=sky==='Rain'
  geo.setAttribute('position',new T.BufferAttribute(drops,3))
  const particles=new T.LineSegments(geo,own(new T.LineBasicMaterial({transparent:true,opacity:rain?.56:.91,color:rain?0xb8dbef:0xffffff})))
  group.add(particles);particles.frustumCulled=false
  const update=t=>{
   for(let j=0;j<count;j++){
    const [x,z,offset]=orig[j],y=6-(offset+t*(rain?7:2))%5,k=j*6
    drops[k]=x+(6-y)*(sky==='Blizzard'?.32:.09);drops[k+1]=y;drops[k+2]=z
    drops[k+3]=drops[k]-(rain?.045:.036);drops[k+4]=y+(rain?.39:.065);drops[k+5]=z
   }
   geo.attributes.position.needsUpdate=true
  }
  update(0);active.push(update)
 }
 group.userData.tick=t=>{U.uTime.value=t;active.forEach(run=>run(t))}
 group.userData.cleanup=()=>local.forEach(o=>o.dispose())
 return group
}

// On browsers without WebGL, rasterize a still when a drag ends.
function softwareView(){
 let box,model,base,yaw,tilt,drag,zoom,element
 function render(){
  const image=softwarePortrait(model,yaw,tilt)
  if(!image)throw Error('No software preview')
  image.className='lc-portrait';image.style.transform='scale('+zoom+')'
  box.replaceChildren(image);element=image
 }
 function reset(){
  yaw=base?.62:.35;tilt=base?.47:.17;zoom=1;render()
 }
 function remove(){
  if(box)box.onpointerdown=box.onpointerup=box.onpointercancel=null
  model?.userData.dispose?.()
  model=box=element=drag=null
 }
 return {software:true,remove,dispose:remove,reset,
  adjust(step){zoom=T.MathUtils.clamp(zoom+step,.65,2.1);element.style.transform='scale('+zoom+')'},
  show(target,x,era,nation){
   remove();box=target;base=isBase(x)
   const item=x.s==='warriors'?warrior(era,x.x)||x:x
   model=bespoke(item)?modelFor(item,'#244e90',true):isFort(item)?fortModel(item,era,nation,'#2457ad',5.6):(base?building:character)(item,era,nation,/England|Rus|Normans/.test(nation)?'#bb3435':'#2868af')
   reset()
   box.onpointerdown=e=>{drag=[e.clientX,e.clientY];box.setPointerCapture(e.pointerId)}
   box.onpointercancel=()=>drag=null
   box.onpointerup=e=>{
    if(!drag)return
    yaw-=(e.clientX-drag[0])*.012
    tilt=T.MathUtils.clamp(tilt+(e.clientY-drag[1])*.007,.03,1.32);drag=null;render()
   }
   return item
  }}
}

// One WebGL context serves every turntable in an open codex. Model assets belong
// to the game and may still be in use when this viewer is closed.
function turntable(){
 const canvas=document.createElement('canvas'), gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)return null
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,100)
 const key=new T.DirectionalLight(0xffefd4,2.1),rim=new T.DirectionalLight(0xc5e3ff,1.8)
 key.position.set(3.2,6,4);rim.position.set(-2,3,-4)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:16})
 key.shadow.bias=-.0002;key.shadow.normalBias=.003
 scene.add(key,rim,new T.HemisphereLight(0xfff8ee,0xcca47f,1.6))
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const platform=new T.Group(), pivot=new T.Group()
 function disc(r,y,h,c){
  const o=new T.Mesh(new T.CylinderGeometry(r,r,h,96),new T.MeshStandardMaterial({color:c,roughness:.72}))
  o.position.y=y;o.receiveShadow=true;platform.add(o)
 }
 scene.add(pivot,platform)
 disc(1.05,-.068,.105,0x283335);disc(1.058,-.026,.018,0xa48a58);disc(1.045,-.012,.022,0x45473c)
 disc(.982,.0005,.003,0x97835b);disc(.966,.002,.003,0x414944)
 let model,base,drag,yaw,pitch,size,span,eye,zoom,frame=0,last=0,moved=false,shown=false,box,clock=0,atlas
 const observer=new ResizeObserver(resize)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function resize(){
  if(!box)return
  const w=box.clientWidth,h=box.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false)
  const half=Math.max(size,span*h/w)/2/zoom
  Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half})
  camera.updateProjectionMatrix()
  render()
 }
 function render(){
  if(!model)return
  camera.position.set(0,eye+Math.sin(pitch)*7,Math.cos(pitch)*7)
  camera.lookAt(0,eye,0)
  pivot.rotation.y=yaw+(reduced||moved?0:Math.sin(clock*.38)*.22)
  if(base)model.userData.tick?.(clock,.65,0,0,(1-Math.cos(clock*1.35))*.5,0)
  else model.userData.tick?.(clock,'idle',0)
  renderer.render(scene,camera)
 }
 function loop(t){
  if(!shown||reduced)return
  frame=requestAnimationFrame(loop)
  if(t-last>40&&!document.hidden&&box?.clientWidth){
   clock+=Math.min(.1,(t-last)/1000);last=t;render()
  }
 }
 function reset(){
  yaw=base?-.63:-.43;pitch=base?.50:.16;zoom=1;moved=false;clock=0;resize()
 }
 // Fit the envelope of a full turn, including off-centre flags, sails and spears.
 function frameModel(){
  const angle=base?.50:.16,co=Math.cos(angle),si=Math.sin(angle)
  let r=1.06*platform.scale.x,lo=-si*r-.12*platform.scale.x,hi=si*r
  const p=new T.Vector3()
  pivot.updateMatrixWorld(true)
  model.traverse(o=>{
   if(!o.isMesh)return
   const count=o.geometry.attributes.position.count
   for(let j=0;j<count;j++){
    o.getVertexPosition(j,p).applyMatrix4(o.matrixWorld)
    const radius=Math.hypot(p.x,p.z)
    r=Math.max(radius,r)
    lo=Math.min(lo,p.y*co-si*radius);hi=Math.max(hi,p.y*co+si*radius)
   }
  })
  size=Math.max(1.7,(hi-lo)*1.14);span=2.25*r;eye=(hi+lo)/2/co
 }
 function remove(){
  shown=false;cancelAnimationFrame(frame);observer.disconnect()
  if(model){model.traverse(m=>{if(m.isSkinnedMesh)m.skeleton?.dispose()});model.userData.cleanup?.();if(model.userData.liveFort)model.userData.dispose?.();pivot.remove(model)}
  canvas.remove();box=null;model=null;drag=null
 }
 function show(target,x,era,nation){
  remove()
  const land=isTerrain(x)
  base=isBase(x)||land
  const item=x.s==='warriors'?warrior(era,x.x)||x:x
  const tint=/England|Rus|Normans/.test(nation)?'#bb3435':'#2868af'
  model=bespoke(item)?modelFor(item,tint,true):isFort(item)?fortModel(item,era,nation,tint,5.6):land?landscape(item,era,nation,atlas??=leafAtlas()):(base?building:character)(item,era,nation,tint)
  if(isFort(item))model.userData.liveFort=true
  scene.fog=land&&nation==='Fog'?new T.Fog(0xc0cfd2,6.12,8.48):null
  key.intensity=land&&['Rain','Blizzard','Fog'].includes(nation)?1.05:2.1
  pivot.add(model)
  model.updateMatrixWorld(true)
  const bounds=new T.Box3().setFromObject(model,true),d=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3())
  const scale=Math.min(1.82/Math.max(d.x,d.z,.001),2.3/Math.max(d.y,.001))
  model.scale.multiplyScalar(scale)
  model.position.set(-c.x*scale,-bounds.min.y*scale+.005,-c.z*scale)
  platform.scale.setScalar(base?1:Math.max(.49,Math.max(d.x,d.z)*scale*.56))
  frameModel()
  shown=true;box=target;target.replaceChildren(canvas)
  canvas.setAttribute('aria-label',item.n+' 3D model')
  reset();observer.observe(box);loop(performance.now())
  return item
 }
 canvas.onpointerdown=e=>{
  drag=[e.clientX,e.clientY,yaw,pitch];moved=true
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=drag[2]+(e.clientX-drag[0])*.012
  pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.007,.03,1.32)
  render()
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 return {show,remove,reset,adjust:step=>{zoom=T.MathUtils.clamp(zoom+step,.65,2.1);resize()},dispose(){
  remove();platform.children.forEach(d=>{d.geometry.dispose();d.material.dispose()})
  atlas?.dispose();key.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
 }}
}

const libraryMarks='epochs.codex.favorites.v1'
let sessionMarks=[]
const markIcon='<svg class="lc-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h14v18l-7-4.8L5 21z"/><path d="M12 6l1.5 2.6L16 10l-2.5 1.4L12 14l-1.5-2.6L8 10l2.5-1.4z" fill="currentColor" stroke="none"/></svg>'
const navIcons=[
 'M12 2l9 5-9 5-9-5zM3 11l9 5 9-5M3 15l9 5 9-5M12 6v2',
 'M3 21l8-8M6 17l1-6 7-7 7-2-2 7-7 7-6 1M9 10l1 3 4-4M13 21h8',
 'M9 7H6a5 5 0 000 10h3M15 7h3a5 5 0 010 10h-3M7 12h10M12 4v3M12 17v3'
].map(d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+d+'"/></svg>').concat(markIcon)
const navNames=['Elements','Field notes','Sources','Favorites']
const chevron='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 3l7 7-7 7"/></svg>'
export function openLibrary(root,close){
 const opener=document.activeElement
 const node=document.createElement('section')
 node.tabIndex=-1
 node.className='library';node.setAttribute('role','dialog');node.setAttribute('aria-label','Element Codex')
 node.setAttribute('aria-modal','true')
 const by=s=>node.querySelector(s)
 const sourceRows=sources.map((r,j)=>({n:r.title,s:r.topic,i:'card',k:r.topic,t:r.use,src:j}))
 const lists=[ [...items].sort((a,b)=>(a.s!=='buildings')-(b.s!=='buildings')),notes(),sourceRows ]
 const pool=lists.flat(),markKey=x=>x.s+'|'+x.n
 const allKeys=new Map(pool.map(x=>[markKey(x),x]))
 try{const saved=JSON.parse(localStorage.getItem(libraryMarks));if(Array.isArray(saved))sessionMarks=saved}catch{}
 const marked=new Set(sessionMarks.filter(k=>allKeys.has(k)))
 const favorites=()=>[...marked].map(k=>allKeys.get(k)).reverse()
 lists.push(favorites())
 const state=lists.map(list=>({entry:list[0],text:'',section:'',era:'',scroll:0}))
 let tab=0,st=state[0],filtered=[],view,from=null
 const label=x=>groups[x.s]||x.s
 const tokens=x=>[x.n,x.k,groups[x.s]||x.s,x.t,advice[x.n],skirmish[seeAlso[x.n]]?.[0],x.e&&eras[x.e-1],...Object.entries(x.m||{}).filter(([a])=>a!=='Art prompt').flat()].join(' ').toLowerCase()
 const index=new Map(pool.map(x=>[x,tokens(x)]))
 node.innerHTML=`
 <div class="lc-header">
  <div class="lc-title"><svg viewBox="0 0 44 40" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M22 10Q16 4 5 5V29Q16 28 22 34Q28 28 39 29V5Q28 4 22 10V34M1 9V33Q12 32 19 36H25Q32 32 43 33V9M9 10L18 13M9 15L18 18M9 20L18 23M26 13L35 10M26 18L35 15M26 23L35 20"/></svg>Element Codex</div>
  <nav class="lc-tabs" aria-label="Collections">${navNames.map((n,i)=>'<button data-ltab="'+i+'" aria-label="'+n+'">'+navIcons[i]+'<span>'+n+'</span><b>'+lists[i].length+'</b></button>').join('')}</nav>
  <button class="lc-close" aria-label="Close codex" title="Close (Esc)" data-lcmd="close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg></button>
 </div>
 <div class="lc-panels">
 <div class="lc-index">
  <div class="lc-search">
   <div class="lc-query"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6.8"/><path d="M15 15L22 22"/></svg><input type="search" aria-label="Search codex" placeholder="Search elements…" autocomplete="off"><kbd title="Press slash to search">/</kbd><button data-lcmd="erase" aria-label="Clear search" title="Clear search">×</button></div>
   <div class="lc-selectors"><select class="lc-group" aria-label="Category"></select>
   <select class="lc-era" aria-label="Era">${opt('','All eras')+eras.map((n,j)=>opt(j+1,'Era '+roman[j+1])).join('')}</select></div>
  </div>
  <div class="lc-count"><span aria-live="polite"></span><button data-lcmd="clear">Clear filters</button></div>
  <div class="lc-list"></div>
 </div>
 <div class="lc-reading">
  <div class="lc-toolbar">
   <button data-lcmd="index" class="lc-back">${chevron}Index</button><div class="lc-kicker"></div>
   <div class="lc-rule"></div>
   <button data-lcmd="previous" title="Previous entry (←)" aria-label="Previous entry">${chevron}</button>
   <span class="lc-place"></span>
   <button data-lcmd="next" title="Next entry (→)" aria-label="Next entry">${chevron}</button>
   <button data-lcmd="mark">${markIcon}</button>
  </div>
  <div class="lc-detail"></div>
 </div>
 </div>`
 root.append(node)
 const list=by('.lc-list'),detail=by('.lc-detail'),search=by('input'),section=by('.lc-group'),era=by('.lc-era')
 function route(k,selected,back=false){
  state[tab].scroll=list.scrollTop
  tab=k;st=state[k]
  if(selected)Object.assign(st,{entry:selected,text:'',section:'',era:'',scroll:0})
  node.classList.toggle('lc-read',!!selected||back)
  node.querySelectorAll('[data-ltab]').forEach((b,j)=>b.setAttribute('aria-pressed',j===tab))
  search.value=st.text;search.placeholder='Search '+navNames[tab].toLowerCase()+'…'
  categories();era.value=st.era;era.hidden=tab===2
  refresh(false)
  list.scrollTop=st.scroll
  if(selected) list.scrollTop=Math.max(0,by('.lc-list [aria-current]')?.offsetTop-list.clientHeight*.33||0)
 }
 function categories(){
  const counts=new Map()
  for(const x of lists[tab])counts.set(x.s,1+(counts.get(x.s)||0))
  if(!counts.has(st.section))st.section=''
  section.innerHTML=opt('','All categories')+[...counts].sort(([a],[b])=>label({s:a}).localeCompare(label({s:b}))).map(([s,num])=>opt(s,label({s})+'  ·  '+num)).join('')
  section.value=st.section
 }
 function toolbar(){
  const x=st.entry,j=filtered.indexOf(x),flag=by('[data-lcmd="mark"]'),saved=x&&marked.has(markKey(x))
  by('.lc-kicker').textContent=x?label(x)+(x.e?'   ·   Era '+roman[x.e]:''):navNames[tab]
  by('[data-lcmd="previous"]').disabled=j<1
  by('[data-lcmd="next"]').disabled=j<0||j>=filtered.length-1
  by('.lc-place').textContent=(j+1)+' / '+filtered.length
  flag.disabled=!x;flag.setAttribute('aria-pressed',!!saved)
  flag.title=saved?'Remove from favorites':'Add to favorites'
  flag.setAttribute('aria-label',flag.title)
 }
 function toggleMark(){
  const x=st.entry
  if(!x)return
  const key=markKey(x)
  if(marked.has(key))marked.delete(key);else marked.add(key)
  sessionMarks=[...marked]
  try{localStorage.setItem(libraryMarks,JSON.stringify(sessionMarks))}catch{}
  lists[3]=favorites();by('[data-ltab="3"] b').textContent=marked.size
  if(tab===3){
   const j=filtered.indexOf(x)
   st.entry=filtered[j+1]||filtered[j-1]
   categories();refresh(false)
   if(!st.entry)node.classList.remove('lc-read')
  }else{
   const row=by('.lc-list [aria-current]')
   if(marked.has(key))row.insertAdjacentHTML('beforeend',markIcon)
   else row.querySelector('.lc-mark')?.remove()
   toolbar()
  }
 }
 function refresh(change,force=false){
  const words=st.text.trim().toLowerCase().split(/\s+/)
  filtered=lists[tab].filter(x=>{
   if(st.section&&st.section!==x.s)return false
   if(st.era){
    const range=x.m?.Eras?.match(/\d+/g)
    const start=x.e||x.req||1,end=/^(monuments|warriors)$/.test(x.s)?start:range?.[1]&&+range[1]<6?range[1]:eras.length
    if(+st.era<start||+st.era>+end)return false
   }
   return words.every(w=>index.get(x).includes(w))
  })
  if(words[0]){
   const score=x=>words.reduce((v,w)=>v+(x.n.toLowerCase().includes(w)?3:skirmish[seeAlso[x.n]]?.[0].toLowerCase().includes(w)?2:0),0)
   filtered.sort((a,b)=>score(b)-score(a))
  }
  by('.lc-query button').hidden=!st.text
  by('.lc-query kbd').hidden=!!st.text
  section.classList.toggle('lc-active',!!st.section)
  era.classList.toggle('lc-active',!!st.era)
  by('.lc-count span').textContent=filtered.length+' of '+lists[tab].length+' '+['elements','notes','sources','favorites'][tab]
  by('[data-lcmd="clear"]').hidden=!(st.era||st.section||st.text)
  const previous=st.entry
  if(change||!filtered.includes(st.entry))st.entry=filtered[0]
  list.innerHTML=filtered.map((x,j)=>'<button data-lrow="'+j+'" '+(x===st.entry?'aria-current="true"':'tabindex="-1"')+'>'+svg(x.i)+'<span>'+esc(x.n)+'<small>'+esc(label(x))+'</small></span>'+(x.e?'<em>'+roman[x.e]+'</em>':'')+(marked.has(markKey(x))?markIcon:'')+'</button>').join('')
  if(change)list.scrollTop=0
  if(!change||force||!st.entry||previous!==st.entry)read()
  else toolbar()
 }
 function read(){
  view?.remove()
  by('.lc-reading').scrollTop=0
  const x=st.entry
  toolbar()
  if(!x){
   if(tab===3&&!marked.size){
    list.innerHTML='<div class="lc-none">Your favorites will appear here. <button data-ltab="0">Browse elements</button></div>'
    detail.innerHTML='<div class="lc-empty">'+markIcon+'<h2>No favorites yet</h2><p>Select the bookmark beside an entry to save it here.</p></div>'
    return
   }
   list.innerHTML='<div class="lc-none">No matches. Try another word or <button data-lcmd="clear">clear filters</button>.</div>'
   detail.innerHTML='<div class="lc-empty">'+svg('card')+'</div>';return
  }
  const type=x.src!=null?2:x.id!=null?0:1
  const model=type===0&&(isBase(x)||isUnit(x))||isTerrain(x)
  const row=([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>'
  const refs=x.r||[]
  let appendix=''
  if(type===2){
   const src=sources[x.src],linked=items.filter(i=>i.r.includes(x.src))
   appendix=(src.available||src.video?'<a class="lc-visit" href="'+esc(src.fallback||src.url)+'" target="_blank" rel="noopener noreferrer">Open '+esc(new URL(src.fallback||src.url).hostname.replace(/^www\./,''))+' &nbsp; ↗</a>':'<p class="lc-notice">Source unavailable. This entry uses the supplied design notes.</p>')+
    (linked.length?'<h4>Related elements</h4>'+linked.map(i=>'<button class="lc-ref" data-litem="'+i.id+'">'+esc(i.n)+' <span>›</span></button>').join(''):'')
  }else if(refs.length){
   appendix='<details><summary>Sources ('+refs.length+')</summary>'+refs.map(j=>'<button class="lc-ref" data-lsrc="'+j+'">'+esc(sources[j].title)+' <span>›</span></button>').join('')+'</details>'
  }
  const pairs=Object.entries(x.m||{}).filter(([a])=>a!=='Art prompt')
  const stats=pairs.length?'<dl>'+pairs.map(row).join('')+'</dl>':''
  detail.innerHTML=`<div class="lc-article ${model?'lc-3d':''}">
   <div class="lc-name">
    <h2>${esc(x.n)}</h2>
    ${x.k&&x.k!==label(x)?'<div class="lc-kind">'+esc(x.k)+'</div>':''}</div>
   <div class="lc-visual"><div class="lc-model">${svg(x.i)}</div></div>
   <div class="lc-copy">
    ${x.t?'<p>'+esc(x.t)+'</p>':''}
    ${from?'<button class="lc-return" data-lcmd="return">‹ &nbsp; '+esc(from.entry.n)+'</button>':''}
    ${type===1&&x.s!=='Skirmish'?'<div class="lc-notice">Design reference for the full ruleset.</div>':''}
    ${type===0&&advice[x.n]?'<div class="lc-advice"><strong>In skirmish</strong>'+esc(advice[x.n])+'</div>':''}
    ${type===0&&seeAlso[x.n]!=null?'<button class="lc-return" data-lnote="'+seeAlso[x.n]+'">Field notes · '+esc(skirmish[seeAlso[x.n]][0])+' &nbsp; ›</button>':''}
    ${stats}
    ${x.m?.['Art prompt']?'<details><summary>Art direction</summary><p>'+esc(x.m['Art prompt'])+'</p></details>':''}
    ${appendix}
    ${type===0&&pairs.length?'<div class="lc-notice">'+(isTerrain(x)?'The table reflects the original design. See Field notes for skirmish rules.':'Codex values follow the design tables. The command panel shows current skirmish costs and timings.')+'</div>':''}
   </div></div>`
  if(model){
   const nation=nations.includes(x.k)?x.k:({russet:'Rus',asiaset:'India',sahelset:'Egypt',centset:'Germany / Austria',norseset:x.n.includes('Norman')?'Normans':'Vikings'})[x.s]||nations.find(n=>x.m?.Nations?.includes(n))||'France'
   let e=+st.era||x.e||x.req||1
   const vis=by('.lc-visual'),target=by('.lc-model')
   const fallback=()=>{vis.innerHTML='<div class="lc-model">'+svg(x.i)+'</div>'}
   if(!view)try{view=turntable()||softwareView()}catch{view=softwareView()}
   if(view.software&&isTerrain(x)){fallback();return}
   vis.insertAdjacentHTML('beforeend',`<div class="lc-tools"><span>Drag to rotate</span><button data-lcmd="smaller" aria-label="Zoom out">−</button><button data-lcmd="larger" aria-label="Zoom in">+</button><button data-lcmd="reset" title="Reset view" aria-label="Reset view">↺</button></div>
    <div class="lc-preview">Model preview</div><div class="lc-selectors"><select aria-label="Model era" title="Preview era">${eras.map((a,j)=>opt(j+1,'Era '+roman[j+1]+' · '+a)).join('')}</select><select aria-label="Model nation" title="Preview nation">${nations.map(n=>opt(n,n)).join('')}</select></div>`)
   const [age,team]=vis.querySelectorAll('select')
   if(isTerrain(x)){
    const seasons=['Spring','Summer','Autumn','Winter'],weather=['Sun','Wind','Rain','Fog','Snow','Blizzard']
    age.innerHTML=seasons.map(a=>opt(a,a)).join('');team.innerHTML=weather.map(a=>opt(a,a)).join('')
    age.title='Preview season';team.title='Preview weather'
    age.setAttribute('aria-label','Preview season');team.setAttribute('aria-label','Preview weather')
    age.value=/Winter|Frozen|Snowfield|Blizzard/.test(x.n)?'Winter':/Autumn|Wind|Fog/.test(x.n)?'Autumn':/Summer|Sunlight|Drought|Desert|Oasis/.test(x.n)?'Summer':'Spring'
    team.value=weather.includes(x.n)?x.n:x.n==='Heavy rain'?'Rain':age.value==='Winter'?'Snow':'Sun'
   }else{age.value=e;team.value=nation}
   age.onchange=team.onchange=()=>{
    try{
     const shown=view.show(target,x,isTerrain(x)?age.value:+age.value,team.value)
     by('.lc-preview').textContent=isTerrain(x)?'Season & weather':shown.n===x.n?'Model preview':'Model preview · '+shown.n
    }catch(error){view.remove();fallback();console.warn('Codex model unavailable',x.n,error)}
   }
   age.onchange()
  }
 }
 function choose(j){
  if(!filtered[j])return
  const prev=by('.lc-list [aria-current]')
  if(prev){prev.removeAttribute('aria-current');prev.tabIndex=-1}
  list.children[j].setAttribute('aria-current','true')
  list.children[j].tabIndex=0
  st.entry=filtered[j];read();node.classList.add('lc-read')
  if(list.clientHeight)list.children[j].scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function key(e){
  if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented||!node.isConnected)return
  if(e.key==='Tab'){
   const stops=[...node.querySelectorAll('button:not(:disabled,[tabindex="-1"]),summary,a[href],input,select')].filter(el=>el.offsetWidth)
   if(!stops.length)return
   const i=stops.indexOf(document.activeElement)
   if(i===-1||i===(e.shiftKey?0:stops.length-1)){
    e.preventDefault();stops[e.shiftKey?stops.length-1:0].focus()
   }
   return
  }
  if(e.target.matches?.('input,select,textarea,[contenteditable=true]'))return
  if(e.key==='/'){e.preventDefault();node.classList.remove('lc-read');search.focus();search.select();return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   if(!by('.lc-reading').clientHeight)return
   e.preventDefault()
   const j=filtered.indexOf(st.entry)+(e.key==='ArrowLeft'?-1:1)
   if(filtered[j]){
    choose(j)
    if(list.contains(e.target))list.children[j].focus({preventScroll:true})
   }
  }
 }
 search.oninput=section.onchange=era.onchange=()=>{
  const eraChanged=st.era!==era.value
  Object.assign(st,{text:search.value,section:section.value,era:era.value});refresh(true,eraChanged)
 }
 search.onkeydown=e=>{if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();if(filtered.length){choose(0);list.children[0].focus()}}}
 list.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
  e.preventDefault()
  const j=e.key==='Home'?0:e.key==='End'?filtered.length-1:filtered.indexOf(st.entry)+(e.key==='ArrowUp'?-1:1)
  if(filtered[j]){choose(j);list.children[j].focus()}
 }
 node.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {ltab,lcmd,lrow,lsrc,litem,lnote}=b.dataset
  if(ltab!=null){from=null;route(+ltab);return}
  if(lrow!=null){choose(+lrow);return}
  if(lsrc!=null||lnote!=null||litem!=null){
   from={tab,entry:st.entry}
   if(lsrc!=null)route(2,sourceRows[+lsrc])
   else if(lnote!=null)route(1,lists[1][+lnote])
   else route(0,items[+litem])
   return
  }
  switch(lcmd){
   case 'close':close();break
   case 'index':node.classList.remove('lc-read');by('.lc-list [aria-current]')?.scrollIntoView({block:'nearest'});break
   case 'previous':choose(filtered.indexOf(st.entry)-1);break
   case 'next':choose(filtered.indexOf(st.entry)+1);break
   case 'mark':toggleMark();break
   case 'erase':search.value='';search.oninput();search.focus();break
   case 'return':{const k=from.tab;from=null;route(k,null,true);break}
   case 'clear':search.value=section.value=era.value='';search.oninput();break
   case 'reset':view?.reset();break
   case 'larger':view?.adjust(.17);break
   case 'smaller':view?.adjust(-.17);break
  }
 }
 route(0)
 node.focus({preventScroll:true})
 window.addEventListener('keydown',key)
 return ()=>{window.removeEventListener('keydown',key);view?.dispose();node.remove();opener?.focus?.({preventScroll:true})}
}
