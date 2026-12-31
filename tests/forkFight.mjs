// A rough visitor in Bellows Fork: every aimed shot must hit, show at once and
// have its consequence; nobody may jump about or vanish in sight.
//   AT=x,z T=<lake clock> DELAY=<ms to the server> node tests/forkFight.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const [X,Z]=(process.env.AT||'36581,-7183').split(',').map(Number),name=process.env.TAG||'fork-fight'
const v=await voyage(name,({world,p,w})=>{
 w.time=+(process.env.T||700);p.first={s:9};p.district='';p.hp=100
 p.travel={x:X,z:Z,y:world.atlas.height(X,Z),yaw:0,pitch:-.05,steps:0}
 Object.assign(p.gear,{repeater:true});p.belt=['repeater','musket','sword','axe','lantern']
 Object.assign(p.goods,{shot:200,powder:200,ammo:200});p.loaded={repeater:10}
},{width:1280,height:720,quality:'low'})
const {page}=v
try{
 await wait(5000);await v.key('Digit1',140);await wait(900)
 await page.evaluate(ms=>{
  const send=WebSocket.prototype.send
  if(ms)WebSocket.prototype.send=function(d){setTimeout(()=>{if(this.readyState===1)send.call(this,d)},ms)}
  const S=window.S={shots:[],jumps:[],gone:[],frames:0,most:0},was=new Map();let value=kw.feedback,last=performance.now()
  Object.defineProperty(kw,'feedback',{configurable:true,get:()=>value,set(f){value=f;const s=S.shots.at(-1);if(!s||!f||f.kind==='hurt')return;s.shown??=Math.round(performance.now()-s.at);if(f.n!=null)s.counted??=Math.round(performance.now()-s.at)}})
  addEventListener('mousedown',()=>{if(S.next){S.shots.push({...S.next,at:performance.now()});S.first??=performance.now()}},true)
  // The watch: how soon after the first shot one is within thirty metres, and how many are near.
  const watch=()=>(kw.w.province.justice?.guards||[]).filter(g=>!g.down&&g.hp>0&&Math.hypot(g.x-kw.walker.x,g.z-kw.walker.z)<45)
  const dead=k=>kw.w.province.bodies?.some(b=>b.actor===k)
  const tick=(now=performance.now())=>{
   const dt=(now-last)/1000,w=kw.walker;last=now;S.frames++
   const live=kw.population.live;S.most=Math.max(S.most,live.size)
   const near=watch().length;S.watch=Math.max(S.watch||0,near);if(near&&S.first)S.came??=+((now-S.first)/1000).toFixed(1)
   for(const [k,q] of live){const o=was.get(k);if(o){const d=Math.hypot(q.x-o.x,q.z-o.z),r=Math.hypot(q.x-w.x,q.z-w.z);if(r<60&&d>.1+9*dt)S.jumps.push([k,+d.toFixed(2),Math.round(r),q.clip,Math.round(dt*1000)])}}
   for(const [k,o] of was)if(!live.has(k)&&!dead(k)){const r=Math.hypot(o.x-w.x,o.z-w.z);if(r<60)S.gone.push([k,Math.round(r),o.clip])}
   was.clear();for(const [k,q] of live)was.set(k,{x:q.x,z:q.z,clip:q.clip})
   if(S.aim){const q=live.get(S.aim);if(q){const dx=q.x-w.x,dz=q.z-w.z,r=Math.hypot(dx,dz);w.yaw=Math.atan2(dx,-dz);w.pitch=Math.atan2(q.y+(/crouch|huddle|sit|sleep/.test(q.clip)?.5:1.15)-(w.y+1.6),r)}}
   requestAnimationFrame(tick)}
  requestAnimationFrame(tick)
  S.pick=()=>{const w=kw.walker,c=[];for(const [k,q] of kw.population.live){const r=Math.hypot(q.x-w.x,q.z-w.z);if(r>4&&r<28&&!dead(k)&&Math.abs(q.y-w.y)<2.5&&!S.shots.some(s=>s.k===k&&s.miss>1))c.push([r,k,q.clip])}c.sort((a,b)=>a[0]-b[0]);const q=c[0];S.aim=q?.[1];S.next=q&&{k:q[1],r:Math.round(q[0]),clip:q[2]};return !!q}
  S.hp=k=>[kw.w.province.casualties?.[k]?.hp,!!dead(k)]
 },+(process.env.DELAY||0))
 for(let i=0;i<+(process.env.N||16);i++){
  if(await page.evaluate(()=>kw.gun.left()<1)){await v.key('KeyR',80);await page.waitForFunction(()=>kw.gun.left()>=5&&!kw.p.reload,null,{timeout:20000}).catch(()=>console.log('RELOAD STUCK'))}
  if(!await page.evaluate(()=>S.pick())){console.log('nobody left in reach after',i);break}
  await wait(350);await page.mouse.down();await wait(40);await page.mouse.up()
  if(i===1)await v.snap('shot');await wait(700)
  await page.evaluate(()=>{const s=S.shots.at(-1);if(s){[s.hp,s.dead]=S.hp(s.k);s.miss=(S.shots.filter(o=>o.k===s.k&&o.shown==null).length)}})
 }
 await v.snap('after')
 const o=await page.evaluate(()=>({shots:S.shots.map(({at,...s})=>s),jumps:S.jumps,gone:S.gone,most:S.most,frames:S.frames,law:kw.p.justice,police:S.watch||0,came:S.came,hp:kw.p.hp}))
 for(const s of o.shots)console.log(JSON.stringify(s))
 const tally=l=>Object.entries(l.reduce((n,[k])=>(n[k]=(n[k]||0)+1,n),{})).length
 console.log(name,'shots',o.shots.length,'hit',o.shots.filter(s=>s.shown!=null).length,'counted',o.shots.filter(s=>s.counted!=null).length,'dead',o.shots.filter(s=>s.dead).length)
 console.log('jumps',o.jumps.length,'by',tally(o.jumps),JSON.stringify(o.jumps.slice(0,8)));console.log('gone in sight',o.gone.length,JSON.stringify(o.gone.slice(0,8)))
 console.log('people',o.most,'watch within 45 m',o.police,'first after',o.came,'s','law',JSON.stringify(o.law)?.slice(0,300),'errors',v.errors.slice(0,3))
}finally{await v.close()}
