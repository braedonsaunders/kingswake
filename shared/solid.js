// Solid things. Whatever is drawn at the height of a body stands in the way, in
// the shape it is drawn with, for the server and the page alike. The shapes come
// from the drawing itself (tools/solidBake.mjs), in each place's own measure.
export const STEP=.6,HEAD=1.55,GIRTH=.27
// Leaves give way until they stand as high as a hedge.
export const softly=high=>high<.95

const {floor,round,min,max,cos,sin,PI}=Math
// A rectangle lies square to the thing it came from, not to the place: its last
// number is how many degrees the ground is turned before reading it.
const TURNS=Array.from({length:90},(_,d)=>[cos(d*PI/180),sin(d*PI/180)])
export const turned=(x,z,d)=>[TURNS[d][0]*x-TURNS[d][1]*z,TURNS[d][1]*x+TURNS[d][0]*z]
export const unturned=(u,w,d)=>[TURNS[d][0]*u+TURNS[d][1]*w,TURNS[d][0]*w-TURNS[d][1]*u]
const WIDE=2.56,books=new Map(),waiting=new Map()
const bucket=(i,j)=>(i+2048)*4096+j+2048

// A place is unpacked when somebody first comes near it.
function book(id){
 let cells=books.get(id)
 // Taken off the list first: drawing a place asks what is solid in it.
 if(!cells){const pack=waiting.get(id);if(pack){waiting.delete(id);layPlace(id,pack());cells=books.get(id)}}
 return cells
}
// Rectangles [x0,z0,x1,z1,y0,y1,soft,turn] sorted into squares of ground.
export function layPlace(id,rects){
 const cells=new Map()
 for(const r of rects){
  const c=[[r[0],r[1]],[r[2],r[1]],[r[0],r[3]],[r[2],r[3]]].map(([u,w])=>unturned(u,w,r[7])),x=c.map(p=>p[0]),z=c.map(p=>p[1])
  for(let i=floor((min(...x)-GIRTH)/WIDE);i<=floor((max(...x)+GIRTH)/WIDE);i++)
   for(let j=floor((min(...z)-GIRTH)/WIDE);j<=floor((max(...z)+GIRTH)/WIDE);j++){
    const k=bucket(i,j),list=cells.get(k)
    if(list)list.push(r);else cells.set(k,[r])
   }
 }
 books.set(id,cells)
}
// A source checkout has no list ready: it draws each place when asked.
export const offer=(id,pack)=>{books.delete(id);waiting.set(id,pack)}
export const rectsOf=id=>[...new Set([...book(id)?.values()||[]].flat())]

// A body is round: a square one would catch on the corners of everything that
// stands at a slant.
function touches(r,x,z,girth){
 const t=TURNS[r[7]],u=t[0]*x-t[1]*z,w=t[1]*x+t[0]*z
 return max(r[0]-u,0,u-r[2])**2+max(r[1]-w,0,w-r[3])**2<girth*girth
}

// Would a body standing with its feet at h walk into something here? Whatever
// it is in already does not hold it: nobody can be shut in by a wall that
// arrived round them.
// 0 clear, 1 solid, 2 leaves that only slow.
export function drawnAt(id,x,h,z,fromX,fromZ,girth=GIRTH){
 const list=book(id)?.get(bucket(floor(x/WIDE),floor(z/WIDE)))
 if(!list)return 0
 let soft=0,inside
 for(const r of list){
  if(!touches(r,x,z,girth))continue
  if(h+HEAD<r[4]||h+STEP>r[5])continue
  if(r[6]){soft=2;continue}
  if(fromX!==undefined){
   // Out of it, or along it, is allowed. Further in is not.
   if(touches(r,fromX,fromZ,girth))continue
   // The middle of a body inside something was put there, not walked there.
   inside??=within(id,fromX,h,fromZ)
   if(inside)continue
  }
  return 1
 }
 return soft
}
function within(id,x,h,z){
 const list=books.get(id)?.get(bucket(floor(x/WIDE),floor(z/WIDE)))
 return !!list&&list.some(r=>!r[6]&&h+HEAD>=r[4]&&h+STEP<=r[5]&&touches(r,x,z,.001))
}

// Centimetres, eight numbers to a rectangle, after a list of who they belong to. Each
// place runs column by column, so that it presses well on the way to the page.
export function packSolids(places){
 const head=new TextEncoder().encode(JSON.stringify(places.map(([id,rects])=>[id,rects.length])))
 const count=places.reduce((n,[,r])=>n+r.length,0),start=4+head.length+(head.length&1)
 const bytes=new Uint8Array(start+count*16),view=new DataView(bytes.buffer)
 view.setUint32(0,head.length,true);bytes.set(head,4)
 let at=start
 for(const [,rects] of places)for(let k=0;k<8;k++){
  let last=0
  for(const r of rects){const v=k>5?r[k]:round(r[k]*100);view.setInt16(at,v-last,true);last=v;at+=2}
 }
 return bytes
}
export function loadSolids(data){
 const bytes=ArrayBuffer.isView(data)?data:new Uint8Array(data),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const n=view.getUint32(0,true),places=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+n)))
 let start=4+n+(n&1)
 books.clear()
 for(const [id,count] of places){
  const from=start
  waiting.set(id,()=>{
   const rects=Array.from({length:count},()=>[0,0,0,0,0,0,0,0])
   let at=from
   for(let k=0;k<8;k++){
    let v=0
    for(const r of rects){v=(v+view.getInt16(at,true))<<16>>16;r[k]=k>5?v:v/100;at+=2}
   }
   return rects
  })
  start+=count*16
 }
}
