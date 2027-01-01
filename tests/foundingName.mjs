// Lighting a founding fire raises no client error on either screen and shows the
// chosen town name to both the founder and a friend standing beside them.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'

const X=-18390,Z=2271
process.env.VITE_DIAG='1'
const v=await voyage('founding-name',({world,p,w})=>{
 const q=world.add('iris','Iris');w.time=600
 p.shipless=false;q.shipless=false;p.gold=40;q.gold=40
 Object.assign(p.goods,{wood:60,stone:40,ore:8,food:20})
 p.ship.active=false;q.ship.active=false
 p.travel={x:X,z:Z+7,y:world.atlas.height(X,Z+7),yaw:Math.PI,pitch:0,steps:0};p.district=''
 q.travel={x:X+3,z:Z+7,y:world.atlas.height(X+3,Z+7),yaw:Math.PI,pitch:0,steps:0};q.district=''
},{width:960,height:600,options:{god:true}})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:960,height:600}}),b=await ctx.newPage()
b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push('B:'+e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})

const banner=p=>p.evaluate(()=>({
 on:document.getElementById('landfall')?.classList.contains('on'),
 title:document.querySelector('#landfall h2')?.textContent||'',
 kind:document.querySelector('#landfall small')?.textContent||''
}))

try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 for(let i=0;i<150;i++){const m=await b.evaluate(()=>JSON.parse(window.render_game_to_text()).mode).catch(()=>'');if(m==='play')break;await wait(200)}
 await wait(800)
 // Founder lights the fire.
 await a.evaluate(([x,z])=>window.kwSend('expedition',{op:'plan',kind:'camp',x,z,r:0}),[X,Z])
 await a.waitForSelector('#hold-name',{timeout:8000})
 // Partner must not flash the wrong default name before the founder chooses.
 await wait(600)
 const earlyB=await banner(b)
 assert.notEqual(earlyB.kind,'You have founded a camp','partner got premature default banner')
 // Founder chooses a custom name.
 await a.fill('#hold-name','Pine Lantern')
 await a.keyboard.press('Enter')
 for(let i=0;i<40;i++){
  const ba=await banner(a),bb=await banner(b)
  if(ba.title==='Pine Lantern'&&bb.title==='Pine Lantern')break
  await wait(150)
 }
 const ba=await banner(a),bb=await banner(b)
 assert.equal(ba.title,'Pine Lantern');assert.equal(ba.on,true)
 assert.equal(bb.title,'Pine Lantern');assert.equal(bb.on,true)
 assert.deepEqual(v.errors,[])
 console.log('foundingName ok',ba,bb)
}finally{await v.close()}
