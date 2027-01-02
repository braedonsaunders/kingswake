import {setRank} from '../shared/growth.js'
// Fights played through, filmed and measured. SCENE=guard|guards|bandits|sniper|bear
// RTT=0,60,150 node tests/fights.mjs. PAD=1 fights with the controller and counts what it felt.
// TWO=1 puts a second person in another browser beside it, watching the same fight.
// WIDE=0.05 fires one shot that many radians to the side and then only watches.
import {voyage,wait,known,pulse} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {tape,record,sheet,judge} from './fightTape.mjs'
import {fightLine} from './fightLine.mjs'
import {World} from './sailors.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
process.env.VITE_DIAG='1'
const scene=process.env.SCENE||'guard',rtts=(process.env.RTT||'0,150').split(',').map(Number)
const {atan2,hypot}=Math
const OUT=process.env.OUT||'output/fights/'+scene

// A town to fight a watch in: the first one a new arrival wakes up.
function town(){
 const w=new World(),p=w.add('scout','Scout')
 w.action(p,{type:'expedition',op:'land'});w.tick()
 const post=w.watch.posts.values().next().value
 return {d:post.d,id:post.d.port.id}
}
const foes={
 guard:{watch:1},guards:{watch:2},
 bandits:{camp:['bandit','bandit','bandit'],at:8},
 sniper:{camp:['marksman'],at:60},
 bear:{beast:'bear',at:14}
}[scene]
// Sixty metres of dry, open ground runs east from the west road camp; north of the ash one is lake.
const place=foes.watch&&town(),camp=byRoad.get(scene==='sniper'?'road-west':'road-ash'),face=scene==='sniper'?Math.PI/2:0
let origin
const setup=({world,p,w,ashore})=>{
 w.time=700;p.shipless=false;setRank(p,'block',20)
 p.gear.pistol=p.gear.musket=true;p.belt=['sword','pistol','musket',null,'axe','lantern']
 Object.assign(p.goods,{ammo:60});p.loaded={pistol:6,musket:1}
 p.tool='sword'
 if(place){
  const q=place.d.world(0,18);origin={x:q.x,z:q.z,y:place.d.level(0,18),yaw:0}
  p.justice={level:3,port:place.id,grace:0,pursuit:true,fine:80,charge:'assault'}
 }else{
  const x=camp.x-6,z=camp.z+9
  origin={x,z,yaw:face}
  for(const n of nearbyGrove(world.atlas.source,camp.x,camp.z,90))w.province.felled[n.id]=-1
  Object.assign(w.province.encounters[camp.id],{spawned:true,looted:false,cleared:false,discovered:true})
 }
 ashore(origin.x,origin.z,origin.y,origin.yaw);p.district=place?'west':''
 if(process.env.TWO){
  // A few steps behind and to one side, looking at where the fight will be.
  const q=world.add('iris','Iris'),x=origin.x+4,z=origin.z+3
  q.shipless=false;q.travel={x,z,y:world.atlas.height(x,z),yaw:atan2(-4,7),pitch:-.08,steps:0};q.district=p.district
 }
}
// Puts them on the ground in front of the player, ready but not yet swinging.
const stage={
 watch:({world,w,p,arg})=>{
  const post=world.watch.posts.get(arg.port),t=p.travel
  if(!post)return null
  post.reserve=0;post.quiet=w.time+999
  Object.assign(p.justice,{level:3,port:arg.port,grace:0,pursuit:true})
  p.hp=100;p.safe=0
  post.all??=post.guards
  post.guards=post.all.slice(0,arg.n).map((g,i)=>{
   // Somewhere open and level, eight paces off or as near that as the street allows.
   let at
   for(let k=0;k<80&&!at;k++){
    const a=t.yaw+(i-(arg.n-1)/2)*.55+(k%2?1:-1)*Math.ceil(k/2)*.16,r=8-(k>>4)
    const x=t.x+Math.sin(a)*r,z=t.z-Math.cos(a)*r,y=post.d.ground(x,z)
    if(!post.d.blocked(x,z)&&Math.abs(y-t.y)<.6&&(world.clearTo?.(t,{x,y,z})??true))at={x,y,z}
   }
   return Object.assign(g,at,{hp:g.maxHp,target:p.id,down:0,stun:0,wind:0,next:w.time+.8,angle:Math.atan2(t.x-at.x,t.z-at.z),path:[{...at},{...at}],leg:0,wait:w.time+99,trail:null})
  })
  return post.guards.map(g=>g.id)
 },
 beast:({world,w,p,arg,quarry})=>{
  const m=world.marches,t=p.travel,id='fight/0',x=t.x+Math.sin(t.yaw)*arg.at,z=t.z-Math.cos(t.yaw)*arg.at
  p.hp=100;p.safe=0
  m.hunt.herds.set(id,{id:'fight',kind:arg.kind,x,z,n:1,r:30,seed:1})
  m.hunt.animals[id]=m.w.tracks[id]={id,group:'fight',index:0,beast:true,testing:true,kind:arg.kind,name:'Black bear',hp:quarry[arg.kind].hp,scale:1,x,z,y:world.atlas.height(x,z),yaw:t.yaw+Math.PI,beat:0,next:m.w.time+1,target:p.id,alert:m.w.time+60}
  return [id]
 },
 camp:({world,p,arg,fighters})=>{
  const m=world.marches,w=m.w,t=p.travel;p.hp=100;p.safe=0
  w.enemies=w.enemies.filter(e=>e.group!==arg.group)
  return arg.kinds.map((kind,i)=>{
   const a=t.yaw+(i-(arg.kinds.length-1)/2)*.5,x=t.x+Math.sin(a)*arg.at,z=t.z-Math.cos(a)*arg.at
   const marks=kind==='marksman',k=marks?'musketeer':kind
   const e={id:++w.serial,hp:marks?168:fighters[k].hp,full:marks?168:fighters[k].hp,name:marks?'Marksman':fighters[k].name,kind:k,danger:marks?'marksman':undefined,gun:marks?'musket':fighters[k].gun,size:marks?1.1:1,width:marks?1.03:1,
    wild:true,index:i,group:arg.group,x,z,y:world.atlas.height(x,z),angle:Math.atan2(t.x-x,t.z-z),walk:0,stun:0,next:w.time+1,wind:0,beat:i}
   w.enemies.push(e);return e.id
  })
 }
}
const line=fightLine()
let v
try{
 v=await voyage('fights-'+scene,setup,{width:1280,height:720,init:fakePad,preload:new URL('./fightFixture.mjs',import.meta.url).href,via:line.via,
  before:page=>page.addInitScript(tape)})
 const {page}=v,pad=thumbs(page,v.snap)
 let other
 if(process.env.TWO){
  const c=await page.context().browser().newContext({viewport:{width:960,height:540}})
  other=await c.newPage()
  other.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.message))
  await other.addInitScript(pulse);await other.addInitScript(tape)
  await other.addInitScript(()=>{localStorage.kwName='Iris';localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
  await known(other,page.url(),'Iris');await other.goto(page.url());await other.click('[data-do="continue"]')
  await other.waitForFunction(()=>window.kw&&document.getElementById('loading')?.hidden,null,{timeout:90000,polling:200})
 }
 const me=await page.evaluate(()=>window.kw.p.id)
 const read=()=>page.evaluate(()=>{
  const g=window.kw,t=g.walker,out=[]
  const add=(e,a)=>{if(a?.group&&e.hp>0){const o=a.group.position;out.push({id:e.id,x:o.x,y:o.y,z:o.z,hp:e.hp,left:e.wind?e.wind-g.w.time:0,move:e.move,gun:e.gun,stun:e.stun>g.w.time})}}
  for(const [e,a] of g.watchmen||[])add(e,a)
  for(const e of g.w.province.enemies||[])add(e,g.actorOf?.(e.id))
  for(const [id,a] of g.wild?.live||[]){const e=g.w.province.tracks?.[id];if(e)add(e,a.body)}
  return {x:t.x,y:t.y,z:t.z,yaw:t.yaw,pitch:t.pitch,hp:g.p.hp,tool:g.p.tool,guard:!!g.p.guard,reload:!!g.p.reload,loaded:g.p.loaded?.[g.p.tool],aim:!!g.aim,foes:out}
 })
 // Aim where the eye would, at the body as it is drawn.
 const turnTo=async(s,f,up=1.05,jit=0)=>{
  const d=hypot(f.x-s.x,f.z-s.z)
  await v.look(atan2(f.x-s.x,s.z-f.z)+jit,atan2(f.y+up-s.y-1.61,d),1)
 }
 const start=async()=>{
  if(foes.watch)return v.ask(stage.watch.toString(),{port:place.id,n:foes.watch})
  if(foes.beast)return v.ask(stage.beast.toString(),{kind:foes.beast,at:foes.at})
  if(foes.camp)return v.ask(stage.camp.toString(),{group:camp.id,kinds:foes.camp,at:foes.at})
  throw Error('No stage for '+scene)
 }
 // The same hands, on the mouse and keys or on the controller.
 const held=process.env.PAD?{
  guard:on=>pad.down('LT',on?1:0),
  strike:async()=>{await pad.down('RT');await wait(45);await pad.down('RT',0)},
  advance:on=>pad.stick('L',0,on?-1:0),
  reload:async()=>{await pad.down('Up');await wait(80);await pad.down('Up',0)}
 }:{
  guard:on=>page.mouse[on?'down':'up']({button:'right'}),
  strike:async()=>{await page.mouse.down();await wait(45);await page.mouse.up()},
  advance:on=>page.keyboard[on?'down':'up']('KeyW'),
  reload:()=>v.key('KeyR',80)
 }
 const summary={}
 for(const rtt of rtts){
  line.rtt=rtt;line.jitter=rtt?30:0
  const weapon=process.env.WEAPON||(scene==='sniper'?'musket':scene==='bandits'?'pistol':'sword')
  // Walk back to the mark, on foot, so that the page and the lake agree.
  const here=await read()
  if(hypot(here.x-origin.x,here.z-origin.z)>2.5)await v.walk(origin.x,origin.z,{run:true}).catch(e=>console.log(e.message.slice(0,90)))
  await v.face(origin.yaw,-.05)
  await v.key('Digit'+({sword:1,pistol:2,musket:3}[weapon]),120);await wait(900)
  await wait(rtt*2+200)
  // Any button says a controller is in the hands.
  if(process.env.PAD)await pad.press('R3')
  const fps=await page.evaluate(()=>new Promise(done=>{let n=0;const t=performance.now();const f=()=>{n++;performance.now()-t<1500?requestAnimationFrame(f):done(Math.round(n/1.5))};requestAnimationFrame(f)}))
  console.log('standing fps',fps)
  const ids=await start();if(!ids){console.log('nobody to stage');break}
  // The first of them may take a moment to be built.
  for(const end=Date.now()+6000;Date.now()<end&&!(await read()).foes.some(f=>ids.includes(f.id));)await wait(50)
  if(!(await read()).foes.some(f=>ids.includes(f.id)))console.log('never drawn',ids,await v.ask('({world})=>Object.keys(world.marches.hunt.animals).filter(k=>k.startsWith("fight")).concat(Object.keys(world.marches.w.tracks).filter(k=>k.startsWith("fight")))'),await page.evaluate(()=>[[...(window.kw.wild?.live?.keys()||[])].filter(k=>k.startsWith('fight')),Object.keys(window.kw.w.province.tracks||{}).filter(k=>k.startsWith('fight'))]))
  const stop=await record(v,OUT+'/rtt'+rtt,!process.env.NOFILM)
  const stopOther=other&&await record({page:other},OUT+'/rtt'+rtt+'/other',!process.env.NOFILM)
  const begun=Date.now(),mine={shots:0,parry:0,cut:0}
  let pressed=false,seenWind=0,raise=0,drop=0,quiet=Date.now()+700,reloads=0
  while(Date.now()-begun<(+process.env.LONG||22)*1000){
   const s=await read(),now=Date.now()
   const live=s.foes.filter(f=>ids.includes(f.id))
   if(!live.length||s.hp<=0)break
   const near=live.map(f=>({f,d:hypot(f.x-s.x,f.z-s.z)})).sort((a,b)=>a.d-b.d)
   const winding=near.find(o=>o.f.left>0&&!o.f.gun&&o.d<5),{f,d}=winding||near[0]
   await turnTo(s,f,weapon==='sword'?1.05:scene==='sniper'?1.3:1.1,(process.env.WIDE&&!mine.shots?+process.env.WIDE:(Math.random()-.5)*.012))
   if(weapon==='sword'){
    // A person takes a quarter of a second to see it coming.
    if(winding&&winding.f.left<.34+rtt/1000){
     if(!pressed){await held.guard(true);pressed=true;mine.parry++}
     drop=now+winding.f.left*1000+220
    }else if(pressed&&now>drop){await held.guard(false);pressed=false}
    else if(!pressed&&now>quiet&&d<2.55){await held.strike();mine.cut++;quiet=now+520}
    await held.advance(d>2.1&&!pressed)
   }else{
    if(!pressed){await held.guard(true);pressed=true;quiet=now+(scene==='sniper'?900:450)}
    if(now>quiet&&!s.reload&&s.loaded&&!(process.env.WIDE&&mine.shots)){
     await held.strike();mine.shots++;quiet=now+(weapon==='musket'?1500:800)
    }else if(!s.loaded&&!s.reload&&now>quiet){await held.reload();reloads++;quiet=now+600}
   }
   await wait(25)
  }
  await held.advance(false)
  await held.guard(false)
  const lasted=(Date.now()-begun)/1000
  await wait(1900)
  const log=await stop(),j=judge(log,me),end=await read()
  if(stopOther){
   const seen=await stopOther(),o=judge(seen,'iris')
   sheet(seen,'whole',seen.frames[0]?.t??0,{before:0,after:lasted*1000,cols:5,rows:5,width:384})
   const fell=o.events.find(e=>e.fatal)
   if(fell)sheet(seen,'fall',fell.t,{before:100,after:1700,cols:4,rows:5})
   console.log('the onlooker',JSON.stringify({...o,events:o.events.map(e=>e.kind+(e.fatal?' fatal':'')).join(' ')}))
  }
  const marks=[],keys=new Set()
  for(const e of j.events)if(['cut','heavy','counter','pierce','head','break','parry','block','hurt','crack','deflect','riposte','report'].includes(e.kind)){
   const key=e.kind+(e.fatal?' fatal':'')
   if(keys.has(key))continue
   keys.add(key);marks.push(e)
  }
  marks.slice(0,6).forEach(e=>sheet(log,key(e),e.t))
  const death=j.events.find(e=>e.fatal&&e.enemy!==me&&e.kind!=='hurt')
  if(death)sheet(log,'fall',death.t,{before:100,after:1700,cols:4,rows:5})
  sheet(log,'whole',log.frames[0]?.t??0,{before:0,after:lasted*1000,cols:5,rows:5,width:384})
  function key(e){return e.kind+(e.fatal?'-fatal':'')}
  summary[rtt]={rumbles:log.felt?.length??0,lasted,hp:end.hp,left:end.foes.filter(f=>ids.includes(f.id)).length,mine,reloads,...j}
  console.log(rtt,JSON.stringify({...summary[rtt],events:undefined}))
  console.log(j.events.map(e=>[e.t-Math.round(log.frames[0]?.t??0),e.kind,e.mine?'me':'',e.n??'',e.fatal?'FATAL':'',e.blade!=null?'blade '+e.blade:'',e.body!=null?'body '+e.body:''].filter(x=>x!=='').join(' ')).join(' | '))
  line.rtt=line.jitter=0;await wait(1200)
 }
 if(v.errors.length)console.log('ERRORS',v.errors.slice(0,5))
}finally{
 await v?.close();line.close()
}
