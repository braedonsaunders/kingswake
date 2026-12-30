// The part of shooting that cannot wait for an answer from the lake. The shot is
// seen, heard and felt on the frame the trigger is pulled. The server counts the
// rounds, and whatever it does not agree with is quietly put right. land() shows
// where the ball went, see ownShot.js.
import {guns,isGun,rounds,spare,bayonet,loadTime} from '../shared/arms.js'
import {benefit} from '../shared/meals.js'
import {pad} from './pad.js'
import {Vector3} from 'three'
const {min,max,abs,exp}=Math

// back and up: how the gun moves in the hands, in decimetres and radians. view: how
// far the eye is thrown. roll: which way it twists. shake: what a controller feels.
export const kicks={
 musket:{back:.8,up:.13,roll:-.05,view:.05,slow:10,shake:[.95,.5,190]},
 pistol:{back:.34,up:.42,roll:-.1,view:.022,slow:14,shake:[.55,.6,110]},
 scatter:{back:1,up:.2,roll:.05,view:.066,slow:9.5,shake:[1,.75,230]},
 repeater:{back:.52,up:.085,roll:-.03,view:.027,slow:13,shake:[.7,.4,130]},
 rifle:{back:.85,up:.11,roll:-.04,view:.045,slow:10,shake:[.95,.45,190]}
}
// A weight on a spring that never swings past where it came from.
export function spring(){
 return {x:0,v:0,hit(peak,w){this.v+=peak*w*Math.E},step(dt,w){
  for(let left=min(dt,.1);left>1e-5;left-=1/120){const h=min(left,1/120);this.v+=(-w*w*this.x-2*w*this.v)*h;this.x+=this.v*h}
  if(abs(this.x)<1e-5&&abs(this.v)<1e-4)this.x=this.v=0
  return this.x
 }}
}
export function gunPlay(g,{send,aim}){
 const s={k:null,fired:-9,shots:0,dry:-9,load:null,done:-9,stuck:-9,gun:spring(),view:spring(),lean:0,tip:new Vector3(),scoped:0,left,trigger,reload,update,answered,thrust}
 let sent=[],id=Date.now(),next=0,wanted=-9,special=false
 // Rounds that have left the barrel but are not yet struck off in the last news.
 function left(k=g.p?.tool){
  const p=g.p;if(!isGun(k))return 0
  return max(0,rounds(p,k)-sent.filter(q=>q.k===k&&q.id>(p.shot||0)&&g.clock-q.at<1.2).length)
 }
 function trigger(){
  const p=g.p,k=p.tool,now=g.clock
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
  wanted=-9;next=now+guns[k].delay;s.fired=now;s.shots++;s.load=null
  s.lean=Math.random()-.5;s.gun.hit(1,o.slow);if(!calm)s.view.hit(o.view,o.slow+2)
  id=max(id+1,(p.shot||0)+1);sent.push({id,k,at:now});if(sent.length>12)sent.shift()
  const sight=s.sight?.(k)
  s.round={k,seed,sight,steady:!!g.aim,skill:!!benefit(p,'aim')}
  aim();send('combat',{move:'attack',shot:id,seed,sight})
  s.land?.(s.round)
  g.sound?.emit?.(guns[k].sound);if(!calm)pad.rumble(...o.shake)
 }
 function reload(){
  const p=g.p,k=p.tool
  if(!isGun(k)||s.load||left(k)>=guns[k].holds||g.clock<next-.1)return false
  if(!spare(p)){send('combat',{move:'reload'});return false}
  s.load={k,t:0,T:loadTime(k),i:0,start:null,asked:g.clock,want:want(p,k)}
  send('combat',{move:'reload'});return true
 }
 const want=(p,k)=>min(guns[k].holds-left(k),spare(p))
 function thrust(){if(bayonet(g.p)){s.load=null;return true}return false}
 // Our own shot comes back as news. It has been seen and heard already.
 function answered(){const i=sent.findIndex(q=>!q.heard&&g.clock-q.at<3);if(i<0)return false;sent[i].heard=true;return true}
 function follow(p,k,dt){
  const r=p.reload?.k===k&&p.reload.end>g.w.time-.25?p.reload:null,l=s.load
  if(!r){
   if(!l)return
   l.t+=dt
   // Not heard of yet, or finished.
   if(l.start==null?g.clock-l.asked>.9:true){s.load=null;if(l.start!=null){s.done=g.clock;s.full=k}}
   return
  }
  // Whoever has fired since does not want to hear about that reload any more.
  if(!l&&g.clock-s.fired<.14)return
  const T=r.end-r.start,at=max(0,g.w.time-r.start)
  if(!l||l.start!==r.start){
   if(l&&l.start==null){l.start=r.start;l.T=T}
   else s.load={k,t:min(at,.12),T,i:l?l.i+1:r.on?1:0,start:r.start,asked:g.clock,want:l?.want||want(p,k)}
  }
  const q=s.load;q.t+=dt
  const off=at-q.t;q.t+=abs(off)>.5?off:off*min(1,dt*5);q.t=min(q.t,q.T)
 }
 function update(dt){
  const p=g.p,k=isGun(p?.tool)?p.tool:null
  if(k!==s.k){s.k=k;s.load=null;s.fired=s.done=-9;s.taken=g.clock;wanted=-9;next=max(next,g.clock+.28);s.gun.x=s.gun.v=0}
  if(sent.length&&g.clock-sent[0].at>3)sent.shift()
  const o=kicks[k]
  s.gun.step(dt,o?.slow||12);s.view.step(dt,(o?.slow||12)+2)
  if(!k)return
  if(g.mode!=='play'||g.sprinting||g.swim||g.walker?.ride||g.walker?.rung||g.walker?.row||g.balloons?.riding||p.stagger>g.w.time||p.down){s.load=null;wanted=-9;return}
  follow(p,k,dt)
  if(wanted>0&&g.clock>=next&&g.clock-wanted<.34&&(left(k)||!s.load)){wanted=-9;if(g.mode==='play'&&!g.swim)trigger()}
 }
 return s
}
