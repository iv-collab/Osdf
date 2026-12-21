// Stream a single local MP3 through Web Audio. Never decode the entire track to
// PCM, put it in a save, or pass a user-provided URL to a media element.
let level='soft', active=false, hidden=false, ctx, master, synth
let chosen, bundled, revision=0, changed=false, blocked=false, restoring=false
let loop=true,checking=false
const current=()=>chosen||bundled
const audible=()=>ctx&&active&&!hidden&&!document.hidden&&level!=='0'
export const useScore=()=>!!(audible()&&!current())
const signal=()=>document.dispatchEvent(new Event('musicchange'))
const gains={0:[0,0],quiet:[.055,.18],soft:[.14,.46],normal:[.29,.9],loud:[.48,1.4]}
function title(name){
 const base=name.replace(/\.mp3$/i,'').replace(/\s*\[[\w-]{11}\]$/,'').trim()
 if(/^Fellborn\s*[-–—]\s*Epic Medieval Fantasy Music OST\b/i.test(base))return 'Fellborn'
 return base||'Local MP3'
}
export function musicInfo(){
 const track=current()
 return {name:track?.name||'Original score',title:track?title(track.name):'Instrumental score',
  custom:!!chosen,bundled:!!bundled,persistent:!!track?.persistent,saving:!!track?.saving,
  duration:track?.audio.duration,checking,loop,level,blocked,
  playing:!!(audible()&&ctx.state==='running'&&(!track||!track.audio.paused))}
}
function fade(param,value,time,delay=0){
 const t=ctx.currentTime
 const start=param.value
 param.cancelScheduledValues(t)
 param.setValueAtTime(start,t)
 if(delay)param.setValueAtTime(start,t+delay)
 param.linearRampToValueAtTime(value,t+time+delay)
}
function dispose(track){
 clearTimeout(track.halt)
 const a=track.audio
 a.onerror=a.onplaying=a.onpause=a.onended=null
 a.pause()
 track.source?.disconnect()
 track.gain?.disconnect()
 a.removeAttribute('src')
 a.load()
 if(track.url)URL.revokeObjectURL(track.url)
}
function quiet(track,drop=false,immediate=false){
 if(!track)return
 clearTimeout(track.halt)
 const stop=()=>drop?dispose(track):track.audio.pause()
 if(!track.gain||immediate||track.audio.paused){
  if(track.gain)fade(track.gain.gain,0,0)
  stop()
 }else{
  fade(track.gain.gain,0,.14)
  track.halt=setTimeout(stop,165)
 }
}
function failed(track){
 if(current()!==track)return
 if(track===chosen)chosen=null
 else bundled=null
 dispose(track)
 sync();signal()
}
function sync(){
 blocked=false
 if(!ctx)return
 const track=current(),on=audible(),[songGain,scoreGain]=gains[level]
 fade(synth.gain,useScore()?scoreGain:0,useScore()?.42:.12,useScore()?.15:0)
 if(!track)return
 if(!on){quiet(track,false,hidden||document.hidden);return}
 clearTimeout(track.halt)
 try{
  if(!track.source){
   track.source=ctx.createMediaElementSource(track.audio)
   track.gain=ctx.createGain()
   track.gain.gain.value=0
   track.source.connect(track.gain)
   track.gain.connect(master)
   track.audio.onerror=()=>failed(track)
   track.audio.onplaying=track.audio.onpause=track.audio.onended=signal
  }
  track.audio.loop=loop
  const starting=track.audio.paused
  fade(track.gain.gain,songGain,.55,starting?.15:0)
  if(starting&&!track.audio.ended)track.audio.play()?.catch(e=>{
   if(current()!==track||!audible()||e.name==='AbortError')return
   if(e.name==='NotAllowedError'){blocked=true;signal()}
   else failed(track)
  })
 }catch{failed(track)}
}
export function attachMusic(context,destination,score){
 ctx=context;master=destination;synth=score
 ctx.addEventListener('statechange',signal)
}
export function musicEnabled(on){
 active=on;sync();signal()
}
export function setMusicLevel(value){
 level=Object.prototype.hasOwnProperty.call(gains,value)?String(value):'soft'
 sync();signal()
}
export function setMusicLoop(on){
 loop=!!on
 const track=current()
 if(track)track.audio.loop=loop
 signal()
}
export function playMusic(){
 const a=current()?.audio
 if(a?.ended)a.currentTime=0
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
 sync();signal()
}
function visibility(away){
 hidden=away
 if(!active||!ctx)return
 if(away){sync();ctx.suspend().catch(()=>{})}
 else{ctx.resume().catch(()=>{});sync()}
}
function retry(e){
 // A direct Play gesture is handled by the player. Keep its intent intact
 // until click, even when the browser unblocks audio on pointerdown.
 if(e.target?.closest?.('#trackToggle'))return
 if(!active||!ctx||hidden||document.hidden)return
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 if(blocked)sync()
}

