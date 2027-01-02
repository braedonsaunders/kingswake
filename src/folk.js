import {WALTZ_SPAN,WALTZ_BEAT,waltzRise} from '../shared/waltz.js'
import {reactFigure} from './reactFigure.js'
import {normalViewGeometry,positionView,positionLocal,varying,vec3,mix,smoothstep,diffuseColor,uniform} from 'three/tsl'
import {inputs} from './webgpu/water.js'
import {absent,child,reactionAt} from '../shared/citizens.js'
import {isNight} from '../shared/talk.js'
import {hasRound,siteFolkAt,ringAt} from '../shared/siteRounds.js'
import * as T from 'three'
import {makePerson} from './people.js'
import {outdoors,dyed,present} from './figures.js'
import {single,has} from './props.js'
import {enrol} from './crowd.js'
import {slate} from './handy.js'
import {put,errand,acts,bellowsWidth} from './errands.js'
import {given} from './throng.js'
import {attend,partsOf,chooseGesture,gestures} from './greetings.js'
import {likeness} from './visages.js'
const {sin,cos,PI,atan2,hypot,min,max,exp,sqrt}=Math,spot=new T.Vector3(),turned=new T.Quaternion()
const women=new Set(['captain','goodwife','crone','deckhand','maid','abbess'])
const walkParam=v=>v>.04?min(1.35,(-4.65+sqrt(21.6225+104.72*v))/10.2):0

// The timetable describes particular jobs as well as poses. Choose
// once per change of task, never while the person is en route.
function task(act,pose){
 if(!act||pose==='chat'||pose==='sit'||pose==='sup')return pose
 if(/\b(nets?|gillnets?|mesh|floats)\b/i.test(act))return 'net'
 if(/^smokes?( a pipe| pipe)?$/i.test(act))return 'smoke'
 if(/^pours?|serves? (beer|tea|drink)/i.test(act))return 'pour'
 if(/^waves? (to|at)|^greets?/i.test(act))return 'wave'
 if(pose&&pose!=='stand')return pose
 if(/check|inspect|test|weigh|count|measure|tall(y|ies)/i.test(act))return 'tally'
 if(/stack|haul|load|lift|unpack|carr(y|ies)/i.test(act))return 'bear'
 if(/oil|polish|grease|file|carve|fit|tie|coil|trim|shape|paint|repair/i.test(act))return 'mend'
 if(/write|sketch|note|stud(y|ies)|book|list|plan/i.test(act))return 'read'
 if(/chat|talk|argue|tell|sell|discuss|call/i.test(act))return 'chat'
 if(/look|watch|wait|rest|survey|listen/i.test(act))return 'gaze'
 if(/stoke|fire|light|warm/i.test(act))return 'warm'
 return 'tend'
}
const needed={net:'netting',pour:'pitcher',smoke:'pipe',bear:'crate',read:'books'}
// The motor keeper also goes to the counter. Leave the hammer at the bench.
const stationTool={hammer:'hammer',dig:'spade',hoe:'hoe',sweep:'broom',saw:'saw',caulk:'mallet',read:'books'}
function atWork(q,near){
 const o=q.o
 if(q.task!==o.act||q.pose!==o.pose){
  q.task=o.act;q.pose=o.pose;q.job=o.tool&&o.pose?o.pose:task(o.act,o.pose)
 }
 const station=q.job==='tend'?o.bench:stationTool[q.job]
 const tool=near&&!o.tool&&(q.rounds?station:o.act&&needed[q.job])
 if(q.rounds)q.free=tool||o.tool?0:o.holds?.length?1:2
 if(tool!==q.extra){
  if(q.heldTool)q.heldTool.visible=false
  if(q.iron)q.iron.visible=tool==='mallet'
  else if(tool==='mallet')q.iron=given(q.group,'caulker')
  q.extra=tool
  if(tool){
   const items=q.items??=new Map()
   q.heldTool=items.get(tool)||given(q.group,tool)
   if(q.heldTool){items.set(tool,q.heldTool);q.heldTool.visible=true}
   else q.extra=null
  }
 }
 return q.job
}

const young=new Set(['lad','cub','lass'])

