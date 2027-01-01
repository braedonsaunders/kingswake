import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
import {launch,ownId} from '../shared/skiffs.js'
import {siteById,toWorld} from '../shared/sites.js'
const s=siteById.get('still-pool')
const evening=Number(process.env.EVENING||1455)
const also=evening>1500
const v=await voyage('tidecallers',({at,w,p})=>{
 w.time=evening-4
 p.jobs.orders={tidecallers:{state:'joined',standing:1}}
 p.jobs.done['tide.kettle']=1
 p.jobs.track='tide.crossing'
 p.jobs.open[p.jobs.track]={s:0,b:[],n:0}
 p.awakened=true;p.spell='light';p.focus='hand'
 at(s.id,-49,-40,undefined,-Math.PI/2)
},{quality:'high',preload:new URL('./fightFixture.mjs',import.meta.url).href})
try{
 const shot=async(name,yaw,pitch)=>{
  await v.face(yaw,pitch)
  const now=await v.ask('({w,arg})=>{const time=w.time;w.time=arg;return time}',evening+.26)
  await wait(850);await v.snap(name)
  if(also){
   await v.ask('({w})=>{w.time=1455.2}')
   await wait(1000);await v.snap(name+'-2045')
  }
  await v.ask('({w,arg})=>{w.time=arg}',now+1)
  const st=await v.state();console.log(name,st.travel?.x,st.travel?.z,st.travel?.pitch,st.jobs?.track)
 }
 const walk=(x,z)=>{const q=toWorld(s,x,z);return v.walk(q.x,q.z)}
 await shot('palm',-.96,-.22)
 await v.face(-Math.PI/2,-.19)
 await v.key('Slash');await wait(2500)
 await shot('windows',-2.14,-.16)
 await walk(-49,-21)
 await shot('second',-.91,-.21)
 await v.look(-1.6,-1.1,10);await wait(350);await v.key('Slash');await wait(1200)
 await shot('gap',-3,-.1)
 await walk(-50,-13)
 await v.until(o=>o.jobs?.track!=='tide.crossing',5000)
 await shot('lamps',1.9,.04)
 await walk(-17,-6)
 await shot('porch',1.91,.14)
 await walk(-11,-5.1)
 await walk(-5,-4)
 await shot('pool',2.25,-.08)
 await shot('roof',2.25,.564)
 await walk(-3.8,-3.1)
 await shot('water',-2.12,.04)
 await walk(-2.5,-1.7)
 await shot('basin',2.16,-.52)
 // From the basin, select the last learned form with the normal controls.
 await v.ask("({p})=>{Object.assign(p.jobs.done,{'tide.thumb':1,'tide.wash':1,'tide.wick':1,'tide.catch':1,'tide.stop':1});p.jobs.rev++}")
 await wait(900)
 await v.page.keyboard.down('KeyR')
 try{
  await v.frame.waitForSelector('#quick-arms:not([hidden])',{timeout:3000})
  const hint=await v.frame.evaluate(()=>{
   const ring=document.getElementById('quick-arms')
   for(let i=0;i<12;i++){
    const items=[...ring.querySelectorAll('.qa-item')],j=items.findIndex(o=>o.dataset.item==='relief')
    if(j!==-1){
     const a=j*2*Math.PI/items.length,x=100*Math.sin(a),y=-100*Math.cos(a)
     document.dispatchEvent(new PointerEvent('pointermove',{movementX:x,movementY:y,clientX:innerWidth/2+x,clientY:innerHeight/2+y}))
     return ring.querySelector('.qa-choice span').textContent
    }
    window.dispatchEvent(new WheelEvent('wheel',{deltaY:1}))
   }
  })
  await v.snap('wheel')
  assert.equal(hint,'Take their burden')
 }finally{await v.page.keyboard.up('KeyR')}
 await wait(450)
 assert.equal(await v.ask('({p})=>p.spell'),'relief')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}

if(evening>1500){
 const boat=await voyage('inlet',({w,p})=>{
  w.time=evening-3
  const x=-12077,z=-1148,yaw=2.964,row=ownId(p)
  ;(w.province.skiffs??={})[row]=launch(x,z,yaw)
  p.travel={x,z,y:-.5,row,seat:0,yaw,pitch:0,steps:0}
  p.awakened=true;p.jobs.done['tide.crossing']=1
 },{quality:'high'})
 try{
  await boat.face(2.964,.065);await wait(1800)
  await boat.snap('boat')
  await boat.face(3.04,-.025);await wait(1200)
  await boat.snap('shore')
  assert.deepEqual(boat.errors,[])
 }finally{await boat.close()}
}
