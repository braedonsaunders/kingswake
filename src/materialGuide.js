import {crowns} from '../shared/purse.js'
import {ports} from '../shared/harbors.js'
import {role,wares,news} from '../shared/market.js'
import {suppliesAt,cargoNames} from '../shared/goods.js'
import {tech,learned} from '../shared/workshop.js'
import {usesOf,sourcesOf} from '../shared/craftGuide.js'
import {survey} from './resourceChart.js'
import {icon} from './icons.js'
import './materialGuide.css'

const label=k=>k==='gold'?'Coin':wares[k]?.name||cargoNames[k]||k
const picture=k=>`<img src="/art/gear/${k}.webp" loading="lazy" alt="">`

export const guided=k=>usesOf(k).length||sourcesOf(k).length
export function materialGuide(g,k){
 const p=g.walker||g.p.travel||g.p,have=suppliesAt(g.w,g.p),ws=g.w.workshop
 const far=q=>Math.hypot(q.x-p.x,q.z-p.z)
 const site=survey.filter(q=>q.k===(k==='stone'?'ore':k)).sort((a,b)=>far(a)-far(b))[0]
 const places=what=>ports.filter(t=>role(t.id,k)===what).sort((a,b)=>far(a)-far(b)).slice(0,3).map(t=>t.name).join(', ')
 const buys=places('wants'),sells=places('makes'),{glut,short}=news(g.w.time)
 const today=glut.k===k?glut:short.k===k?short:null
 const button=(cmd,txt)=>`<button class="iv-act" data-iv="${cmd}">${txt}</button>`
 const cost=([id,n])=>{
  const text=icon(id)+(id==='gold'?crowns(n):n+' '+label(id).toLowerCase()),cls=(have[id]||0)<n?'short':''
  return id!==k&&guided(id)?`<button class="${cls}" data-iv="guide/${id}">${text} ›</button>`:`<span class="${cls}">${text}</span>`
 }
 function card(r){
  const next=r.key!==k&&cargoNames[r.key]&&usesOf(r.key).length
  const known=r.need&&learned(ws,r.need),need=r.need?tech[r.need].name:r.parents?.join(' + ')
  const art=r.key&&r.key!=='bayonet'&&r.key!=='gold'&&r.key!=='meal'
  const previous=r.tier?'Tier '+r.tier+' · Mix neighbouring materials':''
  return `<article class="mg-card">
   <small>${r.at}${r.yard?' or '+r.yard:''}${need?' · '+(known?'':'Research ')+need:''}</small>
   <strong>${art?picture(r.key):''}${r.tier!=null?'Tier '+r.tier+' · ':''}${r.name}${r.key==='gold'?' · '+crowns(r.n):cargoNames[r.key]&&r.n>1?' × '+r.n:''}</strong>
   ${previous?`<small>${previous}</small>`:''}
   <div class="mg-cost">${Object.entries(r.cost).map(cost).join('')}</div>
   ${next?button('guide/'+r.key,'Uses of '+label(r.key).toLowerCase()+' ›'):`<button class="iv-act" data-iv="detail" aria-expanded="false"><em>Details ›</em><span hidden>${r.desc||'Complete this research to unlock new recipes.'}</span></button>`}
  </article>`
 }
 const rows=(title,items)=>items.length?`<h4>${title} · ${items.length}</h4><div class="mg-recipes">${items.map(card).join('')}</div>`:''
 const items=usesOf(k)
 // Make the end product visible when a raw material first needs refining.
 const next=items.length===1&&items[0].key
 return `<section class="mg"><header>${icon(k)}<div><h3>${label(k)} · ${k==='gold'?crowns(have[k]||0):have[k]||0} available</h3><p>${wares[k]?.from||''}</p></div>${button('return','Back')}</header>
 <div class="mg-scroll"><div class="mg-trade"><div>${sells?`<p><b>Suppliers</b> ${sells}</p>`:''}${buys?`<p><b>In demand</b> ${buys}</p>`:''}
 ${today?`<p><b>Today</b> ${ports.find(t=>t.id===today.id).name} ${today===short?'pays 50% more':'sells for 20% less'}</p>`:''}</div>${site?button('map/'+site.key,'Show '+site.siteName+' on map'):''}</div>
 ${rows('How to get it',sourcesOf(k))}${rows('What it makes',items)}${next?rows('Then with '+label(next).toLowerCase(),usesOf(next)):''}</div></section>`
}
