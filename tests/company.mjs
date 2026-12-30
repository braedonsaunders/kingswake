import {townSpot} from './townSpot.mjs'
import {castOff} from './castOff.mjs'
// Two people on a quay: a message, a wave, a place pointed at, and all three
// again from the helm. node tests/company.mjs
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {townAt} from '../shared/lakeside.js'
const spot=townSpot('west',-2.3,-23.7)
const v=await voyage('company',({world,p,w,ashore})=>{
 const q=world.add('iris','Iris'),town=townAt(world.atlas,spot.x,spot.z),y=(x,z)=>town?.ground(x,z)??world.atlas.height(x,z);w.time=700
 for(const [o,x,yaw] of [[p,0,Math.PI/2],[q,4.2,-Math.PI/2]]){if(o.first)o.first.s=9;o.travel={x:spot.x+x,z:spot.z,y:y(spot.x+x,spot.z),yaw,pitch:-.04,steps:0};o.district='west';o.tool='hands'}
})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}}),b=await ctx.newPage();b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
const st=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text())),until=async(f,t=9000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f())return true;await wait(60)}return false}
const snap=(p,n)=>p.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:92}),lines=p=>p.$$eval('#company .lines p:not(.old)',l=>l.map(e=>e.textContent))
try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]');assert.ok(await until(async()=>(await st(b).catch(()=>({}))).mode==='play',60000));await wait(800)
 if(!await b.evaluate(()=>!!document.pointerLockElement))await b.mouse.click(640,300)
 // Stood still first: whoever has just arrived may still be finding their feet.
 await wait(600);let at=(await v.state()).travel;await until(async()=>{const was=at;await wait(300);at=(await v.state()).travel;return Math.hypot(at.x-was.x,at.z-was.z)<.002})
 await a.keyboard.press('Enter');await wait(150);await a.keyboard.type('wasd: meet me at the inn, <b>1</b>',{delay:12});await snap(a,'1-typing');await a.keyboard.press('Enter')
 assert.ok(await until(async()=>(await lines(b)).some(t=>t==='Rowan wasd: meet me at the inn, <b>1</b>')),'heard');await wait(250);await snap(b,'2-heard')
 // A passer-by on the quay may nudge whoever stands there. Typing would walk every time, a nudge does not.
 const strayed=async()=>{const now=(await v.state()).travel;return Math.hypot(now.x-at.x,now.z-at.z)}
 let far=await strayed()
 for(let n=0;n<3&&far>=.05;n++){at=(await v.state()).travel;await a.keyboard.press('Enter');await wait(150);await a.keyboard.type('wwww aaaa ssss dddd',{delay:12});await wait(150);far=await strayed();await a.keyboard.press('Escape');await wait(900)}
 assert.ok(far<.05,'typing does not walk '+far);assert.equal((await v.state()).mode,'play')
 // Escape shuts the line and not the game.
 await a.keyboard.press('Enter');await a.keyboard.type('never mind');await a.keyboard.press('Escape');await wait(400);assert.equal((await v.state()).mode,'play','no menu');assert.ok(await a.$eval('#company form',e=>e.hidden))
 if(!await a.evaluate(()=>!!document.pointerLockElement))await a.mouse.click(720,400);await wait(300)
 await a.keyboard.press('KeyZ');await wait(200);await snap(a,'3-signs');await a.keyboard.press('Digit1');await wait(700);await snap(b,'4-wave-a');await wait(350);await snap(b,'4-wave-b')
 assert.ok(await until(async()=>(await lines(b)).some(t=>t==='Rowan waves')));await wait(3600)
 for(const [n,k] of [[2,'cheer'],[3,'clap'],[4,'dance']]){await a.keyboard.press('KeyZ');await wait(120);await a.keyboard.press('Digit'+n);await wait(1500);await snap(b,'5-'+k);await wait(k==='dance'?300:3000)}
 await a.keyboard.press('Escape');await wait(300);if((await v.state()).mode!=='play'){await a.keyboard.press('Escape');await wait(400)}
 await v.look(1.2,-.1);await a.keyboard.press('Period');assert.ok(await until(()=>b.$eval('#pointers',e=>e.textContent.includes('Rowan'))),'pointer');await wait(700);await snap(a,'6-point');await snap(b,'6-pointed')
 assert.ok(await b.$('#heading .ping'));await a.keyboard.press('Period');assert.ok(await until(()=>b.$eval('#pointers',e=>!e.children.length),4000),'taken away')
 // The same from the helm.
 await b.keyboard.press('KeyN');await until(async()=>(await st(b)).mode==='nav');await wait(1200);await b.click('#depart, [data-nav="depart"]');await castOff(b);assert.ok(await until(async()=>(await st(b)).nav?.page==='helm',15000));await wait(2500)
 await b.mouse.click(640,300,{button:'middle'});await wait(500);await snap(b,'7-helm-point')
 await b.keyboard.press('Enter');await wait(100);await b.keyboard.type('sailing now',{delay:10});await snap(b,'8-helm-typing');await b.keyboard.press('Enter');assert.ok(await until(async()=>(await lines(a)).some(t=>t==='Iris sailing now')))
 await b.keyboard.press('KeyM');await wait(1500);await b.mouse.click(500,330,{button:'right'});await wait(500);await snap(b,'9-chart');assert.ok(await until(()=>a.$eval('#pointers',e=>e.textContent.includes('Iris'))),'from the chart')
 assert.deepEqual(v.errors,[]);console.log('ok company')
}catch(e){await snap(a,'fail-a');await snap(b,'fail-b');throw e}finally{await v.close()}
