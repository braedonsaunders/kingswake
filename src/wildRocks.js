import {snowOn} from './seasonView.js'
import * as T from 'three'
import {mergeVertices,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {seeded} from '../shared/rules.js'
import {granite} from './wildStone.js'
import {rockPlanes} from '../shared/rockPlanes.js'

const vec = (x,y,z) => new T.Vector3(x,y,z)

// A slab has split down the middle. The two sides still fit at the
// foot, but one has settled lower, exposing a dark face in the gap.
function splitBlock(k){
 const faces=[],r=seeded(510+k)
 const tri=(a,b,c,side)=>faces.push(side>0?[a,b,c]:[a,c,b])
 const seam=[-.31,.23,.04][k]
 for(const side of [-1,1]){
  const top=side===1?.89-.16*k:.64+.145*k
  const reach=.58+.25*r(),angle=.32*r()-.16
  const rim=[[0,-.78],[0,.81],[.53,.88],[.89,.55],[.97,-.43],[.6,-.89]]
  let last
  for(const [y,scale] of [[-1,.79],[.19,1],[.67,.88],[1,reach]]){
   const row=rim.map(([u,v],i)=>{
    const gap=i<2?.014+.011*y+.025*r():0
    const z=v*scale+.18*(r()-.5)+.17*y*side
    const x=seam+(side-seam)*u*(scale+.18*(r()-.5))+side*gap-y*.093+.099*z
    const h=y*top+angle*z+(r()-.5)*(y===1?.07:.19)-.145*u*u
    return [x,h,z,(u===0&&y<1?.39:1)*(y<0?.45:.94+.1*r())]
   })
   const centre=[seam*.5+side*.37,y*top,0,1]
   for(let i=0;i<row.length;i++){
    const j=(i+1)%row.length
    if(last){
     tri(last[i],last[j],row[i],side)
     tri(row[i],last[j],row[j],side)
    }
    if(y===1||y===-1)tri(centre,row[i],row[j],side*y)
   }
   last=row
  }
 }
 // Wear a narrow bevel around the split and the exposed rim. Both
 // faces share the same nick, even when it cuts deep into the corner.
 const corners=new Map(),pos=[],col=[]
 for(const f of faces)for(let i=0;i<3;i++){
  const a=f[i],b=f[(i+1)%3],c=f[(i+2)%3]
  if(!corners.has(a))corners.set(a,new Map())
  corners.get(a).set(b,{opposite:c})
 }
 const worn=new Map()
 for(const [a,around] of corners){
  const ring=[...around.keys()]
  worn.set(a,a.map((x,i)=>x*.76+.24*ring.reduce((s,q)=>s+q[i],0)/ring.length))
  for(const [b,e] of around){
   if(e.p)continue
   const other=corners.get(b).get(a),c=e.opposite,d=other.opposite
   const nick=Math.min(a[1],b[1])>.1&&r()<.14
   const t=nick?.21:.083
   const p=a.map((x,i)=>(x+b[i])*(.5-t)+(c[i]+d[i])*t)
   if(nick){
    p[1]-=.058
    p[3]*=.69
    p[4]=1
   }
   e.p=other.p=p
  }
 }
 const edge=(a,b)=>corners.get(a).get(b).p
 const face=(...points)=>{
  for(const p of points){
   pos.push(p[0],p[1],p[2])
   // Grey-green lichen takes hold in old chips.
   const v=p[3]
   col.push(p[4]?v*.84:v,v,p[4]?v*.73:v)
  }
 }
 for(const [a,b,c] of faces){
  const ab=edge(a,b),bc=edge(b,c),ca=edge(c,a)
  face(worn.get(a),ab,ca)
  face(worn.get(b),bc,ab)
  face(worn.get(c),ca,bc)
  face(ab,bc,ca)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 return toCreasedNormals(g,1.32)
}

export function bankBlocks(group,mat){
 const matrix=new T.Matrix4()
 const blocks=[0,1,2].map(i=>group('Split shore granite',splitBlock(i),mat,144,true))
 const [bed,a,b]=rockPlanes()
 return (x,y,z,w,h,d,angle,form,light=1)=>{
  // The break follows one of the two upright sets. Shear the top
  // along the bedding, even when the block is wider than it is tall.
  const p=Math.sin(angle*13)>0?a:b
  const s=(Math.cos(angle*7)>0?1:-1)/Math.hypot(p.x,p.z)
  const u=p.x*s,v=p.z*s
  const dx=-(bed.x*u+bed.z*v)/bed.y,dz=(bed.x*v-bed.z*u)/bed.y
  matrix.set(u*w,0,-v*d,x,dx*w,h,dz*d,y,v*w,0,u*d,z,0,0,0,1)
  blocks[form](matrix,light)
 }
}

// Intersect inclined planes around a core. Keeping their edges sharp gives
// the boulders actual chipped silhouettes even in shadow and in the water.
export function block(seed, large=false, faces=10) {
  const rand = seeded(seed)
  const positions=[], normals=[], colors=[]
  function crystal(x,y,z,w,h,d,count) {
    const planes = []
    const cut = (a,b,c,r) => planes.push({n:vec(a,b,c).normalize(), r, points:[]})
    for(const sign of [-1,1]){
      cut(sign,.31*rand()-.16,.3*rand()-.15,.9)
      cut(.36*rand()-.18,sign,.34*rand()-.17,.93)
      cut(.29*rand()-.15,.33*rand()-.16,sign,.92)
    }
    for(let k=0;k<count;k++){
      const a=k*2.399+rand()*.62
      cut(Math.cos(a),rand()*2.9-1.32,Math.sin(a),.84+rand()*.31)
    }
    // A vertex belongs to three faces and lies inside all the other planes.
    for(let i=0;i<planes.length;i++) for(let j=0;j<i;j++) for(let k=0;k<j;k++){
      const a=planes[i], b=planes[j], c=planes[k]
      const q=vec().crossVectors(b.n,c.n), det=a.n.dot(q)
      if(Math.abs(det)<1e-5)continue
      q.multiplyScalar(a.r).addScaledVector(vec().crossVectors(c.n,a.n),b.r)
        .addScaledVector(vec().crossVectors(a.n,b.n),c.r).divideScalar(det)
      if(planes.some(f=>f.n.dot(q)>f.r+1e-5))continue
      a.points.push(q);b.points.push(q);c.points.push(q)
    }
    for(const {points,n} of planes){
      if(points.length<3)continue
      const center=points.reduce((p,q)=>p.add(q),vec()).divideScalar(points.length)
      const u=points[0].clone().sub(center).normalize()
      const v=vec().crossVectors(n,u)
      const angle=p=>Math.atan2(p.dot(v)-center.dot(v),p.dot(u)-center.dot(u))
      points.sort((a,b)=>angle(a)-angle(b))
      const normal=vec(n.x/w,n.y/h,n.z/d).normalize()
      const value=.87+.22*rand()
      for(let i=2;i<points.length;i++) for(const q of [points[0],points[i-1],points[i]]){
        const height=y+q.y*h
        positions.push(x+q.x*w,height,z+q.z*d)
        const light = value * T.MathUtils.lerp(.32,1,T.MathUtils.smoothstep(height,-.21,.39))
        colors.push(light,light,light)
        const m=normal.clone().lerp(q,.32).normalize()
        normals.push(m.x,m.y,m.z)
      }
    }
  }
  if(large) {
    crystal(-.11,.29,.04,.69,.84,.74,35)
    crystal(.46,.14,-.1,.46,.59,.62,20)
    crystal(-.24,.02,-.54,.52,.52,.37,18)
    crystal(-.57,.02,.31,.33,.46,.42,14)
  } else crystal(0,0,0,1,1,1,faces)
  const g=new T.BufferGeometry()
  for(const [k,v] of [['position',positions],['normal',normals],['color',colors]]){
    g.setAttribute(k,new T.Float32BufferAttribute(v,3))
  }
  return g
}

// What the ice left behind. A rock that broke along its joints, lost a corner or
// two, was rolled under a glacier and has stood in the weather ever since: flat
// sides, stepped corners, and not one sharp edge. Every direction from the heart
// has one surface, so the same stone can be had fine or coarse.
const shapes=new Map()
function shape(seed,large){
 const key=seed+(large?'L':'');if(shapes.has(key))return shapes.get(key)
 const rand=seeded(seed*31+7),span=(a,b)=>a+(b-a)*rand(),parts=[]
 const unit=(x,y,z)=>{const l=Math.hypot(x,y,z);return [x/l,y/l,z/l]}
 function crystal(cx,cy,cz,w,h,d,count){
  const planes=[],cut=(x,y,z,r)=>{const n=unit(x,y,z);planes.push(n[0]/w,n[1]/h,n[2]/d,r+n[0]*cx/w+n[1]*cy/h+n[2]*cz/d)}
  for(const f of [-1,1]){cut(f,span(-.16,.16),span(-.16,.16),span(.84,.97));cut(span(-.2,.2),f,span(-.2,.2),span(.86,.97));cut(span(-.16,.16),span(-.16,.16),f,span(.84,.97))}
  for(let k=0;k<count;k++){const a=k*2.399+rand()*.8;cut(Math.cos(a),span(-.7,1.15),Math.sin(a),span(.9,1.16))}
  parts.push(planes)
 }
 if(large){crystal(-.11,.2,.04,.72,.8,.76,9);crystal(.44,.06,-.1,.5,.6,.64,8);crystal(-.24,-.02,-.48,.56,.54,.42,7);crystal(-.5,0,.31,.42,.48,.46,7)}
 else crystal(0,0,0,1,1,1,9)
 // Joints run in sets, square to each other, and a corner comes away between two.
 const turn=rand()*3.14,c=Math.cos(turn),q=Math.sin(turn),tip=span(-.16,.16),A=unit(c,tip,q),B=unit(-q,span(-.1,.1),c),U=unit(-tip*c,1,-tip*q),corners=[]
 const by=(n,f)=>n.map(v=>v*f),sets=[[A,U],[B,U],[A,B]]
 for(let k=0,n=large?4:3;k<n;k++){const [a,b]=sets[(k+(seed%3))%3],f=rand()<.5?-1:1,g=b===U?1:rand()<.5?-1:1;corners.push([...by(a,f),span(.42,.74),...by(b,g),b===U?span(.42,.7):span(.4,.72)])}
 const waves=Array.from({length:14},(_,i)=>{const k=i<5?span(2,3.6):i<10?span(5,8):span(11,16),n=unit(rand()-.5,rand()-.5,rand()-.5);return [n[0]*k,n[1]*k,n[2]*k,rand()*6.28,i<5?.021:i<10?.0085:.0038]})
 const cracks=[0,1].map(()=>{const n=rand()<.5?A:B;return [...n,span(-.35,.35),span(.05,.09)]})
 // How far the raw break lies from the heart.
 function raw(x,y,z){
  let far=0
  for(const p of parts){
   let lo=0,hi=9;for(let i=0;i<p.length;i+=4){const k=p[i]*x+p[i+1]*y+p[i+2]*z,r=p[i+3];if(k>1e-6)hi=Math.min(hi,r/k);else if(r<0){if(k>-1e-6){hi=-1;break}lo=Math.max(lo,r/k)}}
   if(hi>lo&&hi>far)far=hi
  }
  for(const o of corners){const a=o[0]*x+o[1]*y+o[2]*z,b=o[4]*x+o[5]*y+o[6]*z;if(a>.02&&b>.02)far=Math.min(far,Math.max(o[3]/a,o[7]/b))}
  return far
 }
 const ring=[[0,0,2]];for(let i=0;i<5;i++)ring.push([Math.cos(i*1.2566),Math.sin(i*1.2566),1]);for(let i=0;i<7;i++)ring.push([1.9*Math.cos(i*.8976+.4),1.9*Math.sin(i*.8976+.4),.42])
 // Weather takes the edges first.
 function R(x,y,z){
  const l=Math.hypot(x,z)||1,ax=l<1e-6?1:-z/l,az=l<1e-6?0:x/l,bx=y*az,by_=z*ax-x*az,bz=-y*ax,e=.056;let sum=0,all=0
  for(const [u,v,w] of ring){let X=x+e*(u*ax+v*bx),Y=y+e*v*by_,Z=z+e*(u*az+v*bz);const m=1/Math.hypot(X,Y,Z);sum+=w*raw(X*m,Y*m,Z*m);all+=w}
  let r=sum/all;const X=x*r,Y=y*r,Z=z*r;let n=0;for(const [i,j,k,o,a] of waves)n+=a*Math.sin(i*X+j*Y+k*Z+o)
  for(const [i,j,k,o,w] of cracks){const t=(i*X+j*Y+k*Z-o+n*1.6)/w;n-=.03*Math.exp(-t*t)}
  return r*(1+n)
 }
 shapes.set(key,R);return R
}
// What shows on the outside of a rock with something in it: garnets standing out of
// the gneiss, plates of brassy ore, or the pale flat lenses of talc.
export function studs(kind,seed,large=false){
 const R=shape(seed,large),rand=seeded(seed*17+kind.length),span=(a,b)=>a+(b-a)*rand()
 const o={
  garnet:{n:12,each:11,wide:.18,r:[.019,.065],flat:.84,sink:.42,tones:[0x851e2f,0x531822,0xa22b31]},
  nickel:{n:12,each:19,vein:.74,wide:.058,r:[.012,.05],flat:.58,sink:.4,tones:[0xbe904f,0x976738,0xd9bc79]},
  soapstone:{n:7,each:46,vein:1.5,wide:.026,r:[.021,.058],flat:.4,sink:.4,tones:[0xb9c8b7,0x94aa9e,0xd4ddd4]}
 }[kind]
 // A single buffer per rock form. Follow the weathered surface, darken
 // the roots and vary each facet, without building a mesh per fleck.
 const model=kind==='garnet'?new T.DodecahedronGeometry(1):new T.IcosahedronGeometry(1)
 const source=model.attributes.position,count=o.n*o.each*source.count
 const positions=new Float32Array(count*3),colors=new Float32Array(count*3)
 const Z=vec(0,0,1),turn=new T.Quaternion(),spin=new T.Quaternion(),point=vec(),c=new T.Color()
 let at=0
 for(let i=0;i<o.n;i++){
  const a=i*2.39996+rand()*.7,up=span(.05,.95),flat=Math.sqrt(1-up*up),X=[Math.cos(a)*flat,up,Math.sin(a)*flat]
  const lean=span(-1.2,1.2),bend=span(2,5)
  for(let k=0;k<o.each;k++){
   const t=(k/o.each-.5)*(o.vein||0),w=.09*Math.sin(t*bend+i)
   const d=vec(X[0]-Math.sin(a+lean)*t+span(-1,1)*o.wide,X[1]+Math.sin(lean)*t*.7+w+span(-1,1)*o.wide,X[2]+Math.cos(a+lean)*t+span(-1,1)*o.wide).normalize()
   const r=span(...o.r)*(o.vein?1-1.1*Math.abs(k/o.each-.5):1-.5*k/o.each)
   const l=R(d.x,d.y,d.z)-r*o.flat*o.sink,aspect=span(.55,1),shear=span(-.4,.4)
   turn.setFromUnitVectors(Z,d).multiply(spin.setFromAxisAngle(Z,rand()*6))
   c.set(o.tones[(i+k)%3])
   let light=1
   for(let j=0;j<source.count;j++){
    point.fromBufferAttribute(source,j)
    if(j%3===0)light=span(.69,1.18)
    const shade=light*(.68+.42*point.z)
    point.set(r*(point.x+point.y*shear),point.y*r*aspect,point.z*r*o.flat)
    point.applyQuaternion(turn).addScaledVector(d,l).toArray(positions,at)
    colors[at++]=c.r*shade;colors[at++]=c.g*shade;colors[at++]=c.b*shade
   }
  }
 }
 model.dispose()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(positions,3))
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
export const studStuff={garnet:{roughness:.16,metalness:.1},nickel:{roughness:.38,metalness:.55},soapstone:{roughness:.42,metalness:0}}
// How the rock itself is coloured by it.
export const seamTint={garnet:[1.1,1.02,1.02],nickel:[1.62,.88,.5],soapstone:[.92,1.42,1.12]}
export function weathered(seed,large=false,detail=6){
 const base=new T.IcosahedronGeometry(1,detail);base.deleteAttribute('normal');base.deleteAttribute('uv')
 const g=mergeVertices(base,1e-4),p=g.attributes.position,R=shape(seed,large),N=new Float32Array(p.count*3),C=new Float32Array(p.count*3),e=.034
 base.dispose()
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=1/Math.hypot(x,y,z);x*=l;y*=l;z*=l
  const flat=Math.hypot(x,z),ax=flat<1e-6?1:-z/flat,az=flat<1e-6?0:x/flat,bx=y*az,by=z*ax-x*az,bz=-y*ax,r=R(x,y,z)
  const at=(u,v)=>{const X=x+u*ax+v*bx,Y=y+v*by,Z=z+u*az+v*bz,m=1/Math.hypot(X,Y,Z),k=R(X*m,Y*m,Z*m)*m;return [X*k,Y*k,Z*k,k/m]}
  const a=at(e,0),b=at(-e,0),c=at(0,e),d=at(0,-e),ux=a[0]-b[0],uy=a[1]-b[1],uz=a[2]-b[2],vx=c[0]-d[0],vy=c[1]-d[1],vz=c[2]-d[2]
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,m=1/(Math.hypot(nx,ny,nz)||1);if(nx*x+ny*y+nz*z<0)m=-m;N.set([nx*m,ny*m,nz*m],3*i)
  p.setXYZ(i,x*r,y*r,z*r)
  // Dirt lies in the hollows; the arrises are rubbed pale.
  const hollow=(a[3]+b[3]+c[3]+d[3])/4-r,light=T.MathUtils.clamp(1-hollow*9,.62,1.16)*T.MathUtils.lerp(.32,1,T.MathUtils.smoothstep(y*r,-.21,.39));C.fill(light,3*i,3*i+3)
 }
 g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeBoundingSphere();return g
}

// The scan is of brown sandstone. The lake lies on pink and grey gneiss.
export function rockMaterial(damage=0) {
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
  material.kw=granite(damage)
  snowOn(material,false,'stone')
  return material
}
