// The first quarter of an hour: a boat for a button, and a fire on an empty shore.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickHolds} from '../server/holds.js'
import {outpostError,realmLand,placementError} from '../shared/lakeside.js'
import {distance} from '../shared/rules.js'
import {shore,gift,lotTalk,thanks,emptyShore,whyNot,dryClearing,landable,nearClearing,recommendedShore,wetland} from '../shared/firstLight.js'
import {loadAtlas} from '../server/atlas.js'
import {slipOf} from '../shared/skiffs.js'
import {makeFirst} from '../src/firstLight.js'
import {finishSale} from './helm.js'
const {round}=Math
function newcomer(saved){
 const heard=[],world=new World(saved,m=>heard.push(m)),p=world.add('k','Newcomer')
 world.action(p,{type:'expedition',op:'land',port:'west'})
 return {world,w:world.w,v:world.w.province,p,heard,lot:()=>finishSale(world,p),said:op=>heard.filter(m=>m.type==='first'&&m.op===op),
  run(s){for(let i=0;i<s*10;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world)}},
  stand(x,z){p.ship.active=false;p.district='';p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}}}
}
test('every way through the conversation ends with the boat sold',()=>{
 const {nodes}=lotTalk,walk=(k,had,seen)=>{for(const c of nodes[k].choices){const got=had||!!c.lot;if(!c.to){assert.ok(got,k+' lets a newcomer leave without the boat');continue}assert.ok(nodes[c.to],c.to);if(!seen.includes(c.to))walk(c.to,got,[...seen,c.to])}}
 walk('first',false,['first'])
})
test('Osric sells lot forty-one once',()=>{
 const s=newcomer();assert.equal(s.p.first.s,0);const had={...s.p.goods};s.lot();assert.equal(s.p.first.s,1)
 for(const k in gift)assert.equal(s.p.goods[k]-had[k],gift[k])
 s.lot();s.lot();assert.equal(s.p.goods.wood-had.wood,gift.wood);assert.equal(s.said('lot').length,1)
})
test('nobody buys it from the far side of the lake',()=>{const s=newcomer(),wood=s.p.goods.wood;s.stand(shore.x,shore.z);s.lot();assert.equal(s.p.first.s,0);assert.equal(s.p.goods.wood,wood)})
test('the shore he talks about is empty, dry and good enough for a town',()=>{
 const s=newcomer(),h=s.world.atlas.height(shore.x,shore.z);assert.ok(h>.6&&h<12,'height '+h)
 assert.equal(outpostError(s.v,s.world.atlas,{kind:'camp',x:shore.x,z:shore.z,r:0})||'','')
 const near=s.world.atlas.nearest(shore.x,shore.z);assert.ok(distance({x:near.landX,z:near.landZ},shore)>900)
})
test('a fire there brings people, and his crowns with them',()=>{
 const s=newcomer();s.lot();s.stand(shore.x+4,shore.z)
 s.world.action(s.p,{type:'expedition',op:'plan',kind:'camp',x:shore.x,z:shore.z,r:0})
 assert.equal(s.v.holds?.length,1,'the fire founded nothing');assert.deepEqual(s.p.first,{s:2,h:s.v.holds[0].id,welcomed:false})
 const gold=s.p.gold;s.run(420);const done=s.said('done')
 assert.equal(done.length,1);assert.ok(done[0].who.length>0);assert.equal(done[0].gold,thanks);assert.equal(s.p.first.s,3);assert.ok(s.p.gold>=gold+thanks)
})
test('a fire lit without ever speaking to him counts just the same',()=>{const s=newcomer();s.p.goods.wood=6;s.stand(shore.x+4,shore.z);s.world.action(s.p,{type:'expedition',op:'plan',kind:'camp',x:shore.x,z:shore.z,r:0});assert.equal(s.p.first.s,2)})
test('a second newcomer gets the boat and camp even with a town here, a veteran is left alone',()=>{
 const s=newcomer();s.p.goods.wood=6;s.stand(shore.x+4,shore.z);s.world.action(s.p,{type:'expedition',op:'plan',kind:'camp',x:shore.x,z:shore.z,r:0})
 const q=s.world.add('j','Second');s.world.action(q,{type:'expedition',op:'land',port:'west'});assert.equal(q.first.s,0)
 const wood=q.goods.wood;finishSale(s.world,q)
 assert.equal(q.goods.wood,wood+gift.wood);assert.equal(q.first.s,1)
 const g={p:q,w:s.w,clock:0,lakePin:{...shore}},guide=makeFirst(g,{chart:()=>s.world.atlas})
 const pin=guide.sea(q.ship)
 assert.ok(distance(pin,shore)>100);assert.ok(!outpostError(s.v,s.world.atlas,{kind:'camp',x:pin.x,z:pin.z,r:0}))
 assert.equal(s.p.first.s,2)
 const o=new World(undefined,()=>{}),r=o.add('k','Old hand');delete r.first;r.travel=null;r.ship.total=900;o.action(r,{type:'expedition',op:'land',port:'west'});assert.equal(r.first,undefined)
})
test('whoever takes the skiff instead finds an empty shore within a short row, and a fire there counts',()=>{
 const s=newcomer();s.lot();const slip=slipOf(s.world.atlas,'west'),to=emptyShore(s.world.atlas,s.v,slip)
 assert.ok(to,'no empty shore near Still Water');const far=distance(slip,to);assert.ok(far>100&&far<900,'it is '+round(far)+' m off')
 // Nothing but water on the way.
 for(let d=15;d<far-25;d+=5)assert.ok(s.world.atlas.height(slip.x+(to.x-slip.x)*d/far,slip.z+(to.z-slip.z)*d/far)<-.4,'land in the way after '+d+' m')
 s.stand(to.x+(to.x-slip.x)/far*7,to.z+(to.z-slip.z)/far*7);s.world.action(s.p,{type:'expedition',op:'plan',kind:'camp',x:to.x,z:to.z,r:0});assert.equal(s.p.first.s,2)
 // And with a town on it, it is not empty any more.
 const next=emptyShore(s.world.atlas,s.v,slip);assert.ok(!next||distance(next,to)>100)
})
test('rowing keeps one landing on the compass, chart and journal, even close to the beach',()=>{
 const s=newcomer();s.lot()
 const slip=slipOf(s.world.atlas,'west'),g={p:s.p,w:s.w,clock:0,walker:{...slip,row:'west'},lakePin:{...shore}}
 const guide=makeFirst(g,{chart:()=>s.world.atlas}),beach=guide.guide().target
 assert.ok(distance(beach,slip)<900)
 assert.ok(distance(beach,shore)>200)
 for(const t of [.25,.75,.96,1]){
  g.walker.x=slip.x+t*(beach.x-slip.x);g.walker.z=slip.z+t*(beach.z-slip.z)
  g.clock+=10;g.p.district=''
  const o=guide.guide()
  assert.equal(distance(beach,o.target),0)
  assert.equal(distance(beach,g.lakePin),0)
  assert.equal(distance(beach,guide.destination()),0)
  if(t>.95)assert.match(o.text,/Step ashore/)
 }
 delete g.walker.row
 assert.match(guide.guide().text,/Press B/)
 assert.equal(distance(beach,guide.destination()),0)
 assert.equal(distance(guide.sea(g.p.ship),shore),0)
 assert.deepEqual([g.lakePin.x,g.lakePin.z,g.lakePin.name],[shore.x,shore.z,shore.name])
})
test('a new camp redirects the rower and a personal pin is never overwritten',()=>{
 const s=newcomer();s.lot()
 const g={p:s.p,w:s.w,clock:0,walker:{...slipOf(s.world.atlas,'west'),row:'west'}}
 const guide=makeFirst(g,{chart:()=>s.world.atlas}),beach=guide.guide().target
 const pin=g.lakePin={x:0,z:0,name:'Fishing spot'}
 s.v.builds.push({kind:'camp',x:beach.x,z:beach.z,r:0})
 g.clock+=6
 assert.ok(distance(guide.guide().target,beach)>1)
 assert.equal(g.lakePin,pin)
})
test('a skiff on open water has no misleading pin across Keith’s Bay',()=>{
 const s=newcomer();s.lot()
 const g={p:s.p,w:s.w,clock:0,walker:{x:0,z:0,row:'west'},lakePin:{...shore}}
 const guide=makeFirst(g,{chart:()=>({height:()=>-4})})
 assert.match(guide.guide().text,/Any dry shore/)
 assert.equal(g.lakePin,null)
 assert.equal(guide.destination(),null)
})

