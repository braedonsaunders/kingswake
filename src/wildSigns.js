import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {forgetSigns,signsAround,signLabel,describeSign} from '../shared/wildSigns.js'
import {herdById,herdSize,roam,activeHerd} from '../shared/wildlife.js'
import {seasonAt} from '../shared/season.js'
import {inside} from '../shared/rules.js'

// Hoofprints follow the ground, even when a floor has since gone over it.
export function trackInReach(builds,q,t){
 if(abs(t.y-q.y)>2.1)return false
 return !builds.some(b=>b.kind==='deck'&&b.done&&abs(b.y-q.y)<2.1&&(inside(b,q)||inside(b,t)))
}

// Physical field signs in the bush: rubbed bark, beaver-cut stumps with chips,
// droppings, scattered feathers and pressed grass beds. One InstancedMesh per
// sign type, rebuilt only when the walker moves. Zero frame-loop allocations.
const {sin,cos,PI,hypot,abs}=Math
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0})
const stamp=new T.Object3D()
let geos=null

function paint(g,hex){
 const c=new T.Color(hex),n=g.attributes.position.count,a=new Float32Array(n*3)
 for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}
 g.setAttribute('color',new T.BufferAttribute(a,3))
 return g
}
function merge(parts){const g=mergeGeometries(parts,false);for(const p of parts)p.dispose();return g}

function buildGeos(){
 if(geos)return geos
 // 1. Droppings: cluster of dark pellets / scat mound.
 const dropParts=[]
 for(let i=0;i<9;i++){
  const a=i*2.39,r=.04+.09*(i/9)
  dropParts.push(paint(new T.SphereGeometry(.032+.01*(i%3),7,5).scale(1,.72,1.25).translate(cos(a)*r,.026,sin(a)*r),i%2?0x2b1f16:0x38281c))
 }
 // 2. Rubbed bark: irregular vertical antler gouges hugging the trunk + frayed bark curls & shavings.
 const rubParts=[]
 const strips=[[-.048,1.02,.52,.024,0x8a6440],[-.018,1.08,.62,.026,0xc9a36e],[.015,.98,.56,.028,0xd4b27d],[.045,1.04,.46,.022,0xa1794e],[0,1.12,.38,.02,0xdfbf8b]]
 for(const [x,y,h,r,col] of strips){
  rubParts.push(paint(new T.CylinderGeometry(r*.55,r,h,6).scale(1,1,.45).translate(x,y,.014-abs(x)*.16),col))
 }
 for(let i=0;i<5;i++){
  const sx=(i-2)*.036,sy=.72+(i%2)*.06
  rubParts.push(paint(new T.BoxGeometry(.024,.18,.018).rotateZ((i-2)*.14).rotateX(-.22).translate(sx,sy,.028),i%2?0x5c422c:0x715137))
 }
 for(let i=0;i<8;i++){
  const a=i*.9-1.1,r=.11+.22*(i%3)/2
  rubParts.push(paint(new T.BoxGeometry(.065,.012,.028).rotateY(a).translate(sin(a)*r,.014,cos(a)*r+.07),i%2?0xcfb180:0x967049))
 }
 // 3. Beaver-cut stump: rough hourglass-chewed stump, gnawed fallen pole & bright chips.
 const bvParts=[
  paint(new T.CylinderGeometry(.125,.195,.22,7).translate(0,.11,0),0x5a4534),
  paint(new T.CylinderGeometry(.068,.128,.16,7).translate(0,.30,0),0xd5b17a),
  paint(new T.CylinderGeometry(.028,.072,.11,7).translate(.006,.43,-.004),0xe3c38c),
  // Felled gnawed sapling lying beside the stump.
  paint(new T.CylinderGeometry(.065,.085,1.15,7).rotateZ(PI/2-.06).rotateY(.42).translate(.76,.075,.28),0x5e4937),
  paint(new T.CylinderGeometry(.028,.066,.15,7).rotateZ(PI/2).rotateY(.42).translate(.18,.065,.04),0xdfb982)
 ]
 for(let i=0;i<16;i++){
  const a=i*2.399,r=.22+.42*((i*37)%10)/10
  bvParts.push(paint(new T.BoxGeometry(.085,.014,.032).rotateY(a+.4).translate(cos(a)*r,.012,sin(a)*r),i%3?0xe3c38e:0xcfa970))
 }
 // 4. Feathers: scattered barred grouse feathers on the moss.
 const fthParts=[]
 for(let i=0;i<10;i++){
  const a=i*2.4,r=.08+.36*((i*19)%10)/10
  const g=new T.PlaneGeometry(.15,.042).rotateX(-PI/2).rotateY(a+.7).translate(cos(a)*r,.022+(i%2)*.006,sin(a)*r)
  fthParts.push(paint(g,i%3===0?0x403025:i%3===1?0x9c7b58:0xcab496))
 }
 // 5. Warm grass bed: flattened oval ring of pressed dry grass and dark loam centre.
 const bedParts=[
  paint(new T.CylinderGeometry(.56,.62,.03,14).scale(1.18,1,.82).translate(0,.015,0),0x54452e),
  paint(new T.TorusGeometry(.56,.065,6,16).rotateX(PI/2).scale(1.18,.45,.82).translate(0,.04,0),0x7c6e42)
 ]
 for(let i=0;i<12;i++){
  const a=i*PI/6
  bedParts.push(paint(new T.BoxGeometry(.18,.025,.05).rotateY(-a).translate(cos(a)*.62,.045,sin(a)*.44),i%2?0x6f673a:0x897a49))
 }
 return geos={
  droppings:merge(dropParts),
  rub:merge(rubParts),
  beaver_stump:merge(bvParts),
  feathers:merge(fthParts),
  bed:merge(bedParts)
 }
}

