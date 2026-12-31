import './cityPreview.mjs'
import {promenade} from '../shared/cities/promenade.js'
import {quayWatch,quayLife} from '../shared/quayLife.js'
import {World} from '../server/world.js'
import {realmLand} from '../shared/lakeside.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {cities,leavePlots} from '../shared/cities/blocks.js'
import {overlap} from '../shared/cities/plan.js'
import {from} from '../shared/plan.js'
import {siteBlocked,siteFloor,markAt} from '../shared/sites.js'
import {barriers,touching,airDraft} from '../shared/fending.js'
import {bridgeClock,raised} from '../shared/bridgePlan.js'
import {crossings,roadFloor} from '../shared/roads.js'
import {hulls} from '../shared/navy.js'
import {loadAtlas} from '../server/atlas.js'
import {settleCities} from '../server/cities.js'

const a=loadAtlas(),city=cities[0]
test('the eight districts stand on rock with room for both squares and the streets',()=>{
 assert.equal(new Set(city.lots.map(b=>b.ward)).size,8)
 assert.ok(city.lots.length>=200&&city.lots.length<=400)
 assert.equal(new Set(city.lots.map(b=>b.id)).size,city.lots.length)
 leavePlots(city.lots.map(b=>b.id))
 try{
  for(const [i,b] of city.lots.entries()){
   assert.equal(a.country.soil(b.x,b.z),'rock')
   for(const u of [-1,1])for(const v of [-1,1]){
    const p=from(b,b.w*u/2,b.d*v/2)
    assert.ok(a.height(p.x,p.z)>.45,b.id)
   }
   assert.ok(!city.lots.slice(0,i).some(p=>overlap(p,b)),b.id)
   assert.ok(!city.streets.some(r=>overlap(r.path,b)),b.id)
   assert.ok(!city.squares.some(q=>overlap(q,b)),b.id)
  }
 }finally{leavePlots([])}
})

test('a visitor can walk from both pavements to every counter',()=>{
 assert.equal(city.lots.filter(b=>b.mark).length,20)
 for(const b of city.lots)if(b.mark){
  const at=markAt(city.site,b.mark)
  assert.ok(Math.hypot(at.x-b.x,at.z-b.z)<.001)
  for(let i=1;i<b.d/2+.25;i+=.18){
   const q=from(b,0,i)
   assert.ok(!siteBlocked(q.x,b.y,q.z),b.id)
   if(i<b.d/2-.05)assert.equal(siteFloor(q.x,q.z,b.y),b.y)
  }
  assert.ok(siteBlocked(b.x,b.y,b.z))
 }
})

test('the low crossing meets the steps and clears the tallest player mast when raised',()=>{
 const o=crossings.find(b=>b.id==='bridge72.0')
 assert.equal(o.kind,'bascule')
 const s={x:o.channel.x,z:o.channel.z,yaw:-Math.PI/2-o.channel.a}
 const tallest=Object.values(hulls).sort((a,b)=>airDraft(b)-airDraft(a))[0]
 const w={time:0,province:{builds:[]},lifts:{}}
 bridgeClock(w)
 const contact=()=>touching(barriers({source:a},s,tallest.L+5,w.province.builds),s,tallest)
 assert.ok(contact()>0)
 w.lifts[o.id]={at:raised,rate:0,since:0}
 assert.equal(contact(),0)
 for(const p of [o.p[0],o.p.at(-1)]){
  assert.equal(roadFloor(p[0],p[2],p[1]),p[1])
  assert.equal(siteFloor(p[0],p[2]+Math.sign(p[2]-o.z)*.18,p[1]),p[1])
 }
 const course=[[-30484,3844],[-30522,3861],[-30595,3877],[-30633,3900]]
 for(let i=1;i<course.length;i++){
  const [x,z]=course[i-1],[u,v]=course[i]
  for(let j=0;j<=100;j++){
   const p={x:x+(u-x)*j/100,z:z+(v-z)*j/100,yaw:Math.atan2(u-x,z-v)}
   assert.equal(touching(barriers({source:a},p,30),p,hulls.schooner),0)
  }
 }
})

