import {DataTexture,Vector4,LinearFilter,RedFormat,MathUtils} from 'three/webgpu'

const {floor,hypot,min,max,round}=Math
const {smoothstep,lerp}=MathUtils

// Local shelter is much smaller than a fetch cell. Keep a second
// survey on a fixed four metre lattice and sample it under each hull
// as well as each vertex. Leave a little ripple in the stillest water.
export function shelter(chart,u){
 const land=chart.source||chart,n=49,step=4,span=n*step
 const mask=new Uint8Array(n*n),texture=new DataTexture(mask,n,n,RedFormat)
 texture.name='Lee of banks and reeds'
 texture.magFilter=texture.minFilter=LinearFilter
 const window=new Vector4()
 u.lee={value:texture};u.leeWindow={value:window}
 // The chart marks a port offshore where a ship arrives. Its small
 // boats lie between the landing and the head of the long pier.
 const harbours=land.ports.map(p=>{
  const dx=p.x-p.landX,dz=p.z-p.landZ
  return {x:p.landX,z:p.landZ,dx,dz,inv:1/max(1,dx*dx+dz*dz)}
 })
 let left,top,lastX=0,lastZ=0
 function update(x,z,wind){
  const i=round(x/step)-24,j=round(z/step)-24
  const turn=(wind.x-lastX)**2+(wind.y-lastZ)**2>.035
  if(i!==left||j!==top||turn){
   const dx=i-left,dz=j-top,full=turn||!(Math.abs(dx)<n&&Math.abs(dz)<n)
   if(full){lastX=wind.x;lastZ=wind.y}
   left=i;top=j
   const ports=harbours.filter(p=>Math.abs(p.x-x)<240&&Math.abs(p.z-z)<240)
   if(!full&&dz)mask.copyWithin(max(0,-dz*n),max(0,dz*n),n*n+min(0,dz*n))
   for(let b=0;b<n;b++){
    const row=b*n,all=full||b+dz<0||b+dz>=n
    if(!all&&dx)mask.copyWithin(row+max(0,-dx),row+max(0,dx),row+n+min(0,dx))
    for(let a=all||dx<0?0:n-dx;a<(all||dx>=0?n:-dx);a++){
     const px=(i+a)*step,pz=(j+b)*step
     let open=1
     for(const port of ports){
      const a=px-port.x,b=pz-port.z,t=min(.6,max(0,(a*port.dx+b*port.dz)*port.inv))
      open=min(open,smoothstep(hypot(a-t*port.dx,b-t*port.dz),22,57))
     }
     const cover=land.country?.mix(px,pz)
     if(cover)open*=1-.97*smoothstep(cover[1]+cover[2]+cover[3]+cover[4],.17,.75)
     // A lee starts at the upwind bank. Open water on the other
     // side of a spit stays rough all the way to its breaking line.
     for(let d=6;d<92;d=d*1.47+2){
      if(land.fast(px-d*lastX,pz-d*lastZ)>.39){open*=smoothstep(d,10,89);break}
     }
     mask[row+a]=round(255*(.088+.912*open))
    }
   }
   texture.needsUpdate=true
  }
  window.set((x/step-left+.5)/n,(z/step-top+.5)/n,1/span,0)
 }
 function sample(x,z,r){
  if(r>=92)return 1
  const a=x/step-left,b=z/step-top,i=floor(a),j=floor(b),k=i+j*n
  const level=lerp(lerp(mask[k],mask[k+1],a-i),lerp(mask[k+n],mask[k+n+1],a-i),b-j)/255
  return lerp(level,1,smoothstep(r,67,92))
 }
 return {update,sample}
}
