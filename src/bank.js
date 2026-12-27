import * as T from 'three'
import {square} from '../shared/lakeside.js'
import {buildTile} from './land.js'
import {dressGround} from './ground.js'
import {BED,CELL,SIZE} from '../shared/terrain.js'

// Reuse the homestead surface nets for surveyed 16 m tiles. Only sections
// touched by a tool need 3D samples. No volume proportional to lake area.
export function bankTile(chart,mat,x,z,edits){
 const n=48,start=192,unit=16/n,scale=unit/CELL,count=SIZE*(n+start+2)
 const base=new Float32Array(count),low=new Int16Array(count),high=new Int16Array(count)
 const norm=new Float32Array(count)
 let min=Infinity,max=-Infinity
 const sampleHeight=chart.source.height
 for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){
  const k=(start+j)*SIZE+start+i
  const value=base[k]=sampleHeight(x+i*unit,z+j*unit)
  min=Math.min(min,value);max=Math.max(max,value)
 }
 for(const e of edits){min=Math.min(min,e.y-e.r);max=Math.max(max,e.y+e.r)}
 const level=Math.floor(min),layers=Math.ceil((max-level)/unit)+6-BED
 const ids=new Uint32Array((n+1)**2*layers)
 for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){
  const k=(start+j)*SIZE+start+i
  norm[k]=1
  const h=base[k]=(base[k]-level)/scale
  low[k]=Math.floor(h/CELL)-1;high[k]=low[k]+3
  for(const e of edits)if((x+i*unit-e.x)**2+(z+j*unit-e.z)**2<(e.r+unit*1.5)**2){
   low[k]=Math.min(low[k],Math.floor((e.y-e.r-level)/unit)-1)
   high[k]=Math.max(high[k],Math.ceil((e.y+e.r-level)/unit)+1)
  }
 }
 // Surface nets share a half-cell border with the adjacent excavated
 // section. Where they meet a coarse height grid, carry the outer row
 // all the way to the skirt instead. Tool footprints include a 2 m halo.
 const connects=(dx,dz)=>chart.map.has(square(x+dx,z+dz))
 const west=connects(-16,0),east=connects(16,0),north=connects(0,-16),south=connects(0,16)
 const terrain={base,low,high,scale:norm,
  border(buffer,i,j){
   const k=buffer.length-3
   const u=!west&&i===start-1?0:!east&&i===start+n-1?16:null
   const v=!north&&j===start-1?0:!south&&j===start+n-1?16:null
   if(u===null&&v===null)return
   if(u!==null)buffer[k]=u/scale
   if(v!==null)buffer[k+2]=v/scale
   buffer[k+1]=(sampleHeight(x+buffer[k]*scale,z+buffer[k+2]*scale)-level-.036)/scale
  },
  sample(k,v){
   const a=x+(k%SIZE-start)*unit,b=z+(Math.floor(k/SIZE)-start)*unit
   return chart.density(a,level+v*unit,b,base[k]*scale+level)/scale
  },
  density(u,y,v){return chart.density(x+u*scale,level+y*scale,z+v*scale)/scale}
 }
 const geo=buildTile(terrain,start,start,start+n,start+n,ids,layers,n)
 dressGround(geo,x,z,scale,chart,level)
 const mesh=new T.Mesh(geo,mat)
 mesh.scale.setScalar(scale);mesh.position.set(x,level,z)
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
