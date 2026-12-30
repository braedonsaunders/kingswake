import secondShaft from './secondShaft.js'
import tally from './tally.js'
import westbay from './westbay.js'
import {mouthBasis} from './stone.js'
const {abs,hypot,min,max}=Math
export const caves=[tally,westbay,secondShaft]
export const caveById=new Map(caves.map(c=>[c.id,c]))
const squares=new Map(),key=(x,z)=>Math.floor(x/128)+65536*Math.floor(z/128)
for(const c of caves){
 const [a,,b,d,,e]=c.bounds
 // Pad spatial index by 32 m so exterior approach paths and mouths hit cleanly.
 for(let x=a-32;x<=d+160;x+=128)for(let z=b-32;z<=e+160;z+=128){
  const k=key(c.x+x,c.z+z),list=squares.get(k)
  if(list){if(!list.includes(c))list.push(c)}else squares.set(k,[c])
 }
}
export function caveNear(x,z){
 const list=squares.get(key(x,z))
 if(!list)return
 for(const c of list){
  const [a,,b,d,,e]=c.bounds
  if(x>=c.x+a&&x<=c.x+d&&z>=c.z+b&&z<=c.z+e)return c
 }
}
export function caveCutAt(x,z){
 const list=squares.get(key(x,z))
 if(!list)return false
 for(const c of list){
  const lx=x-c.x,lz=z-c.z
  for(const m of c.mouths||[]){
   if(m.kind==='sink'){if(hypot(lx-m.x,lz-m.z)<m.w+.15)return true;continue}
   const [dx,dz]=mouthBasis(m),px=lx-m.x,pz=lz-m.z
   const s=px*dx+pz*dz,u=-px*dz+pz*dx
   if(abs(u)<m.w+.08&&abs(s)<m.d+.08)return true
  }
  for(const sh of c.shafts||[])if(sh.sky&&hypot(lx-sh.x,lz-sh.z)<sh.r+.15)return true
 }
 return false
}
export function caveClear(x,z,pad=0,low=false){
 const list=squares.get(key(x,z))
 if(!list)return false
 for(const c of list){
  const lx=x-c.x,lz=z-c.z
  // The Second Shaft is just below the turf. Tree roots would pierce
  // the haulage way and both stopes, even well back from the portals.
  if(c===secondShaft){
   const [dx,dz]=c.mouths[0].dir,s=lx*dx+lz*dz,u=lz*dx-lx*dz
   if(s>12-pad&&s<44+pad&&abs(u)<5+pad)return true
   for(const r of c.rooms)if((lx-r.x)**2+(lz-r.z)**2<(r.rx+3.5+pad)**2)return true
  }
  for(const m of c.mouths||[]){
   if(m.kind==='sink'){if(hypot(lx-m.x,lz-m.z)<m.w+(low?.9:pad+2.8))return true;continue}
   const [dx,dz]=mouthBasis(m),px=lx-m.x,pz=lz-m.z
   const s=px*dx+pz*dz,u=-px*dz+pz*dx
   // Keep undergrowth right up to the mossy boulders; keep tree trunks & boulders clear of the mouth apron.
   const wu=m.w+(low?1.5:pad+3.6),ds=m.d+(low?1.2:pad+3.4)
   if(abs(u)<wu&&s> -m.d-(low?.8:pad+4.8)&&s<ds)return true
  }
  for(const sh of c.shafts||[])if(sh.sky&&hypot(lx-sh.x,lz-sh.z)<sh.r+(low?1:pad+3))return true
  const path=c.approach?.path
  if(path)for(let i=1;i<path.length;i++){
   const [ax,az]=path[i-1],[bx,bz]=path[i],vx=bx-ax,vz=bz-az
   const t=min(1,max(0,((lx-ax)*vx+(lz-az)*vz)/(vx*vx+vz*vz||1)))
   if(hypot(lx-ax-vx*t,lz-az-vz*t)<(low?1.25:pad+2.1))return true
  }
 }
 return false
}
export function caveMouthSpot(c,chart){
 const m=(c.mouths||[]).find(o=>o.kind!=='sink')||c.mouths?.[0]
 if(!m)return {x:c.x,z:c.z+4,y:chart.height(c.x,c.z+4),yaw:0}
 const [dx,dz]=mouthBasis(m),dist=m.d+2.8
 const x=c.x+m.x-dx*dist,z=c.z+m.z-dz*dist
 return {x,z,y:chart.height(x,z),yaw:Math.atan2(dx,-dz)}
}
