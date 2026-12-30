import * as T from 'three'
import {burning} from './flames.js'
import {flock} from './gulls.js'

const {fround}=Math
const gullFrustum=new T.Frustum(),gullProj=new T.Matrix4(),gullWorld=new T.Sphere()

// Everything that burns or smokes in one ward.
export function atmosphere(fx){
 const list=[]
 for(const [kind,sites] of Object.entries(fx))for(const [x,y,z,r,h] of sites){
  if(kind==='torch')list.push(['halo',x,y,z,r],['spark',x,y,z,r*.07,.6+r*.35])
  else if(kind==='glow'||kind==='halo')list.push(['halo',x,y,z,r])
  else list.push([kind,x,y,z,r,h||0])
 }
 return list.length?[burning(list)]:[]
}

export function softShadows(root,d,actors){
 const geo=new T.PlaneGeometry(1,1)
 geo.rotateX(-Math.PI/2)
 const mat=new T.ShaderMaterial({
  depthWrite:false,transparent:true,
  vertexShader:`
   attribute vec4 rim;
   varying vec2 st;
   varying vec4 off;
   void main(){
    st=uv*2.-1.;
    vec4 on=instanceMatrix*vec4(position,1.);
    off=vec4(on.xz-rim.xy,rim.zw-on.xz);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 st;
   varying vec4 off;
   void main(){
    if(min(min(off.x,off.y),min(off.z,off.w))<0.)discard;
    float a=max(0.,1.-dot(st,st));
    gl_FragColor=vec4(.025,.012,.006,.56*a*a);
   }`
 })
 const sites=d.lots.filter(p=>p.type!=='garland'&&p.type!=='gate'&&p.type!=='wall'&&!p.inside)
 const inn=d.lots.find(p=>p.room)
 if(inn){
  const {bar,table}=inn.room
  for(const a of [bar,table])sites.push({x:inn.x+a.x,y:inn.y,z:inn.z+a.z,w:a.w,d:a===table?2.13:.81,a:a.a||0})
 }
 const hall=d.lots.find(p=>p.hall)
 if(hall)for(const q of hall.hall.solid)sites.push({x:hall.x+q.x,y:hall.y,z:hall.z+q.z,w:q.w,d:q.d,a:0})
 const m=new T.InstancedMesh(geo,mat,actors+sites.length)
 m.name='Ground occlusion'
 m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const p=new T.Object3D()
 // A shadow ends where the floor does. Hung out over the water beside a pier it
 // looks like more pier.
 const rims=new Float32Array((actors+sites.length)*4)
 for(let i=0;i<rims.length;i++)rims[i]=i%4<2?-1e4:1e4
 geo.setAttribute('rim',new T.InstancedBufferAttribute(rims,4))
 const rim=(x,z,u,v,reach)=>{let was=d.level(x,z),s=.1;for(;s<reach;s+=.1){const y=d.level(x+u*s,z+v*s);if(Math.abs(y-was)>.3)return s-.1;was=y}return 1e4}
 m.frustumCulled=false
 m.renderOrder=1
 root.add(m);m.updateWorldMatrix(true,false);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
 let i=0
 for(const {x,y,z,w,d,a} of sites){
  p.position.set(x,y+.019,z)
  p.rotation.set(0,a,0)
  p.scale.set(2+w*1.76,1,2+d*1.76)
  p.updateMatrix()
  const X=1+w*.88,Z=1+d*.88,R=a?Math.hypot(X,Z):0
  rims.set([x-rim(x,z,-1,0,R||X),z-rim(x,z,0,-1,R||Z),x+rim(x,z,1,0,R||X),z+rim(x,z,0,1,R||Z)],i*4)
  m.setMatrixAt(i++,p.matrix)
 }
 const start=i,ma=m.instanceMatrix.array
 let uploaded=false,init=start,minD=1e9,maxD=-1
 return {
  update(actors){
   let i=start
   for(const {group} of actors){
    if(!group.visible)continue
    const {x,y,z}=group.position
    const slope=d.level(x,z-.5)-d.level(x,z+.5)
    p.rotation.set(Math.atan(slope),0,0)
    p.position.set(x,y+.034+(slope>.08?.057:0),z)
    p.scale.set(1.48,1,1.36)
    p.updateMatrix()
    const o=i*16,e=p.matrix.elements
    let dirty=i>=init
    if(dirty)init=i+1
    for(let k=0;k<16;k++){const v=fround(e[k]);if(ma[o+k]!==v){ma[o+k]=v;dirty=true}}
    if(dirty){if(i<minD)minD=i;if(i>maxD)maxD=i}
    i++
   }
   m.count=i
   if(!uploaded){
    m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,i*16);m.instanceMatrix.needsUpdate=true
    uploaded=true;minD=1e9;maxD=-1;return
   }
   if(minD<i){
    const hi=Math.min(maxD,i-1)
    m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(minD*16,(hi-minD+1)*16);m.instanceMatrix.needsUpdate=true
    if(maxD>hi)minD=hi+1;else{minD=1e9;maxD=-1}
   }
  },
  dispose(){m.removeFromParent();m.dispose();mat.dispose();geo.dispose()}
 }
}

// Gulls lift over the ship channel, wheel into the turn and coast home.
export function gulls(site,clock,day){
 const {cos,sin}=Math,n=site.d.port.kind==='capital'?15:10,birds=flock(n,clock)
 birds.mesh.boundingSphere=new T.Sphere(new T.Vector3(0,18,41),58)
 site.root.add(birds.mesh);birds.mesh.updateWorldMatrix(true,false);birds.mesh.matrixAutoUpdate=false;birds.mesh.matrixWorldAutoUpdate=false
 const shift=site.d.seed%127
 return {
  update(t,eye,camera){
   birds.mesh.visible=day.value>.12&&Math.hypot(eye.x,eye.z-45)<440
   if(!birds.mesh.visible)return
   if(camera){
    gullFrustum.setFromProjectionMatrix(gullProj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(site.root.matrixWorld))
    if(!gullFrustum.intersectsSphere(birds.mesh.boundingSphere))return
   }
   for(let i=0;i<n;i++){
    const u=t+shift+5.61*i,r=26+11.32*(i%3),d=17+2.3*(i%5)
    const a=u*(.152+i%4*.024)+i*.43,turn=i%3?-1:1
    const dx=-r*sin(a),dz=turn*d*cos(a)
    birds.place(i,(i%4-2)*6.3+r*cos(a),14+1.75*(i%5)+3.24*sin(u*.39),41+turn*d*sin(a),Math.atan2(-dx,-dz),.066*cos(u*.39),turn*(.21+.19*cos(2*a)),.87+.09*(i%4))
   }
   birds.done()
  },
  dispose(){birds.dispose()}
 }
}
