import {Vector3} from 'three'
import {GLOW,SMOKE,FLASH} from './vapour.js'
import {flight} from '../shared/spells.js'

const {sin,cos,max,PI}=Math
const tone={fire:[6,1.1,.14],bolt:[2,.95,6],frost:[.33,2.3,5],mend:[.46,4,1.46],light:[4.6,2.46,.74]}
const white=[5,4.6,3.6],blue=[.56,2.3,5],ash=[.34,.26,.23],steam=[1.5,1.65,1.85]
const hit={fire:'split',frost:'iceboom',bolt:'thunder-near',mend:'lantern',light:'bell'}
const tau=2*PI
export function spellLight(mist,g){
 const heard=new Map(),pos=new Vector3()
 const dot=(q,r,col,k=1,h=1)=>mist.add(GLOW,q.x,q.y,q.z,r,0,0,k,col,0,h)
 function thread(q,t,key,r,k){
  const c=tone[key],frost=key==='frost',bolt=key==='bolt',fire=key==='fire'
  const count=frost?6:bolt?5:3
  for(let i=0;i<count;i++){
   const p=i*tau/count+t*(bolt?4:1.47)
   for(let j=0;j<39;j++){
    const u=j/38,a=p+u*tau*(frost?.016:bolt?.38:.87),d=r*(frost?u:bolt?.36+u:1-.69*u)
    const fork=bolt?r*.16*sin(43*j+Math.floor(18*t)*6+i):0
    const y=frost?sin(p)*d:fire?(u-.28)*r*2.2:r*.72*sin(u*tau+i*2+t*3)+fork
    pos.set(q.x+d*cos(a)+fork,q.y+y,q.z+(frost?cos(p+t)*u*r*.5:sin(a)*d))
    dot(pos,r*(.069+.065*sin(u*PI)),j%12===0?white:c,k*(.48+.2*sin(j*.8+t*12)))
   }
  }
  dot(q,r*2.4,c,k*.082)
  dot(q,r*.34,white,k*2.35,fire?1.65:1)
 }
 function arc(a,b,k,t){
  const count=Math.min(160,Math.ceil(24*Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)))
  for(let i=0;i<count;i++){
   const u=i/count,h=sin(u*PI)*.24,n=22*u+Math.floor(15*t)
   pos.copy(a).lerp(b,u)
   pos.x+=h*(sin(n)+.24*sin(n*5))
   pos.y+=h*(cos(n*1.21)+.24*cos(n*5))
   dot(pos,.13,tone.bolt,k);dot(pos,.048,white,k)
  }
 }
 function draw(f,t){
  const k=f.spell,c=tone[k],u=k==='mend'?max(0,t-f.land):t-f.land,q=u<0?flight(f,t):f
  if(u>1.48)return
  if(!heard.has(f.id)&&u>=0){
   g.sound.near(f.steam?'hiss':hit[k],q,g.walker||g.p.ship,.64);heard.set(f.id,t)
   if(heard.size>60)heard.delete(heard.keys().next().value)
  }
  const late=Math.max(0,u)
  // The caster's moving lamp carries the colour all the way to impact.
  // A second, amber lantern here would turn frost orange over the rail.
  if(f.by!==g.p.id||k==='mend')g.lamps.move(q.x,q.y+.18,q.z,(k==='mend'?3:u<0?5:11)*max(0,1-late*1.4),1)
  if(k==='mend'){
   const origin=f.pos
   for(let i=0;i<74;i++){
    const v=(i/74+late*.66)%1,a=t*5+i*2.4
    pos.copy(origin).lerp(f,Math.min(1,late*3+v*.5))
    pos.x+=.65*cos(a);pos.z+=.65*sin(a);pos.y+=1.32*v-1.28
    dot(pos,.044,i%3?c:white,sin(v*PI)*max(0,1-late*.71),2)
   }
   return
  }
  if(u<0){
   thread(q,t,k,k==='light'?.16:.26,1)
   for(let j=1;j<=47;j++){
    const a=j*2.4+t*6,v=j/47
    const b=flight(f,t-v*(k==='bolt'?.056:.18))
    b.x+=.11*cos(a)*v;b.z+=.11*sin(a)*v;b.y+=.13*sin(a)*v+.22*v*v
    if(k==='fire'&&j%4===0)mist.add(SMOKE,b.x,b.y,b.z,.12+.19*v,v,v,.48,ash,1-v)
    dot(b,.045+(k==='fire'?.22:.072)*(1-v),c,(1-v)*.68)
   }
  }else{
   const life=max(0,1-u*1.15),r=Math.sqrt(u)
   if(k==='light')return
   if(k==='fire'&&!f.steam)mist.add(FLASH,q.x,q.y,q.z,1.9,.68,1-life,life,white)
   if(k==='bolt'){
    let a=q
    for(const b of f.arcs||[]){arc(a,b,life,t);a=b}
    for(let i=0;i<6;i++)arc(q,{x:q.x+2*cos(i),y:q.y+.7+sin(i*9),z:q.z+2*sin(i)},life,t)
   }
   for(let i=0;i<88;i++){
    const a=i*2.4,h=.5+.5*sin(i*87),d=r*(.43+1.66*h)
    pos.set(q.x+cos(a)*d,q.y+u*(2+4*h-6*u),q.z+sin(a)*d)
    if(i%7===0&&(k==='fire'||f.steam))mist.add(SMOKE,pos.x,q.y+.3+1.16*u,pos.z,.22+r*.66,h,u,life,f.steam?steam:ash,f.steam?0:.85)
    if(!f.steam)dot(pos,.039+h*.073,i%3?c:white,life,k==='frost'?2.7:1)
    if(f.plate)dot({x:q.x+f.plate*cos(a),y:.13,z:q.z+f.plate*sin(a)},.12,blue,life*.44)
   }
  }
 }
 return {draw,thread}
}
