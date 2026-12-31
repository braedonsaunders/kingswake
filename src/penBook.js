import {absent} from '../shared/citizens.js'
import {breeds,gate,isPen,nearGate,pairPrice} from '../shared/pens.js'
import {keeperOf,greeting} from '../shared/yardTalk.js'
import {managed,sellers,within,counter,trading,bid} from '../shared/livestock.js'
import {holdAt} from '../shared/stores.js'
import {DAY} from '../shared/holds.js'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function makePenBook(g,{send,modal,resume,began}){
 const act=(op,b,more={})=>{send('livestock',{op,id:b.id,...more});resume()}
 function open(b){
  const v=g.w.province,options=[],c=breeds[b.kind],s=b.herd,n=s?.n||0,h=holdAt(v,b.x,b.z)
  const title=c.name+' · '+n+' of '+c.max
  let text=c.produce+'. '
  if(!n)text+='Buy a pair at a farm or harbour with '+c.many+'. The seller delivers them here.'
  else{
   const fed=s.fed>g.w.time
   text+=(fed?'Fed. ':'Feed them to increase production. ')+(n===1?'Buy a mate to breed again. ':n<c.max?'Next birth in '+Math.max(1,Math.ceil((s.birth-g.w.time)/DAY*10)/10)+' days. ':'The pen is full. ')
   if(c.yield)text+='Produce goes to the town store twice a day. '
   text+='Assign an animal keeper in the town book for regular feeding.'
   if(managed(v,g.p,b)){
    options.push(['Add feed for one day',()=>act('feed',b),s.fed>g.w.time+DAY/2])
    options.push(['Take meat…',()=>{
     modal('Take meat?', '<p>This removes one '+c.one+' and adds '+c.meat+' food to the store in '+escape(h.name)+'.</p><button class="secondary" id="keepHerd">Cancel</button> <button class="action" id="takeMeat">Take meat</button>','Livestock')
     document.getElementById('keepHerd').onclick=()=>open(b)
     document.getElementById('takeMeat').onclick=()=>act('meat',b,{count:n})
    }])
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
  const rows=pens.map((b,i)=>{
   const count=b.herd?.n||0,n=2-count,cost=Math.ceil(n*price/2)
   return '<p><b>'+escape(holdAt(v,b.x,b.z).name)+' · '+c.name+' #'+b.id+'</b> · '+count+' of '+c.max+'</p>'+
    (n>0?'<button class="action" data-buy="'+i+'">Buy '+n+' · '+cost+' crowns</button> ':'')+
    (count?'<button class="secondary" data-sell="'+i+'">Sell 1 · '+bid(at)+' crowns</button>':'')
  })
  began()
  modal(person.name,'<p class="keeper-line" style="font:italic 21px Georgia"></p>'+
   '<div style="display:flex;align-items:center;gap:18px"><img style="width:42%;border-radius:5px" src="/art/plans/'+at.kind+'.webp" alt="'+c.many+'"><div><b style="font-size:22px;text-transform:capitalize">'+c.many+'</b> · '+owned+' owned<br>'+price+' crowns a pair<br>Purse · '+g.p.gold+' crowns</div></div>'+
   (rows.length?'<p>Delivery and collection at your pen are included.</p>'+rows.join(''):'<p>Build a '+c.name.toLowerCase()+' in your town for delivery.</p>')+
   (room?'':'<p>A pair needs an empty pen. A single animal can take a mate.</p>')+
   '<p><button class="secondary" id="leaveYard">Take your leave</button></p>','Livestock')
  speak(person,greeting(person,g.p,g.w.time))
  document.getElementById('leaveYard').onclick=resume
  for(const el of document.querySelectorAll('[data-buy],[data-sell]')){
   const op=el.dataset.buy!=null?'buy':'sell',b=pens[el.dataset[op]],count=b.herd?.n||0
   el.onclick=()=>{
    for(const button of document.querySelectorAll('[data-buy],[data-sell]'))button.disabled=true
    send('livestock',{op,id:b.id,keeper:person.name,count,from:at.id})
   }
  }
  if(!room){
   const ask=document.createElement('button')
   ask.className='secondary';ask.textContent='Can you deliver a pair?'
   ask.onclick=()=>speak(person,person.lines.room)
   document.getElementById('leaveYard').before(ask)
  }
 }
 function event(m){
  const person=keeperOf({id:m.from,kind:m.kind})
  began()
  modal(person.name,'<p class="keeper-line"></p><p>'+escape(m.text)+'</p><button class="action" id="leaveYard">Thank you</button>','Livestock')
  document.getElementById('leaveYard').onclick=resume
  speak(person,person.lines[m.op])
  if(m.op==='sell'||m.op==='buy')g.sound.play(m.op==='buy'?'hay':'coin',.7)
 }
 return {event,near(q,add){
  for(const b of sellers(g.shore,q))if(isPen(b)&&within(q,b)&&!q.ride&&!absent(g.w,b.id+'.keeper')){
   const person=keeperOf(b)
   const at=counter(b),dx=at.x-q.x,dz=at.z-q.z,r=Math.hypot(dx,dz)
   if(r>.65&&(dx*Math.sin(q.yaw)-dz*Math.cos(q.yaw))<.91*r)continue
   if(trading(g.w.time))add(3,at,{focus:true,text:'Talk to '+person.name+' · '+breeds[b.kind].many,go:()=>trade(b)})
   else add(2,at,{focus:true,text:'Read the sign',go:()=>{began();modal(person.name,'<p>Home for the night. Back at 6 am.</p>','Livestock')}})
  }
  for(const b of g.w.province.builds)if(b.done&&isPen(b)&&nearGate(q,b)){
   const c=breeds[b.kind]
   add(3,gate(b),{ahead:true,text:c.name+' · '+(b.herd?.n||0)+' of '+c.max,go:()=>open(b)})
  }
 }}
}
