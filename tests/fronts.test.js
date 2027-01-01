import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {rounds} from '../shared/rounds.js'
import {walkable,nearbyGround,pierLanding} from '../shared/lakeside.js'
import {ways} from '../shared/galleyWays.js'
import {rings} from '../shared/fronts.js'

const world=new World(undefined,()=>{}),chart=world.atlas,towns=chart.ports.map(p=>[p,district(chart.source,p)])

test('every harbour has something of its own beside the quay',()=>{
 const kinds=towns.map(([p,d])=>{assert.ok(d.front?.list.length,p.name);return d.front.list[0].kind})
 assert.equal(new Set(kinds).size,towns.length,'no two alike: '+kinds)
})

test('whatever there is to stand at can be walked to from the square',()=>{
 for(const [p,d] of towns){
  const r=rounds(d)
  for(const s of d.front.spots)assert.ok(r.ok.some(o=>o.act===s.act&&Math.hypot(o.x-s.x,o.z-s.z)<1.2),`${p.name}: ${s.act} at ${s.x.toFixed(1)},${s.z.toFixed(1)}`)
 }
})

test('it stands in the water, clear of the houses and of each other',()=>{
 for(const [p,d] of towns)for(const w of d.walks){
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)assert.ok(d.height(w.x+w.w*i/2,w.z+w.d*j/2)<Math.max(w.y,w.end)-.2,`${p.name}: rock through the floor`)
  assert.ok(w.front<=48,`${p.name}: too far out`)
 }
})

test('no galley goes through it',()=>{
 for(const [p,d] of towns)for(const key in ways){
  if(!key.split('>').includes(p.id))continue
  for(const [,f] of ways[key])for(let i=0;i<f.length;i+=3){
   const x=f[i]/10,z=f[i+1]/10,at=d.local(x,z);if(Math.abs(at.x)>130||Math.abs(at.z)>130)continue
   const yaw=f[i+2]/1000,s=Math.sin(yaw),c=-Math.cos(yaw)
   for(let u=-23;u<=23;u+=4.6)for(const v of [-7.5,0,7.5]){
    const q=d.local(x+s*u-c*v,z+c*u+s*v)
    for(const w of d.walks)assert.ok(Math.hypot(Math.max(0,Math.abs(q.x-w.x)-Math.max(w.w,w.a?w.d:0)/2),Math.max(0,Math.abs(q.z-w.z)-Math.max(w.d,w.a?w.w:0)/2))>.6,`${key} through ${p.name} at ${q.x.toFixed(0)},${q.z.toFixed(0)}`)
   }
  }
 }
})

test('it can be walked end to end, and climbed back on to from the water',()=>{
 for(const [p,d] of towns){
  const w=d.walks.filter(w=>w.y===w.end&&w.y<=1.35&&!/boom|raft/.test(w.kind)).sort((a,b)=>Math.abs(b.x)-Math.abs(a.x))[0]
  if(!w)continue
  let climbed=0
  for(let i=0;i<24;i++){
   const a=i/24*2*Math.PI,far=(w.round?w.w/2:Math.min(w.w/2/Math.max(.01,Math.abs(Math.sin(a))),w.d/2/Math.max(.01,Math.abs(Math.cos(a)))))+.75,c=Math.cos(w.a||0),s=Math.sin(w.a||0)
   const u=far*Math.sin(a),v=far*Math.cos(a),x=w.x+c*u+s*v,z=w.z-s*u+c*v
   if(d.paved(x,z)||d.height(x,z)>-1.5)continue
   const at=d.world(x,z),mid=d.world(w.x,w.z)
   const q={x:at.x,z:at.z,y:-.59,swim:true,depth:0,yaw:Math.atan2(mid.x-at.x,-(mid.z-at.z))}
   if(pierLanding(d,q))climbed++
  }
  assert.ok(climbed>2,`${p.name}: ${climbed} places to climb out`)
 }
})

test('a pond of logs can be run along at Sylhaven',()=>{
 const [,d]=towns.find(([p])=>p.id==='oak'),logs=d.walks.filter(w=>w.kind==='boom');assert.equal(logs.length,3)
 const [a]=logs,from=d.world(a.x,a.back+.4),q={x:from.x,z:from.z,y:a.y,swim:false,depth:0,yaw:0}
 for(let z=a.back+.4;z<a.front-.3;z+=.3){const at=d.world(a.x,z);assert.ok(walkable(chart,q,at.x,at.z),'stopped at '+z);assert.ok(!q.swim)}
 assert.ok(Math.abs(nearbyGround(chart,q,q.x,q.z)-a.y)<.01)
})

test('every boat lying at one has something to make fast to',()=>{
 for(const [p,d] of towns){
  const own=d.boats.filter(b=>b.front);if(!own.length)continue
  const at=rings(d.walks)
  for(const b of own)assert.ok(Math.min(...at.map(q=>Math.hypot(q.x-b.x,q.z-b.z)))<5.5,`${p.name}: a boat ${Math.min(...at.map(q=>Math.hypot(q.x-b.x,q.z-b.z))).toFixed(1)} m from anything`)
 }
})
