// The La Vase portages connected existing Anishinaabe water routes long before
// the railway reached North Bay in 1882. The Rosseau–Nipissing colonisation
// road reached the south shore in the 1870s. The named tracks below compress
// those different periods into Kingswake. They follow game terrain, not modern
// surveyed road centrelines. No pier elevations or heights are changed.
// https://northbay.ca/our-community/about-north-bay/
// https://www.ontarioplaques.ca/Plaques/Plaque_Parry10
// https://www.westnipissing.ca/wp-content/uploads/2023/05/Land-Use-and-Development-Strategy-for-the-Former-Mill-Site-West-Nipissing3.pdf#page=8
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {clearings} from '../shared/clearings.js'
const a=loadAtlas(),{hypot,abs,round,max,min}=Math,anchor={},roads=[]
const dry=(x,z)=>{
 const y=a.height(x,z)
 return y>.28&&(a.still(x,z)??-1)<y?y:null
}
const fmt=n=>round(n*100)/100
function point(q){return [fmt(q.x),fmt(q.z)]}
for(const p of a.ports){
 const d=district(a,p),[cx,cz]=clearings[p.id]
 const exits=d.decks.filter(t=>t.type==='trail'||t.type==='bridge'&&t.back<d.high)
 const paths=exits.map(t=>{
  const at=n=>point(t.cross?d.world(t.x+t.cross*(t.w/2+n),t.z):d.world(t.x,t.back-n))
  return {at,dist:hypot(at(0)[0]-cx,at(0)[1]-cz)}
 }).sort((l,r)=>l.dist-r.dist)
 const fallback=n=>point(d.world(0,d.high-28-n))
 let best=Infinity,gate,end
 for(const {at} of paths.length?paths:[{at:fallback}]){
  const [x,z]=at(0),f=at(1),dir=Math.atan2(f[0]-x,f[1]-z)
  for(let k=0;k<72;k++)for(const n of [12,9,16,6,23,30,40,65]){
   const angle=dir+(k%2?-1:1)*Math.ceil(k/2)*Math.PI/36
   const u=Math.sin(angle),v=Math.cos(angle),X=x+u*n,Z=z+v*n
   const cost=k*.6+abs(n-12)+hypot(X-cx,Z-cz)*.12
   if(cost>=best||hypot(X-cx,Z-cz)<24||!dry(X,Z))continue
   let clear=true
   for(let i=1;i<=n;i++){
    if(!dry(x+u*i,z+v*i)||d.blocked(x+u*i,z+v*i)){clear=false;break}
   }
   if(!clear)continue
   for(let i=-4;i<=4&&clear;i+=2)for(let j=-4;j<=4;j+=2){
    if(!dry(X+i,Z+j)||d.blocked(X+i,Z+j)){clear=false;break}
   }
   if(!clear&&paths.length)continue
   if(!paths.length&&(d.blocked(X,Z)||dry(X,Z)==null))continue
   gate=paths.length?[x,z]:[fmt(X-u*4),fmt(Z-v*4)];end=[fmt(X),fmt(Z)];best=cost
  }
 }
 // Some of the islands have no formal stair. Search outwards from the
 // back of the hall for a level patch beside the nearest trail.
 if(!gate)for(let n=15;n<=140&&!gate;n+=3)for(let k=0;k<64;k++){
  const u=Math.sin(k*.09817),v=Math.cos(k*.09817),q=d.world(n*u,d.high-9+n*v)
  if(![-5,0,5].every(i=>[-5,0,5].every(j=>dry(q.x+i,q.z+j)&&!d.blocked(q.x+i,q.z+j))))continue
  end=point(q);gate=point({x:q.x-u*4,z:q.z-v*4});break
 }
 if(!gate&&p.id==='ash')continue // Ash is a rock with a jetty and no cart road.
 if(!gate)throw Error('No dry gate for '+p.id)
 anchor[p.id]=end
 roads.push([p.id,'gate',3.9,[...gate,...end]])
}
// Weighted A* over dry ground. Validate the whole chord, including between
// grid cells, to keep a shortcut from cutting across an inlet or a steep bank.
function route(A,B,h=30,budget=20000){
 const queue=[],seen=new Map()
 const offer=q=>{
  let i=queue.length
  while(i&&queue[(i-1)>>1].score>q.score){queue[i]=queue[(i-1)>>1];i=(i-1)>>1}
  queue[i]=q
 }
 function pop(){
  const q=queue[0],t=queue.pop()
  if(queue.length){
   let i=0
   while(i*2+1<queue.length){
    let j=i*2+1
    if(queue[j+1]?.score<queue[j].score)j++
    if(t.score<=queue[j].score)break
    queue[i]=queue[j];i=j
   }
   queue[i]=t
  }
  return q
 }
 const samples=new Map()
 const visit=(x,z)=>{
  const key=x*1e6+z
  if(!samples.has(key)){
   let y=dry(x,z)
   if(y!==null){
    for(const [u,v] of Object.values(clearings))if((x-u)**2+(z-v)**2<15**2)y=null
    for(const p of a.ports)if(abs(p.landX-x)<190&&abs(p.landZ-z)<190&&district(a,p).blocked(x,z))y=null
   }
   samples.set(key,y)
  }
  return samples.get(key)
 }
 const ok=(a,b)=>{
  const l=hypot(b.x-a.x,b.z-a.z),n=Math.ceil(l/1.15)
  let y=a.y,slope=0
  for(let i=1;i<=n;i++){
   const t=i/n,k=i===n?b.y:visit(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)
   if(k==null||abs(k-y)>.52*l/n+.16)return Infinity
   slope+=abs(k-y);y=k
  }
  return l+2*slope
 }
 let closest,near=1e8; const goal={x:B[0],z:B[1],y:dry(...B)},root={x:A[0],z:A[1],y:dry(...A),d:0,i:0,j:0}
 if(root.y==null||goal.y==null)return
 offer(root)
 while(queue.length&&budget-->0||closest){
  const last=!queue.length||budget<=0
  const q=last?closest:pop()
  if(last){
   if(!q||near>hypot(A[0]-B[0],A[1]-B[1])*.85||q.d<450)return
   Object.assign(goal,q)
  }
  if(!last&&(q.closed||q.key&&seen.get(q.key)!==q))continue
  q.closed=true
  const left=hypot(goal.x-q.x,goal.z-q.z)
  if(left<near){near=left;closest=q}
  if(hypot(q.x-goal.x,q.z-goal.z)<h*2&&Number.isFinite(ok(q,goal))){
   const path=last?[]:[goal]
   for(let b=q;b;b=b.prev)path.push(b)
   let out=[]
   for(let i=path.length-1;i>=0;){
    out.push(...point(path[i]))
    let j=max(0,i-4)
    while(j<i&&!Number.isFinite(ok(path[i],path[j])))j++
    i=j<i?j:i-1
   }
   return out
  }
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   if(!u&&!v)continue
   const i=q.i+u,j=q.j+v,key=i*100000+j,old=seen.get(key)
   if(old&&(old.closed||old.d<=q.d+h))continue
   const x=A[0]+i*h,z=A[1]+j*h,y=visit(x,z)
   if(y==null)continue
   const b={x,z,y,i,j,key,prev:q},d=q.d+ok(q,b)+(q.prev&&(q.i-q.prev.i!==u||q.j-q.prev.j!==v)?h*.24:0)
   if(!Number.isFinite(d)||old&&old.d<=d)continue
   b.d=d;b.score=d+1.32*hypot(goal.x-x,goal.z-z);seen.set(key,b);offer(b)
  }
 }

}

