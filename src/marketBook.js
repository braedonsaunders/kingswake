import {crowns} from '../shared/purse.js'
import {quote,sale,parcels} from '../shared/parcels.js'
import {bundleText,hasCost} from '../shared/jobs.js'
// The counter in a harbour: what is made here, what is wanted here, and where on
// the lake the difference lies. One press buys or sells.
import {minedOnly,marketBoard,wares,costs,pays,afford,news,word,trades,role,best,dayOf,lot} from '../shared/market.js'
import {holdLimit,shipLoad,holdHere,burden,fits} from '../shared/goods.js'
import {shores,distanceKm} from '../shared/harbors.js'
const {min,max,round}=Math
const place=id=>shores[id].name
// The nearest harbour that makes it, or wants it.
const nearest=(id,k,as)=>Object.keys(trades).filter(i=>i!==id&&role(i,k)===as).sort((a,b)=>distanceKm(id,a)-distanceKm(id,b))[0]
const ago=n=>n<1?'today':n<2?'yesterday':n+' days ago'
function hint(w,p,id,r,have){
 if(minedOnly(r.k))return 'Wanted here · '+wares[r.k].from
 const way=(i,s)=>s+' '+place(i)+', '+round(distanceKm(id,i))+' km'
 if(r.role==='makes'){
  const top=best(p,r.k,id),here=costs(w,id,r.k,lot,p)
  if(top&&top.pays>here)return place(top.id)+' paid '+crowns(top.pays)+' a crate '+ago(dayOf(w.time)-top.day)
  return way(nearest(id,r.k,'wants'),'Wanted at')
 }
 return have?'You have '+have:way(nearest(id,r.k,'makes'),'Made at')
}
export const spaceFor=(w,p,k,ship=holdHere(w,p))=>fits(p,k)+(ship?max(0,holdLimit(ship)-shipLoad(ship)):0)
export function capacity(w,p,ship=holdHere(w,p)){
 const load=burden(p)
 return 'Pack '+round(load.weight)+' / '+load.free+(ship?' · '+ship.name+' '+shipLoad(ship)+' / '+holdLimit(ship):' · No ship at this pier')
}
export function marketPage(g,id,send){
 send('market',{op:'look'})
 const on={buy:(i,n)=>send('market',{op:'buy',k:i.id,n}),sell:(i,n)=>send('market',{op:'sell',k:i.id,n})}
 g.counter.open(()=>{
  const {w,p}=g,ship=holdHere(w,p),{owned,makes,wants}=marketBoard(w,p,id,ship)
  const elsewhere=news(w.time),lines=word(w.time).filter((_,i)=>[elsewhere.short,elsewhere.glut][i].id!==id)
  function item(r){
   const k=r.k,buy=r.role==='makes',have=(p.goods[k]||0)+(ship?.goods?.[k]||0)
   const note=r.news==='short'?'Short today':r.news==='glut'?'Cheap today':r.lean?(r.lean>0?'Dearer':'Cheaper')+' since last trade':''
   // A harbour price moves during the deal. Quote the actual quantity,
   // even when a single unit is worth less than one crown.
   return {id:k,name:wares[k].name,have,onlySell:!buy,price:r.buy,sell:r.sell,unit:lot,
    limit:buy?min(spaceFor(w,p,k,ship),afford(w,id,k,p.gold,p)):0,want:2000,
    quote:(op,n)=>(op==='buy'?costs:pays)(w,id,k,n,p),text:[note,hint(w,p,id,r,have)].filter(Boolean).join('. ')}
  }
  const sections=[{name:'Made here',items:makes.map(item)},{name:'Wanted here',items:wants.map(item)},
   {name:'Other goods',items:owned.filter(r=>r.role==='takes').map(item)}]
  const wanted=wants.map(r=>wares[r.k].name+' '+crowns(r.sell,true)).join(', ')
  return {title:place(id),keeper:'Market',line:capacity(w,p,ship),purse:p.gold,amount:10,sections,on,
   note:['Buying per hundred',wanted,...lines].join('\n')}
 })
}

export function parcelTalk(g,site,mark,api){
 const {p,w}=g,id=site.id,b=p.bale,stored=w.parcels?.[id],choices=[]
 let text
 if(b){
  const {back,match,reward}=sale(b,id)
  text=parcels[b.from][0]+' from '+place(b.from)+'. '+place(b.to)+' will pay '+crowns(b.pay)+'.'
  choices.push({say:(back?'Return for ':match?'Deliver for ':'Sell here for ')+bundleText(reward),order:{sell:true}})
  if(!stored)choices.push({say:'Leave it here for safekeeping',order:{store:true}})
 }else{
  const [ware,,near,far]=parcels[id]
  text='“I have a buyer for these goods in each of two towns. Which way are you going?”'
  if(stored)choices.push({say:'Collect '+parcels[stored.from][0]+' for '+place(stored.to),order:{collect:true}})
  for(const to of [near,far])for(const coin of [true,false]){
   const {cost,pay}=quote(p,id,to,coin)
   choices.push({say:ware+' to '+place(to)+' · '+crowns(pay),extra:Math.round(distanceKm(id,to))+' km · Pay '+bundleText(cost),why:hasCost(p,cost)?'':'Short of supplies',order:{buy:to,coin}})
  }
 }
 choices.push({say:'Something else'})
 api.converse(site,{id:mark.id,face:mark.face,talk:{name:mark.talk.name,nodes:{first:{text,choices}}},
  pick(c){
   if(!c.order)api.converse(site,mark,undefined,{reset:true})
   else{api.send('market',{op:'parcel',from:id,...c.order});api.resume()}
   return true
  }})
}
