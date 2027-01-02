import {newGround} from './newGround.js'
// Metres east and south of the survey origin. All shader coordinates smaller
// than a metre are relative to the eye. Phases cross grid and UTM boundaries
// in double precision on the CPU, including when the wind changes heading.
import {shelter} from './webgpu/lakeShelter.js'
import {lakeMotion} from './webgpu/lakeMotion.js'
import {swellAt} from '../shared/ice.js'
import * as T from 'three/webgpu'
import {square} from '../shared/lakeside.js'
import {seeded} from '../shared/rules.js'

const {sin,cos,PI,floor}=Math
const {lerp,smoothstep}=T.MathUtils
const tau=PI*2
let cloudPixels,ripplePixels

function tile(data,n,name){
 const tex=new T.DataTexture(new Uint8Array(data.buffer),n,n)
 tex.name=name
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}

// Periodic, domain-warped density and two independent scales of erosion.
// Precompute the octaves so individual sky samples take just one fetch.
export function vapour(){
 const n=256,name='Lake effect • cloud density'
 if(cloudPixels)return tile(cloudPixels,n,name)
 const data=new Uint8ClampedArray(4*n*n),rand=seeded(1082)
 const grain=new Float32Array(n*n)
 for(let i=0;i<grain.length;i++)grain[i]=rand()
 function noise(x,z,k){
  x*=k;z*=k
  const i=floor(x),j=floor(z),a=i&(k-1),b=(i+1)&(k-1)
  const c=(j&(k-1))*n,d=((j+1)&(k-1))*n
  const fx=x-i,fz=z-j
  const u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz)
  return lerp(lerp(grain[a+c],grain[b+c],u),lerp(grain[a+d],grain[b+d],u),v)
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i/n,z=j/n,p=i+j*n
  const a=noise(x,z,8),b=noise(z,x,8)
  const u=x+.06*a+.011*noise(z,x,32),v=z+.062*b+.014*noise(x,z,32)
  const c=noise(u,v,8),d=noise(u,v,16),e=noise(u,v,32),f=noise(u,v,64),g=noise(u,v,128)
  data[4*p]=255*(.45*c+.252*d+.152*e+.092*f+.054*g)
  data[4*p+1]=255*(.51*e+.31*f+.18*g)
  data[4*p+2]=255*(.77*a+.23*noise(x,z,16))
  data[4*p+3]=255*grain[p]
 }
 cloudPixels=data
 return tile(data,n,name)
}

// Two independent directional spectra, with exactly periodic slopes and
// mips. Long crests travel downwind. Small ripples run across their faces.
function capillaries(){
 const n=128,name='Lake effect • cross chop'
 if(ripplePixels)return tile(ripplePixels,n,name)
 const rand=seeded(4137),data=new Uint8ClampedArray(n*n*4)
 const line=new Float32Array(n)
 for(let band=0;band<2;band++){
  const dx=new Float32Array(n*n),dz=new Float32Array(n*n)
  for(let j=0;j<30;j++){
   const angle=(rand()-.5)*(band?2.85:1.55)
   const k=4+rand()*(band?23:12)
   const u=Math.round(k*sin(angle)),v=Math.round(k*cos(angle))
   const phase=rand()*tau
   for(let i=0;i<n;i++)line[i]=cos(i*tau/n+phase)*12/k
   for(let z=0,p=0;z<n;z++)for(let x=0;x<n;x++,p++){
    const s=line[(x*u+z*v)&(n-1)]
    dx[p]+=s*u;dz[p]+=s*v
   }
  }
  for(let i=0;i<n*n;i++){
   data[4*i+2*band]=128+dx[i]
   data[4*i+2*band+1]=128+dz[i]
  }
 }
 ripplePixels=data
 return tile(data,n,name)
}

// Route clearance still decides which cells are wet. Use surveyed depth
// for light penetration and swell attenuation. In a canal the newly cut
// floor takes precedence over the survey from before the excavation.
function sounding(chart,x,z,y,near){
 if(y>=0||!chart.sounding)return -y
 if(near&&chart.map?.size&&chart.map.has(square(x,z))&&chart.source?.height(x,z)!==y)return -y
 const depth=chart.sounding(x,z)
 return depth>0&&Number.isFinite(depth)?depth:-y
}

