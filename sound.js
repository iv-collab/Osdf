// Cues and ambience stay audible independently of the score or local MP3.
import {percent} from './mix.js'
import {attachMusic,musicEnabled,useScore} from './music.js'
export {setMusicLevel,chooseMusic,clearMusic,musicInfo} from './music.js'
let score,scoring=false,sfxBus,masterLevel=100,effectsLevel=100
// Route ambience, UI feedback, echoes and combat through a dedicated bus.
// Ramp to an exact zero, and retain both levels while the master is muted.
function slide(gain,target){
  const now=ctx.currentTime,start=gain.value
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(start,now)
  gain.linearRampToValueAtTime(target,now+.035)
}
export function setMix(masterValue,effectsValue){
  masterLevel=percent(masterValue)
  effectsLevel=percent(effectsValue)
  if(!ctx)return
  slide(sfxBus.gain,effectsLevel/100)
  if(enabled)slide(master.gain,.58*masterLevel/100)
}
let riverBed, fireBed, ctx, master, hall, rain, wind, hiss, tones, timer, sleep
let enabled=false, wet=false, playing=false, bar=0, next=0, bird=0
const voices=new Set(), recent={}, samples=new Map()
const random=Math.random, hz=m=>440*2**((m-69)/12)
const volume=(target,n)=>{
  const g=ctx.createGain()
  g.gain.value=n
  g.connect(target)
  return g
}
function filter(target,type,f,q=.64){
  const node=ctx.createBiquadFilter()
  node.type=type
  node.frequency.value=f
  node.Q.value=q
  node.connect(target)
  return node
}
function wave(harmonics){
  return ctx.createPeriodicWave(new Float32Array(harmonics.length),new Float32Array(harmonics))
}
function init(){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return false
  ctx=new Audio()
  master=volume(ctx.destination,0)
  sfxBus=volume(master,effectsLevel/100)
  hall=volume(sfxBus,.92)
  score=volume(master,0)
  attachMusic(ctx,master,score)
  // Two quiet, filtered reflections suggest an open courtyard.
  for(const [t,p] of [[.147,-.63],[.318,.61]]) {
    let dst=sfxBus
    if(ctx.createStereoPanner){
      dst=ctx.createStereoPanner()
      dst.pan.value=p
      dst.connect(sfxBus)
    }
    const d=ctx.createDelay(.4)
    d.delayTime.value=t
    hall.connect(d)
    d.connect(filter(volume(dst,.18),'lowpass',2200))
  }
  tones={
    reed:wave([0,1,.28,.13,.06,.044,.023,.023,.01]),
    bow:wave([0,1,.69,.38,.34,.19,.15,.13,.1,.07,.07,.04,.05,.03,.021]),
    horn:wave([0,.66,1,.71,.36,.25,.19,.12,.068,.04,.024,.016])
  }
  hiss=ctx.createBuffer(1,Math.floor(ctx.sampleRate*3.419),ctx.sampleRate)
  const data=hiss.getChannelData(0)
  for(let n=0;n<data.length;n++)data[n]=random()*2-1
  rain=volume(sfxBus,0)
  riverBed=volume(sfxBus,0);fireBed=volume(sfxBus,0)
  wind=volume(sfxBus,.16)
  function bed(dst,kind,f,ratio,q){
    const src=ctx.createBufferSource()
    src.buffer=hiss
    src.loop=true
    src.playbackRate.value=ratio
    const stage=filter(dst,kind,f,q)
    src.connect(stage)
    src.start()
    return stage
  }
  bed(riverBed,'bandpass',820,1.21,.82)
  bed(riverBed,'lowpass',310,.64)
  bed(fireBed,'bandpass',144,.96,.53)
  const breeze=bed(wind,'bandpass',380,.87,.96)
  const lfo=ctx.createOscillator()
  lfo.frequency.value=.077
  lfo.connect(volume(breeze.frequency,115))
  lfo.start()
  bed(filter(rain,'lowpass',4500),'highpass',270,.91)
  bed(rain,'lowpass',390,1.17)
  return true
}
function play(source,target,t,len,level,attack=.006,hold=0,pan=0){
  let dst=target
  if(pan&&ctx.createStereoPanner){
    const p=ctx.createStereoPanner()
    p.pan.value=pan
    p.connect(target)
    dst=p
  }
  const env=volume(dst,0)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(level,t+attack)
  if(hold)env.gain.linearRampToValueAtTime(.77*level,t+hold)
  env.gain.exponentialRampToValueAtTime(.00005,t+len)
  source.connect(env)
  voices.add(source)
  source.onended=()=>{ voices.delete(source); source.disconnect();env.disconnect() }
  source.start(t)
  source.stop(t+len+.018)
}
function tone(type,f,t,d,v,attack=.006,hold=0,end=0,pan=0){
  const o=ctx.createOscillator()
  if(tones[type])o.setPeriodicWave(tones[type])
  else o.type=type
  o.frequency.setValueAtTime(f,t)
  if(end)o.frequency.exponentialRampToValueAtTime(end,t+d*.65)
  if(type==='reed'||type==='bow'){
    // Small pitch movements shaped to avoid perfectly static sustained notes.
    o.detune.setValueAtTime(type==='reed'?-27:-6,t)
    o.detune.linearRampToValueAtTime(0,t+.075)
    for(let i=1;i<d*10;i++)o.detune.linearRampToValueAtTime((i%2?1:-1)*(type==='reed'?9:4),t+.075+i*.1)
  }
  play(o,scoring?score:hall,t,d,v,attack,hold,pan)
}
function noise(t,d,v,f,q=.8,attack=.004){
  const s=ctx.createBufferSource()
  s.buffer=hiss
  s.playbackRate.value=.75+random()*.5
  play(s,filter(scoring?score:sfxBus,'bandpass',f,q),t,d,v,attack)
}
// A short string excited at a point along its length, with a damped delay loop.
function pluck(m,t,v,pan=0){
  if(!samples.has(m)){
    const sr=ctx.sampleRate,n=Math.max(10,Math.round(sr/hz(m)-.5))
    const sample=ctx.createBuffer(1,Math.round(sr*1.95),sr),a=sample.getChannelData(0)
    for(let j=0;j<n;j++){
      const u=j/n
      a[j]=1-2*(u<.21?u/.21:(1-u)/.79)+.123*(random()-.5)
    }
    for(let j=n;j<a.length;j++)a[j]=.5*(a[j-n]+a[Math.max(0,j-n-1)])*.995
    samples.set(m,sample)
  }
  const s=ctx.createBufferSource()
  s.buffer=samples.get(m)
  play(s,scoring?score:hall,t,1.95,v,.006,.136,pan)
}
function drum(t,v){
  tone('sine',135,t,.71,.56*v,.005,.062,48)
  tone('sine',84,t,.95,.6*v,.013,.079,64)
  noise(t,.181,.35*v,735)
}
function birds(t){
  const p=(random()-.5)*1.59, f=1280+random()*580
  for(let i=0;i<3;i++){
    const a=t+i*.226,base=f*(i===1?1.19:1)
    tone('sine',base,a,.103,.015,.029,.054,base*1.27,p)
    tone('sine',base*1.27,a+.063,.102,.013,.014,0,base*.89,p)
  }
}
const harmony=[
 [38,57,62,65],[36,55,60,64],[34,53,58,62],[33,52,57,64],
 [38,57,62,65],[41,57,60,65],[36,55,60,64],[38,57,62,65],
 [38,57,62,65],[43,55,59,62],[36,55,60,64],[41,57,60,65],
 [34,53,58,62],[36,55,60,64],[33,52,57,64],[38,57,62,65]
]
const melodies=[
 [],[],[[2,69,1.6],[4,65,1.8]],[[.24,64,3.8],[5,60,.85]],
 [[0,62,4.6]],[],[[1,67,1.3],[2.5,64,1],[4,60,1.4]],[[0,62,3.8]],
 [],[[2,62,1.5],[4,67,2.1]],[[.4,72,2.3],[3,67,1.1],[4.3,64,1.4]],[[0,65,4.3]],
 [],[[1,60,1.8],[3.3,64,.55],[4,67,1.7]],[[0,69,2.7],[3,64,1],[4.5,60,1.2]],[[0,62,4.6]]
]
let combatUntil=0, season='Spring',flashing=false
export function ambience(w,water=0,flame=0){
 season=w.season;wet=!!w.rain
 if(!enabled)return
 const t=ctx.currentTime
 riverBed.gain.setTargetAtTime((w.winter?0:water)*.148,t,.44)
 fireBed.gain.setTargetAtTime(flame*.205,t,.38)
 if(flame>.1&&random()<.29*flame){
   noise(t,.056,.125,2700*random()+1100)
   tone('sine',270,t,.039,.037,.002,0,66)
 }
 rain.gain.setTargetAtTime(w.rain*.162,t,.44)
 wind.gain.setTargetAtTime(.052+.23*w.wind+.07*w.snow,t,.6)
 if(w.flash&&!flashing){
 noise(t+.74,2.38,.75,92,1.3,.09)
 noise(t+1.05,2,.41,163,.86,.24)
 tone('sine',69,t+.79,2.33,.115,.08,.23,32)
 }
 flashing=!!w.flash
}
function measure(t,k){
  const unit=playing?.438:.483, h=harmony[k], root=hz(h[0])
  if(playing&&t<combatUntil){
    for(let i of [0,1.5,2,3,4.5,5])drum(t+i*unit,i%3?.049:.107)
    for(let i of [0,3])tone('horn',root*(i?3:2),t+i*unit,unit*2.7,.048,.077,.32)
  }else if(playing){
    const shift=season==='Winter'?12:season==='Autumn'?-12:0
    for(let i of [1.5,3.5,5.5])pluck(h[1+Math.floor(i/2)]+shift,t+i*unit,.024,.52)
    if(season==='Summer')noise(t+unit*3,.32,.053,6200)
  }
  tone('bow',root,t,unit*8.15,.048,.449,unit*5.2,0,-.18)
  tone('bow',root*1.501,t+.075,unit*7.7,.023,.481,unit*4.77,0,.24)
  const pattern=k%3===0?[1,0,2,3,0,2]:k%3===1?[1,2,0,3,2,0]:[1,0,0,2,0,0]
  pattern.forEach((v,i)=>{ if(v)pluck(h[v],t+i*unit,.039+.011*(i===0),-.34) })
  if(k%4===3)pluck(h[1]-12,t+4.9*unit,.049,.4)
  for(const [start,m,d] of melodies[k]){
    tone('reed',hz(m),t+start*unit,unit*(d+.82),.026,.111,unit*d*.82,0,.24)
    noise(t+start*unit,.21,.012,2230,.54,.052)
  }
  if(playing&&k%4<3){
    drum(t,.049)
    if(k%4===2)drum(t+unit*3,.033)
  }
  return unit*6
}
function schedule(){
  if(!enabled||ctx.state!=='running')return
  const t=ctx.currentTime
  if(next<t)next=t+.045
  if(useScore()&&next<t+.44){
    scoring=true
    try{next+=measure(next,bar)}finally{scoring=false}
    bar=(bar+1)%16
  }
  if(!wet&&season!=='Winter'&&t>combatUntil&&bird<t){
    birds(t+.08)
    bird=t+9+22*random()
  }
}
// These short, dry one-shots are baked once on demand. A whole volley uses
// the same buffer as a single shot, with small changes in pitch and position.
const effects=new Map()
const lengths={bolt:.42,oil:.64,bow:.285,shot:.46,catapult:.49,hit:.316,arrow:.131,stone:.48,hoof:.177}
const levels={bolt:.205,oil:.17,bow:.155,shot:.229,catapult:.19,hit:.177,arrow:.096,stone:.188,hoof:.098}
const spacing={bolt:.26,oil:.46,bow:.176,shot:.194,catapult:.396,hit:.171,arrow:.232,stone:.36,hoof:.161}
function effectBuffer(kind){
 if(effects.has(kind))return effects.get(kind)
 const sr=Math.min(24000,ctx.sampleRate),n=Math.ceil(sr*lengths[kind])
 const buffer=ctx.createBuffer(1,n,sr),out=buffer.getChannelData(0),tau=Math.PI*2
 // Damp inharmonic modes individually so metal, wood and taut strings
 // have different decay signatures even on small speakers.
 function ring(at,f,amp,decay,sweep=0){
  const first=Math.round(sr*at)
  for(let i=first;i<n;i++){
   const t=(i-first)/sr
   out[i]+=amp*Math.exp(-t/decay)*Math.sin(tau*(f*t+sweep*(1-Math.exp(-t*72))))
  }
 }
 function burst(at,amp,decay,lo,hi,rise=.001){
  const first=Math.round(sr*at),a=1-Math.exp(-tau*lo/sr),b=1-Math.exp(-tau*hi/sr)
  let bottom=0,top=0
  for(let i=first;i<n;i++){
   const t=(i-first)/sr,v=2*random()-1
   bottom+=a*(v-bottom);top+=b*(v-top)
   out[i]+=(top-bottom)*amp*Math.exp(-t/decay)*Math.min(1,t/rise)
  }
 }
 if(kind==='bow'){
  burst(0,1.3,.014,680,5100)
  ring(.002,218,.37,.056,.61);ring(.002,462,.22,.036,.57)
  ring(.002,733,.116,.044,1.33);ring(.002,1153,.063,.029,.49)
  burst(.012,.487,.069,1060,3800,.028)
 }else if(kind==='bolt'){
  // Heavy string, wooden stop and the lower-pitched rush of a long bolt.
  burst(0,1.23,.023,494,5050);ring(.001,118,.57,.11,1.3)
  ring(.004,296,.31,.069,.48);ring(.01,479,.18,.064)
  burst(.033,.96,.095,316,2150,.038)
 }else if(kind==='oil'){
  ring(.002,271,.32,.067);ring(.008,652,.18,.039)
  burst(.006,.89,.24,265,2310,.09);burst(.105,.74,.19,2300,7600,.06)
  for(let k=0;k<8;k++)burst(.11+k*.052,.4,.022,450,6300)
 }else if(kind==='shot'){
  burst(0,1.96,.015,1700,9200);burst(.003,1.67,.061,149,2350)
  ring(.001,89,.63,.079,2.4);ring(.003,143,.312,.046,.68)
  burst(.049,.78,.104,83,1510,.018);burst(.139,.32,.068,70,1330,.021)
 }else if(kind==='catapult'){
  // Rope snap, timber frame and the sling rushing overhead.
  burst(0,1.45,.039,415,3050);ring(.001,158,.43,.052,.63)
  for(let j=0;j<4;j++)ring(.014+j*.019,506+151*j,.157,.027,.29)
  burst(.036,1.57,.108,75,825,.034);burst(.079,.51,.093,606,2800,.093)
  ring(.047,84,.34,.104,1.44)
 }else if(kind==='hit'){
  burst(0,1.51,.018,1120,7300);burst(.009,.96,.061,360,1980)
  ring(.001,158,.51,.046,.76)
  for(const [f,v,d] of [[864,.211,.052],[1417,.141,.064],[2289,.134,.037],[3624,.068,.024]])ring(.004,f,v,d)
 }else if(kind==='stone'){
  burst(0,1.62,.041,473,4630);burst(.01,2.1,.126,62,753)
  ring(.001,63,.548,.091,1.8);ring(.003,128,.34,.064,.89)
  for(let i=0;i<5;i++)burst(.041+.031*i,.42-i*.044,.032,821,3730)
 }else if(kind==='arrow'){
  burst(0,1.35,.012,940,4900);ring(.001,181,.52,.034,.78);ring(.004,462,.25,.022,.18)
 }else{
  // Paired front and rear contacts in a trot, plus the soft scuff of dirt.
  for(const [at,power] of [[0,1],[.051,.66]]){
   burst(at,.96*power,.017,466,2490)
   ring(at,115+at*420,.55*power,.033,.492)
   ring(at,303+at*679,.27*power,.018,.16)
   ring(at,549+at*931,.159*power,.014,.31)
  }
  burst(.029,.31,.043,296,2354,.008)
 }
 let peak=.001
 for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(out[i]))
 for(let i=0;i<n;i++)out[i]*=Math.min(1,(n-i-1)/96)/peak
 effects.set(kind,buffer)
 return buffer
}
let field
function fieldSound(s,focus,previous,items){
 if(ctx.state!=='running')return
 if(!field||field.map!==s.map||s.time<field.time){
  field={map:s.map,time:-1,until:{},arrivals:[],hoof:0,rider:null}
 }
 if(s.time===field.time)return
 const now=ctx.currentTime,dt=Math.min(.35,Math.max(0,s.time-previous))
 field.time=s.time
 const {x,z,angle,zoom}=focus,range=Math.min(55,Math.max(15,zoom*1.1))
 const lateral=Math.cos(angle),forward=Math.sin(angle)
 const cooldown=field.until
 function audible(key){return !(cooldown[key]>now)}
 function emit(kind,px,pz,d2,radius){
  if(!audible(kind)||d2>=radius*radius||voices.size>=68)return false
  const attenuation=(1-d2/(radius*radius))**1.5/(1+.00179*d2)
  if(attenuation<.052)return false
  const pan=Math.max(-.84,Math.min(.84,((px-x)*lateral-(pz-z)*forward)/Math.max(8,zoom*.67)))
  const buffer=effectBuffer(kind),src=ctx.createBufferSource(),gain=volume(sfxBus,levels[kind]*attenuation*(.89+.11*random()))
  src.buffer=buffer;src.playbackRate.value=.934+.127*random()
  let dst=gain
  if(ctx.createStereoPanner){
   dst=ctx.createStereoPanner();dst.pan.value=pan;dst.connect(gain)
  }
  src.connect(dst);voices.add(src)
  src.onended=()=>{voices.delete(src);src.disconnect();dst.disconnect();if(dst!==gain)gain.disconnect()}
  src.start(ctx.currentTime+.002)
  cooldown[kind]=now+spacing[kind]
  return true
 }
 // Impacts are timed against the simulation clock, never a future wall-time
 // callback. Pausing mid-flight keeps the landing silent until play resumes.
 const due=field.arrivals
 let retained=0,landing=null,best=range*range
 for(const a of due){
  if(a.at>s.time+.018){due[retained++]=a;continue}
  const d=(a.x-x)**2+(a.z-z)**2
  if(d<best&&s.time-a.at<.22&&audible(a.kind)){best=d;landing=a}
 }
 due.length=retained
 if(landing&&audible('impact')&&emit(landing.kind,landing.x,landing.z,best,range))cooldown.impact=now+.196
 // Pick one nearby attack per update. A large army costs one buffer voice,
 // with separate real-time rate limits for shots, impacts and hoofbeats.
 let launch=null,kind
 best=range*range
 if(audible('weapon'))for(const fx of s.fx){
  if(fx.water||fx.t<=previous||s.time-fx.t>.21)continue
  const d=(fx.x-x)**2+(fx.z-z)**2
  const type=!fx.ranged?'hit':fx.bullet?'shot':fx.oil?'oil':fx.ballista?'bolt':fx.heavy?'catapult':'bow'
  if(d<best&&audible(type)){launch=fx;best=d;kind=type}
 }
 let horse=null,near=Math.min(23,Math.max(11,zoom*.68)),closest=near*near
 const identify=kind==='catapult'
 for(const u of s.things){
  if(identify&&u.x===launch.x&&u.z===launch.z&&u.team===launch.team){
   const item=items[u.def]
   if(item?.i==='cannon'||/howitzer|rocket/i.test(item?.n))kind='shot'
  }
  if(!u.riding||u.action!=='walk'||u.hp<=0||u.hidden||u.lift>0)continue
  if(u.oldX===u.x&&u.oldZ===u.z)continue
  const d=(u.x-x)**2+(u.z-z)**2
  if(d<closest){horse=u;closest=d}
 }
 if(launch&&emit(kind,launch.x,launch.z,best,range)){
  cooldown.weapon=now+.124
  combatUntil=now+7
  if(launch.ranged&&!launch.oil&&due.length<5)due.push({at:launch.t+launch.duration,x:launch.tx,z:launch.tz,kind:launch.heavy?'stone':'arrow'})
 }
 if(!horse){field.rider=null;return}
 // Follow the closest moving horse by distance, keeping the paired steps
 // synchronized with its stride even when the game speed changes.
 if(field.rider!==horse.id){field.rider=horse.id;field.hoof=.96}
 field.hoof+=Math.min(1.75,Math.hypot(horse.x-horse.oldX,horse.z-horse.oldZ)*dt*10)
 const stride=4.25*Math.PI/10.46
 if(field.hoof>=stride){
  field.hoof%=stride
  if(audible('weapon')||!launch)emit('hoof',horse.x,horse.z,closest,near)
 }
}
function cue(key,t){
  if(key==='raven'){
    // A long answering call in open fifths over two skin-drum strikes.
    drum(t,.16);drum(t+.44,.11)
    for(const [start,f,len] of [[0,110,.75],[.56,164.81,1.48]]){
      tone('horn',f*.96,t+start,len,.098,.096,len*.48,f,-.36)
      tone('horn',f*.98,t+start+.16,len*.96,.05,.11,len*.46,f*1.008,.43)
    }
    return
  }
  if(key==='start'||key==='win'||key==='loss'){
    playing=key==='start'
    const notes=key==='start'?[38,45,50,57]:key==='win'?[50,57,62,65,69]:[50,48,45,38]
    drum(t,.226)
    notes.forEach((m,i)=>{
      const s=t+i*.31, end=i===notes.length-1
      tone('horn',hz(m),s,end?2.16:.761,.088,.068,end?.856:.22,0,-.12)
      if(end) {
        drum(s,.131)
        tone('bow',hz(m-12),s,2.73,.068,.19,1.34)
        pluck(m+12,s,.074,.31)
      }
    })
  } else if(key==='blessing'||key==='curse'){
    const good=key==='blessing'
    const chord=good?[62,69,76,81]:[63,60,54,50]
    tone('bow',hz(good?50:38),t,2.1,.053,.17,.48)
    chord.forEach((m,i)=>{pluck(m,t+i*.127,.073,(i-1.5)*.22);tone('sine',hz(m+12),t+i*.13,1.56,.027,.02,.08)})
  } else if(key==='coronation'){
    drum(t,.17)
    ;[50,57,62,66,69].forEach((m,j)=>{tone('horn',hz(m),t+j*.19,1.67,.074,.061,.55);pluck(m+12,t+j*.19,.043,.4)})
  } else if(key==='click'){
    tone('sine',858,t,.078,.066,.002,0,569)
    noise(t,.042,.063,2300)
  } else if(key==='order'){
    pluck(62,t,.093)
    pluck(69,t+.089,.073)
  } else if(key==='gate'){
    for(let i=0;i<5;i++){
      noise(t+.088*i,.101,.072,1410+i*320)
      tone('triangle',211-i*6,t+.09*i,.16,.042,.006,0,149)
    }
    drum(t+.482,.088)
  } else if(key==='tremor'||key==='eruption'){
    const hot=key==='eruption'
    for(let i=0;i<(hot?4:2);i++){
      const at=t+i*.54
      noise(at,1.76,hot?.39:.23,115+i*24,.69,.085)
      tone('triangle',81-i*5,at,1.72,hot?.135:.073,.067,.25,38)
      if(hot)drum(at,.12)
    }
  } else if(key==='breach'){
    drum(t,.214)
    noise(t,.84,.27,192,.64,.04)
    for(let j=0;j<13;j++){
      const s=t+random()*.72
      noise(s,.24,.095,random()*1350+215)
      tone('triangle',114+70*random(),s,.24,.036,.004,0,62)
    }
  } else if(key==='fight'){
    combatUntil=t+7
    noise(t,.229,.206,1410,.69,.044)
    noise(t+.066,.23,.184,4300)
    const f=548+random()*185
    for(const ratio of [1,1.43,2.36,3.57])tone('sine',f*ratio,t+.071,.326/ratio,.051/ratio,.002)
    drum(t+.063,.084)
  } else if(key==='smith'){
    for(const beat of [0,.28,.59]){
      const at=t+beat
      noise(at,.105,.09,1950)
      for(const [hz,vol] of [[343,.047],[829,.05],[1380,.024],[2373,.013]])tone('sine',hz*(beat===.59?1.12:1),at,beat===.59?.44:.2,vol,.002)
    }
  } else if(key==='exchange'){
    for(const [i,hz] of [1096,1466,1960].entries())tone('sine',hz,t+i*.058,.24,.033,.002)
  } else if(key==='build'){
    for(let i=0;i<2;i++){
      const s=t+i*.211
      noise(s,.168,.192,1300)
      tone('triangle',254+i*58,s,.238,.126,.003,0,141+i*34)
      tone('sine',654+i*36,s,.142,.051)
    }
  }
}
export function sound(key,s,focus,previous,items){
  if(key==='battle'){
    if(enabled)fieldSound(s,focus,previous,items)
    return
  }
  if(key==='off'||key==='clear')field=null
  if(key==='rain'||key==='clear'){
    if(key==='clear'){if(ctx){riverBed.gain.setTargetAtTime(0,ctx.currentTime,.25);fireBed.gain.setTargetAtTime(0,ctx.currentTime,.21)}combatUntil=0;season='Spring';if(enabled)wind.gain.setTargetAtTime(.16,ctx.currentTime,.5)}
    wet=key==='rain'
    if(enabled)rain.gain.setTargetAtTime(wet?.124:0,ctx.currentTime,.45)
    return
  }
  if(key==='on'){
    if(!ctx&&!init())return
    clearTimeout(sleep)
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
    if(enabled)return
    enabled=true
    musicEnabled(true)
    const t=ctx.currentTime
    slide(master.gain,.58*masterLevel/100)
    rain.gain.setTargetAtTime(wet?.124:0,t,.15)
    next=t+.077
    bird=t+3.33
    schedule()
    timer=setInterval(schedule,222)
    return
  }
  if(!enabled)return
  const t=ctx.currentTime
  if(key==='off'){
    enabled=false
    musicEnabled(false)
    clearInterval(timer)
    slide(master.gain,0)
    for(const s of voices)s.stop(t+.127)
    sleep=setTimeout(()=>{if(!enabled)ctx.suspend().catch(()=>{})},184)
    return
  }
  if(recent[key]!=null && t-recent[key]<(key==='fight'?.19:key==='order'?.134:.058))return
  recent[key]=t
  cue(key,t+.008)
}
