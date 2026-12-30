// A four metre grid under the woods, with eight metre squares of
// full resolution along the shore and across exposed rock. North first.
export function readRelief(buffer){
 const header=new DataView(buffer)
 const x=header.getInt32(4,true),z=header.getInt32(8,true)
 const width=header.getUint16(12,true),height=header.getUint16(14,true)
 const end=buffer.byteLength-header.getUint32(16,true)
 if(header.getUint32(0)===0x4b574832)return readSheet(buffer,x,z,width,height,end)
 if(header.getUint32(0)!==0x4b574831)throw Error('Unrecognized ground survey')
 const index=new Uint16Array(buffer,20,width*height/64)
 const coarse=new Uint16Array(buffer,20+index.byteLength,width*height/16)
 const start=20+index.byteLength+coarse.byteLength
 const fine=new Uint16Array(buffer,start,(end-start)/2)
 return {x,z,width,height,index,coarse,fine,trees:new Uint8Array(buffer,end)}
}

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function coverage(tile,x,z){
 if(tile.cells){
  const u=(x-tile.x+7.5)/8,v=(z-tile.z+7.5)/8
  return ease(grid(tile.cells,(v|0)*stride+(u|0),stride,u%1,v%1,12,3)/3)
 }
 const u=x-tile.x,v=z-tile.z
 return ease(Math.min(u,v,tile.width-u,tile.height-v)/60)
}

function grid(a,i,n,u,v,shift,mask){
 const top=(a[i]>>shift&mask)*(1-u)+(a[i+1]>>shift&mask)*u
 const low=(a[i+n]>>shift&mask)*(1-u)+(a[i+n+1]>>shift&mask)*u
 return top+(low-top)*v
}

function point(tile,x,z,shift,mask){
 const n=tile.width>>3,b=tile.index[(z>>3)*n+(x>>3)]
 if(b)return tile.fine[(b-1)*64+(z&7)*8+(x&7)]>>shift&mask
 const u=Math.min(n*2-2,x>>2),v=Math.min((tile.height>>2)-2,z>>2)
 return grid(tile.coarse,v*n*2+u,n*2,Math.min(1,x*.25-u),Math.min(1,z*.25-v),shift,mask)
}

// Fetch each corner on its own grid. This also joins the edges where
// a metre grid meets the coarser one, without a cliff at the boundary.
export function measured(tile,x,z,rock=false){
 if(tile.cells)return sheetSample(tile,x,z,rock)
 const u=Math.max(0,Math.min(tile.width-1,x-tile.x-.5)),v=Math.max(0,Math.min(tile.height-1,z-tile.z-.5))
 const i=Math.min(tile.width-2,u|0),j=Math.min(tile.height-2,v|0),s=u-i,t=v-j
 const shift=rock?12:0,mask=rock?15:4095
 const top=point(tile,i,j,shift,mask)*(1-s)+point(tile,i+1,j,shift,mask)*s
 const low=point(tile,i,j+1,shift,mask)*(1-s)+point(tile,i+1,j+1,shift,mask)*s
 return (top*(1-t)+low*t)/(rock?15:20)
}

// Each eight metre square records decimetres above the lake, rock
// exposure, the blend at the inland margin and the sampling interval.
// A collar on all four sides makes the result independent of load order.
export const sheetSide=2304
export const sheetKey=(i,j)=>i+64*j
const stride=sheetSide/8+3
function readSheet(buffer,x,z,width,height,end){
 if(width!==sheetSide||height!==sheetSide||x%width||z%height)throw Error('Invalid survey extent')
 const cells=new Uint16Array(buffer,20,stride*stride)
 const index=new Uint32Array(cells.length)
 let split=0,full=0,steep=0
 for(let i=0;i<cells.length;i++){
  const mode=cells[i]>>14
  if(mode===1){index[i]=split;split+=16}
  if(mode===2){index[i]=full;full+=64}
  if(mode===3){index[i]=steep;steep+=64}
 }
 const at=20+cells.byteLength
 if(at+split+full+2*steep!==end)throw Error('Invalid survey block count')
 const half=new Int8Array(buffer,at,split),fine=new Int8Array(buffer,at+split,full)
 const cliff=new Uint16Array(buffer,at+split+full,steep)
 return {x,z,width,height,cells,index,half,fine,cliff,trees:new Uint8Array(buffer,end)}
}

function corner(tile,x,z){
 const i=(z>>3)*stride+(x>>3),cell=tile.cells[i],mode=cell>>14
 const h=(cell&1023)-1
 if(mode===3)return tile.cliff[tile.index[i]+(z&7)*8+(x&7)]
 if(mode===2)return h+tile.fine[tile.index[i]+(z&7)*8+(x&7)]
 if(mode===1){
  const j=tile.index[i]+((z&7)>>1)*4+((x&7)>>1)
  const a=h+tile.half[j]
  if(!(x&1)&&!(z&1))return a
  // At a shared edge use the sample of the neighbouring block.
  const u=x&~1,v=z&~1
  const b=x&1?corner(tile,u+2,v):a
  if(!(z&1))return (a+b)*.5
  const c=corner(tile,u,v+2)
  return x&1?(a+b+c+corner(tile,u+2,v+2))*.25:(a+c)*.5
 }
 return grid(tile.cells,i,stride,(x&7)/8,(z&7)/8,0,1023)-1
}

function sheetSample(tile,x,z,rock){
 const u=x-tile.x+7.5,v=z-tile.z+7.5
 const i=u|0,j=v|0,s=u-i,t=v-j
 if(rock)return grid(tile.cells,(j>>3)*stride+(i>>3),stride,u/8-(i>>3),v/8-(j>>3),10,3)/3
 const top=corner(tile,i,j)*(1-s)+corner(tile,i+1,j)*s
 const low=corner(tile,i,j+1)*(1-s)+corner(tile,i+1,j+1)*s
 return (top*(1-t)+low*t)*.1
}
