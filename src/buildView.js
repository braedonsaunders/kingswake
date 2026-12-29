import {suppliesAt} from '../shared/goods.js'
import './buildView.css'
import {cap} from './pad.js'
import {bases,icons,trades,tradeNames,finishes,storeyed} from './joinery.js'
import {plans} from '../shared/rules.js'
import {panels,materials,paints,costOf,turned} from '../shared/joinery.js'
import {supportsStilts} from '../shared/foundation.js'

const panelName=k=>bases[k]||panels[k][0]
const key=(k,label)=>`<span><kbd>${k}</kbd> ${label}</span>`
const tool=k=>`<svg aria-hidden="true" viewBox="0 0 33 24"><path d="${icons[k]}"/></svg>`
// One place on the bar for each trade, showing the piece last taken from it.
const trade=k=>trades.findIndex(t=>t.includes(k)),held=(h,i)=>h?.last?.[i]||trades[i][0]
export const panelWheel=trades.map((t,i)=>({name:tradeNames[i],icon:tool(t[0]),code:'Digit'+(i+1),note:t.length>1?t.length+' pieces':''}))
const buttons=trades.map((t,i)=>`<div data-part="${i}"><small>${i+1}</small><i>${tool(t[0])}</i>${t.length>1?'<em>'+'<b></b>'.repeat(t.length)+'</em>':''}</div>`).join('')
const type=h=>h&&!h.base&&panels[h.kind][1]
const finish=h=>h?.kind==='ladder'||h?.kind==='steps'?null:({edge:'wall',roof:'roof',trim:'paint'})[type(h)]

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
 const step=s.snap&&s.kind==='deck'?3:.5
 p.x+=[0,step,0,-step][r];p.z+=[-step,0,step,0][r]
 delete p.tie
 s.ghost=null
}
export function buildKey(g,k,trigger){
 const s=g.survey,h=s.house
 const at=/^Digit[1-9]$/.test(k)?Number(k.at(-1))-1:-1
 if(!s.palette&&k==='KeyF')pinPlan(g)
 else if(!s.palette&&s.pin?.x!=null&&k.startsWith('Arrow')){
  nudge(g,['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k))
 }else if(at>=0){
  // The same key again takes the next piece of the same trade.
  const list=trades[at],was=h&&trade(h.kind)===at?h.kind:null
  if(!h)trigger('house')
  trigger('join-tool-'+(was?list[(list.indexOf(was)+1)%list.length]:held(h,at)))
 }else if(k==='KeyQ'&&finish(h)){
  const part=finish(h),list=finishes[part]
  trigger('join-'+part+'-'+list[(list.indexOf(h[part])+1)%list.length])
 }else if(k==='KeyE'&&h&&(storeyed(h)||type(h)==='roof'))trigger('join-up')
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
 trigger('join-tool-'+p.kind)
 if(p.r!=null){s.r=(b.r+p.r)&3;h.turned=true}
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
 const cost=group?t?.cost||costOf({kind:h.kind,mat:style&&style!=='paint'?h[style]:null}):s.site?.cost||plans[s.kind].cost
 const tone=style&&(style==='paint'?paints:materials)[h[style]][0]
 const turn=!group||turned(h.kind)
 const supports=!group&&supportsStilts(s.kind)
 const adjustable=s.trestle||h?.kind==='block'
 const status=s.error==='Already fitted'?'fitted':s.error?'blocked':'ready'
 if(el.dataset.status!==status)el.dataset.status=status
 const detail=[tone,!group&&s.kind==='harbour'&&s.site?.span&&'Berth up to '+s.site.span+' m',group&&storeyed(h)&&h.up&&'Storey above',group==='roof'&&h.raise&&(h.raise>0?'One storey higher':'One storey lower'),turn&&(group!=='roof'||h.turned)&&s.r*90+'°',
  !group&&(s.site?.tied?'Level matched':s.snap&&s.kind==='deck'?'3 m grid':s.snapped?'Snapped':!s.snap?'Free placement':''),
  !group&&adjustable&&!s.site?.tied&&'+'+(s.rise*.5).toFixed(1)+' m',!group&&s.site?.cut&&'Cuts '+s.site.cut.toFixed(1)+' m into the ground'].filter(Boolean).join(' · ')
 const fee=status!=='fitted'&&Object.keys(cost).length?stock(cost,suppliesAt(g.w,g.p,s.ghost),true):''
 const refund=t?.credit&&Object.keys(t.credit).length?' + '+stock(t.credit):''
 const badge=!h?`<img src="/art/plans/${s.kind}.webp" alt="">`:''
 const active=h?.kind||''
 if(el.dataset.selected!==active){
  el.dataset.selected=active
  for(const a of el.querySelectorAll('[data-part]')){
   const i=+a.dataset.part,on=h&&trade(h.kind)===i,k=on?h.kind:held(h,i)
   a.classList.toggle('chosen',!!on);a.querySelector('i').innerHTML=tool(k)
   a.querySelectorAll('em b').forEach((d,n)=>d.classList.toggle('on',trades[i][n]===k))
  }
 }
 const label=name
 write('build-piece',badge+'<strong>'+label+'</strong>'+(detail?'<span>'+detail+'</span>':'')+fee+refund)
 const action=group?(t?.old?'Replace '+panelName(t.old).toLowerCase():'Fit'):'Place'
 const extra=t?.label||(s.clears?'Clears '+s.clears:'')
 const prompt=(s.pin?'<b>Pinned</b> &nbsp;·&nbsp; ':'')+(s.error||(pad?cap('RT')+' '+action:key('Click',action))+(extra?' &nbsp;·&nbsp; '+extra:''))
 write('build-action',prompt)
 if(pad){
  const guide=(k,text)=>'<span>'+k.split(' ').map(cap).join('')+' '+text+'</span>'
  write('build-keys',[
   guide('Y','Pieces'),guide('LB RB','Cycle'),guide('LT','Fine aim'),guide('L3',s.pin?'Unpin':'Pin'),
   turn&&guide('X','Turn'),group==='edge'&&guide('X','Edge'),style&&guide('Left',style==='paint'?'Paint':'Material'),
   h&&(storeyed(h)||group==='roof')&&guide('Right','Storey'),
   t?.old&&guide('Down','Copy'),!group&&(s.pin?guide('Pad','Nudge'):guide('Left','Snap')),
   supports&&!s.pin&&guide('Right','Trestles'),supports&&adjustable&&!s.pin&&guide('Up Down','Height')
  ].filter(Boolean).join(''))
 }else write('build-keys',[
  key('Wheel',h?'Piece':'Plan'),key('F',s.pin?'Unpin':'Pin'),!group&&s.pin&&key('Arrows','Nudge'),turn&&key('R','Rotate'),group==='edge'&&key('R','Edge'),style&&key('Q',style==='paint'?'Paint':'Material'),
  h&&(storeyed(h)||group==='roof')&&key('E','Storey'),
  t?.old&&key('MMB','Copy'),!group&&key('Z',s.snap?'Snap on':'Snap off'),supports&&key('T','Trestles'),
  supports&&adjustable&&key('[ ]','Height')
 ].filter(Boolean).join(''))
}

// Holding the button lays on along a row: the same piece, the same way round, on
// every free place the sight passes. It never replaces anything by itself.
export function layOn(g,down,place){
 const s=g.survey,h=s?.house
 if(g.mode!=='survey'||!s.first||s.palette||!down||s.pin||!h)return s&&(s.run=null)
 const a=!h.base&&h.target?.action,edge=a&&type(h)==='edge',b=a&&g.w.province.builds.find(b=>b.id===a.id)
 const at=h.base?s.ghost&&s.ghost.x+'/'+s.ghost.z:a&&a.id+a.slot,way=edge&&b?(b.r+ +a.slot[2])%2+a.slot[1]:''
 const now=performance.now()
 if(!s.run||s.run.kind!==h.kind)return s.run={kind:h.kind,way,next:now+260,done:new Set([at]),last:h.base&&s.ghost&&{x:s.ghost.x,z:s.ghost.z}}
 if(!at||s.error||s.run.done.has(at)||way!==s.run.way||now<s.run.next||a&&b?.joinery?.[a.slot])return
 // A floor goes on from the last bay laid, not wherever the eye wanders.
 if(h.base){const l=s.run.last;if(!l||Math.abs(Math.abs(s.ghost.x-l.x)+Math.abs(s.ghost.z-l.z)-3)>.1)return;s.run.last={x:s.ghost.x,z:s.ghost.z}}
 s.run.done.add(at);s.run.next=now+120;place()
}
