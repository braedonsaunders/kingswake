import {shapes,kit,levelWork} from './earthBrush.js'
import {brushAt} from '../shared/rules.js'
import {ladderPlan,trackPlan,trackSection} from '../shared/mineWorks.js'
import {makeWheel} from './wheelStep.js'
import {pad,cap,buttonNames} from './pad.js'
import {earthArt} from './earthArt.js'
import './earthTools.css'

const labels={wood:'Timber',ore:'Iron',tools:'Tools',ammo:'Ammo'}
const key=(name,k)=>pad.on?cap(buttonNames[pad.map[name]]):'<kbd>'+k+'</kbd>'
const badge=earthArt('kit')
export const kitSlot=selected=>'<div class="slot et-kit'+(selected?' selected':'')+'" title="Miner’s kit"><b>9</b>'+badge+'</div>'

export function earthTools(g,{lamp}){
 const el=document.createElement('section')
 el.id='earth-tools';el.hidden=true
 document.body.append(el)
 let current=shapes[0],spade=current,belt=kit[0],index=0,drag=0,last=0
 const widths=new Map(),wheel=makeWheel()
 let original,controller
 const list=()=>current[3]?kit:shapes
 const allowed=()=>g.mode==='play'&&g.p?.tool==='shovel'&&g.walker&&!g.walker.rung&&!g.walker.ride&&!g.swim&&!g.clean
 function choose(item){
  if(item[0]==='lamp')return lamp()
  widths.set(current,g.width)
  current=item
  if(item[3])belt=item
  else spade=item
  g.stroke=item[2];g.width=widths.get(item)
 }
 function quote(item){
  let [id,,stroke,cost]=item
  if(!cost){
   const b=brushAt(stroke,current===item?g.width:widths.get(item))
   if(b.shaft)return (b.r*2).toFixed(1)+' × '+(b.r*2).toFixed(1)+' m'
   return ((id==='fill'?b.fill:b.r)*2).toFixed(1)+' m wide'
  }
  let length=''
  if(id==='ladder'||id==='cart'){
   const plan=(id==='ladder'?ladderPlan:trackPlan)(g.shore,g.w.province,g.walker,id==='ladder'?undefined:{x:g.walker.x,z:g.walker.z,yaw:g.walker.yaw,most:trackSection})
   if(typeof plan!=='string'){
    cost={wood:plan.wood,...plan.ore?{ore:plan.ore}:{}}
    length=(plan.length??Math.round(plan.next.y1-plan.next.y0))+' m · '
   }else length=id==='ladder'?'Per 5 m · ':'First 4 m · '
  }
  return length+Object.entries(cost).map(([k,n])=>{
   const have=g.p.goods[k]||0
   return labels[k]+' <b class="'+(have<n?'short':'')+'">'+have+' / '+n+'</b>'
  }).join(' &nbsp; ')
 }
 function draw(){
  const all=list(),item=all[index],mine=all===kit
  controller=pad.on
  el.innerHTML='<header><strong>'+(mine?'Miner’s kit':'Spade')+'</strong><i></i><span>'+(mine?'Have / need &nbsp; ':'')+quote(item)+'</span></header>'+
   '<div>'+all.map(([id,name],i)=>'<button data-id="'+id+'" aria-pressed="'+(index===i)+'">'+earthArt(id)+name+'</button>').join('')+'</div>'+
   '<footer>'+(pad.on?key('map')+key('quests')+' Browse &nbsp; '+key('jump')+' Choose &nbsp; '+key('dodge')+' Back':'<kbd>←</kbd><kbd>→</kbd> Browse &nbsp; <kbd>Enter</kbd> Choose &nbsp; <kbd>Esc</kbd> Back')+'</footer>'
 }
 function close(yes=false){
  if(el.hidden)return
  el.hidden=true;document.body.classList.remove('et-open')
  if(yes&&allowed())choose(list()[index])
  else choose(original)
 }
 function open(){
  if(!allowed())return
  original=current;index=list().indexOf(current);drag=0;last=0
  el.hidden=false;document.body.classList.add('et-open');draw()
 }
 function focus(i){
  if(i===index)return
  index=i
  if(list()===shapes)choose(shapes[i])
  draw()
  if(pad.on)pad.rumble(0,.1,22)
 }
 const turn=n=>focus((index+n+list().length)%list().length)
 addEventListener('pointermove',e=>{
  if(el.hidden)return
  e.stopImmediatePropagation()
  if(document.pointerLockElement){
   drag+=e.movementX
   if(Math.abs(drag)>36){turn(Math.sign(drag));drag=0}
  }else{
   const hit=e.target.closest?.('#earth-tools button')
   if(hit)focus(list().findIndex(x=>x[0]===hit.dataset.id))
  }
 },true)
 addEventListener('wheel',e=>{
  if(el.hidden)return
  e.stopImmediatePropagation();e.preventDefault();turn(wheel(e,'earth'))
 },{capture:true,passive:false})
 addEventListener('mousedown',e=>{if(!el.hidden){e.stopImmediatePropagation();close(e.button===0)}},true)
 addEventListener('blur',()=>close())
 return {
  // The size, how to change it, and the height where there is one. The same
  // words and the same keys for every shape.
  measure(d){
   const size=quote(current)+' &nbsp; '+(pad.on?key('map')+key('quests'):'<kbd>[</kbd><kbd>]</kbd>')+' Size'
   if(!['level','ramp','steps'].includes(this.id))return size
   const more=' &nbsp; '+(pad.on?key('scope')+' + '+key('map')+key('quests'):'<kbd>Shift</kbd>')+' Height'
   if(this.id==='level'){const change=levelWork(d);return (change?change+' &nbsp;·&nbsp; ':'')+size+more+' &nbsp; '+key('scope','X')+(g.level?' Release':' Set here')}
   const l=d.hit?.lane,by=l&&Math.abs(l.rise)
   return (l?(by<.05?'Level':(l.rise>0?'Up ':'Down ')+by.toFixed(1)+' m')+' over '+l.far.toFixed(1)+' m &nbsp;·&nbsp; ':'')+size+more+(g.rise==null?'':' &nbsp; '+key('scope','X')+' To where I look')
  },
  detail(d){
   if(d.reason==='cut')return d.prompt
   if(d.reason==='aim')return d.prompt||'Aim at nearby ground'
   if(d.reason&&d.reason!=='grade'&&d.hit)return ({roof:'Low roof',foundation:'Foundation',cave:'Protected cave',town:'Town ground',crew:'Occupied',hull:'Ship nearby',patch:'Ground full',archive:'Ground full',bedrock:'Bedrock'})[d.reason]||'Protected ground'
   if(this.id==='tunnel')return this.measure(d)+' &nbsp;·&nbsp; Hold '+key('attack','Click')+' and advance'
   if(this.id==='dig')return this.measure(d)+' &nbsp;·&nbsp; Choose Tunnel for a passage'
   if(!this.kit)return this.measure(d)
   if(this.id==='steam')return 'Hand pump upgrade · '+quote(current)
   if(this.id==='blast')return '5 s fuse · Stand back 6 m'
   return quote(current)
  },
  open,close,get active(){return !el.hidden},
  get kit(){return !!current[3]},get id(){return current[0]},get name(){return current[1]},
  equip(mine){close();choose(mine?belt:spade)},
  shortcut(stroke){const item=[...shapes,...kit].find(x=>x[2]===stroke);if(item)choose(item)},
  key(code){
   if(el.hidden)return false
   if(['Enter','KeyE','Space'].includes(code))close(true)
   else if(code==='Escape')close()
   else if(code==='ArrowLeft'||code==='KeyA')turn(-1)
   else if(code==='ArrowRight'||code==='KeyD'||code==='KeyR')turn(1)
   else if(/^Digit[1-9]$/.test(code)&&list()[+code[5]-1]){index=+code[5]-1;close(true)}
   return true
  },
  tick(){
   if(el.hidden)return false
   if(!allowed()){close();return false}
   if(controller!==pad.on)draw()
   if(pad.on){
    const stick=Math.abs(pad.L.x)>.55?Math.sign(pad.L.x):0
    if(pad.hit('dodge')||pad.hit('menu'))close()
    else if(pad.hit('jump')||pad.hit('interact')||pad.hit('attack'))close(true)
    else if(pad.hit('map')||pad.hit('prev'))turn(-1)
    else if(pad.hit('quests')||pad.hit('next'))turn(1)
    else if(stick&&performance.now()>last){turn(stick);last=performance.now()+210}
    if(el.hidden)pad.clear()
   }
   return true
  }
 }
}
