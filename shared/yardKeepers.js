import {yardsNear,trading,counter} from './livestock.js'
import {keeperOf} from './yardTalk.js'
import {isPen} from './pens.js'

const {sin,cos,min,PI}=Math

export function keeperAt(b,time){
 if(typeof b.id!=='string')return
 const a=b.a??b.r*PI/2,who=isPen(b)&&keeperOf(b)
 const key=b.id+'.keeper'
 if(who){
  if(!trading(time))return
  const as=who.sex==='F'?who.age<30?'maid':who.age>=60?'crone':'goodwife':who.age>=60?'elder':'docker'
  return {...counter(b),key,as,angle:a,saved:true,name:who.name,clip:time%14<11?'tend':'idle'}
 }
 const local=(time%2400+2400)%2400,at=local-(local>900?1190:210)
 if(at<0||at>88)return
 const u=-4.7+4.7*min(1,at/4,(88-at)/4),v=6.16,go=at<4||at>84
 return {key,as:'docker',x:b.x+cos(a)*u+sin(a)*v,z:b.z-sin(a)*u+cos(a)*v,u,v,go,
  angle:a+(go?at<4?-PI*.5:PI*.5:0),clip:go?'pail':at%12<9?'tend':'idle'}
}

export function yardKeepers(world,q,reach){
 const {w,atlas}=world,out=[]
 for(const b of yardsNear(atlas,q,reach,true)){
  const p=keeperAt(b,w.time)
  if(p)out.push({...p,y:b.platform!==undefined?b.y:atlas.height(p.x,p.z)})
 }
 return out
}
