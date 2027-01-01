// One person takes on a side quest; the friend beside them is asked, and joins with one press.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {allJobs,resolvePerson} from '../shared/jobs.js'
import '../shared/settle/index.js'
const job=allJobs().find(j=>j.id==='west-arm-ferry.tallow-sheaves'),g=resolvePerson(job.giver,job._place,900)
const v=await voyage('quest-together',({world,p,w})=>{
 const q=world.add('iris','Iris');w.time=900
 for(const [who,x] of [[p,2],[q,4.5]]){who.shipless=false;who.travel={x:g.x+x,z:g.z+1,y:world.atlas.height(g.x+x,g.z+1),yaw:x>3?-Math.PI/2:Math.PI/2,pitch:-.05,steps:0};who.district='';who.tool='hands'}
 w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,q.id],asked:[]}]
},{quality:'high'})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}}),b=await ctx.newPage();b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'high',mute:true})})
const until=async(f,t=9000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f())return true;await wait(60)}return false}
const snap=(p,n)=>p.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:88}),open=p=>p.evaluate(()=>JSON.stringify(window.kw.p.jobs?.open||{}))
try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]');assert.ok(await until(()=>b.evaluate(()=>window.render_game_to_text&&document.getElementById('loading').hidden&&JSON.parse(window.render_game_to_text()).mode==='play').catch(()=>false),60000));await wait(900)
 for(const p of [a,b])if(!await p.evaluate(()=>!!document.pointerLockElement))await p.mouse.click(640,300)
 await a.evaluate(id=>window.kwSend('job',{id,op:'accept',rev:window.kw.p.jobs?.rev||0}),job.id)
 assert.ok(await until(async()=>(await open(a)).includes(job.id)),'accepted');await wait(1300);await snap(b,'1-offer')
 const said=await b.evaluate(()=>document.body.innerText);assert.ok(said.toLowerCase().includes(job.title.toLowerCase()))
 assert.ok(await until(()=>b.evaluate(()=>/Join Rowan/i.test(document.body.innerText)),6000),'the prompt');await snap(b,'2-prompt')
 await b.keyboard.press('KeyE');assert.ok(await until(async()=>(await open(b)).includes(job.id)),'joined');await wait(900);await snap(b,'3-joined')
 assert.deepEqual(v.errors,[]);console.log('ok quest together')
}catch(e){await snap(a,'fail-a');await snap(b,'fail-b');throw e}finally{await ctx.close();await v.close()}
