// Plane boathouse assembly & launch panel. Shows the four build stages,
// required bench-crafted components, live stock counts, and launch controls.
import './planeYard.css'
import {planeParts,planeStages,planeStageOf,nextPlaneStage,planePaints} from '../shared/planeCraft.js'
import {learned} from '../shared/workshop.js'
import {suppliesAt,cargoNames,manages} from '../shared/goods.js'
import {holdAt} from '../shared/holds.js'
import {paints} from '../shared/dealers.js'
import {distance} from '../shared/rules.js'
import {icon} from './icons.js'
import {picture} from './pocket.js'

const safe=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const called=k=>k==='gold'?'Crowns':planeParts[k]?.name||(cargoNames[k]?cargoNames[k][0].toUpperCase()+cargoNames[k].slice(1):k)
const badge=k=>k==='gold'?icon('gold'):picture(k)

export function makePlaneYard(g,{modal,resume,send,btn,page}){
 let current=null,paint='cream',chosenName='',drawn=''
 const find=()=>g.w?.province?.builds?.find(o=>o.id===current&&o.done&&o.kind==='airSlip')||null
 const near=()=>{
  const q=g.walker,v=g.w?.province
  if(!q||!v||q.ride||q.swim||q.deck)return null
  let best=null,far=8.6
  for(const b of v.builds){
   if(!b.done||b.kind!=='airSlip')continue
   const d=distance(q,b)
   if(d<far){far=d;best=b}
  }
  return best
 }
 const prompt=b=>{
  const next=nextPlaneStage(b),s=planeStageOf(b)
  return 'Plane boathouse  ·  '+(next?next.verb+(s?' ('+s+'/'+planeStages.length+')':''):'Launch floatplane')
 }
 function draw(){
  const b=find(),h=b&&holdAt(g.w.province,b.x,b.z)
  if(!b||!h){current=null;return resume()}
  const stage=planeStageOf(b),next=nextPlaneStage(b),known=learned(g.w.workshop,'flight')
  const have=suppliesAt(g.w,g.p,b),may=manages(h,g.p)
  const key=[b.id,stage,b.joinRev||0,known?1:0,may?1:0,paint,...Object.keys(next?.cost||{}).map(k=>have[k]||0)].join('/')
  if(key===drawn)return
  drawn=key
  const steps=planeStages.map(o=>{
   const done=stage>=o.stage,now=stage+1===o.stage
   return `<div class="py-step ${done?'done':now?'now':''}"><span>${done?'✓':o.stage}</span><div><strong>${o.name}</strong><small>${o.desc}</small></div></div>`
  }).join('')
  let foot=''
  if(!may){
   foot='<p class="py-note">Only this town’s builders can assemble or launch here.</p>'
  }else if(next){
   const pills=Object.entries(next.cost).map(([k,n])=>{
    const got=have[k]||0,short=got<n
    return `<span class="py-cost ${short?'short':''}">${badge(k)}${called(k)} <b>${got} / ${n}</b></span>`
   }).join('')
   const can=known&&Object.entries(next.cost).every(([k,n])=>(have[k]||0)>=n)
   foot=`<div class="py-need"><h4>Stage ${next.stage} of ${planeStages.length} · ${next.name}</h4><div class="py-costs">${pills}</div>${known?'':'<p class="py-warn">Study <b>Aviation</b> at a workshop table first (reached through Smithing).</p>'}<div class="py-actions"><button class="action" data-py="build" ${can?'':'disabled'}>${next.verb}</button>${btn('Close','resume','small')}</div></div>`
  }else{
   const defName=chosenName||(h.name.split(' ')[0]+' Flyer').slice(0,26)
   const swatches=planePaints.map(c=>{
    const hex='#'+(paints[c]||0xd8c79a).toString(16).padStart(6,'0')
    return `<button type="button" class="py-swatch ${c===paint?'on':''}" data-py="paint:${c}" title="${c}" style="--c:${hex}"></button>`
   }).join('')
   foot=`<div class="py-launch"><h4>Ready for launch</h4><label class="py-name"><span>Name</span><input type="text" maxlength="26" value="${safe(defName)}" id="py-name"></label><div class="py-paints"><span>Livery</span><div>${swatches}</div></div><div class="py-actions"><button class="action" data-py="launch">Launch floatplane</button>${btn('Close','resume','small')}</div></div>`
  }
  modal(h.name+' · Plane boathouse',`<div class="py-body"><div class="py-steps">${steps}</div>${foot}</div>`,'Slipway · '+stage+' / '+planeStages.length)
  page('planeYard')
  const panel=document.getElementById('dialog')?.firstChild
  if(!panel)return
  const inp=panel.querySelector('#py-name')
  if(inp)inp.oninput=()=>{chosenName=inp.value}
  panel.onclick=e=>{
   const el=e.target.closest('[data-py]')
   if(!el)return
   const act=el.dataset.py
   if(act==='build'){send('hold',{hold:h.id,b:b.id,op:'plane-build'});g.sound?.play('build',.6)}
   else if(act==='launch'){
    const name=(panel.querySelector('#py-name')?.value||chosenName||'').trim()
    send('hold',{hold:h.id,b:b.id,op:'plane-launch',paint,name})
    g.sound?.play('build',.7)
    current=null;drawn='';resume()
   }else if(act.startsWith('paint:')){
    paint=act.slice(6);drawn='';draw()
   }
  }
 }
 function open(b){
  if(!b)return
  current=b.id;drawn='';chosenName=''
  draw()
 }
 return {near,prompt,open,update:()=>{if(current!=null)draw()},close:()=>{current=null;drawn=''}}
}
