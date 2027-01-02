import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {gunPlay,kicks,spring} from '../src/gunPlay.js'
import {makeHands} from '../src/hands.js'
import {acts,poses} from '../src/gunPoses.js'
import {firearm} from '../src/firearms.js'
import {foreEnd} from '../src/webgpu/flintlock.js'
import cast from '../src/gunCast.js'
import {recipes} from '../shared/workshop.js'
import {guns,loadTime,opening} from '../shared/arms.js'

// Somebody with a gun and nobody at the other end of the line but the test.
function shooter(k,loaded=guns[k].holds,more={}){
 const sent=[],heard=[],g={clock:100,mode:'play',w:{time:50},p:{tool:k,gear:{[k]:true},goods:{ammo:20},loaded:{[k]:loaded},...more},
  sound:{emit:n=>heard.push(n)},day:.5,gold:.2}
 const s=g.gun=gunPlay(g,{send:(type,m)=>sent.push(m),aim(){}})
 const run=t=>{for(let i=0;i<Math.round(t*60);i++){g.clock+=1/60;g.w.time+=1/60;s.update(1/60)}}
 run(.5);return {g,s,sent,heard,run}
}
test('the shot is there on the frame of the trigger, counts at once and is never counted twice',()=>{
 for(const [k,gun] of Object.entries(guns)){
  const {g,s,sent,heard,run}=shooter(k),at=g.clock
  assert.equal(s.trigger(),true,k)
  assert.equal(s.fired,at);assert.deepEqual(heard,[gun.sound]);assert.equal(sent[0].move,'attack')
  assert.equal(s.left(),gun.holds-1);assert.ok(s.gun.v>0)
  // News of it: the lake has struck the round off and says which shot that was.
  g.p.loaded={[k]:gun.holds-1};g.p.shot=sent[0].shot
  assert.equal(s.left(),gun.holds-1)
  run(.6);assert.ok(Math.abs(s.gun.x)<.05,'the gun is back in its place')
  if(gun.holds>1){assert.ok(s.trigger());assert.ok(sent[1].shot>sent[0].shot);assert.notEqual(sent[1].seed,sent[0].seed)}
 }
})
test('a shot the lake did not count comes back into the gun',()=>{
 const {s,run}=shooter('pistol');s.trigger();assert.equal(s.left(),5);run(1.5);assert.equal(s.left(),6)
})
test('a press a moment too soon is kept, a press long before is not',()=>{
 const {g,s,sent,run}=shooter('pistol'),shots=()=>sent.filter(m=>m.move==='attack').length
 s.trigger();run(guns.pistol.delay-.1);assert.equal(s.trigger(),false);assert.equal(shots(),1);run(.15);assert.equal(shots(),2)
 run(.02);assert.equal(s.trigger(),false);run(.5);assert.equal(shots(),2)
 g.mode='menu'
})
test('an empty gun starts to load at the trigger, and a round in the barrel ends the loading',()=>{
 for(const k in guns){const {s,sent}=shooter(k,0);assert.equal(s.trigger(),false);assert.equal(sent.at(-1).move,'reload',k);assert.ok(s.load&&s.load.T<=2.5)}
 const {g,s,sent,run}=shooter('repeater',3)
 assert.ok(s.reload());g.p.reload={k:'repeater',start:g.w.time,end:g.w.time+loadTime('repeater')};run(.4)
 assert.ok(s.load.t>.3&&s.load.i===0)
 g.p.loaded={repeater:4};g.p.reload={k:'repeater',start:g.p.reload.end,end:g.p.reload.end+guns.repeater.reload,on:true};run(.4)
 assert.equal(s.load.i,1)
 assert.ok(s.trigger());assert.equal(s.load,null);run(.1);assert.equal(s.load,null,'old news does not start it again');assert.equal(sent.at(-1).move,'attack')
})
test('with nothing to load it clicks, and says so once',()=>{
 const {s,heard,sent,run}=shooter('musket',0,{goods:{}});s.trigger();s.trigger();assert.deepEqual(heard,['gun-dry']);assert.equal(s.load,null);run(.5);assert.ok(sent.every(m=>m.move==='reload'))
})
test('a gun does not get in the way of legs',()=>{
 // Jumping, running and stepping aside are decided without a look at what is in the hands.
 const code=readFileSync(new URL('../src/crossing.js',import.meta.url),'utf8'),a=code.indexOf('const press=input.jump'),b=code.indexOf('leapUp(q,dt,sprung)')
 assert.ok(a>0&&b>a);assert.doesNotMatch(code.slice(a,b),/tool|gun|reload|\.aim|loaded/i)
})
test('both hands, every piece and the sights keep their place through hip, aim, shot and loading',()=>{
 for(const [k,gun] of Object.entries(guns)){
  const hands=makeHands(),{g,s,run}=shooter(k),step=(t,see=()=>{})=>{for(let i=0;i<Math.round(t*60);i++){run(1/60);hands.update(1/60,g.clock,k,0,0,16/9,g);hands.scene.updateMatrixWorld(true);see()}}
  const sound=()=>hands.scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),k+' '+o.name))
  step(.6,sound)
  const view=hands.guns
  assert.ok(view.mount.position.x>.5,'at the hip it is out of the middle');assert.ok(view.hands[0].root.visible&&view.hands[1].root.visible===(k!=='pistol'),'two hands on a long gun, one on a pistol')
  g.aim=true;step(.9,sound)
  // The rear sight and the front one both lie on the middle of the screen.
  for(const p of ['rear','front']){
   const v=view.gun.points[p].clone().applyMatrix4(view.gun.group.matrixWorld).project(hands.camera)
   assert.ok(Math.hypot(v.x,v.y)<.02,k+' '+p+' '+v.x.toFixed(3)+' '+v.y.toFixed(3))
  }
  s.trigger();let high=0;step(.12,()=>{sound();high=Math.max(high,s.gun.x)});assert.ok(high>.5,k+' kicks');g.aim=false;step(1)
  g.p.loaded={[k]:0};g.p.shot=Infinity;s.reload();const T=loadTime(k);g.p.reload={k,start:g.w.time,end:g.w.time+T}
  // Loading moves hands and pieces, and nothing comes closer than the lens allows.
  const first=view.hands.map(h=>h.p.clone());let far=0
  step(T-.03,()=>{sound();far=Math.max(far,...view.hands.map((h,i)=>h.p.distanceTo(first[i])))
   for(const h of view.hands)assert.ok(h.p.length()>1.7,k+' hand in the eye '+h.p.length())})
  assert.ok(far>1.4,k+' '+far)
  g.p.reload=null;g.p.loaded={[k]:gun.holds};s.load=null;step(.8)
  for(const [i,h] of view.hands.entries())assert.ok(h.p.distanceTo(first[i])<.25,k+' both hands go back')
 }
})
test('every way of loading fits in the time it takes and ends where it began',()=>{
 for(const [k,a] of Object.entries(acts)){
  // The lever rifle keeps its place from one round to the next.
  const T=guns[k].reload,holds=guns[k].each?[a.right]:[a.stage,a.right,a.left]
  for(const list of holds){assert.ok(list.every((q,i)=>!i||q[0]>=list[i-1][0]),k);assert.ok(list.at(-1)[0]<=T+.01,k)}
  for(const [when,name] of a.say){assert.ok(when<=T+.01);assert.match(name,/^gun-/)}
  assert.ok(poses[k].hip&&poses[k].aim&&kicks[k])
 }
 assert.ok(opening<.4)
})
test('every gun has a full model, a light one for a distance, its files, a picture and the right availability',()=>{
 for(const k in guns){
  const near=firearm(k),far=firearm(k,{far:true})
  for(const o of [near,far])for(const p of ['muzzle','rear','front','fore'])assert.ok(o.points[p],k+' '+p)
  assert.ok(near.parts.trigger&&Object.keys(near.parts).length>=5,k);assert.ok(near.length>.25&&near.length<1.7)
  let a=0,b=0
  const converted=k==='pistol'||k==='scatter'
  const stock=cast[k].parts,lock=cast.musket.parts
  const assets=converted?[stock.body,stock.trigger,lock.cock,lock.frizzen,lock.charge]:Object.values(stock)
  for(const part of assets){a+=part.near[1]/3;b+=part.far[1]/3}
  for(const file of ['.bin','.c.ktx2','.n.ktx2','.m.ktx2'])assert.ok(existsSync('public/guns/'+k+file),k+file)
  if(converted||k==='musket'){
   assert.ok(near.parts.cock&&near.parts.frizzen&&near.parts.charge)
   assert.ok(!near.parts.cylinder&&!near.parts.barrels)
   assert.equal(near.parts.cock.children[0].geometry,firearm('musket').parts.cock.children[0].geometry)
  }
  const original=near.parts.body.children[0].material
  const round=new Map([near,far].map(m=>[m,m.parts.body.children[0].geometry]))
  for(const model of [near,far])for(const t of [1,6,8,10,13,15]){
   model.group.fitTier(t)
   assert.equal(model.parts.body.children[0].geometry===round.get(model),!(converted&&t===13))
   const wood=model.parts.body.children[0].material
   assert.deepEqual(wood.defines,original.defines)
   assert.equal(wood.map,original.map)
   assert.equal(wood.normalMap,original.normalMap)
   assert.equal(wood.metalnessMap,original.metalnessMap)
   assert.equal(wood.kw,original.kw)
   assert.equal(wood===original,t===8)
   assert.ok(wood.userData.timber.isColor)
   if(!converted&&k!=='musket')continue
   const added=model.group.children.find(m=>m.isMesh)
   for(const attr of Object.values(added.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
   assert.equal(added.material.kw.key,'armour')
   const woodFaces=converted?foreEnd(k,t===13?8:model===near?20:10).index.count/3:0
   assert.ok(added.geometry.index.count/3+woodFaces<(model===near?4500:2400))
  }
  assert.ok(a>3000&&a<=25000,k+' '+a);assert.ok(b<4600,k+' '+b)
  assert.ok(existsSync('public/art/gear/'+k+'.webp'),k)
  assert.equal(!!recipes[k],!['rifle','repeater'].includes(k),k)
 }
})
test('the fore-end follows the bore at the grain scale of the carved stock',()=>{
 // Grain vectors and pixels per cm measured on the two baked stock charts.
 for(const [k,u,v,scale] of [['pistol',.835,.55,50],['scatter',.058,.998,11.5]]){
  for(const n of [20,10,8]){
   const {position:p,uv}=foreEnd(k,n).attributes
   // Follow the same side of the stock to the nose. A reflected stretch
   // can change direction along the grain but never across it.
   let length=0
   for(let i=1+Math.floor(n/4);i+n<p.count&&p.getZ(i+n)<p.getZ(i);i+=n){
    const dx=2048*(uv.getX(i+n)-uv.getX(i)),dy=2048*(uv.getY(i+n)-uv.getY(i))
    const cm=100*(p.getZ(i)-p.getZ(i+n))
    length+=cm
    assert.ok(Math.abs(Math.abs(u*dx+v*dy)-cm*scale)<.2,k)
    assert.ok(Math.abs(u*dy-v*dx-100*(p.getY(i+n)-p.getY(i))*scale)<.2,k)
   }
   assert.ok(length>(k==='pistol'?24:52),k)
  }
 }
})
test('a spring comes back without swinging past',()=>{
 const s=spring();s.hit(1,12);let top=0,low=0;for(let i=0;i<120;i++){const x=s.step(1/60,12);top=Math.max(top,x);low=Math.min(low,x)}
 assert.ok(top>.7&&top<1.05);assert.ok(low>-.02);assert.equal(s.x,0)
})

test('gun parts, ammo explain in plain words what they are for, what guns they fit, and where to use them',async()=>{
 const {gunGoodsDesc}=await import('../shared/arms.js')
 assert.ok(gunGoodsDesc,'expected gunGoodsDesc export')
 for(const k of ['gunparts','ammo']){
  const text=gunGoodsDesc[k]||''
  assert.match(text,/musket|pistol|blunderbuss|rifle/i,k+' names firearms')
  assert.match(text,/gunsmith/i,k+' names where to do it')
 }
 assert.match(gunGoodsDesc.gunparts,/bench/i)
 assert.match(gunGoodsDesc.gunparts,/Tern Brasscap.*Narrow Port/i)
 assert.match(gunGoodsDesc.ammo,/one round of ammo per shot/i)
})
