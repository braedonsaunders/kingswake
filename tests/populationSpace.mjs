import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {siteById} from '../shared/sites.js'
import {homeAt} from '../shared/farms.js'
import {counter} from '../shared/livestock.js'
import {journeys,placement} from '../shared/wayfarers.js'
import {poseOf} from '../server/galleys.js'
import {toWorld} from '../shared/galleyDeck.js'
import {district} from '../shared/streets.js'
import {streetPeople} from '../server/citizens.js'
const kind=process.argv[2]||'keeper'
let key
const v=await voyage('population-space',({w,world,p,ashore,at})=>{
 w.time=605;p.shipless=false
 if(kind==='keeper'){
  const b=homeAt(world.atlas.source,-221,19).pens.find(b=>b.kind==='sheepfold')
  const q=counter(b)
  key=b.id+'.keeper'
  ashore(q.x,q.z+2.6)
 }else if(kind==='seat'){
  key='camp.eater1'
  at('camp',10.15,-10.12,undefined,-siteById.get('camp').yaw)
 }else if(kind==='crew'||kind==='seated'){
  w.time=560
  const s=poseOf(world,'augusta'),x=.3,z=kind==='crew'?-2.5:-3.1,y=4.72,yaw=kind==='crew'?-Math.PI/2:Math.PI/2,q=toWorld(s,x,z)
  ashore(q.x,q.z,y,s.yaw+yaw);p.travel.deck={id:'augusta',x,y,z,yaw};p.line={paid:'augusta'}
  key=kind==='crew'?'galley.augusta.steward':'galley.augusta.aunt'
 }else if(kind==='shop'){
  const d=district(world.atlas.source,world.atlas.ports[0]),t=streetPeople(d,w).find(t=>t.counter&&t.saved)
  const q=d.local(t.x,t.z),a=t.counter.a||0,point=d.world(q.x-2.7*Math.sin(a),q.z-2.7*Math.cos(a))
  key=t.key;ashore(point.x,point.z,t.y,Math.atan2(t.x-point.x,point.z-t.z))
 }else{
  const j=journeys.find(j=>j.role===(kind==='horse'?'doctor':'pack')),o=placement(j,w.time)
  key='road.'+j.id
  ashore(o.x+2.6*Math.cos(o.yaw),o.z+2.6*Math.sin(o.yaw),undefined,o.yaw-Math.PI/2)
 }
 p.district=''
},{width:880,height:550,quality:'low',preload:['horse','walk'].includes(kind)?new URL('./roadStopFixture.mjs',import.meta.url).href:undefined})
try{
 const {page}=v
 await page.waitForFunction(()=>window.kw?.mode==='play'&&kw.population?.live.size>0,null,{timeout:18000})
 await wait(450)
 console.log(kind,key,await page.evaluate(k=>{
  const q=kw.walker,e=kw.population.live.get(k)
  return [q.x,q.y,q.z,e&&[e.x,e.y,e.z],Array.from(kw.population.live).filter(([,p])=>Math.hypot(p.x-q.x,p.z-q.z)<5).map(([id])=>id)]
 },key))
 await page.evaluate(k=>{
  const cam=kwCam(),pt=cam.position.clone()
  const r=window.approach={gap:Infinity,head:Infinity,chest:Infinity,n:0}
  function measure(){
   if(r.done)return
   const e=kw.population.live.get(k),root=e?.group||e?.hand&&kw.towns.throng.actor(e.hand)?.group
   if(root?.visible&&root.shotBones){
    for(const joint of ['head','chest']){
     const bone=root.shotBones[joint]
     const d=pt.set(0,joint==='head'?.115:0,0).applyMatrix4(bone.matrixWorld).distanceTo(cam.position)
     r[joint]=Math.min(d,r[joint]);r.n++
     if(d<r.gap)r.gap=d
    }
   }
   requestAnimationFrame(measure)
  }
  measure()
 },key)
 await page.keyboard.down('KeyW')
 let best=Infinity,shot
 try{
  const end=Date.now()+3000
  do{
   const picture=await page.screenshot({type:'jpeg',quality:86})
   const d=await page.evaluate(()=>approach.gap)
   if(d<best||!shot){shot=picture;best=d}
  }while(Date.now()<end)
 }finally{await page.keyboard.up('KeyW')}
 writeFileSync(v.out+'/'+kind+'.jpg',shot)
 const r=await page.evaluate(()=>{approach.done=true;return approach})
 console.log(r,v.errors)
 assert.ok(r.n>6&&r.gap>=.45&&r.gap<3)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
