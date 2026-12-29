import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {realmLand,stride,nearbyGround} from '../shared/lakeside.js'
import {structureCollision} from '../shared/rules.js'
import {homes,lofts} from '../shared/homes.js'
import {at,local} from '../shared/foundation.js'
import {nearestLadder,rungOf,mount,climb,dismount} from '../shared/ladders.js'
import {goDown} from '../server/fallen.js'
import {visible} from '../server/combat.js'
import {building} from '../src/frontier.js'

const atlas=loadAtlas(),bare=new Proxy({},{get:()=>-1})
const meadow=realmLand({...atlas,height:()=>5,floor:()=>5,water:()=>false,still:null})
const land=(kind,r)=>{const b={id:7,kind,x:23,y:5.2,z:-12.5,r,done:true};return {b,w:{builds:[b],felled:bare,piles:[]}}}
const step=(q,w,f,s,n=1)=>{for(let i=0;i<n;i++){const a=4.8*f,c=4.8*s;stride(meadow,q,a*Math.sin(q.yaw)+c*Math.cos(q.yaw),-a*Math.cos(q.yaw)+c*Math.sin(q.yaw),1/60,w)}}
const foot={watchtower:[0,1.2],beacon:[0,1.2],wall:[0,-1.5]}
const go=(w,q)=>{const l=nearestLadder(w,meadow,q);assert.ok(l);mount(q,l);return rungOf(w,meadow,q)}
const ride=(w,q,v)=>{const l=rungOf(w,meadow,q);for(let i=0;i<4000;i++){const end=climb(q,v/60);if(end){dismount(meadow,w,q,l,end);return i/60}}assert.fail('never got there')}

for(const kind of Object.keys(lofts))for(const r of [0,1,2,3])test(`${kind} turned ${r}: up the ladder, about the top and down again`,()=>{
 const {b,w}=land(kind,r),p=at(b,...foot[kind]),line=at(b,...lofts[kind].at)
 const q={x:p.x,z:p.z,y:kind==='wall'?5:b.y,yaw:Math.atan2(line.x-p.x,p.z-line.z),pitch:0,steps:0}
 for(let i=0;i<40&&!nearestLadder(w,meadow,q);i++)step(q,w,1,0)
 const l=go(w,q);assert.equal(l.b,b)
 assert.ok(ride(w,q,1.9)<9)
 assert.ok(Math.abs(q.y-b.y-lofts[kind].y)<1e-9&&!q.rung)
 assert.equal(structureCollision(b,q,.19),false,'room to stand')
 // Nobody walks off it, or into the hatch, whichever way they push.
 let far=0
 for(let a=0;a<48;a++){
  const c={...q,yaw:a*Math.PI/24}
  for(let i=0;i<240;i++){
   step(c,w,1,.4*Math.sin(i*.07+a));const [u,v]=local(b,c)
   if(kind==='wall'&&Math.abs(u)>1.8)break
   assert.equal(c.y,q.y,`${a} fell at ${u.toFixed(2)},${v.toFixed(2)}`);assert.ok(Math.abs(u)<=homes[kind].w/2&&Math.abs(v)<=homes[kind].d/2)
   far=Math.max(far,Math.hypot(u,v))
  }
 }
 assert.ok(far>(kind==='beacon'?2:1.5),'can get about: '+far)
 // The way down is offered to whoever looks at it and to nobody else.
 q.yaw=Math.atan2(line.x-q.x,q.z-line.z);assert.ok(nearestLadder(w,meadow,q)?.down)
 q.yaw+=Math.PI;assert.equal(nearestLadder(w,meadow,q),null);q.yaw-=Math.PI
 go(w,q);assert.ok(ride(w,q,-1.9)>1);assert.ok(Math.abs(q.y-(kind==='wall'?5:b.y))<.25&&!q.rung)
 const away={...q,yaw:kind==='wall'?-b.r*Math.PI/2:Math.atan2(p.x-q.x,q.z-p.z)};step(away,w,1,0,30);assert.ok(Math.hypot(away.x-q.x,away.z-q.z)>.5,'can walk away from the foot')
})

test('nothing drawn is in the climber’s way, and there is a floor all round the hatch',()=>{
 for(const kind of ['watchtower','beacon']){
  const g=building(kind),{y,at:[u,v],hatch:[x0,x1,z0,z1]}=lofts[kind],hits=(from,to,far)=>new Raycaster(new Vector3(...from),new Vector3(...to),0,far).intersectObject(g)
  for(const [a,c] of [[0,0],[-.2,0],[.2,0],[0,.2],[0,-.12]])assert.deepEqual(hits([u+a,.1,v+c],[0,1,0],y+1.7).map(h=>+h.point.y.toFixed(2)),[],kind)
  let bare=0;for(let s=.1;s<y;s+=.02){bare=hits([u,s,v],[0,0,-1],.46).length?0:bare+.02;assert.ok(bare<.33,kind+' has a rung near '+s)}
  for(const [a,c] of [[x0-.25,-.4],[x1+.25,-.4],[0,z1+.25],[0,.9]]){const h=hits([a,y+1,c],[0,-1,0],1.2)[0];assert.ok(h&&Math.abs(h.point.y-y)<.03,`${kind} floor ${a},${c}: ${h?.point.y}`)}
  assert.deepEqual(hits([0,y+1.67,.3],[0,1,0],.3),[],kind+' headroom')
 }
})

