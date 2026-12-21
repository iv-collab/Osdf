// Called synchronously by the confirmation button. The offline hosts only
// accept the quit signal from their own top-level document.
export function exitGame(win){
 const {origin,pathname}=win.location
 if(win.top===win){
  if(origin==='https://appassets.androidplatform.net'&&pathname==='/assets/empire.html'&&win.navigator.userAgent.includes('EpochsAndroid/')){
   win.location.assign(origin+'/quit')
   return true
  }
  if(origin==='https://play.epochsofempire.test'&&pathname==='/empire.html'&&win.chrome?.webview){
   win.chrome.webview.postMessage('quit')
   return true
  }
  // Script-opened windows may close themselves. User-opened tabs generally
  // stay open and need the close-tab hint in the caller.
  try{win.close()}catch{}
 }
 return !!win.closed
}
