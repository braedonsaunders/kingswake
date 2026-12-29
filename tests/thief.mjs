// A purse is taken in the street, run down, and argued about. Keys and mouse.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {loadAtlas} from '../server/atlas.js'
import {rogues} from '../shared/cutpurse.js'
const port=process.env.TOWN||'west',part=process.env.PART||'chase',who=Object.keys(rogues).find(k=>rogues[k].towns.includes(port))
const atlas=loadAtlas(),d=district(atlas,atlas.ports.find(p=>p.id===port)),b=d.boards
const spot=(x,z)=>{const p=d.world(x,z);return {...p,y:d.ground(p.x,p.z)}}
const home=part==='stocks'?spot(b.u+1.3,b.v+3.6):spot(1.2,d.street-5)
const v=await voyage(process.env.NAME||'thief',({p,w,ashore})=>{
 w.time=+process.env.CLOCK||800;p.gold=60;ashore(home.x,home.z,home.y,part==='stocks'?Math.atan2(b.x-home.x,home.z-b.z):d.yaw);p.district=port;p.gold=30
 if(part==='stocks')w.province.thieves={[who]:{port,until:9000,cross:true}}
 if(part==='gift')w.province.thieves={[who]:{friend:true,gift:0}}
},{quality:process.env.QUALITY||'balanced'})
const {page}=v,job=async()=>(await v.state()).thief.jobs[0]
try{
 await wait(2500);await v.snap('0')
 if(part==='stocks'){
  await v.face(Math.atan2(b.x-home.x,home.z-b.z),-.08);await wait(300);await v.snap('boards')
  await v.walk(b.x,b.z,{near:2});await v.face(Math.atan2(b.x-(await v.state()).travel.x,(await v.state()).travel.z-b.z),-.1);await wait(500);await v.snap('close')
  await v.key('Digit0');await wait(5200);await v.snap('close2');await v.walk(b.x+1.4*Math.cos(d.yaw)-1.1*Math.sin(d.yaw),b.z+1.4*Math.sin(d.yaw)+1.1*Math.cos(d.yaw),{near:.4});{const q=(await v.state()).travel;await v.face(Math.atan2(b.x-q.x,q.z-b.z),-.12)}await wait(300);await v.snap('side')
  await v.key('KeyE');await wait(700);await v.snap('talk');await page.click('[data-to="pear"]');await wait(300);await v.snap('pear');await wait(500);await v.snap('pear2')
  await wait(900);await v.key('KeyE');await wait(500);await page.click('[data-to="out"]');await wait(600);await v.snap('out');await page.click('[data-to="x"]');await wait(500)
  assert.ok(!(await v.state()).thief.boards.who);await v.snap('empty')
 }else{
  // Up and down the square, minding one's own business.
  const loop=[[1.2,d.street-9],[1.25,d.back+3],[-1.7,d.back+3],[-1.7,d.street-6]];let i=0,j,end=Date.now()+110000
  while(Date.now()<end){
   const p=spot(...loop[i++%4]);await v.walk(p.x,p.z,{near:.8});j=await job()
   if(j){if(j.state==='stalk'&&process.env.LOOK){const q=(await v.state()).travel;await v.face(Math.atan2(j.x-q.x,q.z-j.z));await wait(900);await v.snap('caught-looking');console.log('looked',JSON.stringify(await job()));await wait(1500);console.log(JSON.stringify(await job()))}
    if(j.state==='run'||j.state==='leave')break}
  }
  console.log('met',JSON.stringify(j));assert.ok(j)
  if(part==='gift'){await wait(1400);await v.snap('gift')}
  else{
   const t0=Date.now();await wait(300);await v.snap('snatch');await page.keyboard.down('ShiftLeft');await page.keyboard.down('KeyW');let n=0,snap=0
   while(Date.now()-t0<90000){
    const s=await v.state();j=s.thief.jobs[0];if(!j||j.state!=='run')break
    const q=s.travel;await v.look(Math.atan2(j.x-q.x,q.z-j.z),-.04)
    if(Date.now()-t0>1800+snap*2500&&snap<5)await v.snap('run'+snap++)
    if(s.thief.near?.kind==='run')await v.key('KeyE')
    n++
   }
   await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft')
   console.log('after',((Date.now()-t0)/1000).toFixed(1),JSON.stringify((await v.state()).thief))
   await wait(500);await v.snap('caught')
   if((await v.state()).mode==='dialog'||(await v.state()).thief.page){await v.until(s=>s.mode==='dialog');await wait(400);await v.snap('dialog');const to=process.env.CHOICE||'watch';await page.click(`[data-to="${to}"]`);await wait(700);await v.snap(to);await wait(1600);await v.snap(to+'2');await v.key('Escape');await wait(1500);await v.snap(to+'-after')}
  }
 }
 assert.deepEqual(v.errors,[]);console.log('ok thief',part)
}catch(e){await v.snap('failed');throw e}finally{await v.close()}
