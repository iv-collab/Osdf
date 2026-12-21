const {test}=require('node:test')
const assert=require('node:assert/strict')
const {exitGame}=require('../exit-game.js')

function host(origin,pathname){
 const actions=[]
 const w={location:{origin,pathname,assign:url=>actions.push(url)},navigator:{userAgent:'Test'},
  close:()=>actions.push('close tab'),chrome:{webview:{postMessage:m=>actions.push(m)}}}
 w.top=w
 return {w,actions}
}
test('An Android game window dispatches the main-menu confirmation to its offline host',()=>{
 const {w,actions}=host('https://appassets.androidplatform.net','/assets/empire.html')
 w.navigator.userAgent='Android EpochsAndroid/2.11.2'
 assert.equal(exitGame(w),true)
 assert.deepEqual(actions,['https://appassets.androidplatform.net/quit'])
})
test('The Windows game uses the host quit command only for the local top-level page',()=>{
 const {w,actions}=host('https://play.epochsofempire.test','/empire.html')
 assert.equal(exitGame(w),true)
 w.top={}
 assert.equal(exitGame(w),false)
 assert.deepEqual(actions,['quit'])
})
test('Browser tabs either close or receive instructions without navigating or using a native host',()=>{
 const {w,actions}=host('https://example.test','/empire.html')
 assert.equal(exitGame(w),false)
 assert.deepEqual(actions,['close tab'])
 w.close=()=>{throw Error('Denied')}
 assert.equal(exitGame(w),false)
 w.close=()=>w.closed=true
 assert.equal(exitGame(w),true)
})
