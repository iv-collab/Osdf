// Centred 64-unit drawings for the personal bag and the smith's larger stage.
// The exchange rotates the whole drawing along with the elemental effects.
const edge='#181218',bevel='#48301e',glint='#fff7d1',steel='#edfaff',ink='#10111c'
const paint=k=>k==='none'||k.startsWith('#')?k:'url(#@lg-'+k+')'
const style=(f,s,w)=>' fill="'+paint(f)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"'
const p=(d,f,s=edge,w=.85)=>'<path d="'+d+'"'+style(f,s,w)+'/>'
const fill=(d,f)=>p(d,f,'none',0)
const line=(d,s=glint,w=.55)=>p(d,'none',s,w)
const oval=(x,y,r,h,f,s=edge,w=.75)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'"'+style(f,s,w)+'/>'
const dot=(x,y,r,f,s='none',w=.5)=>oval(x,y,r,r,f,s,w)
const g=(t,body)=>'<g transform="'+t+'">'+body+'</g>'
const at=(x,y,body)=>g('translate('+x+' '+y+')',body)
const mirror=body=>body+g('scale(-1 1)',body)
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const orbit=(n,body,a=0)=>rep(n,i=>g('rotate('+(a+i*360/n)+')',body))
const shine=(x,y,r=1)=>at(x,y,g('scale('+r+')',fill('M-5 0L-.73-.7 0-6 .66-.6 5 0 .62.6 0 6-.6.7Z','#fffeda')))
const pin=(x,y,r=1)=>dot(x,y,r,'boss',bevel,.42)
const jewel=(x,y,r,c)=>at(x,y,g('scale('+r/10+')',
 p('M0-12L10 0 0 12-10 0Z','gilt',edge,.95)+p('M0-9L7.5 0 0 9-7.5 0Z',c,bevel,.8)+
 fill('M0-9L-7.5 0-1-2Z',steel)+fill('M0-9L7.5 0 0 9 2 0Z','#20183555')+
 line('M-7 0L-1-2 2 0 0 8M2 0L7 0',glint,.43)+shine(-2,-4,.56)))
const palette={
 steel:'364355 879aa9 e3f3fc b9c4ce 667386 36404f 242934 566274 9eacba',
 edge:'f4ffff b8c8d1 576170 fffdf9 728595 424755 9aa4ac',
 black:'171926 697780 384253 121421 292933 151421 8b969c',
 gilt:'7c3e1f ffda80 fff8be de953e 874319 67331e d69541 ffe398 af6125',
 bronze:'faf1b5 e5ae56 8c5023 4d2d1f a76429 f6cc70',
 darkgold:'4b1f13 a7581b e69836 b66521 53281c 331918 85401f',
 leather:'4e2920 ad6840 804325 53291d 301918 7b4126',
 wood:'dfaf69 b0703c 9a5c2c 6f351d 41211a 6b341e',
 linen:'746353 d7c69c fffadd b2a183 897763 54493f b5a78a',
 blue:'164f7d 2787bc 203f75 17284c 101e38 1e4e6d',
 white:'fff8d5 dad5b3 b6a48e 77655b e1c596',
 green:'69b590 338858 135846 0e3135 091929 39654c',
 red:'fa6f46 c72a22 8c141e 560a17 370d1b a52e21',
 honey:'da8831 f8c05e d38926 905123 764125 9f5520',
 ruby:'fffed6 ff754d f52928 961116 4c0726 c6232c',
 sapphire:'f5ffff 66d8ff 278aff 0a31a3 141245 1ba6e3',
 emerald:'faffcc 9ffa71 1bd37b 00825e 003c39 19a870',
 amber:'ffffbc ffd949 ff8924 d64112 841314 f98b20',
 amethyst:'fff1ff efb9ff b574fe 753cd8 2e104b 8b52f8',
 frost:'ffffff c7ffff 75efff 248ed4 2259a5 77fcff'
}
const textures={
 planks:'<pattern id="@lg-planks" width="10" height="58" patternUnits="userSpaceOnUse">'+
  fill('M0 0H10V58H0Z','#30201b08')+line('M.5 0V58M4 0Q5 13 3 22T5 50L4 58M8 4C6 18 10 29 7 43','#38191780',.55)+
  line('M1.3 0V58M6 17Q4 19 5 32M7.5 49L7 58','#fbe59870',.54)+'</pattern>',
 scales:'<pattern id="@lg-scales" width="6" height="8" patternUnits="userSpaceOnUse">'+
  fill('M0 0H6V8H0Z','#373a41')+rep(3,i=>at(i*3,i%2?0:4,
   p('M-3-1H3V3L0 5-3 3Z','steel',edge,.46)+line('M-2 2L0 4 2 3',steel,.46)))+'</pattern>',
 quilt:'<pattern id="@lg-quilt" width="11" height="12" patternUnits="userSpaceOnUse">'+
  line('M0 1L11 13M11 1L0 13','#ffe8a6a0',.7)+line('M0 0L11 12M11 0L0 12','#63392199',.7)+dot(5.5,6,.67,'#6d311e')+'</pattern>'
}
const gradients=Object.entries(palette).map(([id,colors])=>{
 const across=['gilt','leather','steel','black','linen','darkgold'].includes(id)
 return [id,'<linearGradient id="@lg-'+id+'" x2="'+(across?1:.48)+'" y2="'+(across?.17:1)+'">'+stops(colors)+'</linearGradient>']
})
function stops(colors){
 const parts=colors.split(' ')
 return parts.map((v,i)=>'<stop offset="'+(i/(parts.length-1)).toFixed(3)+'" stop-color="#'+v+'"/>').join('')
}
for(const [id,c] of Object.entries({boss:'fffcd4 f4ba5a bc7227 693216 401d16 e89c3d',bossFe:'ffffff ddeeff 91a3b2 41505f 121524 667992'})){
 gradients.push([id,'<radialGradient id="@lg-'+id+'" cx=".34" cy=".29" r=".77">'+stops(c)+'</radialGradient>'])
}

const crest=(r=1,c='bossFe')=>g('scale('+r+')',
 dot(0,0,10,'black',edge,.8)+dot(0,0,9,'edge',edge,.5)+orbit(8,pin(0,-8,.77))+
 dot(0,0,6.6,c,edge,.75)+line('M-5 0Q-4-4 0-5',steel,.85)+shine(-3,-3,.5))
