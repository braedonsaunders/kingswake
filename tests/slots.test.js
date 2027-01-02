import test from 'node:test'
import assert from 'node:assert/strict'
import {settle,arrange,sorted,place,lift,tally,stackOf,weigh,rowsFor,half} from '../shared/slots.js'
import {cargoKeys} from '../shared/goods.js'
const dice=seed=>()=>{seed=Math.imul(seed^seed>>>15,seed|1);seed^=seed+Math.imul(seed^seed>>>7,seed|61);return ((seed^seed>>>14)>>>0)/2**32}
const some=c=>Object.fromEntries(Object.entries(c).filter(([,n])=>n>0))
const keys=cargoKeys

test('a loot purse keeps the last copper through packing, sorting and moving',()=>{
 const counts={gold:100.001}
 const l=settle([],counts)
 assert.deepEqual(l,[['gold',100.001]])
 assert.deepEqual(sorted(counts),l)
 assert.deepEqual(settle([null,['gold',100],['gold',.001]],counts),[null,...l])
 assert.ok(!arrange(l,0,2,1))
 assert.ok(arrange(l,0,2))
 lift(l,2,'gold',100)
 assert.deepEqual(l,[null,null,['gold',.001]])
 place(l,'gold',.099,2)
 place(l,'gold',.2,2)
 assert.deepEqual(tally(l),{gold:.3})
 assert.deepEqual(sorted({gold:1000000000.001}),[['gold',1000000000.001]])
})

test('a layout always adds up to what is there, whatever is done to either',()=>{
 for(let seed=1;seed<=40;seed++){
  const r=dice(seed*104729),pick=()=>keys[Math.floor(r()*keys.length)];let counts=Object.fromEntries(keys.map(k=>[k,0])),lay=[]
  for(let i=0;i<300;i++){
   const k=pick(),x=r()
   if(x<.35)counts[k]+=Math.floor(r()*260)
   else if(x<.6)counts[k]=Math.max(0,counts[k]-Math.floor(r()*260))
   else if(x<.95){const was=JSON.stringify(tally(lay));arrange(lay,Math.floor(r()*30),Math.floor(r()*40),r()<.5?undefined:1+Math.floor(r()*100));assert.deepEqual(some(tally(lay)),some(JSON.parse(was)),'arranging changed the count')}
   else lay=sorted(counts)
   lay=settle(lay,counts)
   assert.deepEqual(some(tally(lay)),some(counts));for(const s of lay)if(s)assert.ok(s[1]>0&&s[1]<=stackOf(s[0]))
  }
 }
})
test('splitting, stacking and changing places',()=>{
 const l=[['wood',80],['stone',40]]
 assert.ok(arrange(l,0,5,half(80)));assert.deepEqual(l,[['wood',40],['stone',40],null,null,null,['wood',40]])
 assert.ok(arrange(l,5,0));assert.deepEqual(l,[['wood',80],['stone',40]])
 assert.ok(arrange(l,0,1));assert.deepEqual(l,[['stone',40],['wood',80]])
 l.push(['wood',60]);assert.ok(arrange(l,2,1));assert.deepEqual(l,[['stone',40],['wood',100],['wood',40]])
 for(const bad of [[0,0],[9,1],[0,1,10],[0,3,0],[0,3,41],[0,3,1.5],[-1,2],[0,1e9],['0',2]])assert.equal(arrange(l,...bad),false,JSON.stringify(bad))
 assert.deepEqual(l,[['stone',40],['wood',100],['wood',40]])
})
test('what is spent comes off the last stack and the others stay where they were put',()=>{
 const l=[null,['wood',100],null,['stone',10],['wood',50]]
 assert.deepEqual(settle(l,{wood:120,stone:10}),[null,['wood',100],null,['stone',10],['wood',20]])
 assert.deepEqual(settle(l,{wood:100,stone:10}),[null,['wood',100],null,['stone',10]])
 assert.deepEqual(settle(l,{wood:150,stone:10,ore:7}),[['ore',7],['wood',100],null,['stone',10],['wood',50]])
})
test('a stack can be put on a chosen square, and half of one can be taken away',()=>{
 let l=[['wood',30]];place(l,'stone',20,4);assert.deepEqual(settle(l,{wood:30,stone:20}),[['wood',30],null,null,null,['stone',20]])
 l=[['wood',60],['wood',60]];lift(l,0,'wood',30);assert.deepEqual(settle(l,{wood:90}),[['wood',30],['wood',60]])
})
test('a broken layout from an old or strange save is put right',()=>{
 for(const l of [null,'x',{},[1,'a',['gold',5],['__proto__',3],['wood','9'],['wood',-4],['wood',1e9]]])assert.deepEqual(tally(settle(l,{wood:250})),{wood:250})
 assert.equal(weigh({wood:10,ore:2,dressing:3}),29);assert.equal(rowsFor([]),5);assert.ok(rowsFor(Array(40).fill(null))>=7)
})
