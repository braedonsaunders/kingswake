import {landingThreat,rowCourse} from '../shared/tender.js'
import {yearStartFor} from '../shared/season.js'
import {World} from './sailors.js'
import {findBeach} from '../shared/expedition.js'
import {specs} from '../shared/navy.js'
import test from 'node:test'
import assert from 'node:assert/strict'

test('The Borrower gives the walker the view back before the first hit on Haddo.',()=>{
 const world=new World(),p=world.add('crew','Crew'),w=world.w
 w.time=1652
 w.yearStart=yearStartFor(w.time,1,4)
 const s=Object.assign(p.ship,{hull:'skiff',x:-33549.27,z:2706.43,yaw:.22,active:true,anchor:true,speed:0})
 p.travel=null
 world.action(p,{type:'expedition',op:'land'})
 const path=rowCourse(world.atlas,s,p.travel,specs(s))
 assert.ok(path)
 const hp=p.hp,until=w.time+path.seconds
 while(w.time<until&&!landingThreat(w.province,p.id))world.tick()
 assert.ok(w.time<until)
 assert.equal(p.hp,hp)
 assert.equal(w.province.tracks['den:borrower/0'].target,p.id)
 assert.equal(landingThreat(w.province,p.id+1),false)
})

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

test('a long wait for a berth offers the skiff and only a successful landing gives up the berth',async()=>{
 const {helmPrompt}=await import('../src/helmUse.js')
 const world=new World(),p=world.add('a','Aster'),chart=world.atlas
 p.travel=null;p.atYard=false;p.shipless=false
 const s=Object.assign(p.ship,{x:4400,z:-6500,yaw:0,active:true,anchor:true,speed:0,turnIn:{clearAt:world.w.time+90}})
 const offer=foe=>helmPrompt({g:world,s,chart,captain:true,foe})
 assert.equal(offer(s),undefined)
 assert.equal(offer()?.op,'land')
 s.speed=3
 world.action(p,{type:'expedition',op:'land'})
 assert.ok(s.turnIn&&!p.travel)
 s.speed=0
 world.action(p,{type:'expedition',op:'land'})
 assert.ok(p.travel&&s.anchor&&!s.turnIn)
})
