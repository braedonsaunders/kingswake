// What stops a walker is what is drawn. Every place is raised by its own drawing
// code, with nothing on a screen, and sliced at the height of a body. A new
// place, or a new thing in an old one, is covered by building the game.
import {packSolids,offer,softly,turned,unturned,STEP,HEAD} from '../shared/solid.js'
import {sites,toWorld,siteFloor} from '../shared/sites.js'
import '../shared/settle/index.js'
import {seatSettle} from '../shared/settle/kit.js'
import {buildersFor} from '../src/wonders.js'
import library from '../src/library.js'

// A drawing that letters a board asks for a canvas. Nobody is going to read it.
const nothing=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='width'||k==='height'?1:nothing,apply:()=>nothing,set:()=>true})
const leaf=()=>({width:1,height:1,getContext:()=>nothing,style:{},addEventListener(){},setAttribute(){}})
globalThis.document??={createElement:leaf,createElementNS:leaf,fonts:{load:async()=>[],ready:Promise.resolve()}}

const {Mason}=await import('../src/portsMason.js')
const T=await import('three')

const {floor,ceil,round,min,max,abs,atan2,hypot,PI}=Math
// Cloth, rope, flame, falling water and painted light are walked through.
const AIR=new Set(['flag','washing','hemp','shade','shaft','spring','fire','wick','clearPane'])
const LEAF=new Set(['green','bough'])
export const CELL=.16
const FINE=.04

