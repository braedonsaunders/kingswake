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
 for(const who of site.settle.people)for(let t=0;t<2400;t+=.5){
  const {x,z}=personAt(site,who,t)
  assert.ok(Math.abs(x)<11.75&&Math.abs(z)<8.75&&Math.hypot(x,z)>2.6,`${who.id} at ${t} walked to ${x}, ${z}`)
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
 assert.doesNotMatch(guideLine(readJob(id,a.jobs),a,w.w).text,/crowns/)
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
test('The Still Pool never lights the southern shore or draws an uninvited roof',()=>{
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
 const homestead=Math.hypot(site.x+11772,site.z-311)
 turn(homestead)
 assert.ok(groups.every(o=>!o.visible))
 assert.ok(lights.every(l=>Math.hypot(l.x,l.z)+24<170))
 assert.ok(site.view<homestead)
})
