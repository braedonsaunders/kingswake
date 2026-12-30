import './ridePanel.css'
import {hints} from './controlHints.js'
import {Vector3} from 'three'
import {cap,pad,buttonNames} from './pad.js'
import {track} from '../shared/roads.js'
import {machines,iceWarning,ahead} from '../shared/transport.js'
import {tied,boiler,perLog,lowSteam,steamLeft} from '../shared/floatplane.js'
import {wing} from '../shared/flying.js'
import {lessonSteps} from '../shared/planeLesson.js'
import {trunks,trunkOf} from '../shared/trunks.js'
import {sites} from '../shared/sites.js'
import {places} from '../shared/gazetteer.js'

const {abs,hypot,round,min,max}=Math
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
const meter=(label,text,k,low)=>'<div class="ride-meter'+(low?' low':'')+'"><span>'+label+'</span><i><b style="width:'+max(0,min(100,round(100*k)))+'%"></b></i><strong>'+text+'</strong></div>'
const put=(el,text)=>{if(el.content!==text){el.content=text;el.innerHTML=text}}
const padLine=text=>text.replace(/\{(\w+)\}/g,(_,k)=>cap(pad.map[k]!=null?name(k):k))

export function ridePanel(g,{skip}={}){
 const panel=document.createElement('div'),pos=new Vector3(),pins=[]
 panel.id='ride-ui';panel.hidden=true
 document.getElementById(panel.id)?.remove()
 panel.innerHTML='<div class="ride-readout"></div><div class="ride-help"></div><div class="ride-advice"></div><div class="ride-lesson" hidden></div>'
 const [readout,help,advice,lesson]=panel.children
 lesson.onclick=e=>{if(e.target.closest('.ride-skip'))skip?.()}
 document.body.append(panel)
 let landmarks
 function names(cam,chart,active){
  const picked=[]
  if(active){
   landmarks??=[...chart.ports.map(o=>({x:o.landX,z:o.landZ,name:o.name,town:true})),...sites.filter(o=>!o.small&&!o.uncharted),...places.filter(o=>o.weight>=2)]
   const q=cam.position,seen=[]
   cam.updateMatrixWorld()
   for(const o of [...(g.w.province.holds||[]),...landmarks]){
    const d=hypot(o.x-q.x,o.z-q.z),town=o.town||o.grade!=null
    if(d<15||d>(town?13500:3400)||!o.name)continue
    pos.set(o.x,max(0,o.y??chart.height(o.x,o.z))+min(48,8+d*.012),o.z).project(cam)
    if(pos.z<0||pos.z>1||abs(pos.x)>.83||pos.y>.73||pos.y<-.52)continue
    seen.push({x:(pos.x+1)*innerWidth/2,y:(1-pos.y)*innerHeight/2,town,d,text:o.name})
   }
   seen.sort((a,b)=>a.d/(a.town?3:1)-b.d/(b.town?3:1))
   for(const p of seen){
    if(picked.length===6)break
    if(picked.some(o=>o.text===p.text||abs(o.x-p.x)<155&&abs(o.y-p.y)<44))continue
    let el=pins[picked.length]
    if(!el){
     el=document.createElement('div');el.className='ride-mark'
     el.innerHTML='<b></b><small></small>';panel.append(el);pins.push(el)
    }
    el.hidden=false;el.classList.toggle('town',p.town)
    el.style.transform='translate('+round(p.x)+'px,'+round(p.y)+'px) translate(-50%,-100%)'
    if(el.title!==p.text)el.firstChild.textContent=el.title=p.text
    const text=p.d<1000?round(p.d/5)*5+' m':(p.d/1000).toFixed(1)+' km'
    if(el.lastChild.textContent!==text)el.lastChild.textContent=text
    picked.push(p)
   }
  }
  for(let i=picked.length;i<pins.length;i++)pins[i].hidden=true
 }
 function draw(v,cam,chart){
  panel.hidden=!v||g.clean||g.mode!=='play'
  if(panel.hidden)return
  const plane=v.kind==='plane',car=v.kind==='car',horse=v.kind==='horse',speed=abs(v.v),km=round(speed*3.6)
  const state=plane?(v.air?round(v.y)+' m altitude':speed>=17?'Ready to lift off':v.onIce?'On ice':'On water'):v.leaving?(horse?'Stopping to dismount':'Stopping to get off'):v.v<-.05?'Reverse':v.onIce?(machines[v.kind].team?'Sleigh':'On ice'):car?(track(v.x,v.z)?'Road':'Off road'):speed<.1?'Still':speed<3?'Walk':speed<6?'Trot':'Gallop'
  const info=plane?meter('Boiler',v.fuel>0?steamLeft(v):'Empty',v.fuel/boiler,v.fuel<lowSteam)+meter('Hull',v.hp+'%',v.hp/100):''
  put(readout,'<div class="ride-main"><div><small>'+machines[v.kind].name+'</small><span>'+heading(v.yaw)+' · '+state+'</span></div><strong>'+km+' <small>km/h</small></strong></div>'+info)
  const still=speed<.45,mend=plane&&!v.lesson&&tied(v)&&v.hp<100,wood=plane?(g.p?.goods?.wood||0)+(trunkOf(g.w.province,v)?.goods?.wood||0):0,feed=plane&&!v.lesson&&!mend&&wood>0&&v.fuel<boiler-perLog,service=mend||feed&&!v.air
  const steer=['A D','Steer','LS']
  const drive=['W',plane?'Power':car?'Accelerate':'Ride','RT']
  const rows=v.passenger?[...v.free?[['R',car?'Take the wheel':'Take the reins',name('wheel')]]:[],['E','Get off',name('interact')]]:service?[['R',mend?'Repair':'Feed boiler',name('wheel')],drive]:
   plane?[...pad.on?(v.air?[['Space','Climb',name('jump')],['X','Descend',name('dodge')]]:[drive,['Space','Climb',name('jump')]]):[steer,['Space','Climb','LS']],...feed?[['R','Feed boiler',name('wheel')]]:[]]:
   still?[drive,['E',horse?'Dismount':'Get off',name('interact')],['I',trunks[v.kind].name,name('book')]]:
   horse?[['Alt',pad.on?'Walk (half)':'Walk','RT'],['E','Stop & dismount',name('interact')]]:[['S','Brake / reverse','LT'],['E','Stop & get off',name('interact')]]
  put(help,hints(g,'ride/'+v.kind+'/'+pad.on+'/'+(v.passenger?'along'+(v.free?'/free':''):service?'service':plane&&v.air?'air':still?'park':'move')+(feed?'/feed':''),rows).map(([k,t,b])=>key(k,b,t)).join(''))
  help.hidden=!help.content
  const cur=plane&&g.p?.planeLesson?.ride===v.id?g.p.planeLesson:null
  lesson.hidden=!cur
  if(cur){
   const step=lessonSteps[cur.step]||lessonSteps.at(-1),ctrl=pad.on?padLine(step.pad):step.kb
   const turnPct=cur.step===2?' ('+min(60,round((cur.turned||0)*180/Math.PI))+'° / 60°)':''
   const list=lessonSteps.map((s,i)=>'<div class="'+(i<cur.step?'done':i===cur.step?'now':'')+'"><span>'+(i<cur.step?'✓':i+1+'.')+'</span>'+s.title+'</div>').join('')
   const skipKey=pad.on?cap(name('prev')):'<kbd>Backspace</kbd>'
   put(lesson,'<div class="ride-lesson-head"><span>Flight lesson</span><span>Step '+(cur.step+1)+' of '+lessonSteps.length+'</span></div><h3>'+step.title+turnPct+'</h3><p>'+step.goal+'</p><div class="ride-lesson-ctrl">'+ctrl+'</div><div class="ride-lesson-steps">'+list+'</div><div class="ride-lesson-foot"><span>'+skipKey+' Skip</span><button type="button" class="ride-skip">Skip lesson</button></div>')
  }
  const fire=plane&&!v.lesson&&v.fuel<lowSteam?(v.fuel>0?'Boiler low':'Boiler empty'+(v.air?' · Gliding down':''))+' · '+(wood?key('R',name('wheel'),'Feed it timber'):'No timber aboard'):''
  const line=plane?fire||(v.stall?'Stall · Lower the nose and add power':!v.hp?'Land and stop to repair':!v.air&&speed<17?'Lift off at 62 km/h':v.air&&v.vy<-2&&v.y<14?'Level the wings for landing':v.air&&v.y>wing.top-14?'This is as high as she flies':''):warning(chart,v)||(v.leaving?(horse?'Stopping to dismount':'Stopping to get off'):'')
  put(advice,line)
  names(cam,chart,plane&&v.air)
 }
 return {draw,hide(){panel.hidden=true}}
}
