// Things people walk right up to. PART=mallet|rod|osric|child|inn|spot, each on its own server.
// spot: AT=x,z,yaw,pitch;x,z,… anywhere on the chart, with TOOL in hand.
// inn: PORT_ID=west, and AT=x,z,yaw,pitch;x,z,… in the room's own metres.
import {townSpot} from './townSpot.mjs'
import {voyage,wait} from './harness.mjs'
import {ports} from '../shared/harbors.js'
import {townAt} from '../shared/lakeside.js'
const part=process.env.PART||'mallet',{atan2}=Math
process.env.VITE_DIAG='1'
let inn
const spots=(process.env.AT||'').split(';').filter(Boolean).map(a=>a.split(',').map(Number))
const v=await voyage('close-'+part,({world,p,w,ashore})=>{
 w.time=+(process.env.T||620);Object.assign(p.goods,{wood:60,stone:40,ore:8,food:20});p.gold=40;p.ship.active=false
 if(part==='osric'){const q=townSpot('west',2.2,35.3);ashore(q.x,q.z,q.y);return}
 if(part==='spot'){ashore(spots[0][0],spots[0][1]);p.district='';p.tool=process.env.TOOL||'hands';return}
 if(part==='inn'){const id=process.env.PORT_ID||'west',q=world.atlas.ports.find(a=>a.id===id),town=townAt(world.atlas,q.landX,q.landZ),lot=town.lots.find(l=>l.room);inn={lot,yaw:town.yaw,at:(x,z)=>town.world(lot.x+x,lot.z+z)};const o=inn.at(.2,lot.d/2+3);ashore(o.x,o.z,lot.y+.1);p.district=id;return}
 if(part==='child'){const q=townSpot('west',1,-20.8);ashore(q.x,q.z,q.y);p.district='west';return}
 ashore(-18390,2300);p.district='';p.gear={...p.gear,sheathed:true};p.tool='axe'
 if(part==='rod')for(let r=1;r<90;r++)for(let i=0;i<40;i++){const a=i*Math.PI/20,x=-18390+r*Math.sin(a),z=2300+r*Math.cos(a);if(world.atlas.height(x,z)>.25&&world.atlas.height(x+7*Math.sin(a),z+7*Math.cos(a))<-.9){ashore(x,z,undefined,Math.PI-a);r=99;break}}
},{quality:process.env.QUALITY||'high',options:{god:true},width:1280,height:720})
const {page}=v
try{
 await wait(1500)
 if(part==='mallet')for(const [k,n] of [['Digit5','mallet'],['Digit2','pick'],['Digit3','spade'],['Digit4','sword']]){await v.key(k);for(const t of [250,500,900]){await wait(t===250?250:t-(t===500?250:500));await v.snap(n+'-'+t)}}
 if(part==='rod'){await v.key('KeyK');await wait(1800);await v.snap('rod');await page.mouse.down();await wait(700);await v.snap('wind');await page.mouse.up();await wait(1500);await v.snap('cast')
  // A fish on, whoever it is, to see the other hand.
  if(await page.evaluate(()=>!!window.kw)){await page.evaluate(()=>{window.fight=true});for(let i=0;i<40;i++){const p=await page.evaluate(()=>document.getElementById('angling')?.dataset.phase);if(p==='fight')break;if(p==='bite')await v.key('Space',90);await wait(400)}await page.mouse.down();await wait(700);await v.snap('fight');await page.mouse.up()}}
 if(part==='osric'){
  // Walk straight at whoever is nearest until they are as near as they get.
  const who=()=>page.evaluate(()=>{const g=window.kw,q=g.walker,l=[...g.towns.near(q.x,q.z,30)].map(b=>({x:b.x,z:b.z,d:+Math.hypot(b.x-q.x,b.z-q.z).toFixed(2)})).sort((a,b)=>a.d-b.d);return {me:[q.x,q.z],n:l[0],prompt:document.getElementById('prompt')?.textContent}})
  let q=await who();console.log(JSON.stringify(q));for(let i=0;i<5&&q.n;i++){await v.face(atan2(q.n.x-q.me[0],q.me[1]-q.n.z),0);await page.keyboard.down('KeyW');await wait(450);await page.keyboard.up('KeyW');await wait(150);q=await who();console.log(q.n.d,q.me.map(n=>n.toFixed(2)).join(),q.n.x.toFixed(2),q.n.z.toFixed(2))}
  console.log(JSON.stringify(q));await v.face(atan2(q.n.x-q.me[0],q.me[1]-q.n.z),0);await v.snap('osric')
 }
 if(part==='child'){
  // Children are the short ones. At arm's length, and across the street.
  const kid=()=>page.evaluate(()=>{const g=window.kw,q=g.walker;let best=null;g.youngest?.();for(const b of g.towns.near(q.x,q.z,60)||[]){const s=b.who.q?.size??1;if(s<.85){const d=Math.hypot(b.x-q.x,b.z-q.z);if(!best||d<best.d)best={x:b.x,y:b.y,z:b.z,d,s}}}return best||{none:(g.towns.near(q.x,q.z,60)||[]).slice(0,2).map(b=>Object.keys(b.who))}})
  const k=await kid();console.log(JSON.stringify(k))
  if(k.d)for(const r of [1.4,2.6,5]){
   const q=await kid();for(let i=0;i<8;i++){const a=i*Math.PI/4;await page.evaluate(([x,z])=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x,z,yaw:0}),150)},[q.x+r*Math.sin(a),q.z+r*Math.cos(a)]);await wait(420);const w=(await v.state()).travel,n=await kid();if(Math.abs(Math.hypot(n.x-w.x,n.z-w.z)-r)>.6)continue;await v.face(atan2(n.x-w.x,w.z-n.z),r<2?-.35:-.12);await wait(200);await v.snap('child-'+r+'-'+i)}
  }
 }
 if(part==='spot')for(const [i,[x,z,yaw=0,pitch=0]] of spots.entries()){
  if(i)await page.evaluate(([x,z,yaw])=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x,z,yaw}),150)},[x,z,yaw])
  await wait(i?900:1500);await v.face(yaw,pitch);await wait(400);await v.snap('spot-'+(i+1));const q=(await v.state()).travel;console.log(i+1,q&&[q.x,q.z].map(n=>n.toFixed(2)).join())
 }
 if(part==='inn'){
  // In at the door, and then to each spot in turn, to look at what is there.
  console.log(JSON.stringify({w:inn.lot.w,d:inn.lot.d,room:inn.lot.room}));await wait(1500);await v.snap('inn-door')
  for(const z of [.2,-1.5]){const q=inn.at(.2,inn.lot.d/2+z);await v.walk(q.x,q.z,{near:.4})}
  let i=0;for(const [x,z,yaw,pitch] of spots.length?spots:[[.2,2,0,-.15]]){const q=inn.at(x,z);await v.walk(q.x,q.z,{near:.35}).catch(e=>console.log(String(e).slice(0,160)));await v.face(yaw-inn.yaw,pitch);await wait(700);await v.snap('inn-'+ ++i)}
 }
 console.log(part,'errors',v.errors.length)
}finally{await v.close()}
