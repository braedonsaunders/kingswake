import * as T from 'three'
import {single,has} from './props.js'
// Whatever somebody has in a hand while they talk. The words say that they point
// with a spoon, and it is a poor sort of spoon that is only in the words.
const {PI,min}=Math
// A school slate in its frame. The face looks along -z, as people do. What is
// chalked on it: a line that starts with ~ has been wiped with a cuff.
export function slate(lines=[],w=.3,h=.225){
 const root=new T.Group(),wood=new T.MeshStandardMaterial({color:0x8a6238,roughness:.8}),c=typeof document==='undefined'?null:document.createElement('canvas')
 // Nothing is chalked up where there is no paper to draw on (the tests).
 const x=c?.getContext('2d');if(x){c.width=320;c.height=240
 x.fillStyle='#262b30';x.fillRect(0,0,320,240)
 for(let i=0;i<26;i++){x.fillStyle=`rgba(190,200,205,${.012+.02*((i*.37)%1)})`;x.beginPath();x.ellipse((i*97)%320,(i*61)%240,60,16,i*.7,0,7);x.fill()}
 x.textAlign='center';x.textBaseline='middle';const size=min(74,200/lines.length)
 lines.forEach((l,i)=>{
  const rubbed=l[0]==='~',y=240*(i+.5)/lines.length;if(rubbed)l=l.slice(1)
  x.save();x.translate(160,y);x.rotate(.05*((i%2)*2-1));x.font=`italic ${size}px "Bradley Hand","Segoe Print",Georgia,serif`;x.fillStyle=rubbed?'rgba(232,232,222,.3)':'rgba(238,238,228,.92)';x.fillText(l,0,0,290)
  if(rubbed){x.fillStyle='rgba(200,205,205,.13)';for(const f of [-1,1]){x.beginPath();x.ellipse(f*34,f*5,96,size*.42,-.12,0,7);x.fill()}}
  x.restore()
 })}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const face=new T.Mesh(new T.PlaneGeometry(w,h).rotateY(PI),new T.MeshStandardMaterial({map,roughness:.95}));face.position.z=-.005;root.add(face)
 const bar=(a,b,X,Y)=>{const m=new T.Mesh(new T.BoxGeometry(a,b,.018),wood);m.position.set(X,Y,0);m.castShadow=true;root.add(m)}
 for(const f of [-1,1]){bar(w+.044,.022,0,f*(h/2+.011));bar(.022,h,f*(w/2+.011),0)}
 const back=new T.Mesh(new T.PlaneGeometry(w,h),wood);back.position.z=.004;root.add(back)
 root.name='Slate';root.userData.own=[map,face.material,wood];return root
}
// In a closed fist with the thumb up. How far the middle of it is from the palm,
// how high the hand takes it, and how it is turned: [reach, grip, turn, size].
const grips={jug:[.1,.15,PI],pitcher:[.095,.15,PI],mug:[.07,.065,PI],tankard:[.1,.085,PI],goblet:[.026,.08,0],beaker:[.026,.08,0],hammer:[.022,.07,PI/2],ledger:[.112,.13,PI/2],slate:[.148,.02,0]}
export function fist(name,{s=1,lines,left=false}={}){
 const at=new T.Group();at.position.set(.012,-.085,0);at.name='In hand'
 if(name==='spoon'){const m=has(name)&&single(name);if(!m)return null;m.scale.setScalar(1.3*s);m.position.set(.012,-.05,-.12);m.rotation.set(PI-.45,0,PI/2);at.add(m);return at}
 const [reach,grip,turn]=grips[name],m=name==='slate'?slate(lines,.25,.19):has(name)&&single(name);if(!m)return null
 const up=new T.Group();up.rotation.x=-PI/2;m.scale.setScalar(s);m.rotation.y=left?PI-turn:turn;m.position.set((left?-reach:reach)*s,-grip*s,0);if(left)at.position.x*=-1;up.add(m);at.add(up);return at
}
// What each innkeeper has hold of when there is somebody at the bar.
// at: where the hand goes, from the middle of them and up from the floor.
export const keeps={west:['spoon',{at:[-.33,1.4]}],salt:['hammer',{at:[-.32,1.36]}],white:['slate',{lines:['206','~207'],at:[-.43,1.46]}],crown:['ledger',{s:1.3,at:[-.45,1.4]}],rook:['ledger',{at:[-.4,1.4]}],
 lamp:['jug'],elm:['pitcher'],tarn:['goblet'],bell:['beaker'],pine:['mug'],kiln:['mug'],veil:['tankard'],ash:['tankard']}
