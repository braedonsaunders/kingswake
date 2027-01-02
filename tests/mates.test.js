import {footsteps} from '../src/footsteps.js'
import {gangway} from '../shared/gangway.js'
import {helm} from './helm.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {helmsman,aboard} from '../server/mates.js'
import {settle,pullUp} from '../server/navy.js'
import {deckhand,stations} from '../server/stations.js'
import {offset,specs,vessel} from '../shared/navy.js'
import {mooring} from '../shared/harbours.js'
import {shipLocal,cabinOf} from '../shared/cabins.js'
import {lowerDeck} from '../shared/hullDeck.js'
import {placeById} from '../shared/jobs.js'
import {startPlace} from '../shared/start.js'
const atHome=p=>Math.hypot(p.travel.x-placeById(startPlace).x,p.travel.z-placeById(startPlace).z)<60
const crew=()=>{
 const said=[],world=new World(null,m=>said.push(m)),a=world.add('a'.repeat(64),'Rowan'),b=world.add('b'.repeat(64),'Iris'),port=id=>world.atlas.ports.find(p=>p.id===id)
 a.shipless=b.shipless=false
 const land=(p,id)=>{if(!p.ship.known.includes(id))p.ship.known.push(id);Object.assign(p.ship,{port:id,active:false,x:port(id).x,z:port(id).z});p.travel=null;world.action(p,{type:'expedition',op:'land',port:id})}
 const nav=(p,op,more={})=>{world.action(p,{type:'navy',op,rev:p.ship.rev,...more});settle(world,p.ship)}
 const out=(p,id)=>{helm(p);nav(p,'depart',{port:id});p.ship.grace=1e9;p.ship.ambush=1e9}
 const ticks=n=>{for(let i=0;i<n;i++)world.tick()}
 const join=(p,o)=>{said.length=0;world.action(p,{type:'mate',op:'join',id:o.id});return said.find(m=>m.type==='rejoin'&&m.only===p.id)}
 return {world,a,b,said,port,land,nav,out,ticks,join}
}
test('a friend signs on in port, and is taken along when she casts off',()=>{
 const {a,b,land,join,out,said,ticks,port}=crew();land(a,'elm');land(b,'elm')
 const own=b.ship
 assert.equal(join(b,a),undefined);assert.equal(b.ship,a.ship);assert.equal(b.own,own);assert.ok(b.travel)
 said.length=0;out(a,'elm')
 assert.equal(said.find(m=>m.type==='rejoin'&&m.only===b.id).where,'sea')
 assert.ok(aboard(b)&&b.ship.active&&!own.active);assert.equal(own.port,'elm')
 ticks(30);assert.ok(a.ship.speed>0);assert.ok(Math.hypot(a.ship.x-port('elm').x,a.ship.z-port('elm').z)>3)
})
test('casting off and tying up leave the other sailor in the cabin or hold',()=>{
 const {world,a,b,land,join,out,nav,port}=crew()
 land(a,'west');land(b,'west')
 const s=a.ship,c=cabinOf('frigate')
 Object.assign(s,vessel(a.id,port('west'),'frigate'))
 pullUp(world,s,port('west'));join(b,a)
 for(const [pilot,guest,x,y,z] of [[b,a,0,lowerDeck('frigate').y,-3],[a,b,c.x,c.floor,c.centre]]){
  const check=q=>{
   assert.ok(q&&Math.hypot(q.x-x,q.y-y,q.z-z)<.001)
   assert.ok(Math.abs(q.yaw-.7)<.001)
  }
  guest.travel={...offset(s,x,z),y,aboard:true,yaw:s.yaw+.7,pitch:0,steps:0}
  out(pilot,s.port)
  assert.ok(s.active)
  assert.equal(helmsman(world,s),pilot.id)
  check(deckhand(world,guest))
  const dest=pilot===b?'elm':'west'
  Object.assign(s,{x:port(dest).x+20,z:port(dest).z,speed:1})
  for(let i=0;i<40&&s.active;i++){nav(pilot,'dock');if(s.active)world.w.time+=20}
  assert.ok(!s.active&&pilot.travel.aboard)
  check(shipLocal(s,guest.travel))
 }
})
test('A clan mate takes the owner along from the hold or plank, but leaves them ashore on the pier',()=>{
 for(const from of ['hold','plank','shore']){
  const {world,a,b,land,join,out,port}=crew()
  land(a,'west');land(b,'west')
  const s=a.ship
  pullUp(world,s,port('west'));join(b,a)
  world.action(a,{type:'clan',op:'invite',id:b.id})
  world.action(b,{type:'clan',op:'join',clan:world.w.clans[0].id})
  assert.ok(b.kin.includes(a.id))
  const d=lowerDeck(s.hull),z=d.foot+d.dir
  if(from==='hold')a.travel={...offset(s,0,z),y:d.y,yaw:s.yaw,pitch:0,steps:0,aboard:true}
  if(from==='plank')a.travel={...gangway(world.atlas,world.w.province,s).foot,yaw:s.yaw,pitch:0,steps:0,gang:true}
  const before={...a.travel}
  out(b,s.port)
  assert.ok(s.active&&helmsman(world,s)===b.id)
  if(from==='shore')assert.deepEqual(a.travel,before)
  else{
   assert.ok(!a.travel&&aboard(a))
   const q=deckhand(world,a)
   assert.ok(q)
   if(from==='hold')assert.ok(Math.hypot(q.x,q.y-d.y,q.z-z)<.01)
  }
 }
})
test('one steers, the other shoots, and the wheel is asked for and handed over',()=>{
 const {world,a,b,land,join,out,nav,ticks}=crew();land(a,'elm');out(a,'elm');land(b,'ash')
 assert.equal(join(b,a).where,'sea');ticks(20)
 const s=a.ship;nav(b,'canvas',{sail:0});assert.equal(s.sail,2);nav(b,'helm',{helm:1,oars:0});ticks(3);assert.ok(Math.abs(s.rudder)<.02)
 nav(b,'fire',{bank:'left'});assert.ok(s.ready.left>world.w.time)
 assert.equal(helmsman(world,s),a.id);nav(b,'wheel');assert.equal(helmsman(world,s),a.id);assert.equal(s.asked,b.id)
 nav(a,'wheel');assert.equal(helmsman(world,s),b.id);assert.equal(s.asked,0)
 nav(a,'canvas',{sail:0});assert.equal(s.sail,2);nav(b,'canvas',{sail:3});assert.equal(s.sail,3)
 for(let i=0;i<12;i++){nav(b,'helm',{helm:1,oars:0});ticks(1)}assert.ok(s.rudder>.1)
 // An empty deck does not have to be asked.
 a.travel={x:s.x,y:1,z:s.z,yaw:0,pitch:0,steps:0};b.ship.wheel=0;nav(b,'wheel');assert.equal(helmsman(world,s),b.id)
})
test('whoever is in the owner’s clan takes the helm without asking, and may take her out alone',()=>{
 const {world,a,b,land,join,out,nav}=crew();land(a,'west');out(a,'west');land(b,'elm');join(b,a)
 world.w.clans=[{id:++world.w.serial,name:'Two',lead:a.id,with:[a.id,b.id],asked:[]}];a.kin=[b.id];b.kin=[a.id]
 const s=a.ship;assert.equal(helmsman(world,s),a.id)
 nav(b,'wheel');assert.equal(helmsman(world,s),b.id);assert.equal(s.asked||0,0)
 nav(a,'wheel');assert.equal(helmsman(world,s),a.id,'and the owner takes her back the same way')
})
test('a flyer keeps a place aboard but cannot be given the helm until returning',()=>{
 const {world,a,b,land,join,out,nav}=crew();land(a,'west');out(a,'west');land(b,'elm');join(b,a)
 const s=a.ship
 nav(b,'wheel')
 assert.equal(s.asked,b.id)
 world.action(b,{type:'soar',op:'up',x:s.x,y:20,z:s.z,yaw:0,pitch:0,speed:0})
 assert.ok(b.soar&&aboard(b))
 nav(a,'wheel')
 assert.equal(helmsman(world,s),a.id)
 nav(a,'pause',{value:true})
 assert.equal(helmsman(world,s),a.id)
 nav(a,'pause',{value:false})
 world.action(b,{type:'soar',op:'down'})
 nav(a,'wheel')
 assert.equal(helmsman(world,s),b.id)
 world.action(b,{type:'soar',op:'up',x:s.x,y:20,z:s.z,yaw:0,pitch:0,speed:0})
 nav(a,'wheel')
 assert.equal(helmsman(world,s),a.id)
})
test('stopping to read leaves the wheel to whoever is still on deck',()=>{
 const {world,a,b,land,join,out,nav,ticks}=crew();land(a,'west');out(a,'west');land(b,'elm');join(b,a)
 nav(a,'pause',{value:true});assert.equal(helmsman(world,a.ship),b.id);ticks(5);assert.ok(!a.ship.anchor)
 nav(b,'pause',{value:true});ticks(2);assert.ok(a.ship.anchor)
 nav(a,'pause',{value:false});nav(a,'wheel');assert.equal(helmsman(world,a.ship),a.id)
})
test('she is one ship: moved once a tick, and moored for both',()=>{
 const one=crew(),two=crew()
 for(const t of [one,two]){t.land(t.a,'west');t.out(t.a,'west')}
 two.join(two.b,two.a);one.land(one.b,'elm')
 for(const t of [one,two])t.ticks(80)
 assert.ok(Math.abs(one.a.ship.total-two.a.ship.total)<1e-6)
 const {a,b,nav,port,said,world}=two
 Object.assign(a.ship,{x:port('elm').x+20,z:port('elm').z,speed:1});said.length=0
 nav(b,'dock');assert.ok(a.ship.active)
 // The packet may have the pier for a while yet.
 for(let i=0;i<40&&a.ship.active;i++){nav(a,'dock');if(a.ship.active)world.w.time+=20}
 assert.ok(!a.ship.active&&b.travel.aboard&&a.travel.aboard&&b.ship===a.ship)
 for(const p of [a,b])assert.ok(said.some(m=>m.only===p.id&&/Moored|New port/.test(m.text||'')))
 // What is done to her in port is up to her owner.
 nav(b,'refit',{design:{}});assert.ok(!a.ship.active)
})
test('back to a ship of one’s own, at sea, ashore and when the owner leaves',()=>{
 const {world,a,b,land,join,out,ticks,said}=crew();land(a,'west');out(a,'west');land(b,'west');const own=b.ship
 let x=0;for(let i=0;i<400;i++){x=-9000+i*40;if([0,150,-150].every(d=>world.atlas.height(x+d,-3000)<-6&&world.atlas.height(x,-3000+d)<-6))break}
 join(b,a);Object.assign(a.ship,{x,z:-3000})
 world.action(b,{type:'mate',op:'leave'});assert.equal(b.ship,own);assert.ok(own.active&&!b.mate&&!b.own);const d=Math.hypot(own.x-x,own.z+3000);assert.ok(d>25&&d<120,d)
 join(b,a);assert.ok(!own.active);world.remove(a);assert.equal(b.ship,own);assert.ok(own.active);assert.ok(Math.hypot(own.x-x,own.z+3000)<120)
 ticks(5)
 const c=world.add('a'.repeat(64),'Rowan');land(c,'west');land(b,'west');join(b,c);assert.equal(b.ship,c.ship)
 world.action(b,{type:'mate',op:'leave'});assert.equal(b.ship,own);assert.ok(b.travel&&!own.active)
})
test('a lake that stops halfway gives everybody their own ship back',()=>{
 const {world,a,b,land,join,out}=crew();land(a,'west');out(a,'west');land(b,'elm');join(b,a)
 const again=new World(JSON.parse(JSON.stringify(world.save())),()=>{}),p=again.add('b'.repeat(64),'Iris')
 assert.equal(p.ship.id,p.id);assert.ok(!p.mate&&!p.own&&p.atYard);assert.ok(!('own' in world.snap().players[1]))
 p.gold+=5;assert.equal(again.people['a'.repeat(64)].gold,a.gold);assert.equal(p.gold,b.gold+5)
})
test('flying off, or setting down elsewhere, does not take the ship from under a friend',()=>{
 const {world,a,b,land,join,out,ticks}=crew();land(a,'elm');out(a,'elm');land(b,'ash');join(b,a);ticks(60)
 const s=a.ship,go=(p,op,more)=>world.action(p,{type:'soar',op,...more})
 go(b,'up');assert.ok(s.sail);go(b,'land',{x:-18390,z:2271,yaw:0});assert.ok(b.travel&&s.active&&s.sail)
 world.rejoined?.clear();world.action(b,{type:'rejoin',id:a.id});assert.ok(aboard(b)&&b.ship===s)
 go(a,'up');assert.ok(s.anchor);const at={x:s.x,z:s.z};go(a,'land',{x:-18390,z:2271,yaw:0});assert.ok(a.travel);assert.ok(s.active);assert.equal(s.x,at.x)
 // And the owner can always get back.
 world.rejoined?.clear();world.action(a,{type:'rejoin',id:b.id});assert.ok(aboard(a)&&s.active)
})
test('nonsense is ignored',()=>{
 const {world,a,b,land,join}=crew();land(a,'west');land(b,'west')
 for(const id of [a.id+99,b.id,'x',null,undefined])world.action(b,{type:'mate',op:'join',id})
 world.action(b,{type:'mate'});world.action(b,{type:'mate',op:'leave'});assert.ok(!b.mate)
 a.ship.bill={from:'west',to:'elm',cargo:2,pay:9};join(b,a);assert.ok(b.mate);join(a,b);assert.ok(!a.mate)
})
test('anybody of the crew may take her out, but not behind her owner’s back',()=>{
 const {world,a,b,land,join,nav,ticks,said}=crew();land(a,'west');land(b,'west');join(b,a);ticks(2)
 world.action(b,{type:'expedition',op:'yard'});assert.ok(b.atYard);helm(b)
 const was={...a.travel};Object.assign(a.travel,{x:was.x-900});said.length=0;nav(b,'depart',{port:'west'})
 assert.ok(!a.ship.active);assert.ok(said.some(m=>/out of earshot/.test(m.text||'')))
 Object.assign(a.travel,was);nav(b,'refit',{design:{}});nav(b,'depart',{port:'oak'})
 assert.ok(a.ship.active);assert.equal(a.ship.port,'west');assert.ok(!a.travel);assert.equal(helmsman(world,a.ship),b.id)
})

