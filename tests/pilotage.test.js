// Leaving a pier and coming back to one: nobody is put anywhere.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {castOff,comeIn,pose,end,lasts,canvasOf,berthed,loose} from '../shared/pilotage.js'
import {hulls,offset,range,wrap,maxDock} from '../shared/navy.js'
import {mooring} from '../shared/harbours.js'
import {district} from '../shared/streets.js'
import {gangway,atWheel} from '../shared/gangway.js'
import {helm} from './helm.js'
const {abs,hypot,sin,cos,PI}=Math,world=new World(),chart=world.atlas
// No step longer than a hull moves in a tick, and no spinning on the spot.
function smooth(p,what){
 let q=pose(p,p.at)
 for(let t=.1;t<lasts(p)+.1;t+=.1){const n=pose(p,p.at+t);assert.ok(hypot(n.x-q.x,n.z-q.z)<2.4,what+' jumped '+hypot(n.x-q.x,n.z-q.z)+' at '+t);assert.ok(abs(wrap(n.yaw-q.yaw))<.12,what+' spun at '+t);q=n}
}
test('every ship leaves every pier from exactly where she lay, over water, and ends with the lake in front of her',()=>{
 for(const port of chart.ports)for(const hull in hulls){
  const s={hull,fit:{}},what=hull+' at '+port.id,p=castOff(chart,port,s,50),lay=mooring(port,s,chart),e=end(p)
  assert.ok(range(p,lay)<.01&&abs(wrap(p.yaw-lay.yaw))<.001,what);smooth(p,what)
  assert.ok(lasts(p)<27,what+' takes '+lasts(p));assert.ok(range(e,lay)>18,what+' only went '+range(e,lay))
  for(const far of [0,20,45]){const a=offset(e,0,-far);assert.ok(chart.height(a.x,a.z)<-1.4,what+' aground after '+far)}
  if(p.still){
   assert.equal(e.speed,0,what)
   assert.equal(canvasOf(p,1e6),0,what)
  }else assert.ok(e.speed>.2&&canvasOf(p,1e6)>.4,what)
 }
})
test('from any side of the roads she finds her own way in and lies where she always lies',()=>{
 let warped=0,n=0
 for(const port of chart.ports)for(const hull of ['swift','schooner','trader','crown'])for(let i=0;i<8;i++){
  const a=i*PI/4,s={x:port.x+sin(a)*62,z:port.z-cos(a)*62,yaw:i*1.9,hull,fit:{},speed:i*1.6,canvas:1};if(chart.height(s.x,s.z)>-3)continue
  // At a few towns that is where the pier is.
  const D=district(chart,port),l=D.local(s.x,s.z);if(l.z<D.tip+12&&abs(l.x)<12)continue
  const p=comeIn(chart,port,s,9),e=end(p),lay=mooring(port,s,chart),what=hull+' into '+port.id+' from '+i;n++
  assert.ok(range(p,s)<.01,what);smooth(p,what);assert.ok(range(e,lay)<.8&&abs(wrap(e.yaw-lay.yaw))<.03,what+' lies '+range(e,lay)+' m off');assert.ok(lasts(p)<48)
  if(p.swing!=null)warped++
 }
 assert.ok(n>300&&!warped,warped+' of '+n+' had to be pulled in on a line')
})
test('the lines go before she does and are the last thing made fast',()=>{
 const port=chart.ports[0],s={hull:'swift',fit:{},speed:6,canvas:1},off=castOff(chart,port,s,0),back=comeIn(chart,port,{...s,x:port.x,z:port.z,yaw:port.yaw},0),n=lasts(back)
 assert.equal(loose(off,0).lines,0);assert.equal(loose(off,3).lines,1);assert.ok(loose(off,1).plank>.8)
 assert.equal(loose(back,1).lines,1);assert.ok(loose(back,n).lines<.001&&loose(back,n).plank<.001)
 const a=berthed(off),b=berthed(back);assert.ok(range(a,b)<.8);assert.equal(a.side,b.side)
})
test('casting off and docking on a live lake: out under her own hands, back onto her own deck, and the wheel is anybody’s who wants it',()=>{
 const said=[],w=new World(undefined,m=>said.push(m)),p=w.add('a'.repeat(64),'Rowan'),s=p.ship,nav=(op,o={})=>w.action(p,{type:'navy',op,rev:s.rev,...o}),run=n=>{for(let i=0;i<n;i++)w.tick()}
 const port=chart.ports.find(q=>q.id==='elm')
 const {x,z,yaw}=mooring(port,s,w.atlas)
 Object.assign(s,{x,z,yaw,port:port.id})
 p.shipless=false;p.district=port.id;s.known.push(port.id);helm(p);const lay={x:s.x,z:s.z};nav('depart',{port:'elm'})
 assert.ok(s.active&&s.pilotage);let was={x:s.x,z:s.z};assert.ok(range(s,lay)<.01)
 nav('helm',{helm:1,oars:0});nav('fire',{bank:'left'});nav('dock');assert.ok(s.pilotage?.kind==='off','nobody has the wheel yet');assert.equal(w.w.fleet.shots.length,0)
 // A moving galley can delay the start. The crossing must be clear before
 // the lines come off, and the same 24 seconds still applies under way.
 const delay=s.pilotage.wait||0
 assert.ok(delay<=30)
 for(let i=0;i<delay*10;i++){w.tick();assert.ok(range(s,lay)<.01)}
 for(let i=0;i<240&&s.pilotage;i++){w.tick();assert.ok(range(s,was)<1.5);was={x:s.x,z:s.z}}
 assert.ok(!s.pilotage&&s.sail===2&&s.speed>2&&!s.anchor);const total=s.total;assert.ok(total>30);run(20);assert.ok(s.total>total)
 // Somebody who would rather do it themselves, from the moment she is clear.
 nav('canvas',{sail:0});run(10);assert.ok(range(s,port)<maxDock);nav('dock');assert.equal(s.pilotage.kind,'in');run(5);nav('helm',{helm:-1,oars:0});assert.ok(!s.pilotage&&s.active)
 run(10);nav('dock');assert.ok(s.pilotage);was={x:s.x,z:s.z}
 for(let i=0;i<340&&s.active;i++){w.tick();assert.ok(range(s,was)<2);was={x:s.x,z:s.z}}
 assert.ok(!s.active&&s.port==='elm'&&!s.pilotage);assert.ok(range(s,lay)<.8);assert.ok(p.travel?.aboard&&atWheel(gangway(w.atlas,w.w.province,s),p.travel))
 assert.ok(said.some(m=>m.type==='expedition'&&m.docked==='elm'&&m.travel?.aboard))
 // Whoever leaves the lake halfway is not left in the middle of it.
 nav('depart',{port:'elm'});assert.ok(s.pilotage);const save=JSON.parse(JSON.stringify(w.save()));w.remove(p);assert.ok(!s.pilotage&&s.active&&range(s,lay)>18)
 const again=new World(save),q=again.add('a'.repeat(64),'Rowan');for(let i=0;i<220;i++)again.tick();assert.ok(!q.ship.pilotage)
})

test('the chart can hand a course to the pilot while the harbour crew is casting off',()=>{
 const w=new World(),p=w.add('rowan','Rowan'),s=p.ship,port=chart.ports.find(q=>q.id==='thorn')
 Object.assign(s,mooring(port,s,w.atlas),{port:port.id})
 p.shipless=false;p.district=port.id;s.known.push(port.id);helm(p)
 const nav=(op,o={})=>w.action(p,{type:'navy',op,rev:s.rev,...o})
 nav('depart',{port:port.id})
 const plan=s.pilotage
 assert.equal(plan.kind,'off')
 const to={x:-25798,z:2256}
 nav('route',{route:[to]})
 nav('pilot')
 assert.ok(s.pilot)
 assert.equal(s.pilotage,plan)
 nav('pilot')
 assert.equal(s.pilot,false)
 nav('pilot')
 for(let i=0;s.pilotage&&i<600;i++)w.tick()
 assert.ok(!s.pilotage&&s.pilot)
 assert.ok(range(s.leg,end(plan))<.1)
 assert.equal(s.sail,3)
 assert.deepEqual(s.route,[to])
})
