import './tollBell.css'
import * as T from 'three'
import {makeFolk} from './folk.js'
import {makeSkiff} from './boats.js'
import {hemp,ropeGeometry,hang} from './cordage.js'
import {district} from '../shared/streets.js'
import {right} from '../shared/knocks.js'
// A Bell Without a Tongue, as something to be done and not only read. The bell
// hangs in the town gate and says nothing. A string runs from its rope along the
// pier to the last pile, and under the boards sits somebody small with a mallet.
// When it is all over there is a lookout, who rings two for a captain alone and
// three for one with friends.
const {sin,cos,hypot,abs,min,max,exp,PI}=Math
export function makeTollBell(scene,chart,g){
 const port=chart.ports.find(p=>p.id==='west'),town=district(chart.source||chart,port)
 const root=new T.Group();root.name='Toll bell';root.position.set(port.x,0,port.z);root.visible=false;root.updateMatrix();root.matrixAutoUpdate=false;root.matrixWorldAutoUpdate=false;scene.add(root)
 // Everything is laid out in the town's own metres.
 const inner=new T.Group();root.add(inner)
 {const o=town.world(0,0),x=town.world(1,0);inner.position.set(o.x-port.x,0,o.z-port.z);inner.rotation.y=-Math.atan2(x.z-o.z,x.x-o.x);inner.updateMatrix();inner.matrixAutoUpdate=false}
 root.updateWorldMatrix(true,true)
 const at=(x,y,z)=>({...town.world(x,z),y})
 const gate=town.lots.find(l=>l.type==='gate'),floor=gate.y,beam=floor+4.59,HANG=[-1.15,floor+3.82,gate.z+.2]
 const pull=[HANG[0]+.02,floor+1.3,HANG[2]],pile=[-3.62,1.29,37.2],under=at(-1.2,.55,36.6)
 const rope=hemp(),dark=new T.MeshStandardMaterial({name:'Bell iron',color:0x2b2826,roughness:.55,metalness:.75}),bronze=new T.MeshStandardMaterial({name:'Bell bronze',color:0x8a6a3a,roughness:.42,metalness:.85,side:T.DoubleSide})
 // --- The bell --------------------------------------------------------------
 const swing=new T.Group();swing.position.set(...HANG);inner.add(swing)
 const side=[[0,-.1],[.075,-.1],[.15,-.13],[.19,-.2],[.21,-.32],[.235,-.45],[.285,-.56],[.35,-.64],[.352,-.665],[.325,-.66],[.27,-.6],[.215,-.48],[.185,-.33],[.16,-.2],[0,-.16]].map(p=>new T.Vector2(...p))
 const cup=new T.Mesh(new T.LatheGeometry(side.reverse(),36),bronze)
 const yoke=new T.Mesh(new T.BoxGeometry(.62,.13,.13),new T.MeshStandardMaterial({name:'Bell yoke',color:0x4a3222,roughness:.85})),strap=new T.Mesh(new T.TorusGeometry(.07,.018,8,20),dark)
 strap.position.y=-.075;yoke.position.y=.02
 const tongue=new T.Group(),rod=new T.Mesh(new T.CylinderGeometry(.014,.018,.44,8),dark),ball=new T.Mesh(new T.SphereGeometry(.058,14,10),dark);rod.position.y=-.22;ball.position.y=-.45;tongue.add(rod,ball);tongue.position.y=-.17
 const cord=new T.Mesh(ropeGeometry([[0,-.17,0],[.01,-1.3,.012],[.02,-2.5,0]],.014,7),rope),knot=new T.Mesh(new T.SphereGeometry(.038,10,8),rope);knot.position.set(.02,-2.52,0)
 {const n=knot.geometry.attributes.position.count;knot.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(.9),3))}
 swing.add(cup,yoke,strap,tongue,cord,knot)
 for(const e of [-1,1]){const m=new T.Mesh(new T.BoxGeometry(.045,beam-HANG[1]+.09,.016),dark);m.position.set(HANG[0]+e*.27,(beam+HANG[1]-.05)/2,HANG[2]+.075);m.castShadow=true;inner.add(m);m.updateWorldMatrix(true,false);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false}
 // --- The string, with a cork here and a bit of tin there ---------------------
 const posts=[[HANG[0],HANG[1]-.1,HANG[2]],[-2.76,floor+2.98,gate.z+1.95],[-3.72,floor+1.72,6.3],[-3.72,2.05,10.4],[-3.68,1.95,15.2],[-3.66,1.92,22],[-3.66,1.9,28.7],[-3.66,1.86,33.6],pile,[-3.7,.2,37.25]],lines=new T.Group(),tags=[]
 const corkGeo=new T.CylinderGeometry(.022,.022,.055,8),tinGeo=new T.CylinderGeometry(.034,.034,.004,12)
 const corkMat=new T.MeshStandardMaterial({name:'Cork',color:0xa57d4e,roughness:.95}),tinMat=new T.MeshStandardMaterial({name:'Tin tag',color:0xb9bdbd,roughness:.35,metalness:.9})
 inner.add(lines);lines.matrixAutoUpdate=false;lines.updateWorldMatrix(true,false)
 for(let i=0;i<posts.length-1;i++){
  const last=i===posts.length-2,pts=hang(posts[i],posts[i+1],last?0:.11,8),m=new T.Mesh(ropeGeometry(pts,.0065,4,[1,.93,.8]),rope);lines.add(m);m.updateWorldMatrix(true,false);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
  if(last)continue
  for(const k of [3,5]){
   const p=pts[k],cork=(i*2+k)%3,t=new T.Mesh(cork?corkGeo:tinGeo,cork?corkMat:tinMat)
   t.position.set(p[0],p[1]-.045,p[2]);t.rotation.set(cork?PI/2:PI/2+.2,0,cork?0:.4);lines.add(t);tags.push({t,y:p[1]-.045,f:i*2+k})
  }
 }
 lines.visible=false;lines.matrixWorldAutoUpdate=false
 for(const o of [cup,yoke,rod,ball])o.castShadow=true
 // --- Under the boards ----------------------------------------------------------
 let punt=null
 const hid=[-1.4,37],out=[-5.35,35.2]
 function boat(){
  const skiff=makeSkiff(),r=new T.Group();skiff.scale.setScalar(.8);r.add(skiff);inner.add(r)
  const folk=makeFolk({root:r,site:{id:'toll',yaw:0},toWorld:(x,z)=>{const p=town.world(r.position.x+x,r.position.z+z);return p}},[{id:'tansy',name:'Tansy',as:'lass',size:.66,dye:0x5f7c8c,x:0,z:.12,y:.02,a:PI*.5,pose:'sit',sits:.33,turns:true,far:60}])
  punt={r,skiff,folk,k:0,want:0,moored:0,beat:0,pull:0};return punt
 }
 // --- What has happened -------------------------------------------------------------
 const book=()=>g.p?.quests,path=()=>book()?.done?.toll,whole=()=>!!path(),begun=()=>!!book()?.open?.toll?.path?.length
 const cut=()=>{const p=path();return !!p&&p.at(-1)===1&&p.length>1},friendly=()=>path()?.length===2
 let sway=0,spin=0,tremble=0,rung=-99,told=false,step=null,shown=false,sleep=0,was=null,hailed=-999,queue=[]
 const later=(s,f)=>queue.push({at:g.clock+s,f})
 const knock=(v=.9,where=under)=>{g.sound?.emit?.('knock',{v,at:where,rate:.86});tremble=1;const p=at(-1.2,0,36.6);g.ripple?.(p.x,p.z,.5)}
 function toll(n=1){
  const p=at(...HANG)
  for(let i=0;i<n;i++)later(i*1.25,()=>{spin+=2.3*(i%2?-1:1);g.sound?.emit?.('bell-town',{v:1.1,at:p})})
 }
 function ring(){
  if(g.clock-rung<1.2)return;rung=g.clock
  if(whole()){toll(1);if(!told){told=true;later(2,()=>pattern(.7));later(3.2,()=>g.note('Two knocks from under the pier. Then three'))}return}
  spin+=1.7;g.sound?.emit?.('knock',{v:.55,at:at(...HANG),rate:.7})
  if(!told){told=true;g.places?.say('The toll bell','It swings, and makes no sound at all. Somebody has had its tongue out. The boy at the inn may know who.',{kind:'A bell without a tongue',time:6})}
  else g.note('Nothing. It has no tongue')
 }
 // Two, a breath, and three.
 const beats=[0,.34,1.18,1.52,1.86]
 const pattern=v=>beats.forEach(b=>later(b,()=>knock(v)))
 // --- Answering her ----------------------------------------------------------------
 const card=typeof document==='undefined'?null:document.body.appendChild(Object.assign(document.createElement('div'),{id:'knocks'}))
 if(card)card.innerHTML='<p></p><div><i></i><i></i><b></b><i></i><i></i><i></i></div>'
 const pips=()=>[...card.querySelectorAll('i')]
 function face(text,n=0,mood=''){card.className='on '+mood;card.querySelector('p').innerHTML=text;pips().forEach((e,i)=>e.classList.toggle('in',i<n))}
 function listen(then){
  step={then,taps:[],misses:0,ready:g.clock+2.6,from:{x:g.walker.x,z:g.walker.z}}
  face('<em>Listen</em>');later(.45,()=>step&&pattern(1))
  beats.forEach((b,i)=>later(.45+b,()=>step&&!step.taps.length&&face('<em>Listen</em>',i+1,'hers')))
  later(2.75,()=>step&&!step.taps.length&&face('Answer her'))
 }
 function tap(){
  const s=step;if(!s||g.clock<s.ready)return
  if(s.taps.length&&g.clock-s.taps.at(-1)>2.4)s.taps=[]
  s.taps.push(g.clock);const q=g.walker;g.sound?.emit?.('knock',{v:.8,at:{x:q.x,y:q.y,z:q.z},rate:1.12});g.shake?.(.05)
  face('Answer her',s.taps.length)
  if(s.taps.length<5)return
  if(right(s.taps)||s.misses>1){
   face('She heard you',5,'yes');s.ready=1e9;later(.7,()=>pattern(1));later(3,()=>{const t=s.then;card.className='';step=null;t()})
  }else{
   s.misses++;s.taps=[];s.ready=g.clock+3.6;face('<em>A giggle from under the boards. Two, a breath, then three</em>',0,'no')
   later(1.3,()=>{if(step)pattern(1)});later(3.5,()=>step&&!step.taps.length&&face('Answer her'))
  }
 }
 const stop=()=>{step=null;if(card)card.className=''}
 // --- The tongue in the fire ----------------------------------------------------------
 let steam=null
 function rake(where,then){
  const n=9,geo=new T.PlaneGeometry(1,1),list=[]
  const map=cloud(),grp=new T.Group();grp.position.set(where.x,where.y+.2,where.z);scene.add(grp)
  for(let i=0;i<n;i++){const m=new T.Mesh(geo,new T.MeshBasicMaterial({name:'Steam',map,transparent:true,depthWrite:false,opacity:0,color:0xdfe4e4}));m.userData={f:i/n,x:(i*.37%1-.5)*.5,z:(i*.73%1-.5)*.4};grp.add(m);list.push(m)}
  steam={grp,list,geo,t:0}
  g.sound?.emit?.('hiss',{v:1,at:where});later(.12,()=>g.sound?.emit?.('sizzle',{v:1,at:where}));g.shake?.(.04)
  g.note('You roll it out of the coals with your boot');step={wait:true};later(1.9,()=>{step=null;then()})
 }
 // A scene comes before the page it belongs to, once.
 const done=new Set()
 const scenes={
  'toll/slate':(one,then)=>listen(then),
  'toll/camp':(one,then)=>rake(one.at,then)
 }
 function before(key,one,then){
  if(step)return true
  if(done.has(key)||!scenes[key]||!g.walker||!one)return false
  done.add(key);scenes[key](one,then);return true
 }
 // --- Every frame ------------------------------------------------------------------
 function update(dt,camera,night=0){
  const t=g.clock;for(let i=queue.length-1;i>=0;i--)if(t>=queue[i].at){const [q]=queue.splice(i,1);q.f()}
  if(steam){
   steam.t+=dt;for(const m of steam.list){const {f,x,z}=m.userData,k=max(0,steam.t*1.15-f*.6),l=k/1.9;m.visible=k>0&&l<1;if(!m.visible)continue;m.position.set(x*(1+l),l*2.1,z*(1+l));m.scale.setScalar(.35+l*1.5);m.material.opacity=.5*min(1,k*5)*(1-l)**1.4;m.quaternion.copy(camera.quaternion)}
   if(steam.t>2.6){steam.grp.removeFromParent();steam.geo.dispose();for(const m of steam.list)m.material.dispose();steam=null}
  }
  if(step&&!step.wait&&(!g.walker||g.walker.swim||hypot(g.walker.x-step.from.x,g.walker.z-step.from.z)>5||g.mode!=='play'&&g.mode!=='nav')){done.delete('toll/slate');stop()}
  const eye=camera.position,near=hypot(eye.x-port.x,eye.z-port.z)<190
  root.visible=near;if(!near){root.matrixWorldAutoUpdate=false;return watch(t)}
  spin+=(-sway*21-spin*.62)*dt;sway+=spin*dt;swing.rotation.x=max(-.8,min(.8,sway));tongue.rotation.x=-swing.rotation.x*1.15
  tongue.visible=whole()
  tremble*=exp(-dt*2.4);lines.visible=(begun()||whole())&&!cut();lines.matrixWorldAutoUpdate=lines.visible
  if(lines.visible)for(const q of tags){q.t.position.y=q.y+.012*sin(t*31+q.f*2)*tremble+.004*sin(t*1.3+q.f);q.t.rotation.y=.5*sin(t*1.7+q.f)+tremble*sin(t*27+q.f)}
  root.matrixWorldAutoUpdate=lines.visible||!!punt?.r.visible||Math.abs(sway)>1e-4||Math.abs(spin)>1e-4
  // The boat comes out once the thing has been talked over, and stays about.
  const here=((q=>q?.[0]===1&&q.length>1)(book()?.open?.toll?.path)||whole())&&night<.6&&!step
  if((here||punt)&&!punt)boat()
  if(punt){
   punt.k+=((here?1:0)-punt.k)*(1-exp(-dt*.75));const e=punt.k,go=abs((here?1:0)-e)
   punt.r.visible=e>.02;const x=hid[0]+(out[0]-hid[0])*e,z=hid[1]+(out[1]-hid[1])*e,bob=g.wave?.(x,z)||0
   punt.r.position.set(x,.02+.05*sin(t*.9)+bob*0,z);punt.r.rotation.set(.02*sin(t*1.1),(1-e)*1.2+.1*sin(t*.37),.03*sin(t*.8))
   punt.pull+=((go>.06?.8:0)-punt.pull)*Math.min(1,dt*4);punt.beat+=dt*4.4*Math.min(1,punt.pull*3);punt.skiff.oars(punt.pull,punt.pull,punt.beat,punt.pull>.05?1:0,dt,night);if(punt.r.visible)punt.folk.update({t,g,camera,night})
  }
  watch(t)
 }
 // Two for a captain alone, three with friends.
 function watch(t){
  const v=g.helm?.vessel||(!g.walker&&g.p?.ship?.active?g.p.ship:null);if(!v||!whole()||cut())return was=null
  const d=hypot(v.x-port.x,v.z-port.z)
  if(was!=null&&was>210&&d<=210&&t-hailed>240){hailed=t;const n=(g.players?.length||1)>1?3:2;toll(n);later(1.4,()=>g.note(n>2?'Three bells from Still Water. Fen has seen you, and your friends':'Two bells from Still Water. Fen has seen you'))}
  was=d
 }
 // --- With E --------------------------------------------------------------------------
 function near(){
  const q=g.walker;if(!q||q.swim||q.deck||g.p.flight)return null
  if(step)return step.wait?{busy:true}:{knock:true}
  const p=at(...pull),dx=p.x-q.x,dz=p.z-q.z,d=hypot(dx,dz)
  return d<2.3&&abs(q.y-floor)<1.2&&(d<.6||(dx*sin(q.yaw)-dz*cos(q.yaw))/d>.72)?{bell:true,...p}:null
 }
 return {update,near,before,ring,stop,verb:o=>o.knock?'Knock on the boards':'Ring the toll bell',use:o=>o.knock?tap():o.bell&&ring(),get busy(){return !!step},
  state:()=>({step:step&&{taps:step.taps?.length,misses:step.misses,wait:!!step.wait},whole:whole(),strings:lines.visible,punt:punt?.k||0,sway:+sway.toFixed(3)})}
}
let puffs
function cloud(){
 if(puffs)return puffs
 const c=Object.assign(document.createElement('canvas'),{width:64,height:64}),x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,31)
 r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.5,'rgba(255,255,255,.28)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64)
 return puffs=new T.CanvasTexture(c)
}
