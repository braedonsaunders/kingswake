import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three/webgpu'
import {uniformOf as uniform,suits as uniforms} from '../shared/armourRack.js'
import {armour} from '../shared/armour.js'
import {rigOf} from '../src/tailorShop.js'
import {clad,dressArmour} from '../src/dress.js'
import {makePerson} from '../src/people.js'
import {forged,ownCuff} from '../src/webgpu/armour.js'

test('one indexed skinned shell, complete finite attributes in every tier, near and far',()=>{
 for(const sex of ['m','w']){
  const rig=rigOf(sex),rest=Object.fromEntries(Object.keys(rig).map(k=>[k,new Matrix4().toArray()]))
  const cut={sex,rest,key:'dummy-'+sex},kind=sex==='m'?'rover':'captain'
  for(const make of Object.keys(uniforms).filter(k=>armour[uniforms[k][0]].show.shell))for(const tier of [1,5,10,15]){
   const l=clad({sex,wear:['gown','skirt','boots']},uniform(make,tier))
   assert.deepEqual(l.wear,['shirt','breeches','riding'])
   for(const far of [false,true]){
    const g=forged(cut,kind,l,far).levels[0]
    assert.ok(g.index.count>0&&(!far||g.index.count<6000))
    for(const [k,a]of Object.entries(g.attributes)){
     assert.equal(a.count,g.attributes.position.count,k)
     assert.ok(a.array.every(Number.isFinite),make+' '+k)
    }
    assert.ok(g.attributes.skinIndex.array.every(i=>i<Object.keys(rig).length))
    assert.equal(forged(cut,kind,l,far).levels[0],g)
   }
   const cuff=ownCuff(make,tier)
   assert.equal(cuff.geometry,ownCuff(make,tier).geometry)
  }
 }
})
test('dressing an existing actor is idempotent and reversible',()=>{
 const who=makePerson('settler','rover'),body=who.group.children[0],before=body.material,p=uniform('stove',3)
 dressArmour(who,p)
 const fit=who.armourFit;assert.ok(body.fitPlate)
 dressArmour(who,p);assert.equal(who.armourFit,fit)
 dressArmour(who,null);assert.equal(body.material,before);assert.ok(!body.fitPlate)
})
test('a change of tier replaces the shell even when the cloth is identical',()=>{
 const who=makePerson('settler','rover'),body=who.group.children[0]
 const p=uniform('lakeguard',1)
 dressArmour(who,p)
 const first=body.fitPlate
 p.gear.lakeguardHead=3
 dressArmour(who,p)
 assert.notEqual(body.fitPlate,first)
 assert.ok(who.armourFit.sig.includes('lakeguardHead3'))
 dressArmour(who,null)
 assert.equal(body.plateRoom,0)
})
test('mixed pieces keep their own dyes, tier, helmet block and visible layer',()=>{
 const p=uniform('lakeguard',3)
 p.worn.legs='mailLegs';p.gear.mailLegs=2
 p.worn.hands='stoveHands';p.gear.stoveHands=1
 const l=clad({sex:'w',wear:['shirt','skirt','boots']},p)
 assert.equal(l.forgedHat,true)
 assert.equal(l.glove,armour.stoveHands.show.glove)
 assert.equal(l.bottom,armour.mailLegs.show.dye)
 assert.deepEqual(Object.fromEntries(l.plates),{lakeguardBody:3,lakeguardHead:3,stoveHands:1,mailLegs:2,lakeguardFeet:3})
})
test('watch officers of both builds can wear the local outfit without changing their shield rig',()=>{
 for(const [kind,make] of [['captain','lakeguard'],['guard','stove'],['captain','storm']]){
  const person=makePerson('vanguard',kind),shield=person.bones.shield
  const {worn}=uniform(make,2)
  dressArmour(person,{worn})
  person.update(1,.35,0,false,{id:42},1)
  assert.equal(person.bones.shield,shield)
  assert.ok(person.armourFit.sig.includes(make+'Legs1'))
  assert.ok(person.group.children[0].fitPlate)
 }
})
test('the three strongholds have captured outfits on their ordinary fighters',async()=>{
 const {roadFighter}=await import('../src/road.js')
 for(const [group,faction,kind,make] of [
  ['den-mouth','chain','duelist','lakeguard'],
  ['den-depot','cinder','musketeer','stove'],
  ['den-wreck','gull','vanguard','storm']
 ]){
  const e={id:42,index:3,group,faction,kind}
  const who=roadFighter(e)
  who.update(.1,0,0,false,e,.1)
  assert.ok(who.armourFit.sig.includes(make+'Body2'))
  assert.equal(who.armourFit.sig.split(',').length,5)
  assert.equal(e.worn,undefined)
 }
})
test('the two gauges respond independently of other wearers and steam dies away',async()=>{
 const {boiler}=await import('../src/webgpu/stove.js')
 const who=makePerson('settler','rover'),head=who.bones.head
 const state=boiler(who,[{joint:'head',x:0,y:.11,z:-.12,r:.03},{joint:'head',x:0,y:.37,z:0,r:0}])
 const [needle,puff]=head.children.slice(-2)
 state.tick(1,0,{stamina:100,hp:100},0)
 const rest=needle.rotation.z
 assert.equal(puff.visible,false)
 state.tick(1.1,1,{stamina:20,hp:100},1)
 assert.ok(needle.rotation.z>rest)
 assert.equal(puff.visible,true)
 state.tick(2.2,0,{stamina:100,hp:100},0)
 assert.equal(puff.visible,false)
 state.tick(2.3,0,{stamina:100,hp:81},0)
 assert.equal(puff.visible,true)
 state.remove()
 assert.equal(needle.parent,null);assert.equal(puff.parent,null)
})

test('every forged set inherits the one shared armour base and only overrides its own cuts',async()=>{
 const {sets}=await import('../src/webgpu/armour.js'),{armourBase}=await import('../src/webgpu/armourCuts.js')
 for(const make of ['mail','lakeguard','stove','storm','warden','sturgeon','ranger','diver','beacon','parade','moose','crease','dairy']){
  assert.equal(Object.getPrototypeOf(sets[make]),armourBase,make)
 }
 assert.equal(sets.warden.drape,true);assert.equal(sets.ranger.drape,true);assert.equal(sets.sturgeon.drape,false)
})

test('a cloak keeps its own moving hem above both kinds of armour',()=>{
 const sex='m',rest=Object.fromEntries(Object.keys(rigOf(sex)).map(k=>[k,new Matrix4().toArray()]))
 for(const kind of ['hide','mail'])for(const tier of [1,3,5,6,8,10,12,13,15]){
  const p=uniform(kind,tier)
  p.worn.cloak='cloak';p.gear.cloak=tier
  const l=clad({sex,wear:['shirt','trousers']},p)
  for(const far of [true,false]){
   const g=forged({sex,rest,key:'cloth'},'rover',l,far).levels[0]
   assert.ok(g.attributes.alloy.array.some((v,i)=>i%3===2&&v===-1))
   for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
  }
 }
})
