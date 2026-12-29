import {moving} from '../shared/swing.js'
import {seesDoor} from './fixtureSight.js'
import {suppliesAt,townHere} from '../shared/goods.js'
import {mayBuild} from '../shared/stores.js'
import {panelAim,ownedEdge} from './buildAim.js'
import {buildGhost} from './buildGhost.js'
import * as T from 'three'
import './joinery.css'
import {nearestDoor,furnishingClear,panels,paints,materials,wallMats,roofMats,quote,costOf,frameCoords,lift,line as wallLine,slotFor,edges,floorSlot,levelOf,turned,isLong,storeys,storeyNames,floors,roofGuess,roofLevel,fitOf,bays,inTheWay,nextEmptyEdge} from '../shared/joinery.js'
import {panelModel,fitPanels} from './carpentry.js'
import {furniture,extents} from '../shared/workshop.js'
import {groundUnder} from '../shared/lakeside.js'
import {roomNews,nearHouse} from '../shared/rooms.js'
import {houses} from './houseRooms.js'
import {pad} from './pad.js'
export function houseDoor(g,send){
  const target=nearestDoor(g.w.province.builds,g.walker,seesDoor)
  if(!target)return null
  const {b,slot}=target,door=b.joinery[slot]
  if(moving(door.open,door.motion))return null
  return [door.open?'Close door':'Open door',()=>send('joinery',{id:b.id,rev:b.joinRev,slot,kind:'toggle'})]
}


