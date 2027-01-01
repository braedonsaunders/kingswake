// Pushing off with other people's things is where it gets interesting. The boat
// can be shot at like any other: the ones at the oars, and the boat. Whoever is
// hit lets go of his sack, and it floats. She rows until nobody can see her any
// more, and not a yard less.
import {whereIs} from '../shared/holds.js'
import {recordOffence} from './reputation.js'
import {log} from './townLife.js'
import {deliver} from './goods.js'
import {boatAt,hull,timber,seats,seatAt,nearestSeat,pace,gone} from '../shared/getaway.js'
import {barriers,touching} from '../shared/fending.js'
import {moored} from './flotilla.js'
const {hypot,round,min,max,abs}=Math
const r1=n=>round(n*10)/10
const afloat=new WeakMap(),boats=world=>{let m=afloat.get(world);if(!m)afloat.set(world,m=new Map());return m}
const where=p=>p.travel||p.ship
const tellBoat=(world,c)=>world.emit({type:'hold',op:'boat',id:c.h.id,boat:c.d.boat})
export const sum=men=>{const got={};for(const m of men)for(const k in m.load||{})if(m.load[k]>0)got[k]=(got[k]||0)+m.load[k];return got}
const some=o=>Object.keys(o).length>0
// What everybody is told about her: who is in which seat, and what they have.
function show(a){const {b,men}=a;b.men=men.map(m=>[m.i,m.hp>0?1:0,m.load?1:0]);const got=sum(men);if(!a.docked&&some(got))b.got=got;else delete b.got}
// men: [{i seat, hp, load}]. on(why, left): what became of them, said once.
export function manBoat(world,c,men,on){
 for(const m of men)m.id??=++world.w.serial
 const b=c.d.boat,a={c,b,men,on,timber,look:0};boats(world).set(c.h.id,a);show(a);return a
}
export const crewAfloat=(world,c)=>boats(world).get(c.h.id)
// Change hands at the gunwale. A man waiting for the rest of the party
// belongs to the boat already, even with the painter still tied.
export function landCrew(world,c,foot=[],onFall){
 const a=crewAfloat(world,c);if(!a)return
 a.docked=true;a.men=[];a.foot=foot;a.onFall=onFall;show(a);tellBoat(world,c)
}
export function embark(world,c,m){
 const a=crewAfloat(world,c);if(!a)return
 a.men.push(m);a.men.sort((l,r)=>l.i-r.i);show(a);tellBoat(world,c)
}
// The walkers and seats are drawn by the town. Offer their actual positions
// to the same blade, arrow and pellet tests as the party on the road.
export function boatTargets(world,p){
 const list=[],all=afloat.get(world);if(!all)return list
 const now=world.w.time
 for(const a of all.values()){
  const {b,c}=a
  if(c.d.boat!==b||b.sunk||now<b.at)continue
  for(const m of a.foot||[]){
   if(m.hp<=0||m.s_==='boat')continue
   const {x,z,a:angle}=whereIs(m,now)
   list.push({x,z,angle,y:max(0,world.atlas.height(x,z)),id:m.actor,hp:m.hp,name:m.n,kind:'bandit',surrendered:m.s_==='down'||m.s_==='free',passenger:{a,m,foot:true}})
  }
  if(!a.men.length)continue
  const at=boatAt(b,now)
  if(hypot(p.x-at.x,p.z-at.z)>350)continue
  for(const m of a.men)if(m.hp>0){
   const scale=b.k==='raid'?1.16:1,pos=seatAt(at,seats[b.k][m.i].map(n=>n*scale))
   list.push({...pos,id:m.id,y:!m.i&&b.k==='raid'&&!b.out?.47:.03,angle:-at.yaw,boat:'h'+c.h.id,hp:m.hp,surrendered:m.surrendered,passenger:{a,m}})
  }
 }
 return list
}
export function dishonour(world,q,e){
 const p=world.active.get(q.id)
 if(!p||q.ally||e.disgraced)return
 e.disgraced=true
 const town=world.atlas.nearest(e.x,e.z)
 if(!recordOffence(world,p,town.id,'assault',16))return
 const text=p.name+' struck someone who had given up. Word reached '+town.name+'.'
 world.msg(text,'toll')
 const h=world.w.province.holds?.find(h=>h.id===e.hold||e.group==='raid:'+h.id)
 if(h)log(world,{h,d:world.w.province.hearths[h.id]},text,'thieves')
}
export function strikePassenger(world,q,e,n,kind){
 const {a,m,foot}=e.passenger
 if(m.hp<=0)return
 if(kind!=='ram'&&e.surrendered&&!m.disgraced){
  dishonour(world,q,{...e,hold:a.c.h.id})
  m.disgraced=true
 }
 if(foot){
  m.hp=max(0,m.hp-n)
  if(!m.hp)a.onFall(m,q,e)
 }else woundSeat(world,a,m,n)
 e.hp=m.hp
}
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
function wayOut(world,from,home,far=2600){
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
// Look in all directions once per wreck. The home landing gives an upper
// bound, including on a long chase out of sight of the harbour.
function landfall(world,at,h){
 let best=h,d=hypot(h.x-at.x,h.z-at.z)
 for(let i=0;i<32;i++){
  const dx=Math.sin(i*Math.PI/16),dz=Math.cos(i*Math.PI/16)
  for(let r=2;r<d;r+=min(16,2+r*.06)){
   const x=at.x+dx*r,z=at.z+dz*r
   if(world.atlas.height(x,z)>.3){best={x,z};d=r;break}
  }
 }
 return best
}
function abandon(world,a,at){
 const {c,b,men}=a,bank=landfall(world,at,c.h)
 for(const m of men)if(m.hp>0){
  const {x,z}=seatAt(at,seats[b.k][m.i]),angle=Math.atan2(x-bank.x,z-bank.z)
  const e={id:m.id,group:'wreck:'+c.h.id,hold:c.h.id,index:m.i,kind:m.kind||'bandit',name:m.name||'Castaway',faction:b.faction,
   x,z,y:-.59,angle,hp:m.hp,wild:true,calm:true,walk:1,wind:0,beat:0,swim:true,
   surrendered:m.surrendered,disgraced:m.disgraced,bank:{x:bank.x,z:bank.z}}
  world.w.province.enemies.push(e)
 }
 a.men=[]
}
export function swimAshore(game,e,approach){
 const {bank}=e,now=game.w.time
 e.wind=e.target=e.walk=0
 if(e.stun>now)return
 if(bank.at==null){
  const d=hypot(e.x-bank.x,e.z-bank.z),step=min(e.swim?.155:.22,d)/max(.01,d)
  e.angle=Math.atan2(e.x-bank.x,e.z-bank.z)
  e.x+=(bank.x-e.x)*step;e.z+=(bank.z-e.z)*step;e.walk=1
  e.y=max(-.59,game.t.height(e.x,e.z))
  e.swim=e.y<-.3
  if(e.y<.08&&d>.22)return
  delete e.swim
  bank.at=now;bank.angle=e.angle+(e.index%3-1)*.63
  e.surrendered||=e.hp<=18
 }
 if(!e.surrendered){
  approach(game,e,{x:e.x-3*Math.sin(bank.angle),z:e.z-3*Math.cos(bank.angle)},3.4)
  if(!e.walk)bank.angle+=1.4
 }
 if(e.surrendered){e.act='surrender';e.walk=0}
 if(now>bank.at+12&&![...game.active.values()].some(p=>hypot(p.x-e.x,p.z-e.z)<210))e.hp=0
}
function sink(world,a){
 const {b,c}=a,now=world.w.time,at=boatAt(b,now)
 a.timber=0;spill(world,a,a.men,at)
 if(able(a))abandon(world,a,at)
 Object.assign(b,{sunk:1,ok:1,home:1,out:{p:[r1(at.x),r1(at.z)],at:r1(now),v:0,yaw:round(at.yaw*100)/100},till:r1(now+40)})
 show(a);tellBoat(world,c);over(world,a,'sunk')
}
function woundSeat(world,a,m,n){
 const {b,c,men}=a,now=world.w.time,at=boatAt(b,now),load=m.load
 a.struck=true;m.hp=max(0,m.hp-max(1,round(n)))
 if(!m.hp){
  m.fell=true;const wet=spill(world,a,[m],at),left=able(a)
  if(a.docked){
   if(c.d.sacks)for(const k in load)c.d.sacks[k]-=load[k]
   const thief=a.foot?.find(o=>o.actor===m.id)
   if(thief)thief.load=null
   if(c.call?.k==='raid'){c.call.down++;c.call.home--}
   show(a);tellBoat(world,c);return
  }
  // With the captain down, or hardly anybody left to row, they want to be
  // lighter more than they want to be rich.
  const quit=!a.quit&&(m.i===0&&b.k==='raid'||left<=men.length/3||!left);if(quit){a.quit=true;spill(world,a,men,at)}
  if(b.out)steer(world,a)
  show(a);tellBoat(world,c)
  if(!left){if(!b.out)steer(world,a,[at.x,at.z]);b.till=r1(now+90);tellBoat(world,c);over(world,a,'down')}
  else if((quit||wet)&&b.out&&!some(sum(men)))over(world,a,'light')
 }
}
// Everything that can be thrown at a boat ends here. raw: what the shot would
// have done to somebody ashore. A cannon ball does not look for anybody.
export function hurtBoat(world,p,hit,n,{raw=n,ball=false,fire=false,arrow=false}={}){
 const a=boats(world).get(hit.s.id);if(!a||a.b.sunk||!(n>0))return false
 const {b,men,c}=a,now=world.w.time,at=boatAt(b,now),emit=(kind,o)=>world.emit({type:'combat',shore:true,kind,id:p?.id||0,enemy:0,...o})
 const place={x:r1(hit.x),y:r1(max(.5,hit.y??1)),z:r1(hit.z)}
 a.struck=true
 if(ball&&!a.docked){sink(world,a);return true}
 const rowing=!a.docked,aim=!ball&&nearestSeat(b.k,men,at,hit)
 if(aim&&aim.d<.75&&(hit.y??1)>.35){
  const m=aim.m
  if(m.surrendered&&!m.disgraced&&p&&!hit.ram&&!hit.accident){dishonour(world,p,{...at,hold:c.h.id});m.disgraced=true}
  woundSeat(world,a,m,raw)
  emit('pierce',{n:round(raw),at:place,fatal:!m.hp})
 }else{
  a.timber-=ball?timber:n+(fire?6:0);if(!arrow)emit('stick',{at:place,ground:true})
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
