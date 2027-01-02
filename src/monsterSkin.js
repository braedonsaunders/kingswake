// Wet hide for the things that come out of the lake: a painted mottle, a
// wrinkled surface, and long limbs that are remade from their spine each frame.
import * as T from 'three/webgpu'
import {seeded} from '../shared/rules.js'

const {sin,cos,PI,max,min,hypot,floor,abs}=Math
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
// Round things scattered over the tile, one to a cell: how deep into the
// nearest of them a point lies, 1 at its middle.
function scatter(seed,cells,small,large){
 const rand=seeded(seed),list=Array.from({length:cells*cells},()=>({x:rand(),y:rand(),r:small+rand()**2*(large-small)}))
 return (u,v)=>{
  const i=floor(u*cells),j=floor(v*cells)
  let best=0
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
   const q=list[((a+cells)%cells)*cells+(b+cells)%cells]
   best=max(best,1-hypot(u*cells-a-q.x,v*cells-b-q.y)/q.r)
  }
  return best
 }
}
export function hide(seed=911,size=512){
 const value=noise(seed),warts=scatter(seed+1,26,.18,.62),spots=scatter(seed+2,9,.12,.7),height=new Float32Array(size*size)
 const paint=document.createElement('canvas'),bumps=document.createElement('canvas')
 paint.width=paint.height=bumps.width=bumps.height=size
 const pc=paint.getContext('2d'),bc=bumps.getContext('2d'),colour=pc.createImageData(size,size),normal=bc.createImageData(size,size)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=y*size+x
  // Bend the ground before reading it, so nothing comes out square.
  const bend=value(u*13,v*13,13,13)-.5,turn=value(u*13+5,v*13+9,13,13)-.5,a=u+bend*.045,b=v+turn*.045
  const broad=value(a*6,b*6,6,6),fine=value(a*29,b*29,29,29),grain=value(u*113,v*113,113,113)
  const crease=1-smooth(0,.09,abs(value(a*11,b*23,11,23)-.5))
  const wart=smooth(0,.55,warts(a,b)),spot=smooth(0,.35,spots(a+turn*.03,b+bend*.03))
  height[i]=wart*1.25+fine*.5+grain*.2-crease*.45
  const shade=176+broad*62+fine*24+grain*20-spot*46-crease*18+wart*24
  colour.data.set([min(255,shade*(1+.08*broad)),min(255,shade*.98),min(255,shade*(1.04-.1*broad)),255],i*4)
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const h=(a,b)=>height[((b+size)%size)*size+(a+size)%size]
  const dx=(h(x+1,y)-h(x-1,y))*1.7,dy=(h(x,y+1)-h(x,y-1))*1.7,n=hypot(dx,dy,1)
  normal.data.set([128-dx/n*127,128+dy/n*127,128+127/n,255],(y*size+x)*4)
 }
 pc.putImageData(colour,0,0);bc.putImageData(normal,0,0)
 const texture=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
 return {map:texture(paint,true),normalMap:texture(bumps,false)}
}
export const wet=(skin,extra={})=>new T.MeshStandardMaterial({vertexColors:true,map:skin.map,normalMap:skin.normalMap,normalScale:new T.Vector2(.85,.85),roughness:.42,metalness:0,...extra})

// A limb of rings, `long` metres from root to tip. shade(u,round) gives the
// colour: u from root to tip, round from the back (0) to the belly (PI).
const tiles=4
export function limb(material,rings,around,shade,radius,long){
 const g=new T.BufferGeometry(),n=rings*(around+1)
 const position=new Float32Array(n*3),normal=new Float32Array(n*3),uv=new Float32Array(n*2),colour=new Float32Array(n*3),index=[]
 const tint=new T.Color()
 // The hide keeps the same grain all the way out: the tile shrinks with the
 // limb as it thins, and never stretches one way more than the other.
 let along=0
 for(let i=0;i<rings;i++){
  if(i)along+=long/(rings-1)/(2*PI*max(.35,radius((i-.5)/(rings-1)))/tiles)
  for(let j=0;j<=around;j++){
   const k=i*(around+1)+j,u=i/(rings-1),a=j/around*2*PI
   shade(tint,u,a,i,j);colour.set([tint.r,tint.g,tint.b],k*3)
   uv.set([j/around*tiles,along],k*2)
   if(i&&j){const p=k-around-1;index.push(p-1,k-1,p,p,k-1,k)}
  }
 }
 const dynamic=(a,size)=>new T.BufferAttribute(a,size).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',dynamic(position,3));g.setAttribute('normal',dynamic(normal,3))
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(colour,3));g.setIndex(index)
 const mesh=new T.Mesh(g,material)
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
 const tangent=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3(),out=new T.Vector3()
 // The frames are kept, so suckers and webs can be set on the same rings.
 const frames=Array.from({length:rings},()=>({p:new T.Vector3(),t:new T.Vector3(),n:new T.Vector3(),b:new T.Vector3(),r:0}))
 // back: which way its back faces at the root. turn(i,up) may roll a ring over,
 // so that its belly lies to whatever it has hold of.
 function shape(spine,back,turn){
  up.copy(back).normalize()
  const carried=new T.Vector3().copy(up)
  for(let i=0;i<rings;i++){
   const u=i/(rings-1),f=frames[i]
   tangent.subVectors(spine[min(rings-1,i+1)],spine[max(0,i-1)]).normalize()
   // Carry the back of the limb along it without letting it twist.
   carried.addScaledVector(tangent,-carried.dot(tangent))
   if(carried.lengthSq()<1e-4)carried.set(-tangent.z,0,tangent.x)
   carried.normalize();up.copy(carried)
   if(turn){turn(i,up);up.addScaledVector(tangent,-up.dot(tangent));if(up.lengthSq()<1e-4)up.copy(carried);up.normalize()}
   side.crossVectors(tangent,up)
   const r=radius(u,i)
   f.p.copy(spine[i]);f.t.copy(tangent);f.n.copy(up);f.b.copy(side);f.r=r
   const thin=(radius(min(1,u+1/rings))-radius(max(0,u-1/rings)))/max(.05,spine[min(rings-1,i+1)].distanceTo(spine[max(0,i-1)]))
   for(let j=0;j<=around;j++){
    const a=j/around*2*PI,k=(i*(around+1)+j)*3,c=cos(a),s=sin(a)
    out.copy(up).multiplyScalar(c).addScaledVector(side,s)
    const lump=r*(1+.04*sin(u*140+a*3)+.028*sin(u*61-a*5))
    position[k]=spine[i].x+out.x*lump;position[k+1]=spine[i].y+out.y*lump;position[k+2]=spine[i].z+out.z*lump
    out.addScaledVector(tangent,-thin).normalize()
    normal[k]=out.x;normal[k+1]=out.y;normal[k+2]=out.z
   }
  }
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true
 }
 return {mesh,shape,frames}
}
// Even steps, by length, along a loose string of points.
export function resample(points,out){
 const curve=resample.curve??=new T.CatmullRomCurve3()
 curve.points=points;curve.needsUpdate=true
 const far=[0]
 for(let i=1;i<points.length;i++)far.push(far[i-1]+points[i].distanceTo(points[i-1]))
 const whole=far.at(-1)||1
 for(let i=0,k=1;i<out.length;i++){
  const at=i/(out.length-1)*whole
  while(k<points.length-1&&far[k]<at)k++
  curve.getPoint((k-1+min(1,(at-far[k-1])/(far[k]-far[k-1]||1)))/(points.length-1),out[i])
 }
 return out
}
export {smooth}
