// Stream a single local MP3 through Web Audio. Never decode the entire track to
// PCM, put it in a save, or pass a user-provided URL to a media element.
let level='soft', active=false, hidden=false, ctx, master, synth
let chosen, bundled, revision=0, changed=false, blocked=false, restoring=false
const current=()=>chosen||bundled
const audible=()=>ctx&&active&&!hidden&&!document.hidden&&level!=='0'
export const useScore=()=>!!(audible()&&!current())
const signal=()=>document.dispatchEvent(new Event('musicchange'))
export function musicInfo(){
 const track=current()
 return {name:track?.name||'Original score',custom:!!chosen,bundled:!!bundled,
  persistent:!!track?.persistent,level}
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
 track.audio.onerror=null
 track.audio.pause()
 track.source?.disconnect()
 track.gain?.disconnect()
 track.audio.removeAttribute('src')
 track.audio.load()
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
 if(!ctx)return
 const track=current(),on=audible(),soft=level==='soft'
 fade(synth.gain,useScore()?(soft?.46:.9):0,useScore()?.42:.12,useScore()?.15:0)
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
  }
  const starting=track.audio.paused
  fade(track.gain.gain,soft?.14:.29,.55,starting?.15:0)
  blocked=false
  if(starting)track.audio.play()?.catch(e=>{
   if(current()!==track||!audible()||e.name==='AbortError')return
   if(e.name==='NotAllowedError')blocked=true
   else failed(track)
  })
 }catch{failed(track)}
}
export function attachMusic(context,destination,score){
 ctx=context;master=destination;synth=score
}
export function musicEnabled(on){
 active=on;sync()
}
export function setMusicLevel(value){
 level=String(value)==='0'?'0':value==='normal'?'normal':'soft'
 sync()
}
function visibility(away){
 hidden=away
 if(!active||!ctx)return
 if(away){sync();ctx.suspend().catch(()=>{})}
 else{ctx.resume().catch(()=>{});sync()}
}
function retry(){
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
function player(src,name,persistent,url){
 const audio=new Audio()
 audio.loop=true
 audio.preload='metadata'
 audio.src=src
 return {name,persistent,audio,url}
}
async function testFile(blob,name){
 if(!(blob instanceof Blob)||blob.size<4)throw Error()
 const head=new Uint8Array(await blob.slice(0,3).arrayBuffer())
 if(!(head[0]===73&&head[1]===68&&head[2]===51)&&!(head[0]===255&&(head[1]&224)===224))throw Error()
 const url=URL.createObjectURL(blob)
 const track=player(url,name,false,url)
 return new Promise((resolve,reject)=>{
  const finish=valid=>{
   clearTimeout(timeout)
   track.audio.onloadedmetadata=track.audio.onerror=null
   if(valid)resolve(track)
   else {dispose(track);reject()}
  }
  const timeout=setTimeout(()=>finish(false),18000)
  track.audio.onerror=()=>finish(false)
  track.audio.onloadedmetadata=()=>finish(true)
 })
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
 const blob=file.slice(0,file.size,'audio/mpeg')
 let track
 try{track=await testFile(blob,name)}catch{return 'This MP3 could not be played. Try another file.'}
 if(id!==revision){dispose(track);return ''}
 changed=true
 switchTrack(track)
 try{
  // A file-backed URL can disappear when the native picker closes. Snapshot
  // its compressed bytes as a browser-owned Blob without allocating a giant
  // JS array or converting it into a base64 string.
  const snapshot=await new Response(blob.stream(),{headers:{'Content-Type':'audio/mpeg'}}).blob()
  if(id!==revision)return ''
  await store('write',{blob:snapshot,name})
  if(track!==chosen)return ''
  track.persistent=true;signal()
  return 'Music saved on this device.'
 }catch{return 'Music set for this session. Device storage unavailable.'}
}
export async function clearMusic(){
 changed=true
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
  bundled=player(src,'Game soundtrack',true)
  if(!chosen){sync();signal()}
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
