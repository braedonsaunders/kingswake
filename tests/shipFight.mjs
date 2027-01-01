// Ships in a fight at 6 knots: standing at the rail of own ship moving at 6 knots,
// firing across onto a moving enemy brig's deck (at 0 ms and 60 ms latency).
// Every aimed shot must hit, show at once and have its consequence; sailors stagger,
// fall with weight and tumble over the rail into the water; nobody jumps or vanishes.
//   DELAY=<ms to the server> TAG=<name> node tests/shipFight.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const {vessel,specs}=await import('../shared/navy.js')
const {form}=await import('../shared/hullDeck.js')
const name=process.env.TAG||'ship-fight'
const f=form('brig'),sy=f.sheer(0)+.05,lx=-(f.width(0)-.75)
const v=await voyage(name,({p,w})=>{
 w.time=+(process.env.T||700);p.shipless=false;p.district='';p.hp=100;p.god=false;p.atYard=false
 const s=p.ship,h=specs({...s,hull:'brig'})
 Object.assign(s,{hull:'brig',rev:1,active:true,anchor:false,sail:1,canvas:1/3,rig:28,x:-14000,z:-2200,yaw:0,speed:3.1,grace:1e9,ambush:1e9,total:0,hp:h.hp,crew:10})
 p.travel={x:s.x+lx,y:sy,z:s.z,yaw:-Math.PI/2,pitch:-.05,steps:0,deck:{id:'p:'+s.id,hull:'brig',visitor:p.id,x:lx,y:sy,z:0,yaw:-Math.PI/2}}
 Object.assign(p.gear,{repeater:true});p.belt=['repeater','musket','sword','axe','lantern']
 Object.assign(p.goods,{shot:200,powder:200,ammo:200});p.loaded={repeater:10}
},{width:1280,height:720,quality:'low'})
const {page}=v
try{
 const cur=await page.evaluate(()=>({x:kw.p.ship.x,z:kw.p.ship.z,yaw:kw.p.ship.yaw,speed:kw.p.ship.speed}))
 const foe=vessel(-900001,{x:cur.x-15,z:cur.z,yaw:cur.yaw},'brig')
 Object.assign(foe,{name:'The Raider',active:true,anchor:false,sail:1,canvas:1/3,rig:28,speed:cur.speed||3.1,crew:10,quiet:true,grace:1e9})
 v.enemy(foe)
 await page.waitForFunction(()=>[...kw.population.live.keys()].some(k=>k.startsWith('crew.-900001.')),null,{timeout:10000})
 await wait(900);await v.key('Digit1',140);await wait(700)
 await page.evaluate(ms=>{
  const send=WebSocket.prototype.send
  if(ms)WebSocket.prototype.send=function(d){setTimeout(()=>{if(this.readyState===1)send.call(this,d)},ms)}
  const S=window.S={shots:[],jumps:[],gone:[],frames:0,most:0,ownKt:[],foeKt:[]},was=new Map()
  let value=kw.feedback,last=performance.now()
  Object.defineProperty(kw,'feedback',{configurable:true,get:()=>value,set(f){value=f;const s=S.shots.at(-1);if(!s||!f||f.kind==='hurt')return;s.shown??=Math.round(performance.now()-s.at);if(f.n!=null)s.counted??=Math.round(performance.now()-s.at)}})
  addEventListener('mousedown',()=>{if(S.next){S.shots.push({...S.next,at:performance.now()});S.first??=performance.now()}},true)
  const dead=k=>kw.w.province.bodies?.some(b=>b.actor===k)||kw.w.province.casualties?.[k]?.hp===0
  const tick=(now=performance.now())=>{
   const dt=(now-last)/1000,w=kw.walker;last=now;S.frames++
   const live=kw.population.live;S.most=Math.max(S.most,live.size)
   const own=kw.p?.ship,foe=kw.w.fleet?.enemies?.find(e=>e.id===-900001)
   if(own)S.ownKt.push(Math.abs(own.speed||0)*1.94384)
   if(foe)S.foeKt.push(Math.abs(foe.speed||0)*1.94384)
   for(const [k,q] of live){
    const o=was.get(k)
    if(o){const d=Math.hypot(q.x-o.x,q.z-o.z),r=Math.hypot(q.x-w.x,q.z-w.z);if(r<60&&d>.1+9*dt)S.jumps.push([k,+d.toFixed(2),Math.round(r),q.clip,Math.round(dt*1000)])}
   }
   for(const [k,o] of was)if(!live.has(k)&&!dead(k)){const r=Math.hypot(o.x-w.x,o.z-w.z);if(r<60)S.gone.push([k,Math.round(r),o.clip])}
   was.clear();for(const [k,q] of live)was.set(k,{x:q.x,z:q.z,clip:q.clip})
   if(S.aim){
    const q=live.get(S.aim)
    if(q){const dx=q.x-w.x,dz=q.z-w.z,r=Math.hypot(dx,dz);w.yaw=Math.atan2(dx,-dz);w.pitch=Math.atan2(q.y+(/crouch|huddle|sit|sleep/.test(q.clip)?.5:1.15)-(w.y+1.6),r)}
   }
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  S.pick=()=>{
   const w=kw.walker,c=[]
   for(const [k,q] of kw.population.live){
    if(!k.startsWith('crew.-900001.'))continue
    const r=Math.hypot(q.x-w.x,q.z-w.z)
    if(r>1.5&&r<42&&!dead(k)&&Math.abs(q.y-w.y)<4&&!S.shots.some(s=>s.k===k&&s.miss>1))c.push([r,k,q.clip])
   }
   c.sort((a,b)=>a[0]-b[0])
   const q=c[0];S.aim=q?.[1];S.next=q&&{k:q[1],r:Math.round(q[0]),clip:q[2]};return !!q
  }
  S.hp=k=>[kw.w.province.casualties?.[k]?.hp,!!dead(k)]
 },+(process.env.DELAY||0))
 await page.evaluate(()=>S.pick());await wait(250);await v.snap('before')
 for(let i=0;i<+(process.env.N||14);i++){
  if(await page.evaluate(()=>kw.gun.left()<1)){await v.key('KeyR',80);await page.waitForFunction(()=>kw.gun.left()>=5&&!kw.p.reload,null,{timeout:20000}).catch(()=>console.log('RELOAD STUCK'))}
  if(!await page.evaluate(()=>S.pick())){console.log('nobody left on enemy deck after',i);break}
  await wait(350);await page.mouse.down();await wait(40);await page.mouse.up()
  if(i===1)await v.snap('shot');await wait(700)
  await page.evaluate(()=>{const s=S.shots.at(-1);if(s){[s.hp,s.dead]=S.hp(s.k);s.miss=(S.shots.filter(o=>o.k===s.k&&o.shown==null).length)}})
 }
 await wait(600);await v.snap('after')
 const o=await page.evaluate(()=>{
  const avg=a=>a.length?+(a.reduce((s,v)=>s+v,0)/a.length).toFixed(2):0
  const foe=kw.w.fleet?.enemies?.find(e=>e.id===-900001)
  const bodies=kw.w.province.bodies||[]
  return {
   shots:S.shots.map(({at,...s})=>s),jumps:S.jumps,gone:S.gone,most:S.most,frames:S.frames,
   ownKt:avg(S.ownKt),foeKt:avg(S.foeKt),foeCrew:foe?.crew,foeQuiet:foe?.quiet,
   bodies:bodies.length,overRail:bodies.filter(b=>b.overRail||b.wet).length,
   law:kw.p.justice,hp:kw.p.hp
  }
 })
 for(const s of o.shots)console.log(JSON.stringify(s))
 const tally=l=>Object.entries(l.reduce((n,[k])=>(n[k]=(n[k]||0)+1,n),{})).length
 console.log(name,'shots',o.shots.length,'hit',o.shots.filter(s=>s.shown!=null).length,'counted',o.shots.filter(s=>s.counted!=null).length,'dead',o.shots.filter(s=>s.dead).length,'bodies',o.bodies,'overRail',o.overRail)
 console.log('speed kt own',o.ownKt,'foe',o.foeKt,'foeCrew',o.foeCrew,'foeQuiet',o.foeQuiet,'law',JSON.stringify(o.law))
 console.log('jumps',o.jumps.length,'by',tally(o.jumps),JSON.stringify(o.jumps.slice(0,8)));console.log('gone in sight',o.gone.length,JSON.stringify(o.gone.slice(0,8)))
 console.log('people',o.most,'frames',o.frames,'errors',v.errors.slice(0,3))
}finally{await v.close()}
