import {Box3,Vector3} from 'three'

// Keep the footprint with the staged mesh. Registration follows visibility,
// including a ward hiding while its replacement uploads. The same place
// may be present on two stages during a change of graphics settings.
const worlds=new WeakMap()
const {ceil,floor,min,max}=Math
const BUCKET=32,EPS=1e-6,CLEAR=.065
const bkey=(x,z)=>x*1048576+z
function registry(stage){
 if(!worlds.has(stage))worlds.set(stage,{active:new Set(),revision:0,next:0})
 return worlds.get(stage)
}

export function registerPaving(stage,mesh){
 const book=registry(stage),g=mesh.geometry
 if(!g.boundingBox)g.computeBoundingBox()
 const matrix=mesh.matrixWorld.clone()
 const area=new Box3().copy(g.boundingBox).applyMatrix4(matrix)
 const sheet={g,matrix,area,id:book.next++}
 return on=>{
  if(on===book.active.has(sheet))return
  if(on)book.active.add(sheet)
  else book.active.delete(sheet)
  book.revision++
 }
}

// Transform once, on the first nearby tile, and bin into 32 m squares.
// Ignore undersides and steep/vertical side walls of steps and slabs.
function indexSheet(sheet){
 const {g,matrix}=sheet,p=g.attributes.position,index=g.index?.array
 const col=g.attributes.color?.itemSize===4?g.attributes.color:null
 const a=new Vector3(),b=new Vector3(),c=new Vector3()
 const at=i=>index?index[i]:i
 const point=(q,i)=>q.fromBufferAttribute(p,at(i)).applyMatrix4(matrix)
 const buckets=new Map(),count=index?.length??p.count
 for(let i=0;i<count;i+=3){
  if(col&&col.getW(at(i))<=.01&&col.getW(at(i+1))<=.01&&col.getW(at(i+2))<=.01)continue
  point(a,i);point(b,i+1);point(c,i+2)
  const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z
  const vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z
  const det=ux*vz-vx*uz
  if(det>=-EPS)continue
  const nx=uy*vz-uz*vy,ny=-det,nz=ux*vy-uy*vx
  if(ny*ny<=.25*(nx*nx+ny*ny+nz*nz))continue
  const face={
   ax:a.x,ay:a.y,az:a.z,bx:b.x,bz:b.z,cx:c.x,cz:c.z,
   e0x:ux,e0z:uz,e1x:c.x-b.x,e1z:c.z-b.z,e2x:a.x-c.x,e2z:a.z-c.z,
   u:vz/det,v:-vx/det,w:-uz/det,t:ux/det,uy,vy,
   left:min(a.x,b.x,c.x),right:max(a.x,b.x,c.x),top:min(a.z,b.z,c.z),bottom:max(a.z,b.z,c.z),
   dmin:min(a.x+a.z,b.x+b.z,c.x+c.z),dmax:max(a.x+a.z,b.x+b.z,c.x+c.z),mark:0
  }
  const x0=floor(face.left/BUCKET),x1=floor(face.right/BUCKET)
  const z0=floor(face.top/BUCKET),z1=floor(face.bottom/BUCKET)
  for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){
   const k=bkey(gx,gz)
   let list=buckets.get(k)
   if(!list)buckets.set(k,list=[])
   list.push(face)
  }
 }
 return sheet.buckets=buckets
}

let stampPass=0

