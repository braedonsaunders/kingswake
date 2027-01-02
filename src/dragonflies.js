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
 const p=[],c=[],k=[]
 function sweep(path,sides=6){
  const at=p.length/3
  for(const [j,[x,y,z,r,shade,h=r]] of path.entries()){
   const prev=path[Math.max(0,j-1)],next=path[Math.min(j+1,path.length-1)]
   const dir=new T.Vector3(...next).sub(new T.Vector3(...prev)).normalize()
   const u=new T.Vector3(0,1,0).cross(dir).normalize(),v=dir.clone().cross(u)
   for(let i=0;i<sides;i++){
    const a=i/sides*2*PI,b=r*cos(a),d=h*sin(a)
    p.push((x+u.x*b+v.x*d)*.001,(y+u.y*b+v.y*d)*.001,(z+u.z*b+v.z*d)*.001)
    const light=shade*(.8+.2*sin(a))
    c.push(light,light,light)
    if(j){
     const m=at+(j-1)*sides+i,l=at+(j-1)*sides+(i+1)%sides
     k.push(m,l,m+sides,l,l+sides,m+sides)
    }
   }
  }
 }
 // Compound eyes flank the mask. Six spined legs fold into a basket.
 sweep([[0,0,-25,.2,.18],[0,0,-23,3.5,.42],[0,0,-20,4.7,.5],[0,0,-17,2.9,.29],
  [0,1,-16,3.7,.9],[0,2,-12,5.4,1.1],[0,2,-10,5.5,.42],[0,2,-8,5.4,1.1],[0,2,-4,5.6,.76],[0,1,3,3.6,.32],
  ...Array.from({length:9},(_,j)=>{
   const z=4+j*5,r=2.1+.48*cos(j*.89)
   return [[0,0,z,r,.27],[0,0,z+.62,r*1.06,1.23],[0,0,z+4.67,r,.98]]
  }).flat(),[0,0,51,.18,.23]],9)
 for(const f of [-1,1]){
  sweep([[2*f,1,-24,.19,.22],[3*f,1,-22.7,2.4,.29],[3*f,1,-20,2.81,.36],[3*f,1,-18,2.45,.28],[2*f,1,-17,.39,.21]],9)
  for(let j=-1;j<=1;j++){
   const z=-11+j*4
   sweep([[2*f,0,z,.68,.18],[5*f,-3,z+2,.54,.12],[6*f,-7,z-3,.42,.12],[4*f,-9,z-6,.12,.09]],4)
  }
 }
 bodies=new T.BufferGeometry();bodies.setAttribute('position',new T.Float32BufferAttribute(p,3));bodies.setAttribute('color',new T.Float32BufferAttribute(c,3));bodies.setIndex(k);bodies.computeVertexNormals()
 const q=[],m=[],t=[],w=[]
 for(const [z,sweep,wide,long] of [[-.009,-.1,.0085,.041],[-.002,.13,.0115,.038]])for(const f of [-1,1]){
  const at=q.length/3
  for(let j=0;j<=12;j++){const u=j/12,half=wide*(.053+.95*sin(PI*(.065+u*.935))**.51)*.5,x=f*(.003+long*u),mid=z+sweep*long*u;q.push(x,.004,mid-half*.7,x,.004,mid+half*1.3);m.push(0,1,0,0,1,0);t.push(u,0,u,1);if(j){const e=at+j*2;w.push(e-2,e-1,e,e-1,e+1,e)}}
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