// One place's drawn geometry, as runs of height in small squares of ground.
export function sieve(floorAt,ground){
 // A sheet of squares for every way anything has been found to stand.
 const sheets=new Map()
 let cells,turn=0
 // Each run also remembers how much of its square is really filled: a whole
 // square for the end of a pew would close the aisle beside it.
 function mark(i,j,leaf,shape){
  let lo=Infinity,hi=-Infinity,x0=lo,x1=hi,z0=lo,z1=hi
  for(const [x,y,z] of shape){lo=min(lo,y);hi=max(hi,y);x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)}
  const key=(i+32768)*65536+j+32768
  let runs=cells.get(key)
  if(!runs)cells.set(key,runs=[])
  for(let k=0;k<runs.length;k+=7)if(runs[k+2]===leaf&&lo<=runs[k+1]+.12&&hi>=runs[k]-.12){
   runs[k]=min(runs[k],lo);runs[k+1]=max(runs[k+1],hi);runs[k+3]=min(runs[k+3],x0);runs[k+4]=min(runs[k+4],z0);runs[k+5]=max(runs[k+5],x1);runs[k+6]=max(runs[k+6],z1);return
  }
  runs.push(lo,hi,leaf,x0,z0,x1,z1)
 }
 // Keep the part of a flat polygon on one side of a line along x or z.
 function cut(poly,axis,at,keep){
  const out=[]
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],u=(a[axis]-at)*keep,v=(b[axis]-at)*keep
   if(u>=0)out.push(a)
   if(u*v<0){const t=u/(u-v);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t])}
  }
  return out
 }
 function triangle(a,b,c,leaf,cloth){
  let x0=min(a[0],b[0],c[0]),x1=max(a[0],b[0],c[0]),z0=min(a[2],b[2],c[2]),z1=max(a[2],b[2],c[2])
  const y0=min(a[1],b[1],c[1]),y1=max(a[1],b[1],c[1])
  const [mx,mz]=unturned((x0+x1)/2,(z0+z1)/2,turn),g=ground(mx,mz)
  // Under every foot, or over every head, needs no further thought.
  if(y1<g-1.5&&x1-x0<4&&z1-z0<4)return
  // What can be stepped over does not widen what stands above it: a floor board
  // under the end of a pew would otherwise close the aisle.
  const knee=floorAt(mx,mz,max(y0,g))+STEP
  if(y1<=knee)return
  // One stoops under canvas: a tent's roof is no wall.
  const chest=knee+.5
  if(cloth&&y0>=chest)return
  let shape=[a,b,c]
  if(y0<knee||cloth&&y1>chest){
   if(cloth)shape=cut(shape,1,chest,-1)
   shape=cut(shape,1,knee,1)
   x0=Infinity;x1=-Infinity;z0=Infinity;z1=-Infinity
   for(const p of shape){x0=min(x0,p[0]);x1=max(x1,p[0]);z0=min(z0,p[2]);z1=max(z1,p[2])}
  }
  const i0=floor(x0/CELL),i1=floor((x1-1e-4)/CELL),j0=floor(z0/CELL),j1=floor((z1-1e-4)/CELL)
  if(i1<=i0&&j1<=j0){mark(i0,j0,leaf,shape);return}
  for(let i=i0;i<=max(i0,i1);i++){
   let strip=shape
   if(i1>i0)strip=cut(cut(strip,0,i*CELL,1),0,(i+1)*CELL,-1)
   if(strip.length<2)continue
   let lo=Infinity,hi=-Infinity
   for(const p of strip){lo=min(lo,p[2]);hi=max(hi,p[2])}
   for(let j=floor((lo+1e-4)/CELL);j<=max(floor((lo+1e-4)/CELL),floor((hi-1e-4)/CELL));j++){
    const bit=cut(cut(strip,2,j*CELL,1),2,(j+1)*CELL,-1)
    if(bit.length>1)mark(i,j,leaf,bit)
   }
  }
 }
 const corner=new T.Vector3()
 return {
  // Everything laid into a Mason, moved by where its own group was set down,
  // and measured along the way that thing is squared.
  mason(m,matrix){
   const faces=[]
   const move=(x,y,z)=>{corner.set(x,y,z);if(matrix)corner.applyMatrix4(matrix);return [corner.x,corner.y,corner.z]}
   for(const [name,batch] of Object.entries(m.batches)){
    if(AIR.has(name))continue
    const leaf=LEAF.has(name)?1:0,cloth=name==='canvas',v=batch.vertices
    // A roof keeps the height of its eave where the height of a vertex was.
    const at=i=>move(v[i*11],v[i*11+1],v[i*11+2])
    for(let i=0;i<batch.used;i+=3)faces.push([at(batch.indices[i]),at(batch.indices[i+1]),at(batch.indices[i+2]),leaf,cloth])
   }
   // Barrels, stools and sacks out of the library take the room of their boxes.
   for(const q of m.goods){
    const o=library.props[q.name];if(!o)continue
    const p=[0,1,2,3,4,5,6,7].map(i=>{corner.set(i&1?o.high[0]:o.low[0],i&2?o.high[1]:o.low[1],i&4?o.high[2]:o.low[2]).applyMatrix4(q.matrix);return move(corner.x,corner.y,corner.z)})
    for(const [a,b,c,d] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])faces.push([p[a],p[b],p[c],0],[p[a],p[c],p[d],0])
   }
   if(!faces.length)return
   turn=squared(faces)
   cells=sheets.get(turn)
   if(!cells)sheets.set(turn,cells=new Map())
   const lie=p=>{const [u,w]=turned(p[0],p[2],turn);return [u,p[1],w]}
   for(const [a,b,c,leaf,cloth] of faces)triangle(lie(a),lie(b),lie(c),leaf,cloth)
  },
  // Hedges and bushes are one drawing stood in many spots. Leaves face every
  // way, so nothing squares them, and they are small enough that their corners
  // tell where they are. Garden rows are under the knee.
  plants(list){
   turn=0;cells=sheets.get(turn)
   if(!cells)sheets.set(turn,cells=new Map())
   for(const e of list){
    if(e.kind==='garden')continue
    const leaf=e.batch==='bough'?1:0,p=e.geometry.attributes.position
    for(const m of e.matrices){
     const [x,y,z]=m.elements.slice(12,15),knee=floorAt(x,z,y)+STEP,here=new Map()
     for(let i=0;i<p.count;i++){
      corner.fromBufferAttribute(p,i).applyMatrix4(m)
      if(corner.y<knee)continue
      const key=(floor(corner.x/CELL)+32768)*65536+floor(corner.z/CELL)+32768,shape=here.get(key)
      if(shape)shape.push([corner.x,corner.y,corner.z]);else here.set(key,[[corner.x,corner.y,corner.z]])
     }
     for(const [key,shape] of here)mark(floor(key/65536)-32768,key%65536-32768,leaf,shape)
    }
   }
  },
  // Rectangles [x0,z0,x1,z1,y0,y1,soft] of whatever can be walked into.
  rects(){
   const out=[]
   for(const [turn,cells] of sheets){
    const groups=new Map()
    for(const [key,runs] of cells){
     const i=floor(key/65536)-32768,j=key%65536-32768,[x,z]=unturned((i+.5)*CELL,(j+.5)*CELL,turn)
     for(let k=0;k<runs.length;k+=7){
      const lo=runs[k],hi=runs[k+1]
      // The highest floor that this could be in the way on.
      const f=floorAt(x,z,hi-STEP)
      if(hi<=f+STEP||lo>=f+HEAD)continue
      const soft=runs[k+2]&&softly(hi-f)?1:0
      if(runs[k+2]&&hi<f+STEP+.05)continue
      // Coarse enough that a fence on a slope is still one run of a few pieces,
      // but close where it decides: a beam just over the head, a sill just over
      // the knee.
      const y0=lo>f+1.2?floor(lo*50)/50:floor(max(lo,f-.5)*2)/2,y1=hi<f+STEP+.4?ceil(hi*10)/10:ceil(min(hi,f+HEAD+.5)*2)/2,name=y0+','+y1+','+soft
      let group=groups.get(name)
      if(!group)groups.set(name,group=[])
      group.push([floor(runs[k+3]/FINE+.01),floor(runs[k+4]/FINE+.01),ceil(runs[k+5]/FINE-.01),ceil(runs[k+6]/FINE-.01)])
     }
    }
    for(const [name,group] of groups){
     const [y0,y1,soft]=name.split(',').map(Number)
     // Join squares that meet side by side into bars, then bars into slabs.
     for(const r of join(join(group,0,1),1,0))out.push([r[0]*FINE,r[1]*FINE,r[2]*FINE,r[3]*FINE,y0,y1,soft,turn])
    }
   }
   return out
  }
 }
}

