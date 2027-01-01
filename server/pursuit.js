// The law's eyes and memory: what a watchman can see and hear, what is
// remembered about somebody they are after, how many are sent and when they
// stop looking. Every watch in the country uses this file. What a watchman does
// once close enough to fight is decided with the other fighting.
import {clearSight} from '../shared/sight.js'
import {walled,screened} from '../shared/sightline.js'
import {posture,stature} from '../shared/posture.js'
import {weatherAt} from '../shared/skies.js'
import {fogAt} from '../shared/fog.js'
import {isNight} from '../shared/talk.js'
import {inBoughs} from '../shared/grove.js'
import {distance} from '../shared/rules.js'
import {DAY} from '../shared/holds.js'
import {waterSearchLines} from '../shared/justice.js'
import {visible} from './combat.js'
import {neighbours} from './citizens.js'
import {hidingPlaces,reinforce} from './relief.js'
import {callWatch,recognize} from './justice.js'

const {abs,min,max,hypot,sin,cos}=Math

// want: how many of the law hunt at this level. blades: how many close in at
// once while the rest hold the ground round them. pause: the breath between one
// blow landing and the next starting. volley: seconds between shots from those
// standing off. search: seconds they look without a trace
// before going back. wave: seconds between one more arriving. leash: metres
// from their post before they let somebody go who is out of sight. force: how
// much of a blow they put into it, since up to two stars they mean to take
// somebody alive and from four they mean to kill. aim: how often a shot tells.
const ranks=[
 {want:0,blades:0,pause:0,search:0},
 {want:2,blades:1,pause:3,search:120,leash:440,force:.45,aim:.45},
 {want:8,blades:2,pause:4.6,volley:10,search:200,wave:3,leash:560,force:.34,aim:.35},
 {want:14,blades:3,pause:1.6,volley:4,search:300,wave:3,leash:680,force:.55,aim:.5},
 {want:18,blades:4,pause:.7,volley:2.5,search:390,wave:3,leash:1600,force:.8,aim:.65},
 {want:22,blades:5,pause:.2,volley:1.5,search:480,wave:2,leash:2400,force:1,aim:.75}
]
export const rankOf=j=>ranks[min(5,max(0,j?.level||0))]

// How far off somebody standing in the open at noon is picked out.
const far=72
function sees(w,d,g,q,alert,pace=1){
 const dx=q.x-g.x,dz=q.z-g.z,r=hypot(dx,dz)
 if(w.w.province.fields?.some(f=>f.mist&&f.until>w.w.time&&hypot(q.x-f.x,q.z-f.z)<f.mist))return false
 if(q.deck||q.depth>.4||r>far*1.2||abs(q.y-g.y)>12)return false
 const time=w.w.time,v=w.w.province,low=posture(q)
 let range=far*(isNight(time)?.42:1)*(1-.4*weatherAt(time,q.x,q.z).rain)*(1-.65*fogAt(time,q.x,q.z).inside)
 // Only a head shows above the water.
 if(q.swim)range*=.28
 else if(low){
  range*=low===2?.15:.32
  // Small and not moving a muscle is how anybody hides.
  if(pace<.3)range*=.5
  if(inBoughs(w.atlas.source||w.atlas,q,v.felled)>.1)range=min(range,3)
 }
 // Sharp ahead, poor to the side, and next to nothing behind the head.
 const ahead=r<.1?1:-(dx*sin(g.angle)+dz*cos(g.angle))/r
 if(ahead<-.34)range=min(range,alert?8:4)
 else if(ahead<(alert?-.17:.34))range*=.45
 if(r>range)return false
 if(r<1.5)return true
 return clearSight(w.atlas,g.x,g.y+1.6,g.z,q.x,q.y,q.z,stature(q),v.felled,v.builds)&&
  !walled(d,g,q)&&!screened(g,q,v.sites,low===2?-1:low?-.5:0)
}
function hears(g,p,pace,now){
 const q=p.travel,r=distance(g,q)
 if(q.depth>.4||abs(q.y-g.y)>8)return false
 if(p.gunAt>now-1.2)return r<90
 if(p.cutAt>now-1)return r<14
 return r<(pace>3.6?12:pace>.4?posture(q)?1.6:5:1.4)
}
// A shot is heard well past where a face can be made out, and a ball going by
// a watchman's ear is answered like one that struck him.
export function shotNear(post,at,yaw,far){
 // A ball that stopped short of him never went by.
 const reach=far?.length?Math.max(...far):150
 let near=null
 for(const g of post.guards){
  if(!g.hp)continue
  const x=g.x-at.x,z=g.z-at.z,along=x*sin(yaw)-z*cos(yaw)
  if(along>2&&along<min(150,reach)&&abs(x*cos(yaw)+z*sin(yaw))<1.4)return 'past'
  if(hypot(x,z)<90)near='heard'
 }
 return near
}
// Word of where somebody was, for a watch that has not laid eyes on them.
export function pointTo(post,p,at,now){
 const h=post.hunts.get(p.id),spot={x:at.x,y:p.travel.y,z:at.z,trace:now,search:0,cold:false}
 if(h)Object.assign(h,spot)
 else post.hunts.set(p.id,{...spot,seen:now,look:p.look,started:now})
}
function paceOf(post,p,now){
 const q=p.travel,paces=post.paces??=new Map(),was=paces.get(p.id)
 if(!was||now-was.at>1){paces.set(p.id,{x:q.x,z:q.z,at:now,pace:0});return 0}
 if(now-was.at>.18){was.pace=hypot(q.x-was.x,q.z-was.z)/(now-was.at);was.x=q.x;was.z=q.z;was.at=now}
 return was.pace
}
// Another coat and hat, put on out of their sight, and only somebody close
// enough to see the face knows who it is.
const changedClothes=(a,b)=>a!==b&&(a?.top!==b?.top||String(a?.wear)!==String(b?.wear)||a?.hat?.name!==b?.hat?.name)

