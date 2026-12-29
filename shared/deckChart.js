// Every board of a deck that can be walked to, and the way from one to another.
// The guards hunt by it, and the passengers run by it.
const {hypot,abs,min,round,sin,cos,PI}=Math
const cell=(x,z,y)=>round(x/.45)+','+round(z/.45)+','+round(y/.7)
// Every board that can be walked to from the gangway, and which ones join.
export function chartDeck({start,pacing,unwalled}){
 let nav=null
 function list(){
  if(nav)return nav
  const out=[],at=new Map(),open=[],put=q=>{const k=cell(q.x,q.z,q.y);if(at.has(k))return at.get(k);const i=out.length;out.push({x:q.x,z:q.z,y:q.y,to:[],by:[]});at.set(k,i);open.push(out[i]);return i}
  put(start);while(open.length){const q=open.pop();for(let a=0;a<8;a++){const u=.45*cos(a*PI/4),v=.45*sin(a*PI/4),n={x:q.x,z:q.z,y:q.y};pacing(n,u,v);if(hypot(n.x-q.x-u,n.z-q.z-v)>.05)continue;const i=put(n),o=out[i],m={x:q.x,z:q.z,y:q.y};pacing(m,o.x-q.x,o.z-q.z);if(hypot(m.x-o.x,m.z-o.z)<.05&&abs(m.y-o.y)<.4)q.to.push(i)}}
  out.forEach((o,i)=>{for(const n of o.to)out[n].by.push(i)})
  return nav=out
 }
 const apart=(o,q)=>hypot(o.x-q.x,o.z-q.z)+abs(o.y-q.y)*3
 function nearest(q){let b=0,m=1e9;list().forEach((o,i)=>{const d=apart(o,q);if(d<m){m=d;b=i}});return b}
 // The board to set out from: the closest one that can be walked to.
 function footing(q){
  const l=list(),near=[];l.forEach((o,i)=>{const d=apart(o,q);if(d<1.6)near.push([d,i])})
  for(const [,i] of near.sort((a,b)=>a[0]-b[0])){const n={x:q.x,z:q.z,y:q.y};pacing(n,l[i].x-q.x,l[i].z-q.z);if(hypot(n.x-l[i].x,n.z-l[i].z)<.05&&abs(n.y-l[i].y)<.5)return i}
  return nearest(q)
 }
 // How far everywhere is from somebody.
 const trails=new Map()
 function field(p){
  const i=nearest(p.travel.deck);let f=trails.get(p.id);if(f?.i===i)return f.far
  const l=list(),far=new Uint16Array(l.length).fill(65535),q=[i];far[i]=0;for(let h=0;h<q.length;h++)for(const n of l[q[h]].by)if(far[n]===65535){far[n]=far[q[h]]+1;q.push(n)}
  trails.set(p.id,{i,far});return far
 }
 return {list,nearest,footing,field,pacing,unwalled}
}
// The boards from one place to another, without the corners nobody would take.
export function wayTo(chart,a,b){
 const l=chart.list(),from=chart.footing(a),to=chart.nearest(b),back=new Int32Array(l.length).fill(-1),q=[from];back[from]=from
 for(let h=0;h<q.length&&back[to]<0;h++)for(const n of l[q[h]].to)if(back[n]<0){back[n]=q[h];q.push(n)}
 if(back[to]<0)return null
 const all=[l[to]];for(let i=to;i!==from;)all.unshift(l[i=back[i]])
 const path=[{x:a.x,z:a.z,y:a.y}],straight=(p,o)=>{const n={x:p.x,z:p.z,y:p.y};chart.pacing(n,o.x-n.x,o.z-n.z);return hypot(n.x-o.x,n.z-o.z)<.05&&abs(n.y-o.y)<.3}
 for(let i=0;i<all.length;){let k=i;for(let j=min(all.length-1,i+26);j>i;j--)if(straight(path.at(-1),all[j])){k=j;break}path.push(all[k]);i=k+1}
 let run=0;const out=path.map((p,i)=>{if(i)run+=hypot(p.x-path[i-1].x,p.z-path[i-1].z);return {x:p.x,z:p.z,y:p.y,at:run}});out.long=run;return out
}