function round(field,motif,rim='edge',centre=crest(.85)){
 return dot(0,1.3,29,'leather',edge,1.25)+dot(0,0,29,rim,edge,.95)+
  dot(0,0,25.2,field,edge,.8)+dot(0,0,24.8,'planks')+motif+
  orbit(16,pin(0,-27,.87),11.25)+centre+
  line('M-27-9Q-19-29 1-28',glint,.72)+shine(-18,-21,.67)
}
const buckler=()=>g('rotate(-10) scale(.91)',round('wood',mirror(
 p('M0-2H18L21-4L25 0L21 4L18 2H0Z','edge',edge,.7)+pin(20,0,1.34)
),'edge',crest(1.25)))
const sunwheel=()=>round('red',orbit(6,p('M-2-6Q-15-16-2-24C-6-18-5-16 5-10L4-6Z','bronze',bevel,.55)+
 line('M-5-9Q-12-17-2-23')+dot(5,-19,1,glint)),'gilt',crest(.95,'boss'))
const tideboard=()=>round('blue',orbit(8,p('M-1-5L-1-18-4-16 0-24 4-16 1-18 1-5Z','white',ink,.5)+dot(6.6,-16.3,1.05,glint)),'edge',crest(1))
const ravenwall=()=>round('white',
 p('M-19-6L-8-10Q-8-17-2-19Q5-20 8-11L21-8 12-5Q11 3 17 10L6 7-5 20-5 15-12 21-9 12-21 17-11 5Q-10-2 1-8Q-4-13-6-7Z','black',ink,.7)+
 line('M-9-10Q-5-15-1-16M3-6L-10 5 8-4-8 10 9 0-4 13M11-7L11 1 14 6','#9dc8c2',.83)+
 dot(-3,-13,1.2,'#e64222',glint,.5)+line('M-17-7L-8-9',bevel,.7),'edge',crest(.6))
const owlshield=()=>{
 const rim='M-26-14Q-19-29 0-29Q19-29 26-14Q9 0 26 14Q19 29 0 29Q-19 29-26 14Q-9 0-26-14Z'
 return p(rim,'gilt',edge,1.15)+g('scale(.88)',p(rim,'darkgold',bevel,.75))+
  mirror(p('M0-6L-16-17Q-14-2-11 6L0 19Z','black',bevel,.65)+p('M0-7L-15-13Q-13 3 0-1Z','bronze')+
  dot(-6,-5,4,'boss',edge,.7)+dot(-6,-5,2.1,ink)+dot(-7,-6,.9,steel)+
  line('M-12 0L-8 4 -3 2M-10 5L-7 8-3 6M-7 10L-5 12-2 10',glint,.72))+
  p('M-3-2L0-4 3-2 0 5Z','gilt')+rep(2,i=>g('rotate('+(180*i)+')',rep(7,j=>g('rotate('+((j-3)*14)+')',pin(0,-26.8,1.15)))+jewel(0,-21,3.8,'amber')))+shine(-17,-22,.8)
}
const heater='M0-29Q10-24 23-25Q23 14 0 30Q-23 14-23-25Q-10-24 0-29Z'
const kite='M0-29Q19-29 21-16L16 2Q10 19 0 30Q-10 19-16 2L-21-16Q-19-29 0-29Z'
const tower='M-21-26Q0-32 21-26L20 21L13 28H-13L-20 21Z'
function shield(rim,frame,field,motif){
 return p(rim,frame,ink,1.25)+g('scale(.91 .93)',p(rim,field,edge,.7))+motif+
 mirror(pin(-18,-19,1.4)+pin(-14,6,1))+shine(-15,-23,.72)
}
const thornkite=()=>shield(kite,'gilt','green',mirror(
 line('M0 19C-12 6-14-10-11-18Q-9-24-4-17Q-2-12-7-13Q-10-15-6-16M-3 12L-7-3',glint,.93)+
 fill('M-11-4L-15-5-17-11-12-8ZM-8-2Q-8-8-3-11Q-2-6-8-2ZM-11 4Q-15 3-14 0Q-13-1-11 4Z','bronze'))+
 p('M0-24Q-2-13-7-7L0 21L7-7Q2-13 0-24Z','gilt',bevel,.94)+jewel(0,-4,7,'emerald'))
const wardcross=()=>shield(heater,'edge','steel',
 p('M-3-26L3-26V-11H15L20-15V-2L16-5H3L0 25-3-5H-16L-20-2V-15L-15-11H-3Z','gilt')+at(0,-8,crest(.78)))
const pavise=()=>shield(tower,'edge','wood',g('scale(.9)',fill(tower,'planks'))+
 p('M-19-18L-4-11V-26H4V-11L19-18V-12L4-5V25H-4V-5L-19-12Z','leather')+
 p('M-3-26H3V25H-3Z','bronze')+at(0,-6,crest(1.2,'boss'))+
 mirror(line('M-17-7L-16 19-12 23H-6','#e4c185',.85)+pin(-17,20,1.65)))
const bastion=()=>shield(tower,'gilt','black',mirror(
 p('M0-25L-17-20-1 0-17 19-10 24H0Z','steel',ink,.7)+
 line('M0-21L-15 0 0 22M0-1L-14-21M0 1L-14 21','bronze',1.65)+pin(-17,21,1.6))+
 p('M0-16L11 0 0 16-11 0Z','gilt')+jewel(0,0,10,'amethyst'))

const feltcap=()=>g('rotate(-10)',
 p('M-25 9Q-25-16-3-24Q5-28 15-18Q26-9 24 11Z','blue')+
 line('M-21 1Q-21-9-5-21Q0-23 4-22M-11-3Q-12-9-7-13','#79a9c8',1)+
 p('M-27 4Q-4-10 26 3L28 16Q11 12-6 15L-25 23Z','leather')+
 line('M-25 7Q0-5 25 6M-23 20Q-2 9 25 14','#f7c589',1.22)+
 p('M11 8Q5-14 29-20Q28-12 21-9L26-10Q23-1 11 8Z','white')+
 line('M11 6Q14-7 27-18',bevel)+jewel(11,7,6,'sapphire'))
