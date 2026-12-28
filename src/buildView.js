import {suppliesAt} from '../shared/goods.js'
import './buildView.css'
import {cap} from './pad.js'
import {bases,icons} from './joinery.js'
import {plans} from '../shared/rules.js'
import {panels,materials,paints,costOf} from '../shared/joinery.js'
import {supportsStilts} from '../shared/foundation.js'

const quick=['deck','wall','window','door','arch','rail','stairs','loft','gable']
const panelName=k=>bases[k]||panels[k][0]
const key=(k,label)=>`<span><kbd>${k}</kbd> ${label}</span>`
const tool=k=>`<svg aria-hidden="true" viewBox="0 0 33 24"><path d="${icons[k]}"/></svg>`
export const panelWheel=quick.map((k,i)=>({name:panelName(k),icon:tool(k),code:'Digit'+(i+1),note:'House · 3 m'}))
const buttons=quick.map((k,i)=>`<div data-part="${k}"><small>${i+1}</small>${tool(k)}</div>`).join('')
const choices={
 wall:['timber','lime','stone'],roof:['shake','slate','copper'],paint:['sound','ember','moss','ink']
}
const type=h=>h&&!h.base&&panels[h.kind][1]
const finish=h=>h?.kind==='ladder'?null:({edge:'wall',roof:'roof',trim:'paint'})[type(h)]

