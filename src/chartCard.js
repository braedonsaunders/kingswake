import './lakemap.css'
import {pad,cap} from './pad.js'
import {icon} from './icons.js'
// What is written about the thing that is picked out on a chart, on a card
// beside it. free: how much of the glass is taken up at each side.
const {max,min}=Math
export function besideMark(el,canvas,view,q,free,keep=false){
 const {width:w,height:h}=view,x=w/2+(q.x-view.x)*view.scale,y=h/2+(q.z-view.z)*view.scale
 const l=free.left,r=w-free.right,t=free.top,b=h-free.bottom,out=x<l-8||x>r+8||y<t-8||y>b+8
 if(out&&!keep){el.classList.toggle('away',true);return false}
 // Reading the card after moving the four chart layers forces a style
 // pass. Its size holds through a drag unless the contents change.
 if(!canvas.settling||!el.cardSize||el.cardSize.first!==el.firstElementChild){
  el.cardSize={first:el.firstElementChild,cw:el.offsetWidth,ch:el.offsetHeight}
 }
 const {cw,ch}=el.cardSize
 const gap=q.resource?Math.min(Math.max(26,r-x-cw-8),((q.length||124)*view.scale*.55+14)):30
 // Prefer a side with empty water. In a crowded harbour give the names
 // immediately around the pin precedence over those farther away.
 let best=Infinity,X,Y,side
 for(const [u,v,s] of [[x+gap,y-46,'r'],[x-gap-cw,y-46,'l'],[x-cw/2,y+44,''],[x-cw/2,y-62-ch,''],[x+gap,y-ch+36,'r'],[x-gap-cw,y-ch+36,'l']]){
  const a=max(l,min(r-cw,u)),b0=max(t,min(b-ch,v))
  let cost=(Math.abs(a-u)+Math.abs(b0-v))*.04
  if(x>a-18&&x<a+cw+18&&y>b0-18&&y<b0+ch+36)cost+=10000
  if(cost>=best)continue
  for(const n of canvas.placeNames||[]){
   const pad=(n.h||9)+9
   if(n.x+n.w<a||n.x-n.w>a+cw||n.y+pad<b0||n.y-pad>b0+ch)continue
   cost+=1+40/(1+((n.x-x)**2+(n.y-y)**2)/5000)
   if(cost>=best)break
  }
  if(cost<best){best=cost;X=a;Y=b0;side=out||a!==u?'':s}
  if(!best)break
 }
 el.classList.toggle('away',false)
 if(el.dataset.side!==side)el.dataset.side=side
 el.style.transform=`translate(${Math.round(X)}px,${Math.round(Y)}px)`
 if(side)el.style.setProperty('--tip',Math.round(max(16,min(ch-22,y-Y)))+'px')
 return true
}
// What the buttons do just now, along the bottom.
export const chartKeys=list=>list.filter(Boolean).map(([k,t])=>'<span>'+(pad.on?k.split(' ').map(cap).join(''):k?'<kbd>'+k+'</kbd>':'')+t+'</span>').join('')
// The parts of the lake book, down the left edge of either chart.
export const parts={places:'Places',wonders:'Landmarks',echoes:'Human memories',beasts:'Creatures',skies:'Skies',maps:'Treasure maps',keeps:'Keepsakes',races:'Contests',cards:'Cards',friends:'Friends',resources:'Resources',legend:'Map symbols'},order=Object.keys(parts)
export const rail=(count=()=>'',attr=k=>'data-lb="tab/'+k+'"')=>`<div class="lb-rail" role="navigation" aria-label="Collections">${order.map(k=>`<button ${attr(k)} aria-label="${parts[k]}">${icon(k==='resources'?'pick':k)}<b>${count(k)}</b><em>${parts[k]}</em></button>`).join('')}</div><a class="road-credit" target="_blank" rel="noopener" href="/lake/roads/notice.html">Ontario · © OpenStreetMap contributors</a>`