function helm(cap,visor,accent='gilt'){
 return p('M-20 1Q-3-9 20 1L18 22L5 27H-4L-18 22Z',ink)+
  p(cap,'steel',edge,1.15)+
  mirror(line('M-17-7Q-16-19-6-21',steel,.74))+
  p('M-22-6L-1-3L22-6V0L0 5-22 0Z',accent)+
  mirror(rep(3,i=>pin(-7-i*6,-.2-i*.88,1.07)))+visor+
  shine(-10,-19,.72)
}
const dome='M-21-1Q-22-21 0-27Q22-21 21-1Z'
const nasalhelm=()=>helm(dome,mirror(
 p('M-22 0L-15 2L-15 11L-8 17L-8 22L-19 28L-22 11Z','steel')+
 line('M-21 1L-18 25-11 21',steel,.82))+
 p('M-2-26L0-28 2-26L4 2L2 15L-2 15L-4 2Z','edge')+pin(0,0,2.4))
const greathelm=()=>helm('M-21 0L-19-22Q0-29 19-22L21 0Z',
 p('M-21 6L0 10 21 6L18 21L0 29-18 21Z','steel')+
 p('M-2-24L2-24L2 27H-2Z','bronze')+
 mirror(line('M-18-20L-3-22M-20 7L-3 11',steel)+rep(3,i=>line('M'+(-7-i*4)+' '+(14-i)+'v'+(7-i),ink,2.13)))+
 jewel(0,0,4.35,'ruby'),'edge')
const goldhelm=()=>helm(dome,mirror(
 p('M-21-4L-24 11L-16 21L-9 27L-8 13L-14 6L-13 0Z','gilt')+
 p('M-22 3Q-11-10-29-28L-28-15L-30-17L-24-5L-28-6Z','bronze')+
 line('M-28-25L-21-9M-27-15L-22-6M-22 1L-21 12L-11 24',glint,.94))+
 p('M0-29Q-6-18-5-4L0 19L5-4Q6-18 0-29Z','gilt')+jewel(0,-5,5,'sapphire')+shine(-27,-22,.83))
const coatShape='M-26-16L-10-25Q0-12 10-25L26-16L21 0L16-3L14 12L19 24L0 28L-19 24L-14 12L-16-3L-21 0Z'
function coat(f,texture,trim,ornament){
 return p(coatShape,f,edge,1.35)+(texture?fill(coatShape,texture):'')+
  mirror(p('M-16-16L-13-10L-12 21L-15 23L-14 12L-16-3L-21 0L-23-4L-17-7Z','#120e1c6b','none')+
   line('M-18 22L0 26',trim,2.25)+line('M-25-8L-19-5',trim,1.93))+
  p('M-11-25Q0-21 11-25Q11-13 0-11Q-11-13-11-25Z',ink,trim,2.45)+ornament+
  p('M-15 9Q0 12 15 9L16 15Q0 19-16 15Z','leather')+p('M-5 10H5V17H-5Z','gilt')+
  p('M-3 12H3V15H-3Z',bevel)+line('M1 13H5')+shine(-4,11,.52)
}
const quilt=()=>coat('honey','quilt','leather',p('M-1-12H1V10H-1Z','leather')+
 rep(3,i=>at(0,-7+i*6,line('M-5 0L4 0',bevel,1.7)+pin(-4,0,1.1))))
const shoulders=metal=>mirror(p('M-12-22Q-27-27-30-8L-17-5L-11-11Z',metal)+
 line('M-28-11Q-25-22-16-21',steel,.8)+line('M-29-9L-17-6','bronze',1.75)+pin(-23,-13,1.52))
const scalecoat=()=>coat('black','scales','bronze',
 mirror(p('M-11-22L-15-17L-12 9L-7 9Z','leather')+rep(4,i=>pin(-12+i,-14+6*i)))+shoulders('leather'))
const plate=()=>coat('black','scales','edge',
 rep(3,i=>at(0,5-i*5,p('M-16-8L0-2 16-8 15 0 0 5-15 0Z','steel')+line('M-14-1L0 4 14-1','edge',1.43)))+
 p('M-16-20L0-13 16-20 19-7 11 0 0 4-11 0-19-7Z','steel')+
 mirror(line('M-13-16L-4-11-2 0M-16-8L-10-2 0 2','edge',1.15))+
 p('M-13-24Q0-15 13-24L10-16L0-11L-10-16Z','edge')+
 jewel(0,-5,5,'ruby')+shoulders('steel')+shine(-23,-19,.85))
const surcoat=()=>coat('blue','','gilt',shoulders('steel')+
 p('M-5-11H5L7 9L11 24L0 26L-11 24L-7 9Z','white')+
 p('M0 8Q-4 3-10-6L-4-4L0-10L4-4L10-6Q4 4 0 8Z','bronze')+
 jewel(0,-2,4.3,'sapphire'))
function glove(base,trim,detail){
 return g('translate(2 1) rotate(29)',
  p('M-13-23Q0-28 14-23L11-5Q15 0 14 9L8 16L-9 12L-12 0Z',base)+
  p('M-14-24Q-2-30 15-24L14-18Q0-21-13-18Z',trim)+
  p('M-12-9Q0-14 12-9V-5Q1-9-12-5Z',trim)+
  p('M-10 8L-15 17Q-20 16-19 10L-14 2Q-8-4-8 2Z',base)+
  rep(4,i=>at(-9+i*6.2,i<2?0:i===2?-2:-5,
   p('M-3 10H3L2 24L0 27L-3 24Z',base)+line('M-3 15H2M-3 20H2',edge,.82)+line('M-2 11V14',steel,.66)))+
  detail+line('M-11-23Q0-27 12-23',glint,.77)+shine(-10,-23,.63))
}
const wraps=()=>glove('leather','linen',rep(6,i=>at(0,i*4.6-15,g('rotate('+(i%2?7:-6)+')',p('M-12-2Q0-4 12-2L13 3Q0 2-12 3Z','linen',bevel,.6)))))
const bracers=()=>glove('leather','bronze',p('M-8-20L8-20 6-4 0 3-6-4Z','wood')+
 line('M-6-18L-4-5 0 0 4-5 6-18','#fac46b',.79)+jewel(0,-11,5,'emerald'))
const gauntlets=()=>glove('steel','gilt',rep(3,i=>at(0,i*6-4,p('M-12-6Q0-10 12-6L14 0L0 4L-14 0Z','steel')+
 line('M-12 0L0 3 12 0','edge',1.18)+mirror(pin(-9,-2))))+jewel(0,-14,5,'sapphire'))
