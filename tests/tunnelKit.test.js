import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {strokes} from '../shared/rules.js'
import {trackAt,trackPlan,gearAim} from '../shared/mineWorks.js'
import {wallAim,flameOf} from '../shared/torches.js'
import {outpostError} from '../shared/lakeside.js'
import {rungOf} from '../shared/ladders.js'

const X=-20992,Z=384,Y=-100,track=strokes.findIndex(s=>s.fit==='track')
// A gallery that winds through sixty degrees either way and falls as it goes.
const way=i=>.65+1.05*Math.sin(i/7)
function gallery(n=44){
 const w=new World(),p=w.add('a','Miner'),line=[];let x=X,z=Z,y=Y
 for(let i=0;i<=n*2;i++){
  line.push([x,y,z]);const e={x,y:y+1,z,r:1.55,lo:y,hi:y+2.6};w.earth.push(e);w.atlas.apply(e)
  x+=.5*Math.sin(way(i/2));z-=.5*Math.cos(way(i/2));y-=i%4===3?.12:0
 }
 p.ship.active=false;p.tool='shovel';p.gear.shovel=true;p.first={s:3};Object.assign(p.goods,{wood:60,ore:30,stone:0})
 p.travel={x:line[4][0],y:line[4][1],z:line[4][2],yaw:way(2),pitch:0,steps:0}
 const said=[];w.msg=m=>said.push(m);const send=a=>{w.w.time+=.4;w.action(p,{type:'expedition',...a})}
 return {w,p,line,said,send,v:w.w.province}
}
test('track goes round the bends and down the slope, carries a rider, goes on, and comes out again',()=>{
 const {w,p,line,said,send,v}=gallery(),q=p.travel,aim={x:line[5][0],z:line[5][2],yaw:way(2)+.21,most:20}
 const plan=trackPlan(w.atlas,v,q,aim)
 assert.equal(plan.length,20,String(plan.why||plan))
 for(const [x,y,z] of plan.pts)assert.ok(Math.min(...line.map(l=>Math.hypot(l[0]-x,l[2]-z)))<.75,'keeps to the middle')
 send({op:'attack',stroke:track,track:aim})
 const t=v.mineRails?.[0];assert.ok(t,said.at(-1));assert.equal(t.length,20);assert.equal(p.goods.wood,60-7)
 // Aimed at its far end, the same line goes on.
 const end=trackAt(t,20);Object.assign(q,{x:end.x,y:end.y,z:end.z})
 send({op:'attack',stroke:track,track:{x:end.x+.3,z:end.z,yaw:Math.atan2(end.dx,-end.dz)}})
 assert.equal(v.mineRails.length,1);assert.ok(t.length>34,said.at(-1)+' '+t.length)
 assert.equal(p.goods.wood,60-2-Math.ceil(t.length/4))
 for(let i=1;i<t.pts.length;i++)assert.ok(Math.abs(Math.hypot(t.pts[i][0]-t.pts[i-1][0],t.pts[i][2]-t.pts[i-1][2])-1)<.01)
 const s=trackAt(t,0);Object.assign(q,{x:s.x,y:s.y,z:s.z})
 send({op:'climb'});assert.equal(q.rung?.e,'track',said.at(-1))
 for(let i=0;i<200&&q.rung;i++){
  const at=Math.min(t.length,q.rung.at+.5);send({op:'move',yaw:0,pitch:0,x:0,z:0,rung:at,off:at===t.length?'top':undefined})
  assert.ok(!w.atlas.solid(q.x,q.y+1.2,q.z));if(q.rung)assert.ok(rungOf(v,w.atlas,q))
 }
 const last=trackAt(t,t.length);assert.ok(Math.hypot(q.x-last.x,q.z-last.z)<.01&&Math.abs(q.y-last.y)<.01)
 const saved=new World(JSON.parse(JSON.stringify(w.save())));assert.deepEqual(saved.w.province.mineRails,v.mineRails)
 const eye={x:q.x,y:q.y+1.5,z:q.z},b=trackAt(t,t.length-2),dx=b.x-eye.x,dy=b.y-eye.y,dz=b.z-eye.z,l=Math.hypot(dx,dy,dz)
 const look=gearAim(v,eye,{x:dx/l,y:dy/l,z:dz/l});assert.equal(look?.id,t.id)
 const stranger=w.add('b','B');stranger.first={s:3};stranger.ship.active=false;stranger.travel={...q}
 w.action(stranger,{type:'expedition',op:'unfit',id:t.id});assert.equal(v.mineRails.length,1)
 send({op:'unfit',id:t.id});assert.equal(v.mineRails.length,0);assert.deepEqual([p.goods.wood,p.goods.ore],[60,30])
})
test('a torch hangs on the rock at any angle, without a town, and comes down again',()=>{
 const {w,p,line,said,send,v}=gallery(),q=p.travel
 for(const turn of [1.2,-1.4,1.9]){
  const eye={x:q.x,y:q.y+1.5,z:q.z},a=q.yaw+turn,dir={x:Math.sin(a)*.98,y:.19,z:-Math.cos(a)*.98}
  const at=wallAim(w.atlas,v.builds,eye,dir,q);assert.ok(at,'found the wall at '+turn)
  const b={kind:'torch',...at,r:0,mine:q.y};assert.equal(outpostError(v,w.atlas,b),'')
  send({op:'plan',...b});const t=v.builds.at(-1)
  assert.equal(t?.kind,'torch',said.at(-1));assert.ok(t.done);const f=flameOf(t);assert.ok(!w.atlas.solid(f.x,f.y,f.z))
  assert.ok(w.atlas.solid(t.x-Math.sin(t.turn)*.25,t.y+.25,t.z-Math.cos(t.turn)*.25))
 }
 assert.equal(v.builds.length,3)
 send({op:'plan',kind:'torch',r:0,x:q.x,z:q.z,hook:q.y+1.5,turn:0});assert.equal(v.builds.length,3,'not in mid air')
 send({op:'salvage',id:v.builds[0].id,rev:0});assert.equal(v.builds.length,2)
})
