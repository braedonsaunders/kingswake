// Somebody comes up a farm road, is asked for a hand, gives it, and sleeps in the hay.
//   PART=sheaves|hens|bed node tests/farm.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {loadAtlas} from '../server/atlas.js'
import {homeById,jobOf,pickings,mowPoint,hayBed} from '../shared/farmFolk.js'
const part=process.env.PART||'sheaves',atlas=await loadAtlas(),land=atlas.source||atlas,id=process.env.ID||(part==='hens'?'farm-109.-23':'farm-105.-27'),h=homeById(land,id),at=(u,v)=>h.at(h.m*u,v)
const s0=part==='bed'?at(2,1):at(-2.4,24),ok=(k,text)=>{console.log((k?'✔ ':'✖ ')+text);if(!k)process.exitCode=1}
const v=await voyage('farm-'+part,({p,w,ashore})=>{w.time=part==='bed'?1610:640;p.first={s:9};ashore(s0.x,s0.z);p.district='';p.food=40;p.tool='hands'},{quality:process.env.Q||'balanced',width:1280,height:720})
await v.until(s=>s.mode==='play',60000);v.page.setDefaultTimeout(5000);await wait(3000)
const page=f=>v.page.evaluate(f),prompt=()=>page(()=>document.getElementById('prompt')?.innerText||''),where=async()=>(await v.state()).travel
const who=id=>v.page.evaluate(id=>{const q=[...kw.farms.live.values()].find(e=>e.folk)?.folk.people.find(q=>q.id===id);return q&&{x:q.x,z:q.z,seen:q.seen,name:q.name}},id)
// Round the houses, not through them.
const {farmBlocked}=await import('../shared/farms.js')
async function go(x,z,o={}){
 const q=await where(),G=.7,key=(i,j)=>i+','+j,free=(i,j)=>{const X=q.x+i*G,Z=q.z+j*G;return ![[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([a,b])=>farmBlocked(land,X+a,Z+b,land.height(X,Z),{builds:[]}))},from=new Map([['0,0',null]]),todo=[[0,0]];let end=null
 for(let n=0;n<todo.length&&n<60000;n++){const [i,j]=todo[n];if(Math.hypot(q.x+i*G-x,q.z+j*G-z)<(o.near||1)){end=[i,j];break}for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const k=key(i+a,j+b);if(from.has(k)||!free(i+a,j+b))continue;from.set(k,[i,j]);todo.push([i+a,j+b])}}
 if(!end)throw Error('no way to '+[x,z]);const way=[];for(let c=end;c;c=from.get(key(...c)))way.unshift(c)
 const clear=(a,b)=>{const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*2);for(let k=0;k<=n;k++)if(!free(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true}
 let i=0;while(i<way.length-1){let j=way.length-1;while(j>i+1&&!clear(way[i],way[j]))j--;i=j;await v.walk(q.x+way[i][0]*G,q.z+way[i][1]*G,{near:.55,...(o.run?{run:true}:{}),t:25000})}
}
let shot=0;const snap=n=>v.snap(String(shot++).padStart(2,'0')+'-'+n)
await snap('road')
if(part!=='bed'){
 const giver=part==='hens'?'wife':'man';let k=null,asked=''
 ok(jobOf(land,h,0)===part,'this is the farm for it')
 await go(at(-1.4,14).x,at(-1.4,14).z,{near:1})
 for(let i=0;i<40;i++){
  k=await who(giver);const q=await where(),d=Math.hypot(k.x-q.x,k.z-q.z);await v.face(Math.atan2(k.x-q.x,q.z-k.z),-.08)
  if(d>6){await go(k.x,k.z,{near:3});continue}
  if(d<2.5){asked=await prompt();if(asked.includes(k.name))break}
  await v.page.keyboard.down('KeyW');await wait(Math.min(900,Math.max(60,(d-1.9)/4.8*1000)));await v.page.keyboard.up('KeyW');await wait(120)
 }
 ok(/hand/.test(asked),'prompt: '+asked);await snap('asked')
 await v.key('KeyE');await wait(1500);await snap('talk')
 const said=await page(()=>document.querySelector('.talk')?.innerText);ok(said?.length>10,'“…”: '+said?.slice(0,70))
 const pick=async re=>{const l=await page(()=>[...document.querySelectorAll('[data-say]')].map(b=>b.innerText));const i=l.findIndex(t=>re.test(t));if(i<0)throw Error('no '+re+' in '+l.join('|'));await v.page.locator('[data-say]').nth(i).click();await wait(900)}
 await pick(/a hand/);await snap('job');await pick(/Show me/);await wait(700)
 let g=await v.page.evaluate(()=>({farm:kw.p.farm,quest:document.getElementById('quest')?.innerText}));ok(g.farm?.id===h.id,'taken on: '+g.quest?.replace(/\n/g,' · '))
 if(part==='sheaves'){
  const m=mowPoint(h),b=h.parts.barn,front={x:b.x+h.s*8,z:b.z+h.c*8}
  for(let n=0;n<5;n++){
   const gone=await page(()=>Object.values(kw.w.province.farms)[0].gone),q=await where(),t=pickings(land,h).filter(t=>!gone.includes(t.k)).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0]
   await go(t.x,t.z,{near:2.1,run:true});await wait(150);const e=await prompt();if(!n)ok(/arms/.test(e),'prompt: '+e);await v.key('KeyE');await wait(700);if(n<1)await snap('armful')
   ok((await page(()=>kw.p.farm?.carry))===t.kind,'carrying '+(n+1));await go(front.x,front.z,{near:1,run:true});await v.walk(m.x,m.z,{near:.8});await wait(200);if(!n)await snap('barn');await v.key('KeyE');await wait(600);if(n===2)await snap('three')
  }
 }else{
  const start=Date.now();let n=0
  while(Date.now()-start<Number(process.env.FOR||60000)&&n<5){
   const c=await page(()=>{const f=[...kw.farms.live.values()].find(e=>e.folk).folk,q=kw.walker;return f.hens.wild().map(c=>({k:c.k,x:c.x,z:c.z,d:Math.hypot(c.x-q.x,c.z-q.z)})).sort((a,b)=>a.d-b.d)[0]});if(!c)break
   const q=await where();await v.look(Math.atan2(c.x-q.x,q.z-c.z),-.2);if(/Catch/.test(await prompt())){if(!n)await snap('hen');await v.key('KeyE');await wait(250);const got=await page(()=>kw.w.province.farms&&Object.values(kw.w.province.farms)[0]?.n);if(got>n){n=got;console.log('  caught',n,'after',((Date.now()-start)/1000).toFixed(0)+' s')}continue}
   await v.page.keyboard.down('KeyW');await wait(110)
  }
  await v.page.keyboard.up('KeyW');ok(n>=(Number(process.env.WANT)||3),'hens caught: '+n)
 }
 await wait(1200);await snap('done');g=await v.page.evaluate(()=>({farm:kw.p.farm,food:kw.p.food,gold:kw.w.stock.gold}));if(part==='sheaves')ok(!g.farm&&g.gold>0&&g.food>70,'thanked: '+JSON.stringify(g))
}else{
 const b=h.parts.barn,m=hayBed(h);await v.walk(b.x+h.s*8,b.z+h.c*8,{near:.6});await v.walk(b.x+h.s*3.4,b.z+h.c*3.4,{near:.5});await v.face(Math.atan2(m.x-(await where()).x,(await where()).z-m.z),-.3);await snap('hay')
 await v.walk(m.x,m.z,{near:2});ok(/hay/.test(await prompt()),'prompt: '+await prompt());await v.key('KeyE');await wait(3600);await snap('asleep');ok((await v.page.evaluate(()=>kw.night.aloft)),'the farm from above')
 for(let i=0;i<40&&await page(()=>!!kw.p.resting);i++)await wait(500);await wait(2500);await snap('morning');const t=await page(()=>kw.w.time%2400);ok(t<200||t>2300,'morning at '+t.toFixed(0))
}
ok(!v.errors.length,'no errors '+v.errors.slice(0,3).join(' ').slice(0,400));await v.close?.();process.exit()