const footwear=body=>at(10,4,g('scale(.84)',body))+at(-5,-2,g('scale(.86)',body))
function boot(f,trim,detail){
 return p('M-6-25L20-29L16 4L19 18L18 24L5 24L2 22Q-22 32-27 24Q-29 17-22 14L-5 6L-3 1Z',f)+
  p('M-27 21Q-19 25 0 19L18 15V24H6L4 21Q-12 31-27 26Z','leather')+
  p('M-8-25L21-30V-22L-7-16Z',trim)+
  line('M-7-24L19-28M-25 23Q-12 26 3 19',glint,.87)+detail
}
const sandals=()=>footwear(g('translate(-4 -2) rotate(-17)',
 p('M-6-24Q14-30 16-16L12 19Q7 32-8 25Q-14 19-9 5Q-16-22-6-24Z','leather')+
 line('M-7-12Q0 1 11 7M14-12Q5 3-8 8',ink,6)+line('M-7-12Q0 1 11 7M14-12Q5 3-8 8','wood',4)+
 line('M-10-12L15-14M-10 16L12 12','bronze',4)+pin(2,-1,2.7)))
const hideboots=()=>footwear(boot('leather','wood',rep(3,i=>at(0,-12+i*8,p('M-4 0L18-6L17-1L-4 5Z','leather')+pin(11,-1,2.15)))+
 line('M-19 14L-10 20M-15 12L-6 19','#d9975c',1.37)))
const greaves=()=>footwear(boot('steel','edge',
 p('M-6-18L15-23 11-5 2 6-3 0Z','steel')+line('M-4-17L1 3L3-6L4-18','gilt',1.65)+
 rep(3,i=>at(-10+i*7,8-i*3,p('M-7 5L3 0L9 10L0 13Z','edge')))+jewel(2,-13,4,'ruby')+shine(-4,-24,.72)))

// Turned bands show the darker inner wall and a separate polished lip.
function ring(c,metal,decoration){
 return g('rotate(-27)',
  p('M-25 3C-26-20 25-27 25 3C26 35-25 38-25 3ZM-16 4C-15 26 17 26 17 4C16-12-15-9-16 4Z',metal)+
  p('M-24-3C-24 34 24 30 25 0C24 39-24 38-24-3Z',metal)+
  line('M-23 4Q-20 23 0 23M4 26Q19 23 22 13',glint,.94)+
  mirror(p('M-25 3L-23-8Q-15-14-6-15L-6-8Q-10-2-19 10Z',metal)+pin(-21,4,1.22))+
  decoration+at(0,-14,oval(0,0,13,12,metal,bevel,1)+oval(0,0,10,9,c,ink,.68)+
  p('M-8 1L-5-6 2-8 8-3 6 6-1 8Z',c,'#ffffff8c',.68)+fill('M-8 1L-5-6 2-8-2-2Z','#ffffffcd')+
  line('M-8 1L-2-2 2-8M-2-2L3 1 8-3M3 1L6 6',glint,.39)+
  orbit(4,at(0,-10,pin(0,0,1.48)),45)+shine(-5,-4,1)+shine(7,4,.48))+shine(-21,6,.76))
}
const leafband=()=>ring('emerald','steel',mirror(
 p('M-6-10Q-24-10-21 6Q-12 5-6-10Z','green',glint,.75)+
 p('M-9-12Q-23-19-26-7Q-12-3-9-12Z','emerald',bevel,.64)+
 line('M-9-12L-23-8M-8-9Q-19-3-20 4',glint,.89)))
const emberband=()=>ring('ruby','black',mirror(
 p('M-7-10Q-23-17-24-3L-19-6Q-27 3-17 8Q-20 2-10-1Z','bronze')+
 line('M-20 3Q-19-5-12-7','#ff9e38',1.33)))
const moonband=()=>ring('sapphire','steel',mirror(line('M-9-9Q-25-10-21 2L-15-1Q-20 0-19-6Q-14-10-11-6','edge',2.45)+
 jewel(-18,-5,4,'frost')))
const kingsband=()=>ring('amethyst','gilt',mirror(p('M-7-12L-23-9L-25 1L-20 6L-11 0Z','gilt')+jewel(-18,-3,4,'ruby')+
 line('M-11-2L-18 3-22 0',glint,.84)))
function vial(shape,surface,c,stitch){
 return p(shape,'black','#a4bcce',1.19)+g('scale(.905 .9)',p(surface,c,steel,.74))+
  line('M-7-14V-19H7V-14','#f0ffff',1.06)+
  p('M-8-26Q0-29 8-26L6-18H-6Z','wood')+oval(0,-26,8,2.38,'wood')+
  p('M-11-21Q0-24 11-21V-16Q1-12-11-16Z','edge')+
  line('M-9-19Q-2-17 10-19',steel,1.47)+line('M-9-15Q0-11 9-15M-9-13Q0-10 9-13','gilt',2.33)+
  stitch+dot(-5,5,1.22,'#ffffffc0')+dot(5,13,2.15,'#ffffff4c',steel)+dot(8,6,.89,steel)+
  line('M-7 22Q1 25 7 22','#ffffffb0',.86)+shine(-8,-20,.68)+shine(7,13,.83)
}
const lifevial=()=>vial('M-8-18L-8-9C-31-2-26 29 0 29C26 29 31-2 8-9V-18Z',
 'M-21 2C-31 34 31 34 21 2C10 6-10-2-21 2Z','ruby',
 oval(0,2,19,2.44,'#ffa27f75','#ffddbf',.7)+line('M-12-4Q-21 1-17 12',steel,2.22)+
 p('M0-11C-6-17-13-10 0-3C13-10 6-17 0-11Z','ruby',glint,.85))
const windvial=()=>g('rotate(17)',vial('M-8-18L-8-4L-18 14L-15 25Q0 31 15 25L18 14L8-4V-18Z',
 'M-12 4L-18 14L-15 25Q0 31 15 25L18 14L12 4Q0 7-12 4Z','frost',
 line('M-7 2L-13 13V18',steel,2.23)+line('M-8 9Q14 2 6 9Q4 10 5 7M-9 13Q3 10 6 13',glint,1.27)))
