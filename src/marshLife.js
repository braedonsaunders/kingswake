import {insect} from './insects.js'
import * as T from 'three'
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
 if(kind!=='leech')return insect(kind)
 // A flattened ribbon of muscle with a narrow feeding end, a broad
 // rear sucker, and a pair of copper chains along the upper flanks.
 const p=[],rgb=[],index=[],colour=new T.Color()
 const rings=96,n=20
 for(let j=0;j<=rings;j++){
  const u=j/rings,bend=sin(u*PI*2)*.0056,end=Math.min(j,rings-j)
  const r=(end<3?[.07,.9,1][end]*(j<4?.0023:.0045):.0016+.0012*u+.0028*sin(PI*u))*(1+.042*cos(PI*j))
  for(let i=0;i<n;i++){
   const t=i*2*PI/n,x=sin(t),y=cos(t),edge=Math.min(i,n-i)
   p.push(bend+x*r,.002*sin(u*PI)+y*r*.52,(u-.5)*.08)
   const tone=edge===2&&j%8!==0?0xbe6329:edge===4?0x443617:y<0?0x83714a:0x2d2b1d
   colour.setHex(tone).multiplyScalar(.92+.12*cos(PI*j))
   rgb.push(colour.r,colour.g,colour.b)
   if(j){
    const l=(j-1)*n+i,m=(j-1)*n+(i+1)%n
    index.push(l,l+n,m,m,l+n,m+n)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(index);geo.computeVertexNormals()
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