export const bases={deck:'Pile deck',block:'Foundation',piles:'Trestle'}
const all=g=>g.w.province.builds
const decks=g=>all(g).filter(b=>b.kind==='deck'&&Math.hypot(g.walker.x-b.x,g.walker.z-b.z)<=43)
const $=id=>document.getElementById(id)
const groupOf=h=>h.base?'base':panels[h.kind][1]
// One key for each trade. The same key again takes the next piece of its kind.
export const trades=[
  ['deck','block','piles'],['wall','hearth'],['glazed','window','bay','lights'],['door','arch'],['rail','paint'],
  ['stairs','steps','ladder'],['loft','pine','parquet','flag'],['slope','dormer','corner','valley','gable','hip','spire','shed'],['porch','porchend']
]
export const tradeNames=['Foundations','Walls','Windows','Doors','Rails and trim','Stairs','Floors','Roofs','Verandahs']
const choices=trades.flat()
export const finishes={wall:wallMats,roof:roofMats,paint:Object.keys(paints)}
const directions={
  deck:'Lay a 3 m floor. The crew finishes it as timber arrives.',
  piles:'Match the floor across a drop. Set height on the first bay.',
  block:'Solid stone below a 3 m floor. Set the first height, then extend level. It cuts its own bed into a low bank.',
  ladder:'Fit a ladder on an outside edge. Press E at its foot to climb onto a raised deck.',
  steps:'Fit on an outside edge. It reaches the ground, or whatever floor lies below, by itself.',
  lights:'Glass from the sill to the ceiling. Under a roof it follows the slope.',
  hearth:'Fit it on an outside wall. The chimney goes up past the roof by itself.',
  floor:'Point at a finished deck to surface one square.',
  edge:'Point at an edge to fit a panel. Leave shared edges empty to join rooms.',
  door:'Fit on an edge. Use E on either side to open and close both leaves.',
  loft:'Lift the roof and add a walkable storey. Connect to a stairwell next door.',
  stairs:'Walk up from the arrow. Turn onto the landing to reach the floor above.',
  slope:'One side of a long roof. It rises a storey in every bay, so two facing each other make a gable 6 m wide.',
  dormer:'A roof slope with a window one can stand up in.',
  corner:'Where two slopes turn an outside corner.',
  valley:'Where two slopes meet over an inside corner.',
  porch:'A low roof on posts, for a verandah along a wall.',
  porchend:'Where a verandah turns the corner of a house.',
  roof:'Cap a single bay. Posts are included.',
  trim:'Repaint the boards, trim, doors and shutters on one bay.'
}
export const icons={
  ladder:'M10 2V22M22 2V22M10 5H22M10 10H22M10 15H22M10 20H22',
  block:'M2 8L17 2 31 8 16 14Z M2 8V17L16 23 31 17V8M16 14V23M2 12L16 18 31 12M9 11V15M23 11V15M6 14V19M26 14V19',
  deck:'M2 10L17 5 31 10 16 16Z M2 10V14L16 20 31 14V10M16 16V20M7 8L21 14M12 7L26 12M6 16V20H8V17M25 17V20H27V16',
  piles:'M2 6L17 1 31 6 16 12Z M2 6V8L16 14 31 8V6M5 10V21H7V11M25 11V21H27V10M7 12L15 20 25 12M7 20L15 14 25 20M15 14V22H17V14',
  wall:'M3 3H29V21H3ZM3 6H29M6 6V21M26 6V21M16 6V21M6 6L16 18 26 6M3 18H29',
  window:'M3 3H29V21H3ZM3 6H29M8 6V16H24V6M16 6V16M8 11H24M3 17H29M6 6V16M26 6V16',
  arch:'M3 21V3H29V21H23V9L20 6H12L9 9V21ZM3 6H29M6 6V21M26 6V21',
  door:'M3 3H29V21H3ZM3 6H29M8 6V21M24 6V21M16 6V21M8 9H15M17 9H24M8 18H15M17 18H24M13 13V15M19 13V15',
  rail:'M3 21V7H6V21ZM26 21V7H29V21ZM6 9H26V11H6M6 18H26V20H6M6 11L26 18M26 11L6 18',
  pine:'M2 12L17 5 31 12 16 20ZM6 10L20 18M10 8L24 16M14 7L28 14',
  parquet:'M2 12L17 5 31 12 16 20ZM10 8L24 16M9 16L24 8M6 10L13 14M20 14L27 10M13 18L20 14M13 7L20 11',
  flag:'M2 12L17 5 31 12 16 20ZM6 10L20 18M13 7L27 14M10 8L13 10M9 16L24 8M21 12L25 15',
  stairs:'M3 21V17H9V13H15V9H21V5H28V11L12 21ZM4 13L21 2H28M4 13V17M22 2V5',
  loft:'M3 8L17 2 30 8 16 14ZM3 8V21M16 14V22M30 8V21M3 15L8 10M16 19L21 12M26 10L30 15',
  gable:'M2 17L10 6 23 3 31 13 18 18ZM10 6L18 18M5 17L10 10 15 18M10 10V17M14 11L27 8',
  hip:'M2 15L16 2 30 15 16 21ZM16 2V21M6 11L16 16 26 11',
  shed:'M3 7L17 3 30 14 16 20 3 17ZM3 7L16 20M5 12L10 18M9 13L23 8',
  glazed:'M5 2H28V20H5ZM3 21.5H30M16.5 2V20M5 11H28M10.7 2V20M22.3 2V20',
  lights:'M3 2H30V21H3ZM3 18H30M10 2V18M16.5 2V18M23 2V18M3 6H30M3 10H30M3 14H30',
  bay:'M3 8L11 5H22L30 8V18L22 21H11L3 18ZM11 5V21M22 5V21M3 13L11 13H22L30 13M16.5 5V21M7 3L16.5 1 26 3',
  hearth:'M12 1H21V7L26 10V22H7V10L12 7ZM7 11H26M12 22V16Q16.5 12 21 16V22M10 1H23M16.5 21Q14 19 16.5 16 19 19 16.5 21',
  steps:'M3 5H9V9H15V13H21V17H27V21H30M3 5V9L20 22M5 5V1M12 8V4M19 12V8M26 16V12M5 1L26 12',
  slope:'M3 19L11 4H30L22 19ZM5.6 14H24.6M8.3 9H27.3M10 14V19M17 14V19M13 9V14M20 9V14M16 4V9M23 4V9',
  dormer:'M2 20L10 5H31L23 20ZM11 16V10L16 5.5 21 10V16ZM16 9V16M11 12.5H21M9.5 10.5L16 4.5 22.5 10.5',
  corner:'M2 19L16 3 31 19ZM16 3V19M9 11L16 13 24 11M6 15H27',
  valley:'M2 4L16 20 31 4M2 4V11L16 21 31 11V4M9 4V11M24 4V11M2 8H6M27 8H31',
  spire:'M16.5 1L22 17 27 20H6L11 17ZM16.5 1V20M13.5 9.5H19.5M12 14H21M8 20V23H25V20',
  porch:'M2 9L9 3H30L25 9ZM3 9V21M24 9V21M10 9V21M17 9V21M2 21H26M3 16H24M27 7V17',
  porchend:'M2 10L12 3 31 8 18 13ZM12 3L18 13M3 11V20M18 13V22M30 9V18M3 16L18 18.5 30 14',
  paint:'M6 3H26V10L24 14H19V20Q16 24 13 20V14H8L6 10ZM6 10H26M10 4V7M14 4V9M22 4V7'
}
// The materials last chosen, for the next time.
const kept={}
export const storeyed=h=>!h.base&&['edge','loft'].includes(panels[h.kind][1])&&h.kind!=='ladder'&&h.kind!=='steps'
// The storey being worked on: from above it is chosen, on foot it is one's own.
const storeyOf=(g,h,b)=>{
  if(!storeyed(h))return 0
  const top=groupOf(h)==='loft'?storeys-2:storeys-1
  return Math.max(0,Math.min(top,g.survey.first?Math.floor((g.walker.y-b.y+.6)/lift)+h.up:h.level))
}
function focus(g,b){
  const s=g.survey
  s.x=b.x;s.z=b.z;s.zoom=13
  s.house.focus=b.id
  s.house.height=b.y
}
export function houseCommand(g,k,render){
  const s=g.survey
  if(k==='house'){
    if(s.house)return true
    const q=g.walker
    const had=!!kept.kind
    s.house={kind:'deck',base:true,level:0,up:0,raise:0,wall:'timber',roof:'shake',paint:'sound',cut:true,last:{},...kept}
    s.kind='deck';s.trestle=s.house.kind==='piles';s.rise=0;s.ghost=s.site=null;s.error=''
    const nearby=decks(g).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0]
    if(nearby){
      focus(g,nearby)
      if(!had&&nearby.done)Object.assign(s.house,{kind:'wall',base:false})
    }else s.zoom=Math.min(s.zoom,22)
    render();return true
  }
  const h=s.house
  if(!h)return false
  if(k.startsWith('choose-')){
    delete s.house;s.ghost=s.site=null;s.error=''
    s.kind=k.slice(7)
    if(s.kind!=='deck')s.trestle=false
    render();return true
  }
  if(k==='join-next'||k==='join-prev'){
    const i=(choices.indexOf(h.kind)+choices.length+(k==='join-next'?1:-1))%choices.length
    k='join-tool-'+choices[i]
  }
  if(k==='rotate'){
    // Turn on from however it lay by itself, and leave it at that.
    if(!h.base&&panels[h.kind][1]==='roof'&&!h.turned&&h.shown!=null)s.r=h.shown
    s.r=(s.r+1)%4;h.turned=true
  }
  else if(k==='snap')s.snap=!s.snap
  else if(k==='trestles'||k==='raise'||k==='lower'){
    if(!h.base)return true
    if(k==='trestles'||h.kind!=='block'){
      s.trestle=k==='trestles'?!s.trestle:true
      h.kind=s.trestle?'piles':'deck'
      kept.kind=h.kind;kept.base=true
    }
    s.rise=k==='trestles'?0:Math.max(0,Math.min(h.kind==='block'?10:16,s.rise+(k==='raise'?1:-1)))
  }else if(k.startsWith('join-')){
    const [,what,value]=k.split('-')
    if(what==='tool'||what==='up')delete h.copiedHeight
    if(what==='tool'){
      if(h.base&&!bases[value]){
        const dist=b=>Math.hypot(b.x-s.x,b.z-s.z)
        const near=decks(g).sort((a,b)=>dist(a)-dist(b))[0]
        if(near&&dist(near)<s.zoom*.6)focus(g,near)
      }
      if(value!==h.kind){h.turned=false;h.raise=0}
      h.kind=value;h.last[trades.findIndex(t=>t.includes(value))]=value
      if(h.kind==='ladder'||h.kind==='steps')h.level=h.up=0
      h.base=!!bases[value]
      kept.kind=h.kind;kept.base=h.base
      s.trestle=value==='piles';s.rise=0
    }else if(what==='focus'){
      const list=decks(g),i=list.findIndex(b=>b.id===h.focus)
      if(list.length)focus(g,list[(i+1)%list.length])
    }else if(what==='cut')h[what]=!h[what]
    else if(what==='level')h.level=Number(value)
    // On foot it is this storey or the one above, and for a roof up or down a storey.
    else if(what==='up'){if(groupOf(h)==='roof')h.raise=h.raise===0?1:h.raise>0?-1:0;else h.up=1-h.up}
    else if(['paint','wall','roof'].includes(what)){h[what]=value;kept[what]=value}
  }else return false
  h.target=null;s.ghost=s.site=null;s.error=''
  render()
  return true
}