test('old claims, tied ships and empty slips leave gaps permanently, and a displaced walker gets out',()=>{
 const house=city.lots[0],wall=city.quays[0].wall,slip=city.quays.at(-1).wall,b=city.lots.find(b=>b.mark)
 const old={builds:[{kind:'house',x:house.x,z:house.z},{kind:'harbour',x:slip.x,z:slip.z,r:0,done:true}],vehicles:{},holds:[],wayGone:['old']}
 const people={owner:{ship:{x:wall.x,z:wall.z},travel:{x:b.x,z:b.z,y:b.y}}}
 const load=(land,people)=>{const world={w:{province:land},people,atlas:realmLand(a,[])};settleCities(world,true);return land}
 try{
  const saved=structuredClone(old),p=structuredClone(people)
  load(saved,p)
  assert.deepEqual(saved.builds,old.builds)
  assert.deepEqual(p.owner.ship,people.owner.ship)
  assert.ok(house.plot.gone&&city.quays[0].plot.gone&&city.quays.at(-1).plot.gone)
  const q=p.owner.travel
  assert.ok(!siteBlocked(q.x,q.y,q.z))
  assert.ok(Math.hypot(q.x-b.x,q.z-b.z)<1.5)
  assert.deepEqual(load(structuredClone(old),structuredClone(people)),saved)
  const copy=structuredClone(saved)
  load(saved,p)
  assert.deepEqual(saved,copy)
 }finally{leavePlots([])}
})

test('the north quay sells goods, repairs one pocket and tells time by two clocks',()=>{
 const w=new World(),p=w.add('reader','Reader')
 w.w.time=395;p.gold=100
 const visit=(kind,choice)=>{
  const b=city.lots.find(b=>b.use===kind)
  p.travel={...from(b,0,1),y:b.y,yaw:b.a,pitch:0,steps:0}
  w.action(p,{type:'site',site:city.id,mark:b.mark.id,node:'first',choice})
  w.w.time++
 }
 for(const shop of ['store','baker','fish','smith'])visit(shop,0)
 assert.equal(p.gold,84)
 visit('tailor',0);visit('tailor',0)
 assert.equal(p.gold,85)
 assert.ok(p.tales.includes('deux-pocket'))
 const pier=city.marks.find(m=>m.id==='southbound')
 const cross=()=>{
  p.travel={...markAt(city.site,pier),pitch:0,yaw:Math.PI,steps:0}
  w.action(p,{type:'site',site:city.id,mark:pier.id})
  w.w.time++
  return p.travel.z
 }
 visit('clock',0)
 assert.ok(p.tales.includes('deux-late'))
 assert.equal(cross(),markAt(city.site,pier).z)
 visit('clock',1)
 assert.ok(p.tales.includes('deux-early'))
 assert.equal(cross(),markAt(city.site,pier.go).z)
 assert.equal(siteFloor(p.travel.x,p.travel.z,p.travel.y),p.travel.y)
 assert.ok(!siteBlocked(p.travel.x,p.travel.y,p.travel.z))
 const landing=city.quays.find(q=>q.ferry&&q.z>0)
 try{
  leavePlots([landing.id])
  assert.equal(cross(),markAt(city.site,pier).z)
 }finally{leavePlots([])}
})

test('a hotel receipt, both editions and a fixed loop restore one bell for the whole lake',()=>{
 const w=new World(),p=w.add('reader','Reader'),q=w.add('rival','Rival')
 w.w.time=395
 const {bell,up,down}=city.lots.find(l=>l.tower).tower
 const action=(p,m,choice=0,node='first')=>{
  w.action(p,{type:'site',site:city.id,mark:m.id,node,choice})
  w.w.time++
 }
 const stand=(p,m)=>p.travel={...markAt(city.site,m),yaw:0,pitch:0,steps:0}
 const visit=(kind,choice,node)=>{
  const b=city.lots.find(b=>b.use===kind)
  p.travel={...from(b,0,1),y:b.y,yaw:b.a,pitch:0,steps:0}
  action(p,b.mark,choice,node)
 }
 visit('hotel',1);visit('press',0);visit('press',0,'receipt')
 assert.ok(!p.tales.includes('deux-sling'))
 visit('press',0,'north');visit('press',0,'receipt')
 assert.ok(p.tales.includes('deux-sling'))
 visit('chandler',0);visit('chandler',2)
 assert.ok(!p.tales.includes('deux-iron'))
 visit('chandler',0,'slip');visit('chandler',0,'hold')
 assert.ok(p.tales.includes('deux-iron'))
 const book=w.w.province.sites.open
 action(p,bell)
 stand(q,up);action(q,up);action(q,bell)
 assert.equal(book['deux.cloche'],undefined)
 stand(p,up);action(p,up)
 const {x,y,z}=p.travel
 assert.equal(y,bell.y)
 assert.equal(siteFloor(x,z,y),y)
 assert.ok(!siteBlocked(x,y,z))
 action(p,bell)
 q.tales.push('deux-iron')
 action(q,bell)
 assert.equal(book['deux.cloche'],p.name)
 stand(p,down);action(p,down)
 assert.equal(p.travel.y,up.y)
 assert.ok(!siteBlocked(p.travel.x,p.travel.y,p.travel.z))
})

