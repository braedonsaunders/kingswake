// The survey is packed in scan order. Build the cell index once per
// loaded tile. Neighbouring leaders sometimes share a 4.5 m game cell.
const indices=new WeakMap()
export function crownIndex(tile,spacing){
 const {x,z,width,height,trees}=tile
 let index=indices.get(trees)
 if(index)return index
 const i=Math.floor(x/spacing),j=Math.floor(z/spacing)
 const stride=Math.ceil((x+width)/spacing)-i
 const head=new Uint32Array(stride*(Math.ceil((z+height)/spacing)-j))
 const length=1+(trees.length>>1)
 const next=new Uint32Array(length),pixel=new Uint32Array(length),shape=new Uint8Array(length)
 let pos=-1,n=0
 for(let b=0;b<trees.length;){
  const gap=trees[b++]
  if(!gap){pos+=255;continue}
  pos+=gap
  if(pos>=width*height||b>=trees.length)throw Error('Invalid crown tile')
  const u=Math.floor((x+pos%width+.5)/spacing)-i
  const v=Math.floor((z+Math.floor(pos/width)+.5)/spacing)-j
  const k=u+stride*v
  pixel[++n]=pos
  shape[n]=trees[b++]
  next[n]=head[k]
  head[k]=n
 }
 const near=new Uint8Array(head.length)
 for(let k=0;k<head.length;k++)if(head[k]){
  const col=k%stride
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   const q=k+a+stride*b
   if(col+a>=0&&col+a<stride&&q>=0&&q<head.length)near[q]++
  }
 }
 index={head,near,next,pixel,shape,i,j,stride}
 indices.set(trees,index)
 return index
}
