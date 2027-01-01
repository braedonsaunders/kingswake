import {haul} from '../shared/lastHaul.js'
import * as T from 'three/webgpu'
import {uniformTexture} from 'three/tsl'
import {slots,wide} from './webgpu/waterIce.js'
import {sheetMaterial} from './webgpu/waterSheet.js'
import {iceClock,iceTile,iceHeight,plateSize,every,tileSize} from '../shared/ice.js'
import {plot} from '../shared/navy.js'

// The frozen lake. One sheet, lit by the same sun, lamps and sky as the land
// beside it, and drawn from the same tiles that say what bears (shared/ice.js).
// Every plate, floe and drift belongs to a place in the world. The eye only
// decides how much of it can still be made out.
export const iceUniforms=()=>({
 iceTiles:uniformTexture(new T.DataTexture(new Uint8Array(4),1,1)),icePlate:{value:new T.Vector2()},iceInto:{value:new T.Vector2()},
 iceCamp:{value:new T.Vector2(1e5,1e5)},iceLevel:{value:0},iceThaw:{value:0}
})
// Rings about the eye, so that no edge is ever long on the picture.
function rings(){
 const radii=[1.5,5,15,45,130,380,1100,3200,9000,21000],n=48,p=[0,0,0],index=[]
 for(const r of radii)for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push(r*Math.sin(a),0,r*Math.cos(a))}
 for(let i=0;i<n;i++)index.push(0,1+i,1+(i+1)%n)
 for(let k=0;k<radii.length-1;k++)for(let i=0;i<n;i++){
  const a=1+k*n+i,b=1+k*n+(i+1)%n
  index.push(a,a+n,b,b,a+n,b+n)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3))
 g.setIndex(index)
 return g
}
// The tiles about the eye, each in the slot that its place in the world gives
// it. Moving on replaces the farthest, and never shifts the others.
function tiles(chart,renderer,u){
 const held=new Array(slots*slots).fill(null)
 let map,patch,ca,cb,net,todo=[]
 function open(){
  const blank=new Uint8Array(wide*wide*4)
  for(let i=0;i<blank.length;i+=4){blank[i]=255;blank[i+3]=128}
  map=new T.DataTexture(blank,wide,wide)
  map.name='Ice tiles';map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true
  renderer.initTexture(map)
  patch=new T.DataTexture(new Uint8Array(tileSize*tileSize*4),tileSize,tileSize)
  u.iceTiles.value=map
 }
 const to=new T.Vector2()
 return (ice,x,z,ms)=>{
  if(!map)open()
  const span=plateSize*every*tileSize,a=Math.floor(x/span),b=Math.floor(z/span)
  if(a!==ca||b!==cb||net!==ice.net){
   ca=a;cb=b;net=ice.net;todo=[]
   for(let j=-slots/2;j<slots/2;j++)for(let i=-slots/2;i<slots/2;i++){
    const k=(a+i&slots-1)+(b+j&slots-1)*slots,t=held[k]
    if(!t||t.a!==a+i||t.b!==b+j||net.tiles.get(t.a+4096*t.b)!==t)todo.push({a:a+i,b:b+j,k,d:(i+.5)**2+(j+.5)**2})
   }
   todo.sort((a,b)=>b.d-a.d)
  }
  const until=performance.now()+ms
  while(todo.length){
   const q=todo.pop(),t=iceTile(chart,net,q.a,q.b)
   held[q.k]=t;patch.image.data=t.data;patch.needsUpdate=true;renderer.initTexture(patch)
   renderer.copyTextureToTexture(patch,map,null,to.set((q.a&slots-1)*tileSize,(q.b&slots-1)*tileSize))
   if(performance.now()>until)break
  }
  return todo.length
 }
}
const wrap=(v,n)=>v-Math.floor(v/n)*n
// Fine enough along the lake, seen from a man's height, only with a filter of its own.
function grain(renderer,shared){
 const {data,width,height}=shared.image,t=new T.DataTexture(data,width,height)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=Math.min(4,renderer.getMaxAnisotropy());t.needsUpdate=true
 return t
}
export function iceSheet(scene,chart,renderer,u,shared){
 const own={
  underNet:{value:new T.Vector4()},iceLay:{value:new T.Vector2()},iceBlow:{value:new T.Vector2(1,0)},iceRun:{value:new T.Vector4()},iceGrain:{value:null},
  iceHull:{value:Array.from({length:12},()=>new T.Vector4())},iceSize:{value:Array.from({length:12},()=>new T.Vector4())}
 }
 const load=tiles(chart,renderer,u)
 let sheet,ready=false,time,heading=1.87,run=0,blow=0,settled=false
 function build(camera){
  own.iceGrain.value=grain(renderer,shared)
  sheet=new T.Mesh(rings(),sheetMaterial(u,own))
  sheet.name='Frozen lake';sheet.frustumCulled=false;sheet.receiveShadow=true
  // Last of what is solid, so that nothing is drawn under a house or a hull.
  sheet.renderOrder=6;sheet.visible=false
  scene.add(sheet)
  renderer.compileAsync(sheet,camera,scene).then(()=>{ready=true},()=>{ready=true})
 }
 // Loose snow runs with the wind of the hour. When it goes round, the snow
 // lies down first and gets up again in the new direction: nothing sweeps
 // sideways over the lake.
 function drift(dt,x,z,wind){
  const yaw=wind?.yaw??1.87,force=Math.max(0,Math.min(1,((wind?.speed??10)-8.2)/3.4))
  const off=Math.abs(Math.atan2(Math.sin(yaw-heading),Math.cos(yaw-heading)))
  if(!settled){settled=true;heading=yaw;blow=force}
  if(off>.45&&blow<.02)heading=yaw
  blow+=((off>.45?0:force*(1-u.iceThaw.value))-blow)*(1-Math.exp(-dt*(off>.45?.9:.35)))
  run=wrap(run+dt*(3+8*force),14400)
  const s=Math.sin(heading),c=-Math.cos(heading)
  own.iceBlow.value.set(s,c)
  own.iceRun.value.set(wrap(x*s+z*c-run,14400),wrap(z*s-x*c,14400),run,blow)
 }
 function update(dt,w,camera,wind,hulls){
  const ice=iceClock(chart,w,plot),on=ice?.level>.055
  u.iceLevel.value=on?ice.level:0
  if(!on){if(sheet)sheet.visible=false;return false}
  const {x,y,z}=camera.position
  const camp=u.iceCamp.value
  camp.set(1e5,1e5)
  if(!w.lakeYear)for(const f of w.province.floes||[])
   if(Math.hypot(f.x-x,f.z-z)<camp.length())camp.set(f.x-x,f.z-z)
  if(!sheet)build(camera)
  load(ice,x,z,sheet.visible?1.2:9)
  u.iceThaw.value=ice.thaw
  const i=Math.floor(x/plateSize),j=Math.floor(z/plateSize)
  u.icePlate.value.set(i,j);u.iceInto.value.set(x-i*plateSize,z-j*plateSize)
  own.iceLay.value.set(wrap(x*.84+z*.5426,14400),wrap(z*.84-x*.5426,14400))
  const h=w.province.encounters?.lasthaul
  const active=h?.here&&!h.home&&h.turn>=3&&Math.abs(x-haul.x)<48&&Math.abs(z-haul.z)<48
  own.underNet.value.set(haul.x-x,haul.z-z,active?Math.min(3,h.turn-2):0,active?w.time%2400:0)
  drift(dt,x,z,wind)
  hulls?.(own.iceHull.value,own.iceSize.value,x,z)
  sheet.position.set(x,iceHeight,z)
  sheet.visible=ready&&y>-.05
  return sheet.visible
 }
 return {update,uniforms:own,get mesh(){return sheet}}
}
