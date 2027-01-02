import {district} from './streets.js'
import {hulls} from './navy.js'
import {iceState,previewing,yearOf,waterfrontOf} from './ice.js'
import {lanes} from './lanes.js'
import {ends,aground,widths} from './laneEnds.js'
import {whereBarge} from './barges.js'
import {alongside,call,headOf,visit} from './ferries.js'
import {closed,laidUp,bySleigh,plan,lying} from './layUp.js'
// Everybody else on the lake. Who is out, and where, follows from the clock and
// the chart alone, so two people looking at the same water see the same boats
// and nobody has to send them. Packets and traders keep to the lanes between the
// towns; the rest potter about near where they live.
const {sin,cos,hypot,floor,ceil,round,min,max,PI,atan2,abs}=Math,tau=2*PI
export const day=2400
// Hands warp a boat into and out of her winter berth. Once she is still,
// only the marked winter camps have anyone left to meet.
export const frozen=s=>s.laid&&!s.speed
// v: metres a second. deep: what she wants under her. crew counts whoever is aboard.
export const craft={
 yawl:{name:'fishing yawl',L:7.7,B:2.2,v:3.5,deep:1.7,R:[150,380],stops:[2,4],stay:[70,150],night:.35,crew:3},
 skiff:{name:'rowing boat',L:4.85,B:1.6,v:1.45,deep:.9,R:[45,140],stops:[0,2],stay:[20,60],night:.05,crew:2},
 punt:{name:'angler',L:4.3,B:1.3,v:.8,deep:.8,R:[16,50],stops:[3,5],stay:[160,320],night:.3,crew:1},
 canoe:{name:'brigade canoe',L:10.4,B:1.45,v:3.3,deep:.9,R:[190,430],stops:[0,1],stay:[60,110],night:0,crew:7},
 barge:{name:'lake barge',L:17,B:4.9,v:2.3,deep:1.9,R:[260,420],stops:[0,0],stay:[0,0],night:.6,crew:4},
 raft:{name:'timber raft',L:27,B:10,v:.8,deep:1.7,R:[210,340],stops:[0,0],stay:[0,0],night:1,crew:5},
 racer:{name:'racing sloop',L:6.4,B:2,v:6.2,deep:1.7,R:[190,300],stops:[0,0],stay:[0,0],night:0,crew:2},
 pedlar:{name:'floating shop',L:9.4,B:3.1,v:1.6,deep:1.5,R:[90,260],stops:[2,3],stay:[120,240],night:.2,crew:2},
 packet:{name:'packet',L:12.6,B:3.3,v:4.7,deep:1.9,crew:9},
 trader:{name:'trading ketch',L:18.5,B:5,v:4.4,deep:2,crew:5}
}
const seeded=n=>{let s=(n*2654435761^0x9e3779b9)>>>0;return ()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const ease=(v,a,b)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export const size=900
// What sort of boat you would expect here: beside a town, along a shore, far out.
const mixes={
 town:[['skiff',3.6],['yawl',3],['punt',2],['pedlar',1],['barge',.9],['canoe',.6]],
 shore:[['punt',2.2],['yawl',2.2],['canoe',2],['skiff',1.6],['pedlar',.4],['barge',.4]],
 open:[['yawl',4],['canoe',1.2],['barge',1.4],['raft',1],['punt',.4]]
}
const sails=new Set(['west','oak','crown','white','bell'])
const pick=(list,r)=>{let n=r*list.reduce((a,b)=>a+b[1],0);for(const [k,w] of list){n-=w;if(n<0)return k}return list[0][0]}
// Once round, as a list of points with the way run to each of them.
function round_(chart,k,x,z,r,R){
 const n=7,turn=r()*tau,flat=.45+.5*r(),hand=r()<.5?1:-1,knots=[],c=craft[k]
 for(let i=0;i<n;i++){const a=hand*(i+.5*(r()-.5))/n*tau,q=R*(.78+.4*r()),u=q*cos(a),v=q*flat*sin(a);knots.push([x+u*cos(turn)+v*sin(turn),z-u*sin(turn)+v*cos(turn)])}
 const p=[],deep=(X,Z)=>chart.water(X,Z)&&chart.height(X,Z)<-c.deep
 for(let i=0;i<n;i++){
  const [a,b,d,e]=[0,1,2,3].map(j=>knots[(i+j)%n]),D=hypot(d[0]-b[0],d[1]-b[1]),m=max(3,ceil(D/13))
  for(let j=0;j<m;j++){
   const t=j/m,f=v=>.5*(2*b[v]+(d[v]-a[v])*t+(2*a[v]-5*b[v]+4*d[v]-e[v])*t*t+(3*b[v]-a[v]-3*d[v]+e[v])*t**3),X=f(0),Z=f(1)
   if(!deep(X,Z))return null
   p.push([X,Z])
  }
 }
 // Her sides want water too.
 const w=c.B/2+(k==='racer'?14:k==='canoe'?9:3);for(let i=0;i<p.length;i+=2){const [a,b]=p[i],[e,f]=p[(i+1)%p.length],D=hypot(e-a,f-b)||1;if(!deep(a+(f-b)/D*w,b-(e-a)/D*w)||!deep(a-(f-b)/D*w,b+(e-a)/D*w))return null}
 return path([...p,p[0]])
}
function path(p){let s=0;const at=[0];for(let i=1;i<p.length;i++)at.push(s+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return {p,at,L:s}}
const charts=new WeakMap()
const memo=chart=>{let m=charts.get(chart);if(!m)charts.set(chart,m={cells:new Map(),lanes:null,own:[]});return m}
// The boats that belong to one square of the lake.
export function boatsOf(chart,i,j){
 const cells=memo(chart).cells,key=i*1000+j;let list=cells.get(key)
 if(list)return list
 cells.set(key,list=[])
 const r=seeded(i*7349+j*911+77),cx=(i+.5)*size,cz=(j+.5)*size,H=chart.fast||chart.height
 let wet=0,deep=0;for(let a=0;a<5;a++)for(let b=0;b<5;b++){const x=(i+(a+.5)/5)*size,z=(j+(b+.5)/5)*size;if(chart.water(x,z)){wet++;if(H(x,z)<-3)deep++}}
 if(!wet)return list
 let near=1e9,town=null;for(const p of chart.ports){const d=hypot(p.x-cx,p.z-cz);if(d<near){near=d;town=p}}
 const kind=near<1500?'town':wet<20?'shore':'open',want={town:near<900?9:6.4,shore:3.1,open:2.3}[kind]*(.35+.65*wet/25),n=floor(want+r())
 for(let q=0;q<n;q++){
  let k=pick(mixes[kind],r());if(k==='barge'&&!deep)k='punt'
  if(k==='canoe'&&list.some(o=>o.k===k))k='yawl'
  add(k,q)
 }
 // Somebody is always racing somebody off the towns that can afford it.
 if(town&&sails.has(town.id)&&near<1600&&hypot(cx-town.x,cz-town.z)>420&&(i+2*j)%3===0&&deep>12)add('racer',9)
 function add(k,q){
  const c=craft[k];let R=c.R[0]+(c.R[1]-c.R[0])*r(),loop=null
  for(let tries=0;tries<7&&!loop;tries++){const x=(i+r())*size,z=(j+r())*size;if(chart.water(x,z)&&H(x,z)<-c.deep)loop=round_(chart,k,x,z,r,R);if(tries%2)R=max(c.R[0]*.6,R*.62)}
  if(!loop)return
  const stops=[],m=floor(c.stops[0]+r()*(c.stops[1]-c.stops[0]+1));for(let s=0;s<m;s++)stops.push({u:(s+.2+.6*r())/m*loop.L,stay:c.stay[0]+r()*(c.stay[1]-c.stay[0])})
  const mates=k==='canoe'?1+floor(r()*3):k==='racer'?4:1,o={cell:key,k,loop,v:c.v*(.88+.24*r()),stops,sails:r()<c.night,wake:-75+r()*90,bed:1375+r()*95,start:r()*9000}
  o.table=timetable(loop.L,stops,o.v)
  if(aground.has(key*100+q*8))return
  for(let s=0;s<mates;s++)list.push({...o,id:key*100+q*8+s,seed:round(abs(key)*31+q*97+s*13)%9973,lag:k==='canoe'?s*17:k==='racer'?s*15:0,side:k==='canoe'?(s%2?5:0):k==='racer'?(s-1.5)*5.5:0,mate:s})
 }
 return list
}
// Off again, along, and the way taken off her: [start, length, way, how far].
const gather=7
function timetable(L,stops,v){
 if(!stops.length)return null
 const legs=[];let t=0
 for(let i=0;i<stops.length;i++){const a=stops[i].u,b=i+1<stops.length?stops[i+1].u:stops[0].u+L,D=b-a,run=D/v+gather;legs.push({t,run,u:a,D});t+=run;legs.push({t,run:stops[(i+1)%stops.length].stay,u:b,D:0});t+=legs.at(-1).run}
 return {legs,P:t,L}
}
const along=(D,run,v,t)=>{const e=min(gather,run/2),w=D/(run-e);return t<=0?0:t>=run?D:t<e?w*t*t/(2*e):t>run-e?D-w*(run-t)**2/(2*e):w*(t-e/2)}
function underway(o,time){
 const c=craft[o.k];let T=time+o.start
 let way=1
 if(!o.sails){
  // At dusk she drops her anchor where she is and lights a lamp.
  const s=time-o.wake,n=floor(s/day),h=s-n*day,W=o.bed-o.wake,run=min(h,W);T=o.start+n*(W-12)+max(0,along(W-12,W,1,run));way=h<W?min(1,h/14,(W-h)/14):0
 }
 if(!o.table)return {u:o.v*T,way}
 const q=T%o.table.P,k=o.table.legs.findIndex(l=>q<l.t+l.run),l=o.table.legs[k<0?0:k],t=q-l.t
 return {u:floor(T/o.table.P)*o.table.L+l.u+along(l.D,l.run,o.v,t),way:l.D?way*min(1,t/gather,(l.run-t)/gather):0,stop:!l.D}
}
const point=(loop,u,closed)=>{
 const {at,p,L}=loop;if(closed){u%=L;if(u<0)u+=L}else u=max(0,min(L,u))
 let a=0,b=at.length-1;while(b-a>1){const m=a+b>>1;if(at[m]<=u)a=m;else b=m}
 const f=(u-at[a])/(at[b]-at[a]||1);px=p[a][0]+(p[b][0]-p[a][0])*f;pz=p[a][1]+(p[b][1]-p[a][1])*f
}
let px=0,pz=0
// The heading comes round over a boat's length or two, not at the points.
function on(loop,u,out,closed=true){
 const look=closed?11:15
 point(loop,u-look,closed);const x=px,z=pz;point(loop,u+look,closed);out.yaw=atan2(px-x,-(pz-z));point(loop,u,closed);out.x=px;out.z=pz;return out
}
// Where a boat is. yaw as a ship's: 0 is north, forward is (sin, -cos).
export function whereAt(o,time,out={}){
 out.laid=false;out.winterCamp=null;out.pier=null
 if(o.quay){
  const {x,z,yaw}=o.quay
  return Object.assign(out,{x,z,yaw,speed:0,way:0,berth:true,stop:true,pier:o.a,gone:false})
 }
 if(o.line){
  return whereBarge(o.line,o.line.at&&bySleigh(o.chart,o.line,time)?o.line.at-1:time,out)
 }
 if(o.lane){
  const w=closed(o.chart,time)
  if(w&&time<w.until+o.P+o.stay){
   const locked=o.k==='trader'&&waterfrontOf(o.chart)?.icebound
   if(locked?.from===w.from){
    const b=locked.ships.find(b=>b.id===o.id)
    if(b){
     if(time<b.from||time>=b.depart)return onLane(o,time,out)
     onLane(o,b.from,out)
     out.laid=out.stop=true;out.way=out.speed=0;out.gone=false
     if(time>=b.at&&time<b.until)out.winterCamp=b
     return out
    }
   }
   // The seventh, shown again tomorrow, has the same boats in the same berths.
   const epoch=previewing(o.chart)&&time<w.until?w.from:0
   time-=epoch
   const rest=plan(o.chart,laneBoats(o.chart),w.from-epoch,w.until-epoch,onLane).get(o)
   if(rest&&time>=rest.leave&&time<rest.depart){
    if(rest.spot)return lying(rest,time,out)
    onLane(o,rest.leave-.01,out);out.laid=out.gone=true;out.head=out.pier=null;out.way=out.speed=0;return out
   }
  }
  out.gone=false
  return onLane(o,time,out)
 }
 const w=underway(o,time);let lag=o.lag,side=o.side
 if(o.k==='racer'){const t=w.u/o.v*.021+o.mate*1.7;lag+=11*sin(t)+7*sin(t*2.3+o.mate);side+=2.2*sin(t*1.4+1)}
 on(o.loop,w.u-lag,out);if(side){out.x+=cos(out.yaw)*side;out.z+=sin(out.yaw)*side}
 out.way=w.way;out.speed=o.v*w.way*(o.loop.scale??1);out.stop=!!w.stop;out.berth=false;return out
}
// --- Lanes -------------------------------------------------------------------
const wait=80,apart=2600
export function laneBoats(chart){
 const m=memo(chart);if(m.lanes)return m.lanes
 const list=m.lanes=[]
 const build=flat=>{
  const p=[];for(let i=0;i<flat.length;i+=2)p.push([flat[i],flat[i+1]])
  // Long straights are cut up, so that a heading is a local matter.
  const q=[p[0]];for(let i=1;i<p.length;i++){const D=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),c=max(1,round(D/220));for(let j=1;j<=c;j++)q.push([p[i-1][0]+(p[i][0]-p[i-1][0])*j/c,p[i-1][1]+(p[i][1]-p[i-1][1])*j/c])}
  return path(q)
 }
 lanes.forEach(([a,b,flat],n)=>{
  const loop=build(flat),sides={},many=max(2,round(loop.L*2/apart))
  for(let i=0;i<many;i++){
   const k=i%3===2?'trader':i%3===1&&n%2?'barge':'packet',c=craft[k],v=c.v,run=loop.L/v+gather,stay=k==='packet'?visit.all:wait,P=2*(run+stay)
   list.push({id:-(1e8+n*100+i),k,lane:true,chart,a,b,loop,v,run,stay,P,start:i/many*P+(k==='packet'?0:260*(i%2?1:-1)),seed:n*131+i*17+5,side:sides[k]??=widths[a+'>'+b]?.[k]??laneWidth(chart,loop,k),cut:ends[a+'>'+b]?.[k]||[0,0],calls:ends[a+'>'+b]?.call||[0,0],sails:true})
  }
 })
 return list
}
// So many metres along the lane from one town to another, and how long it is.
export function laneAt(chart,a,b,u){
 const list=laneBoats(chart),there=list.find(o=>o.a===a&&o.b===b),{loop}=there||list.find(o=>o.a===b&&o.b===a),out={L:loop.L}
 on(loop,there?u:loop.L-u,out,false);if(!there)out.yaw=atan2(sin(out.yaw+PI),cos(out.yaw+PI))
 return out
}
// How far to the right of the way there is still water all along it.
export function laneWidth(chart,loop,k){
 let want=k==='packet'?15:k==='trader'?30:42
 const c=craft[k]
 const q={};for(;want>4;want-=5){let ok=true;for(let u=0;u<=loop.L&&ok;u+=24){on(loop,u,q,false);for(const f of [-1,1])if(chart.height(q.x+cos(q.yaw)*want*f,q.z+sin(q.yaw)*want*f)>-c.deep)ok=false}if(ok)return want}
 return 0
}
const berth=(o,id,began)=>o.force?o.force==='call'?headOf(o.chart,id):null:alongside(o.chart,laneBoats(o.chart),o,id,began)
export function onLane(o,time,out={}){
 const q=((time+o.start)%o.P+o.P)%o.P,back=q>=o.P/2,t=back?q-o.P/2:q,going=t<o.run,T=t-o.run,to=back?o.a:o.b,from=back?o.b:o.a
 // A packet knows before she gets there whether she will have the pier.
 const head=o.k==='packet'?berth(o,to,time-T):null,left=o.k==='packet'?berth(o,from,time-t-o.stay):null
 // She turns short of the piers, by as much as her size asks for.
 const ha=back?head:left,hb=back?left:head,ca=(ha?o.calls:o.cut)[0],D=o.loop.L-ca-(hb?o.calls:o.cut)[1],u=going?along(D,o.run,o.v,t):D
 on(o.loop,ca+(back?D-u:u),out,false)
 // She keeps to the right, and comes round on her heel at the end of it.
 let yaw=out.yaw+(back?PI:0)
 out.head=null
 if(!going&&head){
  const a={x:out.x+cos(yaw)*o.side,z:out.z+sin(yaw)*o.side,yaw},b={x:out.x-cos(yaw)*o.side,z:out.z-sin(yaw)*o.side,yaw:yaw+PI}
  call(head,T,a,b,out);out.to=to;return out
 }
 const k=going?0:ease(T,o.stay*.62,o.stay*.96);yaw+=PI*k
 out.x+=cos(yaw)*o.side;out.z+=sin(yaw)*o.side
 out.yaw=yaw;out.way=going?min(1,t/gather,(o.run-t)/gather):.25*sin(PI*k);out.speed=o.v*out.way;out.stop=!going;out.berth=!going;out.pier=null;out.at=T;out.to=back!==!going?o.a:o.b;return out
}
// Everybody within reach of somewhere, and where they are at the moment. Working
// out who lives in a square takes a moment, so it stops after so many
// milliseconds and says that there is more to come.
export function localBoats(chart,time,x,z,r,out=[],patience=Infinity){
 out.length=0;out.more=false
 const cells=memo(chart).cells,i=floor(x/size),j=floor(z/size),n=ceil(r/size),begin=globalThis.performance?.now()??0
 // The small boats are pulled up on shore, one after another, before the ice comes.
 const late=iceState(chart)?.level||0
 if(late<=.15)for(let k=0;k<=n;k++)for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++){
  if(max(abs(a),abs(b))!==k)continue
  if(!cells.has((i+a)*1000+j+b)&&k>0&&performance.now()-begin>patience){out.more=true;continue}
  for(const o of boatsOf(chart,i+a,j+b))if(!late||hauled(o)>late)out.push(o)
 }
 for(const o of memo(chart).own){whereAt(o,time,at);if(abs(at.x-x)<r&&abs(at.z-z)<r)out.push(o)}
 return out
}
export function around(chart,time,x,z,r,out=[],patience=Infinity){
 localBoats(chart,time,x,z,r,out,patience)
 quaysNear(chart,x,z,r,out)
 // Every lookout asks about the same lanes on the same clock.
 const m=memo(chart),year=yearOf(chart),preview=previewing(chart)
 const fresh=time!==m.time||m.year!==year||m.preview!==preview
 m.time=time;m.year=year;m.preview=preview
 const positions=m.positions??=[]
 let iLane=0
 for(const o of laneBoats(chart)){
  const q=positions[iLane++]??={}
  if(fresh)whereAt(o,time,q)
  if(!q.gone&&abs(q.x-x)<r&&abs(q.z-z)<r)out.push(o)
 }
 return out
}
const at={}
const hauled=o=>.02+.13*((o.seed%97)/97)
export function boatById(chart,id){
 if(!Number.isInteger(id))return null
 const post=-id-firstQuay
 if(post>=0&&post<workingPorts.length*100)return atQuay(chart,floor(post/100))[post%100]||null
 const lane=laneBoats(chart).find(o=>o.id===id)||memo(chart).own.find(o=>o.id===id);if(lane)return lane
 const late=iceState(chart)?.level||0
 if(late>.15)return null
 // A square's number is a thousand times the column and the row.
 const cell=floor(id/100),i=round(cell/1000),j=cell-i*1000
 return abs(i)<80&&abs(j)<40?boatsOf(chart,i,j).find(o=>o.id===id&&(!late||hauled(o)>late))||null:null
}
// The barges people run for themselves.
export const enlist=(chart,list)=>{for(const o of list)o.chart=chart;memo(chart).own=list}
export {laidUp}

