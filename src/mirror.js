import {MathUtils as M} from 'three'
import {bodies,parts,lookOf} from '../shared/looks.js'
import {chest,wears,garments,outfit} from './wardrobe.js'
import {dressed,paint,same,eldest} from './dress.js'
import {present} from './figures.js'
import {dyeSleeve} from './props.js'
import './mirror.css'
// Seeing oneself. The eye steps out in front, and there one stands, in the same
// light as everything else, and may change one's mind about the coat.
const {sin,cos,atan2,min,max,PI,exp,random,floor}=Math,hex=v=>'#'+v.toString(16).padStart(6,'0')
export function makeMirror(g,{send,modal,resume,page}){
 let worn=null,me=null,k=0,going=false,look=null,spin=0,turn=0,at=null,side=0,drag=null,saved='',first=null
 const names={top:'Coat',bottom:'Trousers',second:'Scarf and belt',hair:'Hair'},label=(as,i)=>({goodwife:{second:'Apron',hair:'Headscarf',bottom:'Skirt'},crone:{hair:'Headscarf'},maid:{second:'Sash',bottom:'Skirt'},docker:{second:'Vest'},sailor:{top:'Shirt'},deckhand:{top:'Shirt'}}[as]?.[garments[i]]||names[garments[i]])
 const mine=()=>({id:g.p.id,look,gear:g.p.gear,skills:g.p.skills,tool:'hands'})
 // Somewhere there is room to stand back from oneself.
 function room(q){
  const free=a=>{for(let r=.8;r<=3.6;r+=.4){const x=q.x+sin(a)*r,z=q.z-cos(a)*r;if(g.solid?.(x,z)||Math.abs((g.floorAt?.(x,z,q.y)??q.y)-q.y)>1.1)return r}return 9}
  let best=q.yaw,far=0;for(const o of [0,.4,-.4,.8,-.8,1.3,-1.3,2,-2,2.7,-2.7,PI]){const r=free(q.yaw+o);if(r>far+.3){far=r;best=q.yaw+o}if(far>3.6)break}
  return {yaw:best,r:min(3.35,max(1.7,far-.45))}
 }
// The first time is on the pier, before anybody has said a word; then says what comes next.
 function open(o={}){
  const q=g.walker
  if(!q||q.swim||q.deck||g.p.down||g.p.flight)return false
  g.stowTool?.();look={...lookOf(g.p,eldest(g.players,g.p))};if(look.deal!=null)look=plain(look)
  first=o.then||null;saved=JSON.stringify(look);const r=room(q);at={x:q.x,y:q.y,z:q.z,...r};spin=.35;turn=0;going=false;k=0;draw();return true
 }
 // What was dealt, written out, so that one thing of it can be changed.
 function plain({as,deal}){let h=2166136261;for(const c of 'player'+deal)h=Math.imul(h^c.charCodeAt(0),16777619)
  const {shape,...o}=outfit(as,()=>{h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9|0;return ((h^h>>>13)>>>0)/4294967296});for(const n in o)if(o[n]==null)delete o[n];return {as,...o}}
 function draw(){
  page('mirror')
  const swatch=(part,list)=>`<div class="mr-row"><span>${label(look.as,garments.indexOf(part))}</span><div class="mr-dyes"><button class="none ${look[part]==null?'on':''}" data-mr="${part}/" aria-label="As it is"></button>${list.map(v=>`<button style="--c:${hex(v)}" class="${look[part]===v?'on':''}" data-mr="${part}/${v}" aria-label="${hex(v)}"></button>`).join('')}</div></div>`
  const tone=['#e2b592','#dfae8c','#c08d6c','#93654a','#6a4632','#4a3024'],dark=['#8a5a41','#a06c4f','#c79273','#b07f60','#6d4633','#8a5a41']
  const skins=chest.tone(look.as)[1][0]>1.1?dark:tone
  modal(first?'How you look':'Your reflection',`<div class="mr"><div class="mr-who"><button data-mr="as/-1" aria-label="Previous">‹</button><strong>${bodies.find(b=>b[0]===look.as)?.[1]||''}</strong><button data-mr="as/1" aria-label="Next">›</button></div>
  <div class="mr-row"><span>Skin</span><div class="mr-dyes">${skins.map((c,i)=>`<button style="--c:${c}" class="${(look.skin||0)===i?'on':''}" data-mr="skin/${i}" aria-label="Skin ${i+1}"></button>`).join('')}</div></div>
  ${garments.map((p,i)=>wears(look.as,i)?swatch(p,p==='hair'&&!chest.covered.has(look.as)?chest.hair:chest.wool):'').join('')}
  <div class="mr-foot"><button class="secondary" data-mr="deal/">Surprise me</button><button class="action" data-mr="done/">That is me</button></div><p class="hint">Drag, or ← →, to turn round${first?'<br>You can change this later: Esc, then How you look':''}</p></div>`,first?'New character':'How you look')
  const d=document.getElementById('dialog');d.classList.add('mirror')
  d.querySelector('.mr').onclick=e=>{const b=e.target.closest('[data-mr]');if(b)pick(...b.dataset.mr.split('/'))}
 }
 function pick(part,v){
  const n=bodies.findIndex(b=>b[0]===look.as)
  if(part==='done'){close();return resume()}
  if(part==='as'){look={...look,as:bodies[(n+ +v+bodies.length)%bodies.length][0]};if(look.hair!=null&&!(chest.covered.has(look.as)?chest.wool:chest.hair).includes(look.hair))delete look.hair}
  else if(part==='deal'){const as=bodies[floor(random()*bodies.length)][0],{shape,...o}=outfit(as,random);look={as};for(const k in o)if(o[k]!=null)look[k]=o[k]}
  else if(part==='skin')look={...look,skin:+v};else{look={...look};if(v==='')delete look[part];else look[part]=+v}
  g.sound?.play?.('cloth',.5);if(part==='as'||part==='deal'){turn=0;spin=-.8}
  const was=document.activeElement?.dataset?.mr;draw();if(was)document.querySelector(`[data-mr="${was}"]`)?.focus()
 }
 function close(){if(!look)return;if(JSON.stringify(look)!==saved){g.p.look=look;send('look',look)}going=true;const f=first;first=null;f?.()}
 function key(code){
  if(!look||going)return false
  if(['ArrowLeft','KeyA'].includes(code)){side=-1;return true}if(['ArrowRight','KeyD'].includes(code)){side=1;return true}
  return false
 }
 function gone(){me?.group.removeFromParent();me=null;at=null;look=null;going=false}
 function update(dt,held){
  const own=g.p&&lookOf(g.p,eldest(g.players,g.p)),coat=(look||own)?.top??null;if(coat!==worn)dyeSleeve(worn=coat)
  if(!at)return
  {const d=document.getElementById('dialog');if(!going&&(d.hidden||!d.classList.contains('mirror')))close()}
  side=held('ArrowLeft')||held('KeyA')?-1:held('ArrowRight')||held('KeyD')?1:0;turn+=side*dt*2.6
 }
 function pose(camera,scene,dt,q){
  if(!at)return
  k=going?max(0,k-dt/.5):min(1,k+dt/.8);if(!k&&going)return gone()
  if(me&&me.as!==look.as){me.group.removeFromParent();me=null}
  if(!me){me=dressed(mine(),false);me.as=look.as;scene.add(me.group);me.group.traverse(o=>{if(o.isMesh)o.frustumCulled=false})}
  else if(!same(me,mine(),false)){paint(me,look,present(look.as));me.sig=JSON.stringify(look)}
  const e=k*k*(3-2*k),a=at.yaw
  me.group.position.set(at.x,at.y,at.z);spin+=(turn-spin)*(1-exp(-dt*7));me.group.rotation.y=-a+spin+.24;me.group.visible=k>.35
  me.update(g.clock,0,0,false,mine(),g.w.time)
  // Set to one side, so that the clothes on the page are not over the ones on the figure.
  const r=at.r,wide=camera.aspect>1.1,fov=2*M.radToDeg(Math.atan(1.12/r)),off=wide?.21*camera.aspect*1.12*2:0
  const x=at.x+sin(a)*r,z=at.z-cos(a)*r,yaw=-a+PI
  const s=wide?off/r*.5:0
  camera.position.lerp({x,y:at.y+1.02,z},e)
  camera.rotation.set(M.lerp(camera.rotation.x,-.035,e),M.lerp(camera.rotation.y,camera.rotation.y+atan2(sin(yaw-s-camera.rotation.y),cos(yaw-s-camera.rotation.y)),e),0,'YXZ')
  camera.fov+=(fov-camera.fov)*e;camera.updateProjectionMatrix()
  g.keyLight={x:x+cos(a)*1.1,y:at.y+2.1,z:z+sin(a)*1.1,k:e}
 }
 addEventListener('pointerdown',e=>{if(at&&!e.target.closest?.('.panel'))drag=e.clientX})
 addEventListener('pointermove',e=>{if(drag!=null&&at){turn+=(e.clientX-drag)*.011;drag=e.clientX}})
 addEventListener('pointerup',()=>drag=null)
 return {open,close,key,update,pose,get on(){return !!at}}
}
