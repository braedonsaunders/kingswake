import * as T from 'three'
import {single} from './props.js'
import {hash} from './timbers.js'
// Hens. They scratch, they walk about with their hands behind their backs, and
// the ones that are out know perfectly well who is coming and how fast.
const {sin,cos,atan2,hypot,min,max,abs,PI,random}=Math,wrap=a=>atan2(sin(a),cos(a))
export function makeHens(root,land,g,h){
 const list=[],quills=makeFeathers(root,land),was={x:0,z:0,v:0,t:-9}
 const parts=Object.values(h.parts)
 const solid=(x,z)=>{for(const p of parts){const dx=x-p.x,dz=z-p.z,u=h.c*dx-h.s*dz,v=h.s*dx+h.c*dz;if(abs(u)<p.w/2+.35&&abs(v)<p.d/2+(p.id==='house'?2.4:p.id==='barn'?.3:.35))return true}return land.country.still(x,z)!==null||land.height(x,z)<.4}
 function add(u,v,k=null){
  const w=h.at(h.m*u,v),o=new T.Group(),m=single('hen'),i=list.length;m.rotation.y=PI;o.add(m);o.scale.setScalar(.93+.16*hash(i,h.seed%97));o.rotation.order='YXZ';root.add(o)
  const q={o,x:w.x,z:w.z,hx:w.x,hz:w.z,a:hash(i,3)*6.28,k,st:'peck',till:random()*3,v:0,beat:i,jink:0,alarm:0,tired:0};list.push(q);return q
 }
 const said=(k,q,o={})=>g.sound?.emit(k,{at:{x:q.x,y:land.height(q.x,q.z)+.3,z:q.z},rate:.92+.2*random(),...o})
 let mutter=2
 function update(dt,t,d){
  const p=g.walker,still=!p||p.swim||p.deck||g.p.flight||d>90
  if(p&&t-was.t>.12){was.v+=(min(9,hypot(p.x-was.x,p.z-was.z)/(t-was.t))-was.v)*.5;was.x=p.x;was.z=p.z;was.t=t}
  for(const q of list){
   const dx=still?99:p.x-q.x,dz=still?99:p.z-q.z,r=hypot(dx,dz)||.01,wild=q.k!==null,seen=(dx*sin(q.a)+dz*cos(q.a))/r
   // Behind her she hears boots. In front of her she sees everything.
   const near=wild?(was.v<.4?1.2:was.v<5.6?(seen>-.15?5:2.3):seen>-.15?8.5:5.5):was.v>5.6?2.6:1.25
   if(q.alarm<=0&&q.tired<=0&&r<near){
    q.alarm=wild?1.2+.6*random():.7;q.fast=wild?(was.v>5.6?9:6.3):3.4;q.jink=(random()<.5?-1:1)*(.25+.5*random());q.turn=.35
    if(wild||random()<.4){said(wild?'squawk':'cluck',q,{v:wild?.8:.7});if(wild)quills.burst(q.x,land.height(q.x,q.z)+.25,q.z,3)}
   }
   let want=0,aim=q.a
   if(q.alarm>0){
    q.alarm-=dt;q.turn-=dt;if(q.turn<0){q.turn=.28+.3*random();q.jink=-q.jink*(.6+.7*random())}
    aim=atan2(-dx,-dz)+q.jink;const far=hypot(q.x-h.x,q.z-h.z);if(wild&&far>58)aim=atan2(h.x-q.x,h.z-q.z)+q.jink*2
    want=q.fast*min(1,.35+q.alarm*1.6);if(q.alarm<=0)q.tired=wild?(q.fast>8?1.05:1.7):.8,q.st='look',q.till=1
   }else{
    q.tired-=dt;q.till-=dt
    if(q.till<0){const roll=random();q.st=roll<.55?'peck':roll<.85?'walk':'look';q.till=q.st==='walk'?1.2+2*random():1+3*random();if(q.st==='walk'){const back=hypot(q.x-q.hx,q.z-q.hz)>(wild?7:3.4);q.goal=back?atan2(q.hx-q.x,q.hz-q.z):q.a+(random()-.5)*2.4}}
    if(q.st==='walk'){want=.55;aim=q.goal}
    if(wild&&q.tired>0&&r<4){want=1.5;aim=atan2(-dx,-dz)}
   }
   q.v+=(want-q.v)*min(1,dt*(want>q.v?14:9));q.a+=wrap(aim-q.a)*min(1,dt*(q.alarm>0?11:3.2))
   if(q.v>.03){
    const s=q.v*dt,nx=q.x+sin(q.a)*s,nz=q.z+cos(q.a)*s
    if(solid(nx,nz)&&!solid(q.x,q.z)){q.a+=(q.side??=random()<.5?-1:1)*(1.1+dt*4);q.jink*=-1;q.goal=q.a}else{q.x=nx;q.z=nz}
    if(wild&&q.alarm<=0&&hypot(q.x-q.hx,q.z-q.hz)>9){q.hx=q.x;q.hz=q.z}
   }
   if(d>90&&!q.set||d<=90){
    q.set=true;q.beat+=dt*(3+q.v*6.5);const run=min(1,q.v/4),step=abs(sin(q.beat)),peck=q.st==='peck'&&q.alarm<=0?max(0,sin(t*1.3+q.hx))**.4*(.5+.5*sin(t*9+q.hz)):0
    q.o.position.set(q.x,land.height(q.x,q.z)+.015+step*(.012*min(1,q.v*3)+.1*run),q.z)
    q.o.rotation.set(.62*peck-(q.st==='look'?.12:0)+.16*run,q.a,(run*.24+.05*min(1,q.v))*sin(q.beat))
   }
  }
  if((mutter-=dt)<0){mutter=3.5+8*random();const q=list[(random()*list.length)|0];if(q&&d<40)said('cluck',q,{v:.55})}
  quills.update(dt)
 }
 function take(k){const i=list.findIndex(q=>q.k===k);if(i<0)return;const q=list[i];said('squawk',q);quills.burst(q.x,land.height(q.x,q.z)+.4,q.z,11);q.o.removeFromParent();list.splice(i,1);return q}
 return {list,add,take,update,find:k=>list.find(q=>q.k===k),wild:()=>list.filter(q=>q.k!==null),dispose(){for(const q of list)q.o.removeFromParent();quills.dispose()}}
}
// What a hen leaves behind when she has been spoken to.
function makeFeathers(root,land){
 const n=46,shape=new T.Shape();shape.moveTo(0,-.05);shape.quadraticCurveTo(.022,-.01,.012,.035);shape.quadraticCurveTo(.004,.052,0,.055);shape.quadraticCurveTo(-.014,.03,-.016,-.005);shape.closePath()
 const geo=new T.ShapeGeometry(shape,4),mat=new T.MeshStandardMaterial({name:'Feathers',side:T.DoubleSide,roughness:.9}),mesh=new T.InstancedMesh(geo,mat,n),tone=new T.Color(),live=[],o=new T.Object3D();mesh.frustumCulled=false;mesh.visible=false;mesh.name='Feathers';root.add(mesh)
 for(let i=0;i<n;i++)mesh.setColorAt(i,tone.set([0xf4ead6,0xc58a52,0xe9d2a8,0x9a5d34][i%4]))
 return {
  burst(x,y,z,k){for(let i=0;i<k;i++){const a=random()*6.28,s=.5+1.3*random();live.push({x,y,z,vx:sin(a)*s,vy:1+1.7*random(),vz:cos(a)*s,a:random()*6,b:random()*6,w:3+5*random(),t:0,life:3.4+2.4*random()});if(live.length>n)live.shift()}},
  update(dt){
   if(!live.length){mesh.visible=false;return}
   for(let i=live.length-1;i>=0;i--){const f=live[i];f.t+=dt;if(f.t>f.life){live.splice(i,1);continue}
    const floor=land.height(f.x,f.z)+.02;f.vx*=1-min(1,dt*2.4);f.vz*=1-min(1,dt*2.4);f.vy=max(-.42,f.vy-dt*5.5);if(f.y>floor){f.x+=(f.vx+.25*sin(f.t*f.w))*dt;f.z+=(f.vz+.25*cos(f.t*f.w*.8))*dt;f.y=max(floor,f.y+f.vy*dt);f.a+=dt*f.w*.7;f.b+=dt*f.w*.4}}
   live.forEach((f,i)=>{o.position.set(f.x,f.y,f.z);o.rotation.set(f.a,f.b,f.a*.6);o.scale.setScalar(1.25*min(1,(f.life-f.t)*1.5));o.updateMatrix();mesh.setMatrixAt(i,o.matrix)})
   mesh.count=live.length;mesh.visible=true;mesh.instanceMatrix.needsUpdate=true
  },
  dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();mesh.dispose()}
 }
}
