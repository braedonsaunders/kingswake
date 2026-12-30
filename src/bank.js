import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {bandHeight,square,strokeLow,strokeHigh,HALO} from '../shared/lakeside.js'
import {deepVein,richVein} from '../shared/resources.js'
import {dressPoint} from './ground.js'

// A dug bank, in tiles of 16 m. Only sections touched by a tool need 3D
// samples. No volume proportional to lake area. The lattice of one tile is 48
// cells a side with a row around them. Bands also share one layer of cells.
const n=48,unit=16/n,CELL=.375,scale=unit/CELL,SIZE=n+2,UNDER=2
const rows=Math.round(bandHeight/unit),empty={ks:[]}
const edges=[]
for(let a=0;a<8;a++)for(const axis of [1,2,4])if(!(a&axis))edges.push([a,a|axis])
const crossings=Array.from({length:256},(_,mask)=>edges.filter(([a,b])=>((mask>>a)^(mask>>b))&1))

// How far from its rim a stroke can change a corner of the surface: the ground
// itself, then the light under an overhang a little further out.
const SHADE=1.15,REACH=HALO+SHADE+.7
// What is kept of each corner: place, normal, depth and shade.
const PARTS=8
// Shift only by whole repeats of the rock texture at this mesh scale.
export const bankOrigin=(x,z)=>({x:768*Math.round(x/768),z:768*Math.round(z/768)})

// A saved hole can straddle two roots. A bank is not enough on its
// own: until all four siblings at each split arrive, the parent still
// draws its old surface. Request the complete paths in the same turn.
export function landingBanks(map,x,z,span,visit){
 const X=Math.floor(x/16)*16,Z=Math.floor(z/16)*16
 const wanted=new Set(),seen=new Set()
 for(let u=X-16;u<=X+16;u+=16)for(let v=Z-16;v<=Z+16;v+=16){
  const key=square(u,v)
  if(!map.has(key)||Math.hypot(Math.max(0,u-x,x-u-16),Math.max(0,v-z,z-v-16))>14)continue
  wanted.add(key)
  for(let s=16;s<span;s*=2){
   const a=Math.floor(u/(2*s))*2*s,b=Math.floor(v/(2*s))*2*s
   const parent=a+':'+b+':'+s
   if(seen.has(parent))break
   seen.add(parent)
   visit(a,b,s);visit(a+s,b,s);visit(a,b+s,s);visit(a+s,b+s,s)
   if(s*2===span)visit(a,b,span)
  }
 }
 return wanted
}

// The dug ground of one tile. It remembers what it worked out, so that a stroke
// costs what the stroke touched and not everything that was ever dug here.
//
// Surface nets. A cell that straddles the boundary contributes one vertex
// at the centroid of its edge crossings. A sign-changing edge owns a quad
// between the four cells touching it. Neighbouring tiles duplicate only
// their border vertices, evaluating positions and normals in world space.
export function bankGeometry(position,normal,surface,A,B,indices){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(position,3))
 geo.setAttribute('normal',new T.BufferAttribute(normal,3))
 geo.setAttribute('surface',new T.BufferAttribute(surface,2))
 geo.setAttribute('groundA',new T.BufferAttribute(A,4,true))
 geo.setAttribute('groundB',new T.BufferAttribute(B,4,true))
 geo.setIndex(indices)
 geo.computeBoundingSphere()
 return geo
}

