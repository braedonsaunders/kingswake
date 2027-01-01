import * as T from 'three/webgpu'
import {quarrels} from '../shared/clanWars.js'
import {factions} from '../shared/factions.js'
import {range,hulls,offset} from '../shared/navy.js'
import {rowboat} from './backwoods.js'
import {Mason,oak,honey,brass,sides} from './portsMason.js'
import {yard} from './shipwright.js'
import {dispose} from './boatwright.js'

const views=new WeakMap(),blue=0x244a85,tar=0x392824
// Both impressions come from the same die. The little boat cut into it
// makes the inverted impression visible even before the writing resolves.
function account(q,hole){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=640
 const c=canvas.getContext('2d')
 for(let i=0;i<2;i++){
  c.save()
  c.translate(256+512*i,320)
  c.fillStyle=i?'#f4deb0':'#ffefc4'
  c.fillRect(-255,-320,510,640)
  c.strokeStyle='#a16742';c.lineWidth=3;c.strokeRect(-233,-295,466,590)
  c.textAlign='center';c.fillStyle='#352517';c.font='bold 62px Georgia'
  c.fillText(q.boat,0,-184,430)
  c.font='bold 42px Georgia'
  c.fillText(q.goods==='cloth'?'IV   CROWNS':q.goods==='food'?['WEDDING','HELM BOOK'][i]:['FREED','HIRED'][i],0,232,410)
  c.translate(0,4)
  if(i)c.rotate(Math.PI)
  c.strokeStyle=c.fillStyle=q.goods==='cloth'?'#164794':'#632657'
  c.lineWidth=26;c.beginPath();c.arc(0,0,152,0,7);c.stroke()
  c.lineWidth=4;c.beginPath();c.arc(0,0,126,0,7);c.stroke()
  c.beginPath()
  for(const [x,y] of [[-97,38],[101,38],[64,76],[-56,76]])c.lineTo(x,y)
  c.fill()
  for(const k of sides){
   c.beginPath();c.moveTo(7*k,-96);c.lineTo(7*k,22);c.lineTo(k*83,22);c.fill()
  }
  if(i&&hole){
   c.translate(-104,102);c.beginPath()
   for(let n=0;n<60;n++){
    const r=50+10*Math.sin(31*n)+7*Math.cos(25*n)
    c.lineTo(r*Math.cos(n*.105),r*Math.sin(n*.105))
   }
   c.closePath();c.strokeStyle='#674227';c.lineWidth=12;c.stroke()
   c.globalCompositeOperation='destination-out';c.fill()
  }
  c.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,roughness:.96,alphaTest:.5})
}
function sheets(root,q,hole){
 const material=account(q,hole)
 for(const side of sides){
  const g=new T.PlaneGeometry(5.4,3.38,18,8),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),v=(1.69-p.getY(i))/3.38
   const z=(.07+.1*v)*Math.sin(x*5)+.22*v*v
   p.setXYZ(i,x+Math.sign(x||.01)*.055,p.getY(i)-.06*Math.cos(x*.58),side*z+.008)
  }
  g.computeVertexNormals()
  const o=new T.Mesh(g,material)
  o.rotation.y=side<0?Math.PI:0;o.position.y=3.82
  root.add(o)
 }
 return material
}
function cargo(b,ice){
 if(ice)for(const k of sides){
  b.box('oak',oak,k*.63,.16,0,.14,.23,4)
  b.beam('brass',brass,[k*.63,.08,-2],[k*.63,.51,-2.45],.12)
  for(let i=-3;i<=3;i++)b.box('oak',honey,0,.32,i*.46,1.76,.13,.44)
 }
 for(const k of sides){
  b.beam('oak',honey,[k*.53,.24,0],[k*2.82,5.84,0],.107)
  b.beam('oak',oak,[k*2.95,5.58,0],[0,5.58,0],.105)
  for(const end of sides)b.beam('plain',tar,[0,.42,end*(ice?1.65:3.25)],[k*2.7,5.56,0],.035)
  for(let j=0;j<3;j++){
   const z=k*(.62+j*.67)
   b.box('canvas',[0xf5dfad,0xb94b32,blue][j],0,.7,z,1.37,.6,.64)
   for(const x of sides)b.box('oak',tar,x*.45,.73,z,.055,.61,.66)
  }
 }
}
export function pennant(id){
 const f=factions[id],m=new Mason()
 for(const k of sides)m.face('flag',f.colour,[0,.4,0],[k*2,.23,0],[k*2,-.25,0],[0,-.4,0])
 m.box('plain',f.trim,0,0,0,.26,.8,.03)
 m.beam('oak',honey,[0,-3,0],[0,.56,0],.05)
 return m.finish(yard())
}
// Draw a slack line once. Its end points move every frame, but the
// number of strands and the dip above the water are constant.
function rope(a,b,v){
 const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z)
 if(d<1||d>100)return
 let line=v.lines.children[v.count++]
 if(!line){
  const m=new Mason(),p=[]
  for(let i=0;i<=8;i++)p.push([0,.88-.53*Math.sin(Math.PI*i/8),3*i])
  m.tube('oak',honey,p,.052,5)
  line=m.finish(yard())
  v.lines.add(line)
 }
 line.visible=true
 line.position.set(a.x,0,a.z);line.rotation.y=Math.atan2(x,z);line.scale.z=d/24
}
function remove(v){
 dispose(v.root)
 if(v.paper){v.paper.map.dispose();v.paper.dispose()}
}
export function battleView(scene,eye,fleet,time,people,foot){
 const b=fleet?.battle,show=b?.visible&&eye&&range(eye,b)<(b.ice?240:1050)
 let v=views.get(scene)
 const hole=b?.age>=200
 if(v&&(!show||v.start!==b.start||v.hole!==hole)){
  remove(v);views.delete(scene);v=null
 }
 if(!show)return
 if(!v){
  const root=new T.Group(),lines=new T.Group()
  root.name='Company freight'
  let boat
  if(b.ice){
   const m=new Mason();cargo(m,true);boat=m.finish(yard());root.add(boat)
  }else boat=rowboat({root},0,0,0,{L:8,B:2.7,paint:blue,trim:0xeac288,load:m=>cargo(m,false),oars:false})
  const paper=sheets(boat,quarrels[b.kind],hole)
  root.add(lines);scene.add(root)
  views.set(scene,v={root,boat,lines,flags:new Map(),start:b.start,paper,hole})
 }
 const o=b.boat,boat=v.boat
 boat.visible=!b.taken
 boat.bob?.(time)
 boat.position.set(o.x,b.ice?.075:boat.position.y,o.z);boat.rotation.y=-o.yaw
 if(v.at===time)return
 v.at=time
 const ships=b.ice?foot:fleet.enemies
 const lead=ships?.find(e=>e.battle&&!e.battle.slot&&!e.battle.side&&e.hp>0)
 for(const flag of v.flags.values())flag.visible=false
 for(const p of people){
  const h=b.hands[p.id],s=b.ice?p.travel:p.ship
  if(!s||h?.side==null||range(b,s)>500)continue
  let flag=v.flags.get(p.id)
  if(!flag){flag=pennant(b.sides[h.side]);v.flags.set(p.id,flag);v.root.add(flag)}
  const staff=b.ice?s:offset(s,0,hulls[s.hull].L*.5+.9)
  flag.visible=true;flag.position.set(staff.x,b.ice?3:hulls[s.hull].H+3.8,staff.z)
  flag.rotation.y=-s.yaw
 }
 // A line moves with the poles, at the simulation rate.
 v.count=0
 for(const line of v.lines.children)line.visible=false
 if(lead&&!b.thief&&!b.taken&&!b.loose)rope(o,b.ice?lead:offset(lead,0,hulls[lead.hull].L*.44),v)
 for(const p of people){
  const line=b.hands[p.id]?.rope
  if(!line)continue
  const from=b.ice?p.travel:p.ship,to=line==='boat'?o:ships.find(e=>e.id===line)
  if(from&&to)rope(from,to,v)
 }
}
