import {addReaches,waterJoin} from './mattawa.js'
// The country behind the shore: every pond and river above the lake, every
// creek, and what grows on which ground. All of it is surveyed; the sources
// are in docs/geography.md. Baked by tools/bake-land.py.
import {surveyed} from './forestStand.js'
import {readRelief,coverage,sheetKey,sheetSide} from './lidar.js'
import {inlandHeight,inlandSide} from './inland.js'
import {cragRise,isRough,rimEdge} from './crags.js'
import {field} from './field.js'

export const covers=['forest','marsh','swamp','fen','bog','field','meadow','thicket','rock','beach','road']
const soils=['none','rock','sand','clay','gravel','peat','till']
const waterKinds=['Lake','Pond','River','Beaver pond','Reservoir','Bog pool']
const {floor,min,max,abs,sqrt}=Math
const nx=5120,nz=2304,step=20,hx=nx*step/2,hz=nz*step/2
const plane=(nx>>2)*(nz>>2)
const cell=96,coarse=960,reach=40
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

export function decodeCountry(buffer,tiled=null,laser=null,sheets,inland,crags,woods){
 let head,block,cover,canopy
 if(tiled){
  ({head,block,cover,canopy}=tiled)
 }else{
  const [magic,size]=new Uint32Array(buffer,0,2)
  if(magic!==0x4e414c4b)throw Error('Unrecognized land survey')
  head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,size)))
  let at=8+size
  block={}
  for(const [k,n] of Object.entries(head.layout)){block[k]=at;at+=n}
  cover=new Uint8Array(buffer,block.cover,nx*nz)
  canopy=new Uint8Array(buffer,block.canopy,5*plane)
 }
 // Rings and streams share one layout: a start, then strides in quarter metres.
 function paths(name,n){
  const counts=new Uint32Array(buffer,block[name+'Count'],n),start=new Int32Array(buffer,block[name+'Start'],2*n)
  const moves=new Int16Array(buffer,block[name+'Moves'],(head.layout[name+'Moves']&~3)/2),list=[]
  for(let i=0,k=0;i<n;i++){
   const p=new Float32Array(counts[i]*2)
   let x=start[2*i],z=start[2*i+1]
   p[0]=x/4;p[1]=z/4
   for(let j=1;j<counts[i];j++){x+=moves[k++];z+=moves[k++];p[2*j]=x/4;p[2*j+1]=z/4}
   list.push(p)
  }
  return list
 }
 const rings=paths('ring',head.rings),lines=paths('stream',head.streams)
 const slopes=new Int16Array(buffer,block.ringLevels,head.layout.ringLevels>>1),falls=new Int16Array(buffer,block.streamLevels,head.layout.streamLevels>>1)
 const widths=new Uint8Array(buffer,block.streamWidth,head.streams),called=new Uint16Array(buffer,block.streamName,head.streams)
 const box=list=>{
  let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity
  for(const p of list)for(let i=0;i<p.length;i+=2){a=min(a,p[i]);c=max(c,p[i]);b=min(b,p[i+1]);d=max(d,p[i+1])}
  return [a,b,c,d]
 }
 const area=p=>{let s=0;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)s+=p[j]*p[i+1]-p[i]*p[j+1];return abs(s/2)}
 const waters=[],streams=[]
 let r=0,s=0,f=0
 for(const w of head.waters){
  const own=rings.slice(r,r+=w.r),levels=w.s?own.map(p=>{const a=new Float32Array(p.length/2);for(let i=0;i<a.length;i++)a[i]=slopes[s++]/20;return a}):null
  const size=area(own[0]),k=w.k
  waters.push({id:waters.length,name:w.n||'',kind:waterKinds[k],level:w.l,rings:own,levels,box:box(own),area:size,fish:w.f||'',
   deep:k===5?.7:k===3?1.3:k===1?1.7:k===2?min(3.4,1+size/60000):min(w.d||99,1.8+sqrt(size)/130,14)})
 }
 lines.forEach((p,i)=>{
  const levels=new Float32Array(p.length/2)
  for(let j=0;j<levels.length;j++)levels[j]=falls[f++]/20
  streams.push({id:i,name:called[i]?head.names[called[i]-1]:'',points:p,levels,half:widths[i]/40,box:box([p])})
 })
 addReaches(waters)
 return surveyCountry({waters,streams,cover,canopy,quiet:[],sheets,inland,crags,woods,relief:laser?readRelief(laser):null})
}

