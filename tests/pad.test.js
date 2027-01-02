import test,{after} from 'node:test'
import assert from 'node:assert/strict'
// Just enough of a browser for a controller to be plugged into.
let held=[],axes=[0,0,0,0],plugged=true,mapping='standard',clock=1000,classes=new Set(),felt=[]
const root={dataset:{},classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)},querySelectorAll:()=>[]}
const css=new Map()
globalThis.document={hidden:false,body:root,documentElement:{style:{setProperty:(k,v)=>css.set(k,v)}},querySelectorAll:()=>[]}
const actuator={playEffect:(_,o)=>{felt.push([Math.round(o.strongMagnitude*100),Math.round(o.weakMagnitude*100),o.duration]);return Promise.resolve('complete')}}
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>plugged?[{index:0,connected:true,mapping,axes,vibrationActuator:actuator,buttons:Array.from({length:17},(_,i)=>({pressed:held.includes(i),value:+held.includes(i)}))}]:[null]}})
Object.defineProperty(performance,'now',{configurable:true,value:()=>clock})
const {pad,words,layout}=await import('../src/pad.js')
let page='foot';pad.where(()=>page);pad.setup({buttons:{},vibration:true})
const step=(ms=16,down=held)=>{clock+=ms;held=down;pad.poll()}
after(()=>{plugged=false;pad.poll()})
test('a controller says hello with its first press and only answers the next one',()=>{
 step(16,[]);assert.equal(pad.on,false)
 plugged=false;step();plugged=true
 step(16,[0]);assert.equal(pad.on,true);assert.ok(classes.has('pad'));assert.equal(pad.hit('jump'),false)
 step(60,[]);step(16,[0]);assert.equal(pad.hit('jump'),true);assert.equal(pad.hit('jump'),false);step(16,[])
})
test('one button carries a tap and a hold',()=>{
 step(16,[3]);step(90);step(16,[]);assert.equal(pad.tap('wheel'),true);assert.equal(pad.tap('wheel'),false)
 step(400,[3]);step(200);assert.ok(Number(css.get('--held'))>0);assert.ok(pad.held('wheel')>190);pad.take('wheel');step(40,[]);assert.equal(Number(css.get('--held')),0);assert.equal(pad.tap('wheel'),false)
})
test('a button held through a change of page belongs to the old page',()=>{
 step(16,[0,6]);assert.equal(pad.down('guard'),true)
 page='menu';step();assert.equal(pad.down('guard'),false);assert.equal(pad.hit(0),false)
 step(16,[]);page='foot';step();step(16,[6]);assert.equal(pad.down('guard'),true);step(16,[])
})
test('sticks rest inside a dead zone, reach full tilt and keep their direction',()=>{
 axes=[.12,-.1,0,0];step();assert.equal(pad.L.d,0)
 axes=[.7,-.7,0,0];step();assert.ok(pad.L.d>.98);assert.ok(Math.abs(pad.L.x+pad.L.y)<1e-9)
 axes=[0,0,.4,0];step();assert.ok(pad.R.x>.02&&pad.R.x<.3);axes=[0,0,0,0];step()
})
test('a pad without the standard layout is read all the same',()=>{
 mapping='';axes=[0,0,-1,.9,0,1,0,-1];step(16,[9]);step()
 assert.ok(pad.down('attack'));assert.ok(!pad.down('guard'));assert.ok(pad.down('food'));assert.ok(pad.R.x>.5);assert.ok(pad.down('run'))
 mapping='standard';axes=[0,0,0,0];step(16,[])
})
test('written hints name the buttons, and leave other words alone',()=>{
 page='foot';step(16,[2]);step(16,[])
 assert.equal(words('Tap comma to catch an arrow.'),'Open the Y wheel and tap RB to catch an arrow.')
 assert.equal(words('Hold comma for quiet water.'),'Open the Y wheel and hold RB for quiet water.')
 assert.equal(words('Chestnut  ·  Minus or the wheel to call.'),'Chestnut  ·  Hold Y and choose Call horse.')
 assert.equal(words('Backslash or the wheel to wait and come.'),'Hold Y and choose Wait here or Call dog.')
 assert.equal(words('Hold R or LB to choose a spell.'),'Hold LB to choose a spell.')
 assert.equal(words('Plan a building with B, then work beside it'),'Plan a building with D-pad down, then work beside it')
 assert.equal(words('Open the council  ·  G'),'Open the council  ·  Y wheel')
 assert.equal(words('Moth wants a game  ·  Y to sit down'),'Moth wants a game  ·  Y to sit down')
 assert.equal(words('A Boat for the Goose'),'A Boat for the Goose');assert.equal(words('Pine-Reach  ·  A letter'),'Pine-Reach  ·  A letter')
 assert.equal(words('1 of 127 waters named'),'1 of 127 waters named')
 page='helm';step();assert.equal(words('Shoals ahead  ·  Space to anchor'),'Shoals ahead  ·  A to anchor')
})
test('rumble respects vibration setting and wake activates a connected pad',()=>{
 felt.length=0;clock+=500;pad.setup({buttons:{},vibration:true})
 pad.rumble(.6,.4,150);assert.deepEqual(felt,[[60,40,150]])
 felt.length=0;clock+=500;pad.setup({buttons:{},vibration:false})
 pad.rumble(.9,.8,200);assert.deepEqual(felt,[])
 pad.setup({buttons:{},vibration:true})
 plugged=false;step();assert.equal(pad.on,false)
 plugged=true;pad.wake();assert.equal(pad.on,true);assert.ok(classes.has('pad'))
})
test('every action has a button of its own',()=>{const n=Object.values(layout);assert.equal(new Set(n).size,n.length);assert.equal(n.length,16)})

test('a short press between frames cannot both turn a spell page and cycle tools',()=>{
 page='foot';step(16,[])
 // The sampling timer sees down and up before the next picture.
 const quick=()=>{clock+=16;held=[5];pad.wake();clock+=64;held=[];pad.wake();step()}
 quick()
 assert.equal(pad.hit('next'),true)
 assert.equal(pad.tap('next'),false)
 quick()
 assert.equal(pad.tap('next'),true)
 assert.equal(pad.hit('next'),false)
})

test('releasing a wheel leaves Orders on its first button until the stick returns',()=>{
 axes=[0,1,0,0];step();assert.equal(pad.L.y,1)
 pad.releaseWheel()
 assert.equal(pad.L.d,0)
 page='menu';axes=[0,.9,.8,0];step()
 assert.equal(pad.L.d,0)
 assert.ok(pad.R.x>0)
 axes=[0,0,0,0];step()
 axes=[0,1,0,0];step();assert.equal(pad.L.y,1)
 axes=[0,0,0,0];step()
})
