import {DataTexture,RedFormat,LinearFilter,Vector3} from 'three/webgpu'
import {If,float,uniform,texture,smoothstep} from 'three/tsl'

// Keep the winter's trail in sparse three-metre squares. Only the window
// underfoot is a texture. Its 4 cm pixels resolve the gap under a heel.
const side=72,tiles=10,size=side*tiles,scale=24,span=side/scale
const bytes=new Uint8Array(size*size)
const map=new DataTexture(bytes,size,size,RedFormat)
map.name='Packed snow'
map.magFilter=map.minFilter=LinearFilter
map.needsUpdate=true
const centre=uniform(new Vector3())

// Coordinates have already been interpolated relative to a nearby origin.
export function packedSnow(local,base){
 const p=local.sub(centre.xy.sub(base)),amount=float(0).toVar()
 If(centre.z.greaterThan(0),()=>{
  const weight=smoothstep(10,14,p.x.abs().max(p.y.abs())).oneMinus()
  amount.assign(texture(map,p.div(tiles*span).add(.5)).level(0).r.mul(weight))
 })
 return amount
}

// Wind piles the most snow on the flat and leaves the waterline bare.
// The packed and excavated banks have to agree on their common edge.
export function depth(at,up,snow){
 const drift=at.x.mul(.46).add(at.z.mul(.31)).sin().mul(.023).add(.085)
 return smoothstep(.04,.93,snow).mul(smoothstep(.01,.54,at.y),smoothstep(.53,.91,up),drift)
}

export function trail(){
 const archive=new Map(),feet=new Map()
 let left,top,dirty=false,falling=false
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
  left=i;top=j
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
    if(walk){
     press(a+s*.055,b-c*.055,s,c,.073,.102,false)
     press(a-s*.095,b+c*.095,s,c,.062,.06,false)
    }else press(a,b,s,c,.088,.112,false)
   }
  }
  prev.x=x;prev.z=z;prev.yaw=yaw
 }
 function update(g,x,z,snow){
  if(snow<.05){if(left!==undefined)clear();return}
  // The sky uses rain for all precipitation. Erase on the leading
  // edge of a fall, leaving new marks behind even while it snows.
  const rain=g.weather?.rain||0
  if(!falling&&rain>.16)clear()
  falling=rain>(falling?.04:.16)
  windowAt(x,z)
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
