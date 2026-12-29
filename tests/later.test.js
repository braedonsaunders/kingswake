import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {later} from '../src/later.js'

test('what has not arrived yet is at rest, a wish to open it waits, and then it is simply there',async()=>{
 const said=[];let made=0
 const part=later(async()=>{made++;let on=false;return {open(k){on=true;said.push(k);return k},get on(){return on},draw:()=>'drawn',ending:()=>'the end'}},{values:['on'],waits:['open'],rest:{ending:()=>''}})
 assert.equal(part.on,undefined);assert.equal(part.draw(1),undefined);assert.equal(part.ending(),'');assert.equal(part.ready,false);assert.equal(made,0)
 await Promise.all([part.open('a'),part.open('b')])
 assert.deepEqual(said,['a','b']);assert.equal(made,1)
 assert.equal(part.on,true);assert.equal(part.draw(),'drawn');assert.equal(part.ending(),'the end');assert.equal(part.open('c'),'c');assert.equal(part.ready,true)
})
test('a line that drops is tried again',async()=>{
 let n=0;const part=later(async()=>{if(!n++)throw new Error('gone');return {open:()=>'here'}},{waits:['open']})
 await assert.rejects(part.open());assert.equal(await part.open(),'here')
})
test('values can carry a fallback in rest before the module arrives',async()=>{
 let tab='places'
 const part=later(async()=>({get tab(){return tab},show(k){tab=k}}),{values:['tab'],waits:['show'],rest:{tab:'places'}})
 assert.equal(part.tab,'places')
 await part.show('towns')
 assert.equal(part.tab,'towns')
})
test('waits preserve every argument and callback through the load wait',async()=>{
 const calls=[]
 const part=later(async()=>({open(a,b,cb){calls.push([a,b]);cb?.('ok');return 'done'}}),{waits:['open']})
 let got=''
 const res=await part.open(1,{x:2},v=>{got=v})
 assert.equal(res,'done');assert.equal(got,'ok');assert.deepEqual(calls,[[1,{x:2}]])
})
test('everything main.js puts off lists what is read from it and not called',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8')
 const parts=main.split("later(()=>import('./").slice(1).map(t=>[t,t.slice(0,t.indexOf('.js')),/values:\[([^\]]*)\]/.exec(t.slice(0,900))?.[1]||''])
 assert.ok(parts.length>=5)
 for(const [,file,list] of parts){
  const source=readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8')
  for(const [,name] of source.matchAll(/[{,\n ]get (\w+)\(\)/g))assert.ok(list.includes("'"+name+"'"),file+'.'+name)
 }
})
test('crossing.js clears failed deferred navy and realm loads so dropped lines retry',()=>{
 const src=readFileSync(new URL('../src/crossing.js',import.meta.url),'utf8')
 assert.match(src,/navyLoad=null/)
 assert.match(src,/bookLoad=null/)
 assert.match(src,/realmReq/)
})
