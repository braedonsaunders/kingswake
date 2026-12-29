import test from 'node:test'
import assert from 'node:assert/strict'
import {followRide} from '../src/rideMotion.js'
import {followHull} from '../src/followHull.js'
import {tread} from '../src/tread.js'
import {heed,tidings} from '../shared/tidings.js'
import {offset} from '../shared/navy.js'

// WebSockets preserve order. Vary transit time, and miss one in fifty
// reports as happens when the browser's socket backs up.
for(const delay of [50,100,200])test('remote movement at '+delay+' ms and 2% missed reports',()=>{
 const t=tidings(),view=t.view(1),at={x:0,y:0,z:0,yaw:0,pitch:0,roll:0}
 const a={id:1,travel:at},p={id:2,travel:{...at}},s={id:3,ship:{id:3,...at,speed:12,sway:0,turn:0,active:true}}
 const ride=(kind,v)=>({...at,v,kind,turn:0})
 const vehicles={4:ride('horse',13),5:ride('car',24)}
 const snap={w:{time:0,province:{builds:[],vehicles}},players:[a,p,s]}
 const actors=[{}, {...at},{at:{...at}},{at:{...at}}],speed=[3,12,13,24]
 const queue=[],dt=1/60
 let state,last,rev=0,clock,missed=0
 for(let frame=0;frame<1200;frame++){
  const now=frame*dt
  if(frame%6===0){
   const n=frame/6
   p.travel.z=-3*now;s.ship.z=-12*now
   for(const v of Object.values(vehicles))v.z=-v.v*now
   snap.w.time=now;t.look(snap)
   if(n%50===23)missed++
   else{
    const text=rev?t.since(rev,view):JSON.stringify({...t.welcome(view),rev:t.rev})
    queue.push({at:now+delay/1000+(n%4)*.009,m:JSON.parse(text)});rev=t.rev
   }
  }
  while(queue[0]?.at<=now){
   state=heed(state,queue.shift().m);assert.ok(state)
   clock={stamp:state.w.time}
  }
  if(!state)continue
  clock.time=now
  const lag=now-delay/1000-clock.stamp,ship=state.players[2].ship
  const walker=tread(actors[0],state.players[1].travel,clock)
  followHull(actors[1],ship,offset(ship,0,-ship.speed*lag),1,lag,dt,false)
  for(const i of [2,3])followRide(actors[i],state.w.province.vehicles[i+2],null,dt,now)
  const positions=[walker.z,actors[1].z,actors[2].at.z,actors[3].at.z]
  if(now>1)for(const [i,z] of positions.entries()){
   const step=(last[i]-z)/(speed[i]*dt)
   assert.ok(step>=-.01&&step<2.6,'actor '+i+' step '+step)
   assert.ok(Math.abs(z/speed[i]+now-delay/1000)<.27,'actor '+i+' behind')
  }
  last=positions
 }
 assert.equal(missed,4)
})
