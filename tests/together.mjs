import {setRank} from '../shared/growth.js'
// Two people side by side: is everybody they see in the same place in both
// pictures, and does one finish what the other began? node tests/together.mjs
import assert from 'node:assert/strict'
import {townAt} from '../shared/lakeside.js'
import {siteById} from '../shared/sites.js'
import {journeys,placement} from '../shared/wayfarers.js'
process.env.VITE_DIAG='1'
const {voyage,known,pulse,wait}=await import('./harness.mjs')
const place=process.argv[2]||'riviere-aux-joncs',road=place==='road'
const delay=Number(process.env.DELAY||0),duel=place!=='rider'&&process.env.FIGHT!=='0'
let target,gun='pistol'
const v=await voyage('together-'+place+'-'+delay,async({world,p,w})=>{
 const q=world.add('iris','Iris');w.time=700
 let x,z,yaw=0,s
 if(place==='deck'){
  const {poseOf}=await import('../server/galleys.js'),{toWorld,Y2}=await import('../shared/galleyDeck.js')
  const id='augusta';w.time=560;s=poseOf(world,id);target='galley.augusta.master';gun='pistol'
  for(const [o,u] of [[p,-.7],[q,.7]]){
   const y=Y2,z=10.8
   o.travel={...toWorld(s,u,z),y,deck:{id,x:u,z,y,yaw:0},yaw:s.yaw,pitch:-.1,steps:0}
   o.line={paid:id}
  }
 }else if(place==='own'){
  const {newcomer}=await import('../shared/holds.js')
  x=-18390;z=2271
  p.travel={x,z:z+6,y:world.atlas.height(x,z+6),steps:0,yaw:0,pitch:0};p.goods.wood=2
  world.action(p,{type:'expedition',op:'plan',kind:'camp',x,z,r:0})
  const h=w.province.holds[0],d=w.province.hearths[h.id]
  for(let i=0;i<4;i++)d.folk.push({...newcomer(++w.serial,d.folk),x:x+i*1.6,z:z+3,a:'idle',at:700,c:700})
  target='worker.'+h.id+'.'+d.folk[0].id;z+=8
 }else if(place==='hunt'){
  const {clearing}=await import('./huntSites.mjs')
  const at=clearing(world,p,'bear',17);target=at.id;x=p.travel.x;z=p.travel.z;gun='musket'
 }else if(place==='farm'){
  const {homeById}=await import('../shared/farmFolk.js'),{neighbours}=await import('../server/citizens.js')
  const h=homeById(world.atlas.source,'farm-105.-27')
  target=h.id+'.elder';const at=neighbours(world,h).find(t=>t.key===target)
  x=at.x;z=at.z+4.7
 }else if(place==='rider'){
  const j=journeys.find(j=>j.role==='racer'&&j.kind==='horse'),at=placement(j,718)
  x=at.x+5*Math.cos(at.yaw);z=at.z+5*Math.sin(at.yaw);target=j.id
 }else if(road){
  const j=journeys.find(j=>j.role==='axle'),at=placement(j,700)
  x=at.x;z=at.z+5;target=j.id
 }else if(place==='town'){
  const {townSpot}=await import('./townSpot.mjs'),t=townSpot('west',-2.3,-23.7)
  x=t.x+3.2;z=t.z-5.4;target='town.west.2'
 }else if(place==='camp'){
  const {byRoad}=await import('../shared/marches.js'),c=byRoad.get('road-ash')
  const {nearbyGrove}=await import('../shared/grove.js')
  x=c.x-6;z=c.z+9;target=++w.serial
  for(const n of nearbyGrove(world.atlas.source,x,z,35))w.province.felled[n.id]=-1
  Object.assign(w.province.encounters[c.id],{spawned:true,looted:false,cleared:false,discovered:true})
  w.province.enemies.push({id:target,hp:84,kind:'bandit',name:'Hugh',wild:true,index:0,group:c.id,x,z:z-6,y:world.atlas.height(x,z-6),angle:Math.PI,walk:0,stun:900,next:900,wind:0,beat:0})
 }else{
  s=[...siteById.values()].find(s=>s.settle?.id===place)
  // Whoever is standing out of doors, with room to stand in front of them.
  const {personAt}=await import('../shared/settle/kit.js'),{siteBlocked}=await import('../shared/sites.js')
  for(let i=0;i<20&&s.settle.people.filter(o=>{const at=personAt(s,o,w.time+30);return !at.hidden&&!at.indoors&&!at.moving}).length<3;i++)w.time+=50
  const out=s.settle.people.map(o=>({o,at:personAt(s,o,w.time+30)})).filter(({at})=>!at.hidden&&!at.indoors&&!at.moving).map(({o,at})=>({o,x:s.x+s.c*at.x+s.n*at.z,z:s.z-s.n*at.x+s.c*at.z}))
  const who=out.find(q=>q.o.id==='octave')||out.find(q=>![-1,0,1].some(d=>siteBlocked(q.x+d,world.atlas.height(q.x+d,q.z+5),q.z+5)))||out[0]
  x=who.x;z=who.z+5;target=s.id+'.'+who.o.id
 }
 for(const [o,dx] of [[p,-1],[q,1]]){
  o.shipless=false;o.district=place==='town'?'west':''
  if(place!=='deck')o.travel={x:x+dx,z,y:townAt(world.atlas,x+dx,z)?.ground(x+dx,z)??world.atlas.height(x+dx,z),yaw,pitch:-.04,steps:0}
  o.tool='hands';o.safe=1e9
  const k=o===p?gun:'musket'
  o.gear[k]=true;o.belt=['axe','pick','shovel','sword',k,'hammer',null,'lantern']
  o.loaded={[k]:1};if(place==='own'){o.gear.pistol=true;o.belt[5]='pistol';o.loaded.pistol=1}setRank(o,'marksman',45);Object.assign(o.goods,{ammo:5})
 }
},{width:960,height:600})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:960,height:600}}),b=await ctx.newPage();b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
// Delay the second connection in both directions. Chrome's network throttling
// affects the handshake but not WebSocket messages.
if(delay)await b.addInitScript(ms=>{
 const Native=WebSocket
 window.WebSocket=class extends Native{
  constructor(...args){
   super(...args)
   const queued=new WeakSet()
   this.addEventListener('message',event=>{
    if(queued.has(event))return
    event.stopImmediatePropagation()
    const copy=new MessageEvent('message',{data:event.data})
    queued.add(copy);setTimeout(()=>this.dispatchEvent(copy),ms/2)
   })
  }
  send(data){setTimeout(()=>{if(this.readyState===1)super.send(data)},ms/2)}
 }
},delay)

