import {suppliesAt,manages,townHere} from '../shared/goods.js'
import {panelAim,ownedEdge} from './buildAim.js'
import {buildGhost} from './buildGhost.js'
import * as T from 'three'
import './joinery.css'
import {nearestDoor,furnishingClear,panels,paints,materials,quote,costOf,frameCoords,lift,slotFor,edges,houseCollision} from '../shared/joinery.js'
import {panelModel,fitPanels} from './carpentry.js'
import {furniture,extents} from '../shared/workshop.js'
import {rooms,roomNews,nearHouse} from '../shared/rooms.js'
export function houseDoor(g,send){
  const target=nearestDoor(g.w.province.builds,g.walker)
  if(!target)return null
  const {b,slot}=target
  return [b.joinery[slot].open?'Close door':'Open door',()=>send('joinery',{id:b.id,rev:b.joinRev,slot,kind:'toggle'})]
}


export const bases={deck:'Pile deck',block:'Foundation',piles:'Trestle'}
const all=g=>g.w.province.builds
const decks=g=>all(g).filter(b=>b.kind==='deck'&&Math.hypot(g.walker.x-b.x,g.walker.z-b.z)<=43)
const $=id=>document.getElementById(id)
const groupOf=h=>h.base?'base':panels[h.kind][1]
const choices=['deck','block','piles','pine','parquet','flag','wall','window','arch','door','rail','stairs','loft','gable','hip','shed','paint']
const directions={
  deck:'Lay a 3 m floor. The crew finishes it as timber arrives.',
  piles:'Match the floor across a drop. Set height on the first bay.',
  block:'Solid stone below a 3 m floor. Set the first height, then extend level.',
  ladder:'Fit a ladder on an outside edge. Press E at its foot to climb onto a raised deck.',
  floor:'Point at a finished deck to surface one square.',
  edge:'Point at a brass edge to fit a panel. Leave shared edges empty to join rooms.',
  door:'Fit on an edge. Use E on either side to slide both leaves open.',
  loft:'Lift the roof and add a walkable storey. Connect to a stairwell next door.',
  stairs:'Walk up from the arrow. Turn onto the landing to reach the loft.',
  roof:'Cap a bay with a self-supporting roof. Posts are included.',
  trim:'Repaint the trim, doors and shutters on one bay.'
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
  paint:'M6 3H26V10L24 14H19V20Q16 24 13 20V14H8L6 10ZM6 10H26M10 4V7M14 4V9M22 4V7'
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
    s.house={kind:'deck',base:true,level:0,wall:'timber',roof:'shake',paint:'sound',cut:true}
    s.kind='deck';s.trestle=false;s.rise=0;s.ghost=s.site=null;s.error=''
    const nearby=decks(g).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0]
    if(nearby){
      focus(g,nearby)
      if(nearby.done)Object.assign(s.house,{kind:'wall',base:false})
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
    const tools=[...choices,'ladder']
    const i=(tools.indexOf(h.kind)+tools.length+(k==='join-next'?1:-1))%tools.length
    k='join-tool-'+tools[i]
  }
  if(k==='rotate')s.r=(s.r+1)%4
  else if(k==='snap')s.snap=!s.snap
  else if(k==='trestles'||k==='raise'||k==='lower'){
    if(!h.base)return true
    if(k==='trestles'||h.kind!=='block'){
      s.trestle=k==='trestles'?!s.trestle:true
      h.kind=s.trestle?'piles':'deck'
    }
    s.rise=k==='trestles'?0:Math.max(0,Math.min(h.kind==='block'?10:16,s.rise+(k==='raise'?1:-1)))
  }else if(k.startsWith('join-')){
    const [,what,value]=k.split('-')
    if(what==='tool'){
      if(h.base&&!bases[value]){
        const dist=b=>Math.hypot(b.x-s.x,b.z-s.z)
        const near=decks(g).sort((a,b)=>dist(a)-dist(b))[0]
        if(near&&dist(near)<s.zoom*.6)focus(g,near)
      }
      h.kind=value
      if(h.kind==='ladder')h.level=0
      h.base=!!bases[value]
      s.trestle=value==='piles';s.rise=0
    }else if(what==='focus'){
      const list=decks(g),i=list.findIndex(b=>b.id===h.focus)
      if(list.length)focus(g,list[(i+1)%list.length])
    }else if(what==='cut')h[what]=!h[what]
    else if(what==='level')h.level=Number(value)
    else if(['paint','wall','roof'].includes(what)){h[what]=value}
  }else return false
  h.target=null;s.ghost=s.site=null;s.error=''
  render()
  return true
}

