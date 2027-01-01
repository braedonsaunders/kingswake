import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {readJob,stepTarget,ready,jobById} from '../shared/jobs.js'
import {casting,learned} from '../shared/spells.js'
import {rankOf} from '../shared/orders.js'
import {willingPace} from '../shared/stitches.js'
import {tickJobs} from '../server/jobs.js'

function lesson(){
 const lake=new World(),p=lake.add('a','Anna'),{w}=lake
 w.time=1120
 p.awakened=true;p.focus='hand';p.spell='light'
 const job=(op,id,choice)=>lake.action(p,{type:'job',op,id,rev:p.jobs.rev,choice})
 job('joinOrder','tidecallers')
 const tick=n=>{while(n--)lake.tick()}
 function stand({x,z}){
  p.travel={x,z,y:Math.max(lake.atlas.height(x,z),siteFloor(x,z,5)),yaw:0,pitch:0,steps:0}
 }
 const here=(site,x,z)=>stand(toWorld(siteById.get(site),x,z))
 const state=id=>readJob(id,p.jobs)
 function next(id,op='step',choice){
  const q=stepTarget(state(id),w.time,w,p.id)
  assert.ok(q,id+' has a destination')
  stand(q);job(op,id,choice)
 }
 function cast(key,site,x,z,h){
  const q=p.travel,at=toWorld(siteById.get(site),x,z)
  q.yaw=Math.atan2(at.x-q.x,q.z-at.z)
  q.pitch=Math.atan2(h-q.y-1.52,Math.hypot(at.x-q.x,at.z-q.z))
  lake.action(p,{type:'magic',choose:key,focus:'hand'})
  assert.equal(p.spell,key)
  lake.action(p,{type:'magic'})
  assert.ok(p.cast,'started '+key)
  tick(55)
 }
 function sew(stitch,item=''){lake.action(p,{type:'magic',stitch,item})}
 return {lake,w,p,tick,here,next,state,cast,sew}
}
const pool='still-pool',reef='reef-salvagers',keel='stop-barge-keel',lens='stop-lighthouse-lens'
test('The kettle needs a real light and gives one invitation',()=>{
 const {lake,p,next,here,state,cast}=lesson(),id='tide.kettle'
 assert.equal(ready(jobById('tide.crossing'),p.jobs),false)
 next(id,'accept')
 assert.ok(p.jobs.open[id])
 next(id)
 assert.equal(state(id).index,0)
 here(reef,3,4.6)
 const q=toWorld(siteById.get(reef),3,1)
 cast('light',reef,3,1,lake.atlas.height(q.x,q.z))
 assert.equal(state(id).index,1)
 next(id);next(id)
 assert.ok(p.jobs.done[id])
 assert.equal(state('tide.crossing').index,0)
})
test('From the scow to the wash steps, three answers, two stitches and an open hand',()=>{
 const {lake,p,next,here,state,cast,tick,sew}=lesson()
 Object.assign(p.jobs.done,{'tide.kettle':1,'tide.crossing':1})
 p.jobs.orders.tidecallers.standing=2
 const id='tide.thumb',wash='tide.wash',wick='tide.wick',catcher='tide.catch',stop='tide.stop'
 next(id,'accept')
 here(keel,0,20)
 const q=toWorld(siteById.get(keel),0,24)
 cast('light',keel,0,24,lake.atlas.height(q.x,q.z))
 assert.equal(state(id).index,1)
 here(keel,0,23)
 cast('frost',keel,0,30,0)
 assert.equal(state(id).index,2)
 here(keel,0,30);p.travel.y=.075;tick(2)
 assert.equal(state(id).index,3)
 next(id,'step',1)
 assert.equal(p.jobs.done[id].e,'cast')
 assert.ok(!learned(p,'borrow'))
 next(wash,'accept')
 here(pool,-1,4)
 cast('borrow',pool,-.89,6.6,siteById.get(pool).y+2.19)
 assert.equal(state(wash).index,1)
 assert.ok(p.outline)
 next(wash);next(wash);next(wash)
 assert.equal(rankOf(p,'tidecallers'),2)
 assert.ok(p.gear.cloak&&learned(p,'borrow'))
 here(pool,0,4)
 p.will=100
 sew('sleeve','cloak')
 assert.equal(p.will,76)
 p.wisp={until:lake.w.time+60}
 sew('hide','cloak')
 assert.ok(p.wisp.tucked)
 sew('show','cloak');assert.equal(p.will,67)
 assert.equal(p.wisp.tucked,undefined)
 next(wick,'accept')
 here(lens,0,2);tick(2)
 assert.equal(state(wick).index,0)
 p.tales.push('shoal-trimmed');tick(2)
 assert.equal(state(wick).index,1)
 cast('borrow',lens,0,0,.93)
 assert.equal(state(wick).index,2)
 here(lens,0,3)
 cast('sound',lens,0,14,0)
 assert.ok(p.sounding?.depth>0&&p.sounding.shelf)
 assert.equal(state(wick).index,3)
 here(lens,0,19);tickJobs(lake)
 assert.equal(state(wick).index,3)
 Object.assign(p.travel,{swim:true,depth:1});tickJobs(lake)
 assert.equal(state(wick).index,4)
 next(wick,'step',0)
 assert.equal(p.jobs.done[wick].e,'hide')
 next(catcher,'accept')
 tickJobs(lake);assert.equal(state(catcher).index,0)
 ;(p.gifts??={}).windcall=1;tickJobs(lake)
 next(catcher);next(catcher)
 here(pool,0,-4);p.tool='knife';p.gear.knife=1;p.will=100
 sew('cold','knife');sew('cool','knife')
 assert.equal(p.will,58)
 assert.ok(p.cold)
 next(stop,'accept')
 here(pool,0,-4.5);p.will=100
 cast('mend',pool,0,-2.46,siteById.get(pool).y+1.03)
 assert.match(state(stop).step.text,/spoon/)
 next(stop)
 here(pool,0,-4.5)
 cast('relief',pool,0,-2.46,siteById.get(pool).y+1.03)
 assert.equal(state(stop).index,3)
 tick(250)
 assert.equal(state(stop).index,3)
 assert.ok(!p.relief)
 cast('relief',pool,0,-2.46,siteById.get(pool).y+1.03)
 sew('release')
 assert.equal(state(stop).index,4)
 next(stop,'step',0)
 assert.equal(p.jobs.done[stop].e,'class')
 assert.equal(p.jobs.orders.tidecallers.standing,7)
})
test('Anyone can grow stronger. Relief needs an offer and either hand can end it.',()=>{
 const {lake,p,here,cast}=lesson()
 for(const [i,n] of [0,25,75,150].entries()){
  p.skills.magic=n
  assert.equal(casting(p,'fire').force,Math.round(34*(1+.1*i)))
  assert.equal(casting(p,'mend').force,27)
 }
 const b=lake.add('b','Briar')
 here(pool,5,1)
 b.awakened=true;b.travel={...p.travel,z:p.travel.z-3}
 p.jobs.done['tide.stop']=1
 cast('relief',pool,5,-2,p.travel.y+1.24)
 assert.ok(!p.relief)
 const hand=stitch=>lake.action(b,{type:'magic',stitch,item:''})
 hand('consent')
 cast('relief',pool,5,-2,p.travel.y+1.24)
 assert.equal(p.relief?.other,b.id)
 assert.equal(willingPace(b,lake.w.time,.75),0)
 assert.equal(willingPace(p,lake.w.time,.1),.5)
 hand('release')
 assert.ok(!p.relief&&!b.relief)
})

