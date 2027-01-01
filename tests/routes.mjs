// Trade from a town of one's own, with the mouse and the keys: a route for a
// barge, the prices of the stall, what a yard makes, and buying at the stall.
//  OUT=dir SIZE=1280x720 VITE_DIAG=1 node tests/routes.mjs
import assert from 'node:assert/strict'
import {voyage} from './harness.mjs'
import {outpostError} from '../shared/lakeside.js'
import {moorage} from '../shared/works.js'
import {tickHolds} from '../server/holds.js'
const {sin,cos,PI,hypot,round,atan2}=Math,[width,height]=(process.env.SIZE||'1440x860').split('x').map(Number)
let home,landings,stall,yard,other
const t0=performance.now(),since=s=>console.log(s,((performance.now()-t0)/1000).toFixed(1)+" s")
const v=await voyage('routes',({world,p,w,ashore})=>{
 const V=w.province,H=world.atlas,near=(x,z)=>{p.travel={x:x+5,y:H.height(x+5,z+6),z:z+6,yaw:0,pitch:0,steps:0}}
 const act=a=>world.action(p,{type:'expedition',op:'plan',...a}),tick=n=>{for(let i=0;i<n*10;i++){w.time=round((w.time+.1)*10)/10;tickHolds(world)}}
 const found=(X,Z,grade,stock)=>{
  p.goods.wood=20;near(X,Z);act({kind:'camp',x:X,z:Z,r:0});const h=V.holds.at(-1);assert.equal(h?.x,X,'the fire is lit');h.grade=grade;Object.assign(V.hearths[h.id].stock,stock);return h
 }
 const landing=h=>{
  let best=null;for(let x=h.x-110;x<h.x+110;x+=2)for(let z=h.z-110;z<h.z+110;z+=2)if(hypot(x-h.x,z-h.z)<108&&H.height(x,z)>.05&&H.height(x,z)<1.7)for(let r=0;r<4;r++)if(!outpostError(V,H,{kind:'wharf',x,z,r})){const L=moorage({x,z,r},H).jetty;if(!best||L<best.L)best={x,z,r,L}}
  if(!best)return null;near(best.x,best.z);act({kind:'wharf',...best});return V.builds.at(-1).kind==='wharf'?V.builds.at(-1):null
 }
 const put=(h,kind,from=9)=>{for(let q=from;q<90;q+=2)for(let i=0;i<20;i++){const x=round(h.x+q*sin(i*PI/10)),z=round(h.z+q*cos(i*PI/10));if(outpostError(V,H,{kind,x,z,r:0}))continue;near(x,z);const n=V.builds.length;act({kind,x,z,r:0});if(V.builds.length>n)return V.builds.at(-1)}}
 const rich={wood:900,stone:260,ore:60,food:240,fish:90,gold:400,sugar:0,cloth:0,tools:0,furs:0,grain:0}
 w.time=300;home=found(-18390,2271,3,rich);landings=[landing(home),landing(home)].filter(Boolean);put(home,'store');for(let i=0;i<3;i++)put(home,'cabin');stall=put(home,'market',7);yard=put(home,'smithy',14)
 other=null;for(let r=700;r<6000&&!other;r+=300)for(let i=0;i<16&&!other;i++){
  const x=round(home.x+r*sin(i*PI/8)),z=round(home.z+r*cos(i*PI/8));if(!(H.height(x,z)>.6)||hypot(x-home.x,z-home.z)<400)continue
  const n=V.holds.length;near(x,z);p.goods.wood=20;act({kind:'camp',x,z,r:0});if(V.holds.length===n)continue
  const h=V.holds.at(-1);h.grade=2;h.name='Second Fire';if(landing(h))other=h
 }
 for(const b of V.builds){b.done=true;b.count=b.total;b.paid={...b.cost}}
 const D=V.hearths[home.id];for(let i=0;i<20000&&D.folk.length<5;i++){tick(.1);D.next=0;if(D.boat){D.boat.in=Math.min(D.boat.in,w.time);D.boat.stay=0}}
 D.next=1e9;D.folk.forEach((q,i)=>{const b=[landings[0],landings[0],stall,yard,landings[1]||landings[0]][i];q.j=b?.id||0;q.own=0});for(const d of Object.values(V.hearths))d.next=1e9
 w.time=round(w.time/2400)*2400+500;tick(2);p.gold=300;p.goods.wood=0;p.shipless=false
 const a=atan2(home.x-stall.x,stall.z-home.z);ashore(stall.x+3*sin(a),stall.z-3*cos(a),undefined,a+PI)
 since('set up'); console.log('landings',landings.length,'stall',!!stall,'smithy',!!yard,'second town',other&&round(hypot(other.x-home.x,other.z-home.z))+' m','people',D.folk.length)
},{width,height,options:{god:true}})
since('in the game');const {page,wait,snap}=v,town=()=>page.evaluate(id=>JSON.parse(JSON.stringify({...window.kw.hearths[id],stock:window.kw.w.province.holds.find(h=>h.id===id).stock,gold:window.kw.p.gold,goods:window.kw.p.goods})),home.id)
const tab=async name=>{await page.locator('.hb .tabs button').filter({hasText:new RegExp('^'+name)}).click();await wait(350)}
try{
 await wait(1500);await snap('at-the-stall');console.log('prompt:',(await v.state()).prompt)
 await v.key('KeyG');await page.waitForSelector('.hb',{timeout:6000});await wait(400)
 await tab('Routes');await snap('routes-before')
 const b=landings[0].id;await page.click(`[data-hb="route/pick/${b}"]`);await wait(200)
 const first=page.locator('.rt-port[data-hb^="route/to/"]:not([data-hb*="town."])').first(),to=(await first.getAttribute('data-hb')).split('/')[2];await first.click();await wait(300)
 await page.click('[data-hb="route/send/wood"]');await wait(200);await snap('routes-chosen');console.log(await page.locator('.rt-sum p').innerText())
 await page.click('[data-hb="route/go"]');await wait(900);let d=await town();assert.equal(d.lines[b].to,to);assert.equal(d.lines[b].send,'wood');console.log('ok a route to',to);await snap('routes-set')
 if(landings[1]&&other){
  await page.click(`[data-hb="route/pick/${landings[1].id}"]`);await wait(200);await page.click(`[data-hb="route/to/town.${other.id}"]`);await wait(200);await snap('routes-town')
  await page.click('[data-hb="route/go"]');await wait(900);d=await town();assert.equal(d.lines[landings[1].id].to,'town.'+other.id);console.log('ok a route to a town of one’s own')
 }
 await tab('Market');await snap('market')
 await page.locator('[data-hb^="price/wood/sell/"]').last().click();await wait(500);d=await town();assert.ok(d.board.wood.sell>20);console.log('ok timber now sells at',d.board.wood.sell)
 await page.locator('[data-hb^="price/ore/buy/"]').last().click();await wait(500);d=await town();assert.ok(d.board.ore.buy>0&&d.board.ore.to>0);console.log('ok buys iron at',d.board.ore.buy,'until',d.board.ore.to);await snap('market-set')
 await tab('Work');await snap('work');if(yard){await page.click(`[data-hb="makes/${yard.id}/tools"]`);await wait(700);await snap('work-tools');assert.equal(await page.evaluate(id=>window.kw.w.province.builds.find(b=>b.id===id).makes,yard.id),'tools');console.log('ok the smithy makes tools')}
 await tab('Stores');await snap('stores')
 for(let i=0;i<3&&(await v.state()).mode!=='play';i++){await page.keyboard.press('Escape');await wait(500)}
 await page.evaluate(id=>{window.kw.town.counter(id)},home.id);await page.waitForSelector('.counter .mk',{timeout:4000});await wait(300);await snap('counter')
 const was=await town();await page.click('[data-hold="deal/buy/wood/10"]');await wait(700);d=await town();assert.equal((d.goods.wood||0)-(was.goods.wood||0),10);assert.ok(d.gold<was.gold);console.log('ok bought ten timber at the stall for',was.gold-d.gold);await snap('counter-bought')
 await page.keyboard.press('Escape');await wait(400);await v.key('KeyM');await wait(1500);await snap('chart')
 assert.deepEqual(v.errors,[])
}catch(e){await snap('failed');throw e}finally{await v.close()}
process.exit()
