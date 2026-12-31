// How often anybody in a crowded town stands or walks inside something solid,
// over a whole day. node tests/clipping.mjs [seed]
import {World} from '../server/world.js'
import {tickHolds} from '../server/holds.js'
import {outpostError,nearbyGround} from '../shared/lakeside.js'
import {plans,structureCollision,distance,inside} from '../shared/rules.js'
import {newcomer,whereIs,DAY,span} from '../shared/holds.js'
import {homes} from '../shared/homes.js'
import {roleOf} from '../shared/works.js'
const {sin,cos,PI,round,hypot,floor,abs}=Math
export function crowded(seed=1,folk=42,X=-18350,Z=2231){
 let n=seed*7919;Math.random=()=>((n=n*48271%2147483647)/2147483647)
 const world=new World(undefined,()=>{}),p=world.add('k','Tester'),v=world.w.province
 p.ship.active=false;p.goods.wood=2;p.travel={x:X,z:Z+3,y:world.atlas.height(X,Z+3),yaw:0,pitch:0,steps:0}
 const plan=(kind,x,z,r=0,o={})=>{const n=v.builds.length;Object.assign(p.travel,{x:x+5,z});world.action(p,{type:'expedition',op:'plan',kind,x,z,r,...o});return v.builds.length>n?v.builds.at(-1):null}
 const done=b=>{if(b){b.done=true;b.count=b.total;b.paid={...b.cost}}return b}
 plan('camp',X,Z);const h=v.holds[0],d=v.hearths[h.id];Object.assign(d.stock,{wood:400,stone:300,food:400,ore:90,gold:400});h.grade=5
 // As tight as it will go: every building at the first free place from the fire out.
 const put=(kind,r0=5,far=70)=>{for(let r=r0;r<far;r+=1)for(let i=0;i<40;i++)for(let k=0;k<4;k++){const b={kind,x:round(X+r*sin(i*PI/20+seed)),z:round(Z+r*cos(i*PI/20+seed)),r:(k+i)&3};if(outpostError(v,world.atlas,b))continue;const o=plan(kind,b.x,b.z,b.r);if(o)return done(o)}return null}
 const had={};for(const k of ['store','kitchen','market','well','cabin','cottage','table','smithy','tavern','woodyard','cabin','watchtower','masonry','fishery','cabin','garden','cottage','table','lamp','henHouse','cabin','cottage','woodyard','smithy','sheepfold','cottage','lamp','kitchen','watchtower','garden','store','cabin'])if(put(k))had[k]=(had[k]||0)+1
 // A run of rampart between the houses, and a room of our own with things in it.
 for(let i=0;i<10;i++)if(put('wall',9+i*2))had.wall=(had.wall||0)+1
 const deck=put('deck',10);if(deck){had.house=1;deck.joinery={e00:{kind:'door',wall:'timber'},e01:{kind:'wall',wall:'timber'},e02:{kind:'window',wall:'timber'},e03:{kind:'wall',wall:'timber'},roof:{kind:'gable',roof:'shingle'}};deck.joinRev=1}
 for(let i=0;i<6;i++)if(put('rail',8+i*3))had.rail=(had.rail||0)+1
 const beds=v.builds.filter(b=>roleOf(b)?.beds)
 const bare=i=>{for(let k=0;;k++){const a=i+k*.7,r=8+(i+k)%14,x=h.x+r*sin(a),z=h.z+r*cos(a);if(!v.builds.some(b=>inside(b,{x,z},.6)))return {x,z}}}
 while(d.folk.length<folk){const i=d.folk.length;d.folk.push(Object.assign(newcomer(900+i,d.folk),{m:75,c:world.w.time,...bare(i),at:world.w.time,h:0}))}
 return {world,v,h,d,p,put,plan,done,had,chart:world.atlas}
}
export function watch(t,seconds,{every=2,also}={}){
 const {world,v,d,chart}=t,o={},at=new Map(),last=v.builds.at(-1).id,out={n:0,new:0,in:0,walk:0,deep:0,by:{},who:new Set(),list:[]}
 for(let i=0;i<seconds*10;i++){
  world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world);also?.(i)
  if(i%every)continue
  for(const q of [...d.folk,...d.kids||[]]){
   if(['sleep','aboard','sit','dazed'].includes(q.a)||q.st)continue
   whereIs(q,world.w.time,o);const y=nearbyGround(chart,{x:o.x,y:(at.get(q.id)??Math.max(chart.height(o.x,o.z),...v.builds.filter(b=>b.done&&homes[b.kind]&&b.kind!=='wall'&&inside(b,{x:o.x,z:o.z})).map(b=>b.y-.3)))+.4,z:o.z},o.x,o.z,v);at.set(q.id,y)
   out.n++;const a={x:o.x,y,z:o.z},hit=v.builds.find(b=>b.done&&distance(b,a)<16&&structureCollision(b,a,0))
   if(!hit)continue
   // Something put down on top of somebody is no fault of theirs, for a moment.
   if(hit.id>last){out.new++;if(hit.born===undefined)hit.born=world.w.time;if(world.w.time-hit.born<6)continue}
   out.in++;if(o.walking)out.walk++;if(structureCollision(hit,a,-.2))out.deep++
   const k=hit.kind+(o.walking?' walking':' standing');out.by[k]=(out.by[k]||0)+1;out.who.add(q.id)
   if(out.list.length<400)out.list.push({t:world.w.time,q:q.id,a:q.a,k,b:hit.id,x:+o.x.toFixed(2),z:+o.z.toFixed(2),p:q.p})
  }
 }
 return out
}
if(process.argv[1]?.endsWith('clipping.mjs')){
 const t=crowded(+process.argv[2]||1),t0=Date.now();t.world.w.time=floor(t.world.w.time/DAY)*DAY+2290
 console.log('built',JSON.stringify(t.had),t.d.folk.length,'people')
 // Something new goes up in the middle of it, three times.
 let k=0;const r=watch(t,+process.env.SECS||DAY,{also(i){if(i%4000===2000&&k++<6)t.put(['cabin','wall','cottage','wall','cabin','wall'][k-1],6)}})
 const pct=n=>(100*n/r.n).toFixed(3)+'%'
 console.log(`${r.n} samples  inside ${r.in} (${pct(r.in)})  walking ${r.walk}  deep ${r.deep}  under something new ${r.new}  people ${r.who.size}  ${((Date.now()-t0)/1000).toFixed(1)} s`);console.log(JSON.stringify(r.by))
 if(process.env.LIST)for(const l of r.list.filter((l,i,a)=>!i||l.q!==a[i-1].q).slice(0,+process.env.LIST))console.log(JSON.stringify(l))
}
