import {armedTool} from '../shared/arms.js'
import {racers,pace,tips,rematch} from '../shared/youngsters.js'
import {companyAt} from '../shared/wayfarers.js'
import {outfit} from './wardrobe.js'
import {streetRandom} from '../shared/streets.js'
import {nextEcho} from '../shared/echoes.js'
import './youngsters.css'
const {hypot,sin,cos,max,min,ceil,round,atan2,PI}=Math
const voice={lad:0,cub:1,lass:2},short=f=>f<950?round(f/10)*10+' m':(f/1000).toFixed(1)+' km'
// What the children of a town have to do with you: they shout, they point at
// your sword, and the quickest of them wants a race.
export function makeYoungsters(g,{send,note,converse,resume}){
 let list=[],looked=-9,shout=0,race=null,greeted=new WeakMap(),drawn=false,talking=null
 const el=document.createElement('div');el.id='dash';el.hidden=true;el.innerHTML='<b></b><span></span><i><u></u><s></s></i>';document.body.append(el)
 const [big,line,rail]=el.children,[me,them]=rail.children
 const say=(kid,event,o={})=>g.sound?.bark('young',event,{id:voice[kid.h.q.as]??0,at:{x:kid.x,y:kid.y+1,z:kid.z},rank:1,...o})
 const champ=()=>list.find(k=>k.h.q.kind==='champ')
 const town=()=>g.walker&&g.townAt?.()?.port.id
 function at(){
  const q=g.walker;if(!q||q.swim||race||g.p.flight||g.p.justice?.level)return null
  const c=champ();if(!c)return null
  const w=c.world(),dx=w.x-q.x,dz=w.z-q.z,d=hypot(dx,dz)
  return d<2.5&&Math.abs(w.y-q.y)<1.4&&(d<.8||(dx*sin(q.yaw)-dz*cos(q.yaw))/d>.45)?c:null
 }
 const label=c=>racers[town()].name+'  ·  '+(g.p.marbles?.includes(town())?'Race again':'Wants a race')
 function talk(c){
  c.h.hail?.(3);talking=c.h
  const id=town(),r=racers[id],won=g.p.marbles?.includes(id),face=g.towns.throng.actor(c.h.who)
  const choices=[{say:won?'Again, then. End of the pier.':'You’re on. End of the pier.',extra:won?'':'For '+r.marble,run:1},{say:'Seen anything odd lately?',tip:1}]
  converse({id,name:c.name},{id:'young',face,talk:{name:r.name+', quickest in '+(g.townAt().port.name),title:r.name,tale:won?'For the honour of it':'A race for a marble',nodes:{first:{text:won?rematch:r.line,leave:'Not today',choices}}},
   pick:o=>{
    if(o.run){resume();begin(c);return true}
    const e=nextEcho(g.p,g.walker,9000)?.[1],text=e?tips[e.stand==='water'?'water':'stone']:tips.none
    if(e){const q=g.walker,a=(e.index*2.399)%(2*PI),x=e.sx+cos(a)*70,z=e.sz+sin(a)*70;g.lakePin={x,z,name:e.stand==='water'?'A lamp on the water, they say':'A rock with a light in it, they say',vague:true}}
    converse({id,name:c.name},{id:'young',face,talk:{name:r.name+', quickest in '+g.townAt().port.name,title:r.name,tale:'What the children know',nodes:{first:{text,tail:e?'Marked  ·  '+short(hypot(e.sx-g.walker.x,e.sz-g.walker.z))+' from here':'',leave:'Thank you',choices:[choices[0]]}}},pick:o=>{if(o.run){resume();begin(c);return true}}})
    return true
   }})
 }
 function begin(c){
  const {r}=c.h.q;if(!r)return note('The way to the pier is blocked')
  race={c,id:town(),phase:'ready',t:0,run:0,best:0,mine:0,beat:4,pace:pace(g.p.marbles?.length||0)}
  c.h.q.go={r,run:0,clip:'idle'};el.hidden=false;el.className='on';line.textContent=racers[race.id].name+'  ·  to the end of the pier'
  if(g.p.tool!=='hands')g.stowTool?.()
 }
 function over(why){
  const {c,id}=race,name=racers[id].name;c.h.q.go={...c.h.q.go,clip:why==='won'?'clap':why==='lost'?'cheer':'idle',until:g.w.time+13}
  if(why==='won'){send('marble',{op:'won'});say(c,'lose',{rank:3,delay:.3})}
  else if(why==='lost'){say(c,'win',{rank:3,delay:.2});g.places.say(name+' wins','',{kind:'To the end of the pier',note:'E  ·  Ask for another go',time:3.4,now:true})}
  else g.places.say(name+' has gone on without you',race.t>50?'You took your time about it. That counts as losing.':'That was not the way to the pier.',{kind:'To the end of the pier',note:'E  ·  Ask for another go',time:3.6,now:true})
  race=null;el.className='';setTimeout(()=>{if(!race)el.hidden=true},500)
 }
 // How far along the road to the pier somebody is.
 function along(r,x,z){
  let best=1e9,run=0;for(let i=1;i<r.points.length;i++){const [ax,az]=r.points[i-1],[bx,bz]=r.points[i],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,u=max(0,min(1,((x-ax)*dx+(z-az)*dz)/l)),d=hypot(ax+dx*u-x,az+dz*u-z);if(d<best){best=d;run=r.run[i-1]+(r.run[i]-r.run[i-1])*u}}
  return {run,off:best}
 }
 function step(dt){
  const {c}=race,go=c.h.q.go,q=g.walker,d=g.townAt(),r=go.r
  if(!q||!d||d.port.id!==race.id||q.swim)return over('left')
  race.t+=dt
  if(race.phase==='ready'){
   const n=ceil(3-race.t);if(n!==race.beat){race.beat=n;big.textContent=n>0?n:'Go!';el.classList.remove('beat');void el.offsetWidth;el.classList.add('beat');g.sound?.play(n>0?'bow':'bell-ship',.6);if(n===3)say(c,'ready',{rank:3})}
   go.ready=true
   if(race.t>=3){race.phase='run';race.t=0;go.clip='run';send('marble',{op:'start'})}
   return
  }
  const p=d.local(q.x,q.z),mine=along(r,p.x,p.z),gap=mine.run-race.run
  race.mine=max(race.mine,mine.off<9?mine.run:race.mine)
  // They look over their shoulder: well ahead they show off, just behind they dig in.
  const speed=race.pace*(gap<-9?.72:gap<-4?.9:gap>1?1.05:1)*min(1,.35+race.t*1.6)
  race.run=min(r.length,race.run+speed*dt);go.run=race.run
  if(race.t>.8)big.textContent=''
  const left=r.length-mine.run;line.textContent=gap>=0?'You lead by '+max(1,round(gap))+' m':racers[race.id].name+' leads by '+round(-gap)+' m'
  me.style.left=mine.run/r.length*100+'%';them.style.left=race.run/r.length*100+'%'
  if(left<2.6&&mine.off<4)return over('won')
  if(race.run>=r.length-.05)return over('lost')
  if(race.t>50||mine.off>28)over('left')
 }
 // The circus road runs miles from the town squares. The two children
 // who keep up with the last wagon are travelling with the company.
 let followers,nextShow=0
 function follow(){
  const time=g.w.time,hour=((time-180)%2400+2400)%2400,throng=g.towns?.throng
  if(!followers&&nextShow>g.clock)return
  const o=hour<1050&&throng&&companyAt('circus',g.w),eye=g.camera.position
  if(!o||hypot(eye.x-o.x,eye.z-o.z)>105){
   if(followers)for(const q of followers)q.leave()
   followers=null;nextShow=g.clock+.75
   return
  }
  followers??=['lad','lass'].map((as,i)=>throng.add({as,size:.71-i*.065,look:outfit(as,streetRandom(701+i))}))
  for(const [i,q] of followers.entries()){
   const wagon=o.part(-2.58-i*.2),s=sin(wagon.yaw),c=cos(wagon.yaw)
   const side=-1.36+.24*sin(time*1.6+i),x=wagon.x+side*c,z=wagon.z+side*s
   const stopped=!o.v,clip=stopped?sin(time*1.2+i)>.59?'clap':'gaze':o.v>1.6?'run':'walk'
   q.put(x,wagon.y+.036,z,stopped?atan2(x-o.x,z-o.z):-wagon.yaw,clip,stopped?time:o.phase/q.size)
  }
 }
 function update(dt){
  follow()
  // Whoever is being talked to looks at the person talking.
  if(talking){if(g.parley?.on&&talking.held)talking.held.left=1;else talking=null}
  const q=g.walker
  if(!q||!g.towns?.crowd){if(race)over('left');return}
  if(g.clock-looked>.35||!list.length&&g.clock-looked>1){
   looked=g.clock;const id=town();list=id?g.towns.crowd(id).filter(k=>voice[k.h.q.as]!==undefined).map(k=>({...k,name:id,world:()=>k.at()})):[]
   const cross=g.p.gear&&!g.p.gear.sheathed&&armedTool(g.p.tool)
   const near=list.map(k=>[hypot(k.x-q.x,k.z-q.z),k]).sort((a,b)=>a[0]-b[0])
   if(near.length&&!race&&g.mode==='play'){
    const [d,k]=near[0]
    if(cross&&!drawn&&d<9){drawn=true;say(k,'drawn',{rank:2,wait:.4})}
    if(!cross)drawn=false
    const c=champ()
    if(c&&hypot(c.x-q.x,c.z-q.z)<7&&!greeted.has(c.h)){greeted.set(c.h,1);say(c,'dare',{rank:2,wait:.8})}
    else if(g.clock>shout){
     const tag=near.find(([d,k])=>d<17&&k.h.q.kind==='tag');shout=g.clock+3+Math.random()*7
     if(tag)say(tag[1],'tag',{r:26})
     else if(d<4.5&&!greeted.has(k.h)){greeted.set(k.h,1);shout=g.clock+9;say(k,'greet',{rank:2})}
    }
   }
  }
  if(race&&g.mode==='play')step(dt)
 }
 function event(m){
  const r=racers[m.id];if(!r)return
  g.sound?.play('success',.8)
  if(m.again)return g.places.say('You win','',{kind:'To the end of the pier',note:m.gold?r.name+' pays up  ·  +1 crown':r.name+' wants another go',time:3,now:true})
  g.places.say(r.marble,m.rank?'From now on they call you '+m.rank+'.':'Warm from somebody’s pocket.',{kind:'You beat '+r.name,note:'Marbles  ·  '+m.n+' / 18  ·  +'+m.gold+' crowns',big:!!m.rank,time:m.rank?6:4,now:true})
 }
 const goal=()=>race&&g.pierEnd?.()&&{...g.pierEnd(),name:'The end of the pier'}
 return {at,label,talk,update,event,goal,held:()=>race?.phase==='ready',racing:()=>!!race}
}
