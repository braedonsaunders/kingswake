import {dogMood} from '../shared/keptAnimals.js'
import {canCut,cutting,rackSize,ration,penMood} from '../shared/winterStock.js'
import {frozenFields} from '../shared/season.js'
import {crowns} from '../shared/purse.js'
import {nestAt,nearNest,basket,roostPrice} from '../shared/campHens.js'
import {stockShip} from '../shared/stalls.js'
import {absent} from '../shared/citizens.js'
import {breeds,gate,isPen,nearGate,pairPrice,countIn,fitsPen,stockCount} from '../shared/pens.js'
import {keeperOf,greeting} from '../shared/yardTalk.js'
import {managed,sellers,within,counter,trading,bid} from '../shared/livestock.js'
import {landOf,manages} from '../shared/stores.js'
import {DAY} from '../shared/holds.js'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function makePenBook(g,{send,modal,resume,began}){
 const act=(op,b,more={})=>{send('livestock',{op,id:b.id,...more});resume()}
 function nest(b){
  const s=b.roost,t=g.w.time
  began()
  if(!s){
   modal('A pair of hens','<p>Build a lean-to by the fire. Two hens will forage here and lay twice a day. Leave them as long as you like.</p><button id="coop" class="action">Keep a pair · 2 wood and '+crowns(roostPrice)+'</button>','Camp')
   document.getElementById('coop').onclick=()=>act('hens',b)
   return
  }
  const {eggs,at}=basket(s,t)
  const until=Math.ceil((at+DAY/2-t)*24/DAY)
  modal('Camp hens','<p>'+eggs+' of 6 eggs. Each egg gives one food. '+(eggs===6?'The nest is full.':'They’ll lay again within '+until+(until===1?' hour.':' hours.'))+'</p>'+
   '<button class="action" id="eggs" '+(!eggs?'disabled':'')+'>Gather eggs</button>'+
   '<p>Grain doubles the next two clutches. The fire and lean-to keep them laying through the frost.</p><button class="secondary" id="scatter" '+(s.fed>t?'disabled>Grain scattered':'>Scatter one grain · '+g.p.goods.grain+' held')+'</button>','Camp')
  document.getElementById('eggs').onclick=()=>act('eggs',b)
  document.getElementById('scatter').onclick=()=>act('scatter',b)
 }
 function open(b){
  const v=g.w.province,options=[],c=breeds[b.kind],s=b.herd,n=s?.n||0,h=landOf(v,b)
  const title=c.name+' · '+n+' of '+c.max
  const diet=ration[b.kind],cold=frozenFields(g.w),stock=b.rack||0
  let text=c.produce+'. '
  if(n&&cold)text+=penMood(g.w,b)+'. '
  if(!n)text+='Buy a pair at a farm or harbour with '+c.many+'. The seller delivers them here.'
  else{
   const fed=s.fed>g.w.time
   text+=(cold?'':fed?'Fed. ':'Feed them to increase production. ')+(n===1?'Buy a mate to breed again. ':n<c.max?'Next birth in '+Math.max(1,Math.ceil((s.birth-g.w.time)/DAY*10)/10)+' days. ':'The pen is full. ')
   if(c.yield)text+='Produce goes to the town store twice a day. '
   if(!cold)text+='An animal keeper can feed them on pasture.'
   if(managed(v,g.p,b)){
    if(!cold)options.push(['Add feed for one day',()=>act('feed',b),s.fed>g.w.time+DAY/2])
    options.push(['Take meat…',()=>{
     modal('Take meat?', '<p>This removes one '+c.one+' and adds '+c.meat+' food to the store in '+escape(h.name)+'.</p><button class="secondary" id="keepHerd">Cancel</button> <button class="action" id="takeMeat">Take meat</button>','Livestock')
     document.getElementById('keepHerd').onclick=()=>open(b)
     document.getElementById('takeMeat').onclick=()=>act('meat',b,{count:n})
    }])
   }
  }
  text+='</p><p><b>Winter rack · '+stock/2+' days</b><br>'+diet.need+'. '
  if(diet.lee&&b.lee)text+='Wall in place. '
  if(diet.hay)text+='Cut hay once a day in summer or use grain. '
  text+=c.yield?'Empty racks cost produce, never lives.':'Hungry pigs slow down but stay safe.'
  if(managed(v,g.p,b)){
   const top=stock>=rackSize
   if(diet.hay&&cutting(g.w))options.push([top?'Rack full':canCut(g.w,b)?'Cut and stack hay · up to 20 days':'Hay cut today',()=>act('cut',b),!canCut(g.w,b)])
   if(diet.lee&&!b.lee)options.push(['Build lee wall · 3 wood',()=>act('lee',b)])
   if(!top)options.push([(diet.key==='food'?'Make mash · 1 food':'Store 1 grain')+' for '+Math.min(4,(rackSize-stock)/2)+' days',()=>act('rack',b,{stock})])
  }
  if(managed(v,g.p,b)&&(!g.p.flock||fitsPen(g.p.flock,b))){
   const f=g.p.flock
   if(f){
    const here=countIn(f,b),all=f.heads.length
    text+=' '+here+' of '+stockCount(f)+' within nine metres of the gate.'
    if(n+all>c.max)text+=' They all need room.'
    options.unshift([b.kind==='sheepfold'?'Fold the flock':'Bring them in',()=>act('fold',b,{count:n}),here!==all||n+all>c.max])
   }else if(n){
    text+=' Stand behind to drive them, or lead with grain. A dog at heel covers the flank.'
    options.unshift(['Drive '+n+' out on foot',()=>act('drive',b,{count:n})])
   }
  }
  began()
  modal(title,'<p>'+text+'</p>'+options.map(([label,,off],i)=>'<p><button class="secondary" data-pen="'+i+'" '+(off?'disabled':'')+'>'+label+'</button></p>').join(''),'Livestock')
  for(const el of document.querySelectorAll('[data-pen]'))el.onclick=options[el.dataset.pen][1]
 }
 function speak(person,line){
  const el=document.querySelector('#dialog .keeper-line')
  el.textContent='“'+line+'”';el.dataset.line=line
  g.sound.read(document.getElementById('dialog'),'.keeper-line',null,null,person.name)
 }
 function trade(at){
  if(absent(g.w,at.id+'.keeper'))return
  const v=g.w.province,c=breeds[at.kind],person=keeperOf(at),price=pairPrice(at.kind,at.id)
  const pens=v.builds.filter(b=>b.kind===at.kind&&managed(v,g.p,b))
  const room=pens.some(b=>!(b.herd?.n>=2))
  const owned=pens.reduce((n,b)=>n+(b.herd?.n||0),0)
  const items=pens.map(b=>{
   const have=b.herd?.n||0,n=2-have
   return {id:b.id,name:landOf(v,b).name+' #'+b.id,art:'/art/plans/'+at.kind+'.webp',have,want:1,
    price:n>0?Math.ceil(n*price/2):undefined,disabled:n<=0?'Pair settled':'',sell:have?bid(at):undefined,
    actions:{buy:'Buy '+n},grade:c.name+' · '+have+' of '+c.max,text:'Delivery and collection at your pen are included.'}
  })
  const order=(op,i)=>send('livestock',{op,id:i.id,keeper:person.name,count:i.have,from:at.id})
  const line=greeting(person,g.p,g.w.time)
  const note=crowns(price)+' a pair · '+owned+' owned.'+(pens.length?room?'':' A pair needs an empty pen. A single animal can take a mate.':' Build a '+c.name.toLowerCase()+' in your town for delivery.')
  const reply=text=>g.sound.say(text,{voice:person.name,by:person.name,rank:3,subtitle:false})
  const spec={title:c.many,keeper:person.name,line,purse:g.p.gold,note,sections:[{name:'Pens',items}],on:{buy:i=>order('buy',i),sell:i=>order('sell',i)}}
  if(!room)spec.controls=[{label:'Can you deliver a pair?',key:'Y',run(){spec.line=person.lines.room;reply(spec.line)}}]
  if(!g.p.flock||fitsPen(g.p.flock,at)){
   const f=g.p.flock,n=f?.heads.length,here=f&&countIn(f,at)
   const label=f?'Sell all · '+here+' of '+n+' here · '+crowns(n*bid(at)):'Take two on foot · '+crowns(price)
   spec.note=f?'Bring every animal within nine metres of the gate to sell.':'Walk a pair home yourself, even without a pen. Push from behind or lead with grain.'
   spec.controls??=[]
   spec.controls.unshift({key:'L3',code:'KeyH',label,disabled:f?here!==n:g.p.gold<price,
    run:()=>act(f?'deliver':'trail',at,{from:at.id,keeper:person.name,count:n})})
  }
  g.counter.open(spec)
  reply(line)
 }
 function event(m){
  const person=keeperOf({id:m.from,kind:m.kind})
  began()
  modal(person.name,'<p class="keeper-line"></p><p>'+escape(m.text)+'</p><button class="action" id="leaveYard">Thank you</button>','Livestock')
  document.getElementById('leaveYard').onclick=resume
  speak(person,person.lines[m.op])
 }
 function carry(q){
  const p=g.p,s=p.ship
  if(p.mate||p.shipless||q.swim||q.row||q.deck||q.ride||!stockShip(s)||(!p.flock&&!s.stalls))return
  const gway=g.dock()
  if(!gway?.foot||Math.abs(q.y-gway.foot.y)>1.5||Math.hypot(q.x-gway.foot.x,q.z-gway.foot.z)>3.4)return
  if(s.stalls?.moving)return {text:'Animals on the plank',go:()=>{}}
  if(s.stalls&&p.flock)return
  const d=p.companion,help=d&&!d.wait&&!d.hurt&&Math.hypot(d.x-gway.foot.x,d.z-gway.foot.z)<12
  const op=s.stalls?'unload':'load'
  const text=s.stalls?'Lead '+stockCount(s.stalls)+' ashore':'Load '+stockCount(p.flock)+'  ·  '+(help?'Dog':p.flock.feed>g.w.time?'Grain':'One grain')
  return {text,go:()=>send('livestock',{op,uid:s.uid,rev:s.rev})}
 }
 function dog(d,name,dig,act){
  const fed=d.supper>g.w.time
  const bed=d.byFire?'Curled up in the warmth.':d.warm>g.w.time?'Warm enough for the trail.':'Let the dog wait beside a fire or inside a stove hut to warm up.'
  began()
  modal(name,'<p>'+dogMood(g.w,d)+' · '+(fed?'Fed for the trail. ':'A meal brings back the spring in those paws. ')+bed+'</p>'+
   '<button class="action" data-dog="pet">Pet '+name+'</button>'+
   (fed?'':'<button class="secondary" data-dog="supper">Share a meal · 1 food</button>')+
   '<button class="secondary" data-dog="whistle">'+(d.wait?'Come to heel':'Wait here')+'</button>'+
   (dig?'<button class="secondary" data-dog="dig">Dig here</button>':''),'Winter care')
  for(const el of document.querySelectorAll('[data-dog]'))el.onclick=()=>{resume();act(el.dataset.dog)}
 }
 return {event,carry,dog,near(q,add){
  const f=g.p.flock
  if(f&&!q.swim&&!q.row&&!q.ride){
   for(const h of f.heads)if(Math.hypot(h.x-q.x,h.z-q.z)<4.1&&Math.abs(q.y-h.y)<2){
    const label=f.feed>g.w.time?'Stop leading':'Lead with one grain'
    add(2.65,h,{focus:true,text:stockCount(f)+'  ·  '+label,go:()=>send('livestock',{op:'grain',head:h.id})})
   }
  }
  for(const b of sellers(g.shore,q))if(isPen(b)&&within(q,b)&&!q.ride&&!absent(g.w,b.id+'.keeper')){
   const person=keeperOf(b)
   const at=counter(b),dx=at.x-q.x,dz=at.z-q.z,r=Math.hypot(dx,dz)
   if(r>.65&&(dx*Math.sin(q.yaw)-dz*Math.cos(q.yaw))<.91*r)continue
   if(trading(g.w.time))add(3,at,{focus:true,text:'Talk to '+person.name+' · '+breeds[b.kind].many,go:()=>trade(b)})
   else add(2,at,{focus:true,text:'Read the sign',go:()=>{began();modal(person.name,'<p>Home for the night. Back at 6 am.</p>','Livestock')}})
  }
  for(const b of g.w.province.builds){
   if(nearNest(b,q)&&manages(landOf(g.w.province,b),g.p)){
    const text=b.roost?'Camp hens · '+basket(b.roost,g.w.time).eggs+' eggs':'Keep hens by the fire'
    add(b.roost?3:1.1,nestAt(b),{focus:true,text,go:()=>nest(b)})
   }
   if(!b.done||!isPen(b)||!nearGate(q,b))continue
   const c=breeds[b.kind]
   const mood=b.herd&&penMood(g.w,b)
   add(3,gate(b),{ahead:true,text:c.name+' · '+(b.herd?.n||0)+' of '+c.max+(mood?' · '+mood:''),go:()=>open(b)})
  }
 }}
}
