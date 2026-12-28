import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {herds,herdById,habitat,roomForAnimal,awake,creatures,roam} from '../shared/wildlife.js'
import {district} from '../shared/streets.js'
import {siteCleared} from '../shared/sites.js'
import {realmLand} from '../shared/lakeside.js'
import banks from '../shared/pastures.js'
import {makeBeast} from '../src/beasts.js'
const a=loadAtlas()
test('all surveys still stand on the right side of the shoreline and clear of every street, yard and pier',()=>{
 assert.equal(Object.keys(creatures).length,16)
 for(const p of a.ports){
  const d=district(a,p),groups=herds(a,p.landX,p.landZ,600),ids=new Set()
  for(const [kind,x,z] of banks[p.id]){
   const where=p.id+' '+kind
   assert.ok(!d.reserved(x,z)&&!d.yard(x,z)&&!siteCleared(x,z,3),where)
   if(kind==='ducks'){
    for(let i=0;i<24;i++){
     const u=x+Math.sin(i)*3.6,v=z+Math.cos(i)*3.6
     assert.ok(a.height(u,v)<-.1&&!d.reserved(u,v),where)
    }
    continue
   }
   const h=groups.find(h=>h.x===x&&h.z===z&&h.kind===kind)
   assert.ok(h&&!ids.has(h.id),where);ids.add(h.id)
   assert.equal(herdById(a,h.id),h)
   assert.ok(habitat(a,h,x,z),where)
   for(let t=0;t<2400;t+=57)for(let k=0;k<h.n;k++){
    const q=roam(a,h,k,t)
    assert.ok(habitat(a,h,q.x,q.z),where+' at '+t+' member '+k)
   }
  }
  assert.ok(groups.some(h=>h.local&&awake(h.kind,false)&&Math.hypot(h.x-p.landX,h.z-p.landZ)<100),p.id)
 }
})
test('clocks and group ids agree across the shore survey and the world',()=>{
 const c=realmLand(a),p=a.ports[0]
 const all=herds(a,p.landX,p.landZ,700)
 assert.ok(all.some(h=>h.kind==='sheep'))
 for(const h of all){
  const b=herdById(c,h.id)
  for(let i=0;i<h.n;i++)assert.deepEqual(roam(c,b,i,827),roam(a,h,i,827))
 }
 assert.equal(awake('sheep',true),false);assert.equal(awake('raccoon',false),false)
 assert.equal(awake('sheep',false),true);assert.equal(awake('raccoon',true),true)
})
test('the server checks distance, waking hours, buildings and repeat sightings',()=>{
 const world=new World(),p=world.add('watch','Wren'),v=world.w.province
 const h=herds(a,a.ports[0].landX,a.ports[0].landZ,200).find(h=>h.kind==='sheep')
 const spot=(herd=h.id)=>world.action(p,{type:'spot',herd}),gold=p.gold
 p.travel={x:h.x,z:h.z};world.w.time=1800;spot()
 world.w.time=550;spot('1.2.imaginary');p.travel.x+=1300;spot();p.travel.x=h.x
 for(let k=0;k<h.n;k++)v.builds.push({kind:'cottage',...roam(a,h,k,550),r:0,done:true})
 assert.ok(!roomForAnimal(v.builds,v.builds[0].x,v.builds[0].z))
 spot();assert.deepEqual(p.beasts,[])
 v.builds.length=0;spot();spot()
 assert.deepEqual(p.beasts,['sheep']);assert.equal(p.gold,gold+3)
})
test('at walking speed a planted hoof stays put through the middle of its stance',()=>{
 for(const kind of ['sheep','buck','doe','wolf','bear','fox','skunk','moose','raccoon','porcupine']){
  const b=makeBeast(kind),speed=b.way.walk,dt=1/90
  const foot=b.bones.bf1,ankle=foot.position.clone()
  b.group.updateMatrixWorld(true)
  const rest=b.group.worldToLocal(foot.getWorldPosition(ankle)).y
  let hits=0,stuck=0,last
  for(let i=0;i<360;i++){
   b.update(i*dt,dt,speed);b.group.position.z=-i*dt*speed;b.group.updateMatrixWorld(true)
   const p=foot.localToWorld(ankle.set(0,-rest,0))
   if(i>90&&Math.abs(p.y)<.002&&last&&Math.abs(last.y)<.002){hits++;if(p.distanceTo(last)<.002)stuck++}
   last=p.clone()
  }
  assert.ok(hits>40&&stuck/hits>.85,kind+' '+stuck+' of '+hits)
  b.dispose()
 }
})
