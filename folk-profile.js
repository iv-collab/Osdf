// Civilian identity is independent from map RNG, current assignment and era.
export const skins=['#f4c299','#df9c74','#c67d52','#ae6b47','#864933','#633729','#452a24','#be8772']
export const hairs=['#19171b','#37241f','#583526','#904022','#b58146','#e4bf79','#8a8580','#dad2be']
export const dyes=['#184a60','#2c7181','#44715b','#6f8249','#a33735','#be6033','#b2893a','#624269','#864260','#354786','#71503f','#eee1bc']
export const eyes=['#443324','#75442d','#456355','#467086','#6c8081','#ab7535']
export const marks=['clear','freckles','scar','paint']
export const styles=['Cropped','Waves','Curls','High knot','Braids','Swept back','Ponytail','Ringlets']
export const beards=['Shaved','Stubble','Trimmed','Full','Moustache']
export const looks=['Tunic','Apron','Wrap','Mantle']
const names=['Aldo Corin Theo Milo Rowan Elian Hari Ezra Davi Pavel Samir Amir Ion Leif Omar Toren Basil Cedric Luca Finn Ivo Niko Hugo Aram'.split(' '),'Ada Lin Freya Edda Farah Amara Livia Cora Esther Esme Kira Tessa Odile Maren Nila Vera Alia Akua Hana Mae June Rosa Astrid Iris'.split(' ')]
export function folkRole(u){
 if(!u||u.hero||u.riding||u.viking&&u.viking!=='villager'||u.kind&&u.kind!=='u'&&u.kind!=='corpse')return ''
 if(u.occupation)return 'citizen'
 switch(u.def){case 29:return 'worker';case 30:case 34:return 'builder';case 32:return 'medic';case 31:case 33:case 35:case 123:return 'citizen';default:return ''}
}
export function folkJob(u){
 if(u.task==='attack'||u.task==='attackMove')return 'attack'
 if(u.task==='build'||u.task==='upgradeSite')return 'build'
 if(u.task==='loot')return 'loot'
 if(u.def===32||u.task==='treat')return 'heal'
 const j=u.occupation||((u.task==='gather'||u.task==='drop'||u.pack>0)&&u.job)
 return j==='iron'?'stone':j||(u.def===123?'food':'idle')
}
export function folkKey(u,p){
 return folkRole(u)?[u.id,u.def,u.team,u.lookVersion||0,p?.era||u.era,p?.tradeLevel||0,folkJob(u)].join('.'):''
}
const num=(v,d,min,max)=>Math.min(max,Math.max(min,Number.isFinite(v)?v:d))
export function profileFor(u,teamColor,era){
 const seed=(Math.imul((u.id||1)+23,1121680513)^Math.imul(u.team||0,1309120421))>>>0
 let q=seed
 const roll=()=>{q=Math.imul(q^(q>>>16),0x45d9f3b)+19|0;return (q>>>0)/4294967296}
 const pick=l=>l[Math.floor(roll()*l.length)],a=u.appearance||{},role=folkRole(u)||'citizen'
 const female=!!(a.female??u.female??(u.id%2===0))
 const col=(val,def)=>/^#[0-9a-f]{6}$/i.test(val)?val:def
 const name=names[+female][(u.id||0)%24],hair=pick(hairs),cloth=pick(dyes)
 return {seed,role,female,name:String(a.name||name).trim().slice(0,22)||name,job:folkJob(u),
  height:num(a.height,Math.round((1.57+roll()*.24+(!female?.09:0))*100)/100,1.55,1.91),
  muscle:num(a.muscle,roll(),0,1),mass:num(a.mass,roll(),0,1),
  face:Math.floor(num(a.face,roll()*8,0,7)),style:Math.floor(num(a.style,roll()*8,0,7)),
  beard:female?0:Math.floor(num(a.beard,roll()*5,0,4)),
  skin:col(a.skin,pick(skins)),hair:col(a.hair,hair),eyes:col(a.eyes,pick(eyes)),
  cloth:col(a.cloth,role==='medic'?'#308775':cloth),trim:col(a.trim,pick(['#eac576','#e2d2b7','#c49249','#ecd6b6'])),
  team:col(teamColor,'#345b88'),era:Math.floor(num(era,u.era||1,1,8)),rank:num(u.tradeRank,0,0,3),
  detail:marks.includes(a.detail)?a.detail:pick(marks),outfit:Math.floor(num(a.outfit,roll()*4,0,3))}
}
