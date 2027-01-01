// A winding tunnel in the real page: the blueprint, the ride round a bend,
// torches on the rock, and taking it all out again from the building view.
import assert from 'node:assert/strict'
import {strokes} from '../shared/rules.js'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const X=-20992,Z=384,Y=-100,way=i=>.65+1.05*Math.sin(i/7),line=[]
let v,me
const limit=setTimeout(()=>process.emit('SIGALRM'),105000)
try{
 v=await voyage('tunnel-kit',({world,p,w,ashore})=>{me=p
  w.time=700;p.shipless=false;p.ship.active=false
  let x=X,z=Z,y=Y
  for(let i=0;i<=88;i++){line.push([x,y,z]);const e={x,y:y+1,z,r:1.55,lo:y,hi:y+2.6};world.earth.push(e);world.atlas.apply(e);x+=.5*Math.sin(way(i/2));z-=.5*Math.cos(way(i/2));y-=i%4===3?.12:0}
  ashore(line[4][0],line[4][2],line[4][1]);p.travel.yaw=way(2);p.district=''
  p.tool='shovel';p.belt=['shovel','lantern','pick'];p.gear.shovel=true;p.goods.wood=80;p.goods.ore=40
 },{quality:'high',options:{scale:1},width:1600,height:900})
 const {page}=v,stroke=strokes.findIndex(s=>s.fit==='track')
 const state=()=>page.evaluate(()=>({plan:kw.trackPlan&&{length:kw.trackPlan.length,error:kw.trackPlan.error},rails:kw.w.province.mineRails?.map(t=>t.length)||[],torches:kw.w.province.builds.filter(b=>b.kind==='torch'&&b.done).length,rung:kw.walker.rung?.at,yaw:kw.walker.yaw,remove:kw.survey?.remove?.name,error:kw.survey?.error,mode:kw.mode}))
 await page.evaluate(([stroke,yaw])=>{kw.stroke=stroke;Object.assign(kw.walker,{yaw,pitch:-.42})},[stroke,way(3)]);await wait(1500)
 let s=await state();console.log(s);console.log(await page.evaluate(()=>{const w=kw.walker,a=kw.trackAim,c=kw.shore;return {w:[w.x,w.y,w.z,w.yaw,w.pitch,w.rung],a,floor:c.floor(a.x,w.y+.5,a.z),top:c.source.height(a.x,a.z),cuts:c.map.size,stroke:kw.stroke}}),line[4],line[6]);assert.ok(s.plan?.length>20,JSON.stringify(s.plan));await v.snap('blueprint')
 for(let i=0;i<14;i++)await page.keyboard.press('BracketRight');await wait(500);await v.snap('blueprint-turned')
 await page.evaluate(()=>{kw.trackTurn=0});await wait(500)
 await page.mouse.click(800,450);await wait(900);s=await state();console.log('laid',s.rails);if(!s.rails.length){await page.evaluate(()=>kwSend('expedition',{op:'attack',tool:'shovel',stroke:kw.stroke,track:kw.trackAim}));await wait(900);s=await state();console.log('sent by hand',s.rails)}
 assert.equal(s.rails.length,1)
 for(const fit of ['prop','ladder','hoist']){await page.evaluate(n=>{kw.stroke=n;kw.trackTurn=0},strokes.findIndex(s=>s.fit===fit));await wait(700);console.log(fit,await page.evaluate(()=>({text:kw.trackPlan?.text,error:kw.trackPlan?.error,boxes:kw.trackPlan?.boxes?.length})));if(fit==='prop')await v.snap('blueprint-prop')}
 await page.evaluate(()=>{kw.p.tool='hands'});await page.keyboard.press('Digit2')
 // Torches down one side and the other.
 for(const [i,turn] of [[8,1.4],[20,-1.4],[34,1.4],[46,-1.4]]){
  await page.evaluate(([x,y,z,yaw])=>{Object.assign(kw.walker,{x,y,z,yaw,pitch:.12});kw.walker.rung=undefined},[line[i][0],line[i][1]+.05,line[i][2],way(i/2)+turn]);await wait(350)
  Object.assign(me.travel,{x:line[i][0],y:line[i][1],z:line[i][2]});await wait(200)
  await page.keyboard.press('KeyB');await wait(500)
  await page.evaluate(()=>{const g=kw;g.survey.palette=false;g.survey.kind='torch';delete g.survey.house;g.survey.room=null});await wait(500)
  s=await state();console.log('torch',i,s.mode,s.error);if(i===8){await v.snap('torch-blueprint');console.log(await page.evaluate(()=>{const {ghost,first,x,kind}=kw.survey,w=kw.walker;return {ghost,first,kind,y:w.y,h:kw.shore.source.height(w.x,w.z),cave:w.cave}}))}
  await page.evaluate(()=>{const b=kw.survey.ghost;kwSend('expedition',{op:'plan',...b})});await wait(400);await page.keyboard.press('Escape');await wait(200)
 }
 s=await state();console.log('torches',s.torches)
 const look=async(name,i,pitch=-.1,yaw=0)=>{await page.evaluate(([x,y,z,yaw,pitch])=>{Object.assign(kw.walker,{x,y,z,yaw,pitch});kw.clean=true},[line[i][0],line[i][1]+.05,line[i][2],way(i/2)+yaw,pitch]);await wait(900);await v.snap(name);await page.evaluate(()=>{kw.clean=false})}
 await look('lit-1',14);await look('lit-2',30,-.2);await look('torch-near',18,.05,-.9)
 // Look at the track in the building view and hold X.
 await page.evaluate(([x,y,z,yaw])=>{Object.assign(kw.walker,{x,y,z,yaw,pitch:-.5})},[line[10][0],line[10][1]+.05,line[10][2],way(5)]);await page.keyboard.press('KeyB');await wait(600);await page.evaluate(()=>{kw.survey.palette=false});await wait(400)
 Object.assign(me.travel,{x:line[10][0],y:line[10][1],z:line[10][2]});await wait(300);s=await state();console.log('aimed at',s.remove,s.mode);await page.keyboard.down('KeyX');await wait(1700);await v.snap('removing');await page.keyboard.up('KeyX');await wait(500);s=await state();console.log('rails left',s.rails.length);assert.equal(s.rails.length,0)
 console.log('errors',v.errors.slice(0,3));assert.deepEqual(v.errors,[])
}finally{clearTimeout(limit);await v?.close()}
