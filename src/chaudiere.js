import * as T from 'three'
import {bearingIce} from '../shared/ice.js'
import {kettles,sectionAt,ledges,shelves,bowls} from '../shared/chaudiere.js'
import {streetRandom} from '../shared/streets.js'
import {rockMaterial,weathered} from './wildRocks.js'
import {current,spindrift,pot} from './webgpu/imageRapids.js'
import {drops as squares} from './webgpu/imageDrops.js'

const {sin,cos,abs,min,max,exp,SQRT1_2:k}=Math
const smooth=(lo,hi,x)=>T.MathUtils.smoothstep(x,lo,hi)
const offset=(u,v,h)=>[(v-u)*k,h,(u+v)*k]
// One tongue of fast water, with short steep drops at the shoulders, a
// standing wave below each, and a long run of bubbles on the downstream side.
function surge(u,v,mid){
 let height=0,white=0
 for(const [at,f,h] of ledges){
  const n=u-at+.39*sin(v*1.46+at)+.18*sin(v*3.3)+.34*(v-mid)*f
  if(n< -12||n>17)continue
  const side=smooth(-1.4+sin(at),4.1+sin(at*.14),(v-mid)*f)
  const head=h*(.13+.87*side)*(.88+.13*cos(at+.75*v))
  height+=head*(exp(-.082*n*n)*(1-smooth(-.54,1.21,n))+.32*exp(-.83*(n-2.12)**2)+.15*exp(-.57*(n-4.75)**2))
  white=max(white,(.38+.41*side)*smooth(-1.68,.49,n)*(1-smooth(1,12+3*sin(at),n)))
 }
 return [height,white]
}

function flow(group,uniforms,low){
 const n=low?180:360,m=low?30:64,xyz=[],attr=[],uv=[],index=[]
 for(let i=0;i<=n;i++){
  const u=i/n*120-60,{lo,hi,mid}=sectionAt(u)
  for(let j=0;j<=m;j++){
   const v=lo+(hi-lo)*j/m
   const [h,w]=surge(u,v,mid)
   const edge=smooth(0,1.12,min(hi-v,v-lo))*smooth(0,12,60-abs(u))
   xyz.push(...offset(u,v,.047+edge*h))
   attr.push(h,w,edge);uv.push(u,v-mid*.84)
   if(i&&j){
    const a=i*(m+1)+j,b=a-m-1
    index.push(b-1,a-1,b,a-1,a,b)
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,array,size] of [['position',xyz,3],['rush',attr,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,size))
 g.setIndex(index)
 const water=new T.Mesh(g,current(uniforms))
 water.renderOrder=-9;water.name='Chaudière • standing waves';group.add(water)
}
// Droplets leave the foot of a ledge in the direction of the fall, slow,
// and land in the boil. Their size and brightness die away with distance.
function spray(group,uniforms,rnd){
 const xyz=[],launch=[]
 for(const [u,f,h] of ledges){
  const {lo,mid,hi}=sectionAt(u)
  for(let i=0;i<95;i++){
   const v=mid+f*(1.65+rnd()*(abs((f<0?lo:hi)-mid)-2.1))
   xyz.push(...offset(u+1.3-.34*(v-mid)*f+rnd()*1.2,v,.165))
   launch.push(rnd(),h*(.35+.9*rnd()),rnd())
  }
 }
 const drops=new T.Mesh(squares(new Float32Array(xyz),new Float32Array(launch),3),spindrift(uniforms))
 drops.frustumCulled=false
 drops.renderOrder=-8;group.add(drops)
}

function potholes(group,sea){
 const sheen=pot(sea)
 // A polished hollow in a broken slab, with a dark pool just below the lip.
 const xyz=[],col=[],indices=[],n=36
 for(const {u,v,r,h} of bowls){
  const profile=[[.001,-.62],[.32,-.57],[.37,-.21],[.39,-.062],[.43,-.017],[.57,0],[.75,-.08],[.96,-.43],[1.05,-1.9]]
  for(const [j,[radius,d]] of profile.entries())for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,t=smooth(.35,.92,radius)
   const size=radius*r*(1+t*(.09*sin(3*a)+.07*cos(5*a)+.06*sin(8*a)))
   const index=xyz.length/3,dx=sin(a)*size,dz=cos(a)*size
   xyz.push(...offset(u+dx,v+dz,h+d+t*(.115*sin(4*a)+.13*dz)))
   const tone=.34+smooth(.2,.49,radius)*.56
   col.push(tone,tone,tone)
   if(j){
    const next=i===n-1?index+1-n:index+1
    indices.push(index-n,next,index,index-n,next-n,next)
   }
  }
  const pool=new T.Mesh(new T.CircleGeometry(r*.378,n),sheen)
  pool.position.set(...offset(u,v,h-.143));pool.rotation.set(-Math.PI/2,0,u);group.add(pool)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(indices);g.computeVertexNormals()
 const rock=new T.InstancedMesh(g,rockMaterial(),1)
 rock.receiveShadow=true
 group.add(rock)
}

function rocks(group,rnd,sea){
 potholes(group,sea)
 const g=weathered(973,false,6)
 const ledge=new T.InstancedMesh(g,rockMaterial(),shelves.length)
 const o=new T.Object3D(),tone=new T.Color()
 for(const [i,{u,v,r,h}] of shelves.entries()){
  o.position.set(...offset(u,v,-.25))
  o.rotation.set(.15*rnd()-.08,Math.PI*.25+.16*rnd(),.17*rnd()-.09)
  o.scale.set(r*1.35,h+.25,r);o.updateMatrix()
  ledge.setMatrixAt(i,o.matrix);ledge.setColorAt(i,tone.setScalar(.48+.34*rnd()))
 }
 ledge.receiveShadow=true;group.add(ledge)
}

export function cascade(scene,chart,quality,sea){
 const {x,z}=kettles
 let group,water
 return camera=>{
  const dx=camera.position.x-x,dz=camera.position.z-z
  if(dx*dx+dz*dz>700*700){if(group)group.visible=false;return}
  if(!group){
   const rnd=streetRandom(8723)
   group=new T.Group();group.position.set(x,0,z);group.name='Chaudière Rapids'
   rocks(group,rnd,sea)
   water=new T.Group();group.add(water)
   flow(water,sea,quality==='low')
   if(quality!=='low')spray(water,sea,rnd)
   scene.add(group)
  }
  group.visible=true
  water.visible=!bearingIce(chart,x,z)
 }
}
