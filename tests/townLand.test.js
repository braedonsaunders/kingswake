import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {holdAt,landAt,landOf,mayBuild,storesOf,suppliesAt,reach,lands} from '../shared/stores.js'
import {outpostError,placementError} from '../shared/lakeside.js'

// The industry town's spot: dry, open and roomy, with country all round it.
const X=-18321,Z=2187
function town(){
 const w=new World(),p=w.add('a','A'),v=w.w.province,said=[];p.first={s:3};w.w.time=700;w.msg=m=>said.push(m)
 const stand=(x,z,q=p)=>{q.ship.active=false;q.ship.port=null;q.travel={x,z,y:w.atlas.height(x,z),yaw:0,pitch:0,steps:0};q.district='';q.first={s:3}}
 const act=(a,q=p)=>w.action(q,{type:'expedition',...a})
 stand(X+3,Z);p.goods.wood=600;p.goods.stone=300;p.goods.ore=50;stand(X,Z+8)
 act({op:'plan',kind:'camp',x:X,z:Z,r:0});assert.equal(v.holds?.length,1,said.join('; '))
 return {w,p,v,stand,act,said}
}
// The first dry spot in this ring where the ground itself has no objection.
function spot(w,v,kind,from,to){
 for(let r=from;r<to;r+=10)for(let i=0;i<24;i++){
  const x=Math.round(X+r*Math.sin(i*Math.PI/12)),z=Math.round(Z+r*Math.cos(i*Math.PI/12)),b={kind,x,z,r:0}
  if(!outpostError(v,w.atlas,b))return b
 }
 assert.fail('no room for a '+kind)
}
test('a town builds far out on its own land, with its own stores, and nobody else does',()=>{
 const {w,p,v,stand,act,said}=town(),h=v.holds[0]
 for(const [kind,from,to] of [['cabin',160,420],['store',430,900],['lamp',900,lands]]){
  const at=spot(w,v,kind,from,to);assert.ok(Math.hypot(at.x-X,at.z-Z)>reach)
  stand(at.x+7,at.z);const n=v.builds.length
  act({op:'plan',kind,x:at.x,z:at.z,r:0})
  const b=v.builds.at(-1);assert.equal(v.builds.length,n+1,kind+' at '+from+' '+said.at(-1));assert.equal(b.kind,kind)
  assert.equal(b.land,h.id);assert.equal(landOf(v,b),h);assert.ok(mayBuild(v,p,b))
  b.done=true;b.count=b.total
 }
 assert.equal(storesOf(v,h),1)
 w.w.province.hearths[h.id].stock.wood=77
 assert.ok(suppliesAt(w.w,p,v.builds.at(-1)).wood>=77)
 const q=w.add('b','B'),at=spot(w,v,'cabin',450,1200),n=v.builds.length
 stand(at.x+7,at.z,q);act({op:'plan',kind:'cabin',x:at.x,z:at.z,r:0},q)
 assert.equal(v.builds.length,n)
 assert.ok(!mayBuild(v,q,v.builds.at(-1)))
})
test('the nearest fire decides, and past the land there is nothing',()=>{
 const v={holds:[{id:1,x:0,z:0},{id:2,x:500,z:0}],builds:[]}
 assert.equal(landAt(v,300,0).id,2);assert.equal(landAt(v,200,0).id,1);assert.equal(holdAt(v,200,0),undefined)
 assert.equal(landAt(v,-lands-1,0),undefined)
})
