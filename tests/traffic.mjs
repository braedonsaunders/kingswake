// The other boats on the lake, in a real browser. MODE=models looks at one of
// every sort from close by, MODE=views at the water off a few towns.
// OUT=dir HOUR=700 QUALITY=balanced DPR=1 ONLY=yawl,canoe node tests/traffic.mjs
import {voyage,wait} from './harness.mjs'
import {craft,around,whereAt} from '../shared/traffic.js'
const {sin,cos,hypot}=Math
const mode=process.env.MODE||'models',hour=+(process.env.HOUR||700),quality=process.env.QUALITY||'balanced',only=process.env.ONLY?.split(',')
process.env.VITE_DIAG='1'
// A ship of one's own, a little way behind a boat of the wanted sort.
function afloat(o){
 const list=around(o.world.atlas,hour,-21800,900,5000),k=process.env.KIND||'pedlar',b=list.filter(b=>b.k===k).map(b=>({b,q:whereAt(b,hour)})).filter(({q})=>o.world.atlas.height(q.x-sin(q.yaw)*90,q.z+cos(q.yaw)*90)<-3).sort((a,b)=>hypot(a.q.x+21800,a.q.z-900)-hypot(b.q.x+21800,b.q.z-900))[0]
 if(!b)throw Error('no '+k)
 const {q}=b;target=b.b.id;Object.assign(o.p.ship,{active:true,anchor:true,x:q.x-sin(q.yaw)*(mode==='ram'?120:44)+cos(q.yaw)*(mode==='ram'?0:16),z:q.z+cos(q.yaw)*(mode==='ram'?120:44)+sin(q.yaw)*(mode==='ram'?0:16),yaw:q.yaw,sail:0})
 console.log('beside',k,target,Math.round(q.x),Math.round(q.z))
}
let target=0
const v=await voyage('traffic-'+mode,o=>{o.w.time=hour;o.p.gold=40;Object.assign(o.p.goods,{wood:60,stone:20,food:12});if(['hail','ram','perf'].includes(mode))return afloat(o);o.ashore(-21132,380,undefined,0)},{width:+(process.env.W||1440),height:+(process.env.H||860),quality,dpr:+(process.env.DPR||1),options:{god:true}})
const eye=(x,y,z,yaw,pitch)=>v.page.evaluate(([x,y,z,yaw,pitch])=>{Object.assign(window.kw.walker,{x,y,z,yaw,pitch})},[x,y,z,yaw,pitch])
async function play(){
 const info=()=>v.page.evaluate(id=>{const g=window.kw,s=g.helm,l=g.traffic.live.get(id);return {mode:g.mode,x:s?.x|0,z:s?.z|0,v:s?.speed,near:g.traffic.near.length,l:l&&{d:l.d|0,ox:+l.ox.toFixed(1),oz:+l.oz.toFixed(1),rig:!!l.rig,crew:l.crew?.length},stock:g.p.goods}},target)
 await wait(4500);console.log(JSON.stringify(await info()))
 if(mode==='ram'){await v.page.keyboard.press('Space');for(let i=0;i<3;i++){await v.page.keyboard.press('KeyW');await wait(180)}let close=1e9;for(let i=0;i<24;i++){await wait(1000);const q=await v.page.evaluate(id=>{const g=window.kw,s=g.helm,l=g.traffic.live.get(id);return l&&s?[Math.hypot(l.x-s.x,l.z-s.z),Math.hypot(l.ox,l.oz),s.speed]:null},target);if(q&&q[0]<close){close=q[0]}if(i%4===0){console.log(q?.map(n=>+n.toFixed(1)).join(' '));await v.snap('ram-'+i)}}console.log('closest',close.toFixed(1));return}
 await v.snap('a');await v.page.keyboard.press('KeyO');await wait(1600);await v.snap('b');console.log(JSON.stringify(await info()))
 const buy=await v.page.$('.wares button:not([disabled])');if(buy){await buy.click();await wait(1500);console.log(JSON.stringify((await info()).stock));await v.snap('c');await v.page.keyboard.press('Escape');await wait(1200);await v.snap('d');console.log(JSON.stringify(await info()))}
}
try{
 if(mode==='perf'){
  await wait(6000);const measure=()=>v.page.evaluate(async()=>{const g=window.kw,T=g.traffic,u=T.update;let sum=0,worst=0,n=0;T.update=(...a)=>{const s=performance.now();u(...a);const d=performance.now()-s;sum+=d;worst=Math.max(worst,d);n++};let f=0,start=performance.now();await new Promise(r=>{const k=()=>{f++;performance.now()-start<5000?requestAnimationFrame(k):r()};k()});T.update=u;return {fps:+(f/5).toFixed(1),own:+(sum/n).toFixed(2),worst:+worst.toFixed(2),near:T.near.length,list:T.list.length,crowd:g.towns.throng.update.shown}})
  for(let i=0;i<3;i++){console.log('with',JSON.stringify(await measure()));await v.page.evaluate(()=>{const T=window.kw.traffic;T.keep=T.root.visible;T.root.visible=false});await wait(400);console.log('without',JSON.stringify(await measure()));await v.page.evaluate(()=>{window.kw.traffic.root.visible=true})}
 }else if(mode==='market'){
  await wait(4500);await v.page.keyboard.press('KeyG');await wait(900);await v.page.evaluate(()=>[...document.querySelectorAll('#lr [data-realm]')].find(b=>/^Market/.test(b.textContent.trim())).click());await wait(400);await v.page.click('[data-realm="market goods"]');await wait(500);await v.snap('m1')
  await v.page.click('[data-realm="trade sell wood 10"]');await wait(1500);await v.snap('m2');console.log(JSON.stringify(await v.page.evaluate(()=>window.kw.p.goods)))
 }else if(['hail','ram'].includes(mode)){await play()}else{await wait(4500);await v.page.keyboard.press('F4');await wait(1500)
 await v.page.addStyleTag({content:'#soar,#hud,.hud,#top,#prompt,#vitals,#toolbar{visibility:hidden!important}'})
 if(mode==='models')for(const k of only||Object.keys(craft)){
  let q
  const near=async(out,up,side,look)=>{
   for(let i=0;i<2;i++){
    q=await v.page.evaluate(([k,first])=>{const g=window.kw,t=g.traffic,time=g.w.time;const f=window.follow&&!first?window.follow:null;if(f){const l=t.live.get(f);if(l&&l.x!=null)return {x:l.x,z:l.z,yaw:l.yaw,id:f}}const b=t.find(k,g.walker.x,g.walker.z,time);if(!b)return null;window.follow=b.o.id;return {x:b.s.x,z:b.s.z,yaw:b.s.yaw,id:b.o.id,v:b.s.speed}},[k,!i&&side===1])
    if(!q)return console.log('no',k)
    const a=q.yaw+look,x=q.x+Math.sin(a)*out,z=q.z-Math.cos(a)*out;await eye(x,up,z,Math.atan2(q.x-x,z-q.z),-Math.atan2(up-1.2,out));await wait(i?500:1900)
   }
   return q
  }
  const L=craft[k].L
  if(!await near(L*1.1+3,2.6+L*.12,1,1.0))continue
  await v.snap(k+'-a');await near(L*.45+2.6,2.4+L*.12,2,-1.9);await v.snap(k+'-b')
 }
 if(mode==='views')for(const [n,x,y,z,yaw,pitch] of [['west',-21190,6,400,-2.0,-.03],['west-up',-21100,60,480,-1.7,-.18],['oak',-26880,5,990,3.0,-.03],['white',25060,8,-3250,-1.5,-.04],['drift',-5570,30,1000,.7,-.12],['open',0,4,0,1,-.02]]){
  if(only&&!only.includes(n))continue
  await eye(x,y,z,yaw,pitch);await wait(4200);await v.snap(n);console.log(n,JSON.stringify(await v.page.evaluate(()=>({near:window.kw.traffic.near.length,list:window.kw.traffic.list.length}))))
 }
 }
 console.log('errors',v.errors.length,v.errors.slice(0,5))
}finally{await v.close()}
