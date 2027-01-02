import {carry} from '../server/marches.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {census,slotsOf,underRoof,lodging} from '../shared/holds.js'
import {mattress,stepOf,roomNews} from '../shared/rooms.js'
import {fuelOf} from '../shared/townLife.js'
const wall={kind:'wall'},door={kind:'door'}
function house(){
 const deck=(id,x,joinery,kind)=>({kind:'deck',id,x,y:.4,z:0,r:0,done:true,joinRev:1,joinery:{...joinery,roof:{kind:'gable'}},furniture:[{id:100+id,kind,x,z:0,r:0}]})
 const a=deck(1,0,{e00:door,e02:wall,e03:wall},'bed'),b=deck(2,3,{e00:wall,e01:wall,e02:wall},'table')
 const chart={height:()=>0},c=()=>census({builds:[a,b]},{id:5,x:12,z:4},[],{},chart)
 return {a,b,c}
}
test('a warm home and a joiner’s shop share two hand-built bays',()=>{
 const {a,b,c}=house(),t=c(),room=t.done.find(lodging)
 assert.equal(t.count('cabin'),1)
 assert.equal(t.beds,2)
 assert.equal(slotsOf(t.done,[])[0].job,'carpenter')
 assert.equal(room.id,-1)
 assert.equal(stepOf(room).z,2.15)
 assert.ok(underRoof(room,a)&&underRoof(room,b)&&!underRoof(room,{x:3,z:2}))
 assert.match(roomNews(room),/heated/)
 assert.notEqual(mattress(room,0).spot[1],mattress(room,1).spot[1])
 assert.equal(fuelOf(t.done,[{h:room.id},{h:room.id}]).find(q=>q.k==='home').n,3)
 delete b.joinery.roof;b.joinRev++
 assert.equal(c().beds,0);assert.equal(slotsOf(c().done,[]).length,0)
 b.joinery.roof={kind:'gable'};b.joinRev++
 a.joinery.e00=wall;a.joinRev++
 assert.equal(c().beds,0)
 a.joinery.e00=door;a.joinRev++
 assert.equal(c().beds,2)
})

test('carrying an injured player home uses the actual door of a furnished workshop',()=>{
 const {a,b}=house(),h={id:1,x:12,z:4,name:'Home'}
 const province={builds:[a,b],enemies:[],holds:[h],hearths:{1:{folk:[{id:1}]}}}
 const world={w:{province,time:0},atlas:{height:()=>0},marches:{w:province,combat:{stances:new Map(),contacts:[],cuts:[],shots:[]}},emit(){}}
 const p={id:1,hp:0,food:0,travel:{x:16,z:1}}
 carry(world,p)
 assert.equal(p.travel.x,0);assert.equal(p.travel.z,2.15);assert.equal(p.hp,60)
})
