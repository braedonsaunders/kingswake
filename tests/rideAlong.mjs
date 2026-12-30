// Two in a buggy: one drives out past the sign of Jessop's Remounts, the other
// sits beside, reads the speed, and takes the reins when the driver gets off.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {vehicle} from '../shared/transport.js'
const at={x:-15192,z:1912}
const v=await voyage('ride-along',({world,p,w})=>{
 const q=world.add('iris','Iris'),y=world.atlas.height(at.x,at.z);w.time=700
 const o=vehicle(++w.serial,'buggy',p.id,{...at,y,yaw:Number(process.env.YAW||0)});w.province.vehicles={[o.id]:o}
 for(const [who,x] of [[p,1.9],[q,-1.9]]){if(who.first)who.first.s=9;who.travel={x:at.x+x,z:at.z,y,yaw:x>0?-Math.PI/2:Math.PI/2,pitch:-.1,steps:0};who.district='';who.tool='hands'}
 w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,q.id],asked:[]}]
},{quality:'high'})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}}),b=await ctx.newPage();b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'high',mute:true})})
const until=async(f,t=9000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f())return true;await wait(60)}return false}
const snap=(p,n)=>p.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:88}),seat=p=>p.evaluate(()=>{const q=window.kw?.walker;return q?.ride?q.passenger?'along':'driving':'foot'}),panel=()=>b.$eval('#ride-ui',e=>e.hidden?'':e.innerText.replace(/\s+/g,' '))
try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]');assert.ok(await until(()=>b.evaluate(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).mode==='play').catch(()=>false),60000));await wait(900)
 for(const p of [a,b])if(!await p.evaluate(()=>!!document.pointerLockElement))await p.mouse.click(640,300)
 await wait(300);await a.keyboard.press('KeyE');assert.ok(await until(async()=>await seat(a)==='driving'),'driving');await wait(400)
 await b.keyboard.press('KeyE');assert.ok(await until(async()=>await seat(b)==='along'),'along: '+await seat(b));await wait(700)
 const still=await panel();assert.match(still,/km\/h/i);assert.match(still,/Get off/i);assert.doesNotMatch(still,/reins/i);await snap(b,'1-along')
 await a.keyboard.down('KeyW');let fast=0
 for(let i=0;i<10;i++){await wait(420);fast=Math.max(fast,Number((await panel()).match(/(\d+) km\/h/i)?.[1]));await snap(b,'2-road-'+i)}
 await a.keyboard.up('KeyW');assert.ok(fast>8,'the passenger reads '+fast)
 await a.keyboard.press('KeyE');assert.ok(await until(async()=>await seat(a)==='foot',12000),'off');assert.ok(await until(async()=>/Take the reins/i.test(await panel()),4000),'offered: '+await panel());await snap(b,'3-free')
 await b.keyboard.press('KeyR');assert.ok(await until(async()=>await seat(b)==='driving'),'reins');await wait(500);await snap(b,'4-driving')
 assert.deepEqual(v.errors,[]);console.log('ok ride along, '+fast+' km/h')
}catch(e){await snap(a,'fail-a');await snap(b,'fail-b');throw e}finally{await v.close()}
