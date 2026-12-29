import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {laneBoats,whereAt,day} from '../shared/traffic.js'
import {offset} from '../shared/navy.js'
import {mendName} from '../server/reputation.js'
import {alongside} from '../server/boarders.js'
import {merchant} from '../shared/afloat.js'
for(const k of ['trader','barge'])test(k+' can be boarded once and raises the local bounty',()=>{
 const w=new World(),p=w.add('a','London'),r=w.add('b','Wharf'),v=w.w.province
 w.w.time=640
 const o=laneBoats(w.atlas).find(o=>o.k===k&&!whereAt(o,640).pier&&((q)=>w.atlas.height(q.x,q.z)<-6)(whereAt(o,640)))
 const q=whereAt(o,640),action=(p,op,data)=>w.action(p,{type:'navy',op,id:o.id,...data})
 for(const player of [p,r]){
  player.travel=player.first=null;player.atYard=false
  Object.assign(player.ship,offset(q,21,0),{active:true,anchor:true,ambush:1e8,grace:1e8})
 }
 const s=p.ship
 assert(!merchant({...o,line:{}}))
 action(p,'seize',{id:laneBoats(w.atlas).find(o=>o.k==='packet').id});assert(!s.board)
 action(p,'seize');assert(s.board)
 action(r,'seize');assert(!r.ship.board)
 const j=p.justice,fine=j.fine,town=j.port,e=w.w.fleet.enemies.find(e=>e.id===s.board.enemy)
 assert(fine>0)
 for(let i=0;i<160&&!alongside(s,e);i++)w.tick()
 assert(alongside(s,e))
 if(k==='trader'){
  w.action(p,{type:'boarders',op:'storm'})
  assert.equal(p.travel.deck.hull,'trader')
  assert(v.enemies.some(b=>b.deck))
  return
 }
 const cargo=p.goods.grain
 action(p,'marines')
 for(let i=0;i<500&&s.board;i++){
  action(p,'fight',{choice:s.board.stance});w.tick()
 }
 assert(!s.board);assert(j.fine>fine)
 assert.equal(p.goods.grain,cargo+10)
 w.tick();action(r,'seize');assert(!r.ship.board)
 const old=j.towns[town].standing;mendName(p,town,5);assert(j.towns[town].standing>old)
 w.w.time+=day+2;w.tick();assert(!v.damageAtSea['t'+o.id])
})
