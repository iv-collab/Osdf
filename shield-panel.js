// The same enamel faces are used for the selection swatches and every pose.
const designs={legion:'Legion',kite:'Kite',round:'Round'}
const directions=['North','North-east','East','South-east','South','South-west','West','North-west']
const tiers=[
 ['Line',2,'Brace against attacks from the front.'],
 ['Canopy',6,'Raise shields against arcing fire.'],
 ['Testudo',12,'Add flank protection to front and roof.']
]
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const use=(id,transform='')=>'<use href="#sw-'+id+'" transform="'+transform+'"/>'
const svg=(box,body,cls='')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="'+box+'">'+body+'</svg>'
const icon=(d,cls='')=>svg('0 0 32 32','<path d="'+d+'" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>',cls)
const shape={
 legion:'M-24-28Q0-34 24-28V28Q0 34-24 28Z',
 kite:'M0-32Q13-30 25-23Q23 14 0 34Q-23 14-25-23Q-13-30 0-32Z',
 round:'M-28 0A28 28 0 1 1 28 0A28 28 0 1 1-28 0'
}
function shield(key){
 const path=shape[key]
 const crest=key==='legion'?times(4,i=>'<g transform="scale('+(i%2?1:-1)+' '+(i<2?1:-1)+')"><path d="M5-5Q15-9 19-22Q10-13 3-13L2-9L7-12Z M6-4L18-14Q16-9 10-6L17-9Q14-5 6-3Z M0-9L3-18H0L4-25L-2-22Z"/></g>'):
 key==='kite'?'<path d="M-21-19L-5-6L0-27L5-6L21-19L12-5L5-2L11 9L3 5L0 25L-3 5L-11 9L-5-2L-12-5Z"/><path fill="#431821" d="M0-20L2 1L0 16L-2 1Z"/>':
 times(8,i=>'<path transform="rotate('+45*i+')" d="M-2-5L-6-13L0-23L-1-14L3-7Z"/>')
 const studs=key==='round'?times(16,i=>'<circle transform="rotate('+22.5*i+')" cy="-25" r="1"/>'):
 key==='kite'?times(3,i=>'<circle cx="'+(i-1)*16+'" cy="'+(i===1?-28:-23)+'" r="1.1"/>'):
 times(2,i=>'<g transform="scale('+(i?1:-1)+' 1)">'+times(5,j=>'<circle cx="21" cy="'+(j-2)*12+'" r="1"/>')+'</g>')
 return '<g id="sw-'+key+'"><path d="'+path+'" transform="translate(0 2)" stroke="#130d09" fill="#573627" stroke-width="2"/><path d="'+path+'" stroke="#33241a" stroke-width="1.4" fill="url(#sw-gold)"/><path d="'+path+'" transform="scale(.913 .924)" fill="url(#sw-red)" stroke="#432319" stroke-width=".9"/><path d="'+path+'" transform="scale(.793 .817)" fill="none" stroke="#f6bf66" stroke-width=".7"/><g fill="url(#sw-gold)" stroke="#642515" stroke-width=".35">'+crest+'</g><g fill="#ffe49a" stroke="#472815" stroke-width=".43">'+studs+'</g><circle r="8" fill="url(#sw-gold)" stroke="#572e12"/><circle r="5.8" fill="url(#sw-boss)" stroke="#402915" stroke-width=".84"/></g>'
}
const paints=`
<linearGradient id="sw-gold" x2="95%" y2="31%"><stop stop-color="#b67230"/><stop offset=".34" stop-color="#ffe9a1"/><stop offset=".55" stop-color="#f8c763"/><stop offset=".78" stop-color="#9c581e"/><stop offset="1" stop-color="#ffdc82"/></linearGradient>
<linearGradient id="sw-red"><stop stop-color="#751b16"/><stop offset=".24" stop-color="#cb3824"/><stop offset=".5" stop-color="#a42116"/><stop offset=".73" stop-color="#831411"/><stop offset="1" stop-color="#431110"/></linearGradient>
<linearGradient id="sw-steel" x2="70%" y2="87%"><stop stop-color="#464b53"/><stop offset=".25" stop-color="#d4e4ea"/><stop offset=".46" stop-color="#617785"/><stop offset=".64" stop-color="#3a4147"/><stop offset="1" stop-color="#151a20"/></linearGradient>
<radialGradient id="sw-boss" cx=".35" cy=".2" r=".83"><stop stop-color="#fffbe0"/><stop offset=".26" stop-color="#c1b293"/><stop offset=".61" stop-color="#746148"/><stop offset=".92" stop-color="#252632"/><stop offset="1" stop-color="#857159"/></radialGradient>
<radialGradient id="sw-shadow"><stop stop-color="#020607" stop-opacity=".95"/><stop offset=".52" stop-color="#050506" stop-opacity=".65"/><stop offset="1" stop-color="#040608" stop-opacity="0"/></radialGradient>
<linearGradient id="sw-ember" x2=".95" y2=".24"><stop stop-color="#f6c361"/><stop offset="1" stop-color="#ed9144" stop-opacity="0"/></linearGradient>
`
const figures=`
<g id="sw-soldier" stroke="#171415" stroke-linejoin="round">
 <path fill="#411214" d="M8-58Q19-57 22-36L20-10L10-16L4-45Z" stroke="#1b1314"/>
 <path fill="url(#sw-steel)" stroke-width="1.7" d="M-14-32L-4-29L-9-9L-10-4L-23-4Q-25-8-17-10Z M3-29L14-27L14-6L15 0H0Q-1-5 6-7Z"/>
 <path d="M-16-16L-9-14M5-11L14-12" stroke="url(#sw-gold)" stroke-width="2"/>
 <path d="M-13-43L12-41L17-23L3-20L-18-26Z" fill="url(#sw-red)"/>
 <path d="M-11-40L-14-26M-6-39L-8-25M0-38L-1-23M6-39L6-23M11-39L13-24" stroke="url(#sw-gold)" stroke-width="2.2"/>
 <path fill="url(#sw-steel)" d="M-16-55Q-8-65 9-59L17-51L11-32Q1-28-14-36Z"/>
 <path d="M-15-50Q0-41 13-45M-15-46Q0-37 12-41M-15-42Q0-33 11-37" fill="none" stroke="#b3ac92" stroke-width="1.7"/>
 <path d="M-14-36Q0-29 12-33" stroke="url(#sw-gold)" stroke-width="3.3" fill="none"/>
 <path d="M-16-55L-26-42L-18-35L-11-48M14-53L20-37L13-30L7-46" fill="url(#sw-boss)"/>
 <path d="M-20-48Q-12-44-11-51L-10-60Q-20-59-20-48M6-57Q18-63 21-45L9-42Z" fill="url(#sw-steel)"/>
 <path d="M8-52L19-55M9-47L21-50" stroke="#e1cf9d" stroke-width="1.4"/>
 <g transform="translate(-3 -64)">
  <ellipse cx="-2" cy="3" rx="11" ry="13" fill="#342019"/>
  <path d="M-10 10Q-9 13-3 14L-5 3L-10 2Z" fill="#c48659"/>
  <path d="M-14-1C-14-21 14-20 14-2L16 2L8 4L3 15L-3 16L-2 2L-12 0L-13 9Z" fill="url(#sw-steel)" stroke-width="1.3"/>
  <path d="M-13-3Q-3 2 14-3M-8-3L-8 7M-2 1L-2 13" fill="none" stroke="url(#sw-gold)" stroke-width="2"/>
  <path d="M-6-13Q0-18 7-11L-3-7Z" fill="#ddd7ba"/>
 </g>
</g>
<g id="sw-crest">
 <path d="M-10-76L-14-84Q2-99 17-85Q12-82 13-77Q4-85-10-76Z" fill="url(#sw-red)" stroke="#32151a"/>
 <path d="M-12-84Q0-94 15-85" fill="none" stroke="#ff9262" stroke-width="1.3"/>
 <path d="M-10-74Q-5-80 5-78" stroke="url(#sw-gold)" stroke-width="3" fill="none"/>
</g>
<g id="sw-lance" transform="translate(-19 -37) rotate(-17)">
 <path d="M0-53V26" stroke="#291608" stroke-width="4"/><path d="M-.6-55V25" stroke="#c48b42" stroke-width="1.5"/>
 <path d="M0-72L4-57L0-50L-4-57Z" fill="url(#sw-steel)" stroke="#1c1c22"/>
 <path d="M0-71V-50" stroke="#efe7bd"/>
</g>`
const decorations=`
 <pattern id="sw-net" width="93" height="42" patternUnits="userSpaceOnUse"><path d="M0 21L46.5 0L93 21L46.5 42Z" fill="none" stroke="#e0b470" stroke-width=".55" opacity=".14"/></pattern>
 <g id="sw-arrow">
  <path d="M-9-12H22L5-24L42 0L5 24L22 12H-9Z" fill="url(#sw-ember)" stroke="#edb86b" stroke-width="1.5"/>
  <path d="M-14-12V12M-22-12V12" stroke="#ecb366" stroke-width="3"/>
 </g>`
