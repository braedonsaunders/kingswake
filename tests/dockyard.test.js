import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {testDock,clearYard} from '../tools/testyard-dock.mjs'
import {harbour} from '../shared/harbours.js'
import {hulls,offset,specs,beamOf} from '../shared/navy.js'
import {gangway,besidePier} from '../shared/gangway.js'
import {castOff,pose,lasts} from '../shared/pilotage.js'
import {onWharf} from '../shared/works.js'
import {walkable} from '../shared/lakeside.js'

export function inspect(world,p){
 const v=world.w.province,t=world.atlas,ships=p.ships.filter(s=>s.yardHull)
 assert.deepEqual(ships.map(o=>o.hull).sort(),Object.keys(hulls).sort())
 const start=v.builds.find(b=>b.id===30)
 for(const s of ships){
  const a=harbour(v,s.port),g=gangway(t,v,s)
  assert.ok(a&&g.foot&&onWharf(a.own,g.foot.x,g.foot.z),s.name)
  const q={x:start.x,y:start.y,z:start.z}
  const walk=(x,z)=>{
   const steps=Math.ceil(Math.hypot(q.x-x,q.z-z)/.4)
   const dx=(x-q.x)/steps,dz=(z-q.z)/steps
   for(let i=0;i<steps;i++){
    assert.ok(walkable(t,q,q.x+dx,q.z+dz,v)&&!q.swim&&Math.abs(q.y-start.y)<.05,s.name+' walk '+[q.x,q.z])
   }
  }
  walk(start.x,start.z+51)
  if(a.own.r)walk(g.foot.x,q.z)
  else{walk(start.x+75,q.z);walk(q.x,g.foot.z)}
  walk(g.foot.x,g.foot.z)
  assert.equal(besidePier(t,v,p,q,ships).id,s.id)
  const trip=castOff(t,a,s,0),h=specs(s)
  const stern=offset(s,0,h.L*.56)
  for(const b of v.builds)if(b.kind==='deck')assert(Math.hypot(stern.x-b.x,stern.z-b.z)>3.9,s.name+' rudder')
  for(let time=0;time<=lasts(trip)+.1;time+=.15){
   const now=pose(trip,time)
   for(const along of [-.49,0,.49])for(const side of [-.5,0,.5]){
    const e=offset(now,beamOf(h)*side,h.L*along)
    for(const o of ships){
     if(s===o)continue
     const dx=e.x-o.x,dz=e.z-o.z,c=Math.cos(o.yaw),d=Math.sin(o.yaw)
     const other=specs(o)
     assert.ok(Math.abs(dx*c+dz*d)>beamOf(other)/2||Math.abs(dx*d-dz*c)>other.L/2,s.name+' near '+o.name)
    }
    for(const b of v.builds)if(b.yardDock&&b.kind==='deck')assert(Math.abs(e.x-b.x)>1.5||Math.abs(e.z-b.z)>1.5,s.name+' stern at '+b.id)
    for(const b of v.builds)if(b.finger)assert(!onWharf(b,e.x,e.z),s.name+' near pier '+b.id)
   }
  }
 }
}
test('walk to every ship, cast off clear of the next berth and keep the original ship',()=>{
 const game=new World(),p=game.add('wayfarer','Wayfarer'),w=game.w
 w.serial=30
 w.province.holds=[{id:3,owner:p.id,x:-19638.5,z:-774.5,grade:1,name:'Bear Landing'}]
 w.province.builds=[{id:30,kind:'deck',x:-19627,z:-760.5,y:1.33,r:0,done:true,owner:p.id}]
 const keep=structuredClone(p.ship.goods)
 testDock(game,p);testDock(game,p)
 assert.equal(p.ship.name,'Daybreak')
 assert.deepEqual(p.ship.goods,keep)
 inspect(game,p)
 const a=p.ships.at(-1),u=a.x
 a.x-=10
 p.ship.port=p.ships[3].port;p.ship.active=false
 assert.equal(clearYard(game,p).length,2)
 assert.equal(a.x,u)
 assert.equal(clearYard(game,p).length,0)
 assert.equal(new Set([p.ship,...p.ships].map(s=>s.port)).size,Object.keys(hulls).length+1)
})