test('one optional job per shipmate, both gun banks, sail trim, pumping and repairs',async()=>{
 const {world,a,b,land,join,out,nav,ticks}=crew();land(a,'west');out(a,'west');land(b,'elm');join(b,a)
 const {sailing,loadTime}=await import('../shared/navy.js')
 const s=a.ship,job=job=>nav(b,'station',{job})
 nav(a,'station',{job:'bail'});job('bogus');assert.ok(!s.stations)
 nav(b,'trim',{value:50});assert.equal(s.trim,null)
 const flow=sailing(s,world.w.time)
 job('trim');nav(b,'trim',{value:flow.wanted})
 assert.ok(sailing(s,world.w.time).top>flow.top)
 for(const bank of ['left','right']){
  job(bank);nav(b,'fire',{bank})
  assert.equal(s.trim,null);assert.deepEqual(s.stations,{[bank]:b.id})
  assert.equal(s.ready[bank],world.w.time+.75*loadTime(s,bank))
 }
 s.hp-=60;s.fire=9;s.flood=5;const hp=s.hp
 job('bail');ticks(10);assert.ok(s.fire<7&&s.hp>=hp-.001&&s.flood<4)
 ticks(24);assert.equal(s.flood,0)
 const dry=s.hp;ticks(10);assert.equal(s.hp,dry)
 job('mend');nav(b,'repair');ticks(36);assert.equal(s.repair,0)
 job('watch');ticks(2);assert.ok(s.spotted)
 nav(a,'wheel');ticks(1);assert.equal(helmsman(world,s),b.id);assert.ok(!s.stations&&!s.spotted)
})

