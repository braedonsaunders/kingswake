import test from 'node:test'
import assert from 'node:assert/strict'
import {Object3D,Vector3} from 'three'
import {makePerson} from '../src/people.js'
import {errand} from '../src/errands.js'
import {fist} from '../src/handy.js'
import {poses} from '../src/folk.js'
import {given} from '../src/throng.js'
import {single,propGeometryView,stockSample} from '../src/props.js'
import {warmLayout} from '../src/webgpu/warmLayout.js'
import {toolOf} from '../shared/settle/kit.js'
import {grips,grasped,upright} from '../src/propGrips.js'

test('the opening keeps the stock colour layout with an empty draw list',()=>{
 const sample=stockSample(),other=stockSample(),scene=new Object3D()
 warmLayout(scene,sample)
 assert.equal(sample.material,single('coil').children[0].material)
 assert.ok(sample.isBatchedMesh&&sample._colorsTexture&&sample.receiveShadow)
 assert.equal(sample.castShadow,false)
 assert.equal(sample.geometry.drawRange.count,0)
 assert.equal(other.geometry.drawRange.count,Infinity)
 sample.onBeforeRender()
 sample._updateDrawParameters()
 assert.equal(sample._mergedDrawCount,0)
 sample.onAfterRender({late:{on:true}},scene,{})
 assert.equal(sample.visible,false)
 sample.release()
 other.release()
})

test('a batch borrows the prop buffers and keeps the bounds of its own cut',()=>{
 for(const name of ['wheelbarrow','hen','goose']){
  const cut=single(name).children[0].geometry,view=propGeometryView(cut)
  assert.equal(view.attributes.position,cut.attributes.position)
  assert.equal(view.index,cut.index)
  assert.ok(view.boundingSphere?.equals(cut.boundingSphere),name)
  view.boundingSphere.radius=0
  view.setDrawRange(0,0)
  assert.ok(cut.boundingSphere.radius>0)
  assert.ok(cut.drawRange.count>0)
 }
})

// Work in the actor's frame. Faces look along -Z. The player's own left
// is also -X, even though that hand appears on the right from the front.
function worker(as){
 const p=makePerson('settler',as),action=errand(p.group)
 return (name,clip,t)=>{
  p.update(t,0,0,false,{id:1},t)
  action.do(clip,1,t,{since:t})
  p.group.updateMatrixWorld(true)
  const on=['hand1','hand-1','chest'][grips[name].on||0]
  const m=p.bones[on].matrixWorld.clone().multiply(grasped(name))
  const point=(...v)=>new Vector3(...v).applyMatrix4(m)
  const axis=(...v)=>new Vector3(...v).transformDirection(m)
  const hand=f=>new Vector3(0,-.085,0).applyMatrix4(p.bones['hand'+f].matrixWorld)
  return {axis,point,hand}
 }
}

for(const as of ['docker','deckhand','lad','lass']){
 test(as+' strikes with the edge of the axe',()=>{
  const pose=worker(as)
  for(const t of [.88,.91,1,1.1]){
   const {axis,point,hand}=pose('axe','chop',t)
   assert.ok(axis(0,0,1).y<-.75)
   assert.ok(axis(0,1,0).z<-.8)
   assert.ok(point(0,.4,-.06).distanceTo(hand(1))<.01)
  }
 })
 test(as+' pushes the saw away with the teeth underneath',()=>{
  const pose=worker(as)
  for(let i=0;i<24;i++){
   const {axis}=pose('saw','saw',i*.1)
   assert.ok(axis(0,0,1).z<-.94)
   assert.ok(axis(0,-1,0).y<-.94)
  }
 })
 test(as+' holds the lute by the neck and strums the outside',()=>{
  const pose=worker(as)
  for(let i=0;i<34;i++){
   const {axis,point,hand}=pose('lute','lute',i*.1)
   assert.ok(axis(0,0,1).z<-.95)
   assert.ok(axis(0,1,0).x<-.75)
   assert.ok(hand(-1).distanceTo(point(0,.55,.105))<.075)
   assert.ok(hand(1).distanceTo(point(0,.168,.134))<.08)
  }
 })
}

