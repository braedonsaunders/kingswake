// Where the boats go between the towns: from the end of one pier to the end of
// another, down the middle of the deep water. node tools/lanes.mjs > shared/lanes.js
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {plot} from '../shared/navy.js'
const atlas=loadAtlas(),{hypot,round,max}=Math
const pairs=['cairn oak','oak veil','veil thorn','thorn bell','bell drift','thorn drift','drift west','west bell','west cairn','bell cairn','bell oak','cairn thorn','oak thorn','thorn elm','elm lamp','lamp thorn','lamp saint','saint salt','salt ash','elm kiln','salt kiln','ash kiln','kiln tarn','tarn pine','crown pine','crown white','white ash','ash rook','rook white','white tarn','elm powder','powder thorn']
// A straight course in deep water can still cross a third town's landing.
// Keep the whole fleet offshore, including the turn round the ship berth.
const piers=atlas.ports.map(p=>{
 const d=district(atlas,p)
 return d.world(0,d.tip/2)
})
const ports=Object.fromEntries(atlas.ports.map(p=>[p.id,p])),low=(x,z,r=0)=>{if(piers.some(p=>Math.abs(x-p.x)<55&&hypot(x-p.x,z-p.z)<34+r))return 0;let h=atlas.height(x,z);if(r)for(let i=0;i<8;i++)h=Math.max(h,atlas.height(x+r*Math.sin(i*.785),z+r*Math.cos(i*.785)));return h}
// Off the head of a pier, with room to go about.
function berth(id){
 const d=district(atlas,ports[id]),main=[...d.piers].sort((a,b)=>b.front-a.front)
 for(const p of main)for(const f of [1,-1])for(let out=20;out<70;out+=4){const q=d.world(p.x+f*22,p.front+out);if(atlas.water(q.x,q.z)&&low(q.x,q.z,17)<-1.5)return {x:q.x,z:q.z}}
 throw Error('no berth at '+id)
}
const berths={},out=[]
// Whoever comes in from the land side of a pier goes round the head of it.
// The channel curls back behind the pier here. Make the last approach
// along the pier before coming alongside, clear of the waiting ships.
const turns={cairn:[[0,74],[15,102],[45,77],[72,46],[85,10],[97,-25],[115,-44]]}
const about={'salt ash':{ash:[[-30,74]]}}
for(const pair of pairs){
 const [a,b]=pair.split(' '),A=berths[a]??=berth(a),B=berths[b]??=berth(b),way=plot(atlas,A,B)
 if(!way.length){process.stderr.write('no way '+pair+'\n');continue}
 let p=[A,...way.map(q=>({x:q.x,z:q.z}))]
 const clear=(a,b)=>{const D=hypot(b.x-a.x,b.z-a.z);for(let t=0;t<=D;t+=8)if(low(a.x+(b.x-a.x)*t/D,a.z+(b.z-a.z)*t/D,14)>-1.7)return false;return true}
 // No fidgeting about at the ends.
 for(const flip of [0,1]){if(flip)p.reverse();while(p.length>2&&hypot(p[1].x-p[0].x,p[1].z-p[0].z)<170&&clear(p[0],p[2]))p.splice(1,1);if(flip)p.reverse()}
 // Round the corners, wherever there is water to round them in.
 for(let k=0;k<3;k++){
  const n=[p[0]]
  for(let i=1;i<p.length-1;i++){
   const c=(q,r)=>{const D=hypot(r.x-q.x,r.z-q.z),f=Math.min(.25,140/D);return {x:q.x+(r.x-q.x)*f,z:q.z+(r.z-q.z)*f}},u=c(p[i],p[i-1]),v=c(p[i],p[i+1])
   let ok=true;for(let t=0;t<=1;t+=.1)if(low(u.x+(v.x-u.x)*t,u.z+(v.z-u.z)*t,16)>-1.6)ok=false
   n.push(...ok?[u,v]:[p[i]])
  }
  n.push(p.at(-1));p=n
 }
 // Where she would still scrape across a bar, she stands off to one side of it.
 const bar=(a,b)=>{const D=hypot(b.x-a.x,b.z-a.z);let h=-99,at=0;for(let t=0;t<=D;t+=8){const q=low(a.x+(b.x-a.x)*t/D,a.z+(b.z-a.z)*t/D,15);if(q>h){h=q;at=t/D}}return {h,at,D}}
 for(let k=0;k<200;k++){
  let i=1,w;while(i<p.length&&(w=bar(p[i-1],p[i])).h<-1.7)i++
  if(i>=p.length)break
  const a=p[i-1],b=p[i],nx=(b.z-a.z)/w.D,nz=-(b.x-a.x)/w.D,x=a.x+(b.x-a.x)*w.at,z=a.z+(b.z-a.z)*w.at;let best=null
  for(let o=6;o<=260;o+=6)for(const f of [1,-1])for(const from of [i-1,i-2,i-3])for(const to of [i,i+1,i+2]){
   if(from<0||to>=p.length)continue
   const q={x:x+nx*o*f,z:z+nz*o*f},h=max(bar(p[from],q).h,bar(q,p[to]).h),score=h+o*.004+(to-from)*.05
   if(h<-1.7&&(!best||score<best.score))best={q,from,to,score}
  }
  if(!best)break
  p.splice(best.from+1,best.to-best.from-1,best.q)
 }
 for(const [id,l] of Object.entries(about[pair]||{})){const d=district(atlas,ports[id]),q=l.map(([x,z])=>d.world(x,z));if(id===b)p.splice(-1,0,...q);else p.splice(1,0,...q.reverse())}
 for(const id of [a,b])if(turns[id]){
  const d=district(atlas,ports[id]),turn=turns[id].map(([x,z])=>d.world(x,z))
  if(id===b)p.reverse()
  while(p.length>1&&hypot(p[0].x-d.port.landX,p[0].z-d.port.landZ)<150)p.shift()
  p.unshift(...turn)
  if(id===b)p.reverse()
 }
 let L=0,worst=-99
 for(let i=1;i<p.length;i++){const D=hypot(p[i].x-p[i-1].x,p[i].z-p[i-1].z);L+=D;for(let t=0;t<D;t+=9){const x=p[i-1].x+(p[i].x-p[i-1].x)*t/D,z=p[i-1].z+(p[i].z-p[i-1].z)*t/D;worst=Math.max(worst,low(x,z,14))}}
 process.stderr.write(`${pair}  ${(L/1000).toFixed(1)} km  ${p.length} points  shoalest ${worst.toFixed(1)}\n`)
 out.push(` ['${a}','${b}',[${p.flatMap(q=>[round(q.x),round(q.z)]).join()}]]`)
}
writeFileSync(new URL('../shared/lanes.js',import.meta.url),`// The ways the packets and the traders take between the towns.\n// Regenerate with tools/lanes.mjs.\nexport const lanes=[\n${out.join(',\n')}\n]\n`)

// How far it is from every town to every other, under sail and round the
// headlands, in kilometres. Markets, letters and the map count on it.
const ids=Object.keys(ports),far={}
for(const [i,a] of ids.entries())for(const b of ids.slice(i+1)){
 const A=berths[a]??=berth(a),B=berths[b]??=berth(b),way=[A,...plot(atlas,A,B),B];let d=0
 for(let k=1;k<way.length;k++)d+=hypot(way[k].x-way[k-1].x,way[k].z-way[k-1].z);
 (far[a]??={})[b]=round(d/100)/10
}
writeFileSync(new URL('../shared/passages.js',import.meta.url),`// Kilometres under sail between the towns.\n// Regenerate with tools/lanes.mjs.\nexport const passages={\n${Object.entries(far).map(([k,v])=>' '+k+':'+JSON.stringify(v).replaceAll('"','')).join(',\n')}\n}\n`)
