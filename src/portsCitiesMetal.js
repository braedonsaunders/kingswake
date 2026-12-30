import * as T from 'three'
import {brass,iron,oak} from './portsMason.js'

const {sin,cos,PI}=Math
const tau=2*PI

// One enamel sheet for the twenty faces and the inscription around the lip.
export function gilt(){
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const g=c.getContext('2d')
 g.textAlign='center';g.textBaseline='middle'
 g.fillStyle='#497266';g.fillRect(0,0,1024,512)
 g.fillStyle='#ffdf88';g.font='bold 69px Georgia'
 g.fillText('AUX DEUX RIVES',512,64,939)
 for(let i=0;i<2;i++){
  g.save()
  g.translate(256+i*512,320)
  g.fillStyle=i?'#3a5146':'#fff0cc';g.fillRect(-256,-192,512,384)
  g.fillStyle=i?'#ffda83':'#392115'
  for(let j=0;j<60;j++){
   g.rotate(tau/60)
   g.fillRect(-2,-185,j%5?3:7,j%5?9:17)
  }
  g.font='bold 40px Georgia'
  for(let j=1;j<=12;j++)g.fillText(i?j:['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][j-1],139*sin(j*PI/6),-139*cos(j*PI/6),78)
  g.restore()
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,name:'Quay enamel',roughness:.5})
}

export function bell(m){
 const bronze=0xad8358,green=0x679d8a
 const profile=[[1.37,2.08],[1.39,2.13],[1.37,2.18],[1.26,2.24],[1.15,2.32],[1.02,2.52],[.94,2.73],[.83,3.13],[.73,3.83],[.7,3.97],[.56,4.09],[.3,4.13],[.3,4.4]]
 for(let i=1;i<profile.length;i++){
  const [r,y]=profile[i-1],[R,Y]=profile[i]
  m.round('brass',i===1||i===4||i===8?green:bronze,0,y,0,r,Y-y,R,64,false)
 }
 m.round('brass',0x63442d,0,3.13,0,.67,-1.05,1.2,64,false)
 m.round('brass',green,0,2.08,0,1.2,-.001,1.37,64,false)
 m.round('brass',bronze,0,3.13,0,.67,.16,.71,64)
 for(const [r,y] of [[1.39,2.13],[1.17,2.32],[1.05,2.52],[.89,3.01],[.78,3.81],[.78,3.87]]){
  m.round('brass',brass,0,y,0,r,.025,r,64,false)
 }
 for(let j=0;j<32;j++){
  const point=(k,r,y)=>[r*sin((k-16)*.055),y,r*cos((k-16)*.055)]
  const u=j/32,v=(j+1)/32
  m.face('gilt',0xffffff,point(j,1.16,2.33),point(j+1,1.16,2.33),point(j+1,1.036,2.51),point(j,1.036,2.51),1,[u,.76,v,.76,v,.99,u,.99])
 }
 m.box('oak',oak,0,4.35,0,6.5,.56,.61)
 for(const side of [-1,1]){
  m.box('oak',oak,side*2.42,0,0,.41,5.61,.5)
  for(const z of [-1,1])m.beam('oak',oak,[side*2.42,0,z*1.9],[side*2.42,3.96,0],.22)
  for(const y of [.37,4.12,4.93])m.box('plain',iron,side*2.42,y,0,.46,.14,.55)
  for(const x of [.47,.64])m.box('plain',iron,x*side,4.09,0,.09,.87,.67)
 }
 m.cord([[.6,4.93,.29],[1.65,4.32,.44],[1.66,2.32,.48],[1.65,1.53,.5],[1.83,1.38,.51],[1.98,1.53,.51],[1.67,2.07,.46]],.042)
}

export function tongue(m){
 m.round('plain',iron,0,1.91,0,.068,1.44,.085,24)
 for(let i=-10;i<10;i++){
  const a=i*PI/20,b=a+PI/20
  m.round('plain',0x4e4641,0,1.86+.25*sin(a),0,.234*cos(a),.25*(sin(b)-sin(a)),.234*cos(b),36,false)
 }
 m.round('brass',brass,0,2.14,0,.108,.12,.105,24)
}

// Only one is on ferry time. Cases and enamel bake with the room. All
// sixty hands share one draw, changed once a second near the clockmaker.
function clocks(place){
 for(let j=0;j<20;j++)place(j,(j%10-4.5)*.733,j<10?1.69:2.83,.239+j%3*.024)
}
export function cases(m,z){
 clocks((j,x,y,r)=>{
  const wood=[0x523223,0x754538,0x484c44,0x994829][j%4]
  const c=j===2?0xb42c1e:wood
  const f=m.at(x,y,z)
  if(j%3){
   f.box('oak',c,0,-r-.192,-.089,.59,r*2+.23,.16)
   f.box('oak',c,0,-r-.219,-.08,.64,.067,.203)
   f.box('oak',c,0,r+.034,-.08,.66,.065,.203)
   f.panel('plain',brass,0,-r-.122,.01,.085,.075)
  }
  const rim=(rad,i)=>[rad*sin(i*tau/36),rad*cos(i*tau/36)]
  const uv=([u,v])=>[(j%2?.75:.25)+u*.182,.375+v*.363]
  for(let i=0;i<36;i++){
   const a=rim(r,i+1),b=rim(r,i)
   f.face('gilt',0xffffff,[0,0,.059],[...a,.059],[...b,.059],null,1,[...uv([0,0]),...uv(rim(1,i+1)),...uv(rim(1,i))])
   const p=rim(r+.045,i+1),q=rim(r+.045,i)
   f.face('oak',c,[...a,.058],[...p,.075],[...q,.075],[...b,.058])
   f.face('plain',c,[...p,.075],[...p,-.126],[...q,-.126],[...q,.075])
  }
 })
}

export function clockwork(root,b){
 const material=new T.MeshStandardMaterial(),hands=new T.InstancedMesh(new T.BoxGeometry(),material,60)
 hands.name='À la Bonne Heure';hands.frustumCulled=false
 hands.position.set(b.x-root.position.x,b.y,b.z-root.position.z)
 hands.rotation.y=b.a
 root.add(hands)
 const o=new T.Object3D(),colour=new T.Color()
 const z=-b.d/2+.47
 let last
 return {update(time,show){
  hands.visible=show
  if(!show||last===Math.floor(time))return
  last=Math.floor(time)
  clocks((j,x,y,r)=>{
   const t=(time+620)*36+(j===2?0:(j+1)*1681)
   for(let i=0;i<3;i++){
    const k=j*3+i,a=tau*(i===2?last+j*7:t)/[43200,3600,60][i],length=r*[.48,.75,.86][i]
    o.position.set(x+sin(a)*length*.44,y+cos(a)*length*.44,z+i*.006)
    o.rotation.z=-a;o.scale.set([.027,.017,.01][i],length,.004)
    o.updateMatrix()
    hands.setMatrixAt(k,o.matrix)
    if(!hands.instanceColor||hands.instanceColor.version===0)hands.setColorAt(k,colour.setHex(i===2?0xcc3729:j%2?0xffe08f:0x281912))
   }
  })
  hands.instanceMatrix.needsUpdate=true
  if(!hands.instanceColor.version)hands.instanceColor.needsUpdate=true
 },dispose(){
  hands.removeFromParent();hands.dispose();hands.geometry.dispose();material.dispose()
 }}
}
