// The counter in a harbour: what is made here, what is wanted here, and where on
// the lake the difference lies. One press buys or sells.
import './marketBook.css'
import {board,wares,costs,pays,afford,news,word,trades,role,best,dayOf,lot} from '../shared/market.js'
import {holdLimit,loadOf,holdHere,burden,fits} from '../shared/goods.js'
import {shores,distanceKm} from '../shared/realm.js'
import {icon} from './icons.js'
const {min,max,round}=Math
const crown=n=>'<b>'+n+'</b>'+icon('gold')
const place=id=>shores[id].name
// The nearest harbour that makes it, or wants it.
const nearest=(id,k,as)=>Object.keys(trades).filter(i=>i!==id&&role(i,k)===as).sort((a,b)=>distanceKm(id,a)-distanceKm(id,b))[0]
const ago=n=>n<1?'today':n<2?'yesterday':n+' days ago'
function hint(w,p,id,r,have){
 const way=(i,s)=>s+' '+place(i)+', '+round(distanceKm(id,i))+' km'
 if(r.role==='makes'){
  const top=best(p,r.k,id),here=costs(w,id,r.k,lot)
  if(top&&top.pays>here)return place(top.id)+' paid '+top.pays+' a crate '+ago(dayOf(w.time)-top.day)
  return way(nearest(id,r.k,'wants'),'Wanted at')
 }
 return have?'You have '+have:way(nearest(id,r.k,'makes'),'Made at')
}
export const dealButton=(attr,value,op,k,n,label,crowns,why)=>`<button class="mk-deal" ${attr}="${value}" ${why||!crowns?'disabled':''} ${why?`title="${why}"`:''} aria-label="${op==='buy'?'Buy':'Sell'} ${n} ${wares[k].name}${crowns?' for '+crowns+' crowns':''}"><span>${label}</span><i>${crowns?crown(crowns):'–'}</i></button>`
const button=(op,k,n,...rest)=>dealButton('data-realm',`trade ${op} ${k} ${n}`,op,k,n,...rest)
export const spaceFor=(w,p,k,ship=holdHere(w,p))=>fits(p,k)+(ship?max(0,holdLimit(ship)-loadOf(ship.goods)):0)
export function purseLine(w,p,ship=holdHere(w,p),load=burden(p)){
 return `<div class="mk-purse"><span>${icon('gold')}<b>${p.gold}</b> crowns</span><span${load.weight>load.free?' class="mk-heavy"':''}>Pack <b>${round(load.weight)}</b> of ${load.free}${load.weight>load.free?', overloaded':''}</span>${ship?`<span>Hold of the ${ship.name} <b>${loadOf(ship.goods)}</b> of ${holdLimit(ship)}</span>`:'<span class="mk-dim">Your ship is not at this pier</span>'}</div>`
}
export function marketPage(w,p,id){
 const ship=holdHere(w,p),space=k=>spaceFor(w,p,k,ship)
 const have=k=>(p.goods?.[k]||0)+(ship?.goods?.[k]||0),rows=board(w,id)
 const line=r=>{
  const n=have(r.k),buy=r.role==='makes',price=buy?r.buy:r.sell
  const tag=r.news==='short'?'<em class="mk-up">Short today</em>':r.news==='glut'?'<em class="mk-down">Cheap today</em>':r.lean?`<em>${(r.lean>0)===buy?(buy?'Dearer':'Paying less'):(buy?'Cheaper':'Paying more')} since your last trade</em>`:''
  let deals=''
  if(buy){
   const most=min(space(r.k),afford(w,id,r.k,p.gold)),deal=(q,label)=>button('buy',r.k,q,label,costs(w,id,r.k,q),q>space(r.k)?'No room':costs(w,id,r.k,q)>p.gold?'Not enough crowns':'')
   deals=deal(10,'Buy 10')+deal(lot,'Buy '+lot)+(most>0&&most!==10&&most!==lot?deal(most,'Buy '+most):'')
  }else if(n){
   const deal=(q,label)=>{const crowns=pays(w,id,r.k,q);return crowns?button('sell',r.k,q,label,crowns,''):''}
   deals=(n>10?deal(10,'Sell 10'):'')+(n>lot?deal(lot,'Sell '+lot):'')+deal(n,n>1?'Sell all '+n:'Sell 1')||'<small class="mk-few">Too few to be worth a crown</small>'
  }
  // Whatever is made here they will also take back, for less than it cost.
  const back=buy&&n?`<button class="mk-back" data-realm="trade sell ${r.k} ${n}" ${pays(w,id,r.k,n)?'':'disabled'}>Sell your ${n} for ${pays(w,id,r.k,n)||0}</button>`:''
  return `<div class="mk-row"><span class="mk-ware">${icon(r.k)}<span><b>${wares[r.k].name}</b><small>${hint(w,p,id,r,n)}</small>${back}</span></span><span class="mk-price">${crown(price)}<small>for 100</small>${tag}</span><span class="mk-deals">${deals}</span></div>`
 }
 const makes=rows.filter(r=>r.role==='makes'),wants=rows.filter(r=>r.role==='wants'),takes=rows.filter(r=>r.role==='takes'&&have(r.k))
 const part=(title,list)=>list.length?`<h4>${title}</h4>${list.map(line).join('')}`:''
 const heard=news(w.time),lines=word(w.time).filter((_,i)=>[heard.short,heard.glut][i].id!==id)
 return `<div class="mk">${purseLine(w,p,ship)}
${part('Made here',makes)}${part('Wanted here',wants)}${part('They will take it, for less',takes)}
${lines.length?`<h4>Heard on the quay</h4>${lines.map(s=>`<p class="mk-word">${s}</p>`).join('')}`:''}</div>`
}
