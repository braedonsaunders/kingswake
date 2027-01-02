import {rigOf,worn,bunker,underSteam} from '../shared/iceFleet.js'
import {runnerWarning,towing} from '../shared/iceRig.js'
import {sailWind} from '../shared/navy.js'
import './ridePanel.css'
import {hints} from './controlHints.js'
import {cap,pad,buttonNames} from './pad.js'
import {track} from '../shared/roads.js'
import {machines,iceWarning,ahead} from '../shared/transport.js'
import {trunks} from '../shared/trunks.js'

const {abs,round}=Math
// A wheel can meet the edge before the middle of the axle.
function warning(chart,v){
 const line=iceWarning(chart,v)
 if(line||!v.onIce)return line
 const w=machines[v.kind].width
 for(const side of [-w,w]){
  const at=ahead(v,0,side)
  const edge=iceWarning(chart,{...at,kind:v.kind,yaw:v.yaw,v:v.v,onIce:true})
  if(edge)return edge
 }
 return ''
}
const key=(kb,button,action)=>'<span>'+(pad.on?cap(button):'<kbd>'+kb+'</kbd>')+' '+action+'</span>'
const name=k=>buttonNames[pad.map[k]]
const heading=yaw=>String((round(yaw*180/Math.PI)%360+360)%360).padStart(3,'0')+'°'
const put=(el,text)=>{if(el.content!==text){el.content=text;el.innerHTML=text}}

function boiler(v,t){
 if(!(v.fuel>0))return 'Hand drive · Load timber or charcoal'
 if(v.boilAt>t)return 'Steam in '+Math.ceil(v.boilAt-t)+' s · Hand drive'
 const s=Math.ceil(v.fuel)
 return 'Steam · '+Math.floor(s/60)+'m '+s%60+'s'
}

export function ridePanel(g){
 const panel=document.createElement('div')
 panel.id='ride-ui';panel.hidden=true
 document.getElementById(panel.id)?.remove()
 panel.innerHTML='<div class="ride-readout"></div><div class="ride-help"></div><div class="ride-advice"></div>'
 const [readout,help,advice]=panel.children
 document.body.append(panel)
 let scanned=-1,iceLine='',lastRig
 function draw(v,chart){
  panel.hidden=!v||g.clean||g.mode!=='play'
  if(panel.hidden)return
  const wagon=v.kind==='wagon',horse=v.kind==='horse',speed=abs(v.v),km=round(speed*3.6)
  const runner=rigOf(v),wind=runner&&sailWind(v,g.w.time)
  const state=runner?(v.rightAt>g.w.time?'Righting · '+Math.ceil(v.rightAt-g.w.time)+' s':v.haulingUntil>g.w.time?'Hauling out · '+Math.ceil(v.haulingUntil-g.w.time)+' s':(towing(v)?'Towing · ':'')+(runner.engine?boiler(v,g.w.time):wind.speed===0?'Calm':'Wind to '+heading(wind.yaw))):v.leaving?(horse?'Stopping to dismount':'Stopping to get off'):v.v<-.05?'Reverse':v.onIce?(machines[v.kind].team?'Sleigh':'On ice'):wagon?(track(v.x,v.z)?'Road':'Off road'):speed<.1?'Still':speed<3?'Walk':speed<6?'Trot':'Gallop'
  put(readout,'<div class="ride-main"><div><small>'+machines[v.kind].name+'</small><span>'+heading(v.yaw)+' · '+state+'</span></div><strong>'+(runner?round(speed/.44704):km)+' <small>'+(runner?'mph':'km/h')+'</small></strong></div>')
  const still=speed<.45
  const drive=['W',wagon?'Open steam':'Ride','RT']
  const rows=v.passenger?[...v.free?[['R',wagon||runner?'Take the tiller':'Take the reins',name('wheel')]]:[],['E','Get off',name('interact')]]:
   runner?[['W',runner.engine?(underSteam(v,g.w.time)?'Open steam':'Hand drive'):'Sheet in','RT'],still?['E','Get off',name('interact')]:['S','Drag brake','LT']]:
   still?[drive,['E',horse?'Dismount':'Get off',name('interact')],['I',trunks[v.kind].name,name('book')]]:
   horse?[['Alt',pad.on?'Walk (half)':'Walk','RT'],['E','Stop & dismount',name('interact')]]:[['S','Brake / reverse','LT'],['E','Stop & get off',name('interact')]]
  if(runner?.mounts&&(v.kind!=='steam'||speed>=.15||v.passenger))rows.splice(v.passenger?0:1,0,['G',v.powder?'Powder':'Crossbow',name('next')])
  if(runner?.engine&&!v.passenger){
   // Only two hints fit. Teach the rack and fire together when empty.
   if(still&&!(v.fuel>0))rows.unshift(['I','Stern rack',name('book')])
   else if(v.kind==='steam'&&speed<.1)rows.splice(1,0,['R','Change gun',name('wheel')])
   if((still&&(v.fuel||0)<=bunker-60)||!(v.fuel>60))rows.unshift(['B','Stoke',name('prev')])
  }
  put(help,hints(g,'ride/'+v.kind+'/'+pad.on+'/'+(v.passenger?'along'+(v.free?'/free':''):still?'park':'move'),rows).map(([k,t,b])=>key(k,b,t)).join(''))
  help.hidden=!help.content
  if(runner&&(lastRig!==v.id||g.clock-scanned>=.08)){
   iceLine=runnerWarning(chart,v);scanned=g.clock;lastRig=v.id
  }
  const line=runner&&still&&worn(v)?'Overhaul due · Open Workshop beside the rig':runner&&Math.abs(v.roll)>.16?'Runner lifting · Ease the sheet!':(runner?iceLine:warning(chart,v))||(v.leaving?(horse?'Stopping to dismount':'Stopping to get off'):'')
  const reload=runner?.mounts&&Math.min(...runner.mounts.map((_,i)=>(v.reload?.[i]||0)-g.w.time))
  put(advice,line||(reload>0?'Swivel · '+Math.ceil(reload)+' s':''))

 }
 return {draw,hide(){panel.hidden=true}}
}
