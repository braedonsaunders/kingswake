import {boardAt,notices} from '../shared/notices.js'
import {wildLetterById,renderLetter} from '../shared/wildLetters.js'
import {mark} from './waypoint.js'
import {about,homes,knockable,step} from '../shared/doors.js'
import {squareOf} from '../shared/squares.js'
import {plain} from './soundbank.js'
// Knocking. Three knocks, a wait, and whoever lives there. And in the middle of
// the square, the thing the town put up, and what it says on it.
const {hypot,sin,cos,abs}=Math
export function makeDoors(g,{send,note,show,letter}){
 const known=new WeakMap(),tried=new Map();let last=-9,due=0
 const doors=t=>{
  let l=known.get(t);if(l)return l
  l=t.lots.filter(knockable).map(o=>{const s=step(o);return {o,y:o.y,reach:1.95,...t.world(s.x,s.z)}})
  const c=t.lots.find(o=>o.type==='well'),sign=squareOf(t.port.id);if(c&&sign)l.push({sign,y:c.y,reach:c.w/2+1.9,...t.world(c.x,c.z)})
  for(const p of t.lots)if(p.type==='gate'){
   const {x,z}=boardAt(p)
   l.push({board:t.port,y:p.y,reach:2.85,...t.world(x,z)})
  }
  known.set(t,l);return l
 }
 function near(){
  const q=g.walker,t=q&&!q.swim&&!q.lift&&!g.p.flight&&g.townAt?.();if(!t)return null
  let best=null,far=9
  for(const d of doors(t)){const dx=d.x-q.x,dz=d.z-q.z,r=hypot(dx,dz);if(r>d.reach||r>far||abs(q.y-d.y)>1.7||(dx*sin(q.yaw)-dz*cos(q.yaw))<r*.72)continue;far=r;best=d}
  return best
 }
 const turn=(key,wait)=>{const was=tried.get(key),n=was&&g.clock-was.at<wait?was.n+1:0;tried.set(key,{n,at:g.clock});return n}
 // The brass itself, for as long as one stands in front of it. What was added
 // later, or by somebody else, is found by looking twice.
 let plate,shown=null
 function hold(d,n){
  plate||=document.body.appendChild(Object.assign(document.createElement('div'),{id:'plate'}))
  plate.innerHTML='<i></i><i></i><i></i><i></i><p></p>'+(n?'<em></em>':'');plate.children[4].textContent=d.sign.lines[0];if(n)plate.children[5].textContent=d.sign.lines[n]
  void plate.offsetWidth;plate.classList.add('on');clearInterval(shown?.watch)
  const until=g.clock+5+d.sign.lines.slice(0,n+1).join('').length*.055
  shown={watch:setInterval(()=>{const q=g.walker;if(q&&g.clock<until&&(g.mode==='play')&&hypot(q.x-d.x,q.z-d.z)<d.reach+1.6)return;clearInterval(shown.watch);plate.classList.remove('on')},200)}
 }
 async function read(d){
  const {lines,sound=[],verb}=d.sign,n=turn(g.townAt().port.id,90)%lines.length,k=sound[n],brass=verb==='Read the plaque'
  if(brass)hold(d,n)
  if(k)g.sound?.emit(k,{v:.8,at:{x:d.x,y:d.y+1.4,z:d.z}})
  else g.sound?.play('page',.35)
  if(!(await g.sound?.say(lines[n],{rank:2,wait:1,subtitle:!brass}))&&!brass)note(plain(lines[n]))
 }
 let jobs=[],answer
 function choose(i){
  const q=jobs[i];if(!q)return
  mark(g,q);g.shorePin=null;g.hunt='';g.lakePin=null
 }
 function openLetter(id){
  const l=wildLetterById.get(id);if(!l||!letter)return
  send('inn',{op:'letter',id})
  g.sound?.play('page',.45)
  const r=renderLetter(l,g.p,g.w)
  letter(r.title,r.html,r.over)
 }
 function knock(d=near()){
  if(d?.board){
   const list=notices(g.w,d.board.id,g.walker,g.p);jobs=list.jobs
   if(list.bills?.length)send('inn',{op:'board'})
   show(d.board.name,list);return true
  }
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
   if(voiceAtDoor(who,d.o))answer={o:d.o,start:g.clock}
   if(!(await g.sound?.say(text,{at,rank:2,wait:2,by:'Behind the door'})))note(plain(text))
   if(who===homes.gran&&!night&&n===who.gift)send('inn',{op:'sill',seed:d.o.seed})
  },1500)
  return true
 }
 const voiceAtDoor=(who,o)=>who.voice&&who!==homes.nobody&&o.use!=='warehouse'
 return {near,knock,choose,openLetter,answer:()=>answer&&g.clock-answer.start<5?{...answer,elapsed:g.clock-answer.start}:null,verb:d=>d.board?'Read the notice board':d.sign?d.sign.verb:'Knock'}
}