const definitions=paints+Object.keys(designs).map(shield).join('')+figures+decorations

// A fixed three-quarter camera makes the shield poses legible, regardless of
// the world-space bearing. The formation itself uses the actual deployment slots.
function diagram(slots,style){
 const layout=slots.length?slots:[{x:-.41,z:0,pose:'front'},{x:.41,z:0,pose:'front'}]
 const units=layout.map(({x,z,pose})=>({
   x:Math.round(48*x/.82+42*z/.94),y:Math.round(18*x/.82-23*z/.94),pose,near:x>0
 })).sort((a,b)=>a.y-b.y)
 const xs=units.map(u=>u.x),ys=units.map(u=>u.y)
 const x0=Math.min(...xs)-70,x1=Math.max(...xs)+70
 const y0=Math.min(...ys)-125,y1=Math.max(...ys)+61
 const scale=Math.min(1.7,580/(x1-x0),319/(y1-y0))
 const tx=300-(x1+x0)*scale/2,ty=166-(y1+y0)*scale/2
 const at=(u,body)=>'<g transform="translate('+u.x+' '+u.y+')">'+body+'</g>'
 const shadows=[],ground=[],ranks=[],roof=[]
 const front=units.filter(u=>u.pose==='front')
 const m=front.length?front[Math.floor(front.length/2)]:units[units.length-1]
 const mid=front.length%2===0&&front.length?(m.x+front[front.length/2-1].x)/2:m.x
 const base=m.y-(m.x-mid)*.375
 const last=Math.max(...units.map(u=>u.x*.375-u.y))
 const edge=units.filter(u=>Math.abs(u.x*.375-u.y-last)<1.5)
 const rear=edge[edge.length-1]||units[0]
 const rearX=tx+(rear.x+30)*scale,rearY=ty+(rear.y-90)*scale
 ground.push('<g transform="translate('+(mid-65)+' '+(base+37)+') rotate(151) scale(.93 .64)">'+use('arrow')+'</g>')
 for(const u of units){
  const fronted=u.pose==='front',cover=u.pose==='roof',support=u.pose==='support'
  const flank=!(cover||fronted||support)
  shadows.push(at(u,'<ellipse cy="-2" rx="57" ry="19" fill="url(#sw-shadow)"/>'))
  if(edge.includes(u))ground.push(at(u,'<path d="M6-99L54-81" stroke="#fd9071" stroke-dasharray="6 4" stroke-width="2.3"/>'))
  let body=use('soldier')
  if(support)body+=use('lance')
  else if(cover)roof.push(at(u,use(style,'matrix(.97 .364 -.674 .39 0 -81)')))
  else if(fronted)body+=use('crest')+use(style,'matrix(.988 .369 -.049 .955 -18 -34)')
  else if(flank){
   const face=use(style,u.near?'matrix(.857 -.47 .07 .98 18 -34)':'matrix(-.857 .47 -.07 .98 -19 -35)')
   body=u.near?body+face:face+body
  }
  ranks.push(at(u,body))
 }
 const ridge=Math.max(54,Math.min(230,rearY-14))
 const compass='<g transform="translate(300 175) scale(1 .528)" fill="none" stroke="#b48b50"><circle r="275" stroke-width="1.25"/><circle r="284" stroke-width="5.5" stroke-dasharray="1 9"/><circle r="243" stroke-width=".75"/>'+
   times(16,i=>'<path transform="rotate('+22.5*i+')" d="M0-253L0-286M-5-278L0-295L5-278Z"/>')+'</g>'
 const art='<defs>'+definitions+'</defs><rect width="600" height="332" fill="url(#sw-net)"/><g opacity=".34">'+compass+'</g>'+
  '<g transform="translate('+tx+' '+ty+') scale('+scale+')" opacity="'+(slots.length?1:.56)+'">'+shadows.join('')+ground.join('')+ranks.join('')+roof.join('')+'</g>'+
  '<g stroke="#e7926b" fill="none" stroke-width="1.4"><path d="M535 43V'+ridge+'L'+rearX+' '+rearY+'"/><circle cx="'+rearX+'" cy="'+rearY+'" r="3.3" fill="#ffc394"/></g>'+
  '<text x="535" y="33" text-anchor="middle" fill="#ffc8a3" font-family="var(--body)" font-size="17" font-weight="700">Open rear</text>'
 return svg('0 0 600 332',art,'sw-figure')
}

