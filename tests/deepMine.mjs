// A shaft at the junction of four banks. Two landings lead into galleries.
import assert from 'node:assert/strict'
import {BEDROCK} from '../shared/digging.js'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const x=-20992,z=384
let v
const limit=setTimeout(()=>process.emit('SIGALRM'),110000)
try{
 const start=Date.now()
 v=await voyage('deep-mine',({world,p,w,ashore})=>{
  w.time=700;p.shipless=false;p.ship.active=false
  const dig=e=>{world.earth.push(e);world.atlas.apply(e)}
  for(let lo=2;lo>=BEDROCK;lo-=2)dig({x,y:lo+2,z,r:Math.SQRT2,box:1,lo,hi:lo+2.44})
  for(const y of [-100,BEDROCK]){
   for(let j=1;j<=18;j++){
    const dx=.45*Math.sin(j*.4)
    dig({x:x+dx,y:y+1,z:z-j,r:1.5,lo:y,hi:y+2.6})
    if(j%3===1)dig({x:x+dx-.2,y:y+1.4,z:z-j,r:1.51,level:y})
   }
  }
  ashore(x,z-4,-100);p.district=''
  p.tool='shovel';p.belt=['shovel','lantern','pick'];p.gear.shovel=true
 },{quality:'high',options:{god:true,scale:1},width:1920,height:1080})
 console.log('join',Date.now()-start)
 const {page}=v
 const picture=async(name,y,dz,pitch,yaw=0)=>{
  await page.evaluate(q=>{Object.assign(kw.walker,q);kw.clean=true},{x,y,z:z+dz,yaw,pitch})
  await wait(750)
  const pose=await page.evaluate(()=>({y:kw.walker.y,eye:kw.viewEye,swim:kw.walker.swim,light:kw.scenery.children.filter(l=>l.isPointLight&&l.intensity>0).map(l=>l.intensity)}))
  console.log(name,pose)
  assert.ok(!pose.swim&&Math.abs(pose.eye-y-1.67)<.1&&pose.light.length)
  await v.snap(name)
 }
 for(const y of [-100,BEDROCK]){
  await picture('gallery'+y,y,-3,-.12)
  await picture('roof'+y,y,-5,1.36)
  await picture('face'+y,y,-6,.04,Math.PI/2)
  await picture('shaft'+y,y,0,y===BEDROCK?1.39:-1.4,.22)
 }
 await page.evaluate(()=>kwSend('expedition',{op:'free'}))
 await page.waitForFunction(()=>kw.walker.y>0,null,{timeout:6000})
 assert.deepEqual(v.errors,[])
}finally{clearTimeout(limit);await v?.close()}
