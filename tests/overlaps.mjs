// Two people, and the words that used to lie on top of each other: an invitation
// that stays in sight, the menu that answers it, and somebody down with a bow.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
const at={x:-15192,z:1912}
let lake
const v=await voyage('overlaps',({world,p,w})=>{
 lake=world
 const q=world.add('iris','Iris'),y=world.atlas.height(at.x,at.z);w.time=700
 for(const [who,x] of [[p,1.9],[q,-1.9]]){if(who.first)who.first.s=9;who.travel={x:at.x+x,z:at.z,y,yaw:x>0?-Math.PI/2:Math.PI/2,pitch:-.1,steps:0};who.district='';who.tool='hands'}
 w.clans=[]
},{quality:'high'})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}}),b=await ctx.newPage();b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'high',mute:true})})
const until=async(f,t=9000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f())return true;await wait(60)}return false}
const snap=(p,n)=>p.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:88})
const box=(p,s)=>p.$eval(s,e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return c.display==='none'||!r.height?null:{x:r.x,y:r.y,r:r.right,b:r.bottom,text:e.innerText}}).catch(()=>null)
const apart=(p,q)=>!p||!q||p.r<=q.x||q.r<=p.x||p.b<=q.y||q.b<=p.y
try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]');assert.ok(await until(()=>b.evaluate(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).mode==='play').catch(()=>false),60000));await wait(900)
 for(const p of [a,b])if(!await p.evaluate(()=>!!document.pointerLockElement))await p.mouse.click(640,300)
 const id=await b.evaluate(()=>window.kw.p.id)
 await a.evaluate(id=>window.kwSend('clan',{op:'invite',id}),id)
 assert.ok(await until(async()=>/invites you to/.test((await box(b,'#clan-ask'))?.text||''),5000),'the card')
 await wait(5000);await snap(b,'1-card');const card=await box(b,'#clan-ask');assert.ok(card,'still there')
 for(const s of ['#party','#exchange','#compass','#notices','#quest','#clock'])assert.ok(apart(card,await box(b,s)),'card on '+s)
 await b.keyboard.press('Escape');await wait(900);await snap(b,'2-menu');assert.equal(await box(b,'#clan-ask'),null)
 console.log('ok overlaps')
}catch(e){await snap(a,'fail-a');await snap(b,'fail-b');throw e}finally{await v.close()}
