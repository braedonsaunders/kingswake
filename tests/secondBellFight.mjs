// Load a fresh starter save at a live combat objective. The lake spawns
// every opponent. Only read state after loading, play with keys and mouse.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {bearing,range,wrap} from '../shared/navy.js'
import {siteById} from '../shared/sites.js'
import {orders} from '../shared/orders.js'
process.env.VITE_DIAG='1'
const n=Number(process.argv[2]),id=orders.cutwardens.quests[n-1],stage=n===1?0:1
assert.ok([1,3,4].includes(n))
const v=await voyage('bell-'+n,({p,w,at,ashore})=>{
 w.time=640
 p.jobs.orders={cutwardens:{state:'joined',standing:n-1}}
 for(const key of orders.cutwardens.quests.slice(0,n-1))p.jobs.done[key]=1
 p.jobs.track=id
 p.jobs.open[id]={s:stage,b:[],n:0}
 p.district=''
 if(n===1){at('second-bell',0,-20);p.travel.yaw=-siteById.get('second-bell').yaw}
 if(n===3){ashore(-28034,815);p.district=''}
 if(n===4){
  p.travel=null;p.atYard=false
  Object.assign(p.ship,{active:true,anchor:false,sail:1,x:-26753,z:3375,yaw:0})
 }
},{quality:'low',width:1152,height:648})
const {page,key,snap}=v,keys=page.keyboard
const read=()=>page.evaluate(id=>{
 const {p,w,walker:q}=window.kw
 return {mode:kw.mode,t:w.time,hp:p.hp,down:!!p.down,tool:p.tool,step:p.jobs.open[id]?.s,hull:p.ship?.hp,
  ship:p.ship?.active,sword:p.skills.fighting,foes:w.province.enemies.filter(e=>e.jobSpawn?.jobId===id&&e.hp>0)
   .map(({x,z,hp,kind,wind})=>({x,z,hp,kind,wind,d:q?Math.hypot(q.x-x,q.z-z):0})).sort((a,b)=>a.d-b.d),
  q:q&&{x:q.x,z:q.z,yaw:q.yaw}}
},id)
let minHP=100,minHull=155,prev=-1,first,start,photo=false
const sample=async()=>{
 const s=await read()
 minHP=Math.min(minHP,s.hp);minHull=Math.min(minHull,s.hull??155)
 if(s.t-prev>2){console.log(s.mode,s.step,s.t.toFixed(1),s.hp,s.tool,n===4?s.hull:s.foes.map(o=>[o.kind,o.hp,o.d.toFixed(1)]));prev=s.t}
 return s
}
async function shore(){
 await key('Digit4')
 await page.mouse.click(576,324)
 let going=false
 while(Date.now()-start<65000){
  const s=await sample(),e=s.foes[0]
  if(!s.hp||s.down||s.step!==stage||s.mode!=='play')break
  if(!e){await wait(100);continue}
  if(s.tool!=='sword')await key('Digit4')
  const turn=Math.atan2(e.x-s.q.x,s.q.z-e.z)
  if(going&&(e.d<2.55||Math.abs(wrap(turn-s.q.yaw))>.6)){await keys.up('KeyW');going=false}
  await v.look(turn,-.16,2)
  if(e.d>2.45){
   if(!going){await keys.down('KeyW');going=true}
  }else{
   await page.mouse.down();await wait(330);await page.mouse.up()
   if(!photo){await snap(id+'-fight');photo=true}
  }
 }
 await keys.up('KeyW')
}
async function sea(){
 let held=''
 await key('KeyT')
 while(Date.now()-start<133000){
  const s=await sample()
  if(!s.ship||s.down||s.step!==stage||s.mode!=='nav')break
  const {nav}=await v.state(),own=nav.drawn,e=nav.enemies.find(o=>o.hp>0)
  if(!e||!own){await wait(110);continue}
  const d=range(own,e),rel=wrap(bearing(own,e)-own.yaw),error=rel-Math.sign(rel)*Math.PI/2
  const steer=Math.abs(error)>.14?(error>0?'KeyD':'KeyA'):''
  if(held!==steer){if(held)await keys.up(held);if(steer)await keys.down(steer);held=steer}
  if(Math.abs(error)<.48)await key(rel>0?'KeyE':'KeyQ',45)
  await key('KeyX',45)
  if(s.hull<95)await key('KeyR',45)
  if(!photo&&e.hp<130){await snap(id+'-fight');photo=true}
  if(Date.now()-start<1000||Math.floor((s.t-first.t)*4)%16===0)console.log('range',Math.round(d),'relative',rel.toFixed(2),'foe',e.hp)
  await wait(135)
 }
 if(held)await keys.up(held)
}
try{
 await v.until(s=>['play','nav'].includes(s.mode),45000)
 start=Date.now();first=await sample()
 console.log('start',first)
 await (n===4?sea():shore())
 const last=await sample()
 console.log('result',JSON.stringify({id,step:last.step,hp:first.hp-last.hp,low:minHP,hull:first.hull-last.hull,minHull,seconds:+(last.t-first.t).toFixed(1),wall:(Date.now()-start)/1000,errors:v.errors}))
 await snap(id+'-end')
 assert.deepEqual(v.errors,[])
 assert.equal(last.step,stage+1)
}finally{await v.close()}