// Along the working piers, in the district's own coordinates.
// Hull, centre across and out, quarter turns, ring on the pier.
const quayPlan={
 elm:[['trader',-39,29,0,-30,34],['swift',-16,32,0,-26,35],['brig',40,29,0,30,31],['mackinaw',30,39,0,29,32],['scow',57,31,1,54,21]],
 saint:[['trader',-36,26,0,-23.5,28],['swift',-20,37,1,-22,29],['mackinaw',-50,23,1,-49,13],['scow',26,23,0,23,8],['brig',41,24,0,22,8]],
 crown:[['schooner',-65,38,0,-59,40],['trader',-41,38,0,-47,40],['brig',66,39,0,59,40],['heron',42,36,0,47,40],['swift',-18,32,0,-29,39]],
 powder:[['trader',-24,50,0,-29,29],['swift',-13,42,0,-28.5,29],['brig',-39,53,0,-31,29],['mackinaw',25,63,0,40,52],['tug',30,39,0,40,39]]
}
export const craftOf=o=>o.quay||craft[o.k]
const workingPorts=Object.keys(quayPlan),firstQuay=108000000
// Survey only a port in sight. IDs stay with the berth, including in
// damage records. A ship remains secured on the night watch.
function atQuay(chart,n){
 const m=memo(chart),id=workingPorts[n],cache=m.quays??=[]
 if(cache[n])return cache[n]
 const port=chart.ports.find(p=>p.id===id)
 if(!port)return []
 const d=district(chart.source||chart,port)
 return cache[n]=quayPlan[id].map(([hull,x,z,a,u,v],i)=>{
  const h=hulls[hull],seed=n*100+i
  return {id:-firstQuay-seed,k:'trader',a:id,seed,v:0,stops:[{u:0,stay:day}],quay:{hull,...d.world(x,z),yaw:d.yaw+a*PI/2,ring:{...d.world(u,v),y:d.level(u,v)},name:h.name,L:h.L,B:h.B,H:h.H,crew:3}}
 })
}
export function quaysNear(chart,x,z,r,out=[]){
 for(const p of chart.ports){
  if(abs(p.landX-x)>r+140||abs(p.landZ-z)>r+140)continue
  const n=workingPorts.indexOf(p.id)
  if(n>=0)for(const o of atQuay(chart,n))if(abs(o.quay.x-x)<r&&abs(o.quay.z-z)<r)out.push(o)
 }
 return out
}
