import {receive} from './workerInbox.js'
import {roadLines} from '../shared/roads.js'

// Trace once before takeoff. Red carries the balance of hardwood and pine,
// green the open ground (dark bog to pale fields), and blue the lake.
receive(({data:{cover,canopy,coast,ponds}})=>{
 const canvas=new OffscreenCanvas(2840,1152)
 const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
 const ink=c.createImageData(canvas.width,canvas.height),pixels=ink.data
 // See country.forest. Pine and jack share the first byte, hardwood
 // takes the low half of the fourth. Extend inland forest up the arm.
 const plane=1280*576
 for(let j=0,k=0;j<canvas.height;j++){
  const z=j*2+1
  for(let i=0;i<canvas.width;i++,k+=4){
   const col=i*2+1,x=col<5120?col:10239-col
   const a=(z>>2)*1280+(x>>2),p=canopy[a]
   const needle=(p&15)+(p>>4),leaf=canopy[3*plane+a]&15
   const kind=cover[z*5120+x]&15
   const east=Math.min(1,Math.max(0,(x-2200)/1400))
   pixels[k]=255*(leaf+1+east*6)/(leaf+needle+9)
   pixels[k+1]=kind===5?250:kind===6?162:kind>=1&&kind<=4?32:128
   pixels[k+3]=255
  }
 }
 c.putImageData(ink,0,0)
 c.scale(1/40,1/40)
 c.translate(51200,23040)
 function trace(r){
  c.moveTo(r[0],r[1])
  for(let i=2;i<r.length;i+=2)c.lineTo(r[i],r[i+1])
 }
 c.strokeStyle='#88ff00'
 for(const [,,width,r] of roadLines){
  c.lineWidth=Math.max(12,width*2)
  c.beginPath();trace(r);c.stroke()
 }
 c.fillStyle='#0080ff'
 function water(rings){
  c.beginPath()
  for(const ring of rings){trace(ring);c.closePath()}
  c.fill('evenodd')
 }
 water(coast)
 for(const rings of ponds)water(rings)
 const image=canvas.transferToImageBitmap()
 self.postMessage(image,[image])
})