test('the auction waits for a swimmer and for somebody who has already founded a town',()=>{
 const s=newcomer(),p=s.p,spawn={...p.travel}
 p.travel.swim=true;s.lot();assert.equal(p.first.s,0)
 p.travel={...spawn,x:spawn.x+18};s.lot();assert.equal(p.first.s,0)
 p.travel=spawn;s.world.action(p,{type:'first',op:'talk',page:'button'})
 p.goods.wood=6;s.stand(shore.x+4,shore.z)
 s.world.action(p,{type:'expedition',op:'plan',kind:'camp',x:shore.x,z:shore.z,r:0})
 const first=makeFirst({p,w:s.w},{chart:()=>s.world.atlas})
 assert.ok(first.locked)
 const h=p.first.h
 s.world.action(p,{type:'expedition',op:'yard'});assert.ok(p.travel)
 p.travel=spawn;p.district='west';s.lot()
 assert.ok(!first.locked);assert.deepEqual(p.first,{s:2,h,welcomed:false})
 s.world.action(p,{type:'expedition',op:'board',rev:p.ship.rev})
 assert.ok(s.said('aboard')[0]?.lit)
})
test('the guide follows the sale, the swim and the first sail even without a camp',()=>{
 const s=newcomer(),g={p:s.p,w:s.w,walker:s.p.travel,clock:0,townAt:()=>({npc:[{role:'market',x:0,z:0}]}),canBoard:()=>true}
 const first=makeFirst(g,{chart:()=>s.world.atlas})
 s.world.action(s.p,{type:'first',op:'talk',page:'button'})
 assert.match(first.guide().text,/waiting/)
 s.lot();g.walker.swim=true
 assert.match(first.guide().text,/Climb aboard/)
 const to=first.sea({...s.p.ship,sail:2,speed:1})
 assert.match(to.tip,/shore/);assert.equal(g.lakePin.name,shore.name)
})

