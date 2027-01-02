import {newGround} from './newGround.js'
import {crowns} from '../shared/purse.js'
import {prisonerAt,rogueAt} from '../shared/squarePeople.js'
import {absent,reactionAt} from '../shared/citizens.js'
import {reactFigure} from './reactFigure.js'
import './cutpurse.css'
import * as T from 'three'
import {tread} from './tread.js'
import {Mason,iron} from './portsMason.js'
import {makePerson} from './people.js'
import {dyed,present} from './figures.js'
import {single,has} from './props.js'
import {rogues,cries,pages,held,grab,empty} from '../shared/cutpurse.js'
import {townAt} from '../shared/lakeside.js'
import {forgetPrecincts,lawAt} from '../shared/lawPlaces.js'
import {feel} from './pad.js'
import {culprits,wet,itch,thanks} from '../shared/pillory.js'
import {visage} from './visages.js'
const {sin,cos,PI,abs,min,max,hypot,atan2,exp,random,round}=Math
const wrap=a=>atan2(sin(a),cos(a)),any=a=>a[Math.floor(random()*a.length)]
const purse='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 3.2 12 5l3.8-1.8-1.5 4.3H9.7zM9 8.6h6c3.2 2.2 5 5.2 5 8.2 0 3.2-2.8 4.7-8 4.700s-8-1.5-8-4.700c0-3 1.8-6 5-8.200z"/></svg>'

// Two planks, an iron hinge, and three round holes along the join.
const holes=[[-.36,.062],[0,.105],[.36,.062]],W=1.36,H=.25
const jeers=[['A woman with a basket','First time? Keep your chin in. It stops the draught.'],['A porter','I leaned on that thing once. I had it off its post. Nobody was cross.'],['A small boy','Can you wiggle your ears?'],['A fishwife','You have a lovely view of the fountain from there.'],['An old man','I met my wife in that. She was throwing.'],['A clerk','It says here, conduct. It does not say which.'],['A cook','They are only the soft ones, dear. We keep the good pears.'],['A carter','I’d wave, but it seems unkind.']]
function stocks(palette){
 const m=new Mason(),wood=[0x8a6a48,0x7d5f40]
 for(const f of [-1,1])m.box('oak',0x6f5338,f*(W/2+.07),0,0,.14,1.5,.15)
 m.box('oak',0x6a4f34,0,0,.02,W+.1,.1,.2);for(const f of [-1,1])m.beam('oak',0x6a4f34,[f*(W/2+.07),.04,.62],[f*(W/2+.07),.78,.03],.09)
 for(const f of [-1,1])m.box('oak',0x5f4730,f*(W/2+.07),-.02,.3,.16,.1,.86)
 for(const [k,edge] of [[1,.98],[-1,.98]]){
  // The outline runs along the join, dipping round each hole.
  const line=[[-W/2,edge]];for(const [x,r] of holes)for(let i=0;i<=10;i++){const a=PI-i*PI/10;line.push([x+r*cos(a),edge+k*r*sin(a)])}
  line.push([W/2,edge]);const far=edge+k*H,z=.045,c=wood[k>0?0:1]
  for(let i=1;i<line.length;i++){
   const [ax,ay]=line[i-1],[bx,by]=line[i];if(abs(bx-ax)<1e-5&&abs(by-ay)<1e-5)continue
   const q=(x,y,s)=>[x,y,s*z]
   for(const s of [-1,1]){const p=[q(ax,ay,s),q(bx,by,s),q(bx,far,s),q(ax,far,s)];if((s>0)===(k<0))p.reverse();m.face('oak',c,...p,s>0?1:.8)}
   const p=[q(ax,ay,-1),q(ax,ay,1),q(bx,by,1),q(bx,by,-1)];if(k<0)p.reverse();m.face('oak',c,...p,.55)
  }
  const t=[[-W/2,far,-z],[W/2,far,-z],[W/2,far,z],[-W/2,far,z]];if(k>0)t.reverse();m.face('oak',c,...t,.95)
 }
 for(const f of [-1,1]){m.box('plain',iron,f*(W/2-.12),.84,.05,.06,.28,.012);m.round('plain',iron,f*(W/2-.12),.955,.06,.018,.05,.018,8)}
 m.box('plain',iron,W/2+.02,.94,.085,.1,.12,.045)
 m.box('oak',0x7a5c3e,0,1.38,0,W+.42,.07,.26);m.box('oak',0x70543a,0,1.45,0,W+.3,.04,.17)
 const g=m.finish(palette)
 // Wrapped round with leather, where it would rub.
 if(!pad){
  pad=new T.MeshStandardMaterial({name:'Stock leather',color:0x3a2417,roughness:.72})
  const parts=[];let vc=0,ic=0
  for(const [x,r] of holes)for(const f of [-1,1]){const t=new T.TorusGeometry(r+.006,.021,7,26);t.scale(1,1,1.25);t.translate(x,.98,f*.045);parts.push(t);vc+=t.attributes.position.count;ic+=t.index.count}
  const P=new Float32Array(vc*3),N=new Float32Array(vc*3),I=new Uint16Array(ic);let vo=0,io=0
  for(const t of parts){P.set(t.attributes.position.array,vo*3);N.set(t.attributes.normal.array,vo*3);for(let i=0;i<t.index.count;i++)I[io++]=t.index.array[i]+vo;vo+=t.attributes.position.count;t.dispose()}
  padGeo=new T.BufferGeometry();padGeo.setAttribute('position',new T.BufferAttribute(P,3));padGeo.setAttribute('normal',new T.BufferAttribute(N,3));padGeo.setIndex(new T.BufferAttribute(I,1));padGeo.computeBoundingSphere();padGeo.userData.shared=true
 }
 g.add(new T.Mesh(padGeo,pad))
 return g
}
let pad=null,padGeo=null

