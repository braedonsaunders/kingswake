import {cities} from '../shared/cities/blocks.js'
import {ports} from '../shared/harbors.js'
import {sites} from '../shared/sites.js'

// Number of people on the town and street rolls, then roofs (houses
// and great halls). Never generate eighteen street plans to open a map.
const harbourRoll={
 west:[183,27],oak:[213,29],veil:[226,31],thorn:[267,59],cairn:[245,47],elm:[234,45],
 lamp:[204,31],saint:[171,14],salt:[206,32],kiln:[195,27],rook:[405,55],white:[220,31],
 crown:[448,152],bell:[216,27],pine:[177,31],tarn:[210,35],drift:[197,27],ash:[151,8]
}
export const ranks=['','Stop','Hamlet','Village','Town','City']
export function settlementRank(people,buildings,tall=0){
 // A compact street of three- and four-storey blocks can be a city
 // too, even though it has fewer separate roofs than a timber town.
 if(buildings>=100||buildings>=20&&tall>=12)return 5
 if(people>=20||buildings>=18)return 4
 if(people>=8||buildings>=6)return 3
 if(people>=3||buildings>=2)return 2
 return 1
}

const entries=[]
function add(q,port,people,buildings,tall=0){
 const rank=settlementRank(people,buildings,tall)
 const kind=rank===2&&q.settle?.size==='camp'?'Camp':ranks[rank]
 entries.push({q,port,rank,kind,people,buildings,tall,key:(port?'h.':'s.')+q.id})
}
for(const p of ports)add(p,true,...harbourRoll[p.id])
for(const q of sites){
 if(q.uncharted||q.gone||q.drift)continue
 if(q.city){
  // The elevator and the station are districts of Corvenne.
  if(q.kind!=='City')continue
  const c=cities.find(c=>c.id===q.id)
  // The day shift includes the market, the promenades and the works.
  // Every allotment has a shed. The railway siding and lanes have none.
  const people=c.fork?3+13+c.market.stalls.length*2+17+c.street.length+1:245
  const buildings=c.lots.filter(b=>!['lane','yard','siding'].includes(b.kind))
  add(q,false,people,buildings.length,buildings.filter(b=>(b.n||b.floors)>=3).length)
 }else if(q.settle)add(q,false,q.settle.people?.length||0,q.settle.buildings?.length||0)
 else if(q.land||q.way)add(q,false,q.land?.people?.length||0,q.shape.length?1:0)
}
export const settlements=entries.sort((a,b)=>b.rank-a.rank||b.buildings-a.buildings||b.people-a.people)
export const bySettlement=new Map(settlements.map(o=>[o.key,o]))
export const towns=settlements.filter(o=>o.rank>1)

const symbols=[
 '',
 'M0 -6A6 6 0 1 1 -.01 -6Z',
 'M-9 7V-2L0 -10 9 -2V7H3V0H-3V7Z',
 'M-13 7V-2L-7 -8 -1 -2V7H-5V2H-9V7ZM0 7V-5L6 -11 12 -5V7H8V0H4V7Z',
 'M-12 8V-1L-6 -6 -3 -3V-9L0 -13 3 -9V-3L6 -6 12 -1V8H3V1H-3V8Z',
 'M-13 9V-4H-11V-8H-7V-4H-4V-9L0 -15 4 -9V-4H7V-8H11V-4H13V9H3V5A3 3 0 0 0 -3 5V9ZM-10 -1V3H-7V-1ZM7 -1V3H10V-1ZM-1 -6V-2H1V-6Z'
]
export const skyline=rank=>symbols[rank]
const paths=[]
export function settlementBadge(c,x,y,r,rank,open,colour){
 const face=open?colour:'#10262a',ink=open?'#10262a':colour
 c.save();c.translate(x,y);c.scale(r/19,r/19)
 c.beginPath()
 if(rank===5){
  c.moveTo(-12,-18);c.lineTo(12,-18);c.lineTo(19,-10);c.lineTo(19,12);c.lineTo(0,19);c.lineTo(-19,12);c.lineTo(-19,-10);c.closePath()
 }else c.arc(0,0,18,0,Math.PI*2)
 c.fillStyle=face;c.fill()
 c.strokeStyle='#081819';c.lineWidth=rank===5?5:6;c.stroke()
 c.strokeStyle=open?'#fff1c4':colour;c.lineWidth=rank===5?2:2.6;c.stroke()
 c.fillStyle=ink;c.fill(paths[rank]??=new Path2D(symbols[rank]),'evenodd')
 c.restore()
}

// A nearby stop can fill a gap, but never hide a city on the same bearing.
const reach=[0,140,440,1100,2800,8000]
export function settlementBearings(q,yaw,draw){
 const used=[]
 for(const {q:o,rank} of settlements){
  const x=o.x-q.x,z=q.z-o.z,d=x*x+z*z
  if(d<24**2||d>reach[rank]**2)continue
  const angle=Math.atan2(x,z)-yaw,a=Math.atan2(Math.sin(angle),Math.cos(angle))
  if(Math.abs(a)>1.01||used.some(b=>Math.abs(b-a)<.16))continue
  used.push(a)
  draw(a,rank)
  if(used.length===5)break
 }
}
