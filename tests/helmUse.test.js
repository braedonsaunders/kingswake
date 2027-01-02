import assert from 'node:assert/strict'
import {test} from 'node:test'
import {PerspectiveCamera} from 'three'
import {loadAtlas} from '../server/atlas.js'
import {helmPrompt,looking,combatWatch,bendHint,passageHints} from '../src/helmUse.js'
import {galleyInView} from '../src/helmUse.js'

const s={x:0,z:0,yaw:0,speed:1}
const camera=new PerspectiveCamera(65,16/9,.1,500)
camera.position.set(0,8,24);camera.lookAt(0,1,-12);camera.updateMatrixWorld()
const chart={height:()=>-3,water:()=>true}
const at=(z,x=0)=>({x,z:-z,id:1,name:'The Otter',hp:10,rig:0,hull:'swift'})
const prompt=(o={})=>helmPrompt({g:{w:{time:100}},s,chart,camera,yaw:0,captain:true,...o})
test('the ship, chase camera and a headland all matter when looking at a target',()=>{
 const rank=looking(s,camera,chart,0)
 assert(Number.isFinite(rank(at(32),36)))
 assert.equal(rank(at(-4),36),Infinity)
 assert.equal(rank(at(40),36),Infinity)
 assert.equal(rank(at(20,25),36),Infinity)
 const rock=looking(s,camera,{height:(x,z)=>z<-9&&z>-14?6:-2},0)
 assert.equal(rock(at(30),36),Infinity)
 const lens=camera.clone();lens.zoom=8;lens.updateProjectionMatrix()
 assert.equal(looking(s,lens,chart,0)(at(31,13),36),Infinity)
})
test('only a visible wreck, struck ship, echo or shore can take the use key',()=>{
 assert.equal(prompt({wreck:at(42)}).text,'Recover salvage · 42 m')
 assert.equal(prompt({wreck:at(43)}),undefined)
 assert.equal(prompt({beaten:at(69)}).op,'board')
 assert.equal(prompt({beaten:at(86)}).op,'near')
 assert.equal(prompt({beaten:at(129)}),undefined)
 assert.equal(prompt({port:{...at(83),own:{}}}).op,'dock')
 assert.equal(prompt({port:{...at(91),own:{}}}),undefined)
 assert.equal(prompt({port:{...at(-26),own:{}}}).op,'dock')
 for(const key of ['beaten','wreck'])assert.equal(prompt({[key]:{...at(-26),own:{}}}),undefined)
 const echo=z=>({echoes:{at:()=>({sx:0,sz:z,id:3}),verb:()=> 'Listen'}})
 assert.equal(prompt({g:echo(-35)}).op,'echo')
 assert.equal(prompt({g:echo(10)}),undefined)
 assert.equal(prompt({s:{...s,speed:17},chart:{...chart,water:(x,z)=>z>-30}}),undefined)
 assert.equal(prompt({chart:{...chart,water:(x,z)=>z>-30}}).text,'Go ashore at Sandy Island · 43 m')
 assert.equal(prompt({putting:true,chart:{...chart,water:(x,z)=>z>-30}}).text,'Going ashore at Sandy Island · 43 m')
 assert.equal(prompt({port:{x:0,z:-200,name:'Still Water'},chart:{...chart,water:(x,z)=>z>-30}}).text,'Go ashore at Still Water · 43 m')
 assert.equal(prompt({chart:{...chart,water:(x,z)=>z<1}}),undefined)
})
test('The landing beside the long pier names Corkwater even inside the Big Cut on the chart.',()=>{
 const s={x:-35162.61,z:4966.77,yaw:1.48,speed:0},u=Math.sin(s.yaw),v=-Math.cos(s.yaw)
 const camera=new PerspectiveCamera(65,16/9,.1,500)
 camera.position.set(s.x-24*u,8,s.z-24*v)
 camera.lookAt(s.x+12*u,1,s.z+12*v)
 camera.updateMatrixWorld()
 const view={s,camera,yaw:s.yaw,chart:loadAtlas()}
 assert.equal(prompt(view).text,'Go ashore at Corkwater')
 assert.equal(prompt({...view,putting:true}).text,'Going ashore at Corkwater')
})
test('a boardable ship alongside is offered and shows retry timers or lock reasons',()=>{
 const abeam=at(0,6)
 const ready=prompt({beaten:abeam})
 assert.equal(ready?.op,'board')
 const cooling=prompt({s:{...s,hooks:107.2},beaten:abeam})
 assert.equal(cooling?.op,'boardWait')
 assert.match(cooling.text,/8 s/)
 assert.match(cooling.text,/hooks/i)
 const locked=prompt({beaten:{...abeam,lock:99}})
 assert.equal(locked?.op,'boardWait')
 assert.match(locked.text,/Another crew/)
})
test('boarding a galley is close, hailing takes aim, and a horn still reaches farther',()=>{
 const ship={s:{id:'lady',name:'Lady'},at:{...at(65),yaw:0,speed:0}}
 const visible=horn=>galleyInView(s,[ship],looking(s,camera,chart,0),horn,null,10).l
 assert.equal(visible(false),ship)
 ship.at.z=-88
 assert.equal(visible(false),null)
 assert.equal(visible(true),ship)
 ship.at.z=-155
 assert.equal(visible(true),null)
 assert.equal(visible(true),null)
 ship.at.z=20
 assert.equal(visible(true),null)
 ship.at.z=-32
 assert.equal(visible(false),ship)
})

