import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float32BufferAttribute,Mesh} from 'three'
import {registerPaving,paving} from '../src/webgpu/paving.js'
import {World} from '../server/world.js'
import {cities} from '../shared/cities/blocks.js'
import {Mason} from '../src/portsMason.js'
import {streets} from '../src/portsCitiesGround.js'
import {glassRoof} from '../src/portsCitiesStation.js'
import {forkStreet} from '../src/portsCitiesFork.js'

const {ceil,floor,min,max}=Math

function makeMesh(tris,x=0,y=0,z=0){
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute(tris.flat(2),3))
 const m=new Mesh(g)
 m.position.set(x,y,z)
 m.updateMatrixWorld(true)
 return m
}

function makeTile(tx,tz,size,n,edge,heightFn){
 const base=(n+1)**2,packed=new Uint32Array((base+edge.length)*4)
 const h=new Float32Array(packed.buffer),step=size/n
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)h[(j*(n+1)+i)*4]=heightFn(tx+i*step,tz+j*step)
 for(let i=0;i<edge.length;i++)h[(base+i)*4]=h[edge[i]*4]-2
 return {x:tx,z:tz,size,packed}
}

function unpackNy(packed,k){
 const w=packed[k*4+1],ox=((w<<16)>>16)/32767,oz=(w>>16)/32767
 return Math.sqrt(Math.max(0,1-ox*ox-oz*oz))
}

function sampleTile(h,n,tx,tz,size,wx,wz){
 const step=size/n,fx=(wx-tx)/step,fz=(wz-tz)/step
 const i=min(n-1,max(0,floor(fx))),j=min(n-1,max(0,floor(fz)))
 const u=fx-i,v=fz-j,st=n+1,k=j*st+i
 const h00=h[k*4],h10=h[(k+1)*4],h01=h[(k+st)*4],h11=h[(k+st+1)*4]
 if(u+v<=1)return h00+u*(h10-h00)+v*(h01-h00)
 return h11+(1-u)*(h01-h11)+(1-v)*(h10-h11)
}

test('synthetic oblique paving lowers overlapping triangles, matches across tile seam, and restores on hide',()=>{
 const n=16,size=16,edge=[]
 for(let i=0;i<n;i++)edge.push(i)
 for(let i=0;i<n;i++)edge.push(i*(n+1)+n)
 for(let i=0;i<n;i++)edge.push(n*(n+1)+n-i)
 for(let i=0;i<n;i++)edge.push((n-i)*(n+1))

 // Oblique upward quad straddling x=16 seam, sloping from y=2 to y=3, plus a vertical wall and downward face
 const mesh=makeMesh([
  [[13.3,2.0,4.2],[13.3,2.0,9.7],[18.6,3.0,9.7]],
  [[13.3,2.0,4.2],[18.6,3.0,9.7],[18.6,3.0,4.2]],
  // Vertical side wall down to y=-5 (must be ignored)
  [[13.3,2.0,4.2],[13.3,-5.0,4.2],[13.3,-5.0,9.7]],
  // Downward underside at y=-2 (must be ignored)
  [[13.3,-2.0,4.2],[18.6,-2.0,9.7],[13.3,-2.0,9.7]]
 ])

 const stage={},paved=paving(stage,n,edge)
 const left=makeTile(0,0,size,n,edge,()=>5)
 const right=makeTile(16,0,size,n,edge,()=>5)

 // Before registration: exact identity
 assert.equal(paved.cover(left),left.packed)
 const r0=paved.revision

 // Late registration
 const toggle=registerPaving(stage,mesh)
 toggle(true)
 assert.ok(paved.revision>r0)

 const cL=paved.cover(left),cR=paved.cover(right)
 assert.notEqual(cL,left.packed)
 assert.notEqual(cR,right.packed)
 // Original packed row untouched
 assert.equal(new Float32Array(left.packed.buffer)[0],5)

 const hL=new Float32Array(cL.buffer),hR=new Float32Array(cR.buffer)
 // Shared seam at x=16 (i=n on left, i=0 on right) must match bit-for-bit
 for(let j=0;j<=n;j++){
  assert.equal(hL[(j*(n+1)+n)*4],hR[(j*(n+1))*4],`seam mismatch at j=${j}`)
 }
 // Skirt dropped by the same amount as its top edge vertex
 const base=(n+1)**2
 for(let i=0;i<edge.length;i++){
  assert.ok(Math.abs(hL[(base+i)*4]-(hL[edge[i]*4]-2))<1e-5)
 }
 // Dense check inside the oblique quad: drawn terrain must stay below paving everywhere,
 // and vertical/underside faces must not pull vertices down to -2 or -5
 for(let x=13.35;x<=18.55;x+=.2){
  for(let z=4.25;z<=9.65;z+=.2){
   const paveY=2+(x-13.3)/(18.6-13.3)
   const tile=x<16?left:right,h=x<16?hL:hR
   const y=sampleTile(h,n,tile.x,tile.z,size,x,z)
   assert.ok(y<=paveY-.001,`ground ${y} above pave ${paveY} at (${x},${z})`)
   assert.ok(y>0,`vertical or downward face pulled ground to ${y}`)
  }
 }

 // Hide / unload restores original packed buffer
 const r1=paved.revision
 toggle(false)
 assert.ok(paved.revision>r1)
 assert.equal(paved.cover(left),left.packed)
 assert.equal(paved.cover(right),right.packed)
})

