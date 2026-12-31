import {pad,cap,buttonNames} from './pad.js'
import {blows as tells} from '../shared/combat.js'
import {crowns} from '../shared/purse.js'
import {pursuer,range} from '../shared/navy.js'
import * as T from 'three'
import {uniform} from './watchPath.js'
import {uniformOf} from '../shared/armourRack.js'
import {dressArmour} from './armourFit.js'
import {actorAction,actorStep} from './tread.js'
import {makePerson} from './people.js'
import {dyed} from './figures.js'
import {softShadows} from './portsAir.js'
import {parryCue} from './edgeFeel.js'
import {watches,charges,sentence,armed,decisionTime,arrestMoveTime,justicePhase} from '../shared/justice.js'
import '../shared/lawPlaces.js'
import {makeBeast} from './beasts.js'
import {dressHorse,sit} from './rides.js'
import './justice.css'

export function justiceKey(g,key,send){
 if(!g.walker||!g.p?.justice?.level||g.mode!=='play')return false
 if(key!=='KeyP')return false
 const j=g.p.justice
 if(armed(g.p)&&j.pursuit&&g.p.gold>=j.fine)g.stowTool?.()
 send('justice',{op:'pay'})
 return true
}

const {min,max,hypot,atan2,sin,cos}=Math
const pct=n=>Math.round(100*max(0,min(1,n)))+'%'
const seal=`<svg viewBox="0 0 34 42" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round">
 <path d="M2 6L17 2l15 4v15Q30 32 17 40Q4 32 2 21Z" fill="#091516" stroke-width="1.5"/>
 <path d="M5 9l12-3 12 3v12q-2 9-12 15Q7 30 5 21Z" opacity=".55"/>
 <path d="M17 10v17m-5 0h10M8 15l9-2 9 2M11 15l-4 7h8Zm12 0-4 7h8Z" stroke-width="1.4"/>
 <path d="M7 22q4 5 8 0m4 0q4 5 8 0M15 30h4" fill="currentColor"/>
</svg>`

