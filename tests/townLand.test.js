import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {holdAt,landAt,landOf,mayBuild,storesOf,suppliesAt,reach,lands} from '../shared/stores.js'
import {outpostError,placementError} from '../shared/lakeside.js'
import {nearbyGrove,aimGrove} from '../shared/grove.js'
import {reserveAt} from '../shared/reserves.js'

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
test('trees cut on a town\'s own land stay down, and out in the wild they stand again',()=>{
 const {w,p,v,stand,act}=town(),r=w.add('b','B')
 // Cuts down the first free tree in this ring round the fire.
 const fell=(from,to,q=p)=>{
  for(let d=from;d<to;d+=15)for(let i=0;i<24;i++){
   const x=X+d*Math.sin(i*Math.PI/12),z=Z+d*Math.cos(i*Math.PI/12)
   for(const n of nearbyGrove(w.atlas.source,x,z,12)){
    if(n.type!=='tree'||v.felled[n.id]||n.y<.3||reserveAt(n.x,n.z))continue
    stand(n.x,n.z+n.radius+1.1,q);q.tool='axe';q.belt=['axe'];q.food=100
    if(aimGrove(w.atlas.source,q.travel,v.felled)?.id!==n.id)continue
    for(let k=0;k<30&&!v.felled[n.id];k++){w.w.time+=2;act({op:'attack',tool:'axe'},q)}
    if(v.felled[n.id]){delete v.logs[n.id];return n.id}
   }
  }
  assert.fail('nothing to cut at '+from)
 }
 const near=fell(30,110),far=fell(700,lands),guest=fell(200,600,r)
 const wild=(()=>{const h=v.holds[0];h.x-=2*lands;const id=fell(140,600);h.x+=2*lands;return id})()
 const later=()=>{w.w.time=Math.ceil(w.w.time)+700;for(let i=0;i<30;i++)w.tick(.1)}
 later();assert.ok(v.felled[near]&&v.felled[far],'cleared for good')
 assert.ok(!v.felled[wild],'the wild wood is back');assert.ok(!v.felled[guest],'only the town itself clears its land')
 const again=new World(JSON.parse(JSON.stringify(w.save())));again.w.time+=30*2400
 for(let i=0;i<30;i++)again.tick(.1)
 assert.ok(again.w.province.felled[near]&&again.w.province.felled[far],'and so it is after a month and a restart')
})
test('a town may be founded on the smallest island, on a floor laid over it',()=>{
 const w=new World(),p=w.add('a','A'),v=w.w.province,said=[],X=-33360,Z=2370;p.first={s:3};w.w.time=700;w.msg=m=>said.push(m)
 p.ship.active=false;p.ship.port=null;p.district='';p.goods.wood=900;p.goods.stone=300
 const act=a=>w.action(p,{type:'expedition',...a})
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)v.builds.push({id:++w.w.serial,kind:'deck',x:X+i*3,z:Z+j*3,y:4.13,r:0,owner:p.id,done:true,trestle:true,rise:0,paid:{},cost:{wood:4},count:1,total:1})
 p.travel={x:X+4,z:Z+6,y:4.13,yaw:0,pitch:0,steps:0}
 act({op:'plan',kind:'camp',x:X-1.5,z:Z-1.5,r:0});assert.equal(v.holds?.length,1,said.join('; '))
 const fire=v.builds.at(-1);assert.equal(fire.kind,'camp');assert.ok(Math.abs(fire.y-4.13)<.1,'on the floor, at '+fire.y)
 for(let i=0;i<6000&&!v.hearths[v.holds[0].id].folk.length;i++){p.hp=p.food=100;w.tick()}
 assert.ok(v.hearths[v.holds[0].id].folk.length,'settlers come ashore')
})
