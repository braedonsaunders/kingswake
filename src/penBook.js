import {breeds,gate,isPen,nearGate,pairPrice} from '../shared/pens.js'
import {managed,sellers} from '../shared/livestock.js'
import {holdAt} from '../shared/stores.js'
import {DAY} from '../shared/holds.js'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function makePenBook(g,{send,modal,resume,began}){
 const act=(op,b,more={})=>{send('livestock',{op,id:b.id,...more});resume()}
 function open(at){
  const v=g.w.province,options=[],kind=at.kind,c=breeds[kind]
  let text='',title=c.name
  if(typeof at.id==='string'){
   title='Buy '+c.many
   const price=pairPrice(kind,at.id)
   text='A pair costs '+price+' crowns. You have '+g.p.gold+'. Choose a pen for delivery.'
   for(const b of v.builds)if(b.kind===kind&&managed(v,g.p,b)&&!(b.herd?.n>=2)){
    const n=b.herd?1:2,cost=Math.ceil(n*price/2),name=holdAt(v,b.x,b.z).name
    options.push([escape(name)+' · '+c.name+' #'+b.id+' · Buy '+n+' for '+cost+' crowns',()=>act('buy',b,{from:at.id}),cost>g.p.gold])
   }
   if(!options.length)text+=' Build a '+c.name.toLowerCase()+' in your town first. You need space for a new pair or a mate for a single animal.'
  }else{
   const b=at,s=b.herd,n=s?.n||0,h=holdAt(v,b.x,b.z)
   title=c.name+' · '+n+' of '+c.max
   text=c.produce+'. '
   if(!n)text+='Buy a pair at a farm or harbour with '+c.many+'. The seller delivers them here.'
   else{
    const fed=s.fed>g.w.time
    text+=(fed?'Fed. ':'Feed them to increase production. ')+(n===1?'Buy a mate to breed again. ':n<c.max?'Next birth in '+Math.max(1,Math.ceil((s.birth-g.w.time)/DAY*10)/10)+' days. ':'The pen is full. ')
    if(c.yield)text+='Produce goes to the town store twice a day. '
    text+='Assign an animal keeper in the town book for regular feeding.'
    if(managed(v,g.p,b)){
     options.push(['Add feed for one day',()=>act('feed',b),s.fed>g.w.time+DAY/2])
     options.push(['Take meat…',()=>{
      modal('Take meat?', '<p>This removes one '+c.one+' and adds '+c.meat+' food to the store in '+escape(h.name)+'.</p><button class="secondary" id="keepHerd">Cancel</button> <button class="action" id="takeMeat">Take meat</button>','Livestock')
      document.getElementById('keepHerd').onclick=()=>open(b)
      document.getElementById('takeMeat').onclick=()=>act('meat',b,{count:n})
     }])
    }
   }
  }
  began()
  modal(title,'<p>'+text+'</p>'+options.map(([label,,off],i)=>'<p><button class="secondary" data-pen="'+i+'" '+(off?'disabled':'')+'>'+label+'</button></p>').join(''),'Livestock')
  for(const el of document.querySelectorAll('[data-pen]'))el.onclick=options[el.dataset.pen][1]
 }
 return {near(q,add){
  const show=b=>{
   if(!nearGate(q,b))return
   const c=breeds[b.kind],sale=typeof b.id==='string'
   add(3,gate(b),{ahead:true,text:sale?'Buy '+c.many+' · '+pairPrice(b.kind,b.id)+' crowns a pair':c.name+' · '+(b.herd?.n||0)+' of '+c.max,go:()=>open(b)})
  }
  for(const b of sellers(g.shore,q))if(isPen(b))show(b)
  for(const b of g.w.province.builds)if(b.done&&isPen(b))show(b)
 }}
}
