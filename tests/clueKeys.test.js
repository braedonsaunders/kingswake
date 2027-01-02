import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

test('written clues take the same reply keys as a face, leaving workshops alone',async t=>{
 const hooks=registerHooks({load(url,ctx,next){
  return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,ctx)
 }})
 t.after(()=>{hooks.deregister();delete globalThis.addEventListener;delete globalThis.matchMedia;delete globalThis.document})
 globalThis.addEventListener=()=>{}
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}})
 const {makeParley}=await import('../src/parley.js')
 const talk=makeParley({})
 let selected,selectors=[]
 const buttons=[0,1,2].map(i=>({disabled:i===1,closest:()=>null,getClientRects:()=>[{}],
  focus(){document.activeElement=this},click(){selected=i}}))
 const dialog={classList:{contains:()=>false},querySelectorAll:s=>selectors.includes(s)?buttons:[]}
 globalThis.document={getElementById:()=>dialog}
 assert.equal(talk.key('Digit1'),false)
 assert.equal(talk.key('KeyW'),false)
 selectors=['.replies button[data-say]']
 assert.ok(talk.key('Digit1'))
 assert.equal(selected,0)
 talk.key('Numpad2')
 assert.equal(selected,0)
 talk.key('Numpad3')
 assert.equal(selected,2)
 talk.key('ArrowDown')
 assert.equal(document.activeElement,buttons[0])
 talk.key('KeyS')
 assert.equal(document.activeElement,buttons[2])
 talk.key('KeyW')
 talk.key('KeyE')
 assert.equal(selected,0)
 assert.equal(talk.key('Escape'),false)
})
