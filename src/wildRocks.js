import {snowOn} from './seasonView.js'
import * as T from 'three'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {shape} from './rockShape.js'
import {seeded} from '../shared/rules.js'
import {granite} from './wildStone.js'
import {rockPlanes} from '../shared/rockPlanes.js'
export {weathered} from './rockMesh.js'

const vec = (x,y,z) => new T.Vector3(x,y,z)

// A slab has split down the middle. The two sides still fit at the
// foot, but one has settled lower, exposing a dark face in the gap.
export function splitBlock(k){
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

// What shows on the outside of a rock with something in it: garnets standing out of
// the gneiss, plates of brassy ore, or the pale flat lenses of talc.
export function studs(kind,seed,large=false){
 const R=shape(seed,large),rand=seeded(seed*17+kind.length),span=(a,b)=>a+(b-a)*rand()
 const o={
  garnet:{n:12,each:11,wide:.18,r:[.019,.065],flat:.84,sink:.42,tones:[0x851e2f,0x531822,0xa22b31]},
  goldOre:{n:7,each:16,vein:1.12,wide:.027,r:[.018,.055],flat:.5,sink:.3,tones:[0xffbc25,0xf0ac1e,0xffdf67,0xffedc8]},
  silverOre:{n:6,each:21,vein:.98,wide:.041,r:[.017,.065],flat:.23,sink:.18,tones:[0xeffaff,0xb4c6d2,0x818ea2]},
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
export const studStuff={goldOre:{roughness:.28,metalness:.67},silverOre:{roughness:.22,metalness:.63},garnet:{roughness:.16,metalness:.1},nickel:{roughness:.38,metalness:.55},soapstone:{roughness:.42,metalness:0}}
// How the rock itself is coloured by it.
export const seamTint={goldOre:[1.55,1.43,1.32],silverOre:[.74,.89,1.14],garnet:[1.1,1.02,1.02],nickel:[1.62,.88,.5],soapstone:[.92,1.42,1.12]}
// The scan is of brown sandstone. The lake lies on pink and grey gneiss.
export function rockMaterial(damage=0) {
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
  material.kw=granite(damage)
  snowOn(material,false,'stone')
  return material
}