test('Leaving the bench preserves a cloak’s tier, condition and stitch through the rack',async()=>{
 const {stow,draw}=await import('../shared/gear.js')
 const {p,here,sew}=lesson(),rack={}
 p.gear.cloak=11
 ;(p.condition??={}).cloak=63
 ;(p.worn??={}).cloak='cloak'
 p.jobs.done['tide.wash']=1
 p.jobs.orders.tidecallers.standing=4
 p.will=60
 here(pool,8,4);sew('sleeve','cloak')
 assert.equal(p.will,60)
 here(pool,-4,0);sew('sleeve','cloak')
 assert.equal(p.will,36)
 assert.equal(stow(p,rack,'cloak'),'')
 assert.ok(!p.stitches.cloak)
 assert.equal(draw(p,JSON.parse(JSON.stringify(rack)),'cloak'),'')
 assert.equal(p.gear.cloak,11)
 assert.equal(p.condition.cloak,63)
 assert.equal(p.stitches.cloak,'sleeve')
 sew('remove','cloak')
 assert.ok(!p.stitches.cloak)
 assert.equal(p.will,36)
})

test('Joining a companion at the gap does not give their crossing away',()=>{
 const {lake,w,p}=lesson(),other=lake.add('b','Briar')
 w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,other.id],asked:[]}]
 for(const who of [p,other]){
  who.travel={x:-12054,z:-929,y:1.6,yaw:0,pitch:0,steps:0}
  who.awakened=true
  who.jobs.orders={tidecallers:{state:'joined',standing:1}}
  who.jobs.done['tide.kettle']=1
 }
 const id='tide.crossing'
 p.jobs.open[id]={s:2,b:[],n:0}
 lake.action(other,{type:'job',id,op:'join',rev:other.jobs.rev})
 assert.equal(other.jobs.open[id]?.s,0)
})

test('Cold Side spends its charge on the first cut and leaves a companion’s fuse alone',async()=>{
 const {caveById}=await import('../shared/caves/index.js')
 const {coolCut}=await import('../server/stitches.js')
 const {lake,p,w}=lesson(),c=caveById.get('westbay'),door=c.doors.find(d=>d.id==='seam')
 const [x,y,z]=door.at
 p.travel={id:p.id,x:c.x+x,y:c.y+y,z:c.z+z+1.3,cave:c.id,yaw:0}
 p.gear.knife=1;p.tool='knife';p.stitches={knife:'cold'}
 const st={fuses:{seam:w.time+3},litBy:{seam:-1}}
 ;(w.province.caves??={})[c.id]=st
 const fire={...p.travel,z:c.z+z,k:'firepot',land:w.time,until:w.time+5}
 w.province.fields=[fire]
 const cut=()=>{
  p.cold={key:'knife',until:w.time+10}
  coolCut(lake.marches,p.travel,null,2,()=>true)
  assert.ok(!p.cold)
 }
 cut()
 assert.equal(fire.until,w.time)
 assert.ok(st.fuses.seam)
 st.litBy.seam=p.id
 cut()
 assert.equal(st.fuses.seam,undefined)
})
