import {Vector4,BufferGeometry,Float32BufferAttribute} from 'three/webgpu'

// Each square ring meets the next at every second vertex. The vertex
// shader folds the intervening vertices down onto that coarser lattice.
export const radius=quality=>quality==='high'?40:quality==='balanced'?32:24
// A level starts on the last whole cell before the eye. Store the two
// parity bits with its offset so even at the far end of the map the
// child and parent agree at the seam without rounding world metres.
function levels(quality){
 return Math.ceil(Math.log2(19000*4/radius(quality)))+1
}
export function origins(quality){
 const rings=Array.from({length:levels(quality)},()=>new Vector4())
 function place(x,z){
  for(let i=0;i<rings.length;i++){
   const size=.25*2**i,a=Math.floor(x/size),b=Math.floor(z/size)
   rings[i].set(a*size-x,b*size-z,a&1,b&1)
  }
 }
 return {rings,place}
}
export function surfaceGrid(quality){
 const h=radius(quality),g=new BufferGeometry(),positions=[],indices=[],cells=[]
 for(let level=0;level<levels(quality);level++){
  const step=.25*2**level
  const grid=new Map()
  function point(x,z){
   const key=x+z*(2*h+1)
   if(!grid.has(key)){
    grid.set(key,positions.length/3)
    positions.push(x*step,step,z*step)
    cells.push(x&1,z&1,level)
   }
   return grid.get(key)
  }
  for(let j=-h;j<h;j++)for(let i=-h;i<h;i++){
   if(step>.25&&Math.max(Math.abs(i+.5),Math.abs(j+.5))<h/2)continue
   const a=point(i,j),b=point(i,j+1),c=point(i+1,j),d=point(i+1,j+1)
   indices.push(a,b,c,c,b,d)
  }
 }
 g.setIndex(indices)
 g.setAttribute('cell',new Float32BufferAttribute(cells,3))
 g.setAttribute('position',new Float32BufferAttribute(positions,3))
 return g
}
