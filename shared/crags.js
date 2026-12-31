// Walls, ledges, split rock and the true waterline every half metre, packed
// by tools/sharp/crags.py from the raw laser returns. A sheet holds the squares,
// eight metres a side, where the smoother survey misses the rock or the
// chart misses the shore. Added to the ground there, they give it its edges.
// Each is kept as a photograph keeps its squares: how much it holds of each
// wave, from the long swells to the last split, and most hold only a few.
// One opens the first time anything stands on it.
// Beside the lake, squares of sixteen metres also hold how far it is to the
// water, every four metres. Water is below nought.
export const cragSide=2304
const CELLS=cragSide/8+1                 // one more row and column, shared with the next sheet
const RIMS=cragSide/16+1
const ROUGH=cragSide/32
const order=Array.from({length:256},(_,k)=>k).sort((a,b)=>((a>>4)+(a&15))-((b>>4)+(b&15))||(a>>4)-(b>>4))
const steps=Float64Array.from(order,k=>.35*(1+Math.hypot(k>>4,k&15)/22))
const waves=Float64Array.from({length:256},(_,k)=>{const f=k>>4,i=k&15;return (f?Math.sqrt(.125):.25)*Math.cos(Math.PI*(i+.5)*f/16)})
const none=new Float32Array(256),half=new Float64Array(256)
export function readCrags(data){
 const {buffer,byteOffset,byteLength}=ArrayBuffer.isView(data)?data:new Uint8Array(data)
 const header=new DataView(buffer,byteOffset,byteLength)
 if(header.getUint32(0)!==0x4b574333)throw Error('Unrecognized crag survey')
 const x=header.getInt32(4,true),z=header.getInt32(8,true),rims=header.getUint32(12,true)
 let at=byteOffset+16
 const many=new Uint8Array(buffer,at,CELLS*CELLS);at+=CELLS*CELLS
 const marks=new Uint8Array(buffer,at,Math.ceil(RIMS*RIMS/8));at+=marks.length
 const from=new Uint32Array(CELLS*CELLS)
 for(let i=0;i<from.length;i++){from[i]=at-byteOffset;at+=many[i]}
 if(at+16*rims!==byteOffset+byteLength)throw Error('Invalid crag block count')
 const rimIndex=new Uint16Array(RIMS*RIMS)
 for(let i=0,k=0;i<rimIndex.length;i++)if(marks[i>>3]>>(i&7)&1)rimIndex[i]=++k
 const flat=new Int8Array(buffer,at,16*rims),rim=new Int8Array(16*rims)
 for(let r=0;r<rims;r++)for(let k=0,v=0;k<16;k++)rim[r*16+k]=v+=flat[k*rims+r]
 // Which squares of 32 m hold a wall, a ledge or a split, for whoever has
 // to decide how finely to draw them.
 const rough=new Uint8Array(ROUGH*ROUGH)
 for(let j=0;j<ROUGH*4;j++)for(let i=0;i<ROUGH*4;i++)if(many[j*CELLS+i]>=60)rough[(j>>2)*ROUGH+(i>>2)]++
 return {x,z,many,from,rough,held:new Int8Array(buffer,byteOffset,byteLength),open:new Array(CELLS*CELLS),rimIndex,rim}
}
const LAST=cragSide*2
function pick(tile,i,j){
 const a=(j>>4)*CELLS+(i>>4)
 return (tile.open[a]??opened(tile,a))[(j&15)*16+(i&15)]
}
// Two square kilometres lie open at a time. The square opened longest ago
// gives up its place, or a day's sailing would fill the memory.
const places=32768,pool=[],holder=new Array(places),spot=new Uint32Array(places)
let turn=0
function room(tile,a){
 const n=turn++%places,old=holder[n]
 if(old)old.open[spot[n]]=undefined
 else if(!(n&255)){const block=new Float32Array(65536);for(let i=0;i<256;i++)pool.push(block.subarray(i*256,i*256+256))}
 holder[n]=tile;spot[n]=a
 return old?pool[n].fill(0):pool[n]
}
function opened(tile,a){
 const n=tile.many[a]
 if(!n)return tile.open[a]=none
 const {held}=tile,out=room(tile,a)
 half.fill(0)
 let rows=0
 for(let k=0,at=tile.from[a];k<n;k++){
  let v=held[at+k]
  if(!v)continue
  if(v>100)v=100+(v-100)*16
  else if(v<-100)v=-100+(v+100)*16
  v*=steps[k]
  const f=order[k]>>4,g=(order[k]&15)<<4
  rows|=1<<f
  for(let i=0;i<16;i++)half[f*16+i]+=v*waves[g+i]
 }
 for(let f=0;f<16;f++){
  if(!(rows>>f&1))continue
  for(let j=0;j<16;j++){
   const w=waves[f*16+j]
   for(let i=0;i<16;i++)out[j*16+i]+=w*half[f*16+i]
  }
 }
 return tile.open[a]=out
}
// Metres to add. x and z lie on this sheet. Its last row and column are the
// first of the next sheet, which has the last word on them once it is here.
export function cragRise(tile,x,z,beside){
 const u=(x-tile.x)*2,v=(z-tile.z)*2,i=u|0,j=v|0,s=u-i,t=v-j
 const a=(j>>4)*CELLS+(i>>4),{open}=tile
 const p=i&15,q=j&15,b=open[a]??opened(tile,a)
 if(p<15&&q<15){
  if(b===none)return 0
  const k=q*16+p
  return (b[k]*(1-s)+b[k+1]*s)*(1-t)+(b[k+16]*(1-s)+b[k+17]*s)*t
 }
 const at=(i,j)=>{
  if(i===LAST||j===LAST){
   const over=beside?.(i===LAST?1:0,j===LAST?1:0)
   if(over)return pick(over,i===LAST?0:i,j===LAST?0:j)
  }
  return pick(tile,i,j)
 }
 return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t
}
// Metres to the waterline, or null away from it.
export function rimEdge(tile,x,z){
 const u=(x-tile.x)*.25,v=(z-tile.z)*.25,i=u|0,j=v|0,s=u-i,t=v-j
 const {rimIndex,rim}=tile,home=rimIndex[(j>>2)*RIMS+(i>>2)]
 if(!home)return null
 const p=i&3,q=j&3,k=(home-1)*16+q*4+p
 if(p<3&&q<3)return ((rim[k]*(1-s)+rim[k+1]*s)*(1-t)+(rim[k+4]*(1-s)+rim[k+5]*s)*t)*.25
 const at=(i,j)=>{const b=rimIndex[(j>>2)*RIMS+(i>>2)];return b?rim[(b-1)*16+(j&3)*4+(i&3)]:rim[k]}
 return ((rim[k]*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t)*.25
}
// Whether the 32 m square at (x, z) has edges worth a finer mesh.
export const isRough=(tile,x,z)=>tile.rough[Math.floor((z-tile.z)/32)*ROUGH+Math.floor((x-tile.x)/32)]>1
