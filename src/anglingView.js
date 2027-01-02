import {anglingSound} from './anglingSound.js'
import {hutAt} from '../shared/iceRig.js'
import {onRod} from './rodGrip.js'
import {offset} from '../shared/navy.js'
import {iceHut} from './iceHut.js'
import * as T from 'three'
import {clamp,species} from '../shared/angling.js'
import {swimmingFish} from './anglingArt.js'
import {makeRod,cord} from './anglingRod.js'
import {makeNet} from './anglingNet.js'

const vec=(...a)=>new T.Vector3(...a)
const {sin,cos,PI}=Math
const tau=2*PI
function group(parent){
 const g=new T.Group()
 parent.add(g)
 return g
}
function part(parent,geo,color,x=0,y=0,z=0,unlit=false){
 const mat=unlit?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshStandardMaterial({color,roughness:.51})
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z);parent.add(m);return m
}
function circle(parent,r,w,color,from=0,arc=tau){
 const obj=part(parent,new T.RingGeometry(r-w,r,60,1,from,arc),color,0,0,0,true)
 obj.rotation.x=-PI/2
 obj.material.transparent=true;obj.material.depthWrite=false;obj.material.side=T.DoubleSide
 obj.renderOrder=10
 return obj
}
// A quill-and-cork float: painted cork body, whipped at both ends, on a goose
// quill with a bright tip. It keeps a little light of its own to read by dusk.
function bobber(parent){
 const rig=group(parent)
 const turn=(points,color,glow=.12,rough=.42)=>{
  const c=new T.Color(color)
  const m=new T.Mesh(new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),28),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:glow,roughness:rough}))
  m.castShadow=true;rig.add(m)
 }
 turn([[.0001,-.17],[.004,-.165],[.0075,-.1],[.0085,-.03]],0x3b2f26)
 turn([[.0085,-.034],[.03,-.03],[.056,-.005],[.069,.032],[.0715,.05]],0xf2e6c4,.14,.34)
 turn([[.0718,.05],[.0728,.054],[.0728,.066],[.0716,.07]],0x2a1a14,0)
 turn([[.0716,.07],[.066,.098],[.05,.128],[.028,.15],[.012,.162]],0xd0240c,.32,.26)
 for(const y of[-.036,.16])turn(Array.from({length:19},(_,i)=>[.0105+.0022*Math.abs(sin(i*PI/3)),y+i*.0011]),0xc9a55e,.05,.7)
 turn([[.0085,.18],[.0075,.25],[.0062,.29]],0xf6eedc,.2)
 turn([[.0066,.29],[.0085,.294],[.0085,.33],[.0055,.342],[.0001,.345]],0xff4a16,.95,.3)
 const ring=new T.Mesh(new T.TorusGeometry(.009,.0022,6,14),new T.MeshStandardMaterial({color:0xc9a55e,metalness:.7,roughness:.3}));ring.position.y=-.175;rig.add(ring)
 return rig
}
function createMark(parent){
 const aim=group(parent)
 const dial=group(aim)
 circle(dial,.56,.012,0xffdfa0)
 for(let i=0;i<4;i++)circle(dial,.47,.048,0xffeabc,i*PI/2+.1,1.12)
 const hit=circle(aim,.165,.058,0xffffff)
 const feeding=circle(parent,.66,.033,0xffcc6a)
 return {aim,dial,hit,feeding}
}
function rig(parent,own){
 const body=group(parent),float=bobber(body),fish=group(body)
 const rings=Array.from({length:3},()=>circle(body,1,.029,0xe5ffeb))
 const drops=new T.InstancedMesh(new T.SphereGeometry(.017,10,7),new T.MeshStandardMaterial({color:0x9fc4c4,roughness:.04,transparent:true,opacity:.62}),24)
 drops.frustumCulled=false;body.add(drops)
 const pose=new T.Object3D()
 const tip=vec(),end=vec(),target=vec(),position=vec()
 const rod=own?null:part(parent,new T.CylinderGeometry(.004,.017,2.2,10,6),0xb57742)
 const string=own?null:cord(body,12,0xffeac5)
 const pool=new Map()
 let last=false,lastTime=-1,x0=0,z0=0
 function hide(){
  body.visible=false;last=false
  if(rod)rod.visible=false
 }
 function show(q,f,t,wave,camera,now){
  // The backswing has a wrist but no cast point on the lake yet.
  if(rod&&f.phase==='wind'){
   hide();rod.visible=onRod(rod,f)
   return
  }
  if(rod)rod.visible=true
  body.visible=true
  const phase=f.phase,flight=phase==='flight',bite=phase==='bite',nibble=phase==='nibble',net=phase==='net',fight=phase==='fight'
  const age=Math.max(0,now-f.at)
  const dt=clamp(t-lastTime,0,.1)
  lastTime=t
  const h=q.y+1.45
  const Y=f.ice?.089:wave(f.x,f.z)
  target.set(f.x,Y,f.z)
  if(flight){
   const u=clamp(age/f.flight)
   target.x=f.ice?f.x:q.x+(f.x-q.x)*u
   target.z=f.ice?f.z:q.z+(f.z-q.z)*u
   target.y=f.ice?Y+.45*(1-u):h*(1-u)+Y*u+u*(1-u)*Math.min(9,f.distance*.82)
  }
  if(!last||flight||phase==='wait')position.copy(target)
  else position.lerp(target,1-Math.exp(-16*dt))
  if(last!==phase){x0=position.x;z0=position.z}
  last=phase
  const twitch=f.tug==null?0:sin(PI*clamp((now-f.tug)/.48))
  const dip=nibble?.173*Math.max(0,sin(age*8.4))**4:bite?.42:-twitch*.129
  float.position.copy(position)
  float.position.y-=dip
  float.rotation.set(.084*sin(t*3.4),t*.8,.15*cos(t*2.4)+(nibble?.48*sin(age*11):0))
  float.scale.setScalar(clamp((f.range||f.distance)/10,.85,1.7))
  float.visible=!fight&&!net
  end.copy(float.position)
  end.y+=Math.max(.035,.29*float.scale.y)
  const surge=fight&&f.run
  const thrash=surge||net||bite||twitch>.1||phase==='wait'&&age<.78
  fish.visible=fight||net
  if(fish.visible){
   const key=f.great?'great-'+f.id:f.id
   if(!pool.has(key)){
    const mesh=swimmingFish(f.id,f.great)
    pool.set(key,mesh);fish.add(mesh)
   }
   for(const [k,m] of pool)m.visible=k===key
   const m=pool.get(key),s=species[f.id]
   const turn=(f.side||1),a=now-(f.turn||f.at)
   const leap=surge&&!f.ice?Math.max(0,sin(a*4.35))*(s.style==='jump'?.59:s.style==='dive'?.13:.32):0
   const length=(f.cm||s.min*.66+s.max*.34)/100
   m.scale.setScalar(length)
   m.userData.beat.value=t*(surge?17:net?9:12)
   fish.position.copy(position)
   fish.position.y+=leap+(net?.084:fight&&surge?.026:-.058)+.045*sin(t*6)
   fish.rotation.set(.31*sin(t*12),-Math.atan2(position.x-q.x,q.z-position.z)+(turn>0?PI:0)+.23*sin(t*4),turn*(leap*1.4*sin(a*8.7)-.12),'YXZ')
   end.copy(fish.position)
   end.x-=cos(fish.rotation.y)*length*.48
   end.z+=sin(fish.rotation.y)*length*.48
   end.y+=.025
   if(f.ice&&fight){
    // Line goes through the hole even when the fish dives under the sheet.
    fish.position.y-=f.down
    end.copy(position)
   }
  }
  if(rod){
   if(!onRod(rod,f)){
    rod.position.set(q.x+.31*cos(q.yaw)+.94*sin(q.yaw),h+.12,q.z+.31*sin(q.yaw)-.94*cos(q.yaw))
    rod.rotation.set(-1.12+(surge?.19:0)+.04*sin(t*4),-q.yaw,0,'YXZ')
   }
   tip.set(0,1.09,0).applyQuaternion(rod.quaternion).add(rod.position)
   string.stretch(tip,end,fight?.06:.28)
  }
  for(let i=0;i<rings.length;i++){
   const r=rings[i],u=(age*(thrash?1.07:nibble?.85:.48)+i/3)%1
   r.visible=!flight
   const x=position.x*(1-u*.14)+x0*u*.14,z=position.z*(1-u*.14)+z0*u*.14
   r.position.set(x,f.ice?.1:wave(x,z)+.021,z)
   r.scale.setScalar(.07+u*(f.ice?.32:thrash?1.17:.66))
   r.material.opacity=(1-u)*(thrash?.81:.53)
  }
  drops.visible=thrash
  if(thrash){
   drops.position.copy(position)
   for(let i=0;i<24;i++){
    const a=i*2.39996,u=(age*1.88+(i%6)/12)%1,r=u*(.46+.35*sin(i))
    pose.position.set(cos(a)*r,4*u*(1-u)*(.09+.38*(i%7)/7),sin(a)*r)
    pose.scale.set(.57,1.62,.58).multiplyScalar((1-u*.65)*(.84+.31*sin(i*73.1)))
    pose.rotation.set(sin(a)*u,0,-cos(a)*u)
    pose.updateMatrix();drops.setMatrixAt(i,pose.matrix)
   }
   drops.instanceMatrix.needsUpdate=true
  }
  return end.clone().project(camera)
 }
 return {show,hide,top:end}
}
export function fishingView(focus){
 const root=new T.Group(),slots=[],huts=[],hear=anglingSound()
 root.name='Anglers'
 let rod,net,mark,local,projected
 function draw(m,g,scene,camera,wave){
  const t=g.clock
  const visible=m.active&&!m.book&&m.phase!=='caught'
  let count=0,used=0
  for(const hut of huts)hut.visible=false
  function shelter(q,point){
   if(!point?.ice||point.keel||!q||hutAt(g.w.province,q))return
   const hut=huts[used++]??=iceHut()
   if(!hut.parent)root.add(hut)
   hut.visible=true
   hut.position.set(q.x,q.y,q.z)
   hut.rotation.y=-Math.atan2(point.x-q.x,q.z-point.z)
  }
  for(const p of g.players){
   const at=p.fishing?.rail
   const q=p.travel||(at&&p.ship?{...offset(p.ship,at.x,at.z),y:at.y,yaw:p.ship.yaw+at.yaw}:null)
   hear(g.sound,p.id,p.id===g.p.id?m.rail||g.walker:q,p.fishing,p.angling?.catch,g.w.time)
   if(!p.fishing||p.id===g.p.id||!q||p.fishing.phase!=='wind'&&!Number.isFinite(p.fishing.x))continue
   if(Math.hypot(q.x-camera.position.x,q.z-camera.position.z)>80)continue
   const r=slots[count]??=rig(root,false)
   shelter(q,p.fishing)
   r.show(q,p.fishing,t,wave,camera,g.w.time)
   count++
  }
  for(let i=count;i<slots.length;i++)slots[i].hide()
  if(root.parent!==scene&&(visible||count))scene.add(root)
  root.visible=!!(visible||count)
  projected=null
  if(mark){mark.aim.visible=mark.feeding.visible=false}
  g.floatTop=null
  if(!visible||!m.point){local?.hide();return}
  const {x,z}=m.point
  shelter(g.walker,m.point)
  const p=vec(x,m.point.ice?.09:wave(x,z),z).project(camera)
  focus.style.left=(p.x+1)*50+'%'
  focus.style.top=(1-p.y)*50+'%'
  if(m.f&&Number.isFinite(m.f.x)&&m.phase===m.f.phase){
   local??=rig(root,true)
   projected=local.show(m.rail||g.walker,m.f,t,wave,camera,m.time)
   if(!m.f.ice&&m.phase==='wait'&&m.f.tug==null)g.floatTop=local.top // somewhere for a dragonfly to sit
   if(m.phase==='fight'||m.phase==='net')focus.style.left=(projected.x+1)*50+'%'
  }else{
   local?.hide()
   if(!['ready','lost','wind'].includes(m.phase))return
   mark??=createMark(root)
   mark.aim.visible=!m.point.ice
   mark.aim.position.set(x,wave(x,z)+.046,z)
   mark.aim.scale.setScalar(clamp(m.range/10,.62,1.67))
   mark.dial.rotation.y=t*.51
   mark.hit.material.opacity=.79+.21*sin(t*5)
   mark.hit.scale.setScalar(1+.17*sin(t*5))
   if(m.phase==='wind'&&m.hotspot){
    const {x,z}=m.hotspot
    mark.feeding.visible=!m.point.ice
    mark.feeding.position.set(x,wave(x,z)+.036,z)
    mark.feeding.scale.setScalar(1+.16*sin(4*t))
   }
  }
 }
 function hands(m,g,dt,arm){
  if(m.phase==='caught'||m.book)return null
  if(m.phase==='lift'){
   net??=makeNet()
   return net(m,g)
  }
  rod??=makeRod(arm)
  return rod(m,g,dt,projected)
 }
 return {draw,hands}
}