// These matrices drive both the instanced mesh and the near actor.
// Pin the model axes here, separately from the rotations that mount them.
test('the face leads the hammer, the mallet hits the iron, and the pan stays level',()=>{
 const pose=worker('docker')
 assert.ok(pose('hammer','hammer',.05).axis(-1,0,0).y<-.96)
 assert.ok(pose('pick','chop',1).axis(1,0,0).y<-.9)
 const head=pose('mallet','caulk',.35).point(.098,.26,0)
 const butt=pose('caulker','caulk',.35).point(0,0,0)
 assert.ok(head.distanceTo(butt)<.025)
 for(let i=0;i<50;i++){
  const pan=pose('pan','stir',i*.2)
  assert.ok(pan.axis(0,1,0).y>.99)
  assert.ok(pan.axis(0,0,1).z<-.8)
 }
})

test('the farm tools stay ahead of the boots, including on the return stroke',()=>{
 for(const as of ['docker','deckhand','lad','lass']){
  const pose=worker(as)
  for(const [name,clip,period] of [['spade','dig',2.3],['broom','sweep',2.167],['scythe','reap',2.1],['hoe','hoe',1.6]]){
   let ground=1
   for(let i=0;i<36;i++){
    const {axis,point}=pose(name,clip,period*i/36)
    const end=point(0,0,0)
    ground=Math.min(ground,end.y)
    assert.ok(end.z<-.3&&end.y>-.04&&axis(0,1,0).y>.6,as+' '+clip+' '+i)
    if(name==='scythe'){
     const tip=point(-.74,-.096,-.164)
     assert.ok(Math.abs(tip.y-end.y)<.02&&tip.z<-.35)
    }
   }
   assert.ok(ground<.12,name+' reaches the ground')
  }
  for(let i=0;i<26;i++){
   const fork=pose('pitchfork','brandish',i*.1)
   assert.ok(fork.axis(0,1,0).y>.9&&fork.point(0,1.92,0).z<-.5)
  }
 }
})

test('arms on the mirrored combat rig point at the target, with sights up and the axe edge down',()=>{
 for(const gun of ['musket','pistol','scatter','boardingaxe']){
  const axe=gun==='boardingaxe'
  const p=makePerson('musketeer','guard',false,axe?gun:null)
  for(let i=0;i<=(axe?15:14);i++)p.update(i*.042,0,axe&&i===15?.05:0,false,{id:1,kind:'musketeer',danger:'marksman',gun:axe?null:gun,move:axe?'cut':'shot',target:1,wind:i<15?1:0,aim:true,hp:50,swung:.6},i*.042)
  p.group.updateMatrixWorld(true)
  const m=p.group.getObjectByName(gun)
  assert.ok(m.visible)
  assert.ok(new Vector3(0,0,-1).transformDirection(m.matrixWorld).z<-.95,gun)
  assert.ok(new Vector3(0,axe?-1:1,0).transformDirection(m.matrixWorld).y>.95,gun)
 }
})

test('the fiddle strings face up, the buttons out and the ledger towards the reader',()=>{
 const pose=worker('deckhand')
 for(let i=0;i<32;i++){
  const t=i*.1,v=pose('fiddle','fiddle',t)
  assert.ok(v.axis(0,0,1).y>.9&&v.axis(0,1,0).x<-.22)
  assert.ok(v.hand(-1).distanceTo(v.point(0,.3,0))<.065)
  assert.ok(pose('fiddlebow','fiddle',t).axis(0,0,-1).x<-.87)
  assert.ok(pose('accordion','accordion',t).axis(0,0,-1).z<-.95)
  for(const clip of ['read','count','ledger']){
   const normal=pose('books',clip,t).axis(-1,0,0)
   assert.ok(normal.y>.5&&normal.z>.5)
  }
 }
})

