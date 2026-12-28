import * as T from 'three'
import {square} from '../shared/lakeside.js'
import {dressGround} from './ground.js'

// A dug bank, in tiles of 16 m. Only sections touched by a tool need 3D
// samples. No volume proportional to lake area. The lattice of one tile is 48
// cells a side with a row around them, counted from its own lowest point.
const n=48,unit=16/n,CELL=.375,scale=unit/CELL,SIZE=n+2,UNDER=2
const edges=[]
for(let a=0;a<8;a++)for(const axis of [1,2,4])if(!(a&axis))edges.push([a,a|axis])
const crossings=Array.from({length:256},(_,mask)=>edges.filter(([a,b])=>((mask>>a)^(mask>>b))&1))

// Surface nets. A cell that straddles the boundary contributes one vertex
// at the centroid of its edge crossings. A sign-changing edge owns a quad
// between the four cells touching it. Neighbouring tiles duplicate only
// their border vertices, evaluating positions and normals in world space.
function surfaceNets({low,high,base,sample,density,border},layers){
 const positions=[],normals=[],surface=[],indices=[],corner=new Float64Array(8)
 const ids=new Uint32Array((n+1)**2*layers),sx=layers,sz=sx*(n+1)
 const apart=(a,b)=>(positions[a*3]-positions[b*3])**2+(positions[a*3+1]-positions[b*3+1])**2+(positions[a*3+2]-positions[b*3+2])**2
 function quad(p,u,v,outward){
  const a=ids[p],c=ids[p-u-v],b=ids[p-(outward?u:v)],d=ids[p-(outward?v:u)]
  // Split over the shorter diagonal on curved and saddle-shaped faces.
  if(apart(a,c)<apart(b,d))indices.push(a,b,c,a,c,d)
  else indices.push(a,b,d,b,c,d)
 }
 for(let z=0;z<=n;z++)for(let x=0;x<=n;x++){
  const i=z*SIZE+x
  const end=Math.max(high[i],high[i+1],high[i+SIZE],high[i+SIZE+1])
  for(let k=Math.min(low[i],low[i+1],low[i+SIZE],low[i+SIZE+1]);k<end;k++){
   let mask=0
   for(let c=0;c<8;c++)if((corner[c]=sample(i+(c&1)+(c&4?SIZE:0),k+(c>>1&1)))<=0)mask|=1<<c
   if(mask===0||mask===255)continue
   const cut=crossings[mask]
   let u=0,v=0,w=0
   for(const [a,b] of cut){
    const f=corner[a]/(corner[a]-corner[b])
    u+=a&1?1:b&1?f:0
    v+=a&2?1:b&2?f:0
    w+=a&4?1:b&4?f:0
   }
   u/=cut.length;v/=cut.length;w/=cut.length
   const px=(x-1+u)*CELL,py=(k+v)*CELL,pz=(z-1+w)*CELL,p=z*sz+x*sx+k+UNDER
   ids[p]=positions.length/3
   positions.push(px,py,pz)
   if(x===0||x===n||z===0||z===n)border(positions,x-1,z-1)
   // Symmetric gradients keep the lighting continuous across both
   // tile seams and the joins between overlapping excavations.
   const h=CELL*.72
   const nx=density(px+h,py,pz)-density(px-h,py,pz)
   const ny=density(px,py+h,pz)-density(px,py-h,pz)
   const nz=density(px,py,pz+h)-density(px,py,pz-h)
   const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1)
   normals.push(nx*inv,ny*inv,nz*inv)
   // Distance below the old surface separates fresh cut stone from lichens
   // and turf, even when the tunnel still has a roof.
   const depth=(1-w)*((1-u)*(base[i]-py)+u*(base[i+1]-py))+w*((1-u)*(base[i+SIZE]-py)+u*(base[i+SIZE+1]-py))
   // Local horizon occlusion and skylight loss under unbroken rock.
   const reach=1.15,shut=(a,b)=>Math.max(0,-density(px+a,py+.3,pz+b))
   const occlusion=shut(-reach,0)+shut(reach,0)+shut(0,-reach)+shut(0,reach)
   surface.push(depth,Math.max(.32,1-Math.min(.32,occlusion*.15)-Math.min(.38,Math.max(0,depth)*.12)-Math.max(0,-ny*inv)*.24))
   if(!x||!z)continue
   const out=(mask&1)!==0
   if(out!==!!(mask&2))quad(p,1,sz,out)
   if(out!==!!(mask&4))quad(p,sz,sx,out)
   if(out!==!!(mask&16))quad(p,sx,1,out)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('surface',new T.Float32BufferAttribute(surface,2))
 geo.setIndex(indices)
 geo.computeBoundingSphere()
 return geo
}

export function bankTile(chart,mat,x,z,edits){
 const count=SIZE*SIZE,at=(i,j)=>(j+1)*SIZE+i+1
 const base=new Float32Array(count),low=new Int16Array(count),high=new Int16Array(count)
 let min=Infinity,max=-Infinity
 const sampleHeight=chart.source.height
 for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){
  const value=base[at(i,j)]=sampleHeight(x+i*unit,z+j*unit)
  min=Math.min(min,value);max=Math.max(max,value)
 }
 for(const e of edits){min=Math.min(min,e.y-e.r);max=Math.max(max,e.y+e.r)}
 const level=Math.floor(min),layers=Math.ceil((max-level)/unit)+6+UNDER
 for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){
  const k=at(i,j),h=base[k]=(base[k]-level)/scale
  low[k]=Math.floor(h/CELL)-1;high[k]=low[k]+3
  for(const e of edits)if((x+i*unit-e.x)**2+(z+j*unit-e.z)**2<(e.r+unit*1.5)**2){
   low[k]=Math.min(low[k],Math.floor((e.y-e.r-level)/unit)-1)
   high[k]=Math.max(high[k],Math.ceil((e.y+e.r-level)/unit)+1)
  }
 }
 // Surface nets share a half-cell border with the adjacent excavated
 // section. Where they meet a coarse height grid, carry the outer row
 // all the way to the skirt instead. Tool footprints include a 2 m halo.
 const connects=(dx,dz)=>chart.map.has(square(x+dx,z+dz))
 const west=connects(-16,0),east=connects(16,0),north=connects(0,-16),south=connects(0,16)
 const geo=surfaceNets({base,low,high,
  border(buffer,i,j){
   const k=buffer.length-3
   const u=!west&&i===-1?0:!east&&i===n-1?16:null
   const v=!north&&j===-1?0:!south&&j===n-1?16:null
   if(u===null&&v===null)return
   if(u!==null)buffer[k]=u/scale
   if(v!==null)buffer[k+2]=v/scale
   buffer[k+1]=(sampleHeight(x+buffer[k]*scale,z+buffer[k+2]*scale)-level-.036)/scale
  },
  sample(k,v){
   const a=x+(k%SIZE-1)*unit,b=z+(Math.floor(k/SIZE)-1)*unit
   return chart.density(a,level+v*unit,b,base[k]*scale+level)/scale
  },
  density:(u,y,v)=>chart.density(x+u*scale,level+y*scale,z+v*scale)/scale
 },layers)
 dressGround(geo,x,z,scale,chart,level)
 const mesh=new T.Mesh(geo,mat)
 mesh.scale.setScalar(scale);mesh.position.set(x,level,z)
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
