import {crowns,amountOf,copper,pileOf} from '../shared/purse.js'
import {carried} from '../shared/goods.js'
import {tools} from '../shared/rules.js'
import {isArmour,armour} from '../shared/armour.js'
import {materials} from '../shared/workshop.js'
import {icon} from './icons.js'
import {nameOf} from './itemName.js'
import {inUse,picture} from './pocket.js'
// What has just come to hand and what has just gone, each with its picture and
// how many that makes. Nothing is put in a pocket or taken out without a word.
const MOST=6,STAY=3600
const title=k=>k==='gold'?'Coin':materials[k]||(isArmour(k)?armour[k].name:nameOf(k))
const sign=(k,n)=>k==='gold'?icon(pileOf(n)):picture(k)
export function makePurse(g){
 let last=null,box=null,sum={},since=0,reason='',until=0
 const lines=new Map()
 const everything=p=>{const o=carried(p);o.gold=copper(o.gold||0);for(const k in p.gear||{})if(p.gear[k]&&(tools.includes(k)||isArmour(k)))o[k]=1;return o}
 function put(k,n){
  let l=lines.get(k)
  if(!l){l={n:0,el:document.createElement('div')};lines.set(k,l);box.append(l.el);requestAnimationFrame(()=>l.el.classList.add('on'))}
  l.n+=n;l.until=performance.now()+STAY
  const why=k==='gold'&&reason&&g.clock<until?`<em>${reason}</em>`:'';if(why)reason=''
  l.why=why||l.why||''
  const quantity=n=>k==='gold'?crowns(amountOf(n),true):n
  l.el.innerHTML=`${l.why}<b class="${l.n<0?'down':'up'}">${l.n>0?'+':l.n<0?'−':''}${quantity(Math.abs(l.n))}</b><span>${sign(k,l.n)}${title(k)}</span>${last[k]>1&&last[k]!==l.n?`<small>${quantity(last[k])}</small>`:''}`
 }
 function show(){
  const list=Object.entries(sum).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]);sum={};if(!list.length)return
  if(!box){box=document.createElement('div');box.id='purse';box.setAttribute('role','status');document.body.append(box)}
  const shown=list.slice(0,MOST);for(const [k,n] of shown)put(k,n)
  while(lines.size>MOST){const [k,l]=lines.entries().next().value;l.el.remove();lines.delete(k)}
  heed()
  if(list.length>MOST){const e=document.createElement('div');e.innerHTML=`<span>and ${list.length-MOST} more</span>`;box.append(e);requestAnimationFrame(()=>e.classList.add('on'));setTimeout(()=>e.remove(),STAY)}
 }
 // The notices keep below however many lines there are.
 const heed=()=>document.body.style.setProperty('--purse',lines.size)
 function clear(){const now=performance.now();for(const [k,l]of lines)if(now>l.until){l.el.classList.remove('on');lines.delete(k);setTimeout(()=>l.el.remove(),500);heed()}}
 return {
  // Said by whoever knows why, just before or just after it happens.
  why(text){reason=text;until=g.clock+3},
  look(){
   if(!g.p)return
   const now=everything(g.p)
   if(last&&g.mode!=='menu'&&g.mode!=='loading'){
    const used=inUse(g.p)
    for(const k of new Set([...Object.keys(now),...Object.keys(last)])){
     const d=(now[k]||0)-(last[k]||0)
     // Every shot and every plank is counted on the line above already.
     if(d&&!(d<0&&used.includes(k))){sum[k]=(sum[k]||0)+d;since=performance.now()}
    }
   }
   last=now;if(since&&performance.now()-since>280){since=0;show()}
   if(lines.size)clear()
  },
  reset(){last=null;sum={}}
 }
}
