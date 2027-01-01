// One player lies at anchor. The clan friend in the water beside her climbs up with one press.
// MOORED=1: she lies at the Still Water pier instead, and the friend walks up the plank.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {offset,specs} from '../shared/navy.js'
import {pullUp} from '../server/navy.js'
import {gangway} from '../shared/gangway.js'
process.env.VITE_DIAG='1'
const pier=!!process.env.MOORED
const limit=setTimeout(()=>process.emit('SIGALRM'),180000).unref()
const v=await voyage(pier?'climb-pier':'climb-aboard',({world,p,w})=>{
 const q=world.add('iris','Iris');w.time=900;p.shipless=false;q.first={s:pier?9:0}
 if(pier){
  // Two owners at adjacent slips. Looking straight at the captain from
  // the foot of the plank must offer boarding, even within trading range.
  const port=world.atlas.ports.find(o=>o.id==='west')
  for(const o of [p,q]){pullUp(world,o.ship,port);o.travel=null;world.action(o,{type:'expedition',op:'land',port:'west'})}
  const g=gangway(world.atlas,w.province,p.ship),to=g.foot||g.distant
  p.travel={...p.travel,...g.deck,aboard:true};q.travel={x:to.x,z:to.z,y:to.y,yaw:Math.atan2(g.deck.x-to.x,to.z-g.deck.z),pitch:0,steps:0}
 }else{
  Object.assign(p.ship,{active:true,anchor:true,sail:0,canvas:0,x:-17000,z:1500,yaw:.6,speed:0,grace:1e9,ambush:1e9,total:0});p.travel=null;p.district=''
  const at=offset(p.ship,specs(p.ship).B/2+1.9,1);q.travel={x:at.x,z:at.z,y:-.55,yaw:.6-Math.PI/2,pitch:.2,steps:0,swim:true,depth:0};q.district=''
 }
 w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,q.id],asked:[]}]
},{quality:'high'})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}}),b=await ctx.newPage();b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'high',mute:true})})
const until=async(f,t=9000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f())return true;await wait(60)}return false}
const snap=(p,n)=>p.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:88})
const me=p=>p.evaluate(()=>{const g=window.kw;return {mode:g.mode,ship:g.p.ship.id,own:g.p.id,mate:g.p.mate,travel:!!g.p.travel,aboard:!!g.walker?.aboard,prompt:document.getElementById('prompt')?.textContent}})
try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]');assert.ok(await until(()=>b.evaluate(()=>window.render_game_to_text&&['play','nav'].includes(JSON.parse(window.render_game_to_text()).mode)).catch(()=>false),60000));await wait(900)
 if(!await b.evaluate(()=>!!document.pointerLockElement))await b.mouse.click(640,300)
 assert.ok(await until(async()=>/aboard Rowan/i.test((await me(b)).prompt||''),8000),'the prompt: '+JSON.stringify(await me(b)));await snap(b,'1-prompt')
 if(pier)assert.match((await me(b)).prompt,/Go aboard Rowan/)
 const t=Date.now();await b.keyboard.press('KeyE')
 assert.ok(await until(async()=>{const s=await me(b);return s.ship!==s.own&&(pier?s.aboard:s.mode==='nav'&&!s.travel)},12000),'aboard: '+JSON.stringify(await me(b)));console.log('aboard after',Date.now()-t,'ms');await wait(1800);await snap(b,'2-aboard');await snap(a,'3-owner')
 // And she walks about on it without falling through.
 await b.keyboard.down('KeyW');await wait(700);await b.keyboard.up('KeyW');await wait(500);const s=await me(b);assert.ok(s.ship!==s.own&&(pier?s.aboard:!s.travel),JSON.stringify(s));await snap(b,'4-walked')
 assert.deepEqual(v.errors,[]);console.log('ok climb aboard',pier?'at the pier':'from the water')
}catch(e){await snap(a,'fail-a');await snap(b,'fail-b');throw e}finally{clearTimeout(limit);await ctx.close().finally(v.close)}
