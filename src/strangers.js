import {makePassingTalk} from './passingTalk.js'
import {armedTool} from '../shared/arms.js'
import {behind} from './sightline.js'
import {greet,called,voiceOf,yearLine} from '../shared/strangers.js'
import {mannerOf} from './greetings.js'
import {hourOf} from '../shared/attend.js'
import {weatherAt} from '../shared/skies.js'
import {fogAt} from '../shared/fog.js'
import {young} from './throng.js'
import {street} from '../shared/keepers.js'
// Stopping somebody in the street to say good day. They stop as well, they turn
// round, they say one thing, and then they get on with it.
const {hypot,sin,cos,abs,max}=Math,kids=new Set(young)
export function makeStrangers(g,{send,note}){
 const told=new Set(),met=new WeakMap();let last=-9,wet=-99,seller=null
 const about=b=>{
  const h=b.who.q?b.who:null,q=h?.q,as=q?q.as:b.who.as
  return {as,child:kids.has(as),job:q?.kind==='walk'?q.job:q?.kind==='angler'?'angler':b.who.kind==='guard'?'guard':'',scene:q?.scene,clip:q?.clip,loaded:!!h&&q.job==='porter'&&/crate|shoulder|barrow|pail/.test(h.who.clip),old:as==='crone'||as==='elder'}
 }
 // Whoever is in front of you and has no business of their own with you.
 function near(){
  const q=g.walker,t=q&&!q.swim&&!q.lift&&!g.p.flight&&!g.p.soar&&g.townAt?.();if(!t)return null
  let best=null,score=1e9
  for(const b of g.towns.near(q.x,q.z,3.5)){
   const w=b.who;if(!w||b.still||w.role||w.down||w.fear>.3||w.q?.kind==='champ'||w.index<t.npc.length||abs(b.y-q.y)>1.2)continue
   const dx=b.x-q.x,dz=b.z-q.z,d=hypot(dx,dz),aim=(dx*sin(q.yaw)-dz*cos(q.yaw))/d;if(d<.48||d>3.4||aim<.9||d>1.2&&!w.guest&&!sells({who:w})&&behind(t,q,b,3,.8))continue
   // Somebody with a pot of stew comes before the queue for it.
   const s=d+(1-aim)*5-(aim>.93&&sells({who:w})?1.8:0);if(d>2.8&&s>=d)continue
   if(s<score){score=s;best={x:b.x,y:b.y,z:b.z,who:w,d}}
  }
  return best
 }
 const plays=b=>about(b).clip==='lute'
 // Whoever has something to eat for sale, as long as you have room for it.
 const sells=b=>{const o=about(b);if(!o.scene||g.p.hp>=100&&g.p.food>94)return null;const k=Object.keys(street).find(k=>street[k].scene===o.scene&&street[k].clip===o.clip);return k&&k}
 function deeds(t){
  const {p,w}=g,list=[],s=p.ship,hold=w.province?.holds?.find(h=>h.owner===p.id)||w.province?.holds?.[0],fish=(w.fishery?.hall||[]).find(f=>f.who===p.id)
  if(s?.victories>1)list.push('victor');if(hold)list.push('founder');if(fish?.g>1500)list.push('fisher');if(p.beat?.length>1)list.push('player');if(p.marbles?.length>1)list.push('marbles')
  if(p.echoes?.length>2)list.push('stones');if(g.quests?.kindnesses?.()>0)list.push('kind');if(p.gold>400)list.push('rich');else if(p.gold<2)list.push('poor')
  if(p.food<30)list.push('hungry');if(s&&!s.active&&s.hp>0&&s.port===t.port.id)list.push('ship');if(g.dogs?.heel?.())list.push('dog')
  return list
 }
 async function use(b=near()){
  if(!b||g.clock-last<1.1)return !!b
  last=g.clock;const q=g.walker,t=g.townAt(),o=about(b)
  if(o.clip==='lute'){send('inn',{op:'tip'});return true}
  const food=sells(b);if(food){seller=b;send('inn',{op:'bite',k:food});return true}
  const hour=hourOf(g.w.time),sky=weatherAt(g.w.time,q.x,q.z),was=met.get(b.who),luck=Math.random(),D=deeds(t)
  const c={...o,voice:voiceOf({...o,town:t.port.id},b.who.voice??0),town:t.port.id,year:yearLine(t.port.id,g.w),deeds:D,wet:g.clock-wet<40,steel:armedTool(g.p.tool),wanted:g.p.justice?.level>0,
   sky:sky.storm>.35?'storm':sky.rain>.3?'rain':fogAt(g.w.time,q.x,q.z).inside>.5?'fog':'',part:hour>1430||hour<-120?'night':hour<140?'dawn':hour>1190?'dusk':'day'}
  let line
  if(was&&g.clock-was.at<90&&!c.steel){line=greet({...c,town:'again',scene:'again',year:-1,job:'',sky:'',part:'day',deeds:[],old:false,wet:false},.4,told)}
  else line=greet(c,luck,told)
  met.set(b.who,{at:g.clock});told.add(line.text)
  return speak(b,line,o,c.voice,luck)
 }
 async function speak(b,line,o,voice,luck,rank=3){
  const {text}=line,by=called(o),secs=max(2.8,1.4+text.length/13),sour=['steel','wanted'].includes(line.heap)
  const key=b.who.key,stop=g.w.province?.justice?.stops?.[key]
  if(stop?.until>g.w.time&&stop.by!==g.p.id){note('Already speaking to somebody.');return true}
  if(key)send('justice',{op:'greet',key})
  // One of them nods, the next one waves. Nobody lets it go by.
  b.who.hail?.(secs,g.clock,{off:hypot(b.x-g.walker.x,b.z-g.walker.z),manner:mannerOf(o),smile:sour?0:o.job==='guard'?.25:.45+luck*.5,...sour?{gesture:'shrug'}:{}})
  const at={x:b.x,y:b.y+1.5,z:b.z}
  if(await g.sound?.say(text,{voice,at,rank,wait:2.5,group:'hello',by}))return true
  if(!g.sound?.words?.(text,{by,secs}))note(by+': '+text)
  return true
 }
 // What sort of crossing it was. Somebody on the pier has a remark to make about
 // it, once, to whoever steps off the boat.
 let trip=null,off=null,asked=0
 function update(){
  if(g.clock-asked<.4)return;asked=g.clock
  const s=g.p?.ship,q=g.walker
  if(s?.active){
   off=null;trip??={known:new Set(s.known||[]),rough:-999}
   if(!s.anchor&&weatherAt(g.w.time,s.x,s.z).storm>.5)trip.rough=g.clock
   return
  }
  const t=q&&!q.deck&&!q.swim&&!g.p.flight&&g.townAt?.()
  if(!t)return
  if(trip){const news=g.clock-trip.rough<150?'rough':trip.known.has(t.port.id)?'':'landed';off=news&&{news,town:t.port.id,until:g.clock+110};trip=null}
  if(!off||g.mode!=='play'||g.parley?.on)return
  if(off.town!==t.port.id||g.clock>off.until){off=null;return}
  if(g.p.justice?.level||armedTool(g.p.tool)||g.fight||g.clock-last<4||g.sound?.main?.on?.length)return
  for(const b of g.towns.near(q.x,q.z,5.2)){
   const w=b.who;if(!w?.hail||b.still||w.role||w.down||w.fear>.2||w.index<t.npc.length||abs(b.y-q.y)>1.2)continue
   const dx=b.x-q.x,dz=b.z-q.z,d=hypot(dx,dz);if(d>4.4||(dx*sin(q.yaw)-dz*cos(q.yaw))/d<.45||behind(t,q,b,3,.8))continue
   const o=about(b),voice=voiceOf({...o,town:t.port.id},w.voice??0);if(!voice.startsWith('folk-')||o.loaded||sells(b))continue
   const luck=Math.random(),line=greet({...o,old:false,voice,town:t.port.id,news:off.news},luck,told)
   if(line.heap!==off.news)continue
   off=null;last=g.clock;met.set(w,{at:g.clock});told.add(line.text);speak(b,line,o,voice,luck,2);return
  }
 }
 // Paid for. It goes into your hand, and they have a word to say about it.
 async function served(k){
  const o=street[k],b=seller,text=o.said[Math.floor(Math.random()*o.said.length)];g.bite={k,at:g.clock,for:k==='stew'?5.2:3.9}
  if(!b)return;const by=called(about(b));b.who.hail?.(3,g.clock,{off:hypot(b.x-g.walker.x,b.z-g.walker.z),manner:mannerOf(about(b)),smile:.8})
  if(!await g.sound?.say(text,{voice:'folk-'+((b.who.voice??0)+1),at:{x:b.x,y:b.y+1.5,z:b.z},rank:2,wait:1,by})&&!g.sound?.words?.(text,{by,secs:3}))note(by+': '+text)
 }
 return {...makePassingTalk(g,note),near,use,served,update,verb:b=>{const k=sells(b);return k?'Buy '+street[k].name+'  ·  '+street[k].n+(street[k].n>1?' crowns':' crown'):plays(b)?'Drop a crown in the bowl':'Greet  ·  '+called(about(b))},soaked:()=>{wet=g.clock}}
}
