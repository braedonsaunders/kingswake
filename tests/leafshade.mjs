// Stand still in a wood by day and watch the shade on the ground. The sun moves
// on, so the shade creeps; it never jumps, and never becomes another shade.
//  CLOCK=700 AT="x,z" OUT=dir node tests/leafshade.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {loadAtlas} from '../server/atlas.js'
import {nearbyGrove} from '../shared/grove.js'
import {herdById,roam} from '../shared/wildlife.js'
const atlas=loadAtlas()
let at=process.env.AT?.split(',').map(Number)
if(!at){const o=roam(atlas,herdById(atlas,'-31.-9.0'),0,700),n=nearbyGrove(atlas.source||atlas,o.x,o.z,30).filter(n=>n.type!=='rock'&&(!process.env.KIND||n.kind==process.env.KIND)).sort((a,b)=>b.s-a.s)[+process.env.N||0];at=[n.x+3.5,n.z+5,n.x,n.z,(n.h||n.height||13*n.s)];console.log('beside',JSON.stringify(n).slice(0,200),n.s.toFixed(2),Math.round(at[0]),Math.round(at[1]))}
const v=await voyage('leafshade',({p,w})=>{w.time=+process.env.CLOCK||700;p.god=true;p.shipless=false;p.travel={x:at[0],z:at[1],y:atlas.height(at[0],at[1]),yaw:+process.env.YAW||.6,pitch:-.55,steps:0};p.district=''},{quality:process.env.QUALITY||'balanced'})
const {page}=v
try{
 await wait(3000)
 // Stand where the crown's shade falls, looking at it with the sun behind.
 const spot=await page.evaluate(async([X,Z,H])=>{
  const {lightUniforms}=await import('/src/light.js'),k=lightUniforms().kw.value,q=window.kw.walker,s=Math.min(3,Math.hypot(k[0],k[2])/k[1]),h=Math.hypot(k[0],k[2]),ux=-k[0]/h,uz=-k[2]/h,d=H*.6*s
  const back=5;q.x=X+ux*d+uz*back;q.z=Z+uz*d-ux*back;q.yaw=Math.atan2(-uz,-(-ux)) ;const lx=-uz,lz=ux;q.yaw=Math.atan2(lx,-lz);q.pitch=-.42
  return {sun:[k[0],k[1],k[2]].map(v=>+v.toFixed(3)),d:+d.toFixed(1),x:q.x,z:q.z}
 },[at[2],at[3],at[4]]);console.log(JSON.stringify(spot))
 await wait(3500)
 for(let i=0;i<8;i++){await v.snap('s'+i);await wait(120)}
}finally{await v.close()}
