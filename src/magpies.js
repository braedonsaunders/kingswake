import {crowns} from '../shared/purse.js'
import {shipless} from '../shared/start.js'
import {flightAt,stolen,stolenById,flights} from '../shared/magpies.js'
import {shores} from '../shared/harbors.js'
const {hypot,ceil,min}=Math
// The thieves' fleet, as far as anybody on this side of the water knows about it.
export function makeMagpies(g,{note}){
 const speak=text=>g.sound?.say(text,{rank:3,wait:5,subtitle:false})
 let told=-1,seen=-1,looked=-9
 const time=()=>g.w.time,town=id=>shores[id]?.name||id
 // Where they are, or null: gone home, or settled with.
 function now(){
  if(!g.w||!g.shore?.ports)return null
  const q=flightAt(g.shore,time());if(!q.on||g.w.fleet?.pies===q.k)return null
  const fat=g.w.fleet?.enemies?.find(e=>e.fat&&e.hp>0);return fat?{...q,x:fat.x,z:fat.z,live:true}:q
 }
 const settled=()=>flightAt(g.shore,time())
 // Not on somebody's first morning.
 const known=()=>g.p&&!shipless(g.p)&&((g.p.ship?.total||0)>1500||g.p.hauled?.length>0)
 const owed=()=>(g.p.hauled||[]).filter(k=>!g.p.returned?.includes(k)).map(k=>stolenById[k])
 function update(){
  if(!g.w||!g.p||g.clock-looked<.8)return
  looked=g.clock
  const q=now()
  if(g.lakePin?.magpie){if(q)Object.assign(g.lakePin,{x:q.x,z:q.z});else g.lakePin=null}
  if(!q||!known()||g.p.flight||g.p.race)return
  const me=g.walker||(g.mode==='nav'?g.p.ship:null);if(!me)return
  if(told!==q.k&&g.clock>25){told=q.k;note('The Magpies are out  ·  '+town(q.from)+' to '+town(q.to))}
  if(seen!==q.k&&q.live&&g.mode==='nav'&&hypot(q.x-me.x,q.z-me.z)<1050){
   seen=q.k;g.places.say('The Magpies','Black and white sails. One of them is sitting very low in the water.',{kind:'Thieves',note:'Everything she carries belongs to somebody',time:5});g.sound?.bark('topman','magpie',{rank:3,delay:.4})
  }
 }
 function event(m){
  const q=stolenById[m.id]
  if(m.op==='sank'){g.places.say('Gone to the bottom','Whatever it was, somebody will want it. The Magpies will only steal another.',{kind:'The Magpie',note:'Salvage on the water',time:5});g.sound?.bark('bosun','pieSank',{rank:2,delay:1.4});return}
  if(m.op==='took'){
   if(!q)return g.places.say('The hold of the Magpie','Nothing in it that you have not carried home once already. The crowns will do.',{kind:'Taken whole',note:'+'+crowns(m.gold),time:5,now:true})
   g.places.say(q.name,q.text,{big:true,kind:'In the hold of the Magpie',note:'Belongs in '+town(q.port)+'  ·  '+m.n+' / '+stolen.length+'  ·  +'+crowns(m.gold),time:9,now:true});speak(q.text);if(m.n===1)setTimeout(()=>note('Black and white sails  ·  Yours to fly, from any shipyard'),9500);return
  }
  if(!q)return
  g.places.say(m.rank||q.name,q.thanks+(m.rank?' That was the last of it. There is not a town on the lake that does not know your step.':''),{big:true,kind:'Back where it belongs',note:'+'+crowns(m.gold)+'  ·  '+m.n+' / '+stolen.length+' brought home',time:m.rank?12:10});g.sound?.play('success',.8);speak(q.thanks)
 }
 // One line for the quest journal.
 function errand(){
  if(!known())return null
  const q=now(),f=settled(),hold=owed(),me=g.walker||g.p.ship,[from,to]=flights[(f.k+1)%flights.length]
  // Somebody is waiting for what is already aboard.
  const home=hold.map(o=>({o,p:g.shore.ports.find(p=>p.id===o.port)})).filter(h=>h.p).map(h=>({...h,d:hypot(h.p.x-me.x,h.p.z-me.z)})).sort((a,b)=>a.d-b.d)[0]
  return {id:'~pies',kind:'Expedition',tag:'Thieves',title:'The Magpies',pin:home?{x:home.p.x,z:home.p.z,name:town(home.o.port)}:q?{x:q.x,z:q.z,name:'The Magpies',magpie:true}:null,range:home?home.d:q?hypot(q.x-me.x,q.z-me.z):Infinity,
   text:home?'Take '+home.o.name.replace(/^The /,'the ')+' home to '+town(home.o.port)+'.':q?'A fat ship and her escorts, from '+town(q.from)+' to '+town(q.to)+'. Take her whole, and see what is in the hold.':f.laid?'Their ships are frozen in. They sail again when the ice is gone.':'They put to sea again in about '+min(25,ceil(f.next/60))+' minutes, from '+town(from)+' to '+town(to)+'.',
   more:(hold.length>1?'Also aboard: '+hold.filter(o=>o!==home?.o).map(o=>o.name+', for '+town(o.port)).join('; ')+'. ':'')+'They keep to the lanes and to a timetable. Shoot away her rigging, or thin out her crew, and she will strike. Sink her, and it all goes to the bottom.'}
 }
 return {update,event,now,errand,owed}
}
