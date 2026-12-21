const {test}=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {outputFiles}=require('esbuild').buildSync({
 stdin:{resolveDir:path.resolve(__dirname,'..'),contents:[
  'sim','world','hero-actions','talents','treasure','stones','ranged'
 ].map(name=>'export * from "./'+name+'.js"').join('\n')},
 bundle:true,platform:'node',format:'cjs',write:false
})
const mod={exports:{}}
Function('module','require',outputFiles[0].text)(mod,require)
const {start,step,saveData,attach,B,build,recallHero,roster,learn,assignSkill,mint,
 heroActions,launchHeroAction,warcry,rangedSkill}=mod.exports
const initial=saveData(start({mapScale:1,seed:574,defences:'none',realm:'city',front:0,nation:'France',rival:'Egypt',
 foes:1,era:2,biome:'valley',level:1,mode:'conquest',volcanoCount:0,vikingCount:0}))
const fixture=()=>attach(JSON.parse(initial))
const rows=s=>heroActions(s,s.players[0])
const hero=(s,n)=>s.index.get(s.heroIds[n])
const cast=(s,n,key='signature')=>launchHeroAction(s,s.players[0],n,key)
const action=(s,n,key='signature')=>rows(s)[n].actions.find(a=>a.key===key)

test('Four hero slots are read-only and report real signature effects and cooldowns across saves',()=>{
 const s=fixture(),before=saveData(s),list=rows(s)
 assert.equal(saveData(s),before)
 assert.deepEqual(list.map(r=>r.name),['Aveline','Ostap','Mira','Dorian'])
 assert.deepEqual(list.map(r=>r.actions[0].name),['Rally','Bulwark','Volley','Dawn Guard'])
 assert.deepEqual(list.map(r=>r.available),[true,true,true,false])
 assert.equal(list[3].id,0)
 assert.match(list[3].reason,/Recruit/)
 assert.equal(cast(s,3).ok,false)
 for(const [slot,field,duration] of [[0,'valor',15],[1,'ward',12]]){
  assert.equal(action(s,slot).active,false)
  assert.equal(cast(s,slot).ok,true)
  assert.equal(hero(s,2)[field],s.time+duration)
  assert.equal(action(s,slot).wait,roster[slot].cooldown)
  assert.equal(action(s,slot).active,true)
  assert.equal(action(s,slot).disabled,true)
  assert.equal(cast(s,slot).ok,false)
 }
 const saved=attach(JSON.parse(saveData(s)))
 assert.deepEqual(rows(saved),rows(s))
 saved.time+=15
 assert.equal(action(saved,0).active,false)
 assert.equal(action(saved,0).wait,30)
 saved.time+=30
 assert.equal(cast(saved,0).ok,true)
})

test('Mira can activate her current ranged drill independently from a valid Volley',()=>{
 const s=fixture(),u=hero(s,2)
 const drill=rangedSkill(roster[2],u),key='ranged'+drill.era
 assert.equal(action(s,2,key).name,drill.name)
 assert.equal(cast(s,2,key).ok,true)
 assert.equal(action(s,2,key).active,true)
 assert.equal(action(s,2,key).wait,drill.cd)
 assert.equal(cast(s,2,key).ok,false)
 assert.equal(cast(s,2).ok,false)
 assert.match(action(s,2).reason,/16 m/)
 const foe=s.things.find(v=>v.team===1&&v.kind==='u'&&!v.hero&&!v.post&&v.atk>0)
 Object.assign(u,{x:126,z:15})
 Object.assign(foe,{x:u.x,z:u.z+16,hidden:true})
 assert.equal(cast(s,2).ok,false)
 assert.match(warcry(s,u),/16 m/)
 Object.assign(foe,{hidden:false,embarked:5})
 assert.equal(cast(s,2).ok,false)
 foe.embarked=0
 assert.equal(action(s,2).disabled,false)
 foe.z-=4 // Keep the moving target in reach through the draw.
 assert.equal(cast(s,2).ok,true)
 assert.deepEqual(u.volleyTargets,[foe.id])
 assert.equal(action(s,2).active,true)
 for(let n=0;n<10&&u.volleyTargets;n++)step(s)
 assert.ok(s.fx.some(a=>a.hero&&a.pending&&a.source===u.id))
 assert.equal(action(s,2).active,true)
 for(let n=0;n<12;n++)step(s)
 assert.equal(action(s,2).active,false)
 s.time+=drill.cd
 u.era=drill.era+1
 assert.equal(cast(s,2,key).ok,false)
 assert.equal(cast(s,2,'ranged'+u.era).ok,true)
})