function stamp(levels,n,{x,z,size},sheet){
 const buckets=sheet.buckets??indexSheet(sheet)
 if(!buckets.size)return
 const step=size/n,stride=n+1,pad=size<=128?step:0
 const pass=++stampPass
 const x0=floor((x-pad)/BUCKET),x1=floor((x+size+pad)/BUCKET)
 const z0=floor((z-pad)/BUCKET),z1=floor((z+size+pad)/BUCKET)
 for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){
  const list=buckets.get(bkey(gx,gz))
  if(!list)continue
  for(let m=0;m<list.length;m++){
   const f=list[m]
   if(f.mark===pass)continue
   f.mark=pass
   if(f.right<x-pad||f.left>x+size+pad||f.bottom<z-pad||f.top>z+size+pad)continue
   if(!pad){
    // Coarse distant tiles only lower vertices directly beneath the paving.
    const l=max(0,ceil((f.left-x)/step)),r=min(n,floor((f.right-x)/step))
    const b=max(0,ceil((f.top-z)/step)),e=min(n,floor((f.bottom-z)/step))
    for(let j=b;j<=e;j++){
     const dz=z+j*step-f.az
     let k=j*stride+l
     for(let i=l;i<=r;i++,k++){
      const dx=x+i*step-f.ax
      const u=dx*f.u+dz*f.v,v=dx*f.w+dz*f.t
      if(u<-EPS||v<-EPS||u+v>1+EPS)continue
      const y=f.ay+u*f.uy+v*f.vy
      if(y<levels[k])levels[k]=y
     }
    }
    continue
   }
   // Clamp every vertex of any terrain triangle overlapping this paving face,
   // including the one-cell ring outside the tile so adjacent tiles agree on
   // their shared edge.
   const ci0=max(-1,floor((f.left-x)/step)),ci1=min(n,floor((f.right-x)/step))
   const cj0=max(-1,floor((f.top-z)/step)),cj1=min(n,floor((f.bottom-z)/step))
   const {ax,ay,az,bx,bz,cx,cz,e0x,e0z,e1x,e1z,e2x,e2z,u:fu,v:fv,w:fw,t:ft,uy,vy,dmin,dmax}=f
   const s0x=-e0z*step,s0z=e0x*step,s1x=-e1z*step,s1z=e1x*step,s2x=-e2z*step,s2z=e2x*step
   for(let cj=cj0;cj<=cj1;cj++){
    const pz=z+cj*step
    for(let ci=ci0;ci<=ci1;ci++){
     const px=x+ci*step,diag=px+pz+step
     let h0=dmin<=diag+EPS,h1=dmax>=diag-EPS
     if(!h0&&!h1)continue
     // Edge AB (inside is <= 0 because det < 0)
     let s00=e0x*(pz-az)-e0z*(px-ax),s10=s00+s0x,s01=s00+s0z,s11=s10+s0z
     if(h0&&s00>EPS&&s10>EPS&&s01>EPS)h0=false
     if(h1&&s11>EPS&&s01>EPS&&s10>EPS)h1=false
     if(!h0&&!h1)continue
     // Edge BC
     s00=e1x*(pz-bz)-e1z*(px-bx);s10=s00+s1x;s01=s00+s1z;s11=s10+s1z
     if(h0&&s00>EPS&&s10>EPS&&s01>EPS)h0=false
     if(h1&&s11>EPS&&s01>EPS&&s10>EPS)h1=false
     if(!h0&&!h1)continue
     // Edge CA
     s00=e2x*(pz-cz)-e2z*(px-cx);s10=s00+s2x;s01=s00+s2z;s11=s10+s2z
     if(h0&&s00>EPS&&s10>EPS&&s01>EPS)h0=false
     if(h1&&s11>EPS&&s01>EPS&&s10>EPS)h1=false
     if(!h0&&!h1)continue
     const dx0=px-ax,dz0=pz-az
     if(h0&&ci>=0&&cj>=0){
      const y=ay+(dx0*fu+dz0*fv)*uy+(dx0*fw+dz0*ft)*vy,k=cj*stride+ci
      if(y<levels[k])levels[k]=y
     }
     if(ci+1>=0&&ci+1<=n&&cj>=0&&cj<=n){
      const dx=dx0+step,y=ay+(dx*fu+dz0*fv)*uy+(dx*fw+dz0*ft)*vy,k=cj*stride+ci+1
      if(y<levels[k])levels[k]=y
     }
     if(ci>=0&&ci<=n&&cj+1>=0&&cj+1<=n){
      const dz=dz0+step,y=ay+(dx0*fu+dz*fv)*uy+(dx0*fw+dz*ft)*vy,k=(cj+1)*stride+ci
      if(y<levels[k])levels[k]=y
     }
     if(h1&&ci+1<=n&&cj+1<=n){
      const dx=dx0+step,dz=dz0+step,y=ay+(dx*fu+dz*fv)*uy+(dx*fw+dz*ft)*vy,k=(cj+1)*stride+ci+1
      if(y<levels[k])levels[k]=y
     }
    }
   }
  }
 }
}

