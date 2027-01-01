const test=require('node:test'),assert=require('node:assert/strict')
const {adaptiveScale,mobileRatio,frameGoal}=require('../mobile-render.js')
const {rearStrike}=require('../flank.js')
test('Adaptive lowers resolution under sustained pressure, recovers slowly and ignores suspension',()=>{
 const sample=adaptiveScale()
 let t=1,s=sample(t,17)
 const run=(n,dt)=>{while(n--)s=sample(t+=dt,17)}
 run(40,40);assert.equal(s,.9)
 run(1,5000);assert.equal(s,.9)
 run(100,17);assert.equal(s,.9)
 run(200,17);assert.ok(s>.9)
 run(600,50);assert.equal(s,.6)
})
test('Wide phones and tablets respect pixel budgets and frame targets',()=>{
 for(const [mode,cap] of [['sharp',3200000],['adaptive',2100000],['battery',950000]]){
  for(const [w,h] of [[915,412],[2048,1536],[412,915]]){
   const r=mobileRatio(w,h,4,mode)
   assert.ok(r*r*w*h<=cap+1&&r*Math.max(w,h)<=3073)
  }
 }
 assert.equal(frameGoal({quality:'low'}),30)
 assert.equal(frameGoal({frameRate:'60',quality:'low'}),60)
})
test('Rear cone follows target heading, excludes sides, wall positions and legacy angles',()=>{
 const a={x:0,z:-2,team:0},v={x:0,z:0,angle:0,team:1}
 assert.equal(rearStrike(a,v),true)
 for(const angle of [Math.PI,Math.PI/2,undefined])assert.equal(rearStrike(a,{...v,angle}),false)
 assert.equal(rearStrike(a,{...v,post:10}),false)
 assert.equal(rearStrike({...a,x:-2,z:0},{...v,angle:Math.PI/2}),true)
})
