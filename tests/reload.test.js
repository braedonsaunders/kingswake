import test from 'node:test'
import assert from 'node:assert/strict'
import {advanceReload} from '../server/combat.js'
import {interrupt} from '../server/reactions.js'
import {guns,loadTime,rounds,spare} from '../shared/arms.js'
import {gunPlay} from '../src/gunPlay.js'

function range(k){
 const p={gear:{[k]:true},goods:{ammo:20},loaded:{},tool:k}
 const world={w:{time:40},combat:{stances:new Map()},load(){
  if(!spare(p))return false
  for(const key in p.goods)p.goods[key]--
  return true
 }}
 const g={p:{},w:{time:40},clock:1,mode:'play',walker:{}}
 const s=gunPlay(g,{send(){},aim(){}})
 const sync=()=>{g.p=structuredClone(p);g.w.time=world.w.time}
 function tick(){
  world.w.time+=.1
  if(g.mode==='play')advanceReload(world,p)
  sync()
  for(let i=0;i<6;i++){g.clock+=1/60;s.update(1/60)}
 }
 tick()
 // R on the keyboard, X on the pad: a gun with rounds left has to be asked.
 const ask=()=>{if(rounds(p,k)&&!p.reload&&rounds(p,k)<guns[k].holds)p.reload={k,start:world.w.time,end:world.w.time+loadTime(k)};sync()}
 return {s,p,g,world,tick,sync,ask}
}
const breaks={
 swap(p,g,on,k){p.tool=on?'sword':k},
 menu(p,g,on){g.mode=on?'dialog':'play';if(on)p.reload=null},
 hit(p,g,on){p.stagger=on?g.w.time+.24:0},
 vehicle(p,g,on){g.walker.ride=p.ride=on?77:0},
 sprint(p,g,on){g.sprinting=on;p.sprintUntil=on?g.w.time+.24:0},
 ladder(p,g,on){p.rung=g.walker.rung=on},
 swim(p,g,on){p.swim=g.swim=on},
 row(p,g,on){p.row=g.walker.row=on}
}
for(const k in guns)test(k+' can resume after an interruption at every tenth of a second',()=>{
 const gun=guns[k],duration=loadTime(k)+(gun.each?(gun.holds-1)*gun.reload:0)
 for(const [name,cut] of Object.entries(breaks))for(let i=0;i<Math.ceil(duration*10);i++){
  const {s,p,g,tick,ask}=range(k)
  for(let j=0;j<i;j++)tick()
  const had=rounds(p,k),label=name+' at '+i/10
  cut(p,g,true,k);tick()
  assert.equal(s.load,null,label)
  assert.equal(p.reload,null,label)
  assert.equal(rounds(p,k),had,label)
  assert.equal(spare(p)+had,20,label)
  cut(p,g,false,k);ask()
  for(let j=0;j<Math.ceil(duration*10)+6;j++)tick()
  assert.equal(s.left(),gun.holds,label)
  assert.equal(spare(p),20-gun.holds,label)
  assert.equal(s.load,null,label)
  assert.equal(p.reload,null,label)
  assert.ok(s.trigger(),label)
 }
})
test('a frozen snapshot cannot hold the hands halfway through the stroke or start it twice',()=>{
 for(const k in guns){
  const {p,s,g,sync}=range(k)
  assert.ok(s.load)
  for(let j=0;j<240;j++){
   g.clock+=1/60
   s.update(1/60)
   if(j>180)assert.equal(s.load,null,k)
  }
  assert.equal(s.left(),0)
  p.loaded[k]=1;p.reload=null;sync()
  s.update(1/60)
  assert.equal(s.left(),1)
  assert.ok(s.trigger())
 }
})

test('a glancing hit interrupts a stroke without charging the lost round',()=>{
 const {s,p,g,world,tick,sync}=range('pistol')
 interrupt(world,p,{hard:false})
 assert.equal(p.reload,null)
 sync();s.update(1/60)
 assert.equal(s.load,null)
 assert.equal(spare(p),20)
 tick();assert.ok(p.reload&&s.load)
})

test('a gun with rounds left is not filled until asked, an empty one is',()=>{
 for(const k in guns){
  const {p,tick,ask}=range(k),holds=guns[k].holds
  if(holds>1){
   p.loaded[k]=holds-1;p.reload=null
   for(let j=0;j<80;j++)tick()
   assert.equal(rounds(p,k),holds-1,k+' filled itself');assert.equal(p.reload,null,k)
   ask();for(let j=0;j<40;j++)tick()
   assert.equal(rounds(p,k),holds,k+' was asked')
  }
  p.loaded[k]=0;p.reload=null
  for(let j=0;j<80;j++)tick()
  assert.equal(rounds(p,k),holds,k+' was empty')
 }
})