// An officer of the watch, in the colours of their own town.
function officer(e){
 const {kind,look,height}=uniform(e.id,new T.Color(watches[e.port].colour).offsetHSL(0,-.22,-.08).getHex())
 const a=makePerson('vanguard',kind),mesh=a.group.children[0]
 a.group.scale.setScalar(height)
 const head=a.group.getObjectByName('head')
 let ease=1
 // On a quiet beat they look about them.
 a.relax=(e,dt,now,clock)=>{
  if(e.down)return
  const ready=e.target||e.wind||e.swung>now-.6||e.stun>now
  ease=T.MathUtils.damp(ease,ready?0:1,ready?9:2,dt)
  head.rotation.y+=ease*(.3*sin(clock*.61+e.id)+.16*sin(clock*1.37+e.id*2))
 }
 mesh.material=dyed(kind,look)
 // The officer on the first beat wears the local outfitter's best work.
 const suit=e.port==='thorn'?'lakeguard':e.port==='kiln'?'stove':e.port==='crown'?'storm':null
 if(suit&&Math.abs(e.id)%100===1)dressArmour(a,uniformOf(suit,3))
 a.group.name=watches[e.port].name
 a.group.position.set(e.x,e.y,e.z)
 a.group.rotation.y=e.angle
 a.dispose=()=>{
  a.group.removeFromParent()
  mesh.skeleton.dispose()
  a.tag.remove()
 }
 return a
}
// A patrol comes in from the country on horseback. The horse stays where
// its rider got down.
function ridden(scene,a,e){
 const horse=makeBeast('horse',{seed:Math.abs(e.id)%7/7}),root=new T.Group(),seat=new T.Vector3()
 const tack=dressHorse(horse,true)
 root.add(horse.group,a.group);scene.add(root)
 return {root,
  pose(at,angle,dt,now,speed,far){
   root.position.copy(at);root.rotation.y=angle;a.group.position.set(0,0,0);a.group.rotation.set(0,0,0)
   horse.update(now,dt,speed,{look:0},far);tack(far)
   const hips=horse.bones.hips;hips.updateMatrix();seat.set(0,1.74-horse.rest.y,.17-horse.rest.z).applyMatrix4(hips.matrix)
   a.update(now,0,0,false,null,now)
   sit(a,[seat.x,seat.y,seat.z],{thigh:.62,calf:-.84,apart:.66,lean:hips.rotation.x,roll:hips.rotation.z})
  },
  step(dt,now,far){horse.update(now,dt,0,{look:0},far);tack(far)},
  down(){scene.add(a.group)},
  remove(){root.removeFromParent()}}
}
function panel(g,status,voice,now,sea){
 const {p}=g,j=p.justice
 const inCustody=j?.until>g.w.time
 const wanted=j?.level>0
 const warning=j?.warning&&armed(p)
 const hunter=sea&&pursuer(p.ship,g.w.fleet.enemies)
 status.hidden=!(wanted||warning||inCustody||hunter)
 status.classList.toggle('confronted',!!(inCustody||warning||j?.pursuit))
 // Said once, properly. After that it is a mark in the corner until somebody in a town takes it up.
 const phase=wanted?justicePhase(j,now):null,law=wanted?watches[j.port].name:''
 const news=wanted?[j.charge,j.level,j.offenseAt,phase.phase].join():'';if(status.news!==news){status.news=news;status.told=g.clock}
 const small=!sea&&!j?.edge&&wanted&&!inCustody&&!warning&&!j.pursuit&&(g.clock-status.told>8||!!g.walker?.deck)
 status.classList.toggle('small',small)
 if(!status.hidden){
  let label,hint,progress,tone
  const left=t=>max(0,Math.ceil(t-now))+'s'
  if(inCustody){
   label=(j.boards?'In the stocks  ·  ':'In custody  ·  ')+left(j.until)
   hint='Serving time instead of paying  ·  Gear safe'
   progress=(j.until-now)/j.duration
   tone='held'
  }else if(hunter){
   const seen=g.hunterInView?.id===hunter.id&&g.clock-g.hunterInView.at<.2
   label=seen?'In pursuit':'In pursuit  ·  '+hunter.name.replaceAll('&','&amp;').replaceAll('<','&lt;')
   hint=Math.round(range(p.ship,hunter))+' m'+(wanted?'  ·  Unpaid fine  ·  '+crowns(j.fine):'')
   tone='chased';progress=0
  }else if(wanted){
   const stow=armed(p)
   const pay=p.gold>=j.fine?(pad.on?cap(buttonNames[pad.map.map]):'<kbd>P</kbd>')+' '+(stow?'Put it away and pay ':'Pay ')+crowns(j.fine):'You are '+(j.fine-p.gold)+' short of the fine'
   // Whose warrant, what for, and what can be done about it.
   label=law+'  ·  '+(charges[j.charge]||'Wanted');tone=phase.tone
   if(phase.phase==='arrest'){
    label=phase.label
    hint=(pad.on?cap(buttonNames[pad.map.dodge]):'<kbd>V</kbd>')+' Break free or pull away'
    progress=(j.grab.until-now)/arrestMoveTime
   }else if(phase.phase==='searching'){
    hint='They have lost sight of you  ·  Stay hidden, or '+pay
    progress=1
   }else if(phase.phase==='chased'){
    hint=(j.arrest&&!stow?'Arrest in '+left(j.arrest)+'  ·  ':'')+pay+'  ·  Or run, or fight'
    progress=j.arrest&&!stow?(j.arrest-now)/decisionTime:1
   }else if(!sea&&j.patrol){
    label=law+' riders are coming'
    hint='Get away, or wait and answer them';progress=1
   }else if(!sea&&j.edge){
    label='Wanted in '+j.edge
    hint=pay;progress=1
   }else{
    hint=sea?'No active chase  ·  Pay '+crowns(j.fine)+' at any town watch':'No longer chased  ·  Go back to pay '+crowns(j.fine)+' or serve time'
    progress=1
   }
  }else{
   label=j.aimed?'Lower your weapon':'Watch warning'
   hint=(pad.on?cap(buttonNames[pad.map.wheel]):'<kbd>R</kbd>')+' Put it away'
   progress=j.heat/watches[j.port].patience
   tone='warn'
  }
  const rank=wanted?'<i aria-label="Wanted level '+j.level+' of 3">'+'◆'.repeat(j.level)+'◇'.repeat(3-j.level)+'</i>':''
  const html=small?seal+'<div><strong>'+(phase?.short||'Wanted')+rank+'</strong></div>':seal+'<div><strong>'+label+rank+'</strong><span>'+hint+'</span></div>'
  if(status.last!==html){
   status.firstChild.innerHTML=html;status.last=html;status.dataset.tone=tone
  }
  status.style.setProperty('--watch-progress',pct(progress))
 }

 // Nearby crewmates can hear a challenge, without being shown someone
 // else's warrant, controls or sentence. Prioritise one's own warning.
 if(sea){voice.hidden=true;return}
 let speaker=j?.silence>now?p:null
 if(!speaker)for(const other of g.players){
  if(other.id===p.id||!other.travel||!(other.justice?.silence>now))continue
  if(hypot(g.walker.x-other.travel.x,g.walker.z-other.travel.z)<14){speaker=other;break}
 }
 voice.hidden=!speaker||g.options.subtitles===false
 if(!voice.hidden){
  const r=speaker.justice,line=r.line
  if(voice.last!==line){
   voice.last=line
   voice.querySelector('b').textContent=watches[r.voicePort||speaker.district||r.port]?.name||'Town watch'
   voice.querySelector('span').textContent='“'+line+'”'
  }
 }
}