// Blob persistence is best-effort. In private browsing or if disk space is
// insufficient the current session can still use the file the player picked.
function store(op,value){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('epoch-soundtrack',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('tracks')
  req.onblocked=req.onerror=()=>reject()
  req.onsuccess=()=>{
   const db=req.result
   try{
    const tx=db.transaction('tracks',op==='read'?'readonly':'readwrite')
    const table=tx.objectStore('tracks')
    const request=op==='read'?table.get('theme'):op==='clear'?table.delete('theme'):table.put(value,'theme')
    tx.oncomplete=()=>resolve(request.result)
    tx.onabort=tx.onerror=()=>reject()
   }catch{reject()}
   finally{db.close()}
  }
 })
}
// A tag or readable metadata alone does not mean the browser can decode a
// frame. Keep the existing music playing until the candidate reaches canplay.
function player(src,name,persistent,url){
 const audio=new Audio(),track={name,persistent,audio,url}
 return new Promise((resolve,reject)=>{
  const finish=valid=>{
   clearTimeout(timeout)
   audio.oncanplay=audio.onerror=null
   if(valid)resolve(track)
   else {dispose(track);reject()}
  }
  const timeout=setTimeout(()=>finish(false),30000)
  audio.onerror=()=>finish(false)
  audio.oncanplay=()=>finish(true)
  audio.loop=loop
  audio.preload='auto'
  audio.src=src
  audio.load()
 })
}
async function testFile(blob,name){
 if(!(blob instanceof Blob)||blob.size<4)throw Error()
 const head=new Uint8Array(await blob.slice(0,3).arrayBuffer())
 if(!(head[0]===73&&head[1]===68&&head[2]===51)&&!(head[0]===255&&(head[1]&224)===224))throw Error()
 const url=URL.createObjectURL(blob)
 return player(url,name,false,url)
}
function switchTrack(track){
 if(chosen)quiet(chosen,true)
 else quiet(bundled)
 chosen=track
 sync();signal()
}
export async function chooseMusic(file){
 if(!(file instanceof Blob)||(!/\.mp3$/i.test(file.name)&&file.type!=='audio/mpeg'))return 'Choose an MP3 file.'
 const id=++revision,name=file.name||'Local MP3'
 checking=true;signal()
 let track,blob=file.slice(0,file.size,'audio/mpeg')
 try{
  // Stream compressed bytes to a browser-owned Blob so the picker can
  // release its file handle. Playback and IndexedDB share this snapshot.
  if(blob.stream)try{
   blob=await new Response(blob.stream(),{headers:{'Content-Type':'audio/mpeg'}}).blob()
  }catch{/* Direct playback still works on older WebViews. */}
  if(id!==revision)return ''
  track=await testFile(blob,name)
 }catch{
  if(id!==revision)return ''
  checking=false;signal()
  return 'This MP3 could not be played. Try another file.'
 }
 if(id!==revision){dispose(track);return ''}
 checking=false;changed=true
 track.saving=true
 switchTrack(track)
 if(track!==chosen)return 'This MP3 could not be played. Try another file.'
 try{
  await store('write',{blob,name})
  track.persistent=true
 }catch{/* Keep a session-only track if storage is unavailable or full. */}
 track.saving=false
 if(track!==chosen)return ''
 signal()
 return track.persistent?'Music saved on this device.':'Music set for this session. Device storage unavailable.'
}
export async function clearMusic(){
 changed=true;checking=false
 const id=++revision
 switchTrack(null)
 try{await store('clear')}catch{return 'Track cleared for this session. Device storage unavailable.'}
 return id===revision?'Original music restored.':''
}
async function restore(){
 if(restoring)return
 restoring=true
 const src=document.querySelector('#themeTrack')?.textContent?.trim()
 if(src?.startsWith('data:audio/mpeg;base64,')){
  player(src,'Game soundtrack',true).then(track=>{
   bundled=track
   if(!chosen){sync();signal()}
  }).catch(()=>{})
 }
 try{
  const saved=await store('read')
  if(!saved||changed)return
  const track=await testFile(saved.blob,saved.name)
  if(changed){dispose(track);return}
  track.persistent=true
  switchTrack(track)
 }catch{/* No access to local storage, or a stale file. Keep the game score. */}
}
if(typeof document!=='undefined'){
 document.addEventListener('visibilitychange',()=>visibility(document.hidden))
 window.addEventListener('pagehide',()=>visibility(true))
 window.addEventListener('pageshow',()=>visibility(document.hidden))
 document.addEventListener('pointerdown',retry,true)
 document.addEventListener('keydown',retry,true)
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restore,{once:true})
 else queueMicrotask(restore)
}
