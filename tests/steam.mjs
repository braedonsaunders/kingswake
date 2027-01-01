// Real play on a Thripp steamer: OUT=dir node tests/steam.mjs [part…]
// parts: pier, ride, talk, captain, box, steel, sea, hail, board, over, cabin, night
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {loadAtlas} from '../server/atlas.js'
import {shipOf,steamAt} from '../shared/steamers.js'
import {toWorld,plank} from '../shared/steamDeck.js'
import {headOf} from '../shared/ferries.js'
import {numbers,purser} from '../shared/steamLife.js'
const A=loadAtlas(),S=shipOf.get('augusta'),parts=process.argv.slice(2),part=k=>!parts.length||parts.includes(k)
const size={width:+(process.env.W||1600),height:+(process.env.H||900),dpr:+(process.env.D||1),quality:process.env.Q||'high'}
const say=(...a)=>console.log(...a.map(o=>typeof o==='string'?o:JSON.stringify(o)))
async function run(name,setup,play){
 if(!part(name))return
 let atSea=false
 const v=await voyage('steam-'+name,o=>{setup(o);atSea=!o.p.travel&&o.p.ship.active},size)
 const tell=()=>v.page.evaluate(()=>({...JSON.parse(window.render_game_to_text()).steam,prompt:document.getElementById('prompt')?.textContent,gold:window.kw?.p.gold,sub:document.getElementById('subtitle')?.hidden?'':document.getElementById('subtitle')?.textContent}))
 try{
  if(atSea)await v.until(s=>s.nav?.page==='helm'&&s.player.ship.active,5000)
  await play({...v,tell})
 }finally{say(name,'errors',v.errors.length,v.errors.slice(0,3).map(e=>String(e).slice(0,300)));await v.close()}
}
const pier=T=>({world,p,ashore,w})=>{w.time=T;p.gold=40;const s=steamAt(A,S,T),q=toWorld(s,9,plank.z),h=headOf(A,s.port);ashore(q.x,q.z,h.top,s.yaw-Math.PI/2);p.district=s.port}
// Approach from astern. The helm offers the steamer only in sight,
// and a hail and a crossing need different distances from her rail.
const afloat=(T,x=-13,z=34)=>({p,w})=>{
 w.time=T;p.shipless=false;p.gold=40;p.travel=null;p.atYard=false
 const s=steamAt(A,S,T)
 Object.assign(p.ship,toWorld(s,x,z),{active:true,yaw:s.yaw,speed:s.speed,sail:2,canvas:.6,anchor:false})
}
async function alongside(v){
 // A screenshot can take long enough to sail past the rail. Check the
 // offer after the picture, with room for the crew to act on it.
 await wait(3800);await v.snap('1-alongside')
 await v.page.waitForFunction(()=>{
  const a=kw.steamers.list.find(l=>l.s.id==='augusta')?.at,s=kw.p.ship
  return a&&Math.hypot(s.x-a.x,s.z-a.z)<47&&/board the .*Augusta/i.test(document.getElementById('nv-use')?.textContent)
 },null,{timeout:14000})
 await v.key('KeyF',90)
 await v.until(s=>s.travel?.deck?.id==='augusta'&&s.player.ship.tow==='augusta',15000)
}
const aboard=(T,x,z,y,yaw,more)=>({world,p,w})=>{w.time=T;p.gold=40;const s=steamAt(A,S,T),q=toWorld(s,x,z);p.travel={x:q.x,z:q.z,y,yaw:s.yaw+yaw,pitch:-.05,steps:0,deck:{id:'augusta',x,z,y,yaw}};p.district='';p.line={paid:'augusta'};more?.({world,p,w,s})}
await run('pier',pier(16),async v=>{
 await wait(2500);say(await v.tell());await v.snap('1-pier');await v.key('KeyE',90);await wait(1800);say(await v.tell());await v.snap('2-aboard')
 await v.page.evaluate(()=>{window.kw.walker.yaw-=1.2});await wait(400);await v.snap('3-aft');await v.key('KeyW',900);await wait(400);say(await v.tell());await v.snap('4-walk')
 await wait(6000);say(await v.tell());await v.snap('5-later')
})
const views=[['bow',0.9,-16.2,1.9,0,-.05],['rail',4.4,-2,4.72,.9,-.12],['saloon',0,-7.4,4.72,Math.PI,-.06],['aft',0,12.6,4.72,Math.PI,-.05],['roof',3.6,1,7.5,.5,-.1],['office',-.5,-9.3,1.9,Math.PI+.35,-.12],['windows',1.6,-6.2,1.9,-.62,-.04],['gangway',-6.2,-3.4,1.9,.12,-.02],['fore',-1.4,-14.6,1.9,Math.PI-.12,.02]]
// Any other spot: AT=x,z,y,yaw,pitch node tests/steam.mjs ride-at
if(process.env.AT)views.push(['at',...process.env.AT.split(',').map(Number)])
for(const [n,x,z,y,yaw,pitch] of views)if(part('ride')||part('ride-'+n))await run(part('ride')?'ride':'ride-'+n,aboard(+(process.env.T||560),x,z,y,yaw,({p})=>{p.travel.pitch=pitch}),async v=>{await wait(3500);say(n,await v.tell());await v.snap(n)})
// The three who know something, the box while he is out, and what comes after.
await run('talk',aboard(900,1.4,-3.1,4.72,Math.PI/2),async v=>{
 await wait(2500);say(await v.tell());await v.key('KeyE',90);await wait(1500);await v.snap('1-aunt');await v.key('Digit1',60);await wait(700);await v.snap('2-clue');say(await v.page.evaluate(()=>document.querySelector('.talk')?.textContent));await v.key('Escape');await wait(900);say(await v.tell())
})
await run('captain',aboard(560,0,-7.7,7.5,0),async v=>{
 await wait(2500);say(await v.tell());await v.key('KeyE',90);await wait(1500);await v.snap('1-captain');await v.key('Digit2',60);await wait(700);await v.snap('2-yarn');await v.key('Digit2',60);await wait(500);await v.key('Digit4',60);await wait(700);say(await v.tell());await v.snap('3-whistle')
})
const out=t=>{while(purser('augusta',t).in||purser('augusta',t).near)t++;return t}
await run('box',aboard(out(540)-3,-1.4,-6.9,1.9,-1.1),async v=>{
 await wait(2600);say(await v.tell());await v.snap('0-room');await v.key('KeyE',90);await wait(900);await v.snap('1-dials');const n=numbers('augusta',560)
 for(const k of n)await v.key('Digit'+(k%9+1),60);await v.key('Enter');await wait(900);await v.snap('2-wrong');await v.key('KeyA');await v.key('KeyA');for(const k of n)await v.key('Digit'+k,60);await v.key('Enter');await wait(1600);say(await v.tell());await v.snap('3-open')
 const t=Date.now();while(Date.now()-t<60000){await wait(1500);const s=await v.tell();if(s.alarm)break}
 say(await v.tell());await v.snap('4-alarm');await wait(3500);await v.snap('5-guards');await v.key('Digit4');await wait(2500);say(await v.tell());await v.snap('6-fight')
})
await run('steel',aboard(560,0,2,4.72,Math.PI,({p})=>{p.tool='sword'}),async v=>{
 await wait(2500);say(await v.tell());await v.key('KeyR');await wait(3200);await v.snap('1-steel');await wait(4500);await v.snap('2-alarm');say(await v.tell());await wait(6000);await v.snap('3-guards');say(await v.page.evaluate(()=>window.kw.w.province.enemies.map(e=>[e.kind,e.hp,+e.deck?.x.toFixed(1),+e.deck?.z.toFixed(1),+e.deck?.y.toFixed(1)])))
})
await run('sea',afloat(560),async v=>{
 await alongside(v);await wait(2200);say(await v.tell());await v.snap('2-aboard');await wait(5000)
 say(await v.page.evaluate(()=>({tow:window.kw.p.ship.tow,ship:[window.kw.p.ship.x,window.kw.p.ship.z]})));await v.page.evaluate(()=>{const g=window.kw;g.night.pose=c=>{const s=g.steamers.list.find(l=>l.s.id==='augusta').at,w=(x,z)=>[s.x+x*Math.cos(s.yaw)-z*Math.sin(s.yaw),s.z+x*Math.sin(s.yaw)+z*Math.cos(s.yaw)],a=w(-34,-40),b=w(-7,0);c.position.set(a[0],13,a[1]);c.lookAt(b[0],4,b[1]);return true}});await wait(1500);await v.snap('3-tow');await v.page.evaluate(()=>{window.kw.night.pose=()=>false});await wait(300);await v.key('KeyE',90);await wait(3500);say(await v.tell());await v.snap('4-back');await v.key('KeyW',400);await wait(6000);say(await v.page.evaluate(()=>({mode:window.kw.mode,yard:window.kw.p.atYard,ship:[window.kw.p.ship.x,window.kw.p.ship.z,window.kw.p.ship.speed,window.kw.p.ship.active]})));await v.snap('5-sailing')
})
// Aboard from one's own ship, a walk, and home again.
await run('back',afloat(560),async v=>{
 await alongside(v);await wait(3000);say(await v.tell());await v.snap('1-aboard')
 for(let i=0;i<30;i++){const d=await v.page.evaluate(()=>window.kw.walker.deck&&{x:window.kw.walker.deck.x,z:window.kw.walker.deck.z,yaw:window.kw.walker.deck.yaw});if(!d)break;if(/Back aboard/.test((await v.tell()).prompt||''))break;await v.page.evaluate(([x,z])=>{const g=window.kw,d=g.walker.deck,a=Math.atan2(x-d.x,-(z-d.z));g.walker.yaw+=Math.atan2(Math.sin(a-d.yaw),Math.cos(a-d.yaw))},[-6.4,plank.z]);await v.key('KeyW',160)}
 say(await v.tell());await v.snap('2-gate');await v.key('KeyE',90);if(process.env.TWICE)await v.key('KeyE',90);await v.until(s=>s.nav?.page==='helm'&&!s.player.ship.tow,6000);await wait(1000);await v.snap('3-home')
 say(await v.page.evaluate(()=>({mode:window.kw.mode,walker:!!window.kw.walker,travel:window.kw.p.travel,active:window.kw.p.ship.active,speed:window.kw.p.ship.speed,open:document.body.className})));await v.key('KeyW',400);await wait(2500);await v.snap('4-sailing')
})
// The same, after a look at the dials. Escape has to give the feet back, and not twice.
await run('dial',aboard(out(540)-3,-1.4,-6.6,1.9,-1.1,({p,s})=>{const q=toWorld(s,-9.6,6);Object.assign(p.ship,{active:true,x:q.x,z:q.z,yaw:s.yaw,speed:0,sail:0,canvas:0,anchor:true,tow:'augusta'})}),async v=>{
 const state=()=>v.page.evaluate(()=>({mode:window.kw.mode,walker:!!window.kw.walker,active:window.kw.p.ship.active,tow:window.kw.p.ship.tow,speed:window.kw.p.ship.speed,dialog:!!document.querySelector('.sb')?.offsetParent}))
 await wait(2600);say(await v.tell());await v.key('KeyE',90);await wait(900);await v.snap('1-dials');say(await state());await v.key('Escape');await wait(700);say(await state())
 for(const [x,z] of [[.2,-6.2],[2.6,-8.4],[5.6,-8.4],[5.0,-11.4],[-5.0,-11.4],[-5.6,-8.4],[-6.4,plank.z]])for(let i=0;i<60;i++){const d=await v.page.evaluate(()=>window.kw.walker?.deck&&{x:window.kw.walker.deck.x,z:window.kw.walker.deck.z});if(!d||Math.hypot(d.x-x,d.z-z)<.35)break;await v.page.evaluate(([x,z])=>{const g=window.kw,d=g.walker.deck,a=Math.atan2(x-d.x,-(z-d.z));g.walker.yaw+=Math.atan2(Math.sin(a-d.yaw),Math.cos(a-d.yaw))},[x,z]);await v.key('KeyW',130)}
 await wait(400);say(await v.tell());await v.snap('2-gate');await v.key('KeyE',90);await wait(2600);say(await state());await v.key('KeyW',400);await wait(3500);const a=await state();say(a);await v.snap('3-sailing')
 if(a.mode!=='nav'||a.walker||!(a.speed>0))process.exitCode=1
})
// From off her side, where the rooms are not drawn and the windows are only panes.
await run('off',afloat(560,-(+(process.env.R||85)),12),async v=>{
 const look=(R,h,x,y,z)=>v.page.evaluate(([R,h,x,y,z])=>{const g=window.kw;g.night.pose=c=>{const s=g.steamers.list.find(l=>l.s.id==='augusta').at,w=(x,z)=>[s.x+x*Math.cos(s.yaw)-z*Math.sin(s.yaw),s.z+x*Math.sin(s.yaw)+z*Math.cos(s.yaw)],a=w(-R,z-4),b=w(x,z);c.position.set(a[0],h,a[1]);c.lookAt(b[0],y,b[1])}},[R,h,x,y,z])
 await look(76,7,0,3,-8);await wait(1500);await v.snap('1-off');await look(42,5,0,8,-14);await wait(900);await v.snap('2-bow');await look(20,3.4,-5,2.4,-7);await wait(900);await v.snap('3-near');await look(13,8.5,0,6,23);await wait(900);await v.snap('4-ensign')
})
await run('hail',afloat(560,-12,65),async v=>{
 await wait(3500);say(await v.tell());await v.snap('1-far')
 await v.page.waitForFunction(()=>/Hail the .*Augusta/.test(document.getElementById('nv-use')?.textContent),null,{timeout:20000})
 await v.key('KeyF',90)
 await v.page.waitForFunction(()=>kw.w.province.steam?.augusta?.hailed>kw.w.time,null,{timeout:5000})
 await wait(16000);say(await v.tell());await v.snap('2-stopped')
})

