import {survey,mouthBasis} from './stone.js'

// The six possible orders of the three fractional coordinates.
const tetra=[[0,1,3,7],[0,1,5,7],[0,2,3,7],[0,2,6,7],[0,4,5,7],[0,4,6,7]]
const X=[0,1,0,1,0,1,0,1],Y=[0,0,1,1,0,0,1,1],Z=[0,0,0,0,1,1,1,1]
export function mesh(c){
 const {column,W,H,D,solid}=survey(c),[x,y,z,,y1]=c.bounds
 const mouths=(c.mouths||[]).filter(m=>m.kind!=='sink').map(m=>{
  const [dx,dz]=mouthBasis(m),fl=Array.isArray(m.floor)?m.floor[0]:(m.y??0)
  return {...m,dx,dz,fl}
 })
 const skies=(c.shafts||[]).filter(sh=>sh.sky).map(sh=>({x:sh.x,z:sh.z,r:sh.r+1.1,top:(sh.y1??y1)-.42}))
 const sinks=(c.mouths||[]).filter(m=>m.kind==='sink').map(m=>({x:m.x,z:m.z,r:m.w+1.1,top:(m.top??y1)-.42}))
 const lids=[...skies,...sinks]
 const pts=[],faces=[],edges=new Map(),f=new Int32Array(8)
 let i,j,k
 function vertex(a,b){
  if(a>b)[a,b]=[b,a]
  const key=8*(i+X[a]+W*(j+Z[a]+D*(k+Y[a])))+(a^b)
  const known=edges.get(key)
  if(known!==undefined)return known
  const t=f[a]/(f[a]-f[b]),id=pts.length/3
  pts.push(x+(i+X[a]+t*(X[b]-X[a]))*.5,y+(k+Y[a]+t*(Y[b]-Y[a]))*.5,z+(j+Z[a]+t*(Z[b]-Z[a]))*.5)
  edges.set(key,id)
  return id
 }
 function openFace(a,b,d){
  const A=a*3,B=b*3,C=d*3
  const my=(pts[A+1]+pts[B+1]+pts[C+1])/3
  if(my>=y1-.22)return true
  const mx=(pts[A]+pts[B]+pts[C])/3,mz=(pts[A+2]+pts[B+2]+pts[C+2])/3
  for(const lid of lids){
   if(my>=lid.top&&Math.hypot(mx-lid.x,mz-lid.z)<lid.r)return true
  }
  for(const m of mouths){
   const px=mx-m.x,pz=mz-m.z
   const s=px*m.dx+pz*m.dz,u=-px*m.dz+pz*m.dx
   // Omit the artificial front aperture cap so the SDF ends cleanly tucked under the sculpted granite arch.
   if(Math.abs(u)<m.w+.8&&s< -m.d+1.35&&my>m.fl+.12&&my<m.fl+(m.h??3.2)+1.5)return true
  }
  return false
 }
 function tri(a,b,d,u,v){
  if(openFace(a,b,d))return
  const A=a*3,B=b*3,C=d*3
  const l=pts[B]-pts[A],m=pts[B+1]-pts[A+1],n=pts[B+2]-pts[A+2]
  const p=pts[C]-pts[A],q=pts[C+1]-pts[A+1],r=pts[C+2]-pts[A+2]
  if((m*r-n*q)*(X[u]-X[v])+(n*p-l*r)*(Y[u]-Y[v])+(l*q-m*p)*(Z[u]-Z[v])>0)faces.push(a,b,d)
  else faces.push(a,d,b)
 }
 const pos=[],neg=[]
 for(j=0;j<D-1;j++)for(i=0;i<W-1;i++){
  const a=column(i,j),b=column(i+1,j),d=column(i,j+1),e=column(i+1,j+1)
  if(a===solid&&b===solid&&d===solid&&e===solid)continue
  for(k=0;k<H-1;k++){
   f[0]=a[k];f[1]=b[k];f[2]=a[k+1];f[3]=b[k+1]
   f[4]=d[k];f[5]=e[k];f[6]=d[k+1];f[7]=e[k+1]
   if((f[0]&f[1]&f[2]&f[3]&f[4]&f[5]&f[6]&f[7])<0||(f[0]|f[1]|f[2]|f[3]|f[4]|f[5]|f[6]|f[7])>=0)continue
   for(const t of tetra){
    pos.length=neg.length=0
    for(const a of t)(f[a]>0?pos:neg).push(a)
    if(!pos.length||!neg.length)continue
    const [u,v]=pos.length<=neg.length?pos:neg,[r,s,h]=pos.length<=neg.length?neg:pos
    const m=vertex(u,r),n=vertex(u,s)
    if(h!==undefined)tri(m,n,vertex(u,h),pos[0],neg[0])
    else{
     const l=vertex(v,r),o=vertex(v,s)
     tri(m,n,l,pos[0],neg[0]);tri(n,l,o,pos[0],neg[0])
    }
   }
  }
 }
 return {points:new Float32Array(pts),indices:new Uint32Array(faces)}
}
