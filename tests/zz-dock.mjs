import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {loadAtlas} from '../server/atlas.js'
const A=loadAtlas(),id=process.env.PORT_ID||'elm',port=A.ports.find(p=>p.id===id),D=district(A.source||A,port),q=D.world(+(process.env.LX||30),+(process.env.LZ||190))
const v=await voyage('zzdock-'+id,({p,w})=>{w.time=560;p.first={s:3};p.travel=null;p.atYard=false;p.district='';Object.assign(p.ship,{active:true,hull:process.env.HULL||'liner',x:q.x,z:q.z,yaw:D.yaw??0,speed:3,sail:1,canvas:.4,anchor:false})},{width:1280,height:720})
const read=()=>v.page.evaluate(()=>{const g=window.kw,s=g.p.ship;return {x:+s.x.toFixed(1),z:+s.z.toFixed(1),v:+s.speed.toFixed(1),port:s.port,turnIn:s.turnIn,pass:!!s.passage,w:g.walker&&{x:+g.walker.x.toFixed(1),y:+g.walker.y.toFixed(1),z:+g.walker.z.toFixed(1),swim:!!g.walker.swim},note:[...document.querySelectorAll('#notes,.note,#toast,#messages')].map(e=>e.innerText).join('|').slice(0,160),prompt:document.getElementById('nv-prompt')?.innerText||document.getElementById('prompt')?.innerText}})
await wait(1500);console.log(await read());await v.snap('0')
await v.page.keyboard.press('f');let last=''
for(let i=1;i<=24;i++){await wait(2000);const r=await read(),l=D.local(r.x,r.z);const s=JSON.stringify({...r,lx:+l.x.toFixed(1),lz:+l.z.toFixed(1)});if(s!==last)console.log(i*2,s);last=s;if(i%4===0)await v.snap(String(i*2));if(r.w&&r.port)break}
await wait(1500);await v.snap('end');console.log('errors',v.errors.slice(0,3));await v.close()