export function pinPlan(g){
 const s=g.survey,a=s.house?.target?.action
 if(s.pin){s.pin=null;return}
 if(!s.ghost)return
 if(type(s.house)){
  if(a)s.pin={id:a.id,r:Number(a.slot[2])||0}
 }else{
  const {x,z,tie}=s.ghost
  s.pin={x,z,tie}
 }
}
export function nudge(g,dir){
 const s=g.survey,p=s.pin
 if(!p||p.id!=null)return
 const r=(Math.round(g.walker.yaw*2/Math.PI)+dir)&3
 p.x+=[0,.5,0,-.5][r];p.z+=[-.5,0,.5,0][r]
 delete p.tie
 s.ghost=null
}
export function buildKey(g,k,trigger){
 const s=g.survey,h=s.house
 const piece=/^Digit[1-9]$/.test(k)&&quick[Number(k.at(-1))-1]
 if(!s.palette&&k==='KeyF')pinPlan(g)
 else if(!s.palette&&s.pin?.x!=null&&k.startsWith('Arrow')){
  nudge(g,['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k))
 }else if(piece){
  if(!h)trigger('house')
  trigger('join-tool-'+piece)
 }else if(k==='KeyQ'&&finish(h)){
  const part=finish(h),list=choices[part]
  trigger('join-'+part+'-'+list[(list.indexOf(h[part])+1)%list.length])
 }else if(k==='KeyE'&&type(h)==='edge'&&h.kind!=='ladder')trigger('join-level-'+(1-h.level))
 else if(k==='KeyX'&&type(h))trigger('join-strip')
 else return false
 return true
}

// Match the piece on the sight, including its finish and compass bearing.
export function samplePiece(g,trigger){
 const s=g.survey,h=s.house,a=h?.target?.action
 if(!a)return
 const b=g.w.province.builds.find(b=>b.id===a.id)
 const p=b?.joinery?.[a.slot]
 if(!p)return
 if(p.mat)h[a.slot==='roof'?'roof':'wall']=p.mat
 if(p.paint)h.paint=p.paint
 if(p.r!=null)s.r=(b.r+p.r)&3
 trigger('join-tool-'+p.kind)
}

export function buildOverlay(el,s,pad){
 el.dataset.control=pad?'pad':'mouse'
 const command=(k,label)=>pad?'<span>'+cap(k)+' '+label+'</span>':key(k,label)
 el.classList.toggle('aiming',s.first&&!s.palette)
 if(!s.first||s.palette){
  const toggle=`<button data-do="build-view">${command(pad?'R3':'V',s.first?'Aerial view':'First person')}</button>`
  const aim=s.first?`<button data-do="build-menu">${command(pad?'View':'Tab','Back to building')}</button>`:''
  el.insertAdjacentHTML('beforeend','<div class="build-switch">'+aim+toggle+'</div>')
  if(s.first)el.querySelector('#plan-msg').hidden=true
  return
 }
 el.innerHTML=`<div class="build-sight"><i></i></div>
  <div class="build-switch">${pad?command('View','Plans')+command('R3','Aerial view')+command('B','Done'):key('Tab','Plans')+key('V','Aerial view')+key('B','Done')}</div>
  <div class="build-dock${pad?' with-pad':''}">
   <div id="build-action"></div>
   <div id="build-piece"></div>
   <div class="build-bar">${buttons}</div>
   <div id="build-keys"></div>
  </div>`
}

export function buildHUD(g,write,stock,pad){
 const s=g.survey,h=s.house,t=h?.target,group=type(h),style=finish(h)
 const el=document.getElementById('planner')
 const name=h?panelName(h.kind):plans[s.kind].name
 const cost=group?t?.cost||(h.strip?{}:costOf({kind:h.kind,mat:style&&style!=='paint'?h[style]:null})):s.site?.cost||plans[s.kind].cost
 const tone=style&&(style==='paint'?paints:materials)[h[style]][0]
 const turn=!group||['stairs','parquet','pine','gable','shed'].includes(h.kind)
 const supports=!group&&supportsStilts(s.kind)
 const status=s.error==='Already fitted'?'fitted':s.error?'blocked':h?.strip?'strip':'ready'
 if(el.dataset.status!==status)el.dataset.status=status
 const detail=[tone,group==='edge'&&(h.level?'Upper':'Ground'),turn&&s.r*90+'°',
  !group&&(s.site?.tied?'Level matched':s.snapped?'Snapped':!s.snap?'Free placement':''),
  !group&&s.trestle&&!s.site?.tied&&'+'+(s.rise*.5).toFixed(1)+' m'].filter(Boolean).join(' · ')
 const fee=status!=='fitted'&&Object.keys(cost).length?stock(cost,suppliesAt(g.w,g.p,s.ghost),true):''
 const refund=t?.credit&&Object.keys(t.credit).length?' + '+stock(t.credit):''
 const badge=!h?`<img src="/art/plans/${s.kind}.webp" alt="">`:!quick.includes(h.kind)?tool(h.kind):''
 const active=h?.kind||''
 if(el.dataset.selected!==active){
  el.dataset.selected=active
  for(const a of el.querySelectorAll('[data-part]'))a.classList.toggle('chosen',a.dataset.part===active)
 }
 const label=h?.strip?'Strip '+(t?.old?panelName(t.old):name):name
 write('build-piece',badge+'<strong>'+label+'</strong>'+(detail?'<span>'+detail+'</span>':'')+fee+refund)
 const action=group?(h.strip?'Strip':t?.old?'Replace '+panelName(t.old).toLowerCase():'Fit'):'Place'
 const extra=t?.label||(s.clears?'Clears '+s.clears:'')
 const prompt=(s.pin?'<b>Pinned</b> &nbsp;·&nbsp; ':'')+(s.error||(pad?cap('RT')+' '+action:key('Click',action))+(extra?' &nbsp;·&nbsp; '+extra:''))
 write('build-action',prompt)
 if(pad){
  const guide=(k,text)=>'<span>'+k.split(' ').map(cap).join('')+' '+text+'</span>'
  write('build-keys',[
   guide('Y','Pieces'),guide('LB RB','Cycle'),guide('LT','Fine aim'),guide('L3',s.pin?'Unpin':'Pin'),
   turn&&guide('X','Turn'),group==='edge'&&guide('X','Edge'),style&&guide('Left',style==='paint'?'Paint':'Material'),
   group==='edge'&&h.kind!=='ladder'&&guide('Right','Storey'),group&&guide('Up',h.strip?'Fit':'Strip'),
   t?.old&&guide('Down','Copy'),!group&&(s.pin?guide('Pad','Nudge'):guide('Left','Snap')),
   supports&&!s.pin&&guide('Right','Trestles'),supports&&s.trestle&&!s.pin&&guide('Up Down','Height')
  ].filter(Boolean).join(''))
 }else write('build-keys',[
  key('Wheel',h?'Piece':'Plan'),key('F',s.pin?'Unpin':'Pin'),!group&&s.pin&&key('Arrows','Nudge'),turn&&key('R','Rotate'),group==='edge'&&key('R','Edge'),style&&key('Q',style==='paint'?'Paint':'Material'),
  group==='edge'&&h.kind!=='ladder'&&key('E','Storey'),group&&key('X',h.strip?'Fit':'Strip'),
  t?.old&&key('MMB','Copy'),!group&&key('Z',s.snap?'Snap on':'Snap off'),supports&&key('T','Trestles'),
  supports&&s.trestle&&key('[ ]','Height')
 ].filter(Boolean).join(''))
}