function coverIcon(level){
 const side=level>=3?'#dca95e':'#445057',roof=level>=2?'#f4d18c':'#49565f'
 return svg('0 0 46 46','<g stroke="#0c1416" stroke-width="1.25" stroke-linejoin="round"><path fill="'+roof+'" d="M3 16L20 6L43 14L26 24Z"/><path fill="'+side+'" d="M26 24L43 14V31L26 41Z"/><path fill="#dba55b" d="M3 16L26 24V41L3 33Z"/><path d="M3 16L26 24L43 14" stroke="#fff1ba" fill="none"/><path stroke="#45351d" d="M11 19V36M19 22V39M34.5 19V36M11 11L34 19M11 19L28 9M19 22L36 12" opacity=".8"/></g>')
}
const lock=icon('M7 14H25V28H7ZM10 14V9A6 6 0 0 1 22 9V14M16 19V22','sw-lock')
const check=icon('M5 16L13 24L28 7','sw-check')
const arrow=svg('0 0 32 32','<path fill="currentColor" d="M16 2L27 25L16 20L5 25Z"/><path fill="#070e12" opacity=".4" d="M16 5V19L24 23Z"/>')
function direction(face){
 return '<div class="sw-facing"><h3>Facing</h3><span>'+directions[face-1]+'</span></div><div class="sw-dial" role="group" aria-label="Map direction">'+
 [8,1,2,7,0,3,6,5,4].map(f=>f?
 '<button data-act="swFace-'+f+'" aria-label="Face '+directions[f-1]+'" title="'+directions[f-1]+'" aria-pressed="'+(face===f)+'" style="--bearing:'+45*(f-1)+'deg">'+arrow+'</button>':
 '<div aria-hidden="true"><i></i><b>'+['N','NE','E','SE','S','SW','W','NW'][face-1]+'</b></div>').join('')+'</div>'
}
function options(info,tier){
 return '<div class="sw-line"><h3>Cover</h3><span>Shields required</span><button data-act="swTier-0" class="sw-auto" aria-pressed="'+(!tier)+'" title="Use the highest available cover">'+icon('M6 17A10 10 0 0 1 23 9L26 12M26 6V12H20M26 15A10 10 0 0 1 9 23L6 20M6 26V20H12')+'Auto</button></div>'+
 '<div class="sw-tiers" role="group" aria-label="Cover level">'+tiers.map(([name,minimum,description],i)=>{
  const t=i+1,available=info.maxTier>=t
  return '<button title="'+name+' · Requires '+minimum+' shields" data-act="swTier-'+t+'" aria-pressed="'+(tier===t)+'" class="'+(info.tier===t?'sw-chosen':'')+'"'+(available?'':' disabled')+'>'+coverIcon(t)+
   '<span><b>'+name+'</b><small>'+description+'</small></span><i>'+(available?check:lock)+minimum+'+</i></button>'
 }).join('')+'</div>'
}
function look(style){
 return '<div class="sw-design" role="group" aria-label="Shield design, appearance only">'+
 Object.entries(designs).map(([k,name])=>'<button aria-pressed="'+(k===style)+'" data-act="swStyle-'+k+'" title="'+name+' · appearance only">'+
 svg('-38 -36 76 74',use(k,'rotate(-9)'))+name+'</button>').join('')+'</div>'
}
const crest=svg('-46 -44 92 88','<g stroke="url(#sw-gold)" stroke-width="2" fill="url(#sw-steel)">'+
  times(2,i=>'<g transform="rotate('+(i?-45:45)+')"><path d="M0-53L5-43V29H-5V-43Z"/><path d="M-12 26H12M0 26V48" stroke-width="5"/></g>')+'</g>'+use('legion'),'sw-crest')
