import {insect} from './insects.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {dayOfYear} from '../shared/season.js'
import {nearWarmFire} from '../shared/cookFire.js'
import {windAt} from '../shared/navy.js'
import {shelter,undergrowth,herbNames,plant} from './undergrowth.js'

const {sin,cos,PI,hypot,abs}=Math
const notes={
 blackfly:['Brush off blackflies','Little black knots over the rushes. Perch rise for them. Try a worm. Smoke or a breeze clears the air.'],
 mosquito:['Swat mosquitoes','The last light catches their long legs. Try the shallows for sunfish before dark, or sit beside a lit fire.'],
 leech:['Flick off a leech','Two little suckers and a fine red stripe. Still water here. Try a worm on the bottom for bullhead.']
}
export function marshVisit(w,q,weather,wind,bay,depth){
 if(!q||q.deck||q.ride||q.aboard||q.row||q.indoors||q.y>2||w.yearStart==null)return
 const d=dayOfYear(w),t=(w.time+620)%2400
 if(d<49||d>=91||bay.flow>.14||bay.lee<.5)return
 if(depth>.06&&depth<.75&&t>=630&&t<=1740&&bay.flow<.055&&bay.lee>.77)return 'leech'
 if(d>=68||wind>10.7||weather?.rain>.32||weather?.storm>.15||q.swim)return
 const kind=t>=730&&t<1670&&d<61?'blackfly':d>=53&&(t>=1670&&t<2200||t>=416&&t<690)?'mosquito':null
 const v=w.province
 if(!kind||nearWarmFire(v,q))return
 for(const f of v.fields||[]){
  if((f.k==='smokepot'||f.k==='firepot')&&f.land<=w.time&&w.time<f.until&&hypot(f.x-q.x,f.z-q.z,f.y-q.y)<(f.mist||6))return
 }
 return kind
}
// Look for the very plants the shore draws, including gaps in a bed.
function reeds(c,x,z,y){
 for(let i=0;i<7;i++){
  const a=i*2.4,r=.78*i,u=x+r*sin(a),v=z+r*cos(a),h=i?c.height(u,v):y
  if(h>0||h<-.94||!undergrowth(c.country,u,v,h,true,.14,.6,.27))continue
  if(['reeds','cattail','bulrush','wild rice','pickerelweed'].includes(herbNames[plant.kind]))return true
 }
 return false
}
// At arm's length a blackfly has a humped back and a mosquito is all legs.
// Merge the bands and wings once, then instance the whole cloud in one draw.
function specimens(kind){
 if(kind==='blackfly')return insect(kind)
 const parts=[],black=kind==='blackfly',worm=kind==='leech'
 function bit(x,y,z,a,b,c,col,roll=0,tilt=0){
  const shape=new T.SphereGeometry(1,8,5).scale(a,b,c).rotateX(tilt).rotateZ(roll).translate(x,y,z)
  const rgb=new T.Color(col),data=new Float32Array(3*shape.attributes.position.count)
  for(let i=0;i<data.length;i+=3)rgb.toArray(data,i)
  shape.setAttribute('color',new T.BufferAttribute(data,3));parts.push(shape)
 }
 if(worm){
  for(let i=0;i<19;i++){
   const r=.002+.003*sin(i*PI/18)
   bit(0,0,(i-9)*.0042,r,r*.61,.0034,i%2?0x271e13:0x432919)
   for(const s of [-1,1])bit(s*r*.49,r*.49,(i-9)*.0042,r*.14,.00048,.0031,0xcb6931)
  }
 }else{
  bit(0,0,0,.0019,black?.0028:.002,.0022,0x291d13)
  bit(0,0,-.003,.0016,.0014,.0015,0x110e0c)
  if(!black)bit(0,-.001,-.006,.0002,.0002,.003,0x1c1208,0,-.26)
  for(let i=0;i<6;i++)bit(0,-.0006,.002+i*(black?.00052:.0012),black?.0016:.00086,.001,.0011,i%2?0x4a3521:0x211c19)
  for(const s of [-1,1]){
   bit(s*.0037,.002,.002,.0047,.00022,.0019,0xcbbfa9,s*.37)
   for(let i=-1;i<2;i++){
    bit(.003*s,.001,.002*i,.002,.00021,.00024,0x30251f,s*.49)
    bit(.006*s,-.0008,.003*i,.00021,black?.002:.004,.00021,0x21170e,s*.35,i*.45)
   }
  }
 }
 const geo=mergeGeometries(parts)
 for(const part of parts)part.dispose()
 return geo
}
export function marshLife(root,chart,g){
 const models={},pose=new T.Object3D(),c=chart.source||chart
 let kind,check=0,clear=0,next=0
 function show(k){
  if(kind===k)return
  if(kind)models[kind].visible=false
  kind=k
  if(!k)return
  if(!models[k]){
   const mesh=new T.InstancedMesh(specimens(k),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:k==='leech'?.32:.8}),k==='leech'?1:k==='blackfly'?21:7)
   mesh.name=k;mesh.frustumCulled=false;root.add(mesh);models[k]=mesh
  }
  models[k].visible=true
 }
 return {
  offer(q,add){
   if(!kind)return
   const [text,note]=notes[kind]
   add(.36,q,{text,soft:true,go(){clear=g.clock+37;show(null);g.note(note)}})
  },
  update(q){
   const t=g.clock,w=g.w,p=g.walker
   if(t>=check){
    check=t+.48
    const d=dayOfYear(w)
    if(!p||t<clear||d<49||d>=91||p.y>2||!c.country||hypot(q.x-p.x,q.z-p.z)>5)return show(null)
    const {x,z}=p,h=c.height(x,z)
    const k=h<2&&h>-.94&&abs(p.y-h)<.46&&marshVisit(w,p,g.weather,windAt(w.time).speed,shelter(x,z),-h)
    show(k&&reeds(c,x,z,h)?k:null)
   }
   if(!kind||!p)return
   const mesh=models[kind],worm=kind==='leech'
   for(let i=0;i<mesh.count;i++){
    const a=i*2.4+t*(kind==='blackfly'?1.8:.81),r=.3+.19*sin(t*2+i)+.011*i
    pose.position.set(p.x+r*sin(a),p.y+1.48+.19*sin(a+i)+.035*sin(t*13+i),p.z+r*cos(a))
    pose.rotation.set(.35*sin(9*a),a-PI/2,.28*cos(a*5))
    pose.scale.setScalar(1)
    if(worm){
     pose.position.set(p.x+.34*sin(p.yaw),.005,p.z-.34*cos(p.yaw))
     pose.rotation.set(.06,p.yaw+.4*sin(t*4),.02)
     pose.scale.z=1+.21*sin(t*5)
    }
    pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
   if(t>=next){
    next=t+(worm?30:14)
    g.sound?.emit?.(worm?'plop':'flies',{at:pose.position.clone(),v:worm?.21:.13,rate:kind==='mosquito'?1.41:.93,r:5})
   }
  }
 }
}
