import {opening,bridgeClock} from '../shared/bridgePlan.js'
import {stageSet} from './webgpu/stageGoods.js'
import {warmBridges,crossing,roadside} from './webgpu/roadBridges.js'
import {snowOn} from './seasonView.js'
import * as T from 'three'
import {Mason,sides,iron,brass} from './portsMason.js'
import {atmosphere} from './portsAir.js'
import {hash} from './timbers.js'
import {log,grey,peeled,sign} from './backwoods.js'
import {bridges,posts,roadEnds} from '../shared/roads.js'
import {roadStops} from '../shared/sites.js'
// What the road itself needs: a deck wherever it goes over water, a post with
// hands on it wherever two of them meet, and a hung lit board at the verge of
// every roadside stop so a rider can read it from the saddle in either direction.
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
 const {b,palette,root}=kit
 b.box('oak',peeled[3],0,-.5,0,.18,3.62,.18);b.box('oak',0x5b432e,0,3.12,0,.28,.08,.28);b.box('rock',0xaca496,0,-.3,0,.64,.42,.64,.8)
 // Iron crook and hanging lantern above the finger boards.
 b.box('plain',iron,0,3.2,0,.04,.46,.04);b.box('plain',iron,.18,3.62,0,.4,.04,.04)
 b.lamp(.34,3.6,0,.85,{glow:4.8})
 let y=2.92;for(const [yaw,...names] of arms){
  const a=PI/2-yaw,h=.24*names.length+.08,w=1.92,out=w/2+.02,text=names.map(([n,km])=>n.toUpperCase()+(km>=.1?'   '+km+' km':'')).join('\n'),dx=sin(yaw),dz=-cos(yaw)
  sign({palette,root},text,{x:dx*out,y:y-h/2,z:dz*out,a,w,h,size:names.length>1?.5:.56,px:names.length>1?208:144,ink:'#fff5dc',wood:['#362417','#24170e'],lit:true,border:true})
  const m=b.at(dx*(w+.04),y-h/2,dz*(w+.04),a)
  for(const f of sides)m.face('oak',0x362417,...(f>0?[[0,-h/2,.03],[.22,0,.03],[0,h/2,.03]]:[[0,h/2,-.03],[.22,0,-.03],[0,-h/2,-.03]]),undefined,.9)
  for(const f of sides)m.face('oak',0x362417,...(f>0?[[0,h/2,.03],[.22,0,.03],[.22,0,-.03],[0,h/2,-.03]]:[[0,-h/2,-.03],[.22,0,-.03],[.22,0,.03],[0,-h/2,.03]]),.8)
  y-=h+.08;yield
 }
}
// Timber barricade at a provincial survey end, or a trailhead fingerpost at a landmark spur.
function* roadEnd(kit,o){
 const {b,palette,root}=kit
 if(o.kind==='barrier'){
  const m=b.at(0,0,0,-o.yaw)
  for(const x of [-1.75,1.75]){
   m.box('rock',0xaca496,x,-.25,0,.56,.38,.56,.8)
   m.box('oak',peeled[3],x,-.45,0,.18,1.88,.18)
   for(const s of [-1,1])m.beam('oak',peeled[2],[x,.95,0],[x,.05,s*.68],.09,.09)
  }
  m.box('oak',0xe8dec5,0,.95,0,4.3,.22,.09)
  m.box('oak',0x2b1d12,0,.55,0,4.1,.14,.08)
  for(const x of [-1.55,-.52,.52,1.55])m.box('oak',0x2b1d12,x,.95,0,.42,.23,.1)
  b.lamp(0,1.62,0,.8,{glow:4.2})
  sign({palette,root},o.label,{x:0,y:1.58,z:0,a:-o.yaw,w:2.2,h:.78,size:.5,px:196,ink:'#fff5dc',wood:['#352215','#23160d'],lit:true,border:true})
 }else{
  b.box('rock',0xaca496,0,-.3,0,.62,.42,.62,.8)
  b.box('oak',peeled[3],0,-.5,0,.18,3.2,.18);b.box('oak',0x5b432e,0,2.72,0,.28,.08,.28)
  b.lamp(0,2.96,0,.82,{glow:4.4})
  const a=PI/2-o.yaw,w=2.04,h=.66,out=w/2+.02,dx=sin(o.yaw),dz=-cos(o.yaw)
  sign({palette,root},o.label,{x:dx*out,y:2.26,z:dz*out,a,w,h,size:.48,px:196,ink:'#fff5dc',wood:['#362417','#24170e'],lit:true,border:true})
  const m=b.at(dx*(w+.04),2.26,dz*(w+.04),a)
  for(const f of sides)m.face('oak',0x362417,...(f>0?[[0,-h/2,.03],[.22,0,.03],[0,h/2,.03]]:[[0,h/2,-.03],[.22,0,-.03],[0,-h/2,-.03]]),undefined,.9)
 }
 yield
}
// Split longer stop names onto two balanced lines so letters stay bold at 25 m.
function wrapStop(name){
 const up=name.toUpperCase()
 if(up.length<=13||!up.includes(' '))return up
 let best=up.indexOf(' '),mid=up.length/2
 for(let i=0;i<up.length;i++)if(up[i]===' '&&Math.abs(i-mid)<Math.abs(best-mid))best=i
 return up.slice(0,best)+'\n'+up.slice(best+1)
}
function* stopSign(kit,rs){
 const {b,palette,root}=kit,text=wrapStop(rs.name),two=text.includes('\n')
 sign({palette,root},text,{x:1.3,y:2.86,z:0,a:0,w:2.24,h:.86,size:two?.58:.54,px:two?224:176,ink:'#fff5dc',wood:['#352215','#23160d'],lit:true,border:true})
 b.effect('wick',2.46,3.02,0,.05,.1)
 b.effect('halo',2.46,3.16,0,4.8)
 yield
}
// One instanced gallows frame + lantern housing shared across every roadside stop.
function stopFrames(scene,chart,palette){
 if(!roadStops.length)return null
 const proto=new Mason({},{})
 proto.box('rock',0xaca496,0,-.35,0,.62,.52,.62,.8)
 proto.box('oak',peeled[3],0,-.5,0,.19,4.72,.19)
 proto.box('oak',0x5b432e,0,4.22,0,.28,.08,.28)
 proto.box('oak',peeled[1],1.32,3.46,0,2.76,.13,.13)
 // The stay runs over the arm: under it, it would cross the first letters.
 proto.beam('oak',peeled[2],[.06,4.1,0],[1.42,3.56,0],.09,.1)
 for(const x of [.72,1.88])proto.box('plain',iron,x,3.26,0,.04,.24,.065)
 // Hanging ship's lantern housing at the roadward tip of the arm.
 const lx=2.46,ly=3.44,s=.92
 proto.box('plain',iron,lx,ly-.08,0,.035,.14,.035)
 const metal=palette.brass?'brass':'plain',glow=palette.fire?'fire':'plain'
 proto.round(metal,brass,lx,ly-.44*s,0,.12*s,.06*s,.11*s,8)
 proto.round(glow,0xffb759,lx,ly-.37*s,0,.07*s,.2*s,.08*s,8)
 proto.round(metal,brass,lx,ly-.17*s,0,.13*s,.1*s,.04*s,8)
 for(let i=0;i<4;i++)proto.at(lx,ly,0,i*PI/2).box('plain',iron,0,-.39*s,.1*s,.012*s,.23*s,.012*s)
 const built=proto.finish(palette),group=new T.Group();group.name='Road stop frames'
 const dummy=new T.Object3D(),mats=roadStops.map(rs=>{dummy.position.set(rs.x,chart.height(rs.x,rs.z),rs.z);dummy.rotation.set(0,rs.a,0);dummy.updateMatrix();return dummy.matrix.clone()})
 for(const child of [...built.children]){
  if(!child.isMesh)continue
  const inst=new T.InstancedMesh(child.geometry,child.material,mats.length)
  inst.name='Road stops · '+child.name;inst.frustumCulled=false;inst.castShadow=false
  for(let i=0;i<mats.length;i++)inst.setMatrixAt(i,mats[i])
  inst.instanceMatrix.needsUpdate=true
  group.add(inst)
 }
 scene.add(group)
 return group
}
export function makeWayMarks(scene,chart,palette,stage){
 const boardwood=palette.oak.clone();boardwood.kw=palette.oak.kw
 // Rain drains between the boards instead of pooling on the deck.
 boardwood.defines={...boardwood.defines,KW_DRAINED:1}
 snowOn(boardwood,false,'bridge');palette={...palette,boardwood}
 warmBridges(stage,palette)
 const verges=roadside(stage,chart,palette)
 stopFrames(scene,chart,palette)
 const all=[
  ...bridges.map(o=>({x:o.x,y:0,z:o.z,a:0,far:900+o.long/2,span:o,build:k=>o.kind==='timber'?bridge(k,o):crossing(k,o)})),
  ...posts.map(p=>({x:p[0],z:p[1],y:null,a:0,far:260,build:k=>finger(k,p)})),
  ...roadEnds.map(o=>({x:o.x,z:o.z,y:null,a:0,far:260,build:k=>roadEnd(k,o)})),
  ...roadStops.map(rs=>({x:rs.x,z:rs.z,y:null,a:rs.a,far:260,build:k=>stopSign(k,rs)}))
 ],live=new Map()
 function drop(o,e){for(const h of e.moves)h.remove();e.batch?.remove();e.root.traverse(m=>{if(m.isGoods)return;if(m.release)return void m.release();if(m.isInstancedMesh)m.dispose();if(m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()});e.root.removeFromParent();live.delete(o)}
 return {live,update({x,z},w,population){
  bridgeClock(w)
  verges({x,z})
  const start=performance.now()
  for(const o of all){
   const d=hypot(o.x-x,o.z-z);let e=live.get(o)
   if(d>o.far){if(e&&d>o.far*1.2)drop(o,e);continue}
   if(!e){const root=new T.Group(),b=new Mason({},{});o.y??=chart.height(o.x,o.z);root.name='Way mark';root.position.set(o.x,o.y,o.z);if(o.a)root.rotation.y=o.a;scene.add(root);const moves=[];live.set(o,e={root,b,moves,job:o.build({b,root,palette,moves,stage,ground:(u,v)=>chart.height(u,v)})})}
   while(e.job&&performance.now()-start<1.2)if(e.job.next().done){
    const walls=e.b.finish(palette)
    e.root.add(walls)
    if(o.span)e.batch=stageSet(stage,null,[...walls.children],[])
    for(const air of atmosphere(e.b.fx))e.root.add(air)
    e.job=e.b=null
   }
   if(e.moves.length){
    const state=opening(w,o.span)
    for(const h of e.moves)h.update(state,w.time,d,w,population)
   }
  }
 }}
}
