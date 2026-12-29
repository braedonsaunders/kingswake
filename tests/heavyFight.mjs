// Isolated road encounters. The same approach and guard timing at each
// equipment level. Ten starts vary initiative, opening distance and aim.
import {World} from '../server/world.js'
import {tickMarches} from '../server/marches.js'
import {nightWatch,heavy,armCaptain} from '../shared/heavy.js'
import {walkable} from '../shared/lakeside.js'
import {distance} from '../shared/rules.js'
function duel(role,kit,i){
 const world=new World(),p=world.add('test','Walker'),w=world.w,v=w.province,t=world.atlas,c=nightWatch[0]
 w.time=1800
 const x=c.x-5-i*.6,z=c.z
 p.travel={x,z,y:t.height(x,z),yaw:Math.PI/2,pitch:0,steps:0}
 p.god=false;p.hp=100;p.stamina=100;p.district='';p.tool='sword';p.safe=0
 if(kit){
  p.gear.steel=1;p.skills.fighting=4;p.worn={body:'coat'};p.gear.coat=1
  if(kit===2){
   p.skills.fighting=7;p.worn={head:'helm',body:'coat',hands:'plates',feet:'greaves'}
   for(const k of Object.values(p.worn))p.gear[k]=1
   p.gear.repeater=1;p.loaded={repeater:6};p.goods.powder=p.goods.shot=18
  }
 }
 const e={id:++w.serial,x:c.x,z:c.z,y:t.height(c.x,c.z),index:0,wild:true,group:c.id,name:c.name,walk:0,angle:Math.PI/2,next:w.time+.1*i,wind:0,beat:i%3}
 armCaptain(e,role);v.enemies.push(e)
 const act=move=>world.action(p,{type:'combat',seed:i*21+3,move})
 const q=p.travel
 let next=3,k=0
 for(;k<450&&e.hp>0&&!p.down&&p.hp>0&&p.travel===q;k++){
  w.time=+(w.time+.1).toFixed(2);tickMarches(world)
  const d=distance(q,e)
  q.yaw=Math.atan2(e.x-q.x,q.z-e.z)
  p.guard=i%3!==0&&!!(e.wind>w.time&&e.wind-w.time<.12+.055*(i%6)&&e.move!=='shot')
  if(kit===2&&p.loaded.repeater>0&&d>3.5){
   p.tool='repeater';p.aim=true;q.pitch=Math.atan2(e.y-q.y-.34+.05*(i%4),d)
   if(k>=next){act('attack');next=k+7}
   continue
  }
  p.aim=false;p.tool='sword';q.pitch=-.14
  if(d>1.83&&!(p.stagger>w.time)){
   const X=q.x+.33*Math.sin(q.yaw),Z=q.z-.33*Math.cos(q.yaw)
   if(walkable(t,q,X,Z,v)){q.x=X;q.z=Z}
  }
  if(d<2.35&&k>=next&&!p.guard){
   const power=e.guard&&p.stamina>26
   act(power?'heavy':'attack');next=k+(power?12:7)+i%5
  }
 }
 return {won:e.hp<=0,seconds:k/10}
}
for(const role of Object.keys(heavy))for(const [kit,name]of ['starter','middle','best'].entries()){
 const results=Array.from({length:10},(_,i)=>duel(role,kit,i))
 console.log(role,name,results.filter(o=>o.won).length*10+'%',(results.reduce((a,o)=>a+o.seconds,0)/10).toFixed(1)+'s')
}
