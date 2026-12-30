import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {streetPeople} from '../server/citizens.js'
import {district} from '../shared/streets.js'
import {rounds} from '../shared/rounds.js'
import {attend} from '../shared/attend.js'
import {errandPose} from '../shared/streetPose.js'
import {townKey} from '../shared/citizens.js'
import {quests,place,locate} from '../shared/quests.js'
import {shores} from '../shared/realm.js'
import {weatherAt} from '../shared/skies.js'
import {calendar} from '../shared/season.js'

const {atlas}=new World()
test('one round per resident, through the inn door and back home before 1700',()=>{
 for(const port of atlas.ports){
  const d=district(atlas,port),inn=d.lots.find(l=>l.room)
  if(!inn)continue
  const r=rounds(d),visitors=new Set()
  for(const {index,k,kind} of r.who){
   if(kind==='guard')continue
   let was,arrival,leave
   for(let time=1240;time<=1700;time++){
    const p=r.at(k,time)
    if(!p){
     assert.ok(!was||r.ok.some(q=>q.act==='knock'&&Math.hypot(q.x-was.x,q.z-was.z)<4),port.id+' home')
     break
    }
    if(was)assert.ok(Math.hypot(p.x-was.x,p.z-was.z)<5,port.id+' jumped at '+time)
    if(p.indoors){
     assert.ok(!leave)
     if(!arrival){
      arrival=time
      visitors.add(index)
      const q=d.world(p.x,p.z)
      assert.ok(!d.blocked(q.x,q.z)&&Math.abs(p.x-inn.x)<inn.w/2&&Math.abs(p.z-inn.z)<inn.d/2,port.id)
     }
    }else if(was?.indoors)leave=time
    was=p
   }
   if(arrival){
    assert.ok(arrival>=1290&&arrival<=1420)
    assert.ok(leave-arrival>=80&&leave-arrival<=200,port.id+' stay '+(leave-arrival))
   }
   assert.equal(errandPose(d,{time:1700},townKey(port.id,index),r,k,index,'sailor'),null)
  }
  const gale=weatherAt(1330,port.landX,port.landZ).storm>.65
  assert.ok(visitors.size>=(gale?3:6)&&visitors.size<=10,port.id+' '+visitors.size)
 }
})

test('the street and the inn share a single position for each visitor, including in rain',()=>{
 const d=district(atlas,shores.west),r=rounds(d)
 const wet=Array.from({length:40},(_,n)=>n*2400+1420).find(t=>weatherAt(t,d.port.landX,d.port.landZ).rain>.5)
 assert.ok(wet)
 for(const time of [1290,1360,1420,1500,1590,1610,1700,wet]){
  const w={time,province:{justice:{}}},people=streetPeople(d,w)
  for(const {k,index,kind} of r.who){
   if(kind==='guard')continue
   const key=townKey(d.port.id,index),p=errandPose(d,w,key,r,k,index,'sailor'),matches=people.filter(q=>q.key===key)
   assert.equal(matches.length,p?1:0,key)
   if(p){
    const q=d.world(p.x,p.z)
    assert.equal(matches[0].x,q.x)
    assert.equal(matches[0].z,q.z)
   }
  }
 }
})

test('the last turn to the front wall at Tarn clears the door frame',()=>{
 const d=district(atlas,shores.tarn),r=rounds(d)
 for(const {k,kind} of r.who){
  if(kind==='guard')continue
  for(let time=1280;time<=1420;time+=.05){
   const p=r.at(k,time)
   if(!p?.supper)continue
   const q=d.world(p.x,p.z)
   assert.ok(!d.blocked(q.x,q.z),k+' at '+time)
  }
 }
})

test('regulars return, company changes and the calendar and sky set the turnout',()=>{
 const d=district(atlas,shores.west),r=rounds(d)
 const guests=n=>r.who.filter(w=>w.kind!=='guard'&&r.at(w.k,n*2400+1420)?.indoors).map(w=>w.index)
 const nights=[]
 for(let n=0;n<40;n++){
  const {month,day}=calendar({time:n*2400+1330}),busy=(n+d.seed)%7===0||month%3===0&&day===1
  const gale=weatherAt(n*2400+1330,d.port.landX,d.port.landZ).storm>.65
  const list=guests(n)
  assert.ok((busy?[10]:[7,8]).includes(list.length+(gale?3:0)),n+' '+list)
  nights.push(list)
 }
 assert.ok(new Set(nights.map(a=>a.join())).size>5)
 assert.ok(nights[0].some(i=>nights.every(a=>a.includes(i))))
 for(let n=39;n>=0;n--)assert.deepEqual(guests(n),nights[n])
})

test('every town quest still reaches its speaker throughout supper',()=>{
 const addresses=new Set(Object.values(quests).flatMap(s=>Object.values(s.pages).map(page=>page.at)))
 for(const at of addresses){
  const {port,role}=place(at),shore=shores[port]
  if(!shore||role==='road')continue
  const d=district(atlas,shore),r=rounds(d)
  for(let time=1290;time<=1650;time+=10){
   attend(d,time)
   const occupied=new Set()
   for(const {k,index,kind} of r.who){
    if(kind==='guard')continue
    const p=errandPose(d,{time},townKey(port,index),r,k,index,'sailor')
    if(p?.indoors){
     const pos=p.x+','+p.z
     assert.ok(!occupied.has(pos),at)
     occupied.add(pos)
    }
   }
   const p={travel:{x:shore.landX,z:shore.landZ}}
   const {target}=locate(at,p,atlas)
   if(role!=='pier'&&role!=='inn')assert.equal(target,d.npc.find(n=>n.role===role),at)
   Object.assign(p.travel,target)
   assert.ok(locate(at,p,atlas).here,at+' at '+time)
  }
 }
})