test('A Volley drops targets lost during the draw or while an arrow is airborne',()=>{
 const s=fixture(),u=hero(s,2)
 const [a,b]=s.things.filter(v=>v.team===1&&v.kind==='u'&&!v.post&&v.atk>0)
 Object.assign(u,{x:126,z:15})
 Object.assign(a,{x:124,z:25})
 Object.assign(b,{x:128,z:25})
 assert.equal(cast(s,2).ok,true)
 assert.deepEqual(new Set(u.volleyTargets),new Set([a.id,b.id]))
 a.hidden=true
 for(let n=0;n<10&&u.volleyTargets;n++)step(s)
 const arrows=s.fx.filter(v=>v.hero&&v.pending&&v.source===u.id)
 assert.deepEqual(arrows.map(v=>v.end),[b.id])
 const hp=b.hp
 b.embarked=7
 step(s)
 assert.equal(arrows[0].pending,false)
 assert.equal(b.hp,hp)
})

test('Dorian appears after recruitment and heals allies through Dawn Guard',()=>{
 const s=fixture(),p=s.players[0],hall=build(s,p,B[65],13.6,104)
 for(let n=0;hall.site&&n<400;n++)step(s)
 assert.ok(hall.hp>0&&!hall.site)
 p.stock.gold=9000
 assert.equal(recallHero(s,p,hall,3),undefined)
 const u=hero(s,3),ally=hero(s,1)
 Object.assign(ally,{x:u.x+1,z:u.z,hp:1})
 assert.equal(rows(s)[3].id,u.id)
 assert.equal(cast(s,3).ok,true)
 assert.equal(ally.hp,1+Math.ceil(ally.max*.25))
 assert.equal(ally.dawnUntil,s.time+12)
 assert.equal(action(s,3).active,true)
 assert.equal(action(s,3).wait,60)
 u.hp=0
 assert.match(rows(s)[3].reason,/Fallen/)
 assert.equal(cast(s,3).ok,false)
})

test('Equipped skills and carried stone powers respect equipment changes and shared recharge',()=>{
 const s=fixture(),u=hero(s,2)
 u.packXP=180
 for(const key of ['edge','fury','wall','bastion','trail','wind'])assert.equal(learn(u,key),'')
 assert.equal(assignSkill(u,'bastion'),'')
 assert.equal(cast(s,2,'talentfury').ok,false)
 assert.equal(cast(s,2,'talentbastion').ok,true)
 assert.equal(u.skillCast,'bastion')
 assert.equal(action(s,2,'talentbastion').active,true)
 assert.equal(assignSkill(u,'wind'),'')
 assert.equal(action(s,2,'talentwind').active,false)
 assert.equal(cast(s,2,'talentwind').ok,false)
 s.time+=40
 assert.equal(cast(s,2,'talentwind').ok,true)
 const red=mint(s,'immortal',3),blue=mint(s,'immortalFrost',3),rose=mint(s,'immortalRose',3)
 u.bag=[red,blue,rose]
 assert.equal(rows(s)[2].actions.length,6)
 assert.ok(rows(s)[2].actions.every(a=>a.icon&&!a.key.includes('-')&&typeof a.info==='string'))
 assert.equal(cast(s,2,'stone'+rose.id).ok,false)
 assert.equal(cast(s,2,'stone'+red.id).ok,true)
 assert.equal(action(s,2,'stone'+red.id).active,true)
 assert.equal(action(s,2,'stone'+blue.id).wait,60)
 assert.equal(cast(s,2,'stone'+blue.id).ok,false)
 s.time+=60
 u.bag.splice(1,1)
 assert.equal(cast(s,2,'stone'+blue.id).ok,false)
 u.hp=1
 assert.equal(cast(s,2,'stone'+rose.id).ok,true)
 assert.equal(u.hp,1+Math.ceil(u.max*.35))
})

test('Launch rejects stale, busy or enemy slots and match-ending commands without consuming a skill',()=>{
 const s=fixture(),p=s.players[0],u=hero(s,0)
 for(const k of [-1,4,0.5,'0','constructor'])assert.equal(cast(s,k).ok,false)
 assert.equal(cast(s,0,'constructor').ok,false)
 assert.equal(launchHeroAction(s,s.players[1],0,'signature').ok,false)
 for(const [obj,key,value] of [[s,'result','won'],[p,'dead',true],[p,'split',['a','b']],
  [s.heroIds,0,s.heroIds[1]],[s.heroIds,0,s.players[1].heroIds[0]],[u,'team',1],[u,'dead',true],
  [u,'hidden',true],[u,'embarked',4],[u,'up',1],[u,'occupation',1],[u,'post',2],[u,'fall',2]]){
  const before=obj[key]
  obj[key]=value
  assert.equal(action(s,0).disabled,true,key)
  assert.equal(cast(s,0).ok,false,key)
  obj[key]=before
 }
 assert.equal(action(s,0).wait,0)
 u.post=2;u.phase='watch'
 assert.equal(cast(s,0).ok,true)
})
