const {test}=require('node:test')
const assert=require('node:assert/strict')
const mod={exports:{}}
const root=require('node:path').resolve(__dirname,'..')
const source=require('esbuild').buildSync({stdin:{resolveDir:root,contents:
 'export * from "./framing.js";export * from "./scale.js";export {B,items} from "./world.js";export {building} from "./buildings.js";export {Box3} from "three"'
},platform:'node',bundle:true,format:'cjs',write:false})
Function('module','require',source.outputFiles[0].text)(mod,require)
const {fitMap,reachFor,battleArea,buildingScale,cameraExtent,footprint,unitHeight,B,items,building,Box3}=mod.exports

// Edges in CSS pixels from the live Special and desktop HUDs.
const sizes=[[640,320,44,182,true],[844,390,45,250,true],[390,844,89,612,true],[1024,768,59,540,true],
 [1366,768,99,555,false],[1920,1080,138,782,false],[3840,2160,274,1567,false]]
function check(lots,[w,h,top,bottom,phone],heading){
 const rect={
  [phone?'.pTop':'.timeHUD']:{bottom:top},[phone?'.pFoot':'.commandline']:{height:h-bottom,top:bottom},
  '.missions:not(.folded)':{height:160,right:225},'.pLenses':{left:w-62,width:44}
 }
 const area=battleArea({querySelector:k=>rect[k]&&{getBoundingClientRect:()=>rect[k]}},w,h,phone)
 const f=fitMap(lots,w,h,phone,reachFor(144,w,h,phone),area,heading)
 if(heading!=null)assert.equal(f.angle,heading)
 const c=Math.cos(f.angle),s=Math.sin(f.angle),ct=Math.cos(f.tilt),st=Math.sin(f.tilt),scale=Math.min(w/1.26,h)/f.zoom
 for(const {x,z,r,h:height,lift=0} of lots){
  const px=w/2+((x-f.x)*c-(z-f.z)*s)*scale
  const py=h/2+(((x-f.x)*s+(z-f.z)*c)*st-lift*ct)*scale
  assert.ok(px-r*scale>=area.left&&px+r*scale<=w-area.right,'side controls at '+w+' × '+h)
  assert.ok(py-(r*st+height*ct)*scale>=top&&py+r*st*scale<=bottom,'HUD at '+w+' × '+h)
 }
 return scale
}

test('Both edges of a fortified settlement fit around the command bar at each resolution',()=>{
 const lots=[]
 for(const k of [-1,1])for(const j of [-1,1])for(const [x,z] of [[20,12],[12,20],[17.5,17.5]]){
  lots.push({x:k*x,z:j*z,r:3.54,h:6.2,lift:j*.35})
 }
 for(const size of sizes){
  const scale=check(lots,size,null)
  assert.ok(scale>3.9,'walls and units remain legible on a compact screen')
 }
})

test('Selection includes actual 3D watchtower roofs, mill sails and gates without changing their simulation footprint',()=>{
 for(const id of [8,42,46,49,52,72]){
  const i=B[id],v={kind:'b',r:footprint(i),era:4}
  const model=building(i,v.era,'France')
  model.scale.multiplyScalar(i.radius*buildingScale(i))
  const bounds=new Box3().setFromObject(model)
  const {h,r}=cameraExtent(i,v,v.r*1.35)
  assert.ok(bounds.max.y<=h&&bounds.min.x>=-r-.3&&bounds.max.x<=r+.3,i.n)
  assert.equal(v.r,footprint(i))
  for(const size of sizes)check([{x:30,z:97,h,r,lift:1.75}],size,.54)
 }
 assert.equal(footprint(B[8]),2.46)
 assert.ok(cameraExtent(B[45],{kind:'b',r:2.3,span:9},4.25).r>=4.5)
})

test('Unit framing accounts for ship length, troops on a wall and props at different elevations',()=>{
 const ship=items.find(i=>i.n==='Frigate'),boat={kind:'u',r:ship.radius}
 const extent=cameraExtent(ship,boat,unitHeight(ship,boat))
 assert.ok(extent.r>=4&&extent.r>boat.r)
 const scout={x:22,z:24,lift:3.25,...cameraExtent(items[49],{kind:'u',r:.46},1.6)}
 const tree={x:15,z:16,lift:-.6,...cameraExtent(null,{kind:'node',type:'wood',r:1.2},3.4)}
 assert.ok(tree.h>=4.8)
 for(const size of sizes){
  check([{x:28,z:22,...extent},scout,tree],size,0)
  assert.ok(check([scout],size,-.68)>25)
 }
})

test('Right-hand tower pennants stay in frame with and without rooftop weapons',()=>{
 for(const id of [42,46,49])for(const nation of ['France','Egypt'])for(const armed of [false,true]){
  const i=B[id],v={kind:'b',r:footprint(i),era:4,emplacement:armed?'ballista':null}
  const model=building(i,v.era,nation,undefined,0,'','',0,'',armed)
  try{
   model.scale.multiplyScalar(i.radius*buildingScale(i))
   if(model.userData.gunDeck)model.scale.y=model.userData.gunDeck
   const {h,r}=cameraExtent(i,v,3)
   for(let j=0;j<8;j++){
    model.rotation.y=j*Math.PI/4
    const box=new Box3().setFromObject(model,true)
    assert.ok(box.max.y<=h&&box.min.x>=-r&&box.max.x<=r,[i.n,nation,j,armed].join(' '))
   }
  }finally{model.userData.dispose()}
 }
})