let own
// Somebody who is only partly here. The edges hold longest and the feet not at all.
export function shade(from,u){
 const m=from.userData.remake()
 // Bind the same typed colour and fade as the buildings around the teller.
 const vision=u&&inputs(u,'tint k power')
 Object.assign(m,{transparent:true,opacity:.9,name:'Shade'})
 const rim=normalViewGeometry.dot(positionView.normalize()).abs().oneMinus()
 // Borrowed Step has the same outline as a shade. Its core absorbs light.
 const shadow=uniform(0).onObjectUpdate(({material})=>material.userData.borrowed?1:0)
 m.kw={...m.kw,key:u?'vision':'shade',
  cut:({alpha})=>{
   const a=alpha.mul(rim.mul(.7).add(.42),smoothstep(.02,.75,varying(positionLocal.y)))
   return u?a.mul(smoothstep(.3,.9,vision.k)):
    mix(a,alpha.mul(rim.pow2().mul(-.66).add(.97),smoothstep(-.06,.32,varying(positionLocal.y))),shadow)
  },
  output:({colour})=>{
   const c=colour.dot(vec3(.33)).mul(vec3(.62,.85,1.12)).add(vec3(.05,.12,.2).mul(diffuseColor.rgb,3))
   const light=c.mul(rim.mul(rim,2.6).add(.9)).add(vec3(.03,.08,.15))
   return u?diffuseColor.rgb.mul(.65).add(vision.tint.mul(.14,rim.add(.8)),light.mul(.48)).mul(vision.power,1.45):
    mix(light,vec3(.003,.003,.007).add(vec3(.042,.064,.084).mul(rim.pow(4))),shadow)
  }}
 m.userData.own=true
 return m
}
// People who live at the landmarks and along the roads. Those with rounds walk
// their daily path by lake time; fixed actors keep to their spot and habit.
// a faces along the plan's own angles. pose: stand, sit, lute, fiddle, drum,
// sing, dance, clap, lean, tend, sleep.
// The dress somebody of that name would be wearing, for a second body of them.
export const dressAs=(group,as,who)=>outdoors(group,as,likeness(who,as),who)
export function makeFolk(kit,list){
 const all=list.map((o,i)=>{
  const as=present(o.as,women.has(o.as)),{group,update,grasp,speak}=makePerson(o.kind||'settler',as,false,o.carries)
  let seed=31
  for(const c of String(kit.site.id)+o.id)seed=Math.imul(seed,31)+c.charCodeAt(0)>>>0
  const scale=o.size||(women.has(o.as)?.95:1)*(o.person?.day?.length?.939+(seed%123)*.001:1)
  const rounds=!o.fixed&&!o.ghost&&o.boat===undefined&&hasRound(kit.site,o.id)
  kit.root.add(group)
  group.visible=false;group.matrixWorldAutoUpdate=false;group.children[0].castShadow=false
  group.position.set(o.x,o.y||0,o.z);group.rotation.y=(o.a||0)+PI;group.name=o.name||o.as
  group.scale.setScalar(scale)
  const body=group.children[0],bone=n=>group.getObjectByName(n)
  // Only the outside of a ghost shows: his far side is put behind his near one.
  let veil=null,hat=null
  if(o.ghost){
   body.material=shade(dyed(as,likeness(o.name||kit.site.id+'.'+o.id,as,o.dye,o.family,o.people||kit.site.people)),o.ghost.k&&o.ghost);body.renderOrder=3
   veil=new T.SkinnedMesh(body.geometry,own??=new T.MeshBasicMaterial({name:'Veil',colorWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}))
   veil.renderOrder=2;veil.bind(body.skeleton,body.bindMatrix);veil.boundingSphere=body.boundingSphere;group.add(veil)
  }else {
   const who=o.name||kit.site.id+'.'+o.id
   hat=outdoors(group,as,young.has(as)?o.dye??null:{...likeness(who,as,o.dye,o.family,o.people||kit.site.people),singed:o.singed},who)
  }
  const b={hips:bone('hips'),chest:bone('chest'),head:bone('head'),armR:bone('arm-1'),elbR:bone('elbow-1'),handR:bone('hand-1'),armL:bone('arm1'),elbL:bone('elbow1'),handL:bone('hand1'),legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>bone(n+f)))}
  for(const [side,name,x=0,y=-.1,z=0,a=0,pitch=0,roll=0,s=1] of o.holds||[]){
   const m=typeof name==='string'?has(name)&&single(name):name
   if(!m)continue
   m.position.set(x,y,z);m.rotation.set(pitch,a,roll,'YXZ');m.scale.setScalar(s);(side<0?b.handR:b.handL).add(m)
  }
  if(o.wears){const m=o.wears;b.chest.add(m)}
  if(o.tool)given(group,o.tool)
  if(o.tool==='fiddle')given(group,'fiddlebow')
  if(o.paddle)group.add(o.paddle)
  if(o.slate){b.slate=slate(o.slate);b.slate.rotation.set(-.52,PI,0);b.chest.add(b.slate)}
  const inside=String(kit.site.id).startsWith('great-')
  const q={o,inside,veil,hat,person:{id:1+seed%211,paces:!!(rounds||o.walk)},key:kit.site.id+'.'+o.id,rounds,scale,yaw:(o.a||0)+PI,called:0,still:!rounds&&!!o.pose,speak,group,update,grasp,body,b,last:-1,ghost:o.ghost,hit:-9,voice:(women.has(o.as)?3:0)+i%3,at(){const p=kit.toWorld(group.position.x,group.position.z);group.getWorldPosition(spot);p.y=spot.y;return p},
   strike(t,wound){q.hit=t;q.wound=wound},
   // Whoever has an instrument, or an oar, or a sleep to finish, only nods.
   free:rounds?(o.holds?.length?1:2):!o.pose||o.pose==='stand'?2:['sit','lean','clap','sing','dance'].includes(o.pose)&&!o.holds?.length?1:0,
   hail(secs,at,{gesture,smile=.6,manner,off}={}){if(o.ghost)return;if(!gestures[gesture]||gestures[gesture][1]>q.free)gesture=chooseGesture(manner,q.free,undefined,undefined,off);q.regard={secs,smile,k:q.regard?.k||0,side:i%2?1:-1,gesture}}}
  group.shotId=o.ghost||child(o)?false:q.key
  q.leave=enrol(q)
  return q
 })
 let maxFar=0,anyShown=false
 for(const o of list)maxFar=max(maxFar,(o.far||95)+max(hypot(o.x||0,o.z||0),kit.site?.r||0))
 return {all,
  update({t,g,camera,night}){
   const eye=g.parley?.busy?g.parley.eyes:camera.position
   if(!anyShown&&kit.site?.x!=null&&hypot(kit.site.x-eye.x,kit.site.z-eye.z)>maxFar+25)return
   anyShown=false
   const time=g.w?.time??t,w=g.w&&g.w.time!=null?g.w:{time}
   for(const [i,q] of all.entries()){
    const {o,group,b}=q,on=!o.when||o.when(g,['music','camp','haven'].includes(kit.site.id)?+isNight(time):night)
    if(on&&o.ring){
     Object.assign(o,ringAt(o,time,kit.ground))
     group.position.set(o.x,o.y,o.z)
    }
    if(on&&q.rounds){
     const at=siteFolkAt(kit.site,o,w,kit.ground)
     o.x=at.x;o.z=at.z;o.y=at.y;o.a=at.a;o.speed=at.speed;o.pose=at.pose;o.sits=at.sits;o.turns=at.turns
     group.position.set(o.x,o.y||0,o.z)
    }
    const wx=eye.x,wz=eye.z
    const p=kit.toWorld(o.x,o.z),d=hypot(p.x-wx,p.z-wz)
    group.visible=on&&d<max(90,o.far||95)&&(!g.w||!absent(g.w,q.key))
    if(!group.visible){group.matrixWorldAutoUpdate=false;q.last=-1;continue}
    if(!o.ghost&&d<24&&g.population){
     const at=q.at()
     g.population.track(q.key,o,group,at.x,at.y,at.z,group.rotation.y+(kit.site.yaw||0),o.pose)
    }
    anyShown=true
    q.body.castShadow=d<30&&!o.ghost;if(q.veil)q.veil.geometry=q.body.geometry
    if(d>30&&q.last>=0&&t-q.last<.05){group.matrixWorldAutoUpdate=false;continue}
    group.matrixWorldAutoUpdate=true
    const fresh=q.last<0,dt=fresh?0:min(.15,max(0,t-q.last))
    q.last=t
    if(q.rounds&&g.talking===q.key&&g.mode==='dialog'&&!(q.called>time)){
     g.report?.('justice',{op:'greet',key:q.key});q.called=time+3.5
    }
    q.hat?.update(q.inside||o.indoors||o.sits||o.pose==='sit'||o.pose==='sup'||o.pose==='sleep',g.weather?.rain)
    const wound=g.w?.province?.casualties?.[q.key]?.wound
    const pose=atWork(q,d<34),k=time+(pose==='chat'?0:q.person.id*.37)
    const want=(o.a||0)+PI
    if(q.rounds||o.walk){
     if(fresh||!dt)q.yaw=want
     else{const dy=atan2(sin(want-q.yaw),cos(want-q.yaw));q.yaw+=dy*(1-exp(-dt*(o.speed>.05?9:7)))}
     group.rotation.y=q.yaw
    }else group.rotation.y=want
    const pace=q.rounds?walkParam((o.speed||0)/q.scale):(o.speed||0)
    q.update(time+q.person.id*.37,pace,0,false,o.actor||q.person,t)
    if(wound){
     q.hit=t-(time-wound.time);q.wound=wound
     if(o.speed&&wound.part==='leg'&&time-wound.time<9)b.hips.position.y-=.08*max(0,sin((time-wound.time)*6))
    }
    const reaction=!o.ghost&&reactionAt(w,q.key)
    if(reaction){
     group.rotation.y=reaction.a-(kit.site.yaw||0)
     reactFigure(q,reaction);flinch(q,t);continue
    }
    const talk=pose==='chat'||g.w?.province?.justice?.stops?.[q.key]?.until>time
    q.talk=talk
    if(!pose){
     if(!(o.speed>.05)){
      const say=talk?1:0,w=(.5+.5*cos(t*(talk?2.8:1.2)+i*2))**4
      b.head.rotation.x+=say*.06*sin(4*t+i);b.armR.rotation.x+=say*(.35+.4*w);b.elbR.rotation.x+=say*(.5+.4*w);b.armR.rotation.z-=say*.25*w
     }
     mind(q,t,eye,g.parley);flinch(q,t);continue
    }
    if(poses[pose]&&pose!=='tend')poses[pose](b,k,q,o)
    else if(acts[pose])(q.work??=errand(group)).do(pose,1,k,{since:k,loaded:!!o.tool,first:!!o.first})
    if(o.bench&&q.extra===o.bench)q.grasp(-1,.88)
    else if((o.tool||q.extra)&&pose!=='lute'&&pose!=='fiddle'&&pose!=='accordion')q.grasp(1,pose==='bear'?.48:.85)
    if(pose==='net'||pose==='bear')q.grasp(-1,.44)
    if(q.extra==='mallet')q.grasp(-1,.88)
    mind(q,t,eye,g.parley);flinch(q,t)
   }
  },
  dispose(){for(const q of all){q.leave?.();if(q.b.slate)q.b.slate.traverse(m=>{m.geometry?.dispose();for(const w of m.userData.own||[])w.dispose()});q.hat?.release();q.body.skeleton.dispose();if(q.body.material.userData.own)q.body.material.dispose()}}
 }
}
const mind=(q,t,eye,parley)=>{
 parley?.regard?.(q.group,q.b.head)
 const dt=min(.1,max(0,t-(q.minded??t)));q.minded=t;if(!q.regard)return
 const p=q.at(),yaw=q.group.getWorldQuaternion(turned);if(!attend(q.parts??=partsOf(q.group),q.regard,dt,eye.x-p.x,eye.y-p.y-1.56,eye.z-p.z,atan2(2*(yaw.w*yaw.y+yaw.x*yaw.z),1-2*(yaw.y*yaw.y+yaw.x*yaw.x))))q.regard=null
}
const flinch=({b,hit,wound},t)=>{
 const s=t-hit;if(wound?.ball||s<0||s>1.3)return
 const j=sin(PI*min(1,s/.4)),h=s<.3?s/.3:s>.85?max(0,(1.3-s)/.45):1
 const side=wound?.side||1
 if(wound?.part==='leg')b.hips.position.y-=.2*j
 if(wound?.part==='arm')b.armR.rotation.z+=.8*j*side
 if(wound?.part==='head')b.head.rotation.y+=.64*j*side
 b.chest.rotation.x+=.32*j-.28*h;b.chest.rotation.y+=.45*j*side;b.head.rotation.x+=.25*j-.2*h;b.head.rotation.z+=.25*j
 b.armR.rotation.x+=(2-b.armR.rotation.x)*h;b.elbR.rotation.x+=(2.1-b.elbR.rotation.x)*h
}
const seat=(b,h=.5)=>{
 b.hips.position.y=h+.1
 for(const [thigh,calf,foot] of b.legs){thigh.rotation.x=1.42;calf.rotation.x=-1.42;foot.rotation.x=.03}
}
const paddleAxis=new T.Vector3(),paddleAt=new T.Vector3(),paddleTop=new T.Vector3(),paddleUp=new T.Vector3(0,1,0)
export const poses={
 sit(b,t,q,o){seat(b,o?.sits||.5);b.armL.rotation.x=.42;b.armR.rotation.x=.4;b.elbL.rotation.x=.85;b.elbR.rotation.x=.9;b.head.rotation.y=.3*sin(t*.31);b.chest.rotation.x=-.06},
 lute(b,t,q,o){
  if(o.sits)seat(b,o.sits)
  const work=q.work??=errand(q.group)
  work.do('lute',1,t)
  q.grasp(-1,.8);q.grasp(1,.42)
 },
 fiddle(b,t,q,o){
  if(o.sits)seat(b,o.sits)
  const work=q.work??=errand(q.group)
  work.do('fiddle',1,t)
  q.grasp(-1,.76);q.grasp(1,.88)
 },
 accordion(b,t,q,o){
  if(o.sits)seat(b,o.sits)
  const work=q.work??=errand(q.group)
  work.do('accordion',1,t)
  const bellows=q.tools?.get('accordion')?.children[0]
  if(bellows)bellows.scale.x=bellowsWidth(t)
  q.grasp(-1,.42);q.grasp(1,.34)
 },
 drum(b,t,q,o){
  if(o.sits)seat(b)
  const l=max(0,sin(t*7.6)),r=max(0,sin(t*7.6+PI))
  b.armL.rotation.x=.62+.12*l;b.elbL.rotation.x=.75+.5*l;b.armR.rotation.x=.62+.12*r;b.elbR.rotation.x=.75+.5*r
  q.grasp(-1,.8);q.grasp(1,.8);b.head.rotation.x=.1+.1*sin(t*7.6)
 },
 sing(b,t){acts.sing({R:{a:b.armR,e:b.elbR},L:{a:b.armL,e:b.elbL},head:b.head,chest:b.chest},t)},
 dance(b,t,q){
  acts.dance(b,t)
  q.grasp(-1,.35);q.grasp(1,.37)
 },
 bail(b,t,q,o){
  seat(b,o?.sits||.44)
  const bail=o?.bailing||0,stroke=sin(t*4.2)
  if(bail>0){
   const dip=sin(bail*PI),fling=max(0,sin((bail-.45)*PI/.55))
   b.chest.rotation.set(-.34*dip+.14*fling,-.22*dip+.26*fling,-.14*fling)
   b.head.rotation.set(-.18*dip+.1*fling,-.18*dip+.22*fling,0)
   b.armR.rotation.set(.55+.95*fling,.15,-.22-.85*fling)
   b.elbR.rotation.set(1.2-.55*fling,-.15,0)
   b.armL.rotation.set(.75,0,.35);b.elbL.rotation.set(.95,0,0)
   q?.grasp?.(-1,.9);q?.grasp?.(1,.75)
  }else{
   b.chest.rotation.set(-.18+.22*stroke,0,.06*sin(t*3.8))
   b.head.rotation.set(.05-.08*stroke,.06*sin(t*1.9),0)
   b.armL.rotation.set(.85+.38*stroke,.12,.38);b.elbL.rotation.set(.82-.28*stroke,0,0)
   b.armR.rotation.set(.85+.38*stroke,-.12,-.38);b.elbR.rotation.set(.82-.28*stroke,0,0)
   q?.grasp?.(-1,.85);q?.grasp?.(1,.85)
  }
 },
 // Closed waltz hold at 0.75 m: leader's left and follower's right hand joined
 // at shoulder height to the side, closed-side hand on the partner's upper arm
 // or shoulder blade, elbows bent, feet stepping in three with rise and fall.
 waltz(b,t,q,o){
  const role=o?.role?1:0,wt=o?.time??q?.time??t,scale=o?.scale||q?.scale||1,inv=1/scale
  const w3=((wt*WALTZ_BEAT)%3+3)%3,m6=((wt*WALTZ_BEAT)%6+6)%6
  const rise=waltzRise(wt),sway=sin(PI*m6/3),dir=(m6<3?1:-1)*(role?-1:1)
  const step1=sin(PI*min(1,w3))*.28*dir,step2=sin(PI*max(0,min(1,w3-1)))*.11*dir,knee=.13*(1-rise)
  b.hips.position.y-=.028*(1-rise)
  b.hips.rotation.set(0,.06*sway*(role?-1:1),0)
  b.chest.rotation.set(-.06,0,.045*sway*(role?-1:1))
  b.head.rotation.set(.02,role?.09:-.09,-.025*sway*(role?-1:1))
  // 1-2-3 box step: stride on beat 1, gather through beat 2, close high on beat 3.
  const [[tr,cr,fr],[tl,cl,fl]]=b.legs
  tr.rotation.set(step1+knee,0,-step2);cr.rotation.x=-max(0,step1*.65)-knee*1.4;fr.rotation.x=-.09*rise
  tl.rotation.set(-step1+knee,0,step2);cl.rotation.x=-max(0,-step1*.65)-knee*1.4;fl.rotation.x=-.09*rise
  const at=(x,y,z)=>[x*inv,y*inv,z*inv],jy=1.38+.02*rise,D=WALTZ_SPAN
  if(!role){
   // Leader (role 0): left hand (armR, s=-1) joins partner's right hand; right hand (armL, s=1) on partner's left upper arm / shoulder blade.
   put({a:b.armR,e:b.elbR,h:b.handR},-1,at(-.35,jy,-D/2),{on:null,way:[-.18,.68,-.71],palm:[.15,.35,-.92],elbow:[-.75,-.85,.15]})
   put({a:b.armL,e:b.elbL,h:b.handL},1,at(.21,1.28+.015*rise,-D+.16),{on:null,way:[-.35,.08,-.93],palm:[-.88,.05,-.48],elbow:[.88,-.65,.12]})
   q?.grasp?.(-1,.52);q?.grasp?.(1,.28)
  }else{
   // Follower (role 1): right hand (armL, s=1) joins partner's left hand; left hand (armR, s=-1) rests on partner's right upper arm / shoulder.
   put({a:b.armL,e:b.elbL,h:b.handL},1,at(.35,jy,-D/2),{on:null,way:[.18,.62,-.76],palm:[-.15,-.35,-.92],elbow:[.75,-.85,.15]})
   put({a:b.armR,e:b.elbR,h:b.handR},-1,at(-.22,1.35+.015*rise,-D+.18),{on:null,way:[.22,-.12,-.97],palm:[.2,-.88,-.42],elbow:[-.85,-.65,.15]})
   q?.grasp?.(1,.52);q?.grasp?.(-1,.28)
  }
 },
 witness(b,t,q,o){
  const role=o?.role?1:0,s=sin(t*2.2)
  if(!role){
   b.chest.rotation.set(-.12,0,0);b.head.rotation.set(-.08+.05*s,0,0)
   b.armR.rotation.set(.96+.06*s,.12,-.12);b.elbR.rotation.set(.48,-.22,0);b.handR.rotation.set(.14,0,0)
   b.armL.rotation.set(.16,0,.08);b.elbL.rotation.set(.25,0,0)
   q?.grasp?.(-1,.35);q?.grasp?.(1,.12)
  }else{
   b.chest.rotation.set(.02,0,0);b.head.rotation.set(.04+.04*s,.08*sin(t*1.1),0)
   b.armR.rotation.set(1.48+.05*s,0,-.26);b.elbR.rotation.set(1.22,-.12,0);b.handR.rotation.set(-.14,0,0)
   b.armL.rotation.set(.24,0,.18);b.elbL.rotation.set(.52,0,0)
   q?.grasp?.(-1,.05);q?.grasp?.(1,.2)
  }
 },
 bail(b,t,q,o){
  seat(b,o?.sits||.44)
  const bail=o?.bailing||0,stroke=sin(t*4.2)
  if(bail>0){
   const dip=sin(bail*PI),fling=max(0,sin((bail-.45)*PI/.55))
   b.chest.rotation.set(-.34*dip+.14*fling,-.22*dip+.26*fling,-.14*fling)
   b.head.rotation.set(-.18*dip+.1*fling,-.18*dip+.22*fling,0)
   b.armR.rotation.set(.55+.95*fling,.15,-.22-.85*fling)
   b.elbR.rotation.set(1.2-.55*fling,-.15,0)
   b.armL.rotation.set(.75,0,.35);b.elbL.rotation.set(.95,0,0)
   q?.grasp?.(-1,.9);q?.grasp?.(1,.75)
  }else{
   b.chest.rotation.set(-.18+.22*stroke,0,.06*sin(t*3.8))
   b.head.rotation.set(.05-.08*stroke,.06*sin(t*1.9),0)
   b.armL.rotation.set(.85+.38*stroke,.12,.38);b.elbL.rotation.set(.82-.28*stroke,0,0)
   b.armR.rotation.set(.85+.38*stroke,-.12,-.38);b.elbR.rotation.set(.82-.28*stroke,0,0)
   q?.grasp?.(-1,.85);q?.grasp?.(1,.85)
  }
 },
 duet(b,t,q,o){
  const role=o?.role?1:0,beat=sin(t*3.2+(role?PI/2:0)),tap=max(0,beat)
  b.chest.rotation.set(-.1+.05*tap,role?-.12:.12,.04*sin(t*1.6))
  b.head.rotation.set(-.05+.07*tap,(role?-.18:.18)+.08*sin(t*1.4),0)
  b.armR.rotation.set(.92+.34*tap,.08,-.14);b.elbR.rotation.set(.86-.32*tap,-.1,0)
  b.armL.rotation.set(.82+.24*max(0,-beat),-.08,.14);b.elbL.rotation.set(.8-.22*max(0,-beat),.1,0)
  q?.grasp?.(-1,.2);q?.grasp?.(1,.2)
 },
 signal(b,t,q,o){
  const role=o?.role?1:0,s=sin(t*2.6)
  if(!role){
   const pull=max(0,sin(t*2.4))
   b.chest.rotation.set(.06-.08*pull,0,0);b.head.rotation.set(.22,.12*sin(t*1.1),0)
   b.armR.rotation.set(1.75+.35*pull,0,-.22);b.elbR.rotation.set(1.05-.42*pull,-.1,0)
   b.armL.rotation.set(.45,.08,.15);b.elbL.rotation.set(.75,0,0)
   q?.grasp?.(-1,.75);q?.grasp?.(1,.25)
  }else{
   const ring=max(0,sin(t*1.8-1.4))
   b.chest.rotation.set(.04-.12*ring,0,0);b.head.rotation.set(.18+.06*s,.14*sin(t*.9),0)
   b.armL.rotation.set(1.55,.22,.28);b.elbL.rotation.set(1.55,.28,0)
   b.armR.rotation.set(.75+1.05*ring,0,-.24);b.elbR.rotation.set(.95-.35*ring,-.1,0)
   q?.grasp?.(-1,.65);q?.grasp?.(1,.2)
  }
 },
 // Pumping the High Trestle tread cart opposite a partner: both hands locked onto
 // the rocking wooden crossbar via IK, flexing knees and leaning into each stroke.
 treadCart(b,t,q,o){
  const role=o?.role?1:0,beam=o?.beam??0,brake=o?.brake?1:0,scale=o?.scale||q?.scale||1,inv=1/scale
  const side=role?-1:1
  const barY=1.12+side*.66*sin(beam)
  const barFwd=1.02-.66*cos(beam)
  const crouch=max(0,(1.12-barY)/.36)
  b.hips.position.y-=.09*crouch
  b.hips.rotation.set(.12*crouch,0,0)
  b.chest.rotation.set(-.18-.28*crouch,0,0)
  b.head.rotation.set(.14+.18*crouch,0,0)
  const [[tr,cr,fr],[tl,cl,fl]]=b.legs
  tr.rotation.set(.28*crouch-.06,0,-.05);cr.rotation.x=-.46*crouch;fr.rotation.x=.14*crouch
  tl.rotation.set(.28*crouch+.06,0,.05);cl.rotation.x=-.46*crouch;fl.rotation.x=.14*crouch
  const at=(x,y,z)=>[x*inv,y*inv,z*inv]
  const gy=barY,gz=-barFwd
  put({a:b.armR,e:b.elbR,h:b.handR},-1,at(-.26,gy,gz),{on:null,way:[0,-.25,-.96],palm:[0,-1,0],elbow:[-.65,-.65,.38]})
  if(brake&&!role){
   put({a:b.armL,e:b.elbL,h:b.handL},1,at(.42,1.02,-.32),{on:null,way:[.25,-.2,-.94],palm:[-.85,-.4,0],elbow:[.75,-.55,.35]})
  }else{
   put({a:b.armL,e:b.elbL,h:b.handL},1,at(.26,gy,gz),{on:null,way:[0,-.25,-.96],palm:[0,-1,0],elbow:[.65,-.65,.38]})
  }
  q?.grasp?.(-1,.92);q?.grasp?.(1,.92)
 },
 // Pulling a two-handled crosscut saw across the Fallen Pine: both hands
 // locked onto the upright beechwood handle via IK, flexing smoothly as the kerf deepens.
 saw(b,t,q,o){
  if(o.tool==='saw'||q.rounds){
   const work=q.work??=errand(q.group)
   work.do('saw',1,t)
   q.grasp(-1,.08)
   return
  }
  const role=o?.role?1:0,sawX=o?.sawX??0,cut=o?.cut??0,scale=o?.scale||q?.scale||1,inv=1/scale
  const handleY=1.18-cut*.82
  const sawyerX=(role?1.32:-1.32)+sawX*.5,handleX=(role?1.02:-1.02)+sawX
  const reach=max(.18,min(.48,Math.abs(handleX-sawyerX)))
  const lean=max(0,(reach-.38)*.72)+max(0,(1.05-handleY)*.55)
  const crouch=max(0,(1.08-handleY)/.55)
  b.hips.position.y-=.12*crouch
  b.hips.rotation.set(.16*crouch,role?.14:-.14,0)
  b.chest.rotation.set(-.18-.38*lean,role?-.12:.12,0)
  b.head.rotation.set(.12+.22*lean,0,0)
  const [[tr,cr,fr],[tl,cl,fl]]=b.legs
  tr.rotation.set(.34*crouch+.14,0,-.06);cr.rotation.x=-.52*crouch-.12;fr.rotation.x=.14*crouch
  tl.rotation.set(.34*crouch-.16,0,.06);cl.rotation.x=-.44*crouch-.08;fl.rotation.x=.12*crouch
  const at=(x,y,z)=>[x*inv,y*inv,z*inv]
  const hy=max(.42,handleY)
  put({a:b.armR,e:b.elbR,h:b.handR},-1,at(-.04,hy+.05,-reach),{on:null,way:[.22,0,-.96],palm:[1,0,0],elbow:[-.65,-.45,.38]})
  put({a:b.armL,e:b.elbL,h:b.handL},1,at(.04,hy-.05,-reach),{on:null,way:[-.22,0,-.96],palm:[-1,0,0],elbow:[.65,-.45,.38]})
  q?.grasp?.(-1,.95);q?.grasp?.(1,.95)
 },
 // Sitting on one of the facing iron tractor-saddles of the Veuve tandem pedal butter-churn:
 // legs cycling in alternating crank rhythm, torso leaning slightly forward, hands gripping the handlebars.
 churn(b,t,q,o){
  const crank=o?.crank??0,scale=o?.scale||q?.scale||1,inv=1/scale
  const s=sin(crank),c=cos(crank)
  b.hips.position.y=.48+.015*Math.abs(s)
  b.hips.rotation.set(.10,0,.04*s)
  b.chest.rotation.set(-.22-.04*Math.abs(s),-.05*s,-.04*s)
  b.head.rotation.set(.14,0,0)
  const [[tr,cr,fr],[tl,cl,fl]]=b.legs
  tr.rotation.set(1.18+.36*s,0,-.06);cr.rotation.x=-1.35+.38*c;fr.rotation.x=.16-.14*s
  tl.rotation.set(1.18-.36*s,0,.06);cl.rotation.x=-1.35-.38*c;fl.rotation.x=.16+.14*s
  const at=(x,y,z)=>[x*inv,y*inv,z*inv]
  put({a:b.armR,e:b.elbR,h:b.handR},-1,at(-.24,1.02,-.38),{on:null,way:[0,-.2,-.96],palm:[0,-1,0],elbow:[-.55,-.55,.35]})
  put({a:b.armL,e:b.elbL,h:b.handL},1,at(.24,1.02,-.38),{on:null,way:[0,-.2,-.96],palm:[0,-1,0],elbow:[.55,-.55,.35]})
  q?.grasp?.(-1,.92);q?.grasp?.(1,.92)
 },
 clap(b,t){const s=.5+.5*sin(t*7.6);b.armL.rotation.set(1.0,-.28*s,.05);b.armR.rotation.set(1.0,.28*s,-.05);b.elbL.rotation.set(1.05,-.5*s-.15,0);b.elbR.rotation.set(1.05,.5*s+.15,0);b.hips.position.y+=.02*s;b.head.rotation.x=.05*s},
 cheer(b,t){const s=sin(t*5);b.armR.rotation.set(1.95+.3*s,0,-.2);b.elbR.rotation.x=1.75-.75*s;b.armL.rotation.set(.3,0,.3);b.hips.position.y+=.03*Math.abs(s)},
 lean(b,t){b.chest.rotation.x=-.26;b.armL.rotation.x=.95;b.armR.rotation.x=.95;b.elbL.rotation.x=.75;b.elbR.rotation.x=.75;b.head.rotation.x=.12;b.head.rotation.y=.4*sin(t*.23)},
 tend(b,t){const s=.5-.5*cos(t*1.7);b.chest.rotation.x=-.42-.12*s;b.armR.rotation.x=.9+.3*s;b.elbR.rotation.x=.5;b.head.rotation.x=-.2},
 // Kneeling to it, one stroke to a line of the song.
 paddle(b,t,q,o){
  const f=o.side||1,s=sin(t*2.7),lift=max(0,-cos(t*2.7))
  b.hips.position.y=.42
  for(const [thigh,calf,foot] of b.legs){thigh.rotation.x=1.25;calf.rotation.x=-2.1;foot.rotation.x=.4}
  b.chest.rotation.set(-.22+.1*s,-f*.21*s,-f*.08)
  // The brigade blade points along -Y, half a metre below its T grip.
  // Use that same shaft for both wrists, on either side of the canoe.
  const shaft=paddleAxis.set(-f*.52,.83,-.48*s).normalize()
  const low=paddleAt.set(f*.445,.61+.2*lift,-.29+.28*s)
  if(o.paddle){
   o.paddle.position.copy(low)
   o.paddle.quaternion.setFromUnitVectors(paddleUp,shaft)
  }
  for(const side of [1,-1]){
   const limb=side>0?b.armL:b.armR,e=side>0?b.elbL:b.elbR,h=side>0?b.handL:b.handR
   const top=side!==f,at=top?paddleTop.copy(low).addScaledVector(shaft,.495):low
   put({a:limb,e,h},side,at.toArray(),{on:null,way:top?[0,-.7,-.7]:[-f*.7,0,-.7],thumb:top?[f,0,0]:shaft.toArray()})
  }
  q.grasp(-1,.85);q.grasp(1,.85);b.head.rotation.x=.12+.06*s
 },
 // A slate held up in front by its two sides, and lifted a little to be read.
 slate(b,t,q){b.lift=(b.lift||0)+((q.talk?1:0)-(b.lift||0))*.08;const y=-.03+.31*b.lift+.05*(.5+.5*sin(t*.9))**6;b.slate.position.set(0,y,-.3);for(const [a,e,h,s] of [[b.armL,b.elbL,b.handL,1],[b.armR,b.elbR,b.handR,-1]])put({a,e,h},s,[s*.168,y-.03,-.3],{way:[-s*.35,.25,-1],palm:[-s,0,0]});b.head.rotation.x+=.05*sin(t*.7)},
 salute(b){b.armR.rotation.set(1.5,0,-.55);b.elbR.rotation.set(1.95,-.3,0);b.head.rotation.x=.05}
}