test('a moving deck carries the second sailor, checks speed, obstructions and station range, and hands over cleanly',async()=>{
 const {world,a,b,land,join,out,nav,ticks}=crew();land(a,'west');out(a,'west');land(b,'elm');join(b,a)
 const {crewDeck,facingPost}=await import('../shared/crewDeck.js')
 const s=a.ship,d=crewDeck(s.hull),me=p=>world.snap().players.find(o=>o.id===p.id).deckhand
 assert.equal(me(a),undefined)
 let seq=0
 const step=(dx,dz,yaw=0)=>{nav(b,'pace',{dx,dz,yaw,seq:++seq});ticks(1)}
 const q=me(b);step(100,100);assert.equal(me(b).x,q.x)
 nav(b,'station',{job:'left',post:0});assert.ok(!s.stations)
 for(let i=0;i<5;i++)step(0,-.52)
 assert.ok(me(b).y<q.y-.8)
 const gun=facingPost(d,me(b),Math.PI/2);assert.equal(gun.job,'right')
 nav(b,'station',{job:gun.job,post:gun.i});assert.equal(s.stations.right,b.id)
 nav(b,'fire',{bank:'right'});assert.ok(s.ready.right>world.w.time)
 nav(b,'station',{job:'right'});assert.ok(!s.stations)
 for(let i=0;i<12;i++)step(.5,0)
 assert.ok(me(b).x<d.B/2)
 const at=me(b);s.yaw+=1;s.x+=5;ticks(3);assert.deepEqual(me(b),at)
 nav(a,'wheel');ticks(1);assert.ok(!me(b)&&me(a))
})
test('every kind of hull has walkable positions and a physical prompt for each station',async()=>{
 const {crewDeck,facingPost}=await import('../shared/crewDeck.js'),{hulls}=await import('../shared/navy.js')
 const {hullPlan}=await import('../shared/hullDeck.js')
 for(const [h,k] of Object.entries(hulls)){
  const d=crewDeck(h),plan=hullPlan(h)
  for(const job of k.oared?['wheel','watch','mend','bail']:['wheel','watch','left','right','bail','mend','deck',...k.steam?[]:['trim']]){
   const ps=d.posts.filter(o=>o.job===job)
   assert.ok(ps.length&&ps.every(o=>plan.free(o.at.x,o.at.z,o.at.y)),h+' '+job)
   assert.ok(plan.spots.some(q=>Array.from({length:16},(_,i)=>i*Math.PI/8).some(yaw=>facingPost(d,q,yaw)?.job===job)),h+' cannot use '+job)
  }
 }
})

