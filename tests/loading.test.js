import test from 'node:test'
import assert from 'node:assert/strict'
import {loadingStep,watchLoading} from '../src/loading.js'

test('the chart, the first real draw list and the camera all have work left after the title',()=>{
 const g={mode:'loading'},late={curtain:{left:()=>0}}
 const values=[],step=()=>values.push(loadingStep(g,late,0)[0])
 step()
 g.p={};step()
 g.shore={};step()
 g.scenery={};step()
 late.survey=.5;step()
 late.survey=1;step()
 g.mode='play';late.people=true;step()
 late.made=100;late.pending=65;step()
 late.pending=0;step()
 late.people=false;g.opening={warming:true,progress:0};step()
 g.opening.progress=1;step()
 g.opening.warming=false;step()
 assert.ok(values.every((v,i)=>v<1&&v>(values[i-1]??0)))
 assert.match(loadingStep(g,{curtain:{left:()=>15}},5000)[1],/15 left/)
})

test('only lifting fills the bar, and a second load starts fresh',t=>{
 let change,next,k,cleared=0
 const label={},bar={style:{setProperty(_,value){k=+value}}},view={replaceChildren(){cleared++}}
 const g={mode:'play',p:{},shore:{},scenery:{}}
 let lifting=false
 const el={hidden:true,classList:{contains:()=>lifting},querySelector:q=>({'.line':bar,'#loading-left':label,'.view':view})[q]}
 globalThis.MutationObserver=class{constructor(fn){change=fn}observe(){}}
 globalThis.requestAnimationFrame=fn=>{next=fn;return 0}
 globalThis.cancelAnimationFrame=()=>{next=null}
 t.after(()=>{delete globalThis.MutationObserver;delete globalThis.requestAnimationFrame;delete globalThis.cancelAnimationFrame})
 watchLoading(el,g,()=>undefined)
 el.hidden=false;change()
 assert.ok(k<1)
 const ready=k
 lifting=true;next()
 assert.equal(k,1)
 assert.equal(label.textContent,'')
 el.hidden=true;change()
 assert.equal(next,null)
 assert.equal(cleared,1)
 g.mode='loading';lifting=false
 el.hidden=false;change()
 assert.ok(k>0&&k<ready)
})
