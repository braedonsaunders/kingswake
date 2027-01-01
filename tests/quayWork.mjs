// The same morning watch in four districts. Start on foot on Narrow Port's pier.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {district} from '../shared/streets.js'
import {quaysNear} from '../shared/traffic.js'
import {bearing,offset} from '../shared/navy.js'
process.env.VITE_DIAG='1'
const ports=['elm','saint','crown','powder'],views=[]
const v=await voyage('quays',({world,w,p})=>{
 const card=starts.get('quays'),c=world.atlas
 w.time=card.time
 placePlayer(world,p,0,card)
 for(const id of ports){
  const port=c.ports.find(o=>o.id===id),d=district(c.source,port)
  const ships=quaysNear(c,port.x,port.z,240)
  const focus=ships[id==='crown'?1:0],q=focus.quay
  const side=id==='crown'?-1:1
  views.push({id,ids:ships.map(o=>o.id),eye:d.world(3,id==='powder'?134:id==='crown'?123:101),aim:d.world(0,id==='powder'?47:27),
   target:focus.id,near:offset(q,side*11,-q.L*.28),deck:offset(q,side*1.5,-q.L*.14),height:q.H})
 }
},{width:1600,height:900,quality:'balanced',options:{chosenFor:'benchmark',god:true}})
const {page}=v
async function look(p,y,q,target){
 const yaw=bearing(p,q),pitch=Math.atan2(target-y-1.62,Math.hypot(q.x-p.x,q.z-p.z))
 await page.evaluate(o=>Object.assign(kw.walker,o),{...p,y,yaw,pitch})
}
const loaded=ids=>page.waitForFunction(ids=>ids.every(id=>{
 const r=kw.traffic?.live.get(id)?.rig
 return r?.root.visible&&r.proto.crew.length>=2&&r.root.getObjectByName('Cargo sling')
})||kw.safe.seen.size,ids,{timeout:42000})
try{
 await loaded(views[0].ids)
 await wait(2000)
 await page.keyboard.press('F4');await wait(1000)
 await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 for(const {id,ids,eye,aim,target,near,deck,height} of views){
  await look(eye,26,aim,5)
  await loaded(ids);await wait(2900)
  assert.deepEqual(await page.evaluate(()=>[...kw.safe.seen]),[])
  await v.snap(id)
  await look(near,height+2.7,deck,height+1.4)
  await wait(1500)
  const pose=()=>page.evaluate(id=>{
   const l=kw.traffic.live.get(id),load=l.rig.root.getObjectByName('Cargo sling')
   return [l.manned,l.rig.proto.crew.length,load.position.y,load.parent.rotation.y]
  },target)
  const first=await pose()
  await v.snap(id+'-loading');await wait(1500)
  const last=await pose()
  console.log(id,ids.length,first,last)
  assert.ok(first[0]&&last[0]&&first[1]===3)
  assert.notDeepEqual(first,last)
 }
 assert.deepEqual(v.errors,[])
}catch(err){
 console.log(v.errors.slice(0,4),await page.evaluate(()=>[...kw.safe.seen]))
 await v.snap('failure')
 throw err
}finally{await v.close()}
