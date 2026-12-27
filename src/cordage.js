import * as T from 'three'

// Three-strand hemp. One tile goes once around the rope and one strand's
// spacing along it, which is about 2.3 times the rope's radius.
export const lay=2.3
let drawn
function draw(){
 if(drawn||typeof document==='undefined')return drawn
 const w=192,h=96,height=new Float32Array(w*h),shade=new Float32Array(w*h)
 let k=7
 const rnd=()=>((k=Math.imul(k^k>>>15,2246822507)+1831565813|0)>>>0)/4294967296
 const fibre=Float32Array.from({length:97},rnd),stain=Float32Array.from({length:12},rnd)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const s=3*x/w-y/h,f=s-Math.floor(s),strand=((Math.floor(s)%3)+3)%3
  const across=2*f-1,dome=Math.sqrt(Math.max(0,1-across*across))
  // Yarns run a little steeper than the strand they are twisted into.
  const yarn=Math.abs(Math.sin(Math.PI*(f*5+y/h*2+strand*.3)))
  const hair=fibre[Math.floor((f*31+y/h*31)%97)]
  height[y*w+x]=dome*(1+.13*yarn)+.05*hair
  shade[y*w+x]=(.3+.7*dome**.7)*(.8+.2*yarn)*(.82+.3*hair)*(.92+.16*stain[strand])
 }
 const paint=(f,space)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d'),im=g.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4;f(x,y,im.data,i);im.data[i+3]=255
  }
  g.putImageData(im,0,0)
  const t=new T.CanvasTexture(c)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.flipY=false;t.colorSpace=space
  return t
 }
 const at=(x,y)=>height[((y+h)%h)*w+(x+w)%w]
 drawn=[paint((x,y,d,i)=>{
  const v=shade[y*w+x]
  d[i]=205*v+18;d[i+1]=176*v+13;d[i+2]=130*v+9
 },T.SRGBColorSpace),paint((x,y,d,i)=>{
  const a=(at(x-1,y)-at(x+1,y))*4.5,b=(at(x,y-1)-at(x,y+1))*4.5,l=127/Math.hypot(a,b,1)
  d[i]=128+a*l;d[i+1]=128+b*l;d[i+2]=128+l
 },T.NoColorSpace)]
 return drawn
}
export function hemp(options={}){
 const [map,normalMap]=draw()||[]
 return new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,name:'Hemp',...map&&{map,normalMap},...options})
}

// Rings of points round a path, passed to add(position,normal,u,v) one at a
// time. The frame is carried along, so a rope never twists at a bend.
export function sweep(points,radius,sides,add){
 const n=points.length,at=i=>points[Math.max(0,Math.min(n-1,i))]
 const r=typeof radius==='function'?radius:()=>radius
 let cx=0,cy=0,cz=0,d=0
 for(let i=0;i<n;i++){
  const p=points[i],a=at(i-1),b=at(i+1)
  let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2]
  const l=Math.hypot(tx,ty,tz)||1
  tx/=l;ty/=l;tz/=l
  if(!i){
   // Any direction off the axis starts the frame.
   if(Math.abs(ty)<.85)cy=1;else cx=1
  }else d+=Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])
  const k=cx*tx+cy*ty+cz*tz
  cx-=k*tx;cy-=k*ty;cz-=k*tz
  const m=Math.hypot(cx,cy,cz)||1
  cx/=m;cy/=m;cz/=m
  const sx=ty*cz-tz*cy,sy=tz*cx-tx*cz,sz=tx*cy-ty*cx,R=r(i/(n-1))
  for(let j=0;j<=sides;j++){
   const q=j/sides*2*Math.PI,c=Math.cos(q),s=Math.sin(q)
   const nx=cx*c+sx*s,ny=cy*c+sy*s,nz=cz*c+sz*s
   add([p[0]+nx*R,p[1]+ny*R,p[2]+nz*R],[nx,ny,nz],j/sides,d)
  }
 }
}
// The same as geometry, for things that are not laid by the town mason.
export function ropeGeometry(points,radius,sides=7,color=[1,1,1]){
 const pos=[],norm=[],uv=[],col=[],index=[],w=sides+1
 sweep(points,radius,sides,(p,n,u,v)=>{pos.push(...p);norm.push(...n);uv.push(u,v/(lay*radius));col.push(...color)})
 for(let i=0;i<points.length-1;i++)for(let j=0;j<sides;j++){
  const a=i*w+j
  index.push(a,a+1,a+w,a+1,a+w+1,a+w)
 }
 const g=new T.BufferGeometry()
 for(const [k,a,s] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 g.setIndex(index)
 return g
}
// A line hanging between two points, dip metres low in the middle.
export function hang(a,b,dip,n=10){
 return Array.from({length:n+1},(_,i)=>{
  const t=i/n
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*dip*t*(1-t),a[2]+(b[2]-a[2])*t]
 })
}
// Turns laid round a post, one above the other.
export function turns(x,y,z,r,rope,count,phase=0,n=11){
 return Array.from({length:Math.round(count*n)+1},(_,i)=>{
  const a=phase+i/n*2*Math.PI
  return [x+Math.sin(a)*(r+rope*.8),y+i/n*rope*2.02,z+Math.cos(a)*(r+rope*.8)]
 })
}
