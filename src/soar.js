import {bySettlement} from './chartSettlements.js'
import {destination,advance,tick} from './approach.js'
import {easternLimit} from '../shared/mattawa.js'
import {seeMonth,dateOn} from './seasonView.js'
import {months,calendar} from '../shared/season.js'
import {flightMark} from './waypoint.js'
import './soar.css'
import {Vector3} from 'three'
import {pad,cap} from './pad.js'
import {hints} from './controlHints.js'
import {places} from '../shared/gazetteer.js'
import {sites} from '../shared/sites.js'
import {townAt,nearbyGround} from '../shared/lakeside.js'
import {zoom} from './zoom.js'
// The whole lake from above, at any speed, through anything. The body stays
// where it was left, and comes back to itself or is set down somewhere else.
const {sin,cos,hypot,min,max,abs,exp,round,atan2,PI}=Math,clamp=(v,a,b)=>max(a,min(b,v))
const wind=['N','NE','E','SE','S','SW','W','NW']
export function makeSoar(g,h){
 const root=document.createElement('div');root.id='soar';root.hidden=true
 root.innerHTML='<canvas></canvas><div class="at"></div><div class="keys"></div>'
 document.body.append(root)
 const said=document.createElement('div');said.id='month-preview';document.body.append(said)
const godly=document.createElement('div');godly.id='god-mode';godly.textContent='God mode is on';godly.hidden=true;document.body.append(godly)
 const canvas=root.firstChild,at=root.children[1],keys=root.lastChild,ctx=canvas.getContext('2d'),v=new Vector3()
 let approach=null,on=false,body=null,kept=null,keptSwimmer=null,from='',quick=1,names=true,busy=false,marks=null,asked=0,reported=0,down=null
 const velocity={x:0,y:0,z:0,rest:0}
 const halt=()=>{velocity.x=velocity.y=velocity.z=velocity.rest=0}
 const chart=()=>h.ocean().chart,bare=s=>s.replace(/^The /,'')
 const floor=(x,z)=>{const c=chart(),t=townAt(c,x,z);return max(0,t?.reserved(x,z)?t.ground(x,z):c.height(x,z))}
 function list(){
  return marks??=[
   ...chart().ports.map(p=>({x:p.landX,z:p.landZ,name:p.name,rank:bySettlement.get('h.'+p.id)?.rank===5?6:5,far:60000,colour:'#ffd58c',lift:34})),
   ...sites.filter(s=>!s.small).map(s=>({x:s.x,z:s.z,name:s.name,rank:4,far:26000,colour:'#8ff0dd',lift:22})),
   ...sites.filter(s=>s.small&&!s.gone&&!s.uncharted).map(s=>{
    const size=bySettlement.get('s.'+s.id)?.rank||1
    return {x:s.x,z:s.z,name:s.name,rank:size>=4?size+1:size,far:[0,1500,4200,15000,60000,85000][size],colour:size>=4?'#ffd58c':'#8ff0dd',lift:[0,7,11,16,34,48][size]}
   }),
   ...places.filter(p=>!sites.some(s=>bare(s.name)===bare(p.name))).map(p=>({x:p.x,z:p.z,name:p.name,rank:p.weight,far:[0,4200,13000,38000][p.weight]||4200,colour:'#e9e2d0',lift:10,soft:true}))]
 }
 function report(op){
  const {x,y,z,yaw,pitch}=body
  reported=g.clock;h.send('soar',{op,x,y:clamp(y,0,3600),z,yaw,pitch,speed:hypot(velocity.x,velocity.y,velocity.z)})
 }
 async function start(){
  if(on||busy||['menu','loading'].includes(g.mode)||!g.p)return
  if(g.p.flight)return h.note('Not from up here')
  if(g.walker?.ride&&g.w.province.vehicles?.[g.walker.ride]?.kind==='plane')return h.note('Step out before flying')
  if(g.walker?.rail)return h.note('Get off the railway first')
  if(g.p.justice?.until>g.w.time)return h.note('Not from in here')
  if(g.angling.active)return h.note('Reel in first')
  if(!g.walker&&g.p.ship?.active){if(g.p.ship.board)return h.note('Not with hooks across');if(g.p.ship.hp<=0)return}
  busy=true
  try{
   from=g.navPaused||g.mode==='nav'?'sea':'foot'
   h.release()
   const o=h.ocean(),s=g.p.ship
   if(from==='sea'){o.unpause();g.navPaused=false;o.disconnect();g.helm=null}
   kept=from==='foot'?g.walker:null
   // Leave the swimmer's eye, clip distance and breath with the body.
   // F4 returns to the same stroke. Setting down elsewhere starts fresh.
   keptSwimmer=kept&&g.swimmer?.active?g.swimmer:null
   if(keptSwimmer){g.swimmer=null;g.swim=false}
   const q=kept||s,yaw=q.yaw||0,back=kept?0:46
   body={x:q.x-sin(yaw)*back,z:q.z+cos(yaw)*back,y:kept?kept.y+5:22,yaw,pitch:kept?-.12:-.3,steps:0,lift:0,swim:false,depth:0}
   halt();look();on=true;g.walker=body;g.reveal=true
   report('up');h.mode('fly');h.lock()
   root.hidden=false;document.body.classList.add('soaring');h.sound('gust')
  }finally{busy=false}
 }
 function leave(){pressed=undefined;showing=false;approach=null;on=false;down=null;keptSwimmer=null;g.reveal=false;g.walker=null;root.hidden=true;document.body.classList.remove('soaring')}
 async function stop(){
  if(!on||busy)return
  busy=true
  try{
   const back=kept
   if(keptSwimmer){g.swimmer=keptSwimmer;g.swim=true}
   leave();h.send('soar',{op:'down'})
   if(back){g.walker=back;h.resume()}
   else await h.ocean().open()
  }finally{busy=false}
 }
 // Down at once, whatever the line is doing. A word that got lost is said again.
 const ask=()=>h.send('soar',{op:'land',x:body.x,y:clamp(down?.from??body.y,0,3600),z:body.z,yaw:body.yaw})
 const land=()=>{
  if(!on||down)return
  approach={x:body.x,z:body.z}
  down={at:performance.now(),n:1,waitingTile:false,from:body.y};halt();h.sound('gust')
  const c=chart()
  if(c.hasAt&&!c.hasAt(body.x,body.z,200)){
   down.waitingTile=true
   c.ensureAt(body.x,body.z,1500).then(()=>{if(on&&down){down.waitingTile=false;down.at=performance.now();ask()}},()=>{if(on&&down){down.waitingTile=false;ask()}})
  }else ask()
 }
 const refused=()=>{down=null}
 // Straight there, and looking at it.
 function go(p){
  if(p.landX!==undefined)p={...p,x:p.landX,z:p.landZ}
  approach=null
  chart().prefetchNear?.(p.x,p.z,3600)
  const high=p.place&&p.r?clamp(p.r*.55,60,900):p.landX!==undefined?70:46,yaw=body.yaw,back=high*1.9,y=floor(p.x,p.z)
  Object.assign(body,{x:p.x-sin(yaw)*back,z:p.z+cos(yaw)*back,y:y+high,pitch:-.42});halt();look()
  h.sound('page')
 }
 function step(input,dt,held){
  if(!on)return
  nameKey(held('KeyL')||pad.down(3))
  if(down){
   const g0=down.waitingTile?floor(body.x,body.z):down.floor??=max(chart().still(body.x,body.z)??0,nearbyGround(chart(),{x:body.x,y:max(down.from,floor(body.x,body.z)+.5),z:body.z},body.x,body.z,g.w.province));body.y=max(g0,body.y-(body.y-g0)*(1-exp(-dt*3.2))-dt*3)
   if(!down.waitingTile&&performance.now()-down.at>1500*down.n){if(down.n++<4)ask();else{down=null;h.note('The server has not answered. Try setting down again.')}}
   return
  }
  const cp=cos(body.pitch),sp=sin(body.pitch),s=sin(body.yaw),c=cos(body.yaw)
  const up=(held('Space')||input.jump?1:0)-(held('KeyC')||held('ControlLeft')||held('KeyX')||input.dive?1:0),n=max(1,hypot(input.fwd,input.right,up))
  const scale=quick*(input.run?4.5:1)/n
  const w=[scale*(input.fwd*s*cp+input.right*c),scale*(input.fwd*sp+up),scale*(input.right*s-input.fwd*c*cp)]
  const above=advance(body,velocity,w,dt,floor,(x,z)=>chart().still(x,z))
  const target=destination(body,velocity.x,velocity.y,velocity.z,w,tick,floor)
  if(target){
   target.z=clamp(target.z,-20500,20500)
   target.x=clamp(target.x,-47000,easternLimit(target.z,47000))
   chart().prefetchNear?.(target.x,target.z,1400)
  }else if(above<240)chart().prefetchNear?.(body.x,body.z,3600)
  approach=target
  if(g.clock-reported>=.095)report('view')
 }
 function press(k){
  if(k==='Escape')h.pause()
  else if(['F4','Backquote'].includes(k))stop()
  else if(k==='Enter'||k==='KeyE')land()
  else if(k==='KeyM'||k==='KeyJ'||k==='Tab')h.book()
  else if(k==='KeyL')pressed=performance.now()
  else if(k==='KeyG')h.send('soar',{op:'god'})
  else if(k==='KeyF')h.fullscreen()
 }
 // Somebody else's January: said for a while when it begins, and always beside
 // the time of day. The way out of it is in both menus.
 const ending=()=>g.p?.preview?h.btn('End the '+months[g.p.preview-1]+' preview','soar-date'):''
 let shown=0
 function hear(){
  seeMonth(g)
  // Whoever cannot be hurt is told so for as long as it lasts, or every fight looks broken.
  godly.hidden=!g.p.god||!['play','nav','fly','survey'].includes(g.mode);godly.className=g.mode==='nav'?'sea':''
  const month=g.p.preview||0;if(month===shown)return
  shown=month;said.className='';if(!month)return
  const real=calendar({time:g.w.time,yearStart:g.w.lakeYear})
  said.innerHTML=`Preview of ${months[month-1]}. Only you see it, the lake's own date is still ${real.day} ${real.name}. To end it, open the menu ${pad.on?cap('Menu'):'<kbd>Esc</kbd>'}`
  void said.offsetWidth;said.className=g.mode==='nav'?'on sea':'on'
 }
 // One pause menu wherever you are. This is what it has to know from up here.
 const choices=()=>({names}),preview=()=>g.p?.preview?months[g.p.preview-1]:''
 function trigger(k){
  if(k==='soar')return on?stop():start()
  if(k==='soar-stop')return stop()
  if(k==='soar-land'){h.resume();return land()}
  if(k==='soar-date'){h.send('season',{op:'preview',month:0});return h.resume()}
  if(k==='soar-names'){names=!names;look();return h.resume()}
  if(k==='god'){h.send('soar',{op:'god'});return on?h.resume():setTimeout(h.pause,180)}
 }
 const wheel=e=>{quick=clamp(quick*(e.deltaY<0?1.22:1/1.22),.08,12)}
 // A glance brings a few names back. Leave the horizon clear once
 // the pilot settles on a heading, even while hovering in one place.
 let glance=0,previous=0,yaw,pitch,speed=0,pressed,showing=false
 function look(){
  glance=performance.now()
 }
 function nameKey(held){
  if(pressed===undefined)return
  const long=performance.now()-pressed>240
  showing=held&&long
  if(!held){
   if(!long)names=!names
   pressed=undefined
   look()
  }
 }
 function landmarks(camera,W,H){
  const now=performance.now(),dt=min(.12,(now-previous)/1000)
  const pace=hypot(velocity.x,velocity.y,velocity.z)
  if(yaw===undefined||abs(body.yaw-yaw)+abs(body.pitch-pitch)>.012||speed>95&&pace<=95||speed>30&&pace<=30){
   look();yaw=body.yaw;pitch=body.pitch
  }
  previous=now;speed=pace
  const fast=pace>95,age=showing?0:(now-glance)/1000
  if(!names&&!showing||age>5||down)return
  const seen=[],p=camera.position
  for(const m of list()){
   const d=hypot(m.x-p.x,m.z-p.z)
   if(d>m.far||d<20||fast&&m.rank<4)continue
   m.y??=floor(m.x,m.z)
   v.set(m.x,m.y+m.lift*min(2.4,.6+d*.0006),m.z).project(camera)
   if(abs(v.z)>1||abs(v.x)>.97||abs(v.y)>.86||fast&&abs(v.x)<1/3)continue
   const x=(v.x+1)*W/2,y=(1-v.y)*H/2
   if(y<94&&x<330||y<75&&abs(x-W/2)<W*.3||y>H-80)continue
   const aim=hypot(v.x*W/H,v.y)
   // A nearby landing under the eye can outrank a city on the horizon.
   const ahead=((m.x-p.x)*velocity.x+(m.z-p.z)*velocity.z)/(d*max(pace,30))
   const score=(aim<.18?16-aim*30:0)+m.rank*.86+ahead-aim*1.6-Math.log1p(d/600)
   seen.push({m,d,x,y,aim,score})
  }
  const taken=[]
  for(const {m,d,x,y,aim} of seen.sort((a,b)=>b.score-a.score)){
   const focus=!taken.length&&aim<.18&&!fast
   const size=focus?17:m.rank>=5?15:14
   ctx.font=(m.soft?'italic 400 ':'500 ')+size+'px '+(m.soft?'Georgia,serif':'"Barlow Condensed",sans-serif')
   const w=ctx.measureText(m.name).width/2+8
   if(x<w||x>W-w||fast&&abs(x-W/2)<W/6+w||taken.some(t=>abs(t.x-x)<t.w+w&&abs(t.y-y)<34))continue
   const duration=focus?5:fast?1.6:3.4
   if(age>=duration)continue
   taken.push({x,y,w})
   if(now-(m.last??-Infinity)>230)m.alpha=0
   m.last=now
   const bright=focus?1:showing?.84:fast?.43:.62
   m.alpha+=(bright-m.alpha)*(1-exp(-dt*7))
   ctx.globalAlpha=m.alpha*min(1,(duration-age)*1.35)
   ctx.fillStyle=m.colour
   ctx.fillText(m.name,x,y)
   if(focus){
    ctx.font='500 13px "Barlow Condensed",sans-serif'
    ctx.fillStyle='#fff0d0'
    ctx.fillText(d>950?(d/1000).toFixed(1)+' km':round(d)+' m',x,y+15)
   }
   if(taken.length===(fast?2:4))break
  }
 }
 function draw(camera){
  if(!on)return
  root.classList.toggle('busy',g.mode!=='fly')
  const R=min(2*zoom(),devicePixelRatio),W=innerWidth,H=innerHeight
  if(canvas.width!==round(W*R)||canvas.height!==round(H*R)){canvas.width=round(W*R);canvas.height=round(H*R)}
  ctx.setTransform(R,0,0,R,0,0);ctx.clearRect(0,0,W,H)
  if(g.clean||g.mode!=='fly'||g.cards?.shown)return
  ctx.textAlign='center';ctx.shadowColor='#000d';ctx.shadowBlur=4
  // The strip of compass at the top.
  ctx.font='500 15px "Barlow Condensed"'
  for(let i=0;i<24;i++){const d=atan2(sin(i*PI/12-body.yaw),cos(i*PI/12-body.yaw));if(abs(d)<1.1){ctx.globalAlpha=1-abs(d)/1.25;ctx.fillStyle=i%3?'#e9e2d0':'#ffd58c';ctx.fillText(i%3?'·':wind[i/3],W/2+d*W*.24,30)}}
  ctx.globalAlpha=1;ctx.fillStyle='#ffe5b1';ctx.fillText(dateOn(g.w),W/2,51)
  landmarks(camera,W,H)
  ctx.globalAlpha=1
  flightMark(g,body,camera,floor,v,ctx,W,H)
  if(g.clock-asked<.12)return
  asked=g.clock
  const c=chart(),near=c.nearest(body.x,body.z),port=townAt(c,body.x,body.z),ll=c.lonlat(body.x,body.z),above=body.y+1.67-floor(body.x,body.z),v0=hypot(velocity.x,velocity.y,velocity.z)
  const here=port?.port.name||places.filter(q=>hypot(q.x-body.x,q.z-body.z)<q.r).sort((a,b)=>a.r-b.r)[0]?.name||'Near '+near.name
  const html=`<b>${here}</b><i>${ll.lat.toFixed(4)}° N &nbsp; ${(-ll.lon).toFixed(4)}° W</i><br><i>${above<950?round(above)+' m':(above/1000).toFixed(2)+' km'} up</i><i>${v0<1?'still':v0<300?round(v0*3.6)+' km/h':(v0/1000).toFixed(1)+' km/s'}</i><i>speed ×${quick<1?quick.toFixed(2):quick.toFixed(1)}</i>${g.p.god?'<i>God mode</i>':''}`
  if(at.kw!==html)at.innerHTML=at.kw=html
  const rows=pad.on?[['RT LT','Up, down'],['B','Set down here']]:[['Space C','Up, down'],['Enter','Set down here']]
  const line=hints(g,'fly/'+pad.on,rows).map(([k,t])=>'<span>'+(pad.on?k.split(' ').map(cap).join(''):k.split(' ').map(k=>'<kbd>'+k+'</kbd>').join(''))+' '+t+'</span>').join('')
  if(keys.kw!==line){keys.innerHTML=keys.kw=line;keys.hidden=!line}
 }
 // The controller's half of it.
 function hands(dt,out,turn,quickly){
  const {L,R}=pad
  if(R.d)turn(R.x*dt*2.6*quickly,-R.y*dt*1.9*quickly)
  Object.assign(out,{fwd:-L.y,right:L.x,run:pad.down('run'),jump:pad.value(7)>.2,dive:pad.value(6)>.2})
  const s=(pad.down(5)?1:0)-(pad.down(4)?1:0);if(s)quick=clamp(quick*exp(s*dt*1.6),.08,12)
  if(pad.hit(1))land();if(pad.hit('book'))return g.inventory.open();if(pad.hit('map'))h.book();if(pad.hit(3))pressed=performance.now();if(pad.hit(9))h.pause()
 }
 return {start,stop,hear,ending,preview,choices,refused,land,go,step,press,trigger,wheel,draw,hands,leave,get approach(){return approach},get on(){return on},get body(){return body}}
}
