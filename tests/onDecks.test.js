import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {structureCollision,plans} from '../shared/rules.js'
import {stride} from '../shared/lakeside.js'
import {floorAt} from '../shared/foundation.js'
import {settleOn,stand,mayStand,above} from '../shared/standing.js'
import {nearbyGrove} from '../shared/grove.js'

const X=-18321,Z=2187
// Four by four bays of finished floor on trestles, with somebody beside them.
function yard(n=4,rise=4){
 const world=new World(),{w}=world,p=world.add('ada','Ada');p.first={s:3};w.time=700
 p.ship.active=false
 p.travel={x:X,z:Z+8,y:world.atlas.height(X,Z+8),yaw:0,pitch:0,steps:0};p.district=''
 for(const o of nearbyGrove(world.atlas.source||world.atlas,X+14,Z+4,30))w.province.felled[o.id]=o.type==='rock'?w.time+6000:-1
 const said=[];world.msg=(m,k,id)=>said.push(m)
 const plan=o=>{p.goods.wood=p.goods.stone=900;world.action(p,{type:'expedition',op:'plan',r:0,...o});return w.province.builds.at(-1)}
 const finish=()=>{for(const b of w.province.builds)if(!b.done){b.done=true;b.count=b.total;b.paid={...b.cost}}}
 if(n>1)plan({kind:'camp',x:X,z:Z})
 if(w.province.holds?.[0])w.province.holds[0].grade=4
 const first=w.province.builds.length
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)plan({kind:'deck',x:X+12+3*i,z:Z+3*j,trestle:true,rise,grid:true,tie:w.province.builds[first]?.id})
 finish()
 return {world,w,p,plan,finish,said,builds:w.province.builds,deck:w.province.builds[first]}
}

test('a cabin stands level on finished floor, and its floor is one step up from the boards',()=>{
 const {builds,plan,finish,said,world,p,deck}=yard()
 assert.equal(builds.length,17,said.join('; '))
 const y=deck.y
 assert(builds.every(b=>b.kind==='camp'||Math.abs(b.y-y)<.01))
 const at=settleOn({kind:'cabin',x:X+16.7,z:Z+4.4,r:0},builds)
 assert(at)
 const cabin=plan({kind:'cabin',...at})
 assert.equal(cabin.kind,'cabin',said.join('; '))
 assert.equal(cabin.on,true)
 assert(Math.abs(cabin.y-y-above('cabin'))<.011)
 assert(!cabin.posts&&!cabin.trestle&&!cabin.baseDepth)
 for(const k of ['floor','ledge','flaw','error'])assert(!(k in cabin),k)
 // The boards beneath can not be taken away from under it.
 const under=stand(cabin,builds).decks[0]
 world.action(p,{type:'expedition',op:'salvage',id:under.id,rev:0})
 assert(builds.includes(under));assert.match(said.at(-1),/standing on it/)
 // Somebody can walk in from the deck.
 finish()
 assert(floorAt(cabin,cabin.x,cabin.z,cabin.y+.1)>=cabin.y-.02)
 assert(!structureCollision(cabin,{x:cabin.x,z:cabin.z,y:cabin.y}))
 const again=new World(JSON.parse(JSON.stringify(world.save())))
 assert.equal(again.w.province.builds.find(b=>b.kind==='cabin').y,cabin.y)
})

test('what digs or grows stays on the ground, and floors must be level, wide enough and finished',()=>{
 const {builds,plan,said,deck}=yard(2)
 const count=()=>builds.length
 for(const k of ['garden','mine','rootCellar','henHouse'])assert.equal(mayStand(k),false)
 let n=count();plan({kind:'garden',x:deck.x+1.5,z:deck.z+1.5});assert.equal(count(),n);assert.match(said.at(-1),/open ground|Site occupied|too|Too/i)
 // Half on, half off.
 n=count();plan({kind:'cabin',x:deck.x-2,z:deck.z});assert.equal(count(),n);assert.match(said.at(-1),/of floor under all of it/)
 const chest=plan({kind:'smallChest',x:deck.x+.4,z:deck.z-.3})
 assert.equal(chest.kind,'smallChest',said.at(-1));assert.equal(chest.on,true)
 assert(Math.abs(chest.x-(deck.x+.4))<1e-6,'small things go down to ten centimetres')
 // Two things cannot have the same boards.
 n=count();plan({kind:'smallChest',x:deck.x+.5,z:deck.z-.3});assert.equal(count(),n)
 assert.equal(settleOn({kind:'store',x:deck.x,z:deck.z,r:0},builds),null)
})

test('walls and roofs keep clear of a building, and a building of them',()=>{
 const {builds,plan,finish,said,world,p}=yard(4)
 const at=settleOn({kind:'cabin',x:X+16.5,z:Z+4.5,r:0},builds),cabin=plan({kind:'cabin',...at});finish()
 const under=stand(cabin,builds).decks,inside=under.find(q=>under.some(o=>o.x===q.x+3&&o.z===q.z))
 const rev=inside.joinRev||0
 world.action(p,{type:'joinery',id:inside.id,slot:'e01',kind:'wall',r:0,mat:'timber',rev})
 assert(!inside.joinery?.e01);assert.match(said.at(-1),/stands in the way/)
 const free=builds.find(b=>b.kind==='deck'&&!under.includes(b))
 world.action(p,{type:'joinery',id:free.id,slot:'e00',kind:'wall',r:0,mat:'brick',rev:free.joinRev||0})
 assert.equal(free.joinery?.e00?.mat,'brick',said.at(-1))
})

test('a foundation steps half a metre at a time from its neighbour, in timber, stone or brick',()=>{
 const {builds,plan,said,deck}=yard(1)
 const up=plan({kind:'deck',x:deck.x+3,z:deck.z,grid:true,trestle:true,tie:deck.id,step:3})
 assert.equal(up.kind,'deck',said.at(-1));assert(Math.abs(up.y-deck.y-1.5)<.01);assert(!('step' in up))
 const down=plan({kind:'deck',x:deck.x-3,z:deck.z,grid:true,trestle:true,tie:deck.id,step:-2})
 assert(Math.abs(down.y-deck.y+1)<.01,said.at(-1))
 const brick=plan({kind:'deck',x:deck.x,z:deck.z+3,grid:true,block:true,skin:'brick',tie:deck.id,step:0})
 assert.equal(brick.skin,'brick',said.at(-1));assert.equal(brick.y,deck.y);assert(brick.baseDepth>0)
 const odd=plan({kind:'deck',x:deck.x,z:deck.z-3,grid:true,block:true,skin:'gold',tie:deck.id})
 assert(!odd.skin)
 assert.equal(builds.length,5)
})
