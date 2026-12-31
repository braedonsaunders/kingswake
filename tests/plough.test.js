// Rock and earth in the way of a plan are cut out with it, and nobody is told to
// go and find a flatter place.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {inside,plans,size} from '../shared/rules.js'
import {footing,grading} from '../shared/foundation.js'
import {nearbyGrove} from '../shared/grove.js'
import {townAt,outpostError} from '../shared/lakeside.js'
import {reserveAt} from '../shared/reserves.js'
import {siteAt} from '../shared/sites.js'

const X=-18321,Z=2187
function lake(){
 const w=new World(),p=w.add('a','A'),v=w.w.province,said=[];p.first={s:9};p.ship.active=false;p.district='';w.w.time=700
 p.goods.wood=400;p.goods.stone=400;p.burden=0
 const msg=w.msg.bind(w);w.msg=(t,...r)=>{said.push(t);return msg(t,...r)}
 const plan=(o,at=[0,6])=>{p.travel={x:o.x+at[0],z:o.z+at[1],y:o.py??w.atlas.height(o.x+at[0],o.z+at[1]),yaw:0,pitch:0,steps:0};said.length=0;const n=v.builds.length;w.w.time+=1;w.action(p,{type:'expedition',op:'plan',r:0,...o});return v.builds.length>n?v.builds.at(-1):said.join()||'nothing'}
 return {w,p,v,said,plan}
}
// Nothing of the ground shows above the floor, inside the plan.
const clear=(w,b,head=.5)=>{const [sx,sz]=size(b);for(let u=-.48;u<=.48;u+=.12)for(let v=-.48;v<=.48;v+=.12)for(let y=.1;y<head;y+=.2)if(w.atlas.solid(b.x+u*sx,b.y+y,b.z+v*sz))return false;return true}
// A bank to build into: high on one side, low on the other.
function bank(w,rise,span=6){
 for(let r=20;r<1200;r+=9)for(let a=0;a<6.28;a+=.35)for(const [X0,Z0] of [[X,Z],[-33400,2300],[25800,-9300],[-18700,-700]]){
  const x=Math.round((X0+r*Math.sin(a))/3)*3,z=Math.round((Z0+r*Math.cos(a))/3)*3,h=(i,j)=>w.atlas.height(x+i,z+j)
  if(h(0,0)<(span===3?2.5:1)||reserveAt(x,z)||siteAt(x,z,20)||townAt(w.atlas,x,z))continue
  for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const d=h(i*span,j*span)-h(0,0);if(d>rise[0]&&d<rise[1]&&h(-i*span,-j*span)>.4)return {x,z,i,j,y:h(0,0)}}
 }
}
test('a floor goes on level into a bank, and next to a floor that lies higher',()=>{
 const {w,v,plan}=lake(),s=bank(w,[2,5])
 assert.ok(s,'a bank')
 const first=plan({kind:'deck',x:s.x,z:s.z,block:true},[-s.i*4,-s.j*4]);assert.ok(first.id,first)
 let last=first
 for(let k=1;k<=2;k++){
  const b=plan({kind:'deck',x:s.x+s.i*3*k,z:s.z+s.j*3*k,block:true,tie:last.id},[-s.i*4,-s.j*4]);assert.ok(b.id,b)
  assert.ok(Math.abs(b.y-first.y)<.01);assert.ok(clear(w,b),'earth above floor '+k);last=b
 }
 // A step down of a metre right beside it cuts into the ground under the edge of the first.
 const low=plan({kind:'deck',x:last.x+s.j*3,z:last.z+s.i*3,block:true,tie:last.id,step:-2},[-s.i*7,-s.j*7]);assert.ok(low.id,low)
 assert.ok(Math.abs(low.y-last.y+1)<.01);assert.ok(clear(w,low));assert.ok(last.baseDepth>=1.5,'its stone reaches down to '+last.baseDepth)
 assert.ok(w.earth.every(e=>e.r<=2.16&&e.box&&e.lo<e.hi),'cuts a save will hold')
})
test('a cabin is set into a slope, with a way out of its door',()=>{
 const {w,plan}=lake(),s=bank(w,[2.2,4.5],3)
 assert.ok(s,'a slope')
 const v=w.w.province
 v.holds=[];const camp=plan({kind:'camp',x:s.x+s.i*14,z:s.z+s.j*14})
 assert.ok(camp.id,camp)
 v.holds[0].grade=4
 for(const kind of ['cabin','woodyard','garden']){
  const b=plan({kind,x:s.x,z:s.z});assert.ok(b.id,kind+': '+b);assert.ok(clear(w,b,1.5),kind+' has earth in it')
  v.builds.pop();
 }
})
test('a boulder and a trunk make way for a plan',()=>{
 const {w,p,v,plan}=lake();let rock
 for(let a=0;a<200&&!rock;a++)rock=nearbyGrove(w.atlas.source,X+20*a**.5*Math.sin(a),Z+20*a**.5*Math.cos(a),20).find(n=>n.type==='rock'&&n.height>.9&&n.y>.6&&!reserveAt(n.x,n.z))
 v.logs.t={id:'t',at:0,dx:1,dz:0,x:rock.x+.4,z:rock.z,y:rock.y,hits:0,wood:6};const wood=p.goods.wood
 const b=plan({kind:'deck',x:rock.x,z:rock.z,block:true});assert.ok(b.id,b)
 assert.equal(v.felled[rock.id],-1);assert.equal(v.logs.t,undefined);assert.equal(new Set([...v.builds,...v.piles].map(o=>o.id)).size,v.builds.length+v.piles.length)
 assert.ok(p.goods.wood>=wood||v.piles.length)
})
test('down in a tunnel the walls and the roof make way as well',()=>{
 const {w,v,plan}=lake(),y=w.atlas.height(X,Z)-14,room={x:X,y,z:Z,r:2.1,level:y-1};w.atlas.apply(room);w.earth.push(room)
 const floor=w.atlas.floor(X,y,Z)
 const b=plan({kind:'deck',x:X+2,z:Z,block:true,py:floor},[-2,0]);assert.ok(b.id,b)
 assert.ok(Math.abs(b.y-floor-.3)<.35,'floor at '+(b.y-floor));assert.ok(clear(w,b,.3))
 const next=plan({kind:'deck',x:b.x+3,z:b.z,block:true,tie:b.id,py:floor},[-5,0]);assert.ok(next.id,next)
 assert.ok(Math.abs(next.y-b.y)<.01);assert.ok(clear(w,next,.3));assert.ok(w.atlas.height(next.x,next.z)>y+10,'the hill above stays')
 const chest=plan({kind:Object.keys(plans).find(k=>k.endsWith('Chest')),x:X-1.6,z:Z,py:floor},[1.6,0]);assert.ok(chest.id,chest);assert.ok(clear(w,chest,.8))
 // In an open cut beside a low bank no lip of rock is left hanging over the floor.
 const g=w.atlas.height(X+40,Z),pit={x:X+40,y:g+.5,z:Z,r:2.1,box:1.45,lo:g-1.5,hi:g+1};w.atlas.apply(pit);w.earth.push(pit)
 const low=w.atlas.floor(X+40,g-1,Z),open=plan({kind:'deck',x:X+42,z:Z,block:true,py:low},[-2,0]);assert.ok(open.id,open)
 assert.ok(w.atlas.height(open.x,open.z)<open.y+.05,'open to the sky');assert.equal(open.mine,undefined,'no mine');assert.ok(Number.isFinite(next.mine))
})
