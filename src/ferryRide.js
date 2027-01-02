import {countryBerth} from '../shared/countryFerries.js'
import {crowns} from '../shared/purse.js'
import './ferryRide.css'
import {boarding,fare,cries,crossings,wharfName} from '../shared/ferries.js'
// A seat on the packet: the picture goes, a line or two about the crossing, and
// the next town comes up out of the dark.
export function makeFerryRide(g,{send}){
 let box=null,since=0,answered=null,sent=0,last=-1,ask=null
 const paint=(title,text,small='On the packet')=>{
  if(!box){box=document.createElement('div');box.id='ferry-ride';box.setAttribute('role','status');document.body.append(box)}
  box.innerHTML='<div><small></small><h2></h2><p></p></div>';box.querySelector('small').textContent=small;box.querySelector('h2').textContent=title;box.querySelector('p').textContent=text
  requestAnimationFrame(()=>requestAnimationFrame(()=>box?.classList.add('on')))
 }
 const lift=()=>{const b=box;box=null;b?.classList.remove('on');setTimeout(()=>b?.remove(),900)}
 const other=l=>l.s.to===l.o.a?l.o.b:l.o.a
 return {
  get on(){return !!box},
  near(){
   const q=g.walker
   if(!q||box)return null
   const stage=countryBerth(g.shore,q)
   if(stage)return stage
   for(const l of g.traffic?.near||[])if(l.o.k==='packet'&&l.s.pier&&boarding(l.s,q))return l
   return null
  },
  at:l=>{if(l.call)return l.call;const D=l.s.pier.D;return D.world(.8,l.s.pier.front)},
  verb:l=>l.call?'Ring for the far bank  ·  '+crowns(fare):'Take the packet to '+wharfName(other(l))+'  \u00b7  '+crowns(fare),
  board(l){
   if(box)return
   const id=l.call?l.key:l.o.id
   if(g.p.gold<fare)return send('ferry',{id})
   since=performance.now();answered=null;sent=0;g.purse?.why?.('Fare');g.ferryId=id;g.sound?.emit?.('bell-ship',{})
   if(l.call){
    g.sound?.emit?.('row',{delay:.65})
    return paint('The far bank','The bell falls quiet. Two long sweeps carry you out past the rushes.','On the ferry')
   }
   let n=Math.floor(Math.random()*crossings.length);if(n===last)n=(n+1)%crossings.length;last=n
   paint(wharfName(other(l)),crossings[n])
  },
  // Any other way of being carried somewhere with your eyes shut.
  paint(title,text,go,small){if(box)return;since=performance.now();answered=null;sent=0;ask=go;paint(title,text,small)},
  // The server has set the player down on the other side.
  arrived(m){answered=m.ferried;since=Math.max(since,performance.now()-1600)},
  refused(){if(box&&!answered&&sent)lift()},
  update(){
   if(!box)return
   const t=performance.now()-since
   if(!sent&&t>850){sent=performance.now();if(ask){ask();ask=null}else send('ferry',{id:g.ferryId})}
   if(sent&&!answered&&performance.now()-sent>3500)return lift()
   // Until the town is standing.
   if(answered&&t>5200){const to=answered.to;lift();if(answered.country)return;const name=wharfName(to);if(!answered.galley)g.sound?.say?.(cries.in(name),{voice:'folk-5',rank:2,wait:1})}
  },
  // The skipper calls out as she comes in, and again before she goes.
  call(here,next,at){
   const q=g.walker;if(!q||box||Math.hypot(at.x-q.x,at.z-q.z)>42)return
   const text=here?cries.in(wharfName(here)):cries.last(wharfName(next))
   Promise.resolve(g.sound?.say?.(text,{voice:'folk-5',at,rank:2,wait:1,by:'The skipper'})).then(ok=>{if(!ok&&Math.hypot(at.x-q.x,at.z-q.z)<24)g.sound?.words?.(text,{by:'The skipper',secs:3})})
  }
 }
}
