// What goes on behind the doors of a town at night. The doors themselves, which
// are shut when it is cold or late and open for whoever walks up to them; the
// people in the beds, under a blanket that goes up and down; and whoever is
// sitting in the tavern.
import * as T from 'three'
import {fittings,homes} from '../shared/homes.js'
import {mattress} from '../shared/rooms.js'
import {partOf} from '../shared/holds.js'
import {seeded} from '../shared/rules.js'
import {Mason,holdPalette} from './holdWorks.js'
import {iron} from './portsMason.js'
const {sin,cos,exp,hypot,PI,min,max,floor,abs}=Math
const spin=r=>[[1,0],[0,1],[-1,0],[0,-1]][r&3]
const out=(b,x,z)=>{const [c,s]=spin(b.r);return [b.x+c*x+s*z,b.z-s*x+c*z]}
// Pillow ends, in the frame of the house: x, z of the pillow, height of the
// mattress. The upper two are there once a cabin has been done up.
const f=fittings.cabin,k=fittings.cottage.bed
const pillows={cabin:[[f.bed[0]-f.bed[2]/2,f.bed[1],.6],[f.bunk[0]-f.bunk[2]/2,f.bunk[1],.6],[f.bed[0]-f.bed[2]/2,f.bed[1],1.6],[f.bunk[0]-f.bunk[2]/2,f.bunk[1],1.6]],cottage:[[k[0]-k[2]/2,k[1],.6]]}
const inn=fittings.tavern,stools=['left','right'].flatMap(n=>[-1,1].map(s=>[inn[n][0]+s*.42,inn[n][1]+s*.62,s>0?0:PI]))
const wool=[[0x8f3b2e,0xd9c08a,0x3b2a22],[0x35556b,0xd8cdb0,0x8c4a34],[0x55683f,0xe0cf9c,0x2f3a2c],[0x7d5a35,0xe6d8b4,0x3d5560],[0x6a3f55,0xdcc79a,0x2c3540]]

