import {ports} from '../shared/harbors.js'
import {watchColour} from './watchBook.js'

// Clip the chart at each perpendicular bisector. This is the same nearest
// harbour rule used at sea, with no texture or per-pixel work.
const lines=new Map()
function waters(id){
 if(lines.has(id))return lines.get(id)
 const port=ports.find(p=>p.id===id)
 if(!port)return []
 let ring=[[-45000,-18000],[45000,-18000],[45000,18000],[-45000,18000]]
 for(const other of ports){
  if(other===port)continue
  const dx=other.x-port.x,dz=other.z-port.z
  const side=([x,z])=>dx*(x-(port.x+other.x)/2)+dz*(z-(port.z+other.z)/2)
  const result=[]
  let a=ring.at(-1),l=side(a)
  for(const b of ring){
   const r=side(b)
   if((l>0)!==(r>0)){
    const u=l/(l-r)
    result.push([a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])])
   }
   if(r<=0)result.push(b)
   a=b;l=r
  }
  ring=result
 }
 lines.set(id,ring)
 return ring
}
export function watchChart(c,j,sx,sz){
 if(!j?.towns)return
 for(const t of Object.values(j.towns)){
  if(!t.fine)continue
  const colour=watchColour(t.region)
  c.save();c.beginPath()
  for(const [x,z] of waters(t.region))c.lineTo(sx(x),sz(z))
  c.closePath();c.fillStyle=colour+'34';c.fill()
  c.strokeStyle='#ffdfae';c.lineWidth=3;c.setLineDash([9,5]);c.stroke()
  c.strokeStyle=colour;c.lineWidth=1.8;c.stroke();c.restore()
 }
}
