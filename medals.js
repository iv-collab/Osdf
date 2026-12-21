// Heraldry in relief. Artwork uses a centred 256-unit grid so the badges can
// scale from the small tactical panel to a full-size, high-DPI portrait.
const ink='#170f12',shine='#fff3b1'
function paint(id){return id[0]==='#'||id==='none'?id:'url(#'+id+')'}
const f=n=>Math.round(n*100)/100
const p=(d,c='none',s='',w=1)=>'<path d="'+d+'" fill="'+paint(c)+'"'+(s?' stroke="'+paint(s)+'" stroke-width="'+w+'"':'')+'/>'
const o=(x,y,r,c,s='',w=1,h=r)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+paint(c)+'"'+(s?' stroke="'+paint(s)+'" stroke-width="'+w+'"':'')+'/>'
const g=(t,html,alpha=1)=>'<g transform="'+t+'" opacity="'+alpha+'">'+html+'</g>'
const at=(x,y,k,html)=>g('translate('+x+' '+y+') scale('+k+')',html)
const rot=(a,x,y,html)=>g('rotate('+a+' '+x+' '+y+')',html)
const each=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('')
// Keep the left and right reliefs paired without duplicating all the geometry.
const reliefs=new Map()
function pair(art){
 if(!reliefs.has(art))reliefs.set(art,'motif'+reliefs.size)
 const id=reliefs.get(art)
 return '<use href="#'+id+'"/><use href="#'+id+'" transform="scale(-1 1)"/>'
}
function ramp(id,palette,axis='x'){
 let colors=palette.split(' '), tag=axis[0]==='r'?'radialGradient':'linearGradient'
 let spec={x:'',y:'x2="0" y2="1"',d:'x2="0.84" y2="0.52"',r:'cx=".36" cy=".2" r=".8"',rc:'cx=".5" cy=".5" r=".55"'}[axis]
 return '<'+tag+' id="'+id+'" '+spec+'>'+colors.map((c,i)=>'<stop offset="'+f(i/(colors.length-1))+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>'
}
const colors=()=>ramp('metal','582807 ad6325 fce079 ffffce dba34c 8f4d0b 492001 b66e20 fce598 733903','d')+
 ramp('plate','77330d f6b834 fff5a9 efa836 9c4a0d 592509 8d581d fbc355 834114')+
 ramp('bronze','faf2bb bc8142 633519 341a11 764522','r')+
 ramp('sun','ffffeb fff0a7 e6a227 d88613 954800 f5bd48','y')+
 ramp('leaf','fffdab f4ba42 a35a13 552509','d')+
 ramp('cold','4c5869 c5d6e0 fdfdf0 83909f 525465 211b25 8292a8 eff6fa 4f5267')+
 ramp('iron','e7f2ef 7e94a1 3f4b57 292932 15131c 0a0a11 334054','r')+
 ramp('hot','fce5a2 f2a14c a65621 56221a 2a1110 6b331b','r')+
 ramp('ridge','fcda89 a55b21 612807 301306 502012 c6771c','y')+
 ramp('sea','01202e 167480 093544 021d28 115267 00212d 168696 08384b 00121f')+
 ramp('blue','020f35 215fb3 092563 07183d 13397f 020f31 245abc 092975 010b1a')+
 ramp('red','28040a b92124 5e0410 230308 7c131b 510416 ce2a28 6e0915 240304')+
 ramp('ruby','fffadc f96643 ba1221 680117 29050b','r')+
 ramp('sapphire','fdfdff 55e2ff 0368b6 002764 000d39','r')+
 ramp('fur','fcf2cf b99964 93724d 62472e 342420 100f12 5e5247','d')+
 ramp('coat','f9eabe d4b578 947950 664b32 372e25 64594a','r')+
 ramp('ashes','efe0bf bbaa8e 625548 28232b 0b0c12 43372d','r')+
 ramp('muzzle','fffae3 e2c999 a0907b 755949 372627','y')+
 ramp('velvet','ff9570 cf3030 820b15 3a0413 120212','y')+
 ramp('pearl','ffffff f7f8e9 888ba1 383746','r')+
 ramp('flare','ffffff f7f0dc a2b7c8 222132','d')
const pearl=(x,y,r=2)=>o(x,y,r,'bronze',ink,.65)+o(x-.27*r,y-.38*r,r*.23,shine)
const glint=(x,y,r=1)=>at(x,y,r,p('M-3 -3L-.9 -1 0 -12 .9 -1 3 -3 1 -1 9 0 1 1 3 3 1 1 0 12 -1 1 -3 3 -1 1 -9 0 -1 -1Z','#fffde8'))
function diamond(x,y,r,gem='ruby'){
 return at(x,y,r*.1,p('M0 -15L12 0 0 15 -12 0Z','metal',ink,1.3)+p('M0 -11L8 0 0 11 -8 0Z',gem,'#3b1514',1.8)+p('M-6 0L0 -9 5 -1 0 -5Z','#fff9de'))
}
function drape(t,wolf){
 const h=wolf?0:8,c=t<2?'sea':t===2||t===3?'blue':'red'
 const shape=t===1?'M-69 0H69V67Q69 145 0 147Q-69 145 -69 67Z':
  t===2?'M-58 0H58V105L0 160 -58 105Z':
  t===3?'M-72 0H72V97L0 171 -72 97Z':
  t===4?'M-74 0H74V123L39 113 0 161 -39 113 -74 123Z':
  'M-76 0H76V95L64 88V122L37 115 0 166 -37 115 -64 122V88L-76 95Z'
 const w=t===1?80:t===2?83:100
 return g('translate(0 '+(71+h)+')',pair(
  p('M0 -4H'+w+'V5H0Z','sun',ink,1.5)+o(w,0,6,'bronze',ink,1)+o(w+3,-2,2,shine)+
  p('M-41 -2H-'+(w-10)+'V122L-70 118 -41 127Z',c,ink,2)+
  p('M-'+(w-10)+' 103V115L-70 112 -44 119','none','metal',3)+
  p('M-'+(w-12)+' -4h9v12h-9Z','plate',ink))+
  p(shape,c,ink,9)+p(shape,'none','metal',5)+p(shape,'none','#381f10',1.4)+
  g('translate(0 5) scale(.92 .916)',p(shape,'none','sun',1.4))+
  pair(p('M-67 9Q-36 37 -16 39L-56 14L-25 24L-62 7Z','#f0dda627')+p('M-51 93Q-21 118 3 114L-25 121L-8 131L-50 104Z','#00041155')))
}
function laurel(t,base,span=1,grain=false){
 const count=t===2?7:10
 const leaf=p('M0 0Q-16 -9 -9 -26Q4 -17 0 0Z','leaf','#3a1704',1)+p('M0 0L-9 -26Q3 -15 0 0Z','metal')+
  p('M-1 -3Q-2 -11 -8 -22','none',shine,.65)
 return g('translate(0 '+base+') scale('+span+')',pair(
  p('M-7 0C-66 -17 -91 -52 -77 -122','none',ink,5)+p('M-7 0C-66 -17 -91 -52 -77 -122','none','metal',2.6)+
  each(count,j=>{
   const a=j/count*1.35+.19, x=-f(Math.sin(a)*71+7),y=-f((1-Math.cos(a))*106)
   const k=f((1.17-.047*j)*(grain?.8:.96))
   return rot(46-78*j/count,x,y,at(x,y,k,leaf+g('scale(-.85 .85)',leaf)))
  })+rot(20,-78,-99,at(-78,-99,.85,leaf))))
}
function fan(t){
 let big=t===5,r=big?123:104
 let plume=each(47,j=>{
  const col=['#f6844f','#4e0316','#ff99836e','#ffc991','#881027','#8e0b18'][j%6]
  return rot((j-23)*(big?2.54:2.08),0,r,g('',p('M-2 4Q1 23 -4 57L1 58Q4 19 1 2Z',col),j%3===0?.34:.53))
 })
 return g('translate(0 12)',p(big?'M-107 65Q-87 -4 0 1Q87 -4 107 65L52 104H-52Z':'M-81 41Q0 -32 81 41L36 89H-36Z','velvet',ink,3)+plume+
  p('M-66 87C-60 17 60 17 66 87L53 125H-53Z','ridge',ink,4)+p('M-66 87C-60 17 60 17 66 87','none','metal',6)+
  each(13,i=>rot((i-6)*11,0,105,diamond(0,49,4,'bronze'))))
}
function weapon(type,angle=0,scale=1){
 const spear=type==='spear'
 return rot(angle,0,128,g('translate(0 128) scale('+scale+') translate(0 -128)',
  p('M-4 42H4V228H-4Z','plate',ink,1.2)+o(0,226,5,'bronze',ink,1)+
  p('M-7 190H7V221H-7Z','ridge',ink,1)+each(5,j=>p('M-6 '+(j*5+192)+'l12 3','none','metal',2))+
  p(spear?'M0 11L11 55 5 71 -5 71 -11 55Z':'M0 9L11 36 7 172H-7L-11 36Z','cold',ink,2)+
  p(spear?'M0 12L0 63 -10 54Z':'M0 10L0 163 -9 36Z','flare')+
  p(spear?'M-7 64H7V75H-7Z':'M-22 164L0 171 22 164 25 176 0 181 -25 176Z','metal',ink,1.2)+diamond(0,spear?69:175,4.6)))
}
function coinStack(x,y,n=3,k=1){
 return at(x,y,k,each(n,j=>g('translate(0 '+(-4*j)+')',
 p('M-16 0q1 -9 16 -9t16 9v6q-1 6 -16 6t-16 -6Z','plate','#472300',1.2)+
 o(0,0,15,'sun','#ffe67a',.9,7)+o(0,0,11,'metal','#974600',.7,5)+
 p('M-6 2l5 -5 7 3 -5 3Z','#fbd83d')+each(6,i=>p('M'+(-12+i*4.8)+' 6v3','none','#61320e',.6)))))
}
function tassel(x,y){
 return at(x,y,.9,p('M-6 -44Q-6 -8 -9 5L-4 3L-2 7L0 4L3 7L6 3L10 6Q5 -8 6 -44Z','plate',ink,1.5)+
 o(0,-39,8,'bronze',ink,1)+p('M-7 -32H7V-27H-7Z','sun',ink)+
 each(6,j=>p('M'+(j*2-5)+' -25l'+(j-2.5)+' 27','none',j%2?'#59220d':shine,1)))
}
function wolfMask(t){
 // Full-depth cheek ruffs, clear eye and mouth sockets and a scalloped cheek guard.
 const ruff=p('M0 5Q-16 1 -31 11L-57 3L-55 28L-43 44L-65 38L-55 53L-69 57L-58 64L-71 77L-54 76L-60 92L-42 85L-47 102L-27 90L-20 113L0 120Z','coat',ink,2.4)+
 p('M-44 53L-60 48L-47 59L-61 61L-46 65L-61 73L-38 70L-51 85L-33 78L-38 91L-22 81L-7 58Z','ashes')+
 p('M-42 30L-52 19L-54 8L-27 14L-13 30Z','bronze')+
 p('M-40 30L-49 14L-29 17Z',ink)+p('M-46 17L-41 27L-42 18L-33 22Z','#a78462')+
 p('M-42 30L-56 26L-47 37L-54 39L-40 45L-59 42L-40 58L-48 59L-23 74L-16 54Z','fur')+
 p('M-36 25Q-26 8 -6 15L0 38L-14 66L-32 58L-46 44L-30 47L-43 37L-26 42Z','coat')+
 p('M-47 50L-32 50L-24 48L-9 61L-12 70L-28 62Z','#170f0e')+
 p('M-42 48L-26 40L-6 57L-13 61L-29 51Z','fur')+
 p('M-28 53Q-12 51 -13 60Q-24 63 -28 53Z','#ffb627','#10070a',1.3)+o(-19,56,1.3,'#451300','',0,3)+
 p('M-26 54L-15 56L-21 56Z',shine)+
 p('M-38 64L-27 60L-18 68L-11 65L-20 76L-44 84L-39 74L-54 77Z','muzzle')+
 p('M-42 68L-31 63L-43 77L-25 69Q-39 79 -42 79L-39 73L-48 74Z','#fff2c0')+
 p('M-48 28L-33 30L-22 37L-29 35L-17 46L-40 35Z','#eddead')+
 p('M-26 83L-17 103L0 116L-10 134Q-17 130 -20 115L-27 121L-25 104L-34 108Z','ashes')
 const jaw=p('M-24 90Q-19 141 0 135Q19 141 24 90Z',ink,'#25161a',2)+
 p('M-14 106L0 112L14 106L9 128H-9Z','red')+
 pair(p('M-23 94Q-19 113 -17 118L-12 94Z','pearl',ink,.8)+p('M-10 96L-7 106L-4 97 M-4 96L-2 104L1 97 M-13 123L-11 112L-7 122 M-8 124L-6 117L-1 124Z','muzzle',ink,.9))+
 p('M-18 122Q0 128 18 122L8 138L0 141L-8 138Z','muzzle',ink,1.2)+
 p('M-20 94Q-26 80 -8 72L0 56L8 72Q26 80 20 94L10 98L0 93L-10 98Z','muzzle','#3a2a27',1.7)+
 pair(p('M-23 86L-17 77L-7 74L-11 80L-5 80L-19 91L-17 86L-22 88Z','#e7d6ac')+p('M-18 91L-11 88L-17 89 M-16 94L-10 91L-10 93Z','#45372f'))+
 p('M-14 80Q0 75 14 80Q14 91 0 94Q-14 91 -14 80Z','iron',ink,2)+
 pair(o(-8,85,3,ink,'',0,2)+p('M-10 82Q-6 79 0 80','none','#fffbea',1))
 let brow=t>=4?p('M-47 20L-38 8L-15 15L0 -3L15 15L38 8L47 20L29 37L0 54L-29 37Z','ridge',ink,2)+
 pair(p('M0 52L-49 14L-32 46L-24 41Z','metal','#4b250a',1.5)+p('M-34 15L-3 25 -17 29Z','leaf'))+
 diamond(0,28,12,t===4?'sapphire':'ruby'):p('M-25 13L-8 6L0 12L8 6L25 13L13 14L7 28L0 47L-7 28L-13 14Z','coat')+
 pair(p('M0 57L-20 33L-10 39L-15 21L-5 34L-7 15L0 21Z','fur'))
 return pair(ruff)+brow+jaw+
 pair(p('M-56 7L-29 14M-69 74L-57 65M-59 91L-48 82M-38 46L-27 45L-13 56','none','#ffedb9',1.6))
}
function grainSheaf(){
 const grain=p('M0 0Q-12 -7 -8 -18Q2 -12 0 0Z','leaf','#59240c',.8)+p('M-1 -5L-10 -25','none','#fff0ad',.8)
 return p('M0 0L0 -47','none','metal',3)+each(5,i=>g('translate(0 '+(-i*7-3)+')',pair(grain)))+at(2,-40,1,rot(22,0,0,grain))
}
function wolf(t){
 const regalia=t===5?each(13,j=>rot((j-6)*6,0,115,at(0,74,.95+.11*(j%3),grainSheaf())))+
 pair(rot(-42,-84,165,at(-84,177,.79,grainSheaf()))):
 t===4?pair(rot(-32,-73,142,at(-68,158,1.2,grainSheaf()))):t>=2?weapon('spear',0,.95):''
 const plinth=t>=4?pair(p('M0 180Q-46 151 -86 171L-68 189L-85 212Q-53 204 -46 223L-18 208Z','red',ink,2)+p('M-8 189L-70 200L-37 204L-49 215L-14 207Z','velvet')+p('M-85 171L-67 189L-83 211L-68 206','none','metal',3))+
 o(0,202,25,'metal',ink,2)+o(0,202,21,'ridge','#f7c156',1.5)+each(12,i=>rot(i*30,0,202,p('M0 182L4 194L0 199L-4 194Z','sun',ink,.6)))+diamond(0,202,9,t===5?'ruby':'sapphire'):
 coinStack(-17,197,t,.87)+coinStack(17,193,t===3?4:t+1,.83)+coinStack(0,206,t+2,1.03)+glint(-7,188,.6)
 const cords=t>2?pair(p('M-91 73Q-87 132 -103 193','none',ink,7)+p('M-91 73Q-87 132 -103 193','none','metal',4)+tassel(-103,221)):''
 return cords+drape(t,true)+(t===2||t===3?laurel(t,173,t===2?.94:1.04):'')+regalia+
 at(0,t===5?61:t===4?51:44,t===5?.96:t===4?1.03:.99,wolfMask(t))+
 plinth+(t===3||t===4?glint(0,28,t===3?1.6:1.35)+pair(glint(14,32,.59)):'')+glint(-43,t===5?76:56,.42)
}
function stallion(t){
 const gild=t>=4?'hot':'bronze'
 return p('M-3 -17Q24 -22 40 7L42 63L11 66L-20 50L-3 28L-25 40L-13 22L-21 25L-15 7L-29 17L-23 4Z','bronze',ink,2.4)+
 p('M5 -12L-11 -27L-11 -16L-25 -22L-19 -13L-24 0L-21 13L-24 39L-14 46L-4 38L-2 23L6 19L13 7L10 0L17 -10Z',gild,ink,2)+
 p('M-20 6Q-23 -7 -12 -12L-16 0L-9 5L-14 25L-18 25L-16 8Z','metal')+
 p('M-15 -11Q7 -18 13 -6L1 -3L10 3L1 3L1 14L-5 12L-10 5Z','fur')+
 p('M-11 0L-7 11L-13 15L-16 9Z',ink)+o(-11,9,1.3,shine)+
 p('M-18 8L-11 1L-2 5M-22 26L-6 28L-1 35','none','metal',3)+
 p('M-21 38Q-20 31 -15 32L-17 37L-14 40Z','#24131a')+p('M-22 43L-11 41','none',ink,1.3)+
 p('M-3 19C0 37 8 53 24 52L22 68Q5 62 -3 39L-9 39L-7 35Z',t>2?'red':'blue',ink,1)+
 pearl(-6,31,3)+pearl(9,53,2.5)+
 p('M-2 4Q13 -16 26 -6L10 -5L22 9L10 4L15 10L0 3Z','metal','#562609',.7)
}
function visor(t){
 const top=t===1?'iron':t===2||t===3?'hot':t===4?'bronze':'iron',low=t===2?'hot':'iron'
 // Temple, hammered dome, rolled brim, eye recess, cheek- and nose-pieces.
 const dome=p('M-56 67C-56 -19 56 -19 56 67L45 128L0 162L-45 128Z',top,ink,4)+
  p('M-54 70C-56 -18 56 -18 54 70','none',t>1?'metal':'cold',3.3)+
  p('M-45 53Q-37 12 -5 9Q-41 22 -41 53Z','#ffebbb5e')+
  p('M-46 60Q-38 15 -13 12','none','#fff9d869',2.2)+
  pair(p('M0 4Q15 23 10 54L0 59Z','#030a144d')+p('M0 5L4 53L0 56Z','metal'))+
  p('M-55 67L-33 42Q-16 32 0 42Q16 32 33 42L55 67L45 125L0 165L-45 125Z','ridge',ink,2)+
  pair(p('M-52 60L-51 93L-43 119L-41 87L-24 59L-13 46L-29 46Z','metal','#522610',1)+
  p('M0 44Q-17 29 -39 48L-52 67L-45 83L-26 77L0 69Z',top)+
  p('M-59 70Q-43 54 -31 45Q-12 33 0 46L0 52Q-16 40 -27 50Q-43 61 -55 79Z',t===1?'cold':'metal',ink,1)+
  p('M-53 65L-34 47Q-18 33 -3 44','none','#fff8d8',1.25)+
  pearl(-44,61,2.3)+pearl(-34,52,2)+pearl(-23,46,1.8))+
  (t>=3?pair(p('M-8 39Q-31 34 -35 23Q-32 31 -22 31Q-30 27 -27 20Q-21 34 -8 39Z',t===5?'cold':'metal','#60300b',.6)+
   p('M-12 34Q-24 24 -13 14Q-19 25 -12 34Z',t===5?'cold':'metal','#60300b',.6)):'')+
  p('M-42 76Q-35 45 0 66Q35 45 42 76L22 105L5 154L-5 154L-22 105Z','#090711')
 const cheeks=pair(
  p('M-52 76L-42 70Q-30 86 -15 83L-9 160Q-34 143 -46 120Z',low,ink,2.6)+
  p('M-51 76Q-45 119 -25 136L-41 117Z','cold')+
  p('M-50 74L-36 86L-28 131L-43 118L-47 106Z','bronze',ink,1.7)+
  p('M-47 88L-40 94L-35 117L-42 110Z','metal')+
  p('M-41 74C-40 57 -12 54 0 69L0 81L-5 74C-16 61 -31 64 -33 71Q-32 84 -13 83L-6 161L-11 159L-19 90Q-38 90 -41 74Z','plate',ink,1.1)+
  p('M-38 69Q-27 53 -4 68Q-24 58 -33 68Q-38 75 -28 84Q-42 80 -38 69Z','sun')+
  p('M-38 69Q-27 53 -4 68','none',shine,1.5)+
  p('M-53 79L-47 121L-9 160L-11 153L-41 118Z',t===1?'cold':'metal','#60350d',1.25)+
  p('M-28 88L-22 132L-14 142L-21 90Z',t===1?'#ffffff30':'metal')+
  p('M-38 70L-34 76L-30 78','none','#ffefff8d',1)+
  p('M-51 89L-41 83L-38 97L-43 110L-49 107Z','metal',ink,1)+pearl(-44,96,4)+
  p('M-32 97L-25 130L-28 125L-34 100Z','#120913'))
 return dome+cheeks+p('M0 64L9 74L6 128L0 146L-6 128L-9 74Z','plate',ink,1.4)+
  p('M0 65V141L-5 128L-7 76Z','metal')+p('M0 70V136','none','#fffac8',1.3)+
  (t>=3?diamond(0,51,7.5,t===3?'ruby':'sapphire'):'')+glint(-30,25,.66)
}
function helm(t){
 const blades=t===1?weapon('sword',180,1.015):t===2?pair(weapon('sword',135,1.05)):
  t===3?pair(weapon('spear',-38,1.07)+weapon('sword',-55,1.02)):
  pair(weapon('spear',-50,1.17)+weapon('sword',-66,1.03))
 const crest=t>=4?fan(t):t===3?
  p('M-26 12Q0 3 26 12L14 76H-14Z','red',ink,2)+
  each(13,i=>p('M'+(-23+3.75*i)+' 12L'+(-11+i*1.82)+' 59','none',i%2?'#f59d63':'#7a2520',1.2))+
  p('M-17 48Q0 40 17 48L13 64H-13Z','plate',ink,2):''
 const plinth=t===5?o(0,151,84,'metal',ink,3,83)+o(0,151,78,'iron',ink,2)+
  each(27,i=>rot(i*360/27,0,151,p('M-3 79L3 77L3 87L-3 85Z','metal',ink,.8)))+
  o(0,151,63,'hot','#fae4a4',2):''
 const ends=t>=4?pair(p('M0 214L-53 195L-108 205L-85 218L-92 230L-38 216L-63 239L0 226Z',t===5?'blue':'red',ink,2)+
  p('M-86 215L-57 204L-39 212L-62 211Z',t===5?'cold':'velvet')+
  p('M-100 204Q-58 184 -21 208L0 213L0 231L-59 240L-36 218L-94 230L-82 217Z','none','metal',2)):''
 return g('translate(0 18) scale(1 .9)',drape(t,false))+plinth+blades+
  (t>=4?laurel(2,225,.93):'')+
  pair(at(t>=4?-76:-69,t>=4?129:114,t===5?1.13:1,stallion(t)))+crest+ends+
  at(0,t>=4?63:t===3?56:43,t===5?1.07:t===4?1:.98,visor(t))+
  (t>=4?diamond(0,226,11,t===4?'ruby':'sapphire'):'')+
  glint(t>=4?-89:-56,t>=4?56:99,.65)
}
const cache=new Map()
export function medal(family,tier=1){
 const n=Math.max(1,Math.min(5,tier|0)),wolfBadge=family==='wolf',key=(wolfBadge?'wolf':'helm')+n
 if(cache.has(key))return cache.get(key)
 const art=wolfBadge?wolf(n):helm(n)
 const defs=[...reliefs].map(([path,id])=>'<g id="'+id+'">'+path+'</g>').join('')
 reliefs.clear()
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="-128 0 256 256" stroke-linejoin="round" stroke-linecap="round"><defs>'+colors()+defs+'</defs>'+art+'</svg>'
 const html='<img alt="'+(wolfBadge?'Wolf':'Helm')+' tier '+n+'" width="100%" height="100%" draggable="false" style="display:block;object-fit:contain;filter:drop-shadow(0 2px 2px #0009)" src="data:image/svg+xml;base64,'+btoa(svg)+'">'
 cache.set(key,html)
 return html
}