test('waiting for a berth does not invite the captain to dock again',()=>{
 const dock={near:true,port:{name:'Still Water',id:'west'},distance:22}
 assert.equal(prompt({dock}).op,'dock')
 assert.equal(prompt({dock,s:{...s,turnIn:{port:'west'}}}),undefined)
})

test('a target gets three seconds of help but another hunter can still warn of a volley',()=>{
 const watch=combatWatch(),ship={...s,id:25},e={...at(160),fit:{}},other={...at(112),id:2,chasing:25,aimAt:103}
 assert.match(watch(ship,[e],e,null,100,0,false).alert,/T to track/)
 assert.equal(watch(ship,[e],{...e},null,101,3,false).alert,'')
 assert.match(watch(ship,[e],e,e,101,4,true).alert,/RS to release/)
 assert.deepEqual(watch(ship,[e,{...other,chasing:12}],e,e,102,7,true),{brief:false,alert:''})
 assert.match(watch(ship,[e,other],e,e,102,8,true).alert,/Brace now/)
})

test('the oars lead to the range of the landing prompt, short of the inland mark',async()=>{
 const {rowCloser}=await import('../src/helmUse.js')
 const target=at(95),coast={...chart,water:(x,z)=>z>-69}
 assert.equal(rowCloser(coast,s,target),30)
 assert.equal(rowCloser(coast,{...s,z:-30},target),0)
 assert.equal(rowCloser(chart,s,target),undefined)
})
test('the next bend can lead away from the pin',()=>{
 const east={x:900,z:0}
 assert.equal(bendHint(s,[{x:-282,z:282},east]),'Bend in 400 m, southwest')
 assert.equal(bendHint(s,[east]),'')
})

test('a second pursuer prompts the pilot handover once, between volleys',()=>{
 const watch=combatWatch(),ship={id:8,pilot:true},pair=[1,2].map(id=>({id,chasing:8,hp:100}))
 const alert=(clock,pad=false)=>watch(ship,pair,null,null,100,clock,pad).alert
 pair[0].aimAt=101
 assert.match(alert(0),/Brace/)
 pair[0].aimAt=0
 assert.match(alert(1),/A or D/)
 assert.match(alert(2,true),/Move LS/)
 assert.equal(alert(5),'')
 ship.pilot=false
 assert.equal(alert(6),'')
})

test('a change of target moves the warning, and both helms can see a committed chain shot',async()=>{
 const {warningArc}=await import('../src/navyGuns.js')
 const watch=combatWatch(),a={id:1},b={id:2},e={hp:50,chasing:1,aimAt:22}
 assert.equal(warningArc(e,21,a),1)
 assert.ok(warningArc(e,21,b)<0)
 e.chainMark={id:1,x:25,z:78}
 assert.equal(warningArc(e,21,b),1)
 Object.assign(e,{hookAt:24,hooksFor:b.id,raidFit:'boarders'})
 assert.match(watch(b,[e],null,null,21,2,false).alert,/marines/)
 assert.match(watch(a,[e],null,null,21,2,false).alert,/Brace/)
})

test('a passing cutter lifts the chase view only when her sails cross the stern',async()=>{
 const {clearRigging}=await import('../src/helmUse.js')
 const cutter={x:0,z:23,yaw:0,q:{hull:'heron'},model:{root:{visible:true}}}
 const ships=new Map([[2,cutter]])
 const view=(yaw=0,id=1)=>clearRigging(ships,id,s,yaw,29,5)
 assert.ok(5+Math.tan(view())*24.33>20.8)
 assert.equal(view(Math.PI),0)
 assert.equal(view(0,2),0)
 cutter.x=10
 assert.ok(view()>0&&view()<.6)
 cutter.x=19
 assert.equal(view(),0)
 cutter.x=23;cutter.z=0;cutter.yaw=-Math.PI/2
 assert.ok(view(-Math.PI/2)>.5)
 cutter.model.root.visible=false
 assert.equal(view(-Math.PI/2),0)
})

test('a long pilot leg offers fast passage and things to do while boats pass',()=>{
 const ship={...s,pilot:true,route:[at(85),at(1500)]}
 const keys=(foes=[])=>passageHints(ship,foes)?.map(row=>row[0])
 assert.deepEqual(keys(),['N','T','Tab'])
 ship.passage=true
 assert.deepEqual(keys(),['T','Tab'])
 assert.deepEqual(keys([at(700)]),['Tab'])
 ship.route.pop()
 assert.equal(keys(),undefined)
 ship.route.push(at(1500));ship.pilot=false
 assert.equal(keys(),undefined)
})