test('there is a clear aisle to each public desk and city hall pays once for a market count',()=>{
 const w=new World(),p=w.add('clerk','Clerk')
 w.w.time=395
 for(const b of city.lots)if(b.civic){
  const {z}=b.civic
  for(let v=z+.89;v<b.d/2+.25;v+=.18){
   const q=from(b,0,v)
   assert.ok(!siteBlocked(q.x,b.y,q.z),b.id+' at '+v)
   if(v<b.d/2-.05)assert.equal(siteFloor(q.x,q.z,b.y),b.y)
  }
 }
 const visit=(k,choice)=>{
  const b=city.lots.find(l=>l.landmark===k)
  p.travel={...from(b,0,b.civic.z+1.13,b.y),yaw:-b.a,pitch:0,steps:0}
  w.action(p,{type:'site',site:city.id,mark:b.desk.id,node:'first',choice})
  w.w.time++
 }
 const gold=p.gold
 visit('hall',1);visit('market',0);visit('hall',1)
 assert.equal(p.gold,gold)
 visit('hall',0);visit('market',0);visit('hall',1);visit('hall',1)
 assert.equal(p.gold,gold+7)
})


test('twenty shops and five public rooms include a south bank postal round',()=>{
 const w=new World(),p=w.add('letter','Letter')
 assert.equal(city.lots.filter(b=>b.room&&!b.store).length,25)
 assert.equal(city.lots.filter(b=>b.room&&b.store).length,8)
 w.w.time=395
 const visit=(k,choice=0)=>{
  const b=city.lots.find(l=>l.use===k)
  p.travel={...from(b,0,1.13,b.y),yaw:-b.a,pitch:0,steps:0}
  w.action(p,{type:'site',site:city.id,mark:b.mark.id,node:'first',choice})
  w.w.time++
 }
 const gold=p.gold
 visit('post',1);visit('lamp',1);visit('post',1)
 assert.equal(p.gold,gold)
 visit('post');visit('school');visit('lamp',1);visit('post',1);visit('post',1)
 assert.equal(p.gold,gold+6)
 p.hp=42;visit('bath')
 assert.equal(p.hp,67)
})

test('the south ferry discharges onto six stepped walks without a high last step',()=>{
 const bank=city.walks
 assert.equal(bank.length,6)
 assert.ok(bank.some(t=>t.q.ferry))
 for(const {plot:p} of bank){
  let last=1.5
  for(const f of p.floors){
   assert.ok(Math.abs(f.y-last)<=.181)
   assert.ok(!siteBlocked(p.x,f.y,p.z+f.z))
   assert.equal(siteFloor(p.x,p.z+f.z,f.y),f.y)
   last=f.y
  }
 }
})

test('the new landings meet the water and leave both bascules clear',()=>{
 const seen=new Set()
 for(const q of city.quays)if(q.landing){
  const {kind,wall,steps,x}=q.landing
  seen.add(kind)
  const p={x:q.plot.x,z:q.plot.z,a:q.a+(q.dz<0?Math.PI:0)}
  assert.ok(barriers({source:a},wall,1).includes(wall))
  for(const step of steps){
   const v=from(p,x,step.z)
   assert.equal(siteFloor(v.x,v.z,step.y),step.y)
  }
  for(const id of ['bridge63.500','bridge72.0']){
   const o=crossings.find(b=>b.id===id),[u,,v]=o.p[0],[k,,l]=o.p.at(-1)
   assert.ok(!overlap({x:o.x,z:o.z,a:Math.atan2(k-u,l-v),w:26,d:90},
    {...wall,w:wall.w*2,d:wall.d*2,a:-wall.a}),q.id)
  }
 }
 assert.equal(seen.size,5)
 for(const g of city.gardens){
  const p={x:g.plot.x,z:g.plot.z,w:g.w,d:g.d,a:0}
  assert.ok(!city.lots.some(b=>overlap(p,b)))
  assert.ok(!city.streets.some(s=>overlap(p,s.path)))
  assert.equal(siteFloor(p.x,p.z,g.plot.y),g.plot.y)
 }
})

