// A fight on the lake with keys and mouse: the chase, the burst, the sight, a broadside.
//  OUT=dir HULL=swift node tests/battle.mjs
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {bearing,offset,range,wrap,vessel,specs} from '../shared/navy.js'
const hull=process.env.HULL||'swift'
const v=await voyage(process.env.NAME||'battle',({p,w,world})=>{
 const s=p.ship;p.first={s:9};p.travel=null;p.atYard=false;w.time=+process.env.CLOCK||820
 Object.assign(s,{hull,rev:1,active:true,anchor:false,sail:3,canvas:1,x:-14000,z:-2200,yaw:1.6,speed:12,grace:1e9,ambush:1e9,total:0,hp:specs({...s,hull}).hp,crew:specs({...s,hull}).hands,mag:{chain:4,grape:4,hot:3}})
},{quality:process.env.QUALITY||'balanced',dpr:+process.env.DPR||1})
const {page}=v,nav=async()=>(await v.state()).nav
// The mouse is held by the page, so it moves by what it is pushed.
const push=(x,y)=>page.evaluate(([x,y])=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:x,movementY:y,buttons:2,bubbles:true})),[x,y])
const turnTo=async yaw=>{for(let i=0;i<30;i++){const n=await nav(),d=wrap(yaw-n.viewYaw);if(Math.abs(d)<.02)return;await push(Math.max(-220,Math.min(220,Math.round(d/.0021))),0);await wait(50)}}
try{
 await wait(2500);await v.snap('0-chase');let n=await nav();console.log('cruise',n.ship.speed.toFixed(1),'locked',await page.evaluate(()=>!!document.pointerLockElement))
 await page.keyboard.down('ShiftLeft');await wait(2600);n=await nav();console.log('burst',n.ship.speed.toFixed(1),n.ship.burst,n.ship.breath.toFixed(2));await v.snap('1-burst');await push(-520,-40);await wait(300);await v.snap('1-side');await page.keyboard.up('ShiftLeft')
 // How long until she answers: frames from the key to the hull moving on the glass.
 const answer=await page.evaluate(async()=>{const yaw=()=>JSON.parse(render_game_to_text()).nav.drawn.yaw,frame=()=>new Promise(r=>requestAnimationFrame(r));for(let i=0;i<40;i++)await frame();const y0=yaw(),t=performance.now();window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD',bubbles:true}));let k=0;while(Math.abs(yaw()-y0)<.004&&k++<240)await frame();const ms=performance.now()-t;return ms})
 console.log('helm answers in',answer.toFixed(0),'ms');await wait(1500);await v.snap('2-turn');await page.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyD',bubbles:true})))
 if(process.env.ONLY==='sail'){await v.close();process.exit()}
 await v.key('KeyI');await wait(900);n=await nav();assert.ok(n.enemies.length,'nobody came')
 let hits=0,shots=0;const foe=()=>nav().then(n=>({n,e:n.enemies.find(e=>e.hp>0)}))
 for(let round=0;round<+(process.env.ROUNDS||5);round++){
  // Lay her broadside on, then look over the rail.
  let q;for(let i=0;i<26;i++){q=await foe();if(!q.e)break;const rel=wrap(bearing(q.n.drawn,q.e)-q.n.drawn.yaw),far=range(q.n.drawn,q.e),want=far>170?0:Math.sign(rel)*(Math.PI/2-(far>110?.35:0)),e=rel-want;await page.keyboard[e>.12?'down':'up']('KeyD');await page.keyboard[e<-.12?'down':'up']('KeyA');if(Math.abs(e)<.3&&far<200)break;await wait(180)}
  await page.keyboard.up('KeyD');await page.keyboard.up('KeyA');if(!q?.e)break
  await turnTo(bearing(q.n.drawn,q.e));await page.mouse.down({button:'right'});await wait(650);await v.snap('3-aim'+round)
  n=await nav();console.log('aim',JSON.stringify(n.aim),'range',range(n.drawn,q.e).toFixed(0))
  const hp=q.e.hp;await page.mouse.down();await wait(90);await page.mouse.up();await wait(260);await v.snap('4-fire'+round);await wait(1100);await v.snap('5-fall'+round);await wait(700)
  const after=(await nav()).enemies.find(e=>e.id===q.e.id);shots++;if(!after||after.hp<hp)hits++;console.log('foe',hp,'→',after?.hp??'gone');await page.mouse.up({button:'right'});await wait(500)
 }
 console.log('volleys',shots,'told',hits)
 assert.deepEqual(v.errors,[]);assert.ok(hits>0);console.log('ok battle')
}catch(e){await v.snap('failed');console.log((await v.state()).nav);throw e}finally{await v.close()}
