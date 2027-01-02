import {ports} from '../shared/harbors.js'
import {sites} from '../shared/sites.js'

// Number of people on the town and street rolls, then roofs (houses
// and great halls). Never generate every street plan to open a map.
const harbourRoll={
 west:[183,27],oak:[213,29],veil:[226,31],thorn:[267,59],cairn:[263,47],elm:[234,45],
 lamp:[204,31],saint:[250,14],salt:[238,32],kiln:[195,27],rook:[405,55],white:[220,31],
 crown:[534,152],bell:[216,27],pine:[177,31],tarn:[210,35],drift:[197,27],ash:[151,8],powder:[201,28,18]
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
 if(q.uncharted||q.gone)continue
 if(q.settle)add(q,false,q.settle.people?.length||0,q.settle.buildings?.length||0)
 else if(q.way)add(q,false,0,q.shape.length?1:0)
}
export const settlements=entries.sort((a,b)=>b.rank-a.rank||b.buildings-a.buildings||b.people-a.people)
export const bySettlement=new Map(settlements.map(o=>[o.key,o]))
export const towns=settlements.filter(o=>o.rank>1)

// At lake scale a town and its lettering need one berth. Search outwards
// in paper coordinates so a stick pan never moves a badge under the cross.
// Preferred x, y and caption side (above, below, right, left).
const westBerths={
 west:[-6,24,1],veil:[0,-18,0],bell:[-9,-12,3],
 cairn:[-8,48,1],oak:[26,-9,2],thorn:[28,27,2]
}
export function spaceTowns(tags,frame,measure,used=[]){
 const {left,right,top,bottom}=frame
 const clear=(x,y,w,h)=>x-w>=left&&x+w<=right&&y-h>=top&&y+h<=bottom&&
  !used.some(o=>Math.abs(x-o.x)<w+o.w+3&&Math.abs(y-o.y)<h+o.h+3)
 // Leave the landings visible even when their badges have to move.
 const shores=tags.map(t=>({x:t.x,y:t.y,t}))
 for(const tag of [...tags].sort((a,b)=>a.x+a.y-b.x-b.y)){
  const {x,y,rank,q}=tag,city=rank===5
  const size=city?21:16,font=(city?'700 ':'600 ')+size+'px "Barlow Condensed"'
  const w=Math.ceil(measure(q.name,font)/2)+4,h=Math.ceil(size*.57)
  const r=city?17:11,pad=r+5
  const sides=[[0,-pad-h],[0,pad+h],[pad+w,0],[-pad-w,0]]
  const [ox,oy,preferred]=westBerths[q.id]||[0,0]
  if(preferred)sides.unshift(...sides.splice(preferred,1))
  let placed=false
  for(let d=0;!placed&&d<=168;d+=6){
   const n=d?16:1
   for(let i=0;i<n&&!placed;i++){
    const a=i*2*Math.PI/n,u=x+ox+d*Math.sin(a),v=y+oy-d*Math.cos(a)
    if(!clear(u,v,pad,pad)||shores.some(o=>o.t!==tag&&Math.hypot(u-o.x,v-o.y)<pad+3))continue
    for(const [dx,dy] of sides){
     const tx=u+dx,ty=v+dy
     if(!clear(tx,ty,w,h)||shores.some(o=>Math.abs(tx-o.x)<w+13&&Math.abs(ty-o.y)<h+13))continue
     const label={x:tx,y:ty,w,h}
     used.push({x:u,y:v,w:pad,h:pad},label)
     Object.assign(tag,{x:u,y:v,r,landing:{x,y},label:{...label,y:ty+6,font}})
     placed=true
     break
    }
   }
  }
 }
}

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
export function settlementBearings(q,yaw,draw,w){
 const used=[]
 for(const {q:site,rank} of settlements){
  const o=site.settle?.stations&&w?site.crawler(w.time,w):site
  const x=o.x-q.x,z=q.z-o.z,d=x*x+z*z
  if(d<24**2||d>reach[rank]**2)continue
  const angle=Math.atan2(x,z)-yaw,a=Math.atan2(Math.sin(angle),Math.cos(angle))
  if(Math.abs(a)>1.01||used.some(b=>Math.abs(b-a)<.16))continue
  used.push(a)
  draw(a,rank)
  if(used.length===5)break
 }
}
