import test from 'node:test'
import assert from 'node:assert/strict'
import {schedule,layout,frameGraph} from '../src/webgpu/graph.js'

test('only work reaching the screen runs, in dependency order',()=>{
 const passes=[
  {name:'screen',reads:['c']},{name:'unused',writes:['d']},
  {name:'filter',reads:['b'],writes:['c']},{name:'blur',reads:['a'],writes:['b']},
  {name:'world',writes:['a'],reads:['visible']},{name:'compute',writes:['visible']}
 ]
 const order=schedule(passes)
 assert.deepEqual(order.map(p=>p.name),['compute','world','blur','filter','screen'])
 const targets=new Map(['a','b','c','d'].map(n=>[n,{}]))
 const {names,bytes}=layout(order,targets,10,20)
 assert.equal(names.get('a').slot,names.get('c').slot)
 assert.notEqual(names.get('a').slot,names.get('b').slot)
 assert.equal(bytes,3200)
 assert.throws(()=>schedule([...passes,{writes:['c']}]),/Two writers/)
 assert.throws(()=>schedule([{name:'loop',reads:['a'],writes:['a'],keep:true}]),/Cycle/)
})

test('compute can use last frame before the world draws this frame',()=>{
 const graph=frameGraph({renderer:{}}),calls=[]
 let previous,node
 graph.target('colour',{history:true})
 graph.target('depth',{depth:true})
 graph.pass('present',{reads:['colour'],draw({read}){assert.equal(read('colour'),node)}})
 graph.pass('world',{reads:['visible'],writes:['colour','depth'],draw({write,read}){
  calls.push('world')
  assert.equal(read('depth').value,write('colour').depthTexture)
  node??=read('colour')
  assert.equal(node.value,write('colour').texture)
  assert.notEqual(node.value,read('colour',{before:true}).value)
  previous=node.value
 }})
 graph.compute('cull',{writes:['visible'],reads:[{name:'colour',before:true}],run({read}){
  calls.push('cull')
  if(previous)assert.equal(read('colour',{before:true}).value,previous)
 }})
 graph.resize(10,20)
 graph.run();graph.run()
 assert.deepEqual(calls,['cull','world','cull','world'])
 assert.match(graph.describe(),/4800 bytes/)
 graph.dispose()
})