export function housePanel(g,{btn,stock}){
  const s=g.survey,h=s.house,group=groupOf(h),el=$('planner')
  const scroll=el.querySelector('.jh-list')?.scrollTop||0
  const button=(text,key,on)=>btn(text,key,on?'jh-on':'jh-choice')
  const select=(id,label,values)=>'<div class="jh-options"><span>'+label+'</span>'+values.map(v=>{
    const [name,color]=(id==='paint'?paints:materials)[v]
    const dot=id==='paint'?'<i style="background:#'+color.toString(16).padStart(6,'0')+'"></i>':''
    return button(dot+name,'join-'+id+'-'+v,h[id]===v)
  }).join('')+'</div>'
  const plain=h.kind==='ladder'||h.kind==='steps'
  const swatches=plain?'':group==='edge'?select('wall','Wall',finishes.wall):
    group==='roof'?select('roof','Roof',finishes.roof):
    group==='trim'?select('paint','',finishes.paint):''
  el.innerHTML=`<div class="paper kw-house in-town">${btn('×','resume','close')}
   <div class="label">${g.town.planLabel()}</div>
   ${g.town.tabs('house')}
   <div id="jh-stock">${stock(suppliesAt(g.w,g.p,g.survey.ghost),{},false,'named')}</div>
   <div class="jh-list">${trades.map((list,i)=>`<h4>${tradeNames[i]}</h4><div class="jh-parts">${list.map(key=>`<button data-do="join-tool-${key}" aria-pressed="${key===h.kind}"><svg viewBox="0 0 33 24" aria-hidden="true"><path d="${icons[key]}"/></svg>${bases[key]||panels[key][0]}</button>`).join('')}</div>`).join('')}</div>
   ${s.first?'':'<div class="jh-options">'+button('Locate deck','join-focus')+'</div>'}
   ${swatches}
   ${storeyed(h)&&!s.first?'<div class="jh-options"><span>Storey</span>'+storeyNames.slice(0,group==='loft'?storeys-1:storeys).map((n,i)=>button(n,'join-level-'+i,h.level===i)).join('')+'</div>':''}
   <div class="jh-options">${h.base?button('Snap '+(s.snap?'on':'off'),'snap',s.snap)+(s.trestle||h.kind==='block'?button('−','lower')+'<b>+'+(s.rise*.5).toFixed(1)+' m</b>'+button('+','raise'):''):
     (s.first||['roof','trim'].includes(group)?'':button('Cutaway','join-cut',h.cut))}
    ${h.base||turned(h.kind)?button((pad.on?'Turn · ':'R · ')+(group==='roof'&&!h.turned?'By itself':s.r*90+'°'),'rotate'):''}</div>
   <div id="jh-quote"></div><div id="jh-room"></div>
   <div class="jh-hint">${directions[h.kind]||directions[group]}</div>
   <div class="jh-foot">${btn('Workshop · O','workshop','small')+btn('Queue','queue','small')}</div>
   </div><div id="plan-msg" class="jh-msg"></div>`
  el.querySelector('.jh-list').scrollTop=scroll
  houseHUD(g,stock)
}
function update(id,value){
  const el=$(id)
  if(el&&el.kw!==value){el.innerHTML=value;el.kw=value}
}
export function houseHUD(g,stock){
  const s=g.survey,h=s.house,t=h.target
  const mat=h.kind==='ladder'||h.kind==='steps'?null:groupOf(h)==='edge'?h.wall:groupOf(h)==='roof'?h.roof:null
  const cost=h.base?s.site?.cost||{wood:3}:t?.cost||costOf({kind:h.kind,mat})
  const text=h.base?bases[h.kind]:panels[h.kind][0]
  const showCredit=t?.credit&&Object.keys(t.credit).length
  update('jh-stock',stock(suppliesAt(g.w,g.p,g.survey.ghost),{},false,'named'))
  update('jh-quote','<strong>'+text+'</strong>'+(Object.keys(cost).length?stock(cost,suppliesAt(g.w,g.p,g.survey.ghost),true):!showCredit?'No cost':'')+(showCredit?' + '+stock(t.credit):''))
  // What the house under the pointer has become, or what it still lacks.
  const at=decks(g).find(b=>b.id===(t?.action.id??h.focus))||s,o=nearHouse(houses(g),at,4)
  update('jh-room',o?'<strong>'+o.name+'</strong>'+roomNews(o):'')
  const action=h.base?'Plan foundation'+(s.site?.tied?' · Level matched':'')+(s.site?.cut?' · Cuts '+s.site.cut.toFixed(1)+' m into the ground':''):!t?'Point at a finished deck':
    (t.old?'Replace':'Fit')+' · '+t.label
  if(!s.first)update('plan-msg','<span class="'+(s.error?'jh-error':'')+'">'+(s.error||action)+'</span><small class="by-hand">WASD pan &nbsp; · &nbsp; Q E orbit &nbsp; · &nbsp; Scroll zoom &nbsp; · &nbsp; B exit</small>')
}
export function houseClick(g,send,note){
  const s=g.survey,h=s.house
  if(s.error||!h.target)return note(s.error||'Point at a finished deck')
  const a=h.target.action
  kept.kind=h.kind;kept.base=false
  send('joinery',a)
  if(s.first&&panels[h.kind][1]==='edge'){
    const builds=all(g),b=builds.find(o=>o.id===a.id)
    const next=b&&nextEmptyEdge(builds,b,a.slot)
    if(next!=null){
      s.pin={id:b.id,r:next,auto:true,yaw:g.walker.yaw,pitch:g.walker.pitch}
      h.target=null;s.ghost=null
      return
    }
  }
  s.pin=null
}

