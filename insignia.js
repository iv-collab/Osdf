import {items,roman,isTech,isBuild,R,all} from './world.js'
import {ico,esc} from './ui.js'

// Bind by name, never by position. New entries do not shift existing save IDs.
const crafts={
 sickle:'Sharper sickles',seedlings:'Crop rotation',grain:'Fertile soil',shovel:'Manuring',plough:'Heavy plough|Black-earth farming',axehead:'Double-bit axe',log:'Felling crews',
 saw:'Saw teams|Shipwrights',raft:'Timber rafting|Clinker hulls',pick:'Specialised pick|Salt mines',coal:'Shaft mining',steamworks:'Pumping engines',
 netting:'Fishing nets',wheelbarrow:'Wheelbarrow',charter:'Census rolls|Guild charters|Royal chancery|Duchy charter',trowel:'Emergency repairs|Reinforced foundations',
 wagon:'Caravan escorts|Caravanserai|Royal road',sword:'Bronze edges|Mamluk training',ingot:'Tempered steel',anvil:'Damascus forging|Imperial forge',
 fletching:'Fletching|Bowyers & fletchers',bodkin:'Bodkin points',flask:'Pitch arrows',musket:'Rifled barrels|Streltsy regiments',
 shirt:'Quilted padding|Woollen tunics',mailcoat:'Riveted mail|Winged armour',cuirass:'Articulated plate|Horse armour|Mamluk discipline',
 masons:'Court architects|Surveyors|Domesday survey',stone:'Fire-proof plaster|Slate and stone',catapult:'Siege engineering',target:'Ballistics|Yeoman archers',battle:'Drill grounds',
 potion:'Chemistry|Greek-fire pots|Hygiene laws',mortar:'Medicine school|Boiling oil',navigation:'Cartography|Pathfinders|Nile flood calendar',
 boot:'Conditioning drill|Survival skills',greathelm:'Veteran drill|Royal knights|Immortal replacement',banner:'Chivalry',bow:'Composite bows|Forest hunters',horse:'Horse breeding|Royal stables|Szlachta levy',
 ship:'Reinforced hulls|Chaika boats|Sea raids',book:'Sacred texts|Paper mills|Skald sagas',relic:'Pilgrimage',gem:'Relic tithes',
 arrowslit:'Arrow slits',ballista:'Ballista emplacement',cannon:'Cannon emplacement|Swivel guns|Cannon foundry',
 plank:'Wooden hoardings|Sloped mantlets|Wooden fortresses',wall:'Fortified palisade|Enclosures|Stone Kremlin walls',
 fortplan:'Bastion traces|Network of castles|Conquest castles',apple:'Kitchen gardens',wool:'Selective breeding|Shepherd dogs',powder:'Corned powder|Black powder guilds',
 spear:'Waxed bowstrings',guide:'Geometry tables|Hunting rights',wheel:'Greased axles',hammer:'Reinforced axles',gear:'Torsion springs',trebuchet:'Siege works',
 people:'Extra crew|Imperial diet|Sich council',flame:'Heated shot|Rocket batteries',hook:'Extended lines',furnace:'Assay furnace',
 medicross:'Field medicine',spyglass:'Spyglass',watchfire:'Signal fires',lance:'Pike square drill',temple:'House of wisdom|Sich assembly',
 river:'Nile flood|Qanats',barn:'Granary of the empire',camel:'Camel corps|Zamburak corps',coin:'Merchant guilds|Steppe tribute',
 stall:'Hanseatic league',well:'Stepwells',sack:'Spice trade',elephant:'Elephant armour',victory:'Wings of victory',keep:'Wooden kremlin',snow:'Winter campaign',
 field:'Pomestie lands|Black earth',shield:'Shield wall|Kite shields',bag:'Plunder',crusader:'Crusader zeal',fortgate:'Gate guard'
}
const research=new Map()
for(const [key,names] of Object.entries(crafts))for(const name of names.split('|'))research.set(name,key)
export const researchKey=i=>research.get(i.n)||i.i
const tabs={Common:'house',Industry:'steamworks',Economy:'grain',Military:'greathelm',Defence:'fortgate',Civic:'temple',Castles:'keep'}
export const categoryIcon=k=>ico(tabs[k]||'banner')
const purposes={'Bakery':'bread','Granary':'grain','Stable':'horse','Woodcutter':'axehead','Sawpit':'saw','Lumber camp':'log','Market':'coin','Hitching post':'ox','Village hall':'charter','Scholarium':'book','Military academy':'greathelm','Archery range':'target','Siege workshop':'catapult','Infirmary':'medicross','Courthouse':'charter','Lighthouse':'watchfire','Apothecary':'mortar','Star fort':'fortplan','Watchtower':'spyglass','Malthouse':'grain','Fishing hut':'fish','Horse pasture':'horse','Gold mine':'coin','Hunting camp':'bow','Mine':'pick','Hovels':'house','House':'people','Trading post':'wagon','Barracks':'battle'}
const purpose=i=>purposes[i.title]||i.i
const enamel=i=>i.s==='ntechs'||i.s==='monuments'||i.s==='ubuild'?'royal':i.k==='Economic'||/Mill|Lumber|Mining|Farm|Granary|Dock|Sheep|Hunting|Fishing|Storehouse/.test(i.k)?'jade':i.k==='Defence'||i.s==='castles'||/Watchtower|Castle|Tower/.test(i.k)?'iron':i.k==='Military'||/Forge|Armoury|Barracks|Archery|Siege|Stable/.test(i.k)?'crimson':'azure'
export const researchPic=i=>'<span class="pic researchPic '+enamel(i)+'">'+ico(researchKey(i))+'</span>'
const coin=(key,kind,desc)=>'<mark class="stamp '+kind+'" title="'+esc(desc)+'" aria-label="'+esc(desc)+'">'+ico(key)+'</mark>'
export function galleryIcon(i,portrait,era){
 if(!i||(!isBuild(i)&&!isTech(i)))return portrait
 const tech=isTech(i),lock=i.req>era,monument=i.s==='monuments'
 const key=lock?'clasp':tech||monument?'advance':purpose(i)
 const label=lock?'Requires Era '+roman[i.req]:tech?'Research':monument?'Era monument':i.k
 return '<span class="sealFrame '+enamel(i)+'">'+portrait+coin(key,lock?'shut':tech||monument?'gain':'purpose',label)+'</span>'
}
export function centerIcon(v,portrait,era){
 const current=v.queue?.[0],job=items[current?.def]
 const upgrading=v.era<era||v.up
 const stamp=v.site?coin('trowel','shut','Under construction'):v.up?coin('advance','gain','Modernizing'):job&&isTech(job)?coin(researchKey(job),'gain','Researching '+job.title):upgrading?coin('advance','gain','Modernization available'):coin(purpose(items[v.def]),'purpose',items[v.def].k)
 return '<span class="sealFrame '+enamel(items[v.def])+'">'+portrait+stamp+'</span>'
}
const res=all('resources')
export function bill(cost){
 return esc(cost).replace(/(\d+(?:\.\d+)?) (food|wood|stone|iron|gold|faith|influence)/g,(_,n,r)=>'<span class="levy '+r+'" title="'+n+' '+r+'">'+ico(res[R.indexOf(r)].i)+n+'<span class="visuallyHidden"> '+r+'</span></span>').replaceAll(' · ',' ')
}