test('overlapping paving at two heights keeps terrain below the lower surface',()=>{
 const n=16,size=16,edge=[]
 const mesh=makeMesh([
  // Lower paving at y=2 over x=[2..10], z=[2..10]
  [[2,2,2],[2,2,10],[10,2,10]],
  [[2,2,2],[10,2,10],[10,2,2]],
  // Upper paving at y=4 over x=[6..14], z=[2..10]
  [[6,4,2],[6,4,10],[14,4,10]],
  [[6,4,2],[14,4,10],[14,4,2]]
 ])
 const stage={},paved=paving(stage,n,edge)
 registerPaving(stage,mesh)(true)
 const tile=makeTile(0,0,size,n,edge,()=>6)
 const h=new Float32Array(paved.cover(tile).buffer)
 for(let x=2.1;x<=9.9;x+=.25){
  for(let z=2.1;z<=9.9;z+=.25){
   const y=sampleTile(h,n,0,0,size,x,z)
   assert.ok(y<=2-.001,`ground ${y} above lower pave 2 at (${x},${z})`)
  }
 }
})

test('vertex-alpha aprons clamp visible faces and ignore transparent fringe',()=>{
 const n=16,size=16,edge=[]
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute([
  // Visible gravel quad at y=2 over x=[2..6], z=[2..6]
  2,2,2, 2,2,6, 6,2,6,  2,2,2, 6,2,6, 6,2,2,
  // Fully transparent fringe quad at y=2 over x=[10..14], z=[10..14]
  10,2,10, 10,2,14, 14,2,14,  10,2,10, 14,2,14, 14,2,10
 ],3))
 g.setAttribute('color',new Float32BufferAttribute([
  1,1,1,.5, 1,1,1,.5, 1,1,1,.5,  1,1,1,.5, 1,1,1,.5, 1,1,1,.5,
  1,1,1,0,  1,1,1,0,  1,1,1,0,   1,1,1,0,  1,1,1,0,  1,1,1,0
 ],4))
 const mesh=new Mesh(g);mesh.updateMatrixWorld(true)
 const stage={},paved=paving(stage,n,edge)
 registerPaving(stage,mesh)(true)
 const tile=makeTile(0,0,size,n,edge,()=>5)
 const h=new Float32Array(paved.cover(tile).buffer)
 assert.ok(sampleTile(h,n,0,0,size,4,4)<=2-.001,'visible apron must clamp terrain')
 assert.equal(sampleTile(h,n,0,0,size,12,12),5,'transparent fringe must leave terrain untouched')
})

test('steep cuts beside paving turn normals to rock while gentle aprons keep grass',()=>{
 const n=16,size=16,st=n+1,edge=[]
 for(let i=0;i<n;i++)edge.push(i)
 for(let i=0;i<n;i++)edge.push(i*st+n)
 // Deep cut: paving at y=2 over x=[6..16], z=[0..10] on a flat y=6 terrace (4 m cliff at x=5->6)
 const deep=makeMesh([
  [[6,2,0],[6,2,10],[16,2,10]],
  [[6,2,0],[16,2,10],[16,2,0]]
 ])
 const stage={},paved=paving(stage,n,edge)
 const toggle=registerPaving(stage,deep)
 toggle(true)
 const tile=makeTile(0,0,size,n,edge,()=>6)
 // Pre-seed an already-vertical natural cliff normal at (4, 5) to verify it is never flattened
 const vertical=Math.round(.999*32767)&65535
 tile.packed[(5*st+4)*4+1]=vertical
 const cov=paved.cover(tile)
 // Both the untouched rim vertex (i=5, j=5) and the lowered vertex (i=6, j=5) of the 4 m cliff must be rock
 assert.ok(unpackNy(cov,5*st+5)<.35,`rim normal ny=${unpackNy(cov,5*st+5)} should be steep rock`)
 assert.ok(unpackNy(cov,5*st+6)<.35,`lowered normal ny=${unpackNy(cov,5*st+6)} should be steep rock`)
 // Skirt carries the steep normal at the tile edge (j=0, i=5)
 assert.equal(cov[(st*st+5)*4+1],cov[5*4+1],'skirt should carry updated edge normal')
 // Flat middle under paving (i=10, j=5) and distant terrace (i=2, j=5) keep flat normal
 assert.equal(cov[(5*st+10)*4+1],0,'flat floor under paving should keep flat normal')
 assert.equal(cov[(5*st+2)*4+1],0,'distant flat terrace should stay untouched')
 assert.equal(cov[(5*st+4)*4+1],vertical,'pre-existing cliff normal must never flatten')
 toggle(false)
 assert.equal(paved.cover(tile),tile.packed)

 // Gentle apron: paving flush with y=6 terrain (drops only CLEAR = 0.065 m)
 const flat=makeMesh([
  [[6,6,4],[6,6,10],[12,6,10]],
  [[6,6,4],[12,6,10],[12,6,4]]
 ])
 const stage2={},paved2=paving(stage2,n,edge)
 registerPaving(stage2,flat)(true)
 const tile2=makeTile(0,0,size,n,edge,()=>6)
 const cov2=paved2.cover(tile2)
 for(let k=0;k<st*st;k++){
  assert.equal(cov2[k*4+1],0,`gentle apron altered flat normal at k=${k}`)
 }
})