const ghost=buildGhost()
const ray=new T.Raycaster(),point=new T.Vector3()
const guide=new T.Group(),plane=new T.Group()
const frameMaterial=new T.LineBasicMaterial({color:0xffdb89,transparent:true,opacity:.83,depthTest:false,depthWrite:false})
const line=new T.LineSegments(new T.BufferGeometry(),frameMaterial)
const mark=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,opacity:.77,depthTest:false,depthWrite:false}))
const positions=new T.BufferAttribute(new Float32Array(350*4*5*6),3).setUsage(T.DynamicDrawUsage)
line.geometry.setAttribute('position',positions)
line.frustumCulled=false;line.renderOrder=87;mark.renderOrder=88
const arrow=new T.Mesh(new T.ConeGeometry(.17,.42,3),new T.MeshBasicMaterial({color:0xffec99,depthTest:false,depthWrite:false,transparent:true}))
arrow.renderOrder=89
guide.add(line,mark,plane,arrow)
let last=''
function outline(deck,level,offset,edge){
  const y=deck.y+level+.07,w=wallLine-.02
  for(let r=0;r<4;r++){
    const dx=[0,1,0,-1][r],dz=[1,0,-1,0][r]
    const vertex=(a,c)=>positions.setXYZ(offset++,deck.x+dx*a+dz*c,y,deck.z+dz*a-dx*c)
    vertex(w,-w);vertex(w,w)
    if(edge){
      for(const sign of [-1,1]){
        vertex(w,sign*.13);vertex(w-.13,0);vertex(w,sign*.13);vertex(w+.13,0)
      }
    }
  }
  return offset
}
// Whether there is anything on this storey to stand a wall on.
const carries=(b,n)=>!n||!!b.joinery?.[floors[n-1]]||[0,1,2,3].some(r=>b.joinery?.['e'+(n-1)+r])
function findTarget(g,h,camera){
  const s=g.survey,group=groupOf(h),level=b=>storeyOf(g,h,b)
  frameMaterial.depthTest=!!s.first
  ray.setFromCamera(s.first?{x:0,y:0}:{x:s.mx*2/innerWidth-1,y:1-s.my*2/innerHeight},camera)
  let count=0,hit,score=Infinity
  for(const b of decks(g)){
    if(!b.done||Math.abs(b.x-s.x)>s.zoom*camera.aspect+5||Math.abs(b.z-s.z)>s.zoom+5)continue
    const n=level(b),height=group==='edge'||group==='loft'?lift*n:group==='roof'?lift*roofLevel(b.joinery):0
    if(s.first&&Math.hypot(b.x-camera.position.x,b.z-camera.position.z)>12)continue
    if(count<positions.count-60&&(group==='roof'||carries(b,n)))count=outline(b,group==='roof'?0:height,count,group==='edge')
    if(s.first)continue
    const dist=(b.y+height-camera.position.y)/ray.ray.direction.y
    if(dist<=0)continue
    ray.ray.at(dist,point)
    const [u,v]=frameCoords(b,point.x,point.z)
    const d=Math.max(Math.abs(u),Math.abs(v))
    if(d>1.69||d>=score)continue
    score=d
    const r=Math.abs(u)>Math.abs(v)?u>0?1:3:v>0?0:2
    hit={b,slot:slotFor(group,n,r),r}
  }
  line.geometry.setDrawRange(0,count);positions.needsUpdate=true
  if(s.pin?.auto&&Math.hypot(Math.atan2(Math.sin(g.walker.yaw-s.pin.yaw),Math.cos(g.walker.yaw-s.pin.yaw)),g.walker.pitch-s.pin.pitch)>.22)s.pin=null
  if(s.pin){
    const b=decks(g).find(b=>b.done&&b.id===s.pin.id)
    if(!b){s.pin=null;return null}
    const r=s.pin.r,at={b,r,slot:slotFor(group,level(b),r)}
    return group==='edge'?ownedEdge(all(g),at):at
  }
  if(s.first)return panelAim(all(g).filter(b=>b.kind==='deck'&&Math.abs(b.x-ray.ray.origin.x)<16&&Math.abs(b.z-ray.ray.origin.z)<16),ray.ray,group,level,h.target?.action)
  return group==='edge'?ownedEdge(all(g),hit):hit
}
// Working out the whole of a change is only done again once something is different.
let sum,summed='',since=0
function preview(g,h,target){
  const s=g.survey,{b,slot,r}=target,group=groupOf(h),edge=group==='edge',builds=all(g)
  let turn=s.r,at
  if(group==='roof'){
    const key=[b.id,h.kind,b.joinRev,Math.floor(performance.now()/300)].join()
    if(h.guessed!==key){h.guessed=key;h.guess=roofGuess(bays(near(builds,b)),b,h.kind)}
    if(!h.turned)turn=(b.r+h.guess.r)&3
    at=h.copiedHeight??Math.max(isLong(h.kind)?0:1,Math.min(storeys,h.guess.at+h.raise));h.shown=turn
  }
  const action={id:b.id,rev:b.joinRev||0,was:b.joinery?.[slot]?.kind||'',slot,kind:h.kind,r:(turn-b.r+4)%4,
    mat:edge?h.wall:h.roof,paint:h.paint,...at!==undefined&&{at}}
  const key=[s.first,b.id,b.joinRev,JSON.stringify(b.fit),slot,action.kind,action.r,action.mat,h.paint,at].join('/'),now=performance.now()
  if(key!==summed||now-since>350){
    const list=near(builds,b),index=bays(list);since=now;summed=key
    sum={change:quote(index,b,action,groundUnder(g.shore,{...g.w.province,builds:list},b))}
    if(sum.change.joinery){sum.next={...b,joinery:sum.change.joinery};sum.next.fit=fitOf((x,z)=>x===b.x&&z===b.z?sum.next:index(x,z),sum.next)}
  }
  const {change,next}=sum
  const {joinery,old,part,cost,credit}=change,n=edge||group==='loft'?levelOf(slot):0
  const storey=n?storeyNames[n]+' floor':'ground floor'
  const label=edge?edges[(b.r+r)&3]+' edge · '+storey:h.kind==='stairs'?'Stairs rise '+edges[turn]:group==='loft'?'Over the '+storey:group==='roof'?'On '+at+(at===1?' storey':' storeys')+(turned(h.kind)?' · falls '+edges[turn]:''):'3 × 3 m bay'
  h.target={label,action,cost,credit,old:b.joinery?.[slot]?.kind}
  s.error=change.error||''
  if(joinery){
    const town=townHere(g.w,g.p,b)
    if(!mayBuild(g.w.province,g.p,b))s.error=town?'This town is not shared with you':'Only its builder and their clan can refit this piece'
    else if(part?.kind==='stairs'&&slot==='loft'&&b.furniture?.some(f=>furniture[f.kind].h>0&&!furnishingClear(next,f.x,f.z,...extents(f))))s.error='Move furniture clear of the stairs'
    else if(Object.entries(cost).some(([k,n])=>suppliesAt(g.w,g.p,b)[k]<n))s.error='More materials needed'
    else if([g.walker,...g.players.filter(o=>o.id!==g.p.id).map(o=>o.travel)].some(p=>{
      if(!p||Math.abs(p.x-b.x)>10||Math.abs(p.z-b.z)>10)return false
      const under=b.y+lift*levelOf(slot)
      if(old&&floorSlot(slot)&&p.y>under+.14&&p.y<under+lift+1&&Math.max(Math.abs(p.x-b.x),Math.abs(p.z-b.z))<=1.5)return true
      return inTheWay(b,next,slot,p)
    }))s.error='Somebody is standing there'
  }
  const shape=key+JSON.stringify(next?.fit)
  if(shape!==last){
    last=shape;plane.clear()
    if(joinery){
      if(slot==='trim')fitPanels(plane,next)
      else if(part||s.first){
        plane.add(panelModel(part?next:b,slot,true))
        if(s.first)ghost.apply(plane)
      }
    }
    plane.traverse(m=>{m.castShadow=false})
  }
  ghost.set(b,s.error)
  plane.visible=!!joinery
  plane.rotation.y=b.r*Math.PI/2;plane.position.set(b.x,b.y,b.z)
  mark.visible=true
  mark.material.color.setHex(s.error?0xff6e56:0x67ffe1)
  mark.material.opacity=edge?.81:.13
  mark.rotation.y=(b.r+r)*Math.PI/2
  mark.position.set(b.x,b.y+.084+n*lift,b.z)
  if(edge)mark.translateZ(wallLine)
  mark.scale.set(2.9,.06,edge?.133:2.9)
  if(part?.kind==='stairs'){
    arrow.visible=true
    arrow.position.set(b.x,b.y+.26+n*lift,b.z)
    arrow.rotation.set(0,turn*Math.PI/2,0)
    arrow.translateX(-.69);arrow.translateZ(-1.16)
    arrow.rotateX(Math.PI/2)
  }
  return !!joinery
}
const near=(builds,b)=>builds.filter(o=>Math.abs(o.x-b.x)<16&&Math.abs(o.z-b.z)<16)

