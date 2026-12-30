import test from 'node:test'
import assert from 'node:assert/strict'
import {quayWatch,quayLife} from '../shared/quayLife.js'

const trades='hotel press store bank baker books tailor fish clock inn chandler smith school bath cooper brewer lamp sail post flowers'.split(' ')
const shops=trades.map((use,i)=>({use,id:use,seed:i,a:0,x:i*8,y:2.5,z:-35,plot:{}}))
const terrace=Array.from({length:13},(_,index)=>({index,x:index*12,end:-7,plot:{x:index*12}}))
const streets=Array.from({length:26},(_,i)=>({length:55,x:(i-23)*55,z:-25,a:0}))
streets[25].a=.2
const quays=[false,true].map((ferry,i)=>({id:'pier'+i,boat:{},ferry,x:-15-i*30,y:1.5,z:-5,a:.2,w:20,plot:{}}))
const watch=()=>quayWatch({x:0,z:0,streets,terrace,quays},shops)
const where=(q,t)=>{
 const p={}
 return quayLife(q,t,p)&&p
}
test('The quay has two distinct shifts, staffed counters and a clear ferry landing',()=>{
 const all=watch(),out=all.filter(q=>q.job!=='clerk'),day=out.filter(q=>where(q,620)),night=out.filter(q=>where(q,1780))
 assert.equal(new Set(all.map(q=>q.id)).size,all.length)
 assert.equal(night.length,12)
 assert.equal(day.filter(q=>!q.road).length,41)
 assert.ok(night.every(q=>!day.includes(q)))
 assert.ok(!all.some(q=>q.plot===quays[1].plot))
 assert.equal(day.filter(q=>q.road).length,42)
 assert.equal(out.filter(q=>q.road&&where(q,120)).length,51)
 for(const q of all.filter(q=>q.job==='clerk')){
  const work=where(q,640-q.seed*.79)
  assert.ok(work.clip!=='idle'&&work.clip!=='chat')
  assert.equal(work.z,-36)
  assert.ok(where(q,1740))
 }
 assert.equal(all.filter(q=>q.counter).length,20)
})
test('A ferry passenger sees the same boy, dog and load as a shopkeeper',()=>{
 const a=watch(),b=watch()
 for(let t=580;t<650;t+=1.3){
  for(let i=0;i<a.length;i++)assert.deepEqual(where(a[i],t),where(b[i],t))
  const boy=where(a.find(q=>q.job==='chase'),t),dog=where(a.find(q=>q.as==='dog'),t)
  assert.ok(Math.hypot(boy.x-dog.x,boy.z-dog.z)>1)
 }
 const porter=a.find(q=>q.job==='unload'),loads=new Set()
 for(let t=610;t<646;t+=.2)loads.add(where(porter,t).prop)
 assert.equal(loads.size,2)
 assert.equal(where({...porter,plot:{gone:true}},610),false)
})
test('The outer pavement meets through bends and at both turns',()=>{
 const q=watch().find(q=>q.shift==='rush')
 let prev=where(q,1000)
 for(let t=1000;t<1279;t+=.04){
  const p=where(q,t)
  assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<.075)
  prev=p
 }
})
