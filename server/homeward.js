import {shipOf,galleyAt,every} from '../shared/galleys.js'
import {headOf} from '../shared/ferries.js'
import {turns,wet,clear} from '../shared/galleyCourse.js'
import {paddleDrive,afloat,unwind} from '../shared/paddle.js'
// The way back. When a passenger lets go of the wheel the crew do not run her
// astern over everything she has just done: they pick a place further along
// her own round, bring her bow about, and come into the timetable there at the
// speed she would have had. Only where there is no room to turn does she back
// out, slowly, along the water she came in by, until there is.
const {sin,cos,hypot,atan2,ceil,max,min,abs}=Math,wrap=a=>atan2(sin(a),cos(a))
const quick=12.4,swift=.118,lead=45,astern=5
const courses=new WeakMap()
export const forget=d=>courses.delete(d)
const back=(o,d)=>({x:o.x-d*sin(o.yaw),z:o.z+d*cos(o.yaw),yaw:o.yaw})
// Every few seconds of the run she was on, to where it ends.
function ahead(world,id,d){
 const s=shipOf.get(id),list=[],o={}
 let under=false
 for(let t=d.routeTime;t<d.routeTime+every*2;t+=8){
  galleyAt(world.atlas,s,t,undefined,o)
  if(o.port){if(under)break;continue}
  under=true
  if(o.way>0&&o.speed>3)list.push({x:o.x,z:o.z,yaw:o.yaw,v:o.speed,t})
 }
 const end=list.at(-1)?.t
 for(const q of list)q.left=end-q.t
 return list
}
// Water all along it: a look down the middle first, since most ways that are
// shut are shut by something the size of an island.
function open(world,heads,c){
 for(const [step,fits] of [[36,o=>world.atlas.height(o.x,o.z)<-1.6],[8,o=>wet(world.atlas,o)&&heads.every(h=>clear(h,o))]]){
  const n=ceil(c.L/step);for(let i=0;i<=n;i++)if(!fits(c.at(c.L*i/n)))return false
 }
 return true
}
// The shortest arcs from one place to another with water under all of them.
function* course(world,heads,from,to){
 const {x,z,yaw}=from,here={x,z,yaw};let best=null
 for(const R of [150,105,80,62,50,40]){
  // Too fast for so tight a turn: straight on first, until she is not.
  const on=max(0,(from.v*from.v-(R*swift)**2)/2.4),start=back(here,-on)
  for(const a of turns(start,to,R)){
   const L=a.L+on;if(best&&L>=best.L-(best.R-R)*1.5)continue
   const c={L,R,on,one:on+a.one,two:a.two,at:s=>s<on?back(here,-s):a.at(s-on)}
   if(open(world,heads,c))best=c
   yield
  }
 }
 return best
}
function* lay(world,id,d,track){
 const heads=world.atlas.ports.map(p=>headOf(world.atlas,p.id)).filter(Boolean)
 const near=(a,b)=>heads.filter(h=>{const L=hypot(b.x-a.x,b.z-a.z)||1,k=max(0,min(1,((h.x-a.x)*(b.x-a.x)+(h.z-a.z)*(b.z-a.z))/L/L));return hypot(a.x+(b.x-a.x)*k-h.x,a.z+(b.z-a.z)*k-h.z)<480})
 const list=ahead(world,id,d).map(q=>({...q,cost:hypot(q.x-d.x,q.z-d.z)/quick+q.left})).sort((a,b)=>a.cost-b.cost)
 let best=null
 for(const q of list){
  if(best&&q.cost>=best.cost)break
  const to=back(q,lead),c=wet(world.atlas,to)&&(yield* course(world,near(d,q),d,to));if(!c)continue
  const cost=(c.L+lead)/quick+(c.one+c.two)/max(4,c.R*swift)*.4+q.left
  if(!best||cost<best.cost)best={cost,c,to,join:q}
 }
 if(best)return best
 // No way through from here. Round, and bow first back the way she came.
 const gap=max(1,ceil(track.length/40))
 for(let i=0;i<track.length-15;i+=gap){
  const [x,z,yaw]=track[i],to={x,z,yaw:yaw+Math.PI},c=yield* course(world,near(d,to),d,to)
  if(c)return {c,to,mark:i}
 }
 return null
}
// Where a course has her when she has made s metres of it. The arcs are eased
// into, and out of, so that nobody's tea goes over the side.
function along(k,s){
 const {c,to}=k,L=c.L,at=s=>s<=L?c.at(max(0,s)):back(to,L-s)
 const all=L+(k.join?lead:0),w=min(26,s,all-s)
 if(w<1)return at(s)
 const o={x:0,z:0,yaw:0},mid=at(s);let turn=0
 for(let i=-3;i<=3;i++){const p=i?at(s+w*i/3):mid;o.x+=p.x/7;o.z+=p.z/7;turn+=wrap(p.yaw-mid.yaw)/7}
 o.yaw=mid.yaw+turn;return o
}
export function note(d,track){
 const [x,z,a]=track.at(-1)
 if(hypot(d.x-x,d.z-z)>4||abs(d.yaw-a)>.07)track.push([d.x,d.z,d.yaw])
}
// The search takes as long as the shore is ragged. It is given a few
// thousandths of a second at a time, and she keeps moving meanwhile.
function seek(k){
 for(const end=performance.now()+6;!k.found&&performance.now()<end;){const n=k.find.next();if(n.done)k.found={way:n.value}}
 return k.found
}
// Holding her straight for a moment, or taking all the way off her, and a
// course from wherever that leaves her.
function hold(world,id,d,track,stop){
 let q={x:d.x,z:d.z,yaw:d.yaw,v:d.v,turn:d.turn,rudder:d.rudder};const steps=[]
 for(let i=0;i<(stop?70:12)&&!(stop&&!q.v&&!q.turn);i++){const n=paddleDrive(q,{fwd:.5,right:0,stop},.1);q=afloat(world.atlas,n)?n:{...q,v:0,turn:0,rudder:0};steps.push(q)}
 return {steps,i:0,stop,find:lay(world,id,{...q,routeTime:d.routeTime},track)}
}
// One tenth of a second of it. Something, when she has reached the end of her
// own track: 'joined' with the moment of the round she joined it at.
export function homeward(world,id,d,track,dt){
 let k=courses.get(d)
 if(!k){
  // Just off a pier with people still to come aboard: put her back alongside.
  const [x,z]=track[0],moored=!!galleyAt(world.atlas,shipOf.get(id),d.routeTime,undefined).port&&hypot(d.x-x,d.z-z)<60
  k=hold(world,id,d,track,moored||d.v<0);k.moored=moored;courses.set(d,k)
 }
 if(k.steps){
  if(k.i<k.steps.length){Object.assign(d,k.steps[k.i++]);note(d,track)}
  const found=k.moored?{way:null}:seek(k)
  if(k.i<k.steps.length)return null
  if(!found){if(!k.stop)courses.set(d,hold(world,id,d,track,true));return null}
  if(!found.way&&!k.stop){courses.set(d,hold(world,id,d,track,true));return null}
  courses.set(d,found.way?{...found.way,s:0}:{astern:0,run:0,moored:k.moored});return null
 }
 if(k.astern!=null){
  k.astern=k.halt?max(0,k.astern-dt*1.2):min(astern,k.astern+dt*1.2)
  if(k.halt&&!k.astern){courses.delete(d);d.v=d.turn=0;return null}
  k.run+=k.astern*dt;unwind(d,track,dt,max(.4,k.astern))
  if(!track.length)return {}
  if(k.find){const f=seek(k);if(f){k.find=k.found=null;k.halt=!!f.way}}
  // She keeps backing during the search, then needs ten metres to brake.
  else if(!k.halt&&!k.moored&&k.run>24){k.run=0;k.find=lay(world,id,{...d},track)}
  return null
 }
 const {c,join}=k,all=c.L+(join?lead:0),top=join?max(quick,join.v):quick,pace=join?join.v*1.125:7,round=min(top,max(4,c.R*swift))
 const reach=(v,m)=>Math.sqrt(v*v+2*.55*max(0,m))
 const target=k.s<c.on?min(top,reach(round,(c.on-k.s)*2)):k.s<c.one||k.s>c.L-c.two&&k.s<c.L?round:min(join&&k.s>c.L?pace:top,reach(pace,all-k.s),k.s<c.L?reach(round,c.L-c.two-k.s):99)
 const v=d.v+min(dt*1.1,max(-dt*1.4,target-d.v)),step=(d.v+v)/2*dt;k.s+=step
 const left=all-k.s,o=along(k,min(all,k.s)),turn=wrap(o.yaw-d.yaw)/dt
 Object.assign(d,{x:o.x,z:o.z,yaw:d.yaw+wrap(o.yaw-d.yaw),v,turn,rudder:max(-1,min(1,turn*8))})
 if(left>0){note(d,track);return null}
 if(join)return {joined:join.t-left/max(3,join.v)}
 track.length=k.mark+1;courses.delete(d);return null
}
