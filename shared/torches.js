// A torch hangs on whatever wall there is: rock, a palisade or the inside of a
// house. The point aimed at, and the way the wall faces, are all it needs.
import {structureCollision} from './rules.js'
const {abs,sin,cos,atan2,round,hypot,max,min,PI}=Math
const near=(b,x,z)=>b.done&&b.kind!=='torch'&&abs(b.x-x)<14&&abs(b.z-z)<14
// What is solid here: true for rock, the building for a wall, or nothing.
export function firm(chart,builds,x,y,z){
 if(chart.solid?.(x,y,z))return true
 for(const b of builds)if(near(b,x,z)&&structureCollision(b,{x,y,z,posture:2}))return b
}
export const hung=b=>Number.isFinite(b.hook)
export const flameOf=b=>hung(b)?{x:b.x+sin(b.turn)*.27,y:b.y+.62,z:b.z+cos(b.turn)*.27}:{x:b.x,y:b.y+1.5,z:b.z}
// Follow the look until something stops it, then feel which way it faces.
export function wallAim(chart,all,eye,dir,q,reach=6){
 const builds=all.filter(b=>near(b,eye.x,eye.z)),at=d=>[eye.x+dir.x*d,eye.y+dir.y*d,eye.z+dir.z*d]
 let d=.3;while(d<reach&&!firm(chart,builds,...at(d)))d+=.08
 if(d>=reach)return null
 let a=d-.08,b=d;for(let i=0;i<6;i++){const m=(a+b)/2;if(firm(chart,builds,...at(m)))b=m;else a=m}
 const [x,y,z]=at(b),lift=y-q.y;if(lift<.5||lift>3.4)return null
 // The open side, by how much is solid round about the point.
 let nx=0,nz=0
 for(let i=0;i<24;i++){const t=i*PI/12;if(!firm(chart,builds,x+sin(t)*.32,y,z+cos(t)*.32)){nx+=sin(t);nz+=cos(t)}}
 if(hypot(nx,nz)<1.5)return null
 const turn=round(atan2(nx,nz)*100)/100
 return {x:round(x*100)/100,z:round(z*100)/100,hook:round((y-.25)*100)/100,turn}
}
export function wallError(chart,builds,b){
 const s=sin(b.turn),c=cos(b.turn),y=b.hook+.25,behind=firm(chart,builds,b.x-s*.2,y,b.z-c*.2)||firm(chart,builds,b.x-s*.08,y,b.z-c*.08)
 if(!behind)return 'Aim at a wall'
 if(firm(chart,builds,b.x+s*.3,b.hook+.62,b.z+c*.3))return 'There is no room for the flame here'
 return ''
}
// Which building a torch hangs on. It comes down along with it.
export const wallOf=(chart,builds,b)=>{const w=firm(chart,builds,b.x-sin(b.turn)*.2,b.hook+.25,b.z-cos(b.turn)*.2)||firm(chart,builds,b.x-sin(b.turn)*.08,b.hook+.25,b.z-cos(b.turn)*.08);return w&&w!==true?w.id:undefined}
