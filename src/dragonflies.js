import {vec3,uv,attribute,instanceIndex,float,mix,smoothstep} from 'three/tsl'
import {moving} from './webgpu/land.js'
import {weathering} from './seasonView.js'
import * as T from 'three'

// Dragonflies over the shallows on a warm day: they hang in the air, think, and
// are somewhere else. One of them will sit on your float if you keep still.
const {sin,cos,PI,abs,hypot,atan2,random,min,max,exp,fround}=Math
const dyes=[0x2f7fd0,0x3fae6a,0xc23a2c,0xd09a2a,0x3aa7b8]
let bodies,sails
function shapes(){
 if(bodies)return
 const p=[],n=[],c=[],k=[],ring=(rows,sides=7)=>{
  const at=p.length/3
  rows.forEach(([z,y,r,shade],j)=>{for(let i=0;i<=sides;i++){const a=i/sides*2*PI;p.push(r*sin(a),y+r*cos(a),z);n.push(sin(a),cos(a),0);c.push(shade,shade,shade);if(i&&j){const u=at+j*(sides+1)+i;k.push(u,u-1,u-sides-1,u-1,u-sides-2,u-sides-1)}}})
 }
 // Head to tail along z: the big eyes, the hump, the long banded tail.
 ring([[-.0245,0,.0002,.5],[-.0235,0,.0036,.5],[-.0205,0,.0046,.45],[-.0175,0,.0032,.5],[-.016,.001,.0026,.9],[-.012,.002,.0052,1],[-.004,.002,.0056,.95],[.003,.001,.0036,.8],[.008,0,.0024,1],[.016,0,.0023,.35],[.0165,0,.0023,1.15],[.025,0,.0022,.35],[.0255,0,.0022,1.15],[.034,0,.0021,.35],[.0345,0,.0021,1.15],[.043,0,.0024,.4],[.049,0,.0018,.3],[.051,0,.0002,.3]])
 bodies=new T.BufferGeometry();bodies.setAttribute('position',new T.Float32BufferAttribute(p,3));bodies.setAttribute('normal',new T.Float32BufferAttribute(n,3));bodies.setAttribute('color',new T.Float32BufferAttribute(c,3));bodies.setIndex(k)
 const q=[],m=[],t=[],w=[]
 for(const [z,sweep,wide,long] of [[-.009,-.1,.0085,.041],[-.002,.13,.0115,.038]])for(const f of [-1,1]){
  const at=q.length/3
  for(let j=0;j<=5;j++){const u=j/5,half=wide*(.32+.68*sin(PI*min(1,.22+u*.72)))*.5,x=f*(.003+long*u),mid=z+sweep*long*u;q.push(x,.004,mid-half*.7,x,.004,mid+half*1.3);m.push(0,1,0,0,1,0);t.push(u,0,u,1);if(j){const e=at+j*2;w.push(e-2,e-1,e,e-1,e+1,e)}}
 }
 sails=new T.BufferGeometry();sails.setAttribute('position',new T.Float32BufferAttribute(q,3));sails.setAttribute('normal',new T.Float32BufferAttribute(m,3));sails.setAttribute('uv',new T.Float32BufferAttribute(t,2));sails.setIndex(w)
}
export function makeDragonflies(scene,chart,g,quality){
 shapes()
 const N=quality==='low'?8:18,clock={value:0},still=new T.InstancedBufferAttribute(new Float32Array(N),1)
 still.setUsage(T.DynamicDrawUsage)
 const skin=new T.MeshStandardMaterial({name:'Dragonfly',vertexColors:true,roughness:.32,metalness:.25})
 const glass=new T.MeshStandardMaterial({name:'Dragonfly wing',color:0xe8f4ff,roughness:.16,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 const vein=uv(),rest=attribute('still','float')
 const edge=smoothstep(.16,.02,vein.y.min(vein.y.oneMinus()))
 const mesh=smoothstep(.84,.97,vein.x.mul(88).cos()).max(smoothstep(.8,.97,vein.y.mul(25).cos()))
 const fleck=smoothstep(.045,.02,vein.x.sub(.87).abs()).mul(smoothstep(.45,.2,vein.y))
 glass.kw={key:'dragonfly wing',
  place:({position:p})=>moving(clock,t=>{
   const rear=p.z.lessThan(-.004)
   const beat=t.mul(rear.select(173,161)).add(float(instanceIndex).mul(2),rear.select(0,2.6)).sin().mul(.62,rest.oneMinus()).add(.05)
   return vec3(p.x.mul(beat.pow2().mul(.18).oneMinus()),p.y.add(p.x.abs().mul(beat)),p.z)
  }),
  colour:({colour})=>mix(colour,vec3(.09,.07,.05),edge.mul(.8).max(mesh.mul(.5,rest)).max(fleck)),
  cut:()=>mix(.13,.24,rest).add(edge.mul(rest).max(fleck).mul(.5),mesh.mul(.12,rest))
 }
 const sail=sails.clone();sail.setAttribute('still',still)
 const body=new T.InstancedMesh(bodies,skin,N),wing=new T.InstancedMesh(sail,glass,N),root=new T.Group(),c=new T.Color(),o=new T.Object3D()
 root.name='Dragonflies';root.add(body,wing);scene.add(root)
 // Prepare both pipelines on the first frame, even on a dry hill.
 // Empty draws cost no pixels and leave the real meshes ready for flight.
 body.count=wing.count=0
 for(const m of [body,wing]){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
 wing.renderOrder=6
 const all=Array.from({length:N},(_,i)=>{body.setColorAt(i,c.set(dyes[i%dyes.length]));return {x:0,y:-99,z:0,tx:0,ty:0,tz:0,wait:random()*3,yaw:random()*6,out:true,rest:0,size:1.25+.35*random()}})
 // Over the shallows or the reeds, never far up the bank.
 const timber=(x,z)=>{const d=g.townAt?.(),p=d?.local(x,z);return !!p&&d.piers.some(b=>abs(p.x-b.x)<b.w/2+1.2&&p.z>b.back-1&&p.z<b.front+1)}
 function spot(q,reach){for(let t=0;t<9;t++){const a=random()*2*PI,r=2+reach*random(),x=q.x+r*sin(a),z=q.z+r*cos(a),y=chart.height(x,z);if(y>-2.2&&y<.95&&!timber(x,z))return [x,max(0,y)+.35+1.1*random()*random()+(y>.1?.35:0),z]}return null}
 let next=0,here=0,stillInit=false,warm=2
 return {root,all,update(dt,camera,out){
  if(warm){
   if(--warm)return
   body.count=wing.count=N
   root.visible=false
  }
  if(weathering.cold>.42){
   if(root.visible)for(const e of all)e.out=true
   root.visible=false
   here=0
   return
  }
  clock.value=(clock.value+dt)%1000
  const q=camera.position
  if(g.clock>next){next=g.clock+1;here=out&&q.y<14?1:0}
  if(!here){if(root.visible&&all.every(e=>e.out))root.visible=false;else if(!root.visible)return}
  let shown=0,stillDirty=!stillInit
  for(const [i,e] of all.entries()){
   const d=hypot(e.x-q.x,e.z-q.z)
   if(e.out||d>26){e.out=true;if(here){e.wait-=dt;if(e.wait<=0){const p=spot(q,17);if(p){[e.x,e.y,e.z]=[e.tx,e.ty,e.tz]=p;e.out=false;e.wait=random()*2}else e.wait=1+random()}}}
   if(!e.out){
    e.wait-=dt
    const top=i===0&&here?g.floatTop:null
    if(top&&hypot(top.x-e.x,top.z-e.z)<30){
     // It takes a couple of looks first.
     e.eye=(e.eye||0)+dt;if(e.eye>5){e.tx=top.x;e.ty=top.y+.012;e.tz=top.z;e.sit=hypot(top.x-e.x,top.y-e.y,top.z-e.z)<.05}else if(e.wait<0){e.tx=top.x+.5*(random()-.5);e.ty=top.y+.25+.3*random();e.tz=top.z+.5*(random()-.5);e.wait=.9}
    }else{
     e.eye=0;if(e.sit){e.sit=false;e.wait=0}
     if(e.wait<0){if(!here){e.ty+=6;e.tx+=20;e.wait=9;e.leaving=true}else{const p=spot(q,random()<.3?17:4);e.wait=.5+2.6*random()*random();if(p)[e.tx,e.ty,e.tz]=p;e.leaving=false}}
     if(e.leaving&&e.wait<6)e.out=true
    }
    const k=1-exp(-dt*(e.sit?22:5.2)),mx=(e.tx-e.x)*k,my=(e.ty-e.y)*k,mz=(e.tz-e.z)*k,v=hypot(mx,mz)/max(dt,.001)
    e.x+=mx;e.y+=my;e.z+=mz
    if(v>.6){const a=atan2(mx,-mz);e.yaw+=atan2(sin(a-e.yaw),cos(a-e.yaw))*min(1,dt*16)}
    e.rest+=((e.sit?1:0)-e.rest)*min(1,dt*6)
    const idle=e.rest<.5?.012:0
    o.position.set(e.x+idle*sin(clock.value*7+i),e.y+idle*sin(clock.value*9+i*2),e.z);o.rotation.set(e.sit?.22:min(0,-v*.03),-e.yaw,0,'YXZ');o.scale.setScalar(e.size)
   }
   if(e.out)o.scale.setScalar(0);else shown++
   o.updateMatrix();body.setMatrixAt(i,o.matrix);wing.setMatrixAt(i,o.matrix)
   const r=fround(e.rest)
   if(still.array[i]!==r){still.array[i]=r;stillDirty=true}
  }
  root.visible=shown>0
  if(!shown)return
  body.instanceMatrix.needsUpdate=wing.instanceMatrix.needsUpdate=true
  if(stillDirty){still.needsUpdate=true;stillInit=true}
 }}
}
