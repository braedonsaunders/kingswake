import {speaks} from '../shared/strangers.js'
import {bodyRadius,closeBodies,slide} from './bodySpace.js'
import {child} from '../shared/citizens.js'
// People are solid. Whoever you walk into, you walk into: you slide round them,
// they give a little, and some of them have something to say about it.
import {exchanges,parts} from '../shared/gossip.js'
import {ports} from '../shared/harbors.js'
const {hypot,abs,min,max,sin,cos}=Math
const folk=new Set(),residents=new Map()
export function resident(key,actor){
 residents.set(key,actor)
 return ()=>residents.delete(key)
}
// Those who live at the landmarks sign on here when they are made.
export const enrol=q=>(folk.add(q),()=>folk.delete(q))
export const dweller=key=>{for(const q of folk)if(q.key===key&&q.group.visible)return q;return residents.get(key)?.()}
const bulk={moose:1.05,bear:.85,deer:.6,sheep:.45}
export function makeCrowd(g){
 // People can leave mid-conversation. Keeping them for the next line
 // or bump would also keep their town and all its streets alive.
 const list=[],near_=[],met=new WeakMap(),jam={s:0,soft:false,press:0,x:0,z:0,out:0};let looked=-1
 const add=(x,y,z,r,who,voice)=>{const q=g.walker;if(abs(x-q.x)<4&&abs(z-q.z)<4&&abs(y-q.y)<1.5)list.push({x,y,z,r,who,voice})}
 function gather(){
  list.length=0;const v=g.w.province
  for(const b of g.towns?.near(g.walker.x,g.walker.z)||[])add(b.x,b.y,b.z,b.r,b.who,b.who.voice)
  for(const h of g.towns?.throng?.closePeople||[])if(h.shown&&!h.flat)add(h.x,h.y,h.z,.3,h)
  // Include deck hands, mounted people and seated passengers. A prone
  // body under our feet is safe to step over.
  for(const b of closeBodies())if(b.head.y>g.walker.y+.55&&b.chest.y<g.walker.y+2.15)add(b.x,g.walker.y,b.z,.3,b)
  for(const b of g.holds?.near(g.walker.x,g.walker.z)||[])add(b.x,b.y,b.z,b.r,b.who,b.who.voice)
  near_.length=0;g.farms?.bodies?.(g.walker.x,g.walker.z,3,near_);for(const b of near_)add(b.x,b.y,b.z,b.r,b.who,b.who.voice)
  for(const q of folk)if(q.group.visible&&!q.ghost){const p=q.at();add(p.x,p.y,p.z,.3,q,q.voice)}
  for(const e of v.justice?.guards||[])if(e.hp>0)add(e.x,e.y,e.z,.33,'g'+e.id)
  for(const e of v.enemies||[])if(e.hp>0)add(e.x,e.y,e.z,.33,'e'+e.id)
  for(const p of g.players)if(p.id!==g.p.id&&p.travel&&!p.flight&&!p.soar&&p.hp>0)add(p.travel.x,p.travel.y,p.travel.z,.27,'p'+p.id)
  for(const a of g.wild?.live?.values()||[]){const r=bulk[a.h?.kind];if(r&&a.at)add(a.at.x,a.at.y,a.at.z,r*(a.size||1),a)}
  return list
 }
 // A conversation in the street, line by line, as each of them raises a hand.
 // Which one, and how far they have got with it, is a matter of whose turn it is
 // and nothing else, so that two people walking past hear the same words.
 const turns=new WeakMap(),round=10,streetTalk=exchanges(),common=streetTalk['']
 // Every other time it is about somebody who lives here.
 function topic(turn){
  const town=ports.reduce((b,o)=>hypot(o.x-g.walker.x,o.z-g.walker.z)<hypot(b.x-g.walker.x,b.z-g.walker.z)?o:b),own=streetTalk[town.id],n=turn
  if(own?.length&&n%2&&hypot(town.x-g.walker.x,town.z-g.walker.z)<700)return own[(n>>1)%own.length]
  return common[turn%common.length]
 }
 function overhear(){
  for(const b of g.folk){
   const c=b.who.chat;if(!c){turns.delete(b.who);continue}
   const fresh=turns.has(b.who)&&turns.get(b.who)!==c.n;turns.set(b.who,c.n)
   if(speaks(b.who.q?.look?.people||b.who.profile?.people)||!fresh||!c.mine||hypot(b.x-g.walker.x,b.z-g.walker.z)>12)continue
   if(c.turn==null)continue
   const n=c.n%round,talk=topic(Math.abs(c.turn)+Math.floor(c.n/round)),{lines}=talk
   if(n<lines.length)g.sound.bark(parts[n%2][b.who.women?1:0],'g'+talk.list+'.'+n,{at:{x:b.x,y:b.y+1.5,z:b.z},rank:2,r:22,wait:.5,rest:1})
  }
 }
 return {
  // Takes a walking speed and gives back what is left of it.
  step(vx,vz,dt=1/60){
   if(!g.walker)return [vx,vz]
   const q=g.walker,want=hypot(vx,vz)
   // A hand can be standing at the end of a plank when the owner arrives.
   // Keep both feet planted until the owner takes a step.
   if((q.aboard||q.gang)&&want<.001)return [0,0]
   jam.s=jam.soft?jam.s+dt:max(0,jam.s-dt*2);jam.soft=false
   // Nobody can shut anybody in. Push on for a second against someone with
   // a wall on either side and the two of you squeeze past each other.
   const people=gather(),got=hypot(q.x-jam.x,q.z-jam.z)/dt;jam.x=q.x;jam.z=q.z
   jam.press=want>.5&&jam.out>.3*want&&got<.4*jam.out&&people.some(b=>hypot(q.x-b.x,q.z-b.z)<1.3)?min(2,jam.press+dt):max(0,jam.press-dt*.5)
   const room=1-min(1,max(0,jam.press-.9)*2.5)
   for(const b of people){
    const dx=q.x-b.x,dz=q.z-b.z,d=hypot(dx,dz)||.01,R=max(bodyRadius,b.r+.3)*room
    // Nobody talks to anybody with their noses touching. Straight at a person is
    // as far as an arm's length; past them there is as much room as ever.
    if(d>=R-.00001){
     if(typeof b.who==='object'&&d<R+.3&&want>.1){
      const to=-(vx*dx+vz*dz)/d
      if(to>.8*want){
       // Keep walking and you go round them. Where there is a wall, you squeeze.
       const side=dz*vx-dx*vz<0?-1:1;vx+=dx/d*to;vz+=dz/d*to;jam.soft=true
       if(jam.s>.4){vx+=dz/d*side*want*.8;vz-=dx/d*side*want*.8}
      }
     }
     continue
    }
    const nx=dx/d,nz=dz/d,into=-(vx*nx+vz*nz),side=dz*vx-dx*vz<0?-1:1
    // Full tilt into somebody's chest and you come off round one side of them.
    if(into>0){vx+=nx*into;vz+=nz*into;if(into>.5*want){vx+=nz*side*want*.7;vz-=nx*side*want*.7}
     if(into>2.4&&b.voice!=null&&!(met.get(b.who)>g.clock)){
      met.set(b.who,g.clock+9)
      g.sound.bark('folk','bump',{person:b.who,id:b.voice,at:{x:b.x,y:b.y+1.5,z:b.z},rank:2,chance:.75});b.who.nudge?.(g.clock)}}
   }
   for(const b of list){
    const r=max(bodyRadius,b.r+.3)*room
    if(r<.01)continue
    if(abs(b.x-q.x)>r+abs(vx)*dt||abs(b.z-q.z)>r+abs(vz)*dt)continue
    ;[vx,vz]=slide(q,vx,vz,dt,b,r)
   }
   // What was asked for and not got is a wall, not the person.
   jam.out=hypot(vx,vz)
   return [vx,vz]
  },
  // Word from the server that somebody who lives here was hit.
  struck(m){
   if(m.wound?.ball)return
   if(m.impact)g.sound.clash({...m,kind:'smash',id:m.by,at:{...m.at,y:m.at.y+1.28}})
   const r=m.index!=null&&g.towns?.struck(m)
   if(!r){
    if(!m.key)return
    dweller(m.key)?.strike?.(g.clock,m.wound);return
   }
   const at={x:r.x,y:r.y+1.3,z:r.z},who=r.actor
   if(r.done==='down')g.sound.emit('collapse',{at,delay:.5})
   for(const b of (g.folk||[]).filter(b=>b.who!==who).slice(0,1))g.sound.bark('folk','drawn',{person:b.who,id:b.voice,at:{x:b.x,y:b.y+1.5,z:b.z},delay:1.6,rank:1})
  },
  // The people out at the landmarks answer to nobody's watch, but they feel it.
  swing(){
   const q=g.walker;if(!q)return
   for(const b of gather())if(b.who.strike&&b.who.o&&!child(b.who.o)){const x=b.x-q.x,z=b.z-q.z,d=hypot(x,z);if(d<2.1&&(x*sin(q.yaw)-z*cos(q.yaw))/d>.6){
    b.who.strike(g.clock);const at={x:b.x,y:b.y+1.3,z:b.z};g.sound.emit('thump',{at,v:1.1});g.sound.bark('folk','hurt',{person:b.who,id:b.voice,at,rank:2,rest:.6});return}}
  },
  // How far it is to the nearest of them, in front.
  face(){
   const q=g.walker;if(!q)return 9
   let r=9;for(const b of q.deck?g.galley.near(q.x,q.z,3):gather()){const x=b.x-q.x,z=b.z-q.z,d=hypot(x,z);if(d<r&&(d<.5||(x*sin(q.yaw)-z*cos(q.yaw))/d>.2))r=d}
   return r
  },
  // The voices of whoever is about, for the street to talk with.
  listen(){
   if(!g.walker)return
   if(g.folk?.length)overhear()
   if(g.clock-looked<.35)return
   looked=g.clock;g.folk=g.walker.deck?g.galley.near(g.walker.x,g.walker.z,12):(g.towns?.near(g.walker.x,g.walker.z,17)||[]).map(b=>({x:b.x,y:b.y,z:b.z,voice:b.who.voice,who:b.who}))
  }
 }
}
