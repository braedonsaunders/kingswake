import {Mason,oak,honey,iron,granite,lime} from './portsMason.js'
import {lathe} from './timbers.js'
const {PI,sin,cos,min,max}=Math

export function waterWell(site,palette){
 const {x,y,z,a}=site.d.spring,b=new Mason()
 lathe(b,'stone',granite,0,0,0,[[.76,0],[.78,.1],[.68,.16],[.68,.64],[.51,.64],[.51,.05]],24)
 b.round('spring',0x153637,0,.12,0,.54,.026,.54,24)
 for(let i=0;i<14;i++){
  const m=b.at(0,0,0,i*PI/7)
  m.box('stone',i%3?lime:granite,0,.63,.64,.28,.13,.24)
  m.box('stone',0x92877c,0,.24,.669,.27,.23,.04)
 }
 for(const f of [-1,1]){
  b.box('oak',oak,f*.61,.72,0,.12,1.27,.13)
  b.box('plain',iron,f*.61,1.71,0,.135,.17,.145)
 }
 b.tube('oak',honey,[[-.72,1.77,0],[.72,1.77,0]],.071,12)
 for(let i=0;i<15;i++)b.cord(Array.from({length:11},(_,j)=>[(i-7)*.019,.077*sin(j*PI/5)+1.77,.077*cos(j*PI/5)]),.011,honey,5)
 // A driving wheel on the face of the windlass, clear of the hanging line.
 b.tube('plain',iron,[[.27,1.44,.07],[.27,1.44,.44]],.036,10)
 b.box('oak',oak,.27,1.38,0,.72,.12,.16)
 const root=b.finish(palette),staticMeshes=[...root.children]
 root.position.set(x,y,z);root.rotation.y=a;root.updateMatrix();root.matrixAutoUpdate=false;site.root.add(root)
 root.updateWorldMatrix(true,true);root.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false})
 const part=fn=>{const m=new Mason();fn(m);const g=m.finish(palette);root.add(g);return g}
 const handle=part(m=>{
  m.tube('plain',iron,[[0,0,0],[0,-.15,0],[0,-.15,.14]],.023,7)
  m.tube('oak',honey,[[0,-.15,.03],[0,-.15,.16]],.035,9)
  m.tube('oak',oak,Array.from({length:25},(_,j)=>[.19*sin(j*PI/12),.19*cos(j*PI/12),0]),.024,7)
 })
 handle.position.set(.27,1.44,.44)
 const line=part(m=>m.cord([[0,0,0],[0,-1,0]],.012,honey,6))
 line.position.set(-.09,1.77,.08)
 const pail=part(m=>m.put('bucket',0,0,0,0,.82))
 const full=part(m=>m.round('spring',0x536d68,0,.243,0,.116,.015,.116,16))
 let last=-1,active=false
 function pose(t){
  const down=max(0,min(1,t/6,(14-t)/6)),lift=min(1,max(0,(t-14)/1.3))
  handle.rotation.z=down*6*PI
  pail.position.set(-.09,.91-.89*down-.58*lift,.08+.91*lift)
  line.scale.y=1.34-pail.position.y
  line.visible=t<14
  pail.visible=t<15.3;full.visible=t>6&&pail.visible;full.position.copy(pail.position)
  for(const o of [handle,line,pail,full])o.updateWorldMatrix(false,true)
 }
 pose(0)
 return {
  root,staticMeshes,
  rest(){if(!active&&last>=0){pose(0);last=-1}active=false},
  turn(t,g,d){
   if(last>=0&&last<5.65&&t>=5.65&&t<6.5)g.sound?.emit('splash',{at:{...d.world(x,z),y:y+.55},v:.42})
   last=t;active=true;pose(t)
  },
  dispose(){root.removeFromParent();root.traverse(o=>{if(o.release)o.release();else if(!o.isGoods)o.geometry?.dispose()})}
 }
}
