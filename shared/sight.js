import {groveAt,skirts,spacing} from './grove.js'
import {inside} from './rules.js'

// Clear line of sight from eye height to a standing or perched animal, using
// the real terrain, trunks, low evergreen boughs, boulders, buildings and
// seasonal ground cover. No per-call allocations in the hot path.
const {abs,min,max,floor,hypot,tan,PI}=Math

export const visualHeight=(kind,scale=1)=>({moose:2.45,raven:.75,owl:.74,peregrine:.63,canadaGoose:.88,swan:1.17,rattlesnake:.18,mink:.18,marten:.28,fisher:.35,muskrat:.24,elk:2.93,coyote:.77,lynx:.84,wolverine:.49,deer:1.62,bear:1.18,wolf:.98,fox:.55,hare:.44,porcupine:.51,raccoon:.46,skunk:.36,beaver:.36,otter:.58,turtle:.28,heron:1.22,eagle:.92,osprey:.65,cormorant:.65,mallard:.32,merganser:.36,loon:.38,grouse:.38,squirrel:.34,chipmunk:.24,chickadee:.21,woodpecker:.23,frog:.12,sheep:.99}[kind]||.5)*scale
export const pixelHeight=(h,d,fovDeg=68,screenH=1080)=>h/(2*max(.2,d)*tan(fovDeg*PI/360))*screenH

// Test whether a segment from (ex,ey,ez) to (ax,ty,az) is unobstructed.
function rayClear(chart,ex,ey,ez,ax,ty,az,felled,builds,brushAt,snow){
 const dx=ax-ex,dy=ty-ey,dz=az-ez,d2=dx*dx+dz*dz
 if(d2<2.25)return true
 const d=Math.sqrt(d2),invD2=1/d2
 // 1. Ground and seasonal undergrowth along the line.
 const steps=max(2,min(44,Math.ceil(d/2.1)))
 for(let k=1;k<steps;k++){
  const f=k/steps,rx=ex+dx*f,rz=ez+dz*f,ry=ey+dy*f
  const gy=chart.height(rx,rz)
  if(gy>ry+.05)return false
  if(brushAt&&snow<.65&&ry-gy<1.35&&(d*(1-f)<15||ry-gy<.65)){
   if(gy+brushAt(rx,rz,gy,snow)*.82>ry)return false
  }
 }
 if(brushAt&&snow<.65){
  const gy=chart.height(ax,az)
  if(ty-gy<1.35&&gy+brushAt(ax,az,gy,snow)*.85>ty)return false
 }
 // 2. Player buildings along the line.
 if(builds?.length){
  for(let b=0;b<builds.length;b++){
   const o=builds[b]
   if(!o.done)continue
   const vx=o.x-ex,vz=o.z-ez,t=(vx*dx+vz*dz)*invD2
   if(t<=.02||t>=.98)continue
   const px=ex+dx*t,pz=ez+dz*t
   if(abs(px-o.x)<12&&abs(pz-o.z)<12&&inside(o,{x:px,z:pz},.2)){
    const ry=ey+dy*t
    if(ry<(o.y??chart.height(o.x,o.z))+3.4)return false
   }
  }
 }
 // 3. Real tree trunks, low evergreen boughs and granite outcrops in crossed cells.
 const src=chart.source||chart,march=max(1,Math.ceil(d/3.2))
 let li=1e9,lj=1e9
 for(let k=0;k<=march;k++){
  const f=k/march,ci=floor((ex+dx*f)/spacing),cj=floor((ez+dz*f)/spacing)
  if(ci===li&&cj===lj)continue
  li=ci;lj=cj
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
   for(let n=groveAt(src,ci+di,cj+dj);n;n=n.next){
    if(felled?.[n.id])continue
    const vx=n.x-ex,vz=n.z-ez,t=(vx*dx+vz*dz)*invD2
    if(t<=.02||t>=.97)continue
    const perp=hypot(vx-dx*t,vz-dz*t),ry=ey+dy*t
    if(n.type==='rock'){
     if(perp<n.radius&&ry<n.y+n.height)return false
    }else{
     if(perp<n.radius+.07&&ry>=n.y&&ry<=n.y+n.height)return false
     const sk=skirts[n.form]
     if(sk){
      const low=n.y+sk[0]*n.s,reach=sk[1]*n.s
      if(ry>=low&&ry<=n.y+n.height*.75&&perp<reach*.72)return false
     }
    }
   }
  }
 }
 return true
}

export function clearSight(chart,ex,ey,ez,ax,ay,az,h,felled,builds,brushAt,snow=0){
 return rayClear(chart,ex,ey,ez,ax,ay+h*.72,az,felled,builds,brushAt,snow)||
  rayClear(chart,ex,ey,ez,ax,ay+h*.96,az,felled,builds,brushAt,snow)
}