// Only unedited terrain has a packed row. Keep that original for digging,
// and for the instant the paving disappears. Neighbouring tiles evaluate
// their common edge at the same world coordinates, even at different LODs.
export function paving(stage,n,edge){
 const book=registry(stage),saved=new WeakMap(),stride=n+1,count=stride*stride
 const levels=new Float32Array(count),slope=new Float32Array(count)
 function cover(tile){
  const {x,z,size,packed}=tile
  if(!packed||size>256)return packed
  const old=saved.get(tile)
  if(old?.revision===book.revision)return old.packed
  const pad=size<=128?size/n:0
  const sheets=[]
  for(const s of book.active){
   const {min:a,max:b}=s.area
   if(a.x<=x+size+pad&&b.x>=x-pad&&a.z<=z+size+pad&&b.z>=z-pad)sheets.push(s)
  }
  if(old&&old.sheets.length===sheets.length&&sheets.every((s,i)=>old.sheets[i]===s.id)){
   old.revision=book.revision
   return old.packed
  }
  let copy=packed
  if(sheets.length){
   levels.fill(Infinity)
   for(const s of sheets)stamp(levels,n,tile,s)
   const original=new Float32Array(packed.buffer,packed.byteOffset,packed.length)
   let h=original,i0=n,i1=0,j0=n,j1=0
   for(let i=0;i<count;i++){
    const y=levels[i]-CLEAR
    if(y===Infinity||y>=h[i*4])continue
    if(copy===packed){
     copy=packed.slice()
     h=new Float32Array(copy.buffer)
    }
    h[i*4]=y
    const ci=i%stride,cj=(i-ci)/stride
    if(ci<i0)i0=ci;if(ci>i1)i1=ci
    if(cj<j0)j0=cj;if(cj>j1)j1=cj
   }
   if(copy!==packed){
    // A deep cut turns flat ground beside paving into a cliff face. Update the
    // vertices of each steepened triangle to its face normal so rock paints
    // down the cut instead of stretched grass, while gentle aprons stay untouched.
    const step=size/n,s2=step*step
    slope.fill(-1)
    const mark=(k,h2,p)=>{
     let cur=slope[k]
     if(cur<0){
      const w=copy[k*4+1],ox=((w<<16)>>16)/32767,oz=(w>>16)/32767
      cur=slope[k]=ox*ox+oz*oz
     }
     if(h2>cur){slope[k]=h2;copy[k*4+1]=p}
    }
    const steep=(a,b,c,dx,dz)=>{
     if(h[a*4]===original[a*4]&&h[b*4]===original[b*4]&&h[c*4]===original[c*4])return
     const d2=dx*dx+dz*dz,h2=d2/(d2+s2)
     if(h2<=.27)return
     const inv=1/Math.sqrt(d2+s2)
     const p=(Math.round(Math.fround(dx*inv)*32767)&65535)|(Math.round(Math.fround(dz*inv)*32767)<<16)
     mark(a,h2,p);mark(b,h2,p);mark(c,h2,p)
    }
    const r0=max(0,j0-1),r1=min(n-1,j1),c0=max(0,i0-1),c1=min(n-1,i1)
    for(let j=r0;j<=r1;j++)for(let i=c0;i<=c1;i++){
     const k=j*stride+i,k1=k+1,k2=k+stride,k3=k2+1
     steep(k,k1,k2,h[k*4]-h[k1*4],h[k*4]-h[k2*4])
     steep(k3,k2,k1,h[k2*4]-h[k3*4],h[k1*4]-h[k3*4])
    }
    // Lower the skirt by the same amount or a deep cut leaves a fin, and carry its normal.
    for(let i=0;i<edge.length;i++){
     const k=edge[i]*4,t=(count+i)*4
     h[t]+=h[k]-original[k]
     copy[t+1]=copy[k+1]
    }
   }
  }
  saved.set(tile,{packed:copy,revision:book.revision,sheets:sheets.map(s=>s.id)})
  return copy
 }
 return {cover,get revision(){return book.revision}}
}