// Only the survey pass sees the cutaway. The renderer composes the frame
// synchronously; restore before input or a subsequent game view can run.
export function houseSurvey(g,camera,scene,field){
  const s=g.survey,h=s.house,group=groupOf(h)
  const angle=s.bearing
  if(!s.first){
    const level=(h.height??(camera.position.y-s.zoom))+(storeyed(h)?h.level*lift:0)
    const tall=group==='roof'||group==='trim'?all(g).reduce((n,b)=>b.joinery&&Math.abs(b.x-s.x)<9&&Math.abs(b.z-s.z)<9?Math.max(n,roofLevel(b.joinery),floors.findLastIndex(k=>b.joinery[k])+1):n,0):0
    const zoom=s.zoom*(1+.15*tall)
    camera.position.set(s.x+Math.sin(angle)*zoom*.58,level+zoom*.97,s.z+Math.cos(angle)*zoom*.58)
    camera.lookAt(s.x,level,s.z)
    // Centre the work in the usable area to the right of the palette.
    camera.translateX(-zoom*Math.min(.22,camera.aspect*.12))
    camera.updateMatrixWorld()
  }
  if(!s.first&&s.startAim){
   s.startAim=false
   // Match the actual cutaway camera, including the horizontal offset.
   const b=decks(g).find(b=>b.id===h.focus&&b.done)
   if(b){
    point.set(b.x,b.y+(storeyed(h)?h.level*lift:0),b.z).project(camera)
    s.mx=(point.x+1)*innerWidth/2;s.my=(1-point.y)*innerHeight/2
   }
  }
  const hit=findTarget(g,h,camera)
  // Share the normal survey clearing with the woodland renderer.
  const site=hit?.b||(s.first?g.walker:s)
  s.ghost={kind:'deck',x:site.x,z:site.z,r:site.r}
  s.site=null;s.error='';h.target=null
  plane.visible=mark.visible=arrow.visible=false
  const valid=hit&&preview(g,h,hit)
  if(!hit){
    if(!decks(g).some(b=>b.done))s.error='Finish a pile deck or trestle first'
    else if(s.first)s.error=group==='edge'?(h.up?'Aim at an edge above you':'Aim at the edge of a floor'):'Aim at a finished deck'
  }
  // From above, nothing over the storey being worked on is drawn. The deck itself,
  // its collisions and the view in play remain as they are.
  const cut=s.first||!h.cut||['roof','trim'].includes(group)?Infinity:group==='loft'?h.level*2+1.95:h.level*2*storeyed(h)+.5
  s.cutAt=cut;field.cut(cut);field.hold(valid?hit.b.id:null)
  const hidden=[]
  for(const root of scene.children){
    if(root.userData.deckId==null)continue
    const aimed=hit?.b.id===root.userData.deckId
    const below=aimed&&camera.position.y<hit.b.y+lift
    const throughFloor=s.first&&aimed&&(group==='edge'&&below===levelOf(hit.slot)>0||below&&group==='roof'||!below&&group==='floor')
    for(const model of root.children){
      const slot=model.userData.socket
      if(!model.visible||model.userData.band===undefined)continue
      if(model.userData.band>cut||throughFloor&&slot==='loft'||aimed&&valid&&slot&&(slot===hit.slot||hit.slot==='trim')){
        model.visible=false;hidden.push(model)
      }
    }
  }
  scene.add(guide)
  queueMicrotask(()=>{guide.removeFromParent();for(const model of hidden)model.visible=true;field.cut()})
}
