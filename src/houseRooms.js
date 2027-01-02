import {newGround} from './newGround.js'
import {rooms} from '../shared/rooms.js'
import {roofOver,roofLevel,floors,lift} from '../shared/joinery.js'
const {abs,min,max,hypot,PI}=Math
// The houses people have put up panel by panel. Looking a whole village over for
// closed rooms is work, so it is only done again after somebody changed something.
let known=[],looked='',source,came
export function houses(g){
 const list=g.w.province.builds;let key=list.length+':'
 for(const b of list)if(b.kind==='deck')key+=b.id+'.'+(b.joinRev||0)+(b.done?'d':'')+(b.furniture?.map(f=>f.id+':'+(f.rev||0)+(f.keep?'k':'')+(f.for||'')).join('+')||'')+(b.upper?Object.values(b.upper).flat().map(f=>'^'+f.id+':'+(f.rev||0)+(f.keep?'k':'')+(f.for||'')).join(''):'')+' '
 const country=(g.shore?.source||g.shore)?.country
 if(source!==country){source=country;came=newGround(country);looked=''}
 const under=came?.()
 if(key!==looked||under&&list.some(b=>b.kind==='deck'&&under(b.x-12,b.z-12,24))){
  const chart=g.shore;looked=key
  known=rooms(list,{ground:chart&&((x,z)=>chart.height(x,z)),wet:chart&&((x,z)=>chart.height(x,z)<-.45)})
 }
 return known
}
// Where the sky does not reach into a house: a handful of boxes, each with a gable
// if the roof over it has one, that cover its bays without coming out through it.
export function boxesOf(o,most=5){
 const step=3,at=new Map(),I=b=>Math.round((b.x-o.x0)/step),J=b=>Math.round((b.z-o.z0)/step)
 o={...o,x0:min(...o.bays.map(b=>b.x)),z0:min(...o.bays.map(b=>b.z))}
 for(const b of o.bays){
  const j=b.joinery,flat=lift*(1+max(0,...floors.map((k,i)=>j[k]?i+1:0))),h=[]
  for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)h.push(j.roof?max(lift*roofLevel(j),roofOver(b,b.x+u*1.49,b.z+v*1.49)):flat)
  at.set(I(b)+'/'+J(b),{b,h,free:true})
 }
 const W=max(...o.bays.map(I))+1,D=max(...o.bays.map(J))+1,list=[]
 // How well one box fits a block of bays: its eaves, its ridge and what it covers.
 function fit(i0,i1,j0,j1){
  const cells=[];for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=at.get(i+'/'+j);if(!c)return null;cells.push([c,i,j])}
  if(!cells.some(([c])=>c.free))return null
  const w=(i1-i0+1)/2,d=(j1-j0+1)/2;let best=null
  for(const way of [0,1,2]){
   // 0 level, 1 the ridge runs along z, 2 along x.
   const off=(i,j,k)=>{const u=i+(k%3)/2-i0-w,v=j+((k/3)|0)/2-j0-d;return way===1?abs(u)/w:way===2?abs(v)/d:1}
   let low=Infinity,rise=Infinity
   for(const [c,i,j] of cells)c.h.forEach((h,k)=>{if(off(i,j,k)>.99)low=min(low,h)})
   for(const [c,i,j] of cells)c.h.forEach((h,k)=>{const q=off(i,j,k);if(q<.99)rise=min(rise,(h-low+.35)/(1-q))})
   if(!way||rise===Infinity)rise=0
   if(rise<0){low+=rise;rise=0}
   let worth=0;for(const [c] of cells)if(c.free)worth+=low+rise/2
   if(!best||worth>best.worth+.01)best={worth:worth+cells.length*.02,way,low,rise,w,d,x:o.x0+(i0+w-.5)*step,z:o.z0+(j0+d-.5)*step,cells}
  }
  return best
 }
 while(list.length<most){
  let best=null
  for(let i0=0;i0<W;i0++)for(let j0=0;j0<D;j0++)for(let i1=i0;i1<W&&at.has(i1+'/'+j0);i1++)for(let j1=j0;j1<D;j1++){const q=fit(i0,i1,j0,j1);if(q&&(!best||q.worth>best.worth))best=q}
  if(!best)break
  for(const [c] of best.cells)c.free=false
  const way=best.way===2,y=o.y
  let glass=0;for(const [{b}] of best.cells)for(const k in b.joinery){const p=b.joinery[k].kind;glass+=p==='lights'?2:p==='glazed'||p==='bay'?1:p==='window'?.6:0}
  list.push({x:best.x,z:best.z,a:way?PI/2:0,w:(way?best.d:best.w)*step-.15,d:(way?best.w:best.d)*step-.15,y0:y-.3,y1:y+best.low-.1,gable:best.rise,pane:min(.3,.05+glass/best.cells.length*.11)})
 }
 return list
}
const boxes=new WeakMap()
export function shelters(g,eye){
 if(!g.w?.province)return []
 const list=[]
 for(const o of houses(g)){
  if(o.open||o.gaps>2||hypot(o.x-eye.x,o.z-eye.z)>90)continue
  let l=boxes.get(o);if(!l)boxes.set(o,l=boxesOf(o))
  list.push(...l)
 }
 return list.length>5?list.sort((a,b)=>hypot(a.x-eye.x,a.z-eye.z)-hypot(b.x-eye.x,b.z-eye.z)):list
}
