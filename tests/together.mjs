// Two people side by side: is everybody they see in the same place in both
// pictures, and does one finish what the other began? node tests/together.mjs
import assert from 'node:assert/strict'
import {townAt} from '../shared/lakeside.js'
import {siteById} from '../shared/sites.js'
import {journeys,placement} from '../shared/wayfarers.js'
process.env.VITE_DIAG='1'
const {voyage,known,pulse,wait}=await import('./harness.mjs')
const place=process.argv[2]||'riviere-aux-joncs',road=place==='road'
const v=await voyage('together-'+place,async({world,p,w})=>{
 const q=world.add('iris','Iris');w.time=700
 let x,z,yaw=0,s
 if(road){const j=journeys.find(j=>j.kind==='horse'),at=placement(j,740);x=at.x;z=at.z;yaw=at.yaw+Math.PI}
 else if(place==='town'){const {townSpot}=await import('./townSpot.mjs'),t=townSpot('west',-2.3,-23.7);x=t.x;z=t.z}
 else if(place==='camp'){const {clearings}=await import('../shared/clearings.js'),c=clearings[process.argv[3]||'west'];x=c[0]+24;z=c[1];yaw=-Math.PI/2;for(const o of [p,q])o.safe=1e9}
 else{s=[...siteById.values()].find(s=>s.settle?.id===place);x=s.x;z=s.z}
 for(const [o,dx] of [[p,-2.2],[q,2.2]]){o.first={s:9};o.travel={x:x+dx,z,y:townAt(world.atlas,x+dx,z)?.ground(x+dx,z)??world.atlas.height(x+dx,z),yaw,pitch:-.04,steps:0};o.tool='hands';if(place==='town')o.district='west'}
},{width:960,height:600})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:960,height:600}}),b=await ctx.newPage();b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
// Everybody drawn within forty metres, with the lake's own time.
const watch=(p,ms)=>p.evaluate(ms=>new Promise(done=>{
 const T=[],end=performance.now()+ms,scene=window.kw.scenery
 const look=()=>{const q=kw.walker,out=[];scene.updateMatrixWorld();scene.traverseVisible(o=>{if(!o.isSkinnedMesh||!o.skeleton)return;const h=o.skeleton.bones.find(b=>/hip|pelvis|root/i.test(b.name))||o.skeleton.bones[0],e=h.matrixWorld.elements;if(Math.hypot(e[12]-q.x,e[14]-q.z)<60&&!Object.values(kw.players||{}).some(o=>o.travel&&Math.hypot(o.travel.x-e[12],o.travel.z-e[14])<1.6)&&!out.some(k=>Math.hypot(k[0]-e[12],k[2]-e[14])<.05))out.push([e[12],e[13],e[14]])});T.push([Date.now()/1000,out])
  performance.now()<end?setTimeout(look,120):done(T)};look()
}),ms)
try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 for(let i=0;i<300&&!await b.evaluate(()=>{try{return JSON.parse(window.render_game_to_text()).mode==='play'}catch{return false}});i++)await wait(200)
 await wait(5000);const [A,B]=await Promise.all([watch(a,8000),watch(b,8000)])
 await a.screenshot({path:v.out+'/a.jpg',type:'jpeg'});await b.screenshot({path:v.out+'/b.jpg',type:'jpeg'})
 const far={},off=[];let lone=0
 for(const [t,list] of A){let m=null;for(const r of B)if(!m||Math.abs(r[0]-t)<Math.abs(m[0]-t))m=r;if(Math.abs(m[0]-t)>.05)continue
  for(const k of list){const d=Math.min(...m[1].map(o=>Math.hypot(o[0]-k[0],o[2]-k[2])));d<3?off.push(d):lone++;if(d>.4&&d<3)far[k.map(n=>Math.round(n)).join()]=+d.toFixed(2)}}
 console.log('more than 40 cm',JSON.stringify(far).slice(0,400))
 off.sort((x,y)=>x-y);console.log(place,'compared',off.length,'people per look',(off.length/A.length).toFixed(1),'| apart: middle',off[off.length>>1]?.toFixed(3),'95%',off[Math.floor(off.length*.95)]?.toFixed(3),'worst',off.at(-1)?.toFixed(3),'m | only in one picture',lone,'| lake time',await a.evaluate(()=>kw.w?.time),await b.evaluate(()=>kw.w?.time))
 console.log('errors',v.errors.length)
}finally{await v.close()}