function lose(j){j.pursuit=false;j.searching=false;j.arrest=0;j.grab=null}

// Another watch may be after the same person, and they are not lost while one
// of them still has them.
const elsewhere=(w,post,p,now)=>[...w.watch.posts.values()].some(o=>{
 const h=o!==post&&o.hunts.get(p.id)
 return h&&!h.cold&&now-h.seen<.3
})
// Keep one account of the chase for the whole watch. While any of them can see
// or hear somebody there is no clock running; nobody gets a position from a
// fugitive they cannot.
export function track(w,post,p,inside,now){
 const {d,hunts}=post,j=p.justice,q=p.travel,port=d.port.id
 let h=hunts.get(p.id)
 if(!p.travel||p.hp<=0||p.down||w.still.has(p.id)){hunts.delete(p.id);lose(j);return}
 const fresh=!q.swim&&j.offenseAt>now-.21&&j.port===port
 const pace=paceOf(post,p,now)
 const changed=!!h&&now-h.seen>1&&changedClothes(h.look,p.look)
 const alert=h&&!h.cold||j.watchful>now
 let eyes=0,heard=false
 for(const g of post.guards){
  if(!g.hp||changed&&distance(g,q)>6)continue
  // Five looks a second is as quick as anybody's eyes, taken in turns.
  const looks=g.looks??=new Map()
  let look=looks.get(p.id)
  if(!look||now>=look.next)looks.set(p.id,look={seen:sees(w,d,g,q,alert||g.rally>now,pace),next:now+.18+(abs(g.id)%5)*.01})
  if(look.seen&&!(q.depth>.4)){g.eye=p.id;eyes++}
  else if(hears(g,p,pace,now))heard=true
 }
 const seen=fresh||eyes>0||heard
 j.eyes+=eyes;j.afield=!inside
 if(!h){
  if(!seen){if(![...w.watch.posts.values()].some(o=>o.hunts.get(p.id)?.cold===false))lose(j);return}
  h={x:q.x,y:q.y,z:q.z,seen:now,trace:now,look:p.look,started:now,cold:false}
  hunts.set(p.id,h)
  if(j.pursuit)callWatch(w,p,'start',null,port)
  else recognize(w,p,now,port)
 }
 if(seen){
  if(h.lost&&now-h.seen>1.2)callWatch(w,p,'found',null,port)
  const r=distance(q,h)
  if(r>.05&&r<1.6){h.dx=(q.x-h.x)/r;h.dz=(q.z-h.z)/r}
  h.x=q.x;h.y=q.y;h.z=q.z;h.seen=now;h.look=p.look;h.lost=false;h.search=0;h.cold=false;h.water=!!(q.swim||q.depth>.1)
 }else{
  if(!h.lost)h.called=false
  h.lost=true
  const inWater=!!(q.swim||q.depth>.1||h.water)
  if(now-h.seen>1.1&&!h.cold&&!(h.next>now)){
   if(inWater){
    const pick=waterSearchLines.find(l=>!(w.watch.recent?.get(l)>now))
    h.called=pick?callWatch(w,p,null,pick,port)||h.called:true
   }else h.called=callWatch(w,p,h.called?'search':'lost',null,port)||h.called
   h.next=now+(h.called?7:.6)
  }
  // The search only spreads out once one of them has looked at the very spot.
  if(!h.search&&post.guards.some(g=>g.hp&&distance(g,h)<3&&!walled(d,g,h)&&!screened(g,h,w.w.province.sites)))h.search=now
  if(!h.cold&&!changed&&!posture(q)&&!q.deck&&!inWater&&now-h.seen>3&&!(h.ask>now))askAbout(w,post,p,h,now)
  const gone=distance(post.gate,q)>rankOf(j).leash
  if(now-max(h.seen,h.trace)>rankOf(j).search||gone){
   if(!h.cold){
    if(inWater)callWatch(w,p,null,'They swam clear. Back to the piers.',port)
    else callWatch(w,p,'abandon',null,port)
    j.watchful=now+DAY
   }
   h.cold=true
   if(!elsewhere(w,post,p,now))lose(j)
   return
  }
  if(h.cold)return
 }
 j.searching=h.lost&&!elsewhere(w,post,p,now)
 if(seen)recognize(w,p,now,port)
 else j.pursuit=true
 if(q.depth>.4)j.pursuit=false
}
// Somebody who watched them go points the way, if one of the watch is near
// enough to ask.
function askAbout(w,post,p,h,now){
 const q=p.travel,casualties=w.w.province.casualties
 h.ask=now+2
 const teller=neighbours(w,q,false,isNight(w.w.time)?7:16).find(t=>
  casualties?.[t.key]?.hp!==0&&post.guards.some(g=>g.hp&&distance(g,t)<30)&&visible(w.marches,t,q))
 if(!teller)return
 Object.assign(h,{x:q.x,y:q.y,z:q.z,trace:now,search:0,ask:now+12})
 w.msg('Somebody points the watch your way.','toll',p.id)
}