const wardvial=()=>vial('M-9-18L-9-8L-19-2L-21 22L-15 28H15L21 22L19-2L9-8V-18Z',
 'M-19 1L-21 22L-15 28H15L21 22L19 1Q0 6-19 1Z','amethyst',
 line('M-11-5L-16-2L-17 14',steel,2.3)+p('M-7-10L0-12 7-10 6-3 0 2-6-3Z','gilt')+jewel(0,-6,4,'amethyst'))
const ragevial=()=>g('rotate(-12)',vial('M-8-17L-8-9L-25 6L-16 26Q0 30 16 26L25 6L8-9L8-17Z',
 'M-22 4L-25 6L-16 26Q0 30 16 26L25 6L22 4Q0 8-22 4Z','amber',
 line('M-11-4L-20 6L-16 14',steel,2.18)+p('M-9-12H9L0 0Z','bronze')+jewel(0,-8,3.8,'ruby')))

const shaft=(top=-20,c='wood',trim='gilt')=>p('M-2 '+top+'H2V28H-2Z',c)+
 line('M-1 '+(top+1)+'V11','#ffdc99',.44)+
 (top<-13?rep(3,i=>at(0,-4+i*6,p('M-2.4-1L2.4-.7V.9L-2.4.7Z',trim,edge,.43))):'')+
 rep(6,i=>at(0,10+i*2.7,p('M-2.7-1L2.7 0V3L-2.7 2Z','leather',edge,.5)))+
 rep(2,i=>at(0,i?27:10,p('M-3-1H3V1H-3Z',trim)))+dot(0,29,2.16,trim,edge,.57)
const hatchet=()=>shaft(-26)+p('M-11-25Q7-19 17-28Q30-19 20-5Q10-17-11-15Z','steel')+
 p('M17-28Q29-20 20-5L16-8Q22-17 14-26Z','edge')+
 p('M-4-25H3V-13H-4Z','leather')+pin(0,-19,1.82)+line('M6-20Q11-21 15-23M18-27Q26-18 20-6',steel)+shine(18,-24,.72)
const arbalest=()=>shaft(-21)+p('M-4-18L4-18L4 5L6 13L4 24H-4L-2 6Z','wood')+
 line('M-24-6L0 9L24-6',ink,2.66)+line('M-24-6L0 9L24-6',glint,.92)+
 mirror(p('M0-18Q-21-19-24-5L-19-9Q-8-14 0-12Z','steel')+
 line('M-22-9Q-16-18-3-17',steel,.97)+pin(-15,-14,1.24))+
 p('M-6-20H6V-10H-6Z','gilt')+line('M-2 14L-2 22M2 14L2 22','#d18f55',.64)+pin(0,18,1.22)+line('M0-24V4',ink,3.33)+line('M0-24V4',glint,1.29)+
 p('M0-30L4-21L0-23L-4-21Z','edge')+jewel(0,9,4,'ruby')+shine(-15,-14,.76)
const flail=()=>shaft(-5)+rep(3,i=>at(-i*2.6,-7.2-3.1*i,g('rotate(-31)',oval(0,0,1.76,3.5,'none',ink,2.87)+oval(0,0,1.76,3.5,'none','edge',1.63))))+
 at(-8,-20,orbit(8,p('M-2-6L0-13 2-6Z','edge'))+dot(0,0,8,'bossFe',edge,.96)+orbit(5,pin(0,-5,1.32))+dot(0,0,2.33,'bossFe',edge)+shine(-4,-6,.62))
const sabre=()=>shaft(10)+p('M-4 12C-5-17 21-7 13-34C25-15 5-7 4 12Z','edge')+
 line('M-1 9C-2-10 18-8 16-23',ink,.8)+line('M2 9Q2 3 12-10',steel,.83)+
 p('M-12 8Q-5 12 11 8Q16 22 3 28L8 13L-11 14Z','gilt')+jewel(0,11,4,'sapphire')+shine(10,-10,.9)
const halberd=()=>shaft(-21,'black')+p('M0-34L5-20L1-15L-4-20Z','edge')+p('M-16-18L3-21L13-24Q24-16 17-4Q10-12-1-12Z','steel')+
 p('M13-24Q25-15 17-4L14-7Q17-17 10-22Z','edge')+
 p('M-3-21H3L2-9L0-7L-3-9Z','gilt')+pin(0,-16,1.8)+shine(13,-22,.8)
const warpick=()=>shaft(-26)+p('M-9-24L-4-22Q16-26 25-10Q14-16 2-14L-9-12Z','steel')+
 p('M-13-26L-8-24V-13L-13-11Z','edge')+p('M-4-24H3V-12H-4Z','bronze')+pin(0,-18,2)+line('M5-21Q14-22 23-12',steel,1.04)+shine(-12,-22,.8)

// Named relics have silhouettes and enamel that remain visible without particles.
const starfang=()=>shaft(8,'black')+
 p('M0-34L6-23L3-6L6-7L3 10H-3L-6-4L-3-3L-6-23Z','sapphire','#93daff',.85)+
 fill('M0-34L-4-22L0 7Z','edge')+line('M0-30L4-20-2-9 5-11 0-1 0 7','#cbfbff',1.25)+
 mirror(p('M0 4Q-7 9-16-3L-14 3L-18 2Q-13 12 0 12Z','gilt')+
 line('M-16 3Q-9 10-2 9',glint,.89)+pin(-10,6))+
 jewel(0,8,6,'sapphire')+jewel(0,28,3,'sapphire')+shine(-4,-21,.89)
const frostspine=()=>shaft(-14,'black','edge')+
 mirror(p('M0-10L-6-20L-9-24L-7-13L-12-15L-3-4L0-1Z','frost','#9ff8ff',.52)+
 line('M-10-13L-4-9M-8-22L-4-12',steel,.75)+
 p('M-2-3L-10-8L-11-16Q-8-8 0-11Z','edge'))+
 p('M0-34L5-17L0-7L-5-17Z','frost','#ddffff',.83)+fill('M0-33L4-16L0-8Z','sapphire')+
 line('M0-33V-11',steel,1.04)+jewel(0,-7,4.4,'frost')+shine(-2,-24,.96)+shine(-10,-12,.6)
const wildfire=()=>shaft(-26,'leather')+
 mirror(p('M-2-21Q-13-22-17-25Q-26-12-17-1Q-13-13 0-11Z','amber','#ffc265',.86)+
 p('M0-21L-15-23Q-20-15-16-8Q-12-15 0-13Z','black')+
 line('M-6-16Q-16-10-15-19Q-10-19-13-16M-17-24Q-24-11-17-3','#ffd55e',.95)+pin(-8,-19))+
 p('M0-30L5-21V-9L0-4L-5-9V-21Z','gilt')+jewel(0,-16,5.25,'ruby')+shine(-16,-23,.93)
