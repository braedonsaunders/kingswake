import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {steamAt,ships} from '../shared/steamers.js'
import {toWorld} from '../shared/steamDeck.js'

function meet(speed,out=30){
 const said=[],w=new World(null,m=>{if(m.text)said.push(m.text)}),p=w.add('a','Ada');p.gold=50;p.shipless=false
 let at,id;for(let t=0;t<4000&&!at;t+=5)for(const s of ships){const q=steamAt(w.atlas,s,w.w.time+t,null);if(!q.port&&Math.abs(q.speed)>5){w.w.time+=t;at=q;id=s.id;break}}
 assert.ok(at,'a steamer under way')
 const q=toWorld(at,-out,0);p.travel=null;p.district='';Object.assign(p.ship,{...q,yaw:at.yaw+.4,active:true,anchor:false,speed,sail:3,hp:100,port:''})
 return {w,p,said,id}
}
test('at any speed one press brings your ship alongside a steamer and puts you aboard',()=>{
 for(const speed of [0,4,26]){
  const {w,p,id}=meet(speed);w.action(p,{type:'steam',op:'board',id})
  let n=0;while(!p.travel?.deck&&n++<200)w.tick()
  assert.ok(p.travel?.deck,'speed '+speed+' '+JSON.stringify(p.ship.match));assert.equal(p.ship.match,undefined);assert.ok(n<150,'took '+n)
 }
})
test('from too far off it says so and nothing is left behind',()=>{
 const {w,p,said,id}=meet(20,120);w.action(p,{type:'steam',op:'board',id});assert.equal(p.travel,null);assert.equal(p.ship.match,undefined);assert.ok(said.includes('Bring her closer'))
})
