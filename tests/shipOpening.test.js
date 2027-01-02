import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts,placePlayer} from '../server/starts.js'
import {World} from '../server/world.js'
import {offset,range,sinkingTime} from '../shared/navy.js'
import {makeFoundered} from '../src/foundered.js'

test('the recovery screen leaves the sinking visible until the last two seconds',t=>{
 const saved=globalThis.document
 t.after(()=>{if(saved)globalThis.document=saved;else delete globalThis.document})
 const style={setProperty(k,v){this[k]=v}}
 globalThis.document={createElement:()=>({style,setAttribute(){}}),body:{append(){}},addEventListener(){}}
 const ship={active:true,lost:720,x:21666,z:-4341},w={},screen=makeFoundered({mode:'nav',w,p:{ship}})
 const shade=age=>{
  w.time=ship.lost+age
  screen.update(1/60)
  return style['--k']
 }
 assert.equal(shade(12),0)
 assert.equal(shade(sinkingTime-2),0)
 assert.ok(shade(sinkingTime-1)>0&&style['--k']<1)
 assert.equal(shade(sinkingTime),1)
})

function start(id='ship-warden'){
 const point=starts.get(id)
 const world=buildStart(point,[{key:'rowan',name:'Rowan'}])
 return {world,s:world.people.rowan.ship,f:world.w.fleet}
}
function fire(world,p){
 world.action(p,{type:'navy',op:'fire',bank:'deck',target:offset(p.ship,0,-145),rev:p.ship.rev})
}
function wait(world,n){
 for(let i=0;i<n;i++)world.tick()
}
test('the Warden waits through the invitation and a reload, then fires on the same deadline',()=>{
 const game=start(),w=new World(JSON.parse(JSON.stringify(game.world.save())))
 const host=w.add('rowan','Rowan'),s=host.ship,f=w.w.fleet,hp=s.hp
 const mark=w.w.time
 wait(w,500)
 assert.equal(s.hp,hp)
 assert.equal(s.rig,100)
 const guest=w.add('iris','Iris')
 placePlayer(w,guest,1,starts.get('ship-warden'))
 w.w.time=mark+179
 wait(w,5)
 assert.equal(f.holdFire.until,mark+180)
 assert.equal(s.hp,hp)
 assert.equal(guest.ship.hp,guest.ship.rating)
 assert.ok(!f.shots.length)
 wait(w,500)
 assert.ok(!f.holdFire)
 assert.ok(s.hp<hp||guest.ship.hp<guest.ship.rating)
})
test('a real shot from the host ends the opening, a guest or a gun still loading does not',()=>{
 const {world,s,f}=start(),p=world.people.rowan,guest=world.add('iris','Iris')
 placePlayer(world,guest,1,starts.get('ship-warden'))
 fire(world,guest)
 assert.ok(f.shots.some(q=>q.id===guest.ship.id))
 s.ready.deck=world.w.time+5
 fire(world,p)
 assert.ok(f.holdFire)
 s.ready.deck=0
 fire(world,p)
 assert.ok(f.shots.some(q=>q.id===s.id))
 assert.ok(!f.holdFire)
})
test('the captain can sail into the fight before the invitation expires',()=>{
 const {world,s,f}=start()
 world.action(world.people.rowan,{type:'navy',op:'canvas',sail:2,rev:s.rev})
 world.tick()
 assert.ok(f.holdFire)
 for(let n=0;n<500&&f.holdFire;n++)world.tick()
 assert.ok(f.enemies.some(e=>e.hunt==='warden'&&range(s,e)<120))
 assert.ok(!f.holdFire)
})

for(const end of ['hail','shot','timeout'])test('Wick gives a full warning after an early guest hail and a host '+end,()=>{
 const {world,s,f}=start('ship-night'),guest=world.add('iris','Iris')
 placePlayer(world,guest,1,starts.get('ship-night'))
 const e=f.enemies.find(o=>o.hunt==='night'&&!o.post)
 const hail=p=>world.action(p,{type:'navy',op:'pursue',id:e.id,rev:p.ship.rev})
 hail(guest)
 wait(world,90)
 assert.deepEqual(e.ruse.hands,[guest.ship.id])
 assert.ok(f.holdFire)
 assert.equal(e.ruse.pass,0)
 if(end==='hail'){
  hail(world.people.rowan)
  assert.deepEqual(e.ruse.hands,[guest.ship.id,s.id])
 }else if(end==='shot')fire(world,world.people.rowan)
 else{
  f.holdFire.until=world.w.time
  world.tick()
 }
 assert.ok(!f.holdFire)
 for(let i=0;i<25&&!e.aimAt;i++)world.tick()
 assert.equal(e.ruse.pass,0)
 assert.ok(e.aimAt-world.w.time>=3.4)
 wait(world,37)
 assert.equal(e.ruse.pass,1)
})

test('only naval combat starts get a single invitation window',()=>{
 for(const id of ['three-stars','six-stars','together','apart','ship-gold','ship-queen']){
  const {world,s,f}=start(id)
  const hp=s.hp
  wait(world,160)
  assert.equal(f.holdFire.host,s.id,id)
  assert.equal(s.hp,hp,id)
  assert.ok(!f.shots.some(q=>q.id<0),id)
 }
 assert.ok(!start('brig').f.holdFire)
})