// realmLand appends edits to every touched 16 m cell. Track a cursor
// per list, so a new cut invalidates just its footprint even after a
// channel has been dug through hundreds of overlapping brush strokes.
function changes(chart){
 let cursors=new WeakMap()
 return (x,z,span,reset,visit)=>{
  if(reset)cursors=new WeakMap()
  const seen=new Set()
  for(let a=floor(x/16)*16;a<x+span;a+=16)for(let b=floor(z/16)*16;b<z+span;b+=16){
   const list=chart.map.get(square(a,b))
   if(!list)continue
   const first=cursors.get(list)??0
   if(first===list.length)continue
   cursors.set(list,list.length)
   if(!visit)continue
   for(let i=first;i<list.length;i++){
    if(seen.has(list[i]))continue
    seen.add(list[i])
    visit(list[i])
   }
  }
 }
}

// Sliding windows on a fixed world lattice. The outer one coincides with
// the survey samples. Only newly exposed strips need exact coastline tests.
// Bias the packed zero to allow interpolation across a dry/wet cell.
function soundings(chart,near){
 const came=newGround((chart.source||chart).country,180,750)
 const n=near?48:160,step=near?1.75:20,scale=near?16:5
 // R is a historical sounding. G is the signed geometric bottom. This
 // retains a fine contact line even on a broad, nearly level sandbar.
 const pixels=new Uint8ClampedArray(n*n*2)
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),n,n,T.RGFormat)
 map.name=near?'Coast contour':'Soundings'
 map.magFilter=map.minFilter=T.LinearFilter
 const window=new T.Vector4(0,0,1/(n*step),1/scale)
 const changed=changes(chart),still=(chart.source||chart).still
 let col=Infinity,row=Infinity,revision=-1,refresh=0
 function sample(a,b){
  const px=(col+a+.5)*step,pz=(row+b+.5)*step
  let y=near?(chart.floor?chart.floor(px,0,pz):chart.height(px,pz)):chart.fast(px,pz)
  // Close to a shore the survey is a distance field, and a distance field can
  // be read halfway between two samples. The raster cannot: it drew surf in
  // straight white lines wherever it had the beach in the wrong place.
  if(!near&&Math.abs(y)<8)y=chart.height(px,pz)
  const k=2*(b*n+a)
  // The bed of a pond can lie lower than the lake. The lake does not come in.
  if(y<2.5&&still?.(px,pz)!=null){pixels[k]=pixels[k+1]=0;return}
  pixels[k]=84+scale*sounding(chart,px,pz,y,near)
  pixels[k+1]=84-scale*y
 }
 function patch(e){
  const right=Math.min(n-1,floor((e.x+e.r)/step-col))
  const bottom=Math.min(n-1,floor((e.z+e.r)/step-row))
  for(let b=Math.max(0,floor((e.z-e.r)/step-row));b<=bottom;b++){
   for(let a=Math.max(0,floor((e.x-e.r)/step-col));a<=right;a++)sample(a,b)
  }
 }
 function follow(x,z){
  const i=floor(x/step)-n/2,j=floor(z/step)-n/2
  // A distant sounding spans 25,600 cells. Sweep it in world-row
  // stripes while the window keeps moving. The contact line is immediate.
  if(came()?.(i*step,j*step,n*step)){
   if(near)col=row=Infinity
   else refresh=16
  }
  const revised=near&&revision!==chart.version
  if(revised&&(!chart.map?.size||chart.version<revision))col=row=Infinity
  revision=chart.version
  const dx=i-col,dz=j-row
  col=i;row=j
  window.x=x/(step*n)-i/n;window.y=z/(step*n)-j/n
  const reset=Math.abs(dx)>=n||Math.abs(dz)>=n
  if(reset)refresh=0
  if(!dx&&!dz&&!revised&&!refresh)return
  if(!reset&&dz){
   if(dz>0)pixels.copyWithin(0,2*dz*n)
   else pixels.copyWithin(-2*dz*n,0)
  }
  for(let b=0;b<n;b++){
   const vertical=reset||b+dz<0||b+dz>=n||refresh&&((row+b)&15)===refresh-1
   const offset=2*b*n
   if(!vertical&&dx){
    if(dx>0)pixels.copyWithin(offset,offset+2*dx,offset+2*n)
    else pixels.copyWithin(offset-2*dx,offset,offset+2*(n+dx))
   }
   const start=vertical||dx<0?0:n-dx,end=vertical||dx>=0?n:-dx
   for(let a=start;a<end;a++)sample(a,b)
  }
  if(refresh)refresh--
  // Apply cuts after the strip copy if we moved during the same tick.
  if(near&&chart.map?.size&&(reset||revised)){
   changed(i*step,j*step,n*step,reset,reset?null:patch)
  }
  map.needsUpdate=true
 }
 function depth(x,z,channel=0){
  const u=x/step-col-.5,v=z/step-row-.5
  const i=floor(u),j=floor(v),k=2*(i+j*n)+channel
  if(!(i>=0&&j>=0&&i<n-1&&j<n-1))return sounding(chart,x,z,chart.height(x,z),near)
  return (lerp(lerp(pixels[k],pixels[k+2],u-i),lerp(pixels[k+n*2],pixels[k+n*2+2],u-i),v-j)-84)/scale
 }
 return {map,window,follow,depth}
}

