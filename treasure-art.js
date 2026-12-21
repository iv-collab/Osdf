import {legendDrawing} from './legend-art.js'
// Original inventory miniatures. Paint the small planes separately so that
// metal, hide, cloth and cut stones retain different edges at 32–64 px.
const palette={
 steel:'fbffff b9d1da 617789 364450 93aab6',
 cold:'879aa6 444f5e 1b2634 41505f',
 silver:'b6c8cf fffff9 98aebd 536779 e0e2d9',
 brass:'fff5bf f7c260 99501a 673216 d6963c',
 gold:'9d4917 ffee9a e99324 954018 f8d65d',
 oak:'db9154 996036 62331b 412417',
 hide:'e2a766 995431 66321f 351919',
 worn:'a46a45 693821 38201a 201619',
 red:'fe8265 c22a30 660f21 340b1e',
 sea:'69d9d2 098692 204962 0f253b',
 blue:'71a8d7 3e6894 253a64 181e36',
 violet:'ffefff d887ff 7730cf 341577',
 ice:'fffaff 99f7ff 308bc6 213279',
 blood:'fff1c8 ff6448 bb072b 4f042b',
 jade:'e6ffc7 5be4c2 0e8e85 063448'
}
const ink='#160f11',shadow='#301a17',gilt='#ffd886',frost='#e7fcff'
const paint=f=>f[0]==='#'||f==='none'?f:'url(#@'+f+')'
const style=(f,s,w)=>' fill="'+paint(f)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"'
const p=(d,f,s=ink,w=1.5)=>'<path d="'+d+'"'+style(f,s,w)+'/>'
const fill=(d,f)=>p(d,f,'none',0)
const line=(d,s,w=1)=>p(d,'none',s,w)
const oval=(x,y,r,h,f,s=ink,w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'"'+style(f,s,w)+'/>'
const dot=(x,y,r,f,s='none',w=.85)=>oval(x,y,r,r,f,s,w)
const group=(t,body)=>'<g transform="'+t+'">'+body+'</g>'
const gleam=(x,y,a)=>group('translate('+x+' '+y+') scale('+a+')',fill('M0-5L.8-1 4 0 .8.8 0 5-.8.8-4 0-.8-1Z','#fffbe1'))
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const jewel=(x,y,r,col='blood')=>group('translate('+x+' '+y+') scale('+r+')',
 p('M0-1.42L1.16 0 0 1.42-1.16 0Z','brass',shadow,.21)+
 p('M0-1L.76 0 0 1-.76 0Z',col,shadow,.13)+fill('M0-1L-.08-.16-.76 0Z','#fff8dc'))
const artByKey={
 empty:()=>p('M32 10L50 32 32 54 14 32Z','none','#b59863',2)+p('M32 23L39 32 32 41 25 32Z','brass')
}
const templates=new Map()
let serial=0
export function art(key){
 if(!templates.has(key)){
  const body=Object.hasOwn(artByKey,key)?artByKey[key]():legendDrawing(key)
  if(!body)return art('empty')
  const defs=Object.entries(palette).filter(([id])=>body.includes('#@'+id+')')).map(([id,colors])=>{
    const stops=colors.split(' ')
    return '<linearGradient id="@'+id+'" x1="0" x2="'+(id==='gold'?'100%':'60%')+'" y1="0" y2="'+(id==='gold'?'45%':'100%')+'">'+
      stops.map((color,i)=>'<stop offset="'+Math.round(i*100/(stops.length-1))+'%" stop-color="#'+color+'"/>').join('')+'</linearGradient>'
  }).join('')
  templates.set(key,'<svg xmlns="http://www.w3.org/2000/svg" class="treasure-art" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+body+'</svg>')
 }
 // A selected miniature and its grid tile can coexist in the same document.
 return templates.get(key).replaceAll('@','hoard'+(++serial)+'-')
}

const half=(image)=>image+group('translate(64 0) scale(-1 1)',image)
const diagonal=(image,angle=43)=>group('rotate('+angle+' 32 32)',image)
const haft=(y=9,end=65)=>p('M29 '+y+'H35V'+end+'H29Z','oak')+
 line('M30.6 '+(y+1)+'V'+(end-2),'#f1bd76',1.1)+
 repeat(5,i=>p('M28.5 '+(42+i*3)+'l7 2v3.2l-7-2Z','hide','#40201a',.9))+
 p('M28.5 '+(end-4)+'h7l.5 4-4 2-4-2Z','gold')
Object.assign(artByKey,{
 bag:()=>line('M23 15C24 1 40 1 41 15',ink,7)+line('M23 15C24 1 40 1 41 15','#c88847',3.3)+
  half(p('M16 28L7 30Q4 38 7 52L16 54Z','worn')+p('M6 31L15 30 14 38 5 39Z','hide')+dot(10,36,1.3,gilt))+
  p('M14 21Q8 38 13 54Q31 62 51 54Q56 38 50 21Z','hide',ink,2)+
  p('M18 37L43 36 47 41 46 53Q32 58 17 53L16 43Z','hide',shadow)+
  line('M19 46V51Q31 55 44 51V46','#e9a363')+
  p('M10 19Q11 11 19 11L43 10Q54 11 54 18L52 28Q33 41 12 28Z','hide')+
  line('M13 18Q15 13 20 13L43 12M13 26Q32 37 51 26','#f4bd7b',1.35)+
  half(p('M18 10H24L25 41 22 45 18 42Z','worn',shadow)+p('M16 29H26V37H16Z','gold',ink,1)+p('M19 31H24V35H19Z',shadow,'none')+line('M21 33V37',gilt,1.45))+
  jewel(32,23,4,'jade'),
 vault:()=>p('M5 25C5 13 11 8 21 9L46 13C55 14 59 20 59 29L58 50 42 57 6 50Z','worn',ink,2)+
  p('M6 24L42 29V55L7 49Z','oak')+p('M6 24Q7 9 20 9L49 14Q41 16 41 29Z','hide')+
  line('M10 15L44 20M7 20L42 25M7 36L41 42M8 42L41 48M43 40L57 34M43 46L57 40',shadow,1.3)+
  p('M10 24Q11 13 19 10L24 10Q16 14 15 25L16 51 10 50Z','gold')+
  p('M32 28Q32 17 40 13L46 14Q37 19 38 29V56L32 55Z','gold')+
  p('M4 23L42 29 60 23V30L42 36 4 29ZM5 45L42 52 59 45V51L42 58 5 51Z','brass')+
  p('M17 25L29 27V38L23 43 17 38Z','gold')+dot(23,32,2.4,ink)+fill('M22 33L24 33 25 38H21Z',ink)+
  line('M7 24L39 30M10 47L41 53',gilt,1.4)+gleam(37,23,.81),
 scales:()=>p('M13 57L17 51 28 47 30 12 34 12 36 47 47 51 51 57Z','gold')+
  p('M18 52L30 49 34 49 46 52Z','brass')+line('M16 55H48',gilt)+
  half(line('M3 36L14 17 24 36M14 19V37',ink,3.8)+line('M3 36L14 17 24 36M14 19V37','#c29350',1.45)+
   p('M2 35Q5 49 14 47Q22 47 26 35Z','brass')+line('M4 37H23',gilt,2)+
   p('M32 10Q26 16 20 13L13 12 7 16 8 21 15 17 23 19 32 16Z','gold'))+
  jewel(32,12,6,'jade')+dot(32,29,3.7,'gold',ink),
 blade:()=>diagonal(haft(42,65)+
  p('M32-6L39 7 36 39 32 44 27 39 25 7Z','silver')+
  fill('M32-4L38 8 35 38H32Z','cold')+
  line('M32-2V35M27 8L29 33',frost,1.2)+line('M31 12V32','#556477',1.15)+
  p('M15 34L22 37 28 36 32 32 36 36 42 37 49 34 49 40 41 43 32 41 23 43 15 40Z','gold')+
  jewel(32,39,4.7)+gleam(26,10,.89)),
 axe:()=>group('translate(-4 4.5) scale(.93)',diagonal(haft(-1)+
  p('M14 4Q29 11 42 6L49 2Q58 13 48 30L39 34Q39 23 30 18L17 17Z','cold')+
  p('M47 4Q53 17 39 30L39 35Q60 25 53-2Z','silver')+
  p('M14 4L24 8V17H14Z','steel')+p('M26 4H36L38 9 36 19 27 20 25 13Z','gold')+
  line('M39 10L44 9 44 14 40 16 41 21',gilt,1.6)+jewel(31,12,3.7)+gleam(51,11,.83),35)),
 bow:()=>diagonal(
  line('M4 31L32 46 60 31',ink,3.1)+line('M4 31L32 46 60 31','#e5dfc2',1.3)+
  p('M3 24Q7 35 17 22Q23 15 32 18Q42 15 47 22Q57 35 61 24Q65 39 50 33Q39 25 32 26Q25 25 14 33Q-1 39 3 24Z','oak')+
  half(line('M4 28Q10 35 19 24L26 21',gilt,1.55)+p('M17 22L20 19 24 26 20 28Z','gold'))+
  p('M24 18H40V26H24Z','hide')+line('M32 5V61',ink,4)+line('M32 5V61','#e6b57d',1.90)+
  p('M32 0L38 14 32 11 26 14Z','silver')+p('M32 44L38 50V61L32 56 26 61V50Z','red')+line('M32 45V60',gilt,1.25),38),
 pike:()=>diagonal(haft(13,67)+
  p('M32-7L40 17 32 27 24 17Z','silver')+fill('M32-5L39 17 32 24Z','cold')+
  line('M32-3V21M27 16L31 5',frost,1.2)+p('M26 21H38L35 29H29Z','gold')+
  p('M29 27Q44 37 52 28L48 35 52 38Q39 43 29 31Z','red')+line('M34 30Q42 35 49 31','#ff9170')+
  p('M28 26H36V32H28Z','brass')+gleam(28,11,.94)),
 hammer:()=>group('translate(-2 4.5) scale(.96)',diagonal(haft(8,63)+
  p('M11 7L17 4 21 6H42L48 3 55 7V26L49 29 43 26H21L15 28 11 25Z','cold',ink,2)+
  p('M10 8L17 4V27L10 24ZM47 5L54 8V25L47 28Z','silver')+
  p('M19 5L24 6V26L19 27ZM41 6L45 4V27L41 26Z','brass')+
  line('M26 9H39M27 23H38',frost)+jewel(32,16,6,'ice')+gleam(13,7,.82),36))
})

const boot=()=>p('M8 11L31 7 28 37 32 48Q26 57 4 55Q1 47 7 43L12 36Z','hide',ink,2)+
 p('M2 50Q17 52 31 44L33 50Q16 59 3 56Z','worn')+
 p('M5 8L34 4 33 14 8 20Z','worn')+line('M7 10L32 6M10 19L32 14','#f7b76e',1.45)+
 p('M11 20L19 19 23 24 20 34 14 35Z','steel')+
 p('M11 31L28 25 29 30 12 36Z','worn')+p('M18 28L24 26 26 31 20 33Z','gold',shadow)+
 p('M3 49Q5 41 13 40L20 48Q11 51 3 49Z','silver')+
 line('M7 45L12 42',frost,1.3)+line('M23 37L15 40M21 39L17 42','#c89056')
Object.assign(artByKey,{
 helm:()=>p('M25 14Q23-1 48 4L43 7Q63 9 58 26Q49 15 37 16L35 25Z','red')+
  line('M29 12Q30 5 41 6M38 10Q52 10 54 18','#ff8d6a',1.7)+
  p('M11 34Q8 10 30 11Q53 9 55 37L54 50 32 61 12 52Z','steel',ink,2)+
  p('M11 27Q17 17 26 15L23 28Z','silver','none')+
  p('M23 27L27 12 32 12 31 29Z','gold')+
  p('M12 30L23 32 49 24 48 34 23 41 9 37Z','#0a0c12')+
  p('M8 25L23 28 50 20 54 26 23 34 8 31Z','brass')+
  p('M8 35L22 38 51 28 47 52 31 60 11 51Z','cold')+
  p('M8 35L23 39 31 60 11 51Z','silver')+
  line('M12 39L14 47M16 40L19 50M21 41L24 53',ink,1.9)+
  line('M27 41L31 53M32 39L36 51M37 37L41 49M43 35L46 46','#adc1c9',1.65)+
  line('M11 50L31 58 46 51',gilt,1.65)+dot(49,27,3.8,'gold',ink)+gleam(17,21,.85),
 mail:()=>p('M20 6Q32 17 44 6L53 15 46 40 49 56 32 59 15 56 18 40 10 15Z','cold',ink,2)+
  half(p('M24 7L15 6 6 11 3 23 17 26 27 15Z','steel')+
   p('M5 15L19 19 18 25 4 22Z','brass')+line('M8 12L15 8 21 9',frost,1.5))+
  p('M13 18L32 23 51 18 46 34 32 42 17 34Z','steel')+
  fill('M32 25L48 20 44 33 32 40Z','cold')+
  line('M17 22L31 26 47 22M17 31L31 38 46 31',gilt,1.3)+
  repeat(3,i=>p('M18 '+(34+i*5)+'l14 6 14-6v5l-14 6-14-6Z','cold'))+
  p('M16 47L32 51 48 47 49 52 32 55 15 52Z','gold')+jewel(32,29,5,'blood')+jewel(32,52,3.7,'ice')+
  gleam(13,11,.74),
 shield:()=>p('M32 3L57 12Q58 48 32 61Q6 48 7 12Z','gold',ink,2)+
  p('M32 9L52 16Q52 43 32 55Q12 43 12 16Z','blue')+
  fill('M32 10L51 17Q51 42 32 54Z','#172535')+
  half(p('M32 27L17 19 19 29 26 32 20 34 23 38 29 36 32 46Z','brass'))+
  p('M32 15L39 29 32 46 25 29Z','gold')+jewel(32,29,5,'ice')+
  half(repeat(4,i=>dot([12,11,15,24][i],[13,26,40,52][i],1.2,'#ffe5aa',shadow,.6)))+
  line('M9 13L31 5 54 13',gilt,1.35)+gleam(14,11,.95),
 boots:()=>group('translate(30 1) scale(.86)',boot())+group('translate(3 5)',boot()),
 gloves:()=>group('rotate(21 32 32)',p('M20 37L13 34 5 24 7 20 12 19 18 24 17 9 21 7 25 9 27 4 32 3 35 9 38 5 43 6 44 12 49 9 53 12 51 27 45 39 49 53 44 60 17 56Z','hide',ink,2)+
  repeat(4,i=>group('translate('+(17+i*9)+' '+[9,4,7,11][i]+') rotate('+[0,0,6,11][i]+')',
   p('M0 16V0Q4-4 8 0V16Z','steel')+line('M0 6H8M1 10H8',ink,1.4)+line('M1 7H7',frost)))+
  p('M7 22L10 19 19 24 15 32 6 25Z','steel')+
  p('M17 20L26 22 33 19 41 23 50 23 45 37 31 42 20 35Z','cold')+jewel(33,30,6,'ice')+
  p('M18 37L46 40 51 56 43 60 14 56Z','steel')+
  p('M18 38L46 41 46 47 17 44ZM15 51L50 54 50 58 44 60 14 56Z','gold')+gleam(35,28,.76)),
 cloak:()=>p('M18 17C15 9 24 3 35 4Q48 6 47 19L54 29Q54 41 61 52L48 51 43 58 28 56 21 60 6 54Q13 39 11 27Z','red',ink,2)+
  fill('M24 21L15 53 21 56 25 40 28 54 38 55 36 27 43 51 47 49 43 28Z','#5a1026')+
  line('M14 30L12 42M18 46L24 23M32 48L31 27M48 30L54 47','#fd735b',1.4)+
  p('M20 17Q31 3 44 13L40 21 32 24 20 20Z','#311526')+
  p('M12 22L20 15Q30 24 44 15L52 21 48 29 32 24 15 29Z','red')+
  line('M14 24L16 27 32 22 47 27 51 22M10 53L20 58 28 54 43 56 48 49 57 50',gilt,1.7)+
  jewel(32,24,5.4,'jade')+gleam(35,22,.86)
})

const gemColors={
 ruby:['blood','#fff6cf','#ff9585','#f93433','#8b0a23','#570329'],
 crystal:['violet','#fff6ff','#f2acff','#a352ff','#8027cd','#380a81'],
 frost:['ice','#ffffff','#b0fcff','#47dbff','#227ead','#27548d'],
 green:['jade','#feffe1','#96ffcf','#27ccc4','#167471','#033e55']
}
function facets(k){
 const [face,light,hi,mid,dark,deep]=gemColors[k]
 return p('M17 8L44 6 57 20 57 41 45 55 18 57 7 44 6 20Z',face,ink,2.4)+
 fill('M7 21L18 9 23 18 18 25ZM23 18L44 7 23 9Z',hi)+
 fill('M8 21L18 26 19 41 8 44ZM24 18L44 7 42 17Z',mid)+
 fill('M42 17L45 8 55 20 47 24ZM19 41L24 45 19 56 8 44Z',dark)+
 fill('M47 24L56 21 56 41 47 39ZM25 45L40 44 45 54 19 56Z',deep)+
 fill('M47 39L56 41 45 54 40 44Z',mid)+
 p('M17 25L23 18 42 17 47 24 47 39 40 45 25 46 18 40Z',face,light,1.3)+
 fill('M19 26L25 20 40 19 26 24 21 35Z',hi)+
 fill('M8 20L17 10 16 17 18 25Z',light)+
 line('M8 29V21L18 9 40 7M43 52L54 41',hi,1.4)+gleam(17,19,1.88)
}
function shard(t,k){
 const [face,light,hi,mid,dark,deep]=gemColors[k]
 return group(t,p('M32 3L44 16 42 51 24 58 20 16Z',face,ink,1.8)+
  fill('M21 16L32 4 28 20Z',light)+fill('M32 4L43 16 35 13 28 20Z',hi)+
  fill('M28 20L35 13 36 51 25 56Z',face)+fill('M35 13L43 16 41 50 36 52Z',dark)+
  fill('M41 49L26 56 35 41 42 36Z',deep)+line('M24 47L21 16 28 20 35 14 42 16M28 20L27 37',hi,1.35)+line('M24 17L28 21 32 17',light,1.45))
}
const coin=(x,y)=>group('translate('+x+' '+y+')',p('M-16 0H16V6Q0 16-16 6Z','gold')+
 oval(0,0,16,6.7,'gold',ink,1.4)+oval(0,0,11,4,'brass',shadow,1)+line('M-12 6V7M-7 7V9M-2 8V10M4 8V10M9 7V8',gilt,1.3))
Object.assign(artByKey,{
 crystal:()=>group('scale(.955)',shard('translate(17 10) rotate(34 28 37) scale(.75)','crystal')+
  shard('rotate(5 32 35)','crystal')+
  shard('translate(-4 18) rotate(-27 28 28) scale(.75)','crystal')+
  shard('translate(15 31) rotate(15 20 15) scale(.54 .51)','crystal')+
  gleam(31,15,1.75)+gleam(15,35,.93)+gleam(48,11,.76)),
 ruby:()=>diagonal(facets('ruby'),17),
 frost:()=>shard('rotate(15 32 32) scale(1.09 .99)','frost')+
  group('translate(20 37) rotate(-16)',repeat(6,i=>group('rotate('+i*60+')',
    line('M0 0V-16M-5-13L0-8 5-13','#0f3b61',4.4)))+
    repeat(6,i=>group('rotate('+i*60+')',line('M0 0V-16M-5-13L0-8 5-13','#abfaff',2.2)))+
    dot(0,0,4,frost,'#4879b3'))+gleam(37,13,1.68),
 ring:()=>group('rotate(26 32 32)',oval(32,38,18,18,'none',ink,12)+oval(32,38,18,18,'none','gold',8.4)+
  oval(32,38,21,21,'none',gilt,.9)+oval(32,38,15,15,'none',shadow,1.1)+
  half(p('M10 29L15 15 23 14 27 23 20 31 16 42Z','brass')+jewel(16,28,2.5,'blood'))+
  p('M16 12L23 5 41 5 48 11 47 24 40 30H24L16 23Z','gold')+
  group('translate(17 3) scale(.47 .43)',facets('green'))+gleam(23,11,1.25)+gleam(45,48,.85)),
 pendant:()=>half(line('M5 6Q10 19 32 26',ink,5.4)+line('M5 6Q10 19 32 26','#d49038',3.3)+
   repeat(6,i=>oval([7,10,14,19,24,29][i],[9,13,17,20,22,24][i],2.65,2.6,'gold',shadow,.85)))+
  oval(32,24,5.5,8,'none',ink,5.5)+oval(32,24,5.5,8,'none','gold',3.7)+
  p('M32 23L40 31 49 34 46 47 32 61 18 47 15 34 24 31Z','brass')+
  half(line('M30 31L20 36 22 46 32 56',gilt,1.3)+dot(19,38,2.7,'gold',shadow))+
  jewel(32,41,12,'violet')+gleam(29,36,1.34),
 tools:()=>group('translate(1 5) rotate(-43 31 29) scale(.95)',
  haft(9,58)+p('M20 5H43L49 8 45 20 33 25 20 22 16 16Z','steel')+
  line('M19 17L30 21 44 17',frost,1.6)+p('M26 3H38V11L32 17 26 11Z','worn'))+
  diagonal(haft(11,63)+p('M7 19Q20-1 48 6L53 15 41 17Q18 14 7 22Z','silver')+
   p('M26 4H36V18L31 21 26 17Z','gold')+line('M11 17L21 11M39 8L46 8',frost,1.6)+gleam(30,8,1)),
 tonic:()=>group('rotate(17 32 32)',
  p('M24 4H40L38 19H26Z','oak')+oval(32,4,8,2.4,'hide')+
  p('M24 13H40L39 23Q54 30 53 43Q51 57 40 59H24Q11 55 11 41Q10 30 25 23Z','cold',ink,2)+
  p('M14 37Q21 27 33 34Q45 41 50 36Q53 51 39 57H25Q12 51 14 37Z','blood','#ff9790',1.3)+
  line('M16 35Q21 31 32 36T49 37','#ffc59e',1.4)+
  p('M21 12H43V18H21Z','brass')+
  line('M24 24Q17 28 15 33M15 39Q14 44 17 48M46 49L42 53',frost,2.3)+
  dot(21,40,2,'#ffb4a2')+dot(26,35,1.2,frost)+dot(36,48,1.3,'#ff8b89')+
  jewel(31,16,3.8,'jade')+gleam(19,29,1.2)),
 relic:()=>p('M17 57L20 46 15 36 19 29 13 20 10 6 24 13 32 3 40 13 54 6 51 20 45 29 49 36 44 46 47 57Z','gold',ink,2)+
  half(p('M13 11L26 16 32 25 21 28 17 21Z','brass')+
    p('M18 22L30 27 26 31 20 28Z','#451d15')+dot(24,27,1.65,'#99ffe6')+
    p('M19 32L27 33 31 44 24 43Z','brass')+line('M22 35L26 39',gilt,1.25))+
  p('M28 26L32 22 36 26 32 37Z','gold')+jewel(32,16,5.4,'jade')+
  p('M16 46H48V53H16Z','brass')+p('M14 52H50L54 59H10Z','gold')+
  repeat(3,i=>jewel(21+i*11,49,2.8,'jade'))+gleam(21,16,1.1),
 gold:()=>repeat(5,i=>coin(41,42-i*7))+
  repeat(3,i=>coin(19,49-i*7))+
  group('rotate(23 45 45)',oval(45,45,13,15,'brass',ink,2)+oval(43,45,12,15,'gold',shadow,1.15)+
   oval(43,45,9,11,'brass',shadow,1.1)+jewel(43,45,5,'gold'))+gleam(33,11,1.45)+gleam(10,31,.91)
})

// Arms Exchange. Keep the fittings large enough for the quartermaster's
// smallest tiles, with a second layer of ornament for the item detail.
const binding=(y,n,leather='worn')=>repeat(n,j=>p('M28.7 '+(y+3*j)+'l6.6-1.6v3.2l-6.6 1.6Z',leather,shadow,.8))
const disc=(x,y,r,path,metal='brass')=>group('translate('+x+' '+y+')',dot(0,0,r,metal,ink,1.3)+dot(0,0,r*.73,'cold',shadow,1)+path)
const shaft=(top,end)=>p('M29.5 '+top+'H34.5V'+end+'H29.5Z','oak')+
 line('M31 '+(top+1)+'V'+(end-2),'#f8cb8f',1.25)
const guard=(y,w=10)=>group('translate(32 '+y+') scale('+w/10+' 1)',
 p('M-10 2Q-10-4 0-5T10 2L5 4H-5Z','brass')+line('M-9 1Q0-3 9 1','#6b3017',1.3)+line('M-8 2Q0-1 8 2',gilt,1.2))
Object.assign(artByKey,{
 gladius:()=>diagonal(
  p('M32-7L39 6Q37 23 39 39H25Q27 23 25 6Z','silver')+
  fill('M32-5L38 7Q36 21 38 38H32Z','cold')+
  line('M27 8L32-3V34M28 34V8',frost,1.2)+line('M34 10V32','#839bab',1.4)+
  guard(39,11)+shaft(42,56)+binding(44,4,'hide')+
  p('M28 42H36V45H28ZM27 54H37V57H27Z','gold')+
  dot(32,61,6.8,'brass',ink,1.55)+dot(32,61,4,'red',shadow,1)+dot(31,60,1.7,gilt)+gleam(27,10,1.22),39),
 pilum:()=>diagonal(
  shaft(25,65)+binding(45,5,'red')+
  p('M30 2H34V26H30Z','steel')+line('M31 3V24',frost,1.1)+
  p('M32-8L38 6 32 4 26 6Z','silver')+fill('M32-5L36 5 32 3Z','#394656')+
  p('M27 20L32 16 37 20V35L32 39 27 35Z','cold')+p('M27 20H37V24H27ZM27 31H37V35H27Z','brass')+
  dot(32,27,2,'silver',ink)+p('M28 59H36L34 65 32 69 30 65Z','silver')+gleam(30,11,1.08),45),
 scutum:()=>diagonal(
  p('M11 7Q32 0 53 7V57Q32 64 11 57Z','gold',ink,2)+
  p('M15 10Q32 5 49 10V54Q32 59 15 54Z','red')+
  fill('M32 9Q42 9 48 11V53Q41 55 32 55Z','#690e20')+
  half(line('M13 11V52M18 10L28 9',gilt,1.15)+
   fill('M28 32Q18 29 17 17L21 20 20 13 30 24 30 29 25 26ZM28 34L22 40 25 41 18 51 20 42 17 42 23 34Z','brass')+
   line('M18 19L25 25M22 18L28 24M19 48L24 42 21 41 26 35',gilt,1.05)+
   repeat(4,i=>dot(13,10+14.5*i,1.15,'silver',shadow,.6)))+
  p('M32 12L35 25V41L32 53 29 41V25Z','gold',shadow,.9)+
  p('M24 25H40V39H24Z','brass',shadow,1.3)+dot(32,32,6,'steel',ink,1.2)+dot(30,30,1.7,frost)+gleam(15,9,.9),11),
 pugio:()=>diagonal(
  p('M32-3Q21 9 24 18Q27 24 23 32L32 37 41 32Q37 24 40 18Q43 9 32-3Z','silver')+
  fill('M32 0Q41 11 38 18Q36 24 39 31H32Z','cold')+line('M32 1V29M26 17Q25 12 30 6',frost,1.3)+
  p('M29 32H35L37 53H27Z','red')+
  p('M20 30L32 28 44 30V36L37 35 32 40 27 35 20 36Z','brass')+
  line('M22 32L32 31 42 32',gilt,1.3)+jewel(32,34,4,'blood')+
  dot(32,44,5,'brass',ink,1.5)+dot(32,44,2,'red',shadow)+
  p('M25 51Q32 48 39 51L40 58 34 63H30L24 58Z','gold')+
  p('M28 54L32 52 36 54 35 58 32 60 29 58Z','red',shadow,1)+gleam(26,12,.98),42),
 hasta:()=>diagonal(shaft(21,67)+binding(36,5)+
  p('M32-8Q18 7 28 19L27 25H37L36 19Q46 7 32-8Z','brass')+
  fill('M32-6L32 22 35 18Q44 7 32-6Z','#743518')+
  line('M32-4V20M27 12Q25 7 30 0','#fff3b4',1.45)+line('M35 2Q39 9 35 14','#eb9445',1.6)+
  p('M27 21H37V26H27ZM28 31H36V34H28ZM28 62H36L32 69Z','gold')+
  jewel(32,24,3.8,'jade')+gleam(27,5,1.03),48),
 manica:()=>diagonal(
  p('M17 12Q32 3 47 12L42 52 37 60H27L22 52Z','worn',ink,2)+
  repeat(6,i=>group('translate(32 '+(45-6.8*i)+') scale('+(1-.058*(5-i))+' 1)',
   p('M-17 1Q0-8 17 1L16 9Q0 17-16 9Z',i===5?'brass':'steel',ink,1.4)+
   line('M-14 3Q0-4 14 3',i===5?gilt:frost,1.1)+
   line('M-12 8L-11 10M12 8L11 10','#784522',2.2)))+
  p('M27 11H34L35 56 31 57 28 54Z','worn',shadow,1)+
  repeat(6,i=>dot(31,15+i*7,1.65,'gold',ink,.8))+
  p('M22 51Q32 55 42 51V56Q32 62 22 56Z','brass')+gleam(22,17,1),29),
 galea:()=>p('M11 19Q19-5 50 6L46 10Q59 13 61 29Q49 22 39 24L27 22Z','red',ink,1.8)+
  line('M16 17Q25 4 42 6M22 16L26 10M30 15L36 8M38 17L44 11M44 18L51 14M50 20L55 18','#ff9274',1.3)+
  p('M18 16Q28 9 46 20L39 28 27 26Z','brass')+
  p('M8 37Q8 15 29 17Q52 17 54 40L60 43 40 48 27 55 10 50Z','cold',ink,1.8)+
  p('M11 33Q17 15 35 20Q45 21 49 30L36 38 9 39Z','brass')+
  fill('M13 34Q18 22 30 22L24 34Z','#ffdf87')+
  p('M7 36L24 34 35 36 31 45 26 50 23 59H14L15 48Z','#281615')+
  p('M5 31L23 34 43 29 49 34 23 40 4 36Z','brass')+
  line('M7 33L23 36 44 31M45 42L57 43',gilt,1.15)+
  p('M38 36L48 39 42 54 29 61 24 57 31 51 30 42Z','brass')+
  line('M37 43L36 50 30 55',gilt,2.1)+dot(42,37,4.2,'gold',ink)+dot(42,37,2,'blood',ink)+gleam(19,25,1.1),
 hamata:()=>p('M19 7Q32 13 45 7L59 14 62 31 48 34 48 56Q32 62 16 56V34L2 31 5 14Z','cold',ink,2.1)+
  repeat(10,i=>group('translate('+(i%2*2)+' '+(10+i*4.85)+')',repeat(i<5?11:6,j=>group('translate('+((i<5?6:18)+4.8*j)+' 0)',
   line('M0 0Q2 5 4 0',i%2?'#738493':'#c3d4d7',1.48)))))+
  half(p('M16 6L6 10 3 19 18 23 29 13Z','steel')+
   p('M4 16L19 19 18 24 3 21ZM3 28L16 30 17 35 2 32Z','brass')+
   line('M18 27V38',ink,1.7)+line('M11 10L19 10',frost,1.3))+
  p('M16 7L22 5Q32 10 42 5L48 7Q47 21 32 24Q17 21 16 7Z','worn')+
  p('M22 6Q32 10 42 6Q39 16 32 17Q25 16 22 6Z','#120f13')+
  half(dot(22,16,3.2,'brass',shadow)+dot(22,16,1.1,gilt))+
  line('M25 17L32 20 39 17',gilt,1.55)+
  p('M15 38Q32 42 49 38V45Q32 49 15 45Z','hide')+
  p('M25 39H39V48H25Z','brass')+jewel(32,43,3.8,'blood')+gleam(10,12,1)
})

// Siege pieces share an oak undercarriage, steel tyres and bronze hubs.
const fitted=(image,angle,scale)=>group('translate(32 32) scale('+scale+') translate(-32 -32)',diagonal(image,angle))
const wheel=(x,y)=>group('translate('+x+' '+y+')',dot(0,0,9,'steel',ink,2)+dot(0,0,7,'worn',shadow)+
 repeat(4,i=>group('rotate('+(i*45)+')',line('M0-6V6','#d79051',1.8)))+dot(0,0,3.8,'brass',ink)+dot(0,0,1.3,ink))
const truss=(d,w=5)=>line(d,ink,w+2.6)+line(d,'#884526',w)+group('translate(-.6 -1)',line(d,'#efaa6e',1.4))
Object.assign(artByKey,{
 ballista:()=>truss('M9 49L52 45M14 48L27 29 44 45M28 34V46')+
  wheel(16,49)+wheel(46,47)+truss('M6 38L46 16',9)+
  p('M17 7L21 6 46 12 55 18 58 26 58 39 52 38 51 24 43 18 23 14Z','oak')+
  line('M23 9L46 14 53 19 56 26',gilt,1.4)+
  truss('M17 8L10 34 56 38',1.6)+
  p('M16 5H23V14H16ZM51 33H60V41H51ZM34 15L42 11 49 21 41 25Z','brass')+
  line('M9 34L56 10',ink,5)+line('M9 34L56 10','#fec57b',2.4)+
  p('M60 5L53 16 50 12 45 8Z','silver')+
  p('M7 29L15 25 19 29 16 35 6 40 10 34Z','red')+gleam(54,9,1.05),
 catapult:()=>truss('M8 45H55V50H8ZM13 42L30 15 48 41M31 19V45',6)+
  line('M29 19L13 44M29 19L22 44',gilt,1.5)+
  truss('M8 15H43',4)+p('M23 10H37V19H23Z','brass')+
  truss('M20 48L49 14',7)+
  disc(31,35,8,dot(0,0,4,'brass',shadow)+dot(0,0,1.65,ink))+
  dot(48,12,10,'steel',ink,1.8)+fill('M50 4L56 10 54 18 49 20 44 15Z','cold')+
  p('M35 10Q44 21 61 14L56 23 45 26 36 20Z','oak')+
  line('M38 15Q46 21 59 16',gilt,2)+
  wheel(15,51)+wheel(49,51)+gleam(44,8,.95),
 falx:()=>fitted(haft(35,60)+binding(39,5,'red')+
  p('M17 1Q50 9 39 35L29 37Q37 19 17 1Z','silver')+
  fill('M22 5Q44 17 30 35H37Q49 17 22 5Z','cold')+
  line('M24 7Q41 17 34 30',frost,1.4)+
  p('M21 27Q31 34 40 29L48 25Q48 38 39 39L32 44 25 39Z','brass')+
  line('M24 31L31 36 41 33 46 29',gilt,1.7)+jewel(33,36,4.6,'jade')+
  p('M28 55L36 54Q46 57 45 65L40 61Q33 65 28 59Z','brass')+gleam(36,15,1.2),46,0.95),
 stiletto:()=>diagonal(haft(37,60)+binding(39,5)+
  p('M32-6L38 30 32 41 26 30Z','cold')+
  fill('M32-2L32 36 27 30Z','silver')+
  line('M32 7V33',frost,1.2)+
  half(p('M32 33Q17 33 23 22Q14 31 22 38L32 42Z','steel')+
   line('M20 28Q19 37 31 36',frost,1.2))+
  p('M27 53H37L35 58 32 66 29 58Z','cold')+
  jewel(32,36,4.3,'violet')+jewel(32,56,3.6,'violet')+gleam(29,23,.88),36),
 greataxe:()=>fitted(haft(5)+binding(40,6,'red')+
  half(p('M32 9Q24 15 13 3Q4 19 16 34L22 37Q22 26 32 23Z','steel')+
   p('M32 12L15 8Q10 19 20 31Q23 19 32 21Z','cold')+
   line('M17 12L25 16 18 18 21 22',gilt,1.65)+line('M12 9Q8 21 17 31',frost,1.5))+
  p('M32 0L38 9 36 25 32 30 28 25 26 9Z','brass')+
  jewel(32,16,5.7)+gleam(12,14,1.05),37,0.89),
 mace:()=>diagonal(haft(14)+binding(34,7)+
  p('M32-4L37 5 45 3 43 13 50 16 41 23 42 30 32 28 22 30 23 23 14 16 21 13 19 3 27 5Z','silver')+
  dot(32,16,13,'cold',ink,1.8)+oval(32,16,8,12,'brass',ink,1)+
  half(line('M26 7Q17 16 26 25','#9cabb4',1.75)+dot(23,16,2,'brass',shadow))+
  jewel(32,15,5.3,'blood')+
  p('M25 25H39L36 31H28Z','brass')+gleam(23,10,1.11),42),
 staff:()=>diagonal(shaft(5,66)+binding(46,4,'red')+dot(32,65,3.8,'gold',ink)+
  p('M44 21C46 37 20 29 27 48C12 28 44 29 37 16Z','brass')+
  dot(32,8,9,'jade',shadow,1.7)+dot(29,5,2.4,frost)+
  p('M37 24C22 23 9 12 21 4L24 0 29 10 24 14Q28 19 37 16L42 9 46 6Q49 20 37 24Z','brass')+
  line('M19 11L23 5M18 14Q28 27 43 17M41 25Q39 29 31 32',gilt,1.6)+
  dot(23,8,1.7,'blood',ink)+jewel(32,22,4,'jade')+gleam(30,4,1.09),39),
 warbow:()=>group('translate(2 2)',fitted(
  line('M18 1V63',ink,3.2)+line('M18 1V63','#ffecae',1.25)+
  p('M14 0L24 0Q52 10 48 32Q52 54 24 64L14 64 19 57Q41 44 38 32Q41 20 19 7Z','worn')+
  line('M23 3Q67 32 23 61','#f6b16b',2.1)+
  repeat(2,i=>group(i?'translate(0 64) scale(1 -1)':'translate(0 0)',
   p('M13 0L25 0 23 10ZM32 16L40 8 45 14 36 22Z','brass')+
   line('M18 2L22 4M36 16L40 12',gilt,1.3)))+
  p('M37 24H49V40H37Z','hide')+
  line('M1 32H60',ink,4)+line('M1 32H60','#ffbf6d',1.9)+
  p('M66 32L52 26 55 32 52 38Z','silver')+
  p('M-3 26L9 26 16 32 9 38H-3L2 32Z','red')+line('M0 32H16',gilt,1.4)+
  jewel(43,32,5,'jade')+gleam(56,30,1.1),39,.88)),
 greatmaul:()=>fitted(haft(0)+binding(37,6)+
  p('M13 4L26 7H38L51 4 54 15 53 31 39 28H25L11 31 10 15Z','cold',ink,1.9)+
  half(p('M13 4L20 6 18 29 11 31 10 15Z','steel')+
   line('M15 7L13 14 13 27',frost,1.4)+
   p('M20 6L25 7 24 28 18 29ZM22 11H32V14H22ZM21 21H32V24H21Z','brass'))+
  disc(32,17,8,jewel(0,0,5,'gold'))+gleam(14,11,1.16),40,0.9)
})

Object.assign(artByKey,{
 aegis:()=>dot(32,32,29.8,'brass',ink,2.2)+dot(32,32,24.5,'sea',shadow,1.8)+
  repeat(16,i=>group('rotate('+(i*22.5)+' 32 32)',dot(32,5,1.6,'gold',shadow,.8)))+
  half(p('M32 13L27 25 12 20 17 28 11 27 18 34 14 35 23 39 22 47 28 44 32 55Z','brass')+
   line('M16 24L26 30M17 30L23 34M19 36L24 37M29 40L26 43',gilt,1.4))+
  disc(32,33,12,jewel(0,0,8,'jade'))+gleam(13,13,1.45)+gleam(30,29,.83),
 dawn:()=>diagonal(haft(41)+binding(43,5,'worn')+
  p('M26-3Q50 7 39 34L29 41Q38 16 26-3Z','ice','#49ccff',2.4)+
  fill('M28 0L37 13 40 22 33 37Q37 17 28 0Z','#13619f')+
  line('M27-2Q49 12 36 35','#c2faff',2.1)+
  line('M20 24L30 20 26 15 39 12 42 21 49 17 46 27 39 29 32 35','#159dff',3.3)+
  line('M20 24L30 20 26 15 39 12 42 21 49 17 46 27 39 29 32 35',frost,1.3)+
  p('M16 27Q26 38 35 33L45 31 52 24Q49 39 37 40L32 46 26 42Q17 40 16 27Z','brass')+
  line('M21 34Q30 41 45 34',gilt,1.55)+jewel(32,39,5,'ice')+
  p('M27 58H37V63L32 68 27 63Z','brass')+
  dot(32,62,2.8,'ice',ink)+gleam(39,12,1.65)+gleam(47,25,.75),40),
 thorn:()=>fitted(shaft(17,66)+binding(42,5,'sea')+
  repeat(5,i=>shard('translate(32 21) rotate('+((i-2)*32)+') scale(.41 '+(i===2?.48:.35)+') translate(-32 -55)','frost'))+
  half(p('M32 22Q20 11 13 14Q20 28 30 28L23 34Q33 34 34 28Z','jade',ink,1.1)+
   line('M17 16L26 23M17 11L17 7M15 9H19',frost,1.3))+
  p('M24 24L32 20 40 24 36 31 32 35 28 31Z','brass')+
  jewel(32,25,5.3,'ice')+jewel(32,63,3.8,'ice')+gleam(31,9,1.35)+gleam(49,12,1.02),40,0.95),
 flame:()=>p('M31 60C7 58 2 37 18 21Q14 32 22 33C18 19 39 14 31 3Q51 11 44 33Q51 32 50 22C66 40 52 60 31 60Z','blood',ink,2.3)+
  p('M32 57Q15 56 13 36Q19 43 23 41C20 29 36 25 37 12Q44 21 38 39Q48 39 51 31Q56 54 32 57Z','#ff9319','#ffd268',1.5)+
  p('M32 28L43 44 39 54 32 59 23 54 21 45Z','gold','#fffda8',1.7)+
  fill('M32 31L36 45 32 56 27 44Z','#fffeda')+
  dot(16,12,2.4,'gold',shadow)+dot(56,15,2,'gold',shadow)+gleam(23,24,1.07)+gleam(44,40,1.4),
 dust:()=>p('M8 32L56 32Q53 47 43 52L46 58Q32 63 18 58L21 52Q10 46 8 32Z','cold',ink,2.2)+
  p('M19 51Q32 56 45 51L47 57Q32 62 17 57Z','brass')+
  oval(32,32,26,10,'brass',ink,1.9)+oval(32,31,22,7,'worn',shadow)+
  p('M11 31L17 27 21 26 27 19 35 20 45 27 51 28 53 32Q34 43 11 31Z','ice','#9ccaff',1.6)+
  fill('M15 31L30 22 24 32 31 36Z','#b2f6ff')+
  repeat(22,i=>dot(14+(i*11)%36,27+(i*5)%8,.96,[frost,'#215edb','#74d9ff'][i%3]))+
  jewel(32,45,5.1,'ice')+dot(15,18,2.5,'ice','#70cdff')+dot(42,15,3,'ice','#70cdff')+dot(23,10,1.6,frost)+
  gleam(32,10,1.46)+gleam(51,21,.81)+gleam(25,26,1.15)+gleam(39,31,.69)
})
