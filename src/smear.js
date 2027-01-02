// The blur behind a moving edge: the outer third of it, mostly clear air, and
// gone in 80 ms however slowly the frames come. Own hands and everybody else's.
// Nothing about it is lit, and it is ordinary glass, never added light, so it
// cannot turn into a white board against the sky or glow after dark.
import * as T from 'three'

const smearTime=.08
const N=9,peak=.17

export function smear(scene){
 const position=new T.BufferAttribute(new Float32Array(N*6),3).setUsage(T.DynamicDrawUsage)
 const shade=new T.BufferAttribute(new Float32Array(N*8),4).setUsage(T.DynamicDrawUsage)
 const index=[]
 for(let i=1;i<N;i++){const k=i*2;index.push(k-2,k-1,k,k,k-1,k+1)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',position);g.setAttribute('color',shade);g.setIndex(index)
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}))
 mesh.name='Blade wake';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
 const age=new Float32Array(N),laid=new Float32Array(N),tint=new T.Color(0x808a99)
 const p=position.array,c=shade.array
 let n=0
 return {
  mesh,
  clear(){n=0;mesh.visible=false},
  // One frame. a and b are the inner and outer ends while the edge is working,
  // or null once it is not. light runs from night to noon.
  step(dt,a,b,strength=1,light=1,colour){
   for(let i=0;i<n;i++)age[i]+=dt
   while(n&&age[n-1]>=smearTime)n--
   if(a){
    // A point that leapt is another blade or another place, not a sweep.
    if(n&&Math.hypot(b.x-p[3],b.y-p[4],b.z-p[5])>6*Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z))n=0
    p.copyWithin(6,0,(N-1)*6);age.copyWithin(1,0,N-1);laid.copyWithin(1,0,N-1)
    p[0]=a.x;p[1]=a.y;p[2]=a.z;p[3]=b.x;p[4]=b.y;p[5]=b.z
    age[0]=0;laid[0]=Math.min(1,Math.max(0,strength));n=Math.min(N,n+1)
    position.needsUpdate=true
   }
   mesh.visible=n>1
   if(!mesh.visible)return
   if(colour!=null)tint.setHex(colour)
   const lit=.12+.88*Math.min(1,Math.max(0,light))
   for(let i=0;i<n;i++){
    const o=i*8,alpha=peak*laid[i]*(1-age[i]/smearTime)**1.5
    // Clear on the inner side, and soft even at the point.
    c[o]=c[o+4]=tint.r*lit;c[o+1]=c[o+5]=tint.g*lit;c[o+2]=c[o+6]=tint.b*lit
    c[o+3]=0;c[o+7]=alpha
   }
   shade.needsUpdate=true
   g.setDrawRange(0,(n-1)*6)
  }
 }
}
