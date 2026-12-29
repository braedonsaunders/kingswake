// A town of one's own, finished, for tests that need one standing.
import {outpostError} from '../shared/lakeside.js'
const {sin,cos,PI,hypot}=Math
export function settle({world,p,w},kinds,{grade=0,step=2,X=-18390,Z=2271}={}){
 const v=w.province,made=[],act=a=>world.action(p,{type:'expedition',op:'plan',...a})
 p.travel={x:X,z:Z+6,y:world.atlas.height(X,Z+6),yaw:0,pitch:0,steps:0};p.goods.wood=2
 act({kind:'camp',x:X,z:Z,r:0});const h=v.holds[0];if(!h)throw Error('No fire was lit: '+outpostError(v,world.atlas,{kind:'camp',x:X,z:Z,r:0}))
 Object.assign(v.hearths[h.id].stock,{wood:400,stone:300,ore:80,food:60,gold:120});h.grade=5
 for(const kind of kinds){
  let done=false
  for(let r=7;r<60&&!done;r+=step)for(let i=0;i<20&&!done;i++){
   const a=i*PI/10+r,x=Math.round(X+r*sin(a)),z=Math.round(Z+r*cos(a)),k=Math.abs(sin(a))>Math.abs(cos(a))?(sin(a)>0?3:1):cos(a)>0?2:0,b={kind,x,z,r:k}
   if(v.builds.some(o=>hypot(o.x-x,o.z-z)<(kind==='lamp'?3.4:6.8))||outpostError(v,world.atlas,b))continue
   p.travel.x=x+9;p.travel.z=z;const n=v.builds.length;act({kind,x,z,r:k});if(v.builds.length>n){done=true;made.push(v.builds.at(-1))}
  }
  if(!done)console.log('no room for',kind)
 }
 for(const b of v.builds){b.done=true;b.count=b.total;b.paid={...b.cost}}
 h.grade=grade;return {h,made}
}
