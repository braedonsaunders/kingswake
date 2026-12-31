// The part of shooting that cannot wait for an answer from the lake. The shot is
// seen, heard and felt on the frame the trigger is pulled. The server counts the
// rounds, and whatever it does not agree with is quietly put right. land() shows
// where the ball went, see ownShot.js.
import {guns,isGun,rounds,spare,bayonet,loadTime} from '../shared/arms.js'
import {benefit} from '../shared/meals.js'
import {report} from './gunReport.js'
import {pad} from './pad.js'
import {Vector3} from 'three'
const {min,max,abs,exp}=Math

// back and up: how the gun moves in the hands, in decimetres and radians. view: how
// far the eye is thrown. roll: which way it twists. shake: what a controller feels.
export const kicks={
 musket:{back:.81,up:.15,roll:-.057,view:.046,stock:25,rise:11,eye:16,aim:12,shake:[.93,.43,176]},
 pistol:{back:.29,up:.39,roll:-.115,view:.019,stock:52,rise:24,eye:36,aim:24,shake:[.36,.78,79]},
 scatter:{back:1.07,up:.215,roll:.063,view:.061,stock:31,rise:13,eye:20,aim:15,shake:[1,.77,204]},
 repeater:{back:.43,up:.087,roll:-.027,view:.024,stock:42,rise:21,eye:29,aim:20,shake:[.58,.48,94]},
 rifle:{back:.86,up:.098,roll:-.032,view:.042,stock:37,rise:17,eye:25,aim:13,shake:[.82,.61,138]}
}
// Exact critical damping. The short travel of the stock should not
// disappear between frames or kick harder on a faster screen.
export function spring(){
 return {x:0,v:0,hit(peak,w){this.v+=peak*w*Math.E},step(dt,w){
  if(!this.x&&!this.v)return 0
  const a=this.v+w*this.x,b=exp(-w*dt)
  this.x=(this.x+a*dt)*b
  this.v=(this.v-w*a*dt)*b
  if(abs(this.x)<1e-5&&abs(this.v)<1e-4)this.x=this.v=0
  return this.x
 }}
}
export function gunPlay(g,{send,aim}){
 const s={k:null,fired:-9,shots:0,dry:-9,load:null,done:-9,gun:spring(),rise:spring(),view:spring(),lean:0,tip:new Vector3(),scoped:0,left,trigger,reload,update,answered,thrust}
 let sent=[],id=Date.now(),next=0,wanted=-9
 const closed=new Map()
 // Rounds that have left the barrel but are not yet struck off in the last news.
 function left(k=g.p?.tool){
  const p=g.p;if(!isGun(k))return 0
  return max(0,rounds(p,k)-sent.filter(q=>q.k===k&&q.id>(p.shot||0)&&g.clock-q.at<1.2).length)
 }
 function blocked(p){
  const q=g.walker
  return g.mode!=='play'||g.sprinting||g.swim||q?.ride||q?.rung||q?.row||g.balloons?.riding||p.stagger>g.w.time||p.down
 }
 function stop(){
  const l=s.load
  if(l?.start!=null)closed.set(l.k,l.start)
  s.load=null
 }
 function trigger(){
  const p=g.p,k=p.tool,now=g.clock
  if(!isGun(k)||blocked(p))return false
  // Pulled a moment too soon still counts.
  if(now<next){if(next-now<.2)wanted=now;return false}
  if(!left(k)){
   if(s.load){if(s.load.T-s.load.t<.3)wanted=now;return false}
   if(!spare(p)&&now-s.dry>.3){s.dry=now;g.sound?.emit?.('gun-dry')}
   reload();return false
  }
  fire(p,k,now);return true
 }
 function fire(p,k,now){
  const o=kicks[k],seed=Math.floor(Math.random()*2**31),calm=g.reduceCombat
  wanted=-9;next=now+guns[k].delay;s.fired=now;s.shots++;stop()
  s.lean=Math.random()-.5;s.gun.hit(1,o.stock);s.rise.hit(1,o.rise);if(!calm)s.view.hit(o.view,o.eye)
  id=max(id+1,(p.shot||0)+1);sent.push({id,k,at:now});if(sent.length>12)sent.shift()
  const sight=s.sight?.(k)
  s.round={k,seed,sight,steady:!!g.aim,skill:!!benefit(p,'aim')}
  aim();send('combat',{move:'attack',shot:id,seed,sight})
  s.land?.(s.round)
  report(g,k)
  g.sound?.emit?.(guns[k].sound);if(!calm)pad.rumble(...o.shake)
 }
 function reload(){
  const p=g.p,k=p.tool
  if(!isGun(k)||blocked(p)||s.load||left(k)>=guns[k].holds||g.clock<next-.1)return false
  if(!spare(p)){send('combat',{move:'reload'});return false}
  s.load={k,t:0,T:loadTime(k),i:0,start:null,asked:g.clock,want:want(p,k)}
  send('combat',{move:'reload'});return true
 }
 const want=(p,k)=>min(guns[k].holds-left(k),spare(p))
 function thrust(){if(bayonet(g.p)){stop();return true}return false}
 // Our own shot comes back as news. It has been seen and heard already.
 function answered(){const i=sent.findIndex(q=>!q.heard&&g.clock-q.at<3);if(i<0)return false;sent[i].heard=true;return true}
 function follow(p,k,dt){
  const l=s.load,r=p.reload,now=g.w.time
  if(!spare(p)||rounds(p,k)>=guns[k].holds){
   if(l&&rounds(p,k)>0){s.done=g.clock;s.full=k}
   stop()
   return
  }
  // A trigger may precede the first reply. It never grants ammunition.
  if(!r||r.k!==k||r.start<=closed.get(k)||!(r.start<=now+.25&&r.end>r.start&&r.end-r.start<=loadTime(k)+.001)){
   if(l?.start===null&&g.clock-l.asked<min(.9,l.T))l.t=min(l.T,l.t+dt)
   else stop()
   return
  }
  if(!l&&g.clock-s.fired<.14)return
  const T=r.end-r.start,at=max(0,now-r.start)
  if(!l||l.start!==r.start){
   if(l?.start===null){l.start=r.start;l.T=T}
   else{
    stop()
    s.load={k,t:min(at,T),T,i:l?l.i+1:r.on?1:0,start:r.start,asked:g.clock,want:want(p,k)}
   }
  }
  // Never wind the hand back, even on a late clock correction. A frozen
  // snapshot must let go of the hands too. A fresh stroke has a new start.
  const q=s.load
  const off=at-q.t
  q.t=min(T,q.t+dt*max(.65,min(1.5,1+off*5)))
  if(now>=r.end+.12||g.clock-q.asked>=T+.25)stop()
 }
 function update(dt){
  const p=g.p,k=isGun(p?.tool)?p.tool:null
  if(k!==s.k){stop();s.k=k;s.fired=s.done=-9;s.taken=g.clock;wanted=-9;next=max(next,g.clock+.28);s.gun.x=s.gun.v=s.rise.x=s.rise.v=s.view.x=s.view.v=0}
  if(sent.length&&g.clock-sent[0].at>3)sent.shift()
  const o=kicks[k]
  s.gun.step(dt,o?.stock||12);s.rise.step(dt,o?.rise||12);s.view.step(dt,o?.eye||12)
  if(!k)return
  if(blocked(p)){
   stop();wanted=-9
   if(p.reload?.k===k)closed.set(k,p.reload.start)
   return
  }
  follow(p,k,dt)
  if(wanted>0&&g.clock>=next&&g.clock-wanted<.34&&(left(k)||!s.load)){wanted=-9;if(g.mode==='play'&&!g.swim)trigger()}
 }
 return s
}
