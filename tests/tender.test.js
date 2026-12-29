import {rowCourse} from '../shared/tender.js'
import {World} from '../server/world.js'
import {findBeach} from '../shared/expedition.js'
import {specs} from '../shared/navy.js'
import test from 'node:test'
import assert from 'node:assert/strict'

test('a skiff leaves clear of the anchored hull and runs up to the beach in under six seconds',()=>{
 const world=new World(),p=world.add('abby','Abby'),a=world.atlas
 const s=Object.assign(p.ship,{x:4400,z:-6500,yaw:0,active:true,anchor:true,speed:0})
 const b=findBeach(a,s),r=rowCourse(a,s,b,specs(s))
 assert.ok(r.seconds<6)
 assert.ok(Math.abs(r.at(0).x-s.x)>specs(s).B/2+2)
 for(let d=0;d<r.run;d+=.15)assert.ok(a.water(r.at(d).x,r.at(d).z))
 assert.ok(Math.hypot(b.x-r.at(r.run).x,b.z-r.at(r.run).z)<5)
 assert.equal(rowCourse({water:(x,z)=>z>-6514},s,b,specs(s)),null)
})
