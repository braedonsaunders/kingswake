import {Quaternion,Vector3} from 'three'
import {galleyInView} from './helmUse.js'
import {atHelm} from '../shared/paddle.js'
import {pad,cap} from './pad.js'
import {armedTool} from '../shared/arms.js'
import './galleyRide.css'
import {ships,callsAt,stopped,fare,line} from '../shared/galleys.js'
import {pacing,meant,toWorld,toShip,alongside,plank,house,unwalled,aboard as spots,Y0,Y1,Y2} from '../shared/galleyDeck.js'
import {temper} from '../shared/galleyFear.js'
import {masterOf,purserOf,lady,yarns,aunts,auntOf,clue,thinks,small,purses,panic,dry,cries,places,aboard,supper,sandwich,today,words as spelled} from '../shared/galleyLife.js'
import {shores} from '../shared/realm.js'
import {hourOf} from '../shared/attend.js'
import {specs} from '../shared/navy.js'
// Aboard a Thripp galley: getting on, getting about, getting talked to, and
// getting into the strongbox. Where you stand is a place on her deck. Where that
// is on the lake is her business.
const {sin,cos,abs,min,max,hypot,atan2,floor,ceil,PI}=Math,wrap=a=>atan2(sin(a),cos(a))
const clockFace=t=>{const m=((t%2400/100+6.2)%24)*60,h=floor(m/60),q=floor(m%60/5)*5;return (h%12||12)+':'+String(q).padStart(2,'0')+(h<12?' in the morning':h<17?' in the afternoon':h<21?' in the evening':' at night')}
const soon=s=>s<50?'less than a minute':s<100?'a minute':ceil(s/60)+' minutes'
export function makeGalleyRide(g,{send,note,converse,modal,resume,dialog}){
 // Whether the strongbox is what is on the screen. Escape puts any page away
 // without asking whose it was.
 const atBox=()=>boxed&&g.mode==='dialog'&&!!document.querySelector('.sb')
 const heard=new Map(),dials=[1,1,1];let last=null,at=0,off=0,blown=-99,told='',yarn=0,chat=0,welcome=null,boxed=false,since=0,lid=0
 const line_=()=>g.galleys,find=id=>line_()?.list.find(l=>l.s.id===id),mine=()=>g.walker?.deck||null
 const state=id=>g.w.province?.galley?.[id],now=()=>line_()?.now()??g.w.time,alarmed=id=>state(id)?.alarm?.until>g.w.time
 const noted=id=>{const k=id+today(g.w.time);let o=heard.get(k);if(!o)heard.set(k,o={});return o}
 const sayAs=(text,by,who,secs)=>{const e=who&&line_()?.folk.of(mine()?.id)?.all.find(e=>e.role===who),at=e?.who.shown?{x:e.who.x,y:e.who.y+1.5,z:e.who.z}:null;Promise.resolve(g.sound?.say?.(text,{voice:'folk-'+((e?.who.voice??1)+1),at,rank:2,wait:1,by})).then(ok=>{if(!ok&&!g.sound?.words?.(text,{by,secs:secs||max(2.6,1.2+text.length/14)}))note(by+': '+text)})}
 // --- Riding -----------------------------------------------------------------------
 // Once a frame, before anything looks at where the walker is.
 function carry(dt,q){
  const d=q.deck;api.step.x=api.step.z=0;if(!d){last=null;return}
  const s=line_()?.pose(d.id,dt);if(!s)return
  if(last&&last.id===d.id){api.step.x=s.x-last.x;api.step.z=s.z-last.z;const t=wrap(s.yaw-last.yaw);q.yaw+=t}else if(q.yaw===undefined)q.yaw=s.yaw+d.yaw
  last={id:d.id,x:s.x,z:s.z,yaw:s.yaw};d.yaw=wrap(q.yaw-s.yaw)
  const p=toWorld(s,d.x,d.z);q.x=p.x;q.z=p.z;q.y+=(d.y-q.y)*(1-Math.exp(-dt*22));if(abs(d.y-q.y)>1.2)q.y=d.y;q.swim=false
 }
 // A step. (vx,vz) is over the ground, as if she were lying still.
 function pace(q,dx,dz){
  const d=q.deck,y=last?.yaw||0,u=dx*cos(y)+dz*sin(y),v=dz*cos(y)-dx*sin(y),x=d.x,z=d.z
  if(u||v)pacing(d,...meant(d,u,v))
  // Out along the plank again when she lies at a pier.
  const s=u>.004&&u>abs(v)&&abs(d.x-x)<u*.4&&d.x>5.2&&abs(d.z-plank.z)<1&&d.y<Y0+1&&find(d.id)?.at
  if(s&&s.port&&s.at>4&&s.left>2&&g.clock-refused>3){refused=g.clock;send('galley',{op:'leave',how:'plank'})}
  const c=line_()?.folk.crowding(d.id,d);if(c){const k=(.52-c.d)*.35/c.d;pacing(d,(d.x-c.x)*k,(d.z-c.z)*k)}
  const p=toWorld(last||poseOf(d.id),d.x,d.z);q.x=p.x;q.z=p.z
  return hypot(d.x-x,d.z-z)
 }
 const poseOf=id=>find(id)?.at||{x:0,z:0,yaw:0}
 // --- What E is for ---------------------------------------------------------------
 const town=id=>shores[id]?.name||id
 const near=(d,x,z,y,r)=>abs(d.y-y)<1.2&&hypot(d.x-x,d.z-z)<r
 // Whoever is upstairs when she ties up can go down and off from there.
 function offer(q){
  const found=about(q);if(found)return found
  const l=find(q.deck.id),s=l?.at;if(!s?.port||s.at<4||s.left<2||q.deck.y<Y0+1||alarmed(q.deck.id))return null
  return {v:0,text:'Go down and ashore at '+town(s.port),go:()=>send('galley',{op:'leave',how:'plank'})}
 }
 // --- At her wheel ------------------------------------------------------------------
 // The wheel is let go of the moment one asks, whatever is still on its way to
 // or from the server. The asking is repeated until the server has heard it.
 const held=()=>!!mine()&&state(mine().id)?.drive?.pilot===g.p?.id,steering=()=>held()&&!freed
 let ordered=-1,prior='',freed=0,outside=true,away=0,swing=0,drop=0
 const eyeAt=new Vector3(),turnOf=new Quaternion()
 function release(){if(!held())return false;freed=g.clock;send('galley',{op:'release'});return true}
 function view(){outside=!outside;return true}
 function wheel(){if(!freed)return;if(!held())freed=0;else if(g.clock-freed>.7){freed=g.clock;send('galley',{op:'release'})}}
 // From astern and above, looking where one looks. V goes in to the wheel and back.
 function camera(cam,chart,dt){
  const on=steering()&&outside,s=last
  away=on?min(1,away+dt*1.5):max(0,away-dt*2.4)
  if(!s||!away)return false
  const q=g.walker,k=away*away*(3-2*away)
  if(away<=dt*1.5+1e-6){swing=q.yaw;drop=q.pitch}
  swing+=wrap(q.yaw-swing)*(1-Math.exp(-dt*5));drop+=(max(-1.1,min(.12,q.pitch))-drop)*(1-Math.exp(-dt*9))
  const slope=drop-.12,R=74,flat=R*cos(slope),x=s.x-sin(swing)*flat,z=s.z+cos(swing)*flat,y=max(11-R*sin(slope),chart.height(x,z)+3,3)
  eyeAt.copy(cam.position);turnOf.copy(cam.quaternion)
  cam.position.set(x,y,z);cam.rotation.set(-atan2(y-11,flat),-swing,0,'YXZ')
  if(k<1){cam.position.lerpVectors(eyeAt,cam.position,k);turnOf.slerp(cam.quaternion,k);cam.quaternion.copy(turnOf)}
  else cam.near=.8
  return true
 }
 const beyond=()=>away>.05
 // What the wheel and the drover say now, for drawing her answer to them.
 let given=null
 const orders=id=>steering()&&mine()?.id===id?given&&g.clock-given.at<.5?given:{fwd:0,right:0,stop:true}:null
 function steer(input){
  if(!steering())return false
  const stop=!!input.jump||g.mode!=='play'
  const fwd=stop?0:Math.round((input.fwd||0)*32)/32,right=stop?0:Math.round((input.right||0)*32)/32
  const order=[fwd,right,stop].join();given={fwd,right,stop,at:g.clock}
  if(g.clock-ordered>(order===prior?.19:.055)){
   send('galley',{op:'steer',right,fwd,stop});prior=order;ordered=g.clock
  }
  return true
 }
 function about(q){
  const d=q.deck,l=find(d.id);if(!l)return null
  const s=l.at,loud=alarmed(d.id),b=state(d.id),folk=line_().folk,o=folk.of(d.id),armed=armedTool(g.p.tool),clear=(x,z)=>unwalled(d,{x,z,y:d.y});let best=null
  const add=(v,x,z,o)=>{const dx=x-d.x,dz=z-d.z,r=hypot(dx,dz),aim=r<.35?1:(dx*sin(d.yaw)-dz*cos(d.yaw))/r;v+=aim*2-r*.35;if(aim<.1&&r>.8)return;if(!best||v>best.v)best={...o,v}}
  if(steering())return {still:beyond(),text:beyond()?'':'Leave the wheel',go:release}
  if(atHelm(d)&&!b?.drive?.pilot&&(!loud||!guardsUp(d.id))){
   add(q.pitch>-.08||Math.cos(d.yaw-Math.atan2(-d.x,d.z-house.z0-.62))<.9?.5:3.5,0,house.z0+.62,{focus:true,text:'Pilot the '+l.s.name,go:()=>{g.stowTool?.();send('galley',{op:'pilot'})}})
  }
  if(s.port&&s.at>4&&s.left>2&&near(d,5.75,plank.z,Y0,2.6)&&clear(6,plank.z))add(1,6.4,plank.z,{text:'Go ashore at '+town(s.port),go:()=>send('galley',{op:'leave',how:'plank'})})
  if(g.p.ship?.tow===d.id&&near(d,-5.75,plank.z,Y0,3)&&clear(-6,plank.z))add(1,-6.4,plank.z,{text:'Back aboard '+g.p.ship.name,go:()=>send('galley',{op:'leave',how:'ship'})})
  if(near(d,spots.box.x,spots.box.z,Y0,2.1)&&clear(spots.box.x,spots.box.z)){
   const open=b?.box===today(g.w.time)
   if(open)add(.4,spots.box.x,spots.box.z,{soft:true,still:true,text:'Empty, and the door is open',go(){}})
   else if(b?.white>g.w.time)add(1.2,spots.box.x,spots.box.z,{focus:true,text:'Empty the strongbox  \u00b7  the purser is holding the door',go:()=>send('galley',{op:'box',force:true})})
   else if(loud)add(1.2,spots.box.x,spots.box.z,{focus:true,text:'Force the strongbox',go:()=>send('galley',{op:'box',force:true})})
   else add(.9,spots.box.x,spots.box.z,{focus:true,text:'The strongbox',go:tryBox})
  }
  if(loud){
   const c=o?.all.find(e=>e.role==='master');if(c&&!c.gone&&c.lx!==undefined&&near(d,c.lx,c.lz,Y2,3)&&clear(c.lx,c.lz))add(1.4,c.lx,c.lz,{focus:true,text:'Tell the master what to do',go:()=>command(l,c)})
   if(armed&&o)for(const e of o.seats.values())if(places[e.i]&&hypot(e.lx-d.x,e.lz-d.z)<2.5&&abs(e.ly-d.y)<1)add(.6,e.lx,e.lz,{focus:true,text:b?.purse?.includes(e.i)?'You have had theirs':'“Your purse, please”',go:()=>send('galley',{op:'purse',i:e.i})})
   return best
  }
  if(!o)return best
  for(const e of folk.everyone(o)){
   if(e.lx===undefined||hypot(e.lx-d.x,e.lz-d.z)>(e.role?2.9:2.6)||abs(e.ly-d.y)>1||!unwalled(d,{x:e.lx,z:e.lz,y:e.ly}))continue
   if(armed&&!e.role&&places[e.i]){add(.6,e.lx,e.lz,{focus:true,text:'“Your purse, please”',go:()=>send('galley',{op:'purse',i:e.i})});continue}
   // The musicians stand together. Pointing at either one should reach them.
   const v=e.role&&e.role!=='hand'?1:.2
   add(v,e.lx,e.lz,{focus:true,text:label(d.id,e)+(sandwich(g.p,d.id)?.role===e.role&&e.role?' · Parcel':''),go:()=>talk(l,e)})
  }
  return best
 }
 // --- Having the ship ---------------------------------------------------------------
 const guardsUp=id=>(g.w.province.enemies||[]).filter(e=>e.group==='galley:'+id&&e.hp>0).length
 function command(l,e){
  const id=l.s.id;if(guardsUp(id))return note('Not while the guards are up')
  const s=l.at,to=town(s.port||s.to),actor=line_().folk.actor(e),name=named(id,e),show=node=>converse({id:'galley-'+id,name:l.s.name},{id:'master',face:actor,talk:{name:name+', the '+l.s.name,title:name,tale:line.name,voice:masters[ships.findIndex(q=>q.id===id)%2],nodes:{
   first:{text:aboard.master.taken,choices:[{say:'Keep her stopped.',extra:'three minutes more',order:false},{say:'Carry on to '+to+'.',extra:'the alarm ends',order:true},{say:'Where is the money?',to:'money'}],leave:'Leave the stern castle'},
   money:{text:aboard.master.money,choices:[{say:'Thank you.',to:'first'}]}
  }},leave(){},pick:c=>{if(c.order!==undefined){resume();send('galley',{op:'order',go:c.order});return true}if(c.to){show(c.to);return true}}},node)
  show('first')
 }
 // What there is to do, one thing at a time, with what is done ticked off.
 function guide(){
  const d=mine(),l=d&&find(d.id);if(!l)return null
  const b=state(d.id),s=l.at,now=g.w.time,own=g.p.ship?.tow===d.id?g.p.ship.name:'',white=b?.white>now
  const place=(x,z,y)=>({...toWorld(s,x,z),y}),mmss=t=>{t=max(0,ceil(t));return floor(t/60)+':'+String(t%60).padStart(2,'0')}
  if(steering()){
   const h=b.drive,heading=(Math.round(h.yaw*180/PI)%360+360)%360
   const speed=Math.abs(h.v*1.944).toFixed(1)+' kn'+(h.v<-.1?' astern':'')
   const help=pad.on?'Left stick to steer and set speed · Hold '+cap('A')+' to stop · '+cap('X')+' to leave · '+cap('R3')+' view · '+cap('RT')+' horn':'W / S ahead and reverse · A / D steer · Space to stop · E to leave · V view · Click to sound the horn'
   return {title:l.s.name+' · '+speed+' · '+heading+'°',text:h.shallow?'Shallow water. Reverse or turn away.':help}
  }
  if(!alarmed(d.id)&&!white){
   if(!(b?.fear&&g.p.line?.barred>now))return null
   const status=s.port?' is alongside':b?.drive?.returning?' is returning to the route':stopped(b,now)?' is stopped':Math.abs(s.speed)<.1?' is starting':' is under way'
   return {title:'The '+l.s.name+status,text:(s.port?'She is at '+town(s.port):town(s.to)+' in '+soon(s.eta))+'. '+(own?own+' is tied alongside, on the port side':'You can go ashore there'),target:own?place(-6.4,plank.z,Y0):null}
  }
  const up=guardsUp(d.id),open=b?.box===today(now),purse=b?.day===today(now)?b.purse?.length||0:0
  const step=(done,text,at)=>({done,text,at}),steps=[
   step(!up,up?'Beat the guards  \u00b7  '+up+' left':'The guards are beaten'),
   step(open,open?'The strongbox is empty':'Force the strongbox in the office, on the main deck by the plank',place(spots.box.x,spots.box.z,Y0-.6)),
   step(false,own?'Get back aboard '+own+', on the port side of the main deck':'Leave over the rail, or ride on to '+town(s.port||s.to),own?place(-6.4,plank.z,Y0-.6):null)
  ],first=steps.findIndex(o=>!o.done)
  const stays=(b?.alarm?.until||0)-now
  return {title:'Robbing the '+l.s.name,text:'<ol class="steps">'+steps.map((o,i)=>`<li class="${o.done?'done':i===first?'now':''}">${o.text}</li>`).join('')+'</ol><small>'+(purse?purse+' purse'+(purse>1?'s':'')+' taken  \u00b7  ':'')+(s.port?'At the pier':stays>0?'Stopped for '+mmss(stays)+(up?'':'. The master, on the stern castle, can keep her longer'):'')+'</small>',target:up?null:steps[first]?.at||null}
 }
 // --- What people call out ------------------------------------------------------------
 let cry=0,cried=[],screamed=''
 function outcry(){
  const d=mine(),b=d&&state(d.id);if(!b?.fear||g.mode!=='play')return
  const o=line_()?.folk.of(d.id),since=g.w.time-b.fear.at,over=!!b.fear.end;if(!o||since>70&&!over)return
  const mark=d.id+b.fear.at;if(screamed!==mark&&since<4){
   screamed=mark;cry=g.clock+2.2
   const list=[...o.seats.values()].filter(e=>e.lx!==undefined).sort((p,q)=>hypot(p.lx-d.x,p.lz-d.z)-hypot(q.lx-d.x,q.lz-d.z)).slice(0,7)
   list.forEach((e,i)=>{if(i<5)g.sound?.emit?.(e.who.voice>2?'scream-her':'scream-him',{at:{x:e.who.x,y:e.who.y+1.5,z:e.who.z},delay:.15+i*.38+.2*Math.random()})})
   g.sound?.emit?.('panic-deck',{at:{x:g.walker.x,y:g.walker.y,z:g.walker.z},delay:.5});return
  }
  if(g.clock<cry)return;cry=g.clock+(over?9:3.6+3*Math.random())
  const near=[...o.seats.values()].filter(e=>e.p?.place&&e.lx!==undefined&&abs(e.ly-d.y)<1&&hypot(e.lx-d.x,e.lz-d.z)<11),pick=near[floor(Math.random()*near.length)];if(!pick||over&&g.w.time-b.fear.end>16)return
  const set=over?'calm':temper(pick.p),lines=panic[set].filter(k=>!cried.includes(k));if(!lines.length)return
  const text=lines[floor(Math.random()*lines.length)];cried.push(text);if(cried.length>9)cried.shift()
  shout(text,pick)
 }
 const shout=(text,e,by='A passenger')=>Promise.resolve(g.sound?.say?.(text,{voice:talker(e),at:{x:e.who.x,y:e.who.y+1.5,z:e.who.z},rank:1,wait:.6,by})).then(ok=>{if(!ok)g.sound?.words?.(text.replace(/[“”]/g,''),{by,secs:3})})
 const titles={drover:'the oxen',master:'who is steering',steward:'supper, '+supper+' crowns',aunt:'part owner',gambler:'cards',fiddler:'the band',player:'the band',purser:'purser',hand:'deckhand'}
 // Which of the recorded voices it is.
 const masters=['Edra Flint','Mag Crowle'],clerks=['Ames Drake','Silke Haw'],talker=e=>(e.who.voice??1)<3?'folk-2':'folk-5'
 const named=(id,e)=>({drover:'The drover',master:masterOf(id),purser:purserOf(id),aunt:auntOf(id),steward:'The steward',gambler:'A card player',fiddler:'The fiddler',player:'The other half of the band',hand:'A deckhand'}[e.role]||'A passenger')
 const label=(id,e)=>!e.role||e.role==='hand'?'Greet  \u00b7  '+(e.role?'a deckhand':'a passenger'):named(id,e)+'  \u00b7  '+titles[e.role]
 // --- Talk --------------------------------------------------------------------------
 function talk(l,e){
  const id=l.s.id,name=named(id,e),o=line_().folk.of(id),actor=line_().folk.actor(e),s=l.at
  if(!e.role||e.role==='hand'||e.role==='player'){
   if(g.clock-chat<1.1)return;chat=g.clock
   const k=e.role?.length?(e.role==='player'?aboard.player.chat:s.port?aboard.hand.plank:aboard.hand.rail):small[(e.i*7+today(g.w.time)*3+floor(g.clock/40))%small.length]
   const text=k.replace(/[“”]/g,''),secs=max(2.6,1.2+text.length/14)
   e.who.greet({secs,gesture:'nod'})
   Promise.resolve(g.sound?.say?.(k,{voice:talker(e),at:{x:e.who.x,y:e.who.y+1.5,z:e.who.z},rank:2,wait:1,by:name})).then(ok=>{if(!ok&&!g.sound?.words?.(text,{by:name,secs}))note(name+': '+text)});return
  }
  o.talk=e.role;page(l,e,name,actor,'first')
 }
 const next=l=>state(l.s.id)?.drive?'The galley is off its scheduled route.':l.at.port?`We lie at ${town(l.at.port)}. ${l.at.left>12?'Off again in '+soon(l.at.left)+', for ':'We are just off, for '}${town(l.at.to)}.`:`${town(l.at.to)} in ${soon(l.at.eta)}.`
 function lore(l,e){
  const id=l.s.id,q=g.walker,n=noted(id),t=g.w.time
  if(e.role==='drover')return {
   first:{text:aboard.drover.first,choices:[{say:'How do they turn the paddles?',to:'walk'},{say:'When do they rest?',to:'rest'}]},
   walk:{text:aboard.drover.walk,choices:[{say:'And when do they rest?',to:'rest'}]},
   rest:{text:aboard.drover.rest,choices:[{say:'Back to work, then.',to:'first'}]}}
  if(e.role==='master'){
   const place=g.shore?.nearest?.(q.x,q.z),side=place&&place.id!==l.at.port?`That is ${place.name} ${wrap(atan2(place.x-q.x,q.z-place.z)-l.at.yaw)>0?'to starboard':'to port'}, ${(hypot(place.x-q.x,place.z-q.z)/1000).toFixed(1)} kilometres. `:''
   return {first:{text:aboard.master.first,tail:g.seaWave?.height?.(q.x,q.z)>.85?'A short sea today. We’ll take the lee where we can.':l.s.name,choices:[
     ...(atHelm(q.deck)&&!state(id)?.drive?.pilot?[{say:'I’ll take the wheel.',pilot:true}]:[]),{say:'Where are we?',to:'where'},{say:'Tell me something about the lake.',to:'yarn'},{say:'Who is Barnaby Thripp?',to:'thripp'},{say:'May I blow the horn?',extra:t-blown<20?'when she has her breath back':'“Go on, then.”',horn:true}],leave:'Leave the stern castle to its work'},
    where:{text:aboard.master.where,tail:side+next(l),choices:[{say:'And after that?',to:'round'},{say:'Thank you.',to:'first'}]},
    round:{text:aboard.master.round,tail:l.s.round.stops.map(town).join('  ·  ')+'  ·  and '+town(l.s.round.stops[0])+' again',choices:[{say:'Thank you.',to:'first'}]},
    yarn:{text:`“${yarns[yarn%yarns.length]}”`,tail:'This one is true',choices:[{say:'Another?',more:true},{say:'I will look at the water differently.',to:'first'}]},
    thripp:{text:aboard.master.thripp,choices:[{say:'And the aunts?',to:'aunts'},{say:'Of course.',to:'first'}]},
    aunts:{text:aboard.master.aunts,tail:auntOf(id),choices:[{say:'Of course.',to:'first'}]}}
  }
  if(e.role==='purser')return {first:{text:aboard.purser.first,tail:next(l),choices:[
    {say:'A cabin, please. Wake me when we get there.',extra:'no charge',to:'cabin'},{say:'What is in the box?',to:'box'},...(n.aunt?[{say:'How many sugars do you take?',to:'sugar'}]:[]),{say:'Is this a good job?',to:'job'}],leave:'Take your leave'},
   cabin:{text:aboard.purser.cabin,choices:[...l.s.round.stops.filter(k=>k!==l.at.port).map(k=>({say:town(k),cabin:k})),{say:'I will stay on deck.',to:'first'}]},
   box:{text:thinks[today(t)%thinks.length],choices:[{say:'I only wondered.',to:'first'}]},
   sugar:{text:aboard.purser.sugar,choices:[{say:'Of course.',to:'first'}]},
   job:{text:aboard.purser.job,choices:[{say:'Quite right.',to:'first'}]}}
  if(e.role==='steward')return {first:{text:aboard.steward.first,choices:[{say:'Supper, then.',extra:supper+' crowns',supper:true,off:g.p.gold<supper},{say:'Who eats the bun?',to:'bun'}],leave:'Not just now'},
   bun:{text:aboard.steward.bun,choices:[{say:'Of course it is.',to:'first'}]}}
  const tell={aunt:['first','aunt'],fiddler:['first','fiddler'],gambler:['first','gambler']}[e.role]
  if(!tell)return null
  const open={aunt:`“${aunts[id]}”`,fiddler:aboard.fiddler.first,gambler:aboard.gambler.first}[e.role]
  const ask={aunt:'What is the purser like?',fiddler:'Does anybody ever ask for a tune?',gambler:'Who do you usually play?'}[e.role]
  const task=sandwich(g.p,id),offer=task?.role===e.role?[{say:task.label,lunch:true}]:[]
  return {first:{text:open,choices:[...offer,{say:ask,to:'clue'},...(e.role==='aunt'?[{say:'Are you really his aunt?',to:'really'}]:[])],leave:'Take your leave'},
   clue:{text:clue(e.role,id,t),note:e.role,choices:[{say:e.role==='aunt'?'You notice a good deal.':'I see.',to:'first'}]},
   really:{text:aboard.aunt.really,choices:[{say:'That is true.',to:'first'}]}}
 }
 function page(l,e,name,actor,node){
  const nodes=lore(l,e),id=l.s.id;if(!nodes)return
  if(nodes[node].note)noted(id)[nodes[node].note]=true
  converse({id:'galley-'+id,name:l.s.name},{id:e.role,face:actor,talk:{name:name+', the '+l.s.name,title:name,tale:line.name,voice:e.role==='master'?masters[ships.findIndex(q=>q.id===id)%2]:e.role==='purser'?clerks[+lady(id)]:'',nodes},leave(){const o=line_().folk.of(id);if(o)o.talk=null},pick:c=>{
   if(c.pilot){resume();g.stowTool?.();send('galley',{op:'pilot'});return true}
   if(c.horn){resume();if(g.w.time-blown<20){note('One at a time. She has only the one breath');return true}blown=g.w.time;send('galley',{op:'horn'});return true}
   if(c.more){yarn++;page(l,e,name,actor,'yarn');return true}
   if(c.lunch){resume();send('galley',{op:'lunch',role:e.role});return true}
   if(c.supper){resume();send('galley',{op:'supper'});return true}
   if(c.cabin){resume();cabin(l,c.cabin);return true}
   if(c.to){page(l,e,name,actor,c.to);return true}
  }},node)
 }
 function cabin(l,to){g.ferry.paint?.(town(to),'A door that shuts, a bunk that hums, and the paddles counting to four all night long.',()=>send('galley',{op:'cabin',to}),'Aboard the '+l.s.name)}
 // --- The strongbox -------------------------------------------------------------------
 const hints=id=>{const n=noted(id),t=g.w.time,w=(k,f,who)=>n[k]?f:'<i>'+who+'</i>',bit=(k,re)=>{const m=clue(k,id,t).match(re);return m?m[0]:''}
  return `<span>${w('fiddler','“'+bit('fiddler',/‘[^’]+’/).replace(/[‘’]/g,'')+'”, to get started','The first: a favourite tune. Ask the fiddler, aft and up the stairs, on the veranda')}</span><span>${w('aunt',bit('aunt',/\w+ lumps?/)+' of sugar, in the middle of the afternoon','The middle one: how '+(lady(id)?'she takes her':'he takes his')+' tea. Somebody in the saloon has counted')}</span><span>${w('gambler','the last crown on the '+bit('gambler',/(?<=on the )\w+/),'The last: '+(lady(id)?'she':'he')+' plays cards, and not well. Ask whoever wins')}</span>`}
 function tryBox(){
  const d=mine();if(!d)return;boxed=true;at=0;dialog('box');g.talking='galley-box'
  const n=noted(d.id),any=n.fiddler||n.aunt||n.gambler
  modal('The strongbox',`<div class="sb"><div class="sb-clock" id="sb-clock"></div><div class="sb-dials">${dials.map((v,i)=>`<div class="sb-dial" data-i="${i}"><button data-turn="1" aria-label="Up">\u25b2</button><b>${v}</b><button data-turn="-1" aria-label="Down">\u25bc</button></div>`).join('')}</div>
   <div class="sb-notes">${any?'':'<span>Three dials, one to nine, and the purser cannot help thinking about them all day.</span>'}${hints(d.id)}</div><button class="action" id="sb-try">Try the handle</button></div>`,'Property of the Line')
  const e=document.querySelector('.sb');e.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='sb-try')return tryIt();const i=+b.closest('.sb-dial').dataset.i;at=i;turn(i,+b.dataset.turn)}
  mark();tick()
 }
 const mark=()=>document.querySelectorAll('.sb-dial').forEach((e,i)=>e.classList.toggle('at',i===at))
 function turn(i,k,to){dials[i]=to||((dials[i]-1+k+9)%9)+1;const e=document.querySelectorAll('.sb-dial')[i];if(!e)return;e.querySelector('b').textContent=dials[i];e.classList.remove('up','down');void e.offsetWidth;e.classList.add(k>0?'up':'down');setTimeout(()=>e.classList.remove('up','down'),170);g.sound?.play?.('pick',.5);mark()}
 const tryIt=()=>{send('galley',{op:'box',code:[...dials]});g.sound?.play?.('gate',.35)}
 function key(k){
  if(!atBox())return false
  if(/^(Digit|Numpad)[1-9]$/.test(k)){turn(at,1,+k.at(-1));at=min(2,at+1);mark();return true}
  if(k==='ArrowLeft'||k==='KeyA'){at=max(0,at-1);mark();return true}
  if(k==='ArrowRight'||k==='KeyD'||k==='Tab'){at=(at+1)%3;mark();return true}
  if(k==='ArrowUp'||k==='KeyW'){turn(at,1);return true}if(k==='ArrowDown'||k==='KeyS'){turn(at,-1);return true}
  if(k==='Enter'||k==='KeyE'){tryIt();return true}
  return false
 }
 function tick(){const e=document.getElementById('sb-clock'),d=mine();if(!e||!d)return;const he=line_()?.folk.of(d.id)?.all.find(e=>e.role==='purser'),p=he?.k;if(!p)return;e.textContent=p.in?he.who.drawn?'The purser is at the desk':'The purser is just coming in':'The purser is out on deck';e.classList.toggle('soon',p.in||p.left<14)}
 // --- From the pier, from the water and from your own ship -------------------------------
 function pier(){
  const q=g.walker;if(!q||q.deck||g.p.flight||g.p.soar)return null
  for(const l of line_()?.list||[]){
   if(l.d>70)continue;const s=l.at
   if(q.swim){if(abs(s.speed)<1.2&&alongside(s,q)<9)return l;continue}
   if(s.port&&s.at>4&&s.left>4){const p=toShip(s,q.x,q.z);if(hypot(p.x-plank.x-1.6,p.z-plank.z)<4.4&&abs(q.y-(s.head?.top??q.y))<1.4)return l}
  }
  return null
 }
 // Whoever walks out along her plank walks aboard, and pays at the top of it. The
 // hand there keeps everybody else on the pier: nobody falls in between.
 let refused=-9
 function gangway(q,x,z){
  if(q.deck||q.swim||q.aboard||g.p.flight||g.p.soar)return
  for(const l of line_()?.list||[]){
   const s=l.at;if(l.d>70||!s.port||abs(q.y-(s.head?.top??q.y))>1.6)continue
   const p=toShip(s,q.x,q.z);if(p.x>8.5||p.x<4||abs(p.z-plank.z)>1.4)continue
   const from=toShip(s,x,z),in_=from.x-p.x
   if(p.x<7.8){const k=toWorld(s,7.8,p.z);q.x=k.x;q.z=k.z}
   if(in_>.004&&in_>abs(from.z-p.z)*.7&&s.at>4&&s.left>4&&g.clock-refused>3){refused=g.clock;board(l)}
   return
  }
 }
 const verb=l=>g.walker?.swim?'Climb aboard the '+l.s.name:state(l.s.id)?.white>g.w.time?'Board the '+l.s.name+'  \u00b7  they have given in':state(l.s.id)?.angry>g.w.time?'Board the '+l.s.name+'  \u00b7  the guards are up':`Board the ${l.s.name} for ${town(l.at.to)}  \u00b7  ${fare} crowns`
 const board=l=>{if(g.clock-off<1)return;off=g.clock;g.purse?.why?.('Fare');send('galley',{op:'board',id:l.s.id})}
 let asked=null
 function sea(s,look){
  if(!line_()||g.p.mate||!look)return null
  const own=g.p.keeps?.includes('horn')
  const {l,score}=galleyInView(s,line_().list,look,own,asked,g.clock)
  if(!l)return null
  const r=alongside(l.at,s),b=state(l.s.id)
  if(r<34){if(abs((s.speed||0)-(l.at.speed||0))>7&&r>14)return {l,score,text:'Come alongside and board the '+l.s.name,go:()=>board(l)};return {l,score,by:true,text:b?.white>g.w.time||b?.angry>g.w.time?verb(l):`Board the ${l.s.name}  \u00b7  ${fare} crowns`,go:()=>board(l)}}
  if(!(b?.until>g.w.time)&&!(b?.hailed>g.w.time))return {l,score,text:own?'Sound the horn for the '+l.s.name+' to stop':'Hail the '+l.s.name,go:()=>{if(g.clock-off<1.2)return;off=g.clock;asked={id:l.s.id,at:g.clock};g.sound?.play?.('horn',.8);send('galley',{op:'hail',id:l.s.id})}}
  if(b?.until>g.w.time)return {l,score,text:'Come alongside the '+l.s.name+' to board her',go(){}}
  return null
 }
 // --- The times -----------------------------------------------------------------------
 function times(port){
  const list=callsAt(port,g.w.time,g.w.province?.galley||{},6)
  dialog('letter');modal(town(port)+' Pier',`<div class="letter packet-page"><table class="packet-times">${list.map(c=>{const d=c.at-g.w.time;return `<tr><td>${d<=0?'At the pier now':clockFace(c.at)}</td><td><i style="background:#${c.ship.round.sash.toString(16).padStart(6,'0')}"></i>${c.ship.name}, for ${town(c.to)}</td><td>${d<=0?'leaving soon':'in '+soon(d)}</td></tr>`}).join('')}</table><p>Tickets aboard, ${fare} crowns, as far as you like. Out on the lake, bring your boat alongside a galley and press ${pad.on?cap('X'):'F'} to go aboard. Nineteen galleys, one for every aunt.</p></div><button class="action" data-do="resume">Continue</button>`,line.name)
 }
 // --- What she tells us ------------------------------------------------------------------
 function event(m){
  const l=find(m.id),name=l?.s.name||'galley',here=mine()?.id===m.id,me=m.by===g.p.id,pos=l&&{x:l.at.x,y:Y2+4,z:l.at.z},close=l&&l.d<900
  const blast=(v=1,delay=0)=>close&&g.sound?.emit?.('horn',{at:pos,v,delay})
  if(m.op==='lunch')return g.places.say('The parcel',m.text,{kind:name,note:m.note,time:9,now:true})
  if(m.op==='bell'&&close)return g.sound?.emit?.('bell-ship',{at:pos})
  if(m.op==='horn'){blast(1.2);if(me){g.shake?.(.3);note('Every goose for three miles has looked up')}return}
  // She was asked to let somebody out, and goes before her time.
  if(m.op==='early'){blast(1.1);if(close)g.sound?.emit?.('bell-ship',{at:pos,delay:1.6});if(here)note('The '+name+' is leaving early, to let a ship out');return}
  if(m.op==='hove'){blast(1);blast(.8,1.5);if(m.why==='over'&&me)note('They have seen you go over. The '+name+' is stopping');else if(!here&&close)note(m.why==='hail'||m.why==='horn'?'The '+name+' is stopping for you':m.why==='way'?'The '+name+' is holding off until you are in':'The '+name+' has stilled her paddles');if(here&&m.why==='over')note('Man overboard! She is stopping');return}
  if(m.op==='refuse')return note('The '+name+' knows your sail. She is not stopping')
  if(m.op==='late')return note('She has stopped once already. There is a timetable')
  if(m.op==='steel'){
   if(here){sayAs('Put that away! There are aunts aboard!','A deckhand','hand',3);const d=mine(),e=[...line_()?.folk.of(m.id)?.seats.values()||[]].find(e=>e.lx!==undefined&&abs(e.ly-d.y)<1&&hypot(e.lx-d.x,e.lz-d.z)<8);if(e)setTimeout(()=>shout(panic.steel[floor(Math.random()*3)],e),3300)}
   return
  }
  if(m.op==='order'){
   const e=line_()?.folk.of(m.id)?.all.find(e=>e.role==='master'),text=aboard.master[m.no?'no':m.go?'go':'hold']
   if(here&&e)Promise.resolve(g.sound?.say?.(text,{voice:masters[ships.findIndex(q=>q.id===m.id)%2],at:{x:e.who.x,y:e.who.y+1.5,z:e.who.z},rank:3,wait:1,by:masterOf(m.id)})).then(ok=>{if(!ok)g.sound?.words?.(text.replace(/[“”]/g,''),{by:masterOf(m.id),secs:4})})
   return
  }
  if(m.op==='alarm'){
   if(close){g.sound?.emit?.('bell-alarm',{at:pos});blast(1,.5);blast(1,1.4);blast(1,2.3)}
   if(here&&me)g.places.say({box:'The purser has looked in the box',caught:'Caught with a hand on the dial',known:'They know your face',shot:'They were expecting you',white:'Nobody is going to stop you',purse:'“Robbery!”',steel:'The guards turn out'}[m.why]||'The guards turn out',m.why==='white'?'The guards have laid their clubs in a row, tidily. The purser is holding the office door open and looking at you like a schoolteacher.':'Every guard on the '+name+' is on the way. Fight, hide in the coal, or go over the rail.',{kind:'Alarm',time:7})
   return
  }
  if(m.op==='wheel'){if(close){g.sound?.emit?.('mast-crack',{at:pos});blast(.9,.6)}return}
  if(m.op==='white'){if(close){blast(.7);blast(.5,.8)}if(l?.d<260)setTimeout(()=>sayAs('All right! All right! There are aunts aboard!','A deckhand','hand',3.4),1500);return}
  if(m.op==='calm'){
   if(close)blast(.9)
   if(here){const own=g.p.ship?.tow===m.id;note('The alarm on the '+name+' has ended'+(m.to&&!l?.at.port?'  ·  Next stop '+town(m.to):'')+(own?'  \u00b7  '+g.p.ship.name+' is tied alongside':''))}
   return
  }
  if(m.op==='missed'){if(me)note('Far behind you, a purser opens an empty box');return}
  if(m.op==='seen'){shutBox();return sayAs(m.again?'That is twice. Guards!':'Can I help you with something?',purserOf(m.id),'purser',3)}
  if(m.op==='empty')return note('There is a receipt in it. That is all')
  if(m.op==='shut'){const e=document.querySelector('.sb');g.sound?.play?.('thump',.7);if(e){e.classList.remove('no');void e.offsetWidth;e.classList.add('no');const c=document.querySelector('.sb-notes');if(c){let p=c.querySelector('.r');if(!p){p=document.createElement('span');p.className='r';c.append(p)}p.textContent=(m.right?spelled[m.right][0].toUpperCase()+spelled[m.right].slice(1)+' of them clicked. ':'Nothing clicked. ')+(m.last?'':m.left===1?'One more wrong guess and the bell rings.':'')}}if(m.last)shutBox();return}
  if(m.op==='open'){if(l)l.lift=true;if(close)g.sound?.emit?.('gate',{at:pos});if(me){shutBox();g.sound?.play?.('treasure',1);if(m.first)setTimeout(()=>g.places.say('The spare horn','Brass, as long as your hand, in the corner behind the money. The label says SPARE. Galleys will stop for you now, whether they like it or not.',{kind:'A keepsake',note:pad.on?'D-pad left · Lake book':'J · Lake book',time:9}),1600);if(m.quiet)setTimeout(()=>note('The purser will be back at the desk before long'),4200)}return}
  if(m.op==='purse'){const e=line_()?.folk.of(m.id)?.seats.get(m.i),text=purses[m.line],p=e&&{x:e.who.x,y:e.who.y+1.5,z:e.who.z};g.sound?.play?.('coin',.8);Promise.resolve(g.sound?.say?.(text,{voice:e?talker(e):'folk-2',at:p,rank:2,wait:1,by:'A passenger'})).then(ok=>{if(!ok)g.sound?.words?.(text.replace(/[“”]/g,''),{by:'A passenger',secs:3.4})});return}
  if(m.op==='dry')return g.sound?.words?.(dry,{by:'A passenger',secs:3})
  if(m.op==='supper'){g.sound?.play?.('munch',.9);note('The whitefish was the right choice');return}
 }
 function shutBox(){const up=atBox();boxed=false;if(up)resume()}
 // The server has put us somewhere, or taken us off.
 function moved(m){
  const o=m.galley;if(!o)return;const l=find(o.id),name=l?.s.name||'galley'
  if(o.op==='aboard'&&!armedTool(g.p.tool))g.stowTool?.()
  if(o.op==='aboard'){welcome={id:o.id,at:g.clock+.5,wet:o.wet};boarded=g.clock;cot=false;g.sound?.play?.('step-board',.9)}
  if(o.op==='ashore')g.sound?.play?.('step-board',.8)
  if(o.op==='sail')note('Cast off from the '+name)
 }
 let called='',bell=-99,boarded=0,cot=false
 function update(dt){
  const list=line_()?.list;if(!list)return
  if(boxed){if(!atBox())boxed=false;else if(g.clock-since>.25){since=g.clock;tick();const d=mine();if(!d||alarmed(d.id))shutBox()}}
  const d=mine();outcry();wheel()
  if(welcome&&g.clock>welcome.at){const l=find(welcome.id);welcome=null;if(l&&!alarmed(l.s.id))g.places.say('The '+l.s.name,next(l)+' '+({arm:'Four towns and an hour of the West Arm.',north:'The north shore, the sugar bush and the light at Stone Keel.',long:'The long way round, with six of her sisters.',middle:'Up the middle and through the islands.',east:'The big water, and Lothalen at the end of it.'}[l.s.round.id]||''),{kind:line.name,note:sandwich(g.p,l.s.id)?.hint,time:7})}
  // Twenty minutes of lake is not for everybody.
  if(d&&!cot&&g.clock-boarded>100&&g.mode==='play'&&!alarmed(d.id)){const s=find(d.id)?.at;if(s&&!s.port&&s.eta>150){cot=true;note('The purser, in the office by the plank, has a free cabin. Sleep, and wake up at any town on the round')}}
  // She blows for the pier, and somebody calls out the town.
  for(const l of list){
   if(l.d>1500)continue;const s=l.at,k=l.s.id+(s.port||s.to)+floor((g.w.time+s.eta)/200)
   if(!s.port&&s.eta<42&&s.eta>30&&l.said!=='in'){l.said='in';g.sound?.emit?.('horn',{at:{x:s.x,y:Y2+4,z:s.z}});if(d?.id===l.s.id)setTimeout(()=>sayAs(cries.town(s.to),'A deckhand','hand',3.4),2600)}
   else if(s.port&&s.at>3&&l.said==='in'){l.said='at';g.sound?.emit?.('bell-ship',{at:{x:s.x,y:Y2+2,z:s.z}})}
   else if(s.port&&s.left<16&&l.said!=='off'){l.said='off';if(d?.id===l.s.id||l.d<60)g.sound?.words?.(cries.off,{by:'A deckhand',secs:3})
    g.sound?.emit?.('horn',{at:{x:s.x,y:Y2+4,z:s.z},v:.8})}
   else if(!s.port&&l.said==='off'&&s.at>30)l.said=''
   const open=state(l.s.id)?.box===today(g.w.time);if(l.rooms){l.ajar=(l.ajar||0)+((open?1:0)-(l.ajar||0))*(1-Math.exp(-dt*3));l.rooms.lid.rotation.y=-1.9*l.ajar}
  }
 }
 // Paddles, hooves and band, for whoever is mixing the noise.
 function noises(put){
  let l=null;for(const o of line_()?.list||[])if(!l||o.d<l.d)l=o
  if(!l||l.d>700)return;const s=l.at,k=min(1,abs(s.speed)/8),on=mine()?.id===l.s.id,at={x:s.x,y:Y0+2,z:s.z}
  put('timbers',on?.34:.2*k,{...at,r:on?90:110})
  if(k>.01)put('echo-paddles',on?.52*k:.9*k,{...at,r:on?90:460})
  const beat=floor(l.turn*2)
  if(l.d<50&&k>.01&&l.beat!==beat)g.sound?.emit?.('hoof-board',{at:{...at,y:Y2},v:.52,rate:.77})
  l.beat=beat
  if(on){put('lap',.1);const a=toWorld(s,1.9,15.6),h=hourOf(g.w.time);if(h>430&&h<1560&&!alarmed(l.s.id))put('tavern',.16,{x:a.x,y:Y1+1,z:a.z,r:20})}
 }
 // The tune the band is at.
 const band=()=>{const d=mine(),l=d&&find(d.id);if(!l||alarmed(d.id))return null;const h=hourOf(g.w.time);if(h<430||h>1560)return null;const a=toWorld(l.at,1.9,15.6);return {tracks:['tune-reel','tune-road','tune-lake','bench'],at:{x:a.x,y:Y1+1.2,z:a.z,r:46},v:.9}}
 // A line for the top of the picture.
 function where(q){const l=find(q.deck.id);if(!l)return '';if(state(q.deck.id)?.drive)return l.s.name+' · '+(state(q.deck.id).drive.pilot?'Under manual control':'Returning to route');const s=l.at,b=state(l.s.id);return 'The '+l.s.name+'  \u00b7  '+(alarmed(l.s.id)?'alarm':b?.until>g.w.time&&!s.port?'stopped':s.port?'at '+town(s.port)+(s.left<60?', away in '+ceil(max(0,s.left)/10)*10+' s':', leaving for '+town(s.to)):town(s.to)+' in '+soon(s.eta))}
 // Whether the ship in question is mine and on a line.
 const berthOf=s=>{const l=s?.tow&&find(s.tow);if(!l)return null;const h=specs(s);const p=toWorld(l.at,-(8.1+h.B/2),6);return {x:p.x,z:p.z,yaw:l.at.yaw}}
 // Whether a wall stands between two places on this deck, both given in the world.
 const sight=(a,b)=>{const d=mine();if(!d)return true;const s=poseOf(d.id),p=toShip(s,a.x,a.z),q=toShip(s,b.x,b.z);return unwalled({...p,y:d.y},{...q,y:d.y})}
 function horn(){
  if(g.w.time-blown<2)return
  blown=g.w.time;send('galley',{op:'horn'})
 }
 const api={steering,steer,orders,release,view,camera,beyond,gangway,horn,sight,step:{x:0,z:0},carry,pace,offer,pier,verb,board,sea,times,event,moved,update,key,guide,noises,band,where,berthOf,poseOf,town,get deck(){return mine()},get alarm(){const d=mine();return !!d&&alarmed(d.id)},near:(...a)=>line_()?.folk.near(...a)||[],
  state(){const d=mine(),l=d&&find(d.id);return d?{ship:d.id,x:+d.x.toFixed(2),z:+d.z.toFixed(2),y:+d.y.toFixed(2),yaw:+d.yaw.toFixed(2),speed:+(l?.at.speed||0).toFixed(1),port:l?.at.port,to:l?.at.to,eta:l?.at.eta,left:l?.at.left,alarm:alarmed(d.id),box:boxed?[...dials]:null,notes:Object.keys(noted(d.id))}:null}}
 return api
}
