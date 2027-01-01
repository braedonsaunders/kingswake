import {earn} from '../shared/regard.js'
import {colours,validFlag,hasFlag,flying} from '../shared/colours.js'
import {hulls,range} from '../shared/navy.js'
import {weatherAt} from '../shared/skies.js'
import {fogAt} from '../shared/fog.js'
import {isNight} from '../shared/talk.js'

// Give only on an authoritative completion, including a shared completion.
// The Still Water story is the sole source of the elven flag.
export function giveFlag(world,p,id){
 if(!p?.jobs||!validFlag(id)||hasFlag(p,id))return false
 ;(p.jobs.flags??=[]).push(id)
 p.jobs.rev++
 world.msg('Flag earned · '+colours[id].name,'success',p.id)
 return true
}

// Two lookouts can reach different conclusions. Keep a continuous look
// only while that lookout and hull exist. No observer history in saves.
const watches=new WeakMap()
export function believe(world,observer,p){
 const s=p?.ship,flag=flying(s)
 const result={flag,believed:'',exposed:false,why:''}
 if(!flag||!observer)return result
 const now=world.w.time,d=range(observer,s)
 if(d>520)return result
 let ships=watches.get(observer)
 if(!ships)watches.set(observer,ships=new WeakMap())
 let look=ships.get(s)
 if(!look||now-look.last>24||now<look.last){
  look={last:now,seen:0,flag}
  ships.set(s,look)
 }
 const dim=isNight(now)?s.unlit?.38:.72:1
 const light=dim*(1-.42*weatherAt(now,s.x,s.z).rain)*(1-.83*fogAt(now,s.x,s.z).inside)
 if(now-look.last>1)look.visible=false
 const dt=Math.min(.5,now-look.last)
 look.last=now
 if(d>520*light){look.visible=false;look.seen=Math.max(0,look.seen-dt*2);return result}
 if(flag!==look.flag){
  if(look.visible)look.why='Changed colours in sight'
  look.flag=flag
 }
 look.visible=true
 const h=hulls[s.hull],crew=s.officers?.captain?.people||p.look?.people||'human'
 const stern=(observer.z-s.z)*Math.cos(s.yaw)-(observer.x-s.x)*Math.sin(s.yaw)
 const distance=d/light
 look.seen+=dt*(distance<135?1:distance<250?.5:.1)
 if(s.brokenColours>now)look.why='Fired under borrowed colours'
 else if(!look.why){
  if(distance<54&&stern>.54*d&&s.name&&look.seen>1.5)look.why='Read the name on the stern'
  else if(distance<77&&crew!==flag&&look.seen>3)look.why='Recognised the crew'
  else if(distance<145&&h?.guns>=5&&h.people!==flag&&look.seen>5)look.why='Counted the guns'
  else if(distance<240&&h?.people!==flag&&look.seen>9)look.why='Made out the hull'
 }
 return {...result,believed:look.why?'':flag,exposed:!!look.why,why:look.why||''}
}

export function hoist(world,p,id){
 const s=p.ship
 if(!s.active||s.hp<=0||s.board||id!==''&&!hasFlag(p,id)||id===flying(s))return
 if(id&&hulls[s.hull].oared)return world.msg('You need a ship with a flagstaff.','',p.id)
 s.ensign=id
 world.msg(id?colours[id].name+' aloft · Strike it before firing.':'Home colours aloft','canvas',p.id)
}

// A company lets its own colours close. Others get only the distance
// it takes the lookout to judge whether this is worth a chase.
export function passes(world,e,p){
 const s=p?.ship
 if(!flying(s)||e.contract||e.testing||e.lock||e.hunt==='warden'||e.company===5&&!e.warrant||
    e.hitAt>world.w.time-30||e.aimAt>world.w.time)return false
 const look=believe(world,e,p)
 if(!look.flag)return false
 const track=watches.get(e)?.get(s)
 if(!track)return false
 if(!look.believed&&!look.exposed)return true
 if(look.exposed){
  if(!track.warned)world.msg(e.name+' · '+look.why,'toll',p.id)
  track.warned=true
  return false
 }
 const own=validFlag(e.fit?.paint)?e.fit.paint:hulls[e.hull]?.people
 const close=look.believed===own||e.pie!==undefined&&look.believed==='krell'||
  e.haven&&look.believed==='vesk'||e.hunt==='night'&&look.believed==='gral'
 const clear=close||range(s,e)>(e.hunt?185:e.haven?235:e.pie!==undefined?155:210)
 if(look.believed&&!track.hail&&range(s,e)<340){
  world.msg(e.name+' · '+(close?'Answers your flag':'Watching your colours'),'bell',p.id)
  track.hail=true
 }
 return clear
}

export function betray(world,s,p){
 const id=flying(s),now=world.w.time
 if(!id||!p||s.brokenColours>now)return
 s.brokenColours=now+90
 earn(p,{[id]:-8})
 world.msg('Fired under the '+colours[id].name+' · Standing −8. The watch knows you.','toll',p.id)
}
