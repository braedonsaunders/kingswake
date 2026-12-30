import {companies,companyAt} from './wayfarers.js'
import {siteById} from './sites.js'
import {yardsNear,trading,counter} from './livestock.js'
import {keeperOf} from './yardTalk.js'
import {isPen} from './pens.js'

const {sin,cos,min,max,PI,hypot}=Math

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

export function processionPeople(world,q,reach){
 const {w,atlas}=world,t=w.time,out=[]
 for(const b of yardsNear(atlas,q,reach,true)){
  const p=keeperAt(b,t)
  if(p)out.push({...p,y:b.platform!==undefined?b.y:atlas.height(p.x,p.z)})
 }
 for(const id of companies){
  if(id==='moose')continue
  const o=companyAt(id,w)
  if(hypot(o.x-q.x,o.z-q.z)>reach+12)continue
  const a=-o.yaw,s=sin(a),c=cos(a),r=o.pitch||0
  function add(i,as,x,y,z,extra=0){
   const u=z*cos(r)+y*sin(r)
   out.push({x:o.x+c*x+s*u,z:o.z-s*x+c*u,y:o.y+.036+y*cos(r)-z*sin(r),as,
    angle:a+extra,key:'procession.'+id+'.'+i,saved:true,mobile:true})
  }
  if(id==='circus'&&o.rig>.01){
   const phase=min(32,max(0,o.act))*PI/16
   add(0,'sailor',0,3+2.62*o.rig,4.46*cos(phase),phase>PI?PI:0)
  }
  if(id==='house'){
   add(0,'goodwife',-.94,.74,2.45,PI)
   add(1,'lad',.75,.74,2.49,PI)
  }
  if(id==='postman')add(0,'clerk',0,0,0)
  if(id==='race')add(0,'sailor',-.91,o.packet?1.594-o.y:.81,.26)
  if(id==='band'){
   const k=min(1,max(0,o.age*2),max(0,(31-o.age)*2))
   for(let i=0;i<5;i++)add(i,i===2?'sailor':'guard',i?i%2?-1:1:0,.77+.084*sin(t*1.37)+(i?0:.32*k),i?i<3?-.49:1.23:-1.18-.82*k)
  }
 }
 const s=siteById.get('mr-amory'),hold=w.province.sites?.state?.['mr-amory.drift']
 if(s?.landing&&hold?.moored){
  const age=t-hold.pause
  if(age>=0&&age<180){
   const {to:[end],z,_y}=s.landing,walk=max(0,23-min(age,180-age)*1.6)
   out.push({key:'procession.landing.0',x:s.x+end+1.3+walk,y:s.y+_y,z:s.z+z,as:'goodwife',saved:true,angle:age>165?-PI/2:walk?PI/2:2.67})
  }
 }
 return out
}
