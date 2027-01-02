// The turnkey hauls a whetted prison key up between the net davits.
// Each curved arm is built up from three thin lengths of steamed oak.
import {Mason} from './portsMason.js'
import {mix,hash} from './timbers.js'
const {sin,cos,PI}=Math
const pitch=0x312721,wood=0x644331,band=0x464036,reed=0xb29655,tar=0x534536

function arm(b,fine,e,h,x,y,z){
 const a=b.at(e*x,y,z)
 // Tangent at the knee and at the throat. The last return carries
 // the sheave instead of ending in a point.
 const p=t=>[0,h*(1-(1-t)**2.5),-4.86*t*t]
 const arc=Array.from({length:29},(_,i)=>p(i/28))
 for(let j=-1;j<=1;j++){
  const ply=a.at(.126*j,0,0)
  ply.tube('oak',j?wood:pitch,arc,t=>.204-.074*t,12)
 }
 const brace=[0,0,2.3]
 a.beam('oak',pitch,[0,0,0],brace,.43,.31)
 a.beam('oak',wood,brace,p(.39),.243)
 a.beam('oak',pitch,[0,.09,.72],p(.24),.186)
 for(const t of [.013,.052,.106,.235,.392,.56,.735,.879,.981]){
  const [u,v,w]=p(t),r=.35-.077*t
  a.tube('brass',t>.87?0x806344:band,[p(t-.009),p(t+.009)],r,16)
  if(!fine)continue
  const m=fine.at(e*x+u,y+v,z+w)
  m.tube('brass',0xa37a51,[[-r-.026,0,0],[r+.026,0,0]],.063,10)
 }
 const c=p(.86)
 a.tube('plain',pitch,[brace,c],.054,7)
 a.tube('plain',tar,[[0,.32,2.14],p(.72)],.036,6)
 if(!fine)return
 a.put('block',0,h-.33,-4.73,0,1.42)
 a.put('shiplamp',0,h-.87,-3.38,0,1.27)
 // Reed fenders are lashed across the heels, where the hawser rubs.
 for(let i=0;i<23;i++){
  const t=PI*2*i/23,r=.346+.034*sin(t*7)
  const [u,v,w]=p(.118+.043*hash(i,e))
  const d=r*cos(t)
  a.tube('oak',i%3===0?reed:0x807044,[[r*sin(t),.23,d],[r*sin(t),v*.63,d+w*.47],[u+r*sin(t),v,d+w]],.049,6)
 }
 for(const t of [.028,.065,.096]){
  for(const j of [-1,1])a.tube('oak',tar,[p(t+.003*j),p(t+.003*j+.003)],.431,14)
 }
}

function mesh(b,x,h,z,n){
 const sample=(u,v)=>[x*(2*u-1)*.96,h-.12-v*(.78+n*(1-(2*u-1)**2))-.18*sin(PI*u),z+.27*v+.11*cos(u*PI*4)]
 for(let i=0;i<=18;i++){
  const q=sample(i/18,0)
  if(i%2===0)b.tube('oak',reed,[mix(q,sample(i/18,.22),.12),mix(q,sample(i/18,.22),.51)],.079,8)
  const line=Array.from({length:11},(_,j)=>sample((i+(i&&i<18&&j%2?.5:0))/18,j/10))
  b.tube('oak',i%2?0x615744:tar,line,.017,5)
 }
 for(let i=0;i<=5;i++)b.tube('oak',tar,Array.from({length:19},(_,j)=>sample(j/18,i/5)),i===5?.042:.018,5)
}

export function sedgeYard(b,fine,k,s,root,palette,lights){
 const y=k.sheer(-.76),h=s.post?6.2:8.45,z=-k.half*.76,x=k.width(-.76)-.19
 const top=y+h,w=z-4.73
 for(const e of [-1,1]){
  arm(b,fine,e,h,x,y,z)
  lights.push(['halo',e*x,top-.61,z-3.38,2.4])
 }
 b.tube('oak',pitch,[[-x-.34,top,w],[x+.34,top,w]],.162,16)
 for(const q of [-x,-x+.43,-.31,.31,x-.43,x])b.tube('brass',band,[[q-.077,top,w],[q+.077,top,w]],.192,14)
 const net=new Mason()
 mesh(net,x,0,0,s.post===1?.52:2.03)
 const bunt=net.finish(palette)
 bunt.position.set(0,top,w+.13);root.add(bunt)
 const key=new Mason(),rope=new Mason()
 if(s.post!==2){
  key.tube('brass',0x9a723b,Array.from({length:33},(_,i)=>[0,.265*cos(i*PI/16)-.34,.265*sin(i*PI/16)]),.064,10)
  key.tube('brass',band,[[0,-.56,0],[0,-1.97,0]],.09,12)
  for(const t of [-.78,-1.36,-1.89])key.tube('brass',reed,[[0,t,0],[0,t-.082,0]],.108,12)
  for(const d of [0,.32])key.beam('brass',0x96703e,[0,-1.55-d,0],[0,-1.55-d,-.42],.118)
  rope.tube('oak',tar,[[0,0,0],[0,-1,0]],.049,8)
 }
 const hook=key.finish(palette),fall=rope.finish(palette)
 if(s.post!==2)root.add(hook,fall)
 hook.position.set(0,top,w-.24);fall.position.copy(hook.position)
 return (ship,t,far)=>{
  const q=ship.ruse
  bunt.visible=!(q?.broken||q?.stage>1||far>330)
  bunt.rotation.x=-root.rotation.x*.64+.074*sin(t*1.38)
  if(s.post===2)return
  hook.visible=(ship.post===1||!!q?.spare)&&!q?.stage
  const left=(q?.openUntil||0)-t,d=2.25*Math.max(0,Math.min(1,8-left,left))
  hook.position.y=top-d
  hook.rotation.z=-root.rotation.z*.83+.073*sin(t*1.76)
  fall.visible=hook.visible&&d>.01
  if(fall.visible)fall.scale.y=d
 }
}

// Two rush heads on the sail, as on the reed sheaths at the foot of the davits.
export function sedgeCloth(g,badge,post){
 g.save()
 g.fillStyle=post?'#727342':'#424e30';g.fillRect(0,0,512,512)
 for(let i=0;i<9;i++){
  g.fillStyle=i%2?'#29391e55':'#9d966523';g.fillRect(57*i,0,52,512)
 }
 for(const x of [14,30,478,494]){
  g.fillStyle='#c6ad71';g.fillRect(x,0,4,512)
 }
 if(badge){
  g.translate(256,396)
  g.fillStyle='#dfc582'
  for(const e of [-1,1]){
   g.save();g.scale(e,1)
   g.beginPath()
   g.moveTo(-2,0);g.quadraticCurveTo(43,-107,183,-200)
   g.quadraticCurveTo(147,-110,53,0);g.fill()
   g.strokeStyle=g.fillStyle;g.lineWidth=12
   g.beginPath();g.moveTo(10,3)
   g.quadraticCurveTo(25,-107,76,-239);g.stroke()
   g.beginPath();g.ellipse(88,-276,21,62,.37,0,2*PI);g.fill()
   g.restore()
  }
  g.beginPath();g.moveTo(0,-315);g.lineTo(23,-150);g.lineTo(0,-60);g.lineTo(-23,-150);g.fill()
 }
 g.restore()
}
