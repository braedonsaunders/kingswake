import {places} from '../shared/gazetteer.js'
// Every surveyed rapid and waterfall on the lake's own rivers, gathered into
// stretches and moved onto the water that the game draws there.
//   node tools/rapids.mjs <cache> > shared/rapids.js
import {readFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
const chart=loadAtlas(),land=chart.country,G=process.argv[2]+'/vec/',points=[]
const east=584000,north=5122000,{hypot,max,round}=Math
const kindOf=f=>Object.values(f.properties).find(v=>v==='Rapids'||v==='Falls')
for(const f of JSON.parse(readFileSync(G+'hydropoint.json')))if(kindOf(f))points.push([f.geometry.coordinates[0]-east,north-f.geometry.coordinates[1],kindOf(f)==='Falls'])
for(const f of JSON.parse(readFileSync(G+'hydroline.json')))for(const [e,n] of (f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates).flat())points.push([e-east,north-n,kindOf(f)==='Falls'])
const level=(x,z)=>chart.water(x,z)?0:land.still(x,z)
// Look outward for the nearest water, for the survey marks some on the bank.
function wet(x,z){
 for(let r=0;r<=54;r+=3)for(let i=0,n=max(1,round(r*1.4));i<n;i++){
  const a=i/n*6.28318,u=round(x+r*Math.sin(a)),v=round(z+r*Math.cos(a))
  if(level(u,v)!==null)return [u,v]
 }
 return null
}
const groups=[]
for(const [x,z,fall] of points){
 if(Math.abs(x)>45500||Math.abs(z)>22400)continue
 const at=wet(x,z)
 if(!at)continue
 const p=[...at,fall],near=groups.filter(g=>g.some(q=>hypot(q[0]-p[0],q[1]-p[1])<130))
 for(const g of near)groups.splice(groups.indexOf(g),1)
 groups.push([p,...near.flat()])
}
function named(x,z){
 let best='',d=420
 for(const s of [...land.streams,...land.waters]){
  if(!s.name||/Lake|Pond/.test(s.name))continue
  const p=s.points||s.rings[0]
  for(let i=0;i<p.length;i+=2){const q=hypot(p[i]-x,p[i+1]-z);if(q<d){d=q;best=s.name}}
 }
 // The French leaves the lake by many mouths, all at the lake's own level.
 return best||(x<-7000&&z>12000?'French River':'')
}
const known=[[-2050,-13560,'Sturgeon Falls'],[-14600,13000,'Chaudière Rapids',1800],[41460,4520,'Wasi Falls'],[30600,-10520,'Upper Duchesnay Falls',420]]
const list=groups.map(g=>{
 const x=g.reduce((s,p)=>s+p[0],0)/g.length,z=g.reduce((s,p)=>s+p[1],0)/g.length,fall=g.some(p=>p[2])
 // A dozen marks are plenty for one stretch.
 const thin=[];for(const p of g)if(!thin.some(q=>hypot(q[0]-p[0],q[1]-p[1])<13))thin.push(p)
 const know=known.find(([a,b,,r=260])=>hypot(a-x,b-z)<r),river=named(x,z)
 return {x:round(x),z:round(z),fall,name:know?know[2]:river?river+(fall?' Falls':' Rapids'):'',points:thin.map(p=>[round(p[0]),round(p[1])])}
}).sort((a,b)=>a.x-b.x)
// The south branch at the chart's Kettles. Preserve the parallel passage
// as a tongue of deep water around the breaking ledges. This is an imagined
// pre-dam rapid, measured against the game's bed, not a navigation chart.
// https://www.canada.ca/en/public-services-procurement/services/infrastructure-buildings/bridges-docks-dams/french-river/about.html
// https://canadianarchaeology.com/caa/system/files/publications/caa-newsletter/2005/newsletter25-2.pdf#page=16
const mark=places.find(p=>p.name==='Chaudière Rapids')
const rapid=list.find(r=>hypot(r.x-mark.x,r.z-mark.z)<50)
const section=[]
for(let u=-60;u<=60;u+=4){
 const channel=[]
 for(let v=-32;v<=36;v+=.25){
  const x=mark.x+(v-u)*Math.SQRT1_2,z=mark.z+(v+u)*Math.SQRT1_2
  if(chart.water(x,z))channel.push({v,depth:-chart.height(x,z)})
 }
 const deep=channel.filter(p=>p.depth>=.84)
 if(!deep.length)throw Error('No fairway at '+u)
 // Cross-section in metres along the line running south-west. Both
 // waterlines and the middle of the deep thread between them.
 section.push([channel[0].v,round(2*(deep[0].v+deep.at(-1).v))/4,channel.at(-1).v])
}
Object.assign(rapid,{name:mark.name,x:mark.x,z:mark.z,section})
process.stdout.write(`// Surveyed rapids and falls: Ontario Hydro Network, Open Government Licence –
// Ontario. Written by tools/rapids.mjs.
export const rapids=[
${list.map(r=>' '+JSON.stringify(r).replace(/"(\w+)":/g,'$1:')).join(',\n')}
]
`)
