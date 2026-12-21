// Run with node --test tests/lot-sizes.cjs after npm ci.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:`
  export {items,isBuild,B} from './world.js'
  export {isFort} from './walls.js'
  export {lotSize} from './lot-sizes.js'
  export {buildingScale} from './scale.js'
  export {building} from './buildings.js'
  export {sites} from './vikingMuster.js'
  export {districtStyle} from './burgh.js'
  export {westernPlans,westernPlan,westernArt} from './west.js'
  export {byzantineKey} from './byzantineStyle.js'
  export {Box3} from 'three'
 `},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {items,isBuild,isFort,B,lotSize,buildingScale,building,sites,districtStyle,Box3}=mod.exports
const buildings=items.filter(i=>isBuild(i)&&!isFort(i))

test('Whole-metre plots cover the construction roster, excluding walls and gallery-only names',()=>{
 for(const item of items){
   const lot=lotSize(item)
   if(!isBuild(item)||isFort(item)){
     assert.equal(lot,null,item.n)
     continue
   }
   assert.ok(lot,item.n)
   assert.ok(Number.isInteger(lot.w)&&Number.isInteger(lot.d)&&lot.w>=3&&lot.d>=3,item.n)
   assert.ok(lot.scale>=.75&&lot.scale<=1,item.n)
   assert.deepEqual(lotSize({...item}),lot)
 }
 for(const [id,w,d] of [[0,10,10],[1,5,5],[7,6,6],[8,8,5],[26,7,6]]){
   const lot=lotSize(B[id])
   assert.deepEqual([lot.w,lot.d],[w,d],B[id].n)
 }
 for(const item of buildings.filter(i=>i.s==='castles')){
   const {w,d}=lotSize(item)
   assert.ok(w>=12&&w<=15&&d>=12&&d<=15,item.n)
 }
})

// Measure the game model from its placement pivot. A centred width from
// bounding-box size alone would miss porches and projecting drawbridges.
// Loose cloth, particles, light halos and the mobile farmer can overhang.
const loose=new Set(['smoke','flag','swarm','embers','fire','smithSparks','farmer'])
function fits(item,era=item.req,nation='France',seat=0,style='',attachment='',stones=0,crop=''){
 const {w,d,scale}=lotSize(item)
 const model=building(item,era,nation,undefined,seat,style,attachment,stones,crop)
 model.scale.multiplyScalar(item.radius*buildingScale(item)*scale)
 model.updateMatrixWorld(true)
 const bounds=new Box3()
 for(const m of model.children){
   if(loose.has(m.name)||m.isSprite)continue
   bounds.expandByObject(m,true)
   if(m.name==='mill'){
     // Check the entire swept disc, including between sampled poses.
     const p=m.geometry.getAttribute('position')
     for(let j=0;j<p.count;j++){
       const reach=(Math.abs(m.position.x)+Math.hypot(p.getX(j),p.getY(j)))*model.scale.x
       assert.ok(reach<=w/2,'Mill sails leave the plot')
     }
   }
 }
 const X=Math.max(-bounds.min.x,bounds.max.x)*2,Z=Math.max(-bounds.min.z,bounds.max.z)*2
 model.userData.dispose()
 assert.ok(X>0&&Z>0&&X<=w&&Z<=d,
   [item.n,era,nation,seat,style,attachment,crop].join(' ')+' needs '+X+' × '+Z+' m in '+w+' × '+d+' m')
}

test('Finished buildings and all historical fortification plans fit their local lot',()=>{
 for(const i of buildings)fits(i,i.req,i.s==='ubuild'?i.k:'France')
})

test('Crop, ruler, architecture and attached workshops retain clearance',()=>{
 fits(B[7],1,'France',0,'','',0,'potato')
 for(const era of [1,2,4,8]){
   fits(B[0],era,'France',1)
   fits(B[0],era,'India',2)
   fits(B[0],era,'Vikings',2,'','',7)
   fits(B[0],era,'France',1,'byzantine')
   fits(B[26],era,'France',0,'barracks')
   fits(B[26],era,'India')
   fits(B[7],era)
   fits(B[1],era,'India')
 }
 for(const {item,key,req} of sites){
   for(const addition of key==='hall'?['','bees','loom','smith','farm']:['']){
     fits(item,req,'Vikings',0,'viking-'+key,addition)
   }
 }
})

test('Borough façades and gated yards fit even before the town scale is applied',()=>{
 for(const item of B)for(const timber of [true,false]){
   const count=item===B[1]?6:item===B[7]?2:1
   for(let plot=0;plot<count;plot++){
     const style=districtStyle({town:true,timber,plot,vineyard:plot===1,cityMedic:item===B[34]},item)
     if(style)fits(item,item.req,'France',0,style)
   }
 }
})

test('Ukrainian homes, courts, workshops and landmarks fit from the first era through modernization',()=>{
 for(const j of [0,1,3,4,8,26,31,35]){
  for(const era of [1,4,5,6,7,8])fits(B[j],era,'Ukraine',j===0?2:0)
 }
 for(const i of buildings.filter(i=>i.ukraineKey))fits(i,8,'Ukraine')
})

test('French, English and Austrian construction and upgrades use the same lots in both architecture modes',()=>{
 const {westernPlans,westernPlan,westernArt,byzantineKey}=mod.exports
 assert.equal(westernPlans.length,9)
 const seen=new Set()
 for(const plan of westernPlans){
  const {def,nation}=plan
  assert.equal(westernPlan(def,nation),plan)
  for(const architecture of ['byzantine','classic']){
   assert.equal(byzantineKey({architecture},{nation},def),'')
  }
  assert.equal(westernArt(plan,3),westernArt(plan,1))
  assert.equal(westernArt(plan,8),westernArt(plan,4))
  for(const era of [1,4])seen.add(westernArt(plan,era))
  for(const era of [1,2,3,4,5,6,7,8])fits(def,era,nation)
 }
 assert.equal(seen.size,18)
 assert.equal(westernPlan(B[26],'Ukraine'),undefined)
 assert.equal(byzantineKey({architecture:'byzantine'},{nation:'Rome'},B[26]),'barracks')
 assert.equal(byzantineKey({architecture:'byzantine'},{nation:'England'},B[0]),'byzantine')
})
