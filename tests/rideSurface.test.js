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

test('left stick steers, RT accelerates and LT brakes through a stop without reversing',async()=>{
 const {rideInput}=await import('../src/rideInput.js')
 const pad={on:true,L:{x:.7,y:-1},down:()=>false,value:k=>k===7?.75:0}
 for(const kind of ['car','carriage','buggy','horse','plane']){
  const read=()=>rideInput(kind,{},()=>0,pad)
  const c=read()
  assert.equal(c.go,.75);assert.ok(c.turn>0)
  pad.L.y=1;assert.deepEqual(read(),c)
  pad.value=k=>k===6?.8:0
  assert.ok(read().brake)
  if(kind!=='plane')assert.equal(read().go,0)
  else assert.equal(read().climb,0)
  pad.L.y=-1;pad.value=k=>k===7?.75:0
 }
})
