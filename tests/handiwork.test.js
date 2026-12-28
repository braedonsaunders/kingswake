import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {verdict,order,weigh,seized,words,hollow,heard,stack} from '../shared/handiwork.js'
import {quests} from '../shared/quests.js'

test('the silence after a drum beat is the answer the page would have given',()=>{
 const said=quests.thorn.pages.stroke.choices.map(c=>c.label)
 assert.deepEqual([6,7,8].map(n=>said[verdict(n)]),['Stop at six.','Strike a seventh.','Strike twice more.'])
 for(const n of [0,1,5,9])assert.equal(verdict(n),-1)
})
test('two words on the pan order what they say, and only six ounces is right',()=>{
 const page=quests.cairn.pages.guess
 for(const a of words)for(const b of words){
  if(a===b)continue
  const c=page.choices[order([a,b])];assert.ok(c,a+' '+b)
  for(const w of [a,b])assert.match(c.label.toLowerCase(),new RegExp(w))
  assert.equal(c.to==='true',weigh([a,b])===seized)
 }
 assert.equal(order(['king']),-1);assert.equal(order([]),-1)
})
test('one brick is hollow, its neighbours ring, and it is not the same for everybody',()=>{
 const n=stack.across*stack.up,all=new Set()
 for(let p=1;p<60;p++){
  const at=hollow(p);assert.ok(at>=0&&at<n);assert.equal(hollow(p),at);all.add(at)
  const l=Array.from({length:n},(_,i)=>heard(i,at));assert.equal(l.filter(k=>k==='hollow').length,1);assert.ok(l.filter(k=>k==='near').length>=3&&l.includes('solid'))
 }
 assert.ok(all.size>8)
})
test('every page that is done with the hands is a page',()=>{
 const src=readFileSync(new URL('../src/handiwork.js',import.meta.url),'utf8'),keys=[...src.matchAll(/^ '([a-z]+)\/([a-z]+)':\{/gm)]
 assert.equal(keys.length,6)
 for(const [,id,page] of keys)assert.ok(quests[id]?.pages[page],id+'/'+page)
})