// Look up the first landfall along each bearing, the bank that stands there
// and the highest one beyond it. The beach under one's own feet is none of
// them. A point close by hides the hill behind it from nobody but itself.
// Rebuild in strips as we sail, never following a pan of the camera.
function banks(chart,quality){
 const n=quality==='low'?128:384,bytes=new Uint8ClampedArray(8*n)
 // Sweep the bearings off screen. The water only ever sees complete
 // panoramas, with the old one kept until the new one has faded in.
 const pixels=new Uint8Array(16*n),bound=new T.Vector3()
 const map=new T.DataTexture(pixels,n,4)
 map.wrapS=T.RepeatWrapping
 map.magFilter=map.minFilter=T.LinearFilter
 map.name='Reflected shoreline bearings'
 let cursor=0,cx=Infinity,cz=Infinity,changed=-Infinity
 function follow(x,z,jump,time){
  const delta=(cx-x)**2+(cz-z)**2
  const reset=delta>3600||jump
  bound.z=smoothstep(time-changed,0,.15)
  if(!reset&&!cursor&&delta<9)return
  if(!cursor||reset){cx=x;cz=z}
  const end=reset?n:Math.min(cursor+n/8,n)
  const afloat=chart.fast(cx,cz)<=0
  for(let i=reset?0:cursor;i<end;i++){
   const a=(i+.5)*tau/n,dx=cos(a),dz=sin(a)
   // Row by row: the bank across the water, and whatever looks over it.
   const best=[0,0],range=[5000,5000];let sill=5000,lee=5000,wet=afloat,row=0
   for(let r=8;r<4800;r=r*1.112+5){
    const y=chart.fast(cx+r*dx,cz+r*dz)
    if(y<=0){wet=true;if(best[0])row=1;continue}
    if(lee===5000)lee=r
    if(!wet)continue
    if(sill===5000)sill=r
    const slope=(y+Math.min(y*3,10))/r
    if(slope>best[row]){best[row]=slope;range[row]=r}
    if(best[row]*r>140)break
   }
   for(let j=0;j<2;j++){
    const k=4*(i+j*n)
    bytes[k]=255*Math.sqrt(best[j])
    bytes[k+1]=255*Math.sqrt(range[j]/5000)
    // The wind stops at any land, the beach underfoot included.
    bytes[k+3]=255*Math.sqrt(lee/5000)
   }
   bytes[4*i+2]=255*Math.sqrt(sill/5000)
  }
  cursor=end
  if(!reset&&(cursor<n||bound.z<1))return
  cursor=0
  if(!reset)pixels.copyWithin(bytes.length,0,bytes.length)
  pixels.set(bytes)
  if(reset)pixels.set(bytes,bytes.length)
  changed=reset?-Infinity:time
  // A reflected ray that clears even the highest possible bank can
  // skip the four profile reads. Include both the blur and tree fringe.
  let slope=0,nearest=5000
  for(let k=0;k<pixels.length;k+=4){
   if(!pixels[k])continue
   const distance=5000*(pixels[k+1]/255)**2
   slope=Math.max(slope,1.76*(pixels[k]/255)**2+1.5/distance)
   nearest=Math.min(nearest,distance)
  }
  bound.set(slope,1/nearest,reset?1:0)
  map.needsUpdate=true
 }
 function exposure(wind){
  // Smooth a 70 degree fan upwind. A small island shelters part of
  // the fan, whereas wind from a nearby mainland is mostly blocked.
  const upwind=Math.atan2(-wind.y,-wind.x)/tau
  let open=0
  for(let i=-6;i<=6;i++){
   const index=floor(n*(upwind+i*.016+1))%n
   const distance=pixels[4*index+3]/255 // sqrt(metres / 5000)
   open+=(7-Math.abs(i))*smoothstep(distance,.036,.77)
  }
  return open/49
 }
 return {map,bound,follow,exposure}
}

