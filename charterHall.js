// The guild keeps are a single static mesh plus cloth, flame and chimney effects.
// Use the same stone courses and local-to-world transform as the surrounding town.
export function charterHall(timber,kit){
 const {face,local,box,tube,beam,animated,barrel,crate,arch,pennant,stairs,
        hay,windowAt,hanging,bouquet,rand,team,chimney,cypress,hip,gable,parapet,
        turret,PL,ST,LO,WO,RU,PA,BL,SL,oak,wood,cream,gold,metal,thatch}=kit
 const bark='#623a27',chalk='#f4e4c5',stone='#d4c8b3',tile=timber?'#cc682b':'#59768d',dark='#372327'
 const finish=timber?LO:ST,wall=timber?'#be854f':stone,trim=timber?bark:chalk
 const {PI:pi,sin,cos}=Math
 // Back court and a paved apron at the stepped entry. Rain runs off the
 // apron through the narrow channels between the two runs of dressed blocks.
 box(0,-.55,-.84,8.36,.62,5.75,'#a19578',RU)
 box(0,-.23,-3.833,4.14,.313,.812,'#b4a58c',PA)
 box(0,-.38,2.77,6.52,.451,2.08,'#b4a58c',PA)
 for(const d of [-1,1]){
  box(d*1.35,.065,3.01,.087,.015,1.51,'#604536',WO)
  for(let j=0;j<3;j++)box(d*.65,.063,3.58+j*.23,1.24,.033,.21,j===1?stone:'#cdbb9c',ST)
 }
 box(0,.026,-.66,6.56,.54,4.52,'#938069',RU)
 box(0,.49,-.66,6.69,.15,4.57,trim,ST)
 box(0,.63,-.69,6.18,3.55,4.19,wall,finish,.53)
 // The four faces all have shutters, openings and projected floor beams.
 for(let i=0;i<4;i++)local(0,0,-.69,i*pi/2,()=>{
  const front=i===0,Z=i%2?3.09:2.095
  const W=i%2?4.21:6.19
  for(let k=0;k<2;k++){
   const h=2.22+1.79*k
   box(0,h,Z,W+.07,.159,.19,trim,timber?WO:ST)
   if(timber)box(0,h-.19,Z,W,.12,.086,bark,WO)
  }
  for(const d of [-1,1]){
   const X=d*(i%2?.74:1.55)
   if(!front)windowAt(X*.72,.97,Z,.38,.72)
   if(timber){
    box(X,.54,Z,.149,3.54,.169,bark,WO)
    if(!front)beam([X,.682,Z+.04],[X*.22,1.982,Z+.04],.121,bark,.09,WO)
    windowAt(X*.68,2.746,Z,.47,.851)
   }else{
    box(X,.487,Z,.282,3.59,.316,stone,ST)
    for(const y of [.5,2.17,3.86])box(X,y,Z+.014,.366,.16,.391,chalk,ST)
    arch(X*.664,2.686,Z,.387,.946,chalk)
   }
  }
  if(!front)hanging(0,3.812,Z+.15,.484,1.08)
 })
 if(timber){
  // Squared log ward with vented, cross-braced watch galleries.
  for(const x of [-3.04,3.04])for(const z of [-2.57,1.22])local(x,0,z,0,()=>{
   const H=z>0?3.65:4.54
   box(0,.042,0,1.62,H,1.62,wall,LO)
   for(let j=0;j<4;j++)local(0,0,0,j*pi/2,()=>{
    box(0,0,.795,1.74,.22,.21,'#8e7960',ST)
    for(let d of [-1,1]){
     box(d*.739,.16,.772,.142,H-.16,.16,bark,WO)
     box(d*.883,H-.073,.888,.14,1.044,.151,bark,WO)
     beam([d*.473,H-.938,.769],[d*.942,H-.077,.944],.13,bark,.138,WO)
     beam([d*.899,H+.446,.893],[d*.48,H+.916,.893],.082,oak)
    }
    beam([-.695,.34,.847],[.695,1.651,.847],.108,bark)
    beam([.695,.34,.859],[-.695,1.651,.859],.108,bark)
    box(0,1.67,.831,1.604,.15,.123,bark,WO)
    box(0,1.968,.811,.136,.584,.073,dark)
    box(0,H,.945,1.992,.351,.079,wood,LO)
    box(0,H+.33,.952,2.01,.061,.092,oak)
   })
   box(0,H-.145,0,2.08,.16,2.08,bark,WO)
   box(0,H-.027,0,2.092,.096,2.092,team)
   hip(0,H+.94,0,1.946,1.946,1.24,tile,0,bark,.16)
   tube(0,H+2.123,0,.125,.431,.012,gold,BL,7)
   if(z<0)pennant(0,H+2.28,0,1.69)
   else hanging(0,H-.117,1.027,.61,1.381)
  })
  // Projecting guild hall, with two deep dormers and open ridge poles.
  box(0,4.064,-.69,4.34,.395,4.162,bark,LO)
  hip(0,4.448,-.69,4.33,4.116,2.02,tile,.75,bark,.268)
  for(const d of [-1,1]){
   if(d<0)gable(0,4.101,1.759,2.521,2.352,1.23,tile,'#e0ad74')
   local(0,0,-.69,d*pi/2,()=>gable(0,4.272,2.348,1.423,1.694,1.415,tile,'#dbad73'))
   beam([d*1.5,6.41,-.69],[d*2.15,6.829,-.69],.16,oak,.126,WO)
  }
  pennant(0,6.391,-.69,2.082)
  chimney(1.09,5.09,-1.89,1.658)
 }else{
  // Limewashed donjon. Splayed round-tower bases, open decks, arrow loops
  // and a lower crenellated gallery preserve sightlines to the upper ward.
  parapet(0,4.254,-.69,6.39,4.385,stone,ST)
  for(const x of [-3.04,3.04])for(const z of [-2.66,1.33]){
   const H=z>0?4.1:5.7
   turret(x,z,2.091,H,'crenels',false,stone,ST,true)
   tube(x,H+.112,z,.83,.021,.83,'#9b7957',PA,14)
   for(let j=0;j<9;j++)local(x,H,z,2*pi*j/9,()=>{
    box(0,.222,.987,.326,.225,.257,stone,ST)
    box(0,.444,.987,.341,.061,.288,chalk,ST)
   })
   if(z<0){
    // Bell-cast slate tourelles behind the open fighting platforms.
    tube(x,H+.412,z,1.029,.157,1.275,bark,WO,16)
    tube(x,H+.555,z,1.274,.082,1.277,gold,BL,16)
    tube(x,H+.634,z,1.304,.389,.892,tile,SL,16)
    tube(x,H+1.018,z,.903,1.96,.102,tile,SL,16)
    for(let i=0;i<8;i++){
     const a=i*pi/4,p=(y,r)=>[x+sin(a)*r,H+y,z+cos(a)*r]
     beam(p(.634,1.316),p(1.022,.911),.036,'#7fa7ab')
     beam(p(1.022,.911),p(2.97,.108),.041,'#7fa7ab')
    }
    tube(x,H+2.906,z,.097,.191,.171,gold,BL,8)
    tube(x,H+3.095,z,.177,.289,.039,gold,BL,8)
    pennant(x,H+3.136,z,1.667)
   }
   else hanging(x,H-.481,z+1.084,.58,1.12)
  }
  box(0,4.258,-.883,3.845,1.717,2.579,stone,ST)
  for(let i=0;i<4;i++)local(0,0,-.883,i*pi/2,()=>{
   const Z=i%2?1.925:1.29
   for(let d=-1;d<=1;d++)arch(d*(i%2?.742:1.15),4.614,Z,.448,1.0,chalk)
   box(0,5.708,Z,i%2?2.693:3.935,.143,.169,chalk,ST)
  })
  hip(0,5.976,-.883,3.851,2.627,1.112,tile,.53,bark,.176)
  chimney(1.33,6.0,-1.71,1.495)
  // The actual bell pivots from its crown when the hour strikes.
  local(-.369,6.91,-.883,0,()=>{
   box(0,-.269,0,1.17,.302,1.17,stone,ST)
   for(const a of [-1,1])for(const b of [-1,1])box(a*.46,0,b*.457,.131,.924,.131,bark,WO)
   animated('porchBell',0,.889,0,()=>{
    tube(0,-.623,0,.348,.061,.311,'#88442b',BL,12)
    tube(0,-.562,0,.321,.415,.166,gold,BL,12)
    tube(0,-.166,0,.114,.169,.057,'#8c6645',BL,8)
    tube(0,-.694,0,.066,.094,.084,metal,BL,7)
   })
   hip(0,.934,0,1.117,1.117,.91,'#396669',0,bark,.142)
   pennant(0,1.818,0,1.334)
  })
 }
 // A covered customs house with a swinging gilt balance over the door.
 box(0,.412,1.956,2.92,2.467,1.128,wall,finish)
 arch(0,.473,2.533,1.313,1.901,trim,'#723d29',true)
 stairs(0,2.586,.473,2.196,.907,4,'#b29975')
 hip(0,2.924,1.954,3.086,1.346,.72,timber?wood:tile,.759,trim,.172)
 for(const d of [-1,1]){
  box(1.218*d,.38,2.555,.266,2.43,.245,trim,timber?WO:ST)
  // Burnished gate sconces, with flame cores on the same weather clock.
  const X=d*1.197
  box(X,1.58,2.842,.071,.061,.44,metal)
  tube(X,1.606,2.975,.069,.112,.181,metal,BL,7)
  animated('lamp',X,1.71,2.975,()=>{
   tube(0,0,0,.128,.249,.019,'#ffaa44',BL,7)
   tube(.036,.024,.046,.09,.16,.01,'#fff78f',BL,7)
  })
 }
 beam([0,2.782,2.511],[0,2.782,2.972],.075,metal)
 animated('scales',0,2.741,2.938,()=>{
  box(0,0,0,1.031,.057,.046,gold)
  for(const d of [-1,1]){
   for(const j of [-1,1])beam([d*.436,0,0],[d*.436+j*.158,-.284,0],.021,gold)
   tube(d*.436,-.366,0,.056,.084,.173,gold,BL,8)
  }
 })
 // Trader's striped awning and produce at the door.
 local(-2.187,.08,3.073,-.055,()=>{
  for(const a of [-1,1]){
   box(.735*a,0,.44,.066,1.566,.076,bark)
   box(.735*a,0,-.61,.066,1.962,.076,bark)
  }
  box(0,0,.197,1.491,.658,.396,wood,LO)
  for(let j=0;j<9;j++){
   const x=-.846+j*.188,c=j%2?cream:team
   const pt=(a,t)=>[a,1.956-.398*t-.091*sin(t*pi),-.656+t*1.131]
   for(let i=0;i<4;i++)face(c,pt(x,i/4),pt(x+.188,i/4),pt(x+.188,(i+1)/4),pt(x,(i+1)/4),PL,.87,1)
   face(c,pt(x,1),pt(x+.188,1),[x+.094,1.418,.475],null)
   tube(x+.093,.668,.184,.073,.105,.083,['#a7ac47','#bc4630','#ecaf37'][Math.floor(j/3)],BL,6)
  }
 })
 crate(1.872,2.854,.627,.082);crate(2.554,2.743,.57,.082)
 barrel(2.814,3.383,.83);barrel(2.193,3.471,.66)
 hay(3.772,2.767,.427)
 bouquet(1.525,.08,3.581)
 // Service yard. The back wall carries a sheltered stack of winter fuel
 // or a carved stone cistern, inset between the two rear corner towers.
 local(0,.084,-3.49,pi,()=>{
  if(timber){
   for(const side of [-1,1])box(side*1.168,0,0,.139,.95,.165,bark,WO)
   for(let j=0;j<4;j++)for(let i=0;i<9-j;i++){
    const x=(i-4+j*.5)*.243,y=.138+j*.209,z=.35+rand()*.097
    beam([x,y,-.398],[x,y,z],.216,j%2?bark:wood,.187,WO)
    box(x,y,z+.004,.185,.164,.015,i%2?oak:'#e0bf83')
   }
   box(0,.918,0,2.542,.099,.93,wood,WO)
  }else{
   box(0,0,0,2.077,.476,1.012,'#98897c',ST)
   for(const d of [-1,1]){
    box(0,.47,d*.433,2.121,.132,.179,chalk,ST)
    box(.987*d,.47,0,.148,.132,.69,chalk,ST)
   }
   box(0,.51,0,1.838,.02,.697,'#3f9796')
   box(0,.544,-.446,.432,.819,.298,stone,ST)
   tube(0,1.341,-.446,.365,.116,.335,chalk,ST,8)
   tube(0,1.455,-.446,.116,.212,.013,gold,BL,8)
   box(0,1.065,-.18,.107,.116,.483,metal)
   tube(0,.532,.035,.04,.564,.022,'#a4dbcf',BL,6)
  }
  for(const d of [-1,1])bouquet(1.638*d,0,.09,!timber)
 })
 // Local ivy catches the light along the damp, sheltered corners.
 for(const d of [-1,1]){
  cypress(d*4.344,.016,-.69,timber?4.121:5.034,.671)
  cypress(d*3.921,.015,2.483,timber?3.378:4.08,.51)
  cypress(d*3.438,.019,2.965,timber?2.688:3.226,.415)
  for(const z of [-1.703,1.212,1.74])bouquet(4.09*d,.067,z,!timber)
  for(let i=0;i<3;i++){
   const base=d*(2.682+i*.353)
   const stem=j=>{
    const x=base+d*.119*sin(i*1.9+j*.874)
    const z=timber?-3.41:-2.66-Math.sqrt(1.11-(x-d*3.04)**2)
    return [x,.121+j*.152,z]
   }
   const length=3+Math.floor(rand()*10)
   for(let j=0;j<length;j++){
    const [x,y,z]=stem(j),dir=j%2?1:-1
    beam([x,y,z],stem(j+1),.027,'#46532b')
    face(j%3?'#698543':'#8a9639',[x,y,z],[x+.094*dir,y+.137,z-.062],[x+.219*dir,y+.056,z-.124],[x+.106*dir,y-.102,z-.075],PL,.49,1.12)
   }
  }
  for(let j=0;j<4;j++){
   const a=j*.91,C=d*cos(a),S=sin(a),cx=d*3.04+C*1.126,cz=1.28+S*1.126
   for(let k=0;k<5;k++){
    const x=cx+rand()*.256-.13,z=cz+rand()*.182,y=.17+k*.113+rand()*.082
    const v=(u,h)=>[x+S*u+.117*C*h,y+h,z-C*u+.11*S*h]
    face(k%2?'#8a994b':'#516536',v(0,-.108),v(.156,.021),v(0,.184),v(-.156,.064),PL,.61,1.1)
   }
  }
 }
}
