// Laser heights behind the shore strip, packed by tools/lidar_inland.py.
// A sheet is 2304 m square with a height every eight metres. Where that
// would miss a ledge or a gully, a square keeps samples every two metres.
export const inlandSide=2304
const CELLS=inlandSide/8,NODES=CELLS+1
// Where each of a square's 5 x 5 samples lies in its stored 21. The four
// corners belong to the eight metre grid and are not stored.
const slot=new Int8Array(25)
for(let i=0,n=0;i<25;i++)slot[i]=i===0||i===4||i===20||i===24?-1:n++

// Takes the unpacked file, as an ArrayBuffer or a view of one. Nothing of
// it is kept, so the server can hand over its buffer without a copy.
export function readInland(data){
 const {buffer,byteOffset,byteLength}=ArrayBuffer.isView(data)?data:new Uint8Array(data)
 const header=new DataView(buffer,byteOffset,byteLength)
 if(header.getUint32(0)!==0x4b574931)throw Error('Unrecognized inland survey')
 const x=header.getInt32(4,true),z=header.getInt32(8,true),count=header.getUint32(12,true)
 const low=new Uint8Array(buffer,byteOffset+16,NODES*NODES),high=new Uint8Array(buffer,byteOffset+16+NODES*NODES,NODES*NODES)
 const at=16+2*NODES*NODES,bits=new Uint8Array(buffer,byteOffset+at,CELLS*CELLS/8)
 if(at+bits.length+21*count!==byteLength)throw Error('Invalid survey block count')
 // Each height was stored less what its neighbours suggested.
 const grid=new Int16Array(NODES*NODES)
 for(let j=0,k=0;j<NODES;j++)for(let i=0,run=0;i<NODES;i++,k++){
  run+=low[k]|high[k]<<8
  grid[k]=(j?grid[k-NODES]:0)+run
 }
 // One bit for each square that has fine samples, and before each 32 of
 // them the number that came earlier. A full index would cost as much as the grid.
 const marks=new Uint32Array(CELLS*CELLS/32),first=new Uint32Array(marks.length)
 for(let w=0,total=0;w<marks.length;w++){
  marks[w]=bits[4*w]|bits[4*w+1]<<8|bits[4*w+2]<<16|bits[4*w+3]<<24
  first[w]=total
  total+=ones(marks[w])
 }
 return {x,z,grid,marks,first,fine:new Int8Array(buffer,byteOffset+at+bits.length,21*count).slice()}
}
function ones(v){
 v-=v>>>1&0x55555555
 v=(v&0x33333333)+(v>>>2&0x33333333)
 return Math.imul(v+(v>>>4)&0x0f0f0f0f,0x01010101)>>>24
}

// Metres above the water. x and z lie on this sheet.
export function inlandHeight(tile,x,z){
 const u=(x-tile.x)*.125,v=(z-tile.z)*.125
 const i=u<CELLS-1?u|0:CELLS-1,j=v<CELLS-1?v|0:CELLS-1
 let s=u-i,t=v-j
 const k=j*NODES+i,g=tile.grid
 const a=g[k],b=g[k+1],c=g[k+NODES],d=g[k+NODES+1]
 const cell=j*CELLS+i,word=tile.marks[cell>>>5],bit=1<<(cell&31)
 if(!(word&bit))return ((a*(1-s)+b*s)*(1-t)+(c*(1-s)+d*s)*t)*.1
 const n=(tile.first[cell>>>5]+ones(word&(bit-1)))*21
 s*=4;t*=4
 const p=s<3?s|0:3,q=t<3?t|0:3
 s-=p;t-=q
 let sum=0
 for(let y=0;y<2;y++)for(let x=0;x<2;x++){
  const m=(q+y)*.25,l=(p+x)*.25,o=slot[(q+y)*5+p+x]
  const h=(a*(1-l)+b*l)*(1-m)+(c*(1-l)+d*l)*m+(o<0?0:tile.fine[n+o])
  sum+=h*(x?s:1-s)*(y?t:1-t)
 }
 return sum*.1
}