test('a guest without a ship can go home after joining an established crew',()=>{
 const {world,a,b,land,join}=crew()
 b.shipless=true;b.gold=0
 land(a,'thorn')
 const back=()=>world.action(b,{type:'mate',op:'home'})
 join(b,a)
 assert.ok(b.mate)
 const ship=a.ship
 ship.board={};back();assert.equal(b.mate,a.id);delete ship.board
 back()
 assert.ok(atHome(b)&&!b.mate)
 assert.equal(b.gold,0);assert.equal(a.ship,ship)
 assert.equal(a.district,'thorn')
})
test('a first visit to a captain brings neither bounty circulars nor a fictitious boat',()=>{
 const {world,a,b,land,join,ticks,said}=crew()
 b.shipless=true;land(a,'thorn');land(b,'west')
 ticks(40);join(b,a);ticks(50)
 assert.ok(!b.lastNotice&&!b.huntNotice)
 assert.ok(a.lastNotice||a.huntNotice)
 world.action(b,{type:'mate',op:'leave'})
 assert.equal(b.district,'thorn')
 assert.match(said.filter(m=>m.only===b.id&&m.type==='notice').at(-1).text,/Shanty Bay/)
 world.action(b,{type:'mate',op:'home'})
 assert.ok(atHome(b))
})
test('the lookout finds water round a shoal and shares the mark until the ship passes it',()=>{
 const {world,a,b,land,join,out,nav,ticks}=crew()
 land(a,'west');out(a,'west');join(b,a)
 const s=a.ship
 nav(b,'sound');assert.equal(s.spotted?.reading,undefined)
 nav(b,'station',{job:'watch'})
 // On both bows there is room for the centre, but only on the right for the whole hull.
 const {x,z,yaw}=s,c=Math.cos(yaw),n=Math.sin(yaw)
 const height=world.atlas.height
 try{
  world.atlas.height=(u,v)=>{
   const side=(u-x)*c+(v-z)*n,ahead=(u-x)*n-(v-z)*c
   return ahead>55&&(Math.abs(side)<6||side<-ahead/Math.sqrt(3)-.3)?0:-8
  }
  nav(b,'sound')
 }finally{world.atlas.height=height}
 const r=s.spotted.reading
 assert.equal(r.side,1);assert.equal(r.d,350)
 nav(b,'sound');assert.equal(s.spotted.reading,r)
 ticks(10)
 for(const p of world.snap().players)assert.deepEqual(p.ship.spotted.reading,r)
 ticks(130);assert.equal(s.spotted.reading,undefined)
 nav(b,'sound');assert.ok(s.spotted.reading)
 nav(b,'station',{job:'trim'});assert.equal(s.spotted,undefined)
})
test('a sailor earns a personal first call even on a familiar freight run',()=>{
 const {world,a,b,nav,land,join,out,port,said}=crew()
 land(a,'west');land(b,'west');join(b,a)
 const before=a.gold,gold=b.gold
 a.ship.known.push('elm')
 const run=()=>{
  out(a,'west')
  Object.assign(a.ship,{x:port('elm').x+20,z:port('elm').z,speed:1,bill:{from:'west',to:'elm',pay:23}})
  said.length=0
  for(let i=0;i<40&&a.ship.active;i++){nav(a,'dock');if(a.ship.active)world.w.time+=20}
  assert.equal(a.ship.active,false)
  assert.ok(said.some(m=>m.only===a.id&&m.receipt?.includes('230 silver')))
  assert.ok(!said.some(m=>m.only===b.id&&m.receipt))
 }
 run()
 assert.equal(a.gold,before+23)
 assert.equal(b.gold,gold+18)
 assert.ok(b.own.known.includes('elm'))
 assert.ok(said.some(m=>m.only===b.id&&m.text?.includes('+180 silver for your first call')))
 pullUp(world,a.ship,port('west'))
 run()
 assert.equal(a.gold,before+46)
 assert.equal(b.gold,gold+18)
 assert.ok(!said.some(m=>m.only===b.id&&m.text?.includes('silver')))
})