const nightbloom=()=>line('M-11-27V27',glint,.72)+rep(2,i=>g('scale(1 '+(i?-1:1)+')',
 p('M4 0Q-1-14-10-18Q-19-24-8-32Q-13-24-2-23L-6-26Q11-25 12 0Z','green',edge,1)+
 line('M-11-27Q-14-22-6-21Q6-19 7-6','#c7ff75',1.24)+
 p('M7-7L1-16L10-11Q17-17 20-20L16-9L8-5Z','bronze')+jewel(9,-10,3.8,'emerald')))+
 line('M-17 0H19',ink,3.6)+line('M-17 0H19','#a5ef6c',1.43)+p('M23 0L14-4L15 0L14 4Z','edge')+
 p('M-22-4L-11-4L-6 0L-11 4H-22L-17 0Z','emerald')+jewel(8,0,4.76,'emerald')+shine(10,-11,.81)
const bellhammer=()=>shaft(-22,'black')+
 mirror(p('M0-21L-15-25L-20-22L-20-7L-15-5L0-8Z','gilt')+
 p('M-3-21L-12-22V-8L-4-9Z','black')+
 p('M-17-25L-21-23V-7L-17-5Z','edge')+
 line('M-15-22V-9M-6-18Q-12-20-10-14Q-7-12-7-16M-6-11L-8-12',glint,.75)+pin(-15,-15))+
 p('M0-28L5-22V-8L0-3L-5-8V-22Z','gilt')+jewel(0,-15,6,'amber')+shine(-16,-22,.94)

// The three stones keep different silhouettes even at the 32px bag size.
// Translucent colour is painted separately from the polished outer facets.
for(const [id,c] of Object.entries({
 obsidian:'9299ae 3a393f 12121b 222131 050510 461620',
 lava:'fff4bc ff501d b6091a 4b081f 20081d',garnet:'ffd394 ff272b c60626 45041b ff2c36',
 basalt:'8abdd5 3c4867 152542 081428 1e395b 080a1b',glacier:'eeffff 8be9ff 3281fb 172688 71fff9',
 opal:'ffffff ffdfe7 ffb2d3 cf81b5 fff5fc',rose:'fffbff ffa5c9 f91b88 9b176a fda2d0',
 amaranth:'6f3162 f842a0 ff98bd e44996 81427d'
})){
 gradients.push([id,'<linearGradient id="@lg-'+id+'" x2=".28" y2="1">'+stops(c)+'</linearGradient>'])
}
for(const [id,c] of Object.entries({
 emberLight:'fff8c0ff ffa347f7 ff441fb2 f9161871 f700151d ff002000',
 iceLight:'efffffed 53e9ffcf 128eff9c 134dff44 063aff00',
 roseLight:'fffffffe fff2faff ffa6d9fc fa219ece fe44929f ff70be00',
 starLight:'ffffffff fffaff91 fffaff19 fffaff00'
})){
 gradients.push([id,'<radialGradient id="@lg-'+id+'">'+stops(c)+'</radialGradient>'])
}
const planes=rows=>rows.map(([d,c])=>fill('M'+d+'Z',c)).join('')
const sparks=(light,tone,points)=>points.map(([x,y,r])=>
 dot(x,y,r*3.4,light)+dot(x,y,r*.54,tone)).join('')
// Slabs chipped from a volcanic shell. The molten edge faces the inner flame.
const cinder=(x,y,w,h,ang)=>g('translate('+x+' '+y+') rotate('+ang+') scale('+w+' '+h+')',
 p('M1-10L4-6.5 4-4 6-1 4.8 3 2 5 1 10-4 5-6 2-5-4-3-7Z','obsidian','#08050d',.54)+
 planes([
 ['1-10L4-6.5 4-4 6-1 3-.1 2-2','lava'],['6-1L4.8 3 2 5 1 10 0 3 2-2 3-.1','#7e0614'],
 ['1-10L-3-7-5-4-2-2 2-2','#474351'],['1-10L-3-7-5-4-2-5','#c1bece'],
 ['-2-2L2-2 0 3 1 10-4 5-2 4-2.8 2','#070914'],['-6 2L-5-4-2-2-4 1-3 3','#272631'],
 ['-6 2L-3 3 1 10-4 5','#49141c'],['-2-2L2-2-1-3.1','#898096']])+
 line('M1-9.5L4-4 5.8-1 4.6 2.8 2 5 1 9.5M4-4L3-2 1-.6 2 1-1 3','#ff5523',.52)+
 line('M-3.2-6.6L-5-4-5.7 1M-4-3.7L-2-2 1-2.2M-4 4L-1 6','#cac3d99e',.43))