// The warrant changes every second. Keep the button outside the changing
// text so a finger stays on the same ring for the whole hold.
function watchAnswer(g,status,scene){
 status.innerHTML='<div class="watch-notice"></div><button class="watch-yield" hidden><b></b>Hold to surrender <em></em></button>'
 const button=status.lastChild,key=button.lastChild
 let finger=null,held='',start=0,blocked=false
 button.onpointerdown=e=>{
  if(e.button||finger!==null)return
  e.preventDefault();e.stopPropagation()
  finger=e.pointerId;button.setPointerCapture(finger)
 }
 button.onlostpointercapture=e=>{if(e.pointerId===finger)finger=null}
 scene.setAttribute('role','status')
 scene.innerHTML='<strong></strong><span></span><span></span>'
 return (foot,now)=>{
  const j=g.p?.justice,inside=foot&&j?.until>now
  scene.hidden=!(inside&&now-j.settled<4.5)
  if(!scene.hidden&&scene.settled!==j.settled){
   scene.settled=j.settled
   const town=j.town||'this town'
   scene.firstChild.textContent=j.how==='caught'?'The watch of '+town+' arrested you.':'You surrendered to the watch of '+town+'.'
   scene.children[1].textContent=(j.assessed?'Fine: '+crowns(j.assessed)+'  ·  ':'')+'Serving '+j.duration+' seconds instead.'
   scene.lastChild.textContent='Your gear is safe. Wait here until the watch lets you go.'
  }
  const ready=foot&&!g.waking&&!g.p.down&&!g.walker.ride&&!g.walker.swim&&j?.level&&j.pursuit&&!j.searching&&!document.hidden
  button.hidden=!ready
  if(ready){
   const label=pad.on?cap(buttonNames[pad.map.quests]):'<kbd>Backspace</kbd>'
   if(key.label!==label){key.label=label;key.innerHTML=label}
  }
  const source=g.yieldHeld?.()?'key':pad.on&&pad.down('quests')?'pad':finger!==null?'touch':''
  if(!source)blocked=false
  if(!ready||!source||blocked){
   if(!ready){blocked=!!source;finger=null}
   if(held){held='';button.style.removeProperty('--yield-progress')}
   return
  }
  if(held!==source){held=source;start=performance.now()}
  const progress=(performance.now()-start)/1400
  button.style.setProperty('--yield-progress',pct(min(1,progress)))
  if(progress<1)return
  blocked=true
  if(source==='pad')pad.take('quests')
  g.stowTool?.()
  g.report('justice',{op:'surrender'})
 }
}

