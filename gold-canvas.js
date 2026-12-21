// Fixed-camera sprites for the software renderer. Bake the rock, lintel and
// rails once per variant. Cart travel and reflections use simulation time.
const {PI,sin,cos}=Math
function polygon(g,c,pts){
 g.beginPath()
 for(const [x,y] of pts)g.lineTo(x,y)
 g.closePath()
 g.fillStyle=c
 g.fill()
}
function line(g,c,w,pts){
 g.beginPath()
 for(const [x,y] of pts)g.lineTo(x,y)
 g.lineWidth=w
 g.strokeStyle=c
 g.stroke()
}
function oval(g,c,x,y,w,h){
 g.beginPath()
 g.ellipse(x,y,w,h,0,0,2*PI)
 g.fillStyle=c
 g.fill()
}
function slope(g,a,b,...colors){
 const grad=g.createLinearGradient(0,a,0,b)
 colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
 return grad
}

// Offset the bright flecks onto the upper-left faces, so even a small
// deposit reads as metal rather than a flat yellow spot.
function nugget(g,x,y,w,h,iron){
 const a=[x-w,y+h*.12],b=[x-w*.65,y-h*.78],c=[x+w*.31,y-h],d=[x+w,y-h*.24]
 const e=[x+w*.64,y+h*.76],f=[x-w*.31,y+h],m=[x+w*.12,y+h*.04]
 oval(g,'#301b09aa',x+.08*w,y+.5*h,w*1.1,h*.87)
 polygon(g,iron?'#774026':'#ae570d',[a,b,c,d,e,f])
 polygon(g,iron?'#aa4b22':'#f59608',[a,b,m,d,f])
 polygon(g,iron?'#df7139':'#ffd334',[a,b,c,d,m])
 polygon(g,iron?'#fdb575':'#fff9a3',[b,c,m])
 line(g,iron?'#ff9b61':'#ffe861',w*.128,[a,m,d])
}
function rock(g,R,x,y,w,h,snow){
 const lit=R()>.54
 const pt=(a,b)=>[x+w*(a+(R()-.5)*.136),y+h*(b+(R()-.5)*.127)]
 const a=pt(-.94,-.024),b=pt(-1,-.51),c=pt(-.7,-.921),d=pt(.305,-1)
 const e=pt(.901,-.699),f=pt(1,-.21),j=pt(.66,.09),k=pt(-.51,.151)
 const m=pt(-.32,-.614),n=pt(.517,-.684),o=pt(.008,-.15)
 oval(g,'#190e0ba3',x+2,y,w*1.081,h*.22)
 g.save()
 polygon(g,'#313744',[a,b,c,d,e,f,j,k])
 g.clip()
 polygon(g,slope(g,y-h,y,lit?'#b6bec3':'#939fa9','#535b68','#373946'),[a,b,c,m,o,k])
 polygon(g,slope(g,y-h,y,lit?'#85939c':'#657686','#5e6876','#272931'),[m,n,f,j,k,o])
 polygon(g,'#3b434f',[d,e,f,n])
 polygon(g,'#222932',[a,k,j,f,o])
 polygon(g,snow?'#e1e9ed':lit?'#aab4bb':'#85949f',[b,c,d,n,m])
 polygon(g,snow?'#f4fcff':'#afb9bb',[c,d,m])
 polygon(g,snow?'#acbdc8':'#7d8b94',[d,e,n])
 line(g,'#d9e3df9e',w*.044,[b,c,d,n,m])
 line(g,'#30282b8e',w*.025,[c,m,pt(-.4,-.431),o])
 for(let i=0;i<78;i++){
  const u=x+w*(2*R()-1),v=y-h*R(),l=w*(.014+.14*R())
  polygon(g,i%3?'#10172430':'#f1f1daa3',[[u,v],[u+l,v-l*.31],[u+.11*l,v+l*.36]])
 }
 g.restore()
}
function wood(g,R,x,y,X,Y,w){
 const len=Math.hypot(X-x,Y-y),t=w*.5
 g.save()
 g.translate(x,y)
 g.rotate(Math.atan2(Y-y,X-x))
 g.fillStyle=slope(g,-t,t,'#995124','#d59b57','#ae713d','#6d361d','#47271d')
 g.fillRect(0,-t,len,w)
 line(g,'#fac07c',1.7,[[0,-t],[len,-t]])
 line(g,'#301a11',2,[[0,t],[len,t]])
 for(let i=0;i<15;i++){
  const u=R()*len*.88,v=(R()-.5)*w*.881,l=Math.min(len-u,len*(.132+.35*R()))
  line(g,i%3?'#3f210f7f':'#ffeeb46e',.44+R(),[[u,v],[u+l*.4,v+R()*2-1],[u+l,v]])
 }
 for(const u of [len*.111,len*.902]){
  oval(g,'#502f21',u,0,2.52,2.47)
  oval(g,'#b49a7d',u-.5,-.87,1.52,1.36)
 }
 g.restore()
}

