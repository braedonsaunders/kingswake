import {townSpot} from './townSpot.mjs'
// Two people agree to share, by the menu alone. node tests/clan.mjs
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {townAt} from '../shared/lakeside.js'
const spot=townSpot('west',-2.3,-23.7)
const v=await voyage('clan',({world,p,w})=>{
 const q=world.add('iris','Iris'),town=townAt(world.atlas,spot.x,spot.z),y=(x,z)=>town?.ground(x,z)??world.atlas.height(x,z);w.time=700
 world.add('oren','Oren')
 for(const [o,x,yaw] of [[p,0,Math.PI/2],[q,3.2,-Math.PI/2]]){if(o.first)o.first.s=9;o.travel={x:spot.x+x,z:spot.z,y:y(spot.x+x,spot.z),yaw,pitch:-.04,steps:0};o.district='west';o.tool='hands'}
 // A house of Rowan's, a long way from any town.
 w.province.builds.push({id:++w.serial,kind:'deck',x:spot.x+4000,z:spot.z+4000,y:1,r:0,owner:p.id,done:true,count:3,total:3,paid:{wood:3}})
},{width:1280,height:760})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}}),b=await ctx.newPage();b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
const st=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text())),until=async(f,t=9000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f().catch(()=>false))return true;await wait(60)}return false}
const snap=(p,n)=>p.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:92}),has=(p,t)=>until(()=>p.$eval('#dialog',(e,t)=>e.textContent.includes(t),t))
const menu=async p=>{for(let i=0;i<4&&(await st(p)).mode!=='dialog';i++){await p.keyboard.press('Escape');await wait(500)}assert.equal((await st(p)).mode,'dialog')}
try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]');assert.ok(await until(async()=>(await st(b)).mode==='play',60000));await wait(1200)
 await menu(a);await snap(a,'1-menu');await a.click('[data-do="clan"]');assert.ok(await has(a,'Oren'),'somebody away can be asked');await snap(a,'2-clan')
 await a.click('#dialog .cl-row:has-text("Iris") button');assert.ok(await has(a,'Invited by Rowan'));await snap(a,'3-invited');await wait(300);await snap(b,'4-told')
 await menu(b);await b.click('[data-do="clan"].action');assert.ok(await has(b,'invites you'));await snap(b,'5-answer');await b.click('[data-do^="clan-join"]')
 assert.ok(await has(b,'Leader'),'joined');await wait(300);await snap(b,'6-joined');assert.ok(await until(()=>a.$$eval('#dialog .cl-row',l=>l.some(e=>/Iris/.test(e.textContent)&&/On the lake/.test(e.textContent)&&/Make leader/.test(e.textContent)))),'both pages follow')
 await a.fill('#clan-name','The Otters');await a.click('#clan-form button');assert.ok(await has(b,'The Otters'),'renamed');await snap(a,'7-renamed')
 assert.ok(await b.evaluate(()=>window.kw?kw.p.kin?.length===1:true))
 await b.click('[data-do="back"]');assert.ok(await has(b,'Clan  ·  The Otters'));await snap(b,'8-menu')
 await b.click('[data-do="clan"]');await b.click('[data-do="clan-leave"]');assert.ok(await has(b,'Press again'));await b.click('[data-do="clan-leave"]');assert.ok(await until(()=>b.$eval('#dialog h2',e=>e.textContent==='Clan')),'left')
 assert.deepEqual(v.errors,[]);console.log('ok clan')
}catch(e){await snap(a,'fail-a');await snap(b,'fail-b');throw e}finally{await v.close()}