const atlas=realmLand(loadAtlas())
const emptyLand=()=>({builds:[],holds:[],felled:{},logs:{},encounters:{}})

test('emptyShore never recommends fen/marsh and verifies fire eligibility, dry ground, and walkable landing',()=>{
 const land=emptyLand(),west=atlas.ports.find(p=>p.id==='west')
 const spot=emptyShore(atlas,land,west)
 assert.ok(spot,'should find a valid empty shore from Still Water')
 assert.ok(Number.isInteger(spot.x*2)&&Number.isInteger(spot.z*2))
 assert.equal(outpostError(land,atlas,{kind:'camp',x:spot.x,z:spot.z,r:0}),'')
 assert.equal(wetland(atlas,spot.x,spot.z),false,'recommended shore must not be wetland')
 assert.equal(dryClearing(atlas,land,spot.x,spot.z),true,'recommended shore must be dry clearing')
 assert.equal(landable(atlas,land,spot.x,spot.z),true,'recommended shore must have walkable landing route')
})

test('recommendedShore picks Keith’s Bay when free and falls back to another verified dry shore when occupied',()=>{
 const land=emptyLand(),west=atlas.ports.find(p=>p.id==='west')
 const a=recommendedShore(atlas,land,west)
 assert.equal(a.x,shore.x)
 assert.equal(a.z,shore.z)
 assert.equal(dryClearing(atlas,land,a.x,a.z),true)
 // When a hold already claims Keith's Bay, fall back to a different verified dry clearing.
 const taken={...emptyLand(),holds:[{id:1,x:shore.x,z:shore.z,name:'Bear Landing',r:120}]}
 const b=recommendedShore(atlas,taken,west)
 assert.ok(b,'should find alternate dry shore when Keith’s Bay is taken')
 assert.ok(Math.hypot(b.x-shore.x,b.z-shore.z)>100)
 assert.equal(dryClearing(atlas,taken,b.x,b.z),true)
})

test('Unsuitable marsh spot explains why and points to the nearest good clearing',()=>{
 const land=emptyLand(),fen={x:-21717,z:-423}
 const reason=whyNot(atlas,land,fen.x,fen.z)
 assert.ok(reason.length>0,'fen should report why it is unsuitable')
 const good=nearClearing(atlas,land,fen)
 assert.ok(good,'should find a dry clearing near the fen')
 assert.equal(whyNot(atlas,land,good.x,good.z),'')
 assert.equal(dryClearing(atlas,land,good.x,good.z),true)
})

