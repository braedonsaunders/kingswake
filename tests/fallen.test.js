import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {hold} from '../shared/fallen.js'
import {makeWounds} from '../src/wounds.js'

const site={x:-17290,z:-2500}
function lake({away=0}={}) {
 const events=[],world=new World(undefined,m=>events.push(m)),a=world.add('a','Ann'),b=world.add('b','Bo')
 for(const [p,x] of [[a,0],[b,1.4+away]]){p.travel={x:site.x+x,z:site.z,y:world.atlas.height(site.x+x,site.z),yaw:0,pitch:0,steps:0};p.district='';p.ship.active=false}
 const run=n=>{for(let i=0;i<n*10;i++)world.tick()}
 run(.2);return {world,a,b,events,run,fell:()=>{b.hp=0;return world.marches.fallen(b.travel)}}
}

test('near a friend one goes down and is helped up',()=>{
 const {world,a,b,events,run,fell}=lake();assert.ok(fell());assert.ok(b.down);assert.equal(b.hp,0)
 run(2);assert.equal(b.hp,0,'nothing mends by itself');assert.ok(b.down)
 world.action(b,{type:'attack'});world.action(b,{type:'use',slot:1});assert.equal(b.hp,0)
 world.action(a,{type:'fallen',op:'lift',id:b.id});run(1.5);assert.ok(b.down.k>.4&&b.down.k<.6,'half way '+b.down.k);assert.equal(b.down.by,a.id)
 run(1.8);assert.ok(!b.down);assert.ok(b.hp>=40);assert.ok(!a.lifting)
 assert.ok(events.some(m=>m.type==='fallen'&&m.op==='up'&&m.helper==='Ann'))
})

test('left alone they are carried home, and with nobody near they are carried at once',()=>{
 const {b,run,fell}=lake();fell();const at={...b.travel};run(hold-2);assert.ok(b.down);run(4);assert.ok(!b.down);assert.equal(b.hp,75);assert.ok(Math.hypot(b.travel.x-at.x,b.travel.z-at.z)>5)
 const far=lake({away:900});assert.equal(far.fell(),false)
})

test('two fallen friends do not wait for each other',()=>{
 const {world,a,b,run,fell}=lake();fell();a.hp=0;assert.equal(world.marches.fallen(a.travel),false);world.marches.rescue(a.travel);a.travel.x+=2000
 run(3.6);assert.ok(!b.down);assert.equal(b.hp,75)
})

test('a helper who walks off has let go, a blow sets them back, and giving up is allowed',()=>{
 const {world,a,b,run,fell}=lake();fell();const say=()=>world.action(a,{type:'fallen',op:'lift',id:b.id})
 say();run(1);a.travel.x-=5;run(.3);assert.ok(!a.lifting);a.travel.x+=5;run(1);assert.ok(b.down.k<.3)
 say();run(1);{const k=b.down.k;a.hp-=15;run(.1);assert.ok(b.down.k<k);assert.ok(a.lifting)}
 say();run(.4);world.action(a,{type:'fallen',op:'stop'});assert.ok(!a.lifting)
 world.action(b,{type:'fallen',op:'yield'});assert.ok(!b.down);assert.equal(b.hp,75)
})

test('nothing of it is kept in a save',()=>{
 const {world,b,fell}=lake();fell();const w=new World(JSON.parse(JSON.stringify(world.save())),()=>{}),q=w.add('b','Bo');assert.ok(!q.down);assert.ok(q.hp>0)
})

test('death text fits how you went down and never says A long way down on flat ground',()=>{
 const els=[]
 const origDoc=globalThis.document
 const hud={append(){}}
 globalThis.document={
  querySelector:()=>hud,
  createElement:()=>{const head={},text={},e={id:'',innerHTML:'',hidden:false,style:{setProperty(){}},setAttribute(){},append(){},firstChild:{firstChild:head,lastChild:text,append(){}},get said(){return head.textContent+' '+text.textContent}};els.push(e);return e},
  body:{append(){},classList:{add(){},remove(){}}}
 }
 try{
  const w=makeWounds({})
  for(let i=0;i<24;i++){
   w.begin({fell:'Still Water',cause:'fight'},()=>{})
   assert.ok(!els[1].said.includes('A long way down'),'fight death should never say A long way down')
  }
  w.begin({fell:'Still Water',cause:'shot'},()=>{})
  assert.match(els[1].said,/lead|fire|shot|smoke/i)
  w.begin({fell:'Still Water',cause:'beast'},()=>{})
  assert.match(els[1].said,/beast|maul|teeth|claws/i)
  w.begin({fell:'Still Water',cause:'fall'},()=>{})
  assert.match(els[1].said,/A long way down/)
 }finally{globalThis.document=origDoc}
})
