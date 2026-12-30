// A deep hole and the Grade at a set height: filled from the rim with one
// stroke, and from its bottom, where whoever stands there goes up with it.
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const X=-21000,Z=383;let H=0
const v=await voyage('deep-grade',({p,w,ashore,world})=>{
 w.time=700;p.first={s:9};p.ship.active=false;p.district='';H=Math.round(world.atlas.height(X,Z)*100)/100
 for(let y=H;y>H-1.7;y-=.8)for(let a=-1.8;a<2;a+=1.2)for(let b=-1.8;b<2;b+=1.2){const e={x:X+a,y,z:Z+b,r:1.45};world.earth.push(e);world.atlas.apply(e)}
 ashore(X,Z+4.6);p.tool='shovel';p.belt=['shovel','axe'];p.gear.shovel=true;p.goods.stone=0
},{quality:'high',options:{god:true},width:1280,height:720})
const {page}=v,words=()=>page.evaluate(()=>document.getElementById('prompt').innerText.replace(/\s+/g,' ')),count=()=>page.evaluate(()=>kw.earth.length),feet=()=>page.evaluate(()=>kw.walker.y),ground=(x,z)=>page.evaluate(([x,z])=>kw.chart?.height(x,z)??null,[x,z])
const until=async(f,why,t=9000)=>{for(const end=Date.now()+t;Date.now()<end;await wait(60))if(await f())return;await v.snap('fail');throw Error(why+' · '+await words()+' · '+JSON.stringify(await page.evaluate(()=>[kw.walker.x,kw.walker.y,kw.walker.z,kw.p.travel?.y,kw.gradeAt(),kw.digAt])))}
const hold=async(button,ms)=>{await page.mouse.down({button});await wait(ms);await page.mouse.up({button})}
try{
 await v.face(0,-.3);await wait(900);for(let i=0;i<4&&!/Grade/.test(await words());i++){await v.key('KeyR');await wait(220)}
 await v.key('KeyX');{const n=await count();await until(()=>page.evaluate(()=>kw.gradeAt()!==undefined),'set');await wait(600);assert.equal(await count(),n,'setting the height digs nothing')};const at=await page.evaluate(()=>kw.gradeAt())
 await v.snap('1-hole');console.log(await words());assert.match(await words(),/Fill [2-5]\.\d m up/)
 const n=await count();await hold('right',120);await until(async()=>await count()>n,'one stroke');await wait(450);await v.snap('2-one-stroke');console.log(await words())
 // Into the hole, and out of it again by filling.
 await page.evaluate(()=>kwSend('soar',{op:'up'}));await wait(200);await page.evaluate(([x,z])=>kwSend('soar',{op:'land',x,z,yaw:0}),[X+1.2,Z-1.3]);await wait(1200)
 const low=await feet();assert.ok(low<at-1.6,'down in it: '+(low-at));await v.face(0,-1.25);for(let i=0;i<8;i++)await v.look(0,-1.25);await v.snap('3-inside');console.log(await words())
 await page.mouse.down({button:'right'});await until(async()=>await feet()>at-.06,'up with the ground',14000);await page.mouse.up({button:'right'});await wait(400)
 console.log('from',(low-at).toFixed(2),'to',(await feet()-at).toFixed(2));await v.face(0,-.5);await v.snap('4-out');assert.deepEqual(v.errors,[]);console.log('ok deep grade')
}finally{await v.close()}
