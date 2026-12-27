import * as T from 'three'
import {Mason} from './portsMason.js'
import {log,grey} from './backwoods.js'
import {flock} from './gulls.js'
import {mishaps,isleAt,hushed} from '../shared/manitou.js'
import {siteById} from '../shared/sites.js'

// Bad luck, as it looks from inside. The world decides what goes wrong and when.
// This is the root, the raven, the wet boot and the voice behind you. It waits
// until nobody is talking and no page is open: a thing that happens while one is
// looking the other way has not really happened.
const {sin,cos,PI,hypot,min,max,floor,random,exp}=Math
const ease=(t,a,b)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k)},clean=t=>String(t).replace(/[<>&]/g,'')
const crowns=n=>n+(n===1?' crown':' crowns'),rations=n=>n+(n===1?' ration':' rations')
const swoop=[[21,13,10.5],[8.5,5.6,3.9],[1.25,.42,1.36],[4.6,-4.4,2.7],[15,-13,8],[34,-21,14]]
const sorry=['It feels as if somebody had let go of your collar.','The lid shuts by itself, but politely.','You and the box are getting to know each other.','There is a small label on the box now, with your name on it.']
export function makeManitou(scene,chart,g,palette){
 const el=document.createElement('div');el.id='mishap';el.setAttribute('role','status');document.body.append(el)
 const queue=[],clock={value:0};let on=null,needle=0,said=0,flame=1,wet=0,left=false,mist=0,north=0,howl=20,was=null,vx=0,vz=0,bird=null,bough=null,drop=null
 const free=()=>g.mode==='play'&&!g.parley?.busy&&!g.wounds?.on&&!g.odd?.busy&&!g.night?.aloft&&g.walker&&!g.walker.deck
 function say(text,time=2.6+text.length*.052){el.innerHTML=text;el.classList.add('on');said=g.clock+time}
 const at=(f,r,y=1.2)=>{const q=g.walker,s=sin(q.yaw),c=cos(q.yaw);return {x:q.x+f*s+r*c,y:q.y+y,z:q.z-f*c+r*s}}
 const later=(ms,go)=>setTimeout(()=>{if(g.walker)go()},ms)
 const sound=(key,where,v=1)=>g.sound?.emit(key,{at:where,v})
 // --- one after another
 const acts={
  trip(){sound('step',at(.4,0,0));later(260,()=>{g.sound?.play('thump',.9);g.sound?.play('cloth',.6)})},
  pocket(){sound('coin',at(.3,.3,.3));later(420,()=>sound('coin',at(1.6,1.2,0),.5));later(760,()=>sound('coin',at(2.7,2,0),.25))},
  raven(o){
   const q=g.walker,s=sin(q.yaw),c=cos(q.yaw);bird??=stoop()
   o.path=new T.CatmullRomCurve3(swoop.map(([f,r,y])=>new T.Vector3(q.x+f*s+r*c,q.y+y,q.z-f*c+r*s)),false,'centripetal');o.long=4.4
   sound('raven',at(12,8,7));later(1500,()=>{g.sound?.play('cloth',.8);g.sound?.play('swing',.35)});later(2500,()=>sound('raven',at(12,-11,7)))
  },
  lamp(){g.sound?.play('hiss',.8);later(4300,()=>g.sound?.play('match',.8))},
  branch(o){
   bough??=limb();const back=o.line===1,k=back?0:1.1,f=back?-2.3:2.1,p=at(f,back?.5:.15,0);p.x+=vx*k;p.z+=vz*k
   drop={x:p.x,z:p.z,y:chart.height(p.x,p.z),a:g.walker.yaw+(back?1.2:1.75),t:0,hit:false};bough.visible=true
   sound('creak',{...p,y:drop.y+8});o.long=2.4
  },
  boot(){sound('splash',at(.2,.1,0),.55);later(180,()=>g.sound?.play('isle-squelch',1));wet=38},
  fog(){g.sound?.play('isle-breath',1);mist=46},
  compass(o){g.sound?.play('glass-open',.6);north=26;needle=o.line},
  name(){sound('isle-name',at(-2.4,.4,1.6),1);later(2600,()=>sound('step',at(-3.5,1,0),.6))},
  knock(o){sound('isle-miner',at(.2,.1,-1.2),1);o.long=3}
 }
 function begin(m){
  const w=mishaps[m.kind],o=on={...m,t:0,long:1.7,side:random()<.5?-1:1}
  acts[m.kind](o)
  const what=m.kind==='name'?clean(g.p.name||'You'):m.kind==='pocket'?crowns(m.n):m.n
  later(m.kind==='raven'?1700:m.kind==='name'?500:350,()=>say(w.lines[m.line].replaceAll('$',what)))
 }
 // A raven is a gull that has made other choices.
 function stoop(){
  const f=flock(1,clock);f.mesh.material.color.setHex(0x0d0e13);f.mesh.material.roughness=.42;f.mesh.name='The raven';f.mesh.frustumCulled=false;f.mesh.castShadow=true
  const b=new Mason();b.round('stone',0xc99a5a,0,-.035,0,.07,.07,.055,10);f.loot=b.finish(palette);f.loot.visible=false;scene.add(f.mesh,f.loot);return f
 }
 function limb(){
  // Dead pine: a crooked back, stubs where the rest of it has gone already, and twigs like fingers.
  const b=new Mason(),back=[[-1.75,.02,0,.088],[-1.0,-.03,.05,.08],[-.25,.05,-.02,.07],[.5,.02,.1,.056],[1.15,.12,.02,.04],[1.85,.06,.16,.018]]
  for(let i=1;i<back.length;i++){const [x,y,z,r]=back[i-1],[X,Y,Z,R]=back[i];log(b,[x,y,z],[X,Y,Z],r,{tint:grey[i%4],top:R*1.04,sides:8})}
  for(let i=0;i<13;i++){
   const k=i/12,j=min(4,floor(k*5)),[x,y,z]=back[j],[X,Y,Z]=back[j+1],u=k*5-j,at=[x+(X-x)*u,y+(Y-y)*u,z+(Z-z)*u],a=i*2.4,l=(i%4===1?.12:.34+.5*(1-k)*((i*7)%5)/5),r=.024-.012*k
   const mid=[at[0]+l*.42,at[1]+l*.5*sin(a),at[2]+l*.5*cos(a)],end=[mid[0]+l*.5,mid[1]+l*.34*sin(a+.5),mid[2]+l*.34*cos(a+.5)]
   log(b,at,mid,r,{tint:grey[(i+1)%4],top:r*.62,sides:6});if(l>.2){log(b,mid,end,r*.62,{tint:grey[(i+2)%4],top:r*.2,sides:5});log(b,mid,[mid[0]+l*.3,mid[1]+l*.3*sin(a-1),mid[2]+l*.3*cos(a-1)],r*.45,{tint:grey[i%4],top:r*.15,sides:5})}
  }
  const o=b.finish(palette);o.name='A branch';o.visible=false;o.traverse(q=>{q.castShadow=true});scene.add(o);return o
 }
 let ended=null
 // --- every frame
 function update(dt,camera){
  const q=g.walker;clock.value+=dt
  el.hidden=g.mode!=='play'||!!g.clean||!!g.parley?.busy;if(said&&g.clock>said){said=0;el.classList.remove('on')}
  if(q){if(was){const k=1-exp(-dt*6);vx+=((q.x-was.x)/max(dt,.004)-vx)*k;vz+=((q.z-was.z)/max(dt,.004)-vz)*k;if(hypot(vx,vz)>9)vx=vz=0}was={x:q.x,z:q.z}}else{was=null;wet=mist=north=0;queue.length=0;on=null}
  if(on){on.t+=dt;if(on.t>on.long+1.2)on=null}
  else if(queue.length&&free())begin(queue.shift())
  // When it is over, one is owed the difference between a good story and a true one.
  const o=g.w?.province?.sites?.open,over=o?!!(o['grand.kept']||o['grand.told']):null
  if(ended===false&&over&&free()){ended=true;later(5200,()=>g.places.say('What is true, and what is not','The real history of the Manitou Islands is written down in the Lake Book, with where it comes from.',{kind:'Under Echoes',note:'J · Lake Book',time:10}))}else if(ended===null)ended=over
  wet=max(0,wet-dt);mist=max(0,mist-dt);north=max(0,north-dt)
  // Out like a match, and lit with the next one.
  if(on?.kind==='lamp'){on.long=4.6;flame=on.t<.1?1-on.t*10:on.t<4.55?0:ease(on.t,4.55,5.1)*(.8+.2*sin(on.t*61))}else flame=1
  if(bird){
   const o=on?.kind==='raven'&&on.path?on:null,shown=!!o&&o.t<o.long;bird.mesh.visible=shown;bird.loot.visible=shown&&o.t/o.long>.42
   if(shown){const k=min(.9999,o.t/o.long),p=o.path.getPoint(k),v=o.path.getTangent(k),n=o.path.getTangent(min(.9999,k+.05)),turn=v.x*n.z-v.z*n.x
    bird.place(0,p.x,p.y,p.z,Math.atan2(-v.x,-v.z),Math.asin(max(-1,min(1,v.y)))*.8,max(-.62,min(.62,-turn*3)),1.22);bird.done();bird.loot.position.set(p.x,p.y-.17,p.z)}
  }
  if(drop){
   const d=drop,fall=.42,h=max(0,8.6-4.9*max(0,d.t-fall)**2);d.t+=dt
   if(!h&&!d.hit){d.hit=d.t;const p={x:d.x,y:d.y,z:d.z};sound('thump',p,1);sound('crack',p,.7);if(q&&hypot(q.x-d.x,q.z-d.z)<6)jolt=1}
   const u=d.hit?d.t-d.hit:0,hop=d.hit?max(0,.34*sin(min(1,u/.36)*PI)):0,s=d.hit?0:max(0,d.t-fall)
   bough.position.set(d.x,d.y+h+hop+.09-(d.t>58?(d.t-58)*.12:0),d.z);bough.rotation.set(s*1.1+(d.hit?.12:0),-d.a,(h/8.6)*.5+hop*.35,'YXZ')
   if(d.t>62){drop=null;bough.visible=false}
  }
  // From the whole of the middle of the lake, when the wind is in it.
  const eye=camera.position,v=siteById.get('voices');howl-=dt
  if(howl<0){howl=52+70*random();const d=hypot(eye.x-v.x,eye.z-v.z),night=(g.day??1)<.4;if(d<1500&&!hushed(g.w?.province?.sites)&&(night||random()<.55))g.sound?.emit('isle-howl',{at:{x:v.x,y:12,z:v.z},v:night?1:.7})}
 }
 let jolt=0
 // --- what the head does about it
 function pose(camera,dt){
  jolt*=exp(-dt*7);if(jolt>.01){camera.position.y+=.035*jolt*sin(g.clock*61);camera.rotation.z+=.012*jolt*sin(g.clock*47)}
  if(!on)return
  const t=on.t,s=on.side
  if(on.kind==='trip'){const d=ease(t,0,.27)*(1-ease(t,.62,1.55)),k=ease(t,.22,.3)*(1-ease(t,.3,.62));camera.position.y-=.92*d+.05*k;camera.rotation.x-=.62*d-.3*ease(t,.3,.8)*(1-ease(t,.8,1.5));camera.rotation.z+=s*.34*d+.05*k}
  if(on.kind==='boot'){const d=ease(t,0,.16)*(1-ease(t,.55,1.15));camera.position.y-=.44*d;camera.rotation.z+=s*.2*d;camera.rotation.x-=.24*d}
  if(on.kind==='raven'){const d=ease(t,1.25,1.75)*(1-ease(t,1.9,2.5));camera.position.y-=.16*d;camera.rotation.z+=.07*d}
  if(on.kind==='branch'&&drop&&!drop.hit)camera.rotation.x+=.05*ease(t,0,.4)
  if(on.kind==='knock')for(const a of [.12,1.5,1.95]){const u=t-a;if(u>0&&u<.4)camera.position.y+=.02*sin(u*70)*exp(-u*11)}
 }
 function event(m){
  if(m.op==='mishap'){if(queue.length<3)queue.push(m)}
  if(m.op==='sorry')later(900,()=>say(sorry[min(sorry.length,m.sorry)-1]))
  if(m.op==='room')g.places.say('Room 12',m.text,{kind:'From the other side of the door',time:4+m.text.length*.05,now:true})
  if(m.op==='hush'){g.sound?.play('isle-breath',.7);g.places.say('Quiet','You can hear a fly, some way off. It has stopped too, to listen.',{kind:'The Speaking Holes',big:true,time:8});later(9500,()=>g.places.say('The way down is open','Nothing is breathing out of the Throat. You could climb down there now.',{kind:'Great Manitou',time:7}))}
  if(m.op==='lost'){
   const list=[m.gold&&crowns(m.gold),m.food&&rations(m.food)].filter(Boolean)
   if(list.length){g.sound?.play('coin',1);g.places.say('Lost property',list.join(' and ')+', in a neat pile, a little damp.',{kind:'Exactly what you had lost',time:6.5,now:true})}
   else g.places.say('Lost property','None of it is yours. Yet.',{kind:'Sorted by kind, and then by size',time:5,now:true})
  }
 }
 // A wet boot is only ever one of them.
 const step=()=>{left=!left;if(left&&wet>0)g.sound?.play('isle-squelch',.35+.4*min(1,wet/20))}
 const heading=()=>{if(!north)return 0;const t=26-north;return needle===1?1.9*ease(t,0,2.5)*(1-ease(t,22,26)):4*PI*ease(t,0,9.5)}
 return {update,pose,event,step,heading,say,
  get flame(){return flame},get mist(){return mist>0?.9*ease(46-mist,0,4)*ease(mist,0,9):0},get wet(){return wet},
  isle:()=>g.walker&&isleAt(g.walker.x,g.walker.z),
  dispose(){el.remove();bird?.dispose();bird?.loot.removeFromParent();bough?.removeFromParent()}}
}