// Wavelength, height above mean, spreading relative to wind, phase.
// Deep-water dispersion fixes each period. The small second harmonic
// narrows the ridges and broadens the troughs without folding the mesh.
const spectrum=[
 [32.8,.108,-.43,3.41],[19.15,.104,.24,2.51],[12.66,.087,-.07,.81],
 [9.13,.063,.72,1.46],[7.72,.055,-.84,5.45],[5.95,.047,.115,2.91],
 [4.25,.034,-.39,4.83],[3.01,.022,.51,1.92]
]

export function waveTrain(chart,quality,u,fft){
 const coast=soundings(chart,true),bed=soundings(chart,false),trees=banks(chart,quality)
 const waves=spectrum.flatMap(([length,height,offset,phase])=>{
  const k=tau/length
  return Array.from({length:fft?2:1},(_,next)=>({k,height,offset,phase,next,omega:Math.sqrt(9.81*k),q:new T.Vector4()}))
 })
 const wind=new T.Vector2(1,0),origin=new T.Vector2(),travel=new T.Vector2()
 Object.assign(u,{
  coast:{value:coast.map},detailWindow:{value:coast.window},
  bed:{value:bed.map},surveyWindow:{value:bed.window},banks:{value:trees.map},bankBound:{value:trees.bound},
  train:{value:waves.map(w=>w.q)},wind:{value:wind},energy:{value:1},
  ripples:{value:capillaries()},gustDrift:{value:new T.Vector2()},pattern:{value:origin},driftUV:{value:travel}
 })
 const lake=fft&&lakeMotion(chart,quality,u,fft),lee=fft&&shelter(chart,u)
 if(lake)u.river={value:waves.map(w=>w.q)}
 let cx=0,cz=0,time,exposure=1,stamp
 function update(dt,camera,t,helm,energy,world=t,first=false){
  const {x,z}=camera.position
  const jump=time===undefined||(x-cx)**2+(z-cz)**2>40000||Math.abs(world-stamp)>2
  const air=lake?.update(camera,world,first)
  const heading=air?.yaw??helm.wind??1.87
  wind.set(sin(heading),-cos(heading))
  coast.follow(x,z);bed.follow(x,z);trees.follow(x,z,jump,world)
  const fetch=trees.exposure(wind)
  exposure=jump?fetch:lerp(exposure,fetch,1-Math.exp(-.31*dt))
  energy*=.63+.37*exposure
  const gust=u.gustDrift.value,speed=air?.speed??4
  const elapsed=world-stamp
  if(stamp==null||Math.abs(elapsed)>2){
   gust.copy(wind).multiplyScalar(world*speed/512)
   travel.copy(wind).multiplyScalar(world*speed*.031)
  }else{
   gust.addScaledVector(wind,elapsed*speed/512)
   travel.addScaledVector(wind,elapsed*speed*.031)
  }
  stamp=world
  gust.set(gust.x%1,gust.y%1)
  travel.set(travel.x%256,travel.y%256)
  origin.set(x%1024,z%1024)
  u.energy.value=energy
  // Turning a wave vector about the survey origin sweeps the West
  // Arm through hundreds of crests a second. Pass the energy between
  // fixed bearings, just as the open lake does in the FFT.
  for(const w of waves){
   const bearing=air?(w.next?air.b:air.a):heading
   const weight=air?(w.next?air.f:1-air.f):1
   const q=w.q,a=bearing+w.offset,kx=w.k*sin(a),kz=-w.k*cos(a)
   q.set(kx,kz,(kx*x+kz*z+w.phase-w.omega*world)%tau,w.height*energy*weight)
  }
  lee?.update(x,z,wind)
  time=t;cx=x;cz=z
 }
 // Older hull callers ask for a lead relative to their animation
 // clock. Convert only that offset. Wakes already use lake seconds.
 function wave(x,z,t=time){
  return worldWave(x,z,stamp+(t-time))
 }
 function worldWave(x,z,t=stamp){
  if(time===undefined)return 0
  const dx=x-cx,dz=z-cz,r=Math.hypot(dx,dz)
  // Match the grid's distance filter. At long range, waves shorter
  // than the triangles are represented by normals only.
  if(r>1600)return 0
  const blend=smoothstep(r,24,38),river=lake?smoothstep(u.calm.value,.48,.81):1
  const shore=r<38?lerp(coast.depth(x,z,1),bed.depth(x,z,1),blend):10
  let y=0
  if(river){
   for(const {q,omega,k} of waves){
    if(r*k>=111)break
    const a=dx*q.x+dz*q.y+q.z-omega*(t-stamp)
    const v=sin(a)
    y+=q.w*(1-smoothstep(r*k,36,111))*(v+.09*(2*v*v-1))
   }
   const depth=r>=38?bed.depth(x,z):lerp(coast.depth(x,z),bed.depth(x,z),blend)
   y*=.1+.9*smoothstep(depth,-.03,4.2)
   if(r<38){
    const amp=.054*u.energy.value*(1-smoothstep(Math.abs(shore),.14,1.43))*(1-blend)
    y-=amp*sin(7*shore+(t%256)*tau*(102/256))
   }
  }
  if(river<1)y=lerp(lake.sample(x,z,t,shore),y,river)
  if(lee)y*=lee.sample(x,z)
  const swell=Math.max(0,(swellAt(chart,x,z)-.06)/.94)
  const zone=u.current?.value
  if(zone?.w){
   const d=Math.hypot(x-zone.x,z-zone.y)
   if(zone.w>2){
    const u=x-zone.x,v=z-zone.y,s=sin(zone.z),c=Math.cos(zone.z),beam=u*c+v*s
    y+=(zone.w-2)*Math.exp(-1.15*(u*s-v*c+.34*beam*beam)**2-.165*beam*beam)
   }
   else y=lerp(y,.1*y+zone.z,1-smoothstep(d,24,35))
  }
  return y*swell-.13*(1-swell)
 }
 // The ear and the hull use the same fetch and the same lee.
 if(lake)wave.height=(x,z)=>time===undefined?0:lake.height(x,z)*lee.sample(x,z)
 return {update,wave,worldWave}
}