// Compare feet at world transforms. A character swaps from a skinned mesh
// to a body instance at a different distance on each machine.
const watch=(p,ms)=>p.evaluate(ms=>new Promise(done=>{
 const frames=[],end=performance.now()+ms,scene=kw.scenery
 function look(ms){
  const out=[],q=kw.walker
  scene.updateMatrixWorld()
  function add(matrix,key){
   const e=matrix.elements
   if(Math.hypot(e[12]-q.x,e[14]-q.z)<70)out.push([e[12],e[13],e[14],String(key)])
  }
  const m=scene.matrix.clone(),seen=new Set()
  scene.traverseVisible(o=>{
   if(o.shotCrowd){
    for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
     add(m,o.shotIds[i]??'throng')
    }
   }
   if(!o.isSkinnedMesh||!o.skeleton||seen.has(o.skeleton))return
   seen.add(o.skeleton)
   let r=o,root=o.parent,key
   while(r){if(r.shotBones||r.shotId!=null){root=r;key=r.shotId;break}r=r.parent}
   if(root.name==='player'&&key==null)return
   add(root.matrixWorld,key??(root.name||o.name||o.skeleton.bones[0]?.name))
  })
  frames.push([(performance.timeOrigin+ms)/1000,out,q.x,q.z,kw.w.time])
  if(performance.now()<end)requestAnimationFrame(look)
  else done(frames)
 }
 requestAnimationFrame(look)
}),ms)
function compare(A,B){
 const off=[],lone={},worst={},standing={}
 // Determine motion separately on each side. Two stationary actors
 // with a constant offset must still count against the standing limit.
 function spans(frames){
  const span={}
  for(const [,list] of frames)for(const [x,y,z,id] of list){
   const start=span[id]??=[x,z,0]
   start[2]=Math.max(start[2],Math.hypot(x-start[0],z-start[1]))
  }
  return span
 }
 const aSpan=spans(A),bSpan=spans(B)
 for(const [t,list,x,z] of A){
  const [u,other,X,Z]=B.reduce((a,b)=>Math.abs(t-b[0])<Math.abs(t-a[0])?b:a)
  if(Math.abs(u-t)>.016)continue
  const left=new Set(other)
  function inside(k){return Math.max(Math.hypot(k[0]-x,k[2]-z),Math.hypot(k[0]-X,k[2]-Z))<60}
  function missing(k){if(inside(k))lone[k[3]]=(lone[k[3]]||0)+1}
  for(const k of list){
   const key=k[3]
   let match,d=Infinity
   for(const o of left)if(o[3]===key){
    const gap=Math.hypot(o[0]-k[0],o[2]-k[2])
    if(gap<d){match=o;d=gap}
   }
   if(!match){missing(k);continue}
   left.delete(match)
   if(!inside(k)&&!inside(match))continue
   off.push(d);worst[key]=Math.max(worst[key]||0,d);if(Math.max(aSpan[key][2],bSpan[key][2])<.02)standing[key]=worst[key]
  }
  for(const o of left)missing(o)
 }
 off.sort((a,b)=>a-b)
 if(place==='rider')assert.ok(aSpan[target]?.[2]>2&&bSpan[target]?.[2]>2,'both see horse and rider pass')
 const rank=Object.entries(worst).sort((a,b)=>b[1]-a[1]).slice(0,10)
 console.log('worst by actor',JSON.stringify(rank),'lone',JSON.stringify(lone))
 console.log(place,delay,'samples',off.length,'median',off[off.length>>1],'p95',off[Math.floor(.95*off.length)],'max',off.at(-1),'standing',Math.max(0,...Object.values(standing)),'unmatched',Object.values(lone).reduce((a,b)=>a+b,0))
 return {samples:off.length,worst:off.at(-1),still:Math.max(0,...Object.values(standing)),lone}
}
async function shoot(page,warning=false){
 await page.bringToFront()
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(480,300)
 await page.keyboard.press(warning?'Digit6':'Digit5')
 await wait(520+delay)
 await page.mouse.down({button:'right'})
 try{
  await wait(400+delay)
  const aimed=await aim(page)
  console.log('aim',aimed)
  await page.mouse.down();await page.mouse.up()
  await wait(220+delay)
 }finally{await page.mouse.up({button:'right'})}
}
function aim(page){
 return page.evaluate(async id=>{
   for(let i=0;i<40;i++){
    const q=kw.walker,s=JSON.parse(render_game_to_text()),k=.000021*(s.sensitivity||100)
    let goal
    kw.scenery.traverseVisible(o=>{
     if(o.shotId===id&&o.shotBones)goal=o.shotBones.chest?.matrixWorld.elements
     if(o.shotCrowd)for(let j=0;j<o.count;j++)if(o.shotIds[j]===id){
      const m=o.matrixWorld.clone();o.getMatrixAt(j,m);m.premultiply(o.matrixWorld)
      goal=o.shotCrowd(j,m).chest.matrixWorld.elements
     }
    })
    if(!goal)return {missing:id,mode:s.mode}
    const eye=kw.gun?.sight?.(kw.p.tool==='hands'?'musket':kw.p.tool)?.eye||{x:q.x,z:q.z,y:q.y+1.67}
    const dx=goal[12]-eye.x,dz=goal[14]-eye.z,dy=goal[13]-eye.y
    const yaw=Math.atan2(dx,-dz)-q.yaw,pitch=Math.atan2(dy,Math.hypot(dx,dz))
    const x=Math.round(Math.atan2(Math.sin(yaw),Math.cos(yaw))/k),y=Math.round((q.pitch-pitch)/k)
    if(Math.abs(x)+Math.abs(y)<=2)return [kw.p.tool,kw.p.loaded,x,y]
    document.dispatchEvent(new PointerEvent('pointermove',{movementX:Math.max(-105,Math.min(105,x)),movementY:Math.max(-86,Math.min(86,y))}))
    await new Promise(resolve=>requestAnimationFrame(resolve))
   }
   return {timeout:true,tool:kw.p.tool}
  },target)
}
async function check(label){
 // Wait for both clients to receive the shot, bounded even if one
 // never gets the update. The shooter may still have the round loaded.
 const start=Date.now()
 let seen
 do{
  seen=await Promise.all([a,b].map(page=>page.evaluate(id=>{
    const v=kw.w.province,c=v.casualties?.[id]||v.enemies.find(e=>e.id===id)||kw.w.traffic?.find(e=>e.id===id)||v.tracks[id]
    return {hp:c?.hp,dead:!!v.bodies?.some(o=>o.actor===id)||c?.hp===0,tool:kw.p.tool,loaded:kw.p.loaded,others:Object.keys(v.casualties||{})}
  },target)))
  if(seen.every(o=>label==='finish'?o.dead:o.hp>0&&o.hp<({hunt:166,camp:84,road:70}[place]||96)))break
  await wait(40)
 }while(Date.now()-start<2000)
 console.log(label,target,seen,'waited',Date.now()-start)
 await Promise.all([a,b].map((p,i)=>p.screenshot({path:v.out+'/'+label+i+'.jpg',type:'jpeg'})))
 return seen
}
try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 for(let i=0;i<300&&!await b.evaluate(()=>{try{return document.getElementById('loading')?.hidden&&kw.settled&&JSON.parse(window.render_game_to_text()).mode==='play'}catch{return false}});i++)await wait(200)
 await Promise.all([a,b].map(p=>p.waitForFunction(()=>(kw.townAt?.()?.port.id!=='west'||kw.towns.count()>50)&&!kw.towns.throng.busy(),null,{timeout:75000})))
 await wait(place==='town'?6500:3500);const [A,B]=await Promise.all([watch(a,5000),watch(b,5000)])
 await a.screenshot({path:v.out+'/a.jpg',type:'jpeg'});await b.screenshot({path:v.out+'/b.jpg',type:'jpeg'})
 const {writeFileSync}=await import('node:fs')
 writeFileSync(v.out+'/positions.json',JSON.stringify({A,B}))
 console.log(v.out)
 const result=compare(A,B)
 if(duel){
  // Both players face the same target before the first picture.
  await b.bringToFront()
  if(!await b.evaluate(()=>!!document.pointerLockElement))await b.mouse.click(480,300)
  await wait(200);await aim(b)
  // The first accidental hit on a friend is a warning.
  if(place==='own'){await shoot(a,true);await wait(1000)}
  await shoot(a);const hit=await check('wound')
  if(place==='own'){await shoot(b,true);await wait(1000)}
  await shoot(b);const end=await check('finish')
  const full={hunt:166,camp:84,road:70}[place]||96
  assert.ok(hit[0].hp>0&&hit[0].hp<full&&hit[0].hp===hit[1].hp&&end.every(o=>o.dead))
 }
 console.log('errors',v.errors.length,v.errors[0])
 assert.equal(v.errors.length,0)
 assert.ok(result.samples>0)
 assert.deepEqual(result.lone,{})
 assert.ok(result.still<.05,'standing '+result.still)
 assert.ok(result.worst<.35,'moving '+result.worst)
}finally{await v.close()}
