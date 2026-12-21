import {I} from './icons.js'
// Portable inventory miniatures. The cut shapes use three-value shading to
// stay distinct even at 18px. No fonts, linked assets or shared SVG IDs.
const ink='#301c18',cream='#fff0c7',sun='#ffde71',oak='#ae6230',wood='#744325',gold='#e89b31',rust='#a34025',red='#ef4c34',
 leaf='#689632',lime='#b5d968',steel='#97acc0',shine='#e2f6ff',iron='#475169',teal='#267e85',rose='#ff9f87',navy='#25354b'
const P=(c,d,b=ink,w=1.36)=>'<path d="'+d+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>'
const F=(c,d)=>P(c,d,'none',0)
const L=(c,w,d)=>P('none',d,c,w)
const E=(x,y,r,c,h=r,b=ink,w=1.25)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>'
const D=(x,y,r,c,h=r)=>E(x,y,r,c,h,'none',0)
const G=(x,y,a,s,d)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+d+'</g>'
const pair=f=>f(1)+f(-1),repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const art=Object.create(null)
const block=(a,b,c)=>P(c,'M2 14L21 6 34 11 33 22 14 31 2 25Z')+P(b,'M2 14L14 19V31L2 25Z')+P(a,'M2 14L21 6 34 11 14 19Z')+L(cream,1,'M6 14L14 17 26 12')+L(a,1,'M17 25L29 20')
const pile=(a,b,c)=>P(c,'M2 23L6 12 19 6 28 10 34 23 25 29 12 31 2 27Z')+P(b,'M6 12L19 6 25 14 17 22 4 21Z')+F(a,'M6 12L19 7 15 13 5 18Z')+P(b,'M15 27L22 18 30 16 34 23 24 30Z')+F(a,'M19 25L23 19 29 17 30 20Z')+P(b,'M2 27L7 21 15 25 13 31 6 31Z')+F(a,'M4 27L7 22 13 25Z')
function log(){
 return P(oak,'M-3 -4L13 -12 Q20 -11 18 -4 L3 4Z')+L('#ec9953',1.8,'M1 -4L13 -10')+L(wood,1.3,'M4 -2L16 -8')+E(0,0,4.7,'#ffcb7c')+E(0,0,2,'#d89247',2,oak)
}
art.timber=G(7,24,0,1,log())+G(15,27,0,1,log())+G(10,17,0,1,log())
art.planks=repeat(3,i=>G(0,10-i*5,0,.99,P(wood,'M2 12L22 4 34 8 34 12 14 21 2 17Z')+P('#edac58','M2 12L22 4 34 8 14 17Z')+L(cream,1,'M8 13L23 7')+L(oak,1,'M14 14L23 10')))
art.firewood=repeat(3,i=>G(8+i*8,26-i%2*4,-38+i*24,.87,log()))+L('#ffcf7e',2.4,'M7 17L26 23')
art.tools=L(ink,6,'M6 30L23 11M29 30L12 10')+L(oak,3.8,'M6 30L23 11M29 30L12 10')+P(steel,'M17 6L20 3 31 12 27 17 16 9Z')+P(steel,'M3 11Q10 1 17 4L15 7 6 17 1 17Z')+L(shine,1.8,'M19 6L28 13M5 10L11 6')
art.woodenParts=E(18,18,14,oak)+E(18,18,10,navy)+repeat(4,i=>G(18,18,i*45,1,L('#d88a46',2.5,'M0 -10V10')))+E(18,18,5,oak)+E(18,18,2,sun)+L(sun,1.5,'M5 16Q6 8 15 6')
art.tiles=repeat(3,i=>G(2+i*9,8-i*2,0,1,P(rust,'M0 5Q4 -2 12 4V21Q6 16 0 23Z')+F('#f78542','M1 6Q5 0 9 4V18Q6 16 1 21Z')+L('#ffca7b',1.6,'M4 5V15')))
art.roughStone=pile(shine,'#b4b1a3','#666372')
art.rubble=G(5,-1,0,.77,pile(cream,'#ad9a81','#685550'))+G(0,15,0,.55,pile(cream,'#ab9b88','#6a5961'))+G(14,14,0,.59,pile(cream,'#a3907a','#534952'))
art.dressedStone=block('#e7dbc8','#aba59b','#80796d')
art.mortar=P('#a79885','M2 15H34L28 30H8Z')+E(18,15,16,'#c7c0b1',5)+P(steel,'M8 18L15 7 22 15Z')+L(ink,4,'M16 11L27 3')+L(oak,2.4,'M16 11L27 3')+L(cream,1.5,'M6 21H27')
art.ore=pile('#f79453','#92543b',iron)+L(gold,2,'M8 17L12 13 17 15M23 23L27 24')
art.slab=block('#c1dcdf','#6c8193','#4c5771')+F(shine,'M9 15L23 7 25 8 15 17ZM17 16L27 9 30 11Z')
art.ironParts=G(8,7,-24,1,P(steel,'M-4 -1H5V3H2L0 22 -2 3H-4Z'))+G(15,7,23,1,P(steel,'M-3 0H5V3H2L0 22 -2 3H-3Z'))+E(23,22,10,steel)+E(23,22,5,iron)+L(shine,2,'M16 20Q18 14 24 15')
art.clay=pile('#ffaa6f','#bc5737','#792e21')
art.charcoal=pile('#8994aa','#404351','#181b27')
art.salt=pile('#fff','#d9e8ef','#939ba6')+L('#fff',1.8,'M27 1V9M23 5H31M6 6V11M4 8H8')
function sheaf(a,b,n,slim){
 return repeat(n,i=>G(17+1.6*(i-(n-1)/2),32,(i-(n-1)/2)*16,.93,L(wood,2.36,'M0 0V-25')+L(b,1.48,'M0 0V-26')+repeat(4,j=>pair(s=>G(0,-10-j*3.54,0,s===1?1:'-1 1',P((i+j)%2?a:b,'M0 0Q-5 0 -4 -6Q0 -5 0 0Z',wood,.83))))+(slim?L(a,1,'M0 -24V-31M-3 -23L-6 -30M3 -23L6 -30'):E(0,-25,2,a,3,wood))))+L(wood,4,'M11 25L24 25')+L(red,1.8,'M11 24L24 24')
}
art.wheat=sheaf('#ffdc45','#f89621',3,false)
art.rye=sheaf('#cdaa68','#e2c788',2,true)
art.barley=sheaf('#f4ba48','#cf7723',3,true)
art.flax=pair(s=>L(leaf,2.4,s>0?'M21 31Q12 17 9 13M16 31L24 11':'M17 31V9'))+repeat(3,i=>G([9,24,17][i],[14,15,8][i],0,.94,repeat(5,j=>G(0,0,j*72,1,E(0,-4,3.1,'#789cf7',3.3,navy,1)))+E(0,0,2.6,sun)))
function grain(a,b){
 return P(wood,'M3 17H33L28 28Q18 34 8 28Z')+L(gold,2,'M6 22L30 22M9 27H26')+repeat(4,j=>repeat(6-j,i=>G(5.5+j*2.5+i*5,18-j*3.4,(-1)**(j+i)*31,1,E(0,0,2.38,i%2?a:b,3.3,wood,.96))))
}
art.wheatGrain=grain(sun,'#ffb32c')
art.ryeGrain=grain('#c28c57','#e5b279')
art.malt=grain('#dd721c','#b95118')+L(lime,2,'M9 16L6 9M24 13L28 6M16 9L12 3')
function sack(c,f){
 return P(c,'M10 6Q18 1 26 6L24 11Q37 27 27 31Q17 35 7 30Q1 24 12 11Z')+F(cream,'M14 13Q7 24 12 28L8 27Q6 21 14 13Z')+L(wood,3,'M10 11H25')+E(18,6,9,f,3.1)+P(f,'M13 25L18 17 23 25Z',wood,1)+E(27,30,7,f,2.8)
}
art.wheatFlour=sack('#d79543','#fff2c9')
art.ryeFlour=sack('#99624a','#dfbf95')
function roll(c,l,d){
 return P(c,'M3 13Q4 9 9 9L25 5Q33 5 33 14L32 23 11 31Q2 32 3 23Z')+P(l,'M6 11L25 5Q31 5 32 10L12 17Z')+E(9,21,6.6,l,9)+E(9,21,3.5,d,5)+L(d,2,'M17 22L30 17M17 26L30 21')+L(l,1.5,'M18 19L29 15')
}
art.linen=roll('#c4bfab',cream,'#827765')
art.leather=roll('#8e4421','#d78140','#552114')
art.wool=repeat(7,i=>E([13,23,17,9,27,15,20][i],[11,12,16,20,20,25,24][i],6.9,'#f8ead2',6.9,'#796856'))+D(18,17,9,cream)+D(14,12,5,'#fff')
art.yarn=E(18,18,14,'#dc7954')+L('#ffbe93',2,'M7 12Q18 15 27 26M12 8Q27 16 29 21M17 5Q27 10 30 15M9 25Q17 16 26 9M14 30L29 15')+L('#8d362c',2.5,'M6 21Q14 12 23 7M17 31Q29 19 30 24T35 31')
function hide(c,t){return P(c,'M6 3L13 7 21 6 30 3 34 10Q23 14 33 26L27 32Q18 24 9 33L2 27Q11 17 2 10Z')+F(t,'M7 7L13 10 22 9 29 6Q21 15 29 26L19 22 8 27Q15 16 7 7Z')+L(cream,1.5,'M11 12L16 14 21 12')}
art.hides=hide('#b77340','#dc9a5d')
art.pelts=hide('#926445','#634133')+P('#bf7543','M9 7L17 11 26 6 26 17 18 25 10 17Z')+E(18,22,3,ink,2)+L(cream,2,'M12 15L15 17M24 15L21 17')
const eyes=(y=18)=>pair(s=>E(18+s*5,y,1.58,ink,2,'none')+D(18+s*5-.39,y-.82,.63,'#fff'))
const beast=(fur,face,ears)=>P(ears,'M15 13Q7 6 2 10Q2 20 12 20H24Q34 20 34 10Q28 6 21 13Z')+E(18,19,11,fur,13)+E(18,22,8,face,10)+eyes(20)+L(wood,1.3,'M15 25L18 27 21 25M18 27V29')
const puff=(c)=>repeat(4,i=>E(10+i*5.2,12-Math.sin(i*1.07)*3.1,4.7,c,5,'#7c6347',1))
art.sheep=beast(cream,'#987155',wood)+puff('#fff3cf')
art.lambs=G(2,5,-4,.79,beast('#fff','#ffeacf',rose)+puff('#fff'))+L(sun,2,'M27 1V9M23 5H31')
art.goats=P('#d0a578','M10 15Q3 11 8 2L16 12H20L28 2Q33 12 26 15Z')+beast('#b68b65','#e6b778','#9a6750')+F(cream,'M14 28L18 35 23 28Z')
art.pigs=P('#ed816a','M7 17L2 4Q13 2 16 11H20Q24 2 34 5L29 17Z')+E(18,19,14,'#f59580',13)+D(14,15,7,'#ffb39e')+eyes(17)+E(18,25,8,'#de7467',5.2)+D(15,25,1.5,ink,2.4)+D(21,25,1.5,ink,2.4)
art.chickens=P(red,'M10 15Q3 4 12 7Q14 -2 19 6Q28 2 26 12L19 19Z')+P(cream,'M2 32Q8 25 9 15Q14 5 24 11Q29 15 26 22L33 32Z')+E(24,24,3.8,red,5.6)+P(gold,'M23 16L35 20 23 22Z')+E(19,15,1.8,ink)+F('#d5b290','M6 31L14 19 12 26 17 24 21 31Z')
function loaf(c,d){
 return G(18,18,-28,1,E(0,0,17,c,10.6)+D(-1,-2,14,d,7)+repeat(3,i=>G(-8+7*i,-6,0,1,P(cream,'M0 -3L5 6Q-1 6 0 -3Z',wood,.82)))+L(c,1.4,'M-13 3Q-7 11 11 6'))
}
art.wheatBread=loaf('#b25820','#f5a538')
art.ryeBread=loaf('#763623','#a2552b')
art.carp=P('#569488','M2 23L2 9 10 16Q20 4 32 15L35 20Q21 30 10 20L3 26Z')+F('#a5d6bc','M10 18Q19 27 32 19Q20 15 10 18Z')+P(gold,'M13 11L19 5 25 11M15 23L21 30 24 23Z')+L(teal,1.5,'M14 15L16 17 14 19M19 14L21 16 19 19M25 13Q21 18 26 23')+E(29,16,1.6,ink)
art.eel=L(ink,8,'M5 26Q20 34 21 24T13 16Q2 -1 30 10')+L('#587964',5,'M5 26Q20 34 21 24T13 16Q2 -1 30 10')+L('#d4bc66',1.8,'M4 28Q20 36 23 25M9 10Q7 3 26 8')+E(27,10,6,'#7d9354',4)+D(29,9,1.1,ink)
const egg=(x,y,a,c)=>G(x,y,a,.99,P(c,'M0 -9C-6 -9 -12 8 0 9C12 8 6 -9 0 -9Z')+D(-2,-3,1.7,'#fff',3))
art.eggs=egg(11,14,-23,'#d08c53')+egg(24,15,18,cream)+egg(15,23,-14,'#ffe5ab')
art.chicken=E(17,19,14,'#cb6b25',11)+D(15,16,10,'#ed9843',7)+P(cream,'M19 17L27 8Q28 2 31 5Q36 6 31 11L23 22Z')+E(19,20,7,'#bf5c23',6)+L(sun,2,'M6 18Q7 12 14 11')
art.milk=E(11,18,8,'#88a4af',9)+E(11,18,5,navy,6)+P('#f7dbb2','M12 5H29L25 11Q35 28 26 32H14Q5 29 15 11Z')+E(20,5,9,'#fff',3)+L(teal,3,'M14 12H26M12 26H29')+L('#fff',2,'M16 16L14 22')
function chop(c,f){return P(f,'M4 30Q-2 24 9 21L18 9Q29 -2 33 12Q37 28 20 31Z')+P(c,'M6 27L15 20Q25 1 31 13Q34 27 20 28Z',rust,1)+E(23,16,3,cream,3,wood,1)+L(rose,2,'M11 26Q23 19 29 20')}
art.pork=chop('#ed7560','#fff0d9')
art.mutton=G(1,1,0,.98,P(cream,'M17 17L8 9Q0 10 3 5Q6 0 10 5L22 14Z')+E(22,21,11,'#cc5345',12)+E(23,22,6,rose)+E(23,22,3,cream))
art.chevon=G(34,2,90,.93,chop('#a23128','#efb6a1'))
art.sausages=repeat(3,i=>G(10+i*8,21-i*4,24,.98,L(wood,1.3,'M0 -13V13')+P('#ad3423','M0 -9Q8 -6 4 7Q0 12 -3 8Q-6 -7 0 -9Z')+L('#fa8362',2,'M-1 -5Q-3 -1 -1 4')))
art.game=P('#af8057','M15 15Q1 -2 10 2Q16 3 18 12Q25 -2 30 4L24 15Q35 33 18 33Q1 33 15 15Z')+L(rose,1.95,'M11 5L15 11M27 6L23 11')+eyes(20)+E(18,26,6,cream,4)+D(18,25,2,ink)
art.honey=P('#e58b1f','M9 6H27L26 10Q38 25 25 32H11Q-2 25 10 10Z')+E(18,6,11,oak,3)+L(cream,3,'M10 16L9 22')+P(sun,'M8 9H28V17Q25 20 23 15Q21 12 19 19Q15 23 14 15Q13 12 8 14Z')+L(wood,2,'M9 26Q17 30 27 26')
const twig=P(leaf,'M16 14Q6 15 5 4Q15 1 18 12Q22 1 32 4Q30 15 19 13Z')+L(lime,1.5,'M9 7L15 11M21 11L27 7')
function fruit(c,light,d){
 return twig+P(c,d)+D(11,18,2.45,light,4.1)+L(wood,2,'M17 14L20 3')
}
art.apples=fruit('#db3023','#ffad61','M17 12Q2 4 5 21Q8 36 18 31Q29 37 31 19Q31 5 17 12Z')
art.potatoes=G(0,0,0,36/64,I.potato)
art.quinces=fruit('#e8b930','#fff57d','M17 10Q9 9 6 16Q0 28 12 32Q17 30 22 33Q34 31 30 18Q29 8 17 10Z')
art.pears=fruit('#a3bf3b','#ffe775','M17 9Q12 8 11 16Q1 23 8 30Q16 36 27 31Q34 25 26 17Q23 7 17 9Z')
art.berries=twig+repeat(6,i=>G([12,23,7,28,18,17][i],[15,15,22,22,27,19][i],0,.97,E(0,0,6,i%2?'#8f2456':'#b83061')+D(-2,-2,1.8,'#ff98ba')))
art.herbs=repeat(3,i=>G(16+i*2,32,i*34-34,1,L('#7eae43',1.74,'M0 0V-24')+repeat(3,j=>G(0,-5-j*6,0,.63,P(i%2?lime:leaf,'M0 0Q-10 -1 -8 -9Q0 -7 0 0Q11 -1 9 -9Q0 -7 0 0Z')))))
art.mushrooms=repeat(2,i=>G(i?24:12,i?22:14,18-i*36,i?.71:1,P(cream,'M-4 -1H5L7 14Q1 19 -6 15Z')+P(i?rust:red,'M-11 0Q-1 -19 11 0Q12 7 -10 5Z')+D(0,-4,2,cream)+D(-6,1,1.5,cream)))
art.cabbages=E(18,18,14,'#98bf46')+L(lime,2,'M8 15Q11 4 22 10')+P(leaf,'M18 32Q3 31 2 14Q8 11 17 22Q27 8 34 14Q31 34 18 32Z')+L(lime,2,'M5 17L18 31 30 16M12 17L17 24 22 18')
art.carrots=pair(s=>G(17+6*s,16,s*13,.93, G(-11,-15,0,.69,twig)+P('#f9821d','M-6 -4Q0 -8 6 -3L-2 18Z')+L('#ffcf50',2,'M-3 -2L-2 7')+L(rust,1.43,'M1 1L4 0M0 6L3 5')))
art.beetroots=twig+P('#b3254b','M16 11Q0 9 8 24L19 34Q18 32 29 23Q33 8 16 11Z')+L('#ff6994',3,'M11 15Q7 19 13 24')
art.ale=E(26,19,8,oak,10)+E(26,19,5,navy,7)+P('#ba6725','M4 9H25L24 31Q15 34 6 31Z')+L(wood,2,'M9 10L10 30M19 11L18 31')+L(steel,3.8,'M5 15H24M6 27H24')+E(15,9,11,cream,4)+D(10,8,4,'#fff')+D(18,6,5,'#fff')+D(22,9,4,cream,7)
art.wax=repeat(3,i=>G(10+8*i,[17,10,20][i],0,1,P('#eeac34','M-5 0H5V'+[13,20,10][i]+'H-5Z')+E(0,0,5,'#ffec87',2)+L(cream,2,'M-2 2V9')+L(ink,1.5,'M0 -1V-5')))+P('#ff981b','M16 5L19 1 21 5Q18 9 16 5Z',gold,1)
art.shoes=pair(s=>G(17+7*s,16-5*s,0,.92,P('#844321','M-5 -11H7L5 8Q6 14 -14 13Q-18 7 -6 4Z')+E(1,-10,6,ink,2)+L(oak,2.4,'M-4 -1H5M-4 -6H4M-11 8H0')+L(cream,1,'M-2 -7V1')))
function coat(c,d,f){
 return P(c,'M13 4Q18 9 23 4L30 8 35 20 29 24 25 17 26 32H10L11 17 7 24 1 20 6 8Z')+F(d,'M14 5L18 9 16 26 12 26 13 12 8 10Z')+F(ink,'M23 7L26 12 24 19 25 31H18L20 26Z')+L(f,2.5,'M11 25H25M13 5L18 10 23 5')+E(18,25,2.6,gold)
}
art.linenClothes=coat('#d7ba92',cream,'#963e25')
art.woolClothes=coat('#307f88','#7aced2',gold)
art.gambesons=coat('#b09266','#ffe2a2','#643627')+L(wood,1.4,'M11 10L21 23M16 10L24 20M24 12L14 22M21 10L12 19M12 29H24')
art.mail=coat(iron,steel,'#b47325')+repeat(4,j=>G(12,11+3*j,0,1,L(shine,1.1,'M0 0Q1 3 3 0Q4 3 6 0Q7 3 9 0Q10 3 12 0')))
art.plate=coat('#8196a3',steel,gold)+P(steel,'M10 8L18 11 26 8 25 22 18 26 10 22Z')+F(shine,'M11 9L17 12V24L13 19Z')+L(navy,1.5,'M11 18L18 21 25 18')+pair(s=>G(18+s*11,10,s*21,1,E(0,0,5.5,steel,4.4)+L(shine,2,'M-3 -1H2')))
art.helmets=P(steel,'M5 18Q6 4 18 3Q31 5 31 18L29 29 18 34 7 29Z')+F(shine,'M8 16Q9 7 17 5L14 15Z')+F(iron,'M22 6L23 14 29 16 28 27 20 32 19 18Z')+P(navy,'M6 15L18 17 30 15 29 20 18 22 7 20Z')+L(gold,2.3,'M18 5V31M6 14L18 16 30 14')+L(navy,1.44,'M10 23L11 27M14 24L15 29M22 24L21 29M26 23L25 27')
art.smallShields=E(18,18,14,gold)+E(18,18,11,teal)+repeat(4,i=>G(18,18,i*90,1,F(sun,'M0 -10L4 0H-4Z')))+E(18,18,5,steel)+D(16,16,2,shine)
art.largeShields=P(gold,'M3 5L18 2 33 5 31 20Q27 30 18 35Q9 30 5 20Z')+P('#9c261d','M6 8L18 5 30 8 27 21 18 31 9 21Z')+F('#ec5936','M7 9L18 6V29L10 19Z')+L(cream,3.3,'M18 7V28M9 14H27')
function shaft(a,c){
 return G(18,18,a,1,L(ink,4,'M0 -9V17')+L(c,2.1,'M0 -9V17')+P(steel,'M0 -20L4 -11 0 -7 -4 -11Z')+F(shine,'M0 -18V-8L-3 -11Z')+L(gold,2,'M-2 -6H2'))
}
art.spears=shaft(-36,oak)+shaft(36,'#c27835')
art.polearms=shaft(43,oak)+G(18,18,43,1,P(steel,'M-2 -10L-11 -15Q-15 -10 -11 -1L-2 -6Z')+L(shine,2,'M-11 -12V-5')+P(iron,'M1 -10L9 -7 2 -6Z'))
art.sidearms=G(18,18,44,1,P(steel,'M-3 7V-14L0 -21 3 -14V7Z')+F(shine,'M0 -19L-2 -14V5H0Z')+L(ink,5,'M0 6V18M-7 6H7')+L(oak,3,'M0 6V18')+L(sun,2.8,'M-7 6H7')+E(0,18,2.8,gold))
art.crossbows=G(18,18,39,1,L(cream,1.25,'M-15 -4L0 7 15 -4')+L(ink,5,'M-15 -4Q0 -14 15 -4')+L(steel,2.7,'M-15 -4Q0 -14 15 -4')+L(ink,6,'M0 -10V16')+L(oak,4,'M0 -10V16')+P(steel,'M0 -19L-3 -12H3Z')+L(gold,1.5,'M0 -12V7'))
art.warbows=G(18,18,41,1,L(cream,1.32,'M-16 -2L0 13 16 -2')+L(ink,5,'M-16 -2Q-8 -13 0 -10Q8 -13 16 -2')+L('#e79a47',2.76,'M-16 -2Q-8 -13 0 -10Q8 -13 16 -2')+L(gold,1.93,'M0 -13V15')+P(steel,'M0 -19L-3 -12H3Z')+P(red,'M-4 17L0 11 4 17Z'))
const cache=Object.create(null)
export function goodIcon(key){
 if(!art[key])return ''
 return cache[key]??='<svg xmlns="http://www.w3.org/2000/svg" class="goodIcon" viewBox="0 0 36 36" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">'+D(18,31,14,'#170d0877',3)+art[key]+'</svg>'
}
