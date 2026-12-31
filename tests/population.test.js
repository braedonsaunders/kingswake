import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {peopleNear,harm,noticeWeapon,tickCitizens} from '../server/citizens.js'
import {clear,jurisdiction,bystanders,justiceEvent} from '../server/justice.js'
import {tickLoot} from '../server/loot.js'
import {casts,castsNear,worldPose} from '../shared/population.js'
import {absent,child,reactionAt} from '../shared/citizens.js'
import {DAY} from '../shared/holds.js'
import {personAt,folkOf} from '../shared/settle/kit.js'

const game=new World(),p=game.add('one','Marin'),{w}=game
const walking=new Set(['walk','run','crate','barrow','pail','shoulder','ledger','staff','haul'])
test('every cast has one contact per adult, forward strides, a reaction and a stable key',()=>{
 const seen=new Set()
 w.province.encounters['den-mine']={shift:110}
 for(const c of casts){
  assert.ok(castsNear(game.atlas,c,1).includes(c))
  const days=[...new Set(c.people.flatMap(p=>p.person?.days?.slice(0,1)||[]))]
  const start=w.yearStart
  for(const day of [null,...days])for(const time of [120,520,910,1510,2090,2600,3610,5240,7640]){
   w.yearStart=day==null?start:-day*DAY
   w.time=time;w.province.casualties={};w.province.sites.state['mist-hook.horn']={paired:true,at:2470}
   const plan=c.prepare?.(w,game.atlas,[])
   const list=peopleNear(game,c,c.r+10),byKey=new Map(list.map(t=>[t.key,t]))
   const roster=c.roster?.(w,game.atlas,c,c.r+10)??c.people
   const later=c.roster&&new Map(c.roster({...w,time:time+.005},game.atlas,c,c.r+10).map(p=>[p.key,p]))
   assert.equal(new Set(roster.map(p=>p.key)).size,roster.length,c.id)
   for(const person of roster){
    const o=worldPose(c,person,w,game.atlas,{},[],plan)
    if(!o)continue
    const k=person.key,t=byKey.get(k)
    assert.equal(k,c.id+'.'+person.id)
    assert.ok(t&&Number.isFinite(t.x+t.y+t.z+t.angle),k)
    assert.deepEqual([o.x,o.y,o.z,o.a],[t.x,t.y,t.z,t.angle],k)
    if(walking.has(o.clip)&&(!later||later.has(k))){
     // Check feet against the deck they are on. The Chain Strider can
     // carry someone north faster than they are walking south.
     const next=time+.005,after=c.prepare?.({...w,time:next},game.atlas,[])
     const a={},b={}
     c.pose(plan?{...person,at:plan.get(person.id)}:person,time,a)
     if(c.pose(after?{...person,at:after.get(person.id)}:later?.get(k)??person,next,b)!==false){
      const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
      if(d>.001&&a.clip===b.clip&&Math.cos(a.a-b.a)>.99){
       assert.ok(dx*Math.sin(a.a)+dz*Math.cos(a.a)>.95*d,k)
       assert.ok(b.run>=a.run,k)
      }
     }
    }
    seen.add(k)
    p.travel={x:t.x,y:t.y,z:t.z+3,yaw:0};p.tool='musket'
    noticeWeapon(game,p,[t],null,()=>true)
    assert.ok(reactionAt(w,k),k)
    const result=harm(game,p,t,1,null,[],clear)
    assert.equal(!!result,!child(t)&&!t.friend,k)
    delete w.province.casualties[k]
    p.travel=null
   }
  }
  w.yearStart=start
  for(const person of c.people)assert.ok(seen.has(person.key),person.key)
 }
})
test('two players share a witnessed hit, withdrawal and the return of a named fairgoer',()=>{
 const c=casts.find(c=>c.id==='noelville-fairground')
 w.time=600;w.province.casualties={}
 const list=peopleNear(game,c,50),t=list.find(t=>t.cast&&t.saved)
 const q=game.add('two','Sable')
 p.travel={x:t.x,y:t.y,z:t.z+4,yaw:0};q.travel={...p.travel,x:t.x+2}
 p.tool='hands';p.aim=false
 noticeWeapon(game,p,list,null,()=>true);assert.deepEqual(w.province.casualties,{})
 p.tool='bow';p.aim=true
 noticeWeapon(game,p,list,null,()=>false);assert.deepEqual(w.province.casualties,{})
 noticeWeapon(game,p,list,null,()=>true)
 assert.ok(w.province.casualties[t.key].raised)
 justiceEvent(game,{type:'combat',kind:'report',at:p.travel})
 assert.ok(list.filter(t=>t.cast).every(t=>reactionAt(w,t.key)))
 bystanders(game,p,()=>{
  const entries=[...game.watch.contacts.values()]
  assert.ok(entries.some(e=>e.t.key===t.key))
  assert.ok(!entries.some(e=>child(e.t)))
 })
 harm(game,p,t,999,null,list,clear)
 assert.equal(p.justice.charge,'killing')
 assert.ok(absent(w,t.key))
 assert.equal(w.province.bodies.filter(o=>o.actor===t.key).length,1)
 assert.ok(!peopleNear(game,q.travel,45).some(o=>o.key===t.key))
 w.time+=10;tickLoot(game)
 assert.ok(w.province.bodies.some(o=>o.actor===t.key))
 w.time+=DAY-10;tickCitizens(game,clear,jurisdiction)
 assert.ok(peopleNear(game,q.travel,45).some(o=>o.key===t.key))
})
// What a village keeps from one look to the next may only save work. A page
// that has watched it for a while and a server asking once must agree.
test('a village stands the same whatever was asked before',()=>{
 for(const id of ['ice-fishers-island','boompoint','slow-echo']){
  const s=casts.find(c=>c.village&&c.id===id).site,people=folkOf(s.settle)
  const read=(site,t)=>people.map(p=>{const q=personAt(site,p,t);return [q.x,q.z,q.a,q.hidden]})
  for(let t=4895;t<4930;t+=.1)read(s,t)
  for(const t of [4900,4900.217,4900.434,5230.217,5560,5560.217]){
   const fresh=read({...s,_beats:undefined},t)
   read(s,t+600)
   assert.deepEqual(read(s,t),fresh,id+' '+t)
  }
 }
})
// Every village through a little of six hours, five looks a second, the way a
// page sees them. The server and each page work this out apart, from the time.
test('villagers step round each other without hopping, backing up or standing in one another',()=>{
 const lake=new World(),{w}=lake
 lake.add('one','Marin');w.province.casualties={}
 let steps=0,samples=0,crowded=0
 const hops=[],backing=[]
 for(const c of casts.filter(c=>c.village))for(let hour=0;hour<6;hour++){
  let was=new Map()
  for(let n=0;n<100;n++){
   const time=4900+hour*330+n*.2
   w.time=time
   const plan=c.prepare(w,lake.atlas,[]),now=new Map(),about=[]
   for(const person of c.people){
    const at=plan.get(person.id),q={}
    if(c.pose({...person,at},time,q)===false)continue
    q.level=at.y??0;about.push(q);now.set(person.id,q)
    const o=was.get(person.id)
    if(!o||o.clip!==q.clip||!walking.has(q.clip))continue
    steps++
    const dx=q.x-o.x,dz=q.z-o.z,d=Math.hypot(dx,dz)
    if(d/.2>3.5)hops.push([c.id,person.id,+time.toFixed(1),+d.toFixed(2)])
    // Against the way they face, then and now, for two looks running.
    if(d>.04&&[o,q].every(f=>dx*Math.sin(f.a)+dz*Math.cos(f.a)<-.5*d)){
     q.back=(o.back||0)+1
     if(q.back===2)backing.push([c.id,person.id,+time.toFixed(1)])
    }
   }
   samples+=about.length
   for(let i=0;i<about.length;i++)for(let j=0;j<i;j++){
    const a=about[i],b=about[j]
    if(Math.abs(a.level-b.level)<1&&Math.hypot(a.x-b.x,a.z-b.z)<.5)crowded++
   }
   was=now
  }
 }
 assert.ok(steps>100000,'only '+steps+' walking steps')
 assert.ok(hops.length*20000<=steps,hops.length+' hops in '+steps+' steps '+JSON.stringify(hops.slice(0,8)))
 assert.deepEqual(backing,[])
 assert.ok(crowded*5000<=samples,crowded+' pairs under half a metre in '+samples)
})