export function makeJustice(scene,g){
 // On their feet, and so able to be hit.
 const standing=g.watchmen=[]
 const visible=new Set(),actors=new Map(),screen=new T.Vector3()
 const hud=document.getElementById('hud')||document.createDocumentFragment()
 function element(name,tag='div'){
  const el=document.createElement(tag)
  el.className=name;el.hidden=true;hud.append(el)
  return el
 }
 const status=element('watch-status'),voice=element('watch-speech')
 status.setAttribute('role','status')
 const answer=watchAnswer(g,status,element('watch-sentence'))
 voice.innerHTML='<b></b><span></span>'
 let last=-1,at=0,shadows
 const flat={lots:[],level:()=>0}
 return function watch(dt,camera,helm){
  const v=g.w.province?.justice,now=g.w.time
  if(last!==now){last=now;at=g.clock}
  const time=now+min(.1,g.clock-at)
  const foot=helm.ashore&&g.walker&&g.mode==='play'
  const sea=g.mode==='nav'&&!helm.yard||foot&&!!g.walker.deck
  if(sea||foot){
   const box=sea?document.body:hud
   if(status.parentNode!==box)box.append(status)
   status.classList.toggle('afloat',!!sea)
   panel(g,status,voice,time,sea)
  }
  else status.hidden=voice.hidden=true
  answer(foot&&!sea,now)
  visible.clear();standing.length=0
  for(const e of v?.guards||[]){
   const r=hypot(helm.x-e.x,helm.z-e.z)
   if(e.down||r>(g.p.tool==='rifle'?205:145))continue
   visible.add(e.id)
   let a=actors.get(e.id)
   if(!a){
    a=officer(e)
    a.tag=element('watch-guard')
    a.tag.innerHTML='<span></span><i></i>'
    actors.set(e.id,a);scene.add(a.group)
   }
   const {group,tag}=a
   const at=actorStep(a,e,g.w)
   group.children[0].castShadow=r<29
   if(e.mounted&&!a.horse){a.horse=ridden(scene,a,e);a.astride=true}
   if(a.astride&&e.mounted)a.horse.pose(at,at.angle??e.angle,dt,g.clock,at.speed,r)
   else{
    if(a.astride){a.horse.down();a.astride=false}
    a.horse?.step(dt,g.clock,r)
    group.position.copy(at)
    group.rotation.set(0,at.angle??e.angle,0)
    a.update(now,min(1,at.speed*.32),0,e.block,actorAction(a,e,now),now)
   }
   a.group.shotId=e.id
   if(!e.down)standing.push([e,a])
   a.relax(e,dt,now,g.clock)
   // Do not float hostile bars over peaceful guards or bystanders.
   const striking=e.wind>now&&e.target===g.p.id
   const focused=e.target===g.p.id&&g.p.justice?.level
   tag.hidden=!(foot&&(focused||e.hp<e.maxHp)&&r<14&&e.hp>0)
   if(tag.hidden)continue
   screen.copy(at);screen.y+=a.astride?3:2.16;screen.project(camera)
   if(striking){
    // Maintain the attack tell even if a second guard comes from behind.
    if(screen.z>1||screen.z<0||Math.abs(screen.x)>.88||Math.abs(screen.y)>.55){
     const a=atan2(e.x-helm.x,helm.z-e.z)-helm.yaw
     screen.set(.34*sin(a),.33*cos(a),0)
    }
   }else if(screen.z>1||screen.z<0||Math.abs(screen.x)>.95||Math.abs(screen.y)>.55){
    tag.hidden=true;continue
   }
   tag.style.left=(50+screen.x*50)+'%'
   tag.style.top=(50-screen.y*50)+'%'
   const parry=striking&&parryCue(g.p,e.move,e.wind-time,atan2(e.x-helm.x,helm.z-e.z)-helm.yaw)
   const line=e.move==='arrest'&&striking?'Arrest · Dodge':parry?'Parry':striking?(e.move==='shot'?'Shot · Dodge':tells[e.move]?.[4]||'Strike'):e.open>now?'Open':e.stun>now?'Staggered':e.block?'Braced':''
   if(line!==tag.last||tag.hp!==e.hp){
    tag.hp=e.hp;tag.firstChild.textContent=(line?line+' · ':'')+e.hp+' / '+e.maxHp
    tag.classList.toggle('strike',striking)
    tag.classList.toggle('parry',parry)
    tag.last=line
   }
   tag.style.setProperty('--watch-progress',pct(striking?1-(e.wind-time)/e.duration:e.hp/e.maxHp))
  }
  for(const [id,a] of actors)if(!visible.has(id)){
   a.horse?.remove();a.dispose()
   actors.delete(id)
  }
  if(actors.size){
   // Room for every officer of a city watch and the riders besides.
   shadows??=softShadows(scene,flat,48)
   shadows.update([...actors.values()].filter(a=>!a.astride).slice(0,48))
  }else if(shadows){
   shadows.dispose();shadows=null
  }
 }
}
