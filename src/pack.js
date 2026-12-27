import {pad,cap} from './pad.js'
import * as T from 'three'
import {provision} from './supplies.js'
import {makeTool} from './hands.js'
import {easel} from './easel.js'
import {cargo,owns,title,supplies,toolUse,needs} from '../shared/kit.js'
import './pack.css'

let display
export function turntable(){
 const {canvas,scene,paint}=easel(),camera=new T.OrthographicCamera(-1.07,1.07,1.03,-1.03,.05,20)
 camera.position.set(0,0,6)
 const turn=new T.Group(),pivot=new T.Group()
 turn.rotation.z=-.58;turn.add(pivot);scene.add(turn)
 const models=new Map()
 let drag=null,angle=.18
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(drag===null)return
  angle+=(e.clientX-drag)*.021;drag=e.clientX
 }
 canvas.onlostpointercapture=canvas.onpointerup=()=>{drag=null}
 canvas.dataset.spin=1
 return {
  attach(host,kind,gear){
   const key=kind+(kind==='sword'&&gear.steel?'steel':kind==='axe'&&gear.axe?'oak':'')
   const isFood=!!supplies[kind]
   turn.rotation.z=isFood?(kind==='wedge'?-.3:kind==='dressing'?.68:0):-.58
   turn.rotation.x=isFood?(kind==='stew'?.55:.18):0
   if(!models.has(key)){
    const o=isFood?provision(kind):makeTool(kind,gear)
    const bounds=new T.Box3().setFromObject(o)
    const scale=(isFood?1.53:1.84)/Math.max(...bounds.getSize(new T.Vector3()).toArray())
    o.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale)
    o.scale.setScalar(scale)
    models.set(key,o)
   }
   pivot.clear();pivot.add(models.get(key))
   host.append(canvas)
   return canvas
  },
  render(time){
   if(!canvas.isConnected)return
   pivot.rotation.y=angle+Math.sin(time*.86)*.28
   turn.position.y=Math.sin(time*1.47)*.022
   paint(camera,574,550)
  }
 }
}
export const drawInspection=time=>display?.render(time)
export const kitIcon=(k,p)=>{
 const key=k==='axe'&&p.gear.axe?'oak':k==='sword'&&p.gear.steel?'steel':k
 return `<img alt="" class="gear-picture" draggable="false" src="/art/gear/${key}.webp">`
}
export function beltSlots(p,edit=false){
 return p.belt.map((k,i)=>{
  const tag=edit?'button':'div'
  return `<${tag} class="slot ${k===p.tool?'selected':''} ${k?'':'blank'}" data-slot="${i}" title="${k?title(p,k):'Empty'}" ${edit?'aria-label="Assign to slot '+(i+1)+'"':''}><b>${i+1}</b>${k?kitIcon(k,p):edit?'＋':''}${p.pack?.[k]?`<em>${p.pack[k]}</em>`:''}</${tag}>`
 }).join('')
}
export function equipment(game,actions){
 const {btn,modal,stock,send,select,resume,note}=actions
 const {p,w}=game
 const current=game.inspect??=p.tool
 const mine=cargo(p)
 const key=Object.hasOwn(supplies,current)||mine.includes(current)?current:mine.includes(p.stowed)?p.stowed:mine[0]
 const qty=p.pack[key]||0,recipe=supplies[key],owned=owns(p,key)
 const [skill,desc]=recipe?[recipe.skill,recipe.desc]:toolUse[key]
 const bound=p.belt.indexOf(key)
 const hint=recipe?needs(w,p,key):''
 const item=k=>`<button data-item="${k}" class="gear-item ${key===k?'chosen':''}" draggable="${owns(p,k)}">${kitIcon(k,p)} <span>${title(p,k)}</span><small>${p.belt.includes(k)?'◆ '+(p.belt.indexOf(k)+1):p.pack[k]?'×'+p.pack[k]:supplies[k]?'＋':''}</small></button>`
 const hand=`<div class="rack"><div class="gear-list"><div class="label">Tools</div>${mine.filter(k=>!supplies[k]).map(item).join('')}<div class="label">Supplies</div>${Object.keys(supplies).map(item).join('')}</div>
  <div class="gear-center"><div class="dial" id="turntable"></div><div class="hint">${pad.on?'Turn it with the right stick':'Drag to inspect'}</div></div>
  <div class="gear-detail"><div class="label">${skill} ${p.skills[skill.toLowerCase()]!=null?' · '+p.skills[skill.toLowerCase()]:''}</div>
  <h3>${title(p,key)}</h3><p class="desc">${desc}</p>
  ${recipe?`<hr>${stock(recipe.cost,w.stock,true)}<span class="hint">${hint||'Ready to make'}</span>${btn('Make '+recipe.batch,'pack-'+key,'gear-action')}`:''}
  ${owned?btn(recipe?'Use  ·  '+qty:p.tool===key?'Stow  ·  0':'Equip','wear-'+key,'gear-action primary'):''}
  ${bound>=0?btn('Unpin from slot '+(bound+1),'stow-'+bound,'small'):''}
  </div></div>`
 const panel=`<div class="pack-head"><h2>Equipment</h2>${stock(w.stock)}</div>${hand}<div class="belt-editor"><div class="label">Quick slots</div><div id="edit-belt">${beltSlots(p,true)}</div><span class="hint">${owned?'Select a slot or press 1–8 to assign '+title(p,key):'Make supplies before assigning a slot'}</span></div>`
 modal('Pack',panel,'Your gear   ·   I',true)
 const root=document.querySelector('#dialog .panel')
 root.classList.add('pack-shell')
 display??=turntable()
 display.attach(root.querySelector('#turntable'),key,p.gear)
 display.render(game.clock)
 const assign=(slot,k=key)=>{
  if(!owns(p,k))return note('Make the item first')
  send('belt',{kind:k,slot})
 }
 root.querySelectorAll('[data-item]').forEach(el=>{
  el.onclick=()=>{game.inspect=el.dataset.item;equipment(game,actions)}
  el.ondragstart=e=>e.dataTransfer.setData('text/plain',el.dataset.item)
 })
 root.querySelectorAll('[data-slot]').forEach(el=>{
  el.onclick=()=>assign(+el.dataset.slot)
  el.ondragover=e=>e.preventDefault()
  el.ondrop=e=>{e.preventDefault();assign(+el.dataset.slot,e.dataTransfer.getData('text/plain'))}
 })
 root.querySelectorAll('.gear-detail button').forEach(el=>el.onclick=e=>{
  e.stopPropagation()
  const [action,k]=el.dataset.do.split('-')
  if(action==='stow')send('belt',{kind:null,slot:+k})
  if(action==='pack')send('pack',{kind:key})
  if(action==='wear'){
   select(p.tool===key?'hands':key)
   if(!recipe)resume()
  }
 })
}


// What is in the hand, and how to have it out of the hand.
export function toolLine(p){
 const key=k=>pad.on?cap('Y'):'<kbd>'+k+'</kbd>',out=p.tool==='hands'
 const then=out?(owns(p,p.stowed)?p.stowed:'axe'):''
 return title(p,p.tool)+' <span class="stow">'+(out?key('R')+' '+title(p,then):key(p.tool==='shovel'?'0':'R')+' Put away')+'</span>'
}
