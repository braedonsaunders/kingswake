import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from 'three/webgpu'
import {seeded} from '../../shared/rules.js'

// A two metre tile. The smallest bubbles are only a few texels wide.
// Keep the hollows, froth and bright rims separate so a breaking lip can
// fill its holes without losing the fine grain on top of it.
export function frothTile(){
 const n=512,data=new Uint8Array(n*n*4),rand=seeded(10701)
 for(let i=0;i<data.length;i+=4){
  data[i]=rand()*124
  data[i+2]=rand()*136
 }
 function stamp(channel,count,base,size){
  for(let i=0;i<count;i++){
   const cx=rand()*n,cy=rand()*n,r=base+rand()**3*size
   const mass=120+135*rand()
   for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){
    const dx=(x-cx)/r,dy=(y-cy)/r,d=dx*dx+dy*dy
    if(d>=1)continue
    const j=((y&511)*n+(x&511))*4
    const profile=channel===3?(1-d)**2:Math.min(1,(1-d)*2.5)
    data[j+channel]=Math.max(data[j+channel],mass*profile)
    if(channel===0){
     const rim=Math.max(0,1-Math.abs(d-.57)*3)
     data[j+2]=Math.max(data[j+2],rim*(187-dy*83))
    }
   }
  }
 }
 // Millimetre bubbles sit on soft mounds. The gradients of the
 // mounds light the heap even when individual bubbles are subpixel.
 stamp(0,56800,.91,1.68)
 stamp(1,940,3,22)
 stamp(3,600,10,34)
 const t=new DataTexture(data,n,n)
 t.name='White water'
 t.wrapS=t.wrapT=RepeatWrapping
 t.generateMipmaps=true
 t.minFilter=LinearMipmapLinearFilter
 t.magFilter=LinearFilter
 t.needsUpdate=true
 return t
}
