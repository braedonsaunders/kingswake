// How long it is between the button going down and the screen showing that the
// ball struck somebody, with a server next door and with one 40 ms away.
import assert from 'node:assert/strict'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const v=await voyage('shot-delay',({world,p,w,ashore})=>{
 const c=byRoad.get('road-ash'),x=c.x-6,z=c.z+9
 ashore(x,z);p.travel.pitch=0
 for(const n of nearbyGrove(world.atlas.source,x,z,60))w.province.felled[n.id]=-1
 Object.assign(w.province.encounters[c.id],{cleared:true,spawned:true,looted:true})
 w.province.enemies.push({id:++w.serial,hp:9000,maxHp:9000,kind:'bandit',name:'Bandit',post:true,wild:true,index:0,group:c.id,x,z:z-11,y:world.atlas.height(x,z-11),angle:Math.PI,walk:0,next:0,wind:0,beat:0,alert:3})
 p.first={s:9};w.time=700
 Object.assign(p.gear,{repeater:true})
 p.belt=['repeater','musket','sword','axe','lantern']
 Object.assign(p.goods,{shot:60,powder:60});p.loaded={repeater:10}
},{width:1280,height:720,quality:'low'})
const median=a=>a.sort((p,q)=>p-q)[a.length>>1],out={}
try{
 const {page}=v
 await v.key('Digit1',140);await wait(700)
 await page.evaluate(()=>{
  const send=WebSocket.prototype.send
  WebSocket.prototype.send=function(packet){if(window.delay)setTimeout(()=>{if(this.readyState===1)send.call(this,packet)},window.delay);else send.call(this,packet)}
  window.seen=[];let value=kw.feedback
  Object.defineProperty(kw,'feedback',{configurable:true,get:()=>value,set(f){
   const s=window.seen.at(-1);value=f
   if(!s||!f||f.kind==='hurt')return
   s.shown??=performance.now()-s.at
   if(f.n!=null)s.counted??=performance.now()-s.at
  }})
  addEventListener('mousedown',()=>window.seen.push({at:performance.now()}),true)
 })
 const foe=await page.evaluate(()=>kw.w.province.enemies.map(e=>[e.x-kw.walker.x,e.z-kw.walker.z,e.hp]))
 assert.equal(foe.length,1,JSON.stringify(foe))
 for(const ms of [0,40]){
  await page.evaluate(ms=>{window.delay=ms;window.seen.length=0},ms)
  await page.waitForFunction(()=>kw.gun.left()>=9&&!kw.p.reload,null,{timeout:15000})
  for(let i=0;i<9;i++){
   await page.evaluate(()=>{kw.walker.yaw=0;kw.walker.pitch=-.08})
   await page.mouse.down();await wait(30);await page.mouse.up();await wait(640+13*i)
  }
  if(process.env.OUT_JPG)await page.screenshot({path:process.env.OUT_JPG,type:'jpeg'})
  if(process.env.SHOW)console.log(JSON.stringify(await page.evaluate(()=>({mode:kw.mode,tool:kw.p.tool,shots:kw.gun.shots,left:kw.gun.left(),q:kw.walker,foe:kw.w.province.enemies,sight:kw.gun.round?.sight}))))
  const seen=await page.evaluate(()=>window.seen),hit=seen.filter(s=>s.counted!=null)
  assert.ok(hit.length>=5,'too few hits '+JSON.stringify(seen))
  out[ms]={hits:hit.length,shown:median(hit.map(s=>s.shown)),worst:Math.max(...hit.map(s=>s.shown)),counted:median(hit.map(s=>s.counted)),worstCounted:Math.max(...hit.map(s=>s.counted))}
  await v.key('KeyR',80)
 }
 for(const k in out)console.log('server '+k+' ms away:',Object.entries(out[k]).map(([n,q])=>n+' '+(+q.toFixed(1))).join('  '))
 if(!process.env.BEFORE){
  for(const o of Object.values(out))assert.ok(o.shown<20&&o.worst<45,'a hit was shown late')
  assert.ok(out[0].worstCounted<60,'the server took its time')
 }
 assert.deepEqual(v.errors,[])
 console.log('ok shot delay')
}finally{await v.close()}
