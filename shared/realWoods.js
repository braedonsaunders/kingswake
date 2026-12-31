// Every tree the laser saw, with its height, its spread and what it is, and
// what covers the ground on each two metre square. Packed by tools/sharp/woods.py
// from the survey and Ontario's open aerial pictures.
export const woodsSide=2304,woodSpacing=4.5
export const cover={woods:0,rock:1,juniper:2,heath:3,sedge:4,thicket:5,grass:6,pads:7,water:8,leatherleaf:9}
// From "named" on, the kind is a form of the grove, by the number.
export const wood={light:0,dark:1,pine:2,spruce:3,cedar:4,tamarack:5,dead:6,named:16}
const N=woodsSide/2
export function readWoods(data){
 const {buffer,byteOffset,byteLength}=ArrayBuffer.isView(data)?data:new Uint8Array(data)
 const h=new DataView(buffer,byteOffset,byteLength)
 if(h.getUint32(0)!==0x4b575731)throw Error('Unrecognized wood survey')
 const x=h.getInt32(4,true),z=h.getInt32(8,true),count=h.getUint32(12,true),gaps=h.getUint32(16,true),runs=h.getUint32(20,true)
 if(24+gaps+2*count+2*runs!==byteLength)throw Error('Invalid wood survey length')
 const bytes=new Uint8Array(buffer,byteOffset),shape=bytes.slice(24+gaps,24+gaps+count),kind=bytes.slice(24+gaps+count,24+gaps+2*count)
 // Neighbouring leaders sometimes share a cell of the grove.
 const i=Math.floor(x/woodSpacing),j=Math.floor(z/woodSpacing),stride=Math.ceil((x+woodsSide)/woodSpacing)-i
 const head=new Uint32Array(stride*(Math.ceil((z+woodsSide)/woodSpacing)-j)),next=new Uint32Array(count+1),pixel=new Uint32Array(count+1)
 let pos=-1,n=0
 for(let b=24;b<24+gaps;b++){
  const gap=bytes[b]
  if(!gap){pos+=255;continue}
  pos+=gap
  const k=Math.floor((x+pos%woodsSide+.5)/woodSpacing)-i+stride*(Math.floor((z+Math.floor(pos/woodsSide)+.5)/woodSpacing)-j)
  pixel[++n]=pos;next[n]=head[k];head[k]=n
 }
 if(n!==count)throw Error('Invalid wood survey count')
 // Runs of one cover, four bits each square in memory.
 const ground=new Uint8Array(N*N/2),low=24+gaps+2*count,high=low+runs
 let at=0
 for(let r=0;r<runs;r++){
  const v=bytes[low+r]|bytes[high+r]<<8,kind=v>>12
  for(let m=(v&4095)+1;m--;at++)ground[at>>1]|=at&1?kind<<4:kind
 }
 if(at!==N*N)throw Error('Invalid ground cover')
 return {x,z,i,j,stride,head,next,pixel,shape,kind,ground}
}
const square=(tile,i,j)=>{
 i=i<0?0:i>=N?N-1:i;j=j<0?0:j>=N?N-1:j
 const k=j*N+i
 return tile.ground[k>>1]>>(k&1)*4&15
}
export const coverAt=(tile,x,z)=>square(tile,(x-tile.x)>>1,(z-tile.z)>>1)
// How much of each cover lies about a point, eased between the squares.
const share=new Float32Array(16)
export function coverShares(tile,x,z){
 const u=(x-tile.x)/2-.5,v=(z-tile.z)/2-.5,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j
 share.fill(0)
 share[square(tile,i,j)]+=(1-s)*(1-t);share[square(tile,i+1,j)]+=s*(1-t)
 share[square(tile,i,j+1)]+=(1-s)*t;share[square(tile,i+1,j+1)]+=s*t
 return share
}
// The trees whose stems stand in one cell of the grove.
export function* stems(tile,i,j){
 const u=i-tile.i,v=j-tile.j
 if(u<0||v<0||u>=tile.stride)return
 for(let b=tile.head[u+v*tile.stride];b;b=tile.next[b]){
  const p=tile.pixel[b],code=tile.shape[b-1]
  yield {x:tile.x+p%woodsSide+.5,z:tile.z+Math.floor(p/woodsSide)+.5,height:3+(code&31),wide:3+1.5*(code>>5),kind:tile.kind[b-1]}
 }
}
// Trees in the nine cells about a point, for the shade they throw.
export function company(tile,x,z){
 const i=Math.floor(x/woodSpacing)-tile.i,j=Math.floor(z/woodSpacing)-tile.j
 let n=0
 for(let v=j-1;v<=j+1;v++)for(let u=i-1;u<=i+1;u++)if(u>=0&&v>=0&&u<tile.stride&&tile.head[u+v*tile.stride])n+=u===i&&v===j?2:1
 return Math.min(1,n/6)
}