const immortal=()=>{
 const core='M0-26L11-.7 0 27-11-.7Z'
 return dot(0,0,31,'emberLight')+
 g('rotate(9) scale(.91)',cinder(-14,-10,.97,1.3,17)+cinder(-20,5,.59,.65,-33)+cinder(-11,20,.58,.96,-55)+
 cinder(-21,-10,.28,.54,4)+g('scale(-1 1)',cinder(-11,-20,.58,.8,45)+cinder(-18,-5,.79,1,-17)+cinder(-16,10,.89,1.2,-4)+cinder(-8,24,.36,.63,-24))+
 oval(0,0,20,29,'emberLight','none')+p(core,'garnet','#ffac50',1)+
 planes([
 ['0-26L-11-.7-5-5','#fa4464'],['0-26L-5-5-2 .2','#ffdeac'],
 ['0-26L-2 .2 5-5','#ff1c29'],['0-26L5-5 11-.7','#980021'],
 ['-11-.7L-5-5-2 .2-6 1','#ffefcc'],['5-5L11-.7 2 2-2 .2','#ec0b1f'],
 ['-11-.7L-6 1 0 27','#8c0219'],['-6 1L-2 .2 0 27','#f20a14'],
 ['-2 .2L2 2 0 27','#ffb34e'],['2 2L11-.7 0 27','garnet'],
 ['-7-8L0-25-3-10','#fff4d785'],['5 2L0 25 8 1','#ffdd8f70']])+
 line('M0-25L-5-5-11-.7-6 1 0 26 2 2 11-.7 5-5-2 .2-5-5M-2 .2L2 2M0-25L5-5','#ffbf6a',.51)+
 line('M-3.1-9L-1-18M-9-1L-5-3-6 0M-4 3L-2 17M3-12L4-6 1-3M1 22L5 7M-2 3L-1 6M2 12L4 5','#fffcedb3',.31)+
 oval(-1,-1,8.5,16,'emberLight','none')+line('M0-17L-1.6-.4 0 14 1 1Z','#fff6cb',.71)+
 cinder(-14,7,.56,.82,-24)+g('scale(-1 1)',cinder(-12,-9,.35,.64,13))+
 shine(-4.7,-5,.89)+shine(4,2,.56))+
 sparks('emberLight','#ffda7a',[[-18,-20,.87],[-10,-21,.64],[-23,-10,.78],[-21,16,.47],[-12,8,.52],[-5,15,.53],[23,7,.97],[12,17,.67],[22,-14,.56],[16,-17,.4],[12,-24,.72],[8,23,.44],[-1,-23,.49]])+
 line('M-16-16l.25-1.7M-9-24l1.5-2.3M19 11l1-2M23-8l1-2M-21 2l-.4-2M-17 19l-.7-2','#ffac45',.64)
}
const immortalFrost=()=>{
 const shard='M6-29L9-24 10-18 15-21 14-13 18-9 16-6 20-5 18 2 19.5 6 16 11 14 18 8 22 5 27-1 29-8 26-12 21-16 20-17 11-21 8-20 1-16-2-17-10-11-8-10-17-5-20-4-24Z'
 const bolt='M6-28L.3-15 2-14-4-5 .3-6-4 2-2 2-10 15-3 11-4 16 .3 18-1 28M-4 2L1 3 9-5 8-2 13-9 14-15M1 3L3 7 11 10 10 12 14 15M-3-4L-9-1-12-5-16-5M-10 15L-12 13-16 15'
 return dot(0,0,31,'iceLight')+
 p(shard,'basalt','#a3daff',.88)+
 planes([
 ['6-29L-4-24-5-20-10-17-4-18','glacier'],['6-29L2-18-4-11-8-10-4-18','#374a71'],
 ['-4-18L-8-10-5-13-7-6-11-8-10-17','#122c51'],['6-29L9-24 10-18 5-10 2-14','basalt'],
 ['15-21L14-13 18-9 16-6 9-4 13-11 5-10','glacier'],['15-21L11-13 5-10 10-18','#3a76a0'],
 ['5-10L13-11 9-5 1 3-4 1-2-1 1-6-3-5 2-14','#07112d'],['1-7L5-10 3-4 5-2 1 3','#184e95'],
 ['-17-10L-11-8-6-4-10-1-16-2','basalt'],['-16-2L-20 1-21 8-13 5-10-1','#5082ac'],
 ['-20 1L-13 2-21 8','#1b2b4a'],['-10-1L-4-4-4 2-10 15-15 14-17 10-16 5-13 5','#090e27'],
 ['-16 5L-9 4-12 9-17 10','#22427e'],['-10-1L-13 5-9 4-4-4','#2e5690'],
 ['1 3L9-4 14-5 12 4 17 2 11 10 6 6','#111c39'],['13-4L20-5 18 2 12 4','glacier'],
 ['3 7L11 10 10 12 14 15 8 22 4 16 0 17-3 11','basalt'],['11 10L18 2 19.5 6 14 15','#0a1a39'],
 ['-16 14L-12 13-10 15-5 13-4 16-7 20-16 20','#19539a'],
 ['-16 20L-7 20-4 16 0 18-1 28-8 26-12 21','#0b1b38'],['-1 29L5 27 8 22 4 16 0 18','glacier'],
 ['-11 22L-7 20-8 26','#6885a4']])+
 line('M6-29L-4-24-5-20-10-17-4-18 4-27M-17-10L-11-8-7-6M10-18L15-21 13-13 9-5M-20 1L-13 2-21 8M18 2L12 4 14-4 20-5M-4 16L-7 20-12 21M4 16L7 22 5 26','#baf7ff',.52)+
 planes([
 ['0-20L5-27-4-18-8-17','#e7ffffbd'],['-18 2L-15 1-17 4-20 7','#d6ffffad'],['-9-16L-7-15-9-10','#78b8cfab'],
 ['13-8L15-9 13-14','#f0ffffaf'],['-1 19L-5 21-6 25','#264379cd'],['-6 1L-9 4-8 0','#2373c8cc'],
 ['6 3L10-3 9 2 10 5','#1e4881ce'],['6-15L7-23 8-20','#3282c47f'],['-17 11L-13 9-14 8','#657caea0']])+
 line('M-5-20L-1-20 3-25M-3-19L-8-15M-16-9L-12-5-10-4M-16 5L-9 4-7 1M-8 24L-7 21-2 20-6 25M8 3L13-5M-11 20L-12 17-11 15-10 18M3 19L4 22 3 26M18-3L17 1 13 3M5-10L10-12 12-17','#99dcffad',.28)+
 line(bolt,'#1b67ff99',3.15)+line(bolt,'#1dbdff',1.32)+line(bolt,'#eaffff',.67)+
 line('M-3-4L-1-8-5-12-5-20M1-15L7-14 8-16 10-18M9-4L6 3 12 4 11 10M-4 2L-9 4-11 9-15 10M0 18L4 16 8 22M-12 13L-16 9-20 9','#68dfff',.58)+
 line('M-6-2L-19 1-22-3-24 0-27-5M9-7L21-14 20-11 24-13 24-18 28-21M13 14L22 7 22 10 27 1M-12 13L-21 11-19 15-26 20','#4bbcff',.65)+
 oval(-2,1,13,16,'iceLight','none')+sparks('iceLight','#f6ffff',[[0,-15,2],[9,-4,1.64],[-10,15,2.4],[.3,18,1.6],[-21,1,.97],[22,-12,.85],[-17,-15,.49],[22,13,.83],[-24,16,.54],[12,22,.58]])+
 shine(-3,1,1.21)+shine(-10,14,.62)+shine(8,-5,.89)
}
const immortalRose=()=>{
 const body='M-20-14L-12-21-3-23 5-27 12-24 13-19 19-16 23-8 22-4 26 2 23 10 17 14 14 20 5 23 1 27-11 23-15 19-22 16-25 6-22 0-24-7Z'
 return '<g opacity=".52">'+dot(0,0,31,'roseLight')+'</g>'+p(body,'opal','#fff4fd',.93)+
 planes([
 ['-20-14L-12-21-3-23-9-16-16-9','#fff8fc'],['-3-23L5-27 12-24 3-17-9-16','opal'],
 ['12-24L13-19 19-16 13-10 3-17','rose'],['13-10L19-16 23-8 22-4 19 1','#ffd7e7'],
 ['19 1L22-4 26 2 23 10 17 14 15 6','#e076ae'],['-9-16L3-17 13-10 19 1 15 6 9 14-2 19-16 11-18 3-16-9','rose'],
 ['-24-7L-20-14-16-9-18 3-22 0','#e691b8'],['-22 0L-18 3-16 11-22 16-25 6','opal'],
 ['-16-9L-9-16-6-8-11-2-18 3','#faa4c6'],['-9-16L3-17 1-6-6-8','#ffd9ec'],
 ['-16 11L-2 19-11 23-15 19-22 16','#cb619d'],['-2 19L9 14 14 20 5 23 1 27-11 23','amaranth'],
 ['9 14L15 6 17 14 14 20','opal'],['3-17L13-10 19 1 12-2 4-7','#fff2ff89'],
 ['-16 11L-18 3-11-2 4-7 12-2 15 6 9 14-2 19','amaranth'],
 ['-11-2L-6-8 4-7 9-1 5 8-5 10-9 6','#ff0078'],['-16 11L-5 10 3 16-2 19','#f382b5'],
 ['-5 10L5 8 9 14 3 16','#fe68a4'],['-20-14L-16-9-9-16 1-19-3-23','#fff9ff77'],
 ['-22 16L-16 11-9 17-15 19','#ffe8fa9c'],['-24-7L-20-14-21-5-22 0','#ffffff'],
 ['17 14L23 10 26 2 19 7','#ffbadb'],['5 23L14 20 9 14 8 19','#f4e3ff']])+
 line('M-18 3L-16-9-9-16 3-17 12-24M-9-16L-3-23M13-19L10-16 11-11 5-8M-16 11L-8 15-2 19 9 14 15 6 19 1 13-10M-16-9L-11-2-13 4-10 6M22-4L19 1 15 2M-2 19L1 26M-15 19L-16 11-21 10-25 6M17 14L15 6','#fff5fcc4',.51)+
 planes([
 ['-6-12L-11-3-8-10','#ffb8d7'],['-2-9L-3-13 3-15','#ffffffbf'],['-17 10L-12 9-6 12','#ff97c5ad'],
 ['18 6L23 4 22 8 18 11','#fffaecd5'],['20 7L24 4 19 2','#f6a8c788'],['9 6L14 0 12 6','#fffcef7a'],
 ['-11 15L-3 17-6 16','#fff4edc1'],['7-12L11-10 12-7','#ffffff7f'],['-17-1L-12 1-14 5','#ffd1dd8f'],
 ['7 13L4 16 0 18-3 16','#ef4688bf'],['3 20L5 19 3 24 0 22','#ffe5f281']])+
 line('M-21-9L-20-4-21-3V-1M-21 7L-18 9-15 9M-14-14L-12-13-7-16M-18 3L-13 6-14 10-10 11M-14 17L-8 18-9 20-3 21 3 19M-9 6L-8 2-1-6M3 2L8 4 10 8M23 2L20 3 19 7 15 10M5-15L10-13 12-10 16-11M1-18L5-19 9-22','#fff6fadb',.32)+
 oval(0,1,17,15,'roseLight','none')+
 line('M-8 3L-3 0-4-5 1-9M4 5L10 3 14-3M5 8L1 7-3 12M-16-9L-14-14-8-17M-9-16L-5-14-2-14M-21 6L-16 11M-12 15L-8 17M8 19L14 13','#fffaffbb',.59)+
 fill('M-19-12L-11-20-3-21-9-18-8-17-14-15Z M0-21L6-26 10-24 7-24 2-19Z M18-14L22-7 21-4 19-11Z M-24 7L-19 12-22 14Z M-18-7L-16-9-17-4Z','#fffaff')+
 sparks('starLight','#fffaff',[[-15,-14,2.8],[5,-21,1.54],[13,13,1.73],[-20,8,1.52],[23,1,.76],[-12,4,.63],[4,9,.71],[5,-5,.83],[10,2,.56],[-6,-8,.42],[.4,2,1.94]])+
 shine(-13,-15,1.3)+shine(14,12,.87)+shine(.3,1.47,1.14)+shine(18,-12,.62)
}
const drawings={
 buckler,sunwheel,ravenwall,tideboard,thornkite,wardcross,pavise,bastion,owlshield,
 feltcap,nasalhelm,greathelm,goldhelm,quilt,scalecoat,plate,surcoat,wraps,bracers,gauntlets,
 sandals,hideboots,greaves,leafband,emberband,moonband,kingsband,
 hatchet,arbalest,flail,sabre,halberd,warpick,starfang,frostspine,wildfire,nightbloom,bellhammer,
 lifevial,windvial,wardvial,ragevial,immortal,immortalFrost,immortalRose
}
export const weaponTilt={hatchet:29,arbalest:35,flail:35,sabre:31,halberd:37,warpick:27,starfang:39,frostspine:37,wildfire:25,nightbloom:35,bellhammer:25}
const plates=new Map()
export function legendDrawing(key,preview=false){
 if(!Object.hasOwn(drawings,key))return ''
 if(!plates.has(key)){
  const body=drawings[key]()
  const patterns=Object.entries(textures).filter(([id])=>body.includes('#@lg-'+id+')')).map(([,s])=>s).join('')
  const uses=body+patterns
  const defs=gradients.filter(([id])=>uses.includes('#@lg-'+id+')')).map(([,s])=>s).join('')
  plates.set(key,'<defs>'+defs+patterns+'</defs>'+body)
 }
 const tilt=weaponTilt[key]||0
 // The high points of the flail and axe need extra room after rotation.
 const margin=key==='flail'?.89:key==='wildfire'?.95:1
 return g(preview?'scale(5.1)':'translate(32 32) rotate('+tilt+') scale('+margin+')',plates.get(key))
}