test('A rower is sent to the nearest good shore and a ship across the bay, both looked at first',()=>{
 const land=emptyLand(),west=atlas.ports.find(p=>p.id==='west')
 const g={
  clock:10,w:{province:land},
  p:{first:{s:1},district:'west',ship:{name:'Daybreak',port:'west',active:false}},
  walker:{x:west.x,z:west.z,y:0,row:true,swim:false},
  lakePin:null,townAt:()=>null,moored:()=>false,dock:()=>null,shipSide:()=>null
 }
 const fl=makeFirst(g,{converse(){},send(){},note(){},chart:()=>atlas})
 const skiffTip=fl.guide()
 const skiffTo=fl.destination()
 const shipTip=fl.sea({x:west.x,z:west.z,sail:0,speed:0})
 const far=to=>Math.hypot(to.x-west.x,to.z-west.z)
 assert.ok(far(skiffTo)<1000,'a short row, not '+far(skiffTo))
 assert.equal(skiffTip.target.x,skiffTo.x);assert.match(skiffTip.text,/\d+ m/)
 assert.equal(shipTip.x,shore.x);assert.equal(shipTip.z,shore.z)
 for(const to of [skiffTo,shipTip]){assert.equal(whyNot(atlas,land,to.x,to.z),'');assert.equal(dryClearing(atlas,land,to.x,to.z),true);assert.equal(landable(atlas,land,to.x,to.z),true)}
 // Ashore on the fen explains why and points to nearest dry clearing with distance.
 g.walker={x:-21717,z:-423,y:1.04,row:false,swim:false};g.p.district=''
 g.clock=12
 const fenTip=fl.guide()
 assert.ok(/marsh|wet/i.test(fenTip.text),`expected marsh/wet reason: ${fenTip.text}`)
 assert.ok(/nearest good clearing/i.test(fenTip.text),`expected nearest clearing hint: ${fenTip.text}`)
 assert.ok(fenTip.target,'should set compass target to nearest good clearing')
})

test('people arriving together have separate places on the pier within earshot of Osric',()=>{
 const {world,p}=newcomer(),crew=[p]
 for(let i=1;i<5;i++)crew.push(world.add('crew'+i,'Crew '+i))
 const start={...p.travel}
 for(const [i,q] of crew.entries()){
  for(const o of crew.slice(0,i))assert.ok(distance(q.travel,o.travel)>1)
  assert.equal(q.travel.y,start.y)
  assert.equal(q.district,'west')
  finishSale(world,q);assert.equal(q.first.s,1)
 }
 assert.deepEqual(start,p.travel)
})
test('a saved newcomer sharing a plank on rejoin moves once, without displacing anyone already there',()=>{
 const {world,p}=newcomer(),q=world.add('other','Other'),start={...p.travel}
 world.remove(q);q.travel={...start}
 const back=world.add('other','Other')
 assert.deepEqual(p.travel,start)
 assert.ok(distance(back.travel,start)>1)
 finishSale(world,back);assert.equal(back.first.s,1)
})
test('the fire preview checks the clearing and tells the builder who must move',()=>{
 const s=newcomer(),b={kind:'camp',x:shore.x,z:shore.z,r:0},q={...b,x:b.x+6}
 const check=(at,players=[])=>placementError(s.v,s.world.atlas,b,at,players,1,false)
 assert.equal(check(b),'Take a step back')
 assert.equal(check(q,[{id:2,travel:b}]),'Somebody is standing there')
 assert.equal(check(q,[{id:1,travel:b}]),'')
})
test('Osric sees the buyer off before offering the next errand',()=>{
 const g={p:{district:'west',first:{s:1,welcomed:false}},walker:{x:0,z:0}},o={role:'market',x:0,z:0}
 const f=makeFirst(g,{})
 assert.ok(f.seeingOff(o))
 assert.ok(!f.seeingOff({...o,role:'inn'}))
 g.walker.x=17;f.seeingOff(o);g.walker.x=0
 assert.ok(!f.seeingOff(o))
})
test('a town remembers arrival stories through a save',async()=>{
 const {arrival}=await import('../server/kids.js')
 const set=['a','b','c','d'],d={}
 const stories=set.map(()=>arrival(d,'child',set))
 assert.equal(new Set(stories).size,4)
 assert.equal(arrival(JSON.parse(JSON.stringify(d)),'child',set),stories[0])
})
test('the clan town gets the corner while a newcomer is there to help',()=>{
 const h={id:4,owner:7},g={p:{id:8,kin:[7],first:{s:0,visit:true}},walker:{},town:{near:()=>h},hearths:{4:{}},lakePin:{name:shore.name}}
 const first=makeFirst(g,{chart:()=>null})
 assert.equal(first.guide(),null)
 assert.equal(g.lakePin,null)
 g.p.first.s=1;g.lakePin={name:'My own pin'}
 assert.equal(first.guide(),null)
 assert.equal(g.lakePin.name,'My own pin')
 g.p.first.s=0;g.town.near=()=>null
 assert.match(first.guide().text,/Return to Osric/)
})
