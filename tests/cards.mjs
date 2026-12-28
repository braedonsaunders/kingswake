// Three Waters in a browser: walk into an inn, sit down, play whole games with mouse and keys.
import {skipOpening} from './skipOpening.mjs'
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {townAt} from '../shared/lakeside.js'
import {seatOf} from '../shared/rivals.js'
import {cards} from '../shared/cards.js'

const only=process.argv.slice(2),port=process.env.PORT_ID||'west'
let inn
const outside=({world,ashore,p,w})=>{
 const q=world.atlas.ports.find(a=>a.id===port),town=townAt(world.atlas,q.landX,q.landZ),lot=town.lots.find(l=>l.room),s=seatOf(town)
 const at=(x,z)=>town.world(x,z)
 inn={door:at(lot.x,lot.z+lot.d/2+.2),in:at(lot.x+.2,lot.z+lot.d/2-1.5),aisle:at(lot.x+.2,s.z-.72),chair:at(s.x+1.25,s.z-.76),man:at(s.x,s.z)}
 const o=at(lot.x,lot.z+lot.d/2+4)
 ashore(o.x,o.z,lot.y+.1);p.district=port;w.time=1500
}
const game=v=>v.page.evaluate(()=>JSON.parse(window.render_game_to_text()).cards)
async function sit(v){
 await wait(3500);await v.snap('1-door')
 for(const k of ['door','in','aisle','chair'])await v.walk(inn[k].x,inn[k].z,{near:.45})
 const q=(await v.state()).travel;await v.face(Math.atan2(inn.man.x-q.x,q.z-inn.man.z),-.12);await wait(900);await v.snap('2-rival')
 await v.until(s=>/Sit down|Three Waters/.test(s.prompt));await v.key('KeyE');await wait(1300);await v.snap('3-lobby')
}
// Plays by dragging, by clicking or by keys, whichever turn it is.
async function play(v,name){
 const {page}=v;let turns=0,seen=new Set()
 for(let i=0;i<420;i++){
  const s=await game(v)
  if(!s)throw Error('the table went away')
  if(s.over){await wait(1500);await v.snap(name+'-end');return s.over}
  if(s.busy||!s.turn||!s.moves.length){await wait(160);continue}
  const best=s.moves.map(m=>[...m,(cards[m[2]].w||0)+Math.random()*2]).sort((a,b)=>b[3]-a[3])[0],[u,w]=best
  const lead=[0,1,2].filter(w=>s.totals[0][w]>s.totals[1][w]).length
  if(s.hand.length<5&&lead>=2&&turns>5&&Math.random()<.5){await page.click('[data-c=enough]');await wait(500);continue}
  const card=page.locator(`.tc.hand[data-u="${u}"]`),b=await card.boundingBox(),water=await page.locator('.water.w'+w).boundingBox()
  const from=[b.x+b.width*.3,b.y+b.height*.35],to=[water.x+water.width/2,water.y+water.height*.62]
  if(turns%3===0){await page.mouse.move(...from);await page.mouse.down();await page.mouse.move((from[0]+to[0])/2,(from[1]+to[1])/2,{steps:5});if(turns===0)await v.snap(name+'-drag');await page.mouse.move(...to,{steps:5});await page.mouse.up()}
  else if(turns%3===1){await page.mouse.click(...from);await wait(200);if(turns===1)await v.snap(name+'-picked');await page.mouse.click(...to)}
  else{for(let k=0;k<12&&(await page.evaluate(()=>document.querySelector('.tc.picked')?.dataset.u))!==String(u);k++){await v.key('ArrowRight');await wait(60)}await v.key('Digit'+(w+1))}
  turns++;await wait(900)
  if(turns%4===3||turns<3)await v.snap(name+'-turn'+turns)
  const day=(await game(v))?.day;if(day&&!seen.has(day)){seen.add(day);await v.snap(name+'-day'+day)}
 }
 throw Error('the game never ended')
}
const runs={
 async inn(){
  const v=await voyage('cards',outside),{page}=v
  try{
   await sit(v)
   await page.click('[data-c=rules]');await wait(500);await v.snap('4-rules');await v.key('Escape');await wait(300)
   await page.click('[data-c=deck]');await wait(700);await page.hover('[data-card=moose]');await wait(400);await v.snap('5-deck');await v.key('Escape');await wait(300)
   await page.click('[data-c=deal]');await wait(900);await v.snap('6-deal');await wait(2600);await v.snap('7-dealt')
   const over=await play(v,'8');console.log(over)
   await page.click('#ct-end [data-c=close]');await v.until(s=>s.mode==='play')
   await v.key('KeyJ');await page.click('[data-lb="tab/cards"]');await wait(700);await v.snap('9-book')
   assert.deepEqual(v.errors,[])
  }catch(e){await v.snap('failed');throw e}finally{await v.close()}
 },
 // Two people on the same lake: one asks out of the Lake Book, the other presses Y.
 async friends(){
  const v=await voyage('cards-two',outside),{page}=v
  const other=await page.context().browser().newPage({viewport:{width:1100,height:700}}),u={...v,page:other}
  other.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push('two '+e.message))
  u.state=()=>other.evaluate(()=>JSON.parse(window.render_game_to_text()))
  u.snap=n=>other.screenshot({path:v.out+'/'+n+'.jpg',quality:92})
  u.key=async(k,ms=60)=>{await other.keyboard.down(k);await wait(ms);await other.keyboard.up(k)}
  try{
   await other.addInitScript(()=>{localStorage.kwName??='';localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
   await other.goto(new URL('/',page.url()).href);await other.fill('#pass','red canoe');await other.fill('#name','Jory');await other.click('#start-btn')
   for(let i=0;i<300;i++){const s=await u.state();if(s.mode==='play'||s.mode==='nav')break;await wait(200)}
   await wait(2500)
   await skipOpening(other)
   await page.bringToFront();await v.key('KeyJ');await page.click('[data-lb="tab/cards"]');await wait(500);await v.snap('1-ask')
   await page.click('[data-lb^="ask/"]');await wait(900)
   await other.bringToFront();await u.snap('2-asked');await u.key('KeyY')
   for(let i=0;i<60&&!(await game(u));i++)await wait(150)
   let over
   for(let turn=0;turn<90&&!over;turn++)for(const [n,q] of [['a',v],['b',u]]){
    await q.page.bringToFront()
    const s=await game(q);if(s?.over){over=s.over;break}
    if(!s||s.busy||!s.turn||!s.moves.length){await wait(250);continue}
    const [id,w]=s.moves[Math.floor(Math.random()*s.moves.length)]
    if(s.hand.length<5&&Math.random()<.35){await q.page.click('[data-c=enough]');await wait(700);continue}
    const b=await q.page.locator(`.tc.hand[data-u="${id}"]`).boundingBox(),c=await q.page.locator('.water.w'+w).boundingBox()
    await q.page.mouse.click(b.x+b.width*.3,b.y+b.height*.35);await wait(150);await q.page.mouse.click(c.x+c.width/2,c.y+c.height*.62);await wait(900)
    if(turn===8||turn===9)await q.snap('3-'+n)
   }
   console.log(over);assert.ok(over);await wait(2500)
   await page.bringToFront();await wait(900);await v.snap('4-end-a');await other.bringToFront();await wait(900);await u.snap('4-end-b')
   assert.deepEqual(v.errors,[])
  }catch(e){await v.snap('failed-a');await u.snap('failed-b');throw e}finally{await v.close()}
 }
}
for(const [name,run] of Object.entries(runs))if(!only.length||only.includes(name)){await run();console.log('ok',name)}
