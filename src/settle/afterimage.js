// Bleached plaster. Project the same tailor's hand that went into the
// bronze. Bake once as the room comes in, never while casting.
import {CanvasTexture,Mesh,MeshStandardMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import {barePattern} from '../tailorShop.js'
import {shirtEdge} from '../../shared/stillPool.js'

function plate(pattern){
 const make=()=>{
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=384
  return sheet.getContext('2d')
 }
 const cloth=make(),palm=make(),wall=make()
 const path=new Path2D()
 for(const [x,y] of shirtEdge)path.lineTo(192-x*240,206-y*240)
 const fibre=cloth.createImageData(384,384)
 for(let i=0;i<384;i++){
  const x=(i-192)/240
  for(let y=0;y<384;y++){
   const h=(206-y)/240
   const pleat=Math.cos(26*x+h*1.8)
   const stripe=Math.cos(31*(h-.013*pleat+.12*Math.max(0,Math.abs(x)-.31)*6))
   const ink=179+49*stripe+23*pleat+6*Math.sin(i*32+y)
   const k=4*(i+y*384),b=fibre.data
   b[k]=ink;b[k+1]=ink+13;b[k+2]=ink+18;b[k+3]=255
  }
 }
 cloth.putImageData(fibre,0,0)
 cloth.globalCompositeOperation='destination-in'
 cloth.fill(path)
 const {position:v,levels:[ix]}=pattern
 palm.fillStyle='#302723'
 // Project all faces, including the thumb. Keep the bent last digit.
 const pts=[]
 for(let j=0;j<v.length;j+=3){
  const x=v[j+1],y=-v[j+2],little=x< -42-(y-115)*.3
  const spread=(y>96?(y-96)*x*.003:0)-(little?.36*Math.max(y-102,0):0)
  pts.push([192+.62*(x+spread)-.1*y,238-.67*y-.055*x])
 }
 for(let i=0;i<ix.length;i+=3){
  palm.beginPath()
  for(let j=0;j<3;j++)palm.lineTo(...pts[ix[i+j]])
  palm.fill()
 }
 // Light leaks under the hem. Keep the grain of the actual plaster
 // visible through both exposures.
 for(const [layer,blur,strength] of [[cloth,11,.33],[cloth,3,.55],[palm,4,.48],[palm,1,.85]]){
  wall.filter='blur('+blur+'px)'
  wall.globalAlpha=strength
  wall.drawImage(layer.canvas,0,0)
 }
 const map=new CanvasTexture(wall.canvas)
 map.colorSpace=SRGBColorSpace
 return map
}
export function expose(kit,stain){
 if(!kit.root||typeof window==='undefined')return
 let closed=false,material
 const close=kit.close
 kit.close=()=>{closed=true;close?.();material?.map.dispose();material?.dispose()}
 barePattern('w').then(pattern=>{
  if(closed)return
  material=new MeshStandardMaterial({map:plate(pattern),transparent:true,depthWrite:false,roughness:1})
  const image=new Mesh(new PlaneGeometry(1.6,1.6),material)
  image.position.set(-1.39,2.25,8.78)
  image.rotation.y=Math.PI
  stain.add(image)
 })
}
