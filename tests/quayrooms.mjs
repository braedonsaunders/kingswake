// A morning in the room beside the gate, with keys and a mouse only.
// node tests/quayrooms.mjs oak   (or west veil cairn lamp tarn …)
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {hallOf,loads,weights,tilt,riddles,shop} from '../shared/quayRooms.js'
const id=process.argv[2]||'oak',h=hallOf(id),fail=m=>{throw Error(m)};let d,l
const v=await voyage('quay-'+id,({p,w,world,ashore})=>{
 w.time=+process.env.T||640;p.first={s:9};d=district(world.atlas,world.atlas.ports.find(k=>k.id===id));l=d.lots.find(l=>l.hall)
 const q=d.world(l.x,l.z+2.5);ashore(q.x,q.z,l.y,-d.yaw);p.places=['a','b','c'];if(h.kind==='boats')(w.province.halls??={})[id]={n:shop.planks-1,boats:0}
},{width:+process.env.W||1100,height:+process.env.H||660,quality:process.env.Q||'balanced'})
const {page}=v;page.setDefaultTimeout(5000)
const see=()=>v.state(),prompt=()=>page.evaluate(()=>document.getElementById('prompt').innerText),marks=async()=>(await see()).player.gold
const spot=(x,z)=>d.world(l.x+x,l.z+z)
// Look at something in the room, given in its own metres.
const at=async(x,y,z)=>{const q=(await see()).travel,t=spot(x,z),far=Math.hypot(t.x-q.x,t.z-q.z);await v.face(Math.atan2(t.x-q.x,q.z-t.z),Math.atan2(l.y+y-q.y-1.67,far));await wait(260)}
const go=(x,z,o)=>{const t=spot(x,z);return v.walk(t.x,t.z,{near:.35,t:9000,...o})}
const want=async re=>{const p=await prompt();if(!re.test(p))fail('wanted '+re+', got "'+p+'"')}
const q=l.hall
try{
 let s=await v.until(s=>s.mode==='play'&&s.hall?.id===id,40000);await wait(2500);await v.snap('door');const before=await marks()
 if(h.kind==='lake'){
  await go(0,1.25);await at(.2,.93,-.5);await wait(400);await want(/Mark it/);await v.snap('model');await v.key('KeyE',90);await wait(700);if(!(await see()).hall.marked)fail('no pin')
 }
 if(h.kind==='boats'){
  await go(q.bench.x-q.f*1.15,q.bench.z);await at(q.bench.x,.9,q.bench.z);await want(/plane/)
  for(let good=0,i=0;good<1&&i<12;i++){
   await v.key('KeyE',50);await page.waitForFunction(()=>JSON.parse(render_game_to_text()).hall.k>.86,null,{timeout:6000,polling:16});if(!i)await v.snap('plane');await v.key('KeyE',50);await wait(1100);s=await see();if((await marks())>before)break
  }
  await v.until(s=>s.player.gold>=before+shop.pay+shop.launch,9000);await at(q.boat.x,.7,q.boat.z);await wait(600);await v.snap('launched')
 }
 if(h.kind==='scales'){
  await go(0,1.15);const load=(await see()).hall.load,sum=[];for(let n=0;n<81;n++){const a=weights.map((_,i)=>[0,1,-1][Math.floor(n/3**i)%3]);if(!tilt(load,a))sum.push(a)}
  if(sum.length!==1)fail('ways to weigh '+load+': '+sum.length)
  for(let i=0;i<4;i++)for(let k=[0,1,-1].indexOf(sum[0][i]);k>0;k--){const p=await page.evaluate(i=>kw.halls.on.act.weights[i].o.position.toArray(),i);await at(p[0],p[1]+.05,p[2]);await want(/The (one|three|nine|twenty)/);await v.key('KeyE',90);await wait(1100)}
  await v.snap('weighed');await v.until(s=>s.player.gold>before,8000)
 }
 if(h.kind==='press'){
  await go(q.press.x,q.press.z+1.9);await at(q.press.x,1,q.press.z+.3);for(const [i,re] of [/Ink/,/run it in/,/Pull/,/Take/].entries()){await want(re);await v.key('KeyE',90);await wait(i===0?700:500);await v.snap('press'+i);await wait(1500)}
  await page.waitForSelector('#dialog.gazette');await v.snap('paper')
 }
 if(h.kind==='glass'){
  await go(0,.7);await at(0,1.15,-.8);await want(/Gather/);await v.key('KeyE',90);await wait(2100);await want(/Blow/);await v.key('KeyE',90)
  await page.waitForFunction(()=>JSON.parse(render_game_to_text()).hall.r>.1,null,{timeout:9000,polling:16});await v.snap('blow')
  await page.waitForFunction(()=>JSON.parse(render_game_to_text()).hall.r>.154,null,{timeout:9000,polling:16});await v.key('KeyE',40);await v.until(s=>s.player.gold>before,5000);await v.snap('float');await wait(3000)
 }
 if(h.kind==='finds'){
  await go(0,1.05);for(const i of [4,2]){const x=q.table.x+(i-4.5)*.35;await at(x,.9,q.table.z+.05);await want(/\w/);await v.key('KeyE',90);await wait(900);await v.snap('ask'+i);await page.evaluate(n=>[...document.querySelectorAll('.lr-choices button,.lr-say button,#dialog button,.lr button')].filter(b=>b.offsetParent)[n]?.click(),riddles[i].yes);await wait(1000);await v.snap('told'+i);await page.keyboard.press('Escape');await wait(500)}
  await v.until(s=>s.player.gold>before,4000)
 }
 // And a word with whoever keeps it.
 if(h.kind!=='press'){await go(q.keeper.x*.55,Math.min(q.keeper.z+2.4,1.9),{near:.6}).catch(()=>{});await at(q.keeper.x,1.4,q.keeper.z);await v.snap('keeper');console.log('keeper prompt:',await prompt());await v.key('KeyE',90);await wait(1100);await v.snap('talk')}
 if(v.errors.length)fail(v.errors[0]);console.log('ok',id,'marks',before,'to',await marks())
}catch(e){await v.snap('fail');console.log('FAIL',id,e.message.slice(0,300));process.exitCode=1}
await v.close()
