import test from 'node:test'
import assert from 'node:assert/strict'
import {makeAnnouncer} from '../src/placesUI.js'

function shore(t){
 let time=0
 const el={setAttribute(){},classList:{remove(){el.className=''}}}
 const panels={}
 globalThis.document={createElement:()=>el,body:{append(){},classList:{contains:()=>false}},getElementById:id=>panels[id]}
 t.after(()=>delete globalThis.document)
 t.mock.method(performance,'now',()=>time)
 const g={mode:'play',p:{tool:'hands',id:1},walker:{x:0,z:0},w:{province:{}}}
 const a=makeAnnouncer(g)
 function read(ms=0){
  time+=ms;a.update()
  return el.className==='on'&&!el.hidden?el.innerHTML:''
 }
 return {a,g,read,panels,el}
}
test('a water is announced once, with any rank on the same line of notices',t=>{
 const {a,read,el}=shore(t)
 const bay={type:'place',id:'westbay',n:5,rank:'Newcomer',gold:4,marks:6}
 a.event(bay)
 const text=read()
 assert.match(text,/West Bay/)
 assert.match(text,/Newcomer · \+100 silver/)
 assert.doesNotMatch(text,/Forty islands|waters named/)
 read(4000)
 assert.ok(el.hidden)
 a.event(bay)
 assert.equal(read(500000),'')
})
test('only one card is visible and its fade finishes inside four seconds',t=>{
 const {a,read,el}=shore(t)
 a.say('First','',{time:10,big:true})
 a.say('Second')
 assert.match(read(),/First/)
 assert.doesNotMatch(read(3400),/Second/)
 assert.equal(read(300),'')
 read(300)
 assert.ok(el.hidden)
 assert.match(read(16),/Second/)
})
test('work, fighting, conversation and tool panels interrupt even urgent cards',t=>{
 const {g,a,read,panels}=shore(t)
 for(const [obj,key,value] of [
  [g,'mode','survey'],[g,'mode','workshop'],[g,'mode','dialog'],
  ...['hammer','shovel','drill','pick'].map(k=>[g.p,'tool',k]),
  [g,'fight',true],[g,'aim',true],[g,'talking','someone'],[g,'sound',{talking:true}],
  [g,'earthTools',{active:true}],[g,'fit',{on:true}],[g,'quick',{active:true}],[panels,'pad-wheel',{hidden:false}],
  [panels,'notices',{childElementCount:1}]
 ]){
  const old=obj[key]
  a.say('A notice','',{now:true,urgent:true})
  assert.match(read(),/A notice/)
  obj[key]=value
  assert.equal(read(100),'',key)
  a.say('Another','',{now:true,urgent:true})
  assert.equal(read(100),'',key)
  obj[key]=old
 }
 g.mode='nav';g.helm={combat:true}
 assert.equal(read(),'')
})
test('saved waters and discoveries that expired under a tool panel stay in the book',t=>{
 const {g,a,read}=shore(t)
 a.remember(['westbay'])
 a.event({type:'place',id:'westbay',n:1})
 assert.equal(read(),'')
 g.quick={active:true}
 a.event({type:'place',id:'gooseislands',n:2})
 assert.equal(read(),'')
 g.quick.active=false
 assert.equal(read(5000),'')
 a.event({type:'place',id:'gooseislands',n:2})
 assert.equal(read(),'')
})
test('a landmark and a water with the same name share one announcement',t=>{
 const {a,read}=shore(t)
 a.event({type:'place',id:'westbay',n:1})
 a.say('The West Bay','',{spot:true})
 assert.match(read(),/West Bay/)
 read(4000)
 assert.equal(read(100),'')
})
test('ending a preview cancels both waiting and visible notices',t=>{
 const {a,read}=shore(t)
 let active=true
 const preview=()=>a.say('January preview','',{valid:()=>active})
 preview()
 assert.match(read(),/January/)
 active=false
 assert.equal(read(100),'')
 preview()
 assert.equal(read(),'')
})
