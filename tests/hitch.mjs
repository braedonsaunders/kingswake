// Finds the frames that stumble and says what they were doing at the time.
//  OUT=dir SCENE=town|wood|sail SECONDS=25 node tests/hitch.mjs
import {voyage,wait} from './harness.mjs'
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
const scene=process.env.SCENE||'town',seconds=+process.env.SECONDS||25,atlas=loadAtlas(),d=district(atlas,atlas.ports.find(p=>p.id===(process.env.TOWN||'west')))
const v=await voyage('hitch-'+scene,({p,w,ashore})=>{
 w.time=+process.env.CLOCK||800
 if(scene==='sail'){const s=p.ship;p.travel=null;p.atYard=false;Object.assign(s,{active:true,anchor:false,sail:3,canvas:1,x:-14000,z:-2200,yaw:1.6,speed:12,grace:1e9,ambush:1e9,total:0})}
 else if(scene==='wood')ashore(-20600,-1500,undefined,0)
 else{const q=d.world(1.2,6);ashore(q.x,q.z,d.ground(q.x,q.z),d.yaw);p.district=d.port.id}
},{quality:process.env.QUALITY||'balanced',dpr:+process.env.DPR||2,width:1512,height:900,init:()=>{
 // Every program the page links, when, and how long the page stood waiting for it.
 const P=WebGL2RenderingContext.prototype,link=P.linkProgram,attach=P.attachShader,source=P.shaderSource,ask=P.getProgramParameter,of=new WeakMap(),names=new WeakMap();window.__links=[]
 P.shaderSource=function(s,t){of.set(s,t.match(/#define SHADER_NAME (.*)/)?.[1]||t.slice(0,40).replace(/\s+/g,' '));return source.call(this,s,t)}
 P.attachShader=function(p,s){names.set(p,of.get(s));return attach.call(this,p,s)}
 P.linkProgram=function(p){const r={t:performance.now(),n:names.get(p),wait:0};window.__links.push(r);p.__r=r;return link.call(this,p)}
 for(const k of ['getProgramParameter','getProgramInfoLog','getActiveUniform','getUniformLocation','useProgram']){const f=P[k];P[k]=function(p,...a){const r=p?.__r;if(!r||r.done)return f.call(this,p,...a);const t=performance.now(),q=f.call(this,p,...a);r.wait+=performance.now()-t;return q}}
}})
const {page}=v
try{
 await wait(+process.env.SETTLE||3500)
 const cdp=await page.context().newCDPSession(page);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:250})
 await page.evaluate(()=>{
  const own=performance.now.bind(performance);window.__f=[]
  // Whatever runs on a frame is timed as one piece, with what the lake sent in between counted by itself.
  const raf=window.requestAnimationFrame.bind(window);let open=0
  window.requestAnimationFrame=f=>raf(t=>{const a=own();f(t);window.__f.push([a,own()])})
  window.__mark=function kwMark(){const t=own();while(own()-t<4);return t}
 })
 await cdp.send('Profiler.start');const t0=await page.evaluate(()=>window.__mark())
 const end=Date.now()+seconds*1000
 if(scene==='sail'){let k=0;while(Date.now()<end){await page.keyboard.down(k%3===1?'ShiftLeft':'KeyD');await wait(k%3===1?2500:900);await page.keyboard.up(k%3===1?'ShiftLeft':'KeyD');await wait(700);k++}}
 else{
  await page.keyboard.down('ShiftLeft');await page.keyboard.down('KeyW')
  const loop=scene==='wood'?null:[[1.2,d.street-9],[1.25,d.back+3],[-1.7,d.back+3],[-1.7,4]].map(([x,z])=>d.world(x,z));let i=0,q
  while(Date.now()<end){
   q=(await v.state()).travel
   if(loop){const g=loop[i%4];if(Math.hypot(g.x-q.x,g.z-q.z)<1.6){i++;continue}await v.look(Math.atan2(g.x-q.x,q.z-g.z));await wait(120)}
   else{await v.look(Math.sin((Date.now()-end)/3500)*1.2+.4);await wait(200)}
  }
  await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft')
 }
 const links=(await page.evaluate(()=>window.__links)).map(l=>({...l,s:(l.t-t0)/1000}));console.log('programs',links.length,'before',links.filter(l=>l.s<0).length,'during',links.filter(l=>l.s>=0).length)
 for(const l of links.filter(l=>l.s>=0||process.env.ALL))console.log('   ',l.s.toFixed(1)+'s',l.wait.toFixed(0)+' ms',l.n)
 const {profile}=await cdp.send('Profiler.stop'),frames=await page.evaluate(()=>window.__f)
 const node=new Map(profile.nodes.map(n=>[n.id,n]));for(const n of profile.nodes)for(const c of n.children||[])node.get(c).up=n
 let t=profile.startTime;const at=profile.samples.map((s,i)=>(t+=profile.timeDeltas[i],[t/1000,s]))
 const mark=at.find(([,s])=>node.get(s).callFrame.functionName==='kwMark'),zero=mark[0]-t0
 const own=n=>n.callFrame.functionName||'·',file=n=>n.callFrame.url.split('/').pop().split('?')[0]
 const chain=n=>{const l=[];for(let q=n;q;q=q.up)if(/\/(src|shared)\//.test(q.callFrame.url))l.push(file(q).replace('.js','')+':'+own(q));return l.reverse()}
 const cost=frames.map(([a,b])=>b-a).sort((a,b)=>a-b),q=k=>cost[Math.floor(k*(cost.length-1))].toFixed(1)
 const gaps=[];for(let i=1;i<frames.length;i++)gaps.push([frames[i][0]-frames[i-1][0],i]);const late=gaps.filter(g=>g[0]>25)
 console.log(scene,'frames',frames.length,'work ms half',q(.5),'95%',q(.95),'99%',q(.99),'most',q(1),'| gaps over 25 ms',late.length,'worst',Math.max(...gaps.map(g=>g[0])).toFixed(0))
 console.log('  veil',await page.evaluate(()=>window.kwLate),'ms | gaps',gaps.filter(g=>g[0]>22).slice(0,24).map(([g,i])=>((frames[i][0]-t0)/1000).toFixed(1)+'s '+g.toFixed(0)+'/'+(frames[i-1][1]-frames[i-1][0]).toFixed(0)).join('  '))
 // What the slow ones have in common.
 const sum=new Map(),limit=+process.env.OVER||Math.max(9,+q(.5)*2);let slow=0,k=0
 for(const [a,b] of frames){if(b-a<limit)continue;slow++
  const here=new Map();for(const [t,s] of at){const x=t-zero;if(x<a||x>b)continue;const c=chain(node.get(s)),tip=c.slice(0,7).join(' › ')||own(node.get(s));here.set(tip,(here.get(tip)||0)+.25)}
  for(const [n,ms] of here)sum.set(n,(sum.get(n)||0)+ms)
  if(k++<+(process.env.SHOW||6))console.log('  at',((a-t0)/1000).toFixed(1)+'s',(b-a).toFixed(1)+'ms',[...here].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([n,m])=>m.toFixed(1)+' '+n.split(' › ').slice(-3).join('›')).join(' | '))
 }
 console.log('slow frames',slow,'over',limit.toFixed(1));for(const [n,ms] of [...sum].sort((a,b)=>b[1]-a[1]).slice(0,14))console.log('  '+ms.toFixed(0).padStart(5),n)
 // Everything outside frames: messages, timers, the collector.
 const out=new Map();for(const [t,s] of at){const x=t-zero;if(frames.some(([a,b])=>x>=a&&x<=b&&b-a>0))continue;const n=node.get(s),c=chain(n),tip=c.slice(0,3).join(' › ')||own(n);if(tip==='(idle)')continue;out.set(tip,(out.get(tip)||0)+.25)}
 console.log('between frames');for(const [n,ms] of [...out].sort((a,b)=>b[1]-a[1]).slice(0,7))console.log('  '+ms.toFixed(0).padStart(5),n)
 if(process.env.KEEP)writeFileSync(v.out+'/'+scene+'.cpuprofile',JSON.stringify(profile))
}finally{await v.close()}
