// The pages of a story that are done with the hands, with keys and a mouse only.
// PART=drum6|drum7|words|brick|bowl|glass|slag node tests/handiwork.mjs
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {byRoad} from '../shared/marches.js'
import {quests} from '../shared/quests.js'
process.env.VITE_DIAG='1'
const part=process.env.PART||'drum6',{atan2,hypot,sin,cos}=Math
const [id,page,path,tool,time]={drum6:['thorn','stroke',[0]],drum7:['thorn','stroke',[0]],words:['cairn','guess',[0]],brick:['kiln','sample',[0]],bowl:['bowls','sink',[0,0],'lantern'],glass:['lamp','lens',[0],'hands'],slag:['ash','forge',[0],'pick']}[part]
const at=quests[id].pages[page].at,[port,role]=at.split('.')
const v=await voyage('hands-'+part,({world,p,w,ashore})=>{
 w.time=+(process.env.T||700);p.first={s:9};p.quests={rev:3,track:id,open:{[id]:{path,base:{logging:-1,mining:-1,landed:-1,released:-1}}},done:{},stays:[]};p.tool=tool||'hands';p.gear={...p.gear,sheathed:!tool};
 const town=district(world.atlas,world.atlas.ports.find(q=>q.id===port))
 if(role==='road'){const c=byRoad.get('road-'+port);(w.province.encounters??={})['road-'+port]={spawned:true,discovered:true,cleared:true,looted:true};w.province.enemies=(w.province.enemies||[]).filter(e=>e.group!=='road-'+port);const a=atan2(town.port.x-c.x,town.port.z-c.z);ashore(c.x+5*sin(a),c.z+5*cos(a));p.district='';return}
 if(role==='inn'){const l=town.lots.find(l=>l.room),q=town.world(l.x,l.z+l.d/2-1.4);ashore(q.x,q.z,l.y);return}
 if(role==='pier'){const s=town.local(town.spawn.x,town.spawn.z),q=town.world(s.x+.4,s.z+1.6);ashore(q.x,q.z,town.spawn.y);return}
 const n=town.npc.find(n=>n.role===role);ashore(n.x+3.2*sin(n.yaw),n.z-3.2*cos(n.yaw),n.y)
p.district=port
},{quality:process.env.Q||'high',options:{god:true},width:1280,height:720})
const {page:tab}=v,state=()=>tab.evaluate(()=>window.kw.handiwork.state()),spots=()=>tab.evaluate(()=>window.kw.handiwork.spots()),prompt=()=>tab.evaluate(()=>document.getElementById('prompt')?.innerText||''),card=()=>tab.evaluate(()=>document.getElementById('handiwork')?.innerText||''),talk=()=>tab.evaluate(()=>window.kw.mode==='dialog'?document.getElementById('dialog')?.innerText||document.querySelector('.talk')?.innerText||'':'')
const book=()=>tab.evaluate(()=>window.kw.p.quests),fail=m=>{throw Error(part+': '+m)}
const see=async s=>{const q=(await v.state()).travel;await v.face(atan2(s.x-q.x,q.z-s.z),atan2(s.y-q.y-1.67,hypot(s.x-q.x,s.z-q.z)));await wait(180)}
const until=async(f,ms,what)=>{const t=Date.now();for(;;){const r=await f();if(r)return r;if(Date.now()-t>ms)fail('no '+what+'. '+JSON.stringify(await state())+' '+await prompt());await wait(90)}}
try{
 console.log(JSON.stringify((await v.state()).travel));await until(state,14000,'work laid out');await wait(700);let s=await state();console.log(JSON.stringify(s))
 // Walk up to it as anybody would, from where there is room.
 // Somebody may be standing there already. Then it is the next place round.
 const near=async r=>{for(const o of [0,.5,-.5,1,-1]){const a=s.a+o,x=s.x+r*sin(a),z=s.z+r*cos(a);await v.walk(x,z,{near:.3,t:4000}).catch(()=>{});const q=(await v.state()).travel;if(hypot(q.x-s.x,q.z-s.z)<r+.55)return}}
 await near(part==='slag'||part==='glass'||part==='bowl'?1.15:1.1);await see((await spots())[0]);await wait(300);await v.snap('1-there');console.log('prompt',await prompt())
 if(part.startsWith('drum')){
  await until(async()=>/sticks/.test(await prompt()),4000,'sticks');await v.key('KeyE',60);await wait(700);const n=+part.slice(4)
  // Three and a rest is no signal at all.
  for(let i=0;i<3;i++){await v.key('KeyE',50);await wait(330)}await v.snap('2-three');await until(async()=>/Nobody moves/.test(await card()),4000,'second chance');await wait(300)
  for(let i=0;i<n;i++){await v.key('KeyE',50);await wait(60);if(i===n-1)await v.snap('3-last');await wait(280)}console.log(await card())
 }
 if(part==='words'){
  await until(async()=>/Weigh/.test(await prompt()),4000,'pan');await v.key('KeyE',60);await wait(400)
  const pick=async name=>{await see((await spots()).find(s=>s.name===name));const p=await prompt();if(!p.toLowerCase().includes(name==='hand'?'order':name))fail('wanted '+name+', got '+p);await v.key('KeyE',60);await wait(1300)}
  await pick('boat');await v.snap('2-boat');await pick('king');console.log(await card());await pick('boat');await pick('man');await v.snap('3-six');console.log(await card());if(!/six on the nose/.test(await card()))fail('not six');await pick('hand')
 }
 if(part==='brick'){
  await until(async()=>/Knock/.test(await prompt()),4000,'bricks');await v.key('KeyE',60);await wait(300);let n=0
  for(const b of await spots()){await see(b);await v.key('KeyE',60);n++;await wait(250);if((await state()).found){await v.snap('2-found');console.log('after',n,await prompt());await wait(700);if(!/Lift/.test(await prompt()))fail('nothing to lift');await v.key('KeyE',60);await wait(1500);await v.snap('3-out');break}}
 }
 if(part==='bowl'||part==='glass'){
  await until(async()=>/bowl|glass/i.test(await prompt()),4000,'page');await tab.keyboard.down('KeyE');for(let i=0;i<6;i++){await wait(180);if(process.env.LOG)console.log(JSON.stringify(await tab.evaluate(()=>({m:window.kw.mode,h:window.kw.holding(),f:document.hasFocus(),s:window.kw.handiwork.state()}))))}await v.snap('2-held')
  if(part==='bowl'){await wait(700);await tab.keyboard.up('KeyE');await wait(500);const k=(await state())?.k;await tab.keyboard.down('KeyE');await until(async()=>/Nine/.test(await card()),5000,'nine');await wait(300);await v.snap('3-seen');await tab.keyboard.up('KeyE');console.log('let go at',k)}
  else{await until(async()=>/let go/i.test(await card()),9000,'upright');await tab.keyboard.up('KeyE');await until(async()=>(await state())?.done,3000,'moths');await wait(1100);await v.snap('3-moths')}
 }
 if(part==='slag'){await until(async()=>/slag/i.test(await prompt()),4000,'slag');await v.key('KeyE',60);await wait(500);for(let i=0;i<3;i++){await until(async()=>/Break/.test(await prompt()),2500,'swing '+i);await v.key('KeyE',60);await wait(i===1?120:560);await v.snap('2-hit'+(i+1));await wait(400)}}
 const words=part==='words'?await until(async()=>(await book()).open[id]?.path?.length===2&&'Written down',7000,'order'):await until(talk,7000,'page to read');await wait(900);await v.snap('4-page');const b=await book();console.log(JSON.stringify(b.open[id]?.path||b.done[id]),'|',words.replace(/\s+/g,' ').slice(0,220))
 const want={drum6:'[0,0]',drum7:'[0,1]',words:'[0,1]',brick:'[0]',bowl:'[0,0]',glass:'[0]',slag:'[0]'}[part];if(JSON.stringify(b.open[id]?.path||b.done[id])!==want)fail('path')
 console.log('ok',part,'errors',v.errors.length);if(v.errors.length){console.log(v.errors.slice(0,3));process.exitCode=1}
}catch(e){await v.snap('failed').catch(()=>{});console.log('FAILED',e.message,'| card:',await card().catch(()=>''),'| errors',v.errors.slice(0,3));process.exitCode=1}
finally{await v.close()}
