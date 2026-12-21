import {I} from './icons.js'
import {R,nations,items,all} from './world.js'
export const $=q=>document.querySelector(q),esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]),timeStr=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
const art={
quit:'<path stroke-width="3.8" d="M37 18V8H9v48h28V46M24 32h33M44 19l13 13-13 13"/>',
swap:'<path d="M7 20h49L44 8m12 36H7l12 12M56 20 44 31M7 44l12-11"/>',

river:'<path stroke-width="3.3" d="M5 38V19h54v19M5 29h9m36 0h9M15 38a17 14 0 0 1 34 0M11 19v-7m41 7v-7M3 43q7-5 14 0t14 0t14 0t14 0M3 53q7-5 14 0t14 0t14 0t14 0"/>',
wall:'<path d="M5 10h10v9h9v-9h15v9h9v-9h10v43H5zM22 53V39a10 10 0 0 1 20 0v14M6 27h51M10 37h6m32 0h6"/>',
battle:'<path d="M12 9l8 3 27 30-5 5L12 17zM37 53l16-16M46 46l9 9m-4 3 7-7M38 31l14-14 3-9-9 4-13 14M25 35l-8 8 5 5 8-8M11 37l16 16M19 46l-10 9m-3-3 7 7"/>',
book:'<path d="M32 17Q21 9 7 13v36q12-4 25 3 13-7 25-3V13q-14-4-25 4zM32 17v35M12 18q7-2 14 2m12 0q7-4 14-2M12 24q7-2 14 2m12 0q7-4 14-2M12 30q7-2 14 2m12 4q7-4 14-2M12 37q7-2 14 2"/>',
guide:'<circle cx="32" cy="32" r="22"/><path d="M32 5v8m0 38v8M6 32h7m38 0h8M44 19L36 36 19 44l9-16zM28 28l8 8"/><circle cx="32" cy="32" r="1"/>',
setting:'<path d="M26 13l1-7h10l1 7 6 3 6-4 6 8-5 6 2 6 6 3-3 10-7-1-4 5 1 7-9 3-5-6-5 6-9-3 1-7-4-5-7 1-3-10 6-3 2-6-5-6 6-8 6 4z"/><circle cx="32" cy="32" r="10"/>',
fullscreen:'<path stroke-width="4" d="M10 25V10h15m14 0h15v15m0 14v15H39m-14 0H10V39"/>',
sound:'<path stroke-width="3.5" d="M9 24h10l13-12v40L19 40H9zM41 21q11 11 0 22m7-30q19 19 0 38"/>',
mute:'<path stroke-width="3.5" d="M8 24h10l13-12v40L18 40H8zM41 23l16 18m0-18L41 41"/>',
close:'<path stroke-width="4" d="M14 14l36 36m0-36L14 50"/>',
back:'<path stroke-width="4" d="M28 12L8 32l20 20M9 32h46"/>',
pause:'<path fill="currentColor" d="M15 12h10v40H15zm24 0h10v40H39z"/>',
play:'<path fill="currentColor" d="M19 12l31 20-31 20z"/>',
forward:'<path stroke-width="4" d="M36 12l20 20-20 20M55 32H9"/>',
wind:'<path d="M5 26h34q12 0 10-10t-13 1M9 35h41q9 0 9-9M5 44h30q11 0 10 8t-13 1"/>',
people:'<circle cx="26" cy="20" r="10"/><path d="M6 53c0-28 39-28 39 0zM40 11c14-3 17 20 1 18m4 7q13 4 13 17h-9"/>',
stop:'<path d="M15 15h34v34H15z"/>',plus:'<path d="M32 10v44M10 32h44"/>',minus:'<path d="M10 32h44"/>',
clock:'<circle cx="32" cy="32" r="24"/><path d="M32 16v16l12 8"/>',
target:'<circle cx="32" cy="32" r="20"/><circle cx="32" cy="32" r="6"/><path d="M32 3v15m0 28v15M3 32h15m28 0h15"/>'
}
export const ico=k=>'<svg class="ico" viewBox="0 0 64 64" aria-hidden="true">'+(art[k]||I[k]||I.star)+'</svg>'
export const button=(act,txt,cls='soft',hint='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+(hint?'data-tip="'+esc(hint)+'" aria-label="'+esc(hint.replace(/<[^>]*>/g,' '))+'"':'')+'>'+(cls.includes('primary')?'<i class="jewel"></i>'+txt+'<i class="jewel end"></i>':txt)+'</button>'
export const round=(act,key,title)=>button(act,ico(key),'round',title)
export const options=(list,val)=>Object.entries(list).map(([v,n])=>'<option value="'+esc(v)+'" '+(String(val)===v?'selected':'')+'>'+esc(n)+'</option>').join('')
export const field=(id,name,list,val)=>'<div class="setting"><label for="'+id+'">'+name+'</label><select id="'+id+'">'+options(list,val)+'</select></div>'
export const costText=c=>Object.entries(c).map(([k,v])=>'<span class="cost">'+ico(all('resources')[R.indexOf(k)]?.i)+' '+v+' '+k+'</span>').join(' · ')||'Free'
export const cap=s=>s[0].toUpperCase()+s.slice(1)
export function crest(){
 const half='<path d="M98 36Q72 42 57 23L7 9Q14 23 52 33L17 27Q25 37 56 40L30 42Q37 49 63 48L42 55Q54 59 71 53L54 64Q65 67 83 55L75 66 93 55Z" stroke="#291704" stroke-width=".8"/><path d="M102 95Q39 87 28 39" stroke="url(#g)" stroke-width="2" fill="none"/>'+Array.from({length:8},(_,j)=>'<g transform="translate('+(98-70*Math.sin((j+1)*.178))+','+(40+55*Math.cos((j+1)*.178))+') rotate('+(j*10+12)+')"><path d="M0 0Q-9 1-16-11Q-5-10 0 0M0 0Q-8 6-19 6Q-10-2 0 0"/></g>').join('')
 return '<svg class="crest" viewBox="0 0 200 102" fill="url(#g)" aria-hidden="true"><defs><linearGradient id="g" x1="0" x2=".28" y1="0" y2="1"><stop stop-color="#ffe4a6"/><stop offset=".36" stop-color="#d4aa67"/><stop offset=".59" stop-color="#f9da8d"/><stop offset="1" stop-color="#916437"/></linearGradient></defs>'+half+'<g transform="translate(200,0) scale(-1,1)">'+half+'</g><path d="M99 81l-17-7 11-16-5-20 10-6 1-9-8-4-11 5q2-9 12-10c12-4 21 3 19 12l-1 7 6 8-8 18 11 15z"/><path d="M84 36q16 4 32 0v15q0 11-16 20-16-9-16-20z" fill="#5a1715" stroke="url(#g)" stroke-width="2"/><path d="M100 41l3 9 8 2-8 2-3 10-3-10-8-2 8-2z"/><path d="M98 17l-5 1 4 2z" fill="#452318"/></svg>'
}
const motifs=[
'M24 35C15 26 26 22 24 11c10 14 4 16 2 24h2c3-17 18-11 10 0-5-6-7-1-7 1h3v3h-7l-3 7-3-7h-7v-3h3c-1-4-3-7-7-1-7-11 7-17 10 0z',
'M10 15l8-5 6 5-6 4 9 1 9-5-6-3 8-2 2 7-6 5-2 6 4 5-5 1-4-7-8-2-2 6-6 1 4-9-6-4zm0 22 29-1-5 4-20 1z',
'M19 18l5-8 5 8-3 6h13l-6 6 7 6-14-3 3 13h-10l3-13-14 3 7-6-6-6h13z',
'M23 17l-8-4-10-1 5 13 12 4-10 6 9 1 3 8 3-8h8l-10-7 12-4 6-13-10 1-8 4 5-9-9 2z',
'M22 8h4v11h8v4h-8v7l9-4v5l-9 4v10h-4v-8l-8 3v-4l8-4v-9h-8v-4h8z',
'M22 13l2-5 2 5v22l5-5v-9l7-9v22l-14 12-14-12V12l7 9v9l5 5z',
'M22 16l-10-7-4 5 8 7-11-3 6 13 9 2-6 7 10 4 10-4-6-7 9-2 6-13-11 3 8-7-4-5-10 7-2-8z',
'M23 11l-4 3 2 6 5 1 3-4-1-5zm-2 13h6v4h12v5H27v12h-6V33H9v-5h12zm-3-2-3-7 5-7h9l5 8-4 8-6 3z',
'M24 8l4 12 11-6-6 10 9 4-11 4 6 10-11-5-2 10-3-10-10 5 6-10-11-4 9-4-6-10 11 6z',
'M32 11C24 7 9 11 8 25S24 49 38 36C16 39 13 15 32 11M32 18l3 5 6 1-5 4v6l-5-4-6 4 2-6-4-4 6-1z',
'M24 43Q9 38 7 24l9 5-3-12 8 7 3-14 4 14 8-7-3 12 9-5q-2 14-18 19z',
'M9 17l7-6 9 12 10-12 6 7-12 9 9 12-4 3-10-11-9 11-4-3 9-12z',
'M19 9h10v15h11v7H29v13H19V31H8v-7h11z'
]
export function badge(n){
 let j=Math.max(0,nations.indexOf(n)),c=['#234c90','#9b281c','#332e2b','#a02823','#345e55','#315b8e','#52315d','#993720','#663562','#1d5945','#bd6324','#2b4959','#9c2620'][j]
 return '<svg class="badge" viewBox="0 0 48 56" aria-hidden="true"><path fill="'+c+'" stroke="#e3c183" stroke-width="1.7" d="M3 5L24 2l21 3v21Q44 44 24 54 4 44 3 26z"/><path fill="#fff" opacity=".11" d="M4 6l20-3v48Q4 41 4 26z"/><path fill="#ffda8b" fill-rule="evenodd" d="'+motifs[j]+'"/></svg>'
}
export const edges='<div class="edges">'+[0,90,180,270].map((r,i)=>'<svg viewBox="0 0 56 56" style="transform:rotate('+r+'deg);'+(i<2?'top':'bottom')+':-1px;'+(i===0||i===3?'left':'right')+':-1px"><path d="M0 50V0h50M8 33V8h25M0 16l8 8 16-16-8-8M9 9l7 7"/></svg>').join('')+'</div>'