test('the server climbs with the player, hears the last step, and is not told lies',()=>{
 const g=new World(),p=g.add('qa','Climber'),told=[];g.emit=m=>told.push(m)
 const x=p.travel?.x??0;const spot=(()=>{for(let i=0;i<4e4;i++){const a=i*.7,r=i*.05,c={x:x+Math.sin(a)*r,z:Math.cos(a)*r},y=g.atlas.height(c.x,c.z);if(y>4&&y<60&&!g.atlas.water(c.x,c.z))return {...c,y}}})()
 const b={id:++g.w.serial,kind:'watchtower',...spot,r:1,owner:p.id,done:true,paid:{},count:1,total:1};g.w.province.builds.push(b)
 const l=at(b,0,.1),q=p.travel={x:l.x,z:l.z,y:b.y,yaw:-Math.PI/2,pitch:0,steps:0}
 const send=a=>{g.w.time+=.1;g.action(p,{type:'expedition',tool:'hands',...a})}
 send({op:'climb'});assert.ok(q.rung);assert.equal(told.at(-1).travel,q)
 send({op:'move',x:q.x,z:q.z,yaw:0,pitch:0,rung:b.y+7.04,off:'top'});assert.ok(q.rung&&q.y<b.y+1,'no leaping to the top');assert.equal(told.at(-1).correction,'speed')
 send({op:'move',x:q.x+1,z:q.z,yaw:0,pitch:0});assert.ok(q.rung,'a late step on foot does not count')
 for(let i=0;i<60&&q.rung;i++){const y=Math.min(q.rung.y1,q.y+.19);send({op:'move',x:q.x,z:q.z,yaw:0,pitch:0,rung:y,off:y===q.rung.y1?'top':undefined})}
 assert.ok(!q.rung);assert.equal(q.y,b.y+7.04)
 const top=at(b,...lofts.watchtower.off);assert.ok(Math.hypot(q.x-top.x,q.z-top.z)<1e-9)
 const u=at(b,1.1,-1.3),n=told.length;send({op:'move',x:u.x,z:u.z,yaw:0,pitch:0});assert.equal(told.length,n);assert.equal(q.y,b.y+7.04)
 // From the rail they have a clear line to somebody on the ground, and from the deck below it none.
 const game={w:g.w.province,t:g.atlas,nodes:[]};let clear=0,shut=0
 for(let k=0;k<16;k++){const s=Math.sin(k*Math.PI/8),c=-Math.cos(k*Math.PI/8),from=at(b,1.45*s*edge(k),1.45*c*edge(k)),to=at(b,11*s,11*c),foe={...to,y:g.atlas.height(to.x,to.z),hp:50}
  if(visible(game,{...from,y:b.y+7.04},foe))clear++;if(k%4&&!visible(game,{...at(b,0,.3),y:b.y},foe))shut++}
 assert.ok(clear>=12,'clear shots '+clear);assert.equal(shut,12)
 // Down again, and the tower goes while they are on it.
 Object.assign(q,top,{yaw:Math.PI/2});send({op:'climb'});assert.ok(q.rung,'down');b.done=false
 send({op:'move',x:q.x,z:q.z,yaw:0,pitch:0,rung:q.y-.1});assert.equal(q.rung,undefined)
})

test('whoever goes down on a ladder is found at the foot of it',()=>{
 const g=new World(),p=g.add('a','A'),o=g.add('b','B'),told=[];g.emit=m=>told.push(m)
 p.travel={x:10,z:10,y:9,yaw:0,pitch:0,steps:0,rung:{id:1,e:'loft',y0:4,y1:11}};o.travel={x:11,z:10,y:4,yaw:0,pitch:0,steps:0};p.hp=0;o.hp=100
 assert.ok(goDown(g,p));assert.equal(p.travel.y,4);assert.equal(p.travel.rung,undefined);assert.ok(told.some(m=>m.type==='expedition'&&m.only===p.id))
})

// Up against the rail, wherever one is looking.
const edge=k=>1/Math.max(Math.abs(Math.sin(k*Math.PI/8)),Math.abs(Math.cos(k*Math.PI/8)))
test('a shot from the top clears the rail and comes in through nothing',()=>{
 const line=(b,u,v,h,yaw,pitch,n)=>{const o=at(b,u,v);let y=b.y+h;const a=[];for(let i=1;i<n;i++){const d=i*.18,p={x:o.x+Math.sin(yaw)*Math.cos(pitch)*d,z:o.z-Math.cos(yaw)*Math.cos(pitch)*d,y:y+Math.sin(pitch)*d};if(structureCollision(b,p,.09))a.push(p)}return a}
 for(const r of [0,1,2,3]){
  const {b}=land('watchtower',r)
  for(let k=0;k<16;k++)for(const pitch of [0,-.2,-.45])assert.equal(line(b,1.45*Math.sin(k*Math.PI/8)*edge(k),-1.45*Math.cos(k*Math.PI/8)*edge(k),7.04+1.41,k*Math.PI/8-b.r*Math.PI/2,pitch,60).length,0,`${r} ${k} ${pitch}`)
  assert.ok(line(b,0,1.2,7.04+1.41,Math.PI-b.r*Math.PI/2,-1.4,20).length,'not through the boards')
 }
})
