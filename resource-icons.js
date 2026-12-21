// Painted facets keep small supplies legible without gradients or shared SVG IDs.
const path=(fill,d)=>'<path fill="#'+fill+'" d="'+d+'"/>'
const group=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>'
const grain=path('c9821a','M17 31Q6 29 5 17Q18 19 17 31M18 31Q20 19 32 17Q31 29 18 31')+
 path('ffda67','M17 29Q7 24 6 16Q17 17 17 29M18 29Q20 18 31 16Q29 23 18 29')+
 path('fff6b8','M6 16L13 19L16 25ZM29 16L21 23L23 18Z')
const food=group('rotate(21 18 32)',path('ac6823','M15 61L16 13L20 13L19 61Z')+
 path('ffe581','M18 18Q10 10 18 1Q25 9 18 18M16 60V33L18 60Z')+
 grain+group('translate(0 11)',grain)+group('translate(0 22)',grain))+
 path('8b2822','M43 26C62 17 66 40 56 54Q50 62 43 58Q31 62 26 51C17 34 27 19 43 26')+
 path('e4432a','M42 28C62 18 65 43 50 53Q38 59 29 49C21 33 29 22 42 28')+
 path('ff8344','M41 30Q28 29 29 43Q21 27 41 30M44 28Q57 21 58 36Q52 29 44 31')+
 path('fff0bd','M31 39Q30 31 37 32Q36 35 31 39')+
 path('894c29','M41 30Q43 18 49 14L52 17Q46 21 44 30')+
 path('7fac37','M42 25Q29 26 29 12Q42 11 42 25')+path('d9ec67','M29 12L42 25Q39 12 29 12')
const log=path('542b17','M8 21L34 2Q48 0 49 16L22 38Z')+
 path('a95422','M8 22L33 2Q43 1 46 10L21 32Z')+
 path('e79544','M9 22L33 2L38 3L15 25ZM20 26L44 6L34 16Z')+
 '<circle fill="#703413" cx="14" cy="31" r="13"/><circle fill="#ffc16a" cx="14" cy="31" r="11"/>'+
 path('ffeaab','M3 32Q5 15 21 23Q9 20 3 32')+
 path('bd662c','M9 34C4 27 14 20 19 26Q25 36 14 38Q7 35 14 31Q11 36 17 35Q21 31 16 28Q10 26 9 34')
const wood=group('translate(0 6) scale(.86)',log)+group('translate(18 21) scale(.91)',log)
const rock=path('676574','M2 44L7 21L27 8L44 16L48 39L25 53Z')+
 path('d1c6b6','M2 44L7 21L26 30L23 49Z')+path('f6efdb','M7 21L27 8L44 16L27 32Z')+
 path('a9a9a5','M27 32L44 16L48 34L24 48Z')+path('fffef6','M7 21L27 8L16 21L27 32Z')
const stone=rock+group('translate(61 30) scale(-.61 .57)',rock)+path('d6d1bc','M10 55L16 50L23 56L20 59L11 59Z')
const ingot=path('455978','M3 26L9 12L36 2L51 7L56 18L22 35Z')+
 path('e5f7ff','M9 12L36 2L51 7L25 19Z')+
 path('a0b8d4','M3 26L9 12L25 19L22 35Z')+
 path('6a88ad','M25 19L51 7L55 15L23 29Z')+
 path('fff','M9 12L35 2L23 11L27 15L48 7L25 20ZM25 20L20 30L21 19Z')
const iron=group('translate(1 25) scale(.92)',ingot)+group('translate(6 3)',ingot)
const coin=path('a5550d','M4 13H40V22C40 33 4 33 4 22Z')+
 path('f0a421','M5 14H29V28Q7 30 5 22Z')+
 path('ffe676','M11 18H17V27L11 25Z')+
 '<ellipse fill="#ffdb4d" cx="22" cy="14" rx="18" ry="8"/><ellipse fill="#e69a0d" cx="22" cy="14" rx="13" ry="5"/>'+
 path('fffbb4','M4 15Q4 5 25 6Q10 8 4 18')
const gold=group('translate(0 25)',coin)+group('translate(0 15)',coin)+group('translate(0 5)',coin)+
 '<circle fill="#a45709" cx="42" cy="40" r="20"/><circle fill="#ffe36b" cx="43" cy="39" r="18"/><circle fill="#d88409" cx="43" cy="39" r="14"/>'+
 path('fcbf16','M30 43L50 28Q63 43 44 53Q35 53 30 43')+
 path('fff9b3','M43 28L50 39L43 50L37 39ZM25 40Q26 20 46 21Q32 24 25 40M50 1L52 9L61 11L52 13L50 20L48 13L40 11L48 9Z')+
 path('ffe458','M44 31L49 39L44 47Z')
const faith=path('dc4822','M33 1C39 20 57 21 48 46Q36 60 17 47Q7 34 16 20L22 29Q34 16 33 1')+
 path('ff9d26','M34 14C48 32 51 49 32 51Q13 49 17 31L23 37Z')+
 path('fff5be','M35 26Q48 46 31 51Q19 45 35 26')+
 path('bd7c27','M10 45H54Q46 57 37 56L42 61H20L26 56Q14 55 10 45')+path('ffdb78','M10 45H54L51 49H13Z')
const influence=path('7745ac','M15 12Q28 4 42 13L60 11L53 24L61 40Q53 45 40 40Q25 34 15 41Z')+
 path('b375d6','M14 12Q27 3 42 12L58 10L54 17Q43 21 40 19L36 36Q21 32 14 39Z')+
 path('ffda87','M9 12L5 7L12 1L18 7L14 12V62H9ZM32 12L35 20L42 23L35 25L32 33L29 25L21 23L29 20Z')+
 path('fff6da','M9 12H11V61H9ZM5 7L12 1V7Z')
const tokens=[food,wood,stone,iron,gold,faith,influence].map(art=>
 '<svg class="ico token" viewBox="0 0 64 64" aria-hidden="true"><g stroke="none">'+art+'</g></svg>')
export const emblem=j=>tokens[j]