// The coast worker needs the survey and the town clearings, but has
// its own moving cache of nearby brooks and pond edges.
export function surveyCountry({waters,streams,cover,canopy,quiet,relief=null,sheets=new Map(),inland=new Map(),crags=new Map(),woods=new Map()}){
 // The sheet last asked for. Most questions fall on the same one again.
 let lastKey=null,last=null
 function inlandAt(x,z){
  const key=sheetKey(floor(x/inlandSide),floor(z/inlandSide))
  if(key!==lastKey){lastKey=key;last=inland.get(key)}
  return last?inlandHeight(last,x,z):null
 }
 function addInland(tile){
  inland.set(sheetKey(tile.x/inlandSide,tile.z/inlandSide),tile)
  lastKey=null
  land.stamp++
 }
 // Walls and ledges too sharp for either survey, as metres to add. Sheets
 // of them share the inland squares. Nought where the rock is smooth.
 let cragKey=null,crag=null
 function cragAt(x,z){
  const key=sheetKey(floor(x/inlandSide),floor(z/inlandSide))
  if(key!==cragKey){cragKey=key;crag=crags.get(key)}
  return crag?cragRise(crag,x,z,beside):0
 }
 const beside=(i,j)=>crags.get(sheetKey(crag.x/inlandSide+i,crag.z/inlandSide+j))
 // Whether a square of ground, 32 m or a multiple a side, has sharp edges.
 function ragged(x,z,size){
  for(let v=z+1;v<z+size;v+=32)for(let u=x+1;u<x+size;u+=32){
   const tile=crags.get(sheetKey(floor(u/inlandSide),floor(v/inlandSide)))
   if(tile&&isRough(tile,u,v))return true
  }
  return false
 }
 // Metres to the lake as the laser found it, below nought on the water.
 // Null away from the shore, and wherever only the chart knows it.
 function rimAt(x,z){
  const key=sheetKey(floor(x/inlandSide),floor(z/inlandSide))
  if(key!==cragKey){cragKey=key;crag=crags.get(key)}
  return crag?rimEdge(crag,x,z):null
 }
 let chartRock
 function addCrags(tile,permanent=false){
  const key=sheetKey(tile.x/inlandSide,tile.z/inlandSide)
  if(permanent)chartRock={key,tile}
  crags.set(key,tile)
  cragKey=null
  land.stamp++
 }
 function dropCrags(key){
  if(key===chartRock?.key)crags.set(key,chartRock.tile)
  else crags.delete(key)
  cragKey=null
 }
 // The trees that stand there and what covers the ground, where flown over.
 let woodKey=null,wooded=null
 function woodsAt(x,z){
  const key=sheetKey(floor(x/inlandSide),floor(z/inlandSide))
  if(key!==woodKey){woodKey=key;wooded=woods.get(key)||null}
  return wooded
 }
 function addWoods(tile){
  woods.set(sheetKey(tile.x/inlandSide,tile.z/inlandSide),tile)
  woodKey=null
  land.stamp++
  land.onWoods?.(tile)
 }
 function dropWoods(key){
  woods.delete(key)
  woodKey=null
  land.onNoWoods?.(key)
 }
 function crowns(x,z){
  if(relief&&x>=relief.x&&z>=relief.z&&x<relief.x+relief.width&&z<relief.z+relief.height)return relief
  return sheetAt(x,z)
 }
 function sheetAt(x,z){
  if(!sheets.size)return null
  const key=sheetKey(floor(x/sheetSide),floor(z/sheetSide))
  let tile=sheets.get(key)
  if(typeof tile==='function')sheets.set(key,tile=tile())
  return tile&&coverage(tile,x,z)>0&&surveyed(x,z)>0?tile:null
 }
 function addSheet(tile){
  sheets.set(sheetKey(tile.x/sheetSide,tile.z/sheetSide),tile)
  land.stamp++
  land.onSheet?.(tile)
 }
 // A page lets go of the country it has left far behind.
 function dropSheet(key){
  sheets.delete(key)
  land.onDrop?.(key)
 }
 function dropInland(key){
  inland.delete(key)
  lastKey=null
 }
 function index(list){
  const map=new Map()
  for(const w of list)for(let i=floor((w.box[0]-reach)/coarse);i<=floor((w.box[2]+reach)/coarse);i++)
   for(let j=floor((w.box[1]-reach)/coarse);j<=floor((w.box[3]+reach)/coarse);j++){
    const k=i+4096*j
    if(!map.has(k))map.set(k,[])
    map.get(k).push(w)
   }
  return map
 }
 const ponds=index(waters),brooks=index(streams)
 // Built ground keeps its own shape. No brook runs through a town square.
 function settle(places){
  quiet.push(...places)
  for(const q of places){
   const r=q.r+34,near=(p,i)=>(p[i]-q.x)**2+(p[i+1]-q.z)**2<r*r
   for(const w of ponds.get(floor(q.x/coarse)+4096*floor(q.z/coarse))||[]){
    if(w.area<90000&&w.rings.some(p=>{for(let i=0;i<p.length;i+=2)if(near(p,i))return true}))w.gone=true
   }
  }
  cells.clear()
 }
 const cells=new Map()
 function build(i,j){
  const x0=i*cell,z0=j*cell,x1=x0+cell,z1=z0+cell,cx=x0+cell/2,cz=z0+cell/2
  const k=floor(i/(coarse/cell))+4096*floor(j/(coarse/cell))
  const c={edges:null,base:null,brooks:null,quiet:null,cx,cz}
  for(const w of ponds.get(k)||[]){
   const b=w.box
   if(w.gone||b[0]>x1+reach||b[2]<x0-reach||b[1]>z1+reach||b[3]<z0-reach)continue
   let inside=false
   w.rings.forEach((p,r)=>{
    const L=w.levels?.[r],n=p.length/2
    for(let a=n-1,b=0;b<n;a=b++){
     const ax=p[2*a],az=p[2*a+1],bx=p[2*b],bz=p[2*b+1]
     if((az>cz)!==(bz>cz)&&cx<ax+(bx-ax)*(cz-az)/(bz-az))inside=!inside
     if(max(ax,bx)<x0-reach||min(ax,bx)>x1+reach||max(az,bz)<z0-reach||min(az,bz)>z1+reach)continue
     const dx=bx-ax,dz=bz-az
     if(dx||dz)(c.edges??=[]).push({x:ax,z:az,dx,dz,inv:1/(dx*dx+dz*dz),a:L?L[a]:w.level,b:L?L[b]:w.level,w,join:waterJoin(ax,az,bx,bz)})
    }
   })
   if(inside)c.base=w
  }
  for(const s of brooks.get(k)||[]){
   const b=s.box,m=reach*.6
   if(b[0]>x1+m||b[2]<x0-m||b[1]>z1+m||b[3]<z0-m)continue
   const p=s.points
   for(let a=0;a<s.levels.length-1;a++){
    const ax=p[2*a],az=p[2*a+1],bx=p[2*a+2],bz=p[2*a+3]
    if(max(ax,bx)<x0-m||min(ax,bx)>x1+m||max(az,bz)<z0-m||min(az,bz)>z1+m)continue
    if(quiet.some(q=>(q.x-ax)**2+(q.z-az)**2<(q.r+8)**2))continue
    const dx=bx-ax,dz=bz-az
    if(dx||dz)(c.brooks??=[]).push({x:ax,z:az,dx,dz,inv:1/(dx*dx+dz*dz),a:s.levels[a],b:s.levels[a+1],half:s.half,s})
   }
  }
  for(const q of quiet)if((q.x-cx)**2+(q.z-cz)**2<(q.r+34+cell)**2)(c.quiet??=[]).push(q)
  return c
 }
 function at_(x,z){
  const i=floor(x/cell),j=floor(z/cell),k=i+16384*j
  let c=cells.get(k)
  if(!c){
   if(cells.size>9000)cells.clear()
   cells.set(k,c=build(i,j))
  }
  return c
 }
 // Nearest bank, and whether this side of it is wet. One shared answer, so
 // that a terrain tile of a thousand points makes no garbage.
 const pond={w:null,level:0,edge:0},bed={level:0,half:0,edge:0,s:null,x:0,z:0,steep:0}
 const flips=new Map()
 function findPond(c,x,z){
  let best=Infinity,near=null,t0=0,join=null
  pond.w=c.base;pond.throat=Infinity
  if(c.edges){
   const dx=c.cx-x,dz=c.cz-z
   flips.clear()
   for(const e of c.edges){
    const u=x-e.x,v=z-e.z,t=min(1,max(0,(u*e.dx+v*e.dz)*e.inv)),d=(u-e.dx*t)**2+(v-e.dz*t)**2
    if(e.join){
     pond.throat=min(pond.throat,d)
     if(d<1e-8)join=e.w
    }else if(d<best){best=d;near=e;t0=t}
    // Does the line from here to the middle of the cell cross this bank?
    if((dx*-v-dz*-u>0)!==(dx*(e.dz-v)-dz*(e.dx-u)>0)&&(e.dx*v-e.dz*u>0)!==(e.dx*(c.cz-e.z)-e.dz*(c.cx-e.x)>0))flips.set(e.w,!flips.get(e.w))
   }
   if(flips.get(pond.w))pond.w=null
   if(!pond.w)for(const [w,odd] of flips)if(odd&&w!==c.base){pond.w=w;break}
  }
  pond.w??=join
  pond.edge=near?sqrt(best):Infinity
  pond.level=near&&(!pond.w||pond.w===near.w)?near.a+(near.b-near.a)*t0:pond.w?pond.w.level:0
  return pond.w||pond.edge<36
 }
 function findBrook(c,x,z){
  if(!c.brooks)return false
  let best=(reach*.6)**2,near=null,t0=0
  for(const e of c.brooks){
   const u=x-e.x,v=z-e.z,t=min(1,max(0,(u*e.dx+v*e.dz)*e.inv)),d=(u-e.dx*t)**2+(v-e.dz*t)**2-e.half*e.half
   if(d<best){best=d;near=e;t0=t}
  }
  if(!near)return false
  const u=x-near.x,v=z-near.z
  bed.edge=sqrt((u-near.dx*t0)**2+(v-near.dz*t0)**2);bed.half=near.half;bed.level=near.a+(near.b-near.a)*t0;bed.s=near.s;bed.x=near.x+near.dx*t0;bed.z=near.z+near.dz*t0;bed.steep=abs(near.a-near.b)*sqrt(near.inv)
  return true
 }
 function hush(c,x,z){
  if(!c.quiet)return 1
  let k=1
  for(const q of c.quiet)k=min(k,ease((Math.hypot(q.x-x,q.z-z)-q.r)/34))
  return k
 }
 // Cells of the survey are twenty metres square. Wander their borders.
 const wander=(x,z)=>(field(x*.043+7,z*.043)-.5)*26+(field(x*.17,z*.17+31)-.5)*9
 function code(x,z){
  const i=floor((x+hx)/step),j=floor((z+hz)/step)
  return i<0||j<0||i>=nx||j>=nz?0:cover[j*nx+i]
 }
 const spot=(x,z)=>code(x+wander(x,z),z+wander(z+417,x-93))
 const share=new Float32Array(covers.length)
 let sx=NaN,sz=NaN
 // How much of each cover there is here, blended across the borders.
 function mix(x,z){
  if(x===sx&&z===sz)return share
  sx=x;sz=z
  share.fill(0)
  const u=(x+wander(x,z)+hx)/step-.5,v=(z+wander(z+417,x-93)+hz)/step-.5,i=floor(u),j=floor(v),a=ease(u-i),b=ease(v-j)
  if(i<0||j<0||i>=nx-1||j>=nz-1){share[0]=1;return share}
  const k=j*nx+i
  share[cover[k]&15]+=(1-a)*(1-b);share[cover[k+1]&15]+=a*(1-b)
  share[cover[k+nx]&15]+=(1-a)*b;share[cover[k+nx+1]&15]+=a*b
  return share
 }
 // The shape of the ground close to. h is the surveyed height above the lake.
 // Where h is a laser height it already has every swell of rock in it.
 function shape(x,z,h,lake,measured){
  const c=at_(x,z),k=hush(c,x,z)
  if(k<=0)return h
  const g=h,m=mix(x,z)
  if(h>-.2){
   const wet=m[1]+m[3]*.9+m[4]
   if(wet>.01&&h<2.2){
    // Reed beds stand in the lake: hummocks with open leads between them.
    const low=-.34+.62*field(x*.19,z*.19)+.34*(field(x*.61+9,z*.61)-.35)
    h+=(low-h)*wet*ease((2.2-h)/1.4)
   }else if(wet>.01)h+=wet*(.3*field(x*.23,z*.23)-.22)
   if(m[8]>.01&&!measured){
    // Whalebacks: long swells of bare granite, combed one way by the ice.
    const a=x*.9+z*.44,b=z*.9-x*.44,n=field(a*.021,b*.052)
    h+=m[8]*ease((h-.3)/1.6)*(2.6*ease((n-.42)/.4)+.5*field(a*.09,b*.16)-.5)
   }
   if(m[5]>.01)h+=m[5]*.05*Math.sin((x*.8+z*.6)*2.1)
   // A beach climbs slowly, in long soft swells, and stops at a bank.
   if(m[9]>.01&&h>0)h=h*(1-m[9]*.62)+m[9]*.3*field(x*.09,z*.09)*ease(h/.9)
  }
  // And goes on under water at the same easy slope.
  if(m[9]>.01&&h<0&&h>-4)h*=1-m[9]*.55*ease((4+h)/3)
  if((c.base||c.edges)&&findPond(c,x,z)){
   // A pond above the lake cannot grow a bank out across a channel.
   // Saved foundations still call shape without this mask.
   if(!pond.w&&lake?.(x,z))return g
   const L=pond.level
   if(pond.w)h=L-.06-min(pond.w.deep,3.4+pond.throat*.004,pond.edge*(pond.w.kind==='Bog pool'?.3:.17))
   else{
    const s=ease(pond.edge/36)
    h=(1-s)*(L+pond.edge*.13)+s*max(h,L+.3)
   }
  }
  // A corner every few metres would only catch a brook here and there.
  if(!land.coarse&&!pond_(c)&&findBrook(c,x,z)&&h>-.1){
   const {edge,half,level:L}=bed
   // Like a pond bank, a raised brook bank ends at the lake. Keep the bed.
   if(edge>=half&&lake?.(x,z))return g
   if(edge<half)h=min(h,L-.08-(.1+.34*min(1,half))*(1-(edge/half)**2))
   else{
    const wide=2.5+half+1.7*max(0,h-L),s=ease((edge-half)/wide)
    h=(L+.05+(edge-half)*.06)*(1-s)+h*s
   }
  }
  return k<1?g+(h-g)*k:h
 }
 const pond_=c=>(c.base||c.edges)&&pond.w
 // The level of the water standing or running here, or null on dry land.
 function still(x,z){
  const c=at_(x,z)
  if(c.quiet&&hush(c,x,z)<.5)return null
  if((c.base||c.edges)&&(findPond(c,x,z),pond.w))return pond.level
  if(!land.coarse&&findBrook(c,x,z)&&bed.edge<bed.half)return bed.level
  return null
 }
 function waterAt(x,z){
  const c=at_(x,z)
  return (c.base||c.edges)&&(findPond(c,x,z),pond.w)||findBrook(c,x,z)&&bed.edge<bed.half+1&&bed.s||null
 }
 // Old surveys marked gently sloping shores over sand or gravel as beaches.
 // Keep the soil nibble but only lay sand on confirmed runs of shoreline.
 function strand(coast,known){
  for(let i=0;i<cover.length;i++)if((cover[i]&15)===9)cover[i]=cover[i]&240|8
  const paint=[]
  for(const s of known){
   const ring=coast[s.ring??0]
   for(let i=1;i<ring.length;i++){
    const [ax,az]=ring[i-1],[bx,bz]=ring[i]
    if(max(ax,bx)<s.x-s.r||min(ax,bx)>s.x+s.r||max(az,bz)<s.z-s.r||min(az,bz)>s.z+s.r)continue
    const n=max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/16))
    for(let k=0;k<n;k++){
     const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n
     if((x-s.x)**2+(z-s.z)**2<s.r*s.r)paint.push(x,z,s.ring?26:40)
    }
   }
  }
  for(let q=0;q<paint.length;q+=3){
   const x=paint[q]+hx,z=paint[q+1]+hz,r=paint[q+2]
   for(let j=max(0,floor((z-r)/step));j<=min(nz-1,floor((z+r)/step));j++)for(let i=max(0,floor((x-r)/step));i<=min(nx-1,floor((x+r)/step));i++)
    if(((i+.5)*step-x)**2+((j+.5)*step-z)**2<r*r){
     const at=j*nx+i,c=cover[at]&15
     if(c===0||c>4&&c!==10)cover[at]=9|2<<4
    }
  }
  sx=NaN
  return paint.length/3
 }
 // Metres to the nearest pond bank or brook, for alders and wet feet.
 function nearWater(x,z){
  const c=at_(x,z)
  let d=Infinity
  if(c.edges){findPond(c,x,z);d=pond.w?0:pond.edge}
  if(findBrook(c,x,z))d=min(d,max(0,bed.edge-bed.half))
  return d
 }
 // The nearest running brook within earshot, and where along it.
 function brookNear(x,z){
  const c=at_(x,z)
  if(!findBrook(c,x,z))return null
  return {d:max(0,bed.edge-bed.half),x:bed.x,z:bed.z,half:bed.half,steep:bed.steep,name:bed.s.name}
 }
 // Shares of the canopy and its height, from satellite and field plots.
 const wood={pine:0,jack:0,spruce:0,fir:0,larch:0,cedar:0,leaf:0,tall:0,shut:0}
 const layer=(p,hi,u,v)=>{
  const w=nx>>2,i=min(w-2,max(0,floor(u))),j=min((nz>>2)-2,max(0,floor(v))),a=min(1,max(0,u-i)),b=min(1,max(0,v-j)),k=p*plane+j*w+i,g=n=>hi?canopy[n]>>4:canopy[n]&15
  return ((g(k)*(1-a)+g(k+1)*a)*(1-b)+(g(k+w)*(1-a)+g(k+w+1)*a)*b)/15
 }
 function forest(x,z){
  // Beyond the canopy raster borrow an inland strip of the same
  // forest, with winding edges. Clamping repeats the last column.
  if(x>hx-40&&z> -14000&&z<1050){
   const dx=x-hx+40
   x=hx-40-dx*(.7+.54*field(x*.00084,z*.00063))
   z+=min(1,dx/860)*(field(z*.0016,x*.0017)-.5)*950
  }
  const u=(x+hx)/80-.5,v=(z+hz)/80-.5
  wood.pine=layer(0,0,u,v);wood.jack=layer(0,1,u,v);wood.spruce=layer(1,0,u,v);wood.fir=layer(1,1,u,v);wood.larch=layer(2,0,u,v);wood.cedar=layer(2,1,u,v)
  wood.leaf=layer(3,0,u,v);wood.tall=30*layer(3,1,u,v);wood.shut=layer(4,0,u,v)
  return wood
 }
 function stampTile(tx,ty,tw,th,tCov,tCan,tile){
  if(tile)relief=tile
  const x0=tx*tw,y0=ty*th
  for(let y=0;y<th;y++)cover.set(tCov.subarray(y*tw,(y+1)*tw),(y0+y)*nx+x0)
  const cnx=nx>>2,ctw=tw>>2,cth=th>>2,ctPlane=ctw*cth,cx0=x0>>2,cy0=y0>>2
  for(let p=0;p<5;p++)for(let y=0;y<cth;y++){
   canopy.set(tCan.subarray(p*ctPlane+y*ctw,p*ctPlane+(y+1)*ctw),p*plane+(cy0+y)*cnx+cx0)
  }
  sx=NaN
  land.stamp++
  land.onStamp?.(tx,ty,tw,th,tCov,tCan,tile)
 }
 const land={coarse:false,stamp:0,wild:(x,z)=>hush(at_(x,z),x,z),waters,streams,settle,strand,stampTile,shape,still,waterAt,nearWater,brookNear,mix,forest,
  crowns,sheetAt,addSheet,dropSheet,inlandAt,addInland,dropInland,cragAt,rimAt,ragged,addCrags,dropCrags,woodsAt,addWoods,dropWoods,snapshot:()=>({waters,streams,cover,canopy,quiet,relief,sheets,woods}),
  // The bare survey, square edges and all, for drawing charts from.
  survey:(x,z)=>code(x,z)&15,
  cover:(x,z)=>covers[spot(x,z)&15],kind:(x,z)=>spot(x,z)&15,soil:(x,z)=>soils[spot(x,z)>>4]}
 return land
}
