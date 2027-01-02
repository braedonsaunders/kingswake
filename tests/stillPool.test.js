import {buildStart,starts} from '../server/starts.js'
import {walkable} from '../shared/lakeside.js'
import {reserveAt} from '../shared/reserves.js'
import {checkIce} from '../server/ice.js'
import {bearingIce} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {siteById,toWorld} from '../shared/sites.js'
import {personAt} from '../shared/settle/kit.js'
import {pool,northLip,southLip,gap,crossed,crossing} from '../shared/stillPool.js'
import {guideLine,readJob} from '../shared/jobs.js'
import {Mason} from '../src/portsMason.js'
import {washhouse} from '../src/settle/stillPool.js'
import {seeded} from '../shared/rules.js'

const site=siteById.get(pool)
test('All five keepers stay inside the washhouse and clear of the basin on their rounds',()=>{
 new World()
 for(const who of site.settle.people){
  const stops=new Set()
  for(let t=0;t<2400;t+=.5){
   const {x,y,z,moving}=personAt(site,who,t)
   if(!moving)stops.add(x+','+z)
   assert.equal(y,0)
   assert.ok(Math.abs(x)<11.75&&Math.abs(z)<8.75&&Math.hypot(x,z)>2.6,`${who.id} at ${t} walked to ${x}, ${z}`)
  }
  assert.ok(stops.size>=3,who.id)
 }
})
function stand(w,p,[x,z]){
 const at=toWorld(site,x,z)
 p.travel={...at,y:w.atlas.height(at.x,at.z),yaw:-Math.PI/2,pitch:-.19,steps:0}
}
const id='tide.crossing'
function invitation(p){
 p.jobs.done['tide.kettle']=1
 p.jobs.orders={tidecallers:{state:'joined',standing:1}}
 p.jobs.open[id]={s:0,n:0,b:[]}
 p.awakened=true;p.focus='hand';p.spell='light'
}
test('Two invitations, one reflected house. The other visitor must bring their own light.',()=>{
 const w=new World(),a=w.add('a','Anna'),b=w.add('b','Briar')
 w.w.time=1120
 w.w.clans=[{id:++w.w.serial,name:'Two',lead:a.id,with:[a.id,b.id],asked:[]}]
 for(const p of [a,b]){stand(w,p,northLip);invitation(p)}
 const tick=n=>{while(n--)w.tick()}
 const cast=pitch=>{a.travel.pitch=pitch;w.action(a,{type:'magic'});tick(23)}
 tick(2)
 assert.ok(!a.ways.includes(pool))
 assert.doesNotMatch(guideLine(readJob(id,a.jobs),a,w.w).text,/silver/)
 w.action(a,{type:'job',op:'step',id,rev:a.jobs.rev})
 cast(-1.1)
 assert.equal(crossing(a),0)
 cast(-.19)
 assert.equal(crossing(a),1)
 assert.equal(crossing(b),0)
 cast(-1.1)
 assert.equal(crossing(a),1)
 stand(w,a,southLip);tick(2);cast(-1.1)
 assert.equal(crossing(a),2)
 stand(w,a,gap);stand(w,b,gap);tick(4)
 assert.equal(crossed(a),true)
 assert.equal(crossed(b),false)
 assert.ok(!b.ways.includes(pool))
 assert.equal(a.jobs.orders.tidecallers.standing,2)
 assert.ok(site.secret&&site.uncharted&&!site.beacon)
})
test('The tower is visible offshore but only an invited visitor sees the washhouse roof',()=>{
 const groups=[],lights=[]
 const kit={b:new Mason(),ground:()=>0,rng:seeded(13),lights,part(draw){
  const b=new Mason();draw(b)
  const o={position:{},rotation:{}}
  for(const item of Object.values(b.batches)){
   const geo=item.geometry()
   for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite))
  }
  groups.push(o);return o
 }}
 for(const part of washhouse(kit))void part
 const p={jobs:{done:{}}}
 const turn=d=>kit.turn({g:{p},t:9,d})
 turn(0);assert.ok(groups.every(o=>!o.visible))
 p.jobs.done[id]=1;turn(0);assert.ok(groups.some(o=>o.visible))
 turn(280)
 assert.ok(groups.every(o=>!o.visible))
 assert.ok(lights.every(l=>Math.hypot(l.x,l.z)+24<170))
 assert.ok(site.view>=2500)
})

test('Iron Island · the mine stays clear and two visitors can cast from the bank',()=>{
 const world=buildStart(starts.get('ironisland'),[{key:'a',name:'Ash'},{key:'b',name:'Bee'}])
 const mine=siteById.get('mine')
 assert.ok(Math.hypot(mine.x-site.x,mine.z-site.z)>mine.r+site.r)
 assert.equal(site.shape.length,0)
 for(const p of world.active.values())world.action(p,{type:'magic'})
 for(let i=0;i<65;i++)world.tick()
 for(const p of world.active.values())assert.equal(crossing(p),1)
})

for(const month of [1,7])test('From open water to the bronze hands, up the stone flight and through the door · '+month,()=>{
 const world=new World(),{atlas,w}=world
 w.yearStart=yearStartFor(w.time,month,7);checkIce(world)
 const berth=toWorld(site,-113,-21)
 assert.equal(bearingIce(atlas,berth.x,berth.z),month===1)
 // A deep keel stays outside the shoal. Bring the jolly boat in.
 for(let i=-490;i<-355;i+=3)for(let j=66;j<=88;j+=2){
  const {x,z}=toWorld(site,i,j)
  assert.ok(!reserveAt(x,z)&&atlas.sounding(x,z)>3)
 }
 for(let i=-400;i<-76;i++){
  const {x,z}=toWorld(site,i,-21+Math.max(0,-i-185)*.45)
  assert.ok(!reserveAt(x,z)&&atlas.sounding(x,z)>.5,[i,atlas.sounding(x,z)])
 }
 const at=toWorld(site,-77,-21),q={...at,y:month===1?.1:-.5,swim:month!==1,yaw:0,steps:0}
 for(const [u,v] of [southLip,northLip,southLip,gap,[-24,-5.13],[-12,-5.13],[-5,-4]]){
  const p={...q},b=toWorld(site,u,v),n=Math.ceil(Math.hypot(b.x-p.x,b.z-p.z)*8)
  for(let j=1;j<=n;j++)assert.ok(walkable(atlas,q,p.x+(b.x-p.x)*j/n,p.z+(b.z-p.z)*j/n,w.province),[q.x,q.y,q.z])
 }
 assert.ok(Math.abs(q.y-site.y)<.01)
})