export function housePanel(g,{btn,stock}){
  const s=g.survey,h=s.house,group=groupOf(h),el=$('planner')
  const scroll=el.querySelector('.kw-house')?.scrollTop||0
  const button=(text,key,on)=>btn(text,key,on?'jh-on':'jh-choice')
  const select=(id,label,values)=>'<div class="jh-options"><span>'+label+'</span>'+values.map(v=>{
    const [name,color]=(id==='paint'?paints:materials)[v]
    const dot=id==='paint'?'<i style="background:#'+color.toString(16).padStart(6,'0')+'"></i>':''
    return button(dot+name,'join-'+id+'-'+v,h[id]===v)
  }).join('')+'</div>'
  const swatches=h.kind==='ladder'?'':group==='edge'?select('wall','Wall',['timber','lime','stone']):
    group==='roof'?select('roof','Roof',['shake','slate','copper']):
    group==='trim'?select('paint','',['sound','ember','moss','ink']):''
  el.innerHTML=`<div class="paper kw-house in-town">${btn('×','resume','close')}
   <div class="label">${g.town.planLabel()}</div>
   ${g.town.tabs('house')}
   <div id="jh-stock">${stock(suppliesAt(g.w,g.p,g.survey.ghost),{},false,'named')}</div>
   <div class="jh-parts">${choices.map(key=>`<button data-do="join-tool-${key}" aria-pressed="${key===h.kind}"><svg viewBox="0 0 33 24" aria-hidden="true"><path d="${icons[key]}"/></svg>${bases[key]||panels[key][0]}</button>`).join('')}</div>
   <div class="jh-options">${button('Access ladder','join-tool-ladder',h.kind==='ladder')+(s.first?'':button('Locate deck','join-focus'))}</div>
   ${swatches}
   ${group==='edge'&&h.kind!=='ladder'?'<div class="jh-options"><span>Storey</span>'+[0,1].map(i=>button(i?'Upper':'Ground','join-level-'+i,h.level===i)).join('')+'</div>':''}
   <div class="jh-options">${h.base?button('Snap '+(s.snap?'on':'off'),'snap',s.snap)+(s.trestle||h.kind==='block'?button('−','lower')+'<b>+'+(s.rise*.5).toFixed(1)+' m</b>'+button('+','raise'):''):
     (s.first||['roof','trim'].includes(group)?'':button('Cutaway','join-cut',h.cut))}
    ${h.base||['gable','shed','pine','parquet','stairs'].includes(h.kind)?button('R · '+s.r*90+'°','rotate'):''}</div>
   <div id="jh-quote"></div><div id="jh-room"></div>
   <div class="jh-hint">${directions[h.kind]||directions[group]}</div>
   <div class="jh-foot">${btn('Workshop · O','workshop','small')+btn('Queue','queue','small')}</div>
   </div><div id="plan-msg" class="jh-msg"></div>`
  el.firstChild.scrollTop=scroll
  houseHUD(g,stock)
}
function update(id,value){
  const el=$(id)
  if(el&&el.kw!==value){el.innerHTML=value;el.kw=value}
}
export function houseHUD(g,stock){
  const s=g.survey,h=s.house,t=h.target
  const mat=h.kind==='ladder'?null:groupOf(h)==='edge'?h.wall:groupOf(h)==='roof'?h.roof:null
  const cost=h.base?s.site?.cost||{wood:3}:t?.cost||costOf({kind:h.kind,mat})
  const text=h.base?bases[h.kind]:panels[h.kind][0]
  const showCredit=t?.credit&&Object.keys(t.credit).length
  update('jh-stock',stock(suppliesAt(g.w,g.p,g.survey.ghost),{},false,'named'))
  update('jh-quote','<strong>'+text+'</strong>'+(Object.keys(cost).length?stock(cost,suppliesAt(g.w,g.p,g.survey.ghost),true):!showCredit?'No cost':'')+(showCredit?' + '+stock(t.credit):''))
  // What the house under the pointer has become, or what it still lacks.
  const chart=g.shore,at=decks(g).find(b=>b.id===(t?.action.id??h.focus))||s,o=nearHouse(rooms(all(g),{ground:chart&&((x,z)=>chart.height(x,z)),wet:chart&&((x,z)=>chart.height(x,z)<-.45)}),at,4)
  update('jh-room',o?'<strong>'+o.name+'</strong>'+roomNews(o):'')
  const action=h.base?'Plan foundation'+(s.site?.tied?' · Level matched':''):!t?'Point at a finished deck':
    (t.old?'Replace':'Fit')+' · '+t.label
  if(!s.first)update('plan-msg','<span class="'+(s.error?'jh-error':'')+'">'+(s.error||action)+'</span><small class="by-hand">WASD pan &nbsp; · &nbsp; Q E orbit &nbsp; · &nbsp; Scroll zoom &nbsp; · &nbsp; B exit</small>')
}
export function houseClick(g,send,note){
  const s=g.survey,h=s.house
  if(s.error||!h.target)return note(s.error||'Point at a finished deck')
  send('joinery',h.target.action)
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
  const y=deck.y+level+.07
  for(let r=0;r<4;r++){
    const dx=[0,1,0,-1][r],dz=[1,0,-1,0][r]
    const vertex=(a,c)=>positions.setXYZ(offset++,deck.x+dx*a+dz*c,y,deck.z+dz*a-dx*c)
    vertex(1.36,-1.36);vertex(1.36,1.36)
    if(edge){
      for(const sign of [-1,1]){
        vertex(1.36,sign*.13);vertex(1.23,0);vertex(1.36,sign*.13);vertex(1.49,0)
      }
    }
  }
  return offset
}
function findTarget(g,h,camera){
  const s=g.survey,group=groupOf(h)
  frameMaterial.depthTest=!!s.first
  ray.setFromCamera(s.first?{x:0,y:0}:{x:s.mx*2/innerWidth-1,y:1-s.my*2/innerHeight},camera)
  let count=0,hit,score=Infinity
  for(const b of decks(g)){
    if(!b.done||Math.abs(b.x-s.x)>s.zoom*camera.aspect+5||Math.abs(b.z-s.z)>s.zoom+5)continue
    const height=group==='edge'?lift*h.level:0
    if(s.first&&Math.hypot(b.x-camera.position.x,b.z-camera.position.z)>12)continue
    count=outline(b,height,count,group==='edge')
    if(s.first)continue
    const dist=(b.y+height-camera.position.y)/ray.ray.direction.y
    if(dist<=0)continue
    ray.ray.at(dist,point)
    const [u,v]=frameCoords(b,point.x,point.z)
    const d=Math.max(Math.abs(u),Math.abs(v))
    if(d>1.69||d>=score)continue
    score=d
    const r=Math.abs(u)>Math.abs(v)?u>0?1:3:v>0?0:2
    hit={b,slot:slotFor(group,h.level,r),r}
  }
  line.geometry.setDrawRange(0,count);positions.needsUpdate=true
  if(s.pin){
    const b=decks(g).find(b=>b.done&&b.id===s.pin.id)
    if(!b){s.pin=null;return null}
    const r=s.pin.r,at={b,r,slot:slotFor(group,h.level,r)}
    return group==='edge'?ownedEdge(all(g),at):at
  }
  if(s.first)return panelAim(all(g),ray.ray,group,h.level,h.target?.action)
  return group==='edge'?ownedEdge(all(g),hit):hit
}
function preview(g,h,target){
  const s=g.survey,{b,slot,r}=target,group=groupOf(h),edge=group==='edge'
  const action={id:b.id,rev:b.joinRev||0,slot,kind:h.kind,r:(s.r-b.r+4)%4,
    mat:edge?h.wall:h.roof,paint:h.paint}
  const change=quote(all(g),b,action)
  const {joinery,old,part,cost,credit}=change
  const label=edge?edges[(b.r+r)&3]+' edge · '+(h.level?'upper':'ground'):h.kind==='stairs'?'Stairs rise '+edges[s.r]:'3 × 3 m bay'
  h.target={label,action,cost,credit,old:b.joinery?.[slot]?.kind}
  s.error=change.error||''
  if(joinery){
    const next={...b,joinery}
    const town=townHere(g.w,g.p,b)
    if(town?!manages(town,g.p):b.owner!==g.p.id)s.error='Only its builder can refit this piece'
    else if(part?.kind==='stairs'&&b.furniture?.some(f=>furniture[f.kind].h>0&&!furnishingClear(next,f.x,f.z,...extents(f))))s.error='Move furniture clear of the stairs'
    else if(Object.entries(cost).some(([k,n])=>suppliesAt(g.w,g.p,b)[k]<n))s.error='More materials needed'
    else if([g.walker,...g.players.filter(o=>o.id!==g.p.id).map(o=>o.travel)].some(p=>{
      if(!p)return false
      if(old&&slot==='loft'&&p.y>b.y+.14&&Math.max(Math.abs(p.x-b.x),Math.abs(p.z-b.z))<=1.5)return true
      return houseCollision(next,p.x,p.y,p.z)&&!houseCollision(b,p.x,p.y,p.z)
    }))s.error='Somebody is standing there'
  }
  const key=[s.first,b.id,b.joinRev,slot,action.kind,action.r,action.mat,h.paint,joinery?.trim?.paint,part?.drop,!!joinery?.loft,!!joinery].join('/')
  if(key!==last){
    last=key;plane.clear()
    if(joinery){
      if(slot==='trim')fitPanels(plane,{...b,joinery})
      else if(part||s.first){
        plane.add(panelModel(slot,part||old,joinery.trim?.paint,!!joinery.loft))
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
  mark.position.set(b.x,b.y+.084+(edge?h.level*lift:0),b.z)
  if(edge)mark.translateZ(1.36)
  mark.scale.set(2.73,.06,edge?.133:2.73)
  if(part?.kind==='stairs'){
    arrow.visible=true
    arrow.position.set(b.x,b.y+.26,b.z)
    arrow.rotation.set(0,s.r*Math.PI/2,0)
    arrow.translateX(-.69);arrow.translateZ(-1.16)
    arrow.rotateX(Math.PI/2)
  }
  return !!joinery
}

// Only the survey pass sees the cutaway. The renderer composes the frame
// synchronously; restore before input or a subsequent game view can run.
export function houseSurvey(g,camera,scene){
  const s=g.survey,h=s.house,group=groupOf(h)
  const angle=s.bearing
  if(!s.first){
    const level=(h.height??(camera.position.y-s.zoom))+(group==='edge'?h.level*lift:0)
    const tall=(group==='roof'||group==='trim')&&all(g).some(b=>b.joinery?.loft&&Math.abs(b.x-s.x)<6&&Math.abs(b.z-s.z)<6)
    const zoom=s.zoom*(tall?1.19:1)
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
    point.set(b.x,b.y+(group==='edge'?h.level*lift:0),b.z).project(camera)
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
    else if(s.first)s.error=group==='edge'?(h.level?'Aim at an upper edge':'Aim at a ground edge'):'Aim at a finished deck'
  }
  const hidden=[]
  for(const root of scene.children){
    if(root.userData.deckId==null)continue
    const aimed=hit?.b.id===root.userData.deckId
    const selected=aimed&&valid
    // Only lift the layer between the eye and the socket under inspection.
    // The actual deck, collision and the view in play remain untouched.
    const below=aimed&&camera.position.y<hit.b.y+lift
    const throughFloor=s.first&&aimed&&(group==='edge'&&below===!!h.level||below&&group==='roof'||!below&&group==='floor')
    for(const model of root.children){
      const slot=model.userData.socket
      if(!slot||!model.visible)continue
      const lower=group!=='edge'||!h.level
      const front=slot.startsWith('e0')&&Math.cos(angle-model.rotation.y-root.rotation.y)>.15
      const reveal=front&&(group==='floor'||group==='loft')
      const cut=!s.first&&h.cut&&group!=='roof'&&group!=='trim'&&(reveal||slot==='roof'||lower&&(slot.startsWith('e1')||slot==='loft'&&group!=='loft'))
      if(cut||throughFloor&&slot==='loft'||selected&&(slot===hit.slot||hit.slot==='trim')){
        model.visible=false;hidden.push(model)
      }
    }
  }
  scene.add(guide)
  queueMicrotask(()=>{guide.removeFromParent();for(const model of hidden)model.visible=true})
}
