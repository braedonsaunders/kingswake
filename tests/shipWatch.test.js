import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {neighbours} from '../server/citizens.js'
import {vessel,offset} from '../shared/navy.js'
import {hullPlan,lowerDeck} from '../shared/hullDeck.js'
import {cabinOf,stateStep,safeAboard} from '../shared/cabins.js'
import {watchSize,crewKey,gunDivisions,gunDetail,onDuty,orders,shipLife,cabinWatch,changeWatch,makeRoom,companyLife} from '../shared/shipLife.js'
import {walkingDeck} from '../src/crewDeck.js'
import {makePeople} from '../src/peopleRegistry.js'

const berth={x:-17000,z:1500,yaw:.43}
const underWay=hull=>Object.assign(vessel(1,berth,hull),{active:true,anchor:false,sail:2,canvas:2/3,cabinOpen:true})
const posts=gunDivisions()
test('All three batteries have the same hands at the same guns ashore and aboard',()=>{
 const world=new World(),p=world.add('a','A'),w=world.w
 const s=p.ship=underWay('dreadnought')
 w.time=720
 const crew=()=>neighbours(world,s).filter(a=>a.ship===s)
 const roll=crew()
 assert.equal(roll.length,54)
 s.order='gun'
 const fight=crew(),o=orders(s,w.time)
 assert.equal(fight.length,78)
 assert.equal(new Set(fight.map(p=>p.key)).size,78)
 for(const post of posts){
  const q=gunDetail(post,w.time,s,o),a=fight.find(a=>a.seat===post.seat)
  assert.equal(a.key,crewKey(s,post.seat))
  assert.equal(a.as,post.as)
  const at=offset(s,q.x,q.z)
  assert.ok(Math.hypot(a.x-at.x,a.z-at.z,a.y-q.y)<.001)
 }
 const missing=crewKey(s,posts[1].seat)
 w.province.casualties={[missing]:{back:w.time+1}}
 assert.ok(!crew().some(a=>a.key===missing))
 w.time+=2
 assert.ok(crew().some(a=>a.key===missing))
 s.crew=24
 assert.equal(crew().length,24)
})

test('A gun captain gives way to either side of a passing sailor without entering the carriage',()=>{
 const s=underWay('dreadnought'),d=hullPlan(s.hull),o=orders(s,815)
 for(const post of posts){
  if(post.row)continue
  const q=gunDetail(post,815,s,o)
  for(let step=0;step<=17;step++){
   const p={x:post.x-post.side*step*.1,y:q.y,z:q.z}
   const at=gunDetail(post,815,s,o,[p])
   assert.ok(Math.abs(at.x-p.x)>.65,post.seat+' gives way')
   assert.ok(d.free(at.x,at.z,at.y),post.seat+' on deck')
  }
 }
})

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
test('The day and evening watches have room to work and answer from the deck, cabin and passage',()=>{
 for(const hull of ['brig','dreadnought','twodeck','liner','frigate','longbarge','crown']){
  const s=underWay(hull),plan=hullPlan(hull),a=lowerDeck(hull),c=cabinOf(hull)
  for(const t of [815,1270,1430,1690]){
   const o=orders(s,t),watch=Array.from({length:watchSize(s)},(_,i)=>shipLife(s,t,i,o))
   cabinWatch(s,t,watch,o,[]);changeWatch(s,t,watch,o)
   makeRoom(hull,watch,[],s);companyLife(s,t,watch,o)
   const folk=watch.map((q,index)=>({index,group:{position:q,visible:!q.hidden},last:q}))
   const closePeople=[]
   if(hull==='dreadnought')for(const [seed,p] of posts.entries())if(onDuty(p,s,o)){
    const q=gunDetail(p,t,s,o)
    watch[p.seat]=q
    closePeople.push({shown:true,drawn:true,prepared:()=>true,talk:{...q,seed,ship:s.id,activity:q.job}})
   }
   let answer
   const g={p:{id:1,ship:s},w:{time:t,province:{}},mode:'nav',clock:t,towns:{throng:{closePeople}},
    aside:show=>show(),converse:(_,m)=>answer=m.talk.nodes.first.text}
   const people=g.people=makePeople(g),deck=walkingDeck(g,()=>{})
   let seq=0
   people.crew={id:s.id,folk,division:!!closePeople.length}
   for(const [i,q] of watch.entries()){
    if(!q||q.hidden||q.height)continue
    const at=hull+' '+t+' hand '+i+' '+q.job
    assert.ok(q.job,at)
    assert.ok(watch.every(p=>!p||p.hidden||p===q||distance(p,q)>.56),at)
    if(!q.cabin&&!q.lower)assert.ok(plan.free(q.x,q.z,q.y),at)
    const points=q.lower||q.cabin?[]:plan.spots
    if(q.lower){
     for(let x=.21-a.w;x<a.w-.2;x+=.26)for(let z=a.fore+.22;z<a.aft-.2;z+=.26)if(a.clear(x,z))points.push({x,y:a.y,z})
    }else if(q.cabin){
     for(const x of [-1.8,1.8,0])for(let z=c.z+c.run;z<c.end-.6;z+=.36){
      points.push(safeAboard(s,{x,y:c.floor+stateStep(c,s.furniture||c.fitted,z),z}))
     }
    }
    let found=false
    for(const p of points){
     if(distance(p,q)>2.57||distance(p,q)<1.2||watch.some(r=>r&&!r.hidden&&distance(p,r)<.7))continue
     const yaw=Math.atan2(q.x-p.x,p.z-q.z)
     g.p.deckhand={...p,yaw,hull,ship:s.id,seq:++seq}
     deck.sync(true)
     deck.move(0,0,false,yaw,0)
     if(deck.post?.person?.index===i){found=true;break}
    }
    assert.ok(found,at)
    answer=null
    assert.ok(deck.use(),at)
    assert.ok(answer,at)
   }
  }
 }
})
