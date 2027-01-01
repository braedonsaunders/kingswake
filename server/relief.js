import {bearingIce,iceHeight} from '../shared/ice.js'
import {refuge} from '../shared/encounters.js'
import {watchHp} from '../shared/justice.js'
import {precinct} from '../shared/lawPlaces.js'
// Sheltered entrances in street coordinates. A cart, a counter and the
// empty space inside an open door cannot hide a standing watchman.
const {abs,hypot,sin,cos,min,max}=Math
const plans=new WeakMap()
function plan(d){
 if(plans.has(d))return plans.get(d)
 const walls=[],entries=[]
 function add(x,z){
  const t=d.world(x,z),y=d.level(x,z)
  if(y>.05&&d.reserved(t.x,t.z)&&!d.blocked(t.x,t.z))entries.push({...t,y,u:x,v:z})
 }
 for(const l of d.lots){
  if(l.type!=='house'&&l.type!=='tower'&&l.type!=='gate')continue
  const {x,z,w,a,y}=l,c=cos(a),s=sin(a)
  if(l.type==='gate'){add(x,z+2);add(x,z-2);continue}
  const pad=l.type==='tower'?.67:1
  if(!l.inside)walls.push({x,z,c,s,u:w*.5*pad-.55,v:l.d*.5*pad-.55,y,top:y+(l.h||l.floors*2.65||2.65)})
  else if(l.shop){
   // Opening the quay shops leaves their backs and gable ends standing.
   // Keep the front clear so a doorway cannot conceal a relief party.
   const wall=(u,v,a,b)=>walls.push({x:x+c*u+s*v,z:z-s*u+c*v,c,s,u:a,v:b,y,top:y+2.65})
   wall(0,-l.d/2+.17,w/2-.55,.17)
   for(const f of [-1,1])wall(f*(w/2-.17),0,.17,l.d/2-.55)
  }
  for(const side of [-1,1])for(const back of [-1,1]){
   const u=side*(w*.5+.95),v=back*(l.d*.5-.8)
   add(x+c*u+s*v,z-s*u+c*v)
   add(x+c*u*.76+s*(v+back*1.8),z-s*u*.76+c*(v+back*1.8))
  }
 }
 for(const {points} of d.paths)for(const [x,z] of points)add(x,z)
 for(let z=d.high;z<d.tip-2;z+=5)for(const x of [-1.6,1.6])add(x,z)
 const data={walls,entries};plans.set(d,data);return data
}
// Doorways, gables, lanes and jetties: where somebody can be, and where to look.
export const hidingPlaces=d=>plan(d).entries
// Clip the sight line against the actual turned building footprint.
// Require a wall across the full height of the figure.
function screened(a,b,wall){
 const {x,z,c,s,u,v,y,top}=wall
 const X=(a.x-x)*c-(a.z-z)*s,Z=(a.z-z)*c+(a.x-x)*s
 const U=(b.u-a.x)*c-(b.v-a.z)*s,V=(b.v-a.z)*c+(b.u-a.x)*s
 let lo=0,hi=1
 if(abs(U)<1e-7){if(abs(X)>u)return false}
 else{lo=max(lo,(-Math.sign(U)*u-X)/U);hi=min(hi,(Math.sign(U)*u-X)/U)}
 if(abs(V)<1e-7){if(abs(Z)>v)return false}
 else{lo=max(lo,(-Math.sign(V)*v-Z)/V);hi=min(hi,(Math.sign(V)*v-Z)/V)}
 const t=(lo+hi)/2,h=a.y+1.65
 return hi>lo&&h+(b.y+2-h)*t<top&&h+(b.y-h)*t>y-.1
}
// The brow of a hill hides whoever stands behind it, just like a house.
function crest(d,a,b,l){
 const h=a.y+1.65,n=Math.ceil(l/4)
 for(let i=1;i<n;i++){
  const t=i/n
  if(d.level(a.x+(b.u-a.x)*t,a.z+(b.v-a.z)*t)>h+(b.y+2-h)*t+.15)return true
 }
 return false
}
export function hidden(d,q,b,r=45){
 const dx=b.x-q.x,dz=b.z-q.z,l=hypot(dx,dz)
 if(l<=r)return false
 if(l>180)return true
 const a={...d.local(q.x,q.z),y:q.y||0}
 return plan(d).walls.some(w=>screened(a,b,w))||crest(d,a,b,l)||
  !q.shipView&&Number.isFinite(q.yaw)&&(dx*sin(q.yaw)-dz*cos(q.yaw))<-.38*l
}
export function entries(post,players,goal,range,other,split,random=Math.random){
 const {d}=post,options=[]
 for(const t of plan(d).entries){
  const gap=hypot(t.x-goal.x,t.z-goal.z)
  if(gap<range||gap>135||players.some(q=>!hidden(d,q,t,range)))continue
  if(post.guards.some(g=>g.hp&&hypot(g.x-t.x,g.z-t.z)<1.45))continue
  const offset=other?hypot(t.x-other.x,t.z-other.z):0
  const score=gap+random()*13+(split?-min(78,offset)*.84:offset*.9)
  options.push({t,score})
 }
 return options.sort((a,b)=>a.score-b.score).map(o=>o.t)
}

