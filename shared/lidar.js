// A four metre grid under the woods, with eight metre squares of
// full resolution along the shore and across exposed rock. North first.
export function readRelief(buffer){
 const header=new DataView(buffer)
 if(header.getUint32(0)!==0x4b574831)throw Error('Unrecognized ground survey')
 const x=header.getInt32(4,true),z=header.getInt32(8,true)
 const width=header.getUint16(12,true),height=header.getUint16(14,true)
 const end=buffer.byteLength-header.getUint32(16,true)
 const index=new Uint16Array(buffer,20,width*height/64)
 const coarse=new Uint16Array(buffer,20+index.byteLength,width*height/16)
 const start=20+index.byteLength+coarse.byteLength
 const fine=new Uint16Array(buffer,start,(end-start)/2)
 return {x,z,width,height,index,coarse,fine,trees:new Uint8Array(buffer,end)}
}

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function coverage(tile,x,z){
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
 const u=Math.max(0,Math.min(tile.width-1,x-tile.x-.5)),v=Math.max(0,Math.min(tile.height-1,z-tile.z-.5))
 const i=Math.min(tile.width-2,u|0),j=Math.min(tile.height-2,v|0),s=u-i,t=v-j
 const shift=rock?12:0,mask=rock?15:4095
 const top=point(tile,i,j,shift,mask)*(1-s)+point(tile,i+1,j,shift,mask)*s
 const low=point(tile,i,j+1,shift,mask)*(1-s)+point(tile,i+1,j+1,shift,mask)*s
 return (top*(1-t)+low*t)/(rock?15:20)
}
