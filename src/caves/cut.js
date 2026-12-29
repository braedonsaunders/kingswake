import {Vector2,Vector4} from 'three'
import {mouthBasis} from '../../shared/caves/stone.js'
export const cuts=Array.from({length:4},()=>new Vector4(0,0,-1,-1))
export const cutDirs=Array.from({length:4},()=>new Vector2(0,0))
export function reveal(c){
 const list=[]
 if(c){
  for(const m of c.mouths||[]){
   if(m.kind==='sink')list.push([c.x+m.x,c.z+m.z,m.w-.05,-1,0,0])
   else{
    const [dx,dz]=mouthBasis(m)
    // Shift cut slightly deeper inside under the rear granite arch cap so the
    // terrain sheet never slices across the descending tunnel ceiling.
    const shift=.65
    list.push([c.x+m.x+dx*shift,c.z+m.z+dz*shift,m.w+.15,m.d+shift-.1,dx,dz])
   }
  }
  for(const sh of c.shafts||[])if(sh.sky)list.push([c.x+sh.x,c.z+sh.z,sh.r-.05,-1,0,0])
 }
 for(let i=0;i<4;i++){
  const e=list[i]
  if(e){cuts[i].set(e[0],e[1],e[2],e[3]);cutDirs[i].set(e[4],e[5])}
  else{cuts[i].set(0,0,-1,-1);cutDirs[i].set(0,0)}
 }
}
