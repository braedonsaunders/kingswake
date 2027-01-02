// Crow's fighting tops and yards still use the frigate's running rigging.
// Rake aft, with room to work the swivels even under the lower course.
import {Mason} from './portsMason.js'
import {lathe} from './timbers.js'
const {sin,cos,PI}=Math
const wrought=0x443936,tar=0x2e2420,copper=0xa36746
export function crowSpar(q,i){
 q.height=[21.6,26.4,17.4][i]
 q.head=q.height*.906
 q.fall=q.head-(i===2?7.6:5.6)
 q.width*=1.09
 q.r*=1.08
}

// The patches are cut from old red flags. Put them under the reef bands,
// seams, wear and scorch passes so the whole drawing weathers together.
export function crowCloth(g,badge){
 g.fillStyle='#191b22';g.fillRect(0,0,512,512)
 g.fillStyle='#7e2923';g.fillRect(0,0,21,512)
 for(const [x,y,w,h,a] of badge?[[395,346,83,112,-.06],[47,318,73,116,.05],[103,270,37,83,-.09]]:[[23,23,81,68,.04],[422,353,58,96,-.13],[466,297,47,71,.09]]){
  g.save();g.translate(x,y);g.rotate(a)
  g.fillStyle='#882821';g.fillRect(0,0,w,h)
  g.lineWidth=1.6;g.strokeStyle='#c77c58';g.setLineDash([3,2])
  for(const d of [2,6])g.strokeRect(d,d,w-2*d,h-2*d)
  g.restore()
 }
 if(!badge)return
 // A crow dropping on its prey. The split primaries follow the bolt seams.
 g.fillStyle='#ae372a'
 g.beginPath();g.moveTo(237,250)
 for(const [x,y] of [[139,192],[39,81],[78,167],[36,143],[95,218],[54,199],[129,258],[92,252],[180,291],[219,294],[170,356],[225,345],[251,311],[311,300],[332,313],[327,289],[298,272],[357,255],[431,185],[386,213],[455,119],[411,157],[458,50],[365,174],[283,217]])g.lineTo(x,y)
 g.closePath();g.fill()
}
export function crowRents(g,random){
 g.save();g.globalCompositeOperation='destination-out';g.fillStyle='#000'
 for(let i=0;i<18;i++){
  const x=i%2?512:0,y=74+random()*393,w=(x?-1:1)*(3+random()**3*36)
  g.beginPath();g.moveTo(x,y-4);g.lineTo(x+w*.26,y-1)
  g.lineTo(x+w,y+7);g.lineTo(x+w*.4,y+6)
  g.lineTo(x+w*.21,y+8);g.lineTo(x,y+13);g.fill()
 }
 g.restore()
}

// Stop the net to the rail at both ends of the waist. Keep the centre
// clear for the gangway, and the meshes above the port lids.
function rail(b,fine,k,side,a,end){
 const station=(u,v)=>{
  const t=a+(end-a)*u
  return [side*(k.width(t)-k.inward(k.wall(t))+.125*sin(PI*u)*sin(PI*v)),k.sheer(t)+k.wall(t)+.82*v-.055*sin(PI*u),k.half*t]
 }
 for(let i=0;i<=4;i++){
  const p=station(i/4,0),top=station(i/4,1)
  p[1]-=.28
  b.beam('oak',tar,p,top,.104,.13)
  const m=b.at(...top)
  m.beam('brass',wrought,[0,-.16,0],[0,.067,0],.124,.142)
  if(fine&&i%2){
   b.put('falconet',top[0],top[1]+.31,top[2],-side*(i===1?1.34:1.54),.87)
   lathe(m,'brass',copper,0,0,0,[[.074,.065],[.074,.086],[.052,.095],[.042,.124]],10)
  }
 }
 b.tube('oak',0x644330,Array.from({length:13},(_,i)=>station(i/12,1)),.063,8)
 if(!fine)return
 const n=a<0?20:12
 for(let i=-3;i<n;i++)for(const e of [-1,1]){
  const cord=[]
  for(let j=0;j<=4;j++)if(i+j>=0&&i+j<=n)cord.push(station((i+j)/n,e<0?1-j/4:j/4))
  fine.cord(cord,.013,0x886949,4)
 }
}