test('a sounding stays on the water through a turn and gives way to a new shoal',()=>{
 const {world,a,b,land,join,out,nav}=crew()
 land(a,'west');out(a,'west');join(b,a)
 const s=a.ship,height=world.atlas.height
 nav(b,'station',{job:'watch'})
 try{
  world.atlas.height=()=>-9
  nav(b,'sound')
  const mark=s.spotted.reading
  assert.equal(mark.side,0)
  world.atlas.height=()=>0
  const turn=angle=>{s.yaw+=angle;world.w.time++;stations(world,s,specs(s),.1)}
  turn(.55)
  assert.ok(s.spotted.shoal)
  assert.deepEqual(s.spotted.reading,{...mark,side:-1})
  turn(1.2)
  assert.equal(s.spotted.reading,undefined)
 }finally{world.atlas.height=height}
})

test('signing on 12 m from Sylhaven leaves its berth and first-call money open',()=>{
 const {world,a,b,land,join,out,port,said}=crew()
 land(a,'west');out(a,'west');land(b,'west')
 const own=b.ship,{x,z}=own,gold=b.gold
 world.w.time=710
 // The Tern comes down the last boat length with room to swing in.
 const at=mooring(port('oak'),a.ship,world.atlas)
 Object.assign(a.ship,offset(at,3,-12),{yaw:at.yaw,anchor:true,sail:0,speed:0})
 join(b,a)
 assert.equal(b.own,own);assert.equal(own.port,'west')
 assert.deepEqual([own.x,own.z],[x,z]);assert.ok(!own.known.includes('oak'))
 world.w.time+=.1
 world.action(a,{type:'navy',op:'dock',port:'oak',rev:a.ship.rev})
 assert.equal(a.ship.pilotage?.kind,'in')
 assert.equal(b.gold,gold)
 const before=structuredClone(a.ship)
 settle(world,a.ship)
 assert.equal(a.ship.port,'oak')
 // Deliver the position first and the fleet snapshot a frame later.
 for(const player of [a,b]){
  const q=structuredClone(player.travel),v=world.w.province,p={...player,ship:before}
  const walk=footsteps({p,walker:q,first:{},dock:()=>gangway(world.atlas,v,p.ship)})
  for(const ship of [before,a.ship]){
   p.ship=ship
   walk.advance(world.atlas,q,0,0,.016,v,{settle:true})
   assert.ok(q.aboard&&!q.swim&&q.y>0)
  }
 }
 assert.ok(own.known.includes('oak'));assert.equal(b.gold,gold+18)
 assert.ok(said.some(m=>m.only===b.id&&m.text?.includes('Sylhaven')&&m.text.includes('+180 silver')))
})

test('a sailor joining from open water puts their boat back at its own last berth',()=>{
 const {world,a,b,land,join,out,port}=crew()
 land(a,'west');out(a,'west');land(b,'west');out(b,'west')
 const own=b.ship
 Object.assign(a.ship,{x:port('oak').x,z:port('oak').z})
 Object.assign(own,{x:port('elm').x,z:port('elm').z})
 join(b,a)
 assert.equal(b.own,own);assert.equal(own.active,false)
 assert.equal(own.port,'west');assert.ok(!own.known.includes('oak'))
 assert.ok(!own.known.includes('elm'))
})
