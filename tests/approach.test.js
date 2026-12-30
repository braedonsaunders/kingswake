import test from 'node:test'
import assert from 'node:assert/strict'
import {response,destination} from '../src/approach.js'

test('steering down projects the same point at every pace and frame size',()=>{
 for(const dt of [1/30,1/60,1/120]){
  const p={x:1250,y:1800,z:-6600},v=[7000,300,-1900],w=[.6,-.4,-.8]
  const project=()=>destination(p,...v,w,dt,()=>12)
  const goal=project()
  for(let i=0;i<35;i++){
   const pace=(9+p.y*.62)*4.5
   for(const [j,k] of ['x','y','z'].entries()){
    v[j]+=(w[j]*pace-v[j])*(1-Math.exp(-dt*response))
    p[k]+=v[j]*dt
   }
   const q=project()
   assert.ok(Math.hypot(q.x-goal.x,q.z-goal.z)<1e-8)
  }
 }
})

test('release targets only the remaining glide and climbing cancels a descent',()=>{
 const p={x:1,y:2600,z:10},dt=1/60
 const at=w=>destination(p,55,0,-110,w,dt,()=>{throw Error('no ground sample expected')})
 const end=at([0,0,0])
 assert.ok(end.x>10&&end.x<11&&end.z< -9&&end.z> -10)
 for(const w of [[1,0,0],[1,.2,0],[1,-.024,0]])assert.equal(at(w),null)
})
