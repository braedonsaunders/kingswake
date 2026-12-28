import {carried} from '../shared/goods.js'
// What has just gone into the stores and come out of them, in figures, beside
// the place they are counted. Nothing leaves a purse without a word.
import {icon} from './icons.js'
const names={gold:'crowns'}
export function makePurse(g){
 let last=null,box=null,sum={},since=0,reason='',until=0
 const show=()=>{
  const list=Object.entries(sum).filter(([,n])=>n);sum={};if(!list.length)return
  if(!box){box=document.createElement('div');box.id='purse';box.setAttribute('role','status');document.body.append(box)}
  const e=document.createElement('div');e.innerHTML=list.map(([k,n])=>`<span class="${n>0?'up':'down'}">${n>0?'+':'−'}${Math.abs(n)} ${icon(k)}<small>${k==='gold'&&Math.abs(n)===1?'crown':names[k]}</small></span>`).join('')+(reason&&g.clock<until?`<em>${reason}</em>`:'');reason=''
  box.append(e);while(box.children.length>3)box.firstChild.remove()
  requestAnimationFrame(()=>e.classList.add('on'));setTimeout(()=>{e.classList.remove('on');setTimeout(()=>e.remove(),500)},3400)
 }
 return {
  // Said by whoever knows why, just before or just after it happens.
  why(text){reason=text;until=g.clock+3},
  look(){
   if(!g.p)return
   const s=carried(g.p)
   const now={};for(const k in names)now[k]=Math.floor(s[k]||0)
   if(last&&g.mode!=='menu'&&g.mode!=='loading')for(const k in names){const d=now[k]-last[k];if(d){sum[k]=(sum[k]||0)+d;since=performance.now()}}
   last=now;if(since&&performance.now()-since>450){since=0;show()}
  },
  reset(){last=null;sum={}}
 }
}
