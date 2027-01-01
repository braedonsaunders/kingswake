// Two real clients in a fresh game. Walk the ice and use the ordinary
// conversation and interact keys. Only the camera bearing is set directly.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {testLake,steady,pulse,known,wait} from './harness.mjs'
import {looked} from './skipOpening.mjs'
import {pegs,pegSide} from '../shared/lastHaul.js'
const browser=await chromium.launch({channel:'chrome',args:steady})
const {url,close}=await testLake(browser)
const errors=[],pages=[],out=process.env.OUT||'output'
async function enter(name){
 const p=await browser.newPage({viewport:{width:1600,height:900}})
 pages.push(p)
 p.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message)){errors.push(e.message);console.log(e.stack.slice(0,250))}})
 p.on('console',m=>{if(m.type()==='error'&&!/vite|24678|404/.test(m.text()))console.log(m.text().slice(0,185))})
 await p.addInitScript(pulse)
 await p.addInitScript(()=>localStorage.kwOptions=JSON.stringify({quality:'high',mute:true}))
 await known(p,url,name)
 return p
}
async function ready(p,id){
 await p.goto(url+'?game='+id)
 await p.waitForFunction(()=>window.kw?.walker&&document.querySelector('#loading')?.hidden,{},{timeout:80000})
 await p.waitForFunction(()=>document.querySelector('#dialog.mirror .mr')||kw.mode==='play')
 if(await p.locator('#dialog.mirror .mr').count())await looked(p)
 await p.waitForFunction(()=>kw.mode==='play')
 if(!await p.evaluate(()=>!!document.pointerLockElement))await p.mouse.click(800,450)
}
const read=p=>p.evaluate(()=>{
 const {w,p,walker:q,mode}=kw
 return {s:w.province.encounters.lasthaul,t:w.time,id:p.id,x:q.x+30331,z:q.z-13942,mode,gift:p.gifts?.lifeline,prompt:document.querySelector('#prompt')?.innerText}
})
const snap=(p,id)=>p.screenshot({path:out+'/'+id+'.jpg',quality:92})
async function walk(p,x,z){
 const limit=Date.now()+12000
 await p.keyboard.down('w')
 try{
  while(Date.now()<limit){
   const d=await p.evaluate(([x,z])=>{
    const q=kw.walker,dx=x-30331-q.x,dz=z+13942-q.z
    q.yaw=Math.atan2(dx,-dz);q.pitch=-.23
    return Math.hypot(dx,dz)
   },[x,z])
   if(d<.84)return
   await wait(36)
  }
  throw Error('Walk stalled '+JSON.stringify(await read(p)))
 }finally{await p.keyboard.up('w');await wait(245)}
}
async function join(p,x){
 await walk(p,x,1.68)
 await p.evaluate(()=>{const q=kw.walker;q.yaw=Math.atan2(-30331-q.x,q.z-13942);q.pitch=-.08})
 await p.keyboard.press('e')
 for(const word of ['How many hands','Show me','take the end'])
  await p.locator('[data-say]:visible').filter({hasText:word}).first().click({timeout:4000})
 await p.waitForFunction(()=>kw.w.province.encounters.lasthaul?.hands.includes(kw.p.id),null,{timeout:4500})
}
try{
 const [a,b]=await Promise.all([enter('Rowan'),enter('Iris')])
 const {id}=await (await a.request.post(url+'games',{data:{op:'create',name:'Three hands',point:'lasthaul',public:true}})).json()
 assert.ok(id)
 await ready(a,id);await ready(b,id)
 console.log('On the sheet',await read(a),await read(b))
 await join(a,-.85);await join(b,.85)
 await walk(a,0,4.12)
 const start=(await read(a)).t
 let at=-1,seen=false
 for(let i=0;i<1400;i++){
  const {s,t,gift}=await read(a)
  if(gift)break
  if(s.turn>=3&&!s.hitched&&at!==pegSide(s)){
   at=pegSide(s)
   await walk(b,pegs[at].x+30331,7)
   await b.evaluate(()=>{kw.walker.yaw=kw.walker.x< -30331?1.22:-1.22})
   continue
  }
  const age=t-s.pull
  if(!s.paid&&age>=-1.65&&age<.19)await a.keyboard.press('e')
  else if(s.paid&&s.turn>=3&&!s.hitched)await b.keyboard.press('e')
  else if(s.paid&&age>.92){
   if(s.turn===4&&!seen){await snap(b,'hitch');seen=true}
   console.log('Pull',s.turn,s.paid,s.hitched)
   await a.keyboard.press('e')
  }
  await wait(100)
 }
 await wait(480)
 const one=await read(a),two=await read(b)
 console.log('Ashore',one,two,'seconds',one.t-start,errors)
 assert.ok(one.gift&&two.gift)
 assert.equal(one.s.hitched,two.id)
 assert.ok(seen)
 assert.deepEqual(errors,[])
 await snap(a,'home')
}catch(e){
 for(const [i,p] of pages.entries()){
  console.log('Stopped',await read(p).catch(()=>null),await p.evaluate(()=>document.body.innerText.slice(-480)).catch(()=>null))
  await snap(p,'stop'+i).catch(()=>{})
 }
 throw e
}finally{await close()}
