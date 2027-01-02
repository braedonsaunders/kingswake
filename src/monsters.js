// A meeting with a monster as it is seen, heard and fought from the deck. All
// of it follows from the meeting the server keeps and the lake's own clock.
import {monsters,toWorld} from '../shared/monsters.js'
import {armPath,alive,body,radius,points,windup,slam,deckAt,headCentre,reared} from '../shared/kraken.js'
import {specs} from '../shared/navy.js'
import {swingTime} from '../shared/reach.js'
import {gifts} from '../shared/greatBeasts.js'
import {owns,holdTool} from '../shared/kit.js'
import {makeKraken} from './krakenBody.js'
import {flock} from './gulls.js'
import {pad,cap} from './pad.js'
import './monsters.css'

const {sin,cos,min,max,hypot,PI,random}=Math
const blades=['sword','axe','hatchet','maul','spear','knife','pick']
// The Kraken is drawn below. Any other kind of monster brings a maker here,
// which is handed what it needs to be seen and heard and gives back
// {signs,draw,sunk,settle,hide,clear,inReach,target,head,text,pips}.
const others={}

// What lies under her before it comes up: a mantle and the reach of its arms,
// darkening the water. yaw is which way its arms trail.
function underKeel(water,x,z,yaw,size,strength){
 const at=(a,b)=>[x+(a*cos(yaw)-b*sin(yaw))*size,z+(a*sin(yaw)+b*cos(yaw))*size]
 water.shade(...at(0,-7),...at(0,1),3.6*size,strength)
 for(let i=0;i<8;i++){
  const a=(i/7-.5)*2.5,bend=i%2?3:-3,mid=at(sin(a)*6+bend,3+cos(a)*6)
  water.shade(...at(sin(a)*1.5,1),...mid,1.4*size,strength*.85)
  water.shade(...mid,...at(sin(a)*13-bend,2+cos(a)*13),.8*size,strength*.65)
 }
}