const MAX={droppings:48,rub:48,beaver_stump:48,feathers:48,bed:48}

export function trailEnd(chart,w,s,live){
 const h=s.herdId&&herdById(chart,s.herdId)
 if(!h)return
 const v=w.province
 for(let k=s.index??0;k<(s.index==null?herdSize(h,w):s.index+1);k++){
  const id=h.id+'/'+k
  if(v.taken?.[id]>w.time){
   if(s.index==null)continue
   const body=v.bodies?.find(o=>o.actor===id)
   return body?{x:body.x,z:body.z,ended:true}:null
  }
  const track=v.tracks?.[id]
  if(track?.hp>0)return track
  if(!activeHerd(h,w)||k>=herdSize(h,w))continue
  const a=live.get(id)
  return a?.at||roam(chart,h,k,w.time)
 }
}

export function makeWildSigns(root,chart,g){
 const shapes=buildGeos(),meshes={},group=new T.Group()
 group.name='WildSigns';root.add(group)
 for(const k of Object.keys(MAX)){
  const m=new T.InstancedMesh(shapes[k],mat,MAX[k])
  m.frustumCulled=false;m.receiveShadow=true;m.count=0;m.visible=false
  group.add(m);meshes[k]=m
 }
 let list=[],lastX=1e9,lastZ=1e9,nextAt=-1
 return {
  renew(under){
   forgetSigns(chart,under)
   if(under(lastX-160,lastZ-160,320))nextAt=-1
  },
  update(q,clock,defer){
   if(hypot(q.x-lastX,q.z-lastZ)<18&&clock<nextAt)return
   lastX=q.x;lastZ=q.z;nextAt=clock+2.4
   const felled=g.w.province.felled
   list=signsAround(chart,q.x,q.z,130,(...args)=>{
    nextAt=clock+.25
    defer(...args)
   }).filter(s=>!s.trunkId||!felled?.[s.trunkId])
   const counts={droppings:0,rub:0,beaver_stump:0,feathers:0,bed:0}
   for(const s of list){
    const k=s.type,m=meshes[k]
    if(!m||counts[k]>=MAX[k])continue
    const sc=s.scale||1
    stamp.position.set(s.x,s.y,s.z)
    stamp.rotation.set(0,s.type==='rub'?s.yaw:-s.yaw,0)
    stamp.scale.setScalar(sc)
    stamp.updateMatrix()
    m.setMatrixAt(counts[k]++,stamp.matrix)
   }
   for(const k of Object.keys(MAX)){
    const m=meshes[k];m.count=counts[k];m.visible=counts[k]>0
    if(m.visible)m.instanceMatrix.needsUpdate=true
   }
  },
  offer(q,add,live,trackNear){
   const snow=seasonAt(g.w).snow
   for(const s of list){
    const d=hypot(s.x-q.x,s.z-q.z)
    if(d>3.4||abs(s.y-q.y)>2.1)continue
    add(.84,s,{focus:true,text:signLabel(s),go:()=>{
     const at=trailEnd(chart,g.w,s,live)
     g.note?.(describeSign(s,at,snow))
     g.sound?.near('step-forest',s,q,.55)
    }})
   }
   if(trackNear&&trackInReach(g.w.province.builds,q,trackNear)){
    const t=trackNear
    add(.78,t,{soft:true,text:signLabel(t),go:()=>{
     const at=trailEnd(chart,g.w,t,live)
     g.note?.(describeSign(t,at,snow))
     g.sound?.near(snow>.25?'step-grass':'step-forest',t,q,.5)
    }})
   }
  }
 }
}
