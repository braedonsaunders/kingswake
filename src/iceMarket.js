import * as T from 'three/webgpu'
import {Mason} from './portsMason.js'
import {market} from './portsMarket.js'
import {fittings} from './peoples/fittings.js'
import {drawProp} from './settle/props.js'
import {makePerson} from './people.js'
import {master,wear} from './figures.js'
import {outfit} from './wardrobe.js'
import {burning} from './flames.js'
import {snowTracks} from './snowTracks.js'
import {iceHut} from './iceHut.js'
import {fair,stalls} from '../shared/winter.js'

const {sin,cos,PI,atan2,hypot}=Math
const dyes=[0xa12a1d,0x31554f,0x234866,0xae5825,0x6d314a,0xb5945a]
function street(){
 const frames=stalls.map((s,i)=>[s.x-fair.x,s.z-fair.z,[0,1,-1][i]*PI/2])
 for(let j=1;j<=5;j++)for(const side of [-1,1])frames.push([side*(6.37+.41*cos(j*28)),j*5-.62+side*.37,-side*PI/2+.033*sin(j)])
 return frames
}
function festoon(m,z,near){
 const at=i=>[(i-9)*.57,3.27+1.03*((i-9)/9)**2,z+.25*sin(i*.26)]
 for(const k of [-1,1])m.tube('oak',0x634328,[[5.13*k,0,z],[5.13*k,4.48,z]],.063,6)
 m.tube('plain',0x61462a,Array.from({length:19},(_,i)=>at(i)),.023,5)
 for(let i=0;i<18;i++){
  const p=at(i),q=at(i+1),tip=[p[0]+.29,p[1]-.39-.17*sin(i*21),p[2]+.15]
  const c=[0xb43421,0xf7ba58,0x366a72][i%3]
  m.face('canvas',c,p,tip,q);m.face('canvas',c,p,q,tip)
  if(near&&i%6===3)m.lamp(...p,1.16,{glow:3.8})
 }
}
function trampled(root){
 const {put,finish}=snowTracks(root)
 for(let j=0;j<6;j++)for(let i=0;i<48;i++){
  const x=(j-2.5)*1.26+.61*sin(i*.18+j*13)+.16*(i%2?1:-1)
  put(x,i*.63+.81*cos(j*14),.21*cos(i*39+j),.2,.38,1,.28,0,.014)
 }
 for(let j=0;j<3;j++)for(const side of [-1,1]){
  const x=j*2.6-2.5+.55*side
  put(x,15,.037*cos(j*3),.082,29,0,.23,0,.013)
 }
 for(let i=0;i<76;i++)put(sin(i*19)*4,15+14*sin(i*4.29),i,.96,2.4,1,.092,0,.011)
 finish(0)
}
function child(i,palette){
 const p=makePerson('merchant',i?'maid':'rover')
 const look=outfit(i?'maid':'rover',()=>i?.21:.62)
 wear(p,'skater'+i,{...look,wear:['tunic','hood','trousers','boots'],beard:null,top:i?0xb13523:0x245471,second:0xdf9437})
 p.group.scale.setScalar(i?.68:.74)
 p.bones.head.scale.setScalar(1.19)
 for(const s of [-1,1]){
  const blade=new Mason()
  blade.tube('plain',0x596378,[[0,-.11,.08],[0,-.13,.03],[0,-.13,-.18],[0,-.072,-.24]],.016,6)
  p.bones['foot'+s].add(blade.finish(palette))
 }
 return p
}
// Assemble a stall at a time, out beyond the last spruce tops. Keep the
// wares and the people out of the distant view across the lake.
function* dress(root,palette,people){
 const m=new Mason(),frames=street()
 for(const [i,[x,z,a]] of frames.entries()){
  const b=m.at(x,0,z,a),style={...fittings(['human','dwarf','gral','elf','orc','vesk','krell'][i%7]),cloth:dyes[i%6]}
  const plan={a,trader:[6,4,2,0,1,3,7,5][i%8],seed:79+i}
  market(b,plan,{style},1)
  market(b,plan,{style},2)
  if(i===0)for(let j=0;j<4;j++)b.round('plain',0xddaa40,(j-1.5)*.812,1.075,.58,.13,.009,.13,12)
  b.put(i%2?'keg':'sack',-1.91,.01,.49,.17*i,.96)
  b.panel('canvas',style.cloth,0,.12,-1,3.51,2.86)
  const seller=master(makePerson('merchant',['merchant','goodwife','docker','cook'][i%4]),'fair'+i)
  seller.group.position.set(...b.point(.29*sin(i*14),.01,-.19));seller.group.rotation.y=a+PI
  people.push({p:seller,i})
  if(i%3!==1){
   const p=master(makePerson('merchant',['sailor','goodwife','rover'][i%3]),'buyer'+i)
   p.group.position.set(...b.point(.69*cos(i*52),.01,1.72))
   p.group.rotation.y=a+.28*cos(i)
   people.push({p,i:i+25,buy:true})
  }
  yield
 }
 for(let i=0;i<2;i++)people.push({p:child(i,palette),i,skate:true})
 for(const z of [2.4,11.8,21.85,27.3])festoon(m,z,true)
 for(const [x,z] of [[2.7,1.43],[-3.63,7.4],[3.68,16.54],[-3.83,24.73]]){
  m.put('brazier',x,0,z,0,1.13)
  m.fire(x,1.11,z,.58,.81,{smoke:.45,halo:5})
 }
 for(const [x,z,a] of [[-3.39,14,.23],[3.54,25.29,-.37],[4.1,6.35,.34]])drawProp({b:m},{type:'sledge',x,z,a,_y:.01})
 const {wares,covers,...fx}=m.fx
 root.add(m.finish(palette),wares.finish(palette),burning(Object.entries(fx).flatMap(([kind,list])=>list.map(q=>[kind,...q]))))
 for(const {p} of people)root.add(p.group)
 trampled(root)
 for(let i=0;i<6;i++){
  const hut=iceHut()
  hut.position.set((i-2.5)*7,0,-8-i*i*.28)
  hut.rotation.y=PI+.17*i;root.add(hut)
 }
}
function distant(palette){
 const m=new Mason()
 for(const [i,[x,z,a]] of street().entries()){
  const b=m.at(x,0,z,a),colour=dyes[i%6]
  b.panel('canvas',colour,0,.12,-1,3.51,2.86)
  b.box('oak',0x73422b,0,.05,.61,3.4,.87,.81)
  for(const side of [-1,1])b.beam('oak',0x735034,[side*1.78,0,1],[side*1.78,2.34,1],.11)
  b.face('canvas',colour,[-2,2.3,1.39],[2,2.3,1.39],[2,3,-1.21],[-2,3,-1.21])
 }
 for(const z of [2.4,11.8,21.85,27.3])festoon(m,z,false)
 return m.finish(palette)
}
export function village(palette){
 const root=new T.Group(),near=new T.Group(),far=distant(palette),people=[],build=dress(near,palette,people)
 root.add(near,far)
 root.position.set(fair.x,fair.y,fair.z)
 root.visible=false
 let ready=false
 function update(q,t,chart){
  const distance=hypot(q.x-fair.x,q.z-fair.z)
  if(!ready&&distance<322)ready=build.next().done
  near.visible=ready&&distance<103
  far.visible=!near.visible
  if(!root.visible||!near.visible)return
  for(const {p,i,skate,buy} of people){
   const m=p.group
   if(skate){
    const a=t*.32+i*PI,x=2.05*cos(a),z=15+10*sin(a)
    m.position.set(x,.048,z)
    m.rotation.set(.094,atan2(2.05*sin(a),-10*cos(a)),.055*cos(t*4+i),'YXZ')
    p.update(t+i,.18,0,false,{id:51+i},t,chart)
    for(const s of [-1,1]){
     p.bones['arm'+s].rotation.z=s*(.8+.24*sin(4*t))
     p.bones['thigh'+s].rotation.z=s*(.17+.14*sin(4*t+s))
    }
   }else{
    const d=hypot(m.position.x+fair.x-q.x,m.position.z+fair.z-q.z)
    if(d>38)continue
    p.update(t+i,0,0,false,{id:i+1},t,chart)
    p.bones.head.rotation.y+=.21*sin(t*.94+i)
    const reach=.5+.5*cos(t*1.68+i)
    p.bones.chest.rotation.x-=.11*reach
    p.bones['arm'+(buy?1:-1)].rotation.x+=.33+.71*reach
   }
  }
 }
 return {root,update}
}
