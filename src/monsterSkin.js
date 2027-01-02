// Wet hide for the things that come out of the lake: a painted mottle, a
// wrinkled surface, and long limbs that are remade from their spine each frame.
import * as T from 'three/webgpu'
import {seeded} from '../shared/rules.js'

const {sin,cos,PI,max,min,hypot,floor}=Math
const smooth=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Value noise that wraps, so the skin has no seam round a limb.
function noise(seed){
 const rand=seeded(seed),table=Float32Array.from({length:4096},rand)
 const at=(i,j,p,q)=>table[(((i%p)+p)%p*61+(((j%q)+q)%q)*17)%4096]
 return (x,y,p=64,q=64)=>{
  const i=floor(x),j=floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j)
  const a=at(i,j,p,q),b=at(i+1,j,p,q),c=at(i,j+1,p,q),d=at(i+1,j+1,p,q)
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
 }
}
export function hide(seed=911,size=512){
 const value=noise(seed),height=new Float32Array(size*size)
 const paint=document.createElement('canvas'),bumps=document.createElement('canvas')
 paint.width=paint.height=bumps.width=bumps.height=size
 const pc=paint.getContext('2d'),bc=bumps.getContext('2d'),colour=pc.createImageData(size,size),normal=bc.createImageData(size,size)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=y*size+x
  const broad=value(u*6,v*6,6,6),fine=value(u*29,v*29,29,29),grain=value(u*113,v*113,113,113)
  // Crossed creases and a scatter of warts.
  const crease=1-smooth(0,.12,Math.abs(value(u*11,v*23,11,23)-.5))
  const wart=smooth(.72,.93,value(u*37,v*37,37,37))
  height[i]=wart*1.5+fine*.55+grain*.22-crease*.7
  const spot=smooth(.56,.72,value(u*15+7,v*15+3,15,15))
  const shade=168+broad*70+fine*30+grain*24-spot*74-crease*26+wart*22
  colour.data.set([min(255,shade*(1+.08*broad)),min(255,shade*.98),min(255,shade*(1.04-.1*broad)),255],i*4)
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const h=(a,b)=>height[((b+size)%size)*size+(a+size)%size]
  const dx=(h(x+1,y)-h(x-1,y))*1.9,dy=(h(x,y+1)-h(x,y-1))*1.9,n=hypot(dx,dy,1)
  normal.data.set([128-dx/n*127,128+dy/n*127,128+127/n,255],(y*size+x)*4)
 }
 pc.putImageData(colour,0,0);bc.putImageData(normal,0,0)
 const texture=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
 return {map:texture(paint,true),normalMap:texture(bumps,false)}
}
export const wet=(skin,extra={})=>new T.MeshStandardMaterial({vertexColors:true,map:skin.map,normalMap:skin.normalMap,normalScale:new T.Vector2(.85,.85),roughness:.27,metalness:.06,...extra})

// A limb of rings. shade(u,round) gives the colour: u from root to tip, round
// from the back (0) to the belly (PI).
export function limb(material,rings,around,shade,radius){
 const g=new T.BufferGeometry(),n=rings*(around+1)
 const position=new Float32Array(n*3),normal=new Float32Array(n*3),uv=new Float32Array(n*2),colour=new Float32Array(n*3),index=[]
 const tint=new T.Color()
 for(let i=0;i<rings;i++)for(let j=0;j<=around;j++){
  const k=i*(around+1)+j,u=i/(rings-1),a=j/around*2*PI
  shade(tint,u,a,i,j);colour.set([tint.r,tint.g,tint.b],k*3)
  uv.set([j/around*3,u*14],k*2)
  if(i&&j){const p=k-around-1;index.push(p-1,k-1,p,p,k-1,k)}
 }
 const dynamic=(a,size)=>new T.BufferAttribute(a,size).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',dynamic(position,3));g.setAttribute('normal',dynamic(normal,3))
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(colour,3));g.setIndex(index)
 const mesh=new T.Mesh(g,material)
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
 const tangent=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3(),out=new T.Vector3()
 // The frames are kept, so suckers and fins can be set on the same rings.
 const frames=Array.from({length:rings},()=>({p:new T.Vector3(),t:new T.Vector3(),n:new T.Vector3(),b:new T.Vector3(),r:0}))
 function shape(spine,back){
  up.copy(back).normalize()
  for(let i=0;i<rings;i++){
   const u=i/(rings-1),f=frames[i]
   tangent.subVectors(spine[min(rings-1,i+1)],spine[max(0,i-1)]).normalize()
   // Carry the back of the limb along it without letting it twist.
   up.addScaledVector(tangent,-up.dot(tangent))
   if(up.lengthSq()<1e-4)up.set(-tangent.z,0,tangent.x)
   up.normalize();side.crossVectors(tangent,up)
   const r=radius(u,i)
   f.p.copy(spine[i]);f.t.copy(tangent);f.n.copy(up);f.b.copy(side);f.r=r
   for(let j=0;j<=around;j++){
    const a=j/around*2*PI,k=(i*(around+1)+j)*3,c=cos(a),s=sin(a)
    out.copy(up).multiplyScalar(c).addScaledVector(side,s)
    const lump=r*(1+.045*sin(i*2.9+a*3)+.03*sin(i*1.3-a*5))
    position[k]=spine[i].x+out.x*lump;position[k+1]=spine[i].y+out.y*lump;position[k+2]=spine[i].z+out.z*lump
    normal[k]=out.x;normal[k+1]=out.y;normal[k+2]=out.z
   }
  }
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true
 }
 return {mesh,shape,frames}
}
// Even steps along a loose string of points.
export function resample(points,out){
 const curve=resample.curve??=new T.CatmullRomCurve3()
 curve.points=points;curve.needsUpdate=true
 for(let i=0;i<out.length;i++)curve.getPoint(i/(out.length-1),out[i])
 return out
}
// A ring of foam lying on the water round whatever stands in it.
export function foamTexture(){
 const c=document.createElement('canvas');c.width=c.height=256
 const x=c.getContext('2d'),rand=seeded(77)
 for(let i=0;i<5200;i++){
  const a=rand()*2*PI,d=.34+.14*sin(a*5+rand()*.8)*rand()+(rand()-.5)*.24,r=.6+rand()*rand()*4
  x.fillStyle='rgba(236,244,240,'+(.08+rand()*.5*max(0,1-Math.abs(d-.38)*5))+')'
  x.beginPath();x.arc(128+cos(a)*d*256,128+sin(a)*d*256,r,0,2*PI);x.fill()
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 return t
}
export {smooth}
