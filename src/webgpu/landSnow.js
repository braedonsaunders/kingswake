import {DataTexture,RedFormat,LinearFilter,Vector3} from 'three/webgpu'
import {If,float,uniform,texture,smoothstep} from 'three/tsl'

// Keep the winter's trail in sparse three-metre squares. Only the window
// underfoot is a texture. Its 2.5 cm pixels resolve the gap under a heel.
const side=120,tiles=10,size=side*tiles,scale=40,span=side/scale
const bytes=new Uint8Array(size*size)
const map=new DataTexture(bytes,size,size,RedFormat)
map.name='Packed snow'
map.magFilter=map.minFilter=LinearFilter
map.needsUpdate=true
const centre=uniform(new Vector3())

// The bank vertices are half a metre apart. A coarser field than the
// boot prints holds hollows by trunks and a mound in the lee of each rock.
const n=128,metres=32,bank=new Uint8Array(n*n)
const banks=new DataTexture(bank,n,n,RedFormat)
banks.name='Wind drift'
banks.magFilter=banks.minFilter=LinearFilter
banks.needsUpdate=true
export function windDrift(local,base){
 const p=local.sub(centre.xy.sub(base)),range=p.x.abs().max(p.y.abs())
 const h=texture(banks,p.div(metres).add(.5)).level(0).r.sub(80/255)
 return h.mul(.26,smoothstep(11,16,range).oneMinus())
}

function deposit(node){
 const tree=node.type==='tree',r=Math.max(.24,Math.min(2,node.radius))
 const dx=node.x-centre.value.x,dz=node.z-centre.value.y
 if(Math.abs(dx)>17||Math.abs(dz)>17)return
 const step=metres/n,R=tree?1.65:1.2+1.9*r
 for(let i=Math.max(0,Math.floor((dz-R)/step+n/2));i<n&&i<(dz+R)/step+n/2;i++){
  for(let j=Math.max(0,Math.floor((dx-R)/step+n/2));j<n&&j<(dx+R)/step+n/2;j++){
   const x=(j+.5-n/2)*step-dx,z=(i+.5-n/2)*step-dz
   const down=.84*x+.543*z,across=.84*z-.543*x
   const lee=(down-r*.85)/(r+.76),side=across/(r+.43)
   const pile=Math.max(0,1-lee*lee-side*side)
   const well=tree?Math.max(0,1-(x*x+z*z)/(r+.52)**2):0
   const h=(tree?49:118)*pile*pile-80*well
   bank[i*n+j]=Math.min(255,Math.max(0,Math.round(bank[i*n+j]+h)))
  }
 }
}

// Coordinates have already been interpolated relative to a nearby origin.
export function packedSnow(local,base){
 const p=local.sub(centre.xy.sub(base)),amount=float(0).toVar()
 If(centre.z.greaterThan(0),()=>{
  const weight=smoothstep(10,14,p.x.abs().max(p.y.abs())).oneMinus()
  const heel=texture(map,p.div(tiles*span).add(.5)).level(0).r
  // A narrow, pale ridge of displaced powder outside the compressed sole.
  const ridge=smoothstep(0,.19,heel).mul(smoothstep(.19,.44,heel).oneMinus())
  amount.assign(smoothstep(.26,.94,heel).sub(ridge.mul(.21)).mul(weight))
 })
 return amount
}

// Wind piles the most snow on the flat and leaves the waterline bare.
// The packed and excavated banks have to agree on their common edge.
export function depth(at,up,snow){
 const p=at.xz.sub(centre.xy)
 const drift=at.x.mul(.46).add(at.z.mul(.31)).sin().mul(.023).add(.085).toVar()
 const range=p.abs().x.max(p.abs().y)
 If(snow.greaterThan(.05).and(range.lessThan(16)),()=>{
  drift.addAssign(windDrift(at.xz,0))
 })
 return smoothstep(.04,.93,snow).mul(smoothstep(.01,.54,at.y),smoothstep(.53,.91,up),drift)
}

