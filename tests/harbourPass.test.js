import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickNavy} from '../server/navy.js'
import {spared} from '../server/rovers.js'
import {vessel} from '../shared/navy.js'

test('a shot from shore cannot volunteer the passing row-skiff for a fight',()=>{
 const g=new World(),p=g.add('reed','Reed'),{w}=g,f=w.fleet,s=p.ship
 const at={x:-29960,z:2900,yaw:0}
 w.time=540;p.travel=null;p.atYard=false;p.district=''
 Object.assign(s,vessel(s.id,at,'skiff'),at,{active:true,anchor:true,grace:1e6})
 g.helms.get(s.id).calm=0
 const e=vessel(-++f.seq,at)
 Object.assign(e,at,{z:at.z-100,company:1,name:'Red Reeve',quiet:true})
 f.enemies.push(e)
 // Last few metres of flight. A harbour uses the visitor's id for credit.
 for(const battery of [true,false]){
  const hp=e.hp
  f.shots.push({id:s.id,n:++f.seq,bank:'deck',i:0,kind:'round',battery,x:e.x,z:e.z+9,y:1,yaw:0,v:118,age:0,life:.16,arc:0,dmg:9})
  w.time+=.1;tickNavy(g)
  assert.ok(e.hp<hp)
  assert.equal(spared(g,e,s),battery)
 }
})
