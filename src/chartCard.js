import './lakemap.css'
import {pad,cap} from './pad.js'
import {icon} from './icons.js'
// What is written about the thing that is picked out on a chart, on a card
// beside it. free: how much of the glass is taken up at each side.
const {max,min}=Math
export function besideMark(el,canvas,view,q,free,keep=false){
 const w=canvas.clientWidth,h=canvas.clientHeight,cw=el.offsetWidth,ch=el.offsetHeight,x=w/2+(q.x-view.x)*view.scale,y=h/2+(q.z-view.z)*view.scale
 const l=free.left,r=w-free.right,t=free.top,b=h-free.bottom,out=x<l-8||x>r+8||y<t-8||y>b+8
 if(out&&!keep){el.classList.add('away');return false}
 const gap=q.resource?Math.min(Math.max(26,r-x-cw-8),((q.length||124)*view.scale*.55+14)):26,right=x+gap+cw<=r,left=!right&&x-gap-cw>=l,side=out?'':right?'r':left?'l':''
 let X=right?x+gap:left?x-gap-cw:x-cw/2,Y=right||left?y-46:y+gap+ch<=b?y+gap:y-gap-ch-14
 X=max(l,min(r-cw,X));Y=max(t,min(b-ch,Y))
 el.classList.remove('away');el.dataset.side=side
 el.style.transform=`translate(${Math.round(X)}px,${Math.round(Y)}px)`;el.style.setProperty('--tip',Math.round(max(16,min(ch-22,y-Y)))+'px')
 return true
}
// What the buttons do just now, along the bottom.
export const chartKeys=list=>list.filter(Boolean).map(([k,t])=>'<span>'+(pad.on?k.split(' ').map(cap).join(''):k?'<kbd>'+k+'</kbd>':'')+t+'</span>').join('')
// The parts of the lake book, down the left edge of either chart.
export const parts={places:'Places',wonders:'Wonders',echoes:'Echoes',beasts:'Creatures',skies:'Skies',maps:'Treasure maps',keeps:'Keepsakes',races:'Contests',cards:'Cards',friends:'Friends',resources:'Resources',legend:'Map symbols'},order=Object.keys(parts)
export const rail=(count=()=>'',attr=k=>'data-lb="tab/'+k+'"')=>`<div class="lb-rail" role="navigation" aria-label="Collections">${order.map(k=>`<button ${attr(k)} aria-label="${parts[k]}">${icon(k==='resources'?'pick':k)}<b>${count(k)}</b><em>${parts[k]}</em></button>`).join('')}</div>`