export function mineSprite(paper,R,snow,iron){
 if(!wagons[+iron])cartSprites(paper,iron)
 const g=paper(320,320)
 oval(g,'#2c221b80',160,215,143,54)
 oval(g,iron?'#854427':'#664c36',157,208,136,54)
 for(let i=0;i<146;i++){
  const x=R()*2-1,y=R()*2-1
  if(x*x+y*y>1)continue
  oval(g,i%3?'#887560':'#43392f',160+149*x,211+y*62,1+R()*5,1+R()*2)
 }
 if(iron){
  polygon(g,'#643621',[[21,207],[44,119],[71,79],[182,58],[239,82],[298,206],[256,245],[51,252]])
  for(let i=0;i<733;i++){
   const x=R()*2-1,y=R()*2-1
   if(x*x+y*y>1)continue
   oval(g,i%3?'#af572b':'#493932',162+x*135,164+y*88,1+R()*7,2+R()*5)
  }
 }
 for(const [x,y,w,h] of iron?[
  [101,127,45,68],[165,133,61,73],[216,137,46,89],[250,179,42,73],
  [63,180,38,86],[78,203,31,59],[35,206,23,53],[279,220,24,57]
 ]:[
  [82,146,49,82],[135,139,61,109],[201,158,56,110],[255,168,41,76],
  [65,208,47,83],[131,178,42,91],[206,190,49,97],[247,211,38,78],
  [268,228,27,51],[51,218,23,48],[94,245,39,62],[223,244,34,38]
 ])rock(g,R,x,y,w,h,snow)
 for(let i=0;i<36;i++){
  const side=i%2?1:-1,d=.45+R()*.53
  rock(g,R,160+side*d*132,263-46*d*d+R()*12,3+R()*12,4+R()*13,snow&&i%3===0)
 }
 const seams=iron?[[41,133,8,39],[222,83,27,19],[262,149,18,42],[41,195,31,21],[239,225,22,-11]]:[[89,90,33,-18],[189,88,49,20],[56,147,44,32],[245,142,21,32],
  [88,211,-37,-5],[262,203,-33,19],[70,245,51,8],[220,249,23,-7]]
 const glints=[]
 for(const [x,y,dx,dy] of seams){
  const pts=Array.from({length:7},(_,i)=>[x+dx*i/6+R()*6,y+dy*i/6+R()*8])
  line(g,'#37221c',6,pts)
  line(g,iron?'#994824':'#dc8613',3.31,pts)
  line(g,iron?'#ff9861':'#ffec70',1.51,pts)
  for(const i of [1,4,5]){
   const [u,v]=pts[i],w=4+R()*6
   nugget(g,u,v,w,w*(.527+R()*.485),iron)
   if(i===1)glints.push([u,v])
  }
 }
 if(iron)for(const d of [-1,1]){
  // Timber cribbing flares apart at the edge of the excavation.
  const a=148+d*54,b=158+d*96
  polygon(g,'#2d1f1b',[[a,144],[b,222],[b,268],[a,220]])
  for(let i=0;i<5;i++)wood(g,R,a,154+i*15,b,211+i*13,14)
  for(const t of [.5,1]){
   const x=a+(b-a)*t
   wood(g,R,x,146+t*52,x+4*d,219+t*55,12)
   line(g,'#424149',6,[[x-5,156+t*52],[x+5,156+t*52]])
  }
 }
 // The tunnel and receding interior support frames meet the upper sleeper.
 polygon(g,slope(g,157,236,'#08090d','#121113','#473327'),[[94,222],[97,134],[197,119],[205,226]])
 for(let i=0;i<2;i++){
  const a=8*i
  line(g,i?'#392820':'#604332',5,[[110+a,218-a],[110+a,151+8*i],[184-a,147+8*i],[188-a,218-a]])
 }
 polygon(g,'#21160f88',[[114,219],[172,217],[230,296],[156,311]])
 for(let i=0;i<6;i++)wood(g,R,121+i*5.7,213+i*17.73,177+i*12.3,210+i*14.27,5+i*.823)
 for(const s of [-1,1]){
  const X=149+s*14,Y=205-s*1.25,u=197+s*31,v=295-s*8.6
  line(g,'#322726',7,[[X,Y],[u,v]])
  line(g,'#879498',3.97,[[X-1,Y],[u-1,v]])
  line(g,'#ffe4ae',1.18,[[X-2,Y],[u-2,v]])
 }
 for(const s of [-1,1]){
  wood(g,R,147+49*s,130,148+55*s,228,18)
  wood(g,R,148+48*s,181,149+23*s,135,10)
  const x=148+s*55
  polygon(g,'#333031',[[x-9,210],[x+10,210],[x+11,222],[x-10,222]])
  line(g,'#908b80',2,[[x-8,211],[x+9,211]])
 }
 wood(g,R,80,141,219,137,21)
 if(iron){
  for(const d of [-1,1]){
   const x=151+d*104
   polygon(g,'#411d12',[[151,80],[x,127],[x,138],[151,101]])
   for(let i=0;i<6;i++){
    const a=151+d*17*i
    const u=82+i*7.33,v=73+i*3.44
    polygon(g,snow?'#c2cacc':i%2?'#b74420':'#d26334',[[151+d*i*14,v],[151+d*(i+1)*14,v+3.45],[a+d*17,u+7.61],[a,u]])
    line(g,snow?'#fcfcff':'#efa16b',2,[[151+d*i*14,v],[a,u]])
   }
   wood(g,R,151,87,x,134,11)
   line(g,'#b53817',6,[[151,84],[x,131]])
  }
  wood(g,R,109,91,109,16,6)
  polygon(g,'#7f271e',[[110,17],[160,19],[141,28],[158,38],[110,38]])
  line(g,'#ed8752',3,[[110,17],[160,19]])
  oval(g,'#dd9b62',109,15,4,4)
 }else for(let i=0;i<10;i++){
  const a=83+i*13.4,b=66+i*16.63,h=122+R()*7-.37*i
  polygon(g,'#38241b',[[a,96],[a+14,96],[b+16,h+9],[b,h+9]])
  polygon(g,slope(g,96,h,i%3?'#86502d':'#ac7445',snow?'#dce4df':i%3?'#d79e60':'#f5c070'),[[a,96],[a+12.9,96],[b+15.2,h],[b,h]])
  for(let j=0;j<7;j++){
   const k=R()
   line(g,j%2?'#4b231751':'#ffffc458',.97,[[a+12*k,97],[b+15*k,h]])
  }
  line(g,'#c18353',2,[[b,h],[b+15,h]])
  oval(g,'#422a1b',b+8,h-4,1.92,1.39)
 }
 // Texture grain is generated at bake time only.
 const pixels=g.getImageData(0,0,320,320),data=pixels.data
 for(let i=0;i<data.length;i+=4)if(data[i+3]){
  const k=.842+.313*R()
  data[i]*=k;data[i+1]*=k;data[i+2]*=k
 }
 g.putImageData(pixels,0,0)
 return {img:g.canvas,x:-1.07,y:-1.329,w:2.14,h:2.085,glints,iron}
}