// Where the shoreline was excavated, sample the edited floor on the same
// 1/3 m lattice as floodMask. A flooded tunnel can have solid land above
// it. Use the first floor below lake level there and occlude the sky.
// Leave the immutable survey cheap everywhere outside an edit footprint.
export function excavations(chart,u){
 const came=newGround((chart.source||chart).country,180,750)
 const n=192,span=n/3
 const bytes=new Uint8ClampedArray(n*n*4)
 const texture=new T.DataTexture(new Uint8Array(bytes.buffer),n,n)
 texture.name='Canal depth and ceiling'
 texture.magFilter=texture.minFilter=T.LinearFilter
 const window=new T.Vector3()
 Object.assign(u,{canal:{value:texture},canalUV:{value:window}})
 const changed=changes(chart),touched=new Uint8Array(n*n)
 let x=Infinity,z=Infinity,version=-1,painted=false,dirty=false
 function patch(e){
  const r=Math.ceil(e.r*3)+3
  const cx=floor((e.x-x)*3+n*.5),cz=floor((e.z-z)*3+n*.5)
  for(let j=Math.max(1,cz-r);j<=Math.min(n-2,cz+r);j++){
   for(let i=Math.max(1,cx-r);i<=Math.min(n-2,cx+r);i++){
    const index=j*n+i,k=index*4
    if(touched[index])continue
    touched[index]=1
    const px=x+(i+.5-n*.5)/3,pz=z+(j+.5-n*.5)/3
    const y=chart.floor(px,0,pz)
    const depth=sounding(chart,px,pz,y,true)
    bytes[k]=255
    bytes[k+1]=84+16*depth
    // Height of any roof above the flood level, for rain occlusion.
    bytes[k+2]=chart.height(px,pz)*(255/48)
    bytes[k+3]=84-16*y
    dirty=true
   }
  }
 }
 return camera=>{
  if(!chart.map?.size||!chart.floor){x=Infinity;window.z=0;return}
  const p=camera.position
  const reset=came()?.(x-span/2,z-span/2,span)||chart.version<version||Math.abs(x-p.x)>13||Math.abs(z-p.z)>13
  if(chart.version!==version||reset){
   if(reset){
    x=Math.round(p.x/16)*16;z=Math.round(p.z/16)*16
    painted=false
    bytes.fill(0)
   }
   version=chart.version
   dirty=false
   touched.fill(0)
   changed(x-span/2,z-span/2,span,reset,patch)
   if(dirty){texture.needsUpdate=true;painted=true}
  }
  window.set(p.x-x,p.z-z,painted?1/span:0)
 }
}
