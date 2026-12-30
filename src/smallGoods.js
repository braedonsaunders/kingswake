import * as T from 'three'
import {firearm} from './firearms.js'

// The pack turntable and the workshop share the same objects and lighting.
export function smallGoods(k){
 // The bayonet is the very one that goes on the musket.
 if(k==='bayonet'){const m=firearm('musket'),o=new T.Group(),b=m.parts.blade;b.visible=true;b.position.set(0,0,0);b.rotation.y=-Math.PI/2;o.add(b);return o}
 if(!['glass','gold','fed','rest','both','edge','airframe','floats','wings','engine','plane'].includes(k))return
 const group=new T.Group(),brass=0xe39d3a,steel=0x9fb2bc,oak=0x603424
 const put=(geo,color,x,y,z,metalness=.1)=>{
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness,roughness:.39}))
  o.position.set(x,y,z);group.add(o);return o
 }
 const cyl=(c,x,y,z,r,h,t=r)=>put(new T.CylinderGeometry(t,r,h,36),c,x,y,z,.38)
 const ring=(x,y,z,r,w)=>put(new T.TorusGeometry(r,w,10,44),brass,x,y,z,.53)
 if(k==='airframe'){
  const sp=0xc89a64,ir=0x4f5860
  const bar=(a,b,r,c)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=put(new T.CylinderGeometry(r,r,v.length(),10),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,c===ir?.45:.08);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
  const st=[[-.72,.26,.22],[-.28,.28,.25],[.22,.22,.2],[.72,.08,.07]]
  for(let i=0;i<st.length-1;i++){
   const [x0,w0,h0]=st[i],[x1,w1,h1]=st[i+1]
   for(const sy of [-1,1])for(const sz of [-1,1])bar([x0,sy*h0,sz*w0],[x1,sy*h1,sz*w1],.028,sp)
   bar([x0,-h0,-w0],[x1,h1,-w1],.014,ir);bar([x0,-h0,w0],[x1,h1,w1],.014,ir)
  }
  for(const [x,w,h] of st){
   for(const sy of [-1,1])bar([x,sy*h,-w],[x,sy*h,w],.024,sp)
   for(const sz of [-1,1])bar([x,-h,sz*w],[x,h,sz*w],.024,sp)
  }
  put(new T.BoxGeometry(.05,.44,.52),oak,-.72,0,0,.08)
  bar([.56,0,-.42],[.74,0,.42],.02,sp);bar([.56,0,.42],[.74,0,-.42],.02,sp)
  bar([.52,.04,0],[.74,.42,0],.022,sp);bar([.74,.04,0],[.74,.42,0],.022,sp)
  group.rotation.y=-.52
 }else if(k==='floats'){
  const cedar=0xa86135,ir=0x4f5860
  for(const sz of [-.34,.34]){
   put(new T.BoxGeometry(1.16,.18,.22),cedar,-.04,0,sz,.12)
   const nose=put(new T.ConeGeometry(.14,.38,4),cedar,.72,-.01,sz,.12);nose.rotation.set(0,Math.PI/4,-Math.PI/2)
   const tail=put(new T.ConeGeometry(.12,.28,4),cedar,-.75,.01,sz,.12);tail.rotation.set(0,Math.PI/4,Math.PI/2)
   put(new T.BoxGeometry(1.1,.035,.235),brass,-.03,.095,sz,.45)
   put(new T.BoxGeometry(.1,.04,.225),oak,.02,-.095,sz,.08)
  }
  for(const x of [-.32,.26]){
   put(new T.CylinderGeometry(.024,.024,.68,10),ir,x,.12,0,.48).rotation.x=Math.PI/2
   for(const sz of [-1,1]){
    const s=put(new T.CylinderGeometry(.022,.022,.36,10),ir,x,.24,sz*.24,.48);s.rotation.x=sz*.55
   }
  }
  group.rotation.y=-.46
 }else if(k==='wings'){
  const linen=0xeadbc0,sp=0xb9864e,ir=0x525b64
  for(const [y,w,c] of [[.24,1.62,.42],[-.18,1.44,.38]]){
   put(new T.BoxGeometry(w,.046,c),linen,0,y,0,.04)
   put(new T.BoxGeometry(w+.02,.054,.045),sp,0,y,c/2-.01,.08)
   for(let x=-w/2+.16;x<=w/2-.14;x+=.22)put(new T.BoxGeometry(.022,.054,c-.02),sp,x,y,0,.08)
  }
  for(const x of [-.56,-.22,.22,.56])for(const z of [-.12,.12])put(new T.CylinderGeometry(.016,.016,.44,10),oak,x,.03,z,.12)
  for(const s of [-1,1]){
   const w=put(new T.CylinderGeometry(.007,.007,.54,8),ir,s*.39,.03,0,.5);w.rotation.z=s*.66
  }
  group.rotation.y=-.42
 }else if(k==='engine'){
  const iron=0x465058,copper=0xc2703c
  const drum=cyl(iron,0,-.02,-.08,.32,.66);drum.rotation.x=Math.PI/2
  for(const z of [-.32,-.08,.16])ring(0,-.02,z,.328,.024)
  cyl(copper,0,.36,-.12,.11,.24)
  cyl(brass,0,.5,.12,.048,.42).rotation.x=.22
  put(new T.BoxGeometry(.52,.1,.48),iron,0,-.34,-.08,.42)
  cyl(brass,0,-.02,.32,.09,.18).rotation.x=Math.PI/2
  const hub=put(new T.ConeGeometry(.095,.18,20),brass,0,-.02,.46,.52);hub.rotation.x=Math.PI/2
  for(const a of [.35,.35+Math.PI]){
   const b=put(new T.BoxGeometry(.12,.62,.028),oak,Math.sin(a)*.26,Math.cos(a)*.26-.02,.38,.12)
   b.rotation.set(0,.22,-a)
  }
  group.rotation.y=-.58
 }else if(k==='plane'){
  const cream=0xe7d9bd,cedar=0xa86135,ir=0x4e5760
  put(new T.BoxGeometry(.26,.22,.96),cream,0,.1,0,.08)
  const nose=put(new T.ConeGeometry(.14,.26,12),brass,0,.1,.59,.45);nose.rotation.x=Math.PI/2
  put(new T.BoxGeometry(1.52,.042,.32),cream,0,.34,.08,.05)
  put(new T.BoxGeometry(1.36,.042,.28),cream,0,.04,.04,.05)
  for(const x of [-.52,-.18,.18,.52])put(new T.CylinderGeometry(.014,.014,.32,8),oak,x,.19,.06,.1)
  put(new T.BoxGeometry(.56,.032,.18),cream,0,.16,-.48,.05)
  put(new T.BoxGeometry(.032,.26,.2),0x98362a,0,.28,-.46,.05)
  for(const x of [-.24,.24]){
   put(new T.BoxGeometry(.12,.1,.88),cedar,x,-.24,.12,.12)
   for(const z of [-.08,.28])put(new T.CylinderGeometry(.014,.014,.32,8),ir,x*.82,-.08,z,.45)
  }
  const prop=put(new T.BoxGeometry(.44,.055,.022),oak,0,.1,.72,.14);prop.rotation.z=.45
  group.rotation.y=-.64
 }else if(k==='glass'){
  ring(0,0,0,.55,.065);ring(0,0,.055,.51,.023)
  const o=put(new T.SphereGeometry(.515,40,24),0x76babf,0,0,0,.42)
  o.scale.z=.29;group.rotation.y=-.46
  for(let i=1;i<7;i++)ring(0,0,.15-i*i*.0016,i*.068,.007)
 }else if(k==='gold'){
  for(const [x,z,n] of [[-.32,-.25,7],[.31,.04,4],[-.28,.36,2]]){
   for(let i=0;i<n;i++)cyl(i%2?0xe4a443:0xffc55d,x+.01*Math.sin(i),.071*i,z,.31,.067)
   ring(x,n*.071-.03,z,.264,.017).rotation.x=1.571
   put(new T.OctahedronGeometry(.17),0xffcf6a,x,n*.071-.027,z,.4).scale.y=.3
  }
 }else if(k==='fed'){
  cyl(0x6b2635,0,0,0,.32,.64,.35);cyl(0x8e3743,0,.39,0,.35,.15,.13)
  cyl(brass,0,.53,0,.125,.22);cyl(oak,0,.7,0,.106,.14)
  for(const y of [-.28,.28,.61])cyl(brass,0,y,0,y>.3?.156:.357,.046)
  cyl(0xe9d4a4,0,0,0,.351,.35)
  for(const r of [0,1.57])put(new T.BoxGeometry(.064,.25,.022),0x833638,0,0,.35).rotation.z=r
 }else if(k==='rest'){
  const cloth=(x,y,z,a,b,d,c)=>{const o=put(new T.SphereGeometry(1,32,16),c,x,y,z);o.scale.set(a,b,d)}
  cloth(0,0,0,.86,.27,.57,0xdfc79b)
  for(let i=0;i<3;i++)cloth(.28,i*.16+.19,0,.45,.145,.54,0x325463)
  for(const x of [.06,.13])cloth(x,.36,0,.022,.295,.553,0xe4b575)
  group.rotation.y=.48
 }else{
  function blade(x,angle){
   const start=group.children.length
   put(new T.CylinderGeometry(.064,.115,1.14,4),steel,x,.49,0,.36)
   put(new T.ConeGeometry(.064,.29,4),steel,x,1.205,0,.32)
   cyl(brass,x,-.08,0,.083,.49).rotation.z=1.57
   cyl(oak,x,-.3,0,.064,.38)
   for(let i=0;i<6;i++)cyl(i===5?brass:0x311f1b,x,-.15-i*.068,0,.071,.018)
   cyl(brass,x,-.54,0,.08,.09)
   for(const o of group.children.slice(start)){o.rotation.z+=angle;o.position.applyAxisAngle(new T.Vector3(0,0,1),angle)}
  }
  blade(0,k==='both'?-.46:0)
  if(k==='both')blade(-.06,.5)
  if(k==='edge')put(new T.BoxGeometry(.27,.64,.21),0x727267,.29,.18,.22).rotation.z=.26
 }
 return group
}
