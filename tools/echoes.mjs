// Finds real ground for each echo, as near to where the thing happened as the
// land allows, and writes shared/echoSpots.js.
//   node tools/echoes.mjs [reserves.json]
// reserves.json: First Nation reserve outlines, UTM 17N less E584000/N5122000.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {townAt} from '../shared/lakeside.js'
import {sites} from '../shared/sites.js'
import {marches} from '../shared/marches.js'
import {hoards} from '../shared/treasure.js'
import {reserveAt} from '../shared/reserves.js'
import {echoes} from '../shared/echoes.js'
const {sin,cos,PI,hypot,abs,max,min,round}=Math,tau=2*PI
// Each scene keeps its patch of the old bank when the laser tile arrives.
// Survey that bank now, or a stone can sink as soon as it is placed.
const atlas=loadAtlas(),H=atlas.heightBeforeSurvey,wet=(x,z)=>atlas.outline(x,z)<0
const outlines=existsSync(process.argv[2]||'')?JSON.parse(readFileSync(process.argv[2])):null
const rings=outlines?(outlines.features||outlines).flatMap(f=>{const g=f.geometry||f;return g.rings||(g.type==='Polygon'?g.coordinates:g.coordinates.flat())}).map(r=>r.map(([x,y])=>y>1e6?[x-584000,5122000-y]:[x,y])):[]
const edges=rings.map(r=>({r,x0:min(...r.map(p=>p[0])),x1:max(...r.map(p=>p[0])),z0:min(...r.map(p=>p[1])),z1:max(...r.map(p=>p[1]))}))
const theirs=(x,z)=>reserveAt(x,z)||edges.some(({r,x0,x1,z0,z1})=>{if(x<x0-60||x>x1+60||z<z0-60||z>z1+60)return false;let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[d,e]=r[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c})
const others=[...sites.filter(s=>!s.echo).map(s=>({x:s.x,z:s.z,r:(s.r||20)+(s.small?14:28)})),...marches.map(s=>({x:s.x,z:s.z,r:90})),...Object.values(hoards).map(s=>({x:s.x,z:s.z,r:22}))]
const taken=[],out={}
const still=(x,z)=>{const v=atlas.still(x,z);return v!==null&&v!==undefined}
const shore=(x,z,R=70)=>{for(let r=3;r<=R;r+=4)for(let i=0;i<16;i++)if(wet(x+r*sin(i*tau/16),z+r*cos(i*tau/16)))return r;return R+1}
const dry=(x,z,R)=>{for(let r=4;r<=R;r+=7)for(let i=0;i<16;i++)if(!wet(x+r*sin(i*tau/16),z+r*cos(i*tau/16)))return r;return R+1}
const kinds=atlas.country.survey
function fit(e,sx,sz,a){
 // Local +Z of the scene points at the stone; a is the way the stone faces out.
 const w=e.half,X=sx-sin(a)*e.off,Z=sz-cos(a)*e.off,at=(u,v)=>[X+cos(a)*u+sin(a)*v,Z-sin(a)*u+cos(a)*v]
 let bad=0
 if(others.some(o=>hypot(o.x-X,o.z-Z)<o.r+w*.8||hypot(o.x-sx,o.z-sz)<o.r)||taken.some(o=>hypot(o.x-X,o.z-Z)<o.w+w+46||hypot(o.sx-sx,o.sz-sz)<60))return null
 if(townAt(atlas,X,Z)||townAt(atlas,sx,sz))return null
 const inWater=e.stand==='dock'||e.stand==='water',pond=e.stand==='pond',deep=min(w*.62,30)
 const heights=[]
 for(const u of [-w,-w*.5,0,w*.5,w])for(const v of [-deep,0,min(deep,e.off-5)]){
  const [x,z]=at(u,v)
  if(pond){const v=still(x,z)?atlas.still(x,z)-H(x,z):0;if(v<1)bad+=1.6;continue}
  if(inWater){if(!wet(x,z)){bad+=e.stand==='water'?9:1.6;continue}const d=-H(x,z);if(d<.7)bad+=.5}
  else{if(wet(x,z)){bad+=2.2;continue}if(still(x,z))bad+=.8;heights.push(H(x,z))}
 }
 if(heights.length){const lo=min(...heights),hi=max(...heights);if(e.stand!=='slope')bad+=(hi-lo)*(12/(w+8))*.55;if(e.stand!=='slope'&&hi-lo>max(2.6,w*.16))bad+=4}
 return {X,Z,bad}
}
let far=0
for(const e of echoes){
 if(!e.stand)continue
 const [tx,tz]=e.at;let best=null
 const step=max(14,min(60,e.within/18))
 for(let gx=-e.within;gx<=e.within;gx+=step)for(let gz=-e.within;gz<=e.within;gz+=step){
  const d=hypot(gx,gz);if(d>e.within)continue
  const x=tx+gx,z=tz+gz,cost=d/e.within*6
  if(best&&cost>best.score||abs(x)>46000||abs(z)>21000||theirs(x,z))continue
  const water=wet(x,z)
  if(e.stand==='water'){
   if(!water||H(x,z)>-1.6||dry(x,z,e.off+e.half+10)<=e.off+e.half)continue
   for(let i=0;i<4;i++){const f=fit(e,x,z,i*tau/4);if(!f)continue;const score=cost+f.bad;if(!best||score<best.score)best={...f,score,x,z,a:i*tau/4,y:0,sy:0,d}}
   continue
  }
  if(water||still(x,z))continue
  const h=H(x,z);if(h<.35)continue
  const slope=e.stand==='slope',lake=e.stand==='pond'?(()=>{for(let r=3;r<=12;r+=3)for(let i=0;i<16;i++)if(still(x+r*sin(i*tau/16),z+r*cos(i*tau/16)))return r;return 99})():shore(x,z,34),near=e.stand==='pond'?lake<=9:slope?lake<=16:e.stand==='dock'?lake<=(e.off<20?9:16):e.stand==='beach'?lake<=30:true
  if(!near)continue
  let base=cost+(e.stand==='dock'?max(0,h-3)*.4:e.stand==='beach'?max(0,h-7)*.12:0)
  const k=kinds(x,z);if(k===3||k===4)base+=1.4
  for(let i=0;i<16;i++){const a=i*tau/16,f=fit(e,x,z,a);if(!f||theirs(f.X,f.Z))continue;const score=base+f.bad;if(!best||score<best.score)best={...f,score,x,z,a,h,y:e.stand==='dock'?0:e.stand==='pond'?atlas.still(f.X,f.Z):H(f.X,f.Z),sy:h,d}}
 }
 if(!best){console.error('no ground for',e.id);far++;continue}
 taken.push({x:best.X,z:best.Z,w:e.half,sx:best.x,sz:best.z})
 const r=v=>round(v*100)/100
 out[e.id]=[r(best.X),r(best.Z),r(best.y),round(best.a*1000)/1000,r(best.x),r(best.z),r(best.sy)]
 console.log(e.id.padEnd(24),e.stand.padEnd(6),'off by',String(round(best.d)).padStart(5),'m  misfit',best.bad.toFixed(1),' ',(best.x/1000).toFixed(2),(best.z/1000).toFixed(2),'h',best.sy.toFixed(1))
}
if(!far||process.argv.includes('--force'))writeFileSync(new URL('../shared/echoSpots.js',import.meta.url),'// Written by tools/echoes.mjs. Middle of the scene x, z, y, yaw, then the stone x, z, y.\nexport default {\n'+Object.entries(out).map(([k,v])=>` '${k}':[${v.join(',')}]`).join(',\n')+'\n}\n')
