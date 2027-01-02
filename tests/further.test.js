import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {buildStart,starts} from '../server/starts.js'
import {spells,later,learned,casting} from '../shared/spells.js'
import {orderJobs} from '../shared/orders.js'
import {will} from '../shared/will.js'
import {yearStartFor} from '../shared/season.js'
import {launch} from '../shared/skiffs.js'
import {spellHit,tickMagic} from '../server/magic.js'
import {stow,draw} from '../shared/gear.js'
import {fitKey,design} from '../shared/navy.js'
import {feedStone} from '../server/stitches.js'
import {tickConditions} from '../server/conditions.js'
import {tickNavy} from '../server/navy.js'
import {binding,showBite} from '../src/foundGear.js'
import {Group} from 'three'

const players=[{key:'a',name:'Anna'},{key:'b',name:'Bo'}]
function pair(){
 const lake=buildStart(starts.get('further'),players)
 const [p,b]=lake.active.values(),{w,marches:game}=lake
 const tick=n=>{while(n--)lake.tick()}
 tick(2)
 const cast=key=>{
  p.will=will(p).max
  for(const a of [{choose:key,focus:'hand'},{}])lake.action(p,{type:'magic',...a})
  assert.equal(p.cast?.key,key)
  assert.equal(p.will,will(p).max-casting(p,key).cost)
  tick(Math.ceil(later[key].wind*10))
 }
 const sew=(stitch,item)=>lake.action(p,{type:'magic',stitch,item})
 return {lake,w,game,p,b,cast,tick,sew}
}
test('two further forms per gift, each earned through a real Tidecaller lesson',()=>{
 for(const base of Object.keys(spells)){
  const a=Object.entries(later).filter(([,s])=>s.base===base)
  assert.deepEqual(a.map(([,s])=>s.tier),[2,3])
  for(const [k,s] of a){
   assert.ok(orderJobs.some(j=>j.id===s.job&&j.order==='tidecallers'))
   const p={gear:{staff:15},jobs:{open:{[s.job]:{s:0}},done:{}}}
   assert.ok(!learned(p,k))
   p.jobs.done[s.job]=1
   assert.ok(learned(p,k))
  }
 }
})
test('Forked Wick sends two real fireballs past the friend in the middle',()=>{
 const {p,b,cast,game,tick}=pair()
 for(const o of [p,b])assert.equal(o.jobs.outing.title,'Two spells further')
 cast('fork')
 const fire=game.w.fields.filter(f=>f.spell==='fire'&&f.by===p.id)
 assert.equal(fire.length,2)
 assert.ok(fire[0].v.z*fire[1].v.z<0)
 tick(20)
 assert.equal(b.hp,100)
})
test('Rime Road lays temporary stepping stones on calm water clear of the skiff',()=>{
 const {p,w,tick,cast}=pair()
 w.time=533;w.yearStart=yearStartFor(533,7,8)
 const id='own.1'
 Object.assign(p.travel,{x:8500,z:120,y:-.5,row:id,seat:0,yaw:0,pitch:-.072})
 ;(w.province.skiffs??={})[id]=launch(8500,120,0)
 tick(2);cast('road');tick(12)
 const ice=w.province.fields.filter(f=>f.plate)
 assert.ok(ice.length>=3,JSON.stringify(ice))
 for(const f of ice)assert.ok(f.plate<Math.abs(f.z-120)-1.44)
 tick(160)
 assert.ok(!w.province.fields.some(f=>f.plate))
})
test('Kiln Door waits for a hostile and burns only once',()=>{
 const {p,b,game,lake,cast,tick,w}=pair()
 cast('kiln');tick(9)
 const f=game.w.fields.find(o=>o.coal)
 assert.ok(f&&b.hp===100)
 const e={...p.travel,x:p.travel.x+.65,wild:true,hp:60}
 game.w.enemies.push({...e,contact:true},e)
 const hits=[]
 game.hit=(victim,q)=>hits.push([victim,q.id])
 tickMagic(lake);tickMagic(lake)
 assert.deepEqual(hits,[[e,p.id]])
 assert.ok(!f.coal&&f.until<w.time+1)
})
test('Thunderclap interrupts behind you too, White Cuff only douses and slows in front',()=>{
 const {p,b,game,lake,w}=pair(),q=p.travel
 const foe=dx=>({...q,x:q.x+dx,wild:true,casting:{},hp:60})
 const front=foe(1),back=foe(-1),friend={...front,contact:true}
 game.w.enemies.push(front,back,friend)
 const pot={k:'firepot',x:front.x,y:q.y,z:q.z,until:w.time+18}
 ;(game.w.fields??=[]).push(pot)
 for(const key of ['clap','cuff']){
  p.spell=key;lake.action(p,{type:'magic'})
  w.time+=2;tickMagic(lake)
 }
 assert.ok(front.stun&&back.stun&&!friend.stun&&!b.stagger)
 assert.ok(!front.casting&&!back.casting&&friend.casting)
 assert.ok(front.slow&&!back.slow&&!friend.slow)
 assert.equal(pot.until,w.time)
})
test('Lightning Rod turns one incoming spell into Will and lets the next through',()=>{
 const {p,game,cast}=pair()
 cast('rod')
 const at=p.travel
 p.will=2
 let hits=0
 for(let i=0;i<2;i++)spellHit(game,{spell:{spell:'fire'},source:{wild:true},damage:15,pos:at},at,at,[],()=>hits++)
 assert.equal(hits,1)
 assert.equal(p.will,47)
})
test('Candlewake spaces shared lamps and Prospector’s Light shows the vein without moving it',()=>{
 const {p,game,cast,tick}=pair()
 cast('trail');tick(10)
 const lamps=()=>game.w.fields.filter(f=>f.lamp)
 assert.equal(lamps().length,1)
 p.travel.z+=4;tick(3)
 assert.equal(lamps().length,2)
 cast('glint')
 assert.ok(lamps().length>2)
 assert.ok(lamps().every(f=>f.by===p.id&&f.spell==='light'))
})
test('Clean Water washes a friend, Bread Between divides a single heal',()=>{
 const {p,b,game,cast,tick}=pair()
 b.ills={poison:18,bleeding:1};p.ills={poison:18}
 cast('wash')
 assert.deepEqual(b.ills,{})
 assert.ok(p.ills.poison)
 tick(10);p.ills={};p.hp=b.hp=20
 cast('share')
 assert.equal(game.w.fields.filter(f=>f.spell==='mend'&&f.start>=game.w.time-.2).length,2)
 assert.ok(Math.abs(p.heal.left-b.heal.left)<.1)
 assert.ok(p.heal.left<=casting(p,'share').force/2)
})
test('paid bindings persist on the object, unpick for free, reject replay and forged costs',()=>{
 const {p,b,lake,sew,game}=pair(),coat=p.worn.body
 const key=fitKey(p.ship),x=p.travel.x
 p.travel.x+=8;sew('bite','steel');p.travel.x=x
 assert.equal(p.goods.garnet,1)
 sew('bite',coat);assert.ok(!p.stitches?.[coat])
 sew('bite','steel');sew('lining',coat);sew('tide','figurehead')
 for(const k of ['garnet','moosehide','silverOre'])assert.equal(p.goods[k]||0,0)
 assert.notEqual(fitKey(p.ship),key)
 assert.equal(fitKey(p.ship,false),fitKey(design(p.ship),false))
 assert.ok(p.ship.tideKnot&&!b.ship.tideKnot)
 p.goods.garnet=1;sew('bite','steel');assert.equal(p.goods.garnet,1)
 p.will=50;feedStone(game,p.travel,'sword');assert.equal(p.will,57)
 p.chill=80;tickConditions(lake,p,.5,{});assert.equal(p.chill,0)
 const saved=new World(JSON.parse(JSON.stringify(lake.save()))),a=saved.add('a','Anna')
 assert.equal(a.stitches.steel,'bite')
 assert.equal(a.stitches[coat],'lining')
 assert.ok(a.ship.tideKnot)
 const box={}
 assert.equal(stow(a,box,coat),'')
 delete b.gear[coat]
 assert.equal(draw(b,box,coat),'')
 assert.equal(b.stitches[coat],'lining')
 sew('remove','steel')
 p.goods.garnet=0;sew('bite','steel')
 assert.ok(!p.stitches.steel)
 sew('untie','figurehead');assert.equal(fitKey(p.ship),key)
})
test('Silver Tears puts out one deck fire, then needs time to refill',()=>{
 const {p,sew,lake,w}=pair()
 sew('tide','figurehead')
 p.travel=null;Object.assign(p.ship,{active:true,x:8500,z:120,fire:8})
 tickNavy(lake);assert.equal(p.ship.fire,0)
 p.ship.fire=8;tickNavy(lake);assert.ok(p.ship.fire>0)
 w.time+=91;tickNavy(lake);assert.equal(p.ship.fire,0)
})
test('two copies share ornament geometry, never visibility',()=>{
 const a=new Group(),b=new Group(),p={stitches:{steel:'bite'}}
 for(const root of [a,b]){
  showBite(root,p,'steel')
  for(const id of ['lining','cuffKnot'])binding(root,id,true)
 }
 showBite(a,{},'steel')
 assert.equal(a.children.length,3)
 for(const [i,m] of b.children.entries()){
  assert.equal(m.geometry,a.children[i].geometry)
  assert.ok(m.visible&&m.geometry.attributes.position.count>20)
 }
 assert.ok(!a.children[0].visible)
})