const guard=icon('M16 3Q22 7 28 7C28 19 24 24 16 29C8 24 4 19 4 7Q10 7 16 3ZM16 9V22')
const sword=icon('M9 18L23 4L29 3L28 9L14 23M5 14L18 27M11 21L4 28')
const target=icon('M16 3V10M16 22V29M3 16H10M22 16H29M5 16A11 11 0 1 0 27 16A11 11 0 1 0 5 16M14 16A2 2 0 1 0 18 16A2 2 0 1 0 14 16')
const stat=(n,label,mark='')=>'<span>'+mark+'<b>'+n+'</b> '+label+'</span>'
export function shieldPanel(info,draft){
 const {selected,shields,support,spears,blades,heavy,maxTier,tier,protection,damage,active,slots}=info
 const {face=1,style='legion'}=draft
 const ready=maxTier>0
 const name=tier?tiers[tier-1][0]:'Line preview'
 const bonus=(value,label,glyph)=>stat(ready?'+'+value+'%':'—',label,glyph)
 const message=!ready?'Select at least 2 unmounted soldiers with native or equipped shields.':
  'After forming, choose Advance to march at 80% pace. Halt keeps the ranks together.'
 return `<div class="sw-sheet" role="dialog" aria-modal="true" aria-labelledby="sw-title">
  <header class="sw-head">
   <h2 id="sw-title">${crest}Shield Wall</h2>
   <div class="sw-count">${stat(selected,'Selected')}${stat(shields,'Shields')}${stat(support,'Support')}</div>
   <button data-act="cancel" aria-label="Close shield wall">${icon('M7 7L25 25M7 25L25 7')}</button>
  </header>
  <div class="sw-main">
   <section class="sw-view">
    <div class="sw-stage" role="img" aria-label="${name} diagram with ${shields} shield bearers and ${support} supporting soldiers. The rear is exposed.">
     <strong>${name}</strong>${diagram(slots,style)}
    </div>
    <div class="sw-bonus">${bonus(protection,'Protection',guard)}${bonus(damage,'Damage',sword)}</div>
    <div class="sw-designs">
     <div class="sw-line"><h3>Shield design</h3><span>Appearance only</span></div>
     ${look(style)}
    </div>
   </section>
   <section class="sw-orders">
    <div class="sw-choices">${options(info,draft.tier)}</div>
    <div class="sw-bottom">
     <div>${direction(face)}</div>
     <div class="sw-mix">
      <h3>Equipment</h3>
      <dl><dt>Spears</dt><dd>${spears}</dd><dt>Blades</dt><dd>${blades}</dd><dt>Heavy shields</dt><dd>${heavy}</dd></dl>
      <p>Weapon mix and heavy shields improve bonuses.</p>
     </div>
    </div>
   </section>
  </div>
  <footer class="sw-foot">
   ${active?'<button data-act="swBreak" class="sw-break">Disband ('+active+')</button>':''}
   <p class="${ready?'':'sw-needed'}">${message}</p>
   <button data-act="swPlace"${ready?'':' disabled'}>${target}Place on map</button>
   <button data-act="swHere"${ready?'':' disabled'}>${guard}Form here</button>
  </footer>
 </div>`
}
