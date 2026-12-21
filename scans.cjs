const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'hdtextures')
const files=fs.readdirSync(root).filter(n=>/\.(?:jpg|webp)$/.test(n)).sort()
// Inert local data keeps decoding out of the main script and allows phones to
// use the procedural maps without allocating every material image.
function embeddedScans(){
 const blocks=files.map(name=>'<script type="application/octet-stream" id="material-'+name+'">data:image/'+(name.endsWith('.webp')?'webp':'jpeg')+';base64,'+fs.readFileSync(path.join(root,name)).toString('base64')+'</script>')
 return blocks.join('\n')+'\n<script>globalThis.hdScans=Object.create(null);for(const n of '+JSON.stringify(files)+')Object.defineProperty(globalThis.hdScans,n,{enumerable:true,get(){return document.getElementById("material-"+n).textContent}})</script>\n'
}
module.exports=embeddedScans