test('the fishing tip clears the bow, the mug stands between sips and the pole stays vertical',()=>{
 const pose=worker('docker')
 for(let i=0;i<72;i++){
  const t=i*.1
  const rod=pose('rod','angle',t)
  assert.ok(rod.point(0,3.12,-.432).z<-1)
  if(t<3.6||t>6.4)assert.ok(pose('tankard','sup',t).axis(0,1,0).y>.95)
 }
 for(const name of ['bucket','lantern','handbasket','seed','lamppole','polelamp']){
  assert.ok(grips[name].hung)
  assert.ok(new Vector3(0,1,0).transformDirection(grasped(name)).y>.99999)
 }
})

test('each new hand prop needs a pose and the near and crowd grips agree',()=>{
 const uses={
  chop:'axe pick',hammer:'hammer',dig:'spade',saw:'saw',sweep:'broom',hoe:'hoe',reap:'scythe',stir:'pan',brandish:'pitchfork',
  angle:'rod',caulk:'mallet caulker',net:'netting',smoke:'pipe',pour:'pitcher',sup:'tankard',read:'books',sow:'seed',
  kindle:'lamppole polelamp',pail:'bucket handbasket lantern',idle:'trout carriedFiddle skillet bowl',tend:'plane ladle',crate:'crate',bring:'basket grain fishbasket stone1',
  bear:'hay bolts',shoulder:'sack log plank',barrow:'wheelbarrow',haul:'barrel',fiddle:'fiddle fiddlebow',accordion:'accordion',lute:'lute'
 }
 const all=Object.values(uses).join(' ').split(' ')
 assert.deepEqual(Object.keys(grips).filter(k=>!grips[k].fit).sort(),all.sort())
 assert.equal(toolOf('','peg'),null)
 const p=makePerson('settler','docker'),action=errand(p.group)
 for(const [clip,names] of Object.entries(uses))for(const name of names.split(' ')){
  const g=grips[name],slot=p.bones[['hand1','hand-1','chest'][g.on||0]]
  // Long timber uses a browser texture and ground items belong to the scene.
  const item=g.ground||name==='log'||name==='plank'?null:given(p.group,name)
  for(const t of [.1,.6,1.3,2.2]){
   p.update(t,clip==='shoulder'?.7:0,0,false,{id:1},t)
   action.do(clip,1,t,{since:t})
   p.group.updateMatrixWorld(true)
   const m=(g.ground?p.group:slot).matrixWorld.clone()
   if(g.hung)m.makeTranslation(...new Vector3(-.023,-.077,0).applyMatrix4(m))
   m.multiply(grasped(name))
   assert.ok(m.determinant()>0,name)
   if(item){
    const near=(g.hung?item.children[0]:item).matrixWorld
    assert.ok(m.elements.every((v,i)=>Math.abs(v-near.elements[i])<1e-6),name)
   }
   if(name==='ladle'){
    const spoon=new Vector3(0,0,1).transformDirection(m)
    assert.ok(spoon.y<-.75&&spoon.z<-.5)
   }else if(g.hung||['crate','bring','bear','shoulder','haul'].includes(clip))assert.ok(new Vector3(0,1,0).transformDirection(m).y>.92,name)
   if(clip==='shoulder')assert.ok(new Vector3().setFromMatrixPosition(m).y>1.28&&new Vector3(0,0,1).transformDirection(m).z>.94,name)
  }
  item?.removeFromParent()
 }
})

test('a change of hand turns the handle but leaves the rim uppermost',()=>{
 for(const left of [true,false])for(const name of Object.keys(upright)){
  const holder=fist(name,{left})
  holder.rotation.x=Math.PI/2
  holder.updateMatrixWorld(true)
  const model=holder.children[0].children[0],m=model.matrixWorld
  assert.ok(new Vector3(0,1,0).transformDirection(m).y>.999,name)
  assert.ok(model.position.x*(left?-1:1)>0,name)
 }
})