const wagons=[]
function cartSprites(paper,iron){
 const g=paper(122,99),w=paper(46,46),load=paper(122,99)
 oval(g,'#150c0b9f',63,79,51,13)
 polygon(g,'#45291e',[[19,43],[96,26],[107,62],[48,78],[22,68]])
 polygon(g,'#8e4d24',[[8,28],[61,18],[109,28],[57,46]])
 polygon(g,'#31201c',[[15,29],[62,21],[100,29],[57,40]])
 for(let i=0;i<3;i++){
  const y=30+i*11,a=8+4*i,b=54-2*i,c=109-2*i
  polygon(g,iron?'#344150':'#a35c2e',[[a,y],[b,y+14],[b-2,y+24],[a+4,y+10]])
  polygon(g,iron?i%2?'#657487':'#8a949a':i%2?'#c98a49':'#e2a966',[[b,y+14],[c,y],[c-2,y+10],[b-2,y+24]])
  line(g,'#4e2d17',1.8,[[a,y],[b,y+14],[c,y]])
 }
 for(const [a,b,x,y] of [[11,30,22,62],[53,44,47,78],[106,29,101,63]]){
  line(g,'#343334',5,[[a,b],[x,y]])
  oval(g,'#bcb6a7',a,b+4,1.5,1.5)
 }
 for(const [x,y,r] of [[34,28,12],[66,21,14],[87,30,9],[45,22,9],[57,13,9],[61,31,9],[41,34,6]])
  nugget(load,x,y,r,.839*r,iron)
 oval(w,'#282326',23,23,22,22)
 oval(w,'#a86332',23,23,18.3,18.3)
 oval(w,'#34251f',23,23,14.4,14.4)
 for(let j=0;j<8;j++){
  const t=PI*j/4
  line(w,'#d6974e',3.54,[[23,23],[23+17*cos(t),23+17*sin(t)]])
 }
 oval(w,'#584235',23,23,6,6)
 oval(w,'#e7b970',22,22,4,4)
 wagons[+iron]={wagon:g.canvas,wheels:w.canvas,ore:load.canvas}
}
function sparkle(g,x,y,r){
 polygon(g,'#fff3ac',[[x,y-r],[x+r*.15,y-r*.146],[x+r*.86,y],[x+r*.141,y+r*.139],[x,y+r],[x-r*.127,y+r*.162],[x-r*.87,y],[x-r*.134,y-r*.112]])
 oval(g,'#ffffff',x,y,r*.16,r*.16)
}
export function cart(g,pic,x,y,r,time,id,working,share,effects){
 const {wagon,wheels,ore}=wagons[+pic.iron]
 const phase=(time*.232+id*.611)%1
 const travel=working?.5-.5*cos(phase*PI*2):.973
 const fill=working?Math.min(1,phase*9,Math.max(0,(.624-phase)*13)):1
 g.save()
 g.translate(x+pic.x*r,y+pic.y*r)
 g.scale(pic.w*r/320,pic.h*r/320)
 if(effects&&r>=12&&(!pic.iron||working)){
  const shine=time*(working?1.69:.74)+id*.37
  const p=pic.glints[Math.floor(shine)%pic.glints.length]
  sparkle(g,p[0],p[1],(13+share*10)*Math.pow(sin(PI*(shine%1)),9))
 }
 g.translate(148+travel*48,216+travel*72)
 const k=.483+.507*travel
 g.scale(k,k)
 g.drawImage(wagon,-61,-82)
 if(fill){
  g.globalAlpha=fill
  g.drawImage(ore,-61,-82)
  g.globalAlpha=1
 }
 for(const [a,b] of [[-32,-15],[12,-9],[34,-16]]){
  g.save()
  g.translate(a,b)
  g.scale(.709,.841)
  g.rotate(travel*5.43)
  g.drawImage(wheels,-21,-21,42,42)
  g.restore()
 }
 g.restore()
}
