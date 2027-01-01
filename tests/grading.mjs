// The Grade at a height of one's own: set with a key, seen, changed, dug and
// filled to, and the same again with a controller. PAD=1 for the controller.
import assert from 'node:assert/strict'
import {fakePad,thumbs} from './gamepad.mjs'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const X=-21000,Z=383,viaPad=!!process.env.PAD
const v=await voyage(viaPad?'grading-pad':'grading',({p,w,ashore})=>{w.time=700;p.shipless=false;p.ship.active=false;p.district='';ashore(X,Z);p.tool='shovel';p.belt=['shovel','axe'];p.gear.shovel=true;p.goods.stone=0},{quality:'high',options:{god:true},width:1280,height:720,...(viaPad?{init:fakePad}:{})})
const {page}=v,words=()=>page.evaluate(()=>document.getElementById('prompt').innerText.replace(/\s+/g,' ')),level=()=>page.evaluate(()=>kw.gradeAt()),count=()=>page.evaluate(()=>[kw.earth.length,kw.earth.at(-1)?.level,kw.earth.at(-1)?.fill])
const until=async(f,why,t=6000)=>{for(const end=Date.now()+t;Date.now()<end;await wait(60))if(await f())return;await v.snap('fail');throw Error(why+' · '+await words())}
const pad=viaPad&&thumbs(page,v.snap),tap=async(key,button)=>{if(pad)await pad.press(button);else await page.keyboard.press(key);await wait(220)}
try{
 await v.face(.6,-.5);await wait(700);if(pad)await pad.press('B')
 for(let i=0;i<4&&!/Grade/.test(await words());i++)await tap('KeyR','Up')
 await until(async()=>/follows your feet/.test(await words()),'grade');await v.snap('1-feet');console.log(await words())
 await tap('KeyX','R3');await until(async()=>await level()!==undefined,'set');const at=await level()
 for(let i=0;i<5;i++)await tap('BracketRight','Right')
 assert.ok(Math.abs(await level()-at-.5)<.011,'raised by half a metre: '+at+' '+await level());await wait(300);await v.snap('2-above');console.log(await words());assert.match(await words(),/Fill 0\.\d m up/)
 const [n]=await count();if(pad){await pad.down('LT');await wait(1500);await pad.down('LT',0)}else{await page.mouse.down({button:'right'});await wait(1500);await page.mouse.up({button:'right'})}
 await until(async()=>(await count())[0]>n,'filled');const c=await count();assert.ok(c[2]&&Math.abs(c[1]-await level())<.011,JSON.stringify(c));await wait(500);await v.snap('3-filled');console.log(await words())
 for(let i=0;i<9;i++)await tap('BracketLeft','Left')
 await wait(300);assert.match(await words(),/Cut 0\.\d m down/);const [m]=await count();if(pad){await pad.down('RT');await wait(1200);await pad.down('RT',0)}else{await page.mouse.down();await wait(1200);await page.mouse.up()}
 await until(async()=>(await count())[0]>m,'cut');assert.ok(!(await count())[2]);await wait(500);await v.snap('4-cut');console.log(await words())
 await tap('KeyX','R3');assert.equal(await level(),undefined);assert.deepEqual(v.errors,[]);console.log('ok grading',viaPad?'with a controller':'with keys')
}finally{await v.close()}
