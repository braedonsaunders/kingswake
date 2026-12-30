import test from 'node:test'
import assert from 'node:assert/strict'
import {earthArchive,receiveEarth} from '../shared/earthArchive.js'
import {realmLand} from '../shared/lakeside.js'

const base={height:()=>4,water:()=>false}
const wire=m=>m&&JSON.parse(JSON.stringify(m))
const here=(x,z=0)=>({travel:{x,z}})
const cut=(x,z=0)=>({x,y:-299,z,r:1.5,lo:-300,hi:-297.5})

test('a shaft and two kilometres of tunnel arrive in walking order with the original water numbers',()=>{
 const earth=[]
 for(let lo=4;lo>=-300;lo-=2)earth.push({...cut(-1),box:1,y:lo+1,lo,hi:lo+2.5,survey:1})
 for(let z=1;z<=2000;z++)earth.push(cut(-1,z))
 const save=JSON.stringify(earth),lake=realmLand(base,earth),chart=realmLand(base)
 const peer=earthArchive(earth)(),m=wire(peer.welcome(here(-1))),local=m.earth
 assert.ok(JSON.stringify(m).length<1000)
 receiveEarth(local,m.earthPage,chart)
 assert.equal(chart.floor(-1,-299,0),-300)
 assert.equal(local[0].survey,1)
 assert.equal(local.at(-1),undefined)
 for(const z of [...Array.from({length:32},(_,i)=>i*64),2000,800,0]){
  receiveEarth(local,wire(peer.move(here(-1,z))),chart)
  assert.equal(local.length,earth.length)
  assert.ok(local.filter(Boolean).length<360)
  for(let j=Math.max(z-6,0);j<=Math.min(z+6,2000);j++){
   const i=152+j
   assert.deepEqual(local[i],earth[i])
   assert.equal(chart.cutId(local[i]),i)
   assert.equal(chart.density(-1,-299,j),lake.density(-1,-299,j))
  }
 }
 assert.equal(JSON.stringify(earth),save)
})

test('adjacent columns restore older cuts ahead of a backfill, even after a distant live edit',()=>{
 const earth=Array.from({length:70},(_,i)=>cut(2000+i))
 earth.push(cut(128),{...cut(127.9),fill:true})
 const watch=earthArchive(earth),a=watch(),b=watch()
 const {earth:local,earthPage}=wire(a.welcome(here(0)))
 const chart=realmLand(base)
 receiveEarth(local,earthPage,chart)
 b.welcome(here(2000))
 assert.equal(local[70],undefined)
 const far=cut(2000),near=cut(-1)
 earth.push(far,near)
 assert.ok(!a.includes(far)&&b.includes(far))
 assert.ok(a.includes(near)&&!b.includes(near))
 local[earth.length-1]=near
 chart.apply(near,earth.length-1)
 receiveEarth(local,wire(a.move(here(64))),chart)
 assert.ok(chart.solid(128,-299,0))
 assert.equal(chart.cutId(local[70]),70)
 assert.equal(local[73],undefined)
 assert.equal(a.move(here(65)),undefined)
 receiveEarth(local,wire(a.move({ship:{x:2000,z:0}})),chart)
 assert.deepEqual(local[72],far)
 assert.equal(chart.cutId(local[72]),72)
 assert.equal(local[70],undefined)
})

test('a small local save still joins directly and exact coordinates survive uneven strokes',()=>{
 const earth=[cut(1)]
 assert.deepEqual(earthArchive(earth)().welcome(here(1)),{earth})
 for(let i=0;i<72;i++)earth.push({...cut(i*.417),level:i*.31,fill:i%4===0})
 const m=wire(earthArchive(earth)().welcome(here(1)))
 receiveEarth(m.earth,m.earthPage)
 assert.deepEqual(m.earth,earth)
})