function add(id,to,w,B=anchor[to],steps=[48,24]){
 if(!anchor[id]||!B)return
 let landing
 for(const step of steps){
  const path=route(anchor[id],B,step,step<10?2000:30000)
  if(path){
   // Where a bay or river blocks the land journey, the cart track ends
   // on the near bank. Never paint an imaginary bridge across open water.
   const bank=path.at(-2)!==B[0]||path.at(-1)!==B[1]
   if(bank){if(!landing)landing=path;continue}
   roads.push([id,to,w,path]);console.log(id,to,path.length/2);return
  }
 }
 if(landing){roads.push([id,'landing',w,landing]);console.log(id,to,landing.length/2,'landing')}
 else console.log('skip',id,to)
}
for(const [id,[cx,cz]] of Object.entries(clearings)){
 if(!anchor[id])continue
 const [x,z]=anchor[id],k=19/hypot(x-cx,z-cz)
 add(id,'camp',2.15,[fmt(cx+k*(x-cx)),fmt(cz+k*(z-cz))],[6,3])
}
// The short cart road west to the creek also gives the yard a straight
// run out from the rail, distinct from the trail to the northern landing.
add('west','Mill road',4.4,[fmt(anchor.west[0]-540),anchor.west[1]],[18])
for(const [from,to,width=4.4] of [
 ['west','cairn'],['oak','veil',2.4],['cairn','lamp'],['lamp','saint',3],
 ['saint','salt',4.9],['salt','ash',4.9],['ash','rook',4.9],['rook','crown',4.9],
 ['crown','bell',2.4],['tarn','pine'],['tarn','kiln'],['kiln','drift'],['drift','elm']
])add(from,to,width,anchor[to],from==='rook'||from==='crown'?[36,28,18]:[36,12])
add('bell','La Vase',2.1,[anchor.bell[0]+2200,anchor.bell[1]-3500])
add('pine','Nipissing Road',4.4,[anchor.pine[0]-3200,anchor.pine[1]+5600])
writeFileSync(new URL('../shared/roadLines.js',import.meta.url),'// Generated by tools/roads.mjs. Each row is [from,to,width,centres].\nexport const roadLines=[\n'+roads.map(r=>' '+JSON.stringify(r)).join(',\n')+'\n]\n')

