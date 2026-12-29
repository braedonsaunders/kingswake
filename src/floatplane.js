import * as T from 'three'
import {shop,exhaust} from './carriages.js'
import {dressed} from './dress.js'

const brass=0xe5b45d,iron=0x24252a,copper=0xa15224,hull=0x164340,wood=0x86411d
const linen=0xffe0a1,red=0x99271e,tan=0xc69763
let pattern
function frame(){
 const root=new T.Group(),{box,rod,oval,ring,finish,shaped,pipe}=shop(root)
 for(const side of [-1,1]){
  // Steps in the floats, with the bows swept up clear of the water.
  const x=side*1.12
  oval(hull,x,.083,0,.265,.263,2.25)
  oval(wood,x,.18,0,.25,.162,2.23)
  rod(hull,[x,.105,-1.54],[x,.37,-2.54],.215,.037)
  rod(brass,[x,.29,-1.54],[x,.412,-2.54],.021)
  for(const z of [-.94,.86]){
   rod(iron,[x,.26,z],[side*.32,1.01,z*.77],.049)
   rod(brass,[x,.26,z],[side*1.927,.882,z*.68-.51],.028)
   box(iron,x,.32,z,.395,.057,.094)
  }
  // Riveted float shoes, strakes and grab rails.
  pipe(brass,[[x,.17,2.14],[x,.28,1.45],[x,.341,-.55],[x,.325,-1.56],[x,.422,-2.48]],.022)
  for(const f of [-1,1]){
   pipe(copper,[[x+.113*f,.13,1.99],[x+.238*f,.221,.53],[x+.212*f,.223,-1.11],[x+.121*f,.238,-1.88]],.013)
   for(let j=0;j<12;j++)oval(brass,x+.235*f,.196,(j-5.5)*.139,.017,.017,.017)
  }
  for(let j=0;j<5;j++)box(tan,x,.343,j*.23-.42,.34,.023,.202)
  for(const h of [.93,2.62]){
   // Two slightly cambered surfaces with lacquered tips, ribs and spars.
   const span=h>2?5.12:4.57,z=h>2?-.97:-.51
   const profile=[[-.86,0],[-.65,.069],[-.19,.085],[.42,.036],[.91,-.041]]
   for(let j=1;j<profile.length;j++){
    const [a,b]=profile[j-1],[c,d]=profile[j]
    const panel=(x,w,color)=>box(color,side*x,h+(b+d)/2,z+(a+c)/2,w,.053,Math.hypot(c-a,d-b)+.01,-Math.atan2(d-b,c-a))
    panel((span-1.362)*.5,span-1.362,linen)
    panel(span-1.25,.0965,linen)
    panel(span-.87925,.4785,linen)
    panel(span-.56,.16,hull)
    panel(span-.24,.48,red)
    // Lacquer bands and contrasting fabric at the wing roots.
    panel(span-1.16,.083,red)
    panel(span-1.33,.064,hull)
    for(let i=0;i<10;i++){
     const r=side*(.39+i*(span-.5)/9)
     rod(tan,[r,h+b+.022,z+a],[r,h+d+.022,z+c],.012)
    }
   }
   rod(wood,[0,h,z-.86],[side*span,h,z-.86],.037)
   rod(wood,[0,h-.041,z+.91],[side*span,h-.041,z+.91],.024)
  }
  for(const z of [-1.04,.08]){
   for(const r of [.62,2,4.08])rod(wood,[side*r,.95,z],[side*(r+.15),2.67,z-.41],.038)
   for(const k of [0,1]){
    const u=side*(k?4.08:2),v=side*(k?2.15:4.23)
    rod(iron,[u,.95,z],[v,2.67,z-.41],.009)
    rod(iron,[side*(k?2:.62),.95,z],[side*(k?.77:2.15),2.67,z-.41],.009)
   }
  }
  // Control horns on the upper ailerons and kingposts above the span.
  for(const x of [side*2.13,side*4.19]){
   rod(wood,[x,2.665,-.92],[x,3.02,-.83],.03,.017)
   for(const a of [-1,1])rod(iron,[x,3.02,-.83],[x+a*.81,2.69,-.97],.008)
  }
  rod(iron,[side*3.09,2.69,-.07],[side*3.09,2.86,-.11],.016)
  rod(iron,[side*3.09,2.86,-.11],[side*.45,1.38,-.06],.008)
  // Trussed tail, bracing and control cables.
  rod(wood,[side*.45,1.21,.22],[side*.117,1.53,3.94],.052)
  rod(wood,[side*.38,.91,.22],[side*.117,1.53,3.94],.041)
  rod(iron,[side*1.6,1.5,3.53],[side*.34,1.08,.38],.012)
  shaped(hull,side*.438,1.32,.12,.07,.32,.94,.033)
  for(let i=0;i<12;i++)oval(brass,side*.476,1.358,i*.074-.29,.013,.012,.012)
  pipe(copper,[[side*.415,1.275,-.19],[side*.524,1.358,-.53],[side*.516,1.56,-.68],[side*.436,1.605,-1.6],[side*.204,1.41,-1.79]],.035)
  for(const z of [-.75,-1.5]){
   rod(iron,[side*.38,1.13,z],[side*.46,1.68,z],.094,.107,16)
   for(let i=0;i<=6;i++)ring(brass,side*(.423+i*.005),1.421+i*.032,z,.112,.008,2)
  }
  for(let i=0;i<4;i++){
   const z=.64+i*.84,s=side*(.412-.081*i)
   rod(wood,[s,1+i*.127,z],[s,1.29+i*.068,z],.024)
   rod(copper,[s,1.29+i*.068,z],[-s,1.29+i*.068,z],.013)
  }
  box(brass,side*.441,1.49,.12,.082,.038,.94)
  rod(brass,[side*.36,1.46,-.52],[side*.36,1.46,-1.49],.036)
  rod(copper,[side*.36,1.46,-1.49],[side*.23,1.77,-1.49],.04)
 }
 // Boiler, steam chest, external pipes and propeller shaft.
 rod(hull,[0,1.17,-1.73],[0,1.17,.685],.401,.489,24)
 rod(copper,[0,1.45,-1.79],[0,1.45,-.48],.359,.359,28)
 for(const z of [-1.75,-1.53,-.82,-.51])ring(brass,0,1.45,z,.362,.024)
 rod(iron,[0,1.46,-1.79],[0,1.46,-2.14],.203,.099,16)
 rod(iron,[0,1.7,-1.33],[0,2.19,-1.33],.119,.105)
 rod(brass,[0,2.19,-1.33],[0,2.29,-1.33],.119,.17)
 oval(brass,0,1.77,-.81,.145,.182,.148)
 box(wood,0,1.244,.142,.784,.066,.55)
 box(wood,0,1.415,.43,.75,.41,.11)
 rod(iron,[0,1.26,-.36],[0,1.68,-.285],.029)
 rod(wood,[-.216,1.68,-.285],[.216,1.68,-.285],.031)
 oval(linen,0,1.51,3.5,1.88,.065,.63)
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const x=side*(.24+i*.23)
   rod(tan,[x,1.55,3.22],[x,1.55,3.81],.017)
  }
  oval(red,side*1.617,1.515,3.51,.27,.066,.342)
  pipe(wood,[[side*.15,1.541,3],[side*1.17,1.532,3.063],[side*1.81,1.51,3.386]],.024)
 }
 oval(hull,0,1.84,3.67,.052,.77,.525)
 oval(red,0,1.85,3.94,.054,.657,.31)
 box(brass,0,2,3.74,.117,.059,.595)
 finish()
 return root
}
function engine(){
 const prop=new T.Group(),s=shop(prop)
 for(const sign of [-1,1]){
  s.oval(wood,0,sign*.573,0,.088,.583,.034)
  s.box(brass,0,sign*1.039,0,.121,.061,.058)
 }
 s.oval(brass,0,0,-.04,.123,.123,.158);s.finish()
 prop.position.set(0,1.46,-2.173)
 return prop
}
let airscrew
export function floatplane(){
 const root=(pattern??=frame()).clone(),prop=(airscrew??=engine()).clone()
 root.add(prop)
 const elevators=[]
 for(const side of [-1,1]){
  const hinge=new T.Group(),s=shop(hinge)
  s.shaped(hull,0,0,.141,1.27,.057,.28,.028)
  s.box(brass,0,.022,.221,1.226,.019,.024)
  s.finish();hinge.position.set(side*.805,1.512,4.045)
  root.add(hinge);elevators.push(hinge)
 }
 const steam=exhaust(root,0,2.31,-1.33)
 let person
 function update(p,t,dt,v,d,dry,day){
  const power=v.throttle||0
  for(let i=0;i<2;i++)elevators[i].rotation.x=-root.rotation.x*1.24+(i?1:-1)*root.rotation.z*.14
  prop.rotation.z+=dt*(power*33+Math.abs(v.v)*.38)
  steam.update(t,power>.01?Math.max(2,v.v):0,day)
  if(!p){person?.group.removeFromParent();person=null;return}
  if(!person){person=dressed(p,false);root.add(person.group)}
  person.update(t,0,0,false,{...p,tool:'hands',travel:null})
  person.group.position.set(0,1.36-.93*person.size,.135)
  for(const s of [-1,1]){
   person.bones['thigh'+s].rotation.set(1.48,0,s*.17)
   person.bones['calf'+s].rotation.x=-1.29
   person.hold(s,new T.Vector3(s*.141,1.23,-.42),new T.Vector3(0,0,-1))
  }
 }
 return {root,update,dispose(){steam.dispose();root.removeFromParent()}}
}
