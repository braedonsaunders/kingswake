import test from 'node:test'
import assert from 'node:assert/strict'
import {sites} from '../shared/sites.js'
import {personAt} from '../shared/settle/kit.js'

test('neighbours leave room through four whole days, including the change of station',()=>{
 const near=[],dry={rain:0,storm:0}
 let pairs=0,brushed=0
 // Somebody who has not stirred for a moment either way has settled. Anybody
 // on the move may brush past: a step round in time cannot keep a full berth.
 const settled=(s,p,q,t)=>!q.moving&&[-1.5,1.5].every(d=>{
  const o=personAt(s,p,t+d,dry)
  return !o.moving&&Math.hypot(o.x-q.x,o.z-q.z)<.01
 })
 for(const s of sites){
  const people=s.settle?.people
  if(!people||people.length<2)continue
  for(let t=158400;t<158400+4*2400;t+=30){
   const spots=people.map(p=>personAt(s,p,t,dry))
   for(let i=0;i<spots.length;i++)for(let j=0;j<i;j++){
    const a=spots[i],b=spots[j]
    if(a.hidden||b.hidden||Math.abs((a.y??0)-(b.y??0))>=1)continue
    pairs++
    const d=Math.hypot(a.x-b.x,a.z-b.z)
    const limit=['sit','dine'].includes(a.pose)&&['sit','dine'].includes(b.pose)?.6:.8
    if(d>=limit)continue
    const rest=settled(s,people[i],a,t)&&settled(s,people[j],b,t)
    if(!rest)brushed++
    if((rest||d<.35)&&near.length<20)near.push([s.id,people[j].id,people[i].id,t,d,a.pose,b.pose])
   }
  }
 }
 assert.ok(pairs>100000)
 assert.deepEqual(near,[])
 assert.ok(brushed<pairs/1000,brushed+' brushed past out of '+pairs)
})

test('a shared task, a stool and passing feet give the same result in either order',()=>{
 const people=['one','two','three','four','five'].map(id=>({id,nightOnly:true}))
 const positions=[
  {x:0,z:0,act:'wash'},{x:0,z:0,act:'wash'},
  {x:2,z:0,pose:'sit',seated:true},{x:2,z:0,pose:'sit',seated:true},
  {x:0,z:0,a:0,moving:true}
 ]
 const site={settle:{people,floating:true,props:[{type:'fire',x:0,z:1.4}]},floors:[{x:1,z:0,w:6,d:4}],
  solids:[{x:0,z:-.6,w:6,d:.2,_b:{}}],nightGuest:(_,p)=>({...positions[people.indexOf(p)],y:0})}
 const at=(p,t)=>personAt(site,p,t)
 const all=people.map(p=>at(p,600))
 const [a,b,c,d,e]=all
 assert.equal(c.x,2);assert.equal(c.z,0);assert.ok(c.seated&&!d.seated)
 assert.ok(e.moving&&Math.abs(e.x)>.6)
 const facing=Math.atan2(b.x-a.x,b.z-a.z)
 assert.ok(Math.cos(a.a-facing)>.999&&Math.cos(b.a-facing)<-.999)
 for(const q of all){
  assert.ok(Math.abs(q.x-1)<3&&q.z>-.5&&q.z<2)
  assert.ok(Math.hypot(q.x,q.z-1.4)>1.1)
  for(const r of all)if(q!==r)assert.ok(Math.hypot(q.x-r.x,q.z-r.z)>=.8)
 }
 at(people[0],1234)
 assert.deepEqual(people.slice().reverse().map(p=>at(p,600)).reverse(),all)
})

test('the two fallers at Windfall have room for both axes',()=>{
 const s=sites.find(s=>s.id==='booth-cutters-camp')
 const two=['kalevi','emery'].map(id=>s.settle.people.find(p=>p.id===id))
 let both=0
 for(let t=600;t<1300;t+=1.7){
  const [a,b]=two.map(p=>personAt(s,p,t))
  if(a.pose!=='chop'||b.pose!=='chop')continue
  both++;assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=1.85)
 }
 assert.ok(both>0,'they never work side by side')
})

test('the axes wait while Angus passes the block at Boom Narrows',()=>{
 const s=sites.find(s=>s.id==='boom-narrows'),people=s.settle.people
 let last,paused=false
 for(let t=799;t<=805;t+=.25){
  const all=people.map(p=>personAt(s,p,t)),at=all[people.findIndex(p=>p.id==='angus')]
  if(last)assert.ok(Math.hypot(at.x-last.x,at.z-last.z)<1.5)
  last=at
  for(const q of all){
   if(q.pose==='gaze'&&q.act==='chops blocks'&&!q.tool)paused=true
   if(q.pose==='chop')for(const r of all)if(q!==r&&!r.hidden)assert.ok(Math.hypot(q.x-r.x,q.z-r.z)>=1.85)
  }
 }
 assert.ok(paused)
})
