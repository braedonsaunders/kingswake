import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {workOutposts} from '../server/expedition.js'
import {strokes} from '../shared/rules.js'
import {airLimit,staleAir,looseRoof} from '../shared/mineWorks.js'

const x=-20992,z=384,y=-83
function cellar(){
 const log=[],world=new World(null,m=>log.push(m)),p=world.add('one','Miner')
 const {w,atlas}=world,v=w.province
 v.mine={leaks:[],pumps:[],pools:[]}
 const dig=e=>{world.earth.push(e);atlas.apply(e)}
 dig({x,z,y:y+1,lo:y,hi:y+3,r:2.11,chamber:true,discovery:'book'})
 p.travel={x,y,z,yaw:0,pitch:0,steps:0}
 p.ship.active=false;p.tool='shovel'
 const time=n=>{for(let i=0;i<n;i++){w.time=Math.floor(w.time)+1;workOutposts(world)}}
 return {p,world,atlas,v,dig,time,log}
}

test('a guttering flame gives ample time to leave and absence costs no air',()=>{
 const {world,atlas,p,v,log,time}=cellar(),q=p.travel
 assert.ok(staleAir(atlas,v,q))
 time(6)
 assert.ok(log.some(m=>m.text?.includes('flame gutters')))
 assert.equal(p.mineAir,6)
 world.active.delete(p.id)
 time(85)
 assert.equal(p.mineAir,6)
 world.active.set(p.id,p)
 q.x+=5;time(1)
 assert.equal(p.mineAir,undefined)
 q.x=x;time(airLimit-1)
 assert.equal(q.y,y)
 assert.ok(log.some(m=>m.text?.includes('12 seconds')))
 const goods={...p.goods},hp=p.hp
 time(1)
 assert.ok(q.y>=0)
 assert.deepEqual({...p.goods},goods)
 assert.equal(p.hp,hp)
 assert.equal(p.mineAir,undefined)
 assert.ok(log.some(m=>m.text?.includes('Hauled out')))
})

test('a ladder is an escape and a nearby open shaft ventilates the working',()=>{
 const {atlas,v,p}=cellar()
 assert.equal(staleAir(atlas,v,{...p.travel,rung:{}}),false)
 v.shafts=[{x,z:z+4,y0:y,y1:atlas.source.height(x,z+4)}]
 assert.equal(staleAir(atlas,v,p.travel),false)
})

test('a creaking roof pauses widening the room until somebody props it',()=>{
 const {world,atlas,p,v,dig,log}=cellar()
 for(let i=-4;i<=4;i+=2)for(let j=-4;j<=4;j+=2)dig({x:x+i,z:z+j,y:y+1,r:2,lo:y,hi:y+3})
 assert.ok(looseRoof(atlas,v,p.travel))
 const before=world.earth.length
 const attack=stroke=>{world.w.time+=3;world.action(p,{type:'expedition',op:'attack',stroke})}
 p.travel.pitch=.42
 attack(2)
 assert.ok(log.some(m=>m.text?.includes('Roof creaking')))
 assert.equal(world.earth.length,before)
 p.goods.wood=2
 attack(strokes.findIndex(s=>s.fit==='prop'))
 assert.ok(!looseRoof(atlas,v,p.travel))
 attack(2)
 assert.ok(world.earth.length>before)
})
