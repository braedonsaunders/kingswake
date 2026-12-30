// The way the steamers take from town to town: off the pier, round their own
// circle, down the lane and in to the next one. Writes shared/steamWays.js.
//   node tools/steamways.mjs
import {writeFileSync,existsSync} from 'node:fs'
const out=new URL('../shared/steamWays.js',import.meta.url)
if(!existsSync(out))writeFileSync(out,'export const ways={}\n')
const {World}=await import('../server/world.js'),{lanes}=await import('../shared/lanes.js'),{hull,berthOf,rounds}=await import('../shared/steamers.js')
const {sin,cos,hypot,atan2,sqrt,ceil,max,min,abs,PI}=Math,tau=2*PI
const mod=(a,n)=>((a%n)+n)%n,wrap=a=>atan2(sin(a),cos(a)),soft=k=>k<=0?0:k>=1?1:k*k*(3-2*k)
const ahead=(o,d,off=0)=>({x:o.x+d*sin(o.yaw)-off*cos(o.yaw),z:o.z-d*cos(o.yaw)-off*sin(o.yaw),yaw:o.yaw}) // off: to port
const wet=(chart,o)=>{for(const a of [-1,-.5,0,.5,1])for(const b of [-1,1]){const w=(abs(a)>.9?2.5:7)*b,d=a*(hull.L/2-1),x=o.x+d*sin(o.yaw)+w*cos(o.yaw),z=o.z-d*cos(o.yaw)+w*sin(o.yaw);if(chart.height(x,z)>-hull.deep)return false}return true}
// Two parts of a circle with a straight between them, in every hand there is.
function* turns(p,q,R){
 const h=o=>PI/2-o.yaw,tp=h(p),tq=h(q),mid=(o,t,f)=>[o.x-f*R*sin(t),-o.z+f*R*cos(t)],up=a=>(a=mod(a,tau))>tau-1e-6?0:a
 for(const f of [1,-1])for(const e of [1,-1]){
  const a=mid(p,tp,f),b=mid(q,tq,e),dx=b[0]-a[0],dy=b[1]-a[1],D=hypot(dx,dy)
  if(f!==e&&D<2*R)continue
  const S=f===e?D:sqrt(D*D-4*R*R),t=atan2(dy,dx)+(f===e?0:f*atan2(2*R,S)),one=up(f*(t-tp)),two=up(e*(tq-t)),L=(one+two)*R+S
  yield {L,at(s){
   let x,y,k
   if(s<one*R){k=tp+f*s/R;x=a[0]+f*R*sin(k);y=a[1]-f*R*cos(k)}
   else if(s<one*R+S){k=t;const d=s-one*R;x=a[0]+f*R*sin(t)+d*cos(t);y=a[1]-f*R*cos(t)+d*sin(t)}
   else{k=tq-e*max(0,L-s)/R;x=b[0]+e*R*sin(k);y=b[1]-e*R*cos(k)}
   return {x,z:-y,yaw:PI/2-k}
  }}
 }
}
const step=6
// Not over the piers, nor over the boats that are tied up to them.
function clear(h,o){
 const l=h.D.local(o.x,o.z);if(hypot(l.x,l.z-h.front)>130)return true
 const yaw=o.yaw-h.D.yaw,u=sin(yaw),v=-cos(yaw)
 for(const a of [-1,-.5,0,.5,1])for(const b of [-1,0,1]){
  const d=a*hull.L/2,w=(abs(a)>.9?2.5:hull.W/2)*b,x=l.x+d*u-w*v,z=l.z+d*v+w*u
  if(z<10&&abs(x)<84)return false
  for(const p of h.D.piers)if(z<p.front+.6&&abs(x-(p.x||0))<p.w/2+3.4)return false
 }
 return true
}
// She gathers way as she goes, and the faster she goes the wider she has to turn.
const push=.13,quick=12.6,brisk=s=>min(quick,sqrt(2*push*max(0,s)))
// The two narrowest circles are for a harbour where nothing wider will do.
function swing(chart,p,q,clear,leaving){
 let best=null
 for(const R of [80,62,50,42,36,31]){if(R<42&&best)break;for(const c of turns(p,q,R)){
  if(best&&c.L>=best.L-(R<best.R?60:0))continue
  let ok=true,was=null;const n=ceil(c.L/9);for(let i=0;i<=n&&ok;i++){const s=c.L*i/n,o=c.at(s);ok=clear(o)&&wet(chart,o)&&(!was||abs(wrap(o.yaw-was.yaw))*n/c.L*2*brisk(slide+(leaving?s:c.L-s))<.385);was=o}
  if(ok)best={...c,R}}
 }
 return best
}
const laid=(c,n=ceil(c.L/step))=>Array.from({length:n+1},(_,i)=>c.at(c.L*i/n))
const off=11,slide=36
const sidle=(b,way,out)=>Array.from({length:9},(_,i)=>{const k=i/8,d=slide*k;return ahead(b,way*(out?d:d-slide),off*soft(out?k:1-k))})
function lane(chart,a,b){
 const f=lanes.find(l=>l[0]===a&&l[1]===b),r=f||lanes.find(l=>l[0]===b&&l[1]===a),p=[];for(let i=0;i<r[2].length;i+=2)p.push([r[2][i],r[2][i+1]])
 if(!f)p.reverse()
 const at=[0];for(let i=1;i<p.length;i++)at.push(at[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 const L=at.at(-1),n=ceil(L/8),raw=[];for(let i=0,j=1;i<=n;i++){const s=L*i/n;while(j<at.length-1&&at[j]<s)j++;const k=(s-at[j-1])/(at[j]-at[j-1]||1);raw.push([p[j-1][0]+(p[j][0]-p[j-1][0])*k,p[j-1][1]+(p[j][1]-p[j-1][1])*k])}
 // She does not turn on a point. How wide she can take it depends on the water.
 const ease=(q,w)=>q.map((_,i)=>{const m=min(w,i,q.length-1-i);let x=0,z=0;for(let j=i-m;j<=i+m;j++){x+=q[j][0];z+=q[j][1]}return [x/(2*m+1),z/(2*m+1)]})
 let q=raw,wide=[ease(ease(raw,9),6),ease(ease(raw,5),4),ease(raw,3)]
 // Wherever the wide way touches she takes the narrower one, and slides across.
 for(const w of wide.reverse()){
  const bad=w.map(([x,z],i)=>{const [a,b]=w[max(0,i-1)],[c,d]=w[min(w.length-1,i+1)];return wet(chart,{x,z,yaw:atan2(c-a,-(d-b))})?0:1})
  const far=new Float32Array(w.length).fill(1);let k=1;for(let i=0;i<w.length;i++){k=bad[i]?0:min(1,k+.08);far[i]=k}k=1;for(let i=w.length;i--;){k=bad[i]?0:min(1,k+.08);far[i]=min(far[i],k)}
  const was=q;q=w.map(([x,z],i)=>{const f=soft(far[i]);return [was[i][0]+(x-was[i][0])*f,was[i][1]+(z-was[i][1])*f]})
 }
 return q.map(([x,z],i)=>{const [a,b]=q[max(0,i-3)],[c,d]=q[min(q.length-1,i+3)];return {x,z,yaw:atan2(c-a,-(d-b))}})
}
function leg(chart,a,b){
 const A=berthOf(chart,a),B=berthOf(chart,b),mid=lane(chart,a,b),clearOf=(h,id)=>{const port=chart.ports.find(p=>p.id===id);return o=>hypot(o.x-port.x,o.z-port.z)>27&&clear(h,o)}
 const reach=(h,o)=>hypot(o.x-h.x,o.z-h.z),runs=[];let go=null,come=null,i=0,j=mid.length-1
 for(const far of [230,300,380,480,620]){
  i=mid.findIndex(o=>reach(A,o)>far)
  for(const way of [1,-1])for(const more of way>0?[0]:[0,40,80]){
   const p=ahead(A,way*(slide+more),off),c=swing(chart,p,mid[i],clearOf(A.head,a),true);if(!c)continue
   const out=[...sidle(A,way,true),...more?[p]:[]];if(!out.every(o=>chart.height(o.x,o.z)<-hull.deep))continue
   if(!go||c.L<go.c.L-150)go={way,out,c}
   break
  }
  if(go)break
 }
 // In a narrow cove she holds on until she is nearly at the pier.
 for(const far of [230,300,380,480,620,190,160,130]){
  j=mid.length-1;while(j>0&&reach(B,mid[j])<far)j--
  const c=swing(chart,mid[j],ahead(B,-slide,off),clearOf(B.head,b),false);if(c){come=c;break}
 }
 if(!go||!come||j<=i)throw new Error('No way for a steamer from '+a+' to '+b+(go?'':' · leaving')+(come?'':' · arriving'))
 const rest=[...laid(go.c),...mid.slice(i+1,j),...laid(come),...sidle(B,1,false).slice(1)]
 if(go.way<0){runs.push({way:-1,p:go.out});runs.push({way:1,p:rest})}
 else runs.push({way:1,p:[...go.out.slice(0,-1),...rest]})
 return {a,b,runs}
}

// Only the points that matter: a quarter of a metre, and one degree.
function thin(p){
 const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1
 const cut=(a,b)=>{
  if(b-a<2)return
  const A=p[a],B=p[b],L=hypot(B.x-A.x,B.z-A.z)||1,turn=wrap(B.yaw-A.yaw);let worst=0,at=0
  for(let i=a+1;i<b;i++){
   const q=p[i],f=max(0,min(1,((q.x-A.x)*(B.x-A.x)+(q.z-A.z)*(B.z-A.z))/L/L)),d=hypot(q.x-A.x-(B.x-A.x)*f,q.z-A.z-(B.z-A.z)*f)/.25,y=abs(wrap(q.yaw-A.yaw-turn*f))/.018,e=max(d,y)
   if(e>worst){worst=e;at=i}
  }
  if(worst>1){keep[at]=1;cut(a,at);cut(at,b)}
 }
 cut(0,p.length-1);return p.filter((_,i)=>keep[i])
}
const chart=new World().atlas,ways={};let n=0
for(const r of rounds)r.stops.forEach((a,i)=>{const b=r.stops[(i+1)%r.stops.length],key=a+'>'+b;if(ways[key])return;ways[key]=leg(chart,a,b).runs.map(q=>{const p=thin(q.p);n+=p.length;return [q.way,p.flatMap(o=>[Math.round(o.x*10),Math.round(o.z*10),Math.round(wrap(o.yaw)*1000)])]})})
writeFileSync(out,'// Written by tools/steamways.mjs. Decimetres, and thousandths of a radian.\nexport const ways={\n'+Object.entries(ways).map(([k,v])=>" '"+k+"':"+JSON.stringify(v)).join(',\n')+'\n}\n')
console.log(Object.keys(ways).length+' runs, '+n+' points')
