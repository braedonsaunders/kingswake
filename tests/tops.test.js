// A jump that looks like it should make it does, and there is something to stand on.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {walkTo} from '../server/footsteps.js'
import {footsteps} from '../src/footsteps.js'
import {stride} from '../shared/lakeside.js'
import {jump,launch,aloft,rise,tuck} from '../shared/leap.js'
import {nearbyGrove,bulk} from '../shared/grove.js'
import {works} from '../shared/works.js'
import {walkable} from '../shared/lakeside.js'
import {reserveAt} from '../shared/reserves.js'

const X=-18321,Z=2187
function lake(){
 const w=new World(),p=w.add('a','A'),v=w.w.province;p.shipless=false;p.ship.active=false;p.district='';w.w.time=700
 return {w,p,v}
}
// Runs at a spot from this far off, jumps, and lets go of the stick over it.
function leap({w,p,v},from,to,{speed=4.8,at=.9,pressed=true,frames=75}={}){
 p.travel={x:from.x,z:from.z,y:w.atlas.height(from.x,from.z),yaw:0,pitch:0,steps:0}
 const q={...p.travel},f=footsteps({walker:q}),said=[];w.emit=e=>{if(e.correction)said.push(e.correction)}
 let up=false
 for(let i=0;i<frames;i++){
  const dx=to.x-q.x,dz=to.z-q.z,d=Math.hypot(dx,dz),go=d>.12?Math.min(speed,d*60):0,now=pressed&&!up&&d<at;if(now)up=true
  jump(q,1/60,now)
  stride(w.atlas,q,d&&dx/d*go,d&&dz/d*go,1/60,v,{leap:q.lift>0})
  f.mark(q);w.w.time+=1/60
  if(i%5===4)walkTo(w,p,{x:q.x,z:q.z,y:q.y,yaw:0,pitch:0,...f.packet(q)})
 }
 return {q,said,far:Math.hypot(to.x-q.x,to.z-q.z)}
}
test('a jump reaches a quarter to a third higher than it did',()=>{
 const top=rise(launch,aloft/2)+tuck+.04,was=6.85**2/36+.04
 assert.ok(top/was>1.2&&top/was<1.35,'now '+top+', was '+was)
})
test('boulders up to the hip and more are stood on after a jump, on both sides of the line, and never walked up',()=>{
 const g=lake(),{w,v}=g,rocks=[];let tried=0,on=0
 for(let a=0;a<220&&rocks.length<40;a++)for(const n of nearbyGrove(w.atlas.source,X+60*Math.sin(a)*(1+a/6),Z+60*Math.cos(a)*(1+a/6),45))
  if(n.type==='rock'&&n.height>.75&&n.height<1.45&&n.radius>.6&&n.y>.5&&!rocks.includes(n)&&!reserveAt(n.x,n.z))rocks.push(n)
 assert.ok(rocks.length>4,'only '+rocks.length+' boulders')
 for(const n of rocks)for(let a=0;a<6;a+=.7){
  const from={x:n.x+(bulk(n)+1.6)*Math.sin(a),z:n.z+(bulk(n)+1.6)*Math.cos(a)},y=w.atlas.height(from.x,from.z),clear=Math.abs(y-n.y)<.3&&y>.3&&!nearbyGrove(w.atlas.source,(from.x+n.x)/2,(from.z+n.z)/2,bulk(n)/2+1.2).some(o=>o!==n)
  if(!clear)continue
  if(tried>40)break
  tried++
  const walked=leap(g,from,n,{pressed:false});assert.ok(walked.q.y<n.y+.6,'walked up '+n.id)
  const {q,said,far}=leap(g,from,n,{at:bulk(n)+.75});assert.deepEqual(said,[])
  if(far<.3&&q.y>n.y+n.height*.8){on++;assert.ok(Math.abs(g.p.travel.y-q.y)<.05,'the lake has them at '+g.p.travel.y+', not '+q.y)}
 }
 assert.ok(tried>5&&on/tried>.9,on+' of '+tried)
})
test('a woodpile, a bench and a chest hold whoever jumps onto them, and settlers still go round',()=>{
 const g=lake(),{w,v}=g,y=w.atlas.height(X,Z)
 for(const kind of ['cordwood','gardenBench','flowerbed']){
  const b={id:9,kind,x:X,z:Z,y,r:0,done:true};v.builds=[b]
  const top=works[kind].solids[0][4],{q,said,far}=leap(g,{x:X,z:Z+2.6},b,{at:1.6})
  assert.deepEqual(said,[],kind);assert.ok(far<.3&&Math.abs(q.y-y-top)<.06,kind+' '+far+' '+(q.y-y))
  assert.ok(Math.abs(g.p.travel.y-q.y)<.05,kind+' on the lake')
  const s={x:X,z:Z+works[kind].solids[0][3]/2+.3,y,steps:0};assert.ok(!walkable(w.atlas,s,X,Z,v)||s.y<y+.2||top<.64,kind+' is no floor for a settler')
 }
})