const dusk=[['aft',0,13.2,4.72,.35,-.04],['saloon',0,-6.2,4.72,Math.PI,-.05],['prom',4.2,-9.8,4.72,Math.PI-.1,-.05],['office',1.8,-8.6,1.9,1.35,-.1],['bow',.4,-12.7,4.72,0,-.05],['roof',3.9,11.4,7.5,.35,-.12]]
for(const [n,x,z,y,yaw,pitch] of dusk)if(part('night-'+n))await run('night-'+n,aboard(+(process.env.T||1500),x,z,y,yaw,({p})=>{p.travel.pitch=pitch}),async v=>{await wait(4500);say(n,await v.tell());await v.snap(n)})

await run('board',pier(1),async v=>{
 await v.page.evaluate(()=>window.kw.stowTool());await wait(3000);const b=await v.page.evaluate(()=>{const q=window.kw.steamers.times.at;return q&&{x:q.x,z:q.z,a:q.a}});say(b);const back={x:b.x-Math.sin(b.a)*-1.9,z:b.z-Math.cos(b.a)*-1.9};await v.page.evaluate(([q,b])=>{const w=window.kw.walker;w.x=q.x;w.z=q.z;w.yaw=Math.atan2(b.x-q.x,q.z-b.z);w.pitch=-.02},[back,b]);await wait(900);say(await v.tell());await v.snap('1-times');await v.key('KeyE',90);await wait(700);await v.snap('2-page')
 await v.key('Escape');await wait(300);await v.key('KeyM',90);await wait(2500);await v.snap('3-chart');await v.page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/Where I am/.test(b.textContent));b?.click()});await wait(1500);await v.snap('4-near')
})
await run('over',aboard(560,4.3,12.2,4.72,Math.PI/2),async v=>{
 await wait(2500);say(await v.tell());await v.snap('1-rail');await v.key('Space',90);await wait(700);await v.snap('2-air');await wait(2500);say(await v.tell());await v.snap('3-water');await wait(9000);say(await v.tell());await v.snap('4-stopped')
})
await run('cabin',aboard(560,0,8.4,4.72,Math.PI),async v=>{
 await wait(2500);say(await v.tell());await v.snap('1-door')
})
// Up the stair in the bow from its foot, and into it from behind.
await run('stairs',aboard(560,.3,-16.4,1.95,Math.PI),async v=>{
 await wait(2500);await v.snap('1-foot');await v.key('KeyW',1700);await wait(300);const up=await v.tell();await v.snap('2-head');if(!(up.y>4.5))throw Error('still at '+JSON.stringify(up));say('climbed',up.y)
})
await run('behind',aboard(560,0,-11,1.95,0),async v=>{
 await wait(2500);await v.snap('1-behind');await v.key('KeyW',1700);await wait(300);const at=await v.tell();await v.snap('2-stopped');if(at.z<-12.2&&Math.abs(at.x)<.62)throw Error('inside the stair at '+JSON.stringify(at));say('stopped',at.x,at.z)
})
// Upstairs while she lies at the pier.
await run('down',aboard(16,4.1,3,4.72,Math.PI/2),async v=>{
 await wait(2500);const s=await v.tell();say(s.prompt);await v.snap('1-upstairs');if(!/ashore/.test(s.prompt||''))throw Error('no way ashore: '+s.prompt);await v.key('KeyE',90);await wait(2200);const t=await v.tell();await v.snap('2-pier');if(t.ship)throw Error('still aboard');say('ashore')
})
// With one's back to her, E is for something else.
await run('away',({p,...o})=>{pier(16)({p,...o});p.travel.yaw+=Math.PI},async v=>{
 await wait(2500);const s=await v.tell();say('back turned:',s.prompt);if(/Board the/.test(s.prompt||''))throw Error('offered behind the back: '+s.prompt)
 await v.page.evaluate(()=>{window.kw.walker.yaw+=Math.PI});await wait(500);const t=await v.tell();say('facing her:',t.prompt);if(!/Board the/.test(t.prompt||''))throw Error('not offered in front: '+t.prompt)
})
