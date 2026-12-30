import {snowOn} from './seasonView.js'
import * as T from 'three'
import {shape} from './rockShape.js'
import {seeded} from '../shared/rules.js'
import {granite} from './wildStone.js'
export {weathered} from './rockMesh.js'

const vec = (x,y,z) => new T.Vector3(x,y,z)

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
// The scan is of brown sandstone. The lake lies on pink and grey gneiss.
export function rockMaterial(damage=0) {
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
  material.kw=granite(damage)
  snowOn(material,false,'stone')
  return material
}
