import {OrthographicCamera} from 'three/webgpu'
import {jerkinEdge} from './kitOutWear.js'
import {easel} from './easel.js'
import {makePerson} from './people.js'
import {dyed} from './figures.js'
import {dressArmour} from './dress.js'

// Keep the townsperson at work. Only their double in the glass changes clothes.
export function kitMirror(){
 const {canvas,scene,reset,paint}=easel(),camera=new OrthographicCamera(-.8,.8,1.1,-1.1,.05,12)
 camera.position.set(0,1,5)
 let man,drag,angle=.25
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag!=null){angle+=(e.clientX-drag)*.018;drag=e.clientX}}
 canvas.onlostpointercapture=canvas.onpointerup=()=>{drag=null}
 function clear(){
  if(!man)return
  reset()
  dressArmour(man,null)
  man.group.removeFromParent()
  man.group.children[0].skeleton.dispose()
  man=null
 }
 function show(host,hand,outfit){
  if(!man){
   man=makePerson('settler',hand.kind)
   man.studio=true
   man.group.children[0].material=dyed(hand.kind,hand.plainLook)
   scene.add(man.group)
   angle=.25
  }
  dressArmour(man,outfit)
  jerkinEdge(man,outfit.worn.body==='jerkin')
  host.append(canvas)
 }
 function render(time){
  if(!man||!canvas.isConnected)return
  const body=man.group.children[0]
  man.update(time)
  if(!body.userData.cut||body.userData.cut!==body.material.userData.cut)return
  body.geometry=body.userData.cut.levels[0]
  man.group.rotation.y=Math.PI+angle+Math.sin(time*.5)*.18
  man.group.scale.setScalar(body.fitPlate?.92:1.04)
  paint(camera,448,616)
 }
 return {show,clear,render}
}
