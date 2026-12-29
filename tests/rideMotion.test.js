import test from 'node:test'
import assert from 'node:assert/strict'
import {followRide} from '../src/rideMotion.js'
for(const [kind,speed] of Object.entries({horse:13,buggy:10.5,carriage:9.4,car:24,plane:52}))test(kind+' coasts, waits and recovers without a jump after a stalled report',()=>{
 const a={x:0,y:0,z:0,yaw:0,pitch:0,roll:0},m={at:a},v={...a,kind,v:speed,turn:0,air:kind==='plane'}
 const dt=1/60
 for(let i=0;i<720;i++){
  if(i%6===0&&(i<120||i>=300))v.z=-speed*i*dt
  const was=a.z
  followRide(m,v,null,dt,i*dt)
  assert.ok(was-a.z<=(1.65*speed+1)*dt+1e-8)
  assert.ok(Math.abs(m.see.v*dt-(was-a.z))<1e-8)
  if(i===299)assert.ok(m.see.v<.01)
  if(i>650)assert.ok(Math.abs(a.z-v.z)<speed*.12)
 }
})
