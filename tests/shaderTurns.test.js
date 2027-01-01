import {test} from 'node:test'
import assert from 'node:assert/strict'
import {takeTurns,lookUp,curtain} from '../src/late.js'

const rest=()=>new Promise(done=>setTimeout(done,2))

test('shaders are prepared a few at a time in play and nearly all at once behind the loading screen',async()=>{
 const open=[];let loading=false,most=0
 const device={createRenderPipelineAsync:what=>new Promise(done=>{open.push(()=>done(what));most=Math.max(most,open.length)})}
 takeTurns(device,()=>loading,12)
 const shared={label:'a',vertex:{buffers:[{stride:4}]}},all=[]
 for(let i=0;i<20;i++){shared.label='p'+i;shared.vertex.buffers[0].stride=i;all.push(device.createRenderPipelineAsync(shared))}
 // Three empties its one description as soon as it has asked.
 shared.label='';shared.vertex.buffers.length=0
 assert.equal(open.length,4)
 assert.equal(device.turns.waiting,20)
 loading=true
 open.shift()();await rest()
 assert.equal(open.length,10)
 while(open.length){open.shift()();await rest()}
 const made=await Promise.all(all)
 assert.deepEqual(made.map(p=>[p.label,p.vertex.buffers[0].stride]),[...Array(20).keys()].map(i=>['p'+i,i]))
 assert.equal(device.turns.waiting,0)
 assert.equal(most,10)
})

test('one shader that fails does not hold up the rest',async()=>{
 const device={createRenderPipelineAsync:what=>what.bad?Promise.reject(Error('no')):Promise.resolve(what)}
 takeTurns(device,()=>false,4)
 const all=await Promise.allSettled([{bad:1},{bad:1},{bad:1},{a:1}].map(d=>device.createRenderPipelineAsync(d)))
 assert.deepEqual(all.map(r=>r.status),['rejected','rejected','rejected','fulfilled'])
})

test('a miner’s page looks at the surface now and then until nothing there is new',()=>{
 let t=0;const look=lookUp(()=>t),late={all:false,pending:0,made:5},at={x:0,z:0}
 const run=n=>{let k=0;for(let i=0;i<n;i++){t+=50;if(look(late,at)){k++;if(late.made<9)late.made++}}return k}
 assert.ok(run(400)<16)
 assert.equal(run(400),0)
 // Walked on under another part of the shore, there may be more.
 at.x=200
 assert.ok(run(400)>0)
 at.x=400;late.all=true
 assert.equal(run(400),0)
 late.all=false;late.pending=9
 assert.equal(run(400),0)
})

test('the curtain stays while a pile of shaders gets smaller, and not for ever',()=>{
 const turns={waiting:160,done:0},c=curtain(turns)
 assert.ok(c.holds(0));assert.equal(c.left(1000),0)
 for(let t=500;t<=40000;t+=500){turns.done+=2;turns.waiting=Math.max(0,160-turns.done);assert.equal(c.holds(t),t<12000||turns.waiting>6,'at '+t)}
 // Stuck: nothing finished for eight seconds.
 c.again();turns.waiting=90
 for(let t=50000;t<62000;t+=500)assert.ok(c.holds(t))
 assert.equal(c.left(61000),90)
 assert.ok(!c.holds(62000))
 // A pile that never ends lets go after a minute and a half.
 c.again();let t=100000
 while(c.holds(t)){t+=500;turns.done++}
 assert.equal(t,190000)
 // No card to ask: twelve seconds, as ever.
 const none=curtain(undefined);assert.ok(none.holds(0));assert.ok(!none.holds(12000))
})

test('what nobody can see yet is prepared only when it turns up, or in quiet moments on a quick computer',async()=>{
 const run=async(slow)=>{
  const made=[];let loading=true
  const device={createRenderPipelineAsync:what=>new Promise(done=>setTimeout(()=>{made.push(what.label);done(what)},slow))}
  takeTurns(device,()=>loading,8)
  const ask=(label,later)=>{device.turns.owner=label;device.turns.later=later;const p=device.createRenderPipelineAsync({label});device.turns.owner=null;device.turns.later=false;return p}
  const near=[ask('ground',false),ask('bear',true),ask('balloon',true),ask('water',false)]
  assert.equal(device.turns.waiting,2);assert.equal(device.turns.spare,2)
  await Promise.all([near[0],near[3]]);await rest()
  assert.deepEqual(made.sort(),['ground','water'])
  loading=false;device.turns.next()
  return {made,turns:device.turns,near}
 }
 const quick=await run(1);await Promise.all(quick.near)
 assert.equal(quick.turns.spare,0)
 const slow=await run(300);await rest()
 assert.equal(slow.turns.spare,2);assert.equal(slow.turns.waiting,0)
 // The bear walks out of the wood.
 assert.ok(slow.turns.promote('bear'));assert.equal(slow.turns.waiting,1)
 await slow.near[1]
 assert.ok(slow.made.includes('bear')&&!slow.made.includes('balloon'))
 assert.ok(!slow.turns.promote('bear'))
})

test('behind the loading screen the longest shaders go first, in play the first to be asked for',async()=>{
 for(const loading of [true,false]){
  const went=[],open=[];let held=true
  const device={createShaderModule:({code})=>({code}),createRenderPipelineAsync:what=>new Promise(done=>{went.push(what.label);open.push(done)})}
  takeTurns(device,()=>loading&&!held,4)
  const module=n=>device.createShaderModule({code:'x'.repeat(n)})
  const all=[10,20,500,30,900,40].map((n,i)=>device.createRenderPipelineAsync({label:'p'+i,vertex:{module:module(5)},fragment:i?{module:module(n)}:undefined}))
  held=false
  while(open.length){open.shift()();await rest()}
  await Promise.all(all)
  assert.deepEqual(went,loading?['p0','p1','p4','p2','p5','p3']:['p0','p1','p2','p3','p4','p5'])
 }
})
test('Twins of one program wait for each other, and something else goes meanwhile',async()=>{
 const made=[],open=[],device={createShaderModule:w=>({...w}),createRenderPipelineAsync:what=>new Promise(go=>{made.push(what.label);open.push(go)})}
 takeTurns(device,()=>true,6)
 const big=device.createShaderModule({code:'x'.repeat(90)}),small=device.createShaderModule({code:'x'.repeat(20)}),v=device.createShaderModule({code:'v'})
 const ask=(label,module)=>device.createRenderPipelineAsync({label,vertex:{module:v},fragment:{module}})
 const all=[ask('a',big),ask('b',big),ask('c',big),ask('d',small)]
 assert.deepEqual(made,['a','d'])
 open[0]();await new Promise(r=>setTimeout(r));assert.deepEqual(made,['a','d','b'])
 open[2]();await new Promise(r=>setTimeout(r));assert.deepEqual(made,['a','d','b','c'])
 open[1]();open[3]();await Promise.all(all)
})