const observers=w=>[...w.active.values()].map(o=>o.travel||o.ship&&{...o.ship,shipView:true}).filter(Boolean)
// One more officer for a street that has too few, running in from somewhere
// nobody is looking. Never more than half a dozen over the usual strength.
export function reinforce(w,post,goal,now,route,cap=post.strength+6,kit){
 const {guards,d}=post
 if(guards.filter(g=>g.hp).length>=cap)return
 for(const at of entries(post,observers(w),goal,26,null,false).slice(0,6)){
  const steps=route(d,at,goal)
  if(!steps)continue
  const first=guards[0]
  guards.push({id:-(1000000+(++w.w.serial)),port:d.port.id,maxHp:first.maxHp,hp:first.maxHp,path:[{x:at.x,y:at.y,z:at.z}],leg:0,x:at.x,y:at.y,z:at.z,
   angle:Math.atan2(at.x-goal.x,at.z-goal.z),gun:guards.length%3?undefined:'pistol',route:steps,routeAt:now+3,dest:{x:goal.x,y:goal.y,z:goal.z},next:now+1,arrival:now,rally:now+30,...kit})
  return true
 }
}
// A small place keeps no watch. Word goes to the nearest town and three of
// its watch come out along whatever dry ground leads in from that side.
export function ride(w,p,now){
 const j=p.justice,call=j.patrol,key='patrol.'+p.id
 let post=w.watch.posts.get(key)
 if(!post){
  // Nobody sets out after somebody who is reading: they could not be hunted.
  if(now<call.due||!p.travel||p.travel.deck||w.still.has(p.id))return
  const port=w.atlas.ports.find(o=>o.id===j.port)||w.atlas.nearest(call.x,call.z)
  const d=precinct(w.atlas,{id:key,port,kind:'patrol',x:call.x,z:call.z,r:40})
  const ice=bearingIce(w.atlas,call.x,call.z)
  if(ice){
   const land=d.ground,blocked=d.blocked
   d.ground=(x,z)=>bearingIce(w.atlas,x,z)?iceHeight:land(x,z)
   d.blocked=(x,z)=>!bearingIce(w.atlas,x,z)&&blocked(x,z)
  }
  const home=Math.atan2(port.landX-call.x,port.landZ-call.z),spot=(a,r)=>({x:call.x+sin(a)*r,z:call.z+cos(a)*r})
  const dry=(a,r)=>{for(let k=4;k<=r;k+=4){const t=spot(a,k);if(!(d.ground(t.x,t.z)>.05)||d.blocked(t.x,t.z)&&k>r-12)return false}return true}
  let from
  // Far enough that nobody can watch them appear.
  for(const r of [190,150,105]){
   for(let i=0;i<16&&!from;i++){
    const a=home+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/8
    if(!refuge(w,spot(a,r))&&dry(a,r)&&observers(w).every(q=>hidden(d,q,{...spot(a,r),u:sin(a)*r,v:cos(a)*r,y:d.ground(spot(a,r).x,spot(a,r).z)},100)))from={a,r}
   }
   if(from)break
  }
  if(!from){call.due=now+10;return}
  post={d,w,ice,step:{},gate:{x:call.x,z:call.z},hunts:new Map(),guards:[],people:[],targets:[],strength:3,patrol:true,quiet:Infinity}
  for(let i=0;i<3;i++){
   const at=spot(from.a+(i-1)*.022,from.r+i%2*3),y=d.ground(at.x,at.z),here={x:at.x,y,z:at.z}
   post.guards.push({id:-(2000000+(++w.w.serial)),port:port.id,maxHp:watchHp(),hp:watchHp(),path:[here],leg:0,...here,
    angle:Math.atan2(at.x-call.x,at.z-call.z),gun:ice||i?undefined:'pistol',flank:i%2?1:-1,officer:!i,hurry:true,target:p.id,next:now+1,arrival:now})
  }
  w.watch.posts.set(key,post)
  const q=p.travel,near=Math.hypot(q.x-call.x,q.z-call.z)<150?q:call
  post.hunts.set(p.id,{x:near.x,y:d.ground(near.x,near.z),z:near.z,seen:now,look:p.look,started:now})
  j.pursuit=true;j.seen=now;j.grace=now+4
  w.msg((ice?'Boots on the ice. A patrol from ':'Shouting in the trees. A patrol from ')+port.name+' has found the trail.','toll',p.id)
 }
 post.people.push(p)
}

