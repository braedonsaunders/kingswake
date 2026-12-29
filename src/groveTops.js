import * as T from 'three'
import {streetRandom} from '../shared/streets.js'

// A grove at 2–5 km is only a dozen pixels wide. Pre-filter the light
// and gaps of its small crowns together before they fall below a pixel.
export function groveTops(){
 const side=128,n=2*side,pixels=new Uint8Array(n*n*4)
 const random=streetRandom(74201),{floor,cos,sin,sqrt,PI}=Math
 for(let j=0;j<4;j++){
  const height=new Float32Array(side*side)
  const pitch=side/2,baseX=j%2*side,baseY=floor(j/2)*side
  for(let i=0;i<108;i++){
   const a=i*2.4,d=sqrt(random())*pitch*.78,r=5+random()*6
   const cx=pitch+cos(a)*d,cy=pitch+sin(a)*d
   const peak=.62+.37*random()
   for(let y=floor(cy-r);y<cy+r;y++)for(let x=floor(cx-r);x<cx+r;x++){
    const u=(x-cx)/r,v=(y-cy)/r
    const h=1-u*u-v*v+random()*.24-.12
    if(h<=0)continue
    const level=peak*sqrt(h),at=y*side+x
    if(level<=height[at])continue
    height[at]=level
    const k=4*((y+baseY)*n+x+baseX)
    pixels[k]=Math.min(255,72+163*level+25*random())
    pixels[k+1]=Math.max(0,Math.min(255,128+105*u))
    pixels[k+2]=Math.max(0,Math.min(255,128+105*v))
    pixels[k+3]=255
   }
  }
 }
 const map=new T.DataTexture(pixels,n,n)
 map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.needsUpdate=true
 return map
}
