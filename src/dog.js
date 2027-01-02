import {markings} from './webgpu/livingBatches.js'
import {uniform,vec3,mix,smoothstep as ramp,varying,positionGeometry} from 'three/tsl'
import * as T from 'three'
import book from './wildCast.js'
import {coatOf,beast,another,makeBeast,manners} from './beasts.js'
// A dog. Somewhere back along the line there was a wolf, and it is still in
// there: the same bones and the same fur, with a shorter nose, ears that have
// given up, a tail that never has, and a coat of its own.
const {sin,cos,min,max,abs,exp,PI}=Math
const soft=(v,a,b)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
book.dog=book.cur=book.wolf
// The wolf was caught looking over its shoulder, so the head is set straight
// first. Then the nose comes back, the ruff goes down, and the ears fold over.
const turned=.4636,brush=Object.keys(book.wolf.joints).indexOf('tail0')
// Below the knee the brush and hock overlap in profile. Follow
// connected triangles from the tip, joining twins along the UV seams.
function tailTip(g){
 const p=g.attributes.position,ix=g.index.array,twins=new Map(),part=new Int32Array(p.count).fill(-1)
 let end=-1
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(y>=.37||x>.04||z<.41)continue
  const key=Math.round(x*10000)*1e8+Math.round(y*10000)*1e4+Math.round(z*10000)
  part[i]=twins.get(key)??i
  twins.set(key,i)
  if(end<0||z>p.getZ(end))end=i
 }
 const root=i=>{while(part[i]!==i)i=part[i];return i}
 for(let j=0;j<ix.length;j+=3){
  let first=-1
  for(let i=j;i<j+3;i++){
   const k=ix[i]
   if(part[k]<0)continue
   if(first<0)first=root(k)
   else part[root(k)]=first
  }
 }
 const tip=end<0?-1:root(end)
 return i=>part[i]>=0&&root(i)===tip
}
function breed(src,flop){
 const g=new T.BufferGeometry();for(const [k,a] of Object.entries(src.attributes))g.setAttribute(k,a);g.setIndex(src.index)
 const tail=tailTip(src)
 const joints=src.attributes.skinIndex.clone(),weights=src.attributes.skinWeight.clone()
 g.setAttribute('skinIndex',joints);g.setAttribute('skinWeight',weights)
 const from=src.attributes.position,was=src.attributes.normal,n=from.count,p=new Float32Array(n*3),N=new Float32Array(n*3),folded=new Float32Array(n)
 for(let i=0;i<n;i++){
  let x=from.getX(i),y=from.getY(i),z=from.getZ(i)
  const w=soft(-z,.26,.42)*soft(y,.58,.7),f=turned*w,c=cos(f),q=sin(f),Z=z+.36,X=x;x=X*c-Z*q-.0246*w;z=X*q+Z*c-.36
  const nx=was.getX(i),nz=was.getZ(i);N[i*3]=nx*c-nz*q;N[i*3+1]=was.getY(i);N[i*3+2]=nx*q+nz*c
  const head=soft(-z,.4,.48)*soft(y,.62,.7),s=Math.sign(x)||1
  // Taper from the shoulder into a lighter foreleg. Keep the paw
  // under the same joint so the foot still plants on the ground.
  const body=1-head,leg=soft(.56-y,0,.22)*soft(y,.045,.15)
  const axis=s*(z>0?.117:.087)
  x-=body*(.09*x*(1-leg)+.19*(x-axis)*leg)
  y+=.017*body*soft(y,.23,.35)*(1-soft(y,.4,.49))*(1-soft(abs(z-.08),.05,.24))
  const ruff=soft(-z,.12,.24)*(1-soft(-z,.38,.46))*soft(y,.4,.6);x*=1-.23*ruff;if(y<.62)y+=.05*ruff*soft(.62-y,0,.16)
  const muzzle=soft(-z,.55,.65)*head;z+=.024*muzzle;x*=1+.27*muzzle
  const ear=soft(abs(x),.036,.056)*soft(y,.876,.9)*soft(-z,.41,.445)
  if(ear>0){
   const t=max(0,min(1,(y-.882)/.066));folded[i]=ear
   if(flop){x+=s*ear*(.05*soft(t,0,.42)+.012*t);y=y*(1-ear)+ear*(.893+.008*sin(PI*min(1,t*2))-.108*soft(t,.24,1));z-=.022*ear*t}
   else{y+=.02*ear*t;x+=s*.006*ear*t}
  }
  // The hanging brush touches one hock on the scan. Free the
  // tip from the ankle before lifting the tail to wag it.
  if(tail(i)){
   const u=soft(y,.312,.467)
   joints.setXYZW(i,brush,brush+1,0,0);weights.setXYZW(i,u,1-u,0,0)
  }
  if(joints.getX(i)===brush||joints.getX(i)===brush+1){
   const k=(.62-y)/.56,slim=soft(k,0,.45)
   x-=(x+.026+.084*k)*.54*slim
   z-=(z-.447-.145*k)*.57*slim
   y+=.061*k
  }
  p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z
 }
 g.setAttribute('position',new T.BufferAttribute(p,3));g.boundingSphere=src.boundingSphere
 // Folded ears have turned over, and the light has to know.
 const fresh=new T.BufferGeometry();fresh.setAttribute('position',g.attributes.position);fresh.setIndex(src.index);fresh.computeVertexNormals()
 for(let i=0;i<n;i++)if(folded[i]&&flop)for(let j=0;j<3;j++)N[i*3+j]=N[i*3+j]*(1-folded[i])+fresh.attributes.normal.array[i*3+j]*folded[i]
 g.setAttribute('normal',new T.BufferAttribute(N,3))
 return g
}
// How thick the neck is where a collar goes: middle, half the width, half the depth.
const slope=.62,site=[0,.668,-.3]
function measure(g){
 const p=g.attributes.position,c=cos(slope),s=sin(slope);let w=0,lo=1,hi=-1
 for(let i=0;i<p.count;i++){const y=p.getY(i)-site[1],z=p.getZ(i)-site[2],along=y*s-z*c,up=y*c+z*s;if(abs(along)>.014||abs(up)>.2||p.getY(i)<.5)continue;w=max(w,abs(p.getX(i)));lo=min(lo,up);hi=max(hi,up)}
 return {w,mid:(lo+hi)/2,r:(hi-lo)/2}
}
const bred=new Map()
function kennel(flop){
 const kind=flop?'dog':'cur';let p=bred.get(kind);if(p)return p
 const wolf=beast('wolf');p={ready:false,waiting:[],levels:wolf.levels,material:wolf.material};bred.set(kind,p)
 const make=()=>{p.levels=wolf.levels.map(g=>breed(g,flop));p.neck=measure(p.levels[0]);p.ready=true;for(const f of p.waiting.splice(0))f()};if(wolf.ready)make();else wolf.waiting.push(make)
 return p
}
// A coat: the main colour, the white of it and where that is, and a third for the points.
function fibre(hex){
 const c=new T.Color(hex),grey=c.r*.3+c.g*.56+c.b*.14
 return c.lerp(new T.Color().setRGB(grey,grey,grey),.36)
}
export function dogCoat(c){
 const source=coatOf('wolf'),m=another({material:source}),base=uniform(fibre(c.coat)),white=uniform(new T.Color(c.white??0xf0e9dc)),points=uniform(fibre(c.points??c.coat))
 const k=uniform(new T.Vector4(c.chest??.6,c.socks??.6,c.patch??0,c.seed??1)),f=uniform(new T.Vector3(c.face??.5,c.tip??1,c.saddle??0))
 m.name='Dog · '+c.name;m.map=source.map;m.normalMap=source.normalMap;m.normalScale.set(.33,-.33)
 const noise=p=>{
  const a=p.x.mul(17).add(k.w.mul(3.1),p.z.mul(9).add(k.w).sin()).sin()
  const b=p.z.mul(13).add(k.w.mul(1.7),p.y.mul(11).sin()).sin()
  return a.mul(b,.5).add(p.y.mul(15).add(p.z.mul(7),k.w.mul(5)).sin().mul(.25))
 }
 m.kw={key:'dog',markings:markings(base,white,points,k,f),colour:({colour})=>{
  const p=varying(positionGeometry),x=p.x.abs(),y=p.y,z=p.z.negate(),lum=colour.dot(vec3(.3,.55,.15))
  const fur=lum.div(.16).clamp(.02,4).sqrt(),wob=noise(p).mul(.045),head=ramp(.4,.48,z).mul(ramp(.62,.7,y))
  const chest=ramp(.1,.24,z.add(wob)).mul(ramp(.6,.72,y.add(wob.mul(2)).sub(z.sub(.3).max(0).mul(.35))).oneMinus(),ramp(.055,.115,x.add(wob)).oneMinus())
  const sock=ramp(k.y.mul(.16).add(.1),k.y.mul(.18).add(.13),y.add(wob)).oneMinus()
  const blaze=head.mul(ramp(.01,.024,x.add(wob.mul(.3))).oneMinus().mul(ramp(.7,.76,y)).max(ramp(.552,.59,z).mul(ramp(.8,.83,y).oneMinus())))
  const tip=ramp(.55,.62,p.z).mul(ramp(.36,.46,y).oneMinus())
  const patch=ramp(k.z.oneMinus(),k.z.oneMinus().add(.06),noise(p.mul(1.35).add(k.w)).mul(.9).add(.5))
  const mark=chest.mul(k.x).max(k.y.greaterThanEqual(.05).select(sock,0)).max(blaze.mul(f.x)).max(tip.mul(f.y)).max(k.z.greaterThanEqual(.01).select(patch,0)).saturate()
  const ear=ramp(.066,.08,x).mul(head,ramp(.79,.82,y)),saddle=f.z.mul(ramp(.52,.6,y.add(wob)),head.mul(.75).oneMinus()).max(ear.mul(.85))
  const mantle=ramp(.39,.67,y.add(wob)).mul(head.oneMinus()).max(ear)
  const tone=mix(mix(base,points,saddle.saturate()).mul(mix(1.08,.61,mantle)),white,mark.mul(ear.oneMinus()))
  // Keep the lie of the fur, and the wet black of the nose and eyes.
  const hair=p.z.mul(46).add(p.x.mul(170).add(y.mul(150)).sin().mul(1.6),p.x.sub(y).mul(310).sin().mul(1.1)).sin()
  const dark=ramp(.028,.012,lum).mul(head,ramp(.46,.52,z))
  return mix(tone.mul(mix(.62,1.11,ramp(.35,1.5,fur)),hair.mul(.07,head.oneMinus()).add(1)),vec3(.012,.01,.01),dark)
 }}
 return m
}
const leather=new T.MeshStandardMaterial({name:'Dog · collar',roughness:.7}),brass=new T.MeshStandardMaterial({name:'Dog · tag',color:0xc79a45,roughness:.35,metalness:.8}),dyes=new Map()
const ball=new T.SphereGeometry(1,14,10),wet=new T.MeshStandardMaterial({name:'Dog · eye',vertexColors:true,roughness:.12})
const iris=[],eye=ball.attributes.position
for(let i=0;i<eye.count;i++){
 const y=eye.getY(i),z=eye.getZ(i)
 const tint=y>.21&&y<.54&&z<-.87?0xb6a389:z<-.78||y>.25?0x140f0d:0x613b19
 new T.Color(tint).toArray(iris,i*3)
}
ball.setAttribute('color',new T.Float32BufferAttribute(iris,3))
const strap=c=>{let m=dyes.get(c);if(!m){m=leather.clone();m.color.set(c);dyes.set(c,m)}return m}
export function timberHound(size){
 return makeDog({name:'Timber-hound',coat:'#a96433',points:'#241e1c',saddle:1,chest:.78,socks:.27,face:.22,tip:.3,collar:'#a32923',seed:4,size})
}
export function makeDog(c){
 const flop=c.ears!=='up',p=kennel(flop),b=makeBeast('wolf',{scale:(c.size||1)*.74,seed:c.seed||0,pace:manners.dog}),{bones,mesh,group}=b,material=dogCoat(c)
 mesh.material=material;group.name='Dog · '+c.name
 const ring=new T.Mesh(new T.TorusGeometry(1,.062,7,30),strap(c.collar??0x9a2f26)),tag=new T.Mesh(new T.CylinderGeometry(.018,.018,.004,12),brass),band=new T.Group(),J=book.wolf.joints
 band.position.set(0,site[1]-J.neck[2],site[2]-J.neck[3]);band.rotation.x=slope-PI/2+PI/2;ring.castShadow=true;band.add(ring,tag);bones.neck.add(band)
 const fit=()=>{const {w,mid,r}=p.neck;ring.position.y=mid;ring.scale.set(w*.95,r*.95,.2);tag.position.set(0,mid-r-.012,-.014)};if(p.ready)fit();else p.waiting.push(fit)
 const eyes=[1,-1].map(f=>{const m=new T.Mesh(ball,wet);m.position.set(f*.0395-.013,.797-.002*f-J.head[2],-.562+.004*f-J.head[3]);m.rotation.y=-.47*f;m.scale.set(.013,.0095,.0085);bones.head.add(m);return m})
 const mood={sit:0,lie:0,doze:0,joy:0,lean:0,bow:0},ease=(k,to,r,dt)=>mood[k]+=((to||0)-mood[k])*(1-exp(-dt*r)),update=b.update
 let wag=0
 const lean_=()=>max(mood.lean,mood.lie*(mood.doze||0)),blink=t=>((t+(c.seed||0)*3.7)%4.3)<.13?1:0
 return {group,bones,mesh,mood,
  dispose(){ring.geometry.dispose();tag.geometry.dispose();material.dispose();b.dispose()},
  // want: sit, lie, joy (0..1), lean (into a hand), graze, look, up
  update(t,dt,speed=0,want={},d=0){
   const posed=update(t,dt,speed,{graze:want.graze,look:want.look,up:want.up,flinch:want.flinch,fall:want.fall,part:want.part,side:want.side,alert:want.alert,move:want.move,wind:want.wind,swing:want.swing,run:want.run},d)
   mesh.geometry=p.levels[d<9?0:d<34?1:2];mesh.visible=p.ready&&beast('wolf').ready;band.visible=mesh.visible&&d<40;for(const e of eyes){e.visible=mesh.visible&&d<18;e.scale.y=.0095*(1-.85*max(lean_(),blink(t)))}
   if(posed===false)return
   ease('sit',want.sit,4,dt);ease('lie',want.lie,2.6,dt);ease('doze',want.doze,3,dt);ease('joy',want.joy,3.4,dt);ease('lean',want.lean,4,dt);ease('bow',want.bow,6,dt)
   const {sit,lie,joy,lean}=mood,down=max(sit*(1-lie),0),flat=lie,B=bones,reach=.646
   // Over the back while there is anything to be pleased about.
   wag+=dt*(3.2+joy*12)
   const up=(1-(want.fall||0))*(1-flat)*(.41+.59*joy)*(1-.25*down),swing=(.12+.46*joy)*sin(wag)*(1-.5*flat)
   B.tail0.rotation.set(-1.52*up,swing*(1-up*.3),swing*.9*up,'YXZ');B.tail1.rotation.set(-.83*up,swing*.7,swing*.5*up)
   B.hips.rotation.y+=.05*sin(wag)*joy*(1-flat);B.hips.rotation.z+=.035*sin(wag)*joy*(1-flat)
   if(down>.01){
    B.hips.position.y-=.335*down;B.hips.position.z+=.02*down;B.hips.rotation.x+=.70*down;B.chest.rotation.x+=.05*down
    for(const s of [1,-1]){
     B['bu'+s].rotation.x+=.86*down;B['bu'+s].rotation.z+=s*.16*down;B['bl'+s].rotation.x-=1.12*down;B['bf'+s].rotation.x+=1.02*down*.4
     B['fu'+s].rotation.x-=.62*down;B['fl'+s].rotation.x-=.1*down;B['ff'+s].rotation.x-=.02*down
    }
    B.neck.rotation.x-=.36*down;B.head.rotation.x-=.24*down
   }
   if(flat>.01){
    // Fold the hocks, set the wrists down in front of the muzzle
    // and curl the brush sideways so the tip clears the ground.
    B.hips.position.y-=.342*flat
    B.tail0.rotation.x-=.51*flat;B.tail0.rotation.y+=.5*flat;B.tail0.rotation.z+=.14*flat
    B.tail1.rotation.x-=.44*flat;B.tail1.rotation.y+=.94*flat
    for(const s of [1,-1]){
     B['bu'+s].rotation.x+=1.2*flat;B['bu'+s].rotation.z+=s*.34*flat;B['bl'+s].rotation.x-=1.8*flat;B['bf'+s].rotation.x+=1.04*flat
     B['fu'+s].rotation.x+=1.57*flat;B['fl'+s].rotation.x-=.38*flat;B['ff'+s].rotation.x-=.32*flat
    }
    B.neck.rotation.x-=.87*flat;B.head.rotation.x+=.38*flat
   }
   if(mood.bow>.01){const k=mood.bow;B.hips.rotation.x-=.42*k;B.hips.position.y-=.02*k;for(const s of [1,-1]){B['fu'+s].rotation.x+=.95*k;B['fl'+s].rotation.x-=.35*k;B['bu'+s].rotation.x+=.42*k}B.neck.rotation.x+=.5*k}
   if(lean>.01){B.head.rotation.z+=(.24+.05*sin(t*3.1))*lean;B.head.rotation.x+=.12*lean;B.neck.rotation.z+=.1*lean}
   if(want.dig){
    const paw=sin(t*17)
    B.chest.rotation.x-=.12;B.head.rotation.x+=.09*paw
    for(const s of [1,-1]){
     B['fu'+s].rotation.x+=.57*paw*s
     B['fl'+s].rotation.x+=.54*max(0,cos(t*17)*s)
    }
   }
   if(joy>.3)B.head.rotation.x+=.02*sin(t*11)*joy
  }
 }
}
