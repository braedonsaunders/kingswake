import test from 'node:test'
import assert from 'node:assert/strict'
import {footHints} from '../src/controlHints.js'
import {needsCanoe} from '../shared/start.js'

test('on returning to the quay after defeat, the starter ship never displaces the canoe',()=>{
 const p={shipless:true,gear:{skiff:true},jobs:{open:{'shanty.cut':{}}}}
 assert.ok(needsCanoe(p))
 assert.ok(!needsCanoe({...p,mate:12}))
 assert.ok(!needsCanoe({...p,shipless:false}))
 p.jobs.open={'still.boat':{}}
 assert.ok(!needsCanoe(p))
})
test('fishing waits for open water and yields to danger, occupied hands and hidden controls',()=>{
 const g={p:{tool:'hands',gear:{rod:true},angling:{}},mode:'play',walker:{x:1,y:1,z:0,yaw:0},clock:0,shore:{height:(x,z)=>z<-4?-2:1}}
 const fish=()=>footHints(g).some(h=>h[0]==='K')
 g.opening={active:true}
 assert.ok(!fish())
 g.opening.active=false
 g.walker.yaw=Math.PI
 assert.ok(!fish())
 g.walker.yaw=0
 g.fight=true
 assert.ok(!fish())
 g.fight=false
 g.p.tool='axe'
 assert.ok(!fish())
 g.p.tool='hands'
 assert.ok(fish())
 assert.deepEqual(footHints(g,k=>k==='wheel'?'Y':'X'),[['Y','Hold for Fish']])
 g.options={controlHints:'off'}
 assert.deepEqual(footHints(g),[])
 g.options.controlHints='brief'
 g.clock=9
 assert.ok(!fish())
})

test('the pier gives the full eight seconds of help after the rescue fades',()=>{
 const g={p:{tool:'hands',gear:{rod:true},angling:{}},mode:'play',walker:{x:1,y:1,z:0,yaw:0},clock:0,shore:{height:()=>-2},wounds:{busy:()=>g.clock<6}}
 assert.deepEqual(footHints(g),[])
 g.clock=6
 assert.deepEqual(footHints(g),[['K','Fish from here']])
 g.clock=13.9
 assert.deepEqual(footHints(g),[['K','Fish from here']])
 g.clock=14
 assert.ok(!footHints(g).some(h=>h[0]==='K'))
})

test('a canoeist is never carried home by an imaginary crew',async()=>{
 const {rescueLines}=await import('../src/wounds.js')
 for(const cause of ['arrow','shot','fight','fall','beast',undefined]){
  const alone=rescueLines(cause,{shipless:true})
  assert.ok(alone.length)
  for(const [,text] of alone)assert.doesNotMatch(text,/crew/i)
  assert.deepEqual(rescueLines(cause,{shipless:true,mate:1}),rescueLines(cause,{shipless:false}))
 }
 assert.ok(rescueLines('arrow',{shipless:false}).some(([,text])=>text.includes('crew')))
})