function bankSlice(chart,mat,x,z,origin,level,ground,deep){
 const count=SIZE*SIZE,cells=(n+1)**2,sampleHeight=chart.source.height,country=(chart.source||chart).country
 const low=new Int16Array(count),high=new Int16Array(count),base=new Float32Array(count)
 const mesh=new T.Mesh(new T.BufferGeometry(),mat)
 mesh.scale.setScalar(scale);mesh.castShadow=mesh.receiveShadow=true
 // Per cell: its corners, the layer and the pattern of each, and what grows there.
 const kept=Array(cells).fill(null),dirty=new Uint8Array(cells),corner=new Float64Array(8)
 const layers=rows+UNDER+1,ids=new Uint32Array(2*(n+1)*layers)
 let done=-1,links=-1,field
 const at=(k,v)=>{
  const column=field[k]??=new Float32Array(layers).fill(NaN),p=v+UNDER
  let d=column[p]
  if(d!==d)d=column[p]=chart.density(x+(k%SIZE-1)*unit,level+v*unit,z+(Math.floor(k/SIZE)-1)*unit,ground[k])/scale
  return d
 }
 // Only the lighting samples between lattice points. Reuse the four
 // surveyed heights here instead of visiting the coast ten more times
 // per vertex. Keep a five-cell margin for the shade probes on shared
 // vertices so that even snow displacement agrees across seams.
 function density(u,y,v){
  if(deep)return chart.density(x+u*scale,level+y*scale,z+v*scale,level+12)/scale
  const a=u/CELL+1,b=v/CELL+1,i=Math.floor(a),j=Math.floor(b)
  let h
  if(i>=6&&i<SIZE-6&&j>=6&&j<SIZE-6){
   const k=i+j*SIZE,f=a-i,g=b-j
   h=(1-g)*((1-f)*ground[k]+f*ground[k+1])+g*((1-f)*ground[k+SIZE]+f*ground[k+SIZE+1])
  }
  return chart.density(x+u*scale,level+y*scale,z+v*scale,h)/scale
 }
 // Surface nets share a half-cell border with the adjacent excavated
 // section. Where they meet a coarse height grid, carry the outer row
 // all the way to the skirt instead. Tool footprints include a 2 m halo.
 function cell(cx,cz){
  const i=cz*SIZE+cx,v=[],ks=[],masks=[]
  const end=Math.min(rows,Math.max(high[i],high[i+1],high[i+SIZE],high[i+SIZE+1]))
  const start=Math.max(-1,Math.min(low[i],low[i+1],low[i+SIZE],low[i+SIZE+1]))
  if(start>=end)return empty
  for(let k=start;k<end;k++){
   let mask=0
   for(let c=0;c<8;c++)if((corner[c]=at(i+(c&1)+(c&4?SIZE:0),k+(c>>1&1)))<=0)mask|=1<<c
   if(mask===0||mask===255)continue
   const cut=crossings[mask]
   let u=0,w=0,h=0
   for(const [a,b] of cut){
    const f=corner[a]/(corner[a]-corner[b])
    u+=a&1?1:b&1?f:0
    h+=a&2?1:b&2?f:0
    w+=a&4?1:b&4?f:0
   }
   u/=cut.length;h/=cut.length;w/=cut.length
   let px=(cx-1+u)*CELL,py=(k+h)*CELL,pz=(cz-1+w)*CELL
   const a=!(links&1)&&cx===0?0:!(links&2)&&cx===n?16:null,b=!(links&4)&&cz===0?0:!(links&8)&&cz===n?16:null
   if(a!==null||b!==null){
    if(a!==null)px=a/scale
    if(b!==null)pz=b/scale
    py=(sampleHeight(x+px*scale,z+pz*scale)-level-.036)/scale
   }
   // Symmetric gradients keep the lighting continuous across both
   // tile seams and the joins between overlapping excavations.
   const e=CELL*.72
   const nx=density(px+e,py,pz)-density(px-e,py,pz)
   const ny=density(px,py+e,pz)-density(px,py-e,pz)
   const nz=density(px,py,pz+e)-density(px,py,pz-e)
   const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1)
   // Distance below the old surface separates fresh cut stone from lichens
   // and turf, even when the tunnel still has a roof.
   const depth=(1-w)*((1-u)*(base[i]-py)+u*(base[i+1]-py))+w*((1-u)*(base[i+SIZE]-py)+u*(base[i+SIZE+1]-py))
   // Break up the regular scallops left by identical tools. Cut into
   // the rock, never into the headroom, and leave walkable floors flat.
   if(depth>5&&ny*inv<.45){
    const X=x+px*scale,Y=level+py*scale,Z=z+pz*scale
    const split=Math.sin(X*2.8+Z*2.2+Y*1.6)+Math.sin(Y*4.1-X*1.8+Z*3.2)
    // Adjacent blows sometimes knock off a whole flake. Offset its
    // shoulder along the wall so successive steps do not line up.
    const chips=Math.sin(X*12+Y*9-Z*7+split*2)
    const flake=Math.max(0,split+.52*chips)
    const cleft=Math.min(.084,.027+.024*chips+.04*flake)*Math.min(1,(depth-5)*.4)*inv
    py+=.065*chips*Math.max(0,1-Math.abs(ny*inv)*2)
    px-=nx*cleft;py-=ny*cleft;pz-=nz*cleft
   }
   // Local horizon occlusion and skylight loss under unbroken rock.
   const shut=(a,b)=>Math.max(0,-density(px+a,py+.3,pz+b))
   const occlusion=shut(-SHADE,0)+shut(SHADE,0)+shut(0,-SHADE)+shut(0,SHADE)
   ks.push(k);masks.push(mask)
   v.push(px,py,pz,nx*inv,ny*inv,nz*inv,depth,Math.max(.32,1-Math.min(.32,occlusion*.15)-Math.min(.38,Math.max(0,depth)*.12)-Math.max(0,-ny*inv)*.24))
  }
  if(!ks.length)return empty
  const m=ks.length,a=new Uint8Array(4*m),b=new Uint8Array(4*m)
  if(country&&!deep)for(let i=0;i<m;i++)dressPoint(a,b,i,x+v[i*PARTS]*scale,z+v[i*PARTS+2]*scale,level+v[i*PARTS+1]*scale,country)
  // All banks in view share one transform. Rounding before the tile
  // offset, or projecting from two origins, can separate identical rim
  // vertices by a fraction of a pixel and let the sky through.
  for(let i=0;i<v.length;i+=PARTS){
   const u=x+v[i]*scale,h=level+v[i+1]*scale,w=z+v[i+2]*scale,depth=v[i+6]*scale
   const rich=richVein(u,h,w,depth),ore=rich||deepVein(u,h,w,depth)
   // At depth there is no leaf cover or pond water. The four channels
   // can carry mineral colours without another WebGPU interpolator.
   if(v[i+6]*scale>=7)b.fill(0,i/2,i/2+4)
   if(ore>=0)b[i/2+ore]=255
   if(rich)b[i/2]=128
   v[i]=Math.round((v[i]+(x-origin.x)/scale)*4096)/4096
   v[i+1]=Math.round((v[i+1]+level/scale)*4096)/4096
   v[i+2]=Math.round((v[i+2]+(z-origin.z)/scale)*4096)/4096
  }
  return {v:new Float32Array(v),ks,masks,a,b}
 }
 function assemble(){
  let total=0
  for(const c of kept)total+=c.ks.length
  const position=new Float32Array(total*3),normal=new Float32Array(total*3),surface=new Float32Array(total*2),A=new Uint8Array(total*4),B=new Uint8Array(total*4),indices=[]
  const sx=layers,sz=sx*(n+1)
  const apart=(a,b)=>(position[a*3]-position[b*3])**2+(position[a*3+1]-position[b*3+1])**2+(position[a*3+2]-position[b*3+2])**2
  function quad(p,u,v,outward){
   const a=ids[p],c=ids[p-u-v],b=ids[p-(outward?u:v)],d=ids[p-(outward?v:u)]
   // Split over the shorter diagonal on curved and saddle-shaped faces.
   if(apart(a,c)<apart(b,d))indices.push(a,b,c,a,c,d)
   else indices.push(a,b,d,b,c,d)
  }
  let q=0
  for(let cz=0,i=0;cz<=n;cz++)for(let cx=0;cx<=n;cx++,i++){
   if(!cx)ids.copyWithin(0,sz)
   const c=kept[i],{v,ks,masks}=c
   if(!ks.length)continue
   A.set(c.a,q*4);B.set(c.b,q*4)
   for(let j=0;j<ks.length;j++,q++){
    const o=j*PARTS,p=sz+cx*sx+ks[j]+UNDER,mask=masks[j]
    ids[p]=q
    position[q*3]=v[o];position[q*3+1]=v[o+1];position[q*3+2]=v[o+2]
    normal[q*3]=v[o+3];normal[q*3+1]=v[o+4];normal[q*3+2]=v[o+5]
    surface[q*2]=v[o+6];surface[q*2+1]=v[o+7]
    if(!cx||!cz||ks[j]<0)continue
    const out=(mask&1)!==0
    if(out!==!!(mask&2))quad(p,1,sz,out)
    if(out!==!!(mask&4))quad(p,sz,sx,out)
    if(out!==!!(mask&16))quad(p,sx,1,out)
   }
  }
  return bankGeometry(position,normal,surface,A,B,indices)
 }
 // The part of the lattice within r metres of a stroke's middle.
 function near(e,r,edge,visit){
  const i0=Math.max(-1,Math.floor((e.x-x-r)/unit)),i1=Math.min(edge,Math.ceil((e.x-x+r)/unit))
  for(let j=Math.max(-1,Math.floor((e.z-z-r)/unit)),last=Math.min(edge,Math.ceil((e.z-z+r)/unit));j<=last;j++)
   for(let i=i0;i<=i1;i++)if((x+i*unit-e.x)**2+(z+j*unit-e.z)**2<r*r)visit(i,j)
 }
 function update(edits){
  const has=(dx,dz)=>chart.map.has(square(x+dx,z+dz)),now=(has(-16,0)?1:0)|(has(16,0)?2:0)|(has(0,-16)?4:0)|(has(0,16)?8:0)
  if(now===links&&edits.length===done)return mesh
  const whole=done<0||edits.length<done||now!==links,fresh=whole?edits:edits.slice(done)
  if(whole){
   links=now
   field=Array(count);dirty.fill(1)
   for(let k=0;k<count;k++){
    const h=base[k]=(ground[k]-level)/scale
    low[k]=Math.floor(h/CELL)-1;high[k]=low[k]+3
    if(deep){low[k]=rows;high[k]=-1}
    else if(low[k]>rows)low[k]=high[k]=rows
    else if(high[k]<-1)low[k]=high[k]=-1
   }
  }
  for(const e of fresh){
   const bottom=Math.floor((strokeLow(e)-level)/unit)-1,top=Math.ceil((strokeHigh(e)-level)/unit)+1
   near(e,e.r+unit*1.5,n,(i,j)=>{const k=(j+1)*SIZE+i+1;low[k]=Math.min(low[k],bottom);high[k]=Math.max(high[k],top)})
   if(whole)continue
   near(e,e.r+HALO+unit,n,(i,j)=>{field[(j+1)*SIZE+i+1]?.fill(NaN)})
   near(e,e.r+REACH,n-1,(i,j)=>{dirty[(j+1)*(n+1)+i+1]=1})
  }
  for(let i=0;i<cells;i++)if(dirty[i]){dirty[i]=0;kept[i]=cell(i%(n+1),Math.floor(i/(n+1)))}
  done=edits.length
  mesh.geometry.dispose();mesh.geometry=assemble()
  mesh.position.set(origin.x,0,origin.z)
  return mesh
 }
 return {mesh,update}
}

