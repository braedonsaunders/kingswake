import test from 'node:test'
import assert from 'node:assert/strict'
import {tread} from '../src/tread.js'
// Somebody walking at an even 1.5 m/s, told of ten times a second over a line
// that is never quite on time, and drawn sixty times a second.
function walk(late){
 const o={},news=[];for(let k=0;k<60;k++)news.push({stamp:k*.1,x:k*.15,at:k*.1+late(k)})
 let w={time:0,stamp:0},last=null;const steps=[]
 for(let f=0;f<340;f++){
  const t=f/60;while(news.length&&news[0].at<=t){const n=news.shift();w={stamp:n.stamp,x:n.x}}
  w.time=t;const s=tread(o,{x:w.x||0,y:0,z:0},w);if(last!==null&&t>1)steps.push(s.x-last);last=s.x
 }
 return steps
}
test('a stranger walks evenly though news of them comes in pieces',()=>{
 const steps=walk(()=>0),mean=1.5/60
 assert.ok(Math.min(...steps)>mean*.8&&Math.max(...steps)<mean*1.2,[Math.min(...steps),Math.max(...steps)].join())
})
test('and nearly so when the news is late now and then',()=>{
 const steps=walk(k=>.02*(k%3)),mean=1.5/60
 assert.ok(steps.filter(s=>s<mean*.4).length<steps.length*.06,'stood still')
 assert.ok(Math.max(...steps)<mean*2,'and never jumped')
})
test('whoever is put somewhere else is there at once',()=>{
 const o={},w={time:1,stamp:1};tread(o,{x:0,y:0,z:0},w)
 assert.equal(tread(o,{x:40,y:1,z:3},{time:1.02,stamp:1.1}).x,40)
})
