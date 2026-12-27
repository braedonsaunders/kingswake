import {about,homes,knockable,step} from '../shared/doors.js'
import {squareOf} from '../shared/squares.js'
import {plain} from './soundbank.js'
// Knocking. Three knocks, a wait, and whoever lives there. And in the middle of
// the square, the thing the town put up, and what it says on it.
const {hypot,sin,cos,abs}=Math
export function makeDoors(g,{send,note}){
 const known=new WeakMap(),tried=new Map();let last=-9,due=0
 const doors=t=>{
  let l=known.get(t);if(l)return l
  l=t.lots.filter(knockable).map(o=>{const s=step(o);return {o,y:o.y,reach:1.95,...t.world(s.x,s.z)}})
  const c=t.lots.find(o=>o.type==='well'),sign=squareOf(t.port.id);if(c&&sign)l.push({sign,y:c.y,reach:c.w/2+1.9,...t.world(c.x,c.z)})
  known.set(t,l);return l
 }
 function near(){
  const q=g.walker,t=q&&!q.swim&&!q.lift&&!g.p.flight&&g.townAt?.();if(!t)return null
  let best=null,far=9
  for(const d of doors(t)){const dx=d.x-q.x,dz=d.z-q.z,r=hypot(dx,dz);if(r>d.reach||r>far||abs(q.y-d.y)>1.7||(dx*sin(q.yaw)-dz*cos(q.yaw))<r*.72)continue;far=r;best=d}
  return best
 }
 const turn=(key,wait)=>{const was=tried.get(key),n=was&&g.clock-was.at<wait?was.n+1:0;tried.set(key,{n,at:g.clock});return n}
 async function read(d){
  const {lines,sound=[]}=d.sign,n=turn(g.townAt().port.id,90)%lines.length,k=sound[n]
  if(k)g.sound?.emit(k,{v:.8,at:{x:d.x,y:d.y+1.4,z:d.z}})
  else g.sound?.play('page',.35)
  if(!(await g.sound?.say(lines[n],{rank:2,wait:1})))note(plain(lines[n]))
 }
 function knock(d=near()){
  if(!d||g.clock-last<2.6)return !!d
  last=g.clock
  if(d.sign){read(d);return true}
  const who=about(d.o),at={x:d.x,y:d.y+1.5,z:d.z},n=turn(g.townAt().port.id+d.o.seed,240)
  g.sound?.emit('knock',{v:.9,at})
  const day=((g.w.time%2400)+2400)%2400,night=day>1580&&day<2350
  clearTimeout(due);due=setTimeout(async()=>{
   if(!g.walker||hypot(g.walker.x-d.x,g.walker.z-d.z)>9)return
   const text=night?n?'':who.night:who.lines[n]
   if(!text)return note(n%2?'No answer':'Nobody is coming')
   if(!(await g.sound?.say(text,{at,rank:2,wait:2,by:'Behind the door'})))note(plain(text))
   if(who===homes.gran&&!night&&n===who.gift)send('inn',{op:'sill',seed:d.o.seed})
  },1500)
  return true
 }
 return {near,knock,verb:d=>d.sign?d.sign.verb:'Knock'}
}