// A beat can be filled again, but not by the person lying on the ground.
// All the officers of a town draw on the same small reserve.
export function muster(w,post,now,route){
 const {guards,people,d}=post
 if(!people.length||now<post.nextCall)return
 const lost=guards.filter(g=>!g.hp)
 if(!lost.length){post.call=null;return}
 if(!post.reserve){
  if(post.quiet>now)return
  post.reserve=guards.length+1;post.wave=0
 }
 const p=people.find(p=>p.justice?.level&&p.justice.pursuit&&!p.down)
 const q=(p||people[0]).travel
 if(!post.call){
  const pair=lost.length>1&&Math.random()<.72
  post.call={at:now+5+post.wave*8+Math.random()*3,pair,split:Math.random()<.6}
  if(p){
   const bell=Math.random()<.56,at={x:q.x,y:q.y,z:q.z}
   post.help=p;post.alarm={at,kind:bell?'bell':'cry'}
   w.emit({type:'combat',shore:true,kind:'alarm',at,bell})
  }
  return
 }
 const call=post.call
 if(now<call.at)return
 const watching=observers(w)
 let first
 for(const old of lost.slice(0,min(post.reserve,call.pair?2:1))){
  // Recheck everybody's view at departure. No route means waiting.
  const candidates=entries(post,watching,q,46+min(4,post.wave)*6,first,call.split)
  let placed=false
  for(const at of candidates.slice(0,5)){
   const steps=route(d,at,q)
   if(!steps)continue
   const {port,maxHp,path}=old,officer=!first&&post.wave%2===1
   const g={id:-(1000000+(++w.w.serial)),port,maxHp,hp:maxHp,path,leg:0,x:at.x,y:at.y,z:at.z,
    angle:Math.atan2(at.x-q.x,at.z-q.z),officer,flank:first?1:-1,gun:first||!call.pair&&post.wave%3===0?'pistol':undefined,
    target:p?.id,route:steps,routeAt:now+3,dest:{x:q.x,y:q.y,z:q.z},next:now+1,arrival:now}
   guards[guards.indexOf(old)]=g
   first??=g;post.reserve--;placed=true;break
  }
  if(!placed)break
 }
 if(!first){post.nextCall=now+2;return}
 if(p&&first.officer)post.help=p
 post.call=null;post.wave++
 if(!post.reserve)post.quiet=now+150
 post.nextCall=now+4+post.wave*2
}

// Away from streets, hills and built walls can screen the approach. A
// steady bearing well behind every observer also keeps it off screen.
export function unseen(game,t){
 for(const p of game.world.active.values()){
  const q=p.travel||p.ship
  if(!q)continue
  const x=t.x-q.x,z=t.z-q.z,l=hypot(x,z)
  if(l<=45)return false
  if(l>155||p.travel&&x*sin(q.yaw)-z*cos(q.yaw)<-.4*l)continue
  const from={x:q.x,y:(q.y||0)+1.7,z:q.z},v={x,y:t.y+2-from.y,z}
  if(!game.t.ray(from,v,hypot(l,v.y)))return false
 }
 return true
}
export function inFight(area,q){
 return area.w.enemies.some(e=>e.hp>0&&e.target&&hypot(q.x-e.x,q.z-e.z)<95)||
  [...area.active.values()].some(p=>hypot(q.x-p.x,q.z-p.z)<95&&(p.wound?.time>area.w.time-6||p.cutAt>area.w.time-2||p.gunAt>area.w.time-2))
}
