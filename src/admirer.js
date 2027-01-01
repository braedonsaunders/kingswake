import {absent,reactionAt} from '../shared/citizens.js'
import {reactFigure} from './reactFigure.js'
import * as T from 'three'
import {Mason} from './portsMason.js'
import {makePerson} from './people.js'
import {dyed,present} from './figures.js'
import {single,has} from './props.js'
import {beckon} from './errands.js'
import {sign} from './backwoods.js'
import {glowball} from './beacons.js'
import {admirerAt,admirer,cries,chatter,pages,board} from '../shared/admirer.js'
import {nearbyGround} from '../shared/lakeside.js'
import {roadThreat} from '../shared/marches.js'
import {isNight} from '../shared/talk.js'
const {sin,cos,PI,abs,min,max,atan2,hypot,random}=Math
const wrap=a=>atan2(sin(a),cos(a)),ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

// Walks where you walked, a little way behind, and stands where told. Everybody
// can see everybody else's.
export function makeAdmirers(scene,chart,g,palette,{send=()=>{},modal=()=>{},resume=()=>{}}={}){
 const all=new Map(),v=new T.Vector3(),slid=new T.Vector3(),q0=new T.Quaternion()
 const cry=(e,k,o={})=>{const line=typeof k==='string'?cries[k]:k;e.voice.copy(e.group.position).y+=1.6;return g.sound?.say(line[0],{voice:admirer.name,at:e.voice,rank:3,wait:3,...o})}
 function make(p){
  const as=present(admirer.as),{group,update,grasp}=makePerson('settler',as),bone=n=>group.getObjectByName(n),body=group.children[0]
  body.material=dyed(as,admirer.dye);group.scale.setScalar(admirer.size);group.name='Admirer';scene.add(group)
  const b={hips:bone('hips'),chest:bone('chest'),head:bone('head'),armR:bone('arm-1'),elbR:bone('elbow-1'),handR:bone('hand-1'),armL:bone('arm1'),elbL:bone('elbow1'),handL:bone('hand1'),legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>bone(n+f)))}
  // The board, on its stick. The hand is at the origin.
  const placard=new T.Group(),kit={root:placard,palette},m=new Mason()
  m.tube('oak',0x8a6a48,[[0,-.62,0],[0,.72,0]],.017,7);for(const f of [-1,1])m.tube('canvas',f>0?0xd8a21e:0x9b2f25,[[.3*f,.56,-.04],[.34*f,.42,-.06],[.31*f,.26,-.05]],.012,4)
  placard.add(m.finish(palette))
  sign(kit,'HOORAY FOR\n'+board(p.name),{x:0,y:.8,z:0,w:.86,h:.5,size:.6,px:256,wood:['#ecdfc0','#d8c496'],ink:'#8d1f16',font:'800 {}px Cinzel, Georgia, serif'})
  group.add(placard)
  // A feather, for the occasion.
  const f=new Mason(),at=i=>{const t=i/16;return [.03+.12*t*t,.17+.4*t,.046*sin(PI*min(1,.14+t*.86))**.7+.001]}
  for(let i=0;i<16;i++){const [x,y,w]=at(i),[X,Y,W]=at(i+1),c=i%4?0xf0be2e:0xe2a820;f.face('canvas',c,[x,y,.02+w],[x,y,.02-w],[X,Y,.02-W],[X,Y,.02+W]);f.face('canvas',c,[x,y,.02-w],[x,y,.02+w],[X,Y,.02+W],[X,Y,.02-W])}
  f.tube('oak',0xf3e6c0,[[.03,.13,.02],[.06,.37,.02],[.15,.57,.02]],.004,5)
  // Tucked in behind the ear: it is held by its own quill.
  const quill=f.finish(palette),plume=new T.Group();quill.position.set(-.03,-.13,-.02);plume.add(quill);plume.scale.setScalar(.72);plume.position.set(.083,.232,-.02);plume.rotation.set(.75,0,-.12);b.head.add(plume)
  const lamp=new T.Group(),l=has('lantern')&&single('lantern');if(l){l.scale.setScalar(.62);l.position.y=-.34;lamp.add(l)}
  const glow=glowball(0xffb55f,.9);glow.position.y=-.2;glow.material.uniforms.power.value=.9;lamp.add(glow);lamp.visible=false;group.add(lamp)
  const e={id:p.id,name:p.name,group,update,grasp,body,b,placard,plume,lamp,voice:new T.Vector3(),x:0,y:0,z:0,yaw:0,seen:null,chat:g.clock+40,deck:[],mood:0,wave:0,state:''}
  all.set(p.id,e);return e
 }
 function drop(e){e.group.removeFromParent();e.group.traverse(o=>{o.release?.()});e.body.skeleton.dispose();e.float?.removeFromParent();all.delete(e.id)}
 const own=e=>e.id===g.p.id
 function splash(e,f){
  const out=atan2(f.x-f.fx,-(f.z-f.fz))
  if(!e.splashed){
   e.splashed=true;g.ripple?.(f.x,f.z,1);const at={x:f.x,y:0,z:f.z};if(g.walker){g.sound?.near('plunge',at,g.walker);g.sound?.near('splash',at,g.walker)}
   // What is left is the board.
   const o=e.placard.clone();o.position.set(f.x,.03,f.z);o.rotation.set(-PI/2,0,out+.4);scene.add(o);e.float=o;e.flat=g.clock
  }
 }
 function pose(e,dt,t){
  const {b}=e,run=min(1,(e.moved||0)/4.2),idle=1-min(1,run*1.6)
  // Somebody who is being talked to puts the board down and stands still for it.
  e.calm=(e.calm||0)+((g.parley?.on&&g.talking==='fan.fan'&&own(e)?1:0)-(e.calm||0))*.12
  if(t>(e.askRoof||0)){e.askRoof=t+.4;const d=g.townAt?.(),l=d?.lots.find(l=>l.room),q=l&&d.local(e.x,e.z);e.roof=!!q&&abs(q.x-l.x)<l.w/2+.4&&abs(q.z-l.z)<l.d/2+.8}
  e.fold=(e.fold||0)+((e.roof?1:0)-(e.fold||0))*.1;const flat=max(e.calm,e.fold)
  const still=1-e.calm,up=(e.cheer||0)*still
  e.update(t+e.id*3,run,0,false,{id:e.id+200},t)
  const bounce=abs(sin(t*4.6)),s=sin(t*2.3+e.id)
  if(e.flail){b.armR.rotation.set(2.6+.5*sin(t*19),0,-.8);b.armL.rotation.set(2.6-.5*sin(t*19),0,.8);b.legs[0][0].rotation.x=.7*sin(t*17);b.legs[1][0].rotation.x=-.7*sin(t*17);e.placard.visible=false;return}
  e.placard.visible=true
  if(e.admire){b.armL.rotation.set(.3,0,1.25*e.admire);b.elbL.rotation.x=.1;b.head.rotation.x=.2*e.admire;b.chest.rotation.x=.1*e.admire}
  else if(e.fear){b.armL.rotation.set(2.5,0,-.35);b.elbL.rotation.x=2.0;b.chest.rotation.x=-.3;b.head.rotation.x=-.25+.05*sin(t*21);b.hips.position.y-=.12;for(const [a,c] of b.legs){a.rotation.x+=.35;c.rotation.x-=.6}}
  else if(idle>.5){
   // Cannot stand quite still.
   const k=(e.near?1:.35)*idle*still;b.hips.position.y+=.035*k*bounce;b.head.rotation.z+=.1*k*s;b.head.rotation.x+=.08*k
   const w=max(e.wave*still,up);if(w>.01)beckon({L:{a:b.armL,e:b.elbL,h:b.handL}},t,.57*w,-.86*w,2.12*w,w)
   else{b.armL.rotation.x+=.5*k;b.elbL.rotation.x+=.9*k}
  }
  if(e.lamp.visible){b.armL.rotation.set(1.05,0,.18);b.elbL.rotation.x=.7}
  // The board goes up when there is somebody to read it.
  const high=idle*(1-flat)*(e.fear?0:1)*(.45+.55*max(e.near?1:0,up))
  b.armR.rotation.set((.75+.85*high)*(1-.8*flat)+.1*high*sin(t*4.6),0,-.12-.14*flat);b.elbR.rotation.set((1.35-.45*high)*(1-.75*flat),0,0);b.handR.rotation.set(0,0,0);e.grasp(-1,.95)
  e.group.updateMatrixWorld(true)
  b.handR.getWorldPosition(v);e.group.worldToLocal(v)
  // Under a roof it hangs head down at arm's length, held close to the board,
  // with the end of the stick going up past the elbow. Turn the wide
  // face along the thigh as it drops so it clears the knee in stride.
  const d=Math.sign(v.x);e.placard.rotation.set(-.12-.5*run*(1-high)+.06*sin(t*(3+7*run))*(1-.6*flat)-.08*flat,-1.36*d*flat,.07*s*still*(1-flat)+.09*run*sin(t*11)-2.82*flat*d,'YXZ')
  e.placard.position.copy(v).y-=.02;e.placard.position.sub(slid.set(0,.36*flat,0).applyEuler(e.placard.rotation))
  if(e.lamp.visible){b.handL.getWorldPosition(v);e.group.worldToLocal(v);e.lamp.position.copy(v);e.lamp.position.y-=.06;e.lamp.rotation.set(.1*sin(t*3),0,.1*sin(t*2.3))}
 }
 function update(dt,camera){
  const t=g.clock,players=[g.p,...(g.players||[]).filter(p=>p.id!==g.p.id)],keep=new Set(),eye=camera.position,dark=isNight(g.w.time)
  for(const p of players){
   const f=p.fan;if(!f)continue
   keep.add(p.id)
   const e=all.get(p.id)||make(p),mine=own(e),at=mine?g.walker:p.travel&&!p.flight?p.travel:null
   if(e.name!==p.name){drop(e);continue}
   if(e.state!==f.state){
    if(f.state==='dunk'){e.said=0;e.splashed=false}
    e.state=f.state
   }
   const contact=admirerAt(p,g.w.time),here=!!contact&&!absent(g.w,contact.key)
   const fear=here&&reactionAt(g.w,contact.key)
   if(here){
    if(e.seen&&mine&&f.state==='follow'){
     const ran=hypot(e.seen.x-contact.x,e.seen.z-contact.z)
     if(ran>70&&ran<900&&t-(e.ran??-1e9)>420){e.ran=t;cry(e,'round')}
    }
    e.seen=contact
    e.x=contact.x;e.y=contact.y;e.z=contact.z;e.go=-contact.angle
    e.moved=contact.walkSpeed||0;e.face=fear?-fear.a:f.state==='dunk'?e.go:undefined
    e.flail=contact.flail;e.tip=contact.tip||0;e.admire=ease((contact.admire||0)*2)
    if(contact.admire>0){
     if(!e.said&&contact.admire>.35){e.said=1;cry(e,'fall',{rank:5,wait:0})}
     e.tip=.12*ease((contact.admire-2)*2)
    }
   }else if(!contact&&f.state==='dunk'&&e.flail)splash(e,f)
   if(e.float){const k=t-e.flat;e.float.position.y=.03+.03*sin(t*1.7);e.float.rotation.x=-PI/2+.07*sin(t*1.3);if(k>admirer.wet+4){e.float.removeFromParent();e.float=null}}
   const d=hypot(e.x-eye.x,e.z-eye.z);e.group.visible=here&&d<130&&!(g.parley?.on&&g.parley.apart(e.x,e.z))
   if(!e.group.visible){e.near=false;continue}
   // Whoever is closest gets looked at.
   const who=g.walker&&hypot(g.walker.x-e.x,g.walker.z-e.z)<9?g.walker:at,gaze=e.face??(e.moved>.6?e.go:who?atan2(who.x-e.x,e.z-who.z):f.yaw||0)
   e.near=!!g.walker&&hypot(g.walker.x-e.x,g.walker.z-e.z)<7
   e.yaw+=wrap(gaze-e.yaw)*min(1,dt*(e.moved>.6?11:5))
   e.group.position.set(e.x,e.y,e.z);e.group.rotation.set(-(e.tip||0),-e.yaw,0,'YXZ')
   e.body.castShadow=d<30
   const seen=g.walker&&abs(wrap(atan2(e.x-g.walker.x,g.walker.z-e.z)-g.walker.yaw))<.5&&e.near
   e.wave+=((seen&&e.moved<.5?1:0)-e.wave)*min(1,dt*5);e.cheer=max(0,(e.cheer||0)-dt*.35)
   e.lamp.visible=dark&&!e.flail
   pose(e,dt,t)
   e.group.shotId=contact.key
   if(fear){reactFigure(e,fear);e.placard.visible=false}
   g.population?.track(contact.key,contact,e.group,e.x,e.y,e.z,-e.yaw,fear?.clip||(e.moved?'walk':'idle'))
   if(mine)mind(e,t,at,dark)
  }
  for(const e of all.values())if(!keep.has(e.id))drop(e)
 }
 // What the one behind you is thinking. There is no way of not being told.
 let before={}
 function mind(e,t,at,dark){
  const p=g.p,n=(p.sights?.length||0),now={n,cards:p.beat?.length||0,dead:p.hp<=0,swim:!!at?.swim,fight:!!(at&&roadThreat(g.w,at)),rest:!!g.sitting?.seat,dark}
  const b=before;before=now;e.fear=now.fight
  if(b.n===undefined||e.state==='dunk')return
  const once=(k,gap=60,o)=>{if((e['at'+k]||-1e9)>t-gap)return false;
   // Not the same thing every time.
   const said=e['n'+k]=(e['n'+k]||0)+1,alt=[k,k+2,k+3].filter(q=>cries[q]);o={...o,as:alt[(said-1)%alt.length]};e['at'+k]=t;e.chat=max(e.chat,t+25);e.cheer=1;cry(e,o.as,o);return true}
  if(now.dead&&!b.dead)return once('down',30)
  if(now.fight&&!b.fight)return once('fight',90)
  if(b.fight&&!now.fight&&!now.dead)return once('won',90)
  if(now.cards>b.cards)return setTimeout(()=>once('cards',5),2600)
  if(now.n>b.n)return setTimeout(()=>g.walker&&once('found',150),5200)
  if(now.swim&&!b.swim)return once('swim',240)
  if(now.rest&&!b.rest)return setTimeout(()=>g.sitting?.seat&&once('rest',90,{rank:2}),11000)
  if(now.dark&&!b.dark)return once('night',600)
  if(e.near)for(const o of all.values())if(o!==e&&o.group.visible&&hypot(o.x-e.x,o.z-e.z)<9)return once('other',900)
  if(t>e.chat&&e.near&&!now.fight&&g.mode==='play'&&!now.rest){
   if(!e.deck.length)e.deck=chatter.map((_,i)=>i).sort(()=>random()-.5)
   const i=e.deck.pop();e.chat=t+70+60*random();e.wave=1;cry(e,chatter[i],{rank:2})
  }
 }
 function event(m){
  const e=all.get(m.id)
  if(m.op==='arrive'||m.op==='wet'){
   if(m.id!==g.p.id)return
   // Heard before seen.
   const wait=setInterval(()=>{const e=all.get(m.id);if(!g.p.fan){clearInterval(wait);return}if(!e?.group.visible)return;clearInterval(wait);e.cheer=1;e.chat=g.clock+45;cry(e,m.op,{rank:4,wait:6});if(m.op==='arrive')setTimeout(()=>g.places?.say(admirer.name,'has heard about you. There is a sign.',{kind:'An admirer',time:6}),4200)},250)
   return
  }
  if(e)e.cheer=1
 }
 // Where the nearest edge is, if there is one worth looking over.
 function brink(){
  const q=g.walker;if(!q||q.swim)return null
  let best=null
  for(let a=0;a<28;a++){const s=sin(a*PI/14),c=cos(a*PI/14);let y=q.y
   for(let r=.8;r<9;r+=.4){const x=q.x+s*r,z=q.z+c*r,h=nearbyGround(chart,{...q,y},x,z,g.w.province)
    if(h<-.3){const X=x+s*1.7,Z=z+c*1.7;if(r>1&&chart.height(X,Z)<-.5&&nearbyGround(chart,{...q,y},X,Z,g.w.province)<-.4&&(!best||r<best.r))best={r,x:X,z:Z,fx:q.x+s*(r-.75),fz:q.z+c*(r-.75)};break}
    if(abs(h-y)>.7)break
    y=h}
  }
  return best
 }
 function near(){
  const q=g.walker;if(!q||g.sitting?.busy)return null
  for(const e of all.values()){
   if(!e.group.visible||e.state==='dunk'||e.fear)continue
   const d=hypot(e.x-q.x,e.z-q.z)
   if(d<3.1&&abs(e.y-q.y)<1.6&&abs(wrap(atan2(e.x-q.x,q.z-e.z)-q.yaw))<.34+.3/max(.5,d))return e
  }
  return null
 }
 function talk(e,at){
  const mine=own(e),p=g.p,edge=mine&&e.state==='follow'&&brink()
  at??=mine?p.tales?.includes('fan')||e.met?'again':'meet':'theirs'
  if(at==='meet')e.met=true
  const say=!mine?at==='theirs'?[['“I have never heard of them.”','theirsNo'],['“Quite well.”','theirsYes']]:[]
   :e.state==='wait'?[['“Come along, then.”','come'],['“What is the sign for?”','board']]
   :[['“What is the sign for?”','board'],edge&&['“Come and look at the view.”','view'],['“Could you wait here?”','wait'],['“Go home. Please.”','home']].filter(Boolean)
  const line=pages[at].replace('$',String(e.name).replace(/[&<>]/g,'')),last=['come','wait','home','view'].includes(at)
  g.converse({id:'fan',name:admirer.title},{id:'fan',face:e,talk:{name:admirer.name+', '+admirer.title.toLowerCase(),title:admirer.title,nodes:{first:{text:line,line:pages[at],leave:last?'Carry on':'Say nothing, and back away',
   choices:last?[]:say.filter(s=>s[1]!==at).map(([say,op])=>({say,op}))}}},pick:c=>{
   const to=c.op
   if(to==='view'){send('fan',{op:'view',x:edge.x,z:edge.z,fx:edge.fx,fz:edge.fz});resume();return true}
   // They wait where they are standing, not where whoever asks is.
   if(['come','wait','home'].includes(to))send('fan',to==='wait'?{op:to,x:e.x,z:e.z}:{op:to})
   talk(e,to);return true
  }})
 }
 const prompt=e=>own(e)?admirer.name+'  ·  '+admirer.title:admirer.name+'  ·  Somebody else’s admirer'
 return {update,event,near,talk,prompt,brink,state:()=>[...all.values()].map(e=>({id:e.id,state:e.state,here:e.group.visible,x:e.x,y:e.y,z:e.z}))}
}
