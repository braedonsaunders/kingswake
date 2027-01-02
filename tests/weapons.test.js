import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {validGoods,newPockets,emptyGoods} from '../server/goods.js'
import {visible} from '../server/combat.js'
import {bladeShare} from '../server/footwork.js'
import {armour,wearing,soak,steady,blockShare,breathing} from '../shared/armour.js'
import {arms,expendables,recipes,edgeFactor,trapSite} from '../shared/weapons.js'
import {cargoKeys} from '../shared/goods.js'
import {role,trades} from '../shared/market.js'
import {clearing} from './huntSites.mjs'
import {weaponHand,poseWeapon,tipOf} from '../src/armsHands.js'

// What is left of a hand blow once the foe's dress and training have had it.
const through=(p,e,n)=>Math.ceil(n*bladeShare(p,e,false))
function field(tool,kind='deer',range=22){
 const log=[],game=new World(null,m=>log.push(structuredClone(m))),p=game.add('crew','Brook')
 const at=clearing(game,p,kind,range),q=p.travel,v=game.w.province
 p.tool=tool
 if(expendables[tool])p.goods[tool]=2
 else p.gear[tool]=1
 const move=(move,data={})=>game.action(p,{type:'combat',move,...data})
 const tick=(n=1)=>{while(n--)game.tick()}
 const foe=(d=1.65,props={})=>{
  // Nobody here guards by chance: only a foe asked to hold a guard does.
  const e={id:++game.w.serial,kind:'vanguard',wild:true,disarmed:props.guard?0:1e12,x:q.x,z:q.z-d,y:game.atlas.height(q.x,q.z-d),hp:150,angle:Math.PI,...props}
  v.enemies.push(e);return e
 }
 const take=(f,who=p)=>game.action(who,{type:'field',op:'take',id:f.id})
 return {game,v,p,q,at,move,tick,foe,log,take}
}
function suit(p,kind){
 p.worn={}
 for(const [k,item] of Object.entries(armour))if(item.make===kind){p.worn[item.at]=k;p.gear[k]=1}
 assert.equal(wearing(p).set,kind)
}
test('quilt costs less breath for the same dodge',()=>{
 const costs=[null,'quilt'].map(kind=>{
  const {p,move,tick}=field('sword')
  if(kind)suit(p,kind)
  tick();move('dodge',{fwd:1,right:0})
  return 100-p.stamina
 })
 assert.ok(costs[1]>0&&costs[1]<costs[0])
})
test('a bear does not notice the hunter in a full set of hides at eight metres',()=>{
 const a=field('sword','bear',8),b=field('sword','bear',8)
 suit(b.p,'hide');a.tick();b.tick()
 assert.ok(a.v.tracks[a.at.id]?.warn&&!b.v.tracks[b.at.id]?.warn)
})
test('a complete fur set halves the hunger spent on a walk',()=>{
 const a=field('sword'),b=field('sword')
 suit(b.p,'fur');a.p.food=b.p.food=80;a.tick(50);b.tick(50)
 assert.ok(Math.abs((80-a.p.food)-2*(80-b.p.food))<.012)
})
test('mail resists shoves only while complete, slows recovery and protects from teeth and shot',()=>{
 const {p}=field('sword')
 suit(p,'mail')
 assert.ok(steady(p)&&breathing(p)<1&&soak(p,'bite')<soak(p,'shot')&&soak(p,'shot')<1)
 delete p.worn.feet
 assert.equal(steady(p),false)
 const shield=Object.keys(armour).find(k=>armour[k].at==='shield'&&armour[k].breath<1)
 p.gear[shield]=1;p.worn.shield=shield
 assert.ok(blockShare(p)<1)
})
test('knife rewards the back, axe hooks, maul breaks and the long spear stops a charge',()=>{
 for(const [k,d,properties,loss] of [
  ['knife',1.7,{angle:0},36],['knife',1.7,{},18],['knife',2.2,{},0],
  ['boardingaxe',2,{guard:true},9],['waraxe',2,{guard:true},28],['maul',2,{guard:true},43],['spear',3.6,{wind:800},28]
 ]){
  const {p,foe,move,tick,v}=field(k),e=foe(d,properties)
  tick();move('attack');tick(5)
  // Only a knife in the back finds nothing in its way.
  assert.equal(150-e.hp,properties.angle===0?loss:through(p,e,loss),k)
  if(k!=='knife')assert.ok(e.open>v.time&&!e.wind,k)
  p.gear[k]=9;assert.ok(edgeFactor(p,k)>1.3)
 }
})
test('a sweeping greatsword catches two fighters in front and spares the one behind',()=>{
 const {p,foe,move,tick,q}=field('greatsword')
 const a=foe(2,{x:q.x-.6}),b=foe(2,{x:q.x+.6}),c=foe(-1.8)
 tick();move('attack');tick(6)
 assert.deepEqual([a.hp,b.hp,c.hp],[150-through(p,a,52),150-through(p,b,52),150])
})
test('special arrows spend one, plain never runs out and a bodkin pierces a guard',()=>{
 for(const tool of ['bow','crossbow'])for(const k of ['broadhead','bodkin','firearrow','plain']){
  const {v,p,q,move,foe,tick}=field(tool),e=foe(7,{guard:k==='bodkin'||k==='plain'})
  q.pitch=-.07
  if(k!=='plain')p.goods[k]=1
  tick();move('arrowKind',{k});move('attack');tick(5)
  assert.equal(p.arrowKind,'plain')
  if(k==='plain')assert.equal(e.hp,150)
  else{assert.equal(p.goods[k],0);assert.ok(e.hp<150)}
  if(k==='bodkin')assert.ok(e.hp<=108)
  if(k==='firearrow')assert.ok(v.fields?.some(a=>a.k==='firepot'))
  if(k==='broadhead'){const hp=e.hp;tick(12);assert.equal(e.hp,hp-5)}
 }
})
test('a thrown tier-three spear and a knife land, hurt once, and only their owner retrieves them once',()=>{
 for(const k of ['spear','throwknife']){
  const {game,v,p,q,foe,tick,move,take}=field(k)
  if(k==='spear')p.gear.spear=3
  const e=foe(6),who=game.add('second','Fenn')
  who.travel={...q};who.district=''
  tick();move('throw')
  const f=v.fields[0]
  assert.ok(f&&f.land>v.time)
  assert.equal(k==='spear'?p.gear.spear:p.goods[k],k==='spear'?undefined:1)
  tick(6);assert.ok(e.hp<150)
  take(f);assert.equal(v.fields.length,1)
  for(const a of [who.travel,q])Object.assign(a,{x:f.x,z:f.z,y:f.y})
  take(f,who);assert.equal(v.fields.length,1)
  take(f);take(f);assert.equal(v.fields.length,0)
  assert.equal(k==='spear'?p.gear.spear:p.goods[k],k==='spear'?3:2)
 }
})
test('smoke breaks sight temporarily and a delayed grenade respects a wall',()=>{
 for(const k of ['smokepot','grenade']){
  const {game,v,p,q,foe,tick,move}=field(k)
  q.pitch=-.55;tick();move('throw')
  const f=v.fields[0]
  assert.ok(f)
  const d=q.z-f.z,e=foe(d+1.6)
  tick(Math.ceil((f.land-v.time)*10))
  if(k==='smokepot'){
   assert.equal(visible(game.marches,q,e),false)
   tick(105);assert.ok(visible(game.marches,q,e))
  }else{
   const other=foe(d-1.2)
   v.builds.push({id:920,kind:'wall',done:true,x:f.x,y:f.y,z:f.z-.8,r:0})
   assert.equal(other.hp,150);tick(12)
   assert.equal(e.hp,150);assert.ok(other.hp<150)
  }
  assert.equal(p.hp,100);assert.equal(v.fields.length,0)
 }
})
test('alarm line and caltrops let a second player cross unharmed and respond to a raider',()=>{
 for(const k of ['spikes','tripbell','deadfall']){
  const {game,p,q,v,tick,foe,move,log}=field(k),other=game.add('friend','Grey')
  other.travel={...q,...trapSite(q)};other.district=''
  tick();move('throw');tick(3)
  assert.equal(v.fields.length,1);assert.equal(other.hp,100);assert.equal(p.hp,100)
  const e=foe(2.1);tick()
  if(k==='tripbell'){assert.ok(log.some(m=>m.kind==='alarm'));assert.equal(v.fields.length,1)}
  else{assert.ok(e.stun>v.time&&e.hp<150);assert.equal(v.fields.length,0)}
 }
})
test('a snare catches a hare while the lake is empty and keeps the catch through a restart',()=>{
 const {game,p,at,v,move}=field('snare','hare',2.1)
 move('throw');assert.equal(v.fields.length,1)
 game.remove(p)
 game.standing=true;game.w.time=629.9;game.tick()
 const f=v.fields[0]
 assert.ok(f.catch&&v.taken[at.id]>game.w.time)
 const restored=new World(JSON.parse(JSON.stringify(game.save()))),hero=restored.add('crew','Brook')
 const before=hero.goods.furs
 assert.deepEqual(restored.w.province.fields[0].catch,f.catch)
 restored.action(hero,{type:'field',op:'take',id:f.id})
 assert.equal(hero.goods.furs,before+1)
 assert.equal(restored.w.province.fields[0].catch,null)
})
test('new items have recipes, markets, models and finite poses',()=>{
 const p={...newPockets(),ship:{goods:emptyGoods()}}
 assert.ok(validGoods(p.goods)&&!validGoods({grenade:-1}))
 for(const k of cargoKeys)assert.ok(Number.isSafeInteger(p.goods[k]))
 for(const k of Object.keys({...arms,...expendables})){
  assert.ok(recipes[k]&&weaponHand(k).children.length)
  if(expendables[k]){
   assert.equal(p.ship.goods[k],0)
   for(const want of ['makes','wants'])assert.ok(Object.keys(trades).some(id=>role(id,k)===want))
  }
  for(const pose of ['idle','cut1','cut2','cut3','heavy','shove','guard','throw','wind']){
   const {left,right}=poseWeapon(null,k,.66,pose)
   for(const a of [left,right])if(a)assert.ok([...a.at,...a.turn].every(Number.isFinite))
  }
 }
})