// Hitching rails near the back gate. Only offer a team where the whole
// harness fits clear of the path and the departure faces open ground.
const lots=[]
for(const [port,,,[a0,b0,x,z]] of roads.filter(r=>r[1]==='gate')){
 const d=district(a,a.ports.find(p=>p.id===port))
 const line=roads.find(r=>r[0]===port&&r[1]!=='gate'&&r[2]>3)||roads.find(r=>r[0]===port&&r[1]!=='gate')
 const yaw=line?Math.atan2(line[3][2]-x,z-line[3][3]):Math.atan2(x-a0,b0-z)
 const kinds=['horse']
 if(['west','bell','rook','pine','oak','cairn','salt','crown','lamp','drift','tarn'].includes(port))kinds.push('buggy')
 if(['west','crown','rook','bell','pine'].includes(port))kinds.push('carriage')
 if(['west','rook','kiln'].includes(port))kinds.push('car')
 for(const kind of kinds){
  let placed=false
  for(let i=0;i<12&&!placed;i++)for(const side of [-1,1]){
   const X=fmt(x+Math.sin(yaw)*i*5.6+Math.cos(yaw)*side*3.9),Z=fmt(z-Math.cos(yaw)*i*5.6+Math.sin(yaw)*side*3.9)
   const y=dry(X,Z)
   if(y==null||lots.some(l=>hypot(X-l[2],Z-l[3])<5.5))continue
   let good=true
   for(let j=-2;j<=5;j++)for(let k=-1;k<=1;k++){
    const U=X+j*Math.sin(yaw)+k*Math.cos(yaw),V=Z-j*Math.cos(yaw)+k*Math.sin(yaw),h=dry(U,V)
    if(h==null||d.blocked(U,V)||abs(h-y)>.28+.22*abs(j)||Object.values(clearings).some(([x,z])=>hypot(U-x,V-z)<17))good=false
   }
   if(!good)continue
   lots.push([port,kind,X,Z,yaw,side]);placed=true;break
  }
 }
}
writeFileSync(new URL('../shared/hitching.js',import.meta.url),'// Surveyed together with the roads in tools/roads.mjs.\nexport const hitching=[\n'+lots.map(r=>' '+JSON.stringify(r)).join(',\n')+'\n]\n')
