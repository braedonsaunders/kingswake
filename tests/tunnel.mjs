// Join in a low tunnel at a four-tile corner, move while the coast
// loads and open a fresh wall. The sealed survey counts missed pixels.
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const x=-20992,z=384
let v
const limit=setTimeout(()=>process.emit('SIGALRM'),115000)
try{
 const t=Date.now()
 v=await voyage('tunnel',({world,p,w,ashore})=>{
  w.time=700;p.shipless=false;p.ship.active=false;p.district=''
  const dig=e=>{world.earth.push(e);world.atlas.apply(e)}
  for(let i=-13;i<=11;i++)dig({x,z:z+i,y:.45,r:1.25,lo:-.55,hi:1.27})
  dig({x,z:z+11,y:1,r:1.5,lo:-.55,hi:6})
  ashore(x,z,-.55);p.tool='shovel';p.belt=['shovel','axe'];p.gear.shovel=true
 },{quality:'high',options:{god:true,scale:1},width:1920,height:1080})
 console.log('join',Date.now()-t)
 const {page}=v
 await page.evaluate(()=>kw.clean=true)
 const picture=async(name,dx,yaw,pitch)=>{
  await page.evaluate(([x,z,yaw,pitch])=>{Object.assign(kw.walker,{x,z,y:-.55,yaw,pitch});kw.clean=true},[x+dx,z,yaw,pitch])
  await wait(450)
  assert.ok(await page.evaluate(()=>kw.scenery.getObjectByName('Canadian Shield').children.filter(o=>o.visible).length>=4),'missing banks at '+name)
  await v.snap(name)
 }
 await page.keyboard.down('KeyW')
 try{
  await wait(230)
  await v.snap('walking')
  assert.ok(await page.evaluate(z=>kw.walker.z<z-.05,z),'did not walk')
  assert.ok(await page.evaluate(()=>kw.scenery.getObjectByName('Canadian Shield').children.filter(o=>o.visible).length>=4),'missing banks while walking')
 }finally{await page.keyboard.up('KeyW')}
 await picture('roof',0,0,1.46)
 await picture('seam',0,0,0)
 await picture('wall',1.14,1.57,.1)
 await picture('corner',1.12,1.1,.82)
 await picture('mouth',0,Math.PI,.2)
 await picture('rock',.28,1.57,0)
 const before=await page.evaluate(()=>kw.earth.length)
 await page.evaluate(()=>kwSend('expedition',{op:'attack',stroke:2}))
 await v.snap('fresh')
 await page.waitForFunction(n=>kw.earth.length>n,before,{timeout:8000})
 await picture('cut',.28,1.57,0)
 const c=await page.context().newCDPSession(page)
 for(const rate of [1,4]){
  await c.send('Emulation.setCPUThrottlingRate',{rate})
  console.log(rate,await page.evaluate(async()=>{
   const times=[]
   for(let i=0;i<80;i++)times.push(await new Promise(requestAnimationFrame))
   const d=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
   return {fps:79000/(times.at(-1)-times[0]),p50:d[39],p95:d[75]}
  }))
 }
 await c.send('Emulation.setCPUThrottlingRate',{rate:1})
 console.log(await page.evaluate(async()=> (await import('/tests/tunnelViews.mjs')).survey()))
 assert.deepEqual(v.errors,[])
}finally{clearTimeout(limit);await v?.close()}