test('both canoe crews dip the blade outside the gunwale on either tack',()=>{
 const p=makePerson('settler','docker'),b=p.bones,pose=worker('docker')
 const arms={...b,armL:b.arm1,elbL:b.elbow1,handL:b.hand1,armR:b['arm-1'],elbR:b['elbow-1'],handR:b['hand-1'],
  legs:[-1,1].map(f=>['thigh','calf','foot'].map(k=>b[k+f]))}
 const paddle=new Object3D()
 for(const side of [-1,1])for(let i=0;i<36;i++){
  const t=i*.07
  p.update(t,0,0,false,{id:1},t)
  poses.paddle(arms,t,p,{side,paddle})
  const blade=new Vector3(0,-1,0).applyQuaternion(paddle.quaternion)
  assert.ok(blade.x*side>.45&&blade.y<-.7)
  const {hand}=pose('rod',side===1?'paddle':'paddler',t)
  const reach=hand(side).sub(hand(-side)).normalize()
  assert.ok(reach.x*side>.6&&reach.y<-.4)
 }
})

test('a hand stays on the sailcloth, the chain smith strikes higher and the capstan bar stays in reach',()=>{
 const palms=(as,work,clip,size=1,breadth=1)=>{
  const p=makePerson('settler',as),act=errand(p.group)
  p.group.scale.set(breadth,size,breadth)
  return t=>{
   p.update(t,0,0,false,{id:1},t)
   act.do(clip,1,t,{work,size,breadth})
   p.group.updateMatrixWorld(true)
   return [-1,1].map(f=>new Vector3(0,-.085,0).applyMatrix4(p.bones['hand'+f].matrixWorld))
  }
 }
 const mend=palms('deckhand','sail','mend'),swing=palms('smith','chain','hammer')
 const crews=[palms('sailor','winch','heave'),palms('sailor','winch','heave',.78,1.06)]
 for(let i=0;i<48;i++){
  const [right,left]=mend(i*.1)
  assert.ok(left.y>.91&&left.y<1.01&&left.z<-.54)
  assert.ok(right.y>.91&&right.y<1.29)
  for(const brace of crews)for(const hand of brace(i*.05)){
   const x=hand.z+1.66,z=hand.x+.39
   assert.ok(Math.abs(x*Math.sin(.34)-z*Math.cos(.34))<.055&&Math.abs(hand.y-1.14)<.05)
   assert.ok(Math.hypot(x,z)<1.31)
  }
 }
 const hit=swing(.05)[1]
 assert.ok(hit.y>1.16&&hit.y<1.23)
 assert.ok(swing(.46)[1].y>hit.y+.23)
})

test('the crown of the wooden lantern bail passes through the fist from front to back',()=>{
 const m=grasped('lantern')
 const at=(x,y,z)=>new Vector3(x,y,z).applyMatrix4(m)
 assert.ok(at(.003,.526,-.013).length()<.004)
 const a=at(-.062,.506,-.008),b=at(.066,.506,-.008)
 assert.ok(a.z>.05&&b.z<-.05&&Math.abs(a.x-b.x)<.008)
 assert.ok(a.y<0&&b.y<0)
})

test('the moving glass and the pool on the steps use the same hand position',async()=>{
 const {makeCarried}=await import('../src/carried.js')
 const root=new Object3D(),lights=[]
 const carried=makeCarried(root,(x,y,z)=>lights.push([x,y,z]))
 const q={x:1,y:3,z:4,a:0,size:.78,offset:1}
 const glass=new Vector3(1.25,3.42,3.74)
 for(let i=0;i<2;i++){
  carried.start()
  carried.add(q,i,glass)
  carried.done()
  assert.deepEqual(lights[i],glass.toArray())
  for(const m of root.children){
   const {site,last}=m.geometry.attributes
   assert.ok(Math.abs(site.getX(0)-glass.x)<1e-5&&Math.abs(site.getZ(0)-glass.z)<1e-5)
   assert.equal(site.getY(0),q.y)
   assert.ok(Math.abs(last.getW(0)+q.y-glass.y)<1e-5)
  }
  glass.add(new Vector3(.1,.16,-.27))
 }
 carried.dispose()
})