test('the duck and the hat share one ballot, and the count pays once through either council page',()=>{
 const w=new World(),p=w.add('poll','Poll')
 w.w.time=395
 const visit=(k,node,choice)=>{
  const b=city.lots.find(l=>l.landmark===k)
  p.travel={...from(b,0,b.civic.z+1.13,b.y),yaw:-b.a,pitch:0,steps:0}
  w.action(p,{type:'site',site:city.id,mark:b.desk.id,node,choice})
  w.w.time++
 }
 const gold=p.gold
 visit('market','first',2)
 assert.ok(!p.tales.includes('deux-votes'))
 visit('hall','first',0)
 visit('market','first',2)
 visit('market','first',0)
 visit('hall','returning',1)
 visit('hall','first',1)
 assert.equal(p.gold,gold+7)
 assert.equal(w.w.province.sites.open['deux.mayor'],p.name)
})

test('both public squares and the quay have separate shifts with clear routes',()=>{
 const market=city.squares.find(q=>q.ward===4)
 assert.equal(market.stalls.length,8)
 for(const q of city.squares)if(q.bus){
  assert.equal(q.team.length,2)
  for(const {x,z} of q.team)assert.ok(siteBlocked(q.x+x,a.height(q.x+x,q.z+z),q.z+z))
 }
 const watch=quayWatch(city,city.lots.filter(b=>b.mark))
 const outside=t=>watch.filter(q=>q.job!=='clerk'&&quayLife(q,t,{})).length
 assert.ok(outside(395)>=25&&outside(1670)<outside(395))
 for(const night of [false,true])for(let t=0;t<60;t++){
  const people=new Set()
  for(const q of city.squares)if(q.bus)promenade(q,t,night,(id,p,yaw,as,held)=>{
   assert.ok(held&&Number.isFinite(yaw)&&as)
   assert.ok(!siteBlocked(p.x,a.height(p.x,p.z),p.z),q.name)
   assert.ok(!people.has(id))
   people.add(id)
  })
  assert.equal(people.size,night?6:35)
 }
})

test('the lift opens on two clear floors and the market suite has a bed and a safe window',()=>{
 const w=new World(),p=w.add('guest','Guest')
 w.w.time=395;p.gold=20
 const b=city.lots.find(l=>l.suite),r=b.suite
 const use=(m,choice)=>{
  w.action(p,{type:'site',site:city.id,mark:m.id,node:'first',choice})
  w.w.time++
 }
 p.travel={...markAt(city.site,r.lower),pitch:0,yaw:0,steps:0}
 const landing=y=>{
  const q=p.travel
  assert.equal(q.y,y)
  assert.equal(siteFloor(q.x,q.z,q.y),q.y)
  assert.ok(!siteBlocked(q.x,q.y,q.z))
 }
 use(r.up)
 landing(b.y+r.y)
 const window=from(b,r.x,b.d/2)
 assert.ok(siteBlocked(window.x,p.travel.y,window.z))
 const gold=p.gold
 use(r.bed,0)
 assert.equal(p.gold,gold)
 use(r.down)
 landing(b.y)
 p.travel={...from(b,r.x-1.37,r.z-2.66,b.y+r.y),pitch:0,yaw:0,steps:0}
 landing(b.y+r.y)
 use(r.bed,0)
 assert.equal(p.gold,gold-5)
 assert.equal(p.resting,'inn:deux')
})

test('the cooper needs the lost boot and pays for the repair once, even after a leaking first try',()=>{
 const w=new World(),p=w.add('bather','Bather')
 w.w.time=395
 const visit=(k,node,choice)=>{
  const b=city.lots.find(b=>b.use===k)
  p.travel={...from(b,0,1,b.y),pitch:0,yaw:0,steps:0}
  w.action(p,{type:'site',site:city.id,mark:b.mark.id,node,choice})
  w.w.time++
 }
 const gold=p.gold
 visit('cooper','hoop',1)
 assert.equal(p.gold,gold)
 visit('bath','first',1)
 visit('cooper','first',1)
 visit('cooper','hoop',0)
 assert.equal(p.gold,gold)
 visit('cooper','wet',0)
 visit('cooper','hoop',1)
 assert.equal(p.gold,gold+4)
})

test('the theatre seats guests in three boxes on each side of the stage',async()=>{
 const {Mason}=await import('../src/portsMason.js')
 const {publicInside}=await import('../src/portsCitiesCivic.js')
 const b=city.lots.find(o=>o.landmark==='theatre'),m=new Mason()
 publicInside(m,b,city.vote)
 const seats=m.goods.filter(o=>o.name==='chair').map(o=>o.matrix.elements)
 for(const side of [-1,1]){
  const boxes=seats.filter(e=>side*e[12]>b.w/2-3&&e[13]>4&&e[14]<=6.1)
  assert.equal(boxes.length,3)
 }
})
