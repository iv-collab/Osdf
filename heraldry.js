import {badge,esc} from './ui.js'
import {portrait} from './court.js'
import {faces,faceOf,title,defaultFace,isLady} from './realm.js'
import {royalStills} from './royal-stills.js'
import {obsidianStills} from './obsidian-stills.js'
import {nations} from './world.js'

// The editor stores only values from these tables, numbers and six-digit colours.
// Every inline coat gets a private paint namespace, including the small HUD badges.
let serial=0
const fields=['Plain','Per pale','Per fess','Quarterly','Per bend','Per bend sinister','Per saltire','Chevron','Paly','Barry','Chequy','Lozengy','Cross','Saltire','Bendy','Gyronny']
const shapes=[
 ['Heater','M18 22 Q108 34 200 11 Q292 34 382 22 L382 175 Q382 356 200 452 Q18 356 18 175 Z'],
 ['Kite','M18 94 Q45 14 200 14 Q355 14 382 94 Q351 335 200 452 Q49 335 18 94Z'],
 ['Spanish','M18 20 H382 V261 Q382 398 200 452 Q18 398 18 261Z'],
 ['Scalloped','M14 54 Q141 66 200 10 Q259 66 386 54 Q353 107 382 206 Q405 365 200 452 Q-5 365 18 206 Q47 107 14 54Z']
]
const sym=(path)=>'<path fill-rule="evenodd" d="'+path+'"/>'
const pair=d=>sym(d)+'<g transform="translate(100 0) scale(-1 1)">'+sym(d)+'</g>'
const star=(points,inner,outer=44)=>sym(Array.from({length:points*2},(_,i)=>{
 const a=i*Math.PI/points,r=i%2?inner:outer
 return (i?'L':'M')+(50+Math.sin(a)*r).toFixed(1)+' '+(50-Math.cos(a)*r).toFixed(1)
}).join('')+'Z')
const emblems=[
 ['Fleur-de-lis',sym('M50 3C45 13 32 21 35 36L46 64H54L65 36C68 21 55 13 50 3ZM29 68H71V75H29ZM49 77L44 83L50 97L56 83L51 77ZM39 77Q35 82 25 81Q32 92 44 77ZM61 77Q65 82 75 81Q68 92 56 77Z')+pair('M35 64C29 44 11 45 14 62Q3 56 7 42C12 28 30 28 35 42L43 64Z')],
 ['Lion rampant',sym('M51 17L46 7L61 10Q75 6 80 20L88 23L78 25L86 34L75 35L83 41L74 44L78 52L68 49L63 60Q78 64 72 77L82 89L77 94H61L60 90L68 86L55 74L44 72L36 89L38 94H14Q14 86 27 86L30 71L39 66L29 59L26 49L14 56L7 55L8 45L19 43L36 35L22 30L15 34L5 27L13 19L21 23L42 25L49 32L43 24L35 25L29 17L43 15ZM52 18L60 21L59 16ZM45 37L61 42L57 34L53 38Z')+'<path d="M66 64C92 83 99 59 91 40Q87 30 92 23" fill="none" stroke="currentColor" stroke-width="5"/>'+sym('M91 32Q82 16 95 8L94 24L99 20Z')],
 ['Imperial eagle',pair('M49 32L40 28L24 15L3 7Q5 21 24 30L5 24Q7 34 26 39L9 37Q13 46 28 47L16 51L34 54L28 61L44 54L50 65Z M46 62L34 72L26 69L18 76L29 76L25 82L42 74L49 69Z')+sym('M49 24L37 19L33 13L46 12Q58 4 63 17L57 33L60 51L56 65L68 85L57 82L50 97L43 82L32 85L44 65L40 51L43 34ZM48 15L52 19L55 14Z')],
 ['Stag',pair('M50 41Q32 39 22 17L23 4L29 16L35 21L34 5L40 25L49 33ZM42 43Q21 40 14 30L4 13L15 21L16 9L22 28L38 35ZM48 44L10 42L28 57L36 56L43 85L50 92Z M35 54L45 62L38 65Z')+sym('M43 40H57L52 79H48Z')],
 ['Crown',sym('M13 30L32 47L49 18L68 47L87 30L76 70H24ZM33 58L39 63L45 58L39 53ZM55 58L61 63L67 58L61 53ZM23 74H77V82H23Z')+'<circle cx="11" cy="24" r="6"/><circle cx="50" cy="12" r="6"/><circle cx="89" cy="24" r="6"/>'],
 ['Castle',sym('M9 29H17V36H23V29H31V45H37V10H45V18H54V10H63V45H69V29H77V36H83V29H91V50H86V80L93 89H59V72Q50 53 41 72V89H7L14 80V50H9ZM46 28H54V42H46ZM21 51H27V65H21ZM73 51H79V65H73Z')],
 ['Cross potent',sym('M33 8H67V19H57V43H81V33H92V67H81V57H57V81H67V92H33V81H43V57H19V67H8V33H19V43H43V19H33Z')],
 ['Sunburst',star(12,30,47)+sym('M50 27A23 23 0 1 1 49.9 27ZM50 32A18 18 0 1 1 49.9 32Z').replace('<path ','<path fill="#412c1870" ')],
 ['Crescent',sym('M77 9C-1 0-13 91 54 93Q80 93 93 72C18 99 18 3 77 9Z')+'<g transform="translate(46 20) scale(.5)">'+star(6,23)+'</g>'],
 ['Lotus',sym('M50 9Q27 35 50 68Q73 35 50 9Z')+pair('M45 73Q12 62 17 26Q39 38 45 73ZM49 82Q7 90 3 52Q26 74 49 76ZM49 88Q31 83 19 93Q35 95 49 88Z')],
 ['Trident',sym('M50 3L60 23L54 21V64L72 48V31L65 32L82 10V54L54 78V87L50 96L46 87V78L18 54V10L35 32L28 31V48L46 64V21L40 23Z')],
 ['Crossed axes',pair('M16 87L69 19L76 25L23 94ZM57 18Q71 19 77 6L87 14L83 21L97 33L83 53L64 32Z')],
 ['Knight',sym('M16 85Q16 62 36 49L45 40L30 44L17 58L6 49L18 23L30 19L28 5L39 13Q71 4 87 41L76 37L94 62L79 57L88 80L69 71L79 88H16ZM21 33L30 27L35 29L28 34ZM49 20Q74 37 71 59L58 34Z')],
 ['Ankh',sym('M44 47C14 26 34 5 50 5S86 26 56 47H82V57H56L60 94H40L44 57H18V47ZM50 38Q69 15 50 15Q31 15 50 38Z')],
 ['Oak',sym('M46 69L35 56Q9 63 12 46Q3 34 23 28Q24 14 37 17Q49 0 62 17Q77 12 80 30Q96 29 90 45Q96 63 66 57L55 69L58 83L76 92H24L42 83ZM46 59L30 42L45 49L50 25L55 48L72 40L53 60L50 63Z')],
 ['North star',star(8,16,46)]
]
const swatches=[['Azure','#275290'],['Night','#142a46'],['Teal','#167475'],['Pine','#23553e'],['Wine','#76213a'],['Crimson','#ae2f25'],['Violet','#62447e'],['Sable','#222126'],['Ochre','#c37c2f'],['Gold','#ffcf69'],['Ivory','#f7ecd0']]
const slots=[['primary','Background'],['accent','Accent'],['symbol','Symbol']]
const region=n=>Math.max(0,nations.indexOf(n))
const standard=n=>{
 const i=region(n)
 const marks=[0,1,2,2,6,10,2,13,7,8,9,11,6]
 const colors=[0,5,7,4,3,1,6,8,6,3,5,2,4]
 return {primary:swatches[colors[i]][1],accent:swatches[[1,4,5,5,7,0,1,4,4,2,4,1,7][i]][1],symbol:i===4||i===11?'#f7ecd0':'#ffcf69',division:[3,0,5,1,6,2,7,14,15,0,1,3,2][i],mark:marks[i],scale:100,repeat:1,shape:0}
}
function normalize(input,nation){
 const a=standard(nation)
 if(input&&typeof input==='object'){
  for(const [k] of slots)if(typeof input[k]==='string'&&/^#[a-f\d]{6}$/i.test(input[k]))a[k]=input[k].toLowerCase()
  for(const [k,min,max] of [['division',0,fields.length-1],['mark',0,emblems.length-1],['shape',0,shapes.length-1],['repeat',1,6],['scale',50,140]]){
   if(Number.isFinite(input[k]))a[k]=Math.max(min,Math.min(max,Math.round(input[k])))
  }
 }
 return a
}
const rect=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>'
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const patterns=[
 '',rect(200,0,200,464),rect(0,217,400,247),rect(0,0,200,217)+rect(200,217,200,247),
 sym('M0 0H400V438Z'),sym('M400 0H0V438Z'),sym('M0 0L200 217L400 0ZM0 434L200 217L400 434V464H0Z'),
 sym('M0 227L200 82L400 227V325L200 180L0 325Z'),
 times(3,j=>rect(67+j*133,0,66,464)),times(4,j=>rect(0,62+j*124,400,62)),
 times(4,j=>times(3,k=>rect(k*133.34,133.34*j,66.67,66.67)+rect(k*133.34+66.67,j*133.34+66.67,66.67,66.67))),
 times(5,j=>times(5,k=>'<path d="M'+k*100+' '+(j*120-60)+'l50 60-50 60-50-60Z"/>')),
 rect(155,0,90,464)+rect(0,158,400,90),
 '<path fill="none" stroke="currentColor" stroke-width="74" d="M0 0L400 428M0 428L400 0"/>',
 times(6,j=>'<path d="M'+(j*166-492)+' 0l464 464h80L'+(j*166-412)+' 0Z"/>'),
 sym('M200 217L200 0H0ZM200 217L400 0V217ZM200 217L400 464H200ZM200 217L0 464V217Z')
]
const layouts=[
 [[200,204,217]],
 [[200,124,134],[200,277,134]],
 [[118,124,132],[282,124,132],[200,276,145]],
 [[120,111,118],[280,111,118],[135,251,118],[265,251,118]],
 [[105,111,103],[295,111,103],[200,188,104],[128,273,97],[272,273,97]],
 [[94,110,95],[200,110,95],[306,110,95],[144,215,99],[256,215,99],[200,320,99]]
]
const goldStops='<stop stop-color="#f8dfa1"/><stop offset=".18" stop-color="#aa7140"/><stop offset=".34" stop-color="#ffebae"/><stop offset=".57" stop-color="#d09c52"/><stop offset=".79" stop-color="#814820"/><stop offset=".98" stop-color="#ffe2a5"/>'
function shieldArt(a,large=false){
 const id='hr'+(++serial),d=shapes[a.shape][1],url=k=>'url(#'+id+k+')'
 const use=(f,scale=1,extra='')=>'<path d="'+d+'" fill="'+f+'" transform="translate(200 225) scale('+scale+') translate(-200 -225)" '+extra+'/>'
 const symbols=layouts[a.repeat-1].map(([x,y,w])=>{
  const k=w*a.scale/10000
  return '<g transform="translate('+x+' '+y+') scale('+k+') translate(-50 -50)" stroke-linejoin="round"><g fill="'+a.symbol+'" color="'+a.symbol+'" stroke="#2b180e" stroke-width="1.7" paint-order="stroke">'+emblems[a.mark][1]+'</g><g fill="'+url('l')+'" color="'+a.symbol+'">'+emblems[a.mark][1]+'</g></g>'
 }).join('')
 let studs=''
 if(large){
  const rivet=(x,y)=>'<g transform="translate('+x+' '+y+')"><circle r="4.3" fill="#613713"/><circle r="3.35" fill="'+url('g')+'"/><circle cx="-1" cy="-1" r=".97" fill="#fff3cb"/></g>'
  const row=a.shape===0?[[28,33],[104,34],[200,21],[296,34],[372,33],[28,115],[372,115],[200,441]]:a.shape===2?[[28,31],[113,31],[200,31],[287,31],[372,31],[200,441]]:[]
  studs=row.map(c=>rivet(...c)).join('')
 }
 return '<svg class="badge" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 464" width="400" height="464" aria-hidden="true"><defs>'+
 '<linearGradient id="'+id+'g" x2=".64" y2="1">'+goldStops+'</linearGradient>'+
 '<linearGradient id="'+id+'l" x2=".25" y2="1"><stop stop-color="#fffaca" stop-opacity=".46"/><stop offset=".42" stop-color="#fffef0" stop-opacity=".06"/><stop offset=".79" stop-color="#3b1a09" stop-opacity=".24"/><stop offset="1" stop-color="#fff5ce" stop-opacity=".46"/></linearGradient>'+
 '<linearGradient id="'+id+'v"><stop stop-opacity=".32"/><stop offset=".21" stop-color="#fff" stop-opacity=".07"/><stop offset=".49" stop-color="#fff" stop-opacity=".11"/><stop offset=".504" stop-opacity=".055"/><stop offset=".91" stop-opacity=".24"/><stop offset="1" stop-opacity=".5"/></linearGradient>'+
 '<clipPath id="'+id+'c">'+use('#fff',.933)+'</clipPath>'+
 (large?'<pattern id="'+id+'h" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L5 5M0 5L5 0" stroke="#fff4cc" stroke-opacity=".105" stroke-width=".58"/></pattern>':'')+
 '</defs>'+use(url('g'),1,'stroke="#22180f" stroke-width="5"')+use('none',.986,'stroke="#ffeeaf" stroke-width="1.65"')+use('#27180a',.944)+
 '<g clip-path="'+url('c')+'">'+rectFill(a.primary)+'<g fill="'+a.accent+'" color="'+a.accent+'">'+patterns[a.division]+'</g>'+rectFill(url('v'))+
 (large?'<g transform="translate(1 5)" opacity=".47" style="filter:brightness(.12)">'+symbols+'</g>':'')+symbols+
 (large?rectFill(url('h')):'')+'</g>'+use('none',.923,'stroke="#fff2bb" stroke-opacity=".72" stroke-width="1.4"')+use('none',.885,'stroke="#efcc86" stroke-opacity=".65" stroke-width="1.5"')+studs+'</svg>'
}
const rectFill=fill=>'<rect width="400" height="464" fill="'+fill+'"/>'
export function shield(arms,nation){
 return arms?shieldArt(normalize(arms,nation)):badge(nation)
}
const engravings={
 back:'M19 12H5M11 5l-7 7 7 7',forward:'M5 12h14M13 5l7 7-7 7',
 random:'M3 5h2c6 0 8 14 14 14h2l-3-3m3 3-3 3M3 19h2q2 0 5-5M14 9q3-4 5-4h2l-3-3m3 3-3 3',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',save:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',
 prev:'M16 4L8 12l8 8',next:'M8 4l8 8-8 8',less:'M5 12h14',more:'M5 12h14M12 5v14',
 pen:'M3 21l5-1L21 7l-4-4L4 16ZM13 7l4 4'
}
const lineIcon=k=>'<svg aria-hidden="true" class="hrIcon" viewBox="0 0 24 24"><path d="'+engravings[k]+'"/></svg>'
const styles=[
 ['random','Random','Choose a royal style when the battle begins'],
 ['crown','Crown','Wear a jeweled crown and bright armour'],
 ['obsidian','Obsidian','Wear a crested helmet and dark armour']
]
const royalStyle=value=>styles.some(([key])=>key===value)?value:'random'
function stylePicker(){
 return '<div class="hrRegalia" role="group" aria-labelledby="hrStyleTitle"><h3 id="hrStyleTitle">Royal style</h3><div>'+
  styles.map(([key,label,description])=>'<button type="button" class="hrStyle" data-hr="style-'+key+'" title="'+description+'"><i>'+
   (key==='random'?lineIcon('random'):'<img alt="" data-part="'+key+'">')+'</i><span>'+label+'</span></button>').join('')+
  '</div></div>'
}
const btn=(action,body,label='',cls='')=>'<button type="button" class="'+cls+'" data-hr="'+action+'"'+(label?' aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+body+'</button>'
function mini(i){
 const path=shapes[0][1],id='hr'+(++serial)
 return '<svg viewBox="0 0 400 464" aria-hidden="true"><defs><clipPath id="'+id+'"><path d="'+path+'"/></clipPath></defs><path d="'+path+'" fill="#d2b078"/><g clip-path="url(#'+id+')" fill="#352f26" color="#352f26">'+patterns[i]+'</g><path fill="none" stroke="#e2bb79" stroke-width="14" d="'+path+'"/></svg>'
}
const regalia='<svg viewBox="0 0 120 58" aria-hidden="true" class="hrCrown"><g fill="currentColor"><path d="M12 18L38 33 60 6 82 33 108 18 98 44H22ZM22 48H98V52H22Z"/><circle cx="11" cy="14" r="4"/><circle cx="60" cy="5" r="4"/><circle cx="109" cy="14" r="4"/></g><path fill="#342a20" d="M60 19l7 9-7 10-7-10zM34 33l4 4-4 4-4-4zM86 33l4 4-4 4-4-4z"/></svg>'
const frame='<i class="hrFrame" aria-hidden="true"><i></i><i></i><i></i><i></i></i>'
const wheel='<svg class="hrWheel" viewBox="-250 -250 500 500" aria-hidden="true"><circle r="219"/><circle r="224"/><circle r="243"/>'+times(72,i=>'<path transform="rotate('+i*5+')" d="M0 224V'+(i%3===0?241:230)+'"/>')+times(8,i=>'<path transform="rotate('+i*45+')" d="M0 214L5 225L0 236L-5 225ZM0 210V170"/>')+'</svg>'
const safeName=s=>String(s??'').replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,20)
export function openHeraldry(veil,cfg,confirm,cancel){
 const nation=nations.includes(cfg.nation)?cfg.nation:nations[0],royal=cfg.realm==='kingdom'
 let f=faceOf(cfg)
 if(!Number.isInteger(f)||!faces[f])f=defaultFace(nation)
 const draft={face:f,ruler:safeName(cfg.ruler)||faces[f],arms:normalize(cfg.arms,nation),royalStyle:royalStyle(cfg.royalStyle)}
 const a=draft.arms,oldFocus=document.activeElement
 const el=document.createElement('section')
 el.className='hrStudio';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true')
 el.setAttribute('aria-label','Create your ruler');el.tabIndex=-1
 const group=(name,body,readout='')=>'<div class="hrGroup"><div class="hrRow"><h3>'+name+'</h3>'+readout+'</div>'+body+'</div>'
 const colorRows=slots.map(([k,label])=>'<div class="hrColors" role="group" aria-label="'+label+' colors"><span>'+label+'</span>'+
 swatches.map(([name,color],i)=>btn('dye-'+k+'-'+i,'<i style="background:'+color+'"></i>',label+' · '+name,'hrDye')).join('')+
 '<label class="hrMix" title="Custom '+label.toLowerCase()+' color"><input type="color" aria-label="Custom '+label.toLowerCase()+' color" data-hrink="'+k+'">'+lineIcon('pen')+'</label></div>').join('')
 const body='<div class="hrCanvas">'+
 '<header class="hrHead"><span></span><h1>Create your ruler</h1><span></span></header>'+
 '<div class="hrMain">'+
 '<section class="hrBio"><label class="hrLabel" for="lordName">Ruler name</label><div class="hrName"><input id="lordName" type="text" autocomplete="off" spellcheck="false" maxlength="20" value="'+esc(draft.ruler)+'">'+lineIcon('pen')+'</div>'+
 stylePicker()+'<div class="hrHero"><div data-part="face"></div>'+frame+'</div>'+
 '<div class="hrRow"><h3>Portrait</h3><span data-part="number"></span></div>'+
 '<div class="hrGallery">'+faces.map((n,i)=>btn('face-'+i,portrait(i),n,'hrPick')).join('')+'</div></section>'+
 '<section class="hrCenter"><div class="hrCore">'+regalia+'<h2 data-part="identity"></h2><div class="hrCountry">'+esc(nation)+'</div></div>'+
 '<div class="hrInsignia">'+wheel+'<div data-part="shield"></div></div>'+
 '<div class="hrShaper">'+btn('prev',lineIcon('prev'),'Previous shield shape')+'<span data-part="shape"></span>'+btn('next',lineIcon('next'),'Next shield shape')+'</div>'+
 '<div class="hrActions">'+btn('random',lineIcon('random')+'Randomize','Randomize coat of arms')+btn('reset',lineIcon('reset')+'Reset','Restore the national arms')+btn('export',lineIcon('save')+'Export','Download shield as SVG')+'</div></section>'+
 '<section class="hrEditor"><div class="hrCoat"><h2>Coat of arms</h2></div>'+
 group('Field division','<div class="hrTiles">'+fields.map((name,i)=>btn('division-'+i,mini(i),name,'hrChoice')).join('')+'</div>','<span data-part="division"></span>')+
 group('Colors',colorRows)+
 group('Emblem','<div class="hrTiles hrSymbols">'+emblems.map(([name,path],i)=>btn('mark-'+i,'<svg viewBox="0 0 100 100" aria-hidden="true">'+path+'</svg>',name,'hrChoice')).join('')+'</div>','<span data-part="mark"></span>')+
 '<div class="hrTuning"><div><div class="hrRow"><label class="hrLabel" for="hrSize">Scale</label><output for="hrSize" data-part="size"></output></div><input id="hrSize" type="range" min="50" max="140" step="1" value="'+a.scale+'"></div>'+
 '<div><div class="hrRow"><h3>Repetitions</h3></div><div class="hrCount">'+btn('less',lineIcon('less'),'Fewer emblems')+'<output data-part="repeat"></output>'+btn('more',lineIcon('more'),'More emblems')+'</div></div></div>'+
 '</section></div><footer class="hrFoot">'+btn('cancel',lineIcon('back')+'Return','','soft')+'<i></i>'+btn('confirm','<i class="jewel"></i>Continue'+lineIcon('forward')+'<i class="jewel end"></i>','','primary')+'</footer></div>'
 el.innerHTML=body
 const find=q=>el.querySelector(q),part=k=>find('[data-part="'+k+'"]'),input=find('#lordName')
 const out=part('shield'),shape=part('shape'),name=part('identity')
 const buttons=Array.from(el.querySelectorAll('button[data-hr]'))
 const colors=Array.from(el.querySelectorAll('[data-hrink]'))
 function rename(){
  name.textContent=title({face:draft.face,crown:royal})+' '+(safeName(draft.ruler)||faces[draft.face])
 }
 function paint(){
  out.innerHTML=shieldArt(a,true)
  part('size').value=a.scale+'%'
  find('#hrSize').style.setProperty('--hr-progress',((a.scale-50)/90*100)+'%')
 }
 let previewFace
 function sync(){
  rename()
  part('face').innerHTML=portrait(draft.face)
  const lady=isLady(draft.face)
  if(lady!==previewFace){
   previewFace=lady
   part('crown').src=lady?royalStills.queen:royalStills.king
   part('obsidian').src=lady?obsidianStills.obsidianQueen:obsidianStills.obsidianKing
  }
  part('number').textContent=(draft.face+1)+' / '+faces.length
  shape.textContent=shapes[a.shape][0]+' shield'
  part('division').textContent=fields[a.division]
  part('mark').textContent=emblems[a.mark][0]
  part('repeat').value=a.repeat
  find('#hrSize').value=a.scale
  input.value=draft.ruler
  input.placeholder=faces[draft.face]
  for(const b of buttons){
   const [key,v,i]=b.dataset.hr.split('-')
   if(key==='more'||key==='less'){b.disabled=key==='more'?a.repeat>=6:a.repeat<=1;continue}
   if(v==null)continue
   const on=key==='style'?draft.royalStyle===v:key==='face'?draft.face===+v:key==='dye'?a[v]===swatches[i][1]:a[key]===+v
   b.setAttribute('aria-pressed',String(on))
  }
  for(const c of colors){
   const k=c.dataset.hrink
   c.value=a[k]
   c.parentElement.classList.toggle('isCustom',!swatches.some(pair=>pair[1]===a[k]))
   c.parentElement.style.backgroundColor=c.parentElement.classList.contains('isCustom')?a[k]:''
  }
  paint()
 }
 function randomize(){
  const pick=len=>Math.floor(Math.random()*len)
  let i=pick(8),j
  do j=pick(9);while(i===j)
  Object.assign(a,{primary:swatches[i][1],accent:swatches[j][1],symbol:swatches[9+pick(2)][1],shape:pick(shapes.length),division:pick(fields.length),mark:pick(emblems.length),repeat:1+pick(4),scale:84+pick(26)})
 }
 function save(){
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n'+shieldArt(a,true)
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml;charset=utf-8'}))
  link.href=url;link.download=(safeName(draft.ruler).replace(/[^a-z0-9 _-]/gi,'')||'House')+' - Coat of Arms.svg'
  el.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)
 }
 function done(){
  confirm({face:draft.face,ruler:safeName(draft.ruler)||faces[draft.face],arms:normalize(a,nation),royalStyle:draft.royalStyle})
 }
 el.addEventListener('input',e=>{
  let t=e.target
  if(t===input){draft.ruler=input.value;rename();return}
  if(t.id==='hrSize'){a.scale=+t.value;paint();return}
  if(colors.includes(t)){a[t.dataset.hrink]=t.value;sync()}
 })
 el.addEventListener('click',e=>{
  const b=e.target.closest('button[data-hr]')
  if(!b||b.disabled)return
  const [key,n,i]=b.dataset.hr.split('-')
  if(key==='cancel')return cancel()
  if(key==='confirm')return done()
  if(key==='export')return save()
  if(key==='style')draft.royalStyle=royalStyle(n)
  if(key==='face'){
   if(!draft.ruler.trim()||draft.ruler.trim()===faces[draft.face])draft.ruler=faces[+n]
   draft.face=+n
  }
  if(key==='division'||key==='mark')a[key]=+n
  if(key==='dye')a[n]=swatches[i][1]
  if(key==='random')randomize()
  if(key==='reset')Object.assign(a,standard(nation))
  if(key==='more'||key==='less')a.repeat+=key==='more'?1:-1
  if(key==='prev'||key==='next')a.shape=(a.shape+shapes.length+(key==='next'?1:-1))%shapes.length
  sync()
 })
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel()}
  if(e.key==='Enter'&&e.target===input&&!e.isComposing){e.preventDefault();input.blur();el.focus({preventScroll:true})}
  if(e.key==='Tab'){
   const tabbable=Array.from(el.querySelectorAll('button:not(:disabled),input'))
   const first=tabbable[0],last=tabbable[tabbable.length-1]
   if(e.shiftKey&&(document.activeElement===first||document.activeElement===el)){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
 })
 veil.hidden=false
 veil.replaceChildren(el)
 sync();el.focus({preventScroll:true})
 return ()=>{el.remove();if(oldFocus?.isConnected)oldFocus.focus({preventScroll:true})}
}
