import {pad,cap} from './pad.js'
import {gifts} from '../shared/greatBeasts.js'
// Everything that has a key and no button. Hold, lean the stick, let go.
const {PI,sin,cos,atan2,round}=Math
const el=document.createElement('div');el.id='pad-wheel';el.hidden=true
let items=[],at=-1,centre=0,opened=0
export const wheel={
 get open(){return !el.hidden},
 get items(){return items},
 get fleet(){return !el.hidden&&!!items[0]?.flag},
 pick(i){if(i!==at){at=i;mark()}},
 finish(){el.hidden=true;return items[at]},
 show(list,blood){
  this.gift=gifts[blood]
  if(!el.parentNode)document.body.append(el)
  el.classList.toggle('signals',!!list[0]?.flag)
  items=list;at=-1;centre=0;opened=performance.now()
  const n=items.length,R=164
  el.innerHTML=`<div class="ring"></div>${items.map((q,i)=>{const a=i*2*PI/n;return `<div class="it" style="left:${R*sin(a)}px;top:${-R*cos(a)}px"><i>${q.icon||''}</i>${q.flag?'<span>'+q.name+'</span>':''}</div>`}).join('')}<div class="mid"><b></b><small></small></div><div class="hand"></div><div class="wheel-pieces"></div>`
  el.hidden=false;mark()
 },
 // Returns the thing chosen when the button comes up.
 drive(button){
  const s=pad.R.d>pad.L.d?pad.R:pad.L,n=items.length
  if(s.d>.45){const k=((round(atan2(s.x,-s.y)/(2*PI)*n)%n)+n)%n;if(k!==at){at=k;centre=0;mark();pad.rumble(0,.22,32)}}
  const choices=items[at]?.choices
  if(choices){
   const turn=Number(pad.hit(5))-Number(pad.hit(4))
   if(turn){
    centre=(centre+turn+choices.length)%choices.length
    mark()
   }
  }
  if(pad.hit(1)){pad.releaseWheel();el.hidden=true;return null}
  if(pad.down(button))return null
  pad.releaseWheel()
  el.hidden=true;return at<0?null:choices?.[centre]||items[at]
 },
 shut(){el.hidden=true}
}
function mark(){
 const q=items[at];[...el.querySelectorAll('.it')].forEach((e,i)=>e.classList.toggle('on',i===at))
 const list=q?.choices
 el.querySelector('.wheel-pieces').innerHTML=list?cap('LB')+list.map((p,i)=>'<span class="'+(i===centre?'picked':'')+'">'+p.icon+p.name+'</span>').join('')+cap('RB'):''
 el.querySelector('b').textContent=q?q.name:items[0]?.flag?'Orders':''
 const gift=wheel.gift
 el.querySelector('small').textContent=items[0]?.flag?items[0].note:list?list[centre].name:q?q.note||'':'Lean the stick'+(gift?' · '+(gift===gifts.windcall?'Tap RB for wind, hold for calm':(gift.tap?'Tap':'Hold')+' RB for '+gift.name):'')
 const h=el.querySelector('.hand');h.style.opacity=q?1:0;h.style.transform=`rotate(${at*360/items.length}deg)`
}
