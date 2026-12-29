import {child} from '../shared/citizens.js'
// People are solid. Whoever you walk into, you walk into: you slide round them,
// they give a little, and some of them have something to say about it.
import {gossip,local,parts} from '../shared/gossip.js'
import {ports} from '../shared/harbors.js'
const {hypot,abs,min,max,sin,cos}=Math
const folk=new Set()
// Those who live at the landmarks sign on here when they are made.
export const enrol=q=>(folk.add(q),()=>folk.delete(q))
export function visitors(visit){
 for(const q of folk)if(q.group.visible&&!q.ghost)visit(q.at())
}
export const folkNear=(x,z,r)=>[...folk].filter(q=>{if(!q.group.visible||q.ghost)return false;const p=q.at();return hypot(p.x-x,p.z-z)<r})
export const dweller=key=>{for(const q of folk)if(q.key===key&&q.group.visible)return q}
const bulk={moose:1.05,bear:.85,deer:.6,sheep:.45}
export function makeCrowd(g){
 const list=[],near_=[],met=new Map(),jam={x:0,z:0,at:0,t:0,free:0,s:0,soft:false};let looked=-1
 const add=(x,y,z,r,who,voice)=>{const q=g.walker;if(abs(x-q.x)<2.6&&abs(z-q.z)<2.6&&abs(y-q.y)<1.5)list.push({x,y,z,r,who,voice})}
 function gather(){
  list.length=0;const v=g.w.province
  for(const b of g.towns?.near(g.walker.x,g.walker.z)||[])add(b.x,b.y,b.z,b.r,b.who,b.who.voice)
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
 let talk=null;const told=new Set(),turns=new Map(),aired={}
 // Every other time it is about somebody who lives here.
 function topic(turn){
  const town=ports.reduce((b,o)=>hypot(o.x-g.walker.x,o.z-g.walker.z)<hypot(b.x-g.walker.x,b.z-g.walker.z)?o:b),own=local[town.id],n=aired[town.id]=(aired[town.id]??turn%2)+1
  if(own&&n%2&&hypot(town.x-g.walker.x,town.z-g.walker.z)<700){const i=(turn+(n>>1))%own.length;return {list:town.id+i,lines:own[i]}}
  const i=turn%gossip.length;return {list:i,lines:gossip[i]}
 }
 function overhear(){
  if(talk&&!(g.clock-talk.at<9))talk=null
  for(const b of g.folk){
   const c=b.who.chat;if(!c){turns.delete(b.who);continue}
   const fresh=turns.has(b.who)&&turns.get(b.who)!==c.n;turns.set(b.who,c.n)
   if(!fresh||!c.mine||hypot(b.x-g.walker.x,b.z-g.walker.z)>12)continue
   if(!talk&&c.turn!=null&&!told.has(c.turn)&&c.n%2===0&&g.clock>(g.nextGossip||0)){told.add(c.turn);talk={turn:c.turn,line:0,...topic(c.turn)}}
   if(!talk||talk.turn!==c.turn)continue
   const n=talk.line++,{lines}=talk;talk.at=g.clock
   if(n<lines.length)g.sound.bark(parts[n%2][b.who.women?1:0],'g'+talk.list+'.'+n,{at:{x:b.x,y:b.y+1.5,z:b.z},rank:2,r:22,wait:.5,rest:1})
   else{talk=null;g.nextGossip=g.clock+20}
  }
 }
 return {
  // Takes a walking speed and gives back what is left of it.
  step(vx,vz){
   if(!g.walker||g.walker.swim)return [vx,vz]
   let px=0,pz=0
   // Somebody caught between a wall, a bench and a stout sailor gets to squeeze past.
   const q=g.walker,now=g.clock,want=hypot(vx,vz),dt=min(.1,max(0,now-jam.at)),went=hypot(q.x-jam.x,q.z-jam.z)
   jam.t=want>1&&jam.touch&&went<want*dt*.22?jam.t+dt:max(0,jam.t-dt*.4)
   Object.assign(jam,{at:now,x:q.x,z:q.z,touch:false})
   jam.s=jam.soft?jam.s+dt:max(0,jam.s-dt*2);jam.soft=false
   if(jam.t>.9||jam.s>1.8){jam.t=jam.s=0;jam.free=now+1.5}
   const free=jam.free>now
   for(const b of gather()){
    // You can squeeze past people, but not through somebody who is talking to you.
    if(free&&!b.who.held)continue
    const dx=g.walker.x-b.x,dz=g.walker.z-b.z,d=hypot(dx,dz)||.01,R=b.r+.3
    // Nobody talks to anybody with their noses touching. Straight at a person is
    // as far as an arm's length; past them there is as much room as ever.
    if(d>=R){
     if(b.voice!=null&&d<R+.3&&want>.1){
      const to=-(vx*dx+vz*dz)/d
      if(to>.8*want){
       // Keep walking and you go round them. Where there is a wall, you squeeze.
       const side=dz*vx-dx*vz<0?-1:1;vx+=dx/d*to;vz+=dz/d*to;jam.soft=true
       if(jam.s>.4){vx+=dz/d*side*want*.8;vz-=dx/d*side*want*.8}
      }
     }
     continue
    }
    jam.touch=true
    const nx=dx/d,nz=dz/d,into=-(vx*nx+vz*nz),side=dz*vx-dx*vz<0?-1:1
    // Full tilt into somebody's chest and you come off round one side of them.
    if(into>0){vx+=nx*into;vz+=nz*into;if(into>.5*want){vx+=nz*side*want*.7;vz-=nx*side*want*.7}
     if(into>2.4&&b.voice!=null&&!(met.get(b.who)>g.clock)){
      met.set(b.who,g.clock+9);if(met.size>60)met.clear()
      g.sound.bark('folk','bump',{id:b.voice,at:{x:b.x,y:b.y+1.5,z:b.z},rank:2,chance:.75});b.who.nudge?.(g.clock)}}
    const push=min(2.2,(R-d)*9);px+=nx*push;pz+=nz*push
   }
   return [vx+px,vz+pz]
  },
  // Word from the server that somebody who lives here was hit.
  struck(m){
   const r=m.index!=null&&g.towns?.struck(m)
   if(!r){
    if(!m.key)return
    const q=dweller(m.key);q?.strike(g.clock)
    const at={...m.at,y:m.at.y+1.3}
    g.sound.emit('thump',{at,v:1})
    g.sound.bark('folk','hurt',{id:q?.voice||0,at,rank:2,rest:.6});return
   }
   const at={x:r.x,y:r.y+1.3,z:r.z},who=r.actor
   g.sound.emit(m.tool==='sword'||m.tool==='axe'?'flesh':'thump',{at,v:1.1});if(r.done==='down')g.sound.emit('collapse',{at,delay:.5})
   g.sound.bark('folk',r.done,{id:who.voice,at,rank:2,rest:.6,delay:r.done==='down'?1.1:.05})
   for(const b of (g.folk||[]).filter(b=>b.who!==who).slice(0,1))g.sound.bark('folk','drawn',{id:b.voice,at:{x:b.x,y:b.y+1.5,z:b.z},delay:1.6,rank:1})
  },
  // The people out at the landmarks answer to nobody's watch, but they feel it.
  swing(){
   const q=g.walker;if(!q)return
   for(const b of gather())if(b.who.strike&&b.who.o&&!child(b.who.o)){const x=b.x-q.x,z=b.z-q.z,d=hypot(x,z);if(d<2.1&&(x*sin(q.yaw)-z*cos(q.yaw))/d>.6){
    b.who.strike(g.clock);const at={x:b.x,y:b.y+1.3,z:b.z};g.sound.emit('thump',{at,v:1.1});g.sound.bark('folk','hurt',{id:b.voice,at,rank:2,rest:.6});return}}
  },
  // How far it is to the nearest of them, in front.
  face(){
   const q=g.walker;if(!q)return 9
   let r=9;for(const b of q.deck?g.steam.near(q.x,q.z,3):gather()){const x=b.x-q.x,z=b.z-q.z,d=hypot(x,z);if(d<r&&(d<.5||(x*sin(q.yaw)-z*cos(q.yaw))/d>.2))r=d}
   return r
  },
  // The voices of whoever is about, for the street to talk with.
  listen(){
   if(!g.walker)return
   if(g.folk?.length)overhear()
   if(g.clock-looked<.35)return
   looked=g.clock;g.folk=g.walker.deck?g.steam.near(g.walker.x,g.walker.z,12):(g.towns?.near(g.walker.x,g.walker.z,17)||[]).map(b=>({x:b.x,y:b.y,z:b.z,voice:b.who.voice,who:b.who}))
  }
 }
}
