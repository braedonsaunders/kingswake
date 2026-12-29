import * as T from 'three'
import {BUILD} from './rig.js'
// Historical wire and tortoiseshell spectacles fitted to each head's own eye,
// nose-bridge and temple measurements (tailor.js marks.glass).
const styles={
 round:{color:0xb89448,metal:.84,rough:.26,rx:.0172,ry:.0172,thick:.00125,drop:0,half:false,tint:0xdce8ee},
 iron:{color:0x2b2e32,metal:.78,rough:.34,rx:.0170,ry:.0170,thick:.00135,drop:0,half:false,tint:0xd4e2e8},
 oval:{color:0x4b2b16,metal:.14,rough:.34,rx:.0190,ry:.0148,thick:.00185,drop:0,half:false,tint:0xe4e0d2},
 half:{color:0x8e9296,metal:.82,rough:.28,rx:.0178,ry:.0115,thick:.00125,drop:-.0042,half:true,tint:0xdce8ee}
}
const {cos,sin,PI,min,max}=Math
function rimCurve(cx,cy,cz,rx,ry,half){
 const pts=[],N=24
 for(let i=0;i<N;i++){
  const a=i/N*PI*2,x=cx+cos(a)*rx,y=half&&sin(a)>.12?cy+ry*.22:cy+sin(a)*ry
  // Slight wrap curve following the face so outer rims sit closer to the temples.
  pts.push(new T.Vector3(x,y,cz+absWrap(x-cx,rx)))
 }
 return new T.CatmullRomCurve3(pts,true,'centripetal')
}
const absWrap=(dx,rx)=>(dx/rx)**2*.0014
function lensGeo(cx,cy,cz,rx,ry,half){
 const shape=new T.Shape(),N=24
 for(let i=0;i<=N;i++){
  const a=i/N*PI*2,x=cos(a)*rx*.96,y=half&&sin(a)>.12?ry*.20:sin(a)*ry*.96
  if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y)
 }
 const g=new T.ShapeGeometry(shape,1),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),r2=(x/rx)**2+(y/ry)**2
  p.setXYZ(i,cx+x,cy+y,cz-(1-min(1,r2))*.0018+absWrap(x,rx))
 }
 g.computeVertexNormals();return g
}
function build(marks,sex,style){
 const cfg=styles[style]||styles.round,k=BUILD[sex].head,[a,b]=marks.eyes,neck=marks.neck
 const ex=(Math.abs(a[0])+Math.abs(b[0]))/2,ey=(a[1]+b[1])/2+cfg.drop,ez=(a[2]+b[2])/2
 const gl=marks.glass||{},bridgeZ=gl.bridgeZ??(ez-.020),frontZ=min(bridgeZ-.0045,ez-.020)
 const maxTx=sex==='w'?.070:.075,tx=min(maxTx,max(ex+cfg.rx+.0025,gl.templeX??.072)),earZ=gl.earZ??(ez+.112)
 const g=new T.Group(),geos=[]
 const frameMat=new T.MeshStandardMaterial({name:'Glasses · '+style,color:cfg.color,metalness:cfg.metal,roughness:cfg.rough})
 const lensMat=new T.MeshStandardMaterial({name:'Glasses lens',color:cfg.tint,metalness:.14,roughness:.06,transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide})
 const addTube=(curve,r,segs=22,closed=false)=>{const geo=new T.TubeGeometry(curve,segs,r,7,closed);geos.push(geo);const m=new T.Mesh(geo,frameMat);m.castShadow=false;m.receiveShadow=false;g.add(m)}
 // Left and right rims + thin convex lenses.
 for(const s of [-1,1]){
  const cx=s*ex
  addTube(rimCurve(cx,ey,frontZ,cfg.rx,cfg.ry,cfg.half),cfg.thick,26,true)
  const lg=lensGeo(cx,ey,frontZ,cfg.rx,cfg.ry,cfg.half);geos.push(lg)
  const lm=new T.Mesh(lg,lensMat);lm.renderOrder=2;g.add(lm)
  // Short endpiece lug and temple arm tracking close along the temple and hooking behind the ear.
  const outX=cx+s*cfg.rx,hingeY=ey+(cfg.half?cfg.ry*.16:cfg.ry*.18),armZ=frontZ+.0014
  const lugX=s*min(tx,Math.abs(outX)+.0032)
  const arm=new T.CatmullRomCurve3([
   new T.Vector3(outX,hingeY,armZ),
   new T.Vector3(lugX,hingeY,armZ+.0035),
   new T.Vector3(s*tx,hingeY,armZ+.034),
   new T.Vector3(s*tx,hingeY+.0012,(armZ+earZ)*.55),
   new T.Vector3(s*(tx-.0012),hingeY+.0022,earZ-.014),
   new T.Vector3(s*(tx-.0030),hingeY-.004,earZ+.001),
   new T.Vector3(s*(tx-.0050),hingeY-.020,earZ+.004)
  ],false,'centripetal')
  addTube(arm,cfg.thick*.85,20,false)
 }
 // Arched saddle nose bridge connecting inner edges of the two rims over the nose bridge.
 const inX=max(.004,ex-cfg.rx),by=ey+(cfg.half?cfg.ry*.18:cfg.ry*.12)
 const bridge=new T.CatmullRomCurve3([
  new T.Vector3(-inX,by,frontZ+.001),
  new T.Vector3(-inX*.45,by+.0055,frontZ-.002),
  new T.Vector3(0,by+.0068,frontZ-.0026),
  new T.Vector3(inX*.45,by+.0055,frontZ-.002),
  new T.Vector3(inX,by,frontZ+.001)
 ],false,'centripetal')
 addTube(bridge,cfg.thick*.92,12,false)
 g.position.set(-neck[0]*k,-neck[1]*k,-neck[2]*k+(marks.fore||0))
 g.scale.setScalar(k)
 g.release=()=>{for(const geo of geos)geo.dispose();frameMat.dispose();lensMat.dispose()}
 return g
}
export function wearGlasses(group,style){
 const head=group.getObjectByName('head'),cut=group.children[0]?.material?.userData?.cut;if(!head||!cut)return null
 const holder=new T.Group();holder.name='glasses';holder.visible=false;head.add(holder)
 let built=null
 const set=()=>{if(!cut.marks?.eyes||!holder.parent)return;built=build(cut.marks,cut.sex,style);holder.add(built);holder.visible=true}
 if(cut.ready)set();else cut.waiting.push(set)
 holder.release=()=>{built?.release?.();built=null}
 return holder
}
