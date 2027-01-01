const fs=require('fs'),esbuild=require('esbuild')
const get=f=>fs.readFileSync(f,'utf8'),uri=(f,m)=>'data:'+m+';base64,'+fs.readFileSync(f).toString('base64')
let script=esbuild.buildSync({loader:{'.png':'dataurl'},entryPoints:['main.js'],bundle:true,format:'iife',target:'es2021',minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
let css=[get('style.css'),get('library.css'),get('battle.css'),get('court.css'),get('navigation.css'),get('heraldry.css'),get('armory.css'),get('atlas.css'),get('phone.css'),get('phone-lobby.css'),get('phone-court.css'),get('skirmish.css'),get('gallery.css'),get('company.css'),get('regalia.css'),get('caldera.css'),get('insignia.css'),get('crown.css'),get('road.css'),get('envoy.css'),get('command.css'),get('full-nav.css'),get('raven.css'),get('tactics.css'),get('buildings-book.css'),get('warehouse.css'),get('hoard.css'),get('talent-panel.css'),get('exchange.css'),get('relic-hud.css'),get('relic-journal.css'),get('squad.css'),get('full-panel.css'),get('workforce.css'),get('people.css'),get('victory.css'),get('shield-panel.css'),get('ranged-panel.css'),get('ranged-orders.css'),get('field-map.css'),get('field-notices.css'),get('repair-panel.css'),get('era-deck.css'),get('stronghold.css'),get('ramparts.css'),get('special.css'),get('special-top.css'),get('food-account.css'),get('hero-bar.css'),get('resource-bar.css'),get('mine-panel.css')].join('\n').replace('FREELANCES',uri('assets/freelances.png','image/png')).replace('SIGILS',uri('emblems.webp','image/webp')).replace('ROYALS',uri('court.webp','image/webp')).replace('ART',uri('empire.webp','image/webp')).replace('ATLAS',uri('portraits.webp','image/webp'))
for(let [n,f] of ['cinzel:600','cinzel:800','alegreya-sans:400','alegreya-sans:700'].entries()){let [name,w]=f.split(':');css=css.replace('FONT'+(n+1),uri('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-normal.woff2','font/woff2'))}
let license=['three','@fontsource/alegreya-sans','@fontsource/cinzel'].map(n=>n+'\n'+get('node_modules/'+n+'/LICENSE')).join('\n').replaceAll('--','—')
license+='\n'+get('hdtextures/credits.txt')
let html=get('shell.html').replace('/*STYLE*/',()=>css).replace('/*CODE*/',()=>script.replace(/<\/script/gi,'<\\/script')).replace('</body>',()=>'<!--\n'+license+'\n--></body>')
const mobile=process.argv.includes('--android')
const media=[['battleFilm','chronicle.mp4','video/mp4'],['themeTrack','theme.mp3','audio/mpeg']].filter(([,f])=>fs.existsSync(f)).map(([id,f,type])=>'<script type="application/octet-stream" id="'+id+'">'+(mobile&&id==='battleFilm'?f:uri(f,type))+'</script>').join('')
let scans
if(mobile){
 // Move large inline pictures out of the startup document. Keep the same
 // origin so images can still be sampled by canvas and WebGL.
 fs.mkdirSync('android/build/assets/art',{recursive:true})
 let index=0
 html=html.replace(/data:image\/(png|webp|jpeg);base64,([A-Za-z0-9+/]+={0,2})/g,(_,type,bytes)=>{
  if(bytes.length<4000)return _
  const path='art/'+(index++)+'.'+type
  fs.writeFileSync('android/build/assets/'+path,Buffer.from(bytes,'base64'))
  return path
 })
 const files=fs.readdirSync('hdtextures').filter(n=>/_2k\.jpg$/.test(n))
 const urls=Object.fromEntries(files.map(n=>[n,'hdtextures/'+n]))
 scans='<script>globalThis.hdScans='+JSON.stringify(urls)+'</script>'
 fs.mkdirSync('android/build/assets/hdtextures',{recursive:true})
 for(const file of [...Object.values(urls),'chronicle.mp4'])fs.copyFileSync(file,'android/build/assets/'+file)
}else scans=require('./scans.cjs')()
html=html.replace('<script>',()=>media+scans+'<script>')
fs.mkdirSync('public',{recursive:true})
const output=mobile?'android/build/assets/empire.html':'public/empire.html'
fs.writeFileSync(output,html)

console.log('Built '+output)
