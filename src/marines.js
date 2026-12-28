import * as T from 'three'
import {hullPlan,form} from '../shared/hullDeck.js'
import {crossing,clashTime} from '../shared/navy.js'
import {toShip} from '../shared/steamDeck.js'
import {makePerson} from './people.js'
import {wear} from './figures.js'
import {ragdoll} from './ragdoll.js'
// Your hands on somebody else's deck, seen from your own wheel. The numbers are
// the server's: how many of each are left, and what the others are up to. What
// happens here is that they do it, two by two, and that whoever is out of it
// goes down.
const {sin,cos,min,max,abs,hypot,atan2,sign,ceil,exp,PI}=Math,wrap=a=>atan2(sin(a),cos(a)),ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const mine=['sailor','docker','smith','sailor','deckhand'],theirs=[['raider','raider'],['bandit','cutthroat'],['outrider','raider'],['raider','brute'],['bandit','raider']]
export function makeMarines(g,scene){
 let on=null;const at=new T.Vector3(),bodies=[]
 // Up to five pairs, each with room to swing, starting where the lines are.
 function places(hull,side){
  const plan=hullPlan(hull),way=plan.way(side),f=plan.spots.filter(o=>o.l===0&&o.z>way.z+3).length>=plan.spots.filter(o=>o.l===0&&o.z<way.z-3).length*.7?1:-1,pairs=[]
  const near=(x,z)=>plan.spots.some(o=>o.l===0&&hypot(o.x-x,o.z-z)<.22)
  for(const o of plan.spots.filter(o=>o.l===0).sort((a,b)=>hypot(a.x-way.x,a.z-way.z-f*2.2)-hypot(b.x-way.x,b.z-way.z-f*2.2)))if(pairs.length<5&&near(o.x,o.z-f*.6)&&near(o.x,o.z+f*.6)&&pairs.every(p=>hypot((p.x-o.x)*1.05,(p.z-o.z)*.62)>1.25))pairs.push(o)
  return {plan,way,f,pairs}
 }
 function start(s,e){
  const side=sign(toShip(e,s.x,s.z).x)||1,l=places(e.hull,side),b=s.board,n=l.pairs.length
  on={id:e.id,side,...l,round:b.round,t0:g.w.time,men:[]}
  const add=(us,i,o)=>{
   const p=wear(makePerson(us?'raider':theirs[i%5][0],us?mine[i%5]:theirs[i%5][1],true),(us?'m':'f')+e.id+':'+i);p.group.visible=false;scene.add(p.group)
   on.men.push({p,us,i,mid:o,x:us?side*(form(e.hull).beam+.9):o.x,z:us?l.way.z+(i-n/2)*.7:o.z+l.f*1.5,y:o.y,a:0,walk:0,act:{id:e.id*-3+i+(us?40:0),wind:0,duration:.8,swung:-9,stun:0,target:1},beat:.4+i*.37+(us?.5:0),jump:us?.35+i*.42:0})
  }
  for(let i=0;i<min(n,b.sent);i++)add(true,i,l.pairs[i]);for(let i=0;i<min(n,b.foes);i++)add(false,i,l.pairs[i])
  on.ours=min(n,b.sent);on.foes=min(n,b.foes)
 }
 function clear(){if(!on)return;for(const m of on.men)if(!m.down){m.p.group.removeFromParent();m.p.group.traverse(o=>o.isSkinnedMesh&&o.skeleton.dispose())}on=null}
 // Out of it: over backwards, away from whoever did it.
 function fell(m,root,deck){
  m.down=true;const a=m.p.group.rotation.y,x=sin(a),z=cos(a)
  bodies.push({body:ragdoll(m.p,{x,z,force:2.1,high:1.35,lift:.8,twist:m.i%2?1:-1},(X,Z)=>{at.set(X,0,Z);return deck(X,Z)}),age:0})
  g.sound?.emit?.('collapse',{at:{x:m.p.group.position.x,y:m.p.group.position.y,z:m.p.group.position.z},v:.7})
 }
 function update(s,e,root,t,dt){
  for(let i=bodies.length-1;i>=0;i--){const b=bodies[i];b.age+=dt;b.body.update(dt);if(b.age>7)b.body.sink(dt*.5);if(b.age>9||!on&&b.age>2.5){b.body.dispose();bodies.splice(i,1)}}
  const b=s?.board,live=b?.how==='marines'&&!b.foot&&!b.clear&&e&&root
  if(!live){if(on&&(on.over=(on.over||0)+dt)>1.8)clear();if(!on)return}
  else if(on?.id!==e.id){clear();start(s,e)}
  if(!on||!root)return
  root.updateMatrixWorld()
  const now=g.w.time,up=(x,z)=>{const q=root.worldToLocal(at.set(x,root.position.y,z));return root.position.y+(on.plan.standing(q.x,q.z,on.way.y+.3,.1)?.[0]??on.way.y)}
  if(live){
   // Whoever the numbers no longer have room for.
   const left=[b.men/b.sent*on.ours,e.crew/b.foes*on.foes]
   for(const us of [true,false]){const l=on.men.filter(m=>m.us===us&&!m.down),n=max(us||e.crew?1:0,ceil(left[us?0:1]-.01));if(l.length>n&&now>(on.next||0)){on.next=now+.24;fell(l.sort((a,c)=>(c.act.swung-a.act.swung))[0],root,up)}}
   if(b.round!==on.round){on.round=b.round;on.rush=now}
  }
  const since=now-(on.rush??-9),going=now-on.t0<crossing,stance=live?b.stance:2,engaged=!going&&(since<2.1||stance===1),ours=on.men.filter(m=>m.us&&!m.down),foes=on.men.filter(m=>!m.us&&!m.down)
  for(const m of on.men){
   if(m.down)continue
   const o=m.mid,list=m.us?foes:ours,foe=list.length?list.reduce((a,q)=>hypot(q.x-m.x,q.z-m.z)<hypot(a.x-m.x,a.z-m.z)?q:a):null
   let X=o.x,Z=o.z+(m.us?-1:1)*on.f*.62,arc=0
   if(m.us&&now-on.t0<m.jump){m.p.group.visible=false;continue}
   if(m.us&&!m.over){
    // Off the rail with one hand on a line, and down among them.
    const k=min(1,(now-on.t0-m.jump)/.95),q=ease(k);arc=1.25*sin(PI*k)*(1-k*.3);X=on.side*(form(e?.hull||on.plan.hull).beam+.9)*(1-q)+o.x*q;Z=(on.way.z+(m.i-on.ours/2)*.7)*(1-q)+(o.z-on.f*.62)*q
    m.x=X;m.z=Z;if(k>=1){m.over=true;g.sound?.emit?.('thud',{at:m.p.group.position,v:.5})}
   }else if(!engaged){
    // Between orders each side does what it has made up its mind to do.
    if(m.us)Z-=on.f*(.35+.2*(m.i%2))
    else if(stance===0){X=o.x*.8+.12*sin(m.i*9);Z=on.pairs[0].z+on.f*(1.9+.35*(m.i%2))}
    else{Z+=on.f*(1.1+.5*(m.i%3));X+=.3*sin(t*.9+m.i*2)}
   }
   const dx=X-m.x,dz=Z-m.z,d=hypot(dx,dz),speed=min(d*6,engaged?3.1:1.9),step=arc||d<.03?0:min(d,speed*dt)
   if(step){m.x+=dx/d*step;m.z+=dz/d*step}
   m.walk+=((step?min(1,speed*.34):0)-m.walk)*(1-exp(-dt*10))
   const y=on.plan.standing(m.x,m.z,m.y+.3,.05)?.[0]??m.y;m.y+=(y-m.y)*(1-exp(-dt*18))
   // Look at whoever is nearest; and the ones who dither, anywhere else.
   const face=foe?atan2(-(foe.x-m.x),-(foe.z-m.z)):on.f>0===m.us?PI:0,want=!m.us&&stance===2&&!engaged&&!going?face+1.5*sin(t*.8+m.i*2.4):face
   m.a+=wrap(want-m.a)*(1-exp(-dt*8))
   const a=m.act,close=foe&&hypot(foe.x-m.x,foe.z-m.z)<1.7;a.target=1
   if(a.wind&&now>=a.wind){a.wind=0;a.swung=now;m.beat=.5+.8*Math.random();if(close){const lucky=Math.random()<.6;foe.act.guardTill=now+.35;g.sound?.emit?.(lucky?'clash':'parry',{at:m.p.group.position,v:.55});if(!lucky)foe.act.stun=now+.3}}
   else if(m.over||!m.us){if(engaged&&close&&!a.wind&&(m.beat-=dt)<0){a.duration=.62;a.wind=now+.62;a.move=['cut','crush','cut'][m.i%3]}}
   if(!m.us&&stance===1&&!engaged)a.guard=false
   const p=m.p,bowing=!m.us&&theirs[m.i%5][0]==='outrider'&&stance===1&&live&&!engaged
   if(bowing){a.move='arrow';a.wind=now+.4;a.duration=1}
   p.group.visible=true;at.set(m.x,m.y+arc,m.z);root.localToWorld(at);p.group.position.copy(at);p.group.rotation.set(0,root.rotation.y+m.a,0)
   p.update(t,m.walk*.8,0,!a.wind&&(now<(a.guardTill||0)||m.us&&stance===1&&!engaged&&!going),a,now)
  }
 }
 // Seen from outboard of her, over her own rail, with your ship behind them.
 const eye=new T.Vector3(),look=new T.Vector3(),turn=new T.Quaternion(),M=new T.Matrix4(),Y=new T.Vector3(0,1,0);let k=0
 function pose(camera,root,dt){
  k+=((on&&!on.over&&root?1:0)-k)*(1-exp(-dt*(on?2.4:3.4)));if(k<.004||!root||!on&&!eye.lengthSq())return
  if(on){
   const n=on.pairs.length||1,x=on.pairs.reduce((a,o)=>a+o.x,0)/n,z=on.pairs.reduce((a,o)=>a+o.z,0)/n,b=form(on.plan.hull).beam,wide=camera.aspect<1.4?1.5:1
   eye.set(x*.4-on.side*(b+3.1*wide),on.way.y+4.1,z+on.f*(1.9+.5*sin(g.clock*.13)));look.set(x*.6,on.way.y-.35,z+on.f*.35)
   root.localToWorld(eye);root.localToWorld(look);turn.setFromRotationMatrix(M.lookAt(eye,look,Y))
  }
  camera.position.lerp(eye,ease(k));camera.quaternion.slerp(turn,ease(k))
 }
 return {update,clear,pose,get on(){return !!on},state:()=>on&&{ours:on.men.filter(m=>m.us&&!m.down).length,foes:on.men.filter(m=>!m.us&&!m.down).length,pairs:on.pairs.length}}
}
