import {setRank} from '../shared/growth.js'
// A fight at a bandit camp, filmed. Keys and mouse only.
// CAMP=<port id> STYLE=brave|parry|bow SECS= FILM=1 (every frame) MARK=1 (one picture for each blow)
import {voyage,wait} from './harness.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import {byRoad} from '../shared/marches.js'
const c=byRoad.get('road-'+(process.env.CAMP||'west')),style=process.env.STYLE||'parry',secs=+process.env.SECS||30
const v=await voyage(process.env.NAME||'skirmish',({p,w,world,ashore})=>{
 w.time=+process.env.CLOCK||800;const x=c.x+12*Math.sin(+process.env.FROM||0),z=c.z+12*Math.cos(+process.env.FROM||0)
 ashore(x,z,undefined,Math.atan2(c.x-x,z-c.z));p.hp=+process.env.HP||100
 Object.assign(p.gear,{sword:true,steel:style!=='plain',bow:true,coat:true});setRank(p,style==='bow'?'marksman':'block',+process.env.SKILL||10);p.belt=['sword','bow','axe'];p.tool=style==='bow'?'bow':style==='lose'?'hands':'sword'
},{quality:process.env.QUALITY||'balanced',dpr:+process.env.DPR||1,width:1280,height:760})
const {page}=v,film=[],log=[]
const cdp=await page.context().newCDPSession(page)
try{
 await wait(1500)
 if(process.env.FILM){
  mkdirSync(v.out+'/film',{recursive:true})
  cdp.on('Page.screencastFrame',f=>{film.push([f.metadata.timestamp,f.data]);cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})})
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:80,maxWidth:960,maxHeight:570})
 }
 if(style==='lose'){
  // Empty hands: one click draws, and then we take what is coming.
  await v.page.keyboard.down('KeyW');await v.until(s=>s.enemies.some(e=>e.hp>0));await wait(1100);await v.page.keyboard.up('KeyW');await v.snap('prompt');await page.mouse.down();await wait(40);await page.mouse.up();await wait(700);await v.snap('drawn')
  console.log('drew',(await v.state()).player.tool);await v.until(s=>s.player.hp>50,25000);console.log('beaten')
  await wait(5600)
 }
 const t0=Date.now();let guard=false,hp,foes=new Map(),shots=0,quiet=0
 if(style!=='lose')await page.keyboard.down('KeyW')
 let walking=style!=='lose'
 while(style!=='lose'&&Date.now()-t0<secs*1000){
  const s=await v.state(),q=s.travel,near=s.enemies.filter(e=>e.hp>0).map(e=>({...e,d:Math.hypot(e.x-q.x,e.z-q.z)})).sort((a,b)=>a.d-b.d),e=near[0]
  for(const o of s.enemies){const was=foes.get(o.id);if(was!==undefined&&o.hp<was){log.push([((Date.now()-t0)/1000).toFixed(2),'hit',o.kind,was-o.hp,'left',o.hp]);if(process.env.MARK&&shots<14)await v.snap('hit'+String(shots++).padStart(2,'0'))}foes.set(o.id,o.hp)}
  for(const id of foes.keys())if(!s.enemies.some(o=>o.id===id)){log.push([((Date.now()-t0)/1000).toFixed(2),'down',id]);foes.delete(id);if(process.env.MARK){for(let i=0;i<3;i++){await v.snap('down'+id+i);await wait(260)}}}
  if(hp!==undefined&&s.player.hp<hp-1){log.push([((Date.now()-t0)/1000).toFixed(2),'hurt',(hp-s.player.hp).toFixed(0)]);if(process.env.MARK&&shots<14)await v.snap('hurt'+String(shots++).padStart(2,'0'))}
  hp=s.player.hp
  if(!e){if(!quiet)quiet=Date.now();else if(foes.size===0&&Date.now()-quiet>7000)break
   await v.look(Math.atan2(c.x-q.x,q.z-c.z),-.12);const far=Math.hypot(c.x-q.x,c.z-q.z)>1.7;if(far!==walking){await page.keyboard[far?'down':'up']('KeyW');walking=far}
   await wait(60);continue}
  quiet=0
  await v.look(Math.atan2(e.x-q.x,q.z-e.z),style==='bow'?Math.atan2(e.y+1.2-q.y-1.6,e.d):-.1)
  const far=style!=='bow'&&e.d>2.3;if(far!==walking){await page.keyboard[far?'down':'up']('KeyW');walking=far}
  if(style==='bow'){if(e.d<24){await page.mouse.down({button:'right'});await wait(850);await v.look(Math.atan2(e.x-q.x,q.z-e.z),Math.atan2(e.y+1.2-q.y-1.6,e.d));await page.mouse.down();await wait(50);await page.mouse.up();await wait(250);await page.mouse.up({button:'right'})}continue}
  const threat=near.find(o=>o.wind&&o.d<3.4),left=threat?threat.wind-(s.time??0):9
  if(threat&&style==='parry'){if(!guard){await wait(Math.max(0,((threat.duration||.8)-.42)*1000-60));await page.mouse.down({button:'right'});guard=true}}
  else if(guard){await page.mouse.up({button:'right'});guard=false}
  if(!guard&&e.d<2.9){await page.mouse.down();await wait(40);await page.mouse.up()}
  await wait(30)
 }
 if(walking)await page.keyboard.up('KeyW')
 for(const l of log)console.log(l.join(' '))
 if(film.length){await cdp.send('Page.stopScreencast');const a=film[0][0];film.forEach(([t,d])=>writeFileSync(v.out+'/film/'+(t-a).toFixed(3).padStart(7,'0')+'.jpg',Buffer.from(d,'base64')));console.log('frames',film.length,'fps',(film.length/(film.at(-1)[0]-a)).toFixed(1))}
 await v.snap('end');console.log('errors',v.errors.length)
}catch(e){await v.snap('failed');throw e}finally{await v.close()}
