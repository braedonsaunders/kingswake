import * as T from 'three'
import {shop,exhaust} from './carriages.js'
import {dressed} from './dress.js'

const brass=0xe5b45d,iron=0x24252a,copper=0xa15224,hull=0x164340,wood=0x86411d
const linen=0xffe0a1,red=0x99271e,tan=0xc69763
let pattern
function frame(){
 const root=new T.Group(),{box,rod,oval,ring,finish}=shop(root)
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
  for(let j=0;j<5;j++)box(tan,x,.343,j*.23-.42,.34,.023,.202)
  for(const h of [.93,2.62]){
   // Two slightly cambered surfaces with lacquered tips, ribs and spars.
   const span=h>2?5.12:4.57,z=h>2?-.97:-.51
   const profile=[[-.86,0],[-.65,.069],[-.19,.085],[.42,.036],[.91,-.041]]
   for(let j=1;j<profile.length;j++){
    const [a,b]=profile[j-1],[c,d]=profile[j]
    const panel=(x,w,color)=>box(color,side*x,h+(b+d)/2,z+(a+c)/2,w,.053,Math.hypot(c-a,d-b)+.01,-Math.atan2(d-b,c-a))
    panel(span*.5-.32,span-.64,linen)
    panel(span-.56,.16,hull)
    panel(span-.24,.48,red)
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
  // Trussed tail, bracing and control cables.
  rod(wood,[side*.45,1.21,.22],[side*.117,1.53,3.94],.052)
  rod(wood,[side*.38,.91,.22],[side*.117,1.53,3.94],.041)
  rod(iron,[side*1.6,1.5,3.53],[side*.34,1.08,.38],.012)
  box(hull,side*.438,1.32,.12,.07,.32,.94)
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
 const steam=exhaust(root,0,2.31,-1.33)
 let person
 function update(p,t,dt,v){
  const power=v.throttle||0
  prop.rotation.z+=dt*(power*33+Math.abs(v.v)*.38)
  steam.update(t,power>.01?Math.max(2,v.v):0)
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