test('all cities have zero places where drawn ground exceeds paving across all qualities',()=>{
 const a=new World().atlas
 for(const s of cities){
  if(!s.stores)continue
  const m=new Mason()
  s.vote={flyer:[0,0,1,1],bus:[[0,0,1,1],[0,0,1,1]]}
  if(s.streets)Array.from(streets(m,s,a))
  else for(const row of [{ground:true},{front:true},{sky:true}])Array.from((s.fork?forkStreet:glassRoof)(m,s,row,a))
  const g=m.batches.pave.geometry(),mesh=new Mesh(g)
  mesh.position.set(s.x,0,s.z);mesh.updateMatrixWorld(true)

  const pts=new Map(),r=2
  const {vertices:v,indices:idx,used}=m.batches.pave
  for(let j=0;j<used;j+=3){
   const i0=idx[j]*11,i1=idx[j+1]*11,i2=idx[j+2]*11
   const X=v[i0]+s.x,Y=v[i0+1],Z=v[i0+2]+s.z
   const ux=v[i1]-v[i0],uy=v[i1+1]-v[i0+1],uz=v[i1+2]-v[i0+2]
   const vx=v[i2]-v[i0],vy=v[i2+1]-v[i0+1],vz=v[i2+2]-v[i0+2]
   const det=ux*vz-vx*uz
   if(det>=-1e-6)continue
   const nx=uy*vz-uz*vy,ny=-det,nz=ux*vy-uy*vx
   if(ny*ny<=.25*(nx*nx+ny*ny+nz*nz))continue
   for(let xi=ceil((X+min(0,ux,vx))*r);xi<=floor((X+max(0,ux,vx))*r);xi++){
    for(let zi=ceil((Z+min(0,uz,vz))*r);zi<=floor((Z+max(0,uz,vz))*r);zi++){
     const dx=xi/r-X,dz=zi/r-Z,A=(dx*vz-dz*vx)/det,B=(dz*ux-dx*uz)/det
     if(A<-1e-5||B<-1e-5||A+B>1+1e-5)continue
     const h=Y+A*uy+B*vy,key=xi*1e6+zi,q=pts.get(key)
     if(q)q.y=max(q.y,h);else pts.set(key,{x:xi/r,z:zi/r,y:h})
    }
   }
  }

  for(const [n,size] of [[32,32],[48,32],[64,32],[48,64],[48,128]]){
   const stage={},paved=paving(stage,n,[])
   registerPaving(stage,mesh)(true)
   const tiles=new Map()
   const getTile=(tx,tz)=>{
    const id=tx*1e6+tz
    let t=tiles.get(id)
    if(!t){
     const packed=new Uint32Array((n+1)**2*4),h=new Float32Array(packed.buffer),step=size/n
     for(let jj=0;jj<=n;jj++)for(let ii=0;ii<=n;ii++)h[(jj*(n+1)+ii)*4]=a.height(tx+ii*step,tz+jj*step)
     t=new Float32Array(paved.cover({x:tx,z:tz,size,packed}).buffer)
     tiles.set(id,t)
    }
    return t
   }
   let over=0
   for(const q of pts.values()){
    const tx=floor(q.x/size)*size,tz=floor(q.z/size)*size
    if(sampleTile(getTile(tx,tz),n,tx,tz,size,q.x,q.z)>q.y+.001)over++
   }
   assert.equal(over,0,`${s.id} n=${n} size=${size} had ${over} points with ground above paving`)
  }
 }
})
