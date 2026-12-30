import {Mesh,Object3D,Vector4,InstancedMesh,IcosahedronGeometry,MeshStandardMaterial,MathUtils} from 'three/webgpu'
import {seats} from '../../shared/skiffs.js'

const {sin,cos,abs,min,max,tanh,exp}=Math,{smoothstep}=MathUtils
const drop=new IcosahedronGeometry(1),clear=new MeshStandardMaterial({color:0xb0cede,roughness:.14,transparent:true,opacity:.75,depthWrite:false})
const pose=new Object3D()

function dipper(root,seat){
 const handle=root.pails[seat],side=seat?-1:1
 const z=-seats[seat].u
 return {handle,side,z,rest:handle.position.clone(),reach:0}
}

// The handle is the target for the seated figure's hand. The guest
// throws to port, clear of the rower's bucket and the other oar.
export function bilge(root,geometry,material,land){
 const surface=new Mesh(geometry,material),flow=surface.flow=new Vector4()
 const drops=new InstancedMesh(drop,clear,112)
 drops.frustumCulled=false
 root.add(surface,drops)
 const hands=[]
 function bail(seat,t){
  const b=hands[seat]??=dipper(root,seat)
  b.start=t;b.thrown=false
 }
 function scatter(x,y,z,vx,vy,vz,d){
  if(drops.count>=112)return
  pose.position.set(x,y,z)
  pose.rotation.set(0,-Math.atan2(vz,abs(vx)),Math.atan2(-vx,vy),'YXZ')
  pose.scale.set(d,d*(2.3+abs(vy)),d)
  pose.updateMatrix();drops.setMatrixAt(drops.count++,pose.matrix)
 }
 function throwWater(b,t){
  const {handle,side,z}=b,a=t-b.start
  if(a>=1.24){b.reach=0;handle.position.copy(b.rest);handle.rotation.set(0,0,0);return}
  const down=smoothstep(a,0,.25),lift=smoothstep(a,.25,.61),out=smoothstep(a,.4,.74),back=smoothstep(a,.84,1.22)
  b.reach=smoothstep(a,0,.13)*(1-back)
  handle.position.set(side*(.32+.08*down+.32*out),.52-.15*down+.48*lift,z-.51-.13*lift+.29*out).lerp(b.rest,1-b.reach)
  handle.rotation.set(-.29*(1-lift),0,side*(1.13*(down-lift)-2.24*(out-back)))
  if(a>1.09&&!b.thrown){b.thrown=true;land(side*1.69,z-.32)}
  // Release the water in a short sheet. The last drops have less
  // momentum, falling just outside the gunwale.
  for(let i=0;i<45;i++){
   const f=i/45,u=a-.64-.19*f
   if(u<0)continue
   const vx=side*(2.86-1.47*f+.46*sin(i*19)),vy=1.09+.33*cos(i*5),vz=-.36+.49*sin(i*4)
   const y=.86+u*(vy-4.9*u)
   if(y>0)scatter(side*.65+vx*u,y,z-.31+vz*u,vx,vy-9.8*u,vz,(.017-.008*f)*(1-.65*u))
  }
 }
 function update(water,pitch,roll,beat,pull,t,dt){
  surface.visible=water>0
  drops.count=0
  if(water){
   const f=water/100,k=1-exp(-dt*6)
   flow.x=.003+.161*f
   flow.y+=(.135*tanh(-roll*8+.27*sin(4.7*t))-flow.y)*k
   flow.z+=(.058*tanh(pitch*8+.39*sin(3.4*t))-flow.z)*k
   flow.w=t
   // Water kicks up against the foot of either rib beneath the pins.
   for(const side of [-1,1]){
    const height=flow.x+.56*side*flow.y
    if(height<.018)continue
    const force=min(1,abs(roll)*3+max(0,side*flow.y)*3+pull*.47)
    for(let i=0;i<11;i++){
     const u=(t*2.7+i*.618)%1*.37,v=.56+force*(.61+.42*sin(i*7)+.37*cos(beat)),y=u*(v-4.9*u)
     if(y<=0)continue
     scatter(side*(.58-.48*u),.1+height+y,.09+.14*sin(i*8),-side*.48,v-9.8*u,0,.0035+.004*force)
    }
   }
  }
  for(const b of hands)if(b&&(t-b.start<1.24||b.reach))throwWater(b,t)
  drops.visible=drops.count>0
  if(drops.visible)drops.instanceMatrix.needsUpdate=true
 }
 return {update,bail,hands,dispose:()=>drops.dispose()}
}
