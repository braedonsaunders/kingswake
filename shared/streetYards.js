// The people behind the square. Every town has cottages off the paving, with
// cabbages and washing and a pile of wood. Somebody has to hoe the one, hang
// out the other, and chop the third. This works out who, when and where, for
// the crowd to put there.
import {streetRandom as seeded,plot} from '../shared/streets.js'
export const offPath=(d,x,z)=>{let n=99;for(const [ax,az,bx,bz] of d.lanes){const u=bx-ax,v=bz-az,t=max(0,min(1,((x-ax)*u+(z-az)*v)/(u*u+v*v||1)));n=min(n,hypot(ax+u*t-x,az+v*t-z))}return n}
const {PI,sin,cos,hypot,atan2,min,max,abs,floor,round}=Math
const DAY=2400
const measure=points=>{const run=[0];for(let k=1;k<points.length;k++)run.push(run[k-1]+max(.001,hypot(points[k][0]-points[k-1][0],points[k][1]-points[k-1][1])));return {points,run,length:run.at(-1)}}
// The paths from door to door, as something that can be walked along.
function network(d){
 const nodes=new Map(),key=(x,z)=>x.toFixed(2)+','+z.toFixed(2),node=(x,z)=>{const k=key(x,z);let n=nodes.get(k);if(!n)nodes.set(k,n={x,z,to:[]});return n}
 for(const [ax,az,bx,bz] of d.lanes){const a=node(ax,az),b=node(bx,bz);a.to.push(b);b.to.push(a)}
 // The same gentle wander as the ground that has been worn bare, so that they
 // walk where people have walked.
 const line=(a,b)=>{
  const way=d.lanes.find(([x,z,u,v])=>hypot(x-a.x,z-a.z)<.02&&hypot(u-b.x,v-b.z)<.02),[p,q]=way?[a,b]:[b,a],l=hypot(q.x-p.x,q.z-p.z)||1,n=max(2,Math.ceil(l/2.2)),out=[]
  for(let i=0;i<=n;i++){const t=i/n,o=.55*sin(t*l*.31+p.x)*min(1,t*4,(1-t)*4);out.push([p.x+(q.x-p.x)*t+(q.z-p.z)/l*o,p.z+(q.z-p.z)*t-(q.x-p.x)/l*o])}
  return way?out:out.reverse()
 }
 function route(a,b){
  const from=new Map([[a,null]]),todo=[a];for(const n of todo){if(n===b)break;for(const m of n.to)if(!from.has(m)){from.set(m,n);todo.push(m)}}
  if(!from.has(b))return null
  const path=[];for(let n=b;n;n=from.get(n))path.unshift(n)
  const points=[[a.x,a.z]];for(let i=1;i<path.length;i++)points.push(...line(path[i-1],path[i]).slice(1))
  return measure(points)
 }
 // Everybody who can be got to from here, and how far it is.
 const reach=a=>{const from=new Map([[a,0]]),todo=[a];for(const n of todo)for(const m of n.to)if(!from.has(m)){from.set(m,from.get(n)+hypot(m.x-n.x,m.z-n.z));todo.push(m)}return from}
 return {nodes,route,reach,at:(x,z)=>nodes.get(key(x,z))}
}
export function* neighbours(d,{men,wives,young,scenes,deal,dress,size}){
 const list=[],goods=[],bodies=[],homes=d.lots.filter(l=>l.use==='outskirts');if(!homes.length)return {list,goods,bodies}
 const rnd=seeded((d.seed^0x2c1b3c6d)>>>0),net=network(d),open=(x,z)=>{const w=d.world(x,z);return !d.blocked(w.x,w.z)&&d.level(x,z)>.3},rolls=()=>.97+rnd()*.07
 const hands=['docker','sailor','smith','elder'],yards=[],doors=[]
 const some=who=>who==='m'?deal(men):who==='w'?deal(wives):who==='k'?deal(young):who
 yield
 // --- in the yards ---------------------------------------------------------------
 for(const [i,l] of homes.entries()){
  const y=plot(l),c=cos(l.a),s=sin(l.a),{D,W}=y,at=(u,v)=>[l.x+c*u+s*v,l.z-s*u+c*v];yards.push({l,y,c,s})
  const node=net.at(l.x+s*(D+1.5),l.z+c*(D+1.5));if(node)doors.push({node,l,x:node.x,z:node.z})
  const jobs=[],ok=(u,v)=>{const [x,z]=at(u,v);return open(x,z)&&d.level(x,z)===d.height(x,z)},[dx,dz]=at(0,D+.75),step=ok(0,D+1.5)
  // Out of the door, round the corner and down the side: nobody climbs the fence.
  const home=(u,v)=>{const f=u<0?-1:1,p=[at(0,D+.75)];if(v<D){p.push(at(f*(W+.95),D+.95));if(v<-D)p.push(at(f*(W+.95),-D-.6))}p.push(at(u,v));return measure(p)}
  const add=(who,u,v,fu,fv,clip,thing,on,off,o={})=>{
   if(!ok(u,v))return false;const [x,z]=at(u,v),[fx,fz]=at(fu,fv),as=some(who),kid=young.includes(as)
   list.push({as,look:dress(as),size:kid?.58+rnd()*.16:rolls(),kind:'scene',scene:'yard',x,z,rise:0,a:atan2(x-fx,z-fz),clip,thing:thing||null,on:on+rnd()*120,off:off-rnd()*120,door:{x:dx,z:dz},home:home(u,v),lane:true,...o});return true
  }
  const put=(n,u,v,a=0,k=1,h=0,solid=true)=>{const [x,z]=at(u,v);if(!ok(u,v)||d.level(x,z)<.95)return;goods.push([n,x,d.level(x,z)+h,z,l.a+a,k,0]);if(solid&&!h){const [w,,b]=size(n);bodies.push({x,z,r:min(.62,(w+b)/4*k+.08)})}}
  if(y.crops&&-D-1.7>y.z1+.5&&ok(0,-D-2.2))jobs.push([3,()=>{
   const u=(rnd()-.5)*(W*1.2),v=-D-2.22,f=rnd()<.5?-1:1;add(rnd()<.6?'goodwife':'elder',u,v,u,v+.6*(rnd()<.5?1:-1),'hoe','hoe',-60,1380)
   if(rnd()<.55)add(rnd()<.5?'w':'k',u+f*2.1,-D-2.2,u+f*2.1,-D-1.7,'tend','',200,1330);else if(rnd()<.6)add('w',u+f*2.4,-D-2.2,u+f*2.4,-D-1.7,'sow','seed',-20,900)}])
  if(y.wood&&ok(-W-1.9,-D+3.2)&&ok(-W-1.35,-D+3.95))jobs.push([2.4,()=>{add(deal(hands),-W-1.5,-D+4.02,-W-1.88,-D+3.2,'chop','axe',-80,1350);if(rnd()<.5)add('k',-W-3.1,-D+4.2,-W-1.9,-D+3.2,'gaze','',300,1250);else if(rnd()<.4)add('elder',-W-3.0,-D+4.6,-W-1.6,-D+4,'hear','',300,1300)}])
  if(y.wash)jobs.push([2.4,()=>{const u=y.X1-1.15,v=(y.z0+y.z1)/2-.6;if(add('w',u,v,u+.6,v,'peg','',0,980)){put('handbasket',u-.55,v+.25,.4,1,0,false);if(rnd()<.5)add('w',u-.5,v+1.5,u,v,'chat','handbasket',40,900)}}])
  if(y.bench&&ok(-y.f*W*.62,D+1.1))jobs.push([2.6,()=>{const u=-y.f*(W*.62),q=rnd()<.5?-1:1,lute=rnd()<.22;add(rnd()<.6?'elder':'crone',u+q*.36,D+.72,u+q*.36,D+3,'sit','',60,1500,{rise:.05});if(rnd()<.4)add('w',u-q*.36,D+.72,u-q*.36,D+3,'sit','',500,1480,{rise:.05});if(lute)add('rover',u+q*.2,D+2.3,u,D+.7,'lute','lute',900,1640);else if(rnd()<.35)add('k',u,D+2.2,u,D+.7,'hear','',620,1420)}])
  if(step){
   jobs.push([1.7,()=>{const f=rnd()<.5?-1:1;add(rnd()<.8?'goodwife':'maid',f*.72,D+1.5,-f*.3,D+1.1,'sweep','broom',-130,700)}])
   jobs.push([1.5,()=>{const f=rnd()<.5?-1:1;add('w',f*.55,D+1.35,-f*.5,D+1.7,'chat',rnd()<.4?'handbasket':'',150,1500);add(rnd()<.6?'w':'m',-f*.5,D+1.75,f*.55,D+1.35,'hear','',150,1500)}])
   jobs.push([.55,()=>add(rnd()<.5?'clerk':'merchant',0,D+.86,0,0,'knock','',260,1240)])
   jobs.push([1.2,()=>{const f=-y.f;put('stool',f*1.35,D+1.05,rnd()*6,1);if(add('m',f*1.35,D+1.02,f*1.35,D+3,'sit','',100,1470,{rise:.04}))put('basket',f*2.05,D+1.2,1,1.1)}])
  }
  const side=y.shed?-y.shed:1
  if(ok(side*(W+1.4),D-1)&&ok(side*(W+1.4),D+.4)&&!(side<0&&y.wood))jobs.push([1.5,()=>{const u=side*(W+1.55),v=D-.35;put('trestle',u,v,PI/2,1);add('docker',u+side*.05,v+.74,u,v,'saw','saw',-60,1330);if(rnd()<.5)add('m',u+side*1.5,v+.2,u,v,'hear','',200,1250)}])
  if(y.hens&&ok(y.X0+1.6,y.z1+2.2))jobs.push([2.2,()=>{const u=y.X0+1.5,v=y.z1+2.3;for(let k=0;k<4;k++)put('hen',u-.5+rnd()*1.3,v-.9+rnd()*1.1,rnd()*6,.9+rnd()*.12,0,false);add('goodwife',u+.5,v+.8,u,v-.5,'sow','seed',-120,1300);if(rnd()<.4)add('k',u-.8,v+.7,u,v-.5,'gaze','',100,1200)}])
  for(let n=rnd()<.7?1:0,m=n&&rnd()<.3?2:n;m>0&&jobs.length;m--){let sum=jobs.reduce((k,j)=>k+j[0],0)*rnd(),k=0;while(k<jobs.length-1&&(sum-=jobs[k][0])>0)k++;jobs.splice(k,1)[0][1]()}
  if(i%6===5)yield
 }
 // --- on the green bits in between ---------------------------------------------------
 const fenced=(x,z,r)=>yards.some(({l,y,c,s})=>{const a=x-l.x,b=z-l.z,u=c*a-s*b,v=s*a+c*b;return u>y.X0-r&&u<y.X1+r&&v>y.z1-r&&v<y.D+1.2+r&&(v<y.z0+r||abs(u)<y.W+r)})
 const put=[],kinds=['tag','gossip','fruit','hens','cooper','tag','dice','joiners','lute','gossip','flowers','nets'];let turn=floor(rnd()*3)
 const most=min(16,round(homes.length/6)+1),spots=[];for(const [ax,az,bx,bz] of d.lanes){const l=hypot(bx-ax,bz-az)||1;for(const t of [.3,.55,.8])for(const f of [-1,1])for(const o of [2.7,4])spots.push([ax+(bx-ax)*t+(bz-az)/l*o*f,az+(bz-az)*t-(bx-ax)/l*o*f,atan2(-(bz-az)*f,(bx-ax)*f)])}
 for(let i=spots.length;i-->1;){const j=floor(rnd()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]]}
 let looked=0
 for(const [x,z,a] of spots){
  if(put.length>=most)break;if(++looked%24===0)yield
  if(put.some(p=>hypot(p[0]-x,p[1]-z)<19))continue
  const name=kinds[turn%kinds.length],tag=name==='tag',r=tag?2.9:scenes[name].r,y0=d.level(x,z);if(y0<1.2||d.paved(x,z))continue
  let good=!fenced(x,z,r*.8)&&(tag||offPath(d,x,z)>r*.75);for(let k=0;k<12&&good;k++)for(const q of [.5,1]){const X=x+sin(k*PI/6)*r*q,Z=z+cos(k*PI/6)*r*q;if(!open(X,Z)||abs(d.level(X,Z)-y0)>(tag?.55:.26)){good=false;break}}
  if(!good)continue
  put.push([x,z]);turn++
  const near=doors.reduce((b,q)=>!b||hypot(q.x-x,q.z-z)<hypot(b.x-x,b.z-z)?q:b,null)||{x,z},c=cos(a),s=sin(a),at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  if(tag){const n=3+floor(rnd()*2),shift=rnd()*200;for(let i=0;i<n;i++){const as=deal(young);list.push({as,look:dress(as),size:.58+rnd()*.16,kind:'tag',x,z,i,n,r:2.05+rnd()*.6,shift,on:-40,off:1400,door:near,home:measure([[near.x,near.z],[x,z]]),lane:true})}continue}
  const S=scenes[name],[on,off]=S.hours
  for(const [g,u,v,t,k=1,h=0,pitch=0] of S.goods){const [X,Z]=at(u,v);goods.push([g,X,d.level(X,Z)+h,Z,a+t,k,pitch]);if(!h&&!/hen|bowl|flowers/.test(g)){const [w,,b]=size(g);bodies.push({x:X,z:Z,r:min(.62,(w+b)/4*k+.08)})}}
  for(const [who,u,v,fu,fv,clip,thing=null,rise=0] of S.who){if(who==='guard?')continue;const [X,Z]=at(u,v),[fx,fz]=at(fu,fv),as=some(who),kid=who==='k';list.push({as,look:dress(as),size:kid?.57+rnd()*.17:rolls(),kind:'scene',scene:name,x:X,z:Z,rise,a:atan2(X-fx,Z-fz),clip,thing,on:on<600?on-400+rnd()*130:on+rnd()*90,off:(kid?min(off,1430):off)-rnd()*120,door:near,home:measure([[near.x,near.z],[X,Z]]),lane:true})}
 }
 yield
 // --- and on their way from one door to another ---------------------------------------
 // Some of them only as far as the paving, to see what everybody is doing.
 const doorway=new Set(doors.map(q=>q.node)),ends=[...doors,...[...net.nodes.values()].filter(n=>!doorway.has(n)&&n.to.length).map(node=>({node,x:node.x,z:node.z,l:node.to[0]}))],taken=new Set()
 const walkers=doors.length>2?round(homes.length*.3)+3:0
 for(let k=0;k<walkers;k++){
  const job=['stroll','porter','pair','porter','stroll'][k%5];let from=null,to=null,r=null
  for(let n=0;n<9&&!r;n++){
   from=doors[floor(rnd()*doors.length)];const far=net.reach(from.node),pool=ends.filter(q=>{const l=far.get(q.node);return l>13&&l<140&&!taken.has(from.x+q.x)&&hypot(q.x-from.x,q.z-from.z)>l*.36})
   if(pool.length){to=pool[floor(rnd()*pool.length)];r=net.route(from.node,to.node);taken.add(from.x+to.x)}
  }
  if(!r)continue
  const back=measure(r.points.slice().reverse()),speed=(job==='porter'?1.12:.95)+rnd()*.28,span={v:0},stop=q=>({x:q.x,z:q.z,a:atan2(q.x-q.l.x,q.z-q.l.z),act:job==='porter'?'lift':rnd()<.5?'knock':'gaze'}),legs=[]
  for(const [at,r2] of [[stop(from),r],[stop(to),back]]){const stay=job==='porter'?5+rnd()*8:10+rnd()*30;legs.push({r:r2,stay,at,from:span.v,walk:r2.length/speed});span.v+=stay+r2.length/speed}
  const load=['pail','sack','barrow','pail','log','crate'][floor(rnd()*6)],late=rnd()<.7&&job!=='porter',base={kind:'walk',legs,span:span.v,shift:rnd()*span.v,speed,on:late?-DAY:-110+rnd()*160,off:late?2*DAY:1330+rnd()*230,job,load,lane:true}
  const one=(as,side)=>list.push({...base,side,as,look:dress(as),size:rolls(),thing:job==='porter'?null:rnd()<.4?'handbasket':null})
  if(job==='pair'){one(deal(men),-.36);one(deal(wives),.36)}else one(job==='porter'?deal(hands):deal(rnd()<.5?men:wives),(rnd()-.5)*.5)
  if(k%3===2)yield
 }
 return {list,goods,bodies}
}
