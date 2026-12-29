import {Vector3} from 'three'
import {rope,waypoint} from '../shared/bell.js'
import {distance} from '../shared/rules.js'

export function activeBell(game){
 const {w,p}=game
 return game.camps?.find(c=>{
  if(!c.reserve||Math.abs(p.x-c.x)>68||distance(p,c)>68)return false
  const s=w.encounters?.[c.id]
  return s&&!s.retired&&(w.time-s.changed<8||s.due||!s.cleared&&!s.silent&&!s.rang&&(s.hunt>w.time||distance(c,p)<12))
 })
}
export function drawBell(ctx,game,c,camera,cx,cy,text){
 const {p,w,t}=game,s=w.encounters[c.id],bell=rope(c),gold='#ffd476'
 const runner=w.enemies.find(e=>e.id===s.runner&&e.hp>0&&s.hunt>w.time)
 const live=!s.silent&&!s.rang&&!s.cleared
 if(live){
  const point=(q,h)=>new Vector3(q.x,t.height(q.x,q.z)+h,q.z).project(camera)
  if(runner){
   let from=runner
   ctx.save();ctx.beginPath()
   for(let i=0;i<36;i++){
    const a=point(from,.22)
    if(a.z<0||a.z>1)break
    ctx[i?'lineTo':'moveTo'](cx*(1+a.x),cy*(1-a.y))
    if(from===bell)break
    const next=waypoint(from,c,bell)
    if(distance(next,from)<.05)break
    from=next
   }
   ctx.strokeStyle='#201309';ctx.lineWidth=4;ctx.stroke()
   ctx.setLineDash([6,6]);ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.stroke();ctx.restore()
  }
  const q=point(bell,2.5)
  if(q.z>0&&q.z<1){
   ctx.save();ctx.translate(cx*(1+q.x),cy*(1-q.y))
   ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.fillStyle='#21160fec';ctx.fill()
   ctx.beginPath();ctx.arc(0,-3,6,Math.PI,2*Math.PI);ctx.lineTo(9,6);ctx.lineTo(-9,6);ctx.closePath()
   ctx.fillStyle=gold;ctx.fill();ctx.beginPath();ctx.arc(0,8,2,0,Math.PI*2);ctx.fill();ctx.restore()
  }
 }
 const heading=s.entries?.length?' from '+s.entries.join(', '):''
 const line=s.silent?(s.cut?'Rope cut':'Runner stopped')+' · No reserves':
  s.rang?(s.ringer||w.enemies.find(e=>e.id===s.runner)?.name||'Runner')+' rang the bell · '+(s.sent?s.sent+' joined'+heading:s.due?'Waiting for an answer':'No answer'):
  runner?runner.name+(s.pull?' · Pulling the rope':' · Running to the bell'):''
 const hint=live&&distance(bell,p)<3?'Cut the rope with a blade':''
 const y=cy*1.43
 if(line||hint){
  ctx.fillStyle='#160e08e0';ctx.fillRect(cx-164,y-18,328,line&&hint?45:25)
  text(line||hint,cx,y,gold,16)
  if(line&&hint)text(hint,cx,y+20,gold,15)
 }
}
