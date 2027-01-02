import test from 'node:test'
import assert from 'node:assert/strict'
import {groundCame,newGround} from '../src/newGround.js'

test('every listener hears of new ground once, wherever it reaches',()=>{
 const country={}
 groundCame(country,0,0,100)
 const a=newGround(country),b=newGround(country)
 assert.equal(a(),null)
 groundCame(country,1000,2000,500,300)
 const under=a()
 assert.equal(under(1400,2200,16),true)
 assert.equal(under(990,1990,4),true)
 assert.equal(under(0,0,100),false)
 assert.equal(a(),null)
 assert.equal(b()(1499,2299,8),true)
 assert.equal(newGround(undefined)(),null)
})

test('sheets that come together are answered together',t=>{
 let now=0
 t.mock.method(performance,'now',()=>now)
 const country={},heard=newGround(country,250,1500)
 groundCame(country,0,0,100)
 now=200;assert.equal(heard(),null)
 groundCame(country,500,0,100)
 now=400;assert.equal(heard(),null)
 now=451
 const under=heard()
 assert.ok(under(0,0,10)&&under(500,0,10))
 // A long trickle does not hold it back for good.
 for(let i=0;i<9;i++){groundCame(country,0,0,100);now+=200;if(i<7)assert.equal(heard(),null)}
 assert.ok(heard())
})

test('a roadside sign, its shared frame and the roadside cache follow a returning survey',async t=>{
 const {Group,MeshBasicMaterial}=await import('three')
 const {makeWayMarks}=await import('../src/wayMarks.js')
 const {roadStops}=await import('../shared/sites.js')
 const {verge}=await import('../shared/roadVerge.js')
 // Leave the lettering job queued. A sheet can arrive between raising
 // the sign and baking its lettering, or while the sign is out of view.
 let now=0,y=4
 t.mock.method(performance,'now',()=>now+=2)
 const chart={country:{},height:()=>y},scene=new Group(),stage={warm(){},add(){return {remove(){}}}}
 const oak=new MeshBasicMaterial(),palette={oak,plain:oak,rock:oak,fire:oak,stone:oak,dressed:oak}
 const marks=makeWayMarks(scene,chart,palette,stage)
 const frames=scene.getObjectByName('Road stop frames').children
 const p=roadStops[0],i=Math.floor(p.x/256),j=Math.floor(p.z/256)
 const tile=verge(chart,i,j),away=verge(chart,i+10,j+10)
 const sign=()=>[...marks.live].find(([o])=>o.x===p.x&&o.z===p.z)[1].root
 function check(){
  marks.update(p)
  assert.equal(sign().position.y,y)
  assert.ok(frames.length)
  for(const mesh of frames)assert.equal(mesh.instanceMatrix.array[13],y)
 }
 check()
 const first=sign()
 function survey(){
  groundCame(chart.country,p.x-5,p.z-5,10);now+=300
 }
 y=1.5;survey();check()
 assert.equal(first,sign())
 assert.notEqual(verge(chart,i,j),tile)
 assert.equal(verge(chart,i+10,j+10),away)
 const far={x:p.x+1100,z:p.z}
 marks.update(far)
 y=3;survey();marks.update(far)
 check()
 assert.notEqual(first,sign())
})

test('a new survey moves the watch boards and the cached walking surface together',async()=>{
 const {precinct,forgetPrecincts}=await import('../shared/lawPlaces.js')
 let ground=40
 const chart={country:{},height:()=>ground},came=newGround(chart.country)
 const place={id:'square',x:0,z:0,r:12,posts:1}
 const first=precinct(chart,place)
 assert.equal(first.boards.y,ground)
 ground=39
 groundCame(chart.country,500,500,10)
 forgetPrecincts(chart,came())
 assert.equal(precinct(chart,place),first)
 groundCame(chart.country,-10,-10,20)
 forgetPrecincts(chart,came())
 const now=precinct(chart,place)
 assert.equal(now.boards.y,ground)
 assert.equal(now.ground(first.boards.x,first.boards.z),ground)
})