export function makeIndoors(){
 const doors=new Map(),covers=new Map(),busy=new Set()
 let leaf=null
 // Four planks, two straps and a ring, hung on the left. The right one is turned.
 function hinge(){
  if(leaf)return leaf
  const p=homes.cabin,H=p.lintel-.1,make=side=>{
   const m=new Mason(),r=seeded(17+side)
   for(let i=0;i<4;i++)m.box('oak',[0xa8794c,0x9b6c42,0xb38556,0xa27047][floor(r()*4)],side*(.085+i*.158),0,0,.15,H,.045,.92)
   for(const y of [.32,H-.42])m.box('plain',iron,side*.31,y,.03,.58,.05,.014,.9)
   for(const y of [.32,H-.42])m.box('oak',0x7b5535,side*.32,y,-.035,.6,.1,.03,.9)
   m.tube('plain',iron,Array.from({length:9},(_,i)=>[side*.56+.045*sin(i*PI/4),.98+.045*cos(i*PI/4),.05]),.008,6)
   const o=m.finish(holdPalette());o.traverse(q=>{if(q.isMesh)q.geometry.userData.shared=true});return o
  }
  return leaf={1:make(1),[-1]:make(-1)}
 }
 function hang(scene,b){
  const root=new T.Group(),p=homes.cabin,pins=[];root.name='Cabin door'
  for(const s of [-1,1]){const pin=hinge()[-s].clone();pin.position.set(s*(p.door/2+.0),.03,p.d/2+.055);pins.push(pin);root.add(pin)}
  root.position.set(b.x,b.y,b.z);root.rotation.y=(b.r&3)*PI/2;scene.add(root);const d={root,pins,open:1,b};doors.set(b.id,d);return d
 }
 function doorways(scene,builds,time,dt,eye,walker,folk,wet){
  const shut=['night','morning'].includes(partOf(time))||wet
  for(const b of builds){
   if(b.kind!=='cabin'||!b.done)continue
   if(hypot(b.x-eye.x,b.z-eye.z)>150){doors.get(b.id)?.root.removeFromParent();doors.delete(b.id);continue}
   let d=doors.get(b.id);if(d&&(d.b.x!==b.x||d.b.z!==b.z||d.b.r!==b.r||d.b.y!==b.y)){d.root.removeFromParent();d=null}
   d??=hang(scene,b)
   const [x,z]=out(b,0,homes.cabin.d/2);let near=!shut
   if(!near&&walker&&hypot(walker.x-x,walker.z-z)<2.3&&abs(walker.y-b.y)<2)near=true
   if(!near)for(const o of folk)if(o.seen&&!o.who.flat&&hypot(o.x-x,o.z-z)<1.7){near=true;break}
   d.want=near;d.open+=((near?1:0)-d.open)*(1-exp(-dt*(near?5:3)))
   // Outwards, and flat against the logs. Never quite to the same place twice.
   d.pins[0].rotation.y=-d.open*(PI-.05-(b.id%5)*.02);d.pins[1].rotation.y=d.open*(PI-.04-(b.id%3)*.03)
  }
 }
 // Wool, thrown over somebody: high where they are, flat where they are not.
 function blanket(q,cut){
  const m=new Mason(),dye=wool[(q.s||q.id)%wool.length],W=cut>1?1.39:cut?.98:1,L=cut?1.41:1.3,nx=28,nz=34,at=(i,j)=>{
   const u=i/nx-.5,v=j/nz,x=u*W,body=exp(-((x/.29)**4)),leg=.74+.26*(1-v)**.7,toe=.1*exp(-(((v-.9)/.06)**2))*exp(-((x/.17)**4)),side=max(0,abs(u)-.42)*1.3,fold=.014*sin(u*23+v*6)*(1-body*.5)+.01*sin(v*17+u*5)
   if(cut){
    // One quilt over both pillows. The outer folds fall clear of their
    // elbows and the foot is tucked down behind their boots.
    const r=cut===1?abs(x):cut===2?abs(x-.27):cut===3?abs(x+.27):abs(abs(x)-.27)
    const spread=exp(-((r/(.375-.075*v))**6))
    const edge=max(0,abs(u)-.42)*1.35+max(0,v-.95)*2.8
    return [x+.006*sin(v*21+u*7),.076+spread*(.27*leg+.07*exp(-(((v-.87)/.08)**2)))+fold-edge,v*L]
   }
   return [x+.012*sin(v*21+u*7),.04+body*.29*leg*(1-max(0,v-.95)*9)+toe+fold-side,v*L]
  },tone=(i,j)=>{const a=[0,0,0,1,1,0,2,0][i%8],b=[0,0,0,0,1,1,0,2,0,0][j%10];return dye[a||b]}
  const id=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const p=at(i,j),a=at(min(nx,i+1),j),b=at(max(0,i-1),j),c=at(i,min(nz,j+1)),d=at(i,max(0,j-1)),u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],n=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]],l=hypot(...n)||1
   id.push(m.vertex('canvas',tone(i,j),p,n.map(o=>o/l),i*.06,j*.06,.72+.3*min(1,p[1]*3.4)))
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;m.link('canvas',id[a],id[a+nx+1],id[a+1]);m.link('canvas',id[a+1],id[a+nx+1],id[a+nx+2])}
  const o=m.finish(holdPalette());o.name='Blanket';return o
 }
 // True when they have been put somewhere they can be seen.
 function bed(scene,w,q,b,folk,time,eye){
  const beds=pillows[b.kind],mates=folk.filter(o=>o.h===b.id).sort((a,b)=>a.id-b.id),i=mates.indexOf(q),custom=i>=0&&b.bays&&mattress(b,i),spot=custom?.spot||beds?.[i]
  if(custom)b=custom
  if(!spot||!custom&&i>1&&!(b.level>=i-1)||hypot(b.x-eye.x,b.z-eye.z)>30)return false
  w.tall??=w.who.size;w.who.size=w.tall*.94
  const long=custom?1.55:1.7,a=(b.r&3)*PI/2,[x,z]=out(b,spot[0]+.2,spot[1]),[fx,fz]=out(b,spot[0]+.2+long,spot[1]),y=b.y+spot[2]
  // Heads to the pillow: feet are where a body is drawn from.
  if(custom){w.who.size=min(.89,w.tall*.92);w.who.ox=w.who.oz=0}
  w.who.flat=true;w.who.put(fx,y+.12,fz,Math.atan2(x-fx,z-fz),'idle',time,null);w.seen=true;w.x=fx;w.y=y;w.z=fz
  let cut=0
  if(custom){
   if(b.kind==='cot')cut=1
   else{
    const other=spot[1]<0?mates[i+1]:mates[i-1],both=other?.a==='sleep'&&other.in===q.in
    if(both&&spot[1]>0)return true
    cut=both?4:spot[1]<0?2:3
   }
  }
  let c=covers.get(q.id)
  if(c&&c.cut!==cut){c.removeFromParent();c.traverse(o=>o.geometry?.dispose());c=null}
  if(!c){c=blanket(q,cut);c.cut=cut;covers.set(q.id,c);scene.add(c)}
  const [cx,cz]=out(b,spot[0]+(custom?.49:.54),custom?0:spot[1]);c.position.set(cx,y+.03,cz);c.rotation.y=a+PI/2;c.scale.y=1+.05*sin(time*1.15+q.id);busy.add(q.id);return true
 }
 function drink(w,q,b,folk,time,eye){
  if(hypot(b.x-eye.x,b.z-eye.z)>34)return false
  const all=folk.filter(o=>o.a==='sleep'&&o.in===b.id).sort((a,b)=>a.id-b.id),i=all.indexOf(q),s=stools[i];if(!s)return false
  const [x,z]=out(b,s[0],s[1]);w.who.put(x,b.y,z,s[2]+(b.r&3)*PI/2,'sit',time,null);w.seen=true;w.x=x;w.y=b.y;w.z=z;return true
 }
 return {doorways,bed,drink,start(){busy.clear()},sweep(){for(const [id,c] of covers)if(!busy.has(id)){c.removeFromParent();c.traverse(o=>o.geometry?.dispose());covers.delete(id)}},
  drop(builds){for(const b of builds||[]){const d=doors.get(b.id);if(d){d.root.removeFromParent();doors.delete(b.id)}}}}
}
