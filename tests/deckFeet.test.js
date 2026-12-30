import test from 'node:test'
import assert from 'node:assert/strict'
import {hulls,offset,vessel} from '../shared/navy.js'
import {harbour,mooring} from '../shared/harbours.js'
import {gangway,dockStep} from '../shared/gangway.js'
import {hullPlan,lowerDeck} from '../shared/hullDeck.js'
import {footfall} from '../src/footsteps.js'
import {walkingDeck} from '../src/crewDeck.js'

test('The deck, the companion stairs and the sole sound dry at a mooring and under sail',()=>{
 const chart={ports:[],water:()=>true,still:()=>null,source:{height:()=>-8}}
 const port={id:'own.1',x:0,z:0,yaw:0}
 const v={holds:[{...port,name:'Bay'}],builds:[{...port,id:1,kind:'harbour',y:1,r:0,jetty:12,done:true}]}
 for(const hull of Object.getOwnPropertyNames(hulls)){
  const ship=vessel(1,port,hull),a=lowerDeck(hull)
  const points=[hullPlan(hull).way(1)]
  if(a)for(const z of [(a.top+a.foot)/2,a.foot+a.dir*.52])points.push({x:a.x,y:a.height(z),z})
  for(const at of points){
   const heard=[],g={clock:0,p:{id:1,ship},sound:{play:k=>heard.push(k)},ripple:()=>assert.fail(hull+' ripple')}
   Object.assign(ship,mooring(harbour(v,port.id),ship),{active:false,port:port.id})
   const d=gangway(chart,v,ship)
   const q={...offset(ship,at.x,at.z),y:at.y,aboard:true,wade:.5,pool:2}
   assert.ok(dockStep(d,q,q.x,q.z+.02,false),hull)
   assert.ok(q.aboard&&!q.swim&&!q.depth&&!q.wade&&!q.pool,hull)
   footfall(g,q,chart,q.x,q.z,0,1)
   ship.active=true;ship.wheel=-1
   g.p.deckhand={...at,hull,ship:ship.id,yaw:0,seq:0}
   const deck=walkingDeck(g,()=>{})
   deck.sync(true)
   deck.move(0,at.z>0?-1:1,false,0,.015)
   assert.deepEqual(heard,['wood','wood'],hull+' at '+at.y)
  }
 }
})

test('Reopening the same deck takes the view from the hold and forgets unsent steps',()=>{
 const hull='frigate',ship=vessel(1,{x:0,z:0,yaw:0},hull)
 const p={id:2,ship,deckhand:{ship:1,hull,x:0,y:lowerDeck(hull).y,z:-3,yaw:0,seq:0}}
 const deck=walkingDeck({p,clock:0,sound:{play(){}}},()=>assert.fail('old step'))
 assert.equal(deck.sync(true),0)
 deck.move(0,1,false,0,.05)
 deck.sync(false)
 p.deckhand={...p.deckhand,yaw:1.5}
 assert.equal(deck.sync(true),1.5)
 assert.deepEqual(deck.pos,p.deckhand)
 deck.flush(1.5)
})

test('Wading beside a hull still splashes and disturbs the surface',()=>{
 const heard=[],g={sound:{play:k=>heard.push(k)},ripple:()=>heard.push('ripple')}
 const q={x:0,z:0,y:-.3,wade:.3}
 footfall(g,q,{water:()=>true,still:()=>null,source:{height:()=>-.3}},0,0,1,0)
 assert.deepEqual(heard,['ripple','splash'])
})
