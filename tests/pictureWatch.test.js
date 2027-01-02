import test from 'node:test'
import assert from 'node:assert/strict'
import {pictureWatch} from '../src/pictureWatch.js'

function browser(t){
 const dom={addEventListener(){},hidden:false}
 for(const [key,value]of Object.entries({window:dom,document:dom,innerWidth:1920,innerHeight:1080,devicePixelRatio:1})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key)
  Object.defineProperty(globalThis,key,{value,configurable:true})
  t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]})
 }
}

test('a stall belongs to the preceding picture, with new shaders distinct from pending ones',t=>{
 browser(t)
 const g={settled:true,mode:'play',options:{quality:'high'},mirror:{on:false}}
 const turns={waiting:75,done:4,spare:1},messages=[]
 const r={domElement:{width:1920,height:1080},info:{},backend:{},gpu:{device:{turns},faults:[]}}
 const watch=pictureWatch(g,r,msg=>messages.push(msg))
 watch.frame(1,true)
 watch.finish(63)
 turns.done+=4;turns.waiting-=3;turns.spare--
 g.mirror.on=true
 watch.frame(772,false)
 assert.match(watch.story.at(-1),/loading stood still 771 ms, frame work 63 ms, shaders 0 new 72 pending/)
 g.mirror.on=false
 watch.finish(921)
 turns.done+=72;turns.waiting=0
 watch.frame(1779,false)
 assert.match(watch.story.at(-1),/character stood still 1007 ms, frame work 921 ms, shaders 0 new 0 pending/)
 for(let i=0;i<3;i++)watch.frame(1979+200*i,false)
 for(let i=2400;i<60900;i+=10)watch.frame(i,false)
 const report=messages.find(o=>o.event==='slow')
 assert.match(report.why,/MB JS heap .* 5 over 120 ms \[loading 1, character 1, play 3\]/)
})

test('a slow minute reports the helm at water level, a raised ship or the walker ashore',t=>{
 browser(t)
 const g={settled:true,mode:'nav',options:{quality:'high'},p:{ship:{active:true,hull:'skiff',x:-34568.47,z:4643.01},tool:'hands'}}
 const r={domElement:{width:1920,height:1080},info:{},gpu:{device:{},faults:[]}}
 const reports=[],watch=pictureWatch(g,r,msg=>{if(msg.event==='slow')reports.push(msg.why)})
 let ms=0
 function minute(){
  const n=reports.length
  for(let i=0;i<2000&&reports.length===n;i++)watch.frame(ms+=40,false)
  assert.equal(reports.length,n+1)
  return reports.at(-1)
 }
 assert.match(minute(),/at -34568,0,4643 aboard skiff with hands/)
 g.walker={x:4,y:5,z:6}
 Object.assign(g.p.ship,{lift:37.8,hull:'airship'})
 assert.match(minute(),/at -34568,38,4643 aboard airship/)
 g.mode='play'
 assert.match(minute(),/at 4,5,6 with hands/)
 delete g.walker
 assert.match(minute(),/position unknown/)
})
