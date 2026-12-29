import {snowOn} from './seasonView.js'
import * as T from 'three'
import {Mason,sides,iron} from './portsMason.js'
import {hash} from './timbers.js'
import {log,grey,peeled,sign} from './backwoods.js'
import {bridges,posts} from '../shared/roads.js'
// What the road itself needs: a deck wherever it goes over water, and a post
// with hands on it wherever two of them meet. Each is put up when somebody
// comes near, a few planks to a frame, and taken down behind them.
const {sin,cos,PI,hypot,atan2,max,round,floor}=Math
function* bridge(kit,o){
 const {b,ground}=kit,half=o.w/2,at=[0];for(let i=1;i<o.p.length;i++)at.push(at[i-1]+hypot(o.p[i][0]-o.p[i-1][0],o.p[i][2]-o.p[i-1][2]))
 const L=at.at(-1),spot=s=>{let i=1;while(i<at.length-1&&at[i]<s)i++;const p=o.p[i-1],q=o.p[i],t=(s-at[i-1])/(at[i]-at[i-1]||1),k=hypot(q[0]-p[0],q[2]-p[2])||1;return {x:p[0]+(q[0]-p[0])*t-o.x,y:p[1]+(q[1]-p[1])*t,z:p[2]+(q[2]-p[2])*t-o.z,a:atan2((q[0]-p[0])/k,(q[2]-p[2])/k)}}
 const side=(q,u,y=0)=>[q.x+cos(q.a)*u,q.y+y,q.z-sin(q.a)*u]
 // The cart ruts continue over the bridge.
 const n=round(L/.24);for(let i=0;i<n;i++){const q=spot((i+.5)*L/n);b.at(q.x,q.y,q.z,q.a).box('boardwood',grey[floor(hash(i,o.road)*4)],.05*(hash(i,2)-.5),-.075,0,o.w-.1+.1*hash(i,3),.075,L/n-.014,.76);if(i%60===59)yield}
 // Three long logs under it, trestles to stand on and a rail to lean on.
 const bays=max(1,round(L/4));for(let i=0;i<bays;i++){const p=spot(i*L/bays),q=spot((i+1)*L/bays);for(const u of [-half*.72,0,half*.72])log(b,side(p,u,-.24),side(q,u,-.24),.16,{tint:grey[(i+1)%4],sides:7,end:null});for(const f of sides)for(const [y,r] of [[.93,.06],[.5,.045]])log(b,side(p,f*(half-.05),y),side(q,f*(half-.05),y),r,{tint:peeled[(i+(f>0?1:0))%4],sides:7,end:null})
  if(i%6===5)yield}
 for(let i=0;i<=bays;i++){const q=spot(i*L/bays);for(const f of sides){const top=side(q,f*(half-.05)),foot=side(q,f*(half+.25)),y=ground(foot[0]+o.x,foot[2]+o.z)-.5;log(b,[top[0],q.y-.3,top[2]],[top[0],q.y+1.02,top[2]],.075,{tint:peeled[3],sides:7});if(y<q.y-.5)log(b,[foot[0],y,foot[2]],[...side(q,f*half*.8,-.3)],.15,{tint:0x6a5a48,sides:7,end:null})}
  log(b,side(q,-half-.12,-.42),side(q,half+.12,-.42),.13,{tint:grey[i%4],sides:7})}
 // Stone where it comes ashore.
 for(const s of [0,L]){const q=spot(s),m=b.at(q.x,0,q.z,q.a);m.box('rock',0xaca496,0,q.y-1.7,s?.45:-.45,o.w+.5,1.62,.95,.78)}
}
function* finger(kit,[X,Z,arms]){
 const {b,palette,root,ground}=kit;b.box('oak',peeled[3],0,-.5,0,.17,3.35,.17);b.box('oak',0x5b432e,0,2.85,0,.27,.07,.27);b.box('rock',0xaca496,0,-.3,0,.62,.4,.62,.8);b.round('plain',iron,0,2.92,0,.03,.08,.02,8)
 let y=2.62;for(const [yaw,...names] of arms){
  const a=PI/2-yaw,h=.21*names.length+.06,w=1.72,out=w/2+.02,text=names.map(([n,km])=>n.toUpperCase()+(km>=.1?'   '+km+' km':'')).join('\n'),dx=sin(yaw),dz=-cos(yaw)
  sign({palette,root},text,{x:dx*out,y:y-h/2,z:dz*out,a,w,h,size:names.length>1?.5:.58,px:names.length>1?192:128,ink:'#f4ead2',wood:['#4a3322','#37251a']})
  const m=b.at(dx*(w+.04),y-h/2,dz*(w+.04),a);for(const f of sides)m.face('oak',0x4a3322,...(f>0?[[0,-h/2,.03],[.2,0,.03],[0,h/2,.03]]:[[0,h/2,-.03],[.2,0,-.03],[0,-h/2,-.03]]),undefined,.9);for(const f of sides)m.face('oak',0x4a3322,...(f>0?[[0,h/2,.03],[.2,0,.03],[.2,0,-.03],[0,h/2,-.03]]:[[0,-h/2,-.03],[.2,0,-.03],[.2,0,.03],[0,-h/2,.03]]),.8)
  y-=h+.07;yield
 }
}
export function makeWayMarks(scene,chart,palette){
 const boardwood=palette.oak.clone();boardwood.onBeforeCompile=palette.oak.onBeforeCompile
 // Rain drains between the boards instead of pooling on the deck.
 boardwood.defines={...boardwood.defines,KW_DRAINED:1}
 snowOn(boardwood,false,'bridge');palette={...palette,boardwood}
 const all=[...bridges.map(o=>({x:o.x,y:0,z:o.z,far:900+o.long/2,build:k=>bridge(k,o)})),...posts.map(p=>({x:p[0],z:p[1],y:null,far:260,build:k=>finger(k,p)}))],live=new Map()
 function drop(o,e){e.root.traverse(m=>{if(m.isGoods)return;if(m.release)return void m.release();m.geometry?.dispose()});e.root.removeFromParent();live.delete(o)}
 return {live,update({x,z}){
  const start=performance.now()
  for(const o of all){
   const d=hypot(o.x-x,o.z-z);let e=live.get(o)
   if(d>o.far){if(e&&d>o.far*1.2)drop(o,e);continue}
   if(!e){const root=new T.Group(),b=new Mason({},{});o.y??=chart.height(o.x,o.z);root.name='Way mark';root.position.set(o.x,o.y,o.z);scene.add(root);live.set(o,e={root,b,job:o.build({b,root,palette,ground:(u,v)=>chart.height(u,v)})})}
   while(e.job&&performance.now()-start<1.2)if(e.job.next().done){e.job=null;e.root.add(e.b.finish(palette))}
  }
 }}
}
