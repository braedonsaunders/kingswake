import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {afflict,tickConditions} from '../server/conditions.js'
import {herbs,medicines,recipes,supplies,guarded,guardNames} from '../shared/medicine.js'
import {herbsNear,herbById,standing,yieldOf,again} from '../shared/herbs.js'
import {recipes as all,tech,furniture} from '../shared/workshop.js'
import {cargoKeys,weights} from '../shared/goods.js'
import {wares,trades,role} from '../shared/market.js'
import {matter} from '../shared/conditions.js'
import {yearStartFor} from '../shared/season.js'

function lake(){const world=new World(),p=world.add('one','Pine');world.w.time=700;p.travel={x:-19640,z:-770,y:world.atlas.height(-19640,-770),yaw:0,pitch:0,steps:0};delete p.district;return {world,w:world.w,p,use:k=>world.action(p,{type:'use',kind:k})}}
const tick=(world,p,s)=>{for(let i=0;i<s*2;i++){world.w.time+=.5;tickConditions(world,p,.5,{})}}
const chart=w=>w.atlas.source||w.atlas

test('every herb has a use and a market, and every medicine can be made from goods there are',()=>{
 for(const k in herbs){
  assert.ok(cargoKeys.includes(k)&&weights[k]>0&&wares[k].base>0,k)
  assert.ok(Object.values(all).some(r=>r[3][k])||Object.values(supplies).some(s=>s.cost[k]),k+' makes nothing')
  for(const want of ['makes','wants'])assert.ok(Object.keys(trades).some(id=>role(id,k)===want),k)
 }
 for(const [k,m] of Object.entries(medicines)){
  assert.ok(cargoKeys.includes(k)&&m.desc.length<90,k)
  if(m.station){const [at,,need,cost,key,n]=recipes['mix'+k];assert.ok(furniture[at]&&tech[need]&&key===k&&n===m.batch&&cost===m.cost,k);assert.ok(all['mix'+k])}
  if(m.guard)assert.ok(guardNames[m.guard[0]][0],k)
 }
 assert.ok(all.hemlockarrow[3].hemlock)
})
test('a poultice stops the blood and heals over twenty seconds, and is not wasted on the well',()=>{
 const {world,p,use}=lake();p.goods.poultice=2;p.hp=30;p.ills={bleeding:2}
 use('poultice');assert.equal(p.goods.poultice,1);assert.ok(!p.ills.bleeding);assert.equal(p.hp,30)
 tick(world,p,10);assert.ok(Math.abs(p.hp-60)<.1,String(p.hp));tick(world,p,12);assert.ok(Math.abs(p.hp-90)<.1,String(p.hp));assert.ok(!p.heal)
 p.hp=100;use('poultice');assert.equal(p.goods.poultice,1)
})
test('each guard holds off what it says, runs down while awake and waits for whoever is away',()=>{
 const {world,p,use}=lake();Object.assign(p.goods,{salve:1,charcoal:1,grease:1,willowtea:2,nightdrops:1})
 for(const k of ['salve','charcoal','grease','willowtea','nightdrops'])use(k)
 for(const k of ['bleeding','poison','wet','pain','night'])assert.ok(guarded(p,k),k)
 assert.ok(!afflict(world,p,'bleeding',1)&&!afflict(world,p,'poison',50))
 use('willowtea');assert.equal(p.goods.willowtea,1,'a second dose is kept while the first is new')
 const left=p.guards.bleeding;world.still.add(p.id);tick(world,p,30);assert.equal(p.guards.bleeding,left);world.still.delete(p.id)
 tick(world,p,30);assert.equal(p.guards.bleeding,left-30);p.guards.bleeding=.5;tick(world,p,1);assert.ok(!guarded(p,'bleeding'));assert.ok(afflict(world,p,'bleeding',1))
})
test('charcoal clears poison, a surgeon’s kit clears everything, and neither is any use to the dead',()=>{
 const {world,p,use}=lake();Object.assign(p.goods,{charcoal:1,surgeon:2});p.hp=40
 assert.ok(afflict(world,p,'poison',50));assert.deepEqual(matter(p).map(o=>o.key),['poison']);use('charcoal');assert.deepEqual(matter(p),[])
 p.guards={};afflict(world,p,'poison',50);afflict(world,p,'bleeding',2);use('surgeon');assert.deepEqual(matter(p),[]);tick(world,p,8);assert.equal(p.hp,100)
 p.hp=0;use('surgeon');assert.equal(p.goods.surgeon,1)
})
test('herbs stand in the same places for everybody, are picked once and grow back',()=>{
 const {world,w,p}=lake(),c=chart(world),list=herbsNear(c,-19640,-770,500),h=list.find(h=>h.k==='yarrow'),kinds=new Set(list.map(h=>h.k))
 for(const k of ['yarrow','juniper','hemlock','willow'])assert.ok(kinds.has(k)||herbsNear(c,-19640,-1100,700).some(h=>h.k===k),k)
 assert.deepEqual(herbById(c,h.id),h);for(const h of list)assert.ok(h.y>0&&h.x===herbById(c,h.id).x)
 const pick=()=>world.action(p,{type:'pick',id:h.id})
 pick();assert.equal(p.goods.yarrow,0,'too far away')
 p.travel={...p.travel,x:h.x+1,z:h.z,y:h.y};pick();assert.equal(p.goods.yarrow,yieldOf(h));assert.ok(!standing(w,h));pick();assert.equal(p.goods.yarrow,yieldOf(h))
 for(const id of ['x','1,2,3','99999,99999','__proto__',null,{}])world.action(p,{type:'pick',id})
 w.time+=again+1;assert.ok(standing(w,h));pick();assert.equal(p.goods.yarrow,2*yieldOf(h));assert.equal(Object.keys(w.province.picked).length,1)
 const back=new World(JSON.parse(JSON.stringify(world.save())));assert.ok(!standing(back.w,h),'still picked after a restart')
})
test('yarrow and hemlock are gone under the snow, bark and juniper are not',()=>{
 const {world,w}=lake(),c=chart(world),l=herbsNear(c,-19640,-1000,700);delete w.province.picked
 w.yearStart=yearStartFor(w.time,1,8)
 for(const k of ['yarrow','hemlock','willow','juniper'])assert.equal(standing(w,l.find(h=>h.k===k)),k==='willow'||k==='juniper',k)
})
test('splitting a spruce gives gum, and splitting a birch does not',async()=>{
 const {nearbyGrove}=await import('../shared/grove.js'),{treeStrikes}=await import('../shared/woods.js').catch(()=>({}))
 const {world,w,p}=lake(),c=chart(world),trees=nearbyGrove(c,-19640,-900,260).filter(n=>n.type==='tree')
 for(const [form,gum] of [[3,true],[7,true],[1,false],[9,false]]){
  const n=trees.find(n=>n.form===form);if(!n)continue
  const v=w.province;v.logs.t={id:'t',at:0,dx:0,dz:-1,x:p.travel.x,y:p.travel.y,z:p.travel.z-1.5,hits:9,wood:6,...(gum?{gum:2}:{})}
  p.tool='axe';p.goods.gum=0;p.goods.wood=0;world.cool.clear();w.time+=30;world.action(p,{type:'expedition',op:'attack'})
  world.action(p,{type:'goods',op:'take',id:v.piles.find(o=>o.timber).id})
  assert.equal(p.goods.wood,6);assert.equal(p.goods.gum,gum?2:0)
 }
})

test('walking from outside the herb survey brings Lothalen juniper within picking reach',async()=>{
 const {makeHerbs}=await import('../src/herbs.js')
 const {world,w,p}=lake(),c=chart(world),g={clock:0,w}
 const h=herbsNear(c,-30849,2769,2).find(o=>o.k==='juniper')
 const herbs=makeHerbs({add(){}},c,g,'high')
 try{
  const walk=(offset,y=h.y+1.6)=>{
   g.clock+=.8
   herbs.update({position:{x:h.x+offset,y,z:h.z}})
  }
  for(let d=100;d>=0;d-=2)walk(d)
  assert.equal(herbs.nearest(h)?.id,h.id)
  walk(0,h.y+100)
  assert.equal(herbs.nearest(h),null)
  walk(0)
  assert.equal(herbs.nearest(h)?.id,h.id)
  Object.assign(p.travel,{x:h.x,y:h.y,z:h.z})
  world.action(p,{type:'pick',id:h.id})
  assert.equal(p.goods.juniper,3)
  assert.equal(herbs.nearest(h),null)
 }finally{herbs.dispose()}
})
