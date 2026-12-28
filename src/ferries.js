// The packet at the pier. A bell, the sails come down, a plank goes out, three
// people walk off with their luggage and go and find their supper, and three
// who have been standing about for the last few minutes get on. Who they are
// and where everybody is follows from the clock, like the boat herself.
import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {headOf,nextIn,alongside,visit} from '../shared/ferries.js'
import {laneBoats} from '../shared/traffic.js'
import {outfit} from './wardrobe.js'
import {Mason,iron} from './portsMason.js'
import {yard} from './shipwright.js'
import {women} from './throng.js'
const {sin,cos,hypot,atan2,floor,min,max,abs,PI}=Math
const guests=['goodwife','docker','elder','maid','clerk','crone','sailor','priest','smith'],swap=3,gapZ=.82,on=1.12,shore=1.28
export const seats=[[-.7,-2.12],[.72,-2.1],[-.8,.12],[.1,.12],[.85,.14],[-.6,1.5],[.65,1.52],[-.2,2.9]]
// The way from the door of the inn to the head of the pier, round whatever is
// standing about on the quay and never over the water: the lake bed has a height too.
export function wayDown(head){
 const {D,inn,front}=head,c=.5,x0=min(-6,(inn?.x??0)-3),x1=max(6,(inn?.x??0)+3),edge=[[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]],z0=(inn?inn.z:0),W=floor((x1-x0)/c)+1,H=floor((front-z0)/c)+1
 const shut=(x,z)=>D.blocked(x,z)||D.blocked(x-.3,z)||D.blocked(x+.3,z)||D.blocked(x,z-.3)||D.blocked(x,z+.3)||edge.some(([a,b])=>D.level(x+a,z+b)<.5),at=(x,z)=>[floor((x-x0)/c+.5),floor((z-z0)/c+.5)]
 const door=inn?[inn.x,inn.z+inn.d/2+.9]:[0,3],[sx,sz]=at(...door),[ex,ez]=at(-1,front-2.2),from=new Int32Array(W*H).fill(-1),cost=new Float32Array(W*H).fill(1e9),open=[[0,sz*W+sx]]
 cost[open[0][1]]=0
 while(open.length){
  let b=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[b][0])b=i
  const [,i]=open.splice(b,1)[0],x=i%W,z=floor(i/W);if(x===ex&&z===ez)break
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=W||Z>=H)continue;const j=Z*W+X,wx=x0+X*c,wz=z0+Z*c;if(wz>8&&abs(wx)>head.pier.w/2-.7||shut(wx,wz))continue
   const n=cost[i]+hypot(dx,dz)*(abs(wx)<.4&&wz>8?1.25:1);if(n<cost[j]-1e-4){cost[j]=n;from[j]=i;open.push([n+hypot(X-ex,Z-ez),j])}
  }
 }
 let p=[];for(let i=ez*W+ex;i>=0&&p.length<400;i=from[i])p.push([x0+(i%W)*c,z0+floor(i/W)*c]);p.reverse()
 if(p.length<4||from[ez*W+ex]<0)p=[door,[-1,8],[-1,front-2.2]]
 // Pull the string tight.
 const free=(a,b)=>{const n=max(1,floor(hypot(b[0]-a[0],b[1]-a[1])/.3));for(let i=1;i<n;i++)if(shut(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true}
 const tight=[p[0]];for(let i=0;i<p.length-1;){let j=p.length-1;while(j>i+1&&!free(p[i],p[j]))j--;tight.push(p[j]);i=j}
 if(inn)tight.unshift([inn.x+.9,inn.z+.5],[inn.x,inn.z+inn.d/2-.3])
 return tight.map(([x,z])=>{const w=D.world(x,z);return {x:w.x,y:D.level(x,z),z:w.z,lx:x,lz:z}})
}
export function makeFerries(g,chart,throng){
 const list=()=>laneBoats(chart),routes=new Map()
 // Which half turn of her round a moment belongs to, and when it began at the pier.
 const half=(o,time)=>floor((time+o.start-o.run)/(o.P/2)),beganAt=(o,h)=>h*o.P/2+o.run-o.start,placeAt=(o,h)=>((h%2)+2)%2?o.a:o.b
 const called=(o,h)=>!!alongside(chart,list(),o,placeAt(o,h),beganAt(o,h))
 // The last visit she has finished: that decides who sits where.
 function past(o,time){const h=half(o,time);return time>=beganAt(o,h)+visit.out?h:h-1}
 const moved=(h,m,k)=>{for(let i=0;i<swap;i++)if((((h*3+i)%m)+m)%m===k)return i;return -1}
 function sitter(o,k,m,h){
  let v=h;for(let n=0;n<4;n++,v--)if(moved(v,m,k)>=0&&called(o,v))break
  const r=seeded(abs(o.seed*31+k*7+v*1013)%99991+1);r();const as=guests[floor(r()*guests.length)]
  return {as,look:outfit(as,r),size:women.has(as)?.95+r()*.04:.98+r()*.05,load:as==='docker'||as==='smith'?(r()<.5?'sack':'crate'):as==='sailor'?'sack':r()<.62?'handbasket':null}
 }
 const route=head=>{let q=routes.get(head.id);if(!q)routes.set(head.id,q=wayDown(head));return q}
 const along=(p,s)=>{let i=0;while(i<p.length-2&&s>p[i].l){s-=p[i].l;i++}const a=p[i],b=p[i+1],k=min(1,s/(a.l||1));return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k,a:atan2(a.x-b.x,a.z-b.z),end:i===p.length-2&&k>=1}}
 const measure=p=>{let L=0;for(let i=0;i<p.length-1;i++)L+=p[i].l=hypot(p[i+1].x-p[i].x,p[i+1].z-p[i].z);p.L=L;return p}
 // --- The plank, and a coil of warp round a post at either end of her.
 let plank=null
 const board=()=>{if(plank)return plank;const b=new Mason();for(const x of [-.17,.17])b.box('deck',0xb89a72,x,-.025,0,.32,.05,3.7,.8);for(let i=0;i<8;i++)b.box('oak',0x8b6a47,0,.025,-1.6+i*.46,.6,.026,.05);for(const e of [-1.7,1.7])b.box('plain',iron,0,-.03,e,.7,.062,.05);plank=b.finish(yard());plank.name='Gangplank';plank.visible=false;return plank}
 let party=null
 function gather(head,v){
  const {o,began}=v,h=Math.round((began+o.start-o.run)/(o.P/2)),m=v.m,q=route(head),D=head.D,out=[]
  const spot=(x,z,y=head.top)=>{const w=D.world(x,z);return {x:w.x,y,z:w.z}}
  for(let i=0;i<swap;i++){
   const k=(((h*3+i)%m)+m)%m,seat=v.sits[k]
   const old=sitter(o,k,m,h-1),fresh=sitter(o,k,m,h),add=s=>throng.add({as:s.as,look:s.look,size:s.size})
   const wait=spot(-2.4+i*1.5,head.front-1.5-(i%2)*.5),way=measure([...q.slice(0,-1).map(p=>({...p})),wait])
   out.push({off:true,i,seat,s:old,who:add(old)},{off:false,i,seat,s:fresh,who:add(fresh),wait,way})
  }
  return {key:o.id+':'+h,o,began,head,list:out,q,rung:0}
 }
 const drop=()=>{if(party){for(const e of party.list)e.who.leave();party=null}if(plank)plank.visible=false}
 const V=new T.Vector3()
 // Down below in the boat: over the thwarts, not through them.
 const step=z=>{let y=0;for(const b of [-3.53,-2.14,.126,1.51,2.9])y=max(y,1-abs(z-b)/.42);return .23+.36*min(1,max(0,y)*1.6)}
 function aboard(rig,x,z,y){V.set(x,y,z).applyMatrix4(rig.matrixWorld);return {x:V.x,y:V.y,z:V.z}}
 function update(dt,camera,time,live,root){
  const eye=camera.position
  let head=null,best=140;for(const p of chart.ports){if(abs(p.x-eye.x)>420||abs(p.z-eye.z)>420)continue;const h=headOf(chart,p.id);if(!h)continue;const d=hypot(h.x-eye.x,h.z-eye.z);if(d<best){best=d;head=h}}
  const v=head&&nextIn(chart,list(),head.id,time)
  if(!v||v.began-time>75){drop();return}
  const {o,began}=v,h=Math.round((began+o.start-o.run)/(o.P/2)),l=live.get(o.id),proto=model_('packet',l?.variant??0),sits=v.sits=proto.crew.slice(2);v.m=sits.length
  if(party?.key!==o.id+':'+h){drop();party=gather(head,v)}
  const t=time-began,rig=l?.rig?.root,D=head.D
  // The bell as she comes round, and once more before she goes.
  for(const [n,at] of [[1,13.5],[2,visit.out-7]])if(t>at&&party.rung<n){party.rung=n;if(t<at+2){const w={x:l?.x??head.x,y:2.4,z:l?.z??head.z};g.sound?.emit?.('bell-ship',{at:w});if(n===1)g.sound?.emit?.('bell-ship',{at:w,delay:.62});api.call?.(n===1?head.id:null,n===1?null:(placeAt(o,h)===o.a?o.b:o.a),w)}}
  const out=t>visit.in+1&&t<visit.out-1.5&&rig,k=out?min(1,(t-visit.in-1)/1.6,(visit.out-1.5-t)/1.6):0
  board();if(plank.parent!==root)root.add(plank);plank.visible=k>.02
  let foot,top
  if(rig){
   rig.updateMatrixWorld();foot=aboard(rig,.12,gapZ,.3);const p=D.world(gapZ,head.front-shore+.35);top={x:p.x,y:head.top+.05,z:p.z}
   if(k>0){const s=1-k*k*(3-2*k);plank.position.set((foot.x+top.x)/2+(top.x-foot.x)*s*.9,(foot.y+top.y)/2+.3*sin(PI*s)+.03+(top.y-foot.y)*s*.5,(foot.z+top.z)/2+(top.z-foot.z)*s*.9);plank.lookAt(top.x+(top.x-foot.x)*9,plank.position.y+(top.y-foot.y)*(1-s)*9.5,top.z+(top.z-foot.z)*9)}
  }
  for(const e of party.list){
   const {who,seat,s,i}=e,load=s.load,go=load==='crate'?'crate':load==='sack'?'sling':'walk'
   if(e.off){
    const T0=visit.in+4+i*4.2,u=t-T0;if(u<0||!rig&&u<12){who.hide();continue}
    // Up from the thwart, along, over the plank and away to the inn.
    const legs=[[seat.x,seat.z],[seat.x*.35,seat.z],[.12,gapZ]],q=party.q
    if(rig&&(!e.path||u<9)){const p=legs.map(([x,z])=>aboard(rig,x,z,step(z)));p.push({...top},...q.slice().reverse().slice(1).map(p=>({...p})));e.path=measure(p);e.b=hypot(legs[1][0]-legs[0][0],legs[1][1]-legs[0][1])+hypot(legs[2][0]-legs[1][0],legs[2][1]-legs[1][1])}
    if(!e.path){who.hide();continue}
    if(u<1.1){const p=e.path[0];who.put(p.x,p.y,p.z,e.path.L?atan2(p.x-e.path[1].x,p.z-e.path[1].z):0,'idle',u,null);continue}
    const w=(u-1.1)*on,p=along(e.path,w);if(p.end)who.hide();else who.put(p.x,p.y,p.z,p.a,go,w,load)
   }else{
    const {wait,way}=e,left=-8-way.L/on+i*3,B=visit.in+4+swap*4.2+3+i*3.4
    if(t<left){who.hide();continue}
    if(t<B||!rig){
     const w=(t-left)*on,p=along(way,w)
     if(!p.end){who.put(p.x,p.y,p.z,p.a,go,w,load);continue}
     // Standing about, looking out for her.
     if(t>visit.out){who.hide();continue}
     const look=l?atan2(wait.x-l.x,wait.z-l.z):atan2(wait.x-head.x,wait.z-head.z);who.put(wait.x,wait.y,wait.z,look+(i-1)*.25*(t<4?1:.3),t<6&&i===1&&t>-14?'wave':t<0?'gaze':'idle',t+i*2,load==='crate'?null:load);continue
    }
    const u=t-B,p=measure([wait,{...top},{...foot},aboard(rig,seat.x*.35,seat.z,step(seat.z)),aboard(rig,seat.x,seat.z,step(seat.z))]),w=u*on
    if(w<p.L){const q=along(p,w);who.put(q.x,q.y,q.z,q.a,go,w,load)}
    else{const q=aboard(rig,seat.x,seat.z,seat.y);who.put(q.x,q.y,q.z,-(l.yaw)+seat.a,'sit',t+i,null)}
   }
  }
 }
 // Whose seat is taken over by somebody on the move just now.
 const busy=(o,time,k,m)=>{const h=half(o,time),t=time-beganAt(o,h);if(t<visit.in||t>visit.out||party?.o!==o)return false;const i=moved(h,m,k);return i>=0&&t>=visit.in+4+i*4.2}
 let model_=null
 const api={update,sitter,past,busy,drop,use(model){model_=model},call:null,head:()=>party?.head}
 return api
}