// Keep the survey and the rim in common. A stroke in the bottom of a
// shaft only changes the bands it touches. Rows at a join belong to the
// upper band, exactly as the west and north edges belong to one tile.
export function bankGround(chart,mat,x,z,origin=bankOrigin(x,z),rock=mat){
 const mesh=new T.Group(),ground=new Float32Array(SIZE*SIZE)
 const bands=new Map(),shown=new Map()
 let low=Infinity,high=-Infinity,done=0,lastCut
 for(let j=-1,k=0;j<=n;j++)for(let i=-1;i<=n;i++,k++){
  const h=ground[k]=chart.source.height(x+i*unit,z+j*unit)
  low=Math.min(low,h);high=Math.max(high,h)
 }
 const first=Math.floor((low-unit)/bandHeight),last=Math.floor((high+unit)/bandHeight)
 for(let i=first;i<=last;i++)bands.set(i,[])
 const release=(i,s)=>{
  mesh.remove(s.mesh);s.mesh.geometry.dispose();shown.delete(i)
 }
 function update(edits,eye=0,inside=false,all=false){
  if(done&&edits[done-1]!==lastCut){
   for(const [i,s] of shown)release(i,s)
   bands.clear();done=0
   for(let i=first;i<=last;i++)bands.set(i,[])
  }
  lastCut=edits.at(-1)
  for(;done<edits.length;done++){
   const e=edits[done],lo=Math.floor((strokeLow(e)-2)/bandHeight),hi=Math.floor((strokeHigh(e)+2)/bandHeight)
   for(let i=lo;i<=hi;i++){
    if(!bands.has(i))bands.set(i,[])
    bands.get(i).push(e)
   }
  }
  for(const [i,list] of bands){
   const level=i*bandHeight
   let slice=shown.get(i)
   if(!all&&Math.abs(i-eye)>6&&(inside||i<first-1||i>last+1)){
    if(slice)release(i,slice)
    continue
   }
   if(!slice){
    const deep=level+bandHeight+2<low
    slice=bankSlice(chart,deep?rock:mat,x,z,origin,level,ground,deep)
    shown.set(i,slice);mesh.add(slice.mesh)
   }
   slice.update(list)
   slice.mesh.visible=slice.mesh.geometry.index.count>0
  }
  return mesh
 }
 return {mesh,update,dispose(){for(const [i,s] of shown)release(i,s)}}
}

// A single snapshot for geometry queries outside the streaming scene.
export function bankTile(chart,mat,x,z,edits,origin={x:0,z:0}){
 const bank=bankGround(chart,mat,x,z,origin)
 const parts=bank.update(edits,0,false,true).children.filter(m=>m.visible)
 const mesh=new T.Mesh(mergeGeometries(parts.map(m=>m.geometry)),mat)
 mesh.position.set(origin.x,0,origin.z);mesh.scale.setScalar(scale)
 bank.dispose()
 return mesh
}