export function trail(){
 const archive=new Map(),feet=new Map()
 let left,top,dirty=false,falling=false,stamp
 const key=(i,j)=>i+65536*j
 function clear(){
  centre.value.z=0
  archive.clear();feet.clear()
  left=top=undefined
  falling=false
 }
 function windowAt(x,z){
  const i=Math.floor(x/span)-tiles/2,j=Math.floor(z/span)-tiles/2
  if(i===left&&j===top)return
  left=i;top=j;stamp=undefined
  centre.value.set((i+tiles/2)*span,(j+tiles/2)*span,0)
  bytes.fill(0)
  for(let y=0;y<tiles;y++)for(let x=0;x<tiles;x++){
   const cell=archive.get(key(i+x,j+y))
   if(!cell)continue
   for(let v=0;v<side;v++){
    const a=(y*side+v)*size+x*side
    for(let u=0;u<side;u+=2){
     const pair=cell[(v*side+u)/2]
     bytes[a+u]=(pair&15)*17;bytes[a+u+1]=(pair>>4)*17
    }
   }
   centre.value.z=1
  }
  dirty=centre.value.z>0
 }
 function ink(x,z,value){
  const i=Math.floor(x/side),j=Math.floor(z/side),id=key(i,j)
  let cell=archive.get(id)
  if(!cell){cell=new Uint8Array(side*side/2);archive.set(id,cell)}
  const a=x-i*side+(z-j*side)*side
  // Away from the camera keep two impressions in each byte.
  const shift=(a&1)*4
  if(((cell[a>>1]>>shift)&15)>=value)return
  cell[a>>1]=(cell[a>>1]&~(15<<shift))|(value<<shift)
  const u=x-left*side,v=z-top*side
  if(u<0||v<0||u>=size||v>=size)return
  bytes[u+v*size]=value*17
  centre.value.z=1;dirty=true
 }
 function boot(x,z,s,c,side){
  // Separate the heel, narrow instep and the broader, round toe.
  x*=scale;z*=scale
  for(let j=Math.floor(z)-9;j<=z+9;j++)for(let i=Math.floor(x)-9;i<=x+9;i++){
   const a=(i+.5-x)/scale,b=(j+.5-z)/scale
   const u=(a*c+b*s)*side,v=a*s-b*c
   const toe=Math.hypot(u+.006,Math.max(0,Math.abs(v-.063)-.035))-.073
   const heel=Math.hypot(Math.max(0,Math.abs(u)-.032),Math.max(0,Math.abs(v+.113)-.018))-.029
   const arch=Math.hypot(u-.016,Math.max(0,Math.abs(v+.054)-.027))-.031
   const d=Math.min(toe,arch,heel)
   if(d>.03)continue
   const tread=Math.abs(v-.052)<.011?10:15
   ink(i,j,Math.round(Math.min(tread,Math.max(3,7-330*d))))
  }
 }
 function press(x,z,s,c,width,length,tire){
  x*=scale;z*=scale
  const r=Math.ceil(Math.hypot(width,length)*scale)
  for(let j=Math.floor(z)-r;j<=z+r;j++)for(let i=Math.floor(x)-r;i<=x+r;i++){
   const a=i+.5-x,b=j+.5-z,u=(a*c+b*s)/(width*scale),v=(a*s-b*c)/(length*scale)
   const d=tire?Math.max(Math.abs(u),Math.abs(v)):Math.sqrt(u*u+v*v)
   if(d<1)ink(i,j,Math.round(Math.min(1,(1-d)*3)*(tire?10:15)))
  }
 }
 function follow(id,q,kind){
  if(!q||q.air||q.airTime||q.gang||q.rung||q.deck||q.swim||q.aboard||q.ride||q.row||q.cave){feet.delete(id);return}
  const {x,z}=q
  if(!Number.isFinite(x+z))return
  const prev=feet.get(id)
  if(!prev||Math.hypot(x-prev.x,z-prev.z)>5){
   feet.set(id,{x,z,step:0,pace:0,yaw:q.yaw||0})
   return
  }
  const dx=x-prev.x,dz=z-prev.z,d=Math.hypot(dx,dz)
  if(d<.075)return
  const walk=kind==='walk',horse=kind==='horse',yaw=q.yaw??prev.yaw
  if(!horse&&!walk){
   const half=kind==='car'?.82:kind==='plane'?1.16:.72
   for(const side of [-half,half]){
    const a=prev.x+side*Math.cos(prev.yaw),b=prev.z+side*Math.sin(prev.yaw)
    const u=x+side*Math.cos(yaw)-a,v=z+side*Math.sin(yaw)-b,h=Math.hypot(u,v)
    const count=Math.ceil(h/.32)
    for(let i=0;i<count;i++){
     const t=(i+.5)/count
     press(a+u*t,b+v*t,u/h,-v/h,kind==='car'?.108:.085,h/(2*count)+.028,true)
    }
   }
  }
  if(walk||horse||kind==='buggy'||kind==='carriage'){
   const stride=walk?.58:.52
   prev.pace+=d
   while(prev.pace>=stride){
    prev.pace-=stride
    const side=(prev.step++%2?1:-1)*(walk?.104:.16)
    const s=dx/d,c=-dz/d,lead=(kind==='buggy'?2.3:kind==='carriage'?3.2:0)-prev.pace
    const a=x+c*side+s*lead,b=z+s*side-c*lead
    if(walk)boot(a,b,s,c,Math.sign(side))
    else press(a,b,s,c,.088,.112,false)
   }
  }
  prev.x=x;prev.z=z;prev.yaw=yaw
 }
 function update(g,x,z,snow,stands,excluded,revision){
  if(snow<.05){if(left!==undefined)clear();return}
  // The sky uses rain for all precipitation. Erase on the leading
  // edge of a fall, leaving new marks behind even while it snows.
  const rain=g.weather?.rain||0
  if(!falling&&rain>.16)clear()
  falling=rain>(falling?.04:.16)
  windowAt(x,z)
  const key=stands.revision+revision
  if(stamp!==key){
   stamp=key
   bank.fill(80)
   for(const t of stands.cache.values()){
    if(!t.nodes||Math.abs(x-t.x)>t.span*.5+21||Math.abs(z-t.z)>t.span*.5+21)continue
    for(const node of t.nodes){
     if(node.buried||Math.abs(node.x-x)>21||Math.abs(node.z-z)>21)continue
     if(!g.w.province?.felled?.[node.id]&&!excluded(node))deposit(node)
    }
   }
   banks.needsUpdate=true
  }
  follow(g.p.id,g.soar?.on||g.balloons?.riding?null:g.walker,'walk')
  for(const p of g.players||[])if(p.id!==g.p.id)follow(p.id,p.flight?null:p.travel,'walk')
  const fleet=g.w.province?.vehicles
  function vehicle(v){
   const q=v.id===g.walker?.ride?g.transport?.own||v:v
   follow('v'+v.id,q,v.kind)
  }
  for(const k in fleet)vehicle(fleet[k])
  for(const v of g.w.traffic||[])if(v.id===g.walker?.ride||(v.x-x)**2+(v.z-z)**2<6400)vehicle(v)
  if(dirty){map.needsUpdate=true;dirty=false}
 }
 return {update,clear}
}
