import {smallGoods} from './smallGoods.js'
import {kitchenItem,mealModel} from './meals.js'
import * as T from 'three'
import {provision,drawn} from './supplies.js'
import {makeTool} from './hands.js'
import {easel} from './easel.js'
import {dressed,same} from './dress.js'
import {garment,around} from './garment.js'
import {isArmour,armour} from '../shared/armour.js'
import {title} from '../shared/kit.js'
import {asset} from './asset.js'
import {portrait} from './portrait.js'
import {lookOf} from '../shared/looks.js'
import './pack.css'

// How far each is tipped towards whoever is looking.
const laid={goldOre:.42,silverOre:.5,copperPenny:.18,mixedCoin:-.68,mouldstone:.61,wheelstone:.91,concentrate:.59,gold:-.68,rest:.34,fed:.14,glass:.08,maple:.42,garnet:.4,soapstone:.4,nickel:.42,nsteel:.5,moosehide:.6,bearskin:.62,surgeon:.95,salve:.3,gum:.6,poultice:.62,grease:.3,willowtea:.3,bar:.55,leather:.5,ink:.25,gunparts:.76,stew:.55,trailbread:.55,food:.62,sugar:.62,furs:.9,fish:.95,cloth:.4,tools:1.1,wood:.32,stone:.36,ore:.42,grain:.3}
// Things put together from the prop library are framed by hand: every prop shares
// one buffer, so its box says nothing about its size. [scale, x, y]
const framed={bayonet:[4.2,-.72,0],gunparts:[1.39,0,.01],fish:[1.62,0,.02],food:[1.38,0,.3],furs:[1.25,0,.3],grain:[1.38,-.05,.37],tools:[2.6,0,0]}
export function turntable(){
 const {canvas,scene,paint,reset}=easel({onPrint:()=>{canvas.style.backgroundImage=''}}),camera=new T.OrthographicCamera(-1.07,1.07,1.03,-1.03,.05,20)
 camera.position.set(0,0,6)
 const turn=new T.Group(),pivot=new T.Group()
 turn.rotation.z=-.58;turn.add(pivot);scene.add(turn)
 const models=new Map()
 let drag=null,angle=.18,who=null,self=null,card
 const full=new T.OrthographicCamera(-.7,.7,1.001,-1.001,.05,20);full.position.set(0,.12,6);full.lookAt(0,0,0)
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(drag===null)return
  angle+=(e.clientX-drag)*.021;drag=e.clientX
 }
 canvas.onlostpointercapture=canvas.onpointerup=()=>{drag=null}
 canvas.dataset.spin=1
 return {
  // Whoever is carrying all this, with nothing chosen: head to boots, and what is in the hand.
  attach(host,kind,gear,p,first){
   host.classList.toggle('me',kind==='me')
   // The first draw may still be waiting on the tailor or the GPU. Keep
   // the same picture as the pack square until the model can turn.
   const next=kind==='me'?portrait(lookOf(p,first).face):'background:center / 82% auto no-repeat url('+kitImage(kind,gear)+')'
   if(card!==next){
    reset();card=next;canvas.style.cssText=next
   }
   if(kind==='me'){
    if(!who||!same(who,p,first)){who=dressed(p,first);who.studio=true;who.group.traverse(o=>{if(o.isMesh)o.frustumCulled=false});who.group.scale.setScalar(who.group.children[0].fitPlate ? .9 : 1.06);who.group.position.y=-.97}
    self=p;turn.rotation.set(0,0,0);pivot.clear();pivot.add(who.group);host.append(canvas)
    return canvas
   }
   self=null
   if(isArmour(kind)){
    const key=kind+(p?.look?.sex||'m')+(gear[kind]||1);turn.rotation.set(armour[kind].at==='head'?.16:.05,0,0);pivot.clear();host.append(canvas)
    let m=models.get(key)
    if(!m){
     m=new T.Group();m.done=false;models.set(key,m);const o=garment(kind,p?.look?.sex,null,gear[kind]||1)
     o.ready.then(()=>{const box=around(o),size=box.getSize(new T.Vector3()),k=1.72/Math.max(size.x*.96,size.y,size.z*.8,.05);o.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-k);o.scale.setScalar(k);const back=new T.Group();back.rotation.y=Math.PI+.42;back.add(o);m.add(back);m.done=true})
    }
    pivot.add(m);return canvas
   }
   const key=kind+'/'+(gear[kind==='sword'&&gear.steel?'steel':kind]||1)+(kind==='musket'&&gear.bayonet?'bayonet':kind==='sword'&&gear.steel?'steel':kind==='axe'&&gear.axe?'oak':'')
   const meal=kitchenItem(kind),isFood=meal||drawn(kind)||['gold','mixedCoin','copperPenny','glass','rest','fed'].includes(kind)
   turn.rotation.z=isFood?(kind==='wedge'?-.3:kind==='dressing'?.68:0):-.58
   turn.rotation.x=meal?.63:isFood?(laid[kind]??.18):0
   if(!models.has(key)){
    const o=smallGoods(kind)||(meal?mealModel(kind):isFood?provision(kind):makeTool(kind,gear))
    const bounds=new T.Box3().setFromObject(o)
    const scale=(isFood?1.53:1.84)/Math.max(...bounds.getSize(new T.Vector3()).toArray())
    const by=framed[kind]
    if(by){o.scale.setScalar(by[0]);o.position.set(by[1],by[2],0)}
    else{o.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale);o.scale.setScalar(scale)}
    models.set(key,o)
   }
   pivot.clear();pivot.add(models.get(key))
   host.append(canvas)
   return canvas
  },
  render(time,done){
   if(!canvas.isConnected)return
   if(self){
    who.update(time,0,0,false,{...self,shown:true},0);who.group.position.y=-.97
    if(!who.group.children[0].userData.cut)return
    pivot.rotation.y=Math.PI+angle+Math.sin(time*.4)*.16;turn.position.y=0;const fine=Math.min(2,Math.max(1,innerHeight*devicePixelRatio/1000));paint(full,Math.round(400*fine),Math.round(572*fine));return
   }
   // The tailor fills an empty hanger after the garment has been cut.
   if(pivot.children[0]?.done===false)return
   pivot.rotation.y=angle+Math.sin(time*.86)*.28
   turn.position.y=Math.sin(time*1.47)*.022
   paint(camera,574,550,done)
  }
 }
}
function kitImage(k,gear){
 const key=k==='axe'&&gear.axe?'oak':k==='sword'&&gear.steel?'steel':k
 return asset(`/art/gear/${key}.webp`)
}
export const kitIcon=(k,p)=>`<img alt="" class="gear-picture" draggable="false" src="${kitImage(k,p.gear)}">`
export function beltSlots(p,edit=false,kit=false){
 return p.belt.map((k,i)=>{
  const tag=edit?'button':'div'
  return `<${tag} class="slot ${!kit&&k===p.tool?'selected':''} ${k?'':'blank'}" data-slot="${i}" title="${k?title(p,k):'Empty'}" ${edit?'aria-label="Assign to slot '+(i+1)+'"':''}><b>${i+1}</b>${k?kitIcon(k,p):edit?'＋':''}${p.goods?.[k]?`<em>${p.goods[k]}</em>`:''}</${tag}>`
 }).join('')
}

// What is in the hand, and how to have it out of the hand.
export function toolLine(p){
 return title(p,p.tool)
}