function link(m,i){
 m.tube('brass',i%3?wrought:0x6f4a36,Array.from({length:13},(_,j)=>[.04*cos(j*PI/6),.079*sin(j*PI/6),0]),.013,5)
}

export function crowGear(b,fine,k,root,palette,own){
 const tackle=new Mason()
 for(const side of [-1,1]){
  rail(b,fine,k,side,-.8,-.48)
  rail(b,fine,k,side,.34,.527)
  // Quarterdeck drums, axes fore and aft, taking the pull across two
  // knees. The chain leads out over the side to a hanging grapnel.
  const t=.715,x=side*(k.width(t)-.87),z=t*k.half
  const m=b.at(x,k.floorY,z,side*PI/2)
  for(const e of [-1,1]){
   m.beam('oak',0x593722,[e*.73,.09,-.54],[e*.73,.09,.98],.19,.18)
   m.beam('oak',tar,[e*.73,.11,.43],[e*.73,1.24,1.06],.16)
   m.beam('brass',wrought,[e*.73,1.2,1.05],[e*.73,1.48,1.05],.18)
   for(const d of [-.38,.34])lathe(m,'brass',copper,e*.73,.18,d,[[.04,0],[.04,.032],[0,.035]],6)
  }
  m.tube('brass',wrought,[[-.82,1.32,1.05],[.82,1.32,1.05]],.078,12)
  if(!fine)continue
  const near=fine.at(x,k.floorY,z,side*PI/2)
  m.put('windlass',0,.18,0,0,1.18)
  for(let i=-3;i<=3;i++){
   const u=i*.079
   near.tube('brass',i%2?wrought:0x684733,Array.from({length:21},(_,j)=>[u,.7+.27*cos(j*PI/10),.27*sin(j*PI/10)]),.045,6)
  }
  for(let i=0;i<12;i++){
   const a=i*.12
   const p=near.at(0,.94+.39*a-.06*sin(a*PI),.01+a*.89)
   p.tube('brass',wrought,Array.from({length:13},(_,j)=>{
    const u=.04*cos(j*PI/6),v=.079*sin(j*PI/6)
    return [i%2?u:0,.44*v+(i%2?0:u),.9*v-(i%2?0:.44*u)]
   }),.013,5)
  }
  const drop=tackle.at(x+side*1.19,0,0)
  for(let i=0;i<13;i++)link(drop.at(0,-i*.126,0,i%2*PI/2),i)
  for(let i=0;i<4;i++){
   const arm=drop.at(0,-1.54,0,i*PI/2+.32)
   arm.tube('brass',wrought,Array.from({length:17},(_,j)=>{
    const a=j*PI/17
    return [.17*(1-cos(a)),-.12-.33*sin(a),0]
   }),u=>.042*(1-u**4),8)
  }
  drop.tube('brass',wrought,[[0,-1.5,0],[0,-1.8,0]],.051,10)
 }
 if(!fine)return
 const hooks=tackle.finish(palette)
 hooks.position.set(0,k.floorY+1.45,.715*k.half)
 root.add(hooks)
 const ruby=palette.ruby=palette.glass.clone()
 own.push(ruby)
 ruby.emissive.setHex(0xff1a08)
 return (ship,t,far)=>{
  const lost=ship.ruse?.broken||ship.hp<k.hp*.18
  hooks.visible=hooks.matrixWorldAutoUpdate=far<110&&!lost
  if(hooks.visible){
   hooks.rotation.x=-root.rotation.x*.84+(ship.ruse?.stage===2?.22:.084)*sin(2.19*t)
  }
  ruby.emissiveIntensity=ship.unlit||lost?0:2.2+.26*sin(t*7)
 }
}