// The way a thing is squared: where most of its upright faces look, to the
// degree, short of a quarter turn.
function squared(faces){
 const votes=new Float64Array(90)
 for(const [a,b,c] of faces){
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
  const nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x,size=hypot(nx,ny,nz)
  if(size>0&&abs(ny)<size*.3)votes[((round(90-atan2(nz,nx)*180/PI)%90)+90)%90]+=size
 }
 return votes.indexOf(max(...votes))
}

// Rectangles equally wide across one way that meet end to end along the other.
function join(list,along,across){
 list.sort((a,b)=>a[across]-b[across]||a[across+2]-b[across+2]||a[along]-b[along])
 const out=[]
 let last
 for(const r of list){
  if(last&&last[across]===r[across]&&last[across+2]===r[across+2]&&r[along]<=last[along+2])last[along+2]=max(last[along+2],r[along+2])
  else out.push(last=r)
 }
 return out
}

const palette=new Proxy({},{get:(o,k)=>o[k]??=new T.MeshStandardMaterial({name:k})})

// The drawing of one place, run to its end with a kit that only listens. A
// village names each thing as it finishes it, for whoever wants them one by one.
export function raise(site,atlas,builders,each){
 const ground=site.settle?.floating?()=>0:(x,z)=>atlas.height(site.x+site.c*x+site.n*z,site.z-site.n*x+site.c*z)-site.y
 const b=new Mason({},{}),parts=[],errors=[]
 const part=(draw,x=0,y=0,z=0,a=0)=>{
  const m=new Mason();draw(m)
  const o=m.finish(palette);o.position.set(x,y,z);o.rotation.y=a;parts.push([m,o]);return o
 }
 const kit={b,root:new T.Group(),site,ground,chart:atlas,scene:new T.Scene(),palette,quality:'balanced',g:{clock:0,day:1,w:{time:600}},rng:()=>.5,lights:[],doors:[],chimneys:[],
  toWorld:(x,z)=>toWorld(site,x,z),part,moving:part,onTick(){},onEvent(){},onHide(){},boat:()=>new T.Group()}
 // Faces that find no picture to wear are no concern of a wall.
 const warn=console.warn;console.warn=()=>{}
 try{
  for(const name of builders[site.build||site.id](kit))if(each&&typeof name==='string'){
   const hung=new Set(kit.doors.map(d=>d.pivot))
   each(name,kit.b,parts.splice(0).filter(([,o])=>!hung.has(o)),ground,kit)
   kit.b=new Mason({},{})
  }
 }
 catch(e){errors.push(e)}
 finally{console.warn=warn}
 // A door leaf swings. It is the door's business, not the wall's.
 const leaves=new Set(kit.doors.map(d=>d.pivot))
 return {b,parts:parts.filter(([,o])=>!leaves.has(o)),ground,errors}
}

export function floorsOf(site,ground){
 return (x,z,y)=>{
  const q=toWorld(site,x,z),g=ground(x,z)
  return max(g,siteFloor(q.x,q.z,site.y+y,0)-site.y)
 }
}

export function bakeSite(site,atlas,builders){
 let s
 const lay=(name,b,parts,ground,kit)=>{
  s??=sieve(floorsOf(site,ground),ground)
  s.mason(b)
  if(kit?.yardFoliage?.length){s.plants(kit.yardFoliage);kit.yardFoliage=[]}
  for(const [m,o] of parts){o.updateMatrix();s.mason(m,o.matrix)}
 }
 // Thing by thing where the drawing says which is which, each squared by itself.
 const {b,parts,ground,errors}=raise(site,atlas,builders,lay)
 lay('',b,parts,ground)
 return {rects:s.rects(),errors}
}

// Places that move, or that drive about, keep what they were given by hand.
export const still=s=>!s.drift&&!s.crawler&&!s.echo&&!s.city&&!s.land

// A village is drawn by its still things alone. Everything else by its builder.
export async function drawers(){
 const out=new Map(),{stillThings}=await import('../src/settle/index.js')
 for(const s of sites.filter(still)){
  const name=s.build||s.id
  if(out.has(name))continue
  let builders
  while(!(builders=buildersFor(name)))await new Promise(done=>setTimeout(done,5))
  out.set(name,name==='settle'?{settle:stillThings}:builders)
 }
 return out
}

export async function bakeLazily(atlas){
 const books=await drawers()
 for(const s of sites.filter(still))offer(s.id,()=>bakeSite(s,atlas,books.get(s.build||s.id)).rects)
}

export async function bakeAll(atlas){
 seatSettle(atlas.height)
 const books=await drawers(),places=[],failed=[]
 for(const s of sites.filter(still)){
  const {rects,errors}=bakeSite(s,atlas,books.get(s.build||s.id))
  if(errors.length)failed.push(s.id+': '+errors[0].message)
  places.push([s.id,rects])
 }
 return {bytes:packSolids(places),places,failed}
}
