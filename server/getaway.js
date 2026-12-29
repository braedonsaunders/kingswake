// Pushing off with other people's things is where it gets interesting. The boat
// can be shot at like any other: the ones at the oars, and the boat. Whoever is
// hit lets go of his sack, and it floats. She rows until nobody can see her any
// more, and not a yard less.
import {deliver} from './goods.js'
import {boatAt,hull,timber,seats,nearestSeat,pace,gone} from '../shared/getaway.js'
import {barriers,touching} from '../shared/fending.js'
import {moored} from './flotilla.js'
const {hypot,round,min,max,abs,random}=Math
const r1=n=>round(n*10)/10
const afloat=new WeakMap(),boats=world=>{let m=afloat.get(world);if(!m)afloat.set(world,m=new Map());return m}
const where=p=>p.travel||p.ship
const tellBoat=(world,c)=>world.emit({type:'hold',op:'boat',id:c.h.id,boat:c.d.boat})
export const sum=men=>{const got={};for(const m of men)for(const k in m.load||{})if(m.load[k]>0)got[k]=(got[k]||0)+m.load[k];return got}
const some=o=>Object.keys(o).length>0
// What everybody is told about her: who is in which seat, and what they have.
function show(a){const {b,men}=a;b.men=men.map(m=>[m.i,m.hp>0?1:0,m.load?1:0]);const got=sum(men);if(some(got))b.got=got;else delete b.got}
// men: [{i seat, hp, load}]. on(why, left): what became of them, said once.
export function manBoat(world,c,men,on){
 const b=c.d.boat,a={c,b,men,on,timber,look:0};boats(world).set(c.h.id,a);show(a);return a
}
export const crewAfloat=(world,c)=>boats(world).get(c.h.id)
// Boats that can be shot at, for whatever is firing at things on the water.
export function getaways(world){
 const out=[],now=world.w.time
 for(const [id,a] of boats(world)){
  const {b,c}=a;if(c.d.boat!==b||b.sunk||now<b.at)continue
  const at=boatAt(b,now);out.push({key:'h'+id,id,type:'raider',...hull,x:at.x,y:0,z:at.z,yaw:at.yaw,speed:b.out?b.out.v:now<b.in?b.v:0,name:b.k==='raid'?'The raiders’ boat':'The thieves’ boat',crew:a.men.filter(m=>m.hp>0).length})
 }
 return out
}
// ---- The way home ----------------------------------------------------------
// The far side of the lake, or as near to it as the water goes.
export function wayOut(world,from,home,far=2600){
 const chart=world.atlas,step=45,near=barriers(chart,from,420,world.w.province?.builds,moored(world,null))
 const wet=(x,z)=>chart.water(x,z)&&chart.height(x,z)<-.9&&!(near.length&&hypot(x-from.x,z-from.z)<420&&touching(near,{x,z,yaw:0},{L:5,B:3.4}))
 const at=(i,j)=>[from.x+i*step,from.z+j*step],key=(i,j)=>i*4096+j,came=new Map([[0,null]]),queue=[[0,0]]
 const clear=(a,b,s=9)=>{const d=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.ceil(d/s));for(let k=1;k<=n;k++)if(!wet(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true}
 let end=null,best=0
 for(let k=0;k<queue.length&&k<5200;k++){
  const q=queue[k],p=at(...q),d=hypot(p[0]-home.x,p[1]-home.z)
  if(d>best){best=d;end=q}
  if(d>far)break
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=q[0]+a,v=q[1]+b,id=key(u,v);if(came.has(id)||!clear(p,at(u,v),15))continue;came.set(id,q);queue.push([u,v])}
 }
 if(!end||!end[0]&&!end[1])return null
 const cells=[];for(let q=end;q;q=came.get(key(...q)))cells.unshift(at(...q))
 const keep=[cells[0]];for(let k=0;k<cells.length-1;){let m=min(cells.length-1,k+16);while(m>k+1&&!clear(cells[k],cells[m]))m--;keep.push(cells[m]);k=m}
 // Straight lines are for ferries. Round the corners off.
 return (keep.length>2?keep.flatMap((a,i)=>i&&i<keep.length-1?[-.2,0,.2].map(t=>{const o=keep[i+(t<0?-1:1)],k=abs(t);return [a[0]+(o[0]-a[0])*k,a[1]+(o[1]-a[1])*k]}):[a]):keep).flat().map(r1)
}
const able=a=>a.men.filter(m=>m.hp>0).length
// From here on, at whatever they have left.
function steer(world,a,p){
 const {b,c}=a,now=world.w.time,at=boatAt(b,now)
 if(!p){const old=b.out;p=old?[at.x,at.z,...old.p.slice(at.k)]:[at.x,at.z]}
 b.out={p:p.map(r1),at:r1(now),v:r1(pace(b.k,able(a),a.timber<=0)),yaw:round(at.yaw*100)/100};b.ok=1
}
// Off they go. The first stretch is the way they came.
export function pushOff(world,c,men,on){
 const was=crewAfloat(world,c),a=manBoat(world,c,men,on),{b}=a,now=world.w.time;a.timber=was?.timber??timber
 const back=[];for(let k=b.p.length-2;k>=0;k-=2)back.push(b.p[k],b.p[k+1])
 const end={x:back.at(-2),z:back.at(-1)},on_=wayOut(world,end,c.h)
 steer(world,a,[...back,...(on_||[]).slice(2)]);b.home=1;b.leaks=a.timber<=0?r1(now+34):undefined;show(a);tellBoat(world,c)
 return a
}
// What was in the sacks lies on the water where it went in. Whatever nobody has
// picked up after a while, the town's own boats bring home.
function spill(world,a,men,at){
 const {w}=world;let n=0
 for(const m of men){
  if(!m.load)continue
  const t=n++*2.4+m.i;(w.province.loot??=[]).push({id:++w.serial,x:r1(at.x+(1.7+.3*n)*Math.cos(t)),z:r1(at.z+(1.7+.3*n)*Math.sin(t)),y:0,wet:true,by:'A sack from '+(a.b.k==='raid'?'the raiders’ boat':'the thieves’ boat'),goods:{...m.load},hold:a.c.h.id,until:w.time+300});m.load=null
 }
 return n
}
function over(world,a,why){
 if(a.done)return
 a.done=why;a.on?.(why,sum(a.men))
}
function sink(world,a){
 const {b,c}=a,now=world.w.time,at=boatAt(b,now)
 const crew=a.men.filter(m=>m.hp>0).length
 if(crew)(world.w.province.damageAtSea??={})['raid'+c.h.id]={...at,B:hull.B,L:hull.L,side:1,crew,sunk:now,returns:now+90,type:'crew'}
 a.timber=0;spill(world,a,a.men,at)
 Object.assign(b,{sunk:1,ok:1,home:1,out:{p:[r1(at.x),r1(at.z)],at:r1(now),v:0,yaw:round(at.yaw*100)/100},till:r1(now+40)})
 show(a);tellBoat(world,c);over(world,a,'sunk')
}
// Everything that can be thrown at a boat ends here. raw: what the shot would
// have done to somebody ashore. A cannon ball does not look for anybody.
export function hurtBoat(world,p,hit,n,{raw=n,ball=false,fire=false,arrow=false}={}){
 const a=boats(world).get(hit.s.id);if(!a||a.b.sunk||!(n>0))return false
 const {b,men,c}=a,now=world.w.time,at=boatAt(b,now),emit=(kind,o)=>world.emit({type:'combat',shore:true,kind,id:p?.id||0,enemy:0,...o})
 const place={x:r1(hit.x),y:r1(max(.5,hit.y??1)),z:r1(hit.z)}
 a.struck=true
 if(ball){sink(world,a);return true}
 const rowing=!!b.out||now<b.in,aim=rowing&&nearestSeat(b.k,men,at,hit)
 if(aim&&aim.d<.75&&(hit.y??1)>.35){
  const m=aim.m;m.hp=max(0,m.hp-round(raw));emit('pierce',{n:round(raw),at:place,fatal:!m.hp})
  if(!m.hp){
   m.fell=true;const wet=spill(world,a,[m],at),left=able(a)
   // With the captain down, or hardly anybody left to row, they want to be
   // lighter more than they want to be rich.
   const quit=!a.quit&&(m.i===0&&b.k==='raid'||left<=men.length/3||!left);if(quit){a.quit=true;spill(world,a,men,at)}
   if(b.out)steer(world,a)
   show(a);tellBoat(world,c)
   if(!left){if(!b.out)steer(world,a,[at.x,at.z]);b.till=r1(now+90);tellBoat(world,c);over(world,a,'down')}
   else if((quit||wet)&&b.out&&!some(sum(men)))over(world,a,'light')
  }
 }else{
  a.timber-=n+(fire?6:0);if(!arrow)emit('stick',{at:place,ground:true})
  if(a.timber<=0){if(rowing)sink(world,a);else if(!b.hole){b.hole=1;tellBoat(world,c)}}
 }
 return true
}
// Ten times a second. Says whether she is still there.
export function tickBoat(world,c,now){
 const a=boats(world).get(c.h.id),b=c.d.boat
 if(a&&a.b!==b)boats(world).delete(c.h.id)
 if(!b?.out)return true
 if(!a||a.b!==b){c.d.boat=null;tellBoat(world,c);return false}
 if(b.leaks&&now>b.leaks&&!b.sunk){sink(world,a);return true}
 if(now<a.look)return true
 a.look=now+.5
 const at=boatAt(b,now)
 let eye=1e9;for(const p of world.active.values()){const q=where(p);if(q)eye=min(eye,hypot(q.x-at.x,q.z-at.z))}
 // Lying there, or what is left of her. She is not taken away under anybody's nose.
 if(b.till){if(now>b.till&&(eye>250||now>b.till+600)){drop(world,a);return false}return true}
 if(eye>gone){over(world,a,'away');drop(world,a);return false}
 // The end of the way, and still somebody behind them. There is always more lake.
 if(at.run>=at.L-1){
  const on=wayOut(world,at,world.active.size?where([...world.active.values()].sort((p,q)=>hypot(where(p).x-at.x,where(p).z-at.z)-hypot(where(q).x-at.x,where(q).z-at.z))[0]):c.h,1500)
  if(on){steer(world,a,on);tellBoat(world,c)}
  else{spill(world,a,a.men,at);a.quit=true;show(a);b.out.v=0;b.till=r1(now+90);tellBoat(world,c);over(world,a,'light')}
 }
 return true
}
function drop(world,a){boats(world).delete(a.c.h.id);a.c.d.boat=null;tellBoat(world,a.c)}
// Nobody is going anywhere in her. She lies on the shore until it is quiet.
export function leaveBoat(world,c){
 const {b}=c.d.boat?manBoat(world,c,[],null):{};if(!b)return
 const at=boatAt(b,world.w.time);Object.assign(b,{home:1,till:r1(world.w.time+60)});steer(world,crewAfloat(world,c),[at.x,at.z]);tellBoat(world,c)
}
// Nobody was there to do anything about it, so nothing has happened.
export function giveBack(world,c){
 const a=boats(world).get(c.h.id);if(!a)return
 for(const m of a.men)if(m.load){deliver(world.w,c.h,m.load);m.load=null}
 a.done='back';boats(world).delete(c.h.id)
}
// Read from a save in the middle of it: the sacks go back into the store.
export function beach(world,h,d){
 if(d.boat?.got)deliver(world.w,h,d.boat.got)
 d.boat=null
}
