import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {dockTarget,mooring} from '../shared/harbours.js'
import {helmPrompt} from '../src/helmUse.js'
import {settle} from '../server/navy.js'
import {specs,range,hulls} from '../shared/navy.js'
const w=new World(),chart=w.atlas,oak=chart.ports.find(p=>p.id==='oak')
const p=w.add('a'.repeat(64),'Cole'),s=p.ship
p.first={s:4};p.travel=null;p.atYard=false
const act=(op,more={})=>w.action(p,{type:'navy',rev:s.rev,op,...more})
test('Oakmere accepts all five approaches even at anchor and facing away',()=>{
 for(const anchor of [false,true])for(const [x,z] of [[-26859,1024],[-26868,1027],[-26849,950],[-26850,958],[-26868,1015],[-26881,1006]]){
  p.travel=null
  Object.assign(s,{x,z,active:true,anchor,yaw:Math.PI,speed:anchor?0:4})
  const dock=dockTarget(chart,s,chart.ports)
  assert.equal(dock.port,oak);assert.ok(dock.near)
  const offer=helmPrompt({g:{},s,chart,port:oak,captain:true,leaving:true})
  assert.equal(offer.op,'dock');assert.match(offer.text,/Dock at Oakmere/)
  act('dock',{port:offer.id})
  assert.equal(s.pilotage?.kind,'in')
  settle(w,s);assert.equal(s.port,'oak')
 }
})