export function makeThieves(scene,chart,g,palette,{send=()=>{},modal=()=>{},resume=()=>{}}={}){
 const came=newGround((chart.source||chart).country,160,700)
 const all=new Map(),v=new T.Vector3(),pears=[],drops=[],o=new T.Object3D()
 const mark=document.createElement('div');mark.id='thief';mark.innerHTML=purse+'<b></b>';document.body.append(mark)
 // What falls out of a purse that is being carried at a run.
 const coins=new T.InstancedMesh(new T.CylinderGeometry(.034,.034,.009,14),new T.MeshStandardMaterial({name:'Crown',color:0xf0c258,metalness:.7,roughness:.28,emissive:0x5a3c08}),40);coins.count=0;coins.visible=false;coins.frustumCulled=false;coins.matrixAutoUpdate=false;coins.matrixWorldAutoUpdate=false;coins.name='Dropped coins';scene.add(coins)
 let boards=null,town=null,prisoner=null,page=null,chatAt=0,term=null,vacant=false,wasShow=false
 const voice=who=>rogues[who].name
 const cry=(who,k,at,o={})=>{const line=any(cries[who][k]||[]);return line&&g.sound?.say(line[0],{voice:voice(who),at:{x:at.x,y:at.y+1.5,z:at.z},rank:3,wait:2,...o})}
 // Somebody the town has put there itself, for the day.
 function local(id){
  const c=culprits[id],as=present(c.as,['goodwife','crone','maid'].includes(c.as)),{group,update,grasp,speak}=makePerson('settler',as),bone=n=>group.getObjectByName(n),body=group.children[0]
  body.material=dyed(as,visage(c.name,as));group.name=c.name;scene.add(group)
  return {who:'local:'+id,local:c,group,update,grasp,body,speak,b:{hips:bone('hips'),chest:bone('chest'),head:bone('head'),armR:bone('arm-1'),elbR:bone('elbow-1'),handR:bone('hand-1'),armL:bone('arm1'),elbL:bone('elbow1'),handL:bone('hand1'),legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>bone(n+f)))}}
 }
 function person(who){
  if(who.startsWith('local:'))return local(who.slice(6))
  const r=rogues[who],as=present(r.looks,who==='magpie'||who==='dunnock'),{group,update,grasp,speak}=makePerson('settler',as),bone=n=>group.getObjectByName(n),body=group.children[0]
  body.material=dyed(as,r.dye);group.name=r.name;group.scale.setScalar(who==='dunnock'?.9:who==='corby'?1.03:.96);scene.add(group)
  const e={who,group,update,grasp,body,speak,b:{hips:bone('hips'),chest:bone('chest'),head:bone('head'),armR:bone('arm-1'),elbR:bone('elbow-1'),handR:bone('hand-1'),armL:bone('arm1'),elbL:bone('elbow1'),handL:bone('hand1'),legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>bone(n+f)))},drop:0,down:0}
  if(has('sack')){const s=single('sack');if(s){s.scale.setScalar(.24);s.position.set(0,-.17,0);e.b.handL.add(s);e.sack=s}}
  return e
 }
 const lose=e=>{e.group.removeFromParent();e.body.skeleton.dispose()}
 // Head and hands through the holes, and a long day to think about it. The back
 // bends until the neck is level with the big hole; the arms are worked out from
 // the small ones.
 const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),N=new T.Vector3(),Q=new T.Quaternion()
 function aim(bone,child,to){bone.parent.getWorldQuaternion(Q).invert();bone.getWorldPosition(A);D.copy(to).sub(A).applyQuaternion(Q).normalize();bone.quaternion.setFromUnitVectors(N.copy(child.position).normalize(),D);bone.updateMatrixWorld(true)}
 function reach(e,arm,elbow,hand,to,pole){
  const k=e.group.scale.x,l=elbow.position.length()*k,m=hand.position.length()*k;arm.getWorldPosition(A)
  const d=min(A.distanceTo(to),(l+m)*.995);D.copy(to).sub(A).normalize();const c=max(-1,min(1,(l*l+d*d-m*m)/(2*l*d)))
  B.copy(pole).addScaledVector(D,-pole.dot(D)).normalize();const at=A.clone().addScaledVector(D,l*c).addScaledVector(B,l*Math.sqrt(1-c*c))
  aim(arm,elbow,at);aim(elbow,hand,to)
 }
 const hole=new T.Vector3(),pole=new T.Vector3()
 function locked(e,t,w){
  const {b,group}=e,s=sin(t*.9),u=sin(t*2.3),face=-w.yaw,at=(x,y,z)=>hole.set(w.x+x*cos(face)+z*sin(face),w.y+y,w.z-x*sin(face)+z*cos(face))
  const bend=k=>{b.hips.position.set(0,.85,.1);b.hips.rotation.set(-.62,0,0);b.chest.rotation.set(k,.02*s,0);group.updateMatrixWorld(true);return b.head.getWorldPosition(v).y-w.y}
  if(e.bend===undefined){let lo=-1.7,hi=-.1;for(let i=0;i<14;i++){const m=(lo+hi)/2;if(bend(m)<.96)lo=m;else hi=m}e.bend=(lo+hi)/2}
  bend(e.bend);at(0,.965,.03);group.position.x+=hole.x-v.x;group.position.z+=hole.z-v.z
  b.head.rotation.set(.55-e.bend+.06*s+(e.hit>t?.24*sin((e.hit-t)*24):0),.4*sin(t*.37)+.1*u,.07*s);group.updateMatrixWorld(true)
  for(const [a,l,h,f] of [[b.armR,b.elbR,b.handR,1],[b.armL,b.elbL,b.handL,-1]]){
   at(f*.36,.98,.03);pole.set(f*cos(face)-.7*sin(face),-.35,-f*sin(face)-.7*cos(face));reach(e,a,l,h,hole.clone(),pole)
   h.rotation.set(.5+.25*sin(t*1.7+f),0,.2*sin(t*2.1+f));e.grasp(-f,.35+.3*sin(t*1.3+f*2))
  }
  for(const [thigh,calf,foot] of b.legs){thigh.rotation.x=.44;calf.rotation.x=-.3;foot.rotation.x=.16}
  if(e.sack)e.sack.visible=false
 }
 function sitting(e,t,k){
  const {b}=e;b.hips.position.y=.9+(.2-.9)*k;b.chest.rotation.x=.12*k-.05;b.head.rotation.x=.12*sin(t*1.3);b.head.rotation.y=.2*sin(t*.8)
  for(const [i,[thigh,calf,foot]] of b.legs.entries()){thigh.rotation.x=(1.35+.12*i)*k;calf.rotation.x=(-.75-.35*i)*k;foot.rotation.x=.1;thigh.rotation.z=(i?1:-1)*.12*k}
  b.armR.rotation.set(-.5*k,0,-.28*k);b.armL.rotation.set(-.42*k,0,.3*k);b.elbR.rotation.x=.12;b.elbL.rotation.x=.2
  b.chest.position.y+=.004*sin(t*7)
 }
 const listening=e=>!!g.parley?.on&&g.parley.with===e.group,nearbyFloor=(x,z,y)=>{const f=townAt(chart,x,z)?.ground(x,z)??chart.height(x,z);return abs(f-y)<.6?f:y}
 function update(dt,camera){
  const t=g.clock,now=g.w.time,q=g.walker,list=g.w.province?.rogues||[],keep=new Set(),eye=camera.position
  let runner=null
  for(const r of list){
   const contact=rogueAt(r)
   if(!contact||absent(g.w,contact.key))continue
   keep.add(r.who);let e=all.get(r.who)
   if(!e){e=person(r.who);all.set(r.who,e);e.group.position.set(r.x,r.y,r.z);e.group.rotation.y=r.angle}
   const p=e.group.position,s=tread(e,r,g.w,7);p.set(s.x,s.y,s.z)
   // Whoever is being spoken to gets up off the ground for it, and looks at you.
   const word=listening(e);if(word)e.spoken=t;const turn=word?atan2(p.x-g.parley.eyes.x,p.z-g.parley.eyes.z):r.angle
   e.group.rotation.y+=wrap(turn-e.group.rotation.y)*(1-exp(-(word?5:12)*dt))
   const d=hypot(p.x-eye.x,p.z-eye.z);e.group.visible=d<140;e.body.castShadow=d<34;e.state=r.state;e.r=r
   e.update(t,r.walk,0,false,{id:7,...r.trip?{fall:min(1,(r.trip-now<1.5?1.5-(r.trip-now):0)*2.6)}:{}},now,null)
   e.down+=((r.state==='down'&&!word?1:0)-e.down)*min(1,dt*(word?3.4:7));if(e.down>.02)sitting(e,t,e.down)
   else if(r.state==='run'){e.b.chest.rotation.x-=.16;e.b.armL.rotation.set(.5,0,.1);e.b.elbL.rotation.x=1.6;e.grasp(1,1);e.b.head.rotation.y=.7*max(0,sin(t*.9))**6}
   else if(r.shy&&!word){e.b.head.rotation.x=.34;e.b.head.rotation.y=.2*sin(t*.7);e.b.armR.rotation.set(.1,0,-.05)}
   e.group.shotId=contact.key
   const fear=reactionAt(g.w,contact.key)
   if(fear){e.group.rotation.y=fear.a;reactFigure(e,fear)}
   if(e.group.visible)g.population?.track(contact.key,contact,e.group,p.x,p.y,p.z,e.group.rotation.y,fear?.clip||r.state)
   if(e.sack)e.sack.visible=r.state==='run'||r.state==='down'
   if(r.state==='run'){
    if(!runner||hypot(r.x-(q?.x||0),r.z-(q?.z||0))<runner.d)runner={r,e,d:q?hypot(r.x-q.x,r.z-q.z):99}
    if(t>e.drop&&r.walk>.4&&d<110){e.drop=t+.55+random()*.8;drops.push({x:p.x+(random()-.5)*.3,y:p.y+.9,z:p.z+(random()-.5)*.3,vy:1.2,floor:p.y+.012,t:0,a:random()*6,vx:(random()-.5)*1.2,vz:(random()-.5)*1.2});if(drops.length>40)drops.shift()}
   }
  }
  // Taken away, or let go, while the last word is still being said: they stay for
  // that, and then they are seen to leave.
  for(const [k,e] of all)if(!keep.has(k)&&e!==prisoner){
   if(absent(g.w,'rogue.'+k)){lose(e);all.delete(k);continue}
   const word=listening(e),p=e.group.position;e.r=null;if(word)e.spoken=t;if(!e.group.visible||e.spoken===undefined||t-e.spoken>4.5){lose(e);all.delete(k);continue}
   const eyes=g.parley.eyes,off=atan2(p.x-(q?.x??eyes.x),p.z-(q?.z??eyes.z)),go=!word&&t-e.spoken>.5
   e.group.rotation.y+=wrap((word?atan2(p.x-eyes.x,p.z-eyes.z):off+PI)-e.group.rotation.y)*(1-exp(-6*dt));if(go){const y=nearbyFloor(p.x+sin(off)*2*dt,p.z+cos(off)*2*dt,p.y);p.x+=sin(off)*2*dt;p.z+=cos(off)*2*dt;p.y+=(y-p.y)*min(1,dt*9)}
   e.down*=1-min(1,dt*3.4);e.update(t,go?1:0,0,false,{id:7},now,null);if(e.down>.02)sitting(e,t,e.down)
  }
  let n=0;for(let i=drops.length-1;i>=0;i--){const c=drops[i];c.t+=dt;if(c.t>24){drops.splice(i,1);continue}
   if(c.y>c.floor){c.vy-=9.8*dt;c.y=max(c.floor,c.y+c.vy*dt);c.x+=c.vx*dt;c.z+=c.vz*dt;if(c.y<=c.floor&&c.vy<-1){
    if(!c.rang){c.rang=true;g.sound?.near?.('coin',c,q||eye,.4)}
    c.vy*=-.38;c.y=c.floor+.001;c.vx*=.6;c.vz*=.6}}
   const flat=c.y<=c.floor+.004;o.position.set(c.x,c.y,c.z);o.rotation.set(flat?0:c.t*13+c.a,c.a,flat?.04:c.t*9);o.scale.setScalar(1.25*min(1,(24-c.t)*.8));o.updateMatrix();coins.setMatrixAt(n++,o.matrix)}
  coins.count=n;coins.visible=!!n;if(n)coins.instanceMatrix.needsUpdate=true
  api.running=runner&&runner.d<70?runner.r.who:null
  // --- where they have got to
  const show=!!(runner&&q&&g.mode==='play'&&runner.d<95);if(show!==wasShow){wasShow=show;mark.classList.toggle('on',show);document.body.classList.toggle('chasing',show)}
  if(show){
   v.copy(runner.e.group.position);v.y+=2.25;v.project(camera)
   let x=v.x,y=v.y;const out=v.z>1||abs(x)>.9||abs(y)>.82
   if(out){const a=wrap(atan2(runner.r.x-q.x,q.z-runner.r.z)-q.yaw);x=.86*max(-1,min(1,a/1.1));y=abs(a)>2.2?-.55:.1}
   mark.style.left=(50+50*x)+'%';mark.style.top=(50-50*y)+'%';mark.classList.toggle('out',out);mark.style.setProperty('--a',x<0?'180deg':'0deg');mark.lastChild.textContent=runner.d<grab?'':round(runner.d)+' m'
   if(t>chatAt&&runner.d<34){chatAt=t+4+random()*4;g.sound?.bark?.('folk','thief',{at:{x:runner.r.x+random()*8-4,y:runner.r.y+1.6,z:runner.r.z+random()*8-4},id:Math.floor(random()*6),rank:1,r:46})}
  }
  // --- the boards in the square
  // A town's boards, or those of whatever place has a watch.
  const under=came()
  if(under)forgetPrecincts(chart,under)
  const at=(q&&[townAt(chart,q.x,q.z),lawAt(chart,q.x,q.z,90)].find(d=>d?.boards&&hypot(d.boards.x-q.x,d.boards.z-q.z)<130))||null
  if(at!==town){
   town=at
   if(!town)boards?.removeFromParent()
   else{
    boards??=stocks(palette)
    const w=town.boards
    boards.position.set(w.x,w.y,w.z);boards.rotation.y=-w.yaw
    boards.traverse(m=>{m.matrixAutoUpdate=m.matrixWorldAutoUpdate=true;if(m.isMesh)m.castShadow=m.receiveShadow=true})
    scene.add(boards);boards.updateMatrixWorld(true)
    boards.traverse(m=>{m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false})
   }
  }
  const mine=pinned()
  if(mine){serve(dt,t);vacant=true}else if(term)term=null
  // Nobody else is put in while one is still rubbing one's neck beside it.
  if(vacant&&!mine&&(!town||hypot(town.boards.x-q.x,town.boards.z-q.z)>24))vacant=false
  const contact=town&&!vacant&&prisonerAt(town,g.w,g.players||[]),who=contact?.who
  if(prisoner&&prisoner.who!==who){lose(prisoner);prisoner=null}
  if(who&&!prisoner){prisoner=person(who);prisoner.sway=random()*9}
  if(prisoner){
   const {key,x,y,z,angle}=contact,d=hypot(x-eye.x,z-eye.z),group=prisoner.group
   group.shotId=key;group.position.set(x,y,z);group.rotation.y=angle;group.visible=d<110
   prisoner.body.castShadow=d<30;prisoner.update(t+prisoner.sway,0,0,false,{id:9},now);locked(prisoner,t,town.boards)
   const fear=reactionAt(g.w,key)
   if(fear)prisoner.b.head.rotation.x+=.33
   if(group.visible)g.population?.track(key,contact,group,x,y,z,angle,'stocks')
  }
  for(let i=pears.length-1;i>=0;i--){const s=pears[i];s.t+=dt;const k=min(1,s.t/s.T);s.m.position.lerpVectors(s.a,s.b,k);s.m.position.y+=.55*sin(k*PI);s.m.rotation.x+=dt*11;s.m.rotation.z+=dt*7
   if(k>=1&&!s.hit){s.hit=true;s.m.visible=false;if(prisoner)prisoner.hit=t+.7;if(s.me&&term)term.jolt=1;g.sound?.near?.('splutter',s.b,g.walker||s.b);g.sound?.near?.('plop',s.b,g.walker||s.b)}
   if(s.t>s.T+.2){s.m.removeFromParent();pears.splice(i,1)}}
 }
 function event(m){
  if(m.op==='nose'){g.sound?.play('coin',.7);g.places?.say('An itch seen to','A handful of coins, somewhat warm.',{kind:'Noses scratched',note:m.n+' / 18  ·  +'+crowns(1),time:3.4});return}
  const mine=m.id===g.p.id||m.by===g.p.id,near=g.walker&&hypot(g.walker.x-m.x,g.walker.z-m.z)<60,s=g.sound,r=rogues[m.who];if(!near&&!mine)return
  if(m.op==='look')return cry(m.who,'look',m)
  if(m.op==='snatch'){
   s?.near?.('snatch',m,g.walker||m);cry(m.who,'bump',m,{rank:4,wait:1})
   if(mine){feel('hit',.7);g.jolt=g.clock;setTimeout(()=>g.places?.say('Stop, thief!',crowns(m.gold)+', and the purse they were in.',{kind:'Somebody has had your pocket',time:3.4,now:true}),350)}
   return
  }
  if(m.op==='gift'){
   cry(m.who,'gift',m,{rank:4,wait:2});s?.near?.('coin',m,g.walker||m)
   if(mine)setTimeout(()=>g.places?.say('There is something in your pocket',m.gold?crowns(m.gold)+'. They were not there before.':'It is a map, folded very small. It was not there before.',{kind:r.name+' was here',time:6,note:m.map?'J · Lake Book':''}),900)
   return
  }
  if(m.op==='run'||m.op==='trip')return cry(m.who,m.op,m)
  if(m.op==='away'){cry(m.who,'away',m);if(mine)g.places?.say('Gone',crowns(m.gold)+' went round a corner, and did not come out of the other side.',{kind:r.name,time:5,now:true});return}
  if(m.op==='slipped'){if(mine){page=null;g.places?.say(r.name+' has gone','You were thinking about it for quite a long time.',{kind:'While you were thinking',time:4})}return}
  if(m.op==='nabbed'){s?.near?.('guard-whistle',m,g.walker||m);if(mine)setTimeout(()=>g.places?.say('The watch had an arm out',crowns(m.gold)+', back again. '+r.name+' will be in the square, if you should want a word.',{kind:r.name+' ran the wrong way',time:6,now:true}),500);return}
  if(m.op==='caught'){
   s?.near?.('collapse',m,g.walker||m);cry(m.who,'caught',m,{rank:4,wait:1})
   if(m.by!==g.p.id)return
   feel('hit',1);page=m.page;setTimeout(()=>{if(page)talk({who:m.who,kind:'down'},page,m)},900);return
  }
  if(m.op==='again'){s?.near?.('snatch',m,g.walker||m);return}
  if(m.op==='pear'){
   if(!town||!has('pear'))return
   const from=m.id===g.p.id?g.walker:(g.players||[]).find(p=>p.id===m.id)?.travel,p=single('pear'),w=town.boards;if(!from||!p)return
   const a=new T.Vector3(from.x+.25*cos(from.yaw),from.y+1.35,from.z+.25*sin(from.yaw)),b=new T.Vector3(w.x-.12*sin(w.yaw),w.y+1.08,w.z+.12*cos(w.yaw))
   scene.add(p);pears.push({m:p,a,b,t:0,T:max(.25,a.distanceTo(b)/9)});s?.near?.('swing',a,g.walker||a)
  }
 }
 // Whoever is close enough to have a word with, or a hand on.
 // One's own turn. The head goes through the plank and the square comes to look.
 const pinned=()=>!!g.p?.justice?.boards&&g.p.justice.until>g.w.time&&!!g.walker
 function serve(dt,t){
  if(!term){term={next:t+1.6,pear:t+3.4+2*random(),said:[...jeers].sort(()=>random()-.5),jolt:0};g.sound?.near?.('collapse',town?.boards||g.walker,g.walker)}
  term.jolt=max(0,term.jolt-dt*1.6)
  const w=town?.boards;if(!w)return
  if(t>term.next&&term.said.length){term.next=t+3.1+random();const [by,text]=term.said.pop();g.sound?.words?.(text,{by,secs:2.8})}
  if(t>term.pear&&has('pear')){
   term.pear=t+4.2+3*random();const p=single('pear'),k=(random()-.5)*1.1,r=5.5+2*random(),o={x:w.x-r*sin(w.yaw+k),z:w.z+r*cos(w.yaw+k)}
   const a=new T.Vector3(o.x,w.y+1.4,o.z),b=new T.Vector3(w.x-.5*sin(w.yaw)+(random()-.5)*.4*cos(w.yaw),w.y+.98,w.z+.5*cos(w.yaw)+(random()-.5)*.4*sin(w.yaw))
   scene.add(p);pears.push({m:p,a,b,t:0,T:max(.35,a.distanceTo(b)/9),me:true});g.sound?.near?.('swing',a,g.walker)
  }
 }
 // What the world looks like from in there.
 function pose(camera,q){
  const w=town?.boards;if(!w||!pinned())return
  const out=w.yaw+PI,t=g.clock,j=term?.jolt||0
  q.yaw=out+max(-.85,min(.85,wrap(q.yaw-out)));q.pitch=max(-.62,min(.42,q.pitch))
  camera.position.set(w.x-.24*sin(w.yaw)+.012*sin(t*1.1),w.y+1.06+.008*sin(t*1.7),w.z+.24*cos(w.yaw))
  camera.rotation.set(q.pitch+.05*j*sin(t*31),-q.yaw+.04*j*sin(t*27),.035*sin(t*.6)+.06*j*sin(t*23),'YXZ')
 }
 function near(){
  const q=g.walker;if(!q||g.sitting?.busy)return null
  for(const e of all.values()){
   if(e===prisoner||!e.r)continue
   const p=e.group.position,d=hypot(p.x-q.x,p.z-q.z)
   if(e.r.state==='run'&&d<grab&&abs(p.y-q.y)<1.8)return {who:e.who,kind:'run'}
   if(e.r.state==='down'&&e.r.by===g.p.id&&d<3.6)return {who:e.who,kind:'down'}
  }
  const w=town?.boards;if(!w)return null
  const d=hypot(w.x-q.x,w.z-q.z);if(d>3.7||abs(wrap(atan2(w.x-q.x,q.z-w.z)-q.yaw))>.55)return null
  return {who:prisoner&&held(g.w.province.thieves,town.port.id,g.w.time),kind:'boards',local:prisoner?.local}
 }
 const prompt=e=>e.local?e.local.name+'  ·  In the stocks':e.kind==='run'?'Grab hold of '+rogues[e.who].name:e.kind==='down'?rogues[e.who].name+'  ·  Decide':e.who?rogues[e.who].name+'  ·  In the stocks':'The stocks'
 function use(e){
  if(e.kind==='run')return send('thief',{op:'grab',who:e.who})
  if(e.local)return word(e.local)
  talk(e,e.kind==='down'?page||'down':e.who?'boards':'empty')
 }
 // A word with whoever it is today.
 const sore=new Set()
 function word(c,at){
  const face=prisoner,had=g.p.noses?.includes(c.id),rain=(g.weather?.rain||0)>.3&&!at
  const text=at?at==='nose'&&!had?c.nose+' '+(c.tip||thanks):c[at]:sore.has(c.id)?c.sore:rain?wet[c.name.length%wet.length].replaceAll('NAME',c.name):c.hello
  const choices=[at!=='why'&&{say:'What did you do?',to:'why'},at!=='nose'&&{say:had?itch.again:itch.say,to:'nose'},has('pear')&&at!=='nose'&&{say:'Throw a pear',to:'pear'}].filter(Boolean)
  g.converse({id:c.id,name:town?.port.name||''},{id:'boards',face,talk:{name:c.name+', '+(town?.port.name||''),title:c.name,tale:c.crime,nodes:{first:{text,leave:'Take your leave',choices}}},pick:o=>{
   if(o.to==='pear'){
    sore.add(c.id);resume();send('thief',{op:'pear',who:'local'})
    setTimeout(async()=>{const p=face.group.position,pos={x:p.x,y:p.y+1.3,z:p.z};if(!await g.sound?.say(c.pear,{at:pos,rank:3,wait:2,by:c.name}))g.sound?.words?.(c.pear,{by:c.name,secs:3})},900);return true
   }
   if(o.to==='nose'){send('thief',{op:'nose',who:'local'});sore.delete(c.id)}
   word(c,o.to);return true
  }})
 }
 function talk(e,at,m){
  const r=rogues[e.who],line=at==='empty'?empty:pages[e.who][at],key=(g.p.gold||0)>=10
  const stake=m?.gold??all.get(e.who)?.r?.gold
  const say=e.kind==='down'?['down','grudge','twice'].includes(at)?[['Whistle for the watch','watch'],['“Go on, then. Off you go.”','free'],at!=='twice'&&stake>0&&['“Twice as much says you cannot do it again.”','again',g.p.gold<stake]].filter(Boolean):[]
   :at==='boards'||at==='pear'?[has('pear')&&['Throw a pear','pear'],['Pay for the key · '+crowns(10),'out',!key]].filter(Boolean):[]
  const back=e.kind==='down'&&say.length?'Think about it':'Carry on'
  const face=e.kind==='down'||e.kind==='gone'&&all.get(e.who)?.group.visible&&all.get(e.who)!==prisoner?all.get(e.who):prisoner
  g.converse({id:'rogue',name:town?.port.name||''},{id:'rogue',face:r&&face,talk:{name:r?r.name+', '+r.title.toLowerCase():'The stocks',title:r?r.title:'In the square',nodes:{first:{text:line,leave:back,
   choices:say.map(([say,op,no])=>({say,op,extra:op==='again'?'Stake '+crowns(stake)+' · Win '+crowns(stake*2):'',why:no?'You have '+crowns(g.p.gold||0):''}))}}},pick:c=>{
   const to=c.op
   send('thief',{op:to,who:e.who})
   if(to==='watch')g.sound?.play('guard-whistle',.9)
   else if(to==='pear'){resume();setTimeout(()=>{const p=prisoner?.group.position;if(p)g.sound?.say(pages[e.who].pear,{at:{x:p.x,y:p.y+1.3,z:p.z},rank:3,wait:2})},900);return true}
   else g.sound?.play(to==='out'?'coin':'page',.6)
   if(e.kind==='down')page=null
   if(to==='again'){talk({...e,kind:'gone'},'again');return true}
   talk({...e,kind:'gone'},to);return true
  }})
 }
 // A friend who has earned it stands in the same boards.
 const lock=(e,t)=>{const w=town?.boards;if(!w)return false;e.group.position.set(w.x+.5*sin(w.yaw),w.y,w.z-.5*cos(w.yaw));e.group.rotation.y=PI-w.yaw;locked(e,t,w);return true}
 const api={lock,update,event,near,use,prompt,pose,pinned,running:null,state:()=>({jobs:(g.w.province?.rogues||[]).map(r=>({...r})),near:near(),running:api.running,boards:town?{...town.boards,who:prisoner?.who}:null,coins:drops.length,page})}
 return api
}