test('a focus ends at its casting light, in metres from the grip',()=>{
 for(const key of ['wand','staff'])for(let tier=1;tier<=15;tier++){
  const model=weaponHand(key,tier),tip=tipOf(key,tier)
  const ends=model.children.map(o=>{o.geometry.computeBoundingBox();return o.geometry.boundingBox.min.z})
  assert.ok(Math.abs(Math.min(...ends)-tip.z)<.002)
  assert.ok(tip.z<0&&!tip.x&&!tip.y)
 }
})

test('the fifteen blade profiles share one surface and have finite grounds and bevels',()=>{
 const surfaces=new Set(),shapes=new Set()
 for(let t=1;t<=15;t++){
  const m=weaponHand('longsword',t).children[0]
  surfaces.add(m.material)
  const g=m.geometry
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
  shapes.add(g.attributes.position.array.join(','))
 }
 assert.equal(shapes.size,15)
 assert.equal(surfaces.size,1)
})

test('maker cuts survive a change of owner and the string still meets both nocks',async()=>{
 const {fitted}=await import('../src/webgpu/bowyer.js')
 const {finishGear}=await import('../src/tierSurface.js')
 for(const k of ['bow','targe','heater','crossbow','maul','waraxe','boardingaxe']){
  const seen=new Set()
  const fit=['bow','targe','heater'].includes(k)?fitted(k):null
  const original=fit?.geometry
  for(let t=1;t<=15;t++){
   const model=fit?finishGear(fit,k,t):weaponHand(k,t)
   const g=fit?.geometry||model.children[0].geometry
   for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),k+' '+t)
   // Compare the actual positions, independent of colours or materials.
   let stamp=0
   for(const v of g.attributes.position.array)stamp=31*stamp+Math.round(v*10000)|0
   seen.add(stamp)
   if(k!=='bow')continue
   for(const own of [false,true]){
    const bow=own?fitted(k,t,true):fit
    const {attributes:{position:p},morphAttributes:{position:[b]}}=bow.geometry
    assert.equal(p.count,2560,'a single morph texture width for every bow')
    for(const sign of [-1,1]){
     const y=sign*(own?4.707:.62),z=own?1.022:.13
     let count=0
     for(let i=0;i<p.count;i++){
      if(Math.abs(p.getY(i)-y)>.11*(own?1:.1)||Math.abs((own?p.getX(i):p.getZ(i))-z)>.11*(own?1:.1))continue
      assert.ok(Math.abs(b.getY(i)-p.getY(i)+sign*(own?.513:.064))<.004)
      assert.ok(Math.abs((own?b.getX(i)-p.getX(i):b.getZ(i)-p.getZ(i))-(own?.836:.138))<.005)
      count++
     }
     assert.ok(count>0)
    }
   }
  }
  assert.ok(seen.size>=6,k+' has distinct maker profiles')
  if(fit)assert.equal(finishGear(fit,k,1).geometry,original)
 }
})
