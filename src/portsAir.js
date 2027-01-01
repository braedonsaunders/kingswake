import * as T from 'three'
import {burning} from './flames.js'
import {flock} from './gulls.js'

const gullFrustum=new T.Frustum(),gullProj=new T.Matrix4()

// Everything that burns or smokes in one ward.
export function atmosphere(fx){
 const list=[]
 for(const [kind,sites] of Object.entries(fx))for(const [x,y,z,r,h] of sites){
  if(kind==='torch')list.push(['halo',x,y,z,r],['spark',x,y,z,r*.07,.6+r*.35])
  else if(kind==='glow'||kind==='halo')list.push(['halo',x,y,z,r])
  // A shallow brazier has an open bed. Start its plume across the
  // coals instead of sending a hot narrow thread out of the middle.
  else if(kind==='smoke'&&h===1)list.push([kind,x,y,z,Math.max(.65,r),.48])
  else list.push([kind,x,y,z,r,h||0])
 }
 return list.length?[burning(list)]:[]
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
