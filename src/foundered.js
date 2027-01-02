import {crowns} from '../shared/purse.js'
import {sinkingTime} from '../shared/navy.js'
import {words} from './pad.js'
import {placeAt,places} from '../shared/gazetteer.js'
// The moments after she has gone. It ends in a yard with her afloat again, and
// that wants explaining: who, where, what it cost, and that nobody drowned.
const {min,max}=Math,step=(t,a,b)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k)}
const fished=['A bark boat had you out of the water before you had finished swearing.','Two brothers in a pointer boat picked you all up, one at a time, by the collar.','A fisherman counted you into the boat, counted again, and rowed the lot of you home.']
const near=(x,z)=>{const own=placeAt(x,z,1.2);if(own)return own.name;let best,b=4500;for(const p of places){const d=Math.hypot(p.x-x,p.z-z)-p.r;if(d<b){b=d;best=p}}return best?.name||''}
// What it was that did for her, biggest first, and what might be done about it.
const causes={guns:'Broadsides',bow:'Bow guns',fire:'Fire',rock:'The bottom',ram:'Ramming'},crewed={grape:'grape shot',shot:'round shot',deck:'their deck'}
const advice={guns:q=>q.shots&&q.braced<q.shots/2?'Press B to brace when the lookout calls, and most of it goes into the rail.':'Cross behind her. Nothing on this lake has guns in the stern.',bow:()=>'Get out of the line of her bow. That gun only looks forward.',fire:()=>'Press R to put a fire out. Carpenters at the pumps do it too.',rock:()=>'Pale water on the chart is shallow water. The rocks were here first.',ram:()=>'Turn away from a bow that is pointing at you, or brace for it.'}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function reckoning(q){
 if(!q)return ''
 const hull=Object.entries(q.hull).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]),top=hull[0]?.[1]||1;if(!hull.length)return ''
 const lost=Object.entries(q.crew).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]),n=lost.reduce((a,[,k])=>a+k,0),guns=k=>k*2+' guns'
 return '<div class="sunk-bill"><div>'+hull.map(([k,n])=>'<span>'+causes[k]+'</span><u style="--w:'+Math.round(n/top*100)+'%"></u><em>−'+n+'</em>').join('')+'</div><dl>'+
  (q.by?'<dt>'+esc(q.by.name)+'</dt><dd>'+esc(q.by.type)+'  ·  '+guns(q.by.guns)+'  ·  '+q.by.crew+' hands left</dd>':'')+
  '<dt>You</dt><dd>'+esc(q.mine.type)+'  ·  '+guns(q.mine.guns)+(q.dealt?'  ·  you did her '+q.dealt+' of damage':'')+'</dd>'+
  (n?'<dt>Hurt</dt><dd>'+n+' of '+q.mine.hands+' hands, by '+lost.map(([k])=>crewed[k]).join(' and ')+'</dd>':'')+'</dl><p>'+words(advice[hull[0][0]](q))+'</p></div>'
}
export function makeFoundered(g){
 const el=document.createElement('div');el.id='sunk';el.setAttribute('role','status');el.hidden=true;document.body.append(el)
 let seen=null,t=-1,at='',hold=0,n=0,wish=false
 const off=()=>{if(t>.5)wish=true}
 for(const k of ['keydown','pointerdown'])document.addEventListener(k,e=>{if(t<0)return;if(t>.9){e.preventDefault();e.stopImmediatePropagation()}off()},true)
 return {
  on:()=>t>=0,
  event(m){
   const cost=crowns(m.cost),where=at&&at!==m.port?' off '+at:''
   const pay=m.free?'The salvage men would not take your money. They have heard about you and the ferryman.':m.cost?'The salvage men of '+m.port+' had her up again before your boots were dry. They took '+cost+' for it.':'The salvage men of '+m.port+' had her up again before your boots were dry. They looked in your purse, and said that it could wait.'
   el.innerHTML='<div><small></small><h2></h2><p></p><p></p><b></b><i>Any key</i></div>';el.firstChild.lastChild.insertAdjacentHTML('beforebegin',reckoning(m.bill))
   const [small,h2,a,b,c]=el.firstChild.children
   small.textContent='All hands accounted for';h2.textContent=m.ship+' went down'+where;a.textContent=fished[n++%fished.length];b.textContent=pay+(m.freight?' The freight is still down there.':'')
   c.textContent=[m.cost&&'−'+cost,m.freight&&'Freight lost','Hull mended'].filter(Boolean).join('  ·  ')
   t=max(t,0);hold=m.bill?16:11;wish=false;el.hidden=false
  },
  update(dt){
   const s=g.p?.ship,now=g.w?.time||0,going=g.mode==='nav'&&s?.active&&s.lost?now-s.lost:0
   if(going){
    if(seen!==s.lost){seen=s.lost;at=near(s.x,s.z)}
    // This screen covers the last dip of the keel and stays up for the rescue.
    el.hidden=false
    el.style.setProperty('--k',step(going,sinkingTime-2,sinkingTime-.2))
    return
   }
   if(t<0){if(!el.hidden&&!hold){el.hidden=true;el.style.setProperty('--k',0)}return}
   t+=dt;hold=wish&&t>1.6?min(hold,0)-dt:hold-dt;el.classList.toggle('may',t>2.6)
   const out=step(-hold,0,1.1);el.style.setProperty('--k',1-out);if(el.firstChild)el.firstChild.style.opacity=step(t,.35,1.1)*(1-step(-hold,0,.5))
   if(out>=1){t=-1;hold=0;el.hidden=true;el.innerHTML=''}
  }
 }
}
