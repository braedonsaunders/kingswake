import {BufferGeometry,Float32BufferAttribute} from 'three/webgpu'

// Each square ring meets the next at every second vertex. The vertex
// shader folds the intervening vertices down onto that coarser lattice.
export const radius=quality=>quality==='high'?40:quality==='balanced'?32:24
export function surfaceGrid(quality){
 const h=radius(quality),g=new BufferGeometry(),positions=[],indices=[]
 for(let step=.25;step*h<50000;step*=2){
  const grid=new Map()
  function point(x,z){
   const key=x+z*(2*h+1)
   if(!grid.has(key)){
    grid.set(key,positions.length/3)
    positions.push(x*step,step,z*step)
   }
   return grid.get(key)
  }
  for(let j=-h;j<h;j++)for(let i=-h;i<h;i++){
   if(step>.25&&Math.max(Math.abs(i+.5),Math.abs(j+.5))<h/2)continue
   const a=point(i,j),b=point(i,j+1),c=point(i+1,j),d=point(i+1,j+1)
   indices.push(a,b,c,c,b,d)
  }
  if(step*h>=19000)break
 }
 g.setIndex(indices)
 g.setAttribute('position',new Float32BufferAttribute(positions,3))
 return g
}