// Small additive marks beside the health bar, never above enemy buildings.
// World-space anchoring happens in view.js. Screen-space strokes stay crisp
// while zooming. No SVG parsing, font measurement or gradient allocation here.
export function paintInsignia(ctx,v,top,size,era,focus){
 const q=v.queue?.[0],tech=q&&isTech(items[q.def]),work=v.site||v.up||tech
 if(!focus&&!work)return
 const advance=v.era<era||v.up
 const r=focus?11:9
 ctx.save()
 ctx.translate(Math.round(top.x-size*.5-r-3),Math.round(top.y-(v.site||v.up?11:8)))
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2)
 ctx.fillStyle=advance&&!v.site?'#114945':'#101d2df5';ctx.fill()
 ctx.strokeStyle='#120e0c';ctx.lineWidth=3.5;ctx.stroke()
 ctx.strokeStyle=work?'#746753':'#eecb81';ctx.lineWidth=1.2;ctx.stroke()
 if(work){
  const done=v.site||(v.up?1-v.up/6:1-q.t/q.duration)
  ctx.beginPath();ctx.arc(0,0,r,-Math.PI/2,Math.PI*(2*Math.max(.003,Math.min(done,1))-.5))
  ctx.strokeStyle='#ffcf68';ctx.lineWidth=2.4;ctx.stroke()
 }
 ctx.scale(r/11,r/11);ctx.fillStyle=ctx.strokeStyle='#ffe2a0'
 if(v.site){
  ctx.rotate(-.8);ctx.fillRect(-1.5,-4,3,11);ctx.fillRect(-5,-6,9,4);ctx.fillRect(-6,-6.5,2,5)
 }else if(tech&&!v.up){
  ctx.beginPath();ctx.moveTo(-6,-4);ctx.lineTo(0,-2);ctx.lineTo(6,-4);ctx.lineTo(6,4);ctx.lineTo(0,6);ctx.lineTo(-6,4);ctx.closePath();ctx.fill();ctx.fillStyle='#755023';ctx.fillRect(-.75,-2,1.5,8)
 }else if(advance){
  ctx.beginPath();ctx.lineWidth=2.6;ctx.lineJoin='round'
  for(let y=-1;y<6;y+=6){ctx.moveTo(-5,y);ctx.lineTo(0,y-4);ctx.lineTo(5,y)}ctx.stroke()
 }else{
  ctx.fillRect(-5,-3,10,8)
  for(let x=-5;x<6;x+=4)ctx.fillRect(x,-6,2.2,4)
  ctx.fillStyle='#101d2d';ctx.fillRect(-1.5,1,3,5)
 }
 ctx.restore()
}