// Out of sight: run to where they were last seen, then go through the doors,
// lanes and jetties round it, each to a different one.
export function searchSpot(d,g,h,now){
 if(g.search&&now<g.search.until)return g.search
 const reach=min(60,12+(now-h.search)*.4)
 const places=hidingPlaces(d).filter(t=>hypot(t.x-h.x,t.z-h.z)<reach)
 g.looked=(g.looked||0)+1
 const a=g.id*2.4+g.looked
 const t=places.length?places[(Math.imul(abs(g.id)*31+g.looked,2654435761)>>>8)%places.length]:{x:h.x+sin(a)*7,y:h.y,z:h.z+cos(a)*7}
 return g.search={x:t.x,y:t.y,z:t.z,until:now+9}
}
// Those without a turn at close quarters stand off on every side, so there is
// no quiet way out past them.
export function ring(d,g,q,slot){
 const reach=g.gun?min((g.range??17)-3,9+slot%3*3):3.9+slot%2*1.5
 for(const k of [0,1,-1,2,-2,3]){
  const a=slot*2.39996+k*.5,x=q.x+sin(a)*reach,z=q.z+cos(a)*reach,y=d.ground(x,z)
  if(y>.02&&abs(y-q.y)<2&&!d.blocked(x,z))return {x,y,z}
 }
 return q
}

const called={
 2:'More of the watch are turning out.',
 3:'A sergeant has the watch. Riflemen are taking the corners.',
 4:'Soldiers are coming up from the garrison.',
 5:'The whole garrison is out after you.'
}
// Who turns out next. A heavier deed brings better people, not only more.
function kit(level,n,base){
 const hp=k=>({maxHp:Math.round(base.maxHp*k),hp:Math.round(base.maxHp*k)})
 if(level>=4){
  if(n%12===0)return {as:'captain',officer:true,gun:'pistol',...hp(1.7)}
  if(n%6===3)return {as:'marksman',gun:'rifle',range:50}
  return {as:'soldier',gun:n%3===1?'repeater':undefined,range:32,...hp(1.3)}
 }
 if(level===3){
  if(n%8===0)return {as:'sergeant',officer:true,...hp(1.25)}
  if(n%3===1)return {as:'rifleman',gun:'repeater',range:30}
 }
}
// One more arrives every few seconds until there are as many as the deed calls
// for, and the fallen are replaced for as long as the hunt is on.
export function waves(w,post,now,route){
 let p,h
 for(const o of post.people){
  const k=post.hunts.get(o.id)
  if(o.justice?.level>1&&k&&!k.cold&&(!p||o.justice.level>p.justice.level)){p=o;h=k}
 }
 if(!p||post.patrol)return
 const level=min(5,p.justice.level),rank=ranks[level]
 if(!(p.justice.told>=level)){p.justice.told=level;w.msg(called[level],'toll',p.id)}
 if(post.nextWave>now)return
 post.nextWave=now+rank.wave
 const drafted=post.drafted??={},n=drafted[level]||0
 if(reinforce(w,post,h,now,route,rank.want,kit(level,n,post.guards[0])))drafted[level]=n+1
 else post.nextWave=now+3
}
