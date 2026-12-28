// The barge of a town of one's own, in a real browser: the landing, two people
// loading her, the page in the book, and what she looks like out on the lake.
import {voyage,wait} from './harness.mjs'
import {outpostError} from '../shared/lakeside.js'
import {moorage,berthOf} from '../shared/works.js'
import {runs,whereBarge} from '../shared/barges.js'
import {tickHolds} from '../server/holds.js'
const X=-18390,Z=2271,{sin,cos,PI,hypot,round}=Math,hour=+(process.env.HOUR||300)
process.env.VITE_DIAG='1'
let land,hold,D,world,berth
const v=await voyage('barge',o=>{
 const {w,p}=o;world=o.world;const V=w.province,act=a=>world.action(p,{type:'expedition',op:'plan',...a}),near=(x,z)=>{p.travel={x:x+5,y:world.atlas.height(x+5,z+6),z:z+6,yaw:0,pitch:0,steps:0}}
 p.goods.wood=2;near(X,Z);act({kind:'camp',x:X,z:Z,r:0});hold=V.holds[0];hold.grade=3
 Object.assign(w.province.hearths[w.province.holds[0].id].stock,{wood:260,stone:120,ore:40,food:60,gold:60})
 let best=null;for(let x=X-110;x<X+110;x+=2)for(let z=Z-110;z<Z+110;z+=2)if(world.atlas.height(x,z)>.05&&world.atlas.height(x,z)<1.7)for(let r=0;r<4;r++)if(hypot(x-X,z-Z)<110&&!outpostError(V,world.atlas,{kind:'wharf',x,z,r})){const L=moorage({x,z,r},world.atlas).jetty;if(!best||L<best.L)best={x,z,r,L}}
 near(best.x,best.z);act({kind:'wharf',...best});land=V.builds.at(-1)
 for(const kind of ['store','cabin','cabin'])for(let q=7,ok=false;q<60&&!ok;q+=2)for(let i=0;i<20&&!ok;i++){const f=kind==='store'?.55:.12,x=round(X+(land.x-X)*f+q*sin(i*PI/10)),z=round(Z+(land.z-Z)*f+q*cos(i*PI/10)),b={kind,x,z,r:0};if(outpostError(V,world.atlas,b))continue;near(x,z);const n=V.builds.length;act(b);ok=V.builds.length>n}
 for(const b of V.builds){b.done=true;b.count=b.total;b.paid={...b.cost}}
 D=V.hearths[hold.id];w.time=hour;const run=n=>{for(let i=0;i<n*10;i++){w.time=round((w.time+.1)*10)/10;tickHolds(world)}}
 for(let i=0;i<20000&&D.folk.length<4;i++){run(.1);D.next=0;if(D.boat){D.boat.in=Math.min(D.boat.in,w.time);D.boat.stay=0}}
 D.next=1e9;for(const q of D.folk){q.j=0;q.own=1}for(const q of D.folk.slice(0,2)){q.j=land.id;q.own=0}
 world.action(p,{type:'hold',hold:hold.id,op:'line',to:'elm',want:'folk'});D.line.load={k:'wood',n:12};run(+(process.env.RUN||70))
 // The server works from a copy of all this, so a voyage has to be begun here.
 if(process.env.SEA){D.line.load={k:'wood',n:36};D.line.who=D.folk[0].id;Object.assign(D.folk[0],{a:'aboard'});delete D.folk[0].p;D.line.at=w.time-runs(D.line).out*+process.env.SEA}
 berth=berthOf(land);const c=[1,0,-1,0][land.r],s=[0,1,0,-1][land.r],at=(u,q)=>[land.x+c*u+s*q,land.z-s*u+c*q];o.at=at
 const [ex,ez]=at(2,-6);o.ashore(ex,ez,undefined,Math.atan2(land.x-ex,ez-land.z))
 console.log('jetty',land.jetty,'berth',JSON.stringify(berth),'people',D.folk.length)
},{width:1440,height:860,quality:process.env.QUALITY||'balanced',dpr:+(process.env.DPR||1),options:{god:true}})
const eye=(x,y,z,tx,ty,tz)=>v.page.evaluate(([x,y,z,yaw,pitch])=>{Object.assign(window.kw.walker,{x,y,z,yaw,pitch})},[x,y,z,Math.atan2(tx-x,z-tz),Math.atan2(ty-y,hypot(tx-x,tz-z))])
const c=[1,0,-1,0][land.r],s=[0,1,0,-1][land.r],at=(u,q)=>[land.x+c*u+s*q,land.z-s*u+c*q],E=2.5+land.jetty+3
const look=async(n,[u,y,q],[a,b,e],ms=2600)=>{const [x,z]=at(u,q),[X,Z]=at(a,e);await eye(x,y,z,X,b,Z);await wait(ms);await v.snap(n)}
try{
 const quick=process.env.QUICK
 if(!quick){await wait(4500);await v.snap('walk')
 await v.page.keyboard.press('KeyG');await wait(700);await v.page.click('[data-hb="tab/barge"]');await wait(700);await v.snap('book');console.log(await v.page.evaluate(()=>document.querySelector('.hb-body').innerText.slice(0,600)));await v.page.keyboard.press('Escape');await wait(500)
 await v.page.keyboard.press('KeyM');await wait(1800);await v.snap('chart');await v.page.keyboard.press('Escape');await wait(600)
 }else await wait(4000)
 await v.page.keyboard.press('F4');await wait(1200);await v.page.addStyleTag({content:'#soar,#hud,.hud,#top,#prompt,#vitals,#toolbar{visibility:hidden!important}'})
 if(!quick){await look('side',[-17,7,E-6],[0,1,E-4]);await look('front',[13,6,E+17],[-1,1,E-2]);await look('close',[4,2.7,E-6.5],[-3,1.2,E+1]);await look('crew',[-1.6,2.4,E-9],[.4,1,E]);for(let i=0;i<3;i++){const q=D.folk[0],f=world.w.time,at=q.p?0:0;const w=await v.page.evaluate(()=>{const l=[...window.kw.holds.live.values()][0];return [...l.folk.values()].slice(0,2).map(f=>[f.x,f.y,f.z,f.a,f.clip])});const [x,y,z,a,clip]=w[i%2];await eye(x-sin(a+.7)*4.2,y+1.9,z-cos(a+.7)*4.2,x,y+.9,z);await wait(900);await v.snap('man-'+i);console.log(clip)};await look('top',[-14,19,-8],[0,0,E-4])
 await wait(12000);await look('off',[-13,5,E-2],[4,1,E+12],1500)
}
 // Half way there, from the water.
 if(process.env.SEA)for(const [n,out,up,look] of [['sea-a',19,4,.9],['sea-b',13,3.4,-2.2],['sea-c',26,3,2.6]]){for(let i=0;i<3;i++){const q=whereBarge(D.line,await v.page.evaluate(()=>window.kw.w.time)+.4,{}),a=q.yaw+look,x=q.x+sin(a)*out,z=q.z-cos(a)*out;await eye(x,up,z,q.x,1.5,q.z);await wait(i?500:1900)}await v.snap(n);}
 console.log('errors',v.errors.length,v.errors.slice(0,4))
}finally{await v.close()}
