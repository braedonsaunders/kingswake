// Where the traffic turns round, so that nobody sails through a pier. How many
// metres short of either end of her lane a boat of each sort has to come about,
// and which of the small boats off the towns had a round that went over the
// landing stages. Writes shared/laneEnds.js. Run it again whenever a harbour,
// a lane or the galleys' ways change.
//   node tools/lane-ends.mjs
import {writeFileSync} from 'node:fs'
const out=new URL('../shared/laneEnds.js',import.meta.url)
writeFileSync(out,'export const widths={}\nexport const ends={}\nexport const aground=new Set()\n')
const {loadAtlas}=await import('../server/atlas.js'),{harbourWalls}=await import('./lib/harbour-walls.mjs')
const {boatsOf,laneBoats,whereAt,craft,size}=await import('../shared/traffic.js'),{lanes}=await import('../shared/lanes.js')
const chart=loadAtlas(),walls=harbourWalls(chart),pos={},ends={},widths={},seen=new Set()
const worst=[]
// The water beside the big pier belongs to whoever lies there: nobody cuts across it.
const inBerth=(D,q,L)=>[-.5,-.25,0,.25,.5].some(k=>{const l=D.local(q.x+sin(q.yaw)*L*k,q.z-cos(q.yaw)*L*k);return l.x>2.2&&l.x<20.5&&l.z>8&&l.z<D.tip+.1})
const {sin,cos,hypot}=Math
for(const o of laneBoats(chart)){
 const key=o.a+'>'+o.b;if(seen.has(key+o.k))continue;seen.add(key+o.k)
 widths[key]??={};widths[key][o.k]=o.side
 for(const how of o.k==='packet'?['wait','call']:['wait']){
 const cut=[0,0]
 for(const e of [0,1]){
  const id=e?o.b:o.a
  // A city wharf is no harbour of the chart: tests/everyRoad.test.js calls there.
  if(!chart.ports.some(p=>p.id===id))continue
  const w=walls(id)
  // The half of her day that ends at this end of the lane, and the start of the next.
  const at=T=>{const t=(e?0:o.P/2)+T-o.start;whereAt({...o,cut,calls:cut,force:how},t,pos);return inBerth(w.d,pos,craft[o.k].L)||w.hits(pos,craft[o.k],how==='call'?pos.head?.1:.7:1.6,!!pos.head)}
  const L=craft[o.k].v,before=Math.min(o.run,560/L),fine=()=>{let was=null;for(let T=o.run-before;T<o.run+o.stay+before;T+=.5){if(at(T))return false;if(was&&pos.head&&hypot(pos.x-was.x,pos.z-was.z)>3.15)return false;was={x:pos.x,z:pos.z}}return true}
  let ok=false;for(let c=0;c<=460&&!ok;c+=10){cut[e]=c;ok=fine()}
  if(!ok){cut[e]=how==='call'?-1:0;worst.push(key+' '+o.k+' '+how+' '+id)}
 }
 if(cut[0]||cut[1])(ends[key]??={})[how==='call'?how:o.k]=[...cut]
 }
}
const bad=[]
for(const p of chart.ports){
 const w=walls(p.id),i=Math.floor(p.x/size),j=Math.floor(p.z/size)
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const o of boatsOf(chart,i+a,j+b)){
  if(o.mate||bad.includes(o.id))continue
  const c=craft[o.k];let hit=false;const P=o.loop.L/o.v+o.stops.reduce((n,s)=>n+s.stay,0)+200
  if(!o.loop.p.some(q=>w.near(q[0],q[1])))continue
  for(let t=0;t<P&&!hit;t+=.8){whereAt(o,t,pos);hit=w.hits(pos,c,.7)}
  if(hit)bad.push(o.id)
 }
}
writeFileSync(out,`// Written by tools/lane-ends.mjs.
// Metres short of either end of a lane at which a boat of that sort comes about.
export const ends={
${Object.entries(ends).map(([k,v])=>` '${k}':${JSON.stringify(v).replace(/"/g,'')}`).join(',\n')}
}
// Safe offset from the centre line for each kind of traffic.
export const widths={
${Object.entries(widths).map(([k,v])=>` '${k}':${JSON.stringify(v).replace(/"/g,'')}`).join(',\n')}
}
// Small boats whose round went over a landing stage. They stay at home.
export const aground=new Set(${JSON.stringify(bad)})
`)
console.log(Object.keys(ends).length+' lanes of '+lanes.length+', '+bad.length+' small boats',worst.length?'NO ROOM: '+worst.join(', '):'')
