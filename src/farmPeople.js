import {family,jobs,jobOf,nextDoor,supper,knocks,indoors,hayBed,farmVoice} from '../shared/farmFolk.js'
import {seeded} from '../shared/rules.js'
import {DAY} from '../shared/quayRooms.js'
import {isNight} from '../shared/talk.js'
import {small} from '../shared/kids.js'
import {nearbyGround} from '../shared/lakeside.js'
import {outfit} from './wardrobe.js'
import {makeHens} from './farmHens.js'
// Four people and what they do all day. He splits wood and brings in hay, she
// has the washing, the well and the garden, the child has the hens, and there is
// one in the chair on the gallery who has seen all of it before.
const {sin,cos,atan2,hypot,min,max,floor,abs,PI,exp}=Math,wrap=a=>atan2(sin(a),cos(a))
// Places in the yard. at and to: where they stand and what they face. by: the way there.
const B=(x,z)=>({barn:[x,z]}),W=(x,z)=>({well:[x,z]}),rounds={
 man:[
  {at:[-5.15,2.3],to:[-6.4,2.2],clip:'chop',prop:'axe',secs:26,by:[B(0,3.4),B(0,7.6),[4.6,1.3],[-2,.6]]},
  {at:[15.5,3.9],to:[17.6,2.5],clip:'lift',prop:null,secs:4.6,by:[[-2,.6],[4.6,1.3]]},
  {at:B(.4,-.2),to:B(-3,-.8),clip:'lift',prop:'hay',walk:'crate',secs:2.4,by:[B(0,7.6),B(0,3.4)]},
  {at:B(-1.2,1.2),to:B(-3,1.9),clip:'sweep',prop:'broom',secs:22,by:[]}
 ],
 wife:[
  {at:[-18.45,-.4],to:[-19.7,-.4],clip:'peg',secs:27,walk:'pail',prop:'handbasket',by:[[-2.6,2],[-6.9,.5]]},
  {at:[-18.45,2.6],to:[-19.7,2.6],clip:'peg',secs:18,by:[]},
  {at:W(1.2,.66),to:W(1.18,0),clip:'draw',secs:16,by:[[-17.6,.5],[-6.9,.5],[-1.2,1.3],W(1.7,-1.5),W(1.9,.5)]},
  {at:[-12.1,17.6],to:[-14,17.6],clip:'tend',walk:'pail',prop:'bucket',secs:19,by:[W(1.9,1.4),[-1.6,6],[-4.4,15.6]]},
  {at:[-4.5,-11.1],to:[-4.5,-13],clip:'stir',secs:17,by:[[-4.4,15.6],[-2.6,5],[-2.3,-2]]}
 ],
 kid:[
  {at:[-9.6,-4.8],to:[-13,-6.4],clip:'sow',prop:'seed',secs:17,by:[[-1.6,6],[-2.2,1]]},
  {at:[-8.4,-7.4],to:[-13,-6.4],clip:'gaze',secs:7,walk:'run',by:[[-4.6,-3.4]]},
  {at:[-2.4,25.4],to:[-2.4,40],clip:'gaze',secs:15,walk:'run',by:[[-2.2,1],[-1.6,6],[-1.8,16]]}
 ]
}
const title={man:'Farmer',wife:'The farmer’s wife',elder:'Watching the road',kid:'In charge of the hens'}
export function makeFarmFolk(root,chart,g,throng,h,others){
 const land=chart.source||chart
 const f=family(h),r=seeded(h.seed%99991+5),tone=[0,0,1,0,2,1,3][h.seed%7],people=[]
 const at=p=>{const k=p.barn?'barn':p.well&&'well';if(k){const b=h.parts[k],[x,z]=p[k];return {x:b.x+h.c*x+h.s*z,z:b.z-h.s*x+h.c*z}}return h.at(h.m*p[0],p[1])}
 const house=(x,z)=>{const o=h.parts.house;return {x:o.x+h.c*x+h.s*z,z:o.z-h.s*x+h.c*z,y:o.y}}
 const door=house(0,4),step=house(0,6.9)
 const kinds={man:['docker','smith','rover','sailor'][h.seed%4],wife:['goodwife','maid','goodwife'][h.seed%3],elder:f.granny?'crone':'elder',kid:f.girl?'lass':h.seed&64?'lad':'cub'}
 for(const id of ['man','wife','elder','kid']){
  const as=kinds[id],look={...outfit(as,r),skin:tone},hat=id==='man'?{name:'straw',tint:null,lean:.03}:undefined
  const who=throng.add({as,look,size:id==='kid'?small(as)*(.95+r()*.1):id==='wife'?.96+r()*.04:.98+r()*.05,...(hat?{hat}:{})})
  const n=rounds[id]?floor(r()*rounds[id].length):0,q={id,who,name:id==='man'?f.man:id==='wife'?f.wife:id==='kid'?f.kid:f.elder,n,st:'do',till:4+r()*14,road:[],x:0,z:0,y:0,a:0,run:0,seen:false,women:id==='wife'||f.granny&&id==='elder'||f.girl&&id==='kid',voice:(h.seed>>3)%6,line:0,inside:false,wave:0}
  if(id==='elder'){const s=house(2.2,4.0);Object.assign(q,{x:s.x,z:s.z,y:s.y-.02,a:h.a+PI+.3,seat:true})}else{const p=at(rounds[id][n].at),to=at(rounds[id][n].to);Object.assign(q,{x:p.x,z:p.z,a:atan2(p.x-to.x,p.z-to.z)});q.y=land.height(q.x,q.z)}
  people.push(q)
 }
 const hens=makeHens(root,land,g,h);for(let i=0;i<7;i++)hens.add(-13+3.4*sin(i*2.3+h.look),-6+2.4*cos(i*2.9))
 const floorAt=q=>nearbyGround(chart,{x:q.x,y:q.y+.35,z:q.z},q.x,q.z,g.w.province)
 // --- the farm's own business ----------------------------------------------------
 const today=()=>floor(g.w.time/DAY),state=()=>{const s=g.w.province.farms?.[h.id];return s?.d===today()?s:null},busy=()=>g.p.farm?.id===h.id
 const kind=()=>state()?.kind||jobOf(land,h,today()),giver=()=>kind()==='sheaves'?'man':'wife'
 const open=()=>!isNight(g.w.time)&&!state()?.over&&!busy()
 // Five who got out, on the field side of the yard and as far from each other as they could.
 function loose(){
  const s=state();if(s?.kind!=='hens'||s.over||!busy()&&!s.crew.length){if(hens.wild().length)for(const q of hens.wild())hens.take(q.k);return}
  for(let k=0;k<jobs.hens.need;k++){const q=hens.find(k),got=s.gone.includes(k);if(got&&q){hens.take(k);hens.add(-12.4+k*.7,-6.8+.4*k)}else if(!got&&!q){const a=(k-2)*.62+.3*sin(h.seed+k),d=27+7*((h.seed>>k)%3);hens.add(d*sin(a),-9-d*cos(a)*.86,k)}}
 }
 // --- every frame -----------------------------------------------------------------
 const leg=(q,to)=>{q.road=[...to]},go=(q,k)=>{q.n=k;const s=rounds[q.id][k];leg(q,[...s.by.map(at),at(s.at)]);q.st='go'}
 function update(dt,t,camera,d){
  loose();hens.update(dt,t,d)
  const e=g.walker,time=g.w.time,rain=(g.weather?.rain||0)>.42,shut=indoors(time)||rain
  for(const q of people){
   const late=q.id==='elder'?130:q.id==='kid'?-60:0,home=rain&&q.id!=='elder'||indoors(time,late)
   if(d>118||home&&q.inside){q.who.hide();q.seen=false;if(home)q.inside=true;continue}
   if(q.seat){if(home){q.inside=true;q.who.hide();q.seen=false;continue}q.inside=false;let a=h.a+PI+.3;q.who.put(q.x,q.y,q.z,a,'sit',t);q.a=a;q.seen=true;continue}
   if(home&&d>70){q.inside=true;continue}
   // In at the door for the night, and out of it again.
   if(home&&!q.going){q.going=true;leg(q,[...(q.id==='wife'?[at([-6.4,1])]:[]),at([-2.6,2]),at([-3.6,15.4]),step,door]);q.st='go'}
   if(!home&&(q.inside||q.going)){if(q.inside){q.x=door.x;q.z=door.z;q.y=door.y;q.seen=false}q.inside=q.going=false;const s=rounds[q.id][q.n];leg(q,[...(q.seen?[]:[step]),at([-3.6,15.4]),at([-2.6,2]),at(s.at)]);q.st='go'}
   const s=rounds[q.id][q.n],talk=g.talking===h.id+'.'+q.id&&g.parley?.busy,near=e&&!e.deck&&!g.p.flight?hypot(e.x-q.x,e.z-q.z):99
   let clip=s.clip,prop=s.prop??null,face=null
   if(q.st==='do'){
    const to=at(s.to);face=atan2(q.x-to.x,q.z-to.z);if(q.id==='man'&&s.prop==='hay')prop=null;if(s.walk==='pail')prop=null
    q.till-=dt;if(q.till<0&&near>3.2)go(q,(q.n+1)%rounds[q.id].length)
    // Whoever comes up the road is waved at. It is a long road.
    if(q.id==='kid'&&q.n===2&&e){const v=h.s*(e.x-h.x)+h.c*(e.z-h.z);if(near<46&&near>3.4&&v>22&&q.wave<5){q.wave+=dt;clip='wave';face=atan2(q.x-e.x,q.z-e.z)}}else if(q.id==='kid')q.wave=0
   }else{
    const to=q.road[0],dx=to?to.x-q.x:0,dz=to?to.z-q.z:0,l=hypot(dx,dz),fast=s.walk==='run'&&!q.going,pace=fast?2.7:1.12
    clip=fast?'run':s.walk||'walk';prop=s.walk==='crate'||s.walk==='pail'?s.prop:null
    // Somebody in the way is waited for, and then gone round.
    const block=near<1.15&&e&&(e.x-q.x)*-sin(q.a)+(e.z-q.z)*-cos(q.a)>.25;q.wait=block?(q.wait||0)+dt:0
    if(!to||l<.12){q.road.shift();if(!q.road.length){if(q.going){q.inside=true;q.who.hide();q.seen=false;continue}q.st='do';q.till=s.secs*(.8+.4*r())}}
    else if(block&&q.wait<2.5){clip='idle';prop=clip==='crate'?prop:null}
    else{face=atan2(-dx,-dz);const go=min(l,pace*dt*(abs(wrap(face-q.a))>1?.35:1));q.x+=dx/l*go;q.z+=dz/l*go;q.run+=go}
   }
   if(talk||near<2.6&&q.near){clip='idle';prop=null;face=e?atan2(q.x-e.x,q.z-e.z):face}
   if(face!==null)q.a+=q.seen?wrap(face-q.a)*(1-exp(-dt*7)):wrap(face-q.a)
   const ground=floorAt(q);q.y=q.seen?q.y+(ground-q.y)*(1-exp(-dt*11)):ground
   q.who.put(q.x,q.y,q.z,q.a,clip,['walk','run','crate','pail'].includes(clip)?q.run:t,prop);q.seen=true
  }
 }
 // --- for whoever has walked up ------------------------------------------------------
 function near(){
  const e=g.walker;if(!e||e.swim||e.deck||g.p.flight)return null
  let best=null,least=3
  for(const q of people){q.near=false;if(!q.seen)continue;const dx=q.x-e.x,dz=q.z-e.z,l=hypot(dx,dz),k=(dx*sin(e.yaw)-dz*cos(e.yaw))/(l||1);if(l>3||abs(q.y-e.y)>1.6||l>.9&&k<.8||l>=least)continue;least=l;best=q}
  if(!best)return null
  best.near=true;const ask=best.id===giver()&&open()
  return {v:1.05,x:best.x,z:best.z,text:best.name+'  ·  '+(ask?'<em class="tale">Could use a hand</em>':title[best.id]),go:()=>speak(best)}
 }
 const voiceOf=id=>farmVoice(id,f)
 const word=(q,line)=>g.sound?.words(line,{voice:voiceOf(q.id),at:{x:q.x,y:q.y+(q.id==='kid'?1:1.4),z:q.z},by:/^“/.test(line)?q.name:'',secs:1.8+line.length/15})
 function speak(q){
  const says=f.says[q.id],actor=throng.actor(q.who)
  if(q.id==='elder'||q.id==='kid'||!actor){word(q,says[q.line++%says.length]);return}
  const s=state(),mine=busy(),night=isNight(g.w.time),job=jobs[kind()],give=q.id===giver(),done=s?.over&&s.crew.includes(g.p.id)
  const other=others(h),back={say:'I see.',to:'first'}
  const choices=[
   ...(give&&open()?[{say:'Could you use a hand?',to:'job'}]:[]),
   {say:q.id==='man'?'Is that so?':'And then?',to:'more'},
   ...(q.id==='wife'?[{say:'Something smells good.',eat:true}]:[]),
   {say:'What was here before?',to:'before'},
   ...(other?[{say:'Whose is the next farm?',to:'next'}]:[]),
   ...(q.id==='man'?[{say:'Could I sleep in the barn?',to:'barn'}]:[])]
  const neighbour=other&&family(other)
  const first=mine&&give?{text:'“'+['Five','Four','Three','Two','One'][s?.n||0]+' more,” '+(q.id==='man'?'he':'she')+' says. “I am not counting. I am only saying.”',leave:'On my way',choices:choices.slice(0,3)}:
   done&&give?{text:job.done[(h.seed+today())%job.done.length].replace(/ (Then take this, and do not argue, she is watching from the window|She gives you what is in her apron)\./,m=>/apron/.test(m)?'':' You have done enough.'),leave:'Goodbye',choices}:{text:says[0],leave:'Good day',choices}
  const nodes={first,more:{text:says[1],choices:[back]},before:{text:q.id==='man'?f.before:f.hers,choices:[back]},
   job:{text:job.ask[(h.seed+today())%job.ask.length],choices:[{say:'Show me.',help:true},{say:'Not today.',to:'first'}]},
   barn:{text:night?'“On the left as you go in. There is a cat in it. You will have to arrange that between you.”':'“When it is dark, and welcome. On the left as you go in. There is a cat who thinks that it is hers.”',choices:[{say:'Thank you.',to:'first'}]},
   next:{text:neighbour?'“That is '+neighbour.man+'. '+nextDoor(h,other)+'. '+f.gossip+'”':'',choices:[back]}}
  g.converse({id:h.id,name:f.name},{id:q.id,face:actor,leave(){},pick:c=>{
   if(c.help){g.resume();g.report('farm',{op:'help'});return true}
   if(c.eat){g.resume();g.report('farm',{op:'eat'});return true}
   return false
  },talk:{name:q.name+', '+title[q.id].toLowerCase(),title:f.name,voice:voiceOf(q.id),nodes}})
 }
 // The house at night, and the heap of hay on the left as you go in.
 let knocked=-9,turn=0
 function things(){
  const e=g.walker;if(!e||e.swim||e.deck)return null
  const b=hayBed(h),dark=isNight(g.w.time);if(dark&&hypot(b.x-e.x,b.z-e.z)<2.6)return {v:1.1,x:b.x,z:b.z,text:'Lie down in the hay',go:()=>g.report('farm',{op:'bed'})}
  const o=house(0,3.4);if(people[0].inside&&hypot(o.x-e.x,o.z-e.z)<1.7&&(o.x-e.x)*sin(e.yaw)-(o.z-e.z)*cos(e.yaw)>.2)return {v:.9,x:o.x,z:o.z,text:'Knock',go(){if(g.clock-knocked<2.6)return;knocked=g.clock;g.sound?.emit('knock',{at:{...o,y:o.y+1.3}});setTimeout(()=>g.sound?.words(isNight(g.w.time)?knocks[turn++%knocks.length]:'“We are at the table,” says somebody. “Come back when it has stopped raining.”',{secs:5}),1300)}}
  return null
 }
 const bodies=(x,z,r,out)=>{for(const q of people)if(q.seen&&abs(q.x-x)<r&&abs(q.z-z)<r)out.push({x:q.x,y:q.y,z:q.z,r:.28,who:q})}
 return {f,people,hens,state,busy,kind,update,near,things,bodies,meal:()=>supper[(h.seed+today())%supper.length],dispose(){for(const q of people)q.who.leave();hens.dispose()}}
}
