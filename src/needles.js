import * as T from 'three'
import {streetRandom} from '../shared/streets.js'

// Individual fans on the nearest white pine sprays. Reuse a single tile
// across all levels of detail, fading back into the stand atlas at distance.
let tile
export function needles(){
 if(tile)return tile
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d'),rand=streetRandom(322)
 function line(x,y,a,len,w,color){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y)
  c.lineTo(x+len*Math.sin(a),y+len*Math.cos(a));c.stroke()
 }
 function spray(x,y,a,len){
  line(x,y,a,len,5,'#786346')
  for(let i=0;i<48;i++){
   const t=rand(),b=a+(rand()-.5)*2.36
   const X=x+t*len*Math.sin(a),Y=y+t*len*Math.cos(a)
   for(let j=-2;j<=2;j++){
    const hue=96+rand()*47,l=19+t*11+rand()*17
    line(X,Y,b+.135*j,32+44*rand(),1.5+1.8*rand(),`hsl(${hue},32%,${l}%)`)
   }
  }
 }
 line(512,0,0,900,9,'#69563e')
 for(let i=0;i<22;i++){
  const t=i/22,a=(i%2?1:-1)*(.73+.39*rand()),len=(.9+.32*rand())*(407-332*t*t),y=58+t*796
  line(512,y,a,len,6,'#785f44')
  for(let j=1;j<=6;j++){
   const r=len*j/6
   spray(512+Math.sin(a)*r,y+Math.cos(a)*r,a+(j%2?.57:-.57),60+rand()*38)
  }
 }
 spray(512,830,0,105)
 tile=new T.CanvasTexture(canvas);tile.flipY=false;tile.colorSpace=T.SRGBColorSpace
 return tile
}
