import {setRank} from '../shared/growth.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {yearStartFor} from '../shared/season.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import {boardJobs,readJob,stepTarget,stepTask,ready,jobById} from '../shared/jobs.js'
import {casting,learned} from '../shared/spells.js'
import {rankOf} from '../shared/orders.js'
import {willingPace} from '../shared/stitches.js'
import {tickJobs} from '../server/jobs.js'
import {stow,draw} from '../shared/gear.js'

function lesson(emit){
 const lake=new World(null,emit),p=lake.add('a','Anna'),{w}=lake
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
  const q=p.travel,at=site?toWorld(siteById.get(site),x,z):{x,z}
  q.yaw=Math.atan2(at.x-q.x,q.z-at.z)
  q.pitch=Math.atan2(h-q.y-1.52,Math.hypot(at.x-q.x,at.z-q.z))
  lake.action(p,{type:'magic',choose:key,focus:'hand'})
  assert.equal(p.spell,key)
  lake.action(p,{type:'magic'})
  assert.ok(p.cast,'started '+key)
  tick(55)
 }
 function sew(stitch,item=''){lake.action(p,{type:'magic',stitch,item})}
 return {lake,w,p,tick,here,next,state,cast,sew,stand}
}
const pool='still-pool',reef='reef-salvagers',keel='stop-barge-keel',lens='stop-lighthouse-lens'
test('The kettle needs a real light and gives one invitation',()=>{
 const notices=[]
 const {lake,p,next,here,state,cast}=lesson(m=>{if(m.type==='notice')notices.push(m.text)}),id='tide.kettle'
 assert.equal(p.jobs.track,id)
 p.jobs.open['shanty.cut']={s:0,b:[],n:0}
 assert.equal(ready(jobById('tide.crossing'),p.jobs),false)
 next(id,'accept')
 assert.ok(p.jobs.open[id])
 next(id)
 assert.equal(state(id).index,0)
 here(reef,3,4.6)
 const q=toWorld(siteById.get(reef),3,1)
 cast('light',reef,3,1,lake.atlas.height(q.x,q.z))
 assert.equal(state(id).index,1)
 assert.ok(!notices.includes(stepTask(state(id),p,lake.w)),'the compass already shows the next instruction')
 next(id);next(id)
 assert.ok(p.jobs.done[id])
 assert.equal(state('tide.crossing').index,0)
 assert.equal(p.jobs.track,'tide.crossing')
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
 assert.equal(p.jobs.track,wash)
 assert.ok(!p.jobs.open[wash])
 assert.ok(!learned(p,'borrow'))
 next(wash,'accept')
 here(pool,-1,4)
 cast('borrow',pool,-.89,6.6,siteById.get(pool).y+2.19)
 assert.equal(state(wash).index,1)
 assert.ok(p.outline)
 p.jobs.track=''
 next(wash);next(wash);next(wash)
 assert.equal(p.jobs.track,'')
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
 lake.action(p,{type:'site',site:lens,mark:'do.trim-beacon'});tick(2)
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
 for(const [i,n] of [1,34,67,100].entries()){
  setRank(p,'combatMagic',n)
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

test('Leaving the bench preserves a cloak’s tier, condition and stitch through the rack',()=>{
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
  who.travel={...toWorld(siteById.get(pool),-50,-13),y:.24,yaw:0,pitch:0,steps:0}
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

function secondAct(){
 const h=lesson(),{p}=h
 p.jobs.orders.tidecallers.standing=7
 Object.assign(p.jobs.done,{'tide.crossing':1,'tide.stop':{e:'class'},'tide.wick':{e:'mark'}})
 return h
}

test('The wet page, the shoe under the slip and the voices at the stone',()=>{
 const {lake,w,p,cast,here,state,next,tick}=secondAct()
 const press='tide.press',shoe='tide.shoe',stone='tide.here'
 const camp='herbarium-camp',rock='the-warm-rock',grove='listening-stone'
 next(press,'accept')
 assert.equal(learned(p,'ember'),false)
 next(press)
 assert.equal(state(press).index,0)
 here(camp,4,3.6)
 const y=siteById.get(camp).y
 cast('ember',camp,1,2,y-.2)
 assert.equal(state(press).index,0)
 cast('ember',camp,4,0,y+1)
 assert.equal(state(press).index,1)
 next(press);next(press,'step',1)
 assert.equal(rankOf(p,'tidecallers'),3)
 assert.equal(p.jobs.done[press].e,'shelf')
 next(shoe,'accept')
 here(rock,3,5)
 cast('ember',rock,3.2,7.8,siteById.get(rock).y+.29)
 assert.equal(state(shoe).index,1)
 here(rock,0,-26)
 cast('frost',rock,3,-29,0)
 assert.equal(state(shoe).index,2)
 p.will=100;cast('hold',rock,3,-29,0)
 assert.ok(w.province.fields.some(f=>f.laced&&f.until>w.time+17))
 assert.equal(state(shoe).index,3)
 here(rock,3,-38)
 tickJobs(lake);assert.equal(state(shoe).index,3)
 Object.assign(p.travel,{swim:true,depth:1.1});tickJobs(lake)
 assert.equal(state(shoe).index,4)
 next(shoe)
 next(stone,'accept')
 here(grove,2,5)
 cast('hush',grove,2,3,siteById.get(grove).y+.56)
 assert.ok(p.hushed?.inside)
 p.hushed.until=w.time
 here(grove,2,7);tick(2)
 assert.equal(state(stone).index,1)
 here(grove,2,5)
 cast('hush',grove,2,3,siteById.get(grove).y+.56)
 here(grove,2,7);tick(2)
 assert.ok(!p.hushed)
 assert.equal(state(stone).index,2)
 next(stone);assert.ok(learned(p,'hush'))
})

test('The old nail, the note, the women and the cut reed',()=>{
 const {lake,p,cast,here,state,next,tick,stand,sew}=secondAct()
 const nail='tide.nail',yards='tide.yards',walkers='tide.walkers',reed='tide.reed'
 const pipes='stop-stump-organ'
 p.jobs.orders.tidecallers.standing=10
 Object.assign(p.jobs.done,{'tide.here':1,'tide.press':1,'tide.shoe':1})
 next(nail,'accept')
 const at=(x,z)=>{stand({x,z});p.will=100}
 Object.assign(lake.w.province.taken??={},{'den:quarrywarden/0':9999,'den:pineweaver/0':9999})
 at(-20508,-7411)
 const y=lake.atlas.height(-20511,-7411)+.76
 cast('ember',null,-20511,-7411,y)
 assert.equal(state(nail).index,1)
 ;(p.gifts??={}).stoneskin=1;tickJobs(lake)
 assert.equal(state(nail).index,2)
 cast('pin',null,-20511,-7411,y)
 assert.ok(p.earthPin);assert.equal(state(nail).index,3)
 cast('bolt',null,-20511,-7411,y)
 assert.equal(state(nail).index,4)
 next(nail,'step',0);assert.equal(p.jobs.done[nail].e,'hand')
 next(yards,'accept')
 here(pipes,2,13);tick(2)
 assert.equal(state(yards).index,0)
 for(const mark of siteById.get(pipes).marks.filter(m=>m.doing?.order)){
  here(pipes,mark.doing.x,mark.doing.z)
  lake.action(p,{type:'site',site:pipes,mark:mark.id})
  tick(5)
 }
 assert.ok(p.tales.includes('stump-chord'))
 here(pipes,2,13)
 cast('hush',pipes,4.45,12.6,siteById.get(pipes).y+1)
 assert.equal(state(yards).index,2)
 here(pipes,2,59);tick(2)
 assert.match(state(yards).step.text,/front/)
 next(yards);next(yards,'step',1)
 assert.equal(p.jobs.done[yards].e,'pupil')
 here(pool,0,3);p.gear.quiltJack=1;p.worn.body='quiltJack';p.will=100
 sew('watch','quiltJack');sew('brace','quiltJack')
 assert.ok(p.braced);assert.equal(p.will,46)
 const rack={}
 assert.equal(stow(p,rack,'quiltJack'),'')
 assert.equal(p.braced,undefined)
 assert.equal(draw(p,rack,'quiltJack'),'')
 assert.equal(p.stitches.quiltJack,'watch')
 next(walkers,'accept');assert.match(state(walkers).step.text,/Eleven/)
 next(walkers)
 at(1484,5616)
 const bank=lake.atlas.height(1480,5616)
 cast('fire',null,1480,5616,bank)
 assert.equal(state(walkers).index,2)
 cast('breakwater',null,1480,5616,bank)
 assert.equal(state(walkers).index,3)
 p.gifts.rootsnare=1;tickJobs(lake)
 next(walkers,'step',0);assert.equal(p.jobs.done[walkers].e,'stay')
 next(reed,'accept');here(pool,9,-5);p.will=100
 const height=siteById.get(pool).y+1.34
 cast('pin',pool,8,-7.7,height)
 assert.equal(state(reed).index,1)
 cast('run',pool,10,-7.7,height)
 assert.equal(state(reed).index,2)
 next(reed);next(reed);next(reed)
 assert.equal(p.jobs.orders.tidecallers.standing,14)
 for(const k of ['hold','pin','run','hush','breakwater','ember'])assert.ok(learned(p,k),k)
})

test('Breakwater takes one crossing shaft and a live thread only catches a hostile walker once',async()=>{
 const {sheltered,crossWire}=await import('../server/tideWork.js')
 const {lake}=secondAct(),game=lake.marches,t=game.w.time
 const lip={x:0,y:0,z:0,yaw:0,spell:'breakwater',until:t+6}
 const line={x:2,y:1,z:0,spell:'run',pin:{x:-2,y:1,z:0},until:t+8}
 game.w.fields=[lip,line]
 const a={x:0,y:1.2,z:-1},b={...a,z:1}
 assert.equal(sheltered(game,{...a,x:3},{...b,x:3}),false)
 assert.equal(sheltered(game,{...a,y:3},{...b,y:3}),false)
 assert.ok(sheltered(game,a,b));assert.equal(sheltered(game,a,b),false)
 const e={x:0,y:0,z:.37,hp:100}
 crossWire(game,e);assert.equal(e.slow,undefined)
 e.wild=true;crossWire(game,e);assert.equal(e.slow,t+4)
 delete e.slow;crossWire(game,e);assert.equal(e.slow,undefined)
})

test('Short Watch leaves the wound and spends just one brace on a glancing blow',async()=>{
 const {interrupt}=await import('../server/reactions.js')
 const {lake,p,w}=secondAct(),game=lake.marches
 const q={id:p.id},blow={hard:true}
 p.worn.body='quiltJack';p.braced={key:'quiltJack',until:w.time+8}
 assert.equal(interrupt(game,q,blow),true)
 assert.equal(p.braced,undefined)
 assert.equal(q.wound,blow);assert.equal(q.stagger,undefined)
 interrupt(game,q,blow);assert.ok(q.stagger>w.time)
 p.braced={key:'quiltJack',until:w.time+8};q.stagger=0
 interrupt(game,q,{hard:true,grave:true});assert.ok(q.stagger>w.time)
})

test('A banked ember warms another traveller and leaves their property unburned',async()=>{
 const {warmAt}=await import('../shared/conditions.js')
 const {lake,p,w,cast,here}=secondAct(),o=lake.add('b','Briar')
 p.jobs.done['tide.press']=1
 here('the-warm-rock',3,5)
 o.travel={...p.travel};o.district=null
 const before=w.province.builds.length
 cast('ember','the-warm-rock',3.2,7.8,siteById.get('the-warm-rock').y+.29)
 const f=w.province.fields.find(f=>f.spell==='ember')
 assert.ok(f)
 o.travel={x:f.x,y:f.y,z:f.z}
 assert.ok(warmAt(w,o,lake.atlas))
 assert.equal(w.province.builds.length,before)
 assert.ok(!w.province.fields.some(o=>o.k==='firepot'))
})

function keeper(){
 const h=secondAct(),{p}=h
 Object.assign(p.jobs.done,{'tide.press':{e:'families'},'tide.nail':{e:'hand'},'tide.walkers':{e:'stay'},'tide.yards':{e:'teacher'},'tide.wash':1,'tide.reed':1,'tide.here':1})
 p.jobs.orders.tidecallers.standing=14
 return h
}

test('A debt in hours, the far hand, a shipwright’s mark and a coat without a child',()=>{
 const {p,lake,w,next,state,here,stand,tick,cast,sew}=keeper()
 const stair='tide.stair',other='tide.other',mould='tide.mould',coat='tide.coat',black='black-pool',tower='inland-light'
 const dive=()=>{Object.assign(p.travel,{swim:true,depth:1.35});tickJobs(lake)}
 next(stair,'accept')
 ;(p.gifts??={}).deepcurrent=1;tickJobs(lake)
 assert.equal(state(stair).index,1)
 const at=(x,z)=>{stand({x,z});p.will=100}
 at(24204,-3290);p.travel.y=.31
 cast('sound',null,24200,-3294,0)
 assert.equal(state(stair).index,2)
 at(24200,-3294);dive()
 at(24204,-3290);p.travel.y=.31
 cast('mend',null,24206,-3290,.4)
 cast('watch',null,24203.1,-3290,.22)
 assert.equal(state(stair).index,4)
 next(stair)
 next(other,'accept')
 function use(site,x,z,key){
  here(site,x,z)
  lake.action(p,{type:'site',site,mark:'do.'+key})
  tick(4)
 }
 use(black,0,4.5,'sit-pool')
 assert.equal(state(other).index,1)
 tick(115)
 use(black,1.6,9.2,'skim-stone')
 assert.equal(state(other).index,2)
 p.will=100
 cast('borrow',black,1.6,15,0)
 cast('shore',black,1.6,19,0)
 assert.equal(state(other).index,4)
 assert.match(state(other).step.text,/Twelve people/)
 assert.equal(w.province.fields.find(f=>f.spell==='shore').trace.length,13)
 next(other);next(other,'step',1)
 next(mould,'accept');p.gifts.bloodcurrent=1;tickJobs(lake)
 at(15390,-1333);dive()
 assert.match(state(mould).step.text,/Hold the lamp/)
 next(mould)
 here(pool,0,3);p.gear.heater=1;p.worn.shield='heater';p.will=100
 sew('gutter','heater');sew('rim','heater')
 assert.equal(p.will,46)
 next(coat,'accept')
 use(tower,0,-.12,'ascend')
 assert.equal(state(coat).index,1)
 const y=siteById.get(tower).y+20.93
 p.will=100
 cast('ember',tower,1.32,-1.55,y)
 assert.equal(state(coat).index,2)
 lake.action(p,{type:'site',site:tower,mark:'do.flash-shutter'});tick(4)
 assert.equal(state(coat).index,3)
 cast('homeward',tower,1.32,-1.55,y)
 assert.equal(state(coat).index,4)
 next(coat);next(coat,'step',0)
 assert.equal(p.jobs.orders.tidecallers.standing,18)
})

test('The tender after dark, the hearing and the last release',()=>{
 const {p,lake,w,next,state,here,tick,cast,sew}=keeper()
 const tender='tide.tender',linen='tide.linen',plait='tide.plait',keel='stop-barge-keel'
 p.jobs.orders.tidecallers.standing=18
 Object.assign(p.jobs.done,{'tide.coat':{e:'class'},'tide.other':{e:'speak'}})
 next(tender,'accept');next(tender)
 here(keel,8,21)
 cast('hush',keel,8,24,.52)
 assert.equal(state(tender).index,1)
 w.time=1530
 cast('hush',keel,8,24,.52)
 assert.equal(state(tender).index,2)
 here(keel,8,26.5);tick(2)
 assert.equal(state(tender).index,3)
 cast('unclasp',keel,8,29,1.12)
 assert.equal(state(tender).index,4)
 assert.equal(w.province.enemies.filter(e=>e.jobSpawn?.jobId===tender).length,3)
 // Exercise the post-fight branch independently of the outdoor encounter.
 p.jobs.open[tender].s=5
 next(tender)
 next(linen,'accept')
 for(let j=0;j<4;j++)next(linen)
 assert.match(state(linen).step.text,/heavy/)
 next(linen);here(pool,4.4,4.5)
 p.will=100;cast('light',pool,4.4,6.6,siteById.get(pool).y+2.3)
 assert.equal(state(linen).index,6)
 next(linen,'step',1)
 assert.equal(rankOf(p,'tidecallers'),5)
 next(plait,'accept')
 here(pool,-49,-40);p.will=100
 cast('relief',pool,-51,-41.62,1.99)
 assert.equal(state(plait).index,1)
 sew('release')
 assert.equal(state(plait).index,0)
 p.will=100
 const at=p.travel
 const hand=toWorld(siteById.get(pool),-51,-41.62)
 const aim=(key,y)=>{
  at.yaw=Math.atan2(hand.x-at.x,at.z-hand.z)
  at.pitch=Math.atan2(y-at.y-1.52,Math.hypot(hand.x-at.x,at.z-hand.z))
  lake.action(p,{type:'magic',choose:key,focus:'hand'})
  lake.action(p,{type:'magic'})
  assert.ok(p.cast,key)
  tick(16)
 }
 aim('relief',1.99);aim('pin',1.28);aim('unclasp',1.99)
 assert.equal(state(plait).index,3)
 sew('release')
 assert.equal(state(plait).index,4)
 assert.match(state(plait).step.text,/morning off/)
 next(plait);next(plait,'step',0)
 assert.equal(p.jobs.orders.tidecallers.standing,21)
 assert.equal(p.ship.officers.mage.name,'Kit Broom')
})

test('Standing Watch spends the reserve once, on the first hurt person through the circle',()=>{
 const {p,w,lake,here,cast,tick}=keeper()
 p.jobs.done['tide.stair']=1
 const home=siteById.get(pool)
 here(pool,0,-5)
 cast('mend',pool,0,-8,home.y)
 cast('watch',pool,1,-5,home.y)
 const field=w.province.fields.find(f=>f.spell==='watch')
 assert.equal(field.left,27)
 assert.ok(!p.heal&&!p.surplus)
 const a=lake.add('b','Bill'),b=lake.add('c','Cat')
 for(const walker of [a,b]){
  walker.hp=50;walker.travel={...p.travel,x:field.x,z:field.z}
 }
 tick(3)
 assert.ok(a.heal||a.hp>50)
 assert.equal(b.heal,undefined)
 assert.equal(b.hp,50)
 tick(50)
 assert.equal(a.hp-b.hp,27)
})

test('Rain Gutter only spends a prepared rim on a timely guard facing the bolt',async()=>{
 const {groundArc}=await import('../server/magic.js')
 const {p,w,lake,here,tick,sew}=keeper()
 p.jobs.done['tide.mould']=1
 here(pool,0,3)
 p.gear.heater=1;p.worn.shield='heater'
 sew('gutter','heater');sew('rim','heater')
 const q=p.travel,game=lake.marches
 Object.assign(q,{id:p.id,yaw:0})
 const ahead={x:q.x,z:q.z-5}
 const stance={guardAt:w.time}
 game.combat.stances.set(p.id,stance)
 assert.equal(groundArc(game,q,ahead),false)
 q.guard=true
 assert.equal(groundArc(game,q,{x:q.x+5,z:q.z}),false)
 stance.guardAt-=.6
 assert.equal(groundArc(game,q,ahead),false)
 stance.guardAt=w.time
 assert.equal(groundArc(game,q,ahead),true)
 assert.equal(groundArc(game,q,ahead),false)
 assert.ok(!p.gutter)
 tick(2)
})

test('Unclasp opens a binding. A shelved last turn without a live grip starts on the palm again.',()=>{
 const {p,w,here,cast,tick}=keeper()
 p.jobs.done['tide.tender']=1
 here(pool,5,1)
 p.travel.bound=p.travel.hung=w.time+12
 cast('unclasp',pool,5,3,p.travel.y)
 assert.equal(p.travel.bound,0)
 assert.equal(p.travel.hung,0)
 const rec=p.jobs.open['tide.plait']={s:2,b:[],n:0}
 tick(3);assert.equal(rec.s,0)
 rec.s=4;tick(3);assert.equal(rec.s,4)
})

test('The taught path leads to the heel mark. The refuge trains an existing boatswain without replacing them.',async()=>{
 const {apprentice}=await import('../server/orders.js')
 const {p,lake,next,state}=keeper()
 const id='tide.tender'
 p.jobs.orders.tidecallers.standing=18
 Object.assign(p.jobs.done,{'tide.walkers':{e:'path'},'tide.coat':1})
 next(id,'accept')
 p.jobs.open[id].s=2
 assert.match(state(id).step.label,/heel/)
 p.jobs.done['tide.plait']={e:'refuge'}
 apprentice(lake,p)
 const o=p.ship.officers.bosun
 assert.equal(o.name,'Linn Clay')
 o.name='Bess'
 apprentice(lake,p)
 assert.equal(p.ship.officers.bosun,o)
 assert.equal(o.xp,50)
})

test('Homeward snuffs only one crossed flame and leaves a hearth alone',()=>{
 const {p,lake,w,here,cast}=keeper()
 p.jobs.done['tide.coat']=1
 here(pool,4,1)
 const y=siteById.get(pool).y
 cast('ember',pool,4,5,y)
 const fields=w.province.fields,coal=fields.find(f=>f.spell==='ember')
 assert.ok(coal)
 const loose=z=>({k:'firepot',x:p.travel.x,y:y+.3,z:p.travel.z+z,land:w.time,until:w.time+40})
 const hearth={...loose(2),hearth:true},first=loose(2.5),last=loose(3.2)
 fields.push(hearth,first,last)
 cast('homeward',pool,4,5,y)
 assert.ok(coal.until<w.time)
 assert.ok(first.until<w.time)
 assert.ok(hearth.until>w.time&&last.until>w.time)
 assert.equal(lake.w.province.builds.length,0)
})

test('Mist & Mire supplies the fog at the bell but still needs night',async()=>{
 const {bell}=await import('../shared/greatBeasts.js')
 const {lake,w,p}=keeper()
 p.gifts={mistmire:true};p.blood='mistmire'
 p.travel={x:bell.x,z:bell.z,y:-2.46,depth:1.87,swim:true,steps:0,pitch:0,yaw:0}
 const ring=()=>lake.action(p,{type:'blood',bell:true})
 const guardian=()=>w.province.tracks['den:drowned/0']
 w.time=1438;lake.tick()
 lake.action(p,{type:'blood',tap:true})
 ring()
 assert.ok(w.province.fields.some(f=>f.mist))
 assert.ok(!guardian())
 w.time=1444;lake.tick();ring()
 assert.ok(guardian())
})

test('A smoke pot between the bank and the gangplank covers Hush in daylight',()=>{
 const {p,lake,w,next,state,here,tick,cast}=keeper()
 p.jobs.orders.tidecallers.standing=18
 p.jobs.done['tide.coat']={e:'pair'}
 const id='tide.tender'
 next(id,'accept');next(id)
 here(keel,8,21)
 p.tool='smokepot';p.goods.smokepot=1
 const bank=toWorld(siteById.get(keel),8,14)
 p.travel.yaw=Math.atan2(bank.x-p.travel.x,p.travel.z-bank.z)
 p.travel.pitch=-.55
 tick(1);lake.action(p,{type:'combat',move:'throw'});tick(11)
 assert.ok(w.province.fields.some(f=>f.k==='smokepot'&&f.land<=w.time))
 cast('hush',keel,8,24,.52)
 assert.equal(state(id).index,2)
})

for(const [id,key] of [['tide.soles','light'],['tide.noon','borrow'],['tide.heels','hush']]){
 for(const month of [1,7])test(id+' · the visiting teacher needs a real cast from each student · month '+month,()=>{
  const {p,w,lake,stand,cast,state,next}=lesson(),j=jobById(id)
  w.yearStart=yearStartFor(w.time,month,9)
  const town=district(lake.atlas,lake.atlas.ports.find(q=>q.id===j._place))
  attend(town,w.time)
  const standing=p.jobs.orders.tidecallers.standing
  assert.ok(!ready(j,p.jobs))
  p.jobs.done[j.requires[0]]=1
  assert.ok(boardJobs(j._place,p,w).some(o=>o.id===id))
  next(id,'accept')
  assert.ok(p.jobs.open[id])
  next(id)
  assert.equal(state(id).index,0)
  const s=state(id).step
  assert.ok(!town.blocked(s.x,s.z))
  stand(s)
  const other=lake.add('b','Briar')
  w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,other.id],asked:[]}]
  other.travel={...p.travel,x:s.x-2}
  other.awakened=true
  other.jobs.orders={tidecallers:{state:'joined',standing:1}}
  other.jobs.done[j.requires[0]]=1
  lake.action(other,{type:'job',id,op:'join',rev:other.jobs.rev})
  const [x,z]=s.aim||[s.x,s.z]
  cast(key,null,x,z,lake.atlas.height(x,z))
  assert.equal(state(id).index,1)
  assert.equal(other.jobs.open[id]?.s,0)
  assert.equal(state(id).step.guest,j.guest)
  next(id)
  assert.ok(p.jobs.done[id])
  assert.equal(p.jobs.orders.tidecallers.standing,standing)
  assert.ok(!ready(j,p.jobs))
 })
}
