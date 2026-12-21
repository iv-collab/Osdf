const fs=require('fs'),esbuild=require('esbuild')
const get=f=>fs.readFileSync(f,'utf8'),uri=(f,m)=>'data:'+m+';base64,'+fs.readFileSync(f).toString('base64')
let script=esbuild.buildSync({loader:{'.png':'dataurl'},entryPoints:['main.js'],bundle:true,format:'iife',target:'es2021',minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
let css=[get('style.css'),get('library.css'),get('battle.css'),get('court.css'),get('navigation.css'),get('heraldry.css'),get('armory.css'),get('atlas.css'),get('phone.css'),get('phone-lobby.css'),get('phone-court.css'),get('skirmish.css'),get('gallery.css'),get('company.css'),get('regalia.css'),get('caldera.css'),get('insignia.css'),get('crown.css'),get('road.css'),get('envoy.css'),get('command.css'),get('full-nav.css'),get('raven.css'),get('tactics.css'),get('buildings-book.css'),get('warehouse.css'),get('hoard.css'),get('talent-panel.css'),get('exchange.css'),get('relic-hud.css'),get('relic-journal.css'),get('squad.css'),get('full-panel.css'),get('workforce.css'),get('people.css'),get('victory.css'),get('shield-panel.css'),get('ranged-panel.css'),get('ranged-orders.css'),get('field-map.css'),get('field-notices.css'),get('repair-panel.css'),get('era-deck.css'),get('stronghold.css'),get('ramparts.css'),get('special.css'),get('special-top.css'),get('food-account.css'),get('hero-bar.css'),get('resource-bar.css'),get('mine-panel.css')].join('\n').replace('FREELANCES',uri('assets/freelances.png','image/png')).replace('SIGILS',uri('emblems.webp','image/webp')).replace('ROYALS',uri('court.webp','image/webp')).replace('ART',uri('empire.webp','image/webp')).replace('ATLAS',uri('portraits.webp','image/webp'))
for(let [n,f] of ['cinzel:600','cinzel:800','alegreya-sans:400','alegreya-sans:700'].entries()){let [name,w]=f.split(':');css=css.replace('FONT'+(n+1),uri('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-normal.woff2','font/woff2'))}
let license=['three','@fontsource/alegreya-sans','@fontsource/cinzel'].map(n=>n+'\n'+get('node_modules/'+n+'/LICENSE')).join('\n').replaceAll('--','—')
license+='\n'+get('hdtextures/credits.txt')
let html=get('shell.html').replace('/*STYLE*/',()=>css).replace('/*CODE*/',()=>script.replace(/<\/script/gi,'<\\/script')).replace('</body>',()=>'<!--\n'+license+'\n--></body>')
const media=[['battleFilm','chronicle.mp4','video/mp4'],['themeTrack','theme.mp3','audio/mpeg']].filter(([,f])=>fs.existsSync(f)).map(([id,f,type])=>'<script type="application/octet-stream" id="'+id+'">'+uri(f,type)+'</script>').join('')
html=html.replace('<script>',()=>media+require('./scans.cjs')()+'<script>')
fs.mkdirSync('public',{recursive:true})
fs.writeFileSync('public/empire.html',html)

console.log('Built public/empire.html')
