import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {bridges} from '../shared/roads.js'
import {yearStartFor} from '../shared/season.js'
import {driveStep,park,report} from '../shared/driving.js'
import {rideSurface} from '../src/rideSurface.js'
import {rideSound} from '../src/rideSound.js'
import {bank} from '../src/soundbank.js'
import {snowTracks} from '../src/snowTracks.js'
const fx=JSON.parse(readFileSync('public/sound/fx/index.json'))
const shore={height:()=>-.2,water:()=>true}
const {x,z,p}=bridges.find(o=>o.long>20&&o.p.length===2),y=p[0][1]
const deck={x,y,z,yaw:Math.atan2(p[1][0]-p[0][0],p[0][2]-p[1][2])}
test('planks cover water, winter covers dirt and open shallows throw spray',()=>{
 assert.equal(rideSurface(shore,x,y,z,false,false).kind,'board')
 assert.equal(rideSurface(shore,0,0,0,false,false).kind,'water')
 assert.equal(rideSurface(shore,0,0,0,true,true).kind,'snow')
 assert.equal(rideSurface({height:()=>2},0,2,0,false,true).kind,'snow')
})
test('hooves and wheels use the recorded hits and loops for each surface',async()=>{
 for(const [at,month,hit,loop] of [[deck,7,'hoof-board','ride-board'],[{x:0,y:2,z:0,yaw:0},1,'hoof-snow','ride-snow'],[{x:0,y:0,z:0,yaw:0},7,'step-shallow','wash']]){
  const used=[],param={setTargetAtTime(){}},node={gain:{...param},frequency:param,playbackRate:param,connect:()=>node,start(){}}
  const ctx={state:'running',currentTime:1,createGain:()=>node,createBiquadFilter:()=>node,createBufferSource:()=>node}
  const sound={ctx,beds:{},index:async()=>fx,emit:k=>used.push(k),buffer:async k=>used.push(k)}
  const g={w:{time:700,yearStart:yearStartFor(700,month)},shore:month===1?{height:()=>2}:shore,sound}
  const m={see:{},at}
  rideSound(g).update(.05,{kind:'buggy',u:3},m)
  await new Promise(resolve=>setImmediate(resolve))
  assert.ok(bank[hit]&&fx[hit].at.length>0&&fx[loop].loop)
  assert.ok(used.includes(hit)&&used.includes('fx/'+loop),used.join(','))
 }
})
test('braking locks the rear wheels and leaves a pair of short fading marks',()=>{
 const world={height:()=>0,iced:()=>false,bite:()=>.8,road:()=>true,free:()=>true,near:()=>[]}
 const s=park(world,{kind:'car',x:0,z:0,y:0,yaw:0,v:13})
 driveStep(world,s,{hand:true},.02)
 assert.ok(report(1,s).locked&&s.skid>.5)
 const scene=new T.Scene(),marks=snowTracks(scene,true),m={}
 for(const side of [-1,1])for(const d of [0,.25,6])marks.skid(m,1,side,side*.82,d*.1,d)
 marks.finish(1);assert.equal(scene.children[0].count,2)
 marks.finish(12);assert.equal(scene.children[0].count,0)
 driveStep(world,s,{},.02);assert.ok(!s.locked)
})

test('left stick steers, RT accelerates, LT or the stick pulled back is S',async()=>{
 const {rideInput}=await import('../src/rideInput.js')
 const none=()=>0,S=k=>Number(k==='KeyS'),pad={on:true,L:{x:0,y:0},down:()=>false,value:()=>0},off={...pad,on:false}
 for(const kind of ['car','carriage','buggy','horse','plane']){
  const read=()=>rideInput(kind,{},none,pad),key=rideInput(kind,{},S,off)
  pad.L={x:.7,y:-1};pad.value=k=>k===7?.75:0
  assert.equal(read().go,.75);assert.ok(read().turn>0)
  pad.L={x:.7,y:.9};assert.equal(read().go,.75,'the throttle wins over a stick that slips back')
  pad.value=none;pad.L={x:.9,y:.5};assert.equal(read().go,0,'steering hard is not reversing')
  pad.L={x:0,y:-1};assert.equal(read().go,0,'a stick pushed forward is no throttle')
  for(const press of [()=>{pad.L={x:0,y:1};pad.value=none},()=>{pad.L={x:0,y:0};pad.value=k=>Number(k===6)}]){
   press();const c=read();assert.equal(c.go,-1);assert.deepEqual([c.go,!!c.brake],[key.go,!!key.brake])
   if(kind==='plane')continue
   // From speed to a stop and on backwards, as far as S goes in the same time.
   const world={height:()=>0,iced:()=>false,bite:()=>.8,road:()=>true,free:()=>true,near:()=>[]},run=c=>{const s=park(world,{kind,x:0,z:0,y:0,yaw:0,v:6});for(let i=0;i<360;i++)driveStep(world,s,c,1/60);return s}
   const a=run(c),b=run(key);assert.ok(a.u<-.8,kind+' '+a.u);assert.ok(Math.abs(a.u-b.u)<.05)
  }
  pad.value=none;pad.L={x:0,y:0}
 }
})
