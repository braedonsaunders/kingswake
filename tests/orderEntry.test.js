import {district} from '../shared/streets.js'
import {touches,company} from '../shared/greatFolk.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {walkable} from '../shared/lakeside.js'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {opening,isNight} from '../shared/talk.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {house,houseAt} from '../shared/driftingHouse.js'
import {movingToWorld,movingWaveAt,syncMovingSiteRide} from '../shared/movingSites.js'
import {introduction,reply} from '../shared/peopleTalk.js'
import {orderEntry,hallEntry} from '../src/orderEntry.js'

test('Directions belong to the threshold, aboard a moving barge or on the island',()=>{
 const world=new World(),p=world.add('ash','Ash'),{w}=world
 for(const [time,month] of [[980,7],[1580,7],[980,1]]){
  w.time=time;w.yearStart=yearStartFor(time,month,9);checkIce(world)
  for(const [id,x,z,name] of [['low-water',0,6,'Tommy'],['second-bell',0,-28,'Two Coats'],['still-pool',-14,-5,'Benji']]){
   const site=siteById.get(id),q={...toWorld(site,x,z),y:site.y}
   assert.match(orderEntry(p,q),new RegExp(name))
   assert.equal(orderEntry(p,{...q,x:q.x+30}),'')
   assert.equal(orderEntry(p,{...q,swim:true}),'')
   if(id==='still-pool'){
    p.jobs.done['tide.crossing']={b:[]}
    assert.match(orderEntry(p,q),/Nim Rill/)
    delete p.jobs.done['tide.crossing']
   }
  }
  const pose=houseAt(time,w)
  const q={...movingToWorld(-1,6,pose),y:.94+movingWaveAt(-1,6,pose)}
  syncMovingSiteRide(q,time,w.province.sites.state)
  assert.match(orderEntry(p,q),/Hem/)
  assert.equal(orderEntry(p,{...q,rideSite:null}),'')
  for(const [id,who] of [[house,'hem'],['second-bell','coats'],['still-pool','nim']]){
   const site=siteById.get(id),{talk}=site.marks.find(m=>m.personId===who)
   const node=opening(talk,p,w,site,isNight(w.time))
   assert.ok(talk.nodes[node].text,who)
  }
  const hand=siteById.get('low-water').settle.folk.find(o=>o.craft==='net mender')
  const actor={...hand,people:'gral',generated:true,kind:'villager'}
  const line=reply(actor,{...introduction(actor),time,luck:.4,times:0},new Set())
  assert.ok(line.text)
 }
})

test('Visitors can walk through the three fixed entrances in snow and on bare ground',async()=>{
 const world=new World(),{w,atlas}=world
 const {bakeLazily}=await import('../tools/solidBake.mjs')
 await bakeLazily(atlas.source)
 for(const month of [1,7]){
  w.time=980;w.yearStart=yearStartFor(w.time,month,9);checkIce(world)
  for(const [id,x,z,u,v] of [['low-water',0,8,0,.5],['second-bell',0,-33,0,-18],['still-pool',-19,-5.13,-8,-5.13]]){
   const site=siteById.get(id),q=toWorld(site,x,z)
   q.y=Math.max(atlas.height(q.x,q.z),siteFloor(q.x,q.z,site.y+.1))
   const n=Math.ceil(Math.hypot(u-x,v-z)/.17)
   for(let i=1;i<=n;i++){
    const goal=toWorld(site,x+(u-x)*i/n,z+(v-z)*i/n)
    assert.ok(walkable(atlas,q,goal.x,goal.z,w.province)&&!q.swim,id+' month '+month+' step '+i)
   }
  }
 }
})

test('The chapter and the climb introduce the work outside, then leave the door and people free',()=>{
 const {atlas}=new World()
 for(const id of ['veil','white']){
  const town=district(atlas,atlas.ports.find(p=>p.id===id)),lot=town.lots.find(l=>l.great)
  const room={id,lot,q:lot.great,local:({x,z})=>({x,z})}
  const at={x:0,y:lot.y,z:lot.great.Z+7.5}
  assert.match(hallEntry(at,room),new RegExp(lot.great.name))
  assert.ok(hallEntry(at,room).toLowerCase().includes(touches[id][0].text.toLowerCase()))
  assert.equal(hallEntry({...at,z:lot.great.Z},room),'')
  for(const [,,,,x,z,,,,lines] of company[id]){
   assert.equal(hallEntry({...at,x,z},room),'')
   assert.ok(lines.length)
  }
 }
})