export function makeMonsters(scene,g,{send,note,wave,quality}){
 const ui=document.createElement('div')
 ui.id='monster';ui.hidden=true
 ui.innerHTML='<b></b><div class="monster-life"><i></i></div><div class="monster-arms"></div><span></span>'
 document.body.append(ui)
 const [title,life,limbs,hint]=ui.children
 const made={}
 let other=null,kraken=null,gulls=null,m=null,last=null,gone=0,shown=''
 let lake=0,heard=null,heardAt=0,creak=0,was=[],ink=null,rose=false,lifted=0,gazed=null,armed=false
 // The lake's clock comes ten times a second. Run it on between.
 function time(){
  if(g.w.time!==heard){heard=g.w.time;heardAt=g.clock}
  const t=heard+min(.25,g.clock-heardAt)
  return lake=t<lake&&lake-t<1?lake:t
 }
 // Ashore, the sailing view's ships are where they were left.
 const shipOf=id=>!g.walker&&g.hullPose?.(id)||(g.p.ship?.id===id?g.p.ship:g.players.find(p=>p.ship?.id===id)?.ship)
 function frames(id){
  const pose=shipOf(id)
  if(!pose)return null
  const h=specs(pose),root=!g.walker&&g.hullRoot?.(id)||g.drawnHull?.(id)
  root?.updateMatrixWorld()
  return {pose,root,beam:h.B,length:h.L}
 }
 // How far it is from the one looking, and whether they are out there with it.
 // An onlooker gets the sight and the noise and is left where they stand.
 const within=d=>{const eye=g.p.air||g.walker||g.p.ship;return !!m&&hypot(m.x-eye.x,m.z-eye.z)<d}
 const jolt=k=>{if(!g.walker&&within(70))g.jolt?.(k)}
 const sound=(key,at,v=1,rate=1,delay=0,r)=>g.sound?.emit?.(key,{at,v,rate,delay,r})
 const water=()=>g.trails.wash()
 const roar=(at,v=1,delay=0)=>{sound('deep-roar',at,v,.42,delay);sound('groan',at,v*.9,.5,delay+.15,300);setTimeout(()=>kraken.roar(1.9),delay*1000)}
 // Water thrown high, in a ring or a clump about a place.
 function columns(at,n,spread,k){
  for(let i=0;i<n;i++){const a=(i+random()*.6)/n*2*PI,d=spread*(.75+random()*.5);g.waterColumn?.(at.x+sin(a)*d,at.z+cos(a)*d,k*(.7+random()*.6))}
 }
 const spot=(s,x,y,z)=>{const q=toWorld(s,x,z);return {x:q.x,y,z:q.z}}
 function burst(at,size,n=1,spread=0){
  for(let i=0;i<n;i++)g.ripple?.(at.x+(random()-.5)*spread,at.z+(random()-.5)*spread,size*(.7+random()*.6),{wet:1})
 }
 // Turns a head that is looking somewhere else.
 const gaze=(at,seconds=4)=>{gazed={x:at.x,z:at.z,until:g.clock+seconds}}
 // The gulls get up off the water all at once and go.
 function birds(s){
  const count=quality==='low'?14:26,clock={value:0},f=flock(count,clock)
  f.mesh.frustumCulled=false;scene.add(f.mesh)
  const list=Array.from({length:count},()=>{
   const a=random()*2*PI,d=7+random()*26
   return {x:s.x+sin(a)*d,z:s.z+cos(a)*d,a:a+(random()-.5)*.7,speed:5+random()*4,climb:1.4+random()*2.2,wait:random()*1.6,size:1.6+random()*.6}
  })
  gulls={f,clock,list,age:0}
 }
 function fly(dt){
  gulls.age+=dt;gulls.clock.value+=dt
  for(const [i,b] of gulls.list.entries()){
   const t=max(0,gulls.age-b.wait),run=b.speed*t
   gulls.f.place(i,b.x+sin(b.a)*run,wave(b.x,b.z)+.25+b.climb*t,b.z+cos(b.a)*run,b.a,-min(.45,t*.6)*max(0,1-t/6),sin(t*1.3+i)*.12,b.size)
  }
  gulls.f.done()
  if(gulls.age>14){gulls.f.dispose();gulls=null}
 }
 function begin(s){
  other?.hide();kraken?.hide()
  other=others[m.kind]?made[m.kind]??=others[m.kind]({scene,g,quality,wave,water,sound,burst,columns,spot,shipOf,note,gaze}):null
  if(!other)kraken??=makeKraken(scene,{quality,wave,wash:water})
  was=[];rose=false;creak=0;ink=null
  if(m.phase==='signs')birds(s)
 }
 function signs(s,t,dt){
  const k=min(1,(t-m.at)/m.dur),L=specs(s).L
  // The water lies down, and something long passes to and fro beneath her.
  if(!g.walker&&within(150))g.flatWater=min(.85,k*2.2)
  const across=sin((t-m.at)*.23)*(13-7*k),along=cos((t-m.at)*.17)*L*.5,q=toWorld(s,across,along)
  underKeel(water(),q.x,q.z,s.yaw+.35*sin((t-m.at)*.19),.9+L/90+.3*k,.35+.65*min(1,k*1.5))
  if((creak-=dt)<=0){
   creak=2+random()*3*(1.2-k)
   const at=spot(s,(random()-.5)*3,1,(random()-.5)*L)
   sound('creak',at,.5+.5*k,.55+random()*.2)
   if(random()<.35+k*.4){sound('bubbles',q,.8,.5);for(let i=0;i<3;i++)g.ripple?.(q.x+(random()-.5)*6,q.z+(random()-.5)*6,.5+random(),{bubbles:true})}
   if(k>.6&&random()<.5)sound('groan',at,.45,.36)
  }
 }
 function events(s,t,dt){
  // It bellows as it lifts its head.
  if(m.phase==='fight'&&m.up>t&&m.upAt!==lifted){
   lifted=m.upAt
   const h=headCentre(m,s,t);roar(spot(s,h.x,h.y,h.z),.9)
  }
  if(m.phase==='rise'&&!rose){
   rose=true
   const at=spot(s,body(m,s,t).x,1,body(m,s,t).z)
   for(let i=0;i<4;i++)sound('plunge',at,1,.5+i*.12,i*.5,300)
   roar(at,1,1.8)
   columns(at,quality==='low'?5:9,8,1.5)
   if(!g.walker&&within(70))gaze(at)
   jolt(.5)
  }
  if(rose&&m.phase==='rise'){
   const b=body(m,s,t),q=toWorld(s,b.x,b.z)
   if(random()<dt*22)burst(q,1.4+2*b.u,2,13)
   if(random()<dt*7*(1-b.u))columns(q,1,8,1)
  }
  for(const a of m.arms){
   const before=was[a.id]||{},ship=shipOf(a.ship)||s,age=t-a.t0
   const half=specs(ship).B/2
   if(before.act!==a.act){
    const at=spot(ship,a.side*(half+1),3,a.lz)
    if(a.act==='lash')sound('creak',at,.9,.5)
    if(a.act==='grab')sound('creak',at,1,.42)
    if(a.act==='hold'){sound('collapse',at,.9,.6);sound('creak',at,1,.7,.2);jolt(.45);burst(at,1.2,3,2);columns(spot(ship,a.side*(half+2.5),0,a.lz),2,1.5,.7)}
    if(a.act==='cut'&&age<2){sound('chop',at,1,.7);sound('flesh',at,1,.6,.05);roar(at,.8,.2);jolt(.25)}
   }
   let hit=before.t0===a.t0&&before.hit
   if(a.act==='lash'&&!hit&&age>=windup.lash+slam){
    hit=true
    const at=spot(ship,a.side*half*.4,deckAt(ship.hull,0,a.lz).y,a.lz)
    sound('collapse',at,1,.75);sound('thump',at,1,.5,.03,90);sound('splash',at,.8,.8,.05)
    burst(spot(ship,a.side*(half+1.2),0,a.lz),1.3,4,2.5)
    columns(spot(ship,a.side*(half+2),0,a.lz),3,2,1.1)
    if(a.ship===g.p.ship?.id)jolt(.9)
   }
   was[a.id]={act:a.act,t0:a.t0,hit}
  }
  if((creak-=dt)<=0&&m.arms.some(a=>a.act==='hold')){
   creak=1.4+random()*1.6
   const a=m.arms.find(a=>a.act==='hold'),ship=shipOf(a.ship)||s
   sound('creak',spot(ship,a.side*2,2,a.lz),1,.5+random()*.3)
  }
 }
 // Whose stroke would land: the server's own reach, from where one stands.
 function inReach(t){
  const q=g.deckStance?.(),s=g.p.ship
  if(!q||!m||!['rise','fight'].includes(m.phase))return false
  if(other)return other.inReach(m,t,q,frames(s.id)?.pose||s)
  return m.arms.some(a=>a.ship===s.id&&alive(a)&&armPath(m,frames(s.id).pose,a,t).some((o,i)=>i>=points>>3&&hypot(o.x-q.x,o.z-q.z)-radius(i/(points-1),a)<2.5&&o.y-q.y>-1&&o.y-q.y<3.4))
 }
 const ready=()=>!!(m&&['rise','fight'].includes(m.phase)&&g.deckStance?.())
 // Whoever comes on deck to it has a blade out without being asked.
 function draw(){
  const best=!blades.includes(g.p.tool)&&blades.find(k=>owns(g.p,k))
  if(best)holdTool(g.p,best)
 }
 function swing(){
  if(!ready()||g.swing>0)return
  const p=g.p
  draw()
  g.cut=null;g.swing=.001;g.power=false;g.toss=false
  sound('swing',null,.8)
  send('monster',{op:'cut',yaw:g.deckStance().yaw,tool:p.tool})
 }
 // Something to lay a gun on. The head for the broadside, an arm for the bow gun.
 function target(bank,can){
  if(!m||m.phase!=='fight')return null
  if(other)return other.target(m,lake,bank,can)
  const s=g.p.ship,t=lake,h=headCentre(m,s,t),head=spot(s,h.x,h.y,h.z)
  const arms=m.arms.filter(a=>a.ship===s.id&&(a.act==='hold'||a.act==='lash')).map(a=>{const o=armPath(m,s,a,t)[Math.round(points*.4)];return spot(s,o.x,o.y,o.z)})
  return (bank==='deck'?[...arms,head]:[head,...arms]).find(can)||null
 }
 function head(){
  if(!m||m.phase!=='fight')return null
  if(other)return other.head(m,lake)
  const s=g.p.ship,h=headCentre(m,s,lake)
  return {...toWorld(s,h.x,h.z),monster:true}
 }
 function card(t){
  const s=g.p.ship,mine=m&&(m.ship===s?.id||m.with?.includes(s?.id)),open=(g.mode==='nav'||g.mode==='play')&&!g.navPaused&&g.deck?.()!=='map'
  ui.hidden=!mine||!open||m.phase==='leave'||m.phase==='dying'
  if(ui.hidden)return
  const kind=monsters[m.kind],fighting=m.phase==='fight',pips=other?other.pips(m):m.arms.map(alive)
  const key=(k,b)=>pad.on?cap(b):'<kbd>'+k+'</kbd>'
  let text=''
  if(m.phase==='signs')text=kind.under+' Turn hard away, or make for shallows or harbour, and it lets you go.'
  else if(m.phase==='rise')text='Stand by.'
  else if(other)text=other.text(m,t,{s,key,inReach:()=>inReach(t),deck:!!g.deckStance?.()})
  else if(g.deckStance?.())text=inReach(t)?(pad.on?cap('RT'):'Click')+' Strike':reared(m,t)>.5?'Its head is up. Take the wheel or a gun and fire on it.':'Go to the nearest arm.'
  else if(reared(m,t)>.5)text='Its head is up. Fire on it now.'
  else if(m.arms.some(a=>a.act==='hold'&&a.ship===s.id))text=key('E','X')+' Leave the wheel and cut the arms away.'
  else text='Cut the arms, then fire on the head.'
  const state=[m.phase,Math.round(m.hp/m.max*200),pips,text].join('|')
  if(state===shown)return
  shown=state
  title.textContent=m.phase==='signs'?'':kind.name
  life.hidden=limbs.hidden=!fighting&&m.phase!=='rise'
  life.firstChild.style.width=100*max(0,m.hp)/m.max+'%'
  limbs.innerHTML=pips.map(on=>'<i'+(on?'':' class="off"')+'></i>').join('')
  hint.innerHTML=text
 }
 function update(dt){
  const t=time()
  m=g.w.monster||null
  // Too far off to be seen is as good as not there.
  if(m&&(!within(900)||!frames(m.ship)))m=null
  if(m){
   const s=shipOf(m.ship)
   if(!last||last.ship!==m.ship||m.phase==='signs'&&last.phase!=='signs'){begin(s);last={ship:m.ship}}
   last.phase=m.phase;gone=0
   if(m.phase==='signs'){if(other){other.signs(m,s,t,dt)}else{signs(s,t,dt);kraken.hide()}}
   else if(other){
    g.flatWater=max(0,(g.flatWater||0)-dt*.25)
    other.draw(m,frames,s,t,dt)
   }else{
    g.flatWater=max(0,(g.flatWater||0)-dt*.25)
    events(s,t,dt)
    const drawn=kraken.draw(m,frames,t,dt)
    if(m.phase==='dying'&&!ink&&drawn){ink={x:drawn.head.x,z:drawn.head.z,age:0};columns(drawn.head,6,7,1.6);roar(drawn.head,1);sound('plunge',drawn.head,1,.4,1.2,400)}
    if(m.phase==='leave'&&drawn&&random()<dt*8)burst(drawn.head,1.5,2,8)
   }
  }else if(last){
   gone+=dt
   ;(other||kraken).sunk()
   if(gone>14){(other||kraken).hide();other=last=null;ink=null}
   g.flatWater=max(0,(g.flatWater||0)-dt*.25)
  }
  // Its ink spreads where it went down.
  if(ink){
   ink.age+=dt
   const k=ink.age/16,wide=6+ink.age*1.5,turn=ink.age*.04
   for(const a of [0,2.1,4.2])if(k<1)water().shade(ink.x,ink.z,ink.x+sin(a+turn)*wide,ink.z+cos(a+turn)*wide,wide*.65,1-k*k)
  }
  if(kraken)for(const q of kraken.settle(dt)){burst(q,1.6,4,3);columns(q,3,1.5,.9);sound('splash',q,1,.6)}
  other?.settle(dt)
  if(gulls)fly(dt)
  if(gazed&&g.clock<gazed.until)g.gaze=gazed
  else if(gazed){if(g.gaze===gazed)g.gaze=null;gazed=null}
  if(ready()!==armed&&(armed=!armed))draw()
  if(g.swing>0&&g.mode==='nav'){g.swing+=dt/swingTime(g.p.tool,false);if(g.swing>=1)g.swing=0}
  card(t)
 }
 function event(e){
  if(e.op==='struck'){g.jolt?.(1.3);g.sound?.emit?.('thump',{v:1,rate:.6});note(e.text||'The arm knocks you off your feet.')}
  else if(e.op==='overboard'){columns(e.at,2,1.2,.8);sound('splash',e.at,1,.8);g.ripple?.(e.at.x,e.at.z,2.4,{wet:1})}
  else if(e.op==='bite'){sound('flesh',e.at,1,.7);g.ripple?.(e.at.x,e.at.z,.7,{wet:.8})}
  else if(e.op==='gift')note(gifts[e.gift].name+' is yours.  ·  '+gifts[e.gift].line)
 }
 return {update,event,ready,swing,target,head,
  clearEye(eye){if(m)(other||kraken)?.clear(eye)},
  hide(){ui.hidden=true;shown=''}}
}
